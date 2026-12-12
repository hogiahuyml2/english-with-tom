'use strict';
// ⚡ Live Quiz kiểu Kahoot: giáo viên mở phòng có mã PIN 6 số, cả lớp vào bằng điện thoại, thi đua từng câu, bảng xếp hạng chạy trực tiếp.
// - Trạng thái ván chơi giữ trong bộ nhớ máy chủ (đồng bộ bằng polling ~1 giây, không cần WebSocket → chạy ổn trên Railway).
//   Nếu máy chủ khởi động lại giữa ván thì ván đó mất; kết quả CHỈ lưu vào DB khi ván kết thúc.
// - Máy chủ giữ đáp án và tự đo thời gian trả lời → học sinh không thể xem đáp án trước hay gian lận tốc độ.
// - Bộ câu hỏi lưu trong DB (live_quizzes). Nguồn tạo nhanh: tự soạn, đề trắc nghiệm Word có sẵn, kho từ vựng, AI soạn theo chủ đề.
const crypto = require('crypto');

const MAX_Q = 50, MAX_PLAYERS = 300, MAX_GAMES_PER_TEACHER = 5, GAME_TTL_MS = 4 * 3600 * 1000, END_KEEP_MS = 30 * 60 * 1000;
const GRACE_MS = 800;          // chừa độ trễ mạng sau khi hết giờ
const ACTIVE_MS = 12000;       // người chơi không gọi máy chủ quá 12s → không tính là "chưa trả lời" khi xét kết thúc sớm
const AI_DAILY = 30;
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(0, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

module.exports = function registerLive(app, { db, requireAuth, requireRole, now, notifyUser, getBank, givenName, ITEM_BY_ID, LEVELS, ai }) {
  db.exec(`CREATE TABLE IF NOT EXISTS live_quizzes (id INTEGER PRIMARY KEY AUTOINCREMENT, teacher_id INTEGER NOT NULL, title TEXT NOT NULL,
    time_sec INTEGER NOT NULL DEFAULT 20, questions TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`);
  db.exec(`CREATE TABLE IF NOT EXISTS live_games (id INTEGER PRIMARY KEY AUTOINCREMENT, pin TEXT NOT NULL, teacher_id INTEGER NOT NULL, title TEXT NOT NULL,
    n_questions INTEGER NOT NULL, players INTEGER NOT NULL DEFAULT 0, avg_correct INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, ended_at TEXT)`);
  db.exec(`CREATE TABLE IF NOT EXISTS live_results (game_id INTEGER NOT NULL, user_id INTEGER NOT NULL, name TEXT NOT NULL, score INTEGER NOT NULL,
    correct INTEGER NOT NULL, rank INTEGER NOT NULL, PRIMARY KEY (game_id, user_id))`);
  db.exec('CREATE TABLE IF NOT EXISTS live_ai_log (user_id INTEGER NOT NULL, created_at TEXT NOT NULL)');

  const TEACHER = requireRole('teacher', 'admin');
  const J = (s, d) => { try { return JSON.parse(s); } catch (_) { return d; } };
  const bad = (res, msg, code) => res.status(code || 400).json({ error: msg });
  const GAMES = new Map(); // pin → ván đang chơi
  const avatarOf = (id) => { try { const g = db.prepare('SELECT avatar FROM word_game WHERE user_id=?').get(id); return g ? ((ITEM_BY_ID.get(g.avatar) || {}).icon || '') : ''; } catch (_) { return ''; } };

  // ───────────── làm sạch bộ câu hỏi ─────────────
  function cleanQuestions(arr) {
    if (!Array.isArray(arr) || !arr.length) throw new Error('Bộ câu hỏi chưa có câu nào.');
    if (arr.length > MAX_Q) throw new Error('Tối đa ' + MAX_Q + ' câu mỗi bộ.');
    return arr.map((q, i) => {
      const at = 'Câu ' + (i + 1) + ': ';
      const text = String(q && q.q || '').replace(/\s+/g, ' ').trim();
      const opts = Array.isArray(q && q.opts) ? q.opts.map((o) => String(o == null ? '' : o).replace(/\s+/g, ' ').trim()) : [];
      if (!text || text.length > 300) throw new Error(at + 'nội dung trống hoặc dài quá 300 ký tự.');
      if (opts.length < 2 || opts.length > 4) throw new Error(at + 'cần 2–4 phương án.');
      if (opts.some((o) => !o || o.length > 120)) throw new Error(at + 'có phương án trống hoặc dài quá 120 ký tự.');
      if (new Set(opts.map((o) => o.toLowerCase())).size !== opts.length) throw new Error(at + 'có hai phương án giống nhau.');
      if (!Number.isInteger(q.ans) || q.ans < 0 || q.ans >= opts.length) throw new Error(at + 'chưa chọn đáp án đúng.');
      return { q: text, opts, ans: q.ans, exp: String(q.exp || '').replace(/\s+/g, ' ').trim().slice(0, 300) };
    });
  }
  const clampTime = (t) => Math.max(5, Math.min(120, parseInt(t, 10) || 20));

  // ───────────── bộ câu hỏi (giáo viên) ─────────────
  const own = (u, row) => row && (u.role === 'admin' || row.teacher_id === u.id);
  app.get('/api/live/quizzes', TEACHER, (req, res) => {
    const rows = req.user.role === 'admin' ? db.prepare('SELECT * FROM live_quizzes ORDER BY updated_at DESC LIMIT 200').all() : db.prepare('SELECT * FROM live_quizzes WHERE teacher_id=? ORDER BY updated_at DESC LIMIT 200').all(req.user.id);
    const hist = db.prepare('SELECT id, pin, title, n_questions, players, avg_correct, created_at FROM live_games WHERE teacher_id=? AND ended_at IS NOT NULL ORDER BY id DESC LIMIT 15').all(req.user.id);
    const active = [...GAMES.values()].filter((g) => g.teacher === req.user.id && g.status !== 'end').map((g) => ({ pin: g.pin, title: g.title, status: g.status, players: g.players.size }));
    res.json({ quizzes: rows.map((r) => ({ id: r.id, title: r.title, n: J(r.questions, []).length, time: r.time_sec, updated: r.updated_at })), history: hist, active });
  });
  app.get('/api/live/quizzes/:id', TEACHER, (req, res) => {
    const r = db.prepare('SELECT * FROM live_quizzes WHERE id=?').get(Number(req.params.id));
    if (!own(req.user, r)) return bad(res, 'Không tìm thấy bộ câu hỏi.', 404);
    res.json({ id: r.id, title: r.title, time: r.time_sec, questions: J(r.questions, []) });
  });
  app.post('/api/live/quizzes', TEACHER, (req, res) => {
    const b = req.body || {};
    const title = String(b.title || '').replace(/\s+/g, ' ').trim().slice(0, 100);
    if (!title) return bad(res, 'Hãy đặt tên cho bộ câu hỏi.');
    let qs; try { qs = cleanQuestions(b.questions); } catch (e) { return bad(res, e.message); }
    const t = now();
    if (b.id) {
      const r = db.prepare('SELECT * FROM live_quizzes WHERE id=?').get(Number(b.id));
      if (!own(req.user, r)) return bad(res, 'Không tìm thấy bộ câu hỏi.', 404);
      db.prepare('UPDATE live_quizzes SET title=?, time_sec=?, questions=?, updated_at=? WHERE id=?').run(title, clampTime(b.time), JSON.stringify(qs), t, r.id);
      return res.json({ ok: true, id: r.id });
    }
    if (Number(db.prepare('SELECT COUNT(*) c FROM live_quizzes WHERE teacher_id=?').get(req.user.id).c) >= 200) return bad(res, 'Bạn đã có 200 bộ câu hỏi, hãy xoá bớt bộ cũ.');
    const r = db.prepare('INSERT INTO live_quizzes (teacher_id,title,time_sec,questions,created_at,updated_at) VALUES (?,?,?,?,?,?)').run(req.user.id, title, clampTime(b.time), JSON.stringify(qs), t, t);
    res.json({ ok: true, id: Number(r.lastInsertRowid) });
  });
  app.post('/api/live/quizzes/delete', TEACHER, (req, res) => {
    const r = db.prepare('SELECT * FROM live_quizzes WHERE id=?').get(Number((req.body || {}).id));
    if (!own(req.user, r)) return bad(res, 'Không tìm thấy bộ câu hỏi.', 404);
    db.prepare('DELETE FROM live_quizzes WHERE id=?').run(r.id);
    res.json({ ok: true });
  });

  // ───────────── nguồn tạo nhanh câu hỏi ─────────────
  app.get('/api/live/sources/mcq', TEACHER, (req, res) => {
    const rows = db.prepare('SELECT id, title, questions FROM mcq_tests WHERE teacher_id=? ORDER BY id DESC LIMIT 60').all(req.user.id);
    res.json({ tests: rows.map((r) => ({ id: r.id, title: r.title, n: J(r.questions, []).length })) });
  });
  app.post('/api/live/sources/mcq', TEACHER, (req, res) => {
    const r = db.prepare('SELECT * FROM mcq_tests WHERE id=?').get(Number((req.body || {}).id));
    if (!r || (r.teacher_id !== req.user.id && req.user.role !== 'admin')) return bad(res, 'Không tìm thấy đề.', 404);
    const n = Math.max(1, Math.min(MAX_Q, parseInt((req.body || {}).count, 10) || 10));
    const ok = [];
    for (const q of shuffle(J(r.questions, []))) {
      try { const c = cleanQuestions([{ q: q.q, opts: (q.opts || []).slice(0, 4), ans: q.ans, exp: q.exp }])[0]; if (c.ans < 4) ok.push(c); } catch (_) { /* bỏ câu quá dài / 5 phương án */ }
      if (ok.length >= n) break;
    }
    if (!ok.length) return bad(res, 'Đề này không có câu nào phù hợp (câu ≤300 ký tự, phương án ≤120 ký tự, tối đa 4 phương án).');
    res.json({ questions: ok, title: r.title });
  });
  app.post('/api/live/sources/vocab', TEACHER, (req, res) => {
    const b = req.body || {}, level = LEVELS.includes(b.level) ? b.level : 'all', n = Math.max(5, Math.min(30, parseInt(b.count, 10) || 10));
    const pool = getBank().list.filter((w) => w.kind === 'word' && w.vi && w.word.length <= 40 && w.vi.length <= 100 && (level === 'all' || w.level === level));
    if (pool.length < 14) return bad(res, 'Kho từ ở mức này chưa đủ để tạo câu hỏi.');
    const picks = shuffle(pool).slice(0, n);
    const questions = picks.map((w, i) => {
      const type = i % 2; // 0: từ → nghĩa; 1: nghĩa → từ
      const others = shuffle(pool.filter((x) => x.id !== w.id && x.word.toLowerCase() !== w.word.toLowerCase() && x.vi !== w.vi)).slice(0, 3);
      const right = type === 0 ? w.vi : w.word, opts = shuffle([right].concat(others.map((o) => (type === 0 ? o.vi : o.word))));
      return { q: type === 0 ? 'Nghĩa của "' + w.word + '" là gì?' : '"' + w.vi + '" trong tiếng Anh là gì?', opts, ans: opts.indexOf(right), exp: w.word + ' = ' + w.vi };
    });
    res.json({ questions, title: 'Từ vựng ' + (level === 'all' ? '' : level) });
  });
  app.post('/api/live/sources/ai', TEACHER, async (req, res) => {
    const b = req.body || {}, topic = String(b.topic || '').replace(/\s+/g, ' ').trim().slice(0, 150);
    const level = ['A1', 'A2', 'B1', 'B2', 'C1', 'school'].includes(b.level) ? b.level : 'B1', n = Math.max(3, Math.min(20, parseInt(b.count, 10) || 10));
    if (topic.length < 3) return bad(res, 'Hãy nhập chủ đề (ví dụ: thì hiện tại hoàn thành, từ vựng về du lịch).');
    const since = new Date(Date.now() - 86400000).toISOString();
    if (Number(db.prepare('SELECT COUNT(*) c FROM live_ai_log WHERE user_id=? AND created_at>=?').get(req.user.id, since).c) >= AI_DAILY) return bad(res, 'Hôm nay bạn đã dùng hết ' + AI_DAILY + ' lượt AI soạn câu hỏi.', 429);
    if (!ai.aiMock() && !ai.engineReady('gemini')) return bad(res, 'AI chưa được bật trên máy chủ.', 503);
    let out;
    try {
      if (ai.aiMock()) {
        out = { questions: Array.from({ length: n }, (_, i) => ({ q: '[AI giả lập] Câu ' + (i + 1) + ' về ' + topic + ': She ___ to school every day.', options: ['go', 'goes', 'going', 'gone'], correct: 1, explanation: 'Chủ ngữ ngôi thứ ba số ít → goes.' })) };
      } else {
        out = await ai.generateJSON({
          engine: 'gemini', maxTokens: 6000, temperature: 0.5, timeoutMs: 60000,
          system: 'Bạn là giáo viên tiếng Anh soạn câu trắc nghiệm cho trò chơi thi đua trên lớp (Kahoot). MỖI câu: đúng 4 phương án, CHỈ MỘT phương án đúng, các phương án còn lại sai rõ ràng (không có hai đáp án cùng chấp nhận được). Câu ngữ pháp/từ vựng phải đủ ngữ cảnh để chỉ có một đáp án. Câu hỏi ngắn (dưới 140 ký tự), phương án ngắn (dưới 40 ký tự). Phần giải thích viết bằng tiếng Việt, một câu. Không lặp lại câu hỏi.',
          user: 'Soạn ' + n + ' câu trắc nghiệm tiếng Anh, chủ đề: "' + topic + '", trình độ ' + (level === 'school' ? 'học sinh phổ thông lớp 6–12' : level) + '.',
          schema: { type: 'object', properties: { questions: { type: 'array', items: { type: 'object', properties: { q: { type: 'string' }, options: { type: 'array', items: { type: 'string' } }, correct: { type: 'integer' }, explanation: { type: 'string' } }, required: ['q', 'options', 'correct', 'explanation'] } } }, required: ['questions'] }
        });
      }
    } catch (e) { console.error('[live-ai]', e.message); return bad(res, 'AI chưa soạn được, thử lại sau ít phút nhé.', 502); }
    db.prepare('INSERT INTO live_ai_log (user_id, created_at) VALUES (?,?)').run(req.user.id, now());
    const qs = [];
    for (const x of (out && out.questions) || []) {
      const opts = Array.isArray(x.options) ? x.options.slice(0, 4) : [], right = opts[x.correct];
      if (opts.length !== 4 || right == null) continue;
      const sh = shuffle(opts);
      try { qs.push(cleanQuestions([{ q: x.q, opts: sh, ans: sh.indexOf(right), exp: x.explanation }])[0]); } catch (_) { /* bỏ câu lỗi */ }
    }
    if (!qs.length) return bad(res, 'AI trả về câu hỏi chưa hợp lệ, hãy thử lại.', 502);
    res.json({ questions: qs.slice(0, n), title: topic.slice(0, 60) });
  });

  // ───────────── ván chơi ─────────────
  function newPin() { for (let k = 0; k < 50; k++) { const p = String(crypto.randomInt(100000, 1000000)); if (!GAMES.has(p)) return p; } return null; }
  function sweep() { const t = Date.now(); for (const [pin, g] of GAMES) if (t - g.created > GAME_TTL_MS || (g.status === 'end' && t - g.endedAt > END_KEEP_MS)) GAMES.delete(pin); }
  setInterval(sweep, 5 * 60 * 1000).unref();

  const gameOf = (pin) => GAMES.get(String(pin || '').replace(/\D/g, '').slice(0, 6));
  const ranking = (g) => [...g.players.values()].sort((a, b) => b.score - a.score || b.correct - a.correct || a.name.localeCompare(b.name));
  const activeNow = (g) => [...g.players.values()].filter((p) => Date.now() - p.seen < ACTIVE_MS);

  function toReveal(g) {
    const qi = g.idx, q = g.questions[qi];
    g.counts = q.opts.map(() => 0);
    for (const p of g.players.values()) {
      const a = p.ans[qi];
      if (a && a.c >= 0 && a.c < g.counts.length) g.counts[a.c]++;
      if (a && a.ok) { p.streak++; const bonus = Math.min(p.streak - 1, 5) * 50; a.bonus = bonus; p.score += a.pts + bonus; p.correct++; }
      else p.streak = 0;
    }
    g.status = 'reveal';
  }
  // chuyển pha theo thời gian / khi mọi người đã trả lời (đánh giá lười, mỗi lần có người gọi)
  function tick(g) {
    if (g.status !== 'question') return;
    const left = g.time * 1000 - (Date.now() - g.qStart);
    const act = activeNow(g);
    const all = act.length > 0 && act.every((p) => p.ans[g.idx]);
    if (left <= -GRACE_MS || (all && left < g.time * 1000 - 1500)) toReveal(g);
  }
  function finalize(g) {
    if (g.status === 'end') return;
    if (g.status === 'question') toReveal(g);
    g.status = 'end'; g.endedAt = Date.now();
    const rk = ranking(g);
    try {
      const nq = g.questions.length, avg = rk.length ? Math.round(rk.reduce((s, p) => s + p.correct, 0) * 100 / (rk.length * nq)) : 0;
      db.prepare('UPDATE live_games SET players=?, avg_correct=?, ended_at=? WHERE id=?').run(rk.length, avg, now(), g.id);
      const ins = db.prepare('INSERT OR REPLACE INTO live_results (game_id,user_id,name,score,correct,rank) VALUES (?,?,?,?,?,?)');
      rk.forEach((p, i) => { p.rank = i + 1; ins.run(g.id, p.uid, p.fullName, p.score, p.correct, i + 1); });
    } catch (e) { console.error('[live] lưu kết quả lỗi:', e.message); }
  }

  app.post('/api/live/games', TEACHER, (req, res) => {
    const r = db.prepare('SELECT * FROM live_quizzes WHERE id=?').get(Number((req.body || {}).quiz_id));
    if (!own(req.user, r)) return bad(res, 'Không tìm thấy bộ câu hỏi.', 404);
    const mineActive = [...GAMES.values()].filter((g) => g.teacher === req.user.id && g.status !== 'end');
    if (mineActive.length >= MAX_GAMES_PER_TEACHER) return bad(res, 'Bạn đang mở ' + mineActive.length + ' phòng. Hãy kết thúc bớt phòng cũ trước.');
    const pin = newPin(); if (!pin) return bad(res, 'Không tạo được mã phòng, thử lại.', 500);
    const qs = J(r.questions, []);
    const ins = db.prepare('INSERT INTO live_games (pin,teacher_id,title,n_questions,created_at) VALUES (?,?,?,?,?)').run(pin, req.user.id, r.title, qs.length, now());
    GAMES.set(pin, { id: Number(ins.lastInsertRowid), pin, teacher: req.user.id, title: r.title, questions: qs, time: r.time_sec, status: 'lobby', idx: -1, qStart: 0, counts: [], players: new Map(), created: Date.now(), endedAt: 0 });
    res.json({ ok: true, pin });
  });

  function hostView(g) {
    tick(g);
    const rk = ranking(g), q = g.idx >= 0 ? g.questions[g.idx] : null, reveal = g.status === 'reveal' || g.status === 'end';
    const out = { pin: g.pin, title: g.title, status: g.status, idx: g.idx, n: g.questions.length, time: g.time, players: g.players.size,
      names: g.status === 'lobby' ? [...g.players.values()].map((p) => ({ name: p.fullName, avatar: p.avatar })) : undefined };
    if (q && g.status !== 'end') {
      out.q = { q: q.q, opts: q.opts };
      if (g.status === 'question') { out.left = Math.max(0, g.time * 1000 - (Date.now() - g.qStart)); out.answered = [...g.players.values()].filter((p) => p.ans[g.idx]).length; }
      if (reveal) { out.ans = q.ans; out.exp = q.exp; out.counts = g.counts; }
    }
    if (g.status === 'reveal' || g.status === 'end') out.top = rk.slice(0, g.status === 'end' ? 10 : 5).map((p, i) => ({ rank: i + 1, name: p.fullName, avatar: p.avatar, score: p.score, correct: p.correct }));
    if (g.status === 'end') out.results = rk.map((p, i) => ({ rank: i + 1, name: p.fullName, score: p.score, correct: p.correct }));
    return out;
  }
  function hostGame(req, res) {
    const g = gameOf(req.params.pin);
    if (!g || (g.teacher !== req.user.id && req.user.role !== 'admin')) { bad(res, 'Phòng không còn tồn tại (có thể đã kết thúc hoặc máy chủ vừa khởi động lại).', 404); return null; }
    return g;
  }
  app.get('/api/live/host/:pin', TEACHER, (req, res) => { const g = hostGame(req, res); if (g) res.json(hostView(g)); });
  app.post('/api/live/host/:pin/:action', TEACHER, (req, res) => {
    const g = hostGame(req, res); if (!g) return;
    tick(g);
    const a = req.params.action;
    if (a === 'start') {
      if (g.status !== 'lobby') return bad(res, 'Ván đã bắt đầu rồi.');
      if (!g.players.size) return bad(res, 'Chưa có học sinh nào vào phòng.');
      g.idx = 0; g.qStart = Date.now(); g.status = 'question';
    } else if (a === 'skip') {
      if (g.status !== 'question') return bad(res, 'Không ở pha trả lời.');
      toReveal(g);
    } else if (a === 'next') {
      if (g.status !== 'reveal') return bad(res, 'Hãy đợi câu hiện tại kết thúc.');
      if (g.idx + 1 >= g.questions.length) finalize(g); else { g.idx++; g.qStart = Date.now(); g.status = 'question'; }
    } else if (a === 'end') finalize(g);
    else return bad(res, 'Thao tác không hợp lệ.');
    res.json(hostView(g));
  });

  app.post('/api/live/join', requireAuth, (req, res) => {
    const g = gameOf((req.body || {}).pin);
    if (!g) return bad(res, 'Không tìm thấy phòng với mã này. Kiểm tra lại mã PIN nhé.', 404);
    if (g.status === 'end') return bad(res, 'Ván này đã kết thúc.');
    const u = req.user;
    if (!g.players.has(u.id)) {
      if (g.players.size >= MAX_PLAYERS) return bad(res, 'Phòng đã đầy.');
      g.players.set(u.id, { uid: u.id, fullName: u.name, name: givenName(u.name), avatar: avatarOf(u.id), score: 0, correct: 0, streak: 0, ans: {}, seen: Date.now(), rank: 0 });
    }
    res.json({ ok: true, pin: g.pin, title: g.title });
  });

  function playerView(g, p) {
    tick(g); p.seen = Date.now();
    const rk = ranking(g), rank = rk.indexOf(p) + 1;
    const out = { pin: g.pin, title: g.title, status: g.status, idx: g.idx, n: g.questions.length, time: g.time, players: g.players.size, me: { name: p.name, avatar: p.avatar, score: p.score, rank, streak: p.streak, correct: p.correct } };
    if (g.status === 'lobby') out.names = [...g.players.values()].slice(0, 60).map((x) => ({ name: x.name, avatar: x.avatar }));
    if (g.status === 'question') {
      const q = g.questions[g.idx];
      out.q = { q: q.q, opts: q.opts }; out.left = Math.max(0, g.time * 1000 - (Date.now() - g.qStart));
      const a = p.ans[g.idx]; out.answered = a ? a.c : -1;
    }
    if (g.status === 'reveal') {
      const q = g.questions[g.idx], a = p.ans[g.idx];
      out.q = { q: q.q, opts: q.opts }; out.ans = q.ans; out.exp = q.exp; out.counts = g.counts;
      out.last = { chosen: a ? a.c : -1, ok: !!(a && a.ok), pts: a && a.ok ? a.pts + (a.bonus || 0) : 0, bonus: a && a.ok ? (a.bonus || 0) : 0 };
      out.top = rk.slice(0, 5).map((x, i) => ({ rank: i + 1, name: x.name, avatar: x.avatar, score: x.score, me: x === p }));
      out.ahead = rank > 1 ? { name: rk[rank - 2].name, gap: rk[rank - 2].score - p.score } : null;
    }
    if (g.status === 'end') out.top = rk.slice(0, 5).map((x, i) => ({ rank: i + 1, name: x.name, avatar: x.avatar, score: x.score, me: x === p }));
    return out;
  }
  app.get('/api/live/state/:pin', requireAuth, (req, res) => {
    const g = gameOf(req.params.pin); if (!g) return bad(res, 'Phòng đã kết thúc hoặc không còn tồn tại.', 404);
    const p = g.players.get(req.user.id); if (!p) return bad(res, 'Bạn chưa vào phòng này.', 403);
    res.json(playerView(g, p));
  });
  app.post('/api/live/answer/:pin', requireAuth, (req, res) => {
    const g = gameOf(req.params.pin); if (!g) return bad(res, 'Phòng không còn tồn tại.', 404);
    const p = g.players.get(req.user.id); if (!p) return bad(res, 'Bạn chưa vào phòng này.', 403);
    tick(g);
    const b = req.body || {}, qi = g.idx;
    if (g.status !== 'question' || b.idx !== qi) return bad(res, 'Câu hỏi này đã hết giờ.', 409);
    if (p.ans[qi]) return res.json({ ok: true, already: true });
    const q = g.questions[qi], c = Number(b.choice);
    if (!Number.isInteger(c) || c < 0 || c >= q.opts.length) return bad(res, 'Lựa chọn không hợp lệ.');
    const ms = Math.min(g.time * 1000, Math.max(0, Date.now() - g.qStart)), ok = c === q.ans;
    p.ans[qi] = { c, ok, ms, pts: ok ? Math.round(1000 * (1 - (ms / (g.time * 1000)) / 2)) : 0 }; // trả lời nhanh: gần 1000, sát giờ: ~500
    res.json({ ok: true });
  });

  // ───────────── lịch sử ván đã chơi ─────────────
  app.get('/api/live/history/:id', TEACHER, (req, res) => {
    const g = db.prepare('SELECT * FROM live_games WHERE id=?').get(Number(req.params.id));
    if (!g || (g.teacher_id !== req.user.id && req.user.role !== 'admin')) return bad(res, 'Không tìm thấy.', 404);
    res.json({ title: g.title, n: g.n_questions, results: db.prepare('SELECT name, score, correct, rank FROM live_results WHERE game_id=? ORDER BY rank').all(g.id) });
  });
};

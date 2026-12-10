'use strict';
// 🎴 Flashcard của giáo viên: bộ thẻ 2 mặt (từ vựng hoặc tự do), nhập bằng tay / dán / file / ảnh / AI, giao cho lớp (kể cả học sinh vào lớp muộn),
// chia sẻ link công khai (giáo viên chọn: khách học ngay hoặc phải đăng nhập), ôn lặp lại thông minh, kiểm tra, ghép thẻ, bảng kết quả.
const crypto = require('crypto');
const multer = require('multer');
const { buildXlsx } = require('./xlsx-lib');
const { readers: { xlsxToText, docxToText } } = require('./lessonvocab');

const MAX_CARDS = 300, MAX_DECKS = 300;
const MODES = ['quiz', 'type', 'match', 'listen', 'speak'];
const BOX_DAYS = [0, 1, 2, 4, 8, 16];   // ôn lặp lại: hộp 0..5 → số ngày đến lượt ôn tiếp
const s = (v, n) => String(v == null ? '' : v).replace(/\u0000/g, '').trim().slice(0, n);

module.exports = function registerFlashcards(app, { db, requireAuth, requireRole, now, notifyUser, ai }) {
  db.exec(`CREATE TABLE IF NOT EXISTS fc_decks (id INTEGER PRIMARY KEY AUTOINCREMENT, owner_id INTEGER NOT NULL, title TEXT NOT NULL, description TEXT, color TEXT,
      front_lang TEXT, share_mode TEXT NOT NULL DEFAULT 'off', share_token TEXT, deadline TEXT, created_at TEXT, updated_at TEXT);
    CREATE UNIQUE INDEX IF NOT EXISTS fc_decks_token ON fc_decks(share_token);
    CREATE TABLE IF NOT EXISTS fc_cards (id INTEGER PRIMARY KEY AUTOINCREMENT, deck_id INTEGER NOT NULL, pos_idx INTEGER NOT NULL, front TEXT NOT NULL, back TEXT NOT NULL,
      pron TEXT, kind TEXT, example TEXT, example_vi TEXT, image TEXT);
    CREATE INDEX IF NOT EXISTS fc_cards_deck ON fc_cards(deck_id, pos_idx);
    CREATE TABLE IF NOT EXISTS fc_assign (deck_id INTEGER NOT NULL, user_id INTEGER NOT NULL, assigned_at TEXT, PRIMARY KEY (deck_id, user_id));
    CREATE TABLE IF NOT EXISTS fc_deck_groups (deck_id INTEGER NOT NULL, group_id INTEGER NOT NULL, PRIMARY KEY (deck_id, group_id));
    CREATE TABLE IF NOT EXISTS fc_progress (deck_id INTEGER NOT NULL, user_id INTEGER NOT NULL, card_id INTEGER NOT NULL, box INTEGER NOT NULL DEFAULT 0, due TEXT,
      seen INTEGER NOT NULL DEFAULT 0, wrong INTEGER NOT NULL DEFAULT 0, starred INTEGER NOT NULL DEFAULT 0, updated_at TEXT, PRIMARY KEY (user_id, card_id));
    CREATE TABLE IF NOT EXISTS fc_results (id INTEGER PRIMARY KEY AUTOINCREMENT, deck_id INTEGER NOT NULL, user_id INTEGER, guest_name TEXT, mode TEXT NOT NULL,
      score INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL DEFAULT 0, ms INTEGER, at TEXT);
    CREATE INDEX IF NOT EXISTS fc_results_deck ON fc_results(deck_id, mode)`);

  const one = (sql, ...a) => db.prepare(sql).get(...a);
  const all = (sql, ...a) => db.prepare(sql).all(...a);
  const run = (sql, ...a) => db.prepare(sql).run(...a);
  const bad = (res, msg, code) => res.status(code || 400).json({ error: msg });
  const staff = requireRole('teacher', 'admin');
  const MOCK = !!(ai && ai.aiMock && ai.aiMock());
  const aiReady = () => MOCK || !!(ai && ai.aiEnabled && ai.aiEnabled());
  const hits = new Map();
  function limit(key, max, ms) { const t = Date.now(), a = (hits.get(key) || []).filter((x) => x > t - ms); if (a.length >= max) { hits.set(key, a); return false; } a.push(t); hits.set(key, a); if (hits.size > 5000) hits.clear(); return true; }

  // ───────── bộ thẻ ─────────
  const deckOf = (id) => one('SELECT * FROM fc_decks WHERE id=?', Number(id) || 0);
  const cardsOf = (id) => all('SELECT id, front, back, pron, kind, example, example_vi, image FROM fc_cards WHERE deck_id=? ORDER BY pos_idx, id', id).map((c) => Object.assign({}, c, { id: Number(c.id) }));
  const canManage = (user, d) => !!d && (user.role === 'admin' || Number(d.owner_id) === Number(user.id));
  const expired = (v) => { if (!v) return false; const t = Date.parse(String(v).length === 10 ? v + 'T23:59:59+07:00' : String(v) + (/[zZ]|[+-]\d\d:?\d\d$/.test(v) ? '' : '+07:00')); return t > 0 && t < Date.now(); };
  function cleanCard(c) {
    const image = s(c && c.image, 300);
    return { id: Number(c && c.id) || 0, front: s(c && c.front, 300), back: s(c && c.back, 600), pron: s(c && c.pron, 90), kind: s(c && c.kind, 20), example: s(c && c.example, 400), example_vi: s(c && c.example_vi, 400),
      image: /^\/uploads\/[A-Za-z0-9._-]+$/.test(image) ? image : '' };   // chỉ nhận ảnh đã tải lên web này
  }
  function cleanDeck(b) {
    const title = s(b && b.title, 100); if (!title) throw new Error('Hãy đặt tên cho bộ thẻ.');
    const cards = (Array.isArray(b.cards) ? b.cards : []).map(cleanCard).filter((c) => c.front || c.back);
    if (cards.length < 1) throw new Error('Bộ thẻ cần ít nhất 1 thẻ.');
    if (cards.length > MAX_CARDS) throw new Error('Mỗi bộ tối đa ' + MAX_CARDS + ' thẻ — hãy chia thành nhiều bộ.');
    cards.forEach((c, i) => { if (!c.front || (!c.back && !c.image)) throw new Error('Thẻ số ' + (i + 1) + ': cần đủ mặt trước và mặt sau.'); });
    return { title, description: s(b.description, 300), color: /^#[0-9a-fA-F]{6}$/.test(b.color || '') ? b.color : '#6F58EE', front_lang: b.front_lang === 'vi' ? 'vi' : 'en', cards };
  }
  function saveCards(deckId, cards) {
    const old = new Set(all('SELECT id FROM fc_cards WHERE deck_id=?', deckId).map((r) => Number(r.id))), keep = new Set();
    cards.forEach((c, i) => {
      if (c.id && old.has(c.id) && !keep.has(c.id)) { keep.add(c.id); run('UPDATE fc_cards SET pos_idx=?, front=?, back=?, pron=?, kind=?, example=?, example_vi=?, image=? WHERE id=? AND deck_id=?', i, c.front, c.back, c.pron, c.kind, c.example, c.example_vi, c.image, c.id, deckId); }
      else run('INSERT INTO fc_cards (deck_id,pos_idx,front,back,pron,kind,example,example_vi,image) VALUES (?,?,?,?,?,?,?,?,?)', deckId, i, c.front, c.back, c.pron, c.kind, c.example, c.example_vi, c.image);
    });
    old.forEach((id) => { if (!keep.has(id)) { run('DELETE FROM fc_cards WHERE id=?', id); run('DELETE FROM fc_progress WHERE card_id=?', id); } });
  }
  function createDeck(ownerId, d) {
    const r = run('INSERT INTO fc_decks (owner_id,title,description,color,front_lang,created_at,updated_at) VALUES (?,?,?,?,?,?,?)', ownerId, d.title, d.description, d.color, d.front_lang, now(), now());
    const id = Number(r.lastInsertRowid); saveCards(id, d.cards); return id;
  }

  app.get('/api/flashcards/decks', staff, (req, res) => {
    const rows = all('SELECT d.*, u.name AS owner_name, (SELECT COUNT(*) FROM fc_cards c WHERE c.deck_id=d.id) AS n, (SELECT COUNT(*) FROM fc_assign a WHERE a.deck_id=d.id) AS assigned,' +
      ' (SELECT COUNT(DISTINCT p.user_id) FROM fc_progress p WHERE p.deck_id=d.id) AS studied FROM fc_decks d LEFT JOIN users u ON u.id=d.owner_id' + (req.user.role === 'admin' ? '' : ' WHERE d.owner_id=?') + ' ORDER BY d.updated_at DESC LIMIT 400', ...(req.user.role === 'admin' ? [] : [req.user.id]));
    let lesson = [];
    try { lesson = all('SELECT id, title FROM lesson_sets' + (req.user.role === 'admin' ? '' : ' WHERE teacher_id=?') + ' ORDER BY id DESC LIMIT 100', ...(req.user.role === 'admin' ? [] : [req.user.id])); } catch (e) { /* chưa có bảng */ }
    res.json({ decks: rows.map((d) => ({ id: Number(d.id), title: d.title, description: d.description, color: d.color, n: d.n, assigned: d.assigned, studied: d.studied, share_mode: d.share_mode, token: d.share_mode === 'off' ? null : d.share_token, deadline: d.deadline, owner: d.owner_name, updated_at: d.updated_at })), lesson_sets: lesson.map((l) => ({ id: Number(l.id), title: l.title })), ai_ready: aiReady() });
  });
  app.get('/api/flashcards/decks/:id/edit', staff, (req, res) => {
    const d = deckOf(req.params.id); if (!canManage(req.user, d)) return bad(res, 'Không tìm thấy bộ thẻ.', 404);
    res.json({ deck: { id: Number(d.id), title: d.title, description: d.description, color: d.color, front_lang: d.front_lang }, cards: cardsOf(d.id), ai_ready: aiReady() });
  });
  app.post('/api/flashcards/decks', staff, (req, res) => {
    let d; try { d = cleanDeck(req.body || {}); } catch (e) { return bad(res, e.message); }
    if (one('SELECT COUNT(*) n FROM fc_decks WHERE owner_id=?', req.user.id).n >= MAX_DECKS) return bad(res, 'Bạn đã có ' + MAX_DECKS + ' bộ thẻ, hãy xoá bớt bộ cũ.');
    res.json({ ok: true, id: createDeck(req.user.id, d) });
  });
  app.put('/api/flashcards/decks/:id', staff, (req, res) => {
    const old = deckOf(req.params.id); if (!canManage(req.user, old)) return bad(res, 'Không tìm thấy bộ thẻ.', 404);
    let d; try { d = cleanDeck(req.body || {}); } catch (e) { return bad(res, e.message); }
    run('UPDATE fc_decks SET title=?, description=?, color=?, front_lang=?, updated_at=? WHERE id=?', d.title, d.description, d.color, d.front_lang, now(), old.id); saveCards(Number(old.id), d.cards);
    res.json({ ok: true, id: Number(old.id) });
  });
  app.delete('/api/flashcards/decks/:id', staff, (req, res) => {
    const d = deckOf(req.params.id); if (!canManage(req.user, d)) return bad(res, 'Không tìm thấy bộ thẻ.', 404);
    ['fc_cards', 'fc_assign', 'fc_deck_groups', 'fc_progress', 'fc_results'].forEach((t) => run('DELETE FROM ' + t + ' WHERE deck_id=?', d.id)); run('DELETE FROM fc_decks WHERE id=?', d.id);
    res.json({ ok: true });
  });
  app.post('/api/flashcards/decks/:id/copy', staff, (req, res) => {
    const d = deckOf(req.params.id); if (!canManage(req.user, d)) return bad(res, 'Không tìm thấy bộ thẻ.', 404);
    res.json({ ok: true, id: createDeck(req.user.id, { title: s('Bản sao — ' + d.title, 100), description: d.description, color: d.color, front_lang: d.front_lang, cards: cardsOf(d.id).map((c) => Object.assign(c, { id: 0 })) }) });
  });
  // tạo bộ thẻ từ "Bộ từ theo bài học" đã có
  app.post('/api/flashcards/from-lesson/:id', staff, (req, res) => {
    const l = one('SELECT * FROM lesson_sets WHERE id=?', Number(req.params.id) || 0);
    if (!l || (req.user.role !== 'admin' && Number(l.teacher_id) !== Number(req.user.id))) return bad(res, 'Không tìm thấy bộ từ.', 404);
    let arr = []; try { arr = JSON.parse(l.cards); } catch (e) { arr = []; }
    const cards = arr.map((c) => cleanCard({ front: c.word, back: c.vi || c.simple, pron: c.ipa, kind: c.pos, example: c.example })).filter((c) => c.front && c.back);
    if (!cards.length) return bad(res, 'Bộ từ này không có thẻ nào.');
    res.json({ ok: true, id: createDeck(req.user.id, { title: s(l.title, 100), description: 'Tạo từ Bộ từ theo bài học', color: '#6F58EE', front_lang: 'en', cards }) });
  });

  // ───────── nhập từ file / ảnh / AI ─────────
  const HEAD = /^(mặt trước|từ vựng|từ|word|front|câu hỏi|question|thuật ngữ|term)$/i;
  function textToCards(text) {
    const out = []; let first = true;
    for (const raw of String(text || '').replace(/\r/g, '').split('\n')) {
      const line = raw.replace(/\s+$/, ''); if (!line.trim()) continue;
      let cols = line.includes('\t') ? line.split('\t') : line.includes('|') ? line.split('|') : line.split(/\s+[-–—:=]\s+|\s*;\s*/);
      cols = cols.map((x) => x.trim());
      if (first) { first = false; if (HEAD.test(cols[0])) continue; }
      if (cols.length < 2 || !cols[0] || !cols[1]) { if (cols[0]) out.push({ front: cols[0], back: '' }); continue; }
      out.push({ front: cols[0], back: cols[1], pron: cols[2] || '', example: cols[3] || '', example_vi: cols[4] || '' });
      if (out.length >= MAX_CARDS) break;
    }
    return out.map(cleanCard);
  }
  // CSV kiểu Excel: tách theo , hoặc ; (có dấu ngoặc kép) → Tab
  function csvToTabs(text) {
    const first = text.split('\n').find((l) => l.trim()) || ''; if (first.includes('\t') || (first.includes('|') && !first.includes(','))) return text;
    const delim = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
    return text.split('\n').map((l) => { const cells = []; let c = '', q = false; for (let i = 0; i < l.length; i++) { const ch = l[i]; if (q) { if (ch === '"') { if (l[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === delim) { cells.push(c); c = ''; } else c += ch; } cells.push(c); return cells.join('\t'); }).join('\n');
  }
  const CARD_ITEM = { type: 'object', properties: { front: { type: 'string' }, back: { type: 'string' }, pron: { type: 'string' }, kind: { type: 'string' }, example: { type: 'string' }, example_vi: { type: 'string' } }, required: ['front', 'back', 'pron', 'kind', 'example', 'example_vi'] };
  const SCHEMA = { type: 'object', properties: { cards: { type: 'array', items: CARD_ITEM }, notes: { type: 'string' } }, required: ['cards', 'notes'] };
  const RULES = { vocab: 'VOCABULARY cards: front = the English word or phrase; back = natural Vietnamese meaning (short); pron = British IPA between slashes; kind = part of speech (n, v, adj, adv, prep, phr v, idiom, phr); example = one natural English sentence (8-18 words) using the word; example_vi = its Vietnamese translation.',
    free: 'FREE study cards (grammar, sentence patterns, questions and answers, facts): front = the question / prompt / term; back = the correct, concise answer or explanation (Vietnamese is fine for explanations); pron = "" unless the front is a single English word; kind = ""; example = an illustrative English sentence or ""; example_vi = its Vietnamese translation or "".' };
  const SYS = (type) => 'You create flashcards for Vietnamese learners of English. ' + RULES[type] + ' Never invent facts; if unsure, say so briefly in "notes". "notes" is one short Vietnamese sentence or "". Return at most 60 cards, no duplicates.';
  async function aiCards(type, user, files) {
    if (MOCK) return { cards: [{ front: 'reluctant', back: 'miễn cưỡng', pron: '/rɪˈlʌk.tənt/', kind: 'adj', example: '[giả lập] He was reluctant to go.', example_vi: '[giả lập]' }, { front: 'accommodation', back: 'chỗ ở', pron: '/əˌkɒm.əˈdeɪ.ʃən/', kind: 'n', example: '[giả lập]', example_vi: '' }], notes: '[giả lập]' };
    return ai.generateJSON({ system: SYS(type), user, schema: SCHEMA, maxTokens: 8192, temperature: 0.2, files });
  }
  const mem = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 1 } });
  function sniff(b, name) {
    const ext = (/\.([A-Za-z0-9]+)$/.exec(name || '') || [])[1] || '', e = ext.toLowerCase();
    if (b.length > 8 && b[0] === 0xff && b[1] === 0xd8) return { k: 'image', mime: 'image/jpeg' };
    if (b.slice(0, 4).toString('hex') === '89504e47') return { k: 'image', mime: 'image/png' };
    if (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP') return { k: 'image', mime: 'image/webp' };
    if (b.slice(0, 5).toString() === '%PDF-') return { k: 'pdf', mime: 'application/pdf' };
    if (b.length > 4 && b.readUInt32LE(0) === 0x04034b50 && (e === 'xlsx' || e === 'docx')) return { k: e };
    if (['csv', 'tsv', 'txt'].includes(e) && !b.slice(0, 2000).includes(0)) return { k: 'text' };
    return { k: '' };
  }
  app.post('/api/flashcards/import', staff, (req, res) => {
    mem.single('file')(req, res, async (err) => {
      if (err) return bad(res, err.code === 'LIMIT_FILE_SIZE' ? 'File quá lớn (tối đa 8MB).' : 'Không nhận được file.');
      const f = req.file; if (!f || !f.buffer || !f.buffer.length) return bad(res, 'Chưa chọn file.');
      const type = (req.query || {}).type === 'free' ? 'free' : 'vocab', k = sniff(f.buffer, f.originalname);
      try {
        let text = '';
        if (k.k === 'xlsx') text = xlsxToText(f.buffer); else if (k.k === 'docx') text = docxToText(f.buffer);
        else if (k.k === 'text') text = csvToTabs(f.buffer.toString('utf8').replace(/^﻿/, ''));
        else if (k.k !== 'image' && k.k !== 'pdf') return bad(res, 'Chỉ nhận ảnh (JPG, PNG, WEBP), PDF, Word (.docx), Excel (.xlsx), .csv hoặc .txt.');
        // file đã đúng 2 cột → đọc thẳng, không tốn lượt AI
        if (text) { const cards = textToCards(text), full = cards.filter((c) => c.front && c.back); if (full.length && full.length >= Math.ceil(cards.length * 0.7)) return res.json({ ok: true, via: 'file', cards: cards.slice(0, MAX_CARDS), notes: full.length < cards.length ? 'Có ' + (cards.length - full.length) + ' dòng thiếu mặt sau — hãy điền thêm hoặc bấm "AI điền giúp".' : '' }); }
        if (!aiReady()) return bad(res, 'AI chưa sẵn sàng nên chưa đọc được file này. Hãy dùng file mẫu 2 cột (Mặt trước | Mặt sau).', 503);
        if (!limit('imp:' + req.user.id, 30, 3600e3)) return bad(res, 'Bạn đã dùng AI nhiều trong 1 giờ qua, thử lại sau ít phút.', 429);
        if (text && !text.trim()) return bad(res, 'File không có nội dung chữ.');
        const files = k.k === 'image' || k.k === 'pdf' ? [{ mime: k.mime, data: f.buffer.toString('base64') }] : undefined;
        const r = await aiCards(type, files ? 'Make flashcards from the attached ' + (k.k === 'pdf' ? 'document.' : 'image.') : 'Make flashcards from this material:\n' + text.slice(0, 15000), files);
        const cards = (Array.isArray(r && r.cards) ? r.cards : []).map(cleanCard).filter((c) => c.front);
        if (!cards.length) return bad(res, 'Không tạo được thẻ nào từ file này' + (r && r.notes ? ' — ' + s(r.notes, 160) : '. Hãy thử ảnh rõ hơn.'), 422);
        res.json({ ok: true, via: 'ai', cards, notes: s(r.notes, 200) });
      } catch (e) { console.error('[flashcards/import]', e.message); bad(res, 'Không đọc được file, vui lòng thử lại.', 500); }
    });
  });
  // dán văn bản · AI theo chủ đề · AI điền phần còn thiếu
  app.post('/api/flashcards/parse', staff, (req, res) => { const cards = textToCards(s((req.body || {}).text, 40000)); if (!cards.length) return bad(res, 'Chưa đọc được thẻ nào. Mỗi dòng một thẻ: mặt trước | mặt sau.'); res.json({ ok: true, cards }); });
  app.post('/api/flashcards/ai', staff, async (req, res) => {
    const b = req.body || {}, type = b.type === 'free' ? 'free' : 'vocab';
    if (!aiReady()) return bad(res, 'AI chưa sẵn sàng.', 503);
    if (!limit('ai:' + req.user.id, 60, 3600e3)) return bad(res, 'Bạn đã dùng AI nhiều trong 1 giờ qua, thử lại sau ít phút.', 429);
    try {
      if (Array.isArray(b.cards)) {   // điền phần còn thiếu
        const cards = b.cards.slice(0, 40).map(cleanCard).filter((c) => c.front); if (!cards.length) return bad(res, 'Chưa có thẻ nào để điền.');
        const r = await aiCards(type, 'Complete these cards. Keep "front" EXACTLY as given and the same order; keep any non-empty field unchanged; fill every empty field:\n' + JSON.stringify(cards.map((c) => ({ front: c.front, back: c.back, pron: c.pron, kind: c.kind, example: c.example, example_vi: c.example_vi }))));
        const got = (Array.isArray(r && r.cards) ? r.cards : []).map(cleanCard);
        return res.json({ ok: true, cards: cards.map((c) => { const g = got.find((x) => x.front.toLowerCase() === c.front.toLowerCase()) || {}; const o = Object.assign({}, c); ['back', 'pron', 'kind', 'example', 'example_vi'].forEach((k) => { if (!o[k] && g[k]) o[k] = g[k]; }); return o; }) });
      }
      const topic = s(b.topic, 200), count = Math.max(4, Math.min(40, Number(b.count) || 15)), level = s(b.level, 20) || 'B1';
      if (!topic) return bad(res, 'Hãy nhập chủ đề.');
      const r = await aiCards(type, 'Make exactly ' + count + ' flashcards for CEFR level ' + level + ' about this topic: ' + topic);
      const cards = (Array.isArray(r && r.cards) ? r.cards : []).map(cleanCard).filter((c) => c.front && c.back).slice(0, count);
      if (!cards.length) return bad(res, 'AI chưa tạo được thẻ, hãy thử lại.', 422);
      res.json({ ok: true, cards, notes: s(r.notes, 200) });
    } catch (e) { console.error('[flashcards/ai]', e.message); bad(res, 'AI đang bận, vui lòng thử lại sau.', 500); }
  });
  const TPL = {
    vocab: { file: 'mau-flashcard-tu-vung.xlsx', header: ['Từ vựng', 'Nghĩa tiếng Việt', 'Phiên âm (không bắt buộc)', 'Câu ví dụ (không bắt buộc)', 'Dịch câu ví dụ'], widths: [24, 30, 24, 46, 40],
      ex: [['reluctant', 'miễn cưỡng', '/rɪˈlʌk.tənt/', 'He was reluctant to leave the party.', 'Anh ấy không muốn rời bữa tiệc.'], ['run out of', 'hết, cạn', '', 'We have run out of milk.', 'Chúng ta hết sữa rồi.']] },
    free: { file: 'mau-flashcard-hai-mat.xlsx', header: ['Mặt trước', 'Mặt sau', 'Ghi chú đọc (không bắt buộc)', 'Ví dụ (không bắt buộc)', 'Dịch ví dụ'], widths: [40, 48, 24, 40, 36],
      ex: [['Cấu trúc thì hiện tại hoàn thành?', 'S + have/has + V3/ed', '', 'I have lived here for five years.', 'Tôi đã sống ở đây 5 năm.'], ['What is the past of "go"?', 'went', '', '', '']] },
  };
  app.get('/api/flashcards/template.xlsx', staff, (req, res) => {
    const t = TPL[(req.query || {}).type === 'free' ? 'free' : 'vocab'];
    const buf = buildXlsx([{ name: 'Nhập liệu', header: t.header, widths: t.widths, rows: [] }, { name: 'Ví dụ', header: t.header, widths: t.widths, rows: t.ex },
      { name: 'Hướng dẫn', widths: [110], lines: ['Mẫu nhập flashcard — English With Tom', '', '1. Điền vào trang "Nhập liệu" từ dòng 2, mỗi dòng là một thẻ (tối đa ' + MAX_CARDS + ' thẻ).', '2. Chỉ cột 1 và cột 2 là bắt buộc. Cột 2 để trống thì bấm "AI điền giúp" trên web.', '3. Lưu file (.xlsx), vào Flashcard → Tạo bộ mới → thả file vào khung nhập.'] }]);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); res.setHeader('Content-Disposition', 'attachment; filename="' + t.file + '"'); res.setHeader('Cache-Control', 'no-store'); res.send(buf);
  });

  // ───────── chia sẻ link & giao lớp ─────────
  app.post('/api/flashcards/decks/:id/share', staff, (req, res) => {
    const d = deckOf(req.params.id); if (!canManage(req.user, d)) return bad(res, 'Không tìm thấy bộ thẻ.', 404);
    const b = req.body || {}, mode = ['off', 'guest', 'login'].includes(b.mode) ? b.mode : 'off';
    const token = !d.share_token || b.regen ? crypto.randomBytes(12).toString('base64url') : d.share_token;
    run('UPDATE fc_decks SET share_mode=?, share_token=? WHERE id=?', mode, token, d.id);
    res.json({ ok: true, mode, token: mode === 'off' ? null : token });
  });
  app.get('/api/flashcards/targets', staff, (req, res) => {
    const groups = all('SELECT g.id, g.name, (SELECT COUNT(*) FROM group_members m WHERE m.group_id=g.id AND m.user_id IS NOT NULL) AS n FROM groups g' + (req.user.role === 'admin' ? '' : ' WHERE g.teacher_id=?') + ' ORDER BY g.name', ...(req.user.role === 'admin' ? [] : [req.user.id]));
    res.json({ groups: groups.map((g) => ({ id: Number(g.id), name: g.name, n: g.n })), students: all("SELECT id,name,email FROM users WHERE role='student' ORDER BY name COLLATE NOCASE LIMIT 1500").map((u) => ({ id: Number(u.id), name: u.name, email: u.email })) });
  });
  function give(d, uid, extra) {
    if (!Number(run('INSERT OR IGNORE INTO fc_assign (deck_id,user_id,assigned_at) VALUES (?,?,?)', d.id, uid, now()).changes || 0)) return false;
    try { notifyUser(uid, 'flashcards', '🎴 Bộ flashcard mới: ' + d.title + (extra || ''), 'Vào học và ôn thẻ' + (d.deadline ? ' · hạn ' + String(d.deadline).replace('T', ' ') : ''), 'flashcard.html?id=' + d.id); } catch (e) { /* bỏ qua */ }
    return true;
  }
  app.post('/api/flashcards/decks/:id/assign', staff, (req, res) => {
    const d = deckOf(req.params.id); if (!canManage(req.user, d)) return bad(res, 'Không tìm thấy bộ thẻ.', 404);
    const b = req.body || {}, users = new Set();
    const deadline = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(b.deadline || '') ? b.deadline : null;
    if (deadline && expired(deadline)) return bad(res, 'Hạn học đã qua.');
    const mine = (gid) => !!one('SELECT 1 x FROM groups WHERE id=?' + (req.user.role === 'admin' ? '' : ' AND teacher_id=?'), ...(req.user.role === 'admin' ? [gid] : [gid, req.user.id]));
    const gids = (Array.isArray(b.group_ids) ? b.group_ids : []).map(Number).filter((g) => Number.isInteger(g) && mine(g));
    gids.forEach((gid) => all('SELECT user_id FROM group_members WHERE group_id=? AND user_id IS NOT NULL', gid).forEach((r) => users.add(Number(r.user_id))));
    (Array.isArray(b.user_ids) ? b.user_ids : []).slice(0, 500).map(Number).filter(Number.isInteger).forEach((u) => { if (one("SELECT 1 x FROM users WHERE id=? AND role='student'", u)) users.add(u); });
    if (!users.size && !gids.length) return bad(res, 'Hãy chọn lớp hoặc học sinh.');
    run('UPDATE fc_decks SET deadline=? WHERE id=?', deadline, d.id); d.deadline = deadline;
    gids.forEach((gid) => run('INSERT OR IGNORE INTO fc_deck_groups (deck_id,group_id) VALUES (?,?)', d.id, gid));   // học sinh vào lớp muộn vẫn nhận
    let added = 0; users.forEach((u) => { if (give(d, u)) added++; });
    res.json({ ok: true, added, already: users.size - added, groups: gids.length });
  });
  app.delete('/api/flashcards/decks/:id/assign', staff, (req, res) => {
    const d = deckOf(req.params.id); if (!canManage(req.user, d)) return bad(res, 'Không tìm thấy bộ thẻ.', 404);
    run('DELETE FROM fc_assign WHERE deck_id=?', d.id); run('DELETE FROM fc_deck_groups WHERE deck_id=?', d.id); run('UPDATE fc_decks SET deadline=NULL WHERE id=?', d.id);
    res.json({ ok: true });
  });
  const joinClass = (user, gid, gname) => {
    let n = 0;
    for (const d of all('SELECT d.* FROM fc_deck_groups g JOIN fc_decks d ON d.id=g.deck_id WHERE g.group_id=?', gid)) { if (!expired(d.deadline) && give(d, Number(user.id), ' (lớp ' + gname + ')')) n++; }
    return n;
  };
  if (app.locals.classJoin) app.locals.classJoin.push(joinClass);
  if (app.locals.classCatch) app.locals.classCatch.push((user) => { for (const g of all('SELECT g.id, g.name FROM group_members m JOIN groups g ON g.id=m.group_id WHERE m.user_id=?', user.id)) joinClass(user, g.id, g.name); });

  // ───────── học ─────────
  const progressOf = (deckId, uid) => { const o = {}; all('SELECT card_id, box, due, seen, wrong, starred FROM fc_progress WHERE deck_id=? AND user_id=?', deckId, uid).forEach((p) => { o[Number(p.card_id)] = { box: p.box, due: p.due, seen: p.seen, wrong: p.wrong, starred: !!p.starred }; }); return o; };
  const publicDeck = (d) => ({ id: Number(d.id), title: d.title, description: d.description, color: d.color, front_lang: d.front_lang, deadline: d.deadline, owner: (one('SELECT name FROM users WHERE id=?', d.owner_id) || {}).name || '' });
  app.get('/api/flashcards/assigned', requireAuth, (req, res) => {
    if (app.locals.runClassCatch) app.locals.runClassCatch(req.user);
    const rows = all('SELECT d.*, u.name AS owner_name, (SELECT COUNT(*) FROM fc_cards c WHERE c.deck_id=d.id) AS n, (SELECT COUNT(*) FROM fc_progress p WHERE p.deck_id=d.id AND p.user_id=? AND p.box>=4) AS mastered,' +
      ' (SELECT COUNT(*) FROM fc_progress p WHERE p.deck_id=d.id AND p.user_id=? AND p.seen>0 AND p.due<=?) AS due FROM fc_assign a JOIN fc_decks d ON d.id=a.deck_id LEFT JOIN users u ON u.id=d.owner_id WHERE a.user_id=? ORDER BY a.assigned_at DESC LIMIT 200', req.user.id, req.user.id, new Date().toISOString(), req.user.id);
    res.json({ decks: rows.map((d) => ({ id: Number(d.id), title: d.title, description: d.description, color: d.color, n: d.n, mastered: d.mastered, due: d.due, deadline: d.deadline, owner: d.owner_name })) });
  });
  const canStudy = (user, d) => !!d && (canManage(user, d) || !!one('SELECT 1 x FROM fc_assign WHERE deck_id=? AND user_id=?', d.id, user.id) || d.share_mode !== 'off' && !!one('SELECT 1 x FROM fc_progress WHERE deck_id=? AND user_id=?', d.id, user.id));
  app.get('/api/flashcards/study/:id', requireAuth, (req, res) => {
    const d = deckOf(req.params.id); if (!canStudy(req.user, d)) return bad(res, 'Bộ thẻ này chưa được giao cho bạn.', 404);
    res.json({ deck: publicDeck(d), cards: cardsOf(d.id), progress: progressOf(d.id, req.user.id), me: { name: req.user.name }, owner: canManage(req.user, d) });
  });
  const byToken = (tk) => (/^[A-Za-z0-9_-]{16}$/.test(tk || '') ? one("SELECT * FROM fc_decks WHERE share_token=? AND share_mode<>'off'", tk) : null);
  app.get('/api/flashcards/public/:token', (req, res) => {
    const d = byToken(req.params.token); if (!d) return bad(res, 'Link này không còn hiệu lực. Hãy hỏi lại giáo viên.', 404);
    if (!req.user && d.share_mode === 'login') return res.status(401).json({ error: 'Giáo viên yêu cầu đăng nhập để học bộ thẻ này.', need_login: true });
    res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex');
    res.json({ deck: publicDeck(d), cards: cardsOf(d.id), progress: req.user ? progressOf(d.id, req.user.id) : {}, me: req.user ? { name: req.user.name } : null });
  });
  // quyền ghi kết quả/tiến độ: theo token (link) hoặc theo id (được giao)
  function resolve(req) {
    const b = req.body || {};
    if (b.token) { const d = byToken(String(b.token)); if (!d || (!req.user && d.share_mode !== 'guest')) return null; return d; }
    const d = deckOf(b.deck_id); return req.user && canStudy(req.user, d) ? d : null;
  }
  app.post('/api/flashcards/progress', requireAuth, (req, res) => {
    const d = resolve(req); if (!d) return bad(res, 'Không có quyền.', 403);
    const b = req.body || {}, card = one('SELECT id FROM fc_cards WHERE id=? AND deck_id=?', Number(b.card_id) || 0, d.id); if (!card) return bad(res, 'Không tìm thấy thẻ.', 404);
    const p = one('SELECT * FROM fc_progress WHERE user_id=? AND card_id=?', req.user.id, card.id) || { box: 0, due: null, seen: 0, wrong: 0, starred: 0 };
    let { box, due, seen, wrong, starred } = p;
    if (b.starred !== undefined) starred = b.starred ? 1 : 0;
    if (['again', 'good', 'easy'].includes(b.grade)) {
      seen++; if (b.grade === 'again') { box = 0; wrong++; } else box = Math.min(5, box + (b.grade === 'easy' ? 2 : 1));
      due = new Date(Date.now() + BOX_DAYS[box] * 864e5 - (box ? 3600e3 * 4 : 0)).toISOString();
    }
    run('INSERT INTO fc_progress (deck_id,user_id,card_id,box,due,seen,wrong,starred,updated_at) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id,card_id) DO UPDATE SET box=excluded.box, due=excluded.due, seen=excluded.seen, wrong=excluded.wrong, starred=excluded.starred, updated_at=excluded.updated_at',
      d.id, req.user.id, card.id, box, due, seen, wrong, starred, now());
    res.json({ ok: true, p: { box, due, seen, wrong, starred: !!starred } });
  });
  app.post('/api/flashcards/result', (req, res) => {
    const d = resolve(req); if (!d) return bad(res, 'Không có quyền.', 403);
    const b = req.body || {}, mode = MODES.includes(b.mode) ? b.mode : null; if (!mode) return bad(res, 'Dữ liệu không hợp lệ.');
    const total = Math.max(0, Math.min(MAX_CARDS, Math.round(Number(b.total) || 0))), score = Math.max(0, Math.min(total, Math.round(Number(b.score) || 0)));
    const ms = mode === 'match' ? Math.max(1000, Math.min(36e5, Math.round(Number(b.ms) || 0))) : null;
    const name = req.user ? null : s(b.name, 30).replace(/[<>]/g, '');
    if (!req.user) { if (!name) return res.json({ ok: true, saved: false }); if (!limit('g:' + (req.clientIp || req.ip), 40, 3600e3) || one('SELECT COUNT(*) n FROM fc_results WHERE deck_id=? AND user_id IS NULL', d.id).n >= 1000) return bad(res, 'Đã nhận quá nhiều kết quả, thử lại sau.', 429); }
    else if (!limit('r:' + req.user.id, 200, 3600e3)) return bad(res, 'Bạn gửi quá nhanh.', 429);
    run('INSERT INTO fc_results (deck_id,user_id,guest_name,mode,score,total,ms,at) VALUES (?,?,?,?,?,?,?,?)', d.id, req.user ? req.user.id : null, name, mode, score, total, ms, now());
    res.json({ ok: true, saved: true });
  });
  // bảng xếp hạng ghép thẻ (thời gian tốt nhất của mỗi người)
  app.post('/api/flashcards/leaderboard', (req, res) => {
    const d = resolve(req); if (!d) return bad(res, 'Không có quyền.', 403);
    const rows = all("SELECT COALESCE(u.name, r.guest_name) AS name, MIN(r.ms) AS ms FROM fc_results r LEFT JOIN users u ON u.id=r.user_id WHERE r.deck_id=? AND r.mode='match' AND r.total=? GROUP BY COALESCE('u'||r.user_id, 'g'||r.guest_name) ORDER BY ms LIMIT 10", d.id, Math.round(Number((req.body || {}).total) || 6));
    res.json({ top: rows });
  });
  app.get('/api/flashcards/decks/:id/results', staff, (req, res) => {
    const d = deckOf(req.params.id); if (!canManage(req.user, d)) return bad(res, 'Không tìm thấy bộ thẻ.', 404);
    const n = one('SELECT COUNT(*) n FROM fc_cards WHERE deck_id=?', d.id).n;
    const users = all('SELECT u.id, u.name, u.email, MAX(x.assigned) AS assigned FROM (SELECT user_id, 1 AS assigned FROM fc_assign WHERE deck_id=? UNION ALL SELECT user_id, 0 FROM fc_progress WHERE deck_id=? UNION ALL SELECT user_id, 0 FROM fc_results WHERE deck_id=? AND user_id IS NOT NULL) x JOIN users u ON u.id=x.user_id GROUP BY u.id ORDER BY u.name COLLATE NOCASE', d.id, d.id, d.id);
    const stat = (uid) => {
      const p = one('SELECT SUM(CASE WHEN seen>0 THEN 1 ELSE 0 END) seen, SUM(CASE WHEN box>=4 THEN 1 ELSE 0 END) mastered, MAX(updated_at) last FROM fc_progress WHERE deck_id=? AND user_id=?', d.id, uid) || {};
      const q = one("SELECT MAX(score*100.0/NULLIF(total,0)) best FROM fc_results WHERE deck_id=? AND user_id=? AND mode<>'match'", d.id, uid) || {};
      const m = one("SELECT MIN(ms) ms FROM fc_results WHERE deck_id=? AND user_id=? AND mode='match'", d.id, uid) || {};
      const l = one('SELECT MAX(at) at FROM fc_results WHERE deck_id=? AND user_id=?', d.id, uid) || {};
      return { seen: p.seen || 0, mastered: p.mastered || 0, best: q.best == null ? null : Math.round(q.best), match_ms: m.ms || null, last: [p.last, l.at].filter(Boolean).sort().pop() || null };
    };
    const hard = all('SELECT c.front, c.back, SUM(p.wrong) AS wrong FROM fc_progress p JOIN fc_cards c ON c.id=p.card_id WHERE p.deck_id=? GROUP BY c.id HAVING SUM(p.wrong)>0 ORDER BY wrong DESC LIMIT 8', d.id);
    res.json({ title: d.title, n, deadline: d.deadline, students: users.map((u) => Object.assign({ name: u.name, email: u.email, assigned: !!u.assigned }, stat(u.id))), guests: all('SELECT guest_name AS name, mode, score, total, ms, at FROM fc_results WHERE deck_id=? AND user_id IS NULL ORDER BY id DESC LIMIT 200', d.id), hard });
  });
};

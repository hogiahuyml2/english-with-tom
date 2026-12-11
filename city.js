'use strict';
// 🏙️ EWT City — game xây thành phố. Máy chủ giữ toàn bộ trạng thái và kiểm tra giá, cấp, thời gian xây (trình duyệt chỉ hiển thị).
// Dùng chung ví xu 🪙 với EWT Garden / Luyện từ (bảng word_game.coins). Luật và danh mục nằm ở js/city-data.js (dùng chung với trình duyệt).
const crypto = require('crypto');
const C = require('./js/city-data.js');
const L = require('./js/city-learn.js');
require('./js/city-plans.js');   // nạp thêm các mẫu xây dựng vào C.PLANS

module.exports = function (app, { db, requireAuth, now, notifyUser }) {
  const J = (s, d) => { try { return JSON.parse(s); } catch (_) { return d; } };
  const one = (sql, ...a) => db.prepare(sql).get(...a);
  const vnDay = () => process.env.EWT_CITY_DAY || new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);   // EWT_CITY_DAY: chỉ để thử nghiệm trên máy
  const R = C.RULES, MATCH_DAY = 1000000;
  const festIds = () => C.festivalsOn(vnDay()), festBonus = () => festIds().reduce((a, id) => a + ((C.FEST_BY[id] || {}).bonus || 0), 0);
  const evOn = (id) => { if (festIds().indexOf(id) >= 0) return true; try { return !!(app.locals.gardenEvActive && app.locals.gardenEvActive(id)); } catch (_) { return false; } };
  const evList = () => { let l = []; try { l = app.locals.gardenEvList ? app.locals.gardenEvList() : []; } catch (_) { /* bỏ qua */ } return l.concat(festIds().filter((id) => l.indexOf(id) < 0)); };
  // kiểm tra chung: cấp thành phố, chương đã học, sự kiện đang diễn ra
  const itemGate = (st, s, it, role) => {
    if (s.level < it.lvl) return 'Cần thành phố cấp ' + it.lvl + ' để mở ' + it.vi + '.';
    if (it.ch && !st.chapters[it.ch] && role !== 'admin') return 'Hãy học xong chương “' + L.BY[it.ch].en + '” (' + L.BY[it.ch].vi + ') để mở ' + it.vi + '.';
    if (it.ev && !evOn(it.ev)) return it.vi + ' là vật phẩm sự kiện — chỉ có khi sự kiện đang diễn ra.';
    return '';
  };

  db.exec(`CREATE TABLE IF NOT EXISTS city (user_id INTEGER PRIMARY KEY, state TEXT NOT NULL, updated_at TEXT)`);
  const coinsOf = (uid) => { db.prepare('INSERT OR IGNORE INTO word_game (user_id) VALUES (?)').run(uid); return one('SELECT coins FROM word_game WHERE user_id=?', uid).coins; };
  const addCoins = (uid, n) => { db.prepare('INSERT OR IGNORE INTO word_game (user_id) VALUES (?)').run(uid); db.prepare('UPDATE word_game SET coins=coins+? WHERE user_id=?').run(n, uid); };
  const spend = (uid, n) => n <= 0 || db.prepare('UPDATE word_game SET coins=coins-? WHERE user_id=? AND coins>=?').run(n, uid, n).changes > 0;
  const bad = (res, msg, code) => res.status(code || 400).json({ error: msg });
  const faceOk = (f) => (Number.isInteger(f) && f >= 0 && f <= 3 ? f : undefined);          // hướng mặt trước (0 +y · 1 +x · 2 −y · 3 −x)
  const palOk = (c) => (typeof c === 'string' && C.PAL_BY[c] ? c : '');
  const tx = (fn) => { db.exec('BEGIN'); try { const r = fn(); if (r && r.err) db.exec('ROLLBACK'); else db.exec('COMMIT'); return r; } catch (e) { try { db.exec('ROLLBACK'); } catch (_) {} throw e; } };

  function fresh() { return { v: 2, th2: 1, districts: [0], roads: {}, bs: [], nid: 1, free: Object.assign({}, R.freeStart), tickets: 0, coupons: 0, q: { d: '', n: 0 }, chapters: {}, inv: {}, open: 1, lm: { d: '', n: 0 }, created: Date.now() }; }
  function load(uid) {
    const r = one('SELECT state FROM city WHERE user_id=?', uid); let st = r ? J(r.state, null) : null;
    if (!st || typeof st !== 'object') { st = fresh(); db.prepare('INSERT OR REPLACE INTO city (user_id,state,updated_at) VALUES (?,?,?)').run(uid, JSON.stringify(st), now()); }
    const mig = (st.v | 0) < 2; if (mig) { st.bs = Array.isArray(st.bs) ? st.bs : []; st.roads = st.roads && typeof st.roads === 'object' ? st.roads : {}; C.migrateState(st); }   // bản đồ cũ 72×48 → bản đồ mới (dịch nguyên vẹn)
    st.districts = (Array.isArray(st.districts) ? st.districts : [0]).filter((d) => C.DISTRICTS[d]); if (st.districts.indexOf(0) < 0) st.districts.unshift(0);
    st.roads = st.roads && typeof st.roads === 'object' ? st.roads : {}; st.bs = (Array.isArray(st.bs) ? st.bs : []).filter((b) => b && C.BY[b.k]);
    st.free = st.free || {}; st.tickets = st.tickets | 0; st.coupons = st.coupons | 0; st.q = st.q || { d: '', n: 0 }; st.chapters = st.chapters && typeof st.chapters === 'object' ? st.chapters : {}; st.lm = st.lm || { d: '', n: 0 }; st.inv = st.inv && typeof st.inv === 'object' ? st.inv : {}; st.open = st.open === 0 ? 0 : 1; st.nid = st.nid || (st.bs.reduce((m, b) => Math.max(m, b.i), 0) + 1);
    settle(st, Date.now());
    // đạt cấp thành phố đủ cao → quận tự mở MIỄN PHÍ (client thấy quận mới xuất hiện sẽ tung hoa chúc mừng)
    const lv = stats(st).level; let auto = false; C.DISTRICTS.forEach((d) => { if (st.districts.indexOf(d.id) < 0 && d.auto && lv >= d.auto) { st.districts.push(d.id); auto = true; try { notifyUser(uid, 'city_district', '🌸 Mở khoá miễn phí: ' + d.vi, 'Thành phố đạt cấp ' + lv + ' — khu đất mới đã mở cho bạn!', 'city.html'); } catch (_) { /* bỏ qua */ } } });
    // mã 'treehouse' từng bị dùng cho cả Nhà trên cây (2×2) lẫn Khách sạn (3×3) làm công trình phình ra đè hàng xóm → tách mã một lần
    const split = !st.th2; if (split) { st.th2 = 1; if (lv >= 79 || st.adminBonus) st.bs.forEach((b) => { if (b.k === 'treehouse' && b.t0 > Date.parse('2026-10-11T21:35:00+07:00')) b.k = 'treehousehotel'; }); }
    const fx = C.fixOverlaps(st);
    if (fx.moved || fx.stored) { try { notifyUser(uid, 'city_fix', '🏗️ EWT City đã tách các công trình bị đè nhau', (fx.moved ? fx.moved + ' công trình được dời sang ô trống gần đó (giữ nguyên cấp và màu). ' : '') + (fx.stored ? fx.stored + ' công trình được cất vào kho để bạn đặt lại.' : ''), '/city.html'); } catch (_) {} }
    if (mig || auto || split || fx.moved || fx.stored) db.prepare('UPDATE city SET state=?, updated_at=? WHERE user_id=?').run(JSON.stringify(st), now(), uid);
    return st;
  }
  const save = (uid, st) => db.prepare('UPDATE city SET state=?, updated_at=? WHERE user_id=?').run(JSON.stringify(st), now(), uid);
  // hoàn tất các công trình đã xây/nâng cấp xong
  function settle(st, t) { st.bs.forEach((b) => { if (b.tg > b.lv && b.t1 <= t) { if (b.lv === 0) b.last = b.t1; b.lv = b.tg; } }); }

  /* ───── số liệu thành phố ───── */
  function stats(st) {
    let pop = 0, hp = 0, n = 0;
    st.bs.forEach((b) => { if (b.lv > 0) { const it = C.BY[b.k]; pop += C.popOf(it, b.lv); hp += C.hpOf(it, b.lv); n++; } });
    const ratio = hp / (0.35 * pop + 10), happy = Math.round(40 + 60 * Math.min(1, ratio));
    const score = C.scoreOf(st.bs.map((b) => ({ k: b.k, lv: b.lv, bt: b.lv === 0 }))), level = C.levelOfScore(score), mult = (0.7 + 0.4 * (happy / 100)) * C.levelBonus(level);
    return { pop, hp, happy, mult, score, level, title: C.levelTitle(level), nextAt: C.LEVEL_AT[level] || null, n };
  }
  const pending = (b, s, t) => { if (b.lv <= 0) return 0; const it = C.BY[b.k], inc = C.incomeH(it, b.lv); if (!inc) return 0; const h = Math.min(R.incomeCapH, Math.max(0, (t - (b.last || t)) / 3600e3)); return Math.floor(inc * s.mult * (1 + festBonus()) * h); };
  function view(st, uid) {
    const t = Date.now(), s = stats(st);
    return { districts: st.districts, roads: Object.keys(st.roads).map(Number), bs: st.bs.map((b) => ({ i: b.i, k: b.k, x: b.x, y: b.y, lv: b.lv, tg: b.tg, t0: b.t0, t1: b.t1, pend: pending(b, s, t), f: faceOk(b.f), c: C.PAL_BY[b.c] ? b.c : undefined })),
      free: st.free, inv: st.inv, open: st.open, ev: evList(), tickets: st.tickets, coupons: st.coupons, stats: s, quizLeft: Math.max(0, R.quizDayCap - (st.q.d === vnDay() ? st.q.n : 0)), chapters: Object.keys(st.chapters), matchLeft: Math.max(0, MATCH_DAY - (st.lm.d === vnDay() ? st.lm.n : 0)), now: t, coins: coinsOf(uid) };
  }
  const reply = (res, st, uid, extra) => res.json(Object.assign({ city: view(st, uid) }, extra || {}));
  const getB = (st, id) => st.bs.find((b) => b.i === Number(id));

  app.get('/api/city', requireAuth, (req, res) => {
    const st = load(req.user.id);
    // tài khoản quản trị: tặng sẵn xu lớn MỘT lần để thử game (học sinh thì không — tự kiếm)
    if (req.user.role === 'admin' && !st.adminBonus) { st.adminBonus = 1; db.prepare('INSERT OR IGNORE INTO word_game (user_id) VALUES (?)').run(req.user.id); db.prepare('UPDATE word_game SET coins=MAX(coins, ?) WHERE user_id=?').run(999999999, req.user.id); }
    save(req.user.id, st); reply(res, st, req.user.id, { role: req.user.role });
  });

  /* ───── đặt công trình ───── */
  app.post('/api/city/place', requireAuth, (req, res) => {
    const b = req.body || {}, it = C.BY[String(b.k)], x = Number(b.x), y = Number(b.y), uid = req.user.id;
    if (!it || !Number.isInteger(x) || !Number.isInteger(y)) return bad(res, 'Yêu cầu không hợp lệ.');
    const out = tx(() => {
      const st = load(uid), s = stats(st);
      const gate = itemGate(st, s, it, req.user.role); if (gate) return { err: gate };
      const occ = C.buildOcc(st.bs), ok = C.canPlace(st, it, x, y, occ); if (!ok.ok) return { err: ok.err };
      if (st.free[it.k] > 0) { st.free[it.k]--; if (!st.free[it.k]) delete st.free[it.k]; }
      else if (st.inv[it.k] > 0) { st.inv[it.k]--; if (!st.inv[it.k]) delete st.inv[it.k]; }
      else if (!spend(uid, it.cost)) return { err: 'Chưa đủ xu (cần ' + it.cost + ' 🪙). Trả lời câu hỏi để kiếm thêm nhé!' };
      const t = Date.now(), nb = { i: st.nid++, k: it.k, x, y, lv: 0, tg: 1, t0: t, t1: t + C.buildSecs(it, 1) * 1000, last: t };
      if (faceOk(Number(b.f)) !== undefined && b.f !== null && b.f !== '') nb.f = faceOk(Number(b.f)); if (palOk(b.c)) nb.c = palOk(b.c);
      st.bs.push(nb); save(uid, st); return { st, id: nb.i };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { placed: out.id });
  });

  /* ───── XÂY TỰ ĐỘNG theo gợi ý: người chơi chọn nhiều món (kèm số lượng), hệ thống tự tìm chỗ đất hợp lý (ưu tiên giáp đường, khối đất còn thưa) rồi xây ───── */
  const countIn = (occ, b) => { let n = 0; for (let yy = b.y; yy < b.y + b.h; yy++) for (let xx = b.x; xx < b.x + b.w; xx++) if (occ[C.idx(xx, yy)]) n++; return n; };
  function findSpot(st, it, d, occ) {
    const blocks = C.BLOCKS.filter((b) => b.d === d && b.w >= it.w && b.h >= it.h && (it.z === '*' || it.z.indexOf(b.z) >= 0)).map((b) => ({ b, n: countIn(occ, b) / (b.w * b.h) })).sort((a, c) => a.n - c.n);
    let any = null, why = '';
    for (const { b } of blocks) {
      for (let y = b.y; y + it.h <= b.y + b.h; y++) for (let x = b.x; x + it.w <= b.x + b.w; x++) {
        const ok = C.canPlace(st, it, x, y, occ); if (!ok.ok) { why = ok.err; continue; }
        const f = C.facingToRoad(st, it, x, y);
        if (f >= 0) return { x, y, f };
        if (!any) any = { x, y, f: -1 };
      }
    }
    return any ? any : { err: why || 'Không còn chỗ đất trống phù hợp trong quận này.' };
  }
  app.post('/api/city/auto-build', requireAuth, (req, res) => {
    const uid = req.user.id, list = (Array.isArray((req.body || {}).items) ? req.body.items : []).slice(0, 40);
    const want = []; list.forEach((r) => { const it = C.BY[String(r.k)], d = Number(r.d), n = Math.max(1, Math.min(10, Math.floor(Number(r.n)) || 1)); if (it && C.DISTRICTS[d]) for (let i = 0; i < n; i++) want.push({ it, d }); });
    if (!want.length) return bad(res, 'Chưa chọn công trình nào.');
    if (want.length > 60) return bad(res, 'Mỗi lần xây tối đa 60 công trình.');
    const out = tx(() => {
      const st = load(uid), s = stats(st); let occ = C.buildOcc(st.bs); const placed = [], failed = [];
      for (const { it, d } of want) {
        const gate = itemGate(st, s, it, req.user.role); if (gate) { failed.push({ k: it.k, why: gate }); continue; }
        if (st.districts.indexOf(d) < 0) { failed.push({ k: it.k, why: 'Quận này chưa mở.' }); continue; }
        const sp = findSpot(st, it, d, occ); if (sp.err) { failed.push({ k: it.k, why: sp.err }); continue; }
        if (st.free[it.k] > 0) { st.free[it.k]--; if (!st.free[it.k]) delete st.free[it.k]; }
        else if (st.inv[it.k] > 0) { st.inv[it.k]--; if (!st.inv[it.k]) delete st.inv[it.k]; }
        else if (!spend(uid, it.cost)) { failed.push({ k: it.k, why: 'Chưa đủ xu (cần ' + it.cost + ').' }); continue; }
        const t = Date.now(), nb = { i: st.nid++, k: it.k, x: sp.x, y: sp.y, lv: 0, tg: 1, t0: t, t1: t + C.buildSecs(it, 1) * 1000, last: t };
        if (sp.f >= 0) nb.f = sp.f;
        st.bs.push(nb); placed.push({ k: it.k, x: sp.x, y: sp.y, d }); occ = C.buildOcc(st.bs);
      }
      if (!placed.length) return { err: failed.length ? failed[0].why : 'Không xây được công trình nào.', failed };
      save(uid, st); return { st, placed, failed };
    });
    if (out.err) return res.status(400).json({ error: out.err, failed: out.failed || [] });
    reply(res, out.st, uid, { auto: { placed: out.placed, failed: out.failed } });
  });

  /* ───── DỰNG ĐỦ theo gợi ý: sắp xếp có tính toán (cụm công trình cùng loại, sát đường, cây xanh viền phố), gợi ý chỗ khác / thay thế khi hết đất ───── */
  const DECOR = { tree: 1, flower: 1, bench: 1, lamp: 1, orna: 1 };
  // mô phỏng bố trí: units = [{it}] trong quận d trên bản sao trạng thái; trả { placed:[{u,x,y,f}], left:[u] }
  function layoutUnits(st, d, units, occ, catAt) {
    const placed = [], left = [], order = units.map((u, n) => ({ u, n })).sort((a, b) => (b.u.it.w * b.u.it.h) - (a.u.it.w * a.u.it.h) || b.u.it.cost - a.u.it.cost || a.n - b.n);
    const blockOcc = new Map(); const blocksAll = C.BLOCKS.filter((b) => b.d === d);
    const fracOf = (b) => { let v = blockOcc.get(b); if (v == null) { v = countIn(occ, b) / (b.w * b.h); blockOcc.set(b, v); } return v; };
    const newCells = [];
    for (const { u } of order) {
      const it = u.it, blocks = blocksAll.filter((b) => b.w >= it.w && b.h >= it.h && (it.z === '*' || it.z.indexOf(b.z) >= 0)); let best = null;
      for (const b of blocks) {
        const fr = fracOf(b);
        for (let y = b.y; y + it.h <= b.y + b.h; y++) for (let x = b.x; x + it.w <= b.x + b.w; x++) {
          if (occ[C.idx(x, y)]) continue; const ok = C.canPlace(st, it, x, y, occ); if (!ok.ok) continue;
          const f = C.facingToRoad(st, it, x, y); let sc = f >= 0 ? 12 : 0, same = 0, any = 0;
          for (let a = -1; a <= it.w; a++) for (let c = -1; c <= it.h; c++) { if ((a >= 0 && a < it.w) && (c >= 0 && c < it.h)) continue; if ((a < 0 || a >= it.w) && (c < 0 || c >= it.h)) continue; const q = C.idx(x + a, y + c); if (C.inW(x + a, y + c) && occ[q]) { any++; if (catAt.get(q) === it.cat) same++; } }
          sc += Math.min(any, 4) * 1.5 + Math.min(same, 3) * 3;
          if (DECOR[it.cat]) { sc += f >= 0 ? 8 : -6; let near = 99; for (const nc of newCells) near = Math.min(near, Math.abs(nc[0] - x) + Math.abs(nc[1] - y)); if (near <= 4) sc += 6 - near; }
          else if (it.w * it.h >= 4) sc += (1 - fr) * 6;
          sc -= ((y - b.y) + (x - b.x)) * 0.01;
          if (!best || sc > best.sc) best = { sc, x, y, f };
        }
      }
      if (!best) { left.push(u); continue; }
      for (let a = 0; a < it.w; a++) for (let c = 0; c < it.h; c++) { occ[C.idx(best.x + a, best.y + c)] = 1; catAt.set(C.idx(best.x + a, best.y + c), it.cat); }
      blocksAll.forEach((b) => blockOcc.delete(b)); if (!DECOR[it.cat]) newCells.push([best.x, best.y]);
      placed.push({ u, x: best.x, y: best.y, f: best.f });
    }
    return { placed, left };
  }
  const catMap = (st) => { const m = new Map(); st.bs.forEach((b) => { const it = C.BY[b.k]; if (!it) return; for (let a = 0; a < it.w; a++) for (let c = 0; c < it.h; c++) m.set(C.idx(b.x + a, b.y + c), it.cat); }); return m; };
  const unitsOf = (rows) => { const u = []; (rows || []).forEach((r) => { const it = C.BY[String(r.k)]; if (!it) return; const n = Math.max(1, Math.min(12, Math.floor(Number(r.n)) || 1)); for (let i = 0; i < n; i++) u.push({ it }); }); return u; };
  // cây / hoa / đèn / ghế trang trí rẻ nhất đang mở khoá cho quận d
  function decoPool(st, s, d, role) { const names = ['tree', 'flowerbed', 'oak', 'bench', 'pine', 'streetlamp', 'lamp', 'birch', 'cherry', 'fountain']; return names.map((k) => C.BY[k]).filter((it) => it && it.ds.indexOf(d) >= 0 && it.w === 1 && it.h === 1 && !itemGate(st, s, it, role)); }
  // thử đặt lại nếu dỡ công trình b: có chỗ cho item không?
  const fitsAfterRemoving = (st, d, it, b) => { const st2 = Object.assign({}, st, { bs: st.bs.filter((x) => x.i !== b.i) }), occ = C.buildOcc(st2.bs); return layoutUnits(st2, d, [{ it }], occ, catMap(st2)).placed.length > 0; };

  app.post('/api/city/auto-plan', requireAuth, (req, res) => {
    const uid = req.user.id, b = req.body || {}, d = Number(b.d); if (!C.DISTRICTS[d]) return bad(res, 'Quận không hợp lệ.');
    const st = load(uid), s = stats(st); if (st.districts.indexOf(d) < 0) return bad(res, 'Quận này chưa mở.');
    const rows = (Array.isArray(b.items) ? b.items : []).slice(0, 30), occ = C.buildOcc(st.bs), cat = catMap(st), out = [], units = [];
    let cost = 0;
    rows.forEach((r, ri) => { const it = C.BY[String(r.k)]; const n = Math.max(1, Math.min(12, Math.floor(Number(r.n)) || 1)); if (!it) { out.push(null); return; } const gate = itemGate(st, s, it, req.user.role); if (gate) { out.push({ k: it.k, n, placed: 0, left: n, why: gate, alts: [], repl: [] }); return; } out.push({ k: it.k, n, placed: 0, left: 0, alts: [], repl: [] }); for (let i = 0; i < n; i++) units.push({ it, ri }); });
    const lay = layoutUnits(st, d, units, occ, cat);
    lay.placed.forEach((pl) => { out[pl.u.ri].placed++; cost += pl.u.it.cost; }); lay.left.forEach((u) => { out[u.ri].left++; });
    for (const row of out) {
      if (!row || !row.left || row.why) continue; const it = C.BY[row.k];
      for (const dd of st.districts) { if (dd === d || it.ds.indexOf(dd) < 0) continue; const o2 = C.buildOcc(st.bs), c2 = catMap(st), lu = []; for (let i = 0; i < row.left; i++) lu.push({ it }); const r2 = layoutUnits(st, dd, lu, o2, c2); if (r2.placed.length) row.alts.push({ d: dd, vi: C.DISTRICTS[dd].vi, n: r2.placed.length }); }
      row.alts.sort((a, c) => c.n - a.n); row.alts = row.alts.slice(0, 3);
      const cands = st.bs.filter((x) => C.DIST[C.idx(x.x, x.y)] === d && x.lv >= 1 && x.tg <= x.lv).map((x) => ({ x, it2: C.BY[x.k] })).filter((o) => o.it2 && o.it2.k !== it.k).sort((a, c) => (DECOR[c.it2.cat] ? 1 : 0) - (DECOR[a.it2.cat] ? 1 : 0) || a.it2.cost - c.it2.cost);
      for (const o of cands) { if (row.repl.length >= 3) break; if (fitsAfterRemoving(st, d, it, o.x)) { let paid = 0; for (let lv = 1; lv <= Math.max(1, o.x.lv); lv++) paid += C.itemCost(o.it2, lv); row.repl.push({ i: o.x.i, k: o.it2.k, vi: o.it2.vi, refund: Math.floor(paid * R.sellBack) }); } }
    }
    const pool = decoPool(st, s, d, req.user.role);
    res.json({ rows: out.filter(Boolean), cost, coins: coinsOf(uid), deco: pool.length ? pool.map((it) => it.vi) : [] });
  });

  // thi công thật: { d, items:[{k,n, alt:{d,n}, replace:[id]}], deco:số cây/hoa trang trí }
  app.post('/api/city/auto-layout', requireAuth, (req, res) => {
    const uid = req.user.id, b = req.body || {}, d = Number(b.d); if (!C.DISTRICTS[d]) return bad(res, 'Quận không hợp lệ.');
    const rows = (Array.isArray(b.items) ? b.items : []).slice(0, 30), decoN = Math.max(0, Math.min(40, Math.floor(Number(b.deco)) || 0));
    const out = tx(() => {
      const st = load(uid), s = stats(st); if (st.districts.indexOf(d) < 0) return { err: 'Quận này chưa mở.' };
      const placed = [], failed = [], refunded = []; const groups = new Map(); const addG = (dd, it) => { if (!groups.has(dd)) groups.set(dd, []); groups.get(dd).push({ it }); };
      let back = 0;
      for (const r of rows) {
        const it = C.BY[String(r.k)]; if (!it) continue; const n = Math.max(1, Math.min(12, Math.floor(Number(r.n)) || 1)), gate = itemGate(st, s, it, req.user.role);
        if (gate) { failed.push({ k: it.k, why: gate }); continue; }
        const altN = r.alt && st.districts.indexOf(Number(r.alt.d)) >= 0 && it.ds.indexOf(Number(r.alt.d)) >= 0 ? Math.min(n, Math.max(0, Math.floor(Number(r.alt.n)) || 0)) : 0;
        (Array.isArray(r.replace) ? r.replace : []).slice(0, 5).forEach((id) => { const bb = getB(st, id); if (bb && C.DIST[C.idx(bb.x, bb.y)] === d) { back += demolishOne(st, uid, bb); refunded.push(bb.k); } });
        for (let i = 0; i < n - altN; i++) addG(d, it); for (let i = 0; i < altN; i++) addG(Number(r.alt.d), it);
      }
      for (const [dd, units] of groups) {
        const occ = C.buildOcc(st.bs), cat = catMap(st), lay = layoutUnits(st, dd, units, occ, cat);
        lay.left.forEach((u) => failed.push({ k: u.it.k, why: 'Không còn chỗ trống phù hợp trong ' + C.DISTRICTS[dd].vi + '.' }));
        for (const pl of lay.placed.sort((a, c) => (c.u.it.w * c.u.it.h) - (a.u.it.w * a.u.it.h))) {
          const it = pl.u.it;
          if (st.free[it.k] > 0) { st.free[it.k]--; if (!st.free[it.k]) delete st.free[it.k]; } else if (st.inv[it.k] > 0) { st.inv[it.k]--; if (!st.inv[it.k]) delete st.inv[it.k]; } else if (!spend(uid, it.cost)) { failed.push({ k: it.k, why: 'Chưa đủ xu (cần ' + it.cost + ').' }); continue; }
          const t = Date.now(), nb = { i: st.nid++, k: it.k, x: pl.x, y: pl.y, lv: 0, tg: 1, t0: t, t1: t + C.buildSecs(it, 1) * 1000, last: t }; if (pl.f >= 0) nb.f = pl.f;
          st.bs.push(nb); placed.push({ k: it.k, x: pl.x, y: pl.y, d: dd });
        }
      }
      // cảnh quan: cây / hoa / đèn trang trí viền đường, gần các công trình vừa xây
      if (decoN) {
        const pool = decoPool(st, s, d, req.user.role); if (pool.length) {
          const units = []; for (let i = 0; i < decoN; i++) units.push({ it: pool[i % pool.length] });
          const occ = C.buildOcc(st.bs), cat = catMap(st), lay = layoutUnits(st, d, units, occ, cat); let nd = 0;
          for (const pl of lay.placed) { const it = pl.u.it; if (!spend(uid, it.cost)) break; const t = Date.now(), nb = { i: st.nid++, k: it.k, x: pl.x, y: pl.y, lv: 0, tg: 1, t0: t, t1: t + C.buildSecs(it, 1) * 1000, last: t }; if (pl.f >= 0) nb.f = pl.f; st.bs.push(nb); nd++; }
          if (nd) placed.push({ k: 'deco', x: 0, y: 0, d, n: nd });
        }
      }
      if (!placed.length) return { err: failed.length ? failed[0].why : 'Không xây được công trình nào.', failed };
      save(uid, st); return { st, placed, failed, back, refunded };
    });
    if (out.err) return res.status(400).json({ error: out.err, failed: out.failed || [] });
    reply(res, out.st, uid, { auto: { placed: out.placed, failed: out.failed, refund: out.back, replaced: out.refunded.length } });
  });

  /* ───── LẤP ĐẦY ĐẤT TRỐNG: nhiều phương án (cân bằng, khu ở, xanh mát, sầm uất, vui chơi, đặc trưng quận, tiết kiệm) — mô phỏng bố trí trên bản sao rồi trả danh sách để dựng bằng /auto-layout ───── */
  const FILL = {
    balanced: { ic: '⚖️', n: 'Cân bằng', desc: 'Nhà ở, cửa hàng, công viên, dịch vụ trộn đều — khu phố sống động, đủ mọi thứ.', g: [{ c: ['home'], s: .34 }, { c: ['shop'], s: .24, mx: 4 }, { c: ['park'], s: .2 }, { c: ['civic'], s: .12, mx: 6 }, { c: ['fun'], s: .1, mx: 6 }] },
    homes: { ic: '🏘️', n: 'Khu ở đông đúc', desc: 'Nhiều kiểu nhà, vài cửa hàng nhỏ và công viên gần nhà — dân đông, thuế nhà cao.', g: [{ c: ['home'], s: .66 }, { c: ['shop'], s: .14, mx: 2 }, { c: ['park'], s: .12 }, { c: ['civic'], s: .08, mx: 4 }] },
    green: { ic: '🌳', n: 'Xanh mát & công viên', desc: 'Công viên, vườn hoa, cây xanh — hạnh phúc cao, đẹp nhất để chụp ảnh.', g: [{ c: ['park'], s: .72 }, { c: ['tree', 'flower'], s: .28, mx: 1 }] },
    commerce: { ic: '🛍️', n: 'Sầm uất thương mại', desc: 'Cửa hàng, nhà hàng, văn phòng — nhiều thuế; thêm ít nhà ở và dịch vụ.', g: [{ c: ['shop'], s: .66 }, { c: ['civic'], s: .1, mx: 6 }, { c: ['home'], s: .16, mx: 4 }, { c: ['park'], s: .08 }] },
    fun: { ic: '🎡', n: 'Vui chơi giải trí', desc: 'Trò chơi, thể thao và công viên — khách đông, hạnh phúc tăng nhanh.', g: [{ c: ['fun'], s: .5 }, { c: ['sport'], s: .2 }, { c: ['park'], s: .2 }, { c: ['shop'], s: .1, mx: 2 }] },
    theme: { ic: '⭐', n: 'Đặc trưng của quận', desc: 'Chỉ dùng các món đặc trưng riêng của quận này (bãi biển: quầy Tiki, lặn, lướt sóng…) để khu nổi bật.', g: [{ sp: 1, s: 1 }] },
    cheap: { ic: '💰', n: 'Tiết kiệm xu', desc: 'Chọn các món rẻ nhất để phủ kín đất với chi phí thấp.', g: [{ ch: 1, s: 1 }] }
  };
  const FDEC = { tree: 1, flower: 1, bench: 1, lamp: 1, orna: 1, event: 1 };
  const freeTiles = (st, d) => { const occ = C.buildOcc(st.bs); let n = 0; C.BLOCKS.filter((b) => b.d === d).forEach((b) => { n += b.w * b.h - countIn(occ, b); }); return n; };
  function fillPool(st, s, d, role, g, key) {
    let pool = C.ITEMS.filter((it) => it.ds.indexOf(d) >= 0 && !itemGate(st, s, it, role));
    if (g.c) pool = pool.filter((it) => g.c.indexOf(it.cat) >= 0 && (!g.mx || it.w * it.h <= g.mx));
    else if (g.sp) { const iw = C.BEACHD && C.BEACHD[d]; pool = pool.filter((it) => !FDEC[it.cat] && ((it.ds.length <= 4 && it.ds[0] === d) || (iw && it.cat === 'beach'))); }
    else pool = pool.filter((it) => !FDEC[it.cat]);
    if (g.ch) pool.sort((a, b) => a.cost - b.cost); else pool.sort((a, b) => C.hash(a.cost, a.w * 7 + a.h, key) - C.hash(b.cost, b.w * 7 + b.h, key));
    return pool;
  }
  app.post('/api/city/fill-options', requireAuth, (req, res) => {
    const uid = req.user.id, b = req.body || {}, d = Number(b.d); if (!C.DISTRICTS[d]) return bad(res, 'Quận không hợp lệ.');
    const st = load(uid), s = stats(st); if (st.districts.indexOf(d) < 0) return bad(res, 'Quận này chưa mở.');
    const free = freeTiles(st, d);
    if (!b.opt) {
      const opts = Object.keys(FILL).map((id) => { const f = FILL[id]; let cnt = 0; f.g.forEach((g) => { cnt += fillPool(st, s, d, req.user.role, g, d).length; }); return { id, ic: f.ic, n: f.n, desc: f.desc, items: cnt }; }).filter((o) => o.items > 0);
      return res.json({ free, options: opts, coins: coinsOf(uid) });
    }
    const f = FILL[String(b.opt)]; if (!f) return bad(res, 'Phương án không hợp lệ.');
    if (free < 2) return bad(res, 'Quận này gần như đã kín đất — không còn chỗ trống để lấp.');
    const units = [], maxItems = Math.max(2, Math.floor(30 / f.g.length));
    f.g.forEach((g, gi) => {
      const pool = fillPool(st, s, d, req.user.role, g, d + gi * 3).slice(0, maxItems); if (!pool.length) return;
      const share = (free * g.s * 1.25) / pool.length;
      pool.forEach((it) => { const n = Math.max(1, Math.min(60, Math.ceil(share / (it.w * it.h)))); for (let i = 0; i < n; i++) units.push({ it }); });
    });
    if (!units.length) return bad(res, 'Chưa có món nào mở khoá cho phương án này ở quận này.');
    const lay = layoutUnits(st, d, units.slice(0, 360), C.buildOcc(st.bs), catMap(st)), cnt = {}; let cost = 0;
    lay.placed.forEach((pl) => { cnt[pl.u.it.k] = (cnt[pl.u.it.k] || 0) + 1; cost += pl.u.it.cost; });
    const rows = []; Object.keys(cnt).sort((a, c) => (C.BY[c].w * C.BY[c].h) - (C.BY[a].w * C.BY[a].h)).forEach((k) => { let left = cnt[k]; while (left > 0) { rows.push({ k, n: Math.min(12, left) }); left -= 12; } });
    if (!rows.length) return bad(res, 'Không tìm được chỗ phù hợp để xây theo phương án này.');
    res.json({ rows: rows.slice(0, 30), placed: lay.placed.length, cost, free, coins: coinsOf(uid) });
  });

  /* ───── xây / dỡ đường ───── */
  app.post('/api/city/road', requireAuth, (req, res) => {
    const cells = Array.isArray((req.body || {}).cells) ? req.body.cells.map(Number) : [], uid = req.user.id;
    if (!cells.length || cells.length > 120 || cells.some((c) => !Number.isInteger(c) || c < 0 || c >= C.W * C.H)) return bad(res, 'Yêu cầu không hợp lệ.');
    const out = tx(() => {
      const st = load(uid), occ = C.buildOcc(st.bs), add = {}; let n = 0;
      // thêm lần lượt: mỗi ô phải nối với đường có sẵn / đường vừa thêm
      let left = cells.slice(), progress = true;
      while (left.length && progress) {
        progress = false; const rest = [];
        for (const c of left) {
          const x = c % C.W, y = Math.floor(c / C.W), ck = C.canRoad({ districts: st.districts, roads: Object.assign({}, st.roads, add) }, x, y, occ);
          if (!ck.ok) { if (/Đã có đường/.test(ck.err)) { progress = true; continue; } return { err: ck.err }; }
          const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].some((d) => C.isRoadAt(x + d[0], y + d[1], Object.assign({}, st.roads, add)));
          if (nb) { add[c] = 1; n++; progress = true; } else rest.push(c);
        }
        left = rest;
      }
      if (left.length) return { err: 'Đường mới phải nối liền với một con đường đã có.' };
      if (!n) return { err: 'Không có ô đường mới nào để xây.' };
      const cost = n * R.roadCost; if (!spend(uid, cost)) return { err: 'Chưa đủ xu (cần ' + cost + ' 🪙 cho ' + n + ' ô đường).' };
      Object.assign(st.roads, add); save(uid, st); return { st, n, cost };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { roads: out.n, cost: out.cost });
  });
  app.post('/api/city/road/remove', requireAuth, (req, res) => {
    const cells = Array.isArray((req.body || {}).cells) ? req.body.cells.map(Number) : [], uid = req.user.id;
    if (!cells.length || cells.length > 120) return bad(res, 'Yêu cầu không hợp lệ.');
    const out = tx(() => {
      const st = load(uid); let n = 0;
      cells.forEach((c) => { if (st.roads[c]) { delete st.roads[c]; n++; } });
      if (!n) return { err: 'Chỉ dỡ được đường do bạn tự xây.' };
      // không để công trình nào mất lối ra đường
      for (const b of st.bs) { const it = C.BY[b.k]; if (!C.adjacentRoad(b.x, b.y, it.w, it.h, st.roads)) return { err: it.vi + ' sẽ mất đường vào — hãy dỡ công trình trước hoặc giữ lại đường này.' }; }
      addCoins(uid, n * R.roadRefund); save(uid, st); return { st, n };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { removed: out.n });
  });

  /* ───── dỡ / nâng cấp / đẩy nhanh / thu thuế ───── */
  // các thao tác lên MỘT công trình (dùng cho cả thao tác đơn lẻ và thao tác hàng loạt)
  function demolishOne(st, uid, b) {
    const it = C.BY[b.k]; let paid = 0, lv; for (lv = 1; lv <= Math.max(1, b.lv); lv++) paid += C.itemCost(it, lv);
    const back = Math.floor(paid * R.sellBack) + pending(b, stats(st), Date.now());
    st.bs = st.bs.filter((x) => x.i !== b.i); addCoins(uid, back); return back;
  }
  function upgradeOne(st, uid, b) {   // trả về chuỗi lỗi hoặc '' nếu thành công
    const it = C.BY[b.k]; if (b.tg > b.lv) return 'Công trình đang xây, hãy chờ xong rồi nâng cấp nhé.';
    if (b.lv >= C.MAXLV) return 'Công trình đã ở cấp cao nhất.';
    const nl = b.lv + 1, cost = C.itemCost(it, nl), s = stats(st);
    if (s.level < it.lvl + (nl - 1) * 2) return 'Cần thành phố cấp ' + (it.lvl + (nl - 1) * 2) + ' để nâng ' + it.vi + ' lên cấp ' + nl + '.';
    if (!spend(uid, cost)) return 'Chưa đủ xu (cần ' + cost + ' 🪙).';
    const t = Date.now(); addCoins(uid, pending(b, s, t));             // thu nốt thuế trước khi nâng cấp
    b.tg = nl; b.t0 = t; b.t1 = t + C.buildSecs(it, nl) * 1000; b.last = b.t1; return '';
  }
  app.post('/api/city/demolish', requireAuth, (req, res) => {
    const uid = req.user.id;
    const out = tx(() => {
      const st = load(uid), b = getB(st, (req.body || {}).i); if (!b) return { err: 'Không thấy công trình này.' };
      const back = demolishOne(st, uid, b); save(uid, st); return { st, back };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { refund: out.back });
  });
  app.post('/api/city/upgrade', requireAuth, (req, res) => {
    const uid = req.user.id;
    const out = tx(() => {
      const st = load(uid), b = getB(st, (req.body || {}).i); if (!b) return { err: 'Không thấy công trình này.' };
      const e = upgradeOne(st, uid, b); if (e) return { err: e };
      save(uid, st); return { st };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { upgraded: true });
  });
  // xoay mặt trước: mode 'cw' (xoay thêm 90°) · 'road' (quay ra phía đường) · hoặc f = 0..3
  function rotateOne(st, b, mode, f) {
    const it = C.BY[b.k];
    if (mode === 'road') { const d = C.facingToRoad(st, it, b.x, b.y); if (d < 0) return false; b.f = d; return true; }
    if (mode === 'cw') { b.f = (((b.f === undefined ? 0 : b.f) + 1) & 3); return true; }
    const v = faceOk(Number(f)); if (v === undefined) return false; b.f = v; return true;
  }
  app.post('/api/city/rotate', requireAuth, (req, res) => {
    const uid = req.user.id, bd = req.body || {};
    const out = tx(() => {
      const st = load(uid), b = getB(st, bd.i); if (!b) return { err: 'Không thấy công trình này.' };
      if (!rotateOne(st, b, String(bd.mode || ''), bd.f)) return { err: bd.mode === 'road' ? 'Công trình này chưa giáp con đường nào.' : 'Hướng không hợp lệ.' };
      save(uid, st); return { st };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { rotated: true });
  });
  app.post('/api/city/recolor', requireAuth, (req, res) => {
    const uid = req.user.id, bd = req.body || {}, c = palOk(bd.c);
    if (bd.c && !c) return bad(res, 'Màu này không có trong bảng màu.');
    const out = tx(() => {
      const st = load(uid), b = getB(st, bd.i); if (!b) return { err: 'Không thấy công trình này.' };
      if ((b.c || '') === c) return { err: 'Công trình đã có màu này rồi.' };
      const cost = C.recolorCost(C.BY[b.k]); if (!spend(uid, cost)) return { err: 'Chưa đủ xu để đổi màu (cần ' + cost + ' 🪙).' };
      if (c) b.c = c; else delete b.c; save(uid, st); return { st, cost };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { recolored: true, cost: out.cost });
  });
  // thao tác hàng loạt trên nhiều công trình đã chọn
  app.post('/api/city/bulk', requireAuth, (req, res) => {
    const uid = req.user.id, bd = req.body || {}, action = String(bd.action || ''), ids = Array.from(new Set((Array.isArray(bd.ids) ? bd.ids : []).map(Number).filter((n) => Number.isInteger(n)))).slice(0, 300);
    if (['collect', 'upgrade', 'rotate', 'color', 'demolish'].indexOf(action) < 0 || !ids.length) return bad(res, 'Yêu cầu không hợp lệ.');
    const c = palOk(bd.c); if (action === 'color' && bd.c && !c) return bad(res, 'Màu này không có trong bảng màu.');
    const out = tx(() => {
      const st = load(uid), s = stats(st), t = Date.now(), r = { ok: 0, fail: 0, sum: 0, err: '' };
      ids.forEach((id) => {
        const b = getB(st, id); if (!b) { r.fail++; return; }
        if (action === 'collect') { const p = pending(b, s, t); if (p > 0) { r.sum += p; r.ok++; b.last = t; } else r.fail++; }
        else if (action === 'upgrade') { const e = upgradeOne(st, uid, b); if (e) { r.fail++; r.err = e; } else r.ok++; }
        else if (action === 'rotate') { if (rotateOne(st, b, String(bd.mode || ''), bd.f)) r.ok++; else r.fail++; }
        else if (action === 'color') { if ((b.c || '') === c) { r.fail++; return; } const cost = C.recolorCost(C.BY[b.k]); if (!spend(uid, cost)) { r.fail++; r.err = 'Chưa đủ xu để đổi màu tiếp.'; return; } if (c) b.c = c; else delete b.c; r.ok++; r.sum += cost; }
        else if (action === 'demolish') { r.sum += demolishOne(st, uid, b); r.ok++; }
      });
      if (action === 'collect' && r.sum) addCoins(uid, r.sum);
      if (!r.ok) return { err: r.err || (action === 'collect' ? 'Chưa có thuế để thu — hãy chờ thêm một lúc nhé.' : action === 'rotate' && bd.mode === 'road' ? 'Các công trình này chưa giáp đường.' : 'Không có công trình nào được thay đổi.') };
      save(uid, st); return { st, r };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { bulk: Object.assign({ action }, out.r) });
  });
  // vẽ nhiều ô: đặt cùng một món 1×1 lên nhiều ô (cây, hoa, ghế, đèn…) trong một lần
  app.post('/api/city/place-many', requireAuth, (req, res) => {
    const uid = req.user.id, bd = req.body || {}, it = C.BY[String(bd.k)];
    const cells = (Array.isArray(bd.cells) ? bd.cells : []).slice(0, 150).map((c) => [Number(c && c[0]), Number(c && c[1]), c && c[2]]).filter((c) => Number.isInteger(c[0]) && Number.isInteger(c[1]));
    if (!it || it.w !== 1 || it.h !== 1 || !cells.length) return bad(res, 'Chỉ vẽ nhiều ô được với món 1×1.');
    const out = tx(() => {
      const st = load(uid), s = stats(st), gate = itemGate(st, s, it, req.user.role); if (gate) return { err: gate };
      const occ = C.buildOcc(st.bs); let placed = 0, stop = '', last = '';
      for (const [x, y, cf] of cells) {
        const ok = C.canPlace(st, it, x, y, occ); if (!ok.ok) { last = ok.err; continue; }
        if (st.free[it.k] > 0) { st.free[it.k]--; if (!st.free[it.k]) delete st.free[it.k]; }
        else if (st.inv[it.k] > 0) { st.inv[it.k]--; if (!st.inv[it.k]) delete st.inv[it.k]; }
        else if (!spend(uid, it.cost)) { stop = 'Hết xu nên dừng lại sau ' + placed + ' ô.'; break; }
        const t = Date.now(), nb = { i: st.nid++, k: it.k, x, y, lv: 0, tg: 1, t0: t, t1: t + C.buildSecs(it, 1) * 1000, last: t };
        const ff = cf != null && cf !== '' ? faceOk(Number(cf)) : (bd.f != null && bd.f !== '' ? faceOk(Number(bd.f)) : undefined); if (ff !== undefined) nb.f = ff; if (palOk(bd.c)) nb.c = palOk(bd.c);
        st.bs.push(nb); occ[y * C.W + x] = st.bs.length; placed++;
      }
      if (!placed) return { err: stop || last || 'Không đặt được ô nào.' };
      save(uid, st); return { st, placed, stop };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { placedMany: out.placed, stop: out.stop });
  });
  app.post('/api/city/speed', requireAuth, (req, res) => {
    const uid = req.user.id, mode = ['x2', 'now', 'ticket'].indexOf(String((req.body || {}).mode)) >= 0 ? String(req.body.mode) : '';
    if (!mode) return bad(res, 'Yêu cầu không hợp lệ.');
    const out = tx(() => {
      const st = load(uid), b = getB(st, (req.body || {}).i); if (!b || !(b.tg > b.lv)) return { err: 'Công trình này không còn đang xây.' };
      const t = Date.now(), remain = Math.max(0, (b.t1 - t) / 1000);
      if (mode === 'ticket') { if (st.tickets < 1) return { err: 'Bạn chưa có phiếu xây nhanh.' }; st.tickets--; b.t1 = t; }
      else if (mode === 'now') { const c = C.speedCost('now', remain); if (!spend(uid, c)) return { err: 'Chưa đủ xu (cần ' + c + ' 🪙).' }; b.t1 = t; }
      else { const c = C.speedCost('x2', remain); if (!spend(uid, c)) return { err: 'Chưa đủ xu (cần ' + c + ' 🪙).' }; b.t1 = t + Math.ceil(remain / 2) * 1000; }
      if (b.lv > 0) b.last = b.t1;            // đang nâng cấp: thuế tiếp tục tính từ lúc xong
      save(uid, st); return { st };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { sped: mode });
  });
  app.post('/api/city/collect', requireAuth, (req, res) => {
    const uid = req.user.id, body = req.body || {};
    const out = tx(() => {
      const st = load(uid), s = stats(st), t = Date.now(); let sum = 0, n = 0;
      st.bs.forEach((b) => { if (body.all || b.i === Number(body.i)) { const p = pending(b, s, t); if (p > 0) { sum += p; n++; b.last = t; } } });
      if (!sum) return { err: 'Chưa có thuế để thu — hãy chờ thêm một lúc nhé.' };
      addCoins(uid, sum); save(uid, st); return { st, sum, n };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { collected: out.sum, count: out.n });
  });

  /* ───── mở quận ───── */
  app.post('/api/city/district/unlock', requireAuth, (req, res) => {
    const uid = req.user.id, d = Number((req.body || {}).d), dd = C.DISTRICTS[d], useCoupon = !!(req.body || {}).coupon;
    if (!dd) return bad(res, 'Quận không tồn tại.');
    const out = tx(() => {
      const st = load(uid), s = stats(st);
      if (st.districts.indexOf(d) >= 0) return { err: 'Quận này đã mở rồi.' };
      if (dd.soon) return { err: 'Quận này sắp ra mắt — hãy chờ nhé!' };
      if (s.level < dd.lvl) return { err: 'Cần thành phố cấp ' + dd.lvl + ' để mở ' + dd.vi + '.' };
      let cost = dd.cost; if (useCoupon) { if (st.coupons < 1) return { err: 'Bạn chưa có phiếu giảm giá mở quận.' }; st.coupons--; cost = Math.round(cost * 0.6); }
      if (!spend(uid, cost)) return { err: 'Chưa đủ xu (cần ' + cost + ' 🪙).' };
      st.districts.push(d); save(uid, st); return { st };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { unlocked: d });
  });



  /* ───── mua trữ vào kho, gói combo, bản quy hoạch ───── */
  const INV_MAX = 60;
  app.post('/api/city/buy', requireAuth, (req, res) => {
    const b = req.body || {}, it = C.BY[String(b.k)], n = Math.floor(Number(b.n)), uid = req.user.id;
    if (!it || !(n >= 1 && n <= 50)) return bad(res, 'Yêu cầu không hợp lệ.');
    const out = tx(() => {
      const st = load(uid), s = stats(st), gate = itemGate(st, s, it, req.user.role); if (gate) return { err: gate };
      if ((st.inv[it.k] | 0) + n > INV_MAX) return { err: 'Kho chỉ chứa tối đa ' + INV_MAX + ' món mỗi loại.' };
      const cost = it.cost * n; if (!spend(uid, cost)) return { err: 'Chưa đủ xu (cần ' + cost + ' 🪙).' };
      st.inv[it.k] = (st.inv[it.k] | 0) + n; save(uid, st); return { st, cost };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { bought: n, cost: out.cost });
  });
  app.post('/api/city/bundle', requireAuth, (req, res) => {
    const bd = C.BUNDLE_BY[String((req.body || {}).id)], uid = req.user.id; if (!bd) return bad(res, 'Không tìm thấy gói này.');
    const out = tx(() => {
      const st = load(uid), s = stats(st);
      if (bd.ev && !evOn(bd.ev)) return { err: 'Gói này chỉ bán khi sự kiện đang diễn ra.' };
      if (bd.d >= 0 && st.districts.indexOf(bd.d) < 0) return { err: 'Hãy mở quận này trước nhé.' };
      for (const k of Object.keys(bd.items)) { const g = itemGate(st, s, C.BY[k], req.user.role); if (g && !/sự kiện/.test(g)) return { err: g }; if ((st.inv[k] | 0) + bd.items[k] > INV_MAX) return { err: 'Kho đầy ' + C.BY[k].vi + ' rồi.' }; }
      const cost = C.bundlePrice(bd); if (!spend(uid, cost)) return { err: 'Chưa đủ xu (cần ' + cost + ' 🪙).' };
      for (const k of Object.keys(bd.items)) st.inv[k] = (st.inv[k] | 0) + bd.items[k];
      save(uid, st); return { st, cost };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { cost: out.cost });
  });
  // Tính một bản quy hoạch đặt vào khối (bx,by): trả danh sách món hợp lệ + chi phí (dùng kho/phiếu miễn phí trước)
  function planEval(st, s, pl, bx, by, role, unlock) {
    const tmpRoads = Object.assign({}, st.roads), occ = C.buildOcc(st.bs), stub = { districts: st.districts, roads: tmpRoads }, roads = [], items = [];
    for (const r of pl.roads) { const x = bx + r[0], y = by + r[1], i = y * C.W + x; if (C.ROAD[i] || tmpRoads[i]) continue; const ck = C.canRoad(stub, x, y, occ); if (!ck.ok) return null; tmpRoads[i] = 1; roads.push(i); }
    const inv = Object.assign({}, st.inv), fr = Object.assign({}, st.free); let cost = roads.length * R.roadCost, ok = 0;
    for (const e of pl.items) {
      const it = C.BY[e[0]], x = bx + e[1], y = by + e[2]; let why = itemGate(st, s, it, role), mult = 1;
      // món chưa mở khoá (thiếu cấp / chưa học chương) vẫn mua được trong quy hoạch nếu trả GẤP ĐÔI; món sự kiện thì không
      if (why && unlock) { const evBlock = it.ev && !evOn(it.ev), lock = s.level < it.lvl || (it.ch && !st.chapters[it.ch] && role !== 'admin'); if (!evBlock && lock) { why = ''; mult = 2; } }
      if (!why) { const ck = C.canPlace(stub, it, x, y, occ); if (!ck.ok) why = ck.err; }
      if (why) { items.push({ k: it.k, x, y, ok: false, why }); continue; }
      for (let a = 0; a < it.h; a++) for (let b2 = 0; b2 < it.w; b2++) occ[(y + a) * C.W + x + b2] = 9999;
      let src = 'xu'; if (fr[it.k] > 0) { fr[it.k]--; src = 'free'; } else if (inv[it.k] > 0) { inv[it.k]--; src = 'kho'; } else cost += it.cost * mult;
      items.push({ k: it.k, x, y, ok: true, src, x2: mult === 2 && src === 'xu' }); ok++;
    }
    return { bx, by, roads, items, cost, ok, total: pl.items.length };
  }
  function planFind(st, s, pl, role, dFilter, alt, unlock) {
    const res = [], seen = new Set();
    C.BLOCKS.forEach((b) => {
      const pw = pl.w || 5, ph = pl.h || 5;
      if (st.districts.indexOf(b.d) < 0 || (dFilter >= 0 && b.d !== dFilter) || b.w < pw || b.h < ph) return;
      if (pl.z !== '*' && b.z !== pl.z) return;
      // khối lớn: đặt được nhiều mẫu, cách nhau 1 ô đường
      for (let ay = b.y; ay + ph - 1 <= b.y + b.h - 1; ay += ph + 1) for (let ax = b.x; ax + pw - 1 <= b.x + b.w - 1; ax += pw + 1) {
        const k = ay * C.W + ax; if (seen.has(k)) continue; seen.add(k);
        const ev = planEval(st, s, pl, ax, ay, role, unlock); if (ev && ev.ok > 0) { ev.d = b.d; res.push(ev); }
      }
    });
    res.sort((a, b) => b.ok - a.ok || a.cost - b.cost || a.by - b.by || a.bx - b.bx);
    return { list: res, pick: res.length ? res[((alt % res.length) + res.length) % res.length] : null };
  }
  const planBody = (req) => { const b = req.body || {}; return { pl: C.PLAN_BY[String(b.plan)], d: b.d == null || b.d === '' ? -1 : Number(b.d), alt: Math.floor(Number(b.alt) || 0), unlock: !!b.unlock }; };
  app.post('/api/city/plan/quote', requireAuth, (req, res) => {
    const { pl, d, alt, unlock } = planBody(req); if (!pl) return bad(res, 'Không tìm thấy bản quy hoạch.');
    const st = load(req.user.id), s = stats(st), fb = req.body || {};
    if (fb.bx != null && fb.by != null) {   // người chơi tự chọn vị trí
      const bx = Math.floor(Number(fb.bx)), by = Math.floor(Number(fb.by)), w = pl.w || 5, h = pl.h || 5;
      if (!(bx >= 1 && by >= 1 && bx + w <= C.W && by + h <= C.H)) return bad(res, 'Vị trí nằm ngoài bản đồ.');
      const ev = planEval(st, s, pl, bx, by, req.user.role, unlock), dd = C.DIST[by * C.W + bx];
      if (!ev) return res.json({ plan: pl.id, free: true, d: dd, bx, by, cost: 0, roads: 0, roadCells: [], ok: 0, total: pl.items.length, items: [], x2: 0, blocks: 0, coins: coinsOf(req.user.id), note: 'Không làm được đường dẫn ở đây (có nước, núi hoặc quận chưa mở).' });
      return res.json({ plan: pl.id, free: true, d: dd, bx, by, cost: ev.cost, roads: ev.roads.length, roadCells: ev.roads.map((i) => [i % C.W, Math.floor(i / C.W)]), ok: ev.ok, total: ev.total, items: ev.items, x2: ev.items.filter((i) => i.x2).length, blocks: 0, coins: coinsOf(req.user.id) });
    }
    const f = planFind(st, s, pl, req.user.role, d, alt, unlock);
    if (!f.pick) return bad(res, 'Chưa có khối đất trống phù hợp (khu ' + C.zoneList(pl.z === '*' ? 'prcsfeihwbmatg' : pl.z) + ') trong các quận đã mở, hoặc bạn chưa đủ cấp / chưa học chương cần thiết.');
    const p = f.pick; res.json({ plan: pl.id, d: p.d, bx: p.bx, by: p.by, cost: p.cost, roads: p.roads.length, roadCells: p.roads.map((i) => [i % C.W, Math.floor(i / C.W)]), ok: p.ok, total: p.total, items: p.items, x2: p.items.filter((i) => i.x2).length, blocks: f.list.length, coins: coinsOf(req.user.id) });
  });
  app.post('/api/city/plan/apply', requireAuth, (req, res) => {
    const { pl, d, alt, unlock } = planBody(req), uid = req.user.id, bx = Number((req.body || {}).bx), by = Number((req.body || {}).by); if (!pl) return bad(res, 'Không tìm thấy bản quy hoạch.');
    const out = tx(() => {
      const st = load(uid), s = stats(st); let ev;
      if (Number.isInteger(bx) && Number.isInteger(by) && bx >= 1 && by >= 1 && bx + (pl.w || 5) <= C.W && by + (pl.h || 5) <= C.H) { ev = planEval(st, s, pl, bx, by, req.user.role, unlock); if (ev) ev.d = C.DIST[by * C.W + bx]; } else { const f = planFind(st, s, pl, req.user.role, d, alt, unlock); ev = f.pick; }
      if (!ev || !ev.ok) return { err: 'Không còn chỗ phù hợp cho bản quy hoạch này.' };
      if (ev.cost > 0 && !spend(uid, ev.cost)) return { err: 'Chưa đủ xu (cần ' + ev.cost + ' 🪙).' };
      const n = applyEv(st, ev, palOk((req.body || {}).c));
      save(uid, st); return { st, n, cost: ev.cost, bx: ev.bx, by: ev.by };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { built: out.n, cost: out.cost, bx: out.bx, by: out.by });
  });

  // dựng thật một kết quả planEval lên trạng thái (đã trừ xu ở nơi gọi)
  function applyEv(st, ev, pal) {
    ev.roads.forEach((i) => { st.roads[i] = 1; }); const t = Date.now(); let n = 0;
    for (const e of ev.items) {
      if (!e.ok) continue; const it = C.BY[e.k];
      if (st.free[e.k] > 0) { st.free[e.k]--; if (!st.free[e.k]) delete st.free[e.k]; } else if (st.inv[e.k] > 0) { st.inv[e.k]--; if (!st.inv[e.k]) delete st.inv[e.k]; }
      const nb = { i: st.nid++, k: it.k, x: e.x, y: e.y, lv: 0, tg: 1, t0: t, t1: t + C.buildSecs(it, 1) * 1000, last: t }, fd = C.facingToRoad(st, it, e.x, e.y); if (fd >= 0) nb.f = fd; if (pal) nb.c = pal;
      st.bs.push(nb); n++;
    }
    return n;
  }
  /* ───── quy hoạch KHU VỰC / THỊ TRẤN: phủ nhiều khối đất của một quận cùng lúc ───── */
  // đánh giá lần lượt từng khối trên một BẢN SAO (khối sau thấy kết quả khối trước) → báo giá chính xác
  function regionEval(st0, uid, rg, rc, role, unlock, commit) {
    const st = commit ? st0 : JSON.parse(JSON.stringify(st0)), pls = C.regionPlacements(rg, rc); let cost = 0, ok = 0, total = 0, x2 = 0, built = 0, minx = 1e9, miny = 1e9, maxx = -1, maxy = -1;
    const pal = commit ? palOk(commit.c) : '';
    for (const p of pls) {
      const s = stats(st), ev = planEval(st, s, p.plan, p.bx, p.by, role, unlock); if (!ev || !ev.ok) continue;
      cost += ev.cost; ok += ev.ok; total += ev.total; x2 += ev.items.filter((i) => i.x2).length; built += applyEv(st, ev, pal);
      minx = Math.min(minx, p.bx); miny = Math.min(miny, p.by); maxx = Math.max(maxx, p.bx + p.plan.w); maxy = Math.max(maxy, p.by + p.plan.h);
    }
    const fee = Math.round(cost * (C.REGION_FEE[rg.scope] || 0)); return { st, build: cost, fee, cost: cost + fee, ok, total, x2, built, blocks: pls.length, cx: (minx + maxx) / 2, cy: (miny + maxy) / 2, w: maxx - minx, h: maxy - miny };
  }
  const regionBody = (req) => { const b = req.body || {}; return { rg: C.REGION_BY[String(b.region)], alt: Math.floor(Number(b.alt) || 0), unlock: !!b.unlock, i0: Number(b.i0), j0: Number(b.j0), ci: Number(b.ci), cj: Number(b.cj), free: b.i0 != null && b.j0 != null }; };
  // quận chưa mở: cho quy hoạch luôn, gộp phí mở quận vào giá (cần đủ cấp). Trả { st (đã mở quận), unlock } hoặc { err }
  function regionPrep(st, rg) {
    if (st.districts.indexOf(rg.d) >= 0) return { st, unlock: 0 };
    const dd = C.DISTRICTS[rg.d], s = stats(st);
    if (dd.soon) return { err: 'Quận “' + dd.vi + '” sắp ra mắt — hãy chờ nhé!' };
    if (s.level < dd.lvl) return { err: 'Cần thành phố cấp ' + dd.lvl + ' để mở quận “' + dd.vi + '” (bạn đang cấp ' + s.level + ').' };
    st.districts.push(rg.d); return { st, unlock: dd.cost };
  }
  app.post('/api/city/region/quote', requireAuth, (req, res) => {
    const { rg, alt, unlock, i0, j0, ci, cj, free } = regionBody(req); if (!rg) return bad(res, 'Không tìm thấy quy hoạch khu vực.');
    const pr = regionPrep(JSON.parse(JSON.stringify(load(req.user.id))), rg); if (pr.err) return bad(res, pr.err); const st = pr.st;
    if (free) {   // người chơi tự chọn vị trí (hình chữ nhật khối bắt đầu từ (i0, j0))
      const rc = C.regionRectAt(rg, i0, j0, ci, cj); if (!rc) return bad(res, 'Vị trí nằm ngoài quận hoặc không đủ chỗ cho quy hoạch này.');
      const r = regionEval(st, req.user.id, rg, rc, req.user.role, unlock, null);
      return res.json({ region: rg.id, free: true, rc, blocks: r.blocks, ok: r.ok, total: r.total, build: r.build, fee: r.fee, feePct: C.REGION_FEE[rg.scope] || 0, unlockCost: pr.unlock, cost: r.ok ? r.cost + pr.unlock : 0, x2: r.x2, spots: 0, coins: coinsOf(req.user.id), shapes: C.regionShapes(rg).length });
    }
    const rects = C.regionRects(rg), list = rects.map((rc) => Object.assign({ rc }, regionEval(st, req.user.id, rg, rc, req.user.role, unlock, null))).filter((r) => r.ok > 0);
    if (!list.length) return bad(res, 'Chưa có chỗ phù hợp (khối đất đã kín, hoặc bạn chưa đủ cấp / chưa học chương cần thiết).');
    list.sort((a, b) => b.ok - a.ok || a.cost - b.cost); const r = list[((alt % list.length) + list.length) % list.length];
    res.json({ region: rg.id, rc: r.rc, blocks: r.blocks, ok: r.ok, total: r.total, build: r.build, fee: r.fee, feePct: C.REGION_FEE[rg.scope] || 0, unlockCost: pr.unlock, cost: r.cost + pr.unlock, x2: r.x2, cx: r.cx, cy: r.cy, w: r.w, h: r.h, spots: list.length, shapes: C.regionShapes(rg).length, coins: coinsOf(req.user.id) });
  });
  app.post('/api/city/region/apply', requireAuth, (req, res) => {
    const { rg, unlock, i0, j0, ci, cj } = regionBody(req), uid = req.user.id; if (!rg) return bad(res, 'Không tìm thấy quy hoạch khu vực.');
    const rc = ci > 0 && cj > 0 ? C.regionRectAt(rg, i0, j0, ci, cj) : C.regionRects(rg).find((r) => r.i0 === i0 && r.j0 === j0); if (!rc) return bad(res, 'Vị trí quy hoạch không hợp lệ.');
    const out = tx(() => {
      const pr = regionPrep(load(uid), rg); if (pr.err) return { err: pr.err }; const st = pr.st;
      const r = regionEval(st, uid, rg, rc, req.user.role, unlock, { c: (req.body || {}).c }); if (!r.ok) return { err: 'Không còn chỗ phù hợp cho quy hoạch này.' };
      const total = r.cost + pr.unlock; if (total > 0 && !spend(uid, total)) return { err: 'Chưa đủ xu (cần ' + total + ' 🪙).' };
      save(uid, st); return { st, r, total };
    });
    if (out.err) return bad(res, out.err);
    reply(res, out.st, uid, { built: out.r.built, cost: out.total, regionBuilt: true });
  });

  /* ───── học từ theo chương (song ngữ) ───── */
  const shuf = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  // 3 dạng câu cho mỗi từ: nghĩa tiếng Việt / chọn từ tiếng Anh / điền chỗ trống theo ngữ cảnh. Luôn đúng 1 đáp án (đáp án nhiễu lấy từ các từ KHÁC trong cùng chương).
  function makeQ(chp, wi, type) {
    const w = chp.w[wi], others = shuf(chp.w.filter((_, i) => i !== wi)).slice(0, 3), all = shuf([w].concat(others)), ans = all.indexOf(w);
    const ex = { en: '“' + w[0] + '” ' + w[2] + ' means “' + w[1] + '”.', vi: '“' + w[0] + '” ' + w[2] + ' nghĩa là “' + w[1] + '”.' };
    if (type === 0) return { q: { en: 'What does “' + w[0] + '” mean?', vi: '“' + w[0] + '” nghĩa là gì?' }, opts: all.map((x) => ({ en: '', vi: x[1] })), ans, ex };
    if (type === 1) return { q: { en: 'Which English word means “' + w[1] + '”?', vi: 'Từ tiếng Anh nào có nghĩa là “' + w[1] + '”?' }, opts: all.map((x) => ({ en: x[0], vi: '' })), ans, ex };
    return { q: { en: 'Fill in the blank: ' + w[3], vi: 'Điền vào chỗ trống: ' + w[4] }, ctx: true, opts: all.map((x) => ({ en: x[0], vi: x[1] })), ans, ex };
  }
  const lsess = new Map(), msess = new Map(), lcl = () => { for (const [k, v] of lsess) if (Date.now() - v.ts > 30 * 60e3) lsess.delete(k); for (const [k, v] of msess) if (Date.now() - v.ts > 30 * 60e3) msess.delete(k); };
  const chInfo = (st) => L.CH.map((c) => ({ id: c.id, d: c.d, en: c.en, vi: c.vi, icon: c.icon, passed: !!st.chapters[c.id], best: (st.chapters[c.id] || {}).best || 0, items: C.ITEMS.filter((i) => i.ch === c.id).map((i) => i.k), words: c.w.map((w) => ({ en: w[0], vi: w[1], ipa: w[2], s: w[3].replace('___', w[0]), sv: w[4].replace('___', w[1]) })) }));
  app.get('/api/city/learn', requireAuth, (req, res) => { const st = load(req.user.id); res.json({ chapters: chInfo(st), pass: L.PASS, ask: L.ASK, reward: L.REWARD, matchLeft: Math.max(0, MATCH_DAY - (st.lm.d === vnDay() ? st.lm.n : 0)) }); });
  // bài kiểm tra chương: 5 câu, đúng từ 4 câu trở lên thì mở khoá công trình của chương
  app.post('/api/city/learn/start', requireAuth, (req, res) => {
    const chp = L.BY[String((req.body || {}).ch)]; if (!chp) return bad(res, 'Không tìm thấy chương này.');
    const st = load(req.user.id); if (st.districts.indexOf(chp.d) < 0) return bad(res, 'Hãy mở quận này trước nhé.');
    const idx = shuf(chp.w.map((_, i) => i)).slice(0, L.ASK), types = shuf([0, 1, 2, 2, 2]), qs = idx.map((wi, n) => makeQ(chp, wi, types[n]));
    lcl(); const sid = crypto.randomBytes(6).toString('hex'); lsess.set(sid, { uid: req.user.id, ch: chp.id, qs, ts: Date.now() });
    res.json({ sid, ch: chp.id, need: L.PASS, qs: qs.map((q) => ({ q: q.q, ctx: q.ctx, opts: q.opts })) });
  });
  app.post('/api/city/learn/submit', requireAuth, (req, res) => {
    const b = req.body || {}, ss = lsess.get(String(b.sid)), uid = req.user.id, picks = Array.isArray(b.picks) ? b.picks.map(Number) : [];
    if (!ss || ss.uid !== uid) return bad(res, 'Bài kiểm tra đã hết hạn, hãy bắt đầu lại nhé.'); lsess.delete(String(b.sid));
    const res2 = ss.qs.map((q, i) => ({ ok: picks[i] === q.ans, ans: q.ans, ex: q.ex })), score = res2.filter((r) => r.ok).length, pass = score >= L.PASS;
    const out = tx(() => {
      const st = load(uid); const rec = st.chapters[ss.ch] || null; let reward = 0, first = false;
      if (pass) { if (!rec) { st.chapters[ss.ch] = { best: score, at: Date.now() }; first = true; reward = L.REWARD; addCoins(uid, reward); } else if (score > rec.best) rec.best = score; }
      save(uid, st); return { st, reward, first };
    });
    reply(res, out.st, uid, { score, pass, need: L.PASS, results: res2, reward: out.reward, first: out.first });
  });
  // trò chơi ghép từ: nối 6 cặp EN–VI. Thưởng nhỏ, tối đa 5 lượt có thưởng mỗi ngày
  app.post('/api/city/learn/match/start', requireAuth, (req, res) => {
    const chp = L.BY[String((req.body || {}).ch)]; if (!chp) return bad(res, 'Không tìm thấy chương này.');
    const st = load(req.user.id); if (st.districts.indexOf(chp.d) < 0) return bad(res, 'Hãy mở quận này trước nhé.');
    const ws = shuf(chp.w).slice(0, 6); lcl(); const sid = crypto.randomBytes(6).toString('hex'); msess.set(sid, { uid: req.user.id, ts: Date.now() });
    res.json({ sid, pairs: ws.map((w) => ({ en: w[0], vi: w[1] })), left: Math.max(0, MATCH_DAY - (st.lm.d === vnDay() ? st.lm.n : 0)) });
  });
  app.post('/api/city/learn/match/done', requireAuth, (req, res) => {
    const b = req.body || {}, ss = msess.get(String(b.sid)), uid = req.user.id, miss = Math.max(0, Math.min(30, Number(b.miss) | 0));
    if (!ss || ss.uid !== uid) return bad(res, 'Lượt chơi đã hết hạn.'); msess.delete(String(b.sid));
    const secs = (Date.now() - ss.ts) / 1000; if (secs < 8) return bad(res, 'Chơi chậm lại một chút để nhớ từ nhé!');
    const out = tx(() => { const st = load(uid), day = vnDay(); if (st.lm.d !== day) st.lm = { d: day, n: 0 }; let reward = 0; if (st.lm.n < MATCH_DAY) { st.lm.n++; reward = Math.max(10, 40 - miss * 6); addCoins(uid, reward); } save(uid, st); return { st, reward }; });
    reply(res, out.st, uid, { reward: out.reward, capped: !out.reward });
  });

  /* ───── kiếm xu bằng câu hỏi (dùng kho câu hỏi của Garden) ───── */
  const pend = new Map(), flips = new Map();
  const wpick = (list) => { const tot = list.reduce((a, x) => a + x[1], 0); let r = Math.random() * tot; for (const [k, w] of list) { if ((r -= w) <= 0) return k; } return list[0][0]; };
  const rollCard = () => {
    const r = Math.random();
    if (r < R.ticketChance * 0.12) return { t: 'ticket', v: 3 }; if (r < R.ticketChance * 0.35) return { t: 'ticket', v: 2 }; if (r < R.ticketChance) return { t: 'ticket', v: 1 };
    if (r < R.ticketChance + 0.05) return { t: 'coupon', v: 1 };
    return { t: 'xu', v: wpick(R.quizReward) };
  };
  app.get('/api/city/quiz', requireAuth, (req, res) => {
    const Q = app.locals.gardenQuiz; if (!Q) return bad(res, 'Chưa sẵn sàng, thử lại sau nhé.', 503);
    const st = load(req.user.id); let src = req.query.src === 'vocab' ? 'vocab' : req.query.src === 'city' ? 'city' : req.query.src === 'mix' ? (Math.random() < 0.5 ? 'city' : (Math.random() < 0.5 ? 'vocab' : 'grammar')) : 'grammar';
    if (src === 'city') {   // câu hỏi riêng của EWT City (song ngữ), chỉ từ các quận đã mở
      const chs = L.CH.filter((c) => st.districts.indexOf(c.d) >= 0), chp = chs[Math.floor(Math.random() * chs.length)], cq = makeQ(chp, Math.floor(Math.random() * chp.w.length), Math.floor(Math.random() * 3));
      const qid = crypto.randomBytes(6).toString('hex'); pend.set(qid, { uid: req.user.id, idx: cq.ans, expl: cq.ex.en + ' — ' + cq.ex.vi, ts: Date.now() });
      return res.json({ qid, src: 'city', topic: chp.icon + ' ' + chp.en + ' · ' + chp.vi, q: cq.q.en, qvi: cq.q.vi, ctx: '', opts: cq.opts.map((o) => (o.en && o.vi ? o.en + ' · ' + o.vi : o.en || o.vi)), left: Math.max(0, R.quizDayCap - (st.q.d === vnDay() ? st.q.n : 0)) });
    }
    const q = src === 'vocab' ? Q.pickVocab(req.user.id, String(req.query.level || ''), String(req.query.type || '')) : Q.pickGrammar(req.user.id, Number(req.query.grade) || 0, String(req.query.lesson || ''));
    if (!q) return bad(res, 'Chưa có câu hỏi phù hợp, hãy chọn mục khác nhé.');
    const qid = crypto.randomBytes(6).toString('hex'); pend.set(qid, { uid: req.user.id, idx: q.idx, expl: q.expl, ts: Date.now() });
    for (const [k, v] of pend) if (Date.now() - v.ts > 15 * 60e3) pend.delete(k);
    res.json({ qid, src: q.src, topic: q.topic, q: q.q, ctx: q.ctx || '', opts: q.opts, left: Math.max(0, R.quizDayCap - (st.q.d === vnDay() ? st.q.n : 0)) });
  });
  app.post('/api/city/quiz/answer', requireAuth, (req, res) => {
    const p = pend.get(String((req.body || {}).qid)), pick = Number((req.body || {}).idx), uid = req.user.id;
    if (!p || p.uid !== uid) return bad(res, 'Câu hỏi đã hết hạn, hãy lấy câu mới nhé.');
    pend.delete(String(req.body.qid)); const ok = pick === p.idx;
    const out = tx(() => {
      const st = load(uid), day = vnDay(); if (st.q.d !== day) st.q = { d: day, n: 0 };
      let fid = null;
      if (ok && st.q.n < R.quizDayCap) { st.q.n++; fid = crypto.randomBytes(6).toString('hex'); flips.set(fid, { uid, ts: Date.now(), cards: [rollCard(), rollCard(), rollCard()] }); }
      save(uid, st); return { st, fid };
    });
    for (const [k, v] of flips) if (Date.now() - v.ts > 15 * 60e3) { flips.delete(k); applyCard(v.uid, v.cards[0]); }
    reply(res, out.st, uid, { correct: ok, answer: p.idx, expl: p.expl, flip: out.fid, capped: ok && !out.fid });
  });
  function applyCard(uid, c) {
    return tx(() => {
      const st = load(uid);
      if (c.t === 'xu') addCoins(uid, c.v); else if (c.t === 'ticket') st.tickets += c.v; else if (c.t === 'coupon') st.coupons += c.v;
      save(uid, st); return { st };
    });
  }
  app.post('/api/city/quiz/flip', requireAuth, (req, res) => {
    const f = flips.get(String((req.body || {}).id)), pick = Number((req.body || {}).pick), uid = req.user.id;
    if (!f || f.uid !== uid) return bad(res, 'Thẻ thưởng đã được nhận hoặc đã hết hạn.');
    if (!Number.isInteger(pick) || pick < 0 || pick >= f.cards.length) return bad(res, 'Hãy chọn một thẻ.');
    flips.delete(String(req.body.id));
    const out = applyCard(uid, f.cards[pick]);
    reply(res, out.st, uid, { cards: f.cards, pick, got: f.cards[pick] });
  });

  // thầy cô / quản trị xem nhanh thành phố học sinh (số liệu)
  app.get('/api/city/teacher/overview', requireAuth, (req, res) => {
    if (!req.user || ['teacher', 'admin'].indexOf(req.user.role) < 0) return bad(res, 'Bạn không có quyền xem mục này.', 403);
    const rows = db.prepare('SELECT c.user_id, c.state, c.updated_at, u.name FROM city c JOIN users u ON u.id=c.user_id ORDER BY c.updated_at DESC LIMIT 200').all();
    res.json({ cities: rows.map((r) => { const st = J(r.state, {}); st.bs = st.bs || []; st.districts = st.districts || [0]; st.roads = st.roads || {}; const s = stats(Object.assign({}, st, { free: {}, q: {} })); return { uid: r.user_id, name: r.name, level: s.level, pop: s.pop, happy: s.happy, buildings: s.n, districts: st.districts.length, chapters: Object.keys(st.chapters || {}).length, chaptersTotal: L.CH.length, at: r.updated_at }; }) });
  });

  // đọc trạng thái người khác để xem / xếp hạng (KHÔNG tạo dữ liệu mới); trả null nếu chưa chơi
  function peek(uid) {
    const r = one('SELECT state FROM city WHERE user_id=?', uid); if (!r) return null; const st = J(r.state, null); if (!st || typeof st !== 'object') return null;
    st.districts = (Array.isArray(st.districts) ? st.districts : [0]).filter((d) => C.DISTRICTS[d]); if (st.districts.indexOf(0) < 0) st.districts.unshift(0);
    if ((st.v | 0) < 2) { st.bs = Array.isArray(st.bs) ? st.bs : []; st.roads = st.roads && typeof st.roads === 'object' ? st.roads : {}; C.migrateState(st); }
    st.roads = st.roads && typeof st.roads === 'object' ? st.roads : {}; st.bs = (Array.isArray(st.bs) ? st.bs : []).filter((b) => b && C.BY[b.k]); st.chapters = st.chapters || {}; st.inv = st.inv || {}; st.open = st.open === 0 ? 0 : 1; st.free = {}; st.q = {};
    C.fixOverlaps(st); settle(st, Date.now()); return st;
  }
  // dạng hiển thị cho người xem (không có xu, không thu thuế)
  function viewOther(st) {
    const s = stats(st); return { districts: st.districts, roads: Object.keys(st.roads).map(Number), bs: st.bs.map((b) => ({ i: b.i, k: b.k, x: b.x, y: b.y, lv: b.lv, tg: b.tg, t0: b.t0, t1: b.t1, pend: 0, f: faceOk(b.f), c: C.PAL_BY[b.c] ? b.c : undefined })),
      free: {}, inv: {}, ev: [], tickets: 0, coupons: 0, stats: s, quizLeft: 0, chapters: Object.keys(st.chapters), matchLeft: 0, now: Date.now(), coins: 0, open: st.open };
  }
  app.locals.city = { load, save, peek, viewOther, stats, tx, addCoins, coinsOf, spend, bad, vnDay, J, one, festBonus };
};

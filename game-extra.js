'use strict';
// ✨ Tính năng chung cho EWT City & EWT Garden: "nhờ giúp" bằng tiếng Anh (3 việc mỗi ngày), Sổ sưu tầm có thưởng mốc, xếp hạng vườn trong lớp.
// Chỉ ĐỌC dữ liệu thành phố/khu vườn (không sửa) — tiến độ và phần thưởng lưu ở bảng riêng game_extra, xu cộng vào ví chung word_game.
const C = require('./js/city-data.js');
const G = require('./js/garden-data.js');
const L = require('./js/city-learn.js');

// tên tiếng Anh cho cây, đồ trang trí, thú cưng dùng chung của Garden
const GEN = { daisy: 'daisy', tulip: 'tulip', pansy: 'pansy', rose: 'rose', sunflower: 'sunflower', lavender: 'lavender', hydrangea: 'hydrangea', orchid: 'orchid', starflower: 'starflower', cosmos: 'cosmos', poppy: 'poppy', marigold: 'marigold', iris: 'iris', hibiscus: 'hibiscus', bluebell: 'bluebell', dandelion: 'dandelion', peony: 'peony', pine: 'pine tree', apple: 'apple tree', lemon: 'lemon tree',
  rock: 'rock', bush: 'bush', fence: 'wooden fence', sign: 'garden sign', bench: 'bench', lamp: 'garden lamp', mailbox: 'mailbox', birdhouse: 'birdhouse', picnic: 'picnic blanket', gnome: 'gnome', arch: 'flower arch', swing: 'swing', greenhouse: 'greenhouse', glasshouse: 'glasshouse',
  bird: 'sparrow', cat: 'kitten', dog: 'puppy', duck: 'duck', bunny: 'bunny', butterfly: 'butterfly', turtle: 'turtle', hamster: 'hamster', fox: 'fox', hedgehog: 'hedgehog', penguin: 'penguin', panda: 'panda' };
const GROUPS = { plant: '🌸 Hoa', tree: '🌳 Cây', deco: '🎀 Trang trí', big: '🏠 Công trình', pet: '🐾 Thú cưng' };
const MARKS = { city: [[10, 200], [25, 500], [50, 1000], [100, 2500], [200, 6000], [400, 15000]], garden: [[5, 150], [10, 300], [20, 700], [30, 1200], [45, 2500]] };
const NPC = ['👩‍🌾 Mrs. Lan', '👨‍🍳 Mr. Ben', '👩‍🏫 Ms. Mai', '👮 Officer Tom', '👵 Grandma Rose', '🧒 Little Nam', '👩‍⚕️ Doctor Anna', '🧑‍🎨 Artist Leo'];
const ASK_CITY = [['Our street needs {a}. Can you build one?', 'Khu phố của chúng tôi cần {vi}. Bạn xây giúp một cái nhé?'], ['I would love to see {a} near my house.', 'Tôi rất muốn có {vi} gần nhà mình.'], ['Please build {a} for the children.', 'Hãy xây {vi} cho bọn trẻ nhé.'], ['The visitors are asking for {a}. Can you help?', 'Du khách đang hỏi về {vi}. Bạn giúp được không?']];
const ASK_GARDEN = [['Please plant {n} {p} for the school party.', 'Hãy trồng {n} {vi} cho bữa tiệc ở trường.'], ['I need {n} {p} for my shop. Can you grow them?', 'Cửa hàng của tôi cần {n} {vi}. Bạn trồng giúp nhé?'], ['The bees love {p}. Could you plant {n}?', 'Đàn ong rất thích {vi}. Bạn trồng {n} cây được không?']];

const vnDay = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const J = (s, d) => { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } };
const art = (w) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const plural = (w) => (/ tree$/.test(w) ? w + 's' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(s|x|ch|sh)$/.test(w) ? w + 'es' : w === 'cosmos' ? w : w + 's');
function pickSome(list, n, seed) { const a = list.slice(); const out = []; let h = seed; while (a.length && out.length < n) { h = (Math.imul(h ^ (h >>> 13), 0x5bd1e995) + 97) >>> 0; out.push(a.splice(h % a.length, 1)[0]); } return out; }

module.exports = function registerGameExtra(app, { db, requireAuth, now }) {
  db.exec('CREATE TABLE IF NOT EXISTS game_extra (user_id INTEGER NOT NULL, game TEXT NOT NULL, state TEXT NOT NULL, updated_at TEXT, PRIMARY KEY (user_id, game))');
  const one = (sql, ...a) => db.prepare(sql).get(...a);
  const all = (sql, ...a) => db.prepare(sql).all(...a);
  const run = (sql, ...a) => db.prepare(sql).run(...a);
  const bad = (res, msg, code) => res.status(code || 400).json({ error: msg });
  const coinsOf = (uid) => { run('INSERT OR IGNORE INTO word_game (user_id) VALUES (?)', uid); return one('SELECT coins FROM word_game WHERE user_id=?', uid).coins; };
  const pay = (uid, n) => { coinsOf(uid); run('UPDATE word_game SET coins=coins+? WHERE user_id=?', n, uid); };

  /* ───── đọc dữ liệu game ───── */
  const cityOf = (uid) => { const r = one('SELECT state FROM city WHERE user_id=?', uid); return r ? J(r.state, null) : null; };
  const gardenOf = (uid) => { const r = one('SELECT * FROM garden WHERE user_id=?', uid); return r ? { tiles: J(r.tiles, []), pets: J(r.pets, []), zones: J(r.zones, []), land: J(r.land, {}), bag: J(r.bag, {}) } : null; };
  const countCity = (st, k) => (st.bs || []).filter((b) => b.k === k).length;
  const countGarden = (g, k, since) => g.tiles.filter((t) => t && t.k === k && (!since || Number(t.at) >= since)).length;
  function ownedKeys(game, st) {
    if (game === 'city') return (st.bs || []).map((b) => b.k).filter((k) => C.BY[k]);
    const out = []; st.tiles.forEach((t) => { if (t && GEN[t.k]) out.push(t.k); }); st.pets.forEach((p) => { if (p && GEN[p.k]) out.push(p.k); }); ((st.bag && st.bag.pets) || []).forEach((p) => { if (p && GEN[p.k]) out.push(p.k); }); return out;
  }
  const info = (game, k) => {
    if (game === 'city') { const it = C.BY[k]; return it ? { k, en: it.en, vi: it.vi, g: it.cat } : null; }
    const it = G.BY[k] || G.PBY[k]; return it && GEN[k] ? { k, en: GEN[k], vi: it.name, g: G.PBY[k] && !G.BY[k] ? 'pet' : it.kind } : null;
  };
  const total = (game) => (game === 'city' ? C.ITEMS.length : Object.keys(GEN).length);
  const groupsOf = (game) => (game === 'city' ? C.CATS.reduce((o, c) => { o[c[0]] = c[1]; return o; }, {}) : GROUPS);

  /* ───── việc được nhờ trong ngày ───── */
  function makeRequests(game, st, uid) {
    const seed = (Number(vnDay().replace(/-/g, '')) * 31 + uid * 7919 + (game === 'city' ? 1 : 2)) >>> 0;
    if (game === 'city') {
      const level = C.levelOfScore(C.scoreOf((st.bs || []).map((b) => ({ k: b.k, lv: b.lv, bt: b.lv === 0 })))), open = st.districts || [0], coins = coinsOf(uid), ch = st.chapters || {};
      let pool = C.ITEMS.filter((it) => !it.ev && it.lvl <= level && (!it.ch || ch[it.ch]) && !(it.ch && !L.BY[it.ch]) && it.ds.some((d) => open.indexOf(d) >= 0));
      const cheap = pool.filter((it) => it.cost <= Math.max(800, coins)); if (cheap.length >= 6) pool = cheap;
      return pickSome(pool, 3, seed).map((it, i) => { const t = ASK_CITY[(seed + i) % ASK_CITY.length]; return { k: it.k, need: 1, base: countCity(st, it.k), npc: NPC[(seed + i * 3) % NPC.length], en: t[0].replace('{a}', art(it.en.toLowerCase())), vi: t[1].replace('{vi}', it.vi.toLowerCase()), reward: Math.max(60, Math.min(2000, Math.round(it.cost * 0.3 / 10) * 10)) }; });
    }
    const lv = G.levelOf(G.beautyOf(st)), level = (lv && (lv.lvl || lv.level)) || Number(lv) || 1;
    const pool = G.ITEMS.filter((it) => GEN[it.id] && (it.kind === 'plant' || it.kind === 'tree') && !it.ev && it.lvl <= level);
    return pickSome(pool, 3, seed).map((it, i) => {
      const t = ASK_GARDEN[(seed + i) % ASK_GARDEN.length], n = it.kind === 'tree' ? 2 : 3 + ((seed >>> i) % 3), p = plural(GEN[it.id]);
      return { k: it.id, need: n, since: Date.now(), base: countGarden(st, it.id), npc: NPC[(seed + i * 3) % NPC.length], en: t[0].replace(/\{n\}/g, n).replace(/\{p\}/g, p), vi: t[1].replace(/\{n\}/g, n).replace(/\{vi\}/g, it.name.toLowerCase()), reward: 30 + n * Math.max(10, Math.min(60, it.lvl * 5)) };
    });
  }
  function load(uid, game, st) {
    const r = one('SELECT state FROM game_extra WHERE user_id=? AND game=?', uid, game), s = J(r && r.state, {}) || {};
    s.got = s.got || {}; s.claimed = s.claimed || {};
    if (!s.req || s.req.day !== vnDay() || !s.req.list.length) s.req = { day: vnDay(), list: makeRequests(game, st, uid) };
    ownedKeys(game, st).forEach((k) => { s.got[k] = 1; });   // đã từng có thì giữ trong sổ dù có dỡ đi
    return s;
  }
  const save = (uid, game, s) => run('INSERT INTO game_extra (user_id,game,state,updated_at) VALUES (?,?,?,?) ON CONFLICT(user_id,game) DO UPDATE SET state=excluded.state, updated_at=excluded.updated_at', uid, game, JSON.stringify(s), now());
  const progressOf = (game, st, q) => Math.min(q.need, game === 'city' ? Math.max(0, countCity(st, q.k) - q.base) : Math.max(countGarden(st, q.k, q.since), countGarden(st, q.k) - (q.base || 0)));   // bón phân làm lùi giờ trồng → đếm thêm theo số cây tăng
  function view(game, st, s, uid) {
    const items = Object.keys(s.got).map((k) => info(game, k)).filter(Boolean);
    return { coins: coinsOf(uid), requests: s.req.list.map((q, i) => Object.assign({ i, have: progressOf(game, st, q), done: !!q.done, word: info(game, q.k) }, { npc: q.npc, en: q.en, vi: q.vi, need: q.need, reward: q.reward })),
      album: { items, count: items.length, total: total(game), groups: groupsOf(game), marks: MARKS[game].map((m) => ({ n: m[0], reward: m[1], claimed: !!s.claimed[m[0]], ready: !s.claimed[m[0]] && items.length >= m[0] })) } };
  }
  const gameOf = (req) => (req.params.game === 'city' ? 'city' : req.params.game === 'garden' ? 'garden' : null);
  const stateOf = (game, uid) => (game === 'city' ? cityOf(uid) : gardenOf(uid));

  app.get('/api/games/:game/extra', requireAuth, (req, res) => {
    const game = gameOf(req); if (!game) return bad(res, 'Không có trò chơi này.', 404);
    const st = stateOf(game, req.user.id); if (!st) return bad(res, 'Hãy vào chơi một lần trước nhé.');
    const s = load(req.user.id, game, st); save(req.user.id, game, s); res.json(view(game, st, s, req.user.id));
  });
  app.post('/api/games/:game/extra/claim', requireAuth, (req, res) => {
    const game = gameOf(req); if (!game) return bad(res, 'Không có trò chơi này.', 404);
    const st = stateOf(game, req.user.id); if (!st) return bad(res, 'Hãy vào chơi một lần trước nhé.');
    const s = load(req.user.id, game, st), b = req.body || {}; let reward = 0;
    if (b.request !== undefined) {
      const q = s.req.list[Number(b.request)]; if (!q) return bad(res, 'Không tìm thấy việc này.');
      if (q.done) return bad(res, 'Bạn đã nhận thưởng việc này rồi.'); if (progressOf(game, st, q) < q.need) return bad(res, 'Chưa hoàn thành, cố lên nhé!');
      q.done = true; reward = q.reward;
    } else {
      const m = MARKS[game].find((x) => x[0] === Number(b.mark)); if (!m) return bad(res, 'Mốc không hợp lệ.');
      if (s.claimed[m[0]]) return bad(res, 'Bạn đã nhận mốc này rồi.'); if (Object.keys(s.got).filter((k) => info(game, k)).length < m[0]) return bad(res, 'Chưa đủ số món trong sổ.');
      s.claimed[m[0]] = 1; reward = m[1];
    }
    save(req.user.id, game, s); pay(req.user.id, reward); res.json(Object.assign({ reward }, view(game, st, s, req.user.id)));
  });
  // xếp hạng khu vườn theo điểm đẹp, trong lớp của mình (giáo viên: các lớp mình dạy)
  app.get('/api/games/garden/rank', requireAuth, (req, res) => {
    const teacher = req.user.role !== 'student';
    const classes = teacher ? all('SELECT id, name FROM groups' + (req.user.role === 'admin' ? '' : ' WHERE teacher_id=?') + ' ORDER BY name', ...(req.user.role === 'admin' ? [] : [req.user.id]))
      : all('SELECT g.id, g.name FROM group_members m JOIN groups g ON g.id=m.group_id WHERE m.user_id=? ORDER BY g.name', req.user.id);
    const cur = classes.find((c) => Number(c.id) === Number(req.query.class)) || classes[0];
    if (!cur) return res.json({ classes: [], rows: [] });
    const rows = all('SELECT u.id, u.name FROM group_members m JOIN users u ON u.id=m.user_id WHERE m.group_id=? LIMIT 200', cur.id).map((u) => {
      const g = gardenOf(u.id); return { name: u.name, me: Number(u.id) === Number(req.user.id), beauty: g ? G.beautyOf(g) : 0, plants: g ? g.tiles.filter((t) => t && t.k).length : 0, zones: g ? g.zones.length : 0 };
    }).sort((a, b) => b.beauty - a.beauty || a.name.localeCompare(b.name));
    res.json({ classes: classes.map((c) => ({ id: Number(c.id), name: c.name })), current: Number(cur.id), rows });
  });
};

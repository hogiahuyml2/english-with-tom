/* EWT City — ĐỘNG CƠ BẢN ĐỒ (Canvas 2D, góc nhìn xiên 2.5D).
   Mượt vì: nền (đường/nước/cát) gom thành vài đường vẽ lớn Path2D dựng sẵn mỗi hướng xoay; công trình là sprite vẽ sẵn; chỉ vẽ phần đang nhìn thấy;
   xe/người/thuyền/chim/mây/khói… tính bằng công thức theo thời gian (không cần nhiều đối tượng DOM). Tự giảm hiệu ứng nếu máy chậm. */
(function (root) {
  'use strict';
  var C = root.EWTCityData, A = root.EWTCityArt, HW = 32, HH = 16, W = C.W, H = C.H, TAU = Math.PI * 2;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  // xoay bản đồ (toạ độ góc ô liên tục)
  function rotPt(r, x, y) { return r === 0 ? [x, y] : r === 1 ? [H - y, x] : r === 2 ? [W - x, H - y] : [y, W - x]; }
  function unrotPt(r, X, Y) { return r === 0 ? [X, Y] : r === 1 ? [Y, H - X] : r === 2 ? [W - X, H - Y] : [W - Y, X]; }
  function rotRect(r, x, y, w, h) { var a = rotPt(r, x, y), b = rotPt(r, x + w, y + h); return { rx: Math.min(a[0], b[0]), ry: Math.min(a[1], b[1]), rw: Math.abs(b[0] - a[0]), rh: Math.abs(b[1] - a[1]) }; }
  var scr = function (r, x, y) { var q = rotPt(r, x, y); return [(q[0] - q[1]) * HW, (q[0] + q[1]) * HH]; };

  var CAR_COLORS = ['#E9573F', '#4F80BA', '#F2C21B', '#2E9E7F', '#F2F2F2', '#8C5BD6', '#F29A2E', '#2F3640'];
  var SHIRT = ['#E9573F', '#4F80BA', '#F2C21B', '#2E9E7F', '#B8485E', '#8C5BD6', '#F29A2E'];

  function Engine(canvas, mini, opts) {
    var E = this; E.cv = canvas; E.ctx = canvas.getContext('2d'); E.mini = mini || null; E.o = opts || {};
    E.cam = { x: 0, y: 0, z: .7 }; E.rot = 0; E.t0 = performance.now(); E.t = 0; E.dpr = Math.min(2, window.devicePixelRatio || 1);
    // điện thoại / iPad: giảm độ phân giải vẽ, bắt đầu ở chất lượng vừa, tự hạ thêm nếu máy yếu
    E.mobile = (function () { try { return (window.matchMedia && matchMedia('(pointer: coarse)').matches) || (navigator.maxTouchPoints || 0) > 1; } catch (e) { return false; } })();
    var lowMem = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    if (E.mobile) E.dpr = Math.min(E.dpr, 1.5); E.inputT = performance.now(); E.lastDraw = 0;
    E.bs = []; E.roadsX = new Uint8Array(W * H); E.open = {}; E.occ = new Int32Array(W * H); E.mode = 'view'; E.ghost = null; E.sel = -1; E.hover = null; E.roadPrev = null;
    E.weather = 'clear'; E.hourOverride = null; E.quality = E.mobile ? (lowMem ? 0 : 1) : 2; E.fx = { cars: true, people: true, boats: true, sky: true, shimmer: true, lasers: true, magic: true };
    E.gcache = {}; E.entities = { cars: [], people: [], boats: [], birds: [], balloons: [], planes: [], clouds: [] }; E.rain = []; E.skew = 0; E.dirtyRoads = true; E.fixedSorted = [];
    E.msel = {}; E.boxSel = false; E.mrect = null; E.paint = false; E.paintCells = null;
    E.tri = []; E.last = performance.now(); E.frameMs = 16; E.slow = 0; E.cullBox = null; E.version = 0; E.allowed = null;
    E.applyQuality(); E.resize(); E.bind(); E.initSky(); E.fitAll(true);
    var loop = function (ts) { E.frame(ts); E.raf = requestAnimationFrame(loop); }; E.raf = requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', function () { E.last = performance.now(); });
  }
  var P = Engine.prototype;

  /* ───── tiện ích toạ độ ───── */
  P.toBase = function (px, py) { return [(px - this.cw / 2) / this.cam.z + this.cam.x, (py - this.ch / 2) / this.cam.z + this.cam.y]; };
  P.baseToWorld = function (u, v) { var X = (u / HW + v / HH) / 2, Y = (v / HH - u / HW) / 2; return unrotPt(this.rot, X, Y); };
  P.screenToTile = function (px, py) { var b = this.toBase(px, py), w = this.baseToWorld(b[0], b[1]); return [Math.floor(w[0]), Math.floor(w[1])]; };
  P.worldToScreen = function (x, y, z) { var s = scr(this.rot, x, y); return [(s[0] - this.cam.x) * this.cam.z + this.cw / 2, (s[1] - (z || 0) - this.cam.y) * this.cam.z + this.ch / 2]; };
  P.nowMs = function () { return Date.now() + this.skew; };

  P.resize = function () {
    var E = this, r = E.cv.getBoundingClientRect(); E.cw = Math.max(200, Math.round(r.width)); E.ch = Math.max(200, Math.round(r.height));
    var budget = E.mobile ? 2.4e6 : 6e6, d = Math.max(1, Math.min(E.dpr, Math.sqrt(budget / (E.cw * E.ch)))); if (d < E.dpr) E.dpr = d;   // không để canvas quá lớn (iPad)
    E.cv.width = Math.round(E.cw * E.dpr); E.cv.height = Math.round(E.ch * E.dpr);
  };

  /* ───── trạng thái từ máy chủ ───── */
  P.setState = function (v) {
    var E = this; E.skew = v.now - Date.now(); E.bs = v.bs.slice(); var prevOpen = E.open || {}; E.open = {}; v.districts.forEach(function (d) { E.open[d] = 1; }); E.open_key = v.districts.slice().sort().join(',');
    var nr = new Uint8Array(W * H); v.roads.forEach(function (i) { nr[i] = 1; });
    var changed = E.roadsX.length !== nr.length || v.roads.length !== E.roadCount; if (!changed) for (var i = 0; i < nr.length; i++) if (nr[i] !== E.roadsX[i]) { changed = true; break; }
    E.roadsX = nr; E.roadCount = v.roads.length; E.roadTiles = null; if (changed) { E.dirtyRoads = true; E.gcache = {}; E.scCache = null; }
    E.occ = C.buildOcc(E.bs.map(function (b) { return { k: b.k, x: b.x, y: b.y }; })); E.version++; E.pendSum = 0; E.bs.forEach(function (b) { E.pendSum += b.pend; });
    var mk = Object.keys(E.msel), mch = false; mk.forEach(function (id) { if (!E.bs.some(function (b) { return b.i === +id; })) { delete E.msel[id]; mch = true; } }); if (mch && E.o.onMulti) E.o.onMulti();
    if (E.sel >= 0 && !E.bs.some(function (b) { return b.i === E.sel; })) { E.sel = -1; if (E.o.onSelect) E.o.onSelect(null); }
    E.allowed = null; if (E.mode === 'place' && E.ghost) E.refreshGhost(); E.lockCache = null;
  };
  P.stateObj = function () { var E = this, roads = {}, i; for (i = 0; i < E.roadsX.length; i++) if (E.roadsX[i]) roads[i] = 1; return { districts: Object.keys(E.open).map(Number), roads: roads }; };
  P.isRoad = function (x, y) { return C.inW(x, y) && (C.ROAD[y * W + x] > 0 || this.roadsX[y * W + x] > 0); };

  /* ───── nền: Path2D dựng sẵn mỗi hướng ───── */
  function dia(path, r, x, y) { var q = rotRect(r, x, y, 1, 1), X = q.rx, Y = q.ry, a = [(X - Y) * HW, (X + Y) * HH], b = [(X + 1 - Y) * HW, (X + 1 + Y) * HH], c = [(X + 1 - Y - 1) * HW, (X + 1 + Y + 1) * HH], d = [(X - Y - 1) * HW, (X + Y + 1) * HH]; path.moveTo(a[0], a[1]); path.lineTo(b[0], b[1]); path.lineTo(c[0], c[1]); path.lineTo(d[0], d[1]); path.closePath(); }
  function quadW(path, r, pts) { var i, s; for (i = 0; i < pts.length; i++) { s = scr(r, pts[i][0], pts[i][1]); if (i) path.lineTo(s[0], s[1]); else path.moveTo(s[0], s[1]); } path.closePath(); }
  /* ───── MẶT ĐẤT RIÊNG CHO TỪNG QUẬN / KHỐI ĐẤT: mỗi loại khối (nhà ở, thương mại, công viên, nông trại…) và mỗi quận (bãi biển, tuyết, sa mạc, phố Hoa, phố Nhật…) có màu & hoạ tiết nền riêng ───── */
  var GS = {   // [màu nền, độ phủ, hoạ tiết]
    lawn: ['#7FCB5A', .3, 'flowers'], meadow: ['#5FB85A', .5, 'tufts'], plaza: ['#C3CCD6', .86, 'tiles'], service: ['#E8DCC0', .7, 'tiles'], cobble: ['#E2B88A', .8, 'cobble'], sand: ['#F0D9A0', .94, 'dunes'],
    farm: ['#B8935A', .82, 'rows'], turf: ['#5DBB4E', .72, 'mow'], tarmac: ['#8A94A0', .92, 'lane'], concrete: ['#B8B2A6', .9, 'cracks'], confetti: ['#FFD6E6', .68, 'dots'], campus: ['#D7CDF2', .62, 'tufts'],
    tech: ['#B8D4EE', .88, 'grid'], moss: ['#4E9A5A', .58, 'tufts'], regolith: ['#9AA0AE', .92, 'craters'], snow: ['#F4F8FC', .95, 'flakes'], desert: ['#EBC77A', .93, 'dunes'], boardwalk: ['#B58A5A', .93, 'planks'],
    redtile: ['#D96A55', .8, 'tiles2'], zen: ['#E8E2D0', .93, 'rake'], paddy: ['#7FC85A', .8, 'rows2'], goldtile: ['#E8C76A', .84, 'tiles'], terrace: ['#6FBF5A', .74, 'rows'], greycobble: ['#A8ADB4', .88, 'cobble'],
    asphalt: ['#6E7480', .88, 'lane'], ochre: ['#D98A55', .9, 'dunes'], sandstone: ['#D9B98A', .88, 'cobble'], teal: ['#7FD0B8', .55, 'ripples'], floral: ['#B8E69A', .58, 'flowers'], pastel: ['#F6D6E6', .58, 'dots'], alpine: ['#9CC9A0', .62, 'tufts']
  };
  var DST = ['lawn', 'plaza', 'concrete', 'confetti', 'campus', 'cobble', 'sand', 'alpine', 'farm', 'tarmac', 'meadow', 'turf', 'tech', 'teal', 'sandstone', 'moss', 'regolith', 'pastel', 'floral', 'snow', 'boardwalk', 'desert', 'redtile', 'zen', 'paddy', 'goldtile', 'terrace', 'greycobble', 'asphalt', 'ochre', 'sand', 'sand'];
  var THEMED = { 6: 1, 9: 1, 13: 1, 14: 1, 16: 1, 19: 1, 20: 1, 21: 1, 22: 1, 23: 1, 24: 1, 25: 1, 26: 1, 27: 1, 28: 1, 29: 1, 30: 1, 31: 1 };   // quận có chủ đề mạnh: giữ một kiểu nền cho cả quận
  var ZST = { c: 'plaza', s: 'service', p: 'meadow', f: 'confetti', e: 'campus', i: 'concrete', h: 'concrete', w: 'cobble', b: 'sand', m: 'alpine', a: 'farm', t: 'tarmac', g: 'turf' };
  function styleAt(i) {
    var d = C.DIST[i]; if (d === 255) return null; var base = DST[d] || 'lawn'; if (THEMED[d]) return base;
    var z = C.ZONE[i] ? ZST[String.fromCharCode(C.ZONE[i])] : null; return z || base;
  }
  var FLW = ['#FFFFFF', '#FFE066', '#FF9EC4', '#C4A8FF'], CONF = ['#FF6B9A', '#FFD84A', '#5BC6F2', '#8FDB6A', '#B48CFF'];
  var ACC = {   // chi tiết nhỏ trên từng ô đất (chỉ vẽ khi đủ gần): (ctx, sx, sy, x, y, t)
    flowers: function (c, X, Y, x, y) { var h = C.hash(x, y, 51); if (h < .45) return; c.fillStyle = FLW[Math.floor(h * 9) % 4]; c.fillRect(X - 12 + h * 20, Y - 4 + C.hash(x, y, 52) * 8, 1.8, 1.8); c.fillStyle = FLW[Math.floor(h * 7) % 4]; c.fillRect(X + 6 - h * 14, Y + 1 + C.hash(x, y, 53) * 5, 1.6, 1.6); },
    tufts: function (c, X, Y, x, y) { var h = C.hash(x, y, 54); if (h < .35) return; c.strokeStyle = 'rgba(30,100,45,.5)'; c.lineWidth = .9; c.beginPath(); var px = X - 10 + h * 18, py = Y - 3 + C.hash(x, y, 55) * 7; c.moveTo(px - 2, py); c.lineTo(px, py - 3); c.lineTo(px + 2, py); c.moveTo(px + 3, py + 1); c.lineTo(px + 4.5, py - 2); c.stroke(); },
    tiles: function (c, X, Y) { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = .8; c.beginPath(); c.moveTo(X - 20, Y); c.lineTo(X, Y - 10); c.lineTo(X + 20, Y); c.lineTo(X, Y + 10); c.closePath(); c.stroke(); },
    tiles2: function (c, X, Y) { c.strokeStyle = 'rgba(255,214,90,.6)'; c.lineWidth = .9; c.beginPath(); c.moveTo(X - 18, Y); c.lineTo(X, Y - 9); c.lineTo(X + 18, Y); c.lineTo(X, Y + 9); c.closePath(); c.stroke(); c.fillStyle = 'rgba(255,214,90,.7)'; c.fillRect(X - 1, Y - 1, 2, 2); },
    cobble: function (c, X, Y, x, y) { c.fillStyle = 'rgba(70,50,30,.22)'; var h = C.hash(x, y, 56); c.beginPath(); c.ellipse(X - 9 + h * 4, Y - 2, 4, 2, 0, 0, TAU); c.ellipse(X + 6, Y + 3 - h * 3, 4.4, 2, 0, 0, TAU); c.ellipse(X - 2, Y + 5, 3.4, 1.7, 0, 0, TAU); c.fill(); },
    dunes: function (c, X, Y, x, y) { var h = C.hash(x, y, 57); if (h < .3) return; c.strokeStyle = h > .65 ? 'rgba(255,246,210,.7)' : 'rgba(176,134,70,.42)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X - 11, Y + 1); c.quadraticCurveTo(X - 3, Y - 4, X + 5, Y + 1); c.stroke(); if (h > .85) { c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(X + 8, Y - 3, 2, 1.4); } },
    rows: function (c, X, Y) { c.strokeStyle = 'rgba(60,110,30,.6)'; c.lineWidth = 1.1; c.beginPath(); var k; for (k = -1; k <= 1; k++) { c.moveTo(X - 14 + k * 5, Y - 7 + k * 2.5 + 4); c.lineTo(X + 14 + k * 5 - 28 * 0, Y + 7 + k * 2.5 + 4 - 14); } c.stroke(); },
    rows2: function (c, X, Y) { c.strokeStyle = 'rgba(120,195,235,.55)'; c.lineWidth = 1.3; c.beginPath(); var k; for (k = -1; k <= 1; k++) { c.moveTo(X - 15 + k * 5, Y - 6 + k * 2.5); c.lineTo(X + 13 + k * 5, Y + 8 + k * 2.5 - 14); } c.stroke(); c.fillStyle = 'rgba(50,120,40,.7)'; c.fillRect(X - 6, Y - 2, 1.6, 3); c.fillRect(X + 5, Y + 1, 1.6, 3); },
    mow: function (c, X, Y, x, y) { if (x & 1) { c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(X - 32, Y); c.lineTo(X, Y - 16); c.lineTo(X + 32, Y); c.lineTo(X, Y + 16); c.closePath(); c.fill(); } },
    lane: function (c, X, Y, x, y) { if ((x + y) % 3) return; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(X - 12, Y - 5); c.lineTo(X + 12, Y + 5); c.stroke(); c.setLineDash([]); },
    cracks: function (c, X, Y, x, y) { var h = C.hash(x, y, 58); if (h < .55) return; c.strokeStyle = 'rgba(60,60,60,.3)'; c.lineWidth = .8; c.beginPath(); c.moveTo(X - 8 + h * 6, Y - 4); c.lineTo(X - 2, Y); c.lineTo(X + 3, Y - 2); c.lineTo(X + 8, Y + 3); c.stroke(); },
    dots: function (c, X, Y, x, y) { var h = C.hash(x, y, 59), k; for (k = 0; k < 3; k++) { c.fillStyle = CONF[Math.floor(C.hash(x, y, 60 + k) * 5)]; c.fillRect(X - 14 + C.hash(x, y, 63 + k) * 26, Y - 6 + C.hash(x, y, 66 + k) * 12, 2.2, 2.2); } },
    grid: function (c, X, Y) { c.strokeStyle = 'rgba(70,120,180,.38)'; c.lineWidth = .8; c.beginPath(); c.moveTo(X - 24, Y); c.lineTo(X, Y - 12); c.lineTo(X + 24, Y); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(X - 1, Y - 1, 2, 2); },
    craters: function (c, X, Y, x, y) { var h = C.hash(x, y, 70); if (h < .72) return; c.strokeStyle = 'rgba(60,64,80,.42)'; c.lineWidth = 1; c.beginPath(); c.ellipse(X - 4 + h * 6, Y, 6 + h * 4, 3 + h * 2, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(60,64,80,.12)'; c.fill(); },
    flakes: function (c, X, Y, x, y) { var h = C.hash(x, y, 71); if (h < .45) return; c.fillStyle = 'rgba(255,255,255,.95)'; c.fillRect(X - 10 + h * 16, Y - 3, 1.8, 1.8); c.fillStyle = 'rgba(170,205,235,.7)'; c.fillRect(X + 4, Y + 3 - h * 4, 1.6, 1.6); },
    planks: function (c, X, Y) { c.strokeStyle = 'rgba(90,58,28,.42)'; c.lineWidth = 1; c.beginPath(); var k; for (k = -1; k <= 1; k++) { c.moveTo(X - 10 + k * 6, Y + 5 + k * 3 - 6); c.lineTo(X + 10 + k * 6 - 20, Y - 5 + k * 3 + 6 - 6); } c.stroke(); },
    rake: function (c, X, Y) { c.strokeStyle = 'rgba(150,140,110,.5)'; c.lineWidth = .9; c.beginPath(); c.arc(X, Y, 8, 0, Math.PI); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(X, Y, 4.5, 0, Math.PI); c.stroke(); },
    ripples: function (c, X, Y, x, y) { var h = C.hash(x, y, 72); if (h < .4) return; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .9; c.beginPath(); c.moveTo(X - 9, Y); c.quadraticCurveTo(X - 4, Y - 3, X, Y); c.quadraticCurveTo(X + 4, Y + 3, X + 9, Y); c.stroke(); }
  };
  var BEACH = C.BEACHD || {};

  /* ───── nền: chia thành các mảnh (chunk) 24×24 ô, dựng Path2D theo từng hướng xoay, chỉ vẽ mảnh đang nhìn thấy ───── */
  var CHK = 24;
  // gộp các ô liên tiếp trên một hàng thành một dải (ít đường vẽ hơn nhiều)
  function runs(path, r, x0, y0, x1, y1, test) {
    var x, y, a;
    for (y = y0; y < y1; y++) { a = -1; for (x = x0; x <= x1; x++) { var ok = x < x1 && test(x, y); if (ok && a < 0) a = x; if (!ok && a >= 0) { quadW(path, r, [[a, y], [x, y], [x, y + 1], [a, y + 1]]); a = -1; } } }
  }
  P.chunk = function (cx, cy) {
    var E = this, r = E.rot, key = 'c' + r + ':' + cx + ':' + cy; if (E.gcache[key]) return E.gcache[key];
    var x0 = cx * CHK, y0 = cy * CHK, x1 = Math.min(W, x0 + CHK), y1 = Math.min(H, y0 + CHK), x, y, i, T = C.TERR, R = C.ROAD;
    var g = { land: new Path2D(), sand: new Path2D(), rock: new Path2D(), snow: new Path2D(), forest: new Path2D(), tarmac: new Path2D(), check: new Path2D(), road: new Path2D(), walk: new Path2D(), dash: new Path2D(), rail: new Path2D(), wavesT: [], sandDots: [], gnd: {}, acc: [], shallow: new Path2D(), wet: new Path2D(), foam: new Path2D() };
    var isRd = function (a, b) { return E.isRoad(a, b); }, snowy = function (x, y) { return y < 6 + 2.5 * Math.sin(x * .37) + (C.hash(x, y, 11) * 2.5); };
    runs(g.land, r, x0, y0, x1, y1, function (x, y) { return T[y * W + x] !== 1; });
    runs(g.sand, r, x0, y0, x1, y1, function (x, y) { return T[y * W + x] === 2; });
    runs(g.rock, r, x0, y0, x1, y1, function (x, y) { return T[y * W + x] === 3 && !snowy(x, y); });
    runs(g.snow, r, x0, y0, x1, y1, function (x, y) { return T[y * W + x] === 3 && snowy(x, y); });
    runs(g.forest, r, x0, y0, x1, y1, function (x, y) { return T[y * W + x] === 4; });
    runs(g.tarmac, r, x0, y0, x1, y1, function (x, y) { return T[y * W + x] === 5; });
    // đường: dải ngang (≥2 ô) trước, ô còn lại gộp theo cột
    var inRun = new Uint8Array(CHK * CHK), a;
    for (y = y0; y < y1; y++) { a = -1; for (x = x0; x <= x1; x++) { var rd = x < x1 && isRd(x, y); if (rd && a < 0) a = x; if (!rd && a >= 0) { if (x - a >= 2) { quadW(g.road, r, [[a, y], [x, y], [x, y + 1], [a, y + 1]]); var k; for (k = a; k < x; k++) inRun[(y - y0) * CHK + (k - x0)] = 1; } a = -1; } } }
    for (x = x0; x < x1; x++) { a = -1; for (y = y0; y <= y1; y++) { var rd2 = y < y1 && isRd(x, y) && !inRun[(y - y0) * CHK + (x - x0)]; if (rd2 && a < 0) a = y; if (!rd2 && a >= 0) { quadW(g.road, r, [[x, a], [x + 1, a], [x + 1, y], [x, y]]); a = -1; } } }
    for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) {
      i = y * W + x; var t = T[i], road = isRd(x, y);
      if (t === 1) {
        if ((x * 7 + y * 3) % 5 === 0) g.wavesT.push([x, y]);
        var sh = false, a1, b1; for (b1 = -2; b1 <= 2 && !sh; b1++) for (a1 = -2; a1 <= 2; a1++) { var xx = x + a1, yy = y + b1; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; var jj = yy * W + xx; if (T[jj] === 2 && BEACH[C.DIST[jj]]) { sh = true; break; } }
        if (sh) dia(g.shallow, r, x, y);   // nước nông trong xanh ngay sát bãi biển
      }
      else if (t === 2) {
        if ((x + y) % 3 === 0) g.sandDots.push([x, y]);
        if (BEACH[C.DIST[i]]) {   // cát ướt + bọt sóng dọc mép nước
          var wE = x + 1 < W && T[i + 1] === 1, wW = x > 0 && T[i - 1] === 1, wS = y + 1 < H && T[i + W] === 1, wN = y > 0 && T[i - W] === 1;
          if (wE || wW || wS || wN) {
            dia(g.wet, r, x, y);
            var seg = function (x0, y0, x1, y1) { var p0 = scr(r, x0, y0), p1 = scr(r, x1, y1); g.foam.moveTo(p0[0], p0[1]); g.foam.lineTo(p1[0], p1[1]); };
            if (wE) seg(x + 1, y, x + 1, y + 1); if (wW) seg(x, y, x, y + 1); if (wS) seg(x, y + 1, x + 1, y + 1); if (wN) seg(x, y, x + 1, y);
          }
        }
      }
      else if (t === 0 && !road) {
        if ((x + y) % 2 === 0) dia(g.check, r, x, y);
        var sid = styleAt(i); if (sid) { (g.gnd[sid] || (g.gnd[sid] = new Path2D())); dia(g.gnd[sid], r, x, y); g.acc.push([x, y, sid]); }
      }
      if (road) {
        var nE = isRd(x + 1, y), nW = isRd(x - 1, y), nS = isRd(x, y + 1), nN = isRd(x, y - 1), br = R[i] === 2;
        var e = .11, edge = function (dx, dy) { return dx ? [[x + (dx > 0 ? 1 - e : 0), y], [x + (dx > 0 ? 1 : e), y], [x + (dx > 0 ? 1 : e), y + 1], [x + (dx > 0 ? 1 - e : 0), y + 1]] : [[x, y + (dy > 0 ? 1 - e : 0)], [x + 1, y + (dy > 0 ? 1 - e : 0)], [x + 1, y + (dy > 0 ? 1 : e)], [x, y + (dy > 0 ? 1 : e)]]; };
        var tgt = br ? g.rail : g.walk;
        if (!nE) quadW(tgt, r, edge(1, 0)); if (!nW) quadW(tgt, r, edge(-1, 0)); if (!nS) quadW(tgt, r, edge(0, 1)); if (!nN) quadW(tgt, r, edge(0, -1));
        var horiz = nE && nW && !nN && !nS, vert = nN && nS && !nE && !nW;
        if (horiz) { var a1 = scr(r, x + .28, y + .5), b1 = scr(r, x + .72, y + .5); g.dash.moveTo(a1[0], a1[1]); g.dash.lineTo(b1[0], b1[1]); }
        if (vert) { var a2 = scr(r, x + .5, y + .28), b2 = scr(r, x + .5, y + .72); g.dash.moveTo(a2[0], a2[1]); g.dash.lineTo(b2[0], b2[1]); }
      }
    }
    var cs = [scr(r, x0, y0), scr(r, x1, y0), scr(r, x1, y1), scr(r, x0, y1)]; g.box = [Math.min(cs[0][0], cs[1][0], cs[2][0], cs[3][0]) - 50, Math.min(cs[0][1], cs[1][1], cs[2][1], cs[3][1]) - 120, Math.max(cs[0][0], cs[1][0], cs[2][0], cs[3][0]) + 50, Math.max(cs[0][1], cs[1][1], cs[2][1], cs[3][1]) + 60];
    E.gcache[key] = g; return g;
  };
  P.visChunks = function () {
    var E = this, vis = E.visBox(), out = [], cx, cy, nx = Math.ceil(W / CHK), ny = Math.ceil(H / CHK), r = E.rot;
    for (cy = 0; cy < ny; cy++) for (cx = 0; cx < nx; cx++) {
      var x0 = cx * CHK, y0 = cy * CHK, x1 = Math.min(W, x0 + CHK), y1 = Math.min(H, y0 + CHK), c = [scr(r, x0, y0), scr(r, x1, y0), scr(r, x1, y1), scr(r, x0, y1)];
      var mnx = Math.min(c[0][0], c[1][0], c[2][0], c[3][0]) - 50, mxx = Math.max(c[0][0], c[1][0], c[2][0], c[3][0]) + 50, mny = Math.min(c[0][1], c[1][1], c[2][1], c[3][1]) - 120, mxy = Math.max(c[0][1], c[1][1], c[2][1], c[3][1]) + 60;
      if (mxx < vis[0] || mnx > vis[2] || mxy < vis[1] || mny > vis[3]) continue; out.push(E.chunk(cx, cy));
    }
    return out;
  };
  // một Path2D toàn bản đồ cho các ô thoả điều kiện (dải ngang gộp)
  P.mapPath = function (test) { var p = new Path2D(); runs(p, this.rot, 0, 0, W, H, test); return p; };
  P.zonePath = function (letter) {
    var E = this, key = 'z' + E.rot + letter; if (E.gcache[key]) return E.gcache[key];
    var code = letter.charCodeAt(0); return (E.gcache[key] = E.mapPath(function (x, y) { var i = y * W + x; return C.ZONE[i] === code && !E.roadsX[i]; }));
  };
  // các ô cho phép đặt công trình đang chọn (tô xanh khi đang ở chế độ xây)
  P.allowedPath = function () {
    var E = this, g = E.ghost; if (!g) return null; if (E.allowed && E.allowed.k === g.k && E.allowed.v === E.version && E.allowed.r === E.rot) return E.allowed;
    var it = C.BY[g.k], st = E.stateObj(), occ = E.occ, near = new Path2D(), ok = new Path2D(), x, y, a, a2;
    var good = function (x, y) { var i = y * W + x; if (C.TERR[i] !== 0 || C.ROAD[i] || E.roadsX[i] || C.FOCC[i] >= 0 || occ[i] || !E.open[C.DIST[i]]) return 0; var zs = String.fromCharCode(C.ZONE[i]); if (it.z !== '*' && it.z.indexOf(zs) < 0) return 0; return C.adjacentRoad(x, y, 1, 1, st.roads) ? 1 : (it.w * it.h > 1 ? 2 : 0); };
    var cache = new Uint8Array(W * H); for (y = 0; y < H; y++) for (x = 0; x < W; x++) cache[y * W + x] = good(x, y);
    runs(ok, E.rot, 0, 0, W, H, function (x, y) { return cache[y * W + x] === 1; }); runs(near, E.rot, 0, 0, W, H, function (x, y) { return cache[y * W + x] === 2; });
    return (E.allowed = { k: g.k, v: E.version, r: E.rot, ok: ok, near: near });
  };

  /* ───── bầu trời, thực thể ───── */
  P.initSky = function () {
    var E = this, i, e = E.entities;
    for (i = 0; i < 9; i++) e.clouds.push({ x: Math.random() * W, y: Math.random() * H, s: .7 + Math.random() * .9, v: .15 + Math.random() * .2 });
    for (i = 0; i < 4; i++) e.balloons.push({ x: Math.random() * W, y: Math.random() * H, vx: .08 + Math.random() * .05, vy: .03 * (Math.random() - .5), c: ['#E9573F', '#4F80BA', '#F2C21B', '#B77CFF'][i % 4], ph: Math.random() * 6 });
    e.birds.push({ x: -5, y: 10, vx: .9, vy: .5, n: 6, ph: 0 }); e.birds.push({ x: W + 5, y: 30, vx: -.8, vy: -.3, n: 5, ph: 2 });
    e.planes.push({ x: -20, y: 20 + Math.random() * 10, vx: 1.7, vy: .9, wait: 8 });
    for (i = 0; i < 160; i++) E.rain.push({ x: Math.random(), y: Math.random(), v: .6 + Math.random() * .6 });
  };
  P.roadList = function () { var E = this; if (E.roadTiles) return E.roadTiles; var a = [], i; for (i = 0; i < W * H; i++) if ((C.ROAD[i] === 1 || E.roadsX[i]) && E.open[C.DIST[i]]) a.push(i); return (E.roadTiles = a); };
  var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  P.spawnWalker = function (kind) {
    var E = this, L = E.roadList(); if (!L.length) return null; var i = L[(Math.random() * L.length) | 0], x = i % W, y = Math.floor(i / W), d = DIRS[(Math.random() * 4) | 0];
    return { x: x + .5, y: y + .5, tx: x, ty: y, dx: d[0], dy: d[1], v: kind === 'car' ? 1.5 + Math.random() * .8 : .38 + Math.random() * .2, c: kind === 'car' ? CAR_COLORS[(Math.random() * CAR_COLORS.length) | 0] : SHIRT[(Math.random() * SHIRT.length) | 0], side: Math.random() < .5 ? 1 : -1, ph: Math.random() * 6, nxt: null };
  };
  P.stepWalker = function (w, dt, isCar) {
    var E = this, sp = w.v * dt;
    while (sp > 0) {
      if (!w.nxt) { // chọn ô đường kế tiếp
        var opts = [], k, d; for (k = 0; k < 4; k++) { d = DIRS[k]; if (d[0] === -w.dx && d[1] === -w.dy) continue; if (E.isRoad(w.tx + d[0], w.ty + d[1]) && E.open[C.DIST[(w.ty + d[1]) * W + w.tx + d[0]]]) opts.push(d); }
        if (!opts.length) { w.dx = -w.dx; w.dy = -w.dy; if (!E.isRoad(w.tx + w.dx, w.ty + w.dy)) { return false; } opts = [[w.dx, w.dy]]; }
        var st = opts.filter(function (o) { return o[0] === w.dx && o[1] === w.dy; }); d = st.length && Math.random() < .72 ? st[0] : opts[(Math.random() * opts.length) | 0];
        w.dx = d[0]; w.dy = d[1]; w.nxt = [w.tx + d[0], w.ty + d[1]];
      }
      var gx = w.nxt[0] + .5, gy = w.nxt[1] + .5, rx = gx - w.x, ry = gy - w.y, dist = Math.abs(rx) + Math.abs(ry);
      if (dist <= sp) { w.x = gx; w.y = gy; w.tx = w.nxt[0]; w.ty = w.nxt[1]; sp -= dist; w.nxt = null; } else { w.x += Math.sign(rx) * sp; w.y += Math.sign(ry) * sp; sp = 0; }
    }
    return true;
  };

  /* ───── thời gian & thời tiết ───── */
  P.hour = function () { if (this.hourOverride != null) return this.hourOverride; var d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  P.nightK = function () { var h = this.hour(); if (h >= 19.5 || h < 5) return 1; if (h >= 18 && h < 19.5) return (h - 18) / 1.5; if (h >= 5 && h < 6.5) return 1 - (h - 5) / 1.5; return 0; };

  /* ───── chế độ & bóng ma ───── */
  P.setMode = function (m, k) {
    var E = this; E.mode = m; E.allowed = null; E.roadPrev = null; E.mrect = null; E.paintCells = null; if (m !== 'multi') { E.msel = {}; E.boxSel = false; } if (m !== 'place') E.paint = false;
    if (m === 'place' && k) {
      var it = C.BY[k], c = E.screenToTile(E.cw / 2, E.ch / 2), st = E.stateObj(), best = null, rad, dx, dy, x, y;
      E.ghost = { k: k, x: clamp(c[0] - (it.w >> 1), 0, W - it.w), y: clamp(c[1] - (it.h >> 1), 0, H - it.h), ok: false, err: '' };
      for (rad = 0; rad < 24 && !best; rad++) for (dy = -rad; dy <= rad && !best; dy++) for (dx = -rad; dx <= rad; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== rad) continue; x = c[0] + dx - (it.w >> 1); y = c[1] + dy - (it.h >> 1); if (x < 0 || y < 0 || x + it.w > W || y + it.h > H) continue; if (C.canPlace(st, it, x, y, E.occ).ok) { best = [x, y]; break; } }
      if (best) { E.ghost.x = best[0]; E.ghost.y = best[1]; } E.refreshGhost();
    }
    else E.ghost = null;
    if (E.o.onMode) E.o.onMode(m);
  };
  P.refreshGhost = function () {
    var E = this, g = E.ghost; if (!g) return; var it = C.BY[g.k], r = C.canPlace(E.stateObj(), it, g.x, g.y, E.occ); g.ok = r.ok; g.err = r.err || ''; if (E.o.onGhost) E.o.onGhost(g);
  };

  /* ───── điều khiển camera ───── */
  P.fitAll = function (instant) { var E = this, c = scr(E.rot, W / 2, H / 2), z = Math.min(E.cw / ((W + H) * HW * 1.05), E.ch / ((W + H) * HH * 1.05)); E.goto(c[0], c[1], Math.max(.09, z), instant); };
  P.goto = function (x, y, z, instant) { var E = this; if (instant) { E.cam.x = x; E.cam.y = y; E.cam.z = z == null ? E.cam.z : z; E.anim = null; return; } E.anim = { x0: E.cam.x, y0: E.cam.y, z0: E.cam.z, x1: x, y1: y, z1: z == null ? E.cam.z : z, t: 0, d: .55 }; };
  P.focusDistrict = function (d) { var E = this, dd = C.DISTRICTS[d]; if (!dd) return; E.flashDistrict(d); var an = distAnchor(dd), s = scr(E.rot, an[0], an[1]), w = Math.max(an[2][2], 24), h = Math.max(an[2][3], 24), z = Math.min(E.cw / ((w + h) * HW * 1.1), E.ch / ((w + h) * HH * 1.15)); E.goto(s[0], s[1], clamp(z, .3, 1.2)); };
  P.focusTile = function (x, y, z, dy) { var s = scr(this.rot, x + .5, y + .5); this.goto(s[0], s[1] + (dy || 0) / (z || this.cam.z), z); };
  P.rotate = function (dir) {
    var E = this, c = E.baseToWorld(E.cam.x, E.cam.y); E.rot = (E.rot + (dir > 0 ? 1 : 3)) % 4; var s = scr(E.rot, c[0], c[1]); E.cam.x = s[0]; E.cam.y = s[1]; E.anim = null; E.allowed = null; E.lockCache = null;
    if (E.ghost) { E.refreshGhost(); } if (E.o.onRotate) E.o.onRotate(E.rot);
  };
  P.zoomAt = function (f, px, py) { var E = this, before = E.toBase(px, py), z = clamp(E.cam.z * f, .09, 2.6); E.cam.z = z; var after = E.toBase(px, py); E.cam.x += before[0] - after[0]; E.cam.y += before[1] - after[1]; E.anim = null; };
  P.clampCam = function () { var E = this, a = scr(E.rot, W / 2, H / 2), lim = (W + H) * HW * .55; E.cam.x = clamp(E.cam.x, a[0] - lim, a[0] + lim); E.cam.y = clamp(E.cam.y, a[1] - lim * .62, a[1] + lim * .62); };

  /* ───── nhập liệu ───── */
  P.bind = function () {
    var E = this, cv = E.cv, ptrs = {}, drag = null, pinch = null, lastTap = 0, lastTapPos = null;
    var pos = function (e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', function (e) {
      E.poke();
      try { cv.setPointerCapture(e.pointerId); } catch (er) { /* bỏ qua */ } var p = pos(e); ptrs[e.pointerId] = p; var ids = Object.keys(ptrs);
      if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: E.cam.z }; drag = null; return; }
      drag = { x: p[0], y: p[1], cx: E.cam.x, cy: E.cam.y, moved: false, pid: e.pointerId, touch: e.pointerType !== 'mouse', t: performance.now(), mode: E.mode, startTile: E.screenToTile(p[0], p[1]) };
      if (E.mode === 'road') { E.roadDrag = { a: drag.startTile, b: drag.startTile }; E.roadPrev = E.roadCells(); }
      else if (E.mode === 'multi' && E.boxSel) { drag.box = true; E.mrect = { x0: p[0], y0: p[1], x1: p[0], y1: p[1] }; }
      else if (E.mode === 'place' && E.paint && E.ghost && C.BY[E.ghost.k].w === 1 && C.BY[E.ghost.k].h === 1) { drag.paint = true; E.paintCells = []; E.paintSt = E.stateObj(); E.paintAdd(p); }
    });
    cv.addEventListener('pointermove', function (e) {
      E.poke();
      var p = pos(e); if (ptrs[e.pointerId]) ptrs[e.pointerId] = p;
      if (pinch && Object.keys(ptrs).length >= 2) { var ids = Object.keys(ptrs), a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); E.zoomAt((pinch.z * d / pinch.d) / E.cam.z, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); E.clampCam(); return; }
      if (drag && drag.pid === e.pointerId) {
        var dx = p[0] - drag.x, dy = p[1] - drag.y; if (!drag.moved && Math.hypot(dx, dy) > 7) drag.moved = true;
        if (drag.box) { E.mrect.x1 = p[0]; E.mrect.y1 = p[1]; return; } if (drag.paint) { E.paintAdd(p); return; }
        if (E.mode === 'road' && !E.panRoad) { var t = E.screenToTile(p[0], p[1]); E.roadDrag.b = t; E.roadPrev = E.roadCells(); return; }
        if (drag.moved) { E.cam.x = drag.cx - dx / E.cam.z; E.cam.y = drag.cy - dy / E.cam.z; E.clampCam(); E.anim = null; }
      } else if (e.pointerType === 'mouse') { E.hover = E.screenToTile(p[0], p[1]); if (E.mode === 'place' && E.ghost) { var it = C.BY[E.ghost.k]; E.setGhost(E.hover[0] - (it.w >> 1), E.hover[1] - (it.h >> 1)); } }
    });
    var up = function (e) {
      var p = pos(e); delete ptrs[e.pointerId]; if (pinch) { if (Object.keys(ptrs).length < 2) pinch = null; return; }
      if (!drag || drag.pid !== e.pointerId) return; var d = drag; drag = null;
      if (d.box) { E.finishBox(); return; }
      if (d.paint) { var pc = (E.paintCells || []).filter(function (c) { return c.ok; }); E.paintCells = null; E.paintSt = null; if (E.o.onPaint) E.o.onPaint(pc); return; }
      if (E.mode === 'road') { var cells = E.roadCells(); E.roadDrag = null; E.roadPrev = null; if (E.o.onRoad) E.o.onRoad(cells, !d.moved); return; }
      if (!d.moved) { var now = performance.now(), dbl = now - lastTap < 320 && lastTapPos && Math.hypot(p[0] - lastTapPos[0], p[1] - lastTapPos[1]) < 24; lastTap = now; lastTapPos = p; E.tap(p[0], p[1], dbl); }
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function (e) { delete ptrs[e.pointerId]; drag = null; pinch = null; E.roadDrag = null; E.roadPrev = null; E.mrect = null; E.paintCells = null; });
    cv.addEventListener('wheel', function (e) { e.preventDefault(); E.poke(); var p = pos(e); E.zoomAt(Math.exp(-e.deltaY * .0016), p[0], p[1]); E.clampCam(); }, { passive: false });
    cv.addEventListener('pointerleave', function () { E.hover = null; });
    window.addEventListener('resize', function () { E.resize(); });
    // mini-map
    if (E.mini) {
      var mm = E.mini, md = false, mpos = function (e) { var r = mm.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height, x = fx * W, y = fy * H, s = scr(E.rot, x, y); E.goto(s[0], s[1], null, true); };
      mm.addEventListener('pointerdown', function (e) { md = true; try { mm.setPointerCapture(e.pointerId); } catch (er) {} mpos(e); }); mm.addEventListener('pointermove', function (e) { if (md) mpos(e); }); mm.addEventListener('pointerup', function () { md = false; });
    }
  };
  P.setGhost = function (x, y) { var E = this, g = E.ghost; if (!g) return; var it = C.BY[g.k]; x = clamp(x, 0, W - it.w); y = clamp(y, 0, H - it.h); if (x === g.x && y === g.y) return; g.x = x; g.y = y; E.refreshGhost(); };
  P.roadCells = function () {
    var E = this, d = E.roadDrag; if (!d) return []; var a = d.a, b = d.b, cells = [], dx = Math.abs(b[0] - a[0]), dy = Math.abs(b[1] - a[1]), x, y;
    if (dx >= dy) { for (x = Math.min(a[0], b[0]); x <= Math.max(a[0], b[0]); x++) cells.push([x, a[1]]); } else { for (y = Math.min(a[1], b[1]); y <= Math.max(a[1], b[1]); y++) cells.push([a[0], y]); }
    return cells.filter(function (c) { return C.inW(c[0], c[1]); });
  };
  P.tap = function (px, py, dbl) {
    var E = this, t = E.screenToTile(px, py);
    if (E.pickHook) { E.pickHook(t[0], t[1]); return; }   // người chơi đang tự chọn chỗ cho quy hoạch
    if (dbl && E.mode === 'view') { E.zoomAt(1.6, px, py); E.clampCam(); return; }
    if (E.mode === 'multi') { var mbd = E.pickBuilding(px, py); if (mbd) { if (E.msel[mbd.i]) delete E.msel[mbd.i]; else E.msel[mbd.i] = 1; if (E.o.onMulti) E.o.onMulti(); } return; }
    if (E.mode === 'place' && E.ghost) { var it = C.BY[E.ghost.k], g = E.ghost, inside = t[0] >= g.x && t[0] < g.x + it.w && t[1] >= g.y && t[1] < g.y + it.h; if (inside) { if (E.o.onPlace) E.o.onPlace(g); } else E.setGhost(t[0] - (it.w >> 1), t[1] - (it.h >> 1)); return; }
    // bóng bay thu thuế
    var bub = E.pickBubble(px, py); if (bub) { if (E.o.onBubble) E.o.onBubble(bub); return; }
    var b = E.pickBuilding(px, py);
    if (b) { E.sel = b.i; E.reveal(b); if (E.o.onSelect) E.o.onSelect(b); return; }
    // công trình cố định / quận khoá
    if (C.inW(t[0], t[1])) { var i = t[1] * W + t[0], f = C.FOCC[i]; if (f >= 0) { E.fixFlash = { f: C.FIXED[f], t0: E.t }; if (E.o.onFixed) E.o.onFixed(C.FIXED[f]); return; } var d = C.DIST[i]; if (d !== 255 && !E.open[d]) { E.flashDistrict(d); if (E.o.onLocked) E.o.onLocked(d); return; } if (C.ROAD[i] === 0 && E.roadsX[i]) { if (E.o.onRoadTap) E.o.onRoadTap(i); return; } }
    if (E.heatOn && C.inW(t[0], t[1])) { var hi = E.heatInfo(t[0], t[1]); if (hi) { E.heatSel = { x: t[0], y: t[1], t0: E.t }; if (E.o.onHeat) E.o.onHeat(t[0], t[1], hi); return; } }
    E.sel = -1; if (E.o.onSelect) E.o.onSelect(null);
  };
  /* ───── chọn nhiều / vẽ nhiều ô ───── */
  P.mselIds = function () { return Object.keys(this.msel).map(Number); };
  P.mselSet = function (ids, add) { var E = this; if (!add) E.msel = {}; ids.forEach(function (i) { E.msel[i] = 1; }); if (E.o.onMulti) E.o.onMulti(); };
  P.finishBox = function () {
    var E = this, r = E.mrect; E.mrect = null; if (!r) return; var x0 = Math.min(r.x0, r.x1), x1 = Math.max(r.x0, r.x1), y0 = Math.min(r.y0, r.y1), y1 = Math.max(r.y0, r.y1), ids = [];
    if (x1 - x0 < 6 && y1 - y0 < 6) return;
    E.bs.forEach(function (b) { var it = C.BY[b.k], s2 = E.worldToScreen(b.x + it.w / 2, b.y + it.h / 2, 0); if (s2[0] >= x0 && s2[0] <= x1 && s2[1] >= y0 && s2[1] <= y1) ids.push(b.i); });
    E.mselSet(ids, true);
  };
  P.paintAdd = function (p) {
    var E = this, t = E.screenToTile(p[0], p[1]), g = E.ghost, cells = E.paintCells; if (!cells || !g || !C.inW(t[0], t[1])) return;
    var i; for (i = 0; i < cells.length; i++) if (cells[i].x === t[0] && cells[i].y === t[1]) return; if (cells.length >= 150) return;
    var r = C.canPlace(E.paintSt || E.stateObj(), C.BY[g.k], t[0], t[1], E.occ); cells.push({ x: t[0], y: t[1], ok: r.ok });
  };
  P.drawPaint = function (ctx) {
    var E = this, cells = E.paintCells; if (!cells || !cells.length) return; var i, okp = new Path2D(), badp = new Path2D();
    for (i = 0; i < cells.length; i++) quadW(cells[i].ok ? okp : badp, E.rot, [[cells[i].x, cells[i].y], [cells[i].x + 1, cells[i].y], [cells[i].x + 1, cells[i].y + 1], [cells[i].x, cells[i].y + 1]]);
    ctx.fillStyle = 'rgba(70,220,120,.6)'; ctx.fill(okp); ctx.fillStyle = 'rgba(255,70,70,.5)'; ctx.fill(badp);
  };
  // khoanh vùng khu vực quy hoạch đang xem trước: viền vàng quanh các khối đất, ô xanh dương là nơi sẽ đặt công trình
  P.drawRegion = function (ctx) {
    var E = this, zn = E.zone; if (!zn) return; if (E.zoneAlive && !E.zoneAlive()) { E.zone = null; return; }
    var pulse = .5 + .5 * Math.sin(E.t * 3.2), z = E.cam.z, i, a, fp = new Path2D(), bp = new Path2D(), r = E.rot;
    for (i = 0; i < zn.blocks.length; i++) { a = zn.blocks[i]; quadW(bp, r, [[a[0], a[1]], [a[0] + a[2], a[1]], [a[0] + a[2], a[1] + a[3]], [a[0], a[1] + a[3]]]); }
    ctx.save(); ctx.fillStyle = 'rgba(255,205,40,' + (.16 + .1 * pulse).toFixed(2) + ')'; ctx.fill(bp);
    for (i = 0; i < zn.plans.length; i++) { a = zn.plans[i]; if (a[4]) quadW(fp, r, [[a[0], a[1]], [a[0] + a[2], a[1]], [a[0] + a[2], a[1] + a[3]], [a[0], a[1] + a[3]]]); }
    ctx.fillStyle = 'rgba(40,130,255,.5)'; ctx.fill(fp);
    ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, 4 / z); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.stroke(bp); ctx.lineWidth = Math.max(2, 2.6 / z); ctx.setLineDash([12 / z, 8 / z]); ctx.lineDashOffset = -E.t * 30 / z; ctx.strokeStyle = 'rgba(235,150,0,1)'; ctx.stroke(bp); ctx.setLineDash([]);
    // nhãn tên ở giữa vùng
    var minx = 1e9, miny = 1e9, maxx = -1, maxy = -1; zn.blocks.forEach(function (b) { minx = Math.min(minx, b[0]); miny = Math.min(miny, b[1]); maxx = Math.max(maxx, b[0] + b[2]); maxy = Math.max(maxy, b[1] + b[3]); });
    if (zn.bad) { var xp = new Path2D(); zn.bad.forEach(function (a2) { quadW(xp, r, [[a2[0], a2[1]], [a2[0] + a2[2], a2[1]], [a2[0] + a2[2], a2[1] + a2[3]], [a2[0], a2[1] + a2[3]]]); }); ctx.fillStyle = 'rgba(255,60,60,.55)'; ctx.fill(xp); }
    if (zn.roadc) { var rp = new Path2D(); zn.roadc.forEach(function (c) { quadW(rp, r, [[c[0], c[1]], [c[0] + 1, c[1]], [c[0] + 1, c[1] + 1], [c[0], c[1] + 1]]); }); ctx.fillStyle = 'rgba(255,160,30,.6)'; ctx.fill(rp); }
    var s = scr(r, (minx + maxx) / 2, (miny + maxy) / 2), fs = Math.max(16, 22 / z); ctx.font = '800 ' + fs + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = fs / 5; ctx.strokeStyle = 'rgba(20,30,60,.9)'; ctx.strokeText(zn.name, s[0], s[1]); ctx.fillStyle = '#FFE066'; ctx.fillText(zn.name, s[0], s[1]);
    // mũi tên nảy trỏ xuống vùng quy hoạch
    var bob = Math.abs(Math.sin(E.t * 4)) * 26 / z, ay = s[1] - 70 / z - bob, aw = 30 / z;
    ctx.beginPath(); ctx.moveTo(s[0], ay + 54 / z); ctx.lineTo(s[0] - aw, ay + 14 / z); ctx.lineTo(s[0] - aw * .45, ay + 14 / z); ctx.lineTo(s[0] - aw * .45, ay - 26 / z); ctx.lineTo(s[0] + aw * .45, ay - 26 / z); ctx.lineTo(s[0] + aw * .45, ay + 14 / z); ctx.lineTo(s[0] + aw, ay + 14 / z); ctx.closePath();
    ctx.lineWidth = 3 / z; ctx.strokeStyle = '#fff'; ctx.fillStyle = '#E8590C'; ctx.stroke(); ctx.fill();
    ctx.restore();
  };
  // mũi tên cam nảy lên xuống, mũi nhọn chạm (x, y)
  P.drawArrow = function (ctx, x, y, z) {
    var bob = Math.abs(Math.sin(this.t * 4)) * 22 / z, ay = y - 56 / z - bob, aw = 24 / z; ctx.save(); ctx.beginPath(); ctx.moveTo(x, ay + 48 / z); ctx.lineTo(x - aw, ay + 12 / z); ctx.lineTo(x - aw * .45, ay + 12 / z); ctx.lineTo(x - aw * .45, ay - 24 / z); ctx.lineTo(x + aw * .45, ay - 24 / z); ctx.lineTo(x + aw * .45, ay + 12 / z); ctx.lineTo(x + aw, ay + 12 / z); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.lineWidth = 3 / z; ctx.strokeStyle = '#fff'; ctx.fillStyle = '#E8590C'; ctx.stroke(); ctx.fill(); ctx.restore();
  };
  // đánh dấu tạm: quận vừa chọn / công trình cố định vừa chạm vào
  P.flashDistrict = function (d) { this.dflash = { d: d, t0: this.t }; };
  P.drawMarks = function (ctx) {
    var E = this, r = E.rot, z = E.cam.z, f, k, a, p;
    var df = E.dflash; if (df) { var age = E.t - df.t0, dd = C.DISTRICTS[df.d]; if (!dd || age > 7) E.dflash = null; else { var fade = age > 5.5 ? (7 - age) / 1.5 : 1, pu = .5 + .5 * Math.sin(E.t * 4); p = new Path2D(); dd.rects.forEach(function (q) { quadW(p, r, [[q[0], q[1]], [q[0] + q[2], q[1]], [q[0] + q[2], q[1] + q[3]], [q[0], q[1] + q[3]]]); });
      ctx.save(); ctx.globalAlpha = fade; ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(255,214,40,' + (.12 + .1 * pu).toFixed(2) + ')'; ctx.fill(p); ctx.lineWidth = 9 / z; ctx.strokeStyle = '#fff'; ctx.stroke(p); ctx.lineWidth = 5 / z; ctx.setLineDash([22 / z, 12 / z]); ctx.lineDashOffset = -E.t * 40 / z; ctx.strokeStyle = '#E8590C'; ctx.stroke(p); ctx.setLineDash([]);
      var an = distAnchor(dd), s = scr(r, an[0], an[1]), nm = dd.icon + ' ' + dd.vi, fs = Math.max(18, 26 / z); ctx.font = '800 ' + fs + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = fs / 5; ctx.strokeStyle = 'rgba(20,30,60,.92)'; ctx.strokeText(nm, s[0], s[1]); ctx.fillStyle = '#FFE066'; ctx.fillText(nm, s[0], s[1]); ctx.restore(); } }
    f = E.fixFlash; if (f) { if (E.t - f.t0 > 4) E.fixFlash = null; else { var fx = f.f, pu2 = .5 + .5 * Math.sin(E.t * 5); p = new Path2D(); quadW(p, r, [[fx.x, fx.y], [fx.x + fx.w, fx.y], [fx.x + fx.w, fx.y + fx.h], [fx.x, fx.y + fx.h]]);
      ctx.save(); ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(255,214,40,' + (.34 + .2 * pu2).toFixed(2) + ')'; ctx.fill(p); ctx.lineWidth = 7 / z; ctx.strokeStyle = '#fff'; ctx.stroke(p); ctx.lineWidth = 3.5 / z; ctx.strokeStyle = '#E8590C'; ctx.stroke(p); ctx.restore(); var c = scr(r, fx.x + fx.w / 2, fx.y + fx.h / 2); E.drawArrow(ctx, c[0], c[1] - 120 / z, z); } }
  };
  // đẩy công trình vừa chọn lên nửa trên màn hình để bảng thông tin ở dưới không che
  P.reveal = function (b) {
    var E = this, it = C.BY[b.k]; if (!it) return; var s = scr(E.rot, b.x + it.w / 2, b.y + it.h / 2), sy = (s[1] - E.cam.y) * E.cam.z + E.ch / 2; if (sy < E.ch * .36) return;
    E.goto(E.cam.x, s[1] + E.ch * .36 / E.cam.z, E.cam.z);
  };
  /* ───── 🌡️ BẢN ĐỒ HẠNH PHÚC: mỗi ô đất được chấm điểm theo các dịch vụ (trường, y tế, an ninh, cây xanh, cửa hàng, giao thông) ở gần đó ───── */
  var HSVC = [
    { id: 'edu', ic: '🏫', n: 'trường học / thư viện', w: 22, r: 13, f: function (it) { return it.k === 'school' || it.k === 'kindergarten' || it.k === 'library' || it.k === 'university' || it.cat === 'edu'; } },
    { id: 'health', ic: '🏥', n: 'phòng khám / bệnh viện', w: 22, r: 15, f: function (it) { return it.k === 'clinic' || it.k === 'hospital' || it.k === 'pharmacy' || it.k === 'smarthospital' || it.k === 'hospitaltower'; } },
    { id: 'safe', ic: '🚓', n: 'công an / cứu hoả', w: 14, r: 16, f: function (it) { return it.k === 'police' || it.k === 'firestation' || it.k === 'coastguard'; } },
    { id: 'green', ic: '🌳', n: 'công viên / cây xanh', w: 22, r: 7, f: function (it) { return it.cat === 'park' || it.cat === 'tree' || it.cat === 'flower'; } },
    { id: 'shop', ic: '🛒', n: 'cửa hàng', w: 12, r: 10, f: function (it) { return it.cat === 'shop'; } },
    { id: 'bus', ic: '🚏', n: 'giao thông (buýt, ga, taxi)', w: 8, r: 11, f: function (it) { return it.k === 'busstop' || it.k === 'taxistand' || it.k === 'metroentry' || it.k === 'busterminal' || it.k === 'trainstation' || it.k === 'railstation' || it.k === 'busdepot'; } }
  ];
  var HPOL = function (it) { return it.cat === 'port' && it.inc > 1500; };   // nhà máy / điện / công nghiệp lớn gây ô nhiễm
  P.heatData = function () {
    var E = this; if (E.heat && E.heat.v === E.version) return E.heat; var T = C.TERR, R = C.ROAD, i, j, x, y, pts = HSVC.map(function () { return []; }), pol = [];
    E.bs.forEach(function (b) { if (b.lv < 1) return; var it = C.BY[b.k]; if (!it) return; var cx = b.x + it.w / 2, cy = b.y + it.h / 2; for (i = 0; i < HSVC.length; i++) if (HSVC[i].f(it)) pts[i].push([cx, cy]); if (HPOL(it)) pol.push([cx, cy]); });
    var sc = new Uint8Array(W * H).fill(255), buckets = [new Uint8Array(W * H), new Uint8Array(W * H), new Uint8Array(W * H), new Uint8Array(W * H), new Uint8Array(W * H)];
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y * W + x; if (T[i] !== 0 || R[i] || E.roadsX[i] || C.FOCC[i] >= 0 || !E.open[C.DIST[i]]) continue;
      var tot = 0; for (j = 0; j < HSVC.length; j++) { var v = HSVC[j], best = 1e9, a = pts[j], k; for (k = 0; k < a.length; k++) { var dx = a[k][0] - x - .5, dy = a[k][1] - y - .5, d2 = dx * dx + dy * dy; if (d2 < best) best = d2; } var d = Math.sqrt(best); tot += d <= v.r ? v.w : d >= v.r * 1.6 ? 0 : v.w * (1 - (d - v.r) / (v.r * .6)); }
      var pen = 0; for (k = 0; k < pol.length; k++) { var px = pol[k][0] - x - .5, py = pol[k][1] - y - .5, pd = Math.sqrt(px * px + py * py); if (pd < 7) pen = Math.max(pen, 18 * (1 - pd / 7)); }
      var s2 = Math.max(0, Math.min(100, Math.round(tot - pen))); sc[i] = s2; buckets[s2 < 25 ? 0 : s2 < 45 ? 1 : s2 < 65 ? 2 : s2 < 85 ? 3 : 4][i] = 1;
    }
    return (E.heat = { v: E.version, sc: sc, bk: buckets, pts: pts, pol: pol, paths: null, pr: -1 });
  };
  P.heatPaths = function () {
    var E = this, h = E.heatData(); if (h.paths && h.pr === E.rot) return h.paths; var ps = [], b;
    for (b = 0; b < 5; b++) { var p = new Path2D(), bk = h.bk[b]; runs(p, E.rot, 0, 0, W, H, function (x, y) { return bk[y * W + x] === 1; }); ps.push(p); } h.paths = ps; h.pr = E.rot; return ps;
  };
  // thông tin cho một ô: điểm 0–100 và các dịch vụ còn thiếu (xếp theo mức quan trọng)
  P.heatInfo = function (x, y) {
    var E = this, h = E.heatData(), s = h.sc[y * W + x]; if (s === 255) return null; var miss = [], j, k, pen = false;
    for (j = 0; j < HSVC.length; j++) { var v = HSVC[j], best = 1e9; for (k = 0; k < h.pts[j].length; k++) { var dx = h.pts[j][k][0] - x - .5, dy = h.pts[j][k][1] - y - .5, d = Math.sqrt(dx * dx + dy * dy); if (d < best) best = d; } if (best > v.r) miss.push({ id: v.id, ic: v.ic, n: v.n, far: best > 1e8 ? -1 : Math.round(best), w: v.w }); }
    for (k = 0; k < h.pol.length; k++) { var px = h.pol[k][0] - x - .5, py = h.pol[k][1] - y - .5; if (Math.sqrt(px * px + py * py) < 7) pen = true; }
    miss.sort(function (a, b) { return b.w - a.w; }); return { score: s, miss: miss, polluted: pen };
  };
  P.heatSummary = function () {   // điểm trung bình toàn thành phố + dịch vụ thiếu nhiều nhất
    var E = this, h = E.heatData(), n = 0, tot = 0, i; for (i = 0; i < h.sc.length; i++) if (h.sc[i] !== 255) { n++; tot += h.sc[i]; } return { n: n, avg: n ? Math.round(tot / n) : 0 };
  };
  P.drawHeat = function (ctx) {
    var E = this; if (!E.heatOn) return; var ps = E.heatPaths(), cols = ['rgba(235,60,60,.5)', 'rgba(250,140,40,.46)', 'rgba(250,215,50,.42)', 'rgba(150,215,70,.42)', 'rgba(50,190,100,.42)'], b;
    for (b = 0; b < 5; b++) { ctx.fillStyle = cols[b]; ctx.fill(ps[b]); }
    if (E.heatSel) { var hs = E.heatSel, p = new Path2D(); quadW(p, E.rot, [[hs.x, hs.y], [hs.x + 1, hs.y], [hs.x + 1, hs.y + 1], [hs.x, hs.y + 1]]); ctx.lineWidth = Math.max(2, 3 / E.cam.z); ctx.strokeStyle = '#fff'; ctx.stroke(p); ctx.strokeStyle = '#2563eb'; ctx.lineWidth = Math.max(1, 1.5 / E.cam.z); ctx.stroke(p); }
  };
  P.setHeat = function (on) { this.heatOn = !!on; if (!on) this.heatSel = null; };
  P.drawBox = function (ctx) { var r = this.mrect; if (!r) return; ctx.save(); ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); ctx.fillStyle = 'rgba(60,200,130,.18)'; ctx.strokeStyle = 'rgba(30,170,100,.95)'; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.fillRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); ctx.strokeRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); ctx.restore(); };
  P.pickBubble = function (px, py) {
    var E = this, i, b, best = null; if (E.cam.z < .45) return null;
    for (i = E.bs.length - 1; i >= 0; i--) { b = E.bs[i]; if (b.pend < 1 || b.lv < 1) continue; var p = E.bubblePos(b); if (!p) continue; if (Math.hypot(px - p[0], py - p[1]) < Math.max(16, 14 * E.cam.z + 6)) { best = b; break; } }
    return best;
  };
  P.bubblePos = function (b) { var it = C.BY[b.k], r = rotRect(this.rot, b.x, b.y, it.w, it.h), sp = A.getSprite('b', b.k, b.lv, Math.round(r.rw), Math.round(r.rh)), s = [(r.rx - r.ry) * HW, (r.rx + r.ry) * HH], bob = Math.sin(this.t * 3 + b.i) * 2.5; return [(s[0] - this.cam.x) * this.cam.z + this.cw / 2, (s[1] - sp.oy - 14 + bob - this.cam.y) * this.cam.z + this.ch / 2]; };
  P.pickBuilding = function (px, py) {
    var E = this, u = E.toBase(px, py), list = E.sortedBuildings(), i, e;
    for (i = list.length - 1; i >= 0; i--) { e = list[i]; var lx = u[0] - (e.sx - e.sp.ox), ly = u[1] - (e.sy - e.sp.oy); if (lx < 0 || ly < 0 || lx >= e.sp.w || ly >= e.sp.h) continue; var c = e.sp.c.getContext('2d'); if (c.getImageData(Math.floor(lx * A.SS), Math.floor(ly * A.SS), 1, 1).data[3] > 24) return e.b; }
    return null;
  };

  /* ───── hướng mặt trước: f (0 +y, 1 +x, 2 −y, 3 −x) cố định theo thế giới; chưa đặt (null) = luôn quay về mặt trái màn hình như trước ───── */
  var DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  P.faceOf = function (f, x, y, w, h) {
    if (f == null) return 0;
    var cx = x + w / 2, cy = y + h / 2, d = DIRS[f & 3], a = scr(this.rot, cx, cy), b = scr(this.rot, cx + d[0], cy + d[1]), vx = b[0] - a[0], vy = b[1] - a[1];
    return vy > 0 ? (vx < 0 ? 0 : 1) : (vx < 0 ? 2 : 3);
  };
  /* ───── danh sách công trình đã sắp theo chiều sâu ───── */
  P.sortedBuildings = function () {
    var E = this, key = E.version + ':' + E.rot + ':' + Math.floor(E.nowMs() / 1000 / 5); if (E.sbKey === key) return E.sb; var out = [], i, b, it, r, sp, now = E.nowMs(), t0 = performance.now(), late = false;
    for (i = 0; i < E.bs.length; i++) {
      b = E.bs[i]; it = C.BY[b.k]; r = rotRect(E.rot, b.x, b.y, it.w, it.h); var rw = Math.round(r.rw), rh = Math.round(r.rh);
      var lvShow = b.lv; if (b.tg > b.lv && b.t1 <= now) lvShow = b.tg;
      var kind = lvShow === 0 ? 's' : 'b', kk = lvShow === 0 ? 'scaf' : b.k, ll = lvShow === 0 ? 1 : lvShow;
      // dựng sprite dần dần (tối đa ~12 ms mỗi khung hình) để lần mở đầu không bị khựng
      var fc = lvShow === 0 ? 0 : E.faceOf(b.f, b.x, b.y, it.w, it.h), pc = lvShow === 0 ? '' : (b.c || '');
      if (!A.has(kind, kk, ll, rw, rh, pc, fc) && performance.now() - t0 > (E.mobile ? 6 : 12)) { late = true; sp = A.placeholder(); } else sp = A.getSprite(kind, kk, ll, rw, rh, pc, fc);
      out.push({ b: b, it: it, sp: sp, rw: rw, rh: rh, rx: r.rx, ry: r.ry, sx: (r.rx - r.ry) * HW, sy: (r.rx + r.ry) * HH, d: (r.rx + r.rw) + (r.ry + r.rh), site: lvShow === 0 });
    }
    E.sb = out.sort(function (a, b) { return a.d - b.d; }); E.sbKey = late ? null : key; return E.sb;
  };

  /* ───── VẼ ───── */
  P.frame = function (ts) {
    var E = this; if (document.hidden) return;
    // máy cảm ứng khi không chạm quá 2,5 giây (hoặc chất lượng thấp nhất) → 30 khung/giây cho mát máy, đỡ giật
    var gap = (E.mobile && ts - E.inputT > 2500) || E.quality === 0 ? 31 : 0; if (gap && ts - E.lastDraw < gap) return; E.lastDraw = ts;
    var dt = Math.min(.08, (ts - E.last) / 1000); E.last = ts; E.t = (ts - E.t0) / 1000; E.nf = (E.nf | 0) + 1;
    if (!gap) { E.frameMs = E.frameMs * .94 + dt * 1000 * .06; if (E.nf > 200 && E.frameMs > 26) { if (++E.slow > 90) { E.slow = 0; if (E.dpr > 1.05) { E.dpr = Math.max(1, E.dpr * .8); E.resize(); } else if (E.quality > 0) { E.quality--; E.applyQuality(); } } } else E.slow = Math.max(0, E.slow - 1); }
    else E.frameMs = Math.min(E.frameMs, 24);
    if (E.anim) { var a = E.anim; a.t += dt; var k = clamp(a.t / a.d, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; E.cam.x = a.x0 + (a.x1 - a.x0) * e; E.cam.y = a.y0 + (a.y1 - a.y0) * e; E.cam.z = a.z0 + (a.z1 - a.z0) * e; if (k >= 1) E.anim = null; }
    E.update(dt); E.draw(); if (E.mini && (ts - (E.miniT || 0) > (E.mobile ? 600 : 250))) { E.miniT = ts; E.drawMini(); }
  };
  P.poke = function () { this.inputT = performance.now(); };
  P.applyQuality = function () { var f = this.fx; f.shimmer = this.quality >= 2; f.people = this.quality >= 1; f.sky = this.quality >= 1; f.carsMax = this.quality >= 2 ? 60 : this.quality === 1 ? 30 : 12; };
  P.update = function (dt) {
    var E = this, en = E.entities, i, L = E.roadList(), nc = Math.min(E.fx.carsMax || 60, Math.round(L.length / 28)), np = E.fx.people ? Math.min(E.quality >= 2 ? 70 : 30, Math.round(L.length / 22)) : 0, zf = E.cam && E.cam.z < .45 ? .5 : 1;   // zoom xa: giảm một nửa xe & người để máy yếu đỡ giật
    nc = Math.round(nc * zf); np = Math.round(np * zf);
    if (L.length) {
      while (en.cars.length < nc) { var c = E.spawnWalker('car'); if (!c) break; en.cars.push(c); } while (en.cars.length > nc) en.cars.pop();
      while (en.people.length < np) { var p = E.spawnWalker('ppl'); if (!p) break; en.people.push(p); } while (en.people.length > np) en.people.pop();
    }
    for (i = 0; i < en.cars.length; i++) { if (!E.stepWalker(en.cars[i], dt, true) || !E.open[C.DIST[en.cars[i].ty * W + en.cars[i].tx]]) { var n = E.spawnWalker('car'); if (n) en.cars[i] = n; } }
    for (i = 0; i < en.people.length; i++) { if (!E.stepWalker(en.people[i], dt, false) || !E.open[C.DIST[en.people[i].ty * W + en.people[i].tx]]) { var n2 = E.spawnWalker('ppl'); if (n2) en.people[i] = n2; } }
    en.clouds.forEach(function (c) { c.x += c.v * dt; if (c.x > W + 12) { c.x = -12; c.y = Math.random() * H; } });
    en.balloons.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; if (b.x > W + 10) { b.x = -10; b.y = Math.random() * H; } });
    en.birds.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; b.ph += dt * 9; if (b.x > W + 8 || b.x < -8 || b.y > H + 8 || b.y < -8) { if (b.vx > 0) { b.x = -6; b.y = Math.random() * H * .6; } else { b.x = W + 6; b.y = Math.random() * H; } } });
    en.planes.forEach(function (p) { if (p.wait > 0) { p.wait -= dt; return; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.x > W + 25 || p.y > H + 25) { p.x = -20; p.y = Math.random() * 14; p.wait = 40 + Math.random() * 40; } });
    if (E.weather === 'rain' || E.weather === 'snow') E.rain.forEach(function (r) { r.y += r.v * dt * (E.weather === 'snow' ? .22 : 1.6); r.x += dt * (E.weather === 'snow' ? Math.sin(E.t + r.v * 9) * .03 : .06); if (r.y > 1) { r.y = -.02; r.x = Math.random(); } if (r.x > 1) r.x = 0; });
  };

  P.draw = function () {
    var E = this, ctx = E.ctx, cw = E.cw, ch = E.ch, z = E.cam.z, now = E.nowMs(), night = E.nightK();
    ctx.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); ctx.imageSmoothingEnabled = true;
    // biển
    var g0 = ctx.createLinearGradient(0, 0, 0, ch); g0.addColorStop(0, '#59B8EC'); g0.addColorStop(1, '#3E9ED8'); ctx.fillStyle = g0; ctx.fillRect(0, 0, cw, ch);
    ctx.setTransform(E.dpr * z, 0, 0, E.dpr * z, E.dpr * (cw / 2 - E.cam.x * z), E.dpr * (ch / 2 - E.cam.y * z));
    var chs = E.visChunks(); E.drawSeaWaves(ctx);
    // đất liền, cát, núi, rừng, đường băng
    ctx.fillStyle = '#92D56A'; chs.forEach(function (c) { ctx.fill(c.land); });
    if (z >= .5) { ctx.fillStyle = 'rgba(70,140,50,.12)'; chs.forEach(function (c) { ctx.fill(c.check); }); }
    Object.keys(GS).forEach(function (sid) { var gs = GS[sid]; ctx.globalAlpha = gs[1]; ctx.fillStyle = gs[0]; chs.forEach(function (c) { if (c.gnd[sid]) ctx.fill(c.gnd[sid]); }); }); ctx.globalAlpha = 1;   // mặt đất riêng từng khối/quận
    ctx.fillStyle = '#6FBF5A'; chs.forEach(function (c) { ctx.fill(c.forest); });
    ctx.fillStyle = '#8F98A6'; chs.forEach(function (c) { ctx.fill(c.rock); });
    ctx.fillStyle = '#F2F6FC'; chs.forEach(function (c) { ctx.fill(c.snow); });
    ctx.fillStyle = 'rgba(112,224,226,.58)'; chs.forEach(function (c) { ctx.fill(c.shallow); });   // vùng nước nông xanh ngọc ở bãi biển
    ctx.fillStyle = '#F3E0AE'; chs.forEach(function (c) { ctx.fill(c.sand); });
    ctx.fillStyle = 'rgba(205,170,108,.55)'; chs.forEach(function (c) { ctx.fill(c.wet); });   // cát ướt sát mép nước
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([8, 6]); ctx.lineDashOffset = -((E.t * 9) % 14); ctx.strokeStyle = 'rgba(255,255,255,.88)'; ctx.lineWidth = Math.max(1.6, 2.4 / Math.max(.6, z)); chs.forEach(function (c) { ctx.stroke(c.foam); });
    ctx.lineDashOffset = ((E.t * 6) % 14); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.2; chs.forEach(function (c) { ctx.stroke(c.foam); }); ctx.restore();   // bọt sóng nhấp nhô
    ctx.fillStyle = '#6B7280'; chs.forEach(function (c) { ctx.fill(c.tarmac); });
    if (E.fx.shimmer || true) E.drawWaterFx(ctx, chs);
    if (z >= .55) E.drawAccents(ctx, chs);
    // khu quy hoạch khi đang xây
    if (E.mode === 'place' && E.ghost) {   // ô đất khả dụng PHÁT SÁNG nhịp nhàng để dễ thấy chỗ xây được
      var al = E.allowedPath(), gp = .5 + .5 * Math.sin(E.t * 3.2); ctx.fillStyle = 'rgba(50,235,125,' + (.32 + .24 * gp).toFixed(2) + ')'; ctx.fill(al.ok); ctx.fillStyle = 'rgba(255,200,60,' + (.2 + .14 * gp).toFixed(2) + ')'; ctx.fill(al.near);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(80,255,170,' + (.08 + .16 * gp).toFixed(2) + ')'; ctx.fill(al.ok);
      if (!E.mobile) { ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1.5, 3 / z); ctx.strokeStyle = 'rgba(200,255,225,' + (.45 + .4 * gp).toFixed(2) + ')'; ctx.stroke(al.ok); } ctx.restore(); }
    E.drawHeat(ctx);
    if (E.showZones) { Object.keys(C.ZONE_COLOR).forEach(function (zk) { ctx.fillStyle = C.ZONE_COLOR[zk] + '66'; ctx.fill(E.zonePath(zk)); }); }
    // đường
    ctx.fillStyle = '#5C6472'; chs.forEach(function (c) { ctx.fill(c.road); });
    if (z >= .4) { ctx.fillStyle = '#D8D4C6'; chs.forEach(function (c) { ctx.fill(c.walk); }); ctx.fillStyle = '#8A6A4A'; chs.forEach(function (c) { ctx.fill(c.rail); }); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; chs.forEach(function (c) { ctx.stroke(c.dash); }); E.drawRunway(ctx, chs); }
    // xem trước đường
    if (E.roadPrev && E.roadPrev.length) E.drawRoadPreview(ctx);
    // quận khoá
    E.drawLocked(ctx);
    // vật thể theo chiều sâu
    E.drawObjects(ctx, now, night); E.drawPaint(ctx); E.drawRegion(ctx); E.drawMarks(ctx);
    E.drawLockIcons(ctx);
    E.drawCelebrate(ctx);
    // bầu trời
    ctx.setTransform(E.dpr * z, 0, 0, E.dpr * z, E.dpr * (cw / 2 - E.cam.x * z), E.dpr * (ch / 2 - E.cam.y * z)); E.drawSky(ctx, night);
    // ban đêm + thời tiết
    ctx.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); E.drawAtmosphere(ctx, night); E.drawBox(ctx);
  };
  // vạch kẻ đường băng
  P.drawRunway = function (ctx) {
    var E = this, a = scr(E.rot, 100, 99.5), b = scr(E.rot, 144, 99.5); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.6; ctx.setLineDash([10, 9]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; [100.6, 143.4].forEach(function (x) { var k; for (k = 0; k < 3; k++) { var p = scr(E.rot, x, 98.5 + k * 1), q = scr(E.rot, x + (x < 120 ? 1.6 : -1.6), 98.5 + k * 1); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.2; ctx.stroke(); } }); ctx.restore();
  };
  P.drawSeaWaves = function (ctx) {
    var t = this.t, i; ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.4; ctx.beginPath(); var cx = scr(this.rot, W / 2, H / 2);
    for (i = 0; i < 90; i++) { var a = i * 2.399, rr = 1500 + (i % 9) * 420, x = cx[0] + Math.cos(a) * rr * 1.3, y = cx[1] + Math.sin(a) * rr * .72, w = 26 + (i % 5) * 8, o = Math.sin(t * .8 + i) * 6; ctx.moveTo(x - w + o, y); ctx.quadraticCurveTo(x + o, y - 4, x + w + o, y); }
    ctx.stroke();
  };
  P.drawAccents = function (ctx, chs) {
    var E = this, vis = E.visBox(), step = E.cam.z < .85 ? 2 : 1;
    ctx.save(); chs.forEach(function (c) { var a = c.acc, n = a.length, k, q, s2, fn; for (k = 0; k < n; k++) { q = a[k]; if (step > 1 && ((q[0] + q[1]) & 1)) continue; s2 = scr(E.rot, q[0] + .5, q[1] + .5); if (s2[0] < vis[0] - 40 || s2[0] > vis[2] + 40 || s2[1] < vis[1] - 30 || s2[1] > vis[3] + 30) continue; fn = ACC[GS[q[2]][2]]; if (fn) fn(ctx, s2[0], s2[1], q[0], q[1]); } }); ctx.restore();
  };
  P.drawWaterFx = function (ctx, chs) {
    var t = this.t, i, w, vis = this.visBox(), z = this.cam.z, step = z < .35 ? 4 : z < .6 ? 2 : 1; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.2; ctx.beginPath();
    chs.forEach(function (c) { var n = c.wavesT.length; for (i = 0; i < n; i += step) { w = c.wavesT[i]; var s = scr(this.rot, w[0] + .5, w[1] + .5); if (s[0] < vis[0] || s[0] > vis[2] || s[1] < vis[1] || s[1] > vis[3]) continue; var o = Math.sin(t * 1.6 + i) * 5; ctx.moveTo(s[0] - 9 + o, s[1]); ctx.quadraticCurveTo(s[0] + o, s[1] - 3, s[0] + 9 + o, s[1]); } }, this);
    ctx.stroke();
    if (z >= .5) { ctx.fillStyle = 'rgba(255,230,160,.5)'; chs.forEach(function (c) { var n = c.sandDots.length; for (i = 0; i < n; i += 2) { var d = c.sandDots[i], s2 = scr(this.rot, d[0] + .5, d[1] + .5); if (s2[0] < vis[0] || s2[0] > vis[2] || s2[1] < vis[1] || s2[1] > vis[3]) continue; ctx.fillRect(s2[0] - 5, s2[1], 2, 1.5); ctx.fillRect(s2[0] + 4, s2[1] + 3, 1.6, 1.4); } }, this); }
  };
  P.visBox = function () { var E = this, a = E.toBase(-60, -120), b = E.toBase(E.cw + 60, E.ch + 120); return [a[0], a[1], b[0], b[1]]; };
  P.drawRoadPreview = function (ctx) {
    var E = this, cells = E.roadPrev, st = E.stateObj(), n = 0, any = false; cells.forEach(function (c) { var ok = C.canRoad(st, c[0], c[1], E.occ); var p = new Path2D(); dia(p, E.rot, c[0], c[1]); if (ok.ok) n++; ctx.fillStyle = ok.ok ? 'rgba(80,220,120,.65)' : (E.isRoad(c[0], c[1]) ? 'rgba(120,160,255,.35)' : 'rgba(255,80,80,.55)'); ctx.fill(p); });
    E.roadInfo = { n: n, cells: cells.length };
  };
  // trọng tâm hiển thị của một quận (tâm hình chữ nhật lớn nhất)
  function distAnchor(dd) { var best = dd.rects[0]; dd.rects.forEach(function (r) { if (r[2] * r[3] > best[2] * best[3]) best = r; }); return [best[0] + best[2] / 2, best[1] + best[3] / 2, best]; }
  P.drawLocked = function (ctx) {
    var E = this; C.DISTRICTS.forEach(function (dd) {
      if (E.open[dd.id]) return; var p = new Path2D(); dd.rects.forEach(function (r) { quadW(p, E.rot, [[r[0], r[1]], [r[0] + r[2], r[1]], [r[0] + r[2], r[1] + r[3]], [r[0], r[1] + r[3]]]); }); ctx.fillStyle = 'rgba(38,52,86,.52)'; ctx.fill(p);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2 / Math.max(.3, E.cam.z); ctx.setLineDash([10, 8]); ctx.stroke(p); ctx.setLineDash([]);
    });
  };
  // ổ khoá + tên quận (vẽ đè lên, giữ kích thước dễ nhìn khi phóng to/thu nhỏ)
  P.drawLockIcons = function (ctx) {
    var E = this, z = E.cam.z, k = clamp(1 / z, .9, 5), vis = E.visBox(), t = E.t;
    C.DISTRICTS.forEach(function (dd) {
      if (E.open[dd.id]) return; var an = distAnchor(dd), s = scr(E.rot, an[0], an[1]); if (s[0] < vis[0] - 120 || s[0] > vis[2] + 120 || s[1] < vis[1] - 160 || s[1] > vis[3] + 120) return;
      var bob = Math.sin(t * 2 + dd.id) * 2 * k, x = s[0], y = s[1] - 40 * k + bob, u = k * 1;
      ctx.save(); ctx.translate(x, y); ctx.scale(u, u);
      ctx.fillStyle = 'rgba(20,30,60,.75)'; ctx.beginPath(); ctx.ellipse(0, 36, 34, 9, 0, 0, TAU); ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = '#CFD6E4'; ctx.beginPath(); ctx.arc(0, -4, 11, Math.PI, 0); ctx.lineTo(11, 6); ctx.moveTo(-11, 6); ctx.lineTo(-11, -4); ctx.stroke();
      var gr = ctx.createLinearGradient(0, 4, 0, 30); gr.addColorStop(0, '#FFD76B'); gr.addColorStop(1, '#E0A21A'); ctx.fillStyle = gr; ctx.strokeStyle = '#8A5A00'; ctx.lineWidth = 1.5;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-17, 4, 34, 26, 6); else ctx.rect(-17, 4, 34, 26); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7A4B00'; ctx.beginPath(); ctx.arc(0, 15, 3.6, 0, TAU); ctx.fill(); ctx.fillRect(-1.6, 15, 3.2, 8);
      ctx.font = '800 15px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,20,50,.85)'; ctx.fillStyle = '#fff'; var nm = dd.icon + ' ' + dd.vi; ctx.strokeText(nm, 0, 54); ctx.fillText(nm, 0, 54);
      ctx.font = '700 12px system-ui,sans-serif'; ctx.fillStyle = '#FFE08A'; var sub = 'Cấp ' + dd.lvl + (dd.cost ? ' · ' + (dd.cost >= 1000 ? (dd.cost / 1000) + 'k' : dd.cost) + ' xu' : '') + ' · tự mở ở cấp ' + dd.auto; ctx.strokeText(sub, 0, 70); ctx.fillText(sub, 0, 70);
      ctx.restore();
    });
  };
  // hiệu ứng tung hoa khi mở khoá quận
  P.celebrate = function (d) {
    var E = this, dd = C.DISTRICTS[d]; if (!dd) return; var an = distAnchor(dd), n = 140, i; E.focusDistrict(d); E.petals = E.petals || [];
    for (i = 0; i < n; i++) E.petals.push({ wx: an[0] + (Math.random() - .5) * Math.min(an[2][2], 40), wy: an[1] + (Math.random() - .5) * Math.min(an[2][3], 30), h: 40 + Math.random() * 160, vh: 60 + Math.random() * 120, vx: (Math.random() - .5) * 26, vy: (Math.random() - .5) * 14, c: ['#FF7AA8', '#FFD84A', '#FFFFFF', '#FF9A4F', '#B48CFF', '#7CDFD0'][i % 6], r: 2 + Math.random() * 3, rot: Math.random() * 6, life: 3.4 + Math.random() * 2.2, age: -Math.random() * .6, sw: Math.random() * 6 });
  };
  P.drawCelebrate = function (ctx) {
    var E = this, list = E.petals; if (!list || !list.length) return; var dt = Math.min(.05, E.frameMs / 1000 || .016), i;
    for (i = list.length - 1; i >= 0; i--) {
      var p = list[i]; p.age += dt; if (p.age < 0) continue; if (p.age > p.life) { list.splice(i, 1); continue; }
      p.h += (p.vh - p.age * 70) * dt; p.wx += p.vx * dt * .04; p.wy += p.vy * dt * .04; var s = scr(E.rot, p.wx + Math.sin(E.t * 2 + p.sw) * .6, p.wy), fade = 1 - Math.max(0, (p.age - p.life * .7) / (p.life * .3));
      ctx.save(); ctx.globalAlpha = Math.max(0, fade); ctx.translate(s[0], s[1] - Math.max(0, p.h)); ctx.rotate(p.rot + E.t * 3 + p.sw); ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.6, p.r * .9, 0, 0, TAU); ctx.ellipse(0, 0, p.r * .9, p.r * 1.6, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
  };
  // vẽ công trình + thực thể
  // tập vật thể TĨNH (nhà, công trình cố định, cảnh quan) đã xếp sẵn theo chiều sâu — chỉ dựng lại khi dữ liệu / góc xoay đổi, không xếp lại mỗi khung hình
  /* Vật nào đứng trước vật nào được xét theo KHỐI Ô ĐẤT chứ không theo một con số: chia màn hình thành các dải dọc, trong mỗi dải xếp các khối
     từ xa đến gần rồi ghép lại (sắp xếp tô-pô). Nhờ vậy công trình dài/to không bao giờ vẽ đè lên vật đứng phía trước nó. */
  P.staticItems = function (list, F, sc) {
    var E = this, c = E.stCache; if (c && c.a === list && c.b === F && c.c === sc && c.v === E.version) return c.items;
    var all = [], i, e, q;
    var add = function (k, e2, rx, ry, rw, rh) { all.push({ d: e2.d, k: k, e: e2, rx: rx, ry: ry, rw: rw, rh: rh, lo: rx - ry - rh, hi: rx + rw - ry, n: 0, deg: 0, next: [] }); };
    for (i = 0; i < list.length; i++) { e = list[i]; add(0, e, e.rx, e.ry, e.rw, e.rh); }
    for (i = 0; i < F.length; i++) { e = F[i]; add(2, e, e.rx, e.ry, e.rw, e.rh); }
    for (i = 0; i < sc.length; i++) {
      e = sc[i]; if (e.t !== 'lamp') { if (C.FOCC[e.ti] >= 0) continue; if (e.land && (E.occ[e.ti] || E.roadsX[e.ti])) continue; }
      var half = e.t === 'lamp' ? .1 : .45, px = (e.sx / HW + e.sy / HH) / 2, py = (e.sy / HH - e.sx / HW) / 2;
      add(3, e, px - half, py - half, half * 2, half * 2);
    }
    var strips = new Map();
    for (i = 0; i < all.length; i++) {
      q = all[i]; var u = Math.floor(q.lo), any = false;
      for (; u + .5 < q.hi; u++) { if (u + .5 <= q.lo) continue; var m = u + .5, ent = Math.max(2 * q.rx - m, 2 * q.ry + m); if (!strips.has(u)) strips.set(u, []); strips.get(u).push({ s: ent, o: q }); any = true; }
      if (!any) { u = Math.floor((q.lo + q.hi) / 2); if (!strips.has(u)) strips.set(u, []); strips.get(u).push({ s: q.rx + q.ry, o: q }); }
    }
    strips.forEach(function (l) { l.sort(function (a, b) { return a.s - b.s || a.o.d - b.o.d; }); for (var j = 1; j < l.length; j++) { l[j - 1].o.next.push(l[j].o); l[j].o.deg++; } });
    // Kahn với hàng đợi ưu tiên theo độ sâu d
    var heap = [], push = function (o) { var j = heap.length; heap.push(o); while (j > 0) { var p = (j - 1) >> 1; if (heap[p].d <= o.d) break; heap[j] = heap[p]; j = p; } heap[j] = o; };
    var pop = function () { var top = heap[0], last = heap.pop(), j = 0, n = heap.length; if (n) { while (true) { var l = j * 2 + 1; if (l >= n) break; if (l + 1 < n && heap[l + 1].d < heap[l].d) l++; if (heap[l].d >= last.d) break; heap[j] = heap[l]; j = l; } heap[j] = last; } return top; };
    for (i = 0; i < all.length; i++) if (!all[i].deg) push(all[i]);
    var items = [];
    while (heap.length) { q = pop(); q.n = items.length; items.push(q); for (i = 0; i < q.next.length; i++) if (!--q.next[i].deg) push(q.next[i]); }
    if (items.length < all.length) all.filter(function (o) { return o.deg > 0; }).sort(function (a, b) { return a.d - b.d; }).forEach(function (o) { o.n = items.length; items.push(o); });   // phòng xa
    E.stCache = { a: list, b: F, c: sc, v: E.version, items: items, strips: strips }; return items;
  };
  // vị trí chèn một vật di động / bóng công trình đang đặt: sau mọi thứ phía sau, trước mọi thứ phía trước
  P.slotOf = function (rx, ry, rw, rh) {
    var st = this.stCache.strips, lo = rx - ry - rh, hi = rx + rw - ry, front = 1e9, back = -1, u, j;
    var scan = function (u2, m) { var l = st.get(u2); if (!l) return; var ent = Math.max(2 * rx - m, 2 * ry + m); for (j = 0; j < l.length; j++) { if (l[j].s > ent) { if (l[j].o.n < front) front = l[j].o.n; } else if (l[j].o.n > back) back = l[j].o.n; } };
    for (u = Math.floor(lo); u + .5 < hi; u++) if (u + .5 > lo) scan(u, u + .5);
    if (front === 1e9 && back < 0) { u = Math.floor(rx - ry); scan(u, u + .5); }
    return front < 1e9 ? front - .5 : back >= 0 ? back + .5 : 1e9;
  };
  // cảnh quan nhỏ bị bỏ khi thu nhỏ bản đồ (không nhìn thấy gì mà vẫn tốn công vẽ)
  var TINY = { lamp: 1, buoy: 1, umbrella: 1, lounger: 1, rock: 1, shell: 1, starfish: 1, crab: 1, towel: 1, seagrass: 1, driftwood: 1, beachball: 1, bush: 1, flowerpatch: 1, haybale: 1, crate: 1, cone: 1, redlantern: 1, stonelantern: 1, balloon: 1, coral: 1, cactus: 1 };
  P.drawObjects = function (ctx, now, night) {
    var E = this, list = E.sortedBuildings(), vis = E.visBox(), items = [], i, e, en = E.entities, t = E.t, z = E.cam.z, st = E.staticItems(list, E.fixedList(), E.sceneryList()), dyn = [];
    var skipTiny = z < .38, onlyBig = z < .2;
    for (i = 0; i < st.length; i++) {
      var o0 = st[i]; e = o0.e;
      if (o0.k === 3) { if (onlyBig ? e.t !== 'peak' : (skipTiny && TINY[e.t])) continue; if (e.land && (E.occ[e.ti] || E.roadsX[e.ti] || C.FOCC[e.ti] >= 0)) continue; if (e.sx + 100 < vis[0] || e.sx - 100 > vis[2] || e.sy - 40 > vis[3] || e.sy + 130 < vis[1]) continue; }
      else if (e.sx + 200 < vis[0] || e.sx - 300 > vis[2] || e.sy - e.sp.oy - 300 > vis[3] || e.sy + 200 < vis[1]) continue;
      items.push(o0);
    }
    if (E.fx.cars !== false && z >= .16) for (i = 0; i < en.cars.length; i++) { var c = en.cars[i]; dyn.push({ d: E.depthOf(c.x, c.y), k: 1, e: c, car: true }); }
    if (z >= .3) for (i = 0; i < en.people.length; i++) { var pp = en.people[i]; dyn.push({ d: E.depthOf(pp.x, pp.y), k: 1, e: pp, car: false }); }
    if (E.fx.boats !== false) E.boats().forEach(function (b) { dyn.push({ d: E.depthOf(b.x, b.y), k: 4, e: b }); });
    var ghost = null;
    if (E.mode === 'place' && E.ghost) { var it = C.BY[E.ghost.k], r = rotRect(E.rot, E.ghost.x, E.ghost.y, it.w, it.h); ghost = { k: 5, e: { g: E.ghost, it: it, r: r } }; dyn.push(ghost); }
    if (dyn.length) {   // chèn vật di động vào đúng chỗ giữa các khối đã xếp
      for (i = 0; i < dyn.length; i++) { var dv = dyn[i]; if (dv.k === 5) dv.n = E.slotOf(dv.e.r.rx, dv.e.r.ry, dv.e.r.rw, dv.e.r.rh); else { var rp = rotPt(E.rot, dv.e.x, dv.e.y); dv.n = E.slotOf(rp[0] - .05, rp[1] - .05, .1, .1); } }
      dyn.sort(function (a, b) { return a.n - b.n || a.d - b.d; }); var m = [], a = 0, b2 = 0; while (a < items.length || b2 < dyn.length) m.push(b2 >= dyn.length || (a < items.length && items[a].n <= dyn[b2].n) ? items[a++] : dyn[b2++]); items = m;
    }
    // đang đặt công trình: nhà cao đứng chắn phía trước ô đang chọn được làm mờ để luôn nhìn rõ chỗ đặt
    var gbox = null; if (ghost) { var gr = ghost.e.r, gx = (gr.rx - gr.ry) * HW, gy = (gr.rx + gr.ry) * HH; gbox = [gx - gr.rh * HW, gy - 60, gx + gr.rw * HW, gy + (gr.rw + gr.rh) * HH]; }
    var gl = []; E.glowList = gl;
    for (i = 0; i < items.length; i++) {
      var o = items[i];
      if (o.k === 0 || o.k === 2 || o.k === 3) {
        var see = gbox && o.k !== 3 && o.n > ghost.n && o.e.sx - o.e.sp.ox < gbox[2] && o.e.sx - o.e.sp.ox + o.e.sp.w > gbox[0] && o.e.sy - o.e.sp.oy < gbox[3] && o.e.sy - o.e.sp.oy + o.e.sp.h > gbox[1];
        if (see) ctx.globalAlpha = .3;
        E.drawSprite(ctx, o.e, now, t, o.k === 0, gl, night); if (see) ctx.globalAlpha = 1;
      }
      else if (o.k === 1) E.drawWalker(ctx, o.e, o.car, night);
      else if (o.k === 4) E.drawBoat(ctx, o.e);
      else E.drawGhost(ctx, o.e);
    }
    // các công trình đang được chọn nhiều
    if (E.mode === 'multi') { var ms = E.msel; for (i = 0; i < list.length; i++) { var mb = list[i].b; if (!ms[mb.i]) continue; var mp = new Path2D(); quadW(mp, E.rot, [[mb.x, mb.y], [mb.x + list[i].it.w, mb.y], [mb.x + list[i].it.w, mb.y + list[i].it.h], [mb.x, mb.y + list[i].it.h]]); ctx.strokeStyle = 'rgba(40,190,110,.98)'; ctx.lineWidth = 3 / E.cam.z; ctx.stroke(mp); ctx.fillStyle = 'rgba(60,220,130,.3)'; ctx.fill(mp); } }
    // vòng chọn
    if (E.sel >= 0) { var sb = list.filter(function (x) { return x.b.i === E.sel; })[0]; if (sb) { var r2 = rotRect(E.rot, sb.b.x, sb.b.y, sb.it.w, sb.it.h), p = new Path2D(); quadW(p, E.rot, [[sb.b.x, sb.b.y], [sb.b.x + sb.it.w, sb.b.y], [sb.b.x + sb.it.w, sb.b.y + sb.it.h], [sb.b.x, sb.b.y + sb.it.h]]); var pu = .5 + .5 * Math.sin(E.t * 5), z0 = E.cam.z; ctx.save(); ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(255,214,40,' + (.34 + .2 * pu).toFixed(2) + ')'; ctx.fill(p); ctx.lineWidth = 7 / z0; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.stroke(p); ctx.lineWidth = 3.5 / z0; ctx.setLineDash([10 / z0, 6 / z0]); ctx.lineDashOffset = -E.t * 28 / z0; ctx.strokeStyle = 'rgba(232,89,12,1)'; ctx.stroke(p); ctx.restore();
      if (E.selTop && E.t - E.selTop.t < .5) E.drawArrow(ctx, E.selTop.x, E.selTop.y - 18 / z0, z0); } }
  };
  P.depthOf = function (x, y) { var q = rotPt(this.rot, x, y); return q[0] + q[1]; };
  P.fixedList = function () {
    var E = this, key = 'f' + E.rot; if (E.fixedCache && E.fixedCache.key === key) return E.fixedCache.l;
    var l = C.FIXED.map(function (f) { var r = rotRect(E.rot, f.x, f.y, f.w, f.h), rw = Math.round(r.rw), rh = Math.round(r.rh); return { f: f, rw: rw, rh: rh, rx: r.rx, ry: r.ry, sp: A.getSprite('f', f.k, 1, rw, rh), sx: (r.rx - r.ry) * HW, sy: (r.rx + r.ry) * HH, d: (r.rx + r.rw) + (r.ry + r.rh) }; });
    E.fixedCache = { key: key, l: l }; return l;
  };
  P.sceneryList = function () {
    var E = this, ok = Object.keys(E.open).sort().join(','), key = 's' + E.rot + ':' + ok; if (E.scCache && E.scCache.key === key) return E.scCache.l; var l = [];
    C.PROPS.forEach(function (p) { var s = scr(E.rot, p.x + .5, p.y + .5); l.push({ t: p.t, sx: s[0], sy: s[1], d: E.depthOf(p.x + .5, p.y + .5), s: p.s || 1, c: p.c || 0, k: p.x * 7 + p.y * 3, land: p.land ? 1 : 0, ti: p.y * W + p.x, sea: p.sea || 0 }); });
    C.LAMPS.forEach(function (q) { if (!E.open[C.DIST[q[1] * W + q[0]]]) return; var s = scr(E.rot, q[0] + .85, q[1] + .85); l.push({ t: 'lamp', sx: s[0], sy: s[1], d: E.depthOf(q[0] + .85, q[1] + .85), k: q[0] * 5 + q[1] }); });
    E.scCache = { key: key, l: l }; return l;
  };
  // vẽ cảnh quan: đèn đường, cây, núi, đá, cọ, dù, phao…
  P.drawProp = function (ctx, e, t, gl) {
    var x = e.sx, y = e.sy, s = e.s || 1, k;
    switch (e.t) {
      case 'lamp': ctx.strokeStyle = '#4B4F5A'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 17); ctx.stroke(); ctx.fillStyle = '#FFE9A0'; ctx.beginPath(); ctx.arc(x, y - 18, 2.8, 0, TAU); ctx.fill(); gl.push([x, y - 18, 42]); gl.push([x, y - 16, 18]); if ((e.k % 3) === 0) { var tw = .5 + .5 * Math.sin(t * 3 + e.k); gl.push([x + 5, y - 15, 6 + 6 * tw]); } break;
      case 'palm': ctx.strokeStyle = '#8A5A33'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y - 12, x + 1 + Math.sin(t + x) * 1.2, y - 24); ctx.stroke(); ctx.fillStyle = '#3FA55B'; var tx = x + 1, ty = y - 24; for (k = 0; k < 5; k++) { var a = k * 1.26 + Math.sin(t * 1.4 + k) * .12; ctx.beginPath(); ctx.ellipse(tx + Math.cos(a) * 6, ty + Math.sin(a) * 3 - 1, 7, 2.2, a, 0, TAU); ctx.fill(); } break;
      case 'pine': ctx.fillStyle = 'rgba(20,50,30,.2)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 9 * s, 3.4 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#6B4A2E'; ctx.fillRect(x - 1.4 * s, y - 6 * s, 2.8 * s, 7 * s);
        for (k = 0; k < 3; k++) { var yy = y - (4 + k * 8) * s, ww = (11 - k * 2.6) * s; ctx.fillStyle = k % 2 ? '#2F7D4A' : '#3A9158'; ctx.beginPath(); ctx.moveTo(x - ww, yy); ctx.lineTo(x, yy - 14 * s); ctx.lineTo(x + ww, yy); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.55)'; if (e.sy < 0 || (e.k % 4 === 0)) { ctx.beginPath(); ctx.moveTo(x - ww * .45, yy - 6 * s); ctx.lineTo(x, yy - 14 * s); ctx.lineTo(x + ww * .45, yy - 6 * s); ctx.closePath(); ctx.fill(); } } break;
      case 'tree': ctx.fillStyle = 'rgba(20,50,30,.2)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 10 * s, 3.8 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#7A4B2A'; ctx.fillRect(x - 1.6 * s, y - 9 * s, 3.2 * s, 10 * s); ctx.fillStyle = e.k % 3 === 0 ? '#E58A3C' : '#3FA55B'; ctx.beginPath(); ctx.ellipse(x - 4 * s, y - 13 * s, 7 * s, 6 * s, 0, 0, TAU); ctx.ellipse(x + 4 * s, y - 14 * s, 7 * s, 6 * s, 0, 0, TAU); ctx.ellipse(x, y - 19 * s, 8 * s, 7 * s, 0, 0, TAU); ctx.fill(); break;
      case 'rock': ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 11 * s, 4 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = e.sea ? '#7C8590' : '#9AA3AE'; ctx.beginPath(); ctx.moveTo(x - 10 * s, y + 1); ctx.lineTo(x - 6 * s, y - 9 * s); ctx.lineTo(x + 1 * s, y - 12 * s); ctx.lineTo(x + 8 * s, y - 6 * s); ctx.lineTo(x + 11 * s, y + 1); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.moveTo(x - 6 * s, y - 9 * s); ctx.lineTo(x + 1 * s, y - 12 * s); ctx.lineTo(x + 2 * s, y - 4 * s); ctx.closePath(); ctx.fill(); if (e.sea) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, y + 2, 13 * s + Math.sin(t * 2 + x) * 1.5, 4.6 * s, 0, 0, TAU); ctx.stroke(); } break;
      case 'peak': var hh = 78 * s, ww2 = 46 * s; ctx.fillStyle = 'rgba(30,40,60,.22)'; ctx.beginPath(); ctx.ellipse(x + 10 * s, y + 2, ww2 * 1.1, 11 * s, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#6E7A8C'; ctx.beginPath(); ctx.moveTo(x - ww2, y + 3); ctx.lineTo(x - 4 * s, y - hh); ctx.lineTo(x + 4 * s, y + 3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#8D98AA'; ctx.beginPath(); ctx.moveTo(x - 4 * s, y - hh); ctx.lineTo(x + ww2, y + 3); ctx.lineTo(x + 4 * s, y + 3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#F5F9FF'; ctx.beginPath(); ctx.moveTo(x - 4 * s, y - hh); ctx.lineTo(x - 15 * s, y - hh * .62); ctx.lineTo(x - 6 * s, y - hh * .68); ctx.lineTo(x + 2 * s, y - hh * .58); ctx.lineTo(x + 9 * s, y - hh * .66); ctx.lineTo(x + 15 * s, y - hh * .62); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(70,90,120,.25)'; ctx.beginPath(); ctx.moveTo(x - 4 * s, y - hh); ctx.lineTo(x + 15 * s, y - hh * .62); ctx.lineTo(x + 9 * s, y - hh * .66); ctx.closePath(); ctx.fill(); break;
      case 'umbrella': var uc = ['#E9573F', '#F2C21B', '#4F80BA', '#2E9E7F', '#FF7AA8'][e.c % 5]; ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 9, 3, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#E8E4D8'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.lineTo(x, y - 17); ctx.stroke(); ctx.fillStyle = uc; ctx.beginPath(); ctx.moveTo(x - 11, y - 14); ctx.quadraticCurveTo(x, y - 27, x + 11, y - 14); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 3, y - 14); ctx.quadraticCurveTo(x, y - 24, x + 3, y - 14); ctx.closePath(); ctx.fill(); break;
      case 'lounger': ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 9, 3, 0, 0, TAU); ctx.fill(); ctx.fillStyle = ['#fff', '#FFE08A', '#9FD8F5'][e.c % 3]; ctx.strokeStyle = 'rgba(40,40,60,.5)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(x - 8, y - 1); ctx.lineTo(x + 3, y - 3); ctx.lineTo(x + 8, y - 8); ctx.lineTo(x + 8, y - 5); ctx.lineTo(x + 4, y + 1); ctx.lineTo(x - 8, y + 2); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
      case 'bush': ctx.fillStyle = 'rgba(20,50,30,.18)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 8 * s, 3 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = e.k % 3 === 0 ? '#3E9A55' : '#4FB050'; ctx.beginPath(); ctx.ellipse(x - 3 * s, y - 3 * s, 5 * s, 4 * s, 0, 0, TAU); ctx.ellipse(x + 3 * s, y - 3.5 * s, 5.5 * s, 4.4 * s, 0, 0, TAU); ctx.ellipse(x, y - 6 * s, 4.6 * s, 3.8 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.ellipse(x - 2 * s, y - 7 * s, 2 * s, 1.2 * s, 0, 0, TAU); ctx.fill(); if (e.k % 4 === 0) { ctx.fillStyle = ['#FF7AA8', '#FFD84A', '#fff'][e.c % 3]; ctx.fillRect(x + 2, y - 6, 1.8, 1.8); ctx.fillRect(x - 4, y - 4, 1.6, 1.6); } break;
      case 'flowerpatch': ctx.fillStyle = 'rgba(40,110,50,.35)'; ctx.beginPath(); ctx.ellipse(x, y, 10 * s, 4 * s, 0, 0, TAU); ctx.fill(); for (k = 0; k < 7; k++) { var fx = x + Math.cos(k * 2.4 + e.k) * 7 * s, fy = y + Math.sin(k * 2.4 + e.k) * 2.6 * s; ctx.fillStyle = ['#FF6B9A', '#FFD84A', '#fff', '#B48CFF', '#FF9A4A'][(k + e.c) % 5]; ctx.beginPath(); ctx.arc(fx, fy - 2, 1.9, 0, TAU); ctx.fill(); ctx.fillStyle = '#3E9A55'; ctx.fillRect(fx - .3, fy - 1, .8, 2.4); } break;
      case 'haybale': ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 9, 3, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#E3C25A'; ctx.beginPath(); ctx.ellipse(x, y - 3, 7.5, 6.5, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#B8962E'; ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(x, y - 3, 7.5, 6.5, 0, 0, TAU); ctx.moveTo(x - 7, y - 3); ctx.lineTo(x + 7, y - 3); ctx.stroke(); ctx.strokeStyle = 'rgba(150,100,30,.6)'; ctx.beginPath(); ctx.arc(x, y - 3, 3.4, 0, TAU); ctx.stroke(); break;
      case 'cactus': ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 6, 2.2, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#4F9A4F'; ctx.strokeStyle = '#2E6A3A'; ctx.lineWidth = .7; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 2.4, y - 15 * s, 4.8, 16 * s, 2.4) : ctx.rect(x - 2.4, y - 15 * s, 4.8, 16 * s); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 7, y - 10 * s, 3.4, 7, 1.7) : ctx.rect(x - 7, y - 10 * s, 3.4, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x + 3.6, y - 12 * s, 3.4, 7, 1.7) : ctx.rect(x + 3.6, y - 12 * s, 3.4, 7); ctx.fill(); ctx.stroke(); if (e.k % 3 === 0) { ctx.fillStyle = '#FF7AA8'; ctx.beginPath(); ctx.arc(x, y - 16 * s, 1.6, 0, TAU); ctx.fill(); } break;
      case 'snowman': ctx.fillStyle = 'rgba(40,70,110,.18)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 8, 3, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(120,150,190,.6)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(x, y - 4, 5.4, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - 11.5, 4, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#222'; ctx.fillRect(x - 1.8, y - 12.5, 1, 1); ctx.fillRect(x + .8, y - 12.5, 1, 1); ctx.fillStyle = '#F28B2B'; ctx.beginPath(); ctx.moveTo(x, y - 11); ctx.lineTo(x + 4.6, y - 10.2); ctx.lineTo(x, y - 9.8); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#E9573F'; ctx.fillRect(x - 4, y - 8.2, 8, 1.6); ctx.fillStyle = '#3A3F4C'; ctx.fillRect(x - 3.4, y - 16.5, 6.8, 1.4); ctx.fillRect(x - 2.2, y - 20, 4.4, 3.6); break;
      case 'redlantern': ctx.strokeStyle = '#6B4A2E'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.lineTo(x, y - 16); ctx.lineTo(x + 5, y - 16); ctx.stroke(); ctx.fillStyle = '#E9573F'; ctx.beginPath(); ctx.ellipse(x + 5, y - 11, 3.6, 4.6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#F2C94C'; ctx.fillRect(x + 3.2, y - 16.6, 3.6, 1.4); ctx.fillRect(x + 3.4, y - 6.2, 3.2, 1.2); gl.push([x + 5, y - 11, 16]); break;
      case 'stonelantern': ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 6, 2.2, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#B8B0A0'; ctx.fillRect(x - 3.4, y - 3, 6.8, 3.4); ctx.fillRect(x - 1.5, y - 10, 3, 7); ctx.fillStyle = '#FFE9A0'; ctx.fillRect(x - 3, y - 14, 6, 4.2); ctx.fillStyle = '#9A9488'; ctx.beginPath(); ctx.moveTo(x - 5.6, y - 14); ctx.lineTo(x, y - 19); ctx.lineTo(x + 5.6, y - 14); ctx.closePath(); ctx.fill(); gl.push([x, y - 12, 14]); break;
      case 'crate': ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 8, 3, 0, 0, TAU); ctx.fill(); ctx.fillStyle = e.c % 2 ? '#B58555' : '#C9A06A'; ctx.strokeStyle = '#6B4A2E'; ctx.lineWidth = .8; ctx.fillRect(x - 5, y - 8, 10, 8); ctx.strokeRect(x - 5, y - 8, 10, 8); ctx.beginPath(); ctx.moveTo(x - 5, y - 8); ctx.lineTo(x + 5, y); ctx.moveTo(x + 5, y - 8); ctx.lineTo(x - 5, y); ctx.stroke(); break;
      case 'cone': ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(x, y + 1.5, 5, 1.8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#F2842E'; ctx.beginPath(); ctx.moveTo(x - 3.6, y); ctx.lineTo(x - 1, y - 9); ctx.lineTo(x + 1, y - 9); ctx.lineTo(x + 3.6, y); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x - 2.4, y - 5.4, 4.8, 1.6); ctx.fillStyle = '#4A4F5C'; ctx.fillRect(x - 4.4, y - .4, 8.8, 1.6); break;
      case 'balloon': var bb2 = Math.sin(t * 1.3 + e.k) * 1.6; ctx.strokeStyle = 'rgba(80,80,90,.6)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(t + e.k) * 1.5, y - 14 + bb2); ctx.stroke(); ctx.fillStyle = ['#E9573F', '#F2C21B', '#4F9ED8', '#2E9E7F', '#FF7AA8'][e.c % 5]; ctx.beginPath(); ctx.ellipse(x + Math.sin(t + e.k) * 1.5, y - 19 + bb2, 4.6, 5.8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(x - 1.4, y - 21 + bb2, 1.3, 2, 0, 0, TAU); ctx.fill(); break;
      case 'coral': ctx.globalAlpha = .82; for (k = 0; k < 3; k++) { ctx.strokeStyle = ['#FF7A8A', '#FFA24A', '#C86AE8', '#FF6AA8'][(e.c + k) % 4]; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); var bx = x + (k - 1) * 4; ctx.moveTo(bx, y + 1); ctx.lineTo(bx + (k - 1) * 2, y - 6 - k % 2 * 2); ctx.moveTo(bx + (k - 1), y - 3); ctx.lineTo(bx + (k - 1) * 4 - 1, y - 7); ctx.stroke(); } ctx.globalAlpha = 1; break;
      case 'sailboat': var sb = Math.sin(t * 1.1 + e.k) * 1.4; ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(x, y + 3 + sb * .4, 12, 3, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#F6F0E0'; ctx.strokeStyle = 'rgba(60,70,90,.5)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(x - 10, y - 1 + sb); ctx.lineTo(x + 10, y - 1 + sb); ctx.lineTo(x + 7, y + 3 + sb); ctx.lineTo(x - 7, y + 3 + sb); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#6B4A2E'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 1 + sb); ctx.lineTo(x, y - 20 + sb); ctx.stroke(); ctx.fillStyle = ['#fff', '#FFD84A', '#FF8A6A', '#9FD8F5'][e.c % 4]; ctx.beginPath(); ctx.moveTo(x + 1, y - 19 + sb); ctx.lineTo(x + 10, y - 3 + sb); ctx.lineTo(x + 1, y - 3 + sb); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#EDE6D6'; ctx.beginPath(); ctx.moveTo(x - 1, y - 16 + sb); ctx.lineTo(x - 8, y - 3 + sb); ctx.lineTo(x - 1, y - 3 + sb); ctx.closePath(); ctx.fill(); break;
      case 'dolphin': var ph = ((t * .22 + e.k * .37) % 1); if (ph > .45) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 5 + 4 * (ph - .45), 1.6 + 1.2 * (ph - .45), 0, 0, TAU); ctx.fill(); break; } var u = ph / .45, dx = (u - .5) * 26, dy = -Math.sin(u * Math.PI) * 15; ctx.fillStyle = '#7C8FA6'; ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 7, 3, -Math.cos(u * Math.PI) * .9, 0, TAU); ctx.fill(); ctx.fillStyle = '#9FB2C8'; ctx.beginPath(); ctx.ellipse(x + dx - 1, y + dy + .8, 4, 1.4, -Math.cos(u * Math.PI) * .9, 0, TAU); ctx.fill(); ctx.fillStyle = '#6A7C92'; ctx.beginPath(); ctx.moveTo(x + dx - 6, y + dy); ctx.lineTo(x + dx - 11, y + dy - 3 * Math.sin(u * 8)); ctx.lineTo(x + dx - 9, y + dy + 2); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(x - dx * .4, y + 2, 2.4, 1, 0, 0, TAU); ctx.fill(); break;
      case 'islet': ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 16, 5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#E3CB8E'; ctx.beginPath(); ctx.ellipse(x, y, 12, 4.4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#9AA3AE'; ctx.beginPath(); ctx.ellipse(x - 5, y - 2, 4, 3, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8A5A33'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x + 3, y - 1); ctx.quadraticCurveTo(x + 5, y - 8, x + 4 + Math.sin(t) * .8, y - 15); ctx.stroke(); ctx.fillStyle = '#3FA55B'; for (k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + 4 + Math.cos(k * 1.6) * 5, y - 15 + Math.sin(k * 1.6) * 2.4, 5, 1.8, k * 1.6, 0, TAU); ctx.fill(); } break;
      case 'seagrass': ctx.strokeStyle = '#4F9A5A'; ctx.lineWidth = 1.3; ctx.beginPath(); for (k = -1; k <= 1; k++) { ctx.moveTo(x + k * 2.4, y + 1); ctx.quadraticCurveTo(x + k * 3 + Math.sin(t * 1.6 + k + e.k) * 1.4, y - 5, x + k * 4, y - 9 + Math.abs(k)); } ctx.stroke(); break;
      case 'shell': ctx.fillStyle = ['#FFD0DC', '#FFF3E0', '#F6C9A0', '#E8D0F0', '#FFE8A8'][e.c % 5]; ctx.strokeStyle = 'rgba(120,80,60,.55)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.ellipse(x, y - 1, 3.4, 2.4, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x, y - 3); ctx.lineTo(x + 2, y); ctx.stroke(); break;
      case 'starfish': ctx.fillStyle = ['#F2842E', '#E9573F', '#FFB347', '#FF7AA8', '#F2C21B'][e.c % 5]; ctx.beginPath(); for (k = 0; k < 10; k++) { var sr = k % 2 ? 1.9 : 4.4, sa = k * .628 - 1.57; ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(sa) * sr * 1.3, y - 1 + Math.sin(sa) * sr * .7); } ctx.closePath(); ctx.fill(); break;
      case 'crab': var cx0 = x + Math.sin(t * .7 + e.k) * 3; ctx.fillStyle = '#E8543F'; ctx.strokeStyle = '#B83A2A'; ctx.lineWidth = .8; ctx.beginPath(); for (k = -1; k <= 1; k += 2) { ctx.moveTo(cx0 + k * 3, y - 1); ctx.lineTo(cx0 + k * 7, y + 1); ctx.moveTo(cx0 + k * 3, y); ctx.lineTo(cx0 + k * 6, y + 3); } ctx.stroke(); ctx.beginPath(); ctx.ellipse(cx0, y - 1.5, 4, 2.6, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(cx0 - 6, y - 5 + Math.sin(t * 3 + e.k), 1.8, 0, TAU); ctx.arc(cx0 + 6, y - 5 - Math.sin(t * 3 + e.k), 1.8, 0, TAU); ctx.fill(); ctx.fillStyle = '#222'; ctx.fillRect(cx0 - 2, y - 5, 1, 1.6); ctx.fillRect(cx0 + 1, y - 5, 1, 1.6); break;
      case 'towel': ctx.fillStyle = ['#E9573F', '#4F9ED8', '#F2C21B', '#2E9E7F', '#FF7AA8'][e.c % 5]; ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x - 1, y - 4); ctx.lineTo(x + 9, y); ctx.lineTo(x + 1, y + 4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 5, y + 1.6); ctx.lineTo(x + 3, y - 2.4); ctx.moveTo(x - 2, y + 2.8); ctx.lineTo(x + 6, y - 1.2); ctx.stroke(); break;
      case 'sandcastle': ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 12, 4, 0, 0, TAU); ctx.fill();
        [[-6, 7, '#E8C788'], [0, 10, '#EBCD93'], [6, 6, '#E2BC7C']].forEach(function (a) { ctx.fillStyle = a[2]; ctx.beginPath(); ctx.moveTo(x + a[0] - 4, y + 1); ctx.lineTo(x + a[0] - 3, y - a[1]); ctx.lineTo(x + a[0] + 3, y - a[1]); ctx.lineTo(x + a[0] + 4, y + 1); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(160,120,60,.45)'; ctx.fillRect(x + a[0] - 3, y - a[1], 6, 1.4); });
        ctx.strokeStyle = '#8A5A33'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y - 17); ctx.stroke(); ctx.fillStyle = ['#E9573F', '#4F9ED8', '#F2C21B', '#2E9E7F', '#FF7AA8'][e.c % 5]; ctx.beginPath(); ctx.moveTo(x, y - 17); ctx.lineTo(x + 6, y - 15); ctx.lineTo(x, y - 13); ctx.closePath(); ctx.fill(); break;
      case 'volley': ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 15, 4, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#6B4A2E'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - 13, y + 1); ctx.lineTo(x - 13, y - 18); ctx.moveTo(x + 13, y + 1); ctx.lineTo(x + 13, y - 18); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x - 13, y - 17, 26, 9); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = .7; ctx.beginPath(); for (k = 0; k <= 6; k++) { ctx.moveTo(x - 13 + k * 4.3, y - 17); ctx.lineTo(x - 13 + k * 4.3, y - 8); } for (k = 0; k <= 3; k++) { ctx.moveTo(x - 13, y - 17 + k * 3); ctx.lineTo(x + 13, y - 17 + k * 3); } ctx.stroke(); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#4F80BA'; ctx.beginPath(); ctx.arc(x + 4, y - 22 + Math.abs(Math.sin(t * 2 + e.k)) * -5, 2.8, 0, TAU); ctx.fill(); ctx.stroke(); break;
      case 'lifeguard': ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 11, 4, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8A5A33'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - 7, y + 1); ctx.lineTo(x - 5, y - 15); ctx.moveTo(x + 7, y + 1); ctx.lineTo(x + 5, y - 15); ctx.moveTo(x - 6, y - 5); ctx.lineTo(x + 6, y - 5); ctx.stroke();
        ctx.fillStyle = '#F6F0E0'; ctx.fillRect(x - 8, y - 22, 16, 8); ctx.fillStyle = '#E9573F'; ctx.fillRect(x - 8, y - 20, 16, 2.6); ctx.fillStyle = '#E9573F'; ctx.beginPath(); ctx.moveTo(x - 10, y - 22); ctx.lineTo(x, y - 29); ctx.lineTo(x + 10, y - 22); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#6B4A2E'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(x + 8, y - 29); ctx.lineTo(x + 8, y - 36); ctx.stroke(); ctx.fillStyle = '#FFD84A'; ctx.beginPath(); ctx.moveTo(x + 8, y - 36); ctx.lineTo(x + 14, y - 34 + Math.sin(t * 4) * .8); ctx.lineTo(x + 8, y - 32); ctx.closePath(); ctx.fill(); break;
      case 'surfboard': ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 5, 2, 0, 0, TAU); ctx.fill(); ctx.fillStyle = ['#E9573F', '#4F9ED8', '#F2C21B', '#2E9E7F', '#FF7AA8'][e.c % 5]; ctx.beginPath(); ctx.ellipse(x, y - 9, 3.6, 10, .12, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - .6, y - 18); ctx.lineTo(x + .6, y); ctx.stroke(); break;
      case 'driftwood': ctx.fillStyle = '#9A7A56'; ctx.strokeStyle = '#6B4A2E'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(x - 9, y + 1); ctx.lineTo(x - 4, y - 3); ctx.lineTo(x + 8, y - 1); ctx.lineTo(x + 10, y + 2); ctx.lineTo(x, y + 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 2, y - 2); ctx.lineTo(x - 4, y - 6); ctx.stroke(); break;
      case 'beachball': ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 4.6, 1.6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.arc(x, y - 3, 4, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#E9573F'; ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.arc(x, y - 3, 4, -.2, 1.0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#4F9ED8'; ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.arc(x, y - 3, 4, 2.4, 3.6); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#F2C21B'; ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.arc(x, y - 3, 4, 4.4, 5.6); ctx.closePath(); ctx.fill(); break;
      case 'buoy': var bb = Math.sin(t * 1.8 + e.k) * 1.6; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x, y + 3, 8, 3, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#E9573F'; ctx.beginPath(); ctx.ellipse(x, y - 3 + bb, 4.6, 6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x - 4.6, y - 5 + bb, 9.2, 2.4); ctx.fillStyle = '#FFD84A'; ctx.beginPath(); ctx.arc(x, y - 10 + bb, 1.6, 0, TAU); ctx.fill(); break;
    }
  };
  // ảnh thu nhỏ sẵn (mipmap) cho công trình khi bản đồ thu nhỏ: ít điểm ảnh phải đọc hơn → nhẹ GPU điện thoại
  P.lodImg = function (sp) {
    if (sp.ph || !sp.c || !sp.c.width) return sp.c;
    var need = (A.SS || 2) / (this.cam.z * this.dpr);   // số điểm ảnh gốc trên mỗi điểm ảnh màn hình
    if (need < 1.9) return sp.c;
    var lvl = need >= 3.8 ? 2 : 1, key = lvl === 2 ? 'c4' : 'c2';
    if (!sp[key]) { var f = lvl === 2 ? .25 : .5, cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(sp.c.width * f)); cv.height = Math.max(1, Math.round(sp.c.height * f)); var cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(lvl === 2 && sp.c2 ? sp.c2 : sp.c, 0, 0, cv.width, cv.height); sp[key] = cv; }
    return sp[key];
  };
  // mùa theo tháng thật (bán cầu Bắc): xuân 3–5 · hè 6–8 · thu 9–11 · đông 12–2. Có thể ép bằng E.seasonOverride.
  P.season = function () { if (this.seasonOverride) return this.seasonOverride; var m = new Date().getMonth(); return m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'autumn' : 'winter'; };
  // lớp tuyết phủ mái: trắng mờ ở phần trên của sprite, tạo 1 lần cho mỗi sprite (độ phân giải nửa)
  P.snowImg = function (sp) {
    if (sp.ph || !sp.c || !sp.c.width) return null; if (sp.snow !== undefined) return sp.snow;
    try { var cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(sp.c.width * .5)); cv.height = Math.max(1, Math.round(sp.c.height * .5)); var c = cv.getContext('2d'); c.drawImage(sp.c, 0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'source-in'; var g = c.createLinearGradient(0, 0, 0, cv.height * .38); g.addColorStop(0, 'rgba(255,255,255,.88)'); g.addColorStop(.7, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height); sp.snow = cv; } catch (er) { sp.snow = null; }
    return sp.snow;
  };
  P.drawSprite = function (ctx, e, now, t, isB, gl, night) {
    var E = this, sp = e.sp, x, y;
    if (e.t) { E.drawProp(ctx, e, t, gl); return; }
    x = e.sx - sp.ox; y = e.sy - sp.oy;
    ctx.drawImage(E.lodImg(sp), x, y, sp.w, sp.h);
    if (night > .02 && gl && E.quality >= 1) gl.push([x, y, { mask: E.lodImg(sp), w: sp.w, h: sp.h }]);
    if (isB && !e.site && E.fx.magic && E.quality >= 1 && (E.snowOn === undefined || E.snowOn)) { if (E._ss !== E.season()) { E._ss = E.season(); } if (E._ss === 'winter') { var sn = E.snowImg(sp); if (sn) ctx.drawImage(sn, x, y, sp.w, sp.h); } }
    var b = isB ? e.b : null, m = sp.meta; if (b && b.i === E.sel) E.selTop = { x: e.sx, y: e.sy - sp.oy, t: E.t };
    if (isB && e.site) { E.drawSiteExtras(ctx, e, sp, now); }
    else if (E.cam.z >= .3) {   // khói, cờ, vòi nước, vòng quay… chỉ vẽ khi đủ gần
      var k;
      if (m.smoke) for (k = 0; k < m.smoke.length; k++) { var s = m.smoke[k], ph; for (ph = 0; ph < 3; ph++) { var u = (t * .42 + ph / 3 + s[0] * .01) % 1; ctx.fillStyle = 'rgba(235,235,240,' + (.55 * (1 - u)) + ')'; ctx.beginPath(); ctx.arc(x + s[0] + u * 6, y + s[1] - u * 20, 2 + u * 4.2, 0, TAU); ctx.fill(); } }
      if (m.flags) m.flags.forEach(function (f) { ctx.fillStyle = f[2]; ctx.beginPath(); var fx = x + f[0], fy = y + f[1]; ctx.moveTo(fx, fy); var j; for (j = 0; j <= 6; j++) ctx.lineTo(fx + j * 2.2, fy + Math.sin(t * 5 + j * .8) * 1.4 + j * .1); for (j = 6; j >= 0; j--) ctx.lineTo(fx + j * 2.2, fy + 6 + Math.sin(t * 5 + j * .8) * 1.4 + j * .1); ctx.closePath(); ctx.fill(); });
      if (m.water) m.water.forEach(function (w) { var j; ctx.strokeStyle = 'rgba(210,240,255,.9)'; ctx.lineWidth = 1.4; for (j = 0; j < 4; j++) { var u = (t * .9 + j * .25) % 1, ang = -1.2 + j * .8; ctx.beginPath(); ctx.moveTo(x + w[0], y + w[1]); ctx.quadraticCurveTo(x + w[0] + Math.cos(ang) * 8 * u, y + w[1] - 14 * Math.sin(u * 3.14), x + w[0] + Math.cos(ang) * 14 * u, y + w[1] + 2 * u); ctx.stroke(); } });
      if (m.duck) m.duck.forEach(function (d, j) { var ox = Math.sin(t * .8 + j * 2) * 5, oy = Math.cos(t * .8 + j * 2) * 2.4; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + d[0] + ox, y + d[1] + oy, 3.4, 2.1, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#F29A2E'; ctx.fillRect(x + d[0] + ox + 3, y + d[1] + oy - 1, 2, 1.2); });
      if (m.swing) m.swing.forEach(function (s) { var a = Math.sin(t * 2.2) * .5; ctx.strokeStyle = '#7A4B2A'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + s[0], y + s[1]); ctx.lineTo(x + s[0] + Math.sin(a) * 14, y + s[1] + Math.cos(a) * 14); ctx.stroke(); ctx.fillStyle = '#E9573F'; ctx.fillRect(x + s[0] + Math.sin(a) * 14 - 3, y + s[1] + Math.cos(a) * 14, 6, 2); });
      if (m.beacon) { var on = Math.sin(t * 6) > 0; ctx.fillStyle = on ? '#FF4F4F' : '#5A1F1F'; ctx.beginPath(); ctx.arc(x + m.beacon[0], y + m.beacon[1], 2.6, 0, TAU); ctx.fill(); if (on) gl.push([x + m.beacon[0], y + m.beacon[1], 8]); }
      if (m.rot) m.rot.forEach(function (r) { E.drawRot(ctx, x + r[0], y + r[1], r[2], r[3], r[4], t, gl); });
      if (isB && e.b.tg > e.b.lv && e.b.lv > 0) E.drawSiteExtras(ctx, e, sp, now, true);
    }
    if (sp.glow) gl.push([x, y, sp]);
    if (isB) E.drawBar(ctx, e, sp, now, x, y);
  };
  P.drawRot = function (ctx, cx, cy, type, a, b, t, gl) {
    var k, n, an;
    if (type === 'spin') {   // ngựa xoay vòng
      var cols = ['#FF7AA8', '#7CDFD0', '#F2C21B', '#B48CFF', '#FF9A4F', '#6FD0FF'];
      var arr = []; for (k = 0; k < 6; k++) { an = t * 1.1 + k * TAU / 6; arr.push([an, k]); }
      arr.sort(function (u, v) { return Math.sin(u[0]) - Math.sin(v[0]); });
      arr.forEach(function (q) { var px = cx + Math.cos(q[0]) * a, py = cy + Math.sin(q[0]) * b, bob = Math.sin(t * 4 + q[1]) * 2.4; ctx.strokeStyle = '#E8D8A8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py - 38); ctx.lineTo(px, py - 10 + bob); ctx.stroke(); ctx.fillStyle = cols[q[1]]; ctx.strokeStyle = 'rgba(40,30,40,.7)'; ctx.beginPath(); ctx.ellipse(px, py - 8 + bob, 5, 3.4, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(px + 4, py - 12 + bob, 2.2, 0, TAU); ctx.fill(); ctx.stroke(); });
    } else if (type === 'swingship') {   // tàu cướp biển lắc
      an = Math.sin(t * 1.3) * .7; var bx = cx + Math.sin(an) * 40, by = cy + Math.cos(an) * 40 - 8;
      ctx.strokeStyle = '#6B7686'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx - 3, cy); ctx.lineTo(bx - 14, by); ctx.moveTo(cx + 3, cy); ctx.lineTo(bx + 14, by); ctx.stroke();
      ctx.save(); ctx.translate(bx, by); ctx.rotate(-an * .9); ctx.fillStyle = '#8C4A3A'; ctx.strokeStyle = 'rgba(40,30,30,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-22, -4); ctx.lineTo(22, -4); ctx.lineTo(15, 8); ctx.lineTo(-15, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#F4EEDD'; ctx.beginPath(); ctx.moveTo(-1, -5); ctx.lineTo(-1, -22); ctx.lineTo(12, -8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (type === 'wheel') {   // vòng quay khổng lồ
      var R = a, cols2 = ['#E9573F', '#4F80BA', '#F2C21B', '#2E9E7F', '#B48CFF', '#FF7AA8', '#FF9A4F', '#6FD0FF'];
      ctx.strokeStyle = '#8A94A4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R * .55, 0, TAU); ctx.stroke();
      n = 8; for (k = 0; k < n; k++) { an = t * .35 + k * TAU / n; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * R, cy + Math.sin(an) * R); ctx.stroke(); }
      for (k = 0; k < n; k++) { an = t * .35 + k * TAU / n; var gx = cx + Math.cos(an) * R, gy = cy + Math.sin(an) * R; ctx.fillStyle = cols2[k]; ctx.strokeStyle = 'rgba(40,30,40,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(gx - 4.5, gy, 9, 8); ctx.fill(); ctx.stroke(); gl && gl.push([gx, gy + 4, 6]); }
      ctx.fillStyle = '#F2C21B'; ctx.beginPath(); ctx.arc(cx, cy, 3.4, 0, TAU); ctx.fill();
    } else if (type === 'blades') {   // cối xay gió
      ctx.strokeStyle = '#7A4B2A'; ctx.lineWidth = 2.4; for (k = 0; k < 4; k++) { an = t * .9 + k * TAU / 4; var ex = cx + Math.cos(an) * a, ey = cy + Math.sin(an) * a * .9; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.fillStyle = 'rgba(250,245,230,.95)'; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * 8, cy + Math.sin(an) * 8 * .9); ctx.lineTo(ex, ey); ctx.lineTo(ex + Math.cos(an + 1.57) * 6, ey + Math.sin(an + 1.57) * 6 * .9); ctx.lineTo(cx + Math.cos(an) * 8 + Math.cos(an + 1.57) * 6, cy + Math.sin(an) * 8 * .9 + Math.sin(an + 1.57) * 5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#7A4B2A'; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, TAU); ctx.fill();
    } else if (type === 'turbine') {   // tua-bin gió: 3 cánh trắng
      ctx.strokeStyle = '#F4F6FA'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; for (k = 0; k < 3; k++) { an = t * 1.3 + b * 2 + k * TAU / 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * a, cy + Math.sin(an) * a * .9); ctx.stroke(); }
      ctx.fillStyle = '#C9D1D9'; ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, TAU); ctx.fill();
    } else if (type === 'gondola') {   // cabin cáp treo chạy dọc dây
      var u = (1 + Math.sin(t * .5)) / 2, gx2 = cx - a + u * a * 2, gy2 = cy - 24 + u * 28; ctx.strokeStyle = '#3A3A3A'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx2, gy2); ctx.lineTo(gx2, gy2 + 4); ctx.stroke(); ctx.fillStyle = '#E9573F'; ctx.strokeStyle = 'rgba(40,28,60,.6)'; ctx.beginPath(); ctx.rect(gx2 - 4.5, gy2 + 4, 9, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#BFE8F8'; ctx.fillRect(gx2 - 3, gy2 + 5.5, 6, 3);
    } else if (type === 'beam') {   // chùm sáng hải đăng
      an = t * 1.4; var L = 70, w2 = .18; ctx.save(); ctx.globalAlpha = .28 + .1 * Math.sin(t * 3); ctx.fillStyle = '#FFF2A8'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an - w2) * L, cy + Math.sin(an - w2) * L * .5); ctx.lineTo(cx + Math.cos(an + w2) * L, cy + Math.sin(an + w2) * L * .5); ctx.closePath(); ctx.fill(); ctx.restore();
      var bright = Math.max(0, Math.cos(an)); ctx.fillStyle = 'rgba(255,240,150,' + (.5 + bright * .5) + ')'; ctx.beginPath(); ctx.arc(cx, cy, 3.2, 0, TAU); ctx.fill(); gl && gl.push([cx, cy, 14]);
    }
  };
  P.drawSiteExtras = function (ctx, e, sp, now, upgrade) {
    var t = this.t, c = sp.meta.crane && sp.meta.crane[0], x = e.sx - sp.ox, y = e.sy - sp.oy; if (!c) { c = [sp.ox, 10]; }
    var cx = x + c[0], cy = y + c[1], a = Math.sin(t * .8 + e.b.i) * .9; ctx.strokeStyle = '#F2C21B'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 7 - 4); ctx.stroke(); ctx.strokeStyle = '#333'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 7 - 4); ctx.lineTo(cx + Math.cos(a) * 20, cy + 6 + Math.sin(t * 3) * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(180,160,130,.5)'; var k; for (k = 0; k < 3; k++) { var u = (t * .7 + k / 3) % 1; ctx.beginPath(); ctx.arc(x + sp.ox + (k - 1) * 10, y + sp.oy - 4 - u * 8, 2 + u * 3, 0, TAU); ctx.globalAlpha = .5 * (1 - u); ctx.fill(); ctx.globalAlpha = 1; }
  };
  P.drawBar = function (ctx, e, sp, now, x, y) {
    var b = e.b, E = this; if (b.tg > b.lv) {
      var p = clamp((now - b.t0) / Math.max(1, b.t1 - b.t0), 0, 1), w = 40, cx = e.sx, cy = y - 6; ctx.fillStyle = 'rgba(30,30,50,.75)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - w / 2 - 1.5, cy - 2.5, w + 3, 8, 4) : ctx.rect(cx - w / 2 - 1.5, cy - 2.5, w + 3, 8); ctx.fill(); ctx.fillStyle = '#4CD08A'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - w / 2, cy - 1, Math.max(3, w * p), 5, 2.5) : ctx.rect(cx - w / 2, cy - 1, Math.max(3, w * p), 5); ctx.fill();
      if (E.cam.z > .6) { var rem = Math.max(0, Math.ceil((b.t1 - now) / 1000)), txt = rem >= 3600 ? Math.floor(rem / 3600) + 'h' + ('0' + Math.floor(rem % 3600 / 60)).slice(-2) : Math.floor(rem / 60) + ':' + ('0' + rem % 60).slice(-2); ctx.font = '700 9px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 2.5; ctx.strokeText(txt, cx, cy - 6); ctx.fillText(txt, cx, cy - 6); }
    } else if (b.pend >= 1 && E.cam.z >= .45) {
      var bob = Math.sin(E.t * 3 + b.i) * 2.5, bx = e.sx, by = y - 14 + bob, br = E.cam.z < .8 ? 7 : 9; ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(bx, by + br + 2, 6, 2, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#FFD84A'; ctx.strokeStyle = '#C48A10'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9A6A00'; ctx.font = '800 ' + (br + 2) + 'px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', bx, by + .5); ctx.textBaseline = 'alphabetic';
    }
  };
  P.drawWalker = function (ctx, w, car, night) {
    var E = this, r = E.rot, nx = -w.dy * (car ? .17 : .4) * w.side * (car ? -1 : 1), ny = w.dx * (car ? .17 : .4) * w.side * (car ? -1 : 1), cx = w.x + nx, cy = w.y + ny;
    if (!car) { var s = scr(r, cx, cy), bob = Math.abs(Math.sin(E.t * 7 + w.ph)) * 1.4; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(s[0], s[1] + 1, 3, 1.4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = w.c; ctx.fillRect(s[0] - 1.8, s[1] - 7 - bob, 3.6, 5.2); ctx.fillStyle = '#F2C9A0'; ctx.beginPath(); ctx.arc(s[0], s[1] - 9 - bob, 2, 0, TAU); ctx.fill(); return; }
    var len = .3, wid = .16, ax = w.dx !== 0, hx = ax ? len : wid, hy = ax ? wid : len, z = 3.2, body = [scr(r, cx - hx, cy - hy), scr(r, cx + hx, cy - hy), scr(r, cx + hx, cy + hy), scr(r, cx - hx, cy + hy)];
    var up = function (p, zz) { return [p[0], p[1] - zz]; }, face = function (pts, col) { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill(); };
    var pz = body.map(function (p) { return up(p, z); }); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); body.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1] + 1) : ctx.moveTo(p[0], p[1] + 1); }); ctx.closePath(); ctx.fill();
    // hai mặt nhìn thấy: chọn các cạnh phía dưới màn hình
    var idx = [0, 1, 2, 3].sort(function (a, b) { return (body[b][1] + body[(b + 1) % 4][1]) - (body[a][1] + body[(a + 1) % 4][1]); }).slice(0, 2);
    idx.forEach(function (i, n) { var j = (i + 1) % 4; face([body[i], body[j], pz[j], pz[i]], n ? Cshade(w.c, .78) : Cshade(w.c, .92)); });
    face(pz, w.c); var cabin = [0, 1, 2, 3].map(function (i) { var c = [(pz[i][0] * 3 + (pz[0][0] + pz[2][0]) / 2) / 4, (pz[i][1] * 3 + (pz[0][1] + pz[2][1]) / 2) / 4 - 2]; return c; }); face(cabin, 'rgba(255,255,255,.55)');
    if (night > .3) { ctx.fillStyle = 'rgba(255,240,170,.9)'; var hp = scr(r, cx + w.dx * len, cy + w.dy * len); ctx.beginPath(); ctx.arc(hp[0], hp[1] - 2.5, 1.6, 0, TAU); ctx.fill(); this.glowList && this.glowList.push([hp[0], hp[1] - 2.5, 7]); }
  };
  function Cshade(c, f) { return A.shade(c, f); }
  P.boats = function () {
    var E = this, t = E.t, out = [];
    if (!E.laneLen) E.laneLen = C.LANES.map(function (l) { var tot = 0, seg = [], i; for (i = 1; i < l.p.length; i++) { var d = Math.hypot(l.p[i][0] - l.p[i - 1][0], l.p[i][1] - l.p[i - 1][1]); seg.push(d); tot += d; } return { seg: seg, tot: tot }; });
    C.LANES.forEach(function (l, li) {
      var L = E.laneLen[li], i; for (i = 0; i < l.n; i++) {
        var u = ((t * l.v / (L.tot / 60) + i / l.n) % 1), pp = u < .5 ? u * 2 : 2 - u * 2, dist = pp * L.tot, k = 0; while (k < L.seg.length - 1 && dist > L.seg[k]) { dist -= L.seg[k]; k++; }
        var a = l.p[k], b = l.p[k + 1], f = L.seg[k] ? dist / L.seg[k] : 0; out.push({ x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, dir: u < .5 ? 1 : 0, c: l.c[i % l.c.length], s: l.s });
      }
    }); return out;
  };
  P.drawBoat = function (ctx, b) {
    var E = this, s = scr(E.rot, b.x, b.y), k = b.s, bob = Math.sin(E.t * 2 + b.x) * 1.2; ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(s[0], s[1] + 2, 12 * k, 4.4 * k, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7A4B2A'; ctx.beginPath(); ctx.moveTo(s[0] - 9 * k, s[1] - 2 + bob); ctx.lineTo(s[0] + 9 * k, s[1] - 2 + bob); ctx.lineTo(s[0] + 6 * k, s[1] + 3 + bob); ctx.lineTo(s[0] - 6 * k, s[1] + 3 + bob); ctx.closePath(); ctx.fill(); ctx.fillStyle = b.c; ctx.fillRect(s[0] - 7 * k, s[1] - 5 + bob, 14 * k, 3.4);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(40,28,60,.35)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(s[0], s[1] - 6 + bob); ctx.lineTo(s[0], s[1] - 20 * k + bob); ctx.lineTo(s[0] + 8 * k, s[1] - 7 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
  };
  P.drawGhost = function (ctx, o) {
    var E = this, g = o.g, it = o.it, r = o.r, rw = Math.round(r.rw), rh = Math.round(r.rh), sp = A.getSprite('b', g.k, 1, rw, rh, g.c || '', E.faceOf(g.f, g.x, g.y, it.w, it.h)), sx = (r.rx - r.ry) * HW, sy = (r.rx + r.ry) * HH, p = new Path2D(); quadW(p, E.rot, [[g.x, g.y], [g.x + it.w, g.y], [g.x + it.w, g.y + it.h], [g.x, g.y + it.h]]);
    ctx.fillStyle = g.ok ? 'rgba(70,220,120,.55)' : 'rgba(255,70,70,.55)'; ctx.fill(p); ctx.strokeStyle = g.ok ? '#1FA85A' : '#D93A3A'; ctx.lineWidth = 2.5 / E.cam.z; ctx.stroke(p);
    ctx.globalAlpha = g.ok ? .88 : .5; ctx.drawImage(sp.c, sx - sp.ox, sy - sp.oy - Math.abs(Math.sin(E.t * 4)) * 2, sp.w, sp.h); ctx.globalAlpha = 1;
  };
  P.drawSky = function (ctx, night) {
    var E = this, en = E.entities, t = E.t, vis = E.visBox(); if (!E.fx.sky) return;
    // bóng mây trên mặt đất + mây
    var cl = E.weather === 'cloud' || E.weather === 'rain' ? 1.6 : 1;
    en.clouds.forEach(function (c) {
      var s = scr(E.rot, c.x, c.y); ctx.fillStyle = 'rgba(30,50,80,.10)'; ctx.beginPath(); ctx.ellipse(s[0] + 20, s[1] + 10, 60 * c.s * cl, 24 * c.s * cl, 0, 0, TAU); ctx.fill();
      var cx = s[0], cy = s[1] - 230; if (cx < vis[0] - 200 || cx > vis[2] + 200 || cy < vis[1] - 200 || cy > vis[3] + 200) return; ctx.fillStyle = 'rgba(255,255,255,' + (night > .5 ? .35 : .88) + ')'; [[0, 0, 36], [-34, 8, 26], [34, 8, 28], [14, -10, 26], [-12, -8, 24]].forEach(function (q) { ctx.beginPath(); ctx.ellipse(cx + q[0] * c.s * cl, cy + q[1] * c.s * cl * .6, q[2] * c.s * cl, q[2] * .55 * c.s * cl, 0, 0, TAU); ctx.fill(); });
    });
    en.balloons.forEach(function (b) { var s = scr(E.rot, b.x, b.y), bob = Math.sin(t * .9 + b.ph) * 4, x = s[0], y = s[1] - 150 + bob; if (x < vis[0] - 60 || x > vis[2] + 60 || y < vis[1] - 80 || y > vis[3] + 80) return; ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.ellipse(x + 10, s[1] + 4, 12, 5, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#6B4A2E'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 6, y + 9); ctx.lineTo(x - 3, y + 19); ctx.moveTo(x + 6, y + 9); ctx.lineTo(x + 3, y + 19); ctx.stroke(); ctx.fillStyle = '#7A4B2A'; ctx.fillRect(x - 3.5, y + 19, 7, 5); ctx.fillStyle = b.c; ctx.beginPath(); ctx.ellipse(x, y, 13, 15, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(x, y, 4.4, 15, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,28,60,.4)'; ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(x, y, 13, 15, 0, 0, TAU); ctx.stroke(); });
    en.birds.forEach(function (b) { var k; for (k = 0; k < b.n; k++) { var s = scr(E.rot, b.x - k * .8 * Math.sign(b.vx), b.y + k * .5 * (k % 2 ? 1 : -1)), x = s[0], y = s[1] - 130 - k * 2, f = Math.sin(b.ph + k) * 4; if (x < vis[0] - 20 || x > vis[2] + 20 || y < vis[1] - 20 || y > vis[3] + 20) continue; ctx.strokeStyle = night > .5 ? '#cfd6e8' : '#fff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 6, y - f); ctx.quadraticCurveTo(x - 2, y - 3, x, y); ctx.quadraticCurveTo(x + 2, y - 3, x + 6, y - f); ctx.stroke(); } });
    en.planes.forEach(function (p) { if (p.wait > 0) return; var s = scr(E.rot, p.x, p.y), x = s[0], y = s[1] - 210; if (x < vis[0] - 80 || x > vis[2] + 80 || y < vis[1] - 80 || y > vis[3] + 80) return; var ang = Math.atan2(scr(E.rot, p.x + p.vx, p.y + p.vy)[1] - s[1], scr(E.rot, p.x + p.vx, p.y + p.vy)[0] - s[0]); ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = '#F4F6FA'; ctx.strokeStyle = 'rgba(40,28,60,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, 0, 18, 4, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-9, -11); ctx.lineTo(-4, -11); ctx.lineTo(5, 0); ctx.lineTo(-4, 11); ctx.lineTo(-9, 11); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#E9573F'; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-20, -6); ctx.lineTo(-14, -1); ctx.fill(); ctx.restore(); ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.beginPath(); ctx.ellipse(x + 20, s[1] + 8, 16, 4, 0, 0, TAU); ctx.fill(); });
  };
  /* ───── đèn laser lấp lánh trên các toà nhà cao tầng: quét khắp khu vực vào ban đêm ───── */
  var LASERC = [[125, 249, 255], [255, 92, 244], [124, 255, 138], [255, 209, 102], [150, 130, 255], [255, 120, 120]];
  P.drawLasers = function (ctx, night) {
    var E = this, list = E.sb; if (!E.fx.lasers || !list || night < .22) return;
    var maxN = E.quality >= 2 ? (E.mobile ? 8 : 18) : E.quality === 1 ? 6 : 0; if (!maxN) return;
    var z = E.cam.z, cw = E.cw, ch = E.ch, vis = E.visBox(), t = E.t, srcs = [], i, e;
    for (i = 0; i < list.length; i++) {
      e = list[i]; if (e.site || !e.sp || !e.sp.hpx || e.sp.hpx < 260) continue;
      var ax = e.sx + (e.rw - e.rh) / 2 * HW, gy = e.sy + (e.rw + e.rh) / 2 * HH; if (ax < vis[0] - 300 || ax > vis[2] + 300 || gy < vis[1] - 100 || gy - e.sp.hpx > vis[3] + 300) continue;
      srcs.push({ ax: ax, gy: gy, ty: gy - e.sp.hpx, i: e.b.i, d: Math.abs(ax - E.cam.x) + Math.abs(gy - E.cam.y) });
    }
    if (!srcs.length) return; srcs.sort(function (a, b) { return a.d - b.d; }); if (srcs.length > maxN) srcs.length = maxN;
    ctx.save(); ctx.setTransform(E.dpr * z, 0, 0, E.dpr * z, E.dpr * (cw / 2 - E.cam.x * z), E.dpr * (ch / 2 - E.cam.y * z)); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    var lw = Math.min(6, 1.5 / z), a0 = Math.min(1, night * 1.2);
    srcs.forEach(function (q) {
      var col = LASERC[q.i % LASERC.length], rgb = col[0] + ',' + col[1] + ',' + col[2], k, dir = q.i % 2 ? 1 : -1, sp = .55 + (q.i % 3) * .16, LEN = 300 + (q.i % 4) * 50, SW = 120 + (q.i % 3) * 25;
      // ĐÈN PHA: các tia phóng LÊN TRỜI từ đỉnh tháp, xoay vòng như đèn hải đăng
      for (k = 0; k < 3; k++) {
        var ang = t * sp * dir + k * 2.094 + q.i, ex = q.ax + Math.cos(ang) * SW, ey = q.ty - LEN + Math.sin(ang) * SW * .35, dx = ex - q.ax, dy = ey - q.ty, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, wb = 2.2, wt = 15 + (q.i % 3) * 4, depth = .5 + .5 * Math.sin(ang);
        var gr = ctx.createLinearGradient(q.ax, q.ty, ex, ey);
        gr.addColorStop(0, 'rgba(' + rgb + ',' + (.85 * a0) + ')'); gr.addColorStop(.55, 'rgba(' + rgb + ',' + (.3 * a0) + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
        ctx.fillStyle = gr; ctx.globalAlpha = .55 + .35 * depth; ctx.beginPath(); ctx.moveTo(q.ax - nx * wb, q.ty - ny * wb); ctx.lineTo(ex - nx * wt, ey - ny * wt); ctx.lineTo(ex + nx * wt, ey + ny * wt); ctx.lineTo(q.ax + nx * wb, q.ty + ny * wb); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = gr; ctx.lineWidth = Math.max(1, lw); ctx.globalAlpha = .9; ctx.beginPath(); ctx.moveTo(q.ax, q.ty); ctx.lineTo(ex, ey); ctx.stroke();
      }
      // ngôi sao nhấp nháy trên đỉnh tháp
      var pu = .55 + .45 * Math.sin(t * 5 + q.i * 1.7), rr = (4 + 5 * pu) * Math.min(2.2, 1 / Math.sqrt(z + .2)), rg2 = ctx.createRadialGradient(q.ax, q.ty, 0, q.ax, q.ty, rr * 2.2);
      rg2.addColorStop(0, 'rgba(255,255,255,.95)'); rg2.addColorStop(.35, 'rgba(' + rgb + ',.7)'); rg2.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.globalAlpha = a0; ctx.fillStyle = rg2; ctx.beginPath(); ctx.arc(q.ax, q.ty, rr * 2.2, 0, TAU); ctx.fill();
    });
    ctx.restore();
  };

  /* ───── HIỆU ỨNG LUNG LINH (màn hình): ban ngày — cánh hoa, tia nắng, cầu vồng; ban đêm — sao, đom đóm, sao băng, pháo hoa, đèn trời, cực quang ───── */
  var MRND = function (n, s) { var x = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  P.drawMagic = function (ctx, night) {
    var E = this; if (!E.fx.magic || E.quality < 1) return;
    var cw = E.cw, ch = E.ch, t = E.t, w = E.weather, q = (E.quality >= 2 && !E.mobile) ? 1 : .45, i, k, a, x, y, ph, idx;
    ctx.save();
    var dry = w !== 'rain' && w !== 'snow';
    if (night < .35 && dry) {
      // cánh hoa & lá bay — đổi theo mùa: xuân hoa anh đào · hè lá xanh nhẹ · thu lá đỏ cam rơi nhiều · đông bông tuyết
      var ss = E.season(), np = Math.round((ss === 'autumn' ? 40 : ss === 'summer' ? 12 : ss === 'winter' ? 46 : 26) * q), cols = ss === 'autumn' ? ['#E58A3C', '#C9503C', '#F2B01B', '#8A5A33'] : ss === 'summer' ? ['#9FD98A', '#7BC96B', '#FFD27A', '#fff'] : ss === 'winter' ? ['#fff', '#EAF4FF', '#fff', '#D6E8FA'] : ['#FFB7CE', '#fff', '#FFC4D8', '#FFD27A'];
      for (i = 0; i < np; i++) {
        var sp2 = ss === 'winter' ? .5 : 1; x = ((MRND(i, 5) * cw + t * (12 + MRND(i, 6) * 16) * sp2) % (cw + 60)) - 30; y = ((MRND(i, 7) * ch + t * (16 + MRND(i, 8) * 14) * (ss === 'winter' ? .8 : 1)) % (ch + 60)) - 30; x += Math.sin(t * 1.3 + i) * (ss === 'winter' ? 16 : 10);
        ctx.globalAlpha = .85 * (1 - night * 2); ctx.fillStyle = cols[i % 4]; ctx.save(); ctx.translate(x, y); ctx.rotate(t * .8 + i);
        ctx.beginPath(); if (ss === 'winter') ctx.arc(0, 0, 1.8 + MRND(i, 9) * 1.8, 0, TAU); else if (ss === 'autumn') { ctx.moveTo(-5.5, 0); ctx.quadraticCurveTo(0, -4.2, 5.5, 0); ctx.quadraticCurveTo(0, 4.2, -5.5, 0); } else ctx.ellipse(0, 0, 4.4, 2.2, 0, 0, TAU); ctx.fill(); ctx.restore();
      }
      // tia nắng
      var hr = E.hour(); if (hr >= 7.5 && hr <= 16.5 && w === 'clear') {
        ctx.globalCompositeOperation = 'screen'; for (k = 0; k < 3; k++) {
          var bx = cw * (.18 + k * .3) + Math.sin(t * .15 + k) * 30, gr = ctx.createLinearGradient(bx, 0, bx + cw * .22, ch * .8); gr.addColorStop(0, 'rgba(255,240,190,.17)'); gr.addColorStop(1, 'rgba(255,240,190,0)');
          ctx.globalAlpha = .55 + .25 * Math.sin(t * .4 + k * 2); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx + 46, 0); ctx.lineTo(bx + cw * .26 + 46, ch * .85); ctx.lineTo(bx + cw * .2, ch * .85); ctx.closePath(); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      // cầu vồng khi trời nhiều mây
      if (w === 'cloud') {
        var rc = ['#E9573F', '#F28B2B', '#FFD84A', '#6BCB6F', '#4F9CFF', '#B77CFF']; ctx.globalAlpha = .22 * (1 - night * 2); ctx.lineWidth = 6;
        for (k = 0; k < 6; k++) { ctx.strokeStyle = rc[k]; ctx.beginPath(); ctx.arc(cw * .72, ch * .86, Math.min(cw, ch) * .56 - k * 6, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); }
      }
    }
    if (w === 'rain') {   // gợn nước khi mưa: các vòng tròn lan rộng trên mặt đất
      var nr = Math.round(18 * q); ctx.lineWidth = 1.2;
      for (i = 0; i < nr; i++) { var cy2 = t * .9 + MRND(i, 91), cyc = Math.floor(cy2), pr = cy2 - cyc, rx = 3 + pr * 15; x = MRND(i + cyc * 7, 92) * cw; y = ch * (.35 + MRND(i + cyc * 5, 93) * .62); ctx.globalAlpha = (1 - pr) * .55 * (1 - night * .4); ctx.strokeStyle = '#EAF4FF'; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * .42, 0, 0, TAU); ctx.stroke(); }
    }
    if (night >= .25 && dry) {
      var a0 = Math.min(1, (night - .2) * 1.6);
      ctx.globalCompositeOperation = 'lighter';
      // sao lấp lánh
      if (night > .5) { var ns = Math.round(50 * q); for (i = 0; i < ns; i++) { x = MRND(i, 21) * cw; y = MRND(i, 22) * ch * .4; ctx.globalAlpha = a0 * (.25 + .6 * Math.abs(Math.sin(t * (.8 + MRND(i, 23)) + i))); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 1.8, 1.8); } }
      // cực quang
      if (night > .55 && w === 'clear' && E.quality >= 2) {
        var cc = [[60, 255, 180], [90, 200, 255], [170, 120, 255]];
        for (k = 0; k < 3; k++) {
          var gr2 = ctx.createLinearGradient(0, 0, 0, ch * .36), rgb = cc[k].join(','); gr2.addColorStop(0, 'rgba(' + rgb + ',0)'); gr2.addColorStop(.5, 'rgba(' + rgb + ',.16)'); gr2.addColorStop(1, 'rgba(' + rgb + ',0)');
          ctx.globalAlpha = (night - .5) * 1.3 * (.6 + .4 * Math.sin(t * .35 + k * 2)); ctx.fillStyle = gr2; ctx.beginPath(); ctx.moveTo(0, 0);
          for (x = 0; x <= cw; x += 28) ctx.lineTo(x, ch * (.1 + k * .05) + Math.sin(x * .006 + t * .3 + k * 1.7) * ch * .05 + Math.sin(x * .017 - t * .5) * ch * .015);
          ctx.lineTo(cw, ch * .02); ctx.closePath(); ctx.fill();
        }
      }
      // đom đóm
      var nf = Math.round(38 * q);
      for (i = 0; i < nf; i++) {
        x = MRND(i, 31) * cw + Math.sin(t * .6 + i * 3) * 22; y = ch * (.4 + MRND(i, 32) * .6) + Math.cos(t * .5 + i * 5) * 16; a = .15 + .85 * Math.max(0, Math.sin(t * 1.7 + i * 2.3));
        var gf = ctx.createRadialGradient(x, y, 0, x, y, 9); gf.addColorStop(0, 'rgba(210,255,120,' + (.95 * a0) + ')'); gf.addColorStop(1, 'rgba(210,255,120,0)'); ctx.globalAlpha = a; ctx.fillStyle = gf; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fill();
      }
      // đèn trời bay lên
      var nl = Math.round(9 * q);
      for (i = 0; i < nl; i++) {
        x = MRND(i, 41) * cw + Math.sin(t * .5 + i * 2) * 16; y = ch * (1.08 - (((t * .014) + MRND(i, 42)) % 1) * 1.25);
        var gl = ctx.createRadialGradient(x, y, 0, x, y, 20); gl.addColorStop(0, 'rgba(255,190,90,.65)'); gl.addColorStop(1, 'rgba(255,150,60,0)'); ctx.globalAlpha = a0; ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, 20, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,214,130,.95)'; ctx.fillRect(x - 3, y - 4, 6, 8);
      }
      // sao băng
      var cyc = t / 9; idx = Math.floor(cyc); ph = (cyc - idx) * 9;
      if (ph < 1 && night > .5) {
        var sx0 = cw * (.3 + .6 * MRND(idx, 51)), sy0 = ch * (.04 + .2 * MRND(idx, 52)), sx = sx0 - ph * 260, sy = sy0 + ph * 130, gs = ctx.createLinearGradient(sx, sy, sx + 90, sy - 45);
        gs.addColorStop(0, 'rgba(255,255,255,.95)'); gs.addColorStop(1, 'rgba(255,255,255,0)'); ctx.globalAlpha = a0 * (1 - ph); ctx.strokeStyle = gs; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 90, sy - 45); ctx.stroke();
      }
      // pháo hoa
      var nfw = E.quality >= 2 && !E.mobile ? 3 : 2;
      for (k = 0; k < nfw; k++) {
        var per = 8 + k * 1.9, c2 = (t + k * 3.1) / per; idx = Math.floor(c2); ph = (c2 - idx) * per;
        var fx0 = cw * (.12 + .76 * MRND(idx, 60 + k)), fy0 = ch * (.1 + .3 * MRND(idx, 70 + k)), hue = Math.floor(MRND(idx, 80 + k) * 360);
        if (ph < .7) { var ry = ch * .75 + (fy0 - ch * .75) * (ph / .7); ctx.globalAlpha = a0; ctx.fillStyle = '#FFE9A0'; ctx.fillRect(fx0 - 1, ry, 2, 8); }
        else if (ph < 3) {
          var pb = ph - .7, nsp = 26, life = 2.3;
          for (i = 0; i < nsp; i++) {
            var an = i * TAU / nsp + MRND(idx, i) * .3, sp = 55 + MRND(idx + 1, i) * 36, px = fx0 + Math.cos(an) * sp * pb * (1 - pb / (life * 2.2)), py = fy0 + Math.sin(an) * sp * pb * (1 - pb / (life * 2.2)) + 26 * pb * pb;
            ctx.globalAlpha = a0 * Math.max(0, 1 - pb / life); ctx.fillStyle = 'hsl(' + ((hue + i * 5) % 360) + ',100%,68%)'; ctx.beginPath(); ctx.arc(px, py, 2.1, 0, TAU); ctx.fill();
          }
        }
      }
    }
    ctx.restore();
  };
  P.drawAtmosphere = function (ctx, night) {
    var E = this, cw = E.cw, ch = E.ch, w = E.weather;
    // ánh sáng đèn ban đêm
    if (night > .02 && E.glowList) {
      var z = E.cam.z; ctx.save(); ctx.globalCompositeOperation = 'multiply'; var k = night, fr = 255 - Math.round(84 * k), fg = 255 - Math.round(70 * k), fb = 255 - Math.round(26 * k); ctx.fillStyle = 'rgb(' + fr + ',' + fg + ',' + fb + ')'; ctx.fillRect(0, 0, cw, ch); ctx.restore();
      ctx.save(); ctx.setTransform(E.dpr * z, 0, 0, E.dpr * z, E.dpr * (cw / 2 - E.cam.x * z), E.dpr * (ch / 2 - E.cam.y * z)); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, night * 1.6);
      var gmax = E.quality >= 2 ? 1e9 : E.quality === 1 ? 140 : 0, gcount = 0;
      if (gmax) {
        // vẽ đèn lên một lớp riêng (nửa độ phân giải) theo đúng thứ tự xa → gần, nhà nào đứng trước sẽ xoá phần đèn bị nó che
        var lc = E.lightCv || (E.lightCv = document.createElement('canvas')), lw = Math.max(1, ctx.canvas.width >> 1), lh = Math.max(1, ctx.canvas.height >> 1);
        if (lc.width !== lw || lc.height !== lh) { lc.width = lw; lc.height = lh; }
        var g2 = lc.getContext('2d'), k2 = E.dpr / 2; g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'source-over'; g2.clearRect(0, 0, lw, lh); g2.setTransform(k2 * z, 0, 0, k2 * z, k2 * (cw / 2 - E.cam.x * z), k2 * (ch / 2 - E.cam.y * z));
        E.glowList.forEach(function (q) {
          var v = q[2];
          if (v && v.mask) { g2.globalCompositeOperation = 'destination-out'; g2.drawImage(v.mask, q[0], q[1], v.w, v.h); return; }
          if (++gcount > gmax) return; g2.globalCompositeOperation = 'lighter';
          if (v && v.glow) { g2.drawImage(v.glow, q[0], q[1], v.w, v.h); if (v.hpx > 110) g2.drawImage(v.glow, q[0], q[1], v.w, v.h); }
          else { var g = g2.createRadialGradient(q[0], q[1], 0, q[0], q[1], v); g.addColorStop(0, 'rgba(255,225,140,.9)'); g.addColorStop(1, 'rgba(255,225,140,0)'); g2.fillStyle = g; g2.beginPath(); g2.arc(q[0], q[1], v, 0, TAU); g2.fill(); }
        });
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(lc, 0, 0, ctx.canvas.width, ctx.canvas.height);
      }
      ctx.restore();
      E.drawLasers(ctx, night);
    } else { var h = E.hour(); if (h >= 17 && h < 18.5) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; var gv = (h - 17) / 1.5; ctx.fillStyle = 'rgb(255,' + (255 - Math.round(40 * gv)) + ',' + (255 - Math.round(90 * gv)) + ')'; ctx.fillRect(0, 0, cw, ch); ctx.restore(); } }
    if (w === 'rain' || w === 'snow') {
      ctx.save(); if (w === 'rain') { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(200,210,225)'; ctx.fillRect(0, 0, cw, ch); ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = 'rgba(210,225,255,.65)'; ctx.lineWidth = 1.1; ctx.beginPath(); E.rain.forEach(function (r) { var x = r.x * cw, y = r.y * ch; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 11); }); ctx.stroke(); }
      else { ctx.fillStyle = 'rgba(255,255,255,.9)'; E.rain.forEach(function (r) { ctx.beginPath(); ctx.arc(r.x * cw, r.y * ch, 1.6 + r.v * 1.2, 0, TAU); ctx.fill(); }); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(170,190,220,.12)'; ctx.fillRect(0, 0, cw, ch); }
      ctx.restore();
    } else if (w === 'cloud') { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(225,230,238)'; ctx.fillRect(0, 0, cw, ch); ctx.restore(); }
    E.drawMagic(ctx, night);
  };

  /* ───── mini-map ───── */
  P.drawMini = function () {
    var E = this, m = E.mini, c = m.getContext('2d'), w = m.width, h = m.height, sx = w / W, sy = h / H, i, x, y;
    var key = E.roadCount + ':' + E.open_key + ':' + w; if (!E.miniBase || E.miniBase.key !== key) {
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var b = cv.getContext('2d'); b.fillStyle = '#4AA8DD'; b.fillRect(0, 0, w, h);
      for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = y * W + x; var t = C.TERR[i], col = t === 1 ? null : t === 2 ? '#F3E0AE' : t === 3 ? '#9AA3AE' : t === 4 ? '#4E9E4E' : t === 5 ? '#6B7280' : (C.ROAD[i] || E.roadsX[i]) ? '#6A7280' : '#92D56A'; if (col) { b.fillStyle = col; b.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy)); } }
      E.miniBase = { key: key, cv: cv };
    }
    c.clearRect(0, 0, w, h); c.drawImage(E.miniBase.cv, 0, 0);
    E.bs.forEach(function (b) { var it = C.BY[b.k]; c.fillStyle = b.lv === 0 ? '#C9A872' : it.cat === 'home' ? '#E9573F' : it.cat === 'shop' ? '#4F80BA' : it.cat === 'park' || it.cat === 'deco' ? '#2E9E7F' : '#F2C21B'; c.fillRect(b.x * sx, b.y * sy, Math.max(1.6, it.w * sx), Math.max(1.6, it.h * sy)); });
    C.DISTRICTS.forEach(function (d) { d.rects.forEach(function (r) { if (!E.open[d.id]) { c.fillStyle = 'rgba(38,52,86,.58)'; c.fillRect(r[0] * sx, r[1] * sy, r[2] * sx, r[3] * sy); } c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.strokeRect(r[0] * sx, r[1] * sy, r[2] * sx, r[3] * sy); }); });
    // vùng đang xem
    var pts = [[0, 0], [E.cw, 0], [E.cw, E.ch], [0, E.ch]].map(function (p) { var b = E.toBase(p[0], p[1]), q = E.baseToWorld(b[0], b[1]); return [q[0] * sx, q[1] * sy]; });
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); pts.forEach(function (p, k) { k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.stroke();
  };

  root.EWTCityEngine = Engine;
})(typeof window !== 'undefined' ? window : this);

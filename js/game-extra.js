/* ✨ Bảng tính năng chung cho EWT City & EWT Garden. Dùng: <script src="js/game-extra.js" data-game="city|garden"></script>
   City: cư dân nhờ giúp · sổ sưu tầm · tour tham quan. Garden: đơn hàng của làng · sổ sưu tầm · xếp hạng lớp · bưu thiếp. */
(function () {
  'use strict';
  var GAME = (document.currentScript && document.currentScript.getAttribute('data-game')) || 'city', CITY = GAME === 'city';
  var D = null, tab = 'req', earned = false, panel = null, filter = '', page = 60;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function api(url, body) { return fetch(url, { method: body ? 'POST' : 'GET', credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || 'Lỗi kết nối'); return d; }); }); }
  function say(t) { if (!('speechSynthesis' in window)) return; try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = .9; speechSynthesis.speak(u); } catch (e) {} }

  var css = document.createElement('style');
  css.textContent = '#gx-fab{position:fixed;right:12px;bottom:' + (CITY ? 168 : 150) + 'px;z-index:60;width:54px;height:54px;border-radius:50%;border:3px solid #fff;background:linear-gradient(135deg,#ffb703,#fb5607);color:#fff;font-size:24px;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.35)}' +
    '#gx-fab b{position:absolute;top:-6px;right:-6px;background:#e11d48;border-radius:99px;font:700 11px system-ui;padding:2px 6px;display:none}' +
    '.gx-bg{position:fixed;inset:0;z-index:3500;background:rgba(12,10,35,.6);display:flex;align-items:flex-end;justify-content:center}' +
    '.gx-box{width:min(680px,100%);max-height:86vh;display:flex;flex-direction:column;background:#fffaf0;color:#2d2a3e;border-radius:24px 24px 0 0;overflow:hidden;box-shadow:0 -10px 40px rgba(0,0,0,.35);font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
    '@media(min-width:700px){.gx-bg{align-items:center}.gx-box{border-radius:24px}}' +
    '.gx-top{background:linear-gradient(135deg,#3a0ca3,#7209b7 60%,#f72585);color:#fff;padding:14px 16px}.gx-top h3{margin:0 0 10px;font-size:18px;display:flex;justify-content:space-between;gap:8px}' +
    '.gx-x{background:rgba(255,255,255,.2);border:0;color:#fff;border-radius:50%;width:30px;height:30px;cursor:pointer;font-size:15px;flex:none}' +
    '.gx-tabs{display:flex;gap:6px;overflow-x:auto}.gx-tabs button{flex:none;border:0;border-radius:99px;padding:7px 13px;font:600 12.5px inherit;background:rgba(255,255,255,.18);color:#fff;cursor:pointer}.gx-tabs button.on{background:#fff;color:#3a0ca3}' +
    '.gx-body{padding:14px 16px 22px;overflow:auto}.gx-card{background:#fff;border:1px solid #eadfcb;border-radius:16px;padding:13px 14px;margin-bottom:11px;box-shadow:0 3px 10px rgba(80,50,10,.07)}' +
    '.gx-btn{border:0;border-radius:11px;padding:8px 14px;font:700 13px inherit;color:#fff;background:linear-gradient(135deg,#06a77d,#118ab2);cursor:pointer}.gx-btn:disabled{background:#cbc5b8;cursor:default}.gx-btn.line{background:#f1ecff;color:#3a0ca3}' +
    '.gx-bar{height:9px;background:#eee6d6;border-radius:99px;overflow:hidden;margin:7px 0}.gx-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffb703,#fb5607)}' +
    '.gx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}.gx-word{border:1px solid #eadfcb;border-radius:12px;background:#fff;padding:9px 8px;text-align:center;cursor:pointer;font:inherit;color:inherit}.gx-word b{display:block;font-size:13.5px;text-transform:capitalize}.gx-word span{font-size:11.5px;color:#7a7488}' +
    '.gx-marks{display:flex;gap:8px;overflow-x:auto;margin-bottom:10px;padding-bottom:4px}.gx-marks>div{flex:none;text-align:center;font-size:12px;background:#fff;border:1px solid #eadfcb;border-radius:12px;padding:8px 10px;min-width:92px}' +
    '.gx-sel{padding:8px;border-radius:10px;border:1px solid #d9cfba;font:inherit;background:#fff;color:inherit}' +
    '.gx-cap{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:3400;background:rgba(20,16,50,.9);color:#fff;border-radius:18px;padding:12px 18px;text-align:center;width:min(440px,92vw);font-family:system-ui}.gx-cap b{font-size:19px;display:block}.gx-cap button{margin:8px 4px 0;border:0;border-radius:9px;padding:6px 12px;font:700 12.5px system-ui;cursor:pointer}';
  document.head.appendChild(css);

  var fab = document.createElement('button'); fab.id = 'gx-fab'; fab.type = 'button'; fab.title = CITY ? 'Cư dân nhờ giúp, sổ sưu tầm, tour' : 'Đơn hàng, sổ sưu tầm, xếp hạng, bưu thiếp'; fab.setAttribute('aria-label', fab.title); fab.innerHTML = '✨<b></b>';
  document.body.appendChild(fab); fab.onclick = open;
  function badge() { if (!D) return; var n = D.requests.filter(function (q) { return !q.done && q.have >= q.need; }).length + D.album.marks.filter(function (m) { return m.ready; }).length, b = fab.querySelector('b'); b.textContent = n; b.style.display = n ? 'block' : 'none'; }
  function load() { return api('/api/games/' + GAME + '/extra').then(function (d) { D = d; badge(); return d; }); }
  setTimeout(function () { load().catch(function () {}); }, 3500);

  function close() { if (panel) panel.remove(); panel = null; if (earned) location.reload(); }   // tải lại để số xu trong game cập nhật
  function open() {
    if (panel) return; panel = document.createElement('div'); panel.className = 'gx-bg';
    var tabs = CITY ? [['req', '💬 Cư dân nhờ'], ['album', '📖 Sổ sưu tầm'], ['tour', '🎬 Tour']] : [['req', '📮 Đơn hàng'], ['album', '📖 Sổ sưu tầm'], ['rank', '🏆 Lớp em'], ['card', '📸 Bưu thiếp']];
    panel.innerHTML = '<div class="gx-box"><div class="gx-top"><h3><span>✨ ' + (CITY ? 'Trung tâm thành phố' : 'Chợ làng trong vườn') + '</span><button class="gx-x" aria-label="Đóng">✕</button></h3><div class="gx-tabs">' + tabs.map(function (t) { return '<button type="button" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div></div><div class="gx-body">Đang tải…</div></div>';
    document.body.appendChild(panel);
    panel.addEventListener('click', function (e) { if (e.target === panel || e.target.closest('.gx-x')) return close(); var t = e.target.closest('[data-t]'); if (t) { tab = t.getAttribute('data-t'); draw(); } });
    load().then(draw).catch(function (e) { body().textContent = e.message; });
  }
  function body() { return panel.querySelector('.gx-body'); }
  function draw() {
    if (!panel || !D) return;
    Array.prototype.forEach.call(panel.querySelectorAll('[data-t]'), function (b) { b.classList.toggle('on', b.getAttribute('data-t') === tab); });
    ({ req: drawReq, album: drawAlbum, tour: drawTour, rank: drawRank, card: drawCard })[tab]();
  }
  function claim(data, btn) {
    btn.disabled = true;
    api('/api/games/' + GAME + '/extra/claim', data).then(function (d) { D = d; earned = true; badge(); draw(); var n = document.createElement('div'); n.className = 'gx-card'; n.innerHTML = '🎉 Bạn nhận được <b>+' + d.reward + ' xu</b>!'; body().insertBefore(n, body().firstChild); body().scrollTop = 0; }).catch(function (e) { btn.disabled = false; alert(e.message); });
  }

  function drawReq() {
    var b = body();
    b.innerHTML = '<p style="margin:0 0 10px;font-size:13px">Đọc lời nhờ bằng tiếng Anh, ' + (CITY ? 'xây thêm đúng công trình' : 'trồng đủ số cây (tính cây trồng từ lúc nhận đơn)') + ' rồi nhận xu. Mỗi ngày có 3 việc mới.</p>' + (D.requests.length ? D.requests.map(function (q) {
      var ready = !q.done && q.have >= q.need;
      return '<div class="gx-card"><div style="font-weight:700;margin-bottom:4px">' + esc(q.npc) + '</div><div style="font-size:15.5px;line-height:1.5">“' + esc(q.en) + '” <button class="gx-btn line" style="padding:3px 9px" data-say="' + esc(q.en) + '">🔊</button></div><details style="font-size:12.5px;color:#7a7488;margin-top:4px"><summary>Xem nghĩa tiếng Việt</summary>' + esc(q.vi) + (q.word ? '<br><b>' + esc(q.word.en) + '</b> = ' + esc(q.word.vi) : '') + '</details><div class="gx-bar"><i style="width:' + (q.done ? 100 : q.have * 100 / q.need) + '%"></i></div><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><small>' + (q.done ? '✅ Đã xong' : q.have + '/' + q.need) + ' · thưởng ' + q.reward + ' xu</small><button class="gx-btn" data-claim="' + q.i + '"' + (ready ? '' : ' disabled') + '>' + (q.done ? 'Đã nhận' : 'Nhận thưởng') + '</button></div></div>';
    }).join('') : '<div class="gx-card">Hôm nay chưa có việc nào. Mở khoá thêm đồ rồi quay lại nhé.</div>');
    bindCommon(b);
  }
  function bindCommon(b) {
    Array.prototype.forEach.call(b.querySelectorAll('[data-say]'), function (x) { x.onclick = function () { say(x.getAttribute('data-say')); }; });
    Array.prototype.forEach.call(b.querySelectorAll('[data-claim]'), function (x) { x.onclick = function () { claim({ request: +x.getAttribute('data-claim') }, x); }; });
    Array.prototype.forEach.call(b.querySelectorAll('[data-mark]'), function (x) { x.onclick = function () { claim({ mark: +x.getAttribute('data-mark') }, x); }; });
  }
  function drawAlbum() {
    var a = D.album, b = body(), groups = {}; a.items.forEach(function (i) { groups[i.g] = (groups[i.g] || 0) + 1; });
    var list = a.items.filter(function (i) { return !filter || i.g === filter; });
    b.innerHTML = '<b>Đã sưu tầm ' + a.count + ' / ' + a.total + '</b><div class="gx-bar"><i style="width:' + Math.min(100, a.count * 100 / a.total) + '%"></i></div><div class="gx-marks">' + a.marks.map(function (m) { return '<div><div style="font-size:20px">' + (m.claimed ? '✅' : m.ready ? '🎁' : '🔒') + '</div><b>' + m.n + ' món</b><br>+' + m.reward + ' xu' + (m.ready ? '<br><button class="gx-btn" style="margin-top:4px;padding:4px 10px" data-mark="' + m.n + '">Nhận</button>' : '') + '</div>'; }).join('') + '</div>' +
      '<select class="gx-sel" id="gx-f"><option value="">Tất cả nhóm</option>' + Object.keys(groups).map(function (g) { return '<option value="' + g + '"' + (g === filter ? ' selected' : '') + '>' + esc(a.groups[g] || g) + ' (' + groups[g] + ')</option>'; }).join('') + '</select> <small>Chạm vào ô để nghe phát âm.</small><div class="gx-grid" style="margin-top:10px">' +
      list.slice(0, page).map(function (i) { return '<button type="button" class="gx-word" data-say="' + esc(i.en) + '"><b>' + esc(i.en) + '</b><span>' + esc(i.vi) + '</span></button>'; }).join('') + '</div>' + (list.length > page ? '<div style="text-align:center;margin-top:10px"><button class="gx-btn line" id="gx-more">Xem thêm</button></div>' : '') + (a.count ? '' : '<div class="gx-card">Sổ còn trống. ' + (CITY ? 'Xây công trình' : 'Trồng cây, nuôi thú') + ' để ghi từ mới vào sổ.</div>');
    bindCommon(b);
    b.querySelector('#gx-f').onchange = function () { filter = this.value; page = 60; drawAlbum(); };
    if (b.querySelector('#gx-more')) b.querySelector('#gx-more').onclick = function () { page += 120; drawAlbum(); };
  }

  /* ───── City: tour tham quan ───── */
  function drawTour() {
    var b = body(); b.innerHTML = '<div class="gx-card"><b>🎬 Tour thành phố của bạn</b><p style="font-size:13.5px">Máy quay lần lượt bay tới các công trình nổi bật, đọc tên tiếng Anh của từng nơi.</p><button class="gx-btn" id="gx-go">▶ Bắt đầu tour</button></div>';
    b.querySelector('#gx-go').onclick = tour;
  }
  function tour() {
    var E = window.__ENG, C = window.EWTCityData; if (!E || !C) return alert('Bản đồ chưa tải xong, thử lại nhé.');
    var seen = {}, stops = (E.bs || []).filter(function (x) { return C.BY[x.k] && C.BY[x.k].cat !== 'flower'; }).sort(function (p, q) { return C.BY[q.k].cost - C.BY[p.k].cost; }).filter(function (x) { if (seen[x.k]) return false; seen[x.k] = 1; return true; }).slice(0, 10);
    if (!stops.length) return alert('Hãy xây vài công trình trước rồi đi tour nhé!');
    var keep = earned; earned = false; close(); earned = keep;
    var cap = document.createElement('div'), i = -1, t = null; cap.className = 'gx-cap'; document.body.appendChild(cap); fab.style.display = 'none';
    function end() { clearTimeout(t); cap.remove(); fab.style.display = ''; }
    function next() {
      clearTimeout(t); i++; if (i >= stops.length) return end();
      var s = stops[i], it = C.BY[s.k]; E.focusTile(s.x + it.w / 2, s.y + it.h / 2, 1.2);
      cap.innerHTML = '<small>' + (i + 1) + ' / ' + stops.length + '</small><b>' + esc(it.en) + '</b><span>' + esc(it.vi) + (it.desc ? ' · ' + esc(it.desc) : '') + '</span><br><button data-a="say">🔊 Nghe</button><button data-a="next">Tiếp ▶</button><button data-a="end">Dừng</button>';
      cap.querySelector('[data-a=say]').onclick = function () { say(it.en); }; cap.querySelector('[data-a=next]').onclick = next; cap.querySelector('[data-a=end]').onclick = end;
      say(it.en); t = setTimeout(next, 5500);
    }
    next();
  }

  /* ───── Garden: xếp hạng & bưu thiếp ───── */
  function drawRank(cls) {
    var b = body(); b.innerHTML = 'Đang tải…';
    api('/api/games/garden/rank' + (cls ? '?class=' + cls : '')).then(function (r) {
      if (tab !== 'rank') return;
      if (!r.classes.length) { b.innerHTML = '<div class="gx-card">Bạn chưa ở lớp nào. Vào lớp (trong Hồ sơ) để thi đua vườn đẹp nhé.</div>'; return; }
      b.innerHTML = '<select class="gx-sel" id="gx-c">' + r.classes.map(function (c) { return '<option value="' + c.id + '"' + (c.id === r.current ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select><div style="margin-top:10px">' + r.rows.map(function (x, i) { return '<div class="gx-card" style="display:flex;gap:10px;align-items:center;' + (x.me ? 'border:2px solid #fb5607' : '') + '"><div style="font-size:22px;width:36px;text-align:center">' + (['🥇', '🥈', '🥉'][i] || i + 1) + '</div><div style="flex:1;min-width:0"><b>' + esc(x.name) + '</b><br><small>' + x.plants + ' món · ' + x.zones + ' khu</small></div><b>✨ ' + x.beauty + '</b></div>'; }).join('') + '</div>';
      b.querySelector('#gx-c').onchange = function () { drawRank(this.value); };
    }).catch(function (e) { b.textContent = e.message; });
  }
  function postcard() {
    var cv = document.getElementById('gscene'), V = window.EWTGardenIsoView, lawn = document.getElementById('lawn'), size = /(\d+)×(\d+)/.exec((document.getElementById('zsize') || {}).textContent || '');
    if (!cv || !V || !size || !cv.width) return null;
    var ts = parseFloat(getComputedStyle(lawn).getPropertyValue('--ts')), cols = +size[1], rows = +size[2], g = V.geom(cols, rows, ts), W = 1200, pad = 40, sc = (W - pad * 2) / g.W, H = Math.round(g.H * sc + 190);
    var o = document.createElement('canvas'); o.width = W; o.height = H; var x = o.getContext('2d');
    var sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#8ed1fc'); sky.addColorStop(1, '#fff1c9'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    x.save(); x.translate(pad, 110); x.scale(sc, sc);
    var p = [V.pt(g, 0, 0), V.pt(g, cols, 0), V.pt(g, cols, rows), V.pt(g, 0, rows)]; x.beginPath(); p.forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); x.closePath(); x.fillStyle = '#8fd065'; x.fill(); x.lineWidth = ts * .12; x.strokeStyle = '#b98a4e'; x.stroke();
    x.drawImage(cv, 0, 0, g.W, g.H); x.restore();
    var name = ((document.querySelector('.gd-gname') || {}).textContent || 'My Garden').trim(), zone = ((document.querySelector('.gd-zname, #zname') || {}).textContent || '').trim();
    x.fillStyle = '#2d2a3e'; x.textAlign = 'center'; x.font = '800 46px system-ui'; x.fillText('Greetings from my garden!', W / 2, 62); x.font = '600 24px system-ui'; x.fillText((name + (zone ? ' · ' + zone : '')).slice(0, 70), W / 2, 98);
    x.font = '600 22px system-ui'; x.fillStyle = '#5b5470'; x.fillText('engwithtom.online · ' + new Date().toLocaleDateString('en-GB'), W / 2, H - 28);
    return o;
  }
  function drawCard() {
    var b = body(), o = null; try { o = postcard(); } catch (e) { o = null; }
    if (!o) { b.innerHTML = '<div class="gx-card">Hãy mở một khu vườn và bật chế độ <b>🧊 2.5D</b> rồi chụp bưu thiếp nhé.</div>'; return; }
    var url = o.toDataURL('image/png');
    b.innerHTML = '<img src="' + url + '" alt="Bưu thiếp khu vườn" style="width:100%;border-radius:14px;border:6px solid #fff;box-shadow:0 6px 20px rgba(0,0,0,.2)"><div style="text-align:center;margin-top:10px"><a class="gx-btn" style="text-decoration:none;display:inline-block" href="' + url + '" download="my-garden-postcard.png">⬇️ Tải bưu thiếp</a></div>';
  }
})();

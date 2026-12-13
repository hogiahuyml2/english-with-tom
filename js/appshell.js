/* Dành cho người đã đăng nhập: (1) thanh điều hướng dưới đáy trên điện thoại, (2) trang chủ riêng cho học sinh, (3) số bài được giao chưa làm.
   Được main.js nạp sau khi biết người dùng là ai. */
(function () {
  'use strict';
  var I = window.ewtIcon, page = document.body.getAttribute('data-page') || '', file = location.pathname.split('/').pop() || 'index.html';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function get(u) { return fetch(u, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }

  /* ───── bài được giao chưa làm (gộp 5 nguồn) ───── */
  function when(s) {   // hạn nộp lưu theo giờ Việt Nam
    if (!s) return 0; var t = String(s).trim().replace(' ', 'T'); if (/^\d{4}-\d\d-\d\d$/.test(t)) t += 'T23:59';
    if (!/(Z|[+-]\d\d:?\d\d)$/.test(t)) t += '+07:00'; var n = Date.parse(t); return isNaN(n) ? 0 : n;
  }
  function pending() {
    return Promise.all([get('/api/my-assignments'), get('/api/mcq/mine'), get('/api/essay/my'), get('/api/lesson-vocab/mine'), get('/api/flashcards/assigned')]).then(function (r) {
      var out = [], now = Date.now();
      function add(kind, ic, title, link, dl) { var d = when(dl); if (d && d < now - 14 * 864e5) return; out.push({ kind: kind, ic: ic, title: title, link: link, due: d }); }
      ((r[0] || {}).assignments || []).forEach(function (a) { if (!a.submission_id && a.task_type !== 'essay') add('Bài tập', 'tasks', a.title, 'assigned.html', a.deadline); });
      ((r[1] || {}).tests || []).forEach(function (t) { if (t.status === 'new' || t.status === 'in_progress') add('Trắc nghiệm', 'file', t.title, 'mcq.html?id=' + t.id, t.deadline); });
      ((r[2] || {}).tasks || []).forEach(function (t) { if ((t.status === 'new' || t.status === 'draft') && !t.closed) add('Bài viết', 'pencil', t.title, 'essay.html?id=' + t.id, t.deadline); });
      ((r[3] || {}).sets || []).forEach(function (s) { if (!s.sent) add('Bộ từ', 'book', s.title, 'lesson-vocab.html?id=' + s.id, s.deadline); });
      ((r[4] || {}).decks || []).forEach(function (d) { var dl = when(d.deadline); if (d.mastered < d.n && !(dl && dl < now)) add('Flashcard', 'cards', d.title, 'flashcard.html?id=' + d.id, d.deadline); });
      out.sort(function (a, b) { return (a.due || 9e15) - (b.due || 9e15); });
      try { sessionStorage.setItem('ewtPend', JSON.stringify({ t: Date.now(), u: window.ewtShellUser, n: out.length, s: out.filter(isSoon).length })); } catch (e) {}
      return out;
    });
  }

  /* sắp hết hạn: còn dưới 48 giờ, hoặc vừa quá hạn trong 3 ngày */
  function isSoon(a) { if (!a.due) return false; var left = a.due - Date.now(); return left < 48 * 36e5 && left > -72 * 36e5; }
  function remain(ms) {
    var m = Math.max(1, Math.floor(Math.abs(ms) / 6e4)), h = Math.floor(m / 60), d = Math.floor(h / 24);
    var t = d ? d + ' ngày ' + (h % 24) + ' giờ' : h ? h + ' giờ ' + (m % 60) + ' phút' : m + ' phút';
    return ms < 0 ? 'Đã quá hạn ' + t : 'Còn ' + t;
  }
  var urgentTimer = null;
  function urgent(list) {
    var box = document.getElementById('shUrgent'); if (!box) return;
    var items = list.filter(isSoon);
    function draw() {
      var late = items.every(function (a) { return a.due < Date.now(); });
      box.innerHTML = !items.length ? '' : '<section class="sh-urgent" aria-label="Bài sắp hết hạn"><h2>' + I('clock', 20) + ' ' + (late ? 'Bài đã quá hạn' : 'Sắp hết hạn') + ' <i>' + items.length + '</i></h2>' +
        items.slice(0, 4).map(function (a) {
          var left = a.due - Date.now();
          return '<a class="su-row' + (left < 0 ? ' late' : left < 2 * 36e5 ? ' hot' : '') + '" href="' + esc(a.link) + '"><span class="su-t"><b>' + esc(a.title) + '</b><small>' + a.kind + ' · <em>' + remain(left) + '</em></small></span><span class="su-go">Làm ngay</span></a>';
        }).join('') + (items.length > 4 ? '<a class="su-more" href="assigned.html">Xem thêm ' + (items.length - 4) + ' bài</a>' : '') + '</section>';
    }
    draw(); clearInterval(urgentTimer); if (items.length) urgentTimer = setInterval(draw, 30000);
  }

  /* ───── thanh điều hướng dưới đáy (điện thoại) ───── */
  var NO_BAR = /^(login|forgot-password|reset-password|garden|city|chat|mcq|essay|placement|live|teacher-live|flashcard|aptis-writing-test|ket-writing|aptis-writing|game-[a-z]+|practice-[a-z-]+)\.html$/;
  function appbar(user) {
    if (NO_BAR.test(file) || document.getElementById('ewtBar')) return;
    var student = user.role === 'student';
    var items = student
      ? [['index.html', 'home', 'Trang chủ', ['home']], ['assigned.html', 'tasks', 'Bài tập', ['assigned']], ['word-hub.html', 'book', 'Luyện từ', ['word-hub', 'vocabulary', 'flashcards', 'practice', 'dictation', 'listening', 'live', 'tutor', 'reading', 'lesson-vocab']], ['#games', 'game', 'Game', ['arcade']], ['dashboard.html', 'user', 'Tôi', ['dashboard', 'account']]]
      : [['index.html', 'home', 'Trang chủ', ['home']], ['teacher.html', 'file', 'Giao bài', []], ['teacher-inbox.html', 'tasks', 'Cần chấm', []], ['teacher-track.html', 'users', 'Theo dõi', []], ['dashboard.html', 'user', 'Tôi', ['dashboard', 'account']]];
    var bar = document.createElement('nav'); bar.id = 'ewtBar'; bar.setAttribute('aria-label', 'Điều hướng chính');
    bar.innerHTML = items.map(function (x) {
      var on = x[0] === file || x[3].indexOf(page) >= 0, inner = '<span class="bi">' + I(x[1], 22) + '</span><span>' + x[2] + '</span>';
      return x[0] === '#games' ? '<button type="button" class="' + (on ? 'on' : '') + '" data-games aria-expanded="false">' + inner + '</button>' : '<a href="' + x[0] + '" class="' + (on ? 'on' : '') + '" data-to="' + x[0] + '">' + inner + '</a>';
    }).join('');
    document.body.appendChild(bar); document.documentElement.classList.add('has-appbar');
    var sheet = null;
    var g = bar.querySelector('[data-games]');
    if (g) g.onclick = function () {
      if (sheet) { sheet.remove(); sheet = null; g.setAttribute('aria-expanded', 'false'); return; }
      sheet = document.createElement('div'); sheet.id = 'ewtSheet';
      sheet.innerHTML = '<div><a href="arcade.html">' + I('game', 26) + '<b>Trò chơi từ vựng</b></a><a href="garden.html">' + I('flower', 26) + '<b>EWT Garden</b></a><a href="city.html">' + I('city', 26) + '<b>EWT City</b></a></div>';
      sheet.onclick = function (e) { if (e.target === sheet) g.onclick(); };
      document.body.appendChild(sheet); g.setAttribute('aria-expanded', 'true');
    };
    // đang gõ thì ẩn thanh, khỏi đè lên bàn phím
    document.addEventListener('focusin', function (e) { if (e.target.matches('input:not([type=checkbox]):not([type=radio]), textarea, [contenteditable="true"]')) document.documentElement.classList.add('typing'); });
    document.addEventListener('focusout', function () { document.documentElement.classList.remove('typing'); });
  }
  function badge(n, soon) {
    var a = document.querySelector('#ewtBar [data-to="assigned.html"] .bi'); if (!a) return;
    var b = a.querySelector('b'); if (!b) { b = document.createElement('b'); a.appendChild(b); }
    b.textContent = n > 9 ? '9+' : n; b.style.display = n ? '' : 'none'; b.className = soon ? 'soon' : '';
  }

  /* ───── trang chủ học sinh ───── */
  var KIND = { words: 'book', newwords: 'book', weak: 'target', reading: 'reading', speak: 'mic', dict: 'headphones', notebook: 'notebook', assign: 'tasks', placement: 'target' };
  function dueChip(d) {
    if (!d) return '<span class="sh-chip">Không hạn</span>';
    var left = d - Date.now(), days = Math.floor(left / 864e5);
    if (left < 0) return '<span class="sh-chip late">Quá hạn</span>';
    return '<span class="sh-chip' + (days < 2 ? ' soon' : '') + '">' + (days < 1 ? 'Còn ' + Math.max(1, Math.round(left / 36e5)) + ' giờ' : 'Còn ' + days + ' ngày') + '</span>';
  }
  function home(user, pend) {
    var host = document.getElementById('stuHome'); if (!host) return;
    var name = (user.name || '').trim().split(/\s+/).slice(-1)[0] || 'bạn';
    host.innerHTML = '<div class="container"><div id="shUrgent"></div><div class="sh-hero"><div class="sh-hi"><small id="shHi"></small><h1>' + esc(name) + ' ơi, học tiếp nhé!</h1><p id="shLine">Đang chuẩn bị bài hôm nay…</p><a class="sh-go" id="shGo" href="word-hub.html">' + I('play', 16) + ' Học tiếp</a></div><div class="sh-stats"><div class="sh-ring" id="shRing"><b>–</b><span>việc hôm nay</span></div><div class="sh-streak">' + I('flame', 26) + '<b id="shStreak">–</b><span>ngày liên tiếp</span></div></div><div class="sh-week" id="shWeek"></div></div>' +
      '<div class="sh-cols"><section class="sh-card"><h2>' + I('target', 20) + ' Việc hôm nay</h2><div id="shToday">Đang tải…</div></section><section class="sh-card"><h2>' + I('tasks', 20) + ' Bài thầy cô giao <i id="shCount"></i></h2><div id="shAssign">Đang tải…</div></section></div>' +
      '<h2 class="sh-h">Luyện thêm</h2><div class="sh-grid">' + [['word-hub.html', 'book', 'Luyện từ'], ['flashcards.html', 'cards', 'Flashcard'], ['speaking.html', 'mic', 'Speaking'], ['listening.html', 'headphones', 'Listening'], ['live.html', 'target', 'Live Quiz'], ['tutor.html', 'chat', 'Gia sư AI'], ['reading.html', 'reading', 'Đọc hiểu'], ['dictation.html', 'headphones', 'Chép chính tả'], ['exercises.html', 'file', 'Ngân hàng đề'], ['garden.html', 'flower', 'EWT Garden'], ['city.html', 'city', 'EWT City']].map(function (x) { return '<a href="' + x[0] + '">' + I(x[1], 26) + '<span>' + x[2] + '</span></a>'; }).join('') + '</div>' +
      '<div class="sh-exams"><span>Chương trình:</span><a href="ket.html">KET</a><a href="pet.html">PET</a><a href="fce.html">FCE</a><a href="ielts.html">IELTS</a><a href="aptis.html">APTIS</a><a href="school.html">Lớp 6–12</a></div></div>';
    var h = new Date(Date.now() + 7 * 36e5).getUTCHours();
    document.getElementById('shHi').textContent = h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
    pend.then(function (list) {
      var box = document.getElementById('shAssign'); if (!box) return;
      document.getElementById('shCount').textContent = list.length || '';
      urgent(list);
      box.innerHTML = list.length ? list.slice(0, 5).map(function (a) { return '<a class="sh-row" href="' + esc(a.link) + '"><span class="sh-ico">' + I(a.ic) + '</span><span class="sh-t"><b>' + esc(a.title) + '</b><small>' + a.kind + '</small></span>' + dueChip(a.due) + '</a>'; }).join('') + (list.length > 5 ? '<a class="sh-more" href="assigned.html">Xem tất cả ' + list.length + ' bài ' + I('chevron', 14) + '</a>' : '') : '<p class="sh-empty">Bạn đã làm hết bài được giao. Giỏi lắm!</p>';
    });
    get('/api/today').then(function (d) {
      var box = document.getElementById('shToday'); if (!box) return;
      if (!d || !d.tasks) { box.innerHTML = '<p class="sh-empty">Chưa tải được kế hoạch hôm nay. <a href="today.html">Mở trang Hôm nay</a></p>'; document.getElementById('shLine').textContent = 'Chọn một mục bên dưới để bắt đầu.'; return; }
      var next = d.tasks.filter(function (t) { return !t.done; })[0], go = document.getElementById('shGo');
      document.getElementById('shLine').textContent = d.all_done ? 'Bạn đã xong hết việc hôm nay. Muốn học thêm thì cứ tiếp tục!' : next ? 'Tiếp theo: ' + next.title + (d.minutes_left ? ' · còn khoảng ' + d.minutes_left + ' phút' : '') : (d.headline || '');
      if (next && next.link) go.href = next.link;
      var ring = document.getElementById('shRing'); ring.style.setProperty('--p', d.total ? d.done_n / d.total * 100 : 0); ring.querySelector('b').textContent = d.done_n + '/' + d.total;
      document.getElementById('shStreak').textContent = d.streak || 0;
      document.getElementById('shWeek').innerHTML = (d.dots || []).map(function (x) { return '<span class="' + (x.state === 'full' || x.state === 'done' ? 'full' : x.state === 'none' ? '' : 'part') + '"><i></i>' + esc(x.dow) + '</span>'; }).join('');
      box.innerHTML = d.tasks.length ? d.tasks.map(function (t) { return '<a class="sh-row' + (t.done ? ' done' : '') + '" href="' + esc(t.link || 'today.html') + '"><span class="sh-ico">' + I(t.done ? 'check' : (KIND[t.kind] || 'target')) + '</span><span class="sh-t"><b>' + esc(t.title) + '</b><small>' + (t.done ? 'Đã xong' : 'Khoảng ' + t.min + ' phút') + '</small></span>' + I('chevron', 15) + '</a>'; }).join('') : '<p class="sh-empty">Hôm nay chưa có việc gợi ý.</p>';
    });
  }

  window.ewtShell = function (user) {
    window.ewtShellUser = user.id;
    appbar(user);
    var student = user.role === 'student', onHome = student && !!document.getElementById('stuHome');
    if (onHome) document.documentElement.classList.add('stu-home'); else document.documentElement.classList.remove('stu-home');
    if (!student) return;
    var cached = null; try { cached = JSON.parse(sessionStorage.getItem('ewtPend') || 'null'); } catch (e) {}
    var fresh = cached && cached.u === user.id && Date.now() - cached.t < 60000;
    if (fresh) badge(cached.n, cached.s);
    if (onHome) { var p = pending(); p.then(function (l) { badge(l.length, l.filter(isSoon).length); }); home(user, p); }
    else if (!fresh && document.getElementById('ewtBar')) pending().then(function (l) { badge(l.length, l.filter(isSoon).length); });
  };
})();

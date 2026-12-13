/* Hộp thoại hoà giao diện thay alert/confirm/prompt (nạp nếu trang chưa có) */
if (!window.EWTDialog) { var _dl = document.createElement('script'); _dl.src = 'js/dialog.js?v=1'; document.head.appendChild(_dl); }
/* English With Tom — header/footer dùng chung + tương tác nhẹ */

/* ===== FAVICON — inject sớm để hiện ngay khi load ===== */
(function () {
  if (!document.querySelector('link[rel="icon"]')) {
    var lnk = document.createElement('link');
    lnk.rel = 'icon'; lnk.type = 'image/png'; lnk.href = '/images/logo-icon.png';
    document.head.appendChild(lnk);
  }
  // Apple Touch Icon (nếu chưa có)
  if (!document.querySelector('link[rel="apple-touch-icon"]')) {
    var atl = document.createElement('link');
    atl.rel = 'apple-touch-icon'; atl.href = '/images/apple-touch-icon.png';
    document.head.appendChild(atl);
  }
})();

/* ===== DARK MODE — áp dụng trước khi render để tránh flash ===== */
(function () {
  var saved = localStorage.getItem('ewt-theme');
  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (saved === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
  // Bảng màu người dùng chọn (xem js/galaxy.js)
  var pal = localStorage.getItem('ewt-palette');
  if (pal && /^[a-z]+$/.test(pal)) document.documentElement.setAttribute('data-palette', pal);
})();

/* ===== BỘ BIỂU TƯỢNG CHUNG (nét 2px, theo màu chữ) — mọi máy hiện giống nhau, thay cho emoji ở thanh điều hướng & nút bấm.
   Dùng: ewtIcon('book') hoặc <span data-ic="book"></span>. ===== */
(function () {
  var P = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>',
    tasks: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5V3h6v1.5"/><path d="M9 13l2.2 2.2L15.5 11"/>',
    book: '<path d="M12 6.5C10 5 7 4.6 3 5v13c4-.4 7 0 9 1.5 2-1.5 5-1.900 9-1.5V5c-4-.4-7 0-9 1.5z"/><path d="M12 6.5v13"/>',
    game: '<path d="M7 7h10a5 5 0 0 1 4.9 6l-.8 4a2.5 2.5 0 0 1-4.3 1.2L15 16H9l-1.8 2.2A2.5 2.5 0 0 1 2.9 17l-.8-4A5 5 0 0 1 7 7z"/><path d="M8 10v4M6 12h4M15.500 11h.01M17.500 13.500h.01"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.2 4-6 8-6s7.2 1.8 8 6"/>',
    users: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.6-3.8 3.2-5.5 6.500-5.500s5.900 1.700 6.500 5.500"/><path d="M16 4.800a3.500 3.500 0 0 1 0 6.600M18 15c2 .7 3.200 2.300 3.500 5"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    chat: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3.500A8 8 0 1 1 21 12z"/><path d="M9 12h.01M13 12h.01M17 12h.01"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.400 0 2-.9 2-1.800 0-1.300-1-1.600-1-2.700 0-.9.700-1.500 1.700-1.500H17a4 4 0 0 0 4-4c0-4.500-4-8-9-8z"/><path d="M7.500 11h.01M10 7.500h.01M14.500 7.500h.01"/>',
    moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M4.900 4.900l1.800 1.800M17.300 17.300l1.800 1.800M19.100 4.900l-1.800 1.800M6.700 17.300l-1.800 1.800"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    notebook: '<rect x="5" y="3" width="15" height="18" rx="2.500"/><path d="M9 3v18M3 7h4M3 12h4M3 17h4"/>',
    medal: '<circle cx="12" cy="15" r="6"/><path d="M9 9.800L6 3h4l2 5 2-5h4l-3 6.800"/><path d="M12 12.500v5"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500c1 1.300 2.200 2 3.500 2s2.500-.7 3.500-2M9 9.500h.01M15 9.500h.01"/>',
    sticker: '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7l-7 7H6a2 2 0 0 1-2-2z"/><path d="M20 13h-5a2 2 0 0 0-2 2v5"/>',
    flower: '<circle cx="12" cy="9" r="2"/><path d="M12 7c-1-5 5-4 2 .800 4-2.700 6 3 1 2.700 4 2.500-1 6-2.600 1.500.6 5-5 5-4.800 0C6 16.500 3 12.500 9 10.500c-5 .3-3-5.500 1.300-2.700"/><path d="M12 14v8M12 19c-2 0-3.500-1-4-2.500"/>',
    city: '<path d="M3 21h18M5 21V8l6-3v16M11 21V11h8v10"/><path d="M8 10h.01M8 14h.01M15 14.500h.01M15 17.500h.01"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    reading: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.500l1.200 2.700 2.900-.8.600 3 2.900.9-1.400 2.700 2 2.300-2.500 1.700.5 3-3 .2-1.200 2.800-2.500-1.700-2.500 1.700L7.800 18l-3-.2.5-3L2.800 13l2-2.300L3.400 8l2.900-.9.6-3 2.900.8z"/>',
    logout: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>',
    cards: '<rect x="3" y="7" width="13" height="14" rx="2.500"/><path d="M8 3h10a3 3 0 0 1 3 3v11"/>',
    pencil: '<path d="M4 20l1-4.500L16 4.500a2.100 2.100 0 0 1 3 3L8 18.500z"/><path d="M13.500 7l3 3"/>',
    headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>',
    box: '<path d="M3 8l9-5 9 5v9l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v9"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    chart: '<path d="M4 4v16h16"/><path d="M8 16v-4M12.500 16V8M17 16v-6"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    flame: '<path d="M12 3c1 4 6 5.500 6 11a6 6 0 0 1-12 0c0-2.500 1.300-4 2.500-5 .2 1.700 1 2.700 2 3C10 8.500 10.500 5.500 12 3z"/>',
    check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    play: '<path d="M7 4.500l12 7.500-12 7.500z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18z"/>',
    file: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>'
  };
  window.ewtIcon = function (n, size) { return '<svg class="ic" width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || P.target) + '</svg>'; };
  window.ewtFillIcons = function (root) { Array.prototype.forEach.call((root || document).querySelectorAll('[data-ic]'), function (e) { if (!e.firstChild) e.innerHTML = window.ewtIcon(e.getAttribute('data-ic'), +e.getAttribute('data-size') || 18); }); };
  window.ewtFillIcons();
})();

(function () {
  var page = document.body.getAttribute('data-page') || '';

  var homeIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px; margin-right:5px;"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>';

  var navItemsBefore = [
    { href: 'index.html', label: 'Trang chủ', key: 'home', icon: homeIcon },
    { href: 'dashboard.html', label: 'Tiến trình', key: 'dashboard' },
    { href: 'assigned.html', label: 'Bài tập được giao', key: 'assigned' },
    { href: 'placement.html', label: 'Kiểm tra đầu vào', key: 'placement' },
  ];
  var programItems = [
    { href: 'ket.html', label: 'KET', key: 'ket' },
    { href: 'pet.html', label: 'PET', key: 'pet' },
    { href: 'fce.html', label: 'FCE', key: 'fce' },
    { href: 'ielts.html', label: 'IELTS', key: 'ielts' },
    { href: 'aptis.html', label: 'APTIS', key: 'aptis' },
    { href: 'school.html', label: 'Tiếng Anh phổ thông', key: 'school' },
    { href: 'speaking.html', label: window.ewtIcon('mic', 15) + ' Luyện Speaking', key: 'speaking' },
    { href: 'reading.html', label: window.ewtIcon('reading', 15) + ' Đọc hiểu A1–C1', key: 'reading-x' },    { href: 'guides.html', label: window.ewtIcon('book', 15) + ' Hướng dẫn kỹ năng', key: 'guides' },
  ];
  var navItemsAfter = [
    { href: 'word-hub.html', label: 'Luyện từ', key: 'vocab' },
  ];
  // "Luyện từ" gom tất cả: học & ôn từ, flashcard, trò chơi, luyện câu, bộ từ được giao — dùng chung 1 mục menu + 1 thanh tab
  var VOCAB_TABS = [
    { href: 'word-hub.html', label: window.ewtIcon('book', 16) + 'Học & ôn từ', pages: ['word-hub'] },
    { href: 'vocabulary.html', label: window.ewtIcon('cards', 16) + 'Flashcard chủ đề', pages: ['vocabulary'] },
    { href: 'flashcards.html', label: window.ewtIcon('users', 16) + 'Flashcard của lớp', pages: ['flashcards'] },
    { href: 'arcade.html', label: window.ewtIcon('game', 16) + 'Trò chơi', pages: ['arcade'] },
    { href: 'practice.html', label: window.ewtIcon('pencil', 16) + 'Luyện câu', pages: ['practice'] },
    { href: 'listening.html', label: window.ewtIcon('headphones', 16) + 'Listening', pages: ['listening'] },
    { href: 'live.html', label: window.ewtIcon('target', 16) + 'Live Quiz', pages: ['live'] },
    { href: 'tutor.html', label: window.ewtIcon('chat', 16) + 'Gia sư AI', pages: ['tutor'] },
    { href: 'dictation.html', label: window.ewtIcon('headphones', 16) + 'Chép chính tả', pages: ['dictation'] },
    { href: 'reading.html', label: window.ewtIcon('reading', 16) + 'Đọc hiểu', pages: ['reading', 'reading-text'] },
    { href: 'lesson-vocab.html', label: window.ewtIcon('box', 16) + 'Bộ từ được giao', pages: ['lesson-vocab'] },
    { href: 'garden.html', label: window.ewtIcon('flower', 16) + 'EWT Garden', pages: ['garden'] },
    { href: 'city.html', label: window.ewtIcon('city', 16) + 'EWT City', pages: ['city'] }
  ];
  var inVocab = VOCAB_TABS.some(function (t) { return t.pages.indexOf(page) >= 0; });

  function renderLink(i) {
    var active = (i.key === page || (i.key === 'vocab' && inVocab)) ? ' class="active"' : '';
    var idAttr = i.id ? ' id="' + i.id + '"' : '';
    return '<a href="' + i.href + '"' + active + idAttr + ' style="position:relative">' + (i.icon || '') + i.label + '</a>';
  }

  var isProgramActive = programItems.some(function (i) { return i.key === page; });
  var programDropdown =
    '<div class="nav-dropdown' + (isProgramActive ? ' active' : '') + '" id="navProgramDropdown">' +
      '<button type="button" class="nav-dropdown-toggle' + (isProgramActive ? ' active' : '') + '" id="navProgramToggle">Chương trình <span class="caret">▾</span></button>' +
      '<div class="nav-dropdown-menu">' + programItems.map(renderLink).join('') + '</div>' +
    '</div>';

  var links = navItemsBefore.map(renderLink).join('') + programDropdown + navItemsAfter.map(renderLink).join('');

  var header = '' +
    '<header class="site-header"><div class="container nav">' +
      '<a class="brand" href="index.html">' +
        '<img class="brand-logo" src="images/logo-mark.png" alt="EWT" onerror="this.outerHTML=\'<span class=&quot;brand-logo&quot;>T</span>\'">' +
        '<span>English With Tom<small>Học tiếng Anh cùng Tom</small></span>' +
      '</a>' +
      '<nav class="nav-links" id="navLinks">' + links + '<div class="nav-m-tools" id="navMTools"></div></nav>' +
      '<div class="nav-actions" id="navActions">' +
        '<button class="dark-toggle" id="paletteToggle" title="Đổi màu & hiệu ứng giao diện" aria-label="Đổi màu giao diện">' + window.ewtIcon('palette') + '</button>' +
        '<button class="dark-toggle" id="darkToggle" title="Chuyển chế độ sáng/tối" aria-label="Toggle dark mode"></button>' +
        '<a class="btn btn-sm" href="login.html">Đăng nhập</a>' +
        '<a class="btn btn-primary btn-sm" href="login.html#register">Đăng ký</a>' +
        '<button class="menu-toggle" id="menuToggle" aria-label="Menu">' + window.ewtIcon('menu', 22) + '</button>' +
      '</div>' +
    '</div></header>';

  var footer = '' +
    '<footer class="site-footer"><div class="container">' +
      '<div class="footer-grid">' +
        '<div>' +
          '<img class="footer-seal" src="images/logo-seal-t.png" alt="English With Tom" onerror="this.outerHTML=\'<div class=&quot;brand&quot; style=&quot;margin-bottom:12px;&quot;><span class=&quot;brand-logo&quot;>T</span><span>English With Tom</span></div>\'">' +
          '<p>Nền tảng luyện thi KET, PET, FCE, APTIS và IELTS với hệ thống chấm điểm tự động.</p>' +
        '</div>' +
        '<div><h4>Chương trình</h4>' +
          '<a href="ket.html">KET</a><a href="pet.html">PET</a><a href="fce.html">FCE</a><a href="aptis.html">APTIS</a><a href="ielts.html">IELTS</a><a href="school.html">Tiếng Anh phổ thông</a><a href="guides.html">Hướng dẫn kỹ năng</a>' +
        '</div>' +
        '<div><h4>Tài khoản</h4>' +
          '<a href="login.html">Đăng nhập</a><a href="dashboard.html">Tiến trình học</a><a href="exercises.html">Ngân hàng đề</a><a href="assigned.html">Bài tập được giao</a>' +
        '</div>' +
        '<div><h4>Giáo viên</h4>' +
          '<a href="teacher.html">Quản lý đề</a><a href="teacher.html">Giao bài tập</a><a href="teacher.html">Chấm bài</a>' +
        '</div>' +
      '</div>' +
      '<div class="footer-contact">' +
        '<div class="fc-inner">' +
          '<div class="fc-founder">' +
            '<img src="images/founder.jpg" alt="Gia Huy" class="fc-avatar" onerror="this.style.display=\'none\'">' +
            '<p class="fc-name">Gia Huy</p>' +
          '</div>' +
          '<div class="fc-links">' +
            '<a href="tel:+84937204068" class="fc-link fc-zalo" title="Zalo">💬</a>' +
            '<a href="https://www.facebook.com/giahuy.tom02/" target="_blank" class="fc-link fc-fb" title="Facebook (Gia Huy)">f</a>' +
            '<a href="https://www.facebook.com/EnglishwTom" target="_blank" class="fc-link fc-fb" title="Facebook (English With Tom)">f</a>' +
            '<a href="https://www.instagram.com/hg_huyy/" target="_blank" class="fc-link fc-ig" title="Instagram (Personal)">@</a>' +
            '<a href="https://www.instagram.com/eng.with.tom/" target="_blank" class="fc-link fc-ig" title="Instagram (Page)">@</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="footer-bottom">© 2026 English With Tom</div>' +
    '</div></footer>';

  var h = document.getElementById('site-header');
  var f = document.getElementById('site-footer');
  if (h) {
    h.outerHTML = '<div id="ewtClock" class="no-print"></div>' + header;
    // Đồng hồ + ngày tháng (tiếng Anh) trên đầu trang — nạp sau khi trang dựng xong
    var ck = document.createElement('script'); ck.src = 'js/clock.js?v=2'; ck.defer = true; document.head.appendChild(ck);
  }
  if (f) f.outerHTML = footer;

  // Thanh tab "Luyện từ" dưới header (chỉ ở các trang thuộc nhóm này)
  if (inVocab) {
    var st = document.createElement('style');
    st.textContent = '.vt-bar{background:var(--surface);border-bottom:1px solid var(--border);position:sticky;top:78px;z-index:90}.vt-in{display:flex;gap:6px;overflow-x:auto;padding:8px 20px;scrollbar-width:none}.vt-in::-webkit-scrollbar{display:none}.vt-tab{flex-shrink:0;padding:8px 15px;border-radius:99px;font-size:13.5px;font-weight:700;color:var(--text-muted);border:1.5px solid transparent;white-space:nowrap}.vt-tab:hover{background:var(--primary-soft);color:var(--text)}.vt-tab.on{background:var(--gradient);color:#fff}@media(min-width:861px){.vt-bar .vt-in{max-width:1260px;gap:2px;padding:8px 10px;flex-wrap:wrap;justify-content:center;row-gap:4px;overflow:visible}.vt-bar .vt-tab{padding:6px 9px;font-size:12.5px}}@media(max-width:860px){.vt-in.more-r{-webkit-mask-image:linear-gradient(90deg,#000 82%,transparent);mask-image:linear-gradient(90deg,#000 82%,transparent)}.vt-in.more-l{-webkit-mask-image:linear-gradient(270deg,#000 82%,transparent);mask-image:linear-gradient(270deg,#000 82%,transparent)}.vt-in.more-l.more-r{-webkit-mask-image:linear-gradient(90deg,transparent,#000 16%,#000 84%,transparent);mask-image:linear-gradient(90deg,transparent,#000 16%,#000 84%,transparent)}}@media(max-width:640px){.vt-bar{top:70px}.vt-in{padding:8px 14px}.vt-tab{padding:10px 14px}}';
    document.head.appendChild(st);
    var bar = document.createElement('div');
    bar.className = 'vt-bar';
    bar.innerHTML = '<div class="container vt-in">' + VOCAB_TABS.map(function (t) { return '<a class="vt-tab' + (t.pages.indexOf(page) >= 0 ? ' on' : '') + '" href="' + t.href + '">' + t.label + '</a>'; }).join('') + '</div>';
    var hd = document.querySelector('.site-header');
    if (hd && hd.parentNode) hd.parentNode.insertBefore(bar, hd.nextSibling);
    var sc = bar.querySelector('.vt-in'), on = bar.querySelector('.vt-tab.on');
    // thanh tab dính ngay dưới menu, kể cả khi menu cao hai hàng
    if (window.ResizeObserver && hd) new ResizeObserver(function () { var cs = getComputedStyle(hd); bar.style.top = (cs.position === 'sticky' ? hd.offsetHeight : 0) + 'px'; }).observe(hd);
    function fade() { sc.classList.toggle('more-l', sc.scrollLeft > 4); sc.classList.toggle('more-r', sc.scrollLeft < sc.scrollWidth - sc.clientWidth - 4); }
    if (on) sc.scrollLeft = Math.max(0, on.offsetLeft - (sc.clientWidth - on.offsetWidth) / 2);
    sc.addEventListener('scroll', fade, { passive: true }); window.addEventListener('resize', fade); fade();
    // Chấm đỏ số bộ từ mới được giao mà bạn chưa gửi kết quả
    fetch('/api/lesson-vocab/mine', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.sets) return;
      var n = d.sets.filter(function (x) { return !x.sent; }).length;
      var tab = bar.querySelector('a[href="lesson-vocab.html"]');
      if (n && tab) tab.insertAdjacentHTML('beforeend', ' <span style="background:#ef4444;color:#fff;border-radius:99px;padding:1px 7px;font-size:11px;">' + n + '</span>');
    }).catch(function () {});
  }

  var toggle = document.getElementById('menuToggle');
  if (toggle) toggle.addEventListener('click', function () {
    document.getElementById('navLinks').classList.toggle('open');
  });

  /* ===== Dropdown "Chương trình" ===== */
  (function () {
    var dd = document.getElementById('navProgramDropdown');
    var btn = document.getElementById('navProgramToggle');
    if (!dd || !btn) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      dd.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (dd.classList.contains('open') && !dd.contains(e.target)) dd.classList.remove('open');
    });
  })();

  /* ===== Dark mode toggle ===== */
  function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function updateDarkBtn() {
    var b1 = document.getElementById('darkToggle');
    var b2 = document.getElementById('darkToggle2');
    var icon = window.ewtIcon(isDark() ? 'sun' : 'moon');
    if (b1) b1.innerHTML = icon;
    if (b2) b2.innerHTML = icon;
  }
  function applyTheme(dark) {
    // Thêm class transition CHỈ trong lúc chuyển theme, xoá sau 300ms
    document.documentElement.classList.add('theme-transitioning');
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('ewt-theme', dark ? 'dark' : 'light');
    updateDarkBtn();
    setTimeout(function () {
      document.documentElement.classList.remove('theme-transitioning');
    }, 300);
  }
  updateDarkBtn();
  document.addEventListener('click', function (e) {
    if (e.target && (e.target.id === 'darkToggle' || e.target.id === 'darkToggle2')) {
      applyTheme(!isDark());
    }
  });

  /* ===== Hộp thông báo nổi: mỗi lúc chỉ một cái, không chồng lên nhau ===== */
  function popupSlot(show, tries) {
    if (document.querySelector('#gdHello,#achToast,#pwaInstallBanner,#clsNudge,#ewtRw') && (tries || 0) < 24) { setTimeout(function () { popupSlot(show, (tries || 0) + 1); }, 2500); return; }
    show();
  }

  /* ===== Lời mời vào EWT Garden: hiện mỗi lần đăng nhập / mở web (một lần mỗi phiên) ===== */
  function gardenHello() {
    var pg = location.pathname.split('/').pop().replace('.html', '');
    if (['login', 'garden', 'placement', 'mcq', 'aptis-writing-test', 'forgot-password', 'reset-password', 'verify', 'offline'].indexOf(pg) >= 0 || document.getElementById('gdHello') || document.getElementById('stuHome')) return;   // trang chủ học sinh đã có ô EWT Garden
    try { if (sessionStorage.getItem('ewtGardenHi')) return; sessionStorage.setItem('ewtGardenHi', '1'); } catch (e) {}
    var st = document.createElement('style');
    st.textContent = '@keyframes gdHiIn{0%{opacity:0;transform:translateY(40px) scale(.92)}60%{opacity:1;transform:translateY(-6px) scale(1.02)}100%{opacity:1;transform:none}}@keyframes gdHiSway{50%{transform:rotate(8deg)}}' +
      '#gdHello{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9000;max-width:340px;background:linear-gradient(135deg,#ECFDF3,#F0FBFF);border:2px solid #A7E3B5;border-radius:20px;box-shadow:0 14px 36px rgba(30,110,60,.28);padding:14px 16px;display:flex;gap:12px;align-items:center;animation:gdHiIn .6s cubic-bezier(.2,.9,.3,1.2);color:#164B2E;font-family:inherit}' +
      '#gdHello .i{font-size:36px;flex:none;animation:gdHiSway 2.4s ease-in-out infinite;transform-origin:50% 90%}#gdHello b{display:block;font-size:14.5px;line-height:1.4}#gdHello a{display:inline-block;margin-top:8px;background:linear-gradient(135deg,#34C759,#16A34A);color:#fff;font-weight:800;font-size:13px;padding:8px 14px;border-radius:99px;text-decoration:none;min-height:36px;line-height:20px}' +
      '#gdHello button{position:absolute;right:8px;top:6px;border:none;background:none;font-size:16px;cursor:pointer;color:#4B7A5A;min-width:28px;min-height:28px}';
    document.head.appendChild(st);
    var el = document.createElement('div'); el.id = 'gdHello'; el.setAttribute('role', 'status');
    el.innerHTML = '<div class="i">🌷</div><div><b>Tham gia tạo nên khu vườn tại EWT của riêng bạn nhé!</b><a href="garden.html">🌱 Vào EWT Garden</a></div><button type="button" aria-label="Đóng">✕</button>';
    popupSlot(function () { document.body.appendChild(el); setTimeout(close, 14000); });
    var close = function () { el.style.transition = 'opacity .35s'; el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 400); };
    el.querySelector('button').onclick = close;
  }

  /* ===== Trạng thái đăng nhập + chặn quyền ===== */
  var roleLabel = { student: 'Học sinh', teacher: 'Giáo viên', admin: 'Quản trị' };
  fetch('/api/me', { credentials: 'same-origin' })
    .then(function (r) { return r.ok ? r.json() : { user: null }; })
    .then(function (d) { applyAuth(d.user); loadShell(d.user); if (d.user && d.class_nudge) classNudge(); if (d.user && d.user.role === 'student') gardenHello(); if (d.user && d.avatar) showHeaderAvatar(d.avatar); if (d.user && d.user.role === 'student') achCheck(); })
    .catch(function () { applyAuth(null); }); // chạy trên GitHub Pages (không có API) -> coi như chưa đăng nhập


  function loadShell(user) {
    try { if (user && user.role === 'student') localStorage.setItem('ewt-role', 'student'); else localStorage.removeItem('ewt-role'); } catch (e) {}
    if (!user) { document.documentElement.classList.remove('stu-home'); return; }
    var sc = document.createElement('script'); sc.src = 'js/appshell.js?v=7'; sc.onload = function () { window.ewtShell(user); }; document.head.appendChild(sc);
  }

  /* ===== Lời nhắc chọn lớp (học sinh chưa chọn lớp / chưa xác nhận là người dùng tự do) ===== */
  function classNudge() {
    var page = location.pathname.split('/').pop();
    if (page === 'login.html' || page === 'account.html' || page === 'placement.html' || page === 'forgot-password.html' || page === 'reset-password.html') return;
    var mini = false; try { mini = sessionStorage.getItem('ewtClassNudge') === 'min'; } catch (e) {}
    if (document.getElementById('clsNudge')) return;
    var st = document.createElement('style');
    st.textContent =
      '@keyframes clsIn{0%{opacity:0;transform:translateY(40px) scale(.9)}60%{opacity:1;transform:translateY(-6px) scale(1.02)}100%{opacity:1;transform:none}}' +
      '@keyframes clsGlow{0%,100%{box-shadow:0 10px 30px rgba(123,110,246,.28),0 0 0 0 rgba(123,110,246,.45)}50%{box-shadow:0 14px 36px rgba(123,110,246,.38),0 0 0 9px rgba(123,110,246,0)}}' +
      '@keyframes clsWave{0%,60%,100%{transform:rotate(0)}10%,30%{transform:rotate(16deg)}20%,40%{transform:rotate(-10deg)}50%{transform:rotate(8deg)}}' +
      '@keyframes clsBar{0%{background-position:0 0}100%{background-position:200% 0}}' +
      '@keyframes clsOut{to{opacity:0;transform:translateY(30px) scale(.92)}}' +
      '#clsNudge{position:fixed;right:20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:9990;width:min(380px,calc(100vw - 32px));background:var(--surface,#fff);color:var(--text,#2E2B45);border-radius:20px;padding:18px 18px 16px;cursor:pointer;overflow:hidden;animation:clsIn .7s cubic-bezier(.2,.9,.3,1.2) both,clsGlow 2.6s ease-in-out 1s infinite;border:1px solid var(--border,#e6e3f5)}' +
      '#clsNudge:before{content:"";position:absolute;left:0;right:0;top:0;height:5px;background:linear-gradient(90deg,#7B6EF6,#6FA8F5,#2E9E7B,#F5A86F,#7B6EF6);background-size:200% 100%;animation:clsBar 3s linear infinite}' +
      '#clsNudge .cn-top{display:flex;gap:12px;align-items:flex-start}' +
      '#clsNudge .cn-ico{flex:none;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-size:25px;background:var(--primary-soft,#ECE9FE)}' +
      '#clsNudge .cn-ico span{display:inline-block;transform-origin:70% 70%;animation:clsWave 2.4s ease-in-out 1.2s infinite}' +
      '#clsNudge h4{margin:0 0 4px;font-size:15.5px;line-height:1.3}' +
      '#clsNudge p{margin:0;font-size:13.5px;line-height:1.55;color:var(--text-muted,#6B6880)}' +
      '#clsNudge .cn-x{position:absolute;top:10px;right:10px;width:26px;height:26px;border:none;border-radius:50%;background:transparent;color:var(--text-faint,#9C99AE);font-size:16px;cursor:pointer;line-height:1}' +
      '#clsNudge .cn-x:hover{background:var(--primary-soft,#ECE9FE);color:var(--text,#2E2B45)}' +
      '#clsNudge .cn-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}' +
      '#clsNudge .cn-go{flex:1 1 150px;border:none;border-radius:12px;padding:10px 14px;font-weight:700;font-size:13.5px;color:#fff;cursor:pointer;background:var(--gradient,linear-gradient(135deg,#7B6EF6,#6FA8F5));transition:transform .15s}' +
      '#clsNudge .cn-go:hover{transform:translateY(-2px)}' +
      '#clsNudge .cn-free{flex:1 1 150px;border:1.5px dashed var(--border-strong,#c9c4ee);border-radius:12px;padding:9px 12px;font-weight:600;font-size:13px;color:var(--text-muted,#6B6880);background:transparent;cursor:pointer}' +
      '#clsNudge .cn-free:hover{border-color:var(--primary,#7B6EF6);color:var(--primary,#7B6EF6)}' +
      '#clsNudge.cn-bye{animation:clsOut .35s ease forwards}' +
      '#clsPill{position:fixed;right:20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:9990;display:flex;align-items:center;gap:8px;border:none;cursor:pointer;border-radius:99px;padding:11px 18px;font:700 14px inherit;font-family:inherit;color:#fff;background:var(--gradient,linear-gradient(135deg,#7B6EF6,#6FA8F5));animation:clsIn .6s cubic-bezier(.2,.9,.3,1.2) both,clsGlow 2.4s ease-in-out .8s infinite}' +
      '#clsPill span{display:inline-block;animation:clsWave 2.4s ease-in-out 1s infinite;transform-origin:70% 70%}' +
      '@media (max-width:520px){#clsPill{right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px))}}' +
      '@media (prefers-reduced-motion:reduce){#clsNudge,#clsPill,#clsPill span,#clsNudge:before,#clsNudge .cn-ico span{animation:none!important}}' +
      '@media (max-width:520px){#clsNudge{right:16px;left:16px;width:auto}}';
    document.head.appendChild(st);
    var el = document.createElement('div');
    el.id = 'clsNudge'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Nhắc chọn lớp học');
    el.innerHTML =
      '<button class="cn-x" aria-label="Để sau" title="Để sau">✕</button>' +
      '<div class="cn-top"><div class="cn-ico"><span>👋</span></div><div><h4>Chào bạn, bạn học lớp nào nhỉ?</h4>' +
      '<p>Bạn chưa chọn lớp học. Hãy <b>chọn lớp của mình</b> hoặc xác nhận là <b>người dùng tự do</b> để nhận đúng bài tập phù hợp với chương trình đang học nhé!</p></div></div>' +
      '<div class="cn-act"><button class="cn-go">🏫 Chọn lớp ngay</button><button class="cn-free">🙋 Tôi là người dùng tự do</button></div>';
    function showPill() {
      try { sessionStorage.setItem('ewtClassNudge', 'min'); } catch (e) {}
      if (document.getElementById('clsPill')) return;
      var pl = document.createElement('button'); pl.id = 'clsPill'; pl.type = 'button'; pl.setAttribute('aria-label', 'Chọn lớp học của bạn');
      pl.innerHTML = '<span>👋</span> Chọn lớp học của bạn';
      pl.onclick = function () { location.href = 'account.html#classCard'; };
      document.body.appendChild(pl);
    }
    function bye(toPill) {
      el.classList.add('cn-bye');
      setTimeout(function () { el.remove(); if (toPill) showPill(); }, 380);
    }
    function go() { location.href = 'account.html#classCard'; }
    el.addEventListener('click', function (e) {
      if (e.target.closest('.cn-x')) { e.stopPropagation(); bye(true); return; }
      if (e.target.closest('.cn-free')) {
        e.stopPropagation(); var b = e.target.closest('.cn-free'); b.disabled = true; b.textContent = 'Đang lưu…';
        fetch('/api/me/class', { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ group_id: null }) })
          .then(function (r) {
            if (!r.ok) throw 0;
            el.querySelector('h4').textContent = 'Đã ghi nhận! 🎉';
            el.querySelector('p').textContent = 'Bạn đang học tự do. Khi cần vào lớp, bạn có thể đổi bất cứ lúc nào ở Tài khoản → Lớp đang theo học.';
            el.querySelector('.cn-act').remove(); setTimeout(function () { bye(false); }, 3200);
          }).catch(function () { b.disabled = false; b.textContent = 'Chưa lưu được, thử lại'; });
        return;
      }
      go();
    });
    setTimeout(function () { if (!document.body) return; if (mini) showPill(); else document.body.appendChild(el); }, 900);
  }

  /* Thanh công cụ trong menu ☰ trên điện thoại: các nút phụ (giao diện, chế độ tối, khu vực giáo viên, đăng xuất) dồn vào đây cho thanh trên cùng gọn, không tràn màn hình */
  function fillTools(user) {
    var box = document.getElementById('navMTools'); if (!box) return;
    var h = '<button type="button" class="js-palette">' + window.ewtIcon('palette') + 'Màu &amp; hiệu ứng</button><button type="button" id="mtDark">' + (isDark() ? window.ewtIcon('sun') + 'Chế độ sáng' : window.ewtIcon('moon') + 'Chế độ tối') + '</button>';
    if (user && (user.role === 'teacher' || user.role === 'admin')) h += '<a href="teacher.html">' + window.ewtIcon('users') + 'Khu vực giáo viên</a>';
    if (user && user.role === 'admin') h += '<a href="admin.html">' + window.ewtIcon('gear') + 'Quản trị</a>';
    if (user) h += '<a href="garden.html">' + window.ewtIcon('flower') + 'EWT Garden</a><a href="city.html">' + window.ewtIcon('city') + 'EWT City</a><a href="reading.html">' + window.ewtIcon('reading') + 'Đọc hiểu</a><a href="speaking.html">' + window.ewtIcon('mic') + 'Luyện Speaking</a><a href="chat.html">' + window.ewtIcon('chat') + 'Tin nhắn</a><a href="notebook.html">' + window.ewtIcon('notebook') + 'Sổ lỗi sai</a><a href="achievements.html">' + window.ewtIcon('medal') + 'Thành tích</a><a href="avatar.html">' + window.ewtIcon('smile') + 'Nhân vật của tôi</a><a href="stickers.html">' + window.ewtIcon('sticker') + 'Bộ sticker</a><a href="account.html">' + window.ewtIcon('user') + 'Tài khoản</a><button type="button" id="mtLogout">' + window.ewtIcon('logout') + 'Đăng xuất</button>';
    else h += '<a href="login.html">Đăng nhập</a><a href="login.html#register" style="background:var(--gradient);color:#fff;border-color:transparent">Đăng ký</a>';
    box.innerHTML = h;
    var d = document.getElementById('mtDark'); if (d) d.onclick = function () { applyTheme(!isDark()); d.innerHTML = isDark() ? window.ewtIcon('sun') + 'Chế độ sáng' : window.ewtIcon('moon') + 'Chế độ tối'; };
    var lo = document.getElementById('mtLogout'); if (lo) lo.onclick = function () { fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }).then(function () { location.href = 'index.html'; }); };
  }
  fillTools(null);



  /* ===== Thông báo thành tích mới (huy hiệu) — kiểm tra nhẹ, tối đa 1 lần / 90 giây ===== */
  function achCheck() {
    if (/achievements\.html|login\.html/.test(location.pathname) || document.documentElement.classList.contains('ewtg-on')) return;
    try { var last = +sessionStorage.getItem('ewtAchT') || 0; if (Date.now() - last < 90000) return; sessionStorage.setItem('ewtAchT', String(Date.now())); } catch (e) {}
    fetch('/api/achievements/new', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.items || !d.items.length) return;
      var sig = d.items.map(function (i) { return i.id + i.tier; }).join(',');
      try { if (sessionStorage.getItem('ewtAchShown') === sig) return; sessionStorage.setItem('ewtAchShown', sig); } catch (e) {}
      var top = d.items[d.items.length - 1], extra = d.items.length > 1 ? ' và ' + (d.items.length - 1) + ' huy hiệu khác' : '';
      var st = document.getElementById('achToastCss'); if (!st) { st = document.createElement('style'); st.id = 'achToastCss'; st.textContent = '@keyframes achIn{from{opacity:0;transform:translateY(30px) scale(.92)}to{opacity:1;transform:none}}#achToast{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9500;max-width:min(360px,calc(100vw - 32px));display:flex;gap:12px;align-items:center;background:var(--surface,#fff);color:var(--text,#2E2B45);border:2px solid #fbbf24;border-radius:18px;padding:12px 16px;box-shadow:0 14px 34px rgba(0,0,0,.22);text-decoration:none;animation:achIn .5s cubic-bezier(.2,.9,.3,1.3) both}#achToast .i{font-size:34px;line-height:1}#achToast b{display:block;font-size:14.5px}#achToast span{font-size:12.5px;color:var(--text-muted,#6B6880)}@media (prefers-reduced-motion:reduce){#achToast{animation:none}}'; document.head.appendChild(st); }
      var el = document.createElement('a'); el.id = 'achToast'; el.href = 'achievements.html';
      el.innerHTML = '<div class="i">' + top.icon + '</div><div><b>🏅 Huy hiệu mới: ' + top.name + '!</b><span>' + (top.coins ? '+' + top.coins + ' xu 🪙' : '') + (top.item ? ' · ' + top.item : '') + extra + ' — bấm để xem</span></div>';
      popupSlot(function () { document.body.appendChild(el); window.ewtCelebrate(['trophy', 'star', 'party-popper', 'sparkles', 'glowing-star'], { from: el, count: 12 }); setTimeout(function () { el.style.transition = 'opacity .4s'; el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 450); }, 9000); });
    }).catch(function () {});
  }

  /* ===== Sticker chuyển động: nạp khi cần (js/stickers.js) ===== */
  var _stkLoading = null;
  window.ewtCelebrate = function (ids, opts) {
    function go() { if (window.EWTStickers) window.EWTStickers.burst(ids, opts); }
    if (window.EWTStickers) { go(); return; }
    if (!_stkLoading) _stkLoading = new Promise(function (ok) { var k = document.createElement('script'); k.src = 'js/kid.js?v=3'; k.onload = k.onerror = function () { var fg = document.createElement('script'); fg.src = 'js/figures.js?v=3'; fg.onload = fg.onerror = function () { var sc = document.createElement('script'); sc.src = 'js/stickers.js?v=6'; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); }; document.head.appendChild(fg); }; document.head.appendChild(k); });
    _stkLoading.then(go);
  };

  /* ===== Sticker thưởng khi làm bài ===== */
  // ratio 0..1 = tỉ lệ đúng; hiện thẻ sticker nhỏ ở dưới màn hình, đạt cao thì có chùm sticker ăn mừng
  window.ewtReward = function (ratio, o) {
    o = o || {}; if (typeof ratio !== 'number' || isNaN(ratio)) return;
    var tier = ratio >= 0.9 ? ['trophy', 'Xuất sắc!', 1] : ratio >= 0.7 ? ['clapping-hands', 'Làm tốt lắm!', 1] : ratio >= 0.5 ? ['thumbs-up', 'Khá ổn, cố thêm nhé!', 0] : ['flexed-biceps', 'Đừng nản — lần sau sẽ tốt hơn!', 0];
    window.ewtCelebrate(null, { count: 0 });
    var go = function () {
      var S = window.EWTStickers; if (!S) return;
      var old = document.getElementById('ewtRw'); if (old) old.remove();
      if (!document.getElementById('ewtRwCss')) { var st = document.createElement('style'); st.id = 'ewtRwCss'; st.textContent = '#ewtRw{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9998;display:flex;align-items:center;gap:12px;background:var(--surface,#fff);color:var(--text,#1f2937);border:1.5px solid var(--border,#e5e7eb);border-radius:20px;padding:10px 20px 10px 12px;box-shadow:0 12px 36px rgba(60,40,140,.28);font:800 15px/1.3 inherit;font-family:inherit;animation:ewtRwIn .45s cubic-bezier(.3,1.4,.5,1);max-width:calc(100vw - 24px)}#ewtRw small{display:block;font-weight:600;font-size:12.5px;color:var(--text-muted,#6b7280)}@keyframes ewtRwIn{from{opacity:0;transform:translate(-50%,40px) scale(.85)}to{opacity:1;transform:translate(-50%,0) scale(1)}}'; document.head.appendChild(st); }
      var el = document.createElement('div'); el.id = 'ewtRw'; el.setAttribute('role', 'status');
      el.innerHTML = S.html(tier[0], { size: 56, lazy: false, anim: ratio >= 0.9 ? 'shake' : 'pop' }) + '<div>' + (o.title || tier[1]) + (o.sub ? '<small>' + o.sub + '</small>' : '') + '</div>';
      document.body.appendChild(el); if (tier[2]) S.burst(ratio >= 0.9 ? ['trophy', 'star', 'party-popper', 'sparkles', 'glowing-star'] : ['clapping-hands', 'star', 'sparkles'], { from: el, count: ratio >= 0.9 ? 16 : 9 });
      setTimeout(function () { el.style.transition = 'opacity .4s'; el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 450); }, 4200);
    };
    var wait = function () { if (window.EWTStickers) go(); else setTimeout(wait, 80); }; setTimeout(wait, 60);
  };
  // Trả lời đúng: sticker nhỏ bay lên; đúng liên tiếp 3/5/10 có sticker đặc biệt
  var _streak = 0;
  window.ewtCorrect = function (from) {
    _streak++; var id = _streak === 10 ? 'trophy' : _streak === 5 ? 'rocket' : _streak === 3 ? 'fire' : ['star', 'thumbs-up', 'sparkles', 'glowing-star'][_streak % 4];
    window.ewtCelebrate([id], { count: _streak === 3 || _streak === 5 || _streak === 10 ? 7 : 3, from: from });
  };
  window.ewtWrong = function () { _streak = 0; };

  /* ===== Nhân vật (avatar): nạp thư viện vẽ khi cần, gắn vào thanh menu ===== */
  var _avLoading = null;
  window.ewtAvatarInto = function (el, cfg, size, shape) {
    if (!el || !cfg) return;
    function put() { el.innerHTML = window.EWTAvatar.render(cfg, { size: size || 40, shape: shape || 'circle' }); }
    if (window.EWTAvatar) { put(); return; }
    if (!_avLoading) _avLoading = new Promise(function (ok) { var k = document.createElement('script'); k.src = 'js/kid.js?v=3'; k.onload = k.onerror = function () { var fg = document.createElement('script'); fg.src = 'js/figures.js?v=3'; fg.onload = fg.onerror = function () { var sc = document.createElement('script'); sc.src = 'js/avatar.js?v=6'; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); }; document.head.appendChild(fg); }; document.head.appendChild(k); });
    _avLoading.then(function () { if (window.EWTAvatar) put(); });
  };
  function showHeaderAvatar(cfg) {
    var b = document.querySelector('.nav-account > span:first-child'); if (!b) return;
    b.style.background = 'none'; b.style.overflow = 'visible'; b.style.fontSize = '0';
    window.ewtAvatarInto(b, cfg, 36);
  }

  function escNameT(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function applyAuth(user) {
    var actions = document.getElementById('navActions');
    if (actions) {
      if (user) {
        var initials = escNameT((user.name || '?').trim().split(/\s+/).slice(-1)[0].charAt(0).toUpperCase());
        var teacherLink = (user.role === 'teacher' || user.role === 'admin')
          ? '<a class="btn btn-sm nav-staff" href="teacher.html">Khu vực giáo viên</a>' : '';
        var adminLink = (user.role === 'admin')
          ? '<a class="btn btn-sm nav-staff" href="admin.html">Quản trị</a>' : '';
        // Chuông thông báo — hiện cho MỌI vai trò đã đăng nhập (học sinh, giáo viên, admin)
        var bellBtn = '<button type="button" id="navBellBtn" title="Thông báo" style="position:relative;display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--primary-soft,#ECE9FE);color:var(--primary,#7B6EF6);border:none;cursor:pointer;font-size:17px;flex-shrink:0;transition:background .15s;" onmouseenter="this.style.background=\'var(--primary,#7B6EF6)\';this.style.color=\'#fff\'" onmouseleave="this.style.background=\'var(--primary-soft,#ECE9FE)\';this.style.color=\'var(--primary,#7B6EF6)\'">' + window.ewtIcon('bell') + '</button>';
        actions.innerHTML =
          adminLink + teacherLink + bellBtn +
          '<a href="chat.html" id="navChatBtn" title="Tin nhắn" style="position:relative;display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--primary-soft,#ECE9FE);color:var(--primary,#7B6EF6);text-decoration:none;font-size:17px;flex-shrink:0;transition:background .15s;" onmouseenter="this.style.background=\'var(--primary,#7B6EF6)\';this.style.color=\'#fff\'" onmouseleave="this.style.background=\'var(--primary-soft,#ECE9FE)\';this.style.color=\'var(--primary,#7B6EF6)\'">' + window.ewtIcon('chat') + '</a>' +
          '<a href="account.html" title="Tài khoản" class="nav-account" style="display:inline-flex;align-items:center;gap:8px;font-size:13px;color:var(--text-muted);text-decoration:none;cursor:pointer;">' +
            '<span style="width:30px;height:30px;border-radius:50%;background:var(--gradient);color:#fff;display:inline-grid;place-items:center;font-weight:600;flex-shrink:0;">' + initials + '</span>' +
            '<span class="nav-account-text">' + escNameT(user.name) + '<br><small style="color:var(--text-faint);">' + (roleLabel[user.role] || user.role) + '</small></span>' +
          '</a>' +
          '<button class="dark-toggle" id="paletteToggle" title="Đổi màu & hiệu ứng giao diện" aria-label="Đổi màu giao diện">' + window.ewtIcon('palette') + '</button>' +
          '<button class="dark-toggle" id="darkToggle2" title="Chuyển chế độ sáng/tối" aria-label="Toggle dark mode">' + window.ewtIcon(isDark() ? 'sun' : 'moon') + '</button>' +
          '<button class="btn btn-sm" id="logoutBtn">Đăng xuất</button>' +
          '<button class="menu-toggle" id="menuToggle2" aria-label="Menu">' + window.ewtIcon('menu', 22) + '</button>';
        var lo = document.getElementById('logoutBtn');
        if (lo) lo.onclick = function () {
          fetch('/api/logout', { method: 'POST', credentials: 'same-origin' })
            .then(function () { location.href = 'index.html'; });
        };
        var mt2 = document.getElementById('menuToggle2');
        if (mt2) mt2.onclick = function () { document.getElementById('navLinks').classList.toggle('open'); };
        fillTools(user);
      }
    }

    /* Badge unread cho link Tin nhắn */
    if (user) {
      function refreshUnread() {
        fetch('/api/messages/unread-count', { credentials:'same-origin' })
          .then(function(r){ return r.ok ? r.json() : { count:0 }; })
          .then(function(d){
            var link = document.getElementById('navChatBtn');
            if (!link) return;
            var badge = link.querySelector('.nav-unread-badge');
            if (d.count > 0) {
              if (!badge) {
                badge = document.createElement('span');
                badge.className = 'nav-unread-badge';
                badge.style.cssText = 'position:absolute;top:-5px;right:-8px;background:#ef4444;color:#fff;font-size:10px;font-weight:700;border-radius:999px;min-width:16px;height:16px;padding:0 4px;display:grid;place-items:center;line-height:1;';
                link.appendChild(badge);
              }
              badge.textContent = d.count > 99 ? '99+' : d.count;
            } else if (badge) {
              badge.remove();
            }
          }).catch(function(){});
      }
      refreshUnread();
      setInterval(refreshUnread, 30000);
    }

    /* Chuông thông báo (mọi vai trò: học sinh, giáo viên, admin) — badge + dropdown danh sách */
    if (user) {
      function fmtNotifTime(s){
        if (!s) return '';
        // created_at là ISO 8601 đầy đủ (now() = new Date().toISOString(), đã có T và Z sẵn)
        var d = new Date(s);
        var diffMin = Math.round((Date.now()-d.getTime())/60000);
        if (diffMin < 1) return 'Vừa xong';
        if (diffMin < 60) return diffMin+' phút trước';
        var diffH = Math.round(diffMin/60);
        if (diffH < 24) return diffH+' giờ trước';
        return d.toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit'}) + ' lúc ' + d.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
      }
      function escNotif(s){ var d=document.createElement('div'); d.textContent=s==null?'':String(s); return d.innerHTML; }

      function refreshBellBadge(){
        fetch('/api/notifications/unread-count', { credentials:'same-origin' })
          .then(function(r){ return r.ok ? r.json() : { count:0 }; })
          .then(function(d){
            var btn = document.getElementById('navBellBtn');
            if (!btn) return;
            btn.classList.toggle('has-unread', d.count > 0); // chuông sáng đỏ + nhấp nháy khi có thông báo mới
            var badge = btn.querySelector('.nav-unread-badge');
            if (d.count > 0) {
              if (!badge) {
                badge = document.createElement('span');
                badge.className = 'nav-unread-badge';
                badge.style.cssText = 'position:absolute;top:-5px;right:-8px;background:#fff;color:#ef4444;font-size:10px;font-weight:700;border-radius:999px;min-width:16px;height:16px;padding:0 4px;display:grid;place-items:center;line-height:1;box-shadow:0 0 0 2px #ef4444;';
                btn.appendChild(badge);
              }
              badge.textContent = d.count > 99 ? '99+' : d.count;
            } else if (badge) {
              badge.remove();
            }
          }).catch(function(){});
      }
      refreshBellBadge();
      setInterval(refreshBellBadge, 30000);

      var notifPanel = null;
      function buildNotifPanel(){
        if (notifPanel) return notifPanel;
        notifPanel = document.createElement('div');
        notifPanel.className = 'notif-panel';
        notifPanel.id = 'notifPanel';
        notifPanel.innerHTML =
          '<div class="notif-panel-head"><h4>🔔 Thông báo</h4><button type="button" id="notifMarkAllBtn">Đánh dấu đã đọc tất cả</button></div>' +
          '<div class="notif-list" id="notifList"><div class="notif-empty">Đang tải...</div></div>';
        document.body.appendChild(notifPanel);
        document.getElementById('notifMarkAllBtn').addEventListener('click', function(){
          fetch('/api/notifications/read-all', { method:'POST', credentials:'same-origin' })
            .then(function(){ loadNotifList(); refreshBellBadge(); });
        });
        return notifPanel;
      }

      function loadNotifList(){
        var listEl = document.getElementById('notifList');
        fetch('/api/notifications', { credentials:'same-origin' })
          .then(function(r){ return r.ok ? r.json() : { notifications: [] }; })
          .then(function(d){
            var items = d.notifications || [];
            if (!items.length) { listEl.innerHTML = '<div class="notif-empty">Chưa có thông báo nào.</div>'; return; }
            // nhắc hạn nộp chưa đọc → đẩy lên đầu và tô nổi bật
            var HAN = /^(deadline_reminder|deadline_final|essay_reminder|mcq_reminder|deck_reminder|vocab_reminder|overdue_reminder)$/;
            var gap = function (n) { return !n.read_at && HAN.test(n.type) ? 1 : 0; };
            items = items.slice().sort(function (a, b) { return gap(b) - gap(a); });
            listEl.innerHTML = items.map(function(n){
              var unread = !n.read_at;
              return '<div class="notif-item' + (unread ? ' unread' : '') + (gap(n) ? ' urgent' : '') + '" data-id="' + n.id + '" data-link="' + escNotif(n.link || '') + '">' +
                '<div class="notif-item-title">' + escNotif(n.title) + '</div>' +
                (n.body ? '<div class="notif-item-body">' + escNotif(n.body) + '</div>' : '') +
                '<div class="notif-item-time">' + fmtNotifTime(n.created_at) + (gap(n) ? '<b class="notif-go">Làm ngay →</b>' : '') + '</div>' +
              '</div>';
            }).join('');
            listEl.querySelectorAll('.notif-item').forEach(function(el){
              el.addEventListener('click', function(){
                var id = el.getAttribute('data-id');
                var link = el.getAttribute('data-link');
                fetch('/api/notifications/' + id + '/read', { method:'POST', credentials:'same-origin' })
                  .then(function(){ refreshBellBadge(); if (link) location.href = link; });
              });
            });
          }).catch(function(){ listEl.innerHTML = '<div class="notif-empty">Không tải được thông báo.</div>'; });
      }

      var bellOpen = false;
      function toggleNotifPanel(){
        var panel = buildNotifPanel();
        bellOpen = !bellOpen;
        if (bellOpen) {
          var btn = document.getElementById('navBellBtn');
          var r = btn.getBoundingClientRect();
          var panelWidth = 340;
          var left = Math.min(r.left, window.innerWidth - panelWidth - 12);
          panel.style.left = Math.max(8, left) + 'px';
          panel.style.top  = (r.bottom + 8) + 'px';
          panel.classList.add('open');
          loadNotifList();
        } else {
          panel.classList.remove('open');
        }
      }
      document.addEventListener('click', function(e){
        var btn = document.getElementById('navBellBtn');
        if (!btn) return;
        if (btn.contains(e.target)) { toggleNotifPanel(); return; }
        if (notifPanel && bellOpen && !notifPanel.contains(e.target)) {
          bellOpen = false; notifPanel.classList.remove('open');
        }
      });
    }

    /* Chặn truy cập theo vai trò */
    var guard = document.body.getAttribute('data-guard');
    if (guard === 'auth' && !user) {
      location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop());
    } else if (guard === 'teacher' && (!user || user.role === 'student')) {
      location.href = 'login.html?next=teacher.html';
    } else if (guard === 'admin' && (!user || user.role !== 'admin')) {
      location.href = 'login.html?next=admin.html';
    }
  }

  /* Demo timer removed — each practice page manages its own timer via G_timerTick/G_endTime */
})();

/* ===== PWA: Service Worker + Install Prompt ===== */
(function () {
  // Báo khi mất mạng / có mạng lại (trang Luyện từ có thanh riêng)
  var netBar = null, netTimer = null;
  function netSay(text, color, ms) {
    if (location.pathname.indexOf('word-hub') >= 0) return;
    if (!netBar) { netBar = document.createElement('div'); netBar.id = 'ewtNet'; netBar.setAttribute('role', 'status'); netBar.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(8px + env(safe-area-inset-top,0px));z-index:10000;color:#fff;border-radius:99px;padding:8px 16px;font-size:13px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.25);width:max-content;max-width:calc(100vw - 24px);text-align:center'; }
    clearTimeout(netTimer); netBar.textContent = text; netBar.style.background = color; document.body.appendChild(netBar);
    if (ms) netTimer = setTimeout(function () { netBar.remove(); }, ms);
  }
  window.addEventListener('offline', function () { netSay('📴 Mất mạng — đừng đóng trang, đợi có mạng rồi hãy nộp bài', '#b45309'); });
  window.addEventListener('online', function () { netSay('✓ Đã có mạng lại', '#15803d', 3000); });

  // Đăng ký service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  }

  // Bắt sự kiện beforeinstallprompt (Chrome/Edge/Android): giữ lại để nút "Cài ứng dụng" trong Hồ sơ dùng được bất cứ lúc nào
  var installDismissed = localStorage.getItem('ewt-pwa-dismissed');
  var dismissedRecently = installDismissed && (Date.now() - Number(installDismissed) < 7 * 24 * 60 * 60 * 1000);
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    window.ewtInstallPrompt = e;
    document.dispatchEvent(new Event('ewt-install-ready'));
    if (!dismissedRecently && !document.getElementById('ewtInstallMount')) setTimeout(function () { popupSlot(showInstallBanner); }, 30000);   // để người mới xem trang trước đã
  });
  window.addEventListener('appinstalled', function () {
    window.ewtInstallPrompt = null; window.ewtInstalled = true;
    var b = document.getElementById('pwaInstallBanner'); if (b) b.remove();
    document.dispatchEvent(new Event('ewt-installed'));
  });

  function showInstallBanner() {
    if (document.getElementById('pwaInstallBanner')) return;
    var banner = document.createElement('div');
    banner.id = 'pwaInstallBanner';
    banner.innerHTML =
      '<span style="flex:1">📱 <strong>Cài English With Tom</strong> lên màn hình chính — mở nhanh như ứng dụng!</span>' +
      '<button id="pwaInstallBtn" style="background:#fff;color:#6F58EE;border:none;border-radius:8px;padding:9px 16px;font-weight:700;cursor:pointer;white-space:nowrap;font-size:13px;min-height:40px;">Cài ngay</button>' +
      '<button id="pwaInstallClose" aria-label="Đóng" style="background:none;border:none;color:rgba(255,255,255,.8);font-size:22px;cursor:pointer;line-height:1;padding:6px 8px;min-width:40px;min-height:40px;">×</button>';
    banner.style.cssText = 'position:fixed;bottom:0;left:0;right:0;background:linear-gradient(90deg,#6F58EE,#9b59b6);color:#fff;display:flex;align-items:center;gap:12px;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));z-index:9000;font-size:14px;box-shadow:0 -4px 20px rgba(111,88,238,.3);';
    document.body.appendChild(banner);
    document.getElementById('pwaInstallBtn').onclick = function () {
      var p = window.ewtInstallPrompt; if (!p) return;
      p.prompt();
      p.userChoice.then(function () { window.ewtInstallPrompt = null; banner.remove(); });
    };
    document.getElementById('pwaInstallClose').onclick = function () {
      banner.remove();
      localStorage.setItem('ewt-pwa-dismissed', Date.now());
    };
  }
})();

/* Thẻ hướng dẫn "Thêm vào màn hình chính" / cài ứng dụng — hiện trong Hồ sơ và Tài khoản.
   Tự nhận diện thiết bị (iPhone/iPad, Android, máy tính) và trình duyệt (Safari, Chrome, Zalo/Facebook...) để chỉ đúng các bước. */
window.ewtInstallCard = function (mount) {
  if (!mount) return;
  var ua = navigator.userAgent || '', plat = navigator.platform || '';
  var isAndroid = /Android/i.test(ua);
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (!isAndroid && /Macintosh/.test(ua) && plat === 'MacIntel' && navigator.maxTouchPoints > 1); // iPad (iPadOS giả danh Mac) có màn hình cảm ứng
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Zalo|Line\/|Messenger|MicroMessenger|TikTok|Snapchat/i.test(ua);
  var isIOSSafari = isIOS && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua) && !inApp;
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true || window.ewtInstalled;
  var isMobile = isIOS || isAndroid;
  var isSafariMac = !isMobile && /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua);
  var isFirefox = /Firefox/.test(ua) && !isIOS;
  if (!document.getElementById('ewtInstCss')) {
    var st = document.createElement('style'); st.id = 'ewtInstCss';
    st.textContent = '.inst{background:var(--surface);border:1.5px solid var(--border);border-radius:18px;padding:16px 18px;margin-bottom:22px;box-shadow:var(--shadow);position:relative;overflow:hidden}.inst:before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#6F58EE,#6FA8F5,#2E9E7B)}' +
      '.inst-head{display:flex;gap:12px;align-items:center;margin-bottom:8px}.inst-ico{flex:none;width:48px;height:48px;border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,.15)}.inst h3{margin:0;font-size:16.5px}.inst p{margin:0;font-size:13.5px;color:var(--text-muted);line-height:1.6}' +
      '.inst-perks{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 10px}.inst-perks span{font-size:12.5px;font-weight:700;background:var(--primary-soft);color:var(--primary);border-radius:99px;padding:3px 10px}' +
      '.inst ol{margin:8px 0 4px;padding:0;list-style:none;counter-reset:s}.inst li{counter-increment:s;display:flex;gap:12px;align-items:flex-start;padding:9px 0;border-top:1px dashed var(--border);font-size:14px;line-height:1.55}.inst li:before{content:counter(s);flex:none;width:26px;height:26px;border-radius:50%;background:var(--gradient);color:#fff;font-weight:800;font-size:13px;display:grid;place-items:center;margin-top:1px}' +
      '.inst li svg{vertical-align:-5px;margin:0 2px;width:22px;height:22px}.inst-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:none;border-radius:12px;padding:12px 20px;background:var(--gradient);color:#fff;font:800 15px inherit;font-family:inherit;cursor:pointer;min-height:48px;width:100%;margin-top:6px}.inst-btn.ghost{background:var(--bg-soft);color:var(--text);border:1.5px solid var(--border);font-weight:700}' +
      '.inst-ok{display:flex;gap:10px;align-items:center;font-size:14px;font-weight:700;color:var(--success)}.inst-warn{background:var(--warning-soft);color:#92400e;border-radius:12px;padding:10px 12px;font-size:13.5px;line-height:1.6;margin:8px 0}';
    document.head.appendChild(st);
  }
  var SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="#0a84ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="nút Chia sẻ"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
  var PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round" aria-label="dấu cộng"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  var DOTS = '<svg viewBox="0 0 24 24" fill="#555" aria-label="menu ba chấm"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
  function head(t, d) { return '<div class="inst-head"><img class="inst-ico" src="/images/icon-192.png" alt="" width="48" height="48"><div><h3>' + t + '</h3><p>' + d + '</p></div></div>'; }
  var PERKS = '<div class="inst-perks"><span>⚡ Mở nhanh 1 chạm</span><span>🖥️ Toàn màn hình</span><span>🔔 Nhận nhắc bài tập</span></div>';
  function render() {
    var h;
    if (standalone) {
      h = '<div class="inst-ok">✅ Bạn đang dùng ứng dụng English With Tom đã cài trên thiết bị. Chúc bạn học tốt!</div>';
    } else if (inApp) {
      h = head('📱 Cài English With Tom lên màn hình chính', 'Bạn đang mở web trong ứng dụng khác (Zalo, Facebook, Messenger…) nên chưa cài được.') + PERKS +
        '<div class="inst-warn">Hãy mở web bằng trình duyệt <b>' + (isIOS ? 'Safari' : 'Chrome') + '</b> trước:</div><ol><li><span>Bấm nút <b>⋯</b> (hoặc <b>⋮</b>) ở góc màn hình.</span></li><li><span>Chọn <b>“Mở bằng trình duyệt”</b> / <b>“Mở trong ' + (isIOS ? 'Safari' : 'Chrome') + '”</b>.</span></li><li><span>Vào lại trang <b>Hồ sơ</b> để làm tiếp bước cài đặt.</span></li></ol><button class="inst-btn ghost" id="instCopy">📋 Sao chép liên kết web</button>';
    } else if (isIOS && !isIOSSafari) {
      h = head('📱 Thêm vào màn hình chính (iPhone / iPad)', 'Trên iPhone, hãy mở web bằng <b>Safari</b> để thêm biểu tượng ứng dụng.') + PERKS +
        '<ol><li><span>Mở <b>Safari</b> (biểu tượng la bàn xanh) rồi vào <b>engwithtom.online</b>.</span></li><li><span>Làm theo hướng dẫn trong thẻ này khi mở bằng Safari.</span></li></ol><button class="inst-btn ghost" id="instCopy">📋 Sao chép liên kết để dán vào Safari</button>';
    } else if (isIOS) {
      h = head('📱 Thêm vào màn hình chính', 'Chỉ 4 bước, không cần tải từ App Store — dùng như một ứng dụng thật.') + PERKS +
        '<ol><li><span>Bấm nút <b>Chia sẻ</b> ' + SHARE + ' ở thanh công cụ của Safari (dưới cùng, hoặc trên cùng nếu bạn dùng iPad).</span></li><li><span>Kéo menu lên và chọn <b>“Thêm vào MH chính”</b> (<i>Add to Home Screen</i>) ' + PLUS + '.</span></li><li><span>Giữ nguyên tên <b>English With Tom</b>, bấm <b>“Thêm”</b> ở góc trên bên phải.</span></li><li><span>Mở biểu tượng mới trên màn hình chính — từ nay vào học chỉ 1 chạm. 🎉</span></li></ol>' +
        '<div class="inst-warn" style="margin-bottom:0">💡 Không thấy “Thêm vào MH chính”? Kéo menu Chia sẻ xuống hết cỡ, hoặc bấm <b>“Chỉnh sửa tác vụ”</b>. Để nhận thông báo bài tập trên iPhone, bạn cần cài theo cách này (iOS 16.4 trở lên).</div>';
    } else if (isAndroid) {
      h = head('📱 Cài ứng dụng lên điện thoại', 'Cài như ứng dụng thật, không tốn dung lượng đáng kể.') + PERKS +
        (window.ewtInstallPrompt ? '<button class="inst-btn" id="instGo">📲 Cài ứng dụng ngay</button>' :
        '<ol><li><span>Bấm nút <b>menu ⋮</b> ' + DOTS + ' ở góc trên bên phải của Chrome.</span></li><li><span>Chọn <b>“Cài đặt ứng dụng”</b> hoặc <b>“Thêm vào màn hình chính”</b>.</span></li><li><span>Bấm <b>“Cài đặt”</b> / <b>“Thêm”</b> để xác nhận.</span></li></ol><div class="inst-warn" style="margin-bottom:0">Dùng Samsung Internet: bấm menu ☰ → <b>“Thêm trang vào”</b> → <b>“Màn hình chính”</b>.</div>');
    } else if (isFirefox) {
      h = head('💻 Cài ứng dụng', 'Firefox trên máy tính chưa hỗ trợ cài ứng dụng web. Hãy dùng Chrome hoặc Edge để cài.');
    } else if (isSafariMac) {
      h = head('💻 Thêm vào Dock (Safari trên Mac)', 'Biến web thành ứng dụng trên máy Mac.') + '<ol><li><span>Trên thanh menu, chọn <b>Tệp (File)</b> → <b>Thêm vào Dock</b>.</span></li><li><span>Bấm <b>Thêm</b> — ứng dụng xuất hiện trong Dock.</span></li></ol>';
    } else {
      h = head('💻 Cài ứng dụng lên máy tính', 'Mở nhanh từ màn hình nền, có cửa sổ riêng như ứng dụng thật.') + PERKS +
        (window.ewtInstallPrompt ? '<button class="inst-btn" id="instGo">💻 Cài ứng dụng ngay</button>' : '<ol><li><span>Bấm biểu tượng <b>Cài đặt ứng dụng</b> ⊕ ở cuối thanh địa chỉ (bên phải), hoặc menu <b>⋮</b> → <b>“Truyền, lưu và chia sẻ”</b> → <b>“Cài đặt trang dưới dạng ứng dụng”</b>.</span></li><li><span>Bấm <b>Cài đặt</b>.</span></li></ol>');
    }
    mount.className = 'inst'; mount.innerHTML = h;
    var go = document.getElementById('instGo'); if (go) go.onclick = function () { var p = window.ewtInstallPrompt; if (!p) return; p.prompt(); p.userChoice.then(function () { window.ewtInstallPrompt = null; render(); }); };
    var cp = document.getElementById('instCopy'); if (cp) cp.onclick = async function () {
      var url = location.origin + '/'; var done = function () { cp.textContent = '✅ Đã sao chép — hãy dán vào ' + (isIOS ? 'Safari' : 'Chrome'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done).catch(async function () { (await ewtPrompt('Sao chép liên kết này:', url)); }); else (await ewtPrompt('Sao chép liên kết này:', url));
    };
  }
  render();
  document.addEventListener('ewt-install-ready', render); document.addEventListener('ewt-installed', render);
};

/* Giao diện Lụa Tím: gỡ emoji trang trí khỏi nhãn */
(function () { var l = document.createElement('script'); l.src = 'js/lux.js?v=6'; document.head.appendChild(l); })();

/* Hiệu ứng galaxy/stars + bộ chọn bảng màu */
(function () {
  var s = document.createElement('script');
  s.src = 'js/galaxy.js?v=11';
  s.async = true;
  document.head.appendChild(s);
})();

/* Bộ nhập liệu từ file: nút "Tải file mẫu" + "Nhập từ file" cho các ô nhập của giáo viên (xem templates.js) */
window.ewtImportKit = function (mount, o) {
  if (!mount) return null;
  var val = function (v) { return typeof v === 'function' ? v() : v; };
  mount.classList.add('ik');
  mount.innerHTML = '<a class="ik-btn" download>⬇️ Tải file mẫu Excel</a><label class="ik-btn ik-up">📤 Nhập từ file<input type="file" hidden accept=".xlsx,.docx,.csv,.txt"></label><span class="ik-msg" role="status"></span>';
  var a = mount.querySelector('a'), inp = mount.querySelector('input'), msg = mount.querySelector('.ik-msg');
  function refresh() { a.setAttribute('href', '/api/templates/' + val(o.template) + '.xlsx'); a.setAttribute('download', ''); }
  refresh();
  function say(cls, t) { msg.className = 'ik-msg ' + cls; msg.textContent = t; }
  inp.onchange = function () {
    var f = inp.files && inp.files[0]; inp.value = ''; if (!f) return;
    say('', '⏳ Đang đọc "' + f.name + '"…');
    var fd = new FormData(); fd.append('file', f);
    fetch('/api/import/parse?kind=' + encodeURIComponent(val(o.kind) || val(o.template)), { method: 'POST', credentials: 'same-origin', body: fd })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || 'Không đọc được file.'); return d; }); })
      .then(function (d) {
        var t = document.getElementById(o.target); if (!t) return;
        t.value = (o.append && t.value.trim() ? t.value.replace(/\s+$/, '') + '\n' : '') + d.text;
        t.dispatchEvent(new Event('input', { bubbles: true }));
        say('ok', '✅ Đã đọc ' + d.count + (o.unit || ' dòng') + ' từ file — hãy xem lại trong ô bên cạnh rồi bấm nút lưu/nhập.');
        if (o.onDone) o.onDone(d);
      }).catch(function (e) { say('err', '⚠️ ' + e.message); });
  };
  return { refresh: refresh };
};

/* Các thanh dính (sticky) trong trang phải nằm DƯỚI thanh menu trên cùng, không bị che: đo chiều cao thật của header → biến --stick-top */
(function () {
  function fit() { var h = document.querySelector('.site-header'), v = 8; if (h) { var p = getComputedStyle(h).position; if (p === 'sticky' || p === 'fixed') v = Math.round(h.getBoundingClientRect().height) + 6; } document.documentElement.style.setProperty('--stick-top', v + 'px'); }
  fit(); window.addEventListener('resize', fit); window.addEventListener('load', fit); [300, 900, 2200].forEach(function (t) { setTimeout(fit, t); });
  if (window.ResizeObserver) { var t0 = setInterval(function () { var h = document.querySelector('.site-header'); if (h) { new ResizeObserver(fit).observe(h); clearInterval(t0); } }, 200); setTimeout(function () { clearInterval(t0); }, 5000); }
})();

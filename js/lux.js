/* English With Tom — "Lụa Tím": gỡ biểu tượng cảm xúc (emoji) trang trí khỏi nhãn giao diện cho sang trọng.
   - Chỉ chạm vào: tiêu đề (h1–h4), nút (.btn), tab/menu, tiêu đề thẻ, và dòng bắt đầu bằng emoji + dấu cách ("💡 Gợi ý").
   - KHÔNG chạm vào: nội dung học (từ vựng, quốc kỳ, avatar, sticker, trò chơi, vườn, thành phố…) và phần tử có class keep-emoji.
   - Tự áp dụng cho nội dung vẽ động bằng MutationObserver. Tắt: localStorage.setItem('ewt-emoji','keep'). */
(function () {
  'use strict';
  // rời trang mượt cho trình duyệt chưa có "chuyển trang liền mạch" (Firefox, Safari cũ): mờ nội dung ~0,18 giây rồi mới chuyển
  (function () {
    if ('onpageswap' in window) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target || a.hasAttribute('download')) return;
      var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
      if (!/\.html$|\/$/.test(u.pathname)) return;
      e.preventDefault(); document.body.classList.add('ewt-leaving');
      setTimeout(function () { location.href = u.href; }, 180);
    });
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) document.body.classList.remove('ewt-leaving'); });
  })();

  try { if (localStorage.getItem('ewt-emoji') === 'keep') return; } catch (e) {}
  var file = (location.pathname.split('/').pop() || 'index.html');
  // trang mà emoji là NỘI DUNG / hình ảnh chính: chỉ làm sạch tiêu đề + nút, bỏ qua quy tắc "dòng bắt đầu bằng emoji"
  // trang mà emoji là hình ảnh chính của trò chơi → không đụng vào
  if (/^(garden|city)\.html$/.test(file)) return;
  var ART = /^(garden|city|arcade|game-[a-z-]+|stickers|avatar|vocabulary|flashcard|flashcards|achievements|dictation|sentence-practice|practice-sentence-arrange|practice-quiz|reading-text|school-lesson|lesson-vocab|chat)\.html$/.test(file);
  var PICT = /(?:\p{Extended_Pictographic}|\p{Regional_Indicator}{2})(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*️?/gu;
  var HAS = /\p{Extended_Pictographic}/u;
  var HEAD = 'h1,h2,h3,h4,.btn,.vt-tab,.nav-links a,.nav-dropdown-menu a,.hx-tabs button,.sh-h,.sh-card h2,.tab,[role="tab"],summary,.fpill,.chip,.section-head p,.page-hero p,.crumb';
  var KEEP = '.keep-emoji,[class*="avatar"],[class*="emoji"],[class*="flag"],[class*="sticker"],[class*="badge-ico"],canvas,svg,textarea,input,code,pre,[contenteditable],[data-keep-emoji]';
  var SKIP_TAG = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CODE: 1, PRE: 1, NOSCRIPT: 1, OPTION: 1, TITLE: 1 };

  function clean(s) { return s.replace(PICT, '').replace(/[ \t]{2,}/g, ' ').replace(/^\s+(?=\S)/, function (m) { return m.indexOf('\n') >= 0 ? m : ''; }); }
  function inKeep(el) { return el && el.closest && el.closest(KEEP); }
  function textNodes(root, fn) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) { if (HAS.test(n.nodeValue) && !SKIP_TAG[n.parentNode.nodeName]) list.push(n); }
    list.forEach(fn);
  }
  // ô biểu tượng chỉ chứa 1 emoji → thay bằng biểu tượng nét mảnh cùng bộ với thanh điều hướng (không có tương đương thì ẩn ô)
  var MAP = { '🎧': 'headphones', '🗣': 'mic', '🎤': 'mic', '📖': 'reading', '📚': 'book', '✍': 'pencil', '✏': 'pencil', '📝': 'pencil', '📧': 'chat', '📬': 'chat', '💬': 'chat', '⭐': 'target', '✅': 'check', '📶': 'chart', '📊': 'chart', '💡': 'target', '🎯': 'target', '🔀': 'cards', '🏆': 'target', '🔔': 'clock', '⏳': 'clock', '⚠': 'clock', '📷': 'file', '📋': 'tasks', '📅': 'clock', '🔥': 'flame' };
  var ICOSEL = '[class*="ico"],[class*="icon"]';
  function iconBoxes(root) {
    var list = [];
    if (root.matches && root.matches(ICOSEL)) list.push(root);
    if (root.querySelectorAll) list.push.apply(list, root.querySelectorAll(ICOSEL));
    list.forEach(function (el) {
      if (el.children.length || inKeep(el) || el.closest('svg')) return;
      var t = (el.textContent || '').trim();
      if (!t || t.length > 8 || !HAS.test(t) || t.replace(PICT, '').trim()) return;
      var k = t.replace(/\uFE0F/g, '').codePointAt(0), key = String.fromCodePoint(k), name = MAP[key];
      if (name && window.ewtIcon) el.innerHTML = window.ewtIcon(name, 20); else { el.textContent = ''; el.style.display = 'none'; }
    });
  }
  function scrub(root) {
    if (!root || root.nodeType !== 1 && root.nodeType !== 11) return;
    var scope = root.nodeType === 11 ? root : root;
    iconBoxes(scope);
    var heads = [];
    if (root.nodeType === 1 && root.matches && root.matches(HEAD)) heads.push(root);
    if (scope.querySelectorAll) heads.push.apply(heads, scope.querySelectorAll(HEAD));
    heads.forEach(function (el) {
      if (inKeep(el)) return;
      textNodes(el, function (n) { var v = clean(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; });
    });
    if (ART) return;
    // dòng bắt đầu bằng emoji + dấu cách (kiểu "💡 Giải thích: …", "🎧 Nghe bài") ở mọi nơi trong nội dung
    textNodes(scope, function (n) {
      if (inKeep(n.parentNode)) return;
      var m = /^(\s*)((?:\p{Extended_Pictographic}|\p{Regional_Indicator}{2})(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*️?\s*)+/u.exec(n.nodeValue);
      if (m && /\s/.test(m[0].slice(-1) || '') ) n.nodeValue = n.nodeValue.slice(m[0].length);
    });
  }
  var queued = false, pend = [];
  function flush() { queued = false; var l = pend; pend = []; l.forEach(scrub); }
  function queue(n) { pend.push(n); if (!queued) { queued = true; (window.requestAnimationFrame || setTimeout)(flush); } }
  function start() {
    scrub(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'childList') m.addedNodes.forEach(function (n) { if (n.nodeType === 1) queue(n); else if (n.nodeType === 3 && n.parentNode && HAS.test(n.nodeValue)) queue(n.parentNode); });
        else if (m.type === 'characterData' && m.target.parentNode && HAS.test(m.target.nodeValue)) queue(m.target.parentNode);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

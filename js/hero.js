/* Khung điện thoại ở trang chủ: tự đổi vài màn hình (bài tập, flashcard, City, Garden); bấm tên để xem từng màn. */
(function () {
  'use strict';
  var stage = document.querySelector('.hx-stage'), tabs = document.querySelectorAll('.hx-tabs button'), imgs = document.querySelectorAll('.hx-screen img');
  if (!stage || !imgs.length) return;
  var cur = 0, want = 0, timer = null, seen = false, hold = false;
  var still = function () { return (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('fx-nomotion'); };
  function load(i) { var m = imgs[i]; if (m.getAttribute('data-src')) { m.src = m.getAttribute('data-src'); m.removeAttribute('data-src'); } return m; }
  function show(i) {
    want = i;
    [].forEach.call(tabs, function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    var m = load(i);
    function swap() { if (want !== i) return; imgs[cur].classList.remove('on'); m.classList.add('on'); cur = i; plan(); }
    if (m.complete && m.naturalWidth) swap(); else m.addEventListener('load', swap, { once: true });
  }
  function plan() {
    clearTimeout(timer);
    if (!seen || hold || document.hidden || still()) return;
    load((cur + 1) % imgs.length);                       // tải trước màn kế cho mượt
    timer = setTimeout(function () { show((cur + 1) % imgs.length); }, 3500);
  }
  [].forEach.call(tabs, function (b, i) { b.addEventListener('click', function () { show(i); plan(); }); });
  var phone = stage.querySelector('.hx-phone');
  phone.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hold = true; clearTimeout(timer); } });
  phone.addEventListener('pointerleave', function () { hold = false; plan(); });
  document.addEventListener('visibilitychange', plan);
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; plan(); }, { threshold: .2 }).observe(stage);
  else { seen = true; plan(); }
})();

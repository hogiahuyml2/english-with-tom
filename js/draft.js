/* Tự lưu bài đang viết vào máy học sinh: lỡ tải lại / tắt tab / mất mạng vẫn còn. Nộp xong thì xoá.
   EWTDraft(tên, collect, apply): collect() trả object cần lưu (null = chưa có gì); apply(object) đổ lại vào trang. */
window.EWTDraft = function (name, collect, apply) {
  'use strict';
  var key = null, done = false, last = '', pill = null, hide = null;
  function say(text, ms) {
    if (!pill) {
      pill = document.createElement('div'); pill.setAttribute('role', 'status');
      pill.style.cssText = 'position:fixed;left:12px;bottom:calc(74px + env(safe-area-inset-bottom,0px));z-index:8500;background:#14102e;color:#fff;border-radius:99px;padding:6px 14px;font-size:12.5px;font-weight:600;pointer-events:none;opacity:0;transition:opacity .3s;max-width:calc(100vw - 24px)';
      document.body.appendChild(pill);
    }
    pill.textContent = text; pill.style.opacity = '.92'; clearTimeout(hide); hide = setTimeout(function () { pill.style.opacity = '0'; }, ms || 1600);
  }
  function save() {
    if (!key || done) return;
    var data = collect(); if (!data) return;
    var s = JSON.stringify(data); if (s === last) return;
    try { localStorage.setItem(key, s); if (last) say('✓ Đã lưu nháp'); last = s; } catch (e) {}
  }
  var ready = fetch('/api/me', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (d) {
    key = 'ewtDraft_' + ((d.user && d.user.id) || 0) + '_' + name;   // máy dùng chung: nháp riêng từng tài khoản
    try {
      var old = JSON.parse(localStorage.getItem(key) || 'null');
      if (old) { apply(old); last = JSON.stringify(old); say('Đã khôi phục bài bạn đang viết dở', 4000); }
    } catch (e) {}
    setInterval(save, 2000);
  });
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
  return { ready: ready, clear: function () { done = true; try { if (key) localStorage.removeItem(key); } catch (e) {} } };
};

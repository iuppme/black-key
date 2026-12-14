// iupp.me: registers the offline copy and says so when there is no connection.
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
  // A page shown inside the homepage panel leaves the notice to the homepage.
  var framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (framed) return;
  var bar = null;
  function build() {
    bar = document.createElement('div');
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    bar.style.cssText = 'position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom, 0px));transform:translateX(-50%);' +
      'z-index:2147483000;max-width:min(92vw,560px);box-sizing:border-box;padding:10px 16px;border-radius:14px;' +
      'background:#111;color:#fff;font:13px/1.5 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;' +
      'text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.28);display:none;';
    var en = document.createElement('div');
    en.textContent = 'You are offline. This is a saved copy; the guestbook and new photos need a connection.';
    var zh = document.createElement('div');
    zh.lang = 'zh-Hant';
    zh.style.cssText = 'opacity:.82;letter-spacing:.06em;margin-top:2px;';
    zh.textContent = '\u76ee\u524d\u96e2\u7dda\uff0c\u986f\u793a\u7684\u662f\u5df2\u4fdd\u5b58\u7684\u7248\u672c\uff1b\u7559\u8a00\u677f\u548c\u65b0\u7167\u7247\u9700\u8981\u9023\u7dda\u3002';
    bar.appendChild(en); bar.appendChild(zh);
    document.body.appendChild(bar);
  }
  function update() {
    if (!document.body) return;
    if (!bar) build();
    bar.style.display = navigator.onLine === false ? 'block' : 'none';
  }
  window.addEventListener('offline', update);
  window.addEventListener('online', update);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', update);
  else update();
})();

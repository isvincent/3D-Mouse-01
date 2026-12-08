/* PWA：註冊 Service Worker、顯示「安裝 App」與「有新版本」提示 */
(() => {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;

  const DISMISS_KEY = 'pwa-install-dismissed-at';
  const DISMISS_DAYS = 7;
  const theme = (document.querySelector('meta[name="theme-color"]') || {}).content || '#1f2937';

  // ---- 提示框樣式（獨立於各頁面樣式） ----
  const style = document.createElement('style');
  style.textContent = `
    #pwa-toast{position:fixed;z-index:9999;left:50%;transform:translateX(-50%);
      top:calc(84px + env(safe-area-inset-top));max-width:calc(100vw - 24px);
      display:flex;align-items:center;gap:10px;padding:10px 12px 10px 16px;border-radius:14px;
      background:${theme};color:#fff;box-shadow:0 8px 28px rgba(0,0,0,.35);
      font:600 14px/1.4 system-ui,"Noto Sans TC","Microsoft JhengHei",sans-serif}
    #pwa-toast[hidden]{display:none}
    #pwa-toast button{min-height:36px;border-radius:10px;padding:0 12px;cursor:pointer;
      font:inherit;border:1px solid rgba(255,255,255,.55);background:rgba(255,255,255,.14);color:#fff}
    #pwa-toast button.pwa-main{background:#fff;color:${theme};border-color:#fff}
    #pwa-toast button:focus-visible{outline:3px solid #fde68a;outline-offset:2px}
    @media print{#pwa-toast{display:none!important}}`;
  document.head.appendChild(style);

  const toast = document.createElement('div');
  toast.id = 'pwa-toast';
  toast.setAttribute('role', 'status');
  toast.hidden = true;
  document.body.appendChild(toast);

  let hideTimer;
  function showToast(text, mainLabel, onMain, onClose) {
    toast.replaceChildren();
    const span = document.createElement('span');
    span.textContent = text;
    const main = document.createElement('button');
    main.className = 'pwa-main';
    main.textContent = mainLabel;
    main.onclick = () => { toast.hidden = true; onMain(); };
    const close = document.createElement('button');
    close.textContent = '稍後';
    close.setAttribute('aria-label', '關閉提示');
    close.onclick = () => { toast.hidden = true; if (onClose) onClose(); };
    toast.append(span, main, close);
    toast.hidden = false;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { toast.hidden = true; }, 15000);
  }

  // ---- 安裝提示（Chrome／Edge／Android） ----
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    let dismissedAt = 0;
    try { dismissedAt = +localStorage.getItem(DISMISS_KEY) || 0; } catch (_) {}
    if (Date.now() - dismissedAt < DISMISS_DAYS * 864e5) return;
    showToast('可安裝成 App，離線也能使用', '安裝', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice.catch(() => {});
      deferredPrompt = null;
    }, () => {
      try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (_) {}
    });
  });
  window.addEventListener('appinstalled', () => { toast.hidden = true; deferredPrompt = null; });

  // ---- 註冊 Service Worker 與更新提示 ----
  // 首次安裝時頁面尚未受 Service Worker 控制，不應顯示「已更新」
  const hadController = !!navigator.serviceWorker.controller;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.addEventListener('updatefound', () => {
        const sw = reg.installing;
        if (!sw) return;
        sw.addEventListener('statechange', () => {
          if (sw.state === 'activated' && hadController) {
            showToast('網站已更新', '重新整理', () => location.reload());
          }
        });
      });
    }).catch(err => console.warn('Service Worker 註冊失敗：', err));
  });
})();

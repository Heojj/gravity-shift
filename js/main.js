(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  function bootstrap() {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;
    const ui = new GS.UIManager();
    GS.instance = new GS.Game(canvas, ui);
    if (GS.I18n && GS.I18n.init) {
      GS.I18n.init();
    }

    // Register offline-capable PWA Service Worker on http(s) origins (bypass HTTP cache for sw.js itself!)
    if (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      window.location &&
      (window.location.protocol === 'https:' || window.location.protocol === 'http:')
    ) {
      navigator.serviceWorker
        .register('./sw.js', { updateViaCache: 'none' })
        .then((reg) => {
          if (reg && reg.update) reg.update().catch(() => {});
        })
        .catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
})(window);

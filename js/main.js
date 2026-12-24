(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  function bootstrap() {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;
    const ui = new GS.UIManager();
    GS.instance = new GS.Game(canvas, ui);

    // Register offline-capable PWA Service Worker on http(s) origins
    if (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      window.location &&
      (window.location.protocol === 'https:' || window.location.protocol === 'http:')
    ) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
})(window);

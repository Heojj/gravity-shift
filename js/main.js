(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  function bootstrap() {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;
    const ui = new GS.UIManager();
    GS.instance = new GS.Game(canvas, ui);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
})(window);

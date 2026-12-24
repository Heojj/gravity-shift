(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  const FALLBACK_KEYBINDS = {
    left: 'KeyA',
    right: 'KeyD',
    jump: 'KeyW',
    flip: 'Space',
    restart: 'KeyR',
  };

  class InputManager {
    static formatKeyCode(code) {
      const s = String(code || '');
      if (!s) return '?';
      if (s === 'Space') return 'SPACE';
      if (s === 'ArrowLeft') return '◀';
      if (s === 'ArrowRight') return '▶';
      if (s === 'ArrowUp') return '▲';
      if (s === 'ArrowDown') return '▼';
      if (s === 'ShiftLeft' || s === 'ShiftRight') return 'SHIFT';
      if (s === 'ControlLeft' || s === 'ControlRight') return 'CTRL';
      if (s === 'AltLeft' || s === 'AltRight') return 'ALT';
      if (s === 'Enter' || s === 'NumpadEnter') return 'ENTER';
      if (s === 'Tab') return 'TAB';
      if (s.startsWith('Key') && s.length === 4) return s.slice(3);
      if (s.startsWith('Digit') && s.length === 6) return s.slice(5);
      if (s.startsWith('Numpad')) return 'NUM ' + s.slice(6);
      return s.toUpperCase();
    }

    constructor() {
      this.keybinds = Object.assign({}, GS.DEFAULT_KEYBINDS || FALLBACK_KEYBINDS);
      this._captureCallback = null;
      this.held = {
        left: false,
        right: false,
        jump: false,
        flip: false,
      };
      this.touchHeld = {
        left: false,
        right: false,
        jump: false,
      };
      this.padHeld = {
        left: false,
        right: false,
        jump: false,
      };
      this._padPrev = {
        jump: false,
        flip: false,
        pause: false,
        restart: false,
      };
      this.jumpBufferTimer = 0;
      this.flipBufferTimer = 0;
      this.callbacks = {
        pause: null,
        restart: null,
        anyInput: null,
      };
      this._bound = false;
      this._touchPointers = new Map();

      this._onKeyDown = this._onKeyDown.bind(this);
      this._onKeyUp = this._onKeyUp.bind(this);
      this._onBlur = this._onBlur.bind(this);
      this._onVisibilityChange = this._onVisibilityChange.bind(this);
    }

    bind(callbacks) {
      this.callbacks = Object.assign(this.callbacks, callbacks || {});
      if (this._bound || typeof window === 'undefined') return;
      this._bound = true;

      window.addEventListener('keydown', this._onKeyDown, { passive: false });
      window.addEventListener('keyup', this._onKeyUp);
      window.addEventListener('blur', this._onBlur);
      document.addEventListener('visibilitychange', this._onVisibilityChange);
    }

    unbind() {
      if (!this._bound || typeof window === 'undefined') return;
      this._bound = false;

      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('blur', this._onBlur);
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
    }

    bindTouchButtons(container) {
      if (!container || container.dataset.bound === '1') return;
      container.dataset.bound = '1';

      const buttons = container.querySelectorAll('[data-action]');
      buttons.forEach((btn) => {
        const action = btn.dataset.action;

        const press = (e) => {
          e.preventDefault();
          if (this.callbacks.anyInput) this.callbacks.anyInput();
          if (e.pointerId !== undefined && btn.setPointerCapture) {
            try {
              btn.setPointerCapture(e.pointerId);
            } catch (_err) {
              // ignore
            }
          }
          this._touchPointers.set(e.pointerId, { action, btn });
          btn.classList.add('is-active');

          if (action === 'left') this.touchHeld.left = true;
          else if (action === 'right') this.touchHeld.right = true;
          else if (action === 'jump') {
            this.touchHeld.jump = true;
            this.triggerJump();
          }
          else if (action === 'flip') this.triggerFlip();
          else if (action === 'pause' && this.callbacks.pause) this.callbacks.pause();
          else if (action === 'restart' && this.callbacks.restart) this.callbacks.restart();
        };

        const release = (e) => {
          e.preventDefault();
          const entry = this._touchPointers.get(e.pointerId);
          if (entry) {
            entry.btn.classList.remove('is-active');
            this._touchPointers.delete(e.pointerId);
          } else {
            btn.classList.remove('is-active');
          }
          this._recomputeTouchMove();
        };

        btn.addEventListener('pointerdown', press, { passive: false });
        btn.addEventListener('pointerup', release, { passive: false });
        btn.addEventListener('pointercancel', release, { passive: false });
        btn.addEventListener('lostpointercapture', release, { passive: false });
      });
    }

    _recomputeTouchMove() {
      let left = false;
      let right = false;
      let jump = false;
      for (const entry of this._touchPointers.values()) {
        if (entry.action === 'left') left = true;
        if (entry.action === 'right') right = true;
        if (entry.action === 'jump') jump = true;
      }
      this.touchHeld.left = left;
      this.touchHeld.right = right;
      this.touchHeld.jump = jump;
    }

    setKeybinds(binds) {
      this.keybinds = Object.assign({}, GS.DEFAULT_KEYBINDS || FALLBACK_KEYBINDS, binds || {});
      this.held.left = false;
      this.held.right = false;
      this.held.jump = false;
      this.held.flip = false;
    }

    getKeybinds() {
      return Object.assign({}, this.keybinds);
    }

    startKeyCapture(callback) {
      this._captureCallback = typeof callback === 'function' ? callback : null;
      this.clearAll();
    }

    cancelKeyCapture() {
      this._captureCallback = null;
    }

    isCapturing() {
      return Boolean(this._captureCallback);
    }

    _isBoundToOther(code, action) {
      for (const k of Object.keys(this.keybinds)) {
        if (k !== action && this.keybinds[k] === code) return true;
      }
      return false;
    }

    _matchesAction(code, action) {
      if (this.keybinds[action] === code) return true;
      // Preserve secondary convenience bindings unless explicitly reassigned to another action
      if (action === 'left' && code === 'ArrowLeft' && !this._isBoundToOther(code, 'left')) return true;
      if (action === 'right' && code === 'ArrowRight' && !this._isBoundToOther(code, 'right')) return true;
      if (action === 'jump' && code === 'ArrowUp' && !this._isBoundToOther(code, 'jump')) return true;
      if (action === 'restart' && code === 'Tab' && !this._isBoundToOther(code, 'restart')) return true;
      return false;
    }

    _onKeyDown(e) {
      const code = e.code;

      // Keybind rebinding capture mode
      if (this._captureCallback) {
        e.preventDefault();
        if (e.stopPropagation) e.stopPropagation();
        const cb = this._captureCallback;
        this._captureCallback = null;
        if (code === 'Escape') {
          cb(null);
        } else {
          cb(code);
        }
        return;
      }

      const tag = e.target && e.target.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      const isLeft = this._matchesAction(code, 'left');
      const isRight = this._matchesAction(code, 'right');
      const isJump = this._matchesAction(code, 'jump');
      const isFlip = this._matchesAction(code, 'flip');
      const isRestart = this._matchesAction(code, 'restart');

      if ((isLeft || isRight || isJump || isFlip || isRestart || code === 'Escape') && !isTyping) {
        e.preventDefault();
      }

      if (this.callbacks.anyInput) this.callbacks.anyInput();
      if (isTyping && code !== 'Escape') return;

      if (isLeft) {
        this.held.left = true;
      } else if (isRight) {
        this.held.right = true;
      } else if (isJump) {
        if (!e.repeat && !this.held.jump) {
          this.triggerJump();
        }
        this.held.jump = true;
      } else if (isFlip) {
        if (!e.repeat && !this.held.flip) {
          this.triggerFlip();
        }
        this.held.flip = true;
      } else if (code === 'Escape') {
        if (!e.repeat && this.callbacks.pause) {
          this.callbacks.pause();
        }
      } else if (isRestart) {
        if (!e.repeat && this.callbacks.restart) {
          this.callbacks.restart();
        }
      }
    }

    _onKeyUp(e) {
      const code = e.code;
      if (this._matchesAction(code, 'left')) this.held.left = false;
      if (this._matchesAction(code, 'right')) this.held.right = false;
      if (this._matchesAction(code, 'jump')) this.held.jump = false;
      if (this._matchesAction(code, 'flip')) this.held.flip = false;
    }

    _onBlur() {
      this.clearAll();
    }

    _onVisibilityChange() {
      if (typeof document !== 'undefined' && document.hidden) {
        this.clearAll();
      }
    }

    clearAll() {
      this.held.left = false;
      this.held.right = false;
      this.held.jump = false;
      this.held.flip = false;
      this.touchHeld.left = false;
      this.touchHeld.right = false;
      this.touchHeld.jump = false;
      this.padHeld.left = false;
      this.padHeld.right = false;
      this.padHeld.jump = false;
      this.jumpBufferTimer = 0;
      this.flipBufferTimer = 0;
      for (const entry of this._touchPointers.values()) {
        if (entry.btn) entry.btn.classList.remove('is-active');
      }
      this._touchPointers.clear();
    }

    triggerJump() {
      this.jumpBufferTimer = GS.CONFIG.JUMP_BUFFER;
    }

    triggerFlip() {
      this.flipBufferTimer = GS.CONFIG.FLIP_BUFFER;
    }

    pollGamepad() {
      if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      let pad = null;
      for (let i = 0; i < pads.length; i++) {
        if (pads[i] && pads[i].connected) {
          pad = pads[i];
          break;
        }
      }
      if (!pad) {
        this.padHeld.left = false;
        this.padHeld.right = false;
        this.padHeld.jump = false;
        return;
      }

      const btn = (idx) => Boolean(pad.buttons[idx] && pad.buttons[idx].pressed);
      const axisX = pad.axes && pad.axes.length > 0 ? pad.axes[0] : 0;

      this.padHeld.left = axisX < -0.35 || btn(14);
      this.padHeld.right = axisX > 0.35 || btn(15);

      const jumpNow = btn(0); // A / Cross
      this.padHeld.jump = jumpNow;
      const flipNow = btn(2) || btn(5) || btn(7) || btn(4); // X / Square / RB / RT / LB
      const pauseNow = btn(9); // Start
      const restartNow = btn(3) || btn(8); // Y / Triangle / Back

      if ((jumpNow || flipNow || pauseNow || restartNow || this.padHeld.left || this.padHeld.right) && this.callbacks.anyInput) {
        this.callbacks.anyInput();
      }
      if (jumpNow && !this._padPrev.jump) this.triggerJump();
      if (flipNow && !this._padPrev.flip) this.triggerFlip();
      if (pauseNow && !this._padPrev.pause && this.callbacks.pause) this.callbacks.pause();
      if (restartNow && !this._padPrev.restart && this.callbacks.restart) this.callbacks.restart();

      this._padPrev.jump = jumpNow;
      this._padPrev.flip = flipNow;
      this._padPrev.pause = pauseNow;
      this._padPrev.restart = restartNow;
    }

    getMoveAxis() {
      const left = this.held.left || this.touchHeld.left || this.padHeld.left;
      const right = this.held.right || this.touchHeld.right || this.padHeld.right;
      return (right ? 1 : 0) - (left ? 1 : 0);
    }

    isJumpHeld() {
      return Boolean(this.held.jump || this.touchHeld.jump || this.padHeld.jump);
    }

    consumeJump() {
      if (this.jumpBufferTimer > 0) {
        this.jumpBufferTimer = 0;
        return true;
      }
      return false;
    }

    consumeFlip() {
      if (this.flipBufferTimer > 0) {
        this.flipBufferTimer = 0;
        return true;
      }
      return false;
    }

    tickTimers(dt) {
      if (this.jumpBufferTimer > 0) this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      if (this.flipBufferTimer > 0) this.flipBufferTimer = Math.max(0, this.flipBufferTimer - dt);
    }
  }

  GS.InputManager = InputManager;
})(typeof window !== 'undefined' ? window : globalThis);

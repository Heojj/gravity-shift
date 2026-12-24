(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  class Game {
    constructor(canvas, ui) {
      this.canvas = canvas;
      this.ui = ui;
      this.storage = new GS.StorageManager();
      this.audio = new GS.AudioManager(this.storage.getSettings());
      this.input = new GS.InputManager();
      this.particles = new GS.ParticleSystem();
      this.renderer = new GS.Renderer(canvas);

      this.state = GS.CONFIG.STATE.MENU;
      this.currentLevelIndex = 0;
      this.world = null;

      this.camera = {
        x: 0,
        y: 0,
        shakeTime: 0,
        shakeMag: 0,
        shakeX: 0,
        shakeY: 0,
      };
      this.screenFlash = 0;
      this.menuTime = 0;
      this.accumulator = 0;
      this.lastTimestamp = 0;
      this.rafId = null;
      this.currentScale = 1;
      this._deathDelayTimer = 0;
      this._pendingFail = false;

      this._loop = this._loop.bind(this);
      this._onResize = this._onResize.bind(this);

      this.ui.attachGame(this);
      this.input.bind({
        pause: () => this.togglePause(),
        restart: () => {
          if (this.state === GS.CONFIG.STATE.PLAYING || this.state === GS.CONFIG.STATE.FAILED) {
            this.restartLevel();
          }
        },
        anyInput: () => this.audio.unlock(),
      });

      const touchEl = document.getElementById('touch-controls');
      if (touchEl) this.input.bindTouchButtons(touchEl);

      window.addEventListener('resize', this._onResize);
      this._applyTouchControlsVisibility();
      this.ui.showMenu();
      this.startLoop();
    }

    startLoop() {
      if (this.rafId !== null) return;
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this._loop);
    }

    _onResize() {
      this.renderer.resize();
      if (this.world) {
        this._snapCameraToPlayer();
      }
      this._applyTouchControlsVisibility();
    }

    _applyTouchControlsVisibility() {
      const mode = this.storage.getSettings().touchControls;
      const touchEl = document.getElementById('touch-controls');
      if (!touchEl) return;
      const isCoarse =
        typeof window !== 'undefined' &&
        (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window || window.innerWidth <= 900);

      const show =
        this.state === GS.CONFIG.STATE.PLAYING &&
        (mode === 'on' || (mode === 'auto' && isCoarse));
      touchEl.classList.toggle('is-visible', show);
    }

    startLevel(levelIndex) {
      const idx = Math.max(0, Math.min(GS.LEVELS.length - 1, levelIndex));
      this.currentLevelIndex = idx;
      const levelDef = GS.LEVELS[idx];

      // Clean teardown of prior level state
      this.particles.clear();
      this.input.clearAll();
      this.accumulator = 0;
      this._pendingFail = false;
      this._deathDelayTimer = 0;
      this.screenFlash = 0;
      this.camera.shakeTime = 0;

      this.world = GS.PhysicsEngine.createWorld(levelDef);
      this.state = GS.CONFIG.STATE.PLAYING;
      this.audio.unlock();
      this.audio.setPaused(false);
      this.audio.setGravityMood(this.world.player.gravityDir === -1);

      this._snapCameraToPlayer();
      this.ui.showGameplay(this.world);
      this._applyTouchControlsVisibility();
    }

    restartLevel() {
      this.startLevel(this.currentLevelIndex);
    }

    respawnFromCheckpoint() {
      if (!this.world) return;
      this.particles.clear();
      this.input.clearAll();
      this.accumulator = 0;
      this._pendingFail = false;
      this._deathDelayTimer = 0;

      GS.PhysicsEngine.respawnPlayer(this.world);
      this.state = GS.CONFIG.STATE.PLAYING;
      this.audio.setPaused(false);
      this.audio.setGravityMood(this.world.player.gravityDir === -1);
      this._snapCameraToPlayer();
      this.ui.showGameplay(this.world);
      this._applyTouchControlsVisibility();
    }

    nextLevel() {
      if (this.currentLevelIndex + 1 < GS.LEVELS.length) {
        this.startLevel(this.currentLevelIndex + 1);
      } else {
        this.returnToMenu();
      }
    }

    togglePause() {
      if (this.state === GS.CONFIG.STATE.PLAYING) {
        this.state = GS.CONFIG.STATE.PAUSED;
        this.input.clearAll();
        this.audio.setPaused(true);
        this.ui.showPause();
        this._applyTouchControlsVisibility();
      } else if (this.state === GS.CONFIG.STATE.PAUSED) {
        this.resumeGame();
      }
    }

    resumeGame() {
      if (this.state !== GS.CONFIG.STATE.PAUSED) return;
      this.state = GS.CONFIG.STATE.PLAYING;
      this.accumulator = 0;
      this.lastTimestamp = performance.now();
      this.audio.setPaused(false);
      this.ui.hideModalsForGameplay();
      this._applyTouchControlsVisibility();
    }

    returnToMenu() {
      this.state = GS.CONFIG.STATE.MENU;
      this.world = null;
      this.particles.clear();
      this.input.clearAll();
      this.accumulator = 0;
      this.audio.setPaused(false);
      this.audio.setGravityMood(false);
      this.ui.showMenu();
      this._applyTouchControlsVisibility();
    }

    updateSettings(partial) {
      const updated = this.storage.updateSettings(partial);
      this.audio.applySettings(updated);
      this._applyTouchControlsVisibility();
      return updated;
    }

    _triggerShake(mag, duration) {
      if (!this.storage.getSettings().screenShake) return;
      this.camera.shakeMag = Math.max(this.camera.shakeMag, mag);
      this.camera.shakeTime = Math.max(this.camera.shakeTime, duration);
    }

    _snapCameraToPlayer() {
      if (!this.world) return;
      const targetViewH = Math.min(this.world.height, 680);
      const scale = Math.max(0.55, Math.min(1.25, this.renderer.viewH / targetViewH));
      this.currentScale = scale;
      const visibleW = this.renderer.viewW / scale;
      const visibleH = this.renderer.viewH / scale;
      const p = this.world.player;

      const desiredX = p.x + p.w * 0.5 - visibleW * 0.38;
      const desiredY = p.y + p.h * 0.5 - visibleH * 0.5;
      this.camera.x = Math.max(0, Math.min(Math.max(0, this.world.width - visibleW), desiredX));
      this.camera.y = Math.max(0, Math.min(Math.max(0, this.world.height - visibleH), desiredY));
    }

    _updateCamera(dt) {
      if (!this.world) return;
      const visibleW = this.renderer.viewW / this.currentScale;
      const visibleH = this.renderer.viewH / this.currentScale;
      const p = this.world.player;

      const lookAhead = p.facing * 75 + p.vx * 0.14;
      const desiredX = p.x + p.w * 0.5 + lookAhead - visibleW * 0.42;
      const desiredY = p.y + p.h * 0.5 - visibleH * 0.5;

      const maxX = Math.max(0, this.world.width - visibleW);
      const maxY = Math.max(0, this.world.height - visibleH);
      const clampedX = Math.max(0, Math.min(maxX, desiredX));
      const clampedY = Math.max(0, Math.min(maxY, desiredY));

      const smooth = 1 - Math.exp(-8.5 * dt);
      this.camera.x += (clampedX - this.camera.x) * smooth;
      this.camera.y += (clampedY - this.camera.y) * smooth;

      if (this.camera.shakeTime > 0) {
        this.camera.shakeTime = Math.max(0, this.camera.shakeTime - dt);
        const intensity = this.camera.shakeMag * (this.camera.shakeTime / 0.25);
        this.camera.shakeX = (Math.random() - 0.5) * 2 * Math.min(this.camera.shakeMag, intensity);
        this.camera.shakeY = (Math.random() - 0.5) * 2 * Math.min(this.camera.shakeMag, intensity);
        if (this.camera.shakeTime <= 0) {
          this.camera.shakeMag = 0;
          this.camera.shakeX = 0;
          this.camera.shakeY = 0;
        }
      }
    }

    _handlePhysicsEvents(events) {
      for (const ev of events) {
        switch (ev.type) {
          case 'flip':
            this.particles.spawnGravityFlip(ev.x, ev.y, ev.gravityDir);
            this.audio.playGravityFlip(ev.gravityDir);
            this.audio.setGravityMood(ev.gravityDir === -1);
            this.screenFlash = 1.0;
            this._triggerShake(4.2, 0.14);
            break;
          case 'jump':
            this.particles.spawnJump(ev.x, ev.y, ev.gravityDir);
            this.audio.playJump();
            break;
          case 'land':
            this.particles.spawnLand(ev.x, ev.y, ev.gravityDir);
            this.audio.playLand();
            if (ev.impact > 520) this._triggerShake(2.8, 0.09);
            break;
          case 'step':
            this.particles.spawnStep(ev.x, ev.y, ev.gravityDir);
            this.audio.playStep();
            break;
          case 'crystal':
            this.particles.spawnCrystal(ev.x, ev.y, ev.points);
            this.audio.playCrystal(ev.count);
            break;
          case 'relic':
            this.particles.spawnRelic(ev.x, ev.y, ev.points);
            this.audio.playRelic();
            this._triggerShake(4, 0.16);
            break;
          case 'checkpoint':
            this.particles.spawnCheckpoint(ev.x, ev.y);
            this.audio.playCheckpoint();
            break;
          case 'switch':
            this.particles.spawnSwitch(ev.x, ev.y);
            this.audio.playSwitch();
            this._triggerShake(3.5, 0.14);
            break;
          case 'flux':
            this.particles.spawnFlux(ev.x, ev.y);
            this.audio.playFlux();
            this.screenFlash = 0.65;
            break;
          case 'boost':
            this.particles.spawnBoost(ev.x, ev.y);
            this.audio.playBoost();
            this._triggerShake(3.5, 0.12);
            break;
          case 'death':
            this.world.deaths += 1;
            this.particles.spawnDeath(ev.x, ev.y);
            this.audio.playDeath();
            this._triggerShake(9, 0.28);
            this._pendingFail = true;
            this._deathDelayTimer = 0.52;
            break;
          case 'portal':
            this._onLevelComplete(ev.x, ev.y);
            break;
        }
      }
    }

    _onLevelComplete(px, py) {
      this.particles.spawnPortalClear(px, py);
      this.audio.playLevelComplete();
      this.state = GS.CONFIG.STATE.LEVEL_COMPLETE;
      this.input.clearAll();
      this._applyTouchControlsVisibility();

      const result = GS.PhysicsEngine.evaluateClear(this.world);
      const { isNewBest } = this.storage.recordLevelClear(result, GS.LEVELS.length);
      this.ui.showLevelComplete(result, isNewBest, this.currentLevelIndex + 1 < GS.LEVELS.length);
    }

    _loop(timestamp) {
      const rawDt = (timestamp - this.lastTimestamp) / 1000;
      this.lastTimestamp = timestamp;
      const dt = Math.min(GS.CONFIG.MAX_FRAME_DT, Math.max(0, rawDt));

      if (this.state === GS.CONFIG.STATE.MENU) {
        this.menuTime += dt;
        this.renderer.renderMenuScene(this.menuTime);
      } else if (this.world) {
        // Strictly freeze ALL simulation, timers, particles & camera shake while PAUSED
        if (this.state === GS.CONFIG.STATE.PLAYING) {
          this.accumulator += dt;
          const fixedDt = GS.CONFIG.FIXED_DT;
          while (this.accumulator >= fixedDt) {
            if (!this._pendingFail) {
              const events = GS.PhysicsEngine.step(this.world, this.input, fixedDt);
              this._handlePhysicsEvents(events);
            } else {
              this._deathDelayTimer -= fixedDt;
              if (this._deathDelayTimer <= 0) {
                this._pendingFail = false;
                this.state = GS.CONFIG.STATE.FAILED;
                this._applyTouchControlsVisibility();
                this.ui.showFailed(this.world);
              }
            }
            this.particles.update(fixedDt);
            this._updateCamera(fixedDt);
            if (this.screenFlash > 0) this.screenFlash = Math.max(0, this.screenFlash - fixedDt * 3.4);
            this.accumulator -= fixedDt;
            if (this.state !== GS.CONFIG.STATE.PLAYING) break;
          }
          this.ui.updateHud(this.world);
        } else if (this.state === GS.CONFIG.STATE.LEVEL_COMPLETE || this.state === GS.CONFIG.STATE.FAILED) {
          // Allow post-clear/post-death celebration/explosion particles to settle smoothly
          this.particles.update(dt);
          if (this.screenFlash > 0) this.screenFlash = Math.max(0, this.screenFlash - dt * 2.5);
        }

        this.currentScale = this.renderer.renderWorld(this.world, this.camera, this.particles, this.screenFlash);
      }

      this.rafId = requestAnimationFrame(this._loop);
    }
  }

  GS.Game = Game;
})(typeof window !== 'undefined' ? window : globalThis);

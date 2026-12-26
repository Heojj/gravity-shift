(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.viewW = GS.CONFIG.VIEW_WIDTH;
      this.viewH = GS.CONFIG.VIEW_HEIGHT;
      this.dpr = 1;
      this.isMobile = this._detectMobile();
      this.qualityMode = 'auto'; // 'auto' | 'high' | 'standard'
      this._glowSprites = new Map();
      this._menuBgCache = null;

      // Deterministic distant cyberpunk facility skyline spires (parallax 0.11)
      this.spires = [];
      for (let i = 0; i < 18; i++) {
        this.spires.push({
          x: i * 118,
          w: 34 + ((i * 23) % 44),
          h: 110 + ((i * 53) % 190),
          topSpire: i % 3 === 0,
          beaconPhase: i * 1.15,
        });
      }

      // Pre-generate deterministic starfield & architectural background pillars
      this.stars = [];
      for (let i = 0; i < 95; i++) {
        this.stars.push({
          x: ((i * 197.3) % 1) * 1600,
          y: ((i * 353.7) % 1) * 900,
          r: 0.7 + ((i * 13) % 10) * 0.14,
          parallax: 0.08 + ((i * 7) % 5) * 0.04,
          phase: i * 0.8,
        });
      }

      this.motes = [];
      for (let i = 0; i < 42; i++) {
        this.motes.push({
          x: (i * 97) % 1400,
          y: (i * 59) % 800,
          speed: 18 + (i % 5) * 11,
          size: 1.5 + (i % 3) * 0.9,
          alpha: 0.16 + (i % 4) * 0.08,
        });
      }

      this.resize();
    }

    _detectMobile() {
      if (typeof window === 'undefined') return false;
      const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      const touch = 'ontouchstart' in window || (navigator && navigator.maxTouchPoints > 0);
      return Boolean(coarse || (touch && Math.min(window.innerWidth, window.innerHeight) <= 920) || window.innerWidth <= 900);
    }

    getEffectiveQuality() {
      if (this.qualityMode === 'standard') return 'standard';
      if (this.qualityMode === 'high') return 'high';
      return this.isMobile ? 'standard' : 'high';
    }

    setQuality(mode) {
      if (mode === 'standard' || mode === 'high' || mode === 'auto') {
        this.qualityMode = mode;
      } else {
        this.qualityMode = 'auto';
      }
    }

    _getGlowSprite(rgbaCenter) {
      if (this._glowSprites.has(rgbaCenter)) return this._glowSprites.get(rgbaCenter);
      if (typeof document === 'undefined' || !document.createElement) return null;
      const size = 64;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      if (!octx) return null;
      const half = size * 0.5;
      const g = octx.createRadialGradient(half, half, 1, half, half, half);
      g.addColorStop(0, rgbaCenter);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      octx.fillStyle = g;
      octx.fillRect(0, 0, size, size);
      this._glowSprites.set(rgbaCenter, off);
      return off;
    }

    resize() {
      if (!this.canvas) return;
      this.isMobile = this._detectMobile();
      const parent = this.canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
      const vv = typeof window !== 'undefined' && window.visualViewport ? window.visualViewport : null;
      const cssW = Math.max(320, Math.floor(rect.width || (vv ? vv.width : window.innerWidth)));
      const cssH = Math.max(240, Math.floor(rect.height || (vv ? vv.height : window.innerHeight)));
      const rawDpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
      // Cap mobile DPR to 1.25 (cuts GPU pixel fill by ~65% while staying crisp)
      const maxDpr = this.isMobile ? 1.25 : 2;
      let dpr = Math.min(rawDpr, maxDpr);
      if (this.isMobile && cssW * cssH * dpr * dpr > 1280 * 720 * 1.15) {
        dpr = Math.max(1, Math.sqrt((1280 * 720 * 1.15) / (cssW * cssH)));
      }
      this.dpr = Number(dpr.toFixed(2));

      this.canvas.width = Math.floor(cssW * this.dpr);
      this.canvas.height = Math.floor(cssH * this.dpr);
      this.canvas.style.width = cssW + 'px';
      this.canvas.style.height = cssH + 'px';
      this.viewW = cssW;
      this.viewH = cssH;
      this._menuBgCache = null;
    }

    /**
     * Render animated futuristic background for Main Menu.
     */
    renderMenuScene(time, characterId, paintId) {
      const ctx = this.ctx;
      const w = this.viewW;
      const h = this.viewH;
      const theme = GS.CONFIG.THEMES[0];

      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      // Deep gradient backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#030611');
      grad.addColorStop(0.55, '#081226');
      grad.addColorStop(1, '#0c0820');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Drifting nebula bloom (skip expensive full-screen radial gradients on mobile)
      if (!this.isMobile) {
        const rad1 = ctx.createRadialGradient(w * 0.25, h * 0.35, 10, w * 0.25, h * 0.35, Math.max(w, h) * 0.45);
        rad1.addColorStop(0, 'rgba(0, 229, 255, 0.13)');
        rad1.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.fillStyle = rad1;
        ctx.fillRect(0, 0, w, h);

        const rad2 = ctx.createRadialGradient(w * 0.78, h * 0.65, 10, w * 0.78, h * 0.65, Math.max(w, h) * 0.48);
        rad2.addColorStop(0, 'rgba(168, 85, 247, 0.15)');
        rad2.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = rad2;
        ctx.fillRect(0, 0, w, h);
      }

      // Stars (halved on mobile for fast canvas paint)
      const starStep = this.isMobile ? 2 : 1;
      for (let i = 0; i < this.stars.length; i += starStep) {
        const s = this.stars[i];
        const sx = (s.x - time * 14 * s.parallax + 3200) % w;
        const sy = s.y % h;
        const twinkle = 0.4 + 0.5 * Math.sin(time * 1.8 + s.phase);
        ctx.fillStyle = `rgba(186, 230, 253, ${twinkle.toFixed(2)})`;
        ctx.fillRect(sx, sy, s.r * 2, s.r * 2);
      }

      // Perspective tech grid (floor & ceiling symmetry)
      const gridScroll = (time * 32) % 60;
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let x = -gridScroll; x < w + 60; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 60) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Silhouetted sci-fi facility columns
      const colSpacing = 220;
      const offset = (time * 24) % colSpacing;
      ctx.fillStyle = 'rgba(10, 22, 44, 0.55)';
      for (let x = -offset; x < w + colSpacing; x += colSpacing) {
        ctx.fillRect(x, 0, 44, h);
        ctx.fillStyle = 'rgba(0, 229, 255, 0.12)';
        ctx.fillRect(x + 42, 0, 2, h);
        ctx.fillStyle = 'rgba(10, 22, 44, 0.55)';
      }

      // Central anti-gravity singularity Hero centerpiece (right side visual anchor)
      const cx = w * 0.72;
      const cy = h * 0.46;
      const baseR = Math.min(w, h) * 0.25;
      const breathe = 0.5 + 0.5 * Math.sin(time * 1.4);

      ctx.save();
      ctx.translate(cx, cy);

      // Large, soft cyan-purple radial aura behind orbit rings & explorer
      if (!this.isMobile) {
        const heroOuter = ctx.createRadialGradient(0, 0, baseR * 0.12, 0, 0, baseR * 2.15);
        heroOuter.addColorStop(0, `rgba(0, 229, 255, ${(0.22 + breathe * 0.06).toFixed(3)})`);
        heroOuter.addColorStop(0.38, `rgba(129, 140, 248, ${(0.14 + breathe * 0.04).toFixed(3)})`);
        heroOuter.addColorStop(0.68, 'rgba(168, 85, 247, 0.08)');
        heroOuter.addColorStop(1, 'rgba(4, 8, 20, 0)');
        ctx.fillStyle = heroOuter;
        ctx.beginPath();
        ctx.arc(0, 0, baseR * 2.15, 0, Math.PI * 2);
        ctx.fill();

        const heroCore = ctx.createRadialGradient(0, 0, 4, 0, 0, baseR * 0.72);
        heroCore.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
        heroCore.addColorStop(0.6, 'rgba(168, 85, 247, 0.09)');
        heroCore.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = heroCore;
        ctx.beginPath();
        ctx.arc(0, 0, baseR * 0.72, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Lightweight single-pass halo on mobile
        const mobileGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, baseR * 1.35);
        mobileGlow.addColorStop(0, 'rgba(0, 229, 255, 0.18)');
        mobileGlow.addColorStop(0.55, 'rgba(168, 85, 247, 0.09)');
        mobileGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = mobileGlow;
        ctx.beginPath();
        ctx.arc(0, 0, baseR * 1.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4 concentric dashed orbits rotating at distinct speeds & opposite directions
      const orbitDefs = [
        { mult: 0.56, speed: 0.42, dir: 1, dash: [14, 10], width: 1.5, color: 'rgba(0, 229, 255, 0.42)', dot: '#22d3ee' },
        { mult: 0.82, speed: 0.26, dir: -1, dash: [32, 16], width: 2.0, color: 'rgba(168, 85, 247, 0.46)', dot: '#c084fc' },
        { mult: 1.08, speed: 0.16, dir: 1, dash: [22, 18, 6, 18], width: 1.6, color: 'rgba(56, 189, 248, 0.30)', dot: '#38bdf8' },
        { mult: 1.34, speed: 0.09, dir: -1, dash: [8, 22], width: 1.2, color: 'rgba(192, 132, 252, 0.22)', dot: null },
      ];
      for (let i = 0; i < orbitDefs.length; i++) {
        const od = orbitDefs[i];
        const r = baseR * od.mult;
        const ang = time * od.speed * od.dir + i * 0.9;
        ctx.save();
        ctx.rotate(ang);
        ctx.strokeStyle = od.color;
        ctx.lineWidth = od.width;
        ctx.setLineDash(od.dash);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        if (od.dot) {
          ctx.fillStyle = od.dot;
          ctx.beginPath();
          ctx.arc(r, 0, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Floating geometric & data fragment particles drifting softly around the orbits
      const fragCount = this.isMobile ? 6 : 14;
      for (let i = 0; i < fragCount; i++) {
        const seed = i * 2.39996;
        const orbitR = baseR * (0.68 + ((i * 37) % 100) / 115);
        const theta = seed + time * (0.08 + (i % 3) * 0.035) * (i % 2 === 0 ? 1 : -1);
        const fx = Math.cos(theta) * orbitR;
        const fy = Math.sin(theta) * orbitR * 0.88 + Math.sin(time * 1.4 + i) * 7;
        const alpha = 0.22 + 0.26 * (0.5 + 0.5 * Math.sin(time * 2.1 + i * 1.7));
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(time * 0.6 * (i % 2 === 0 ? 1 : -1) + i);
        ctx.globalAlpha = alpha;
        if (i % 3 === 0) {
          // Translucent diamond shard
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.moveTo(0, -5);
          ctx.lineTo(3.5, 0);
          ctx.lineTo(0, 5);
          ctx.lineTo(-3.5, 0);
          ctx.closePath();
          ctx.fill();
        } else if (i % 3 === 1) {
          // Hollow cyber data square
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(-3.5, -3.5, 7, 7);
        } else {
          // Thin data telemetry tick bar
          ctx.fillStyle = '#67e8f9';
          ctx.fillRect(-6, -1.2, 12, 2.4);
        }
        ctx.restore();
      }

      // Enlarged central explorer with smooth breathing float animation
      const hoverY = Math.sin(time * 1.85) * 12;
      const hoverScale = 1.92 + Math.sin(time * 1.85) * 0.04;
      const flipPhase = Math.sin(time * 0.55);
      const fakePlayer = {
        x: -13,
        y: -19 + hoverY * 0.55,
        w: 26,
        h: 38,
        facing: 1,
        gravityDir: flipPhase >= -0.35 ? 1 : -1,
        flipVisual: flipPhase >= -0.35 ? 1 : -1,
        flipFlash: 0,
        airFlipsLeft: 1,
        grounded: false,
        runCycle: time * 2.6,
        vx: 0,
        vy: 0,
        trail: [],
      };
      // Subtle floating gravity projection ring beneath robot
      ctx.save();
      ctx.translate(0, 54);
      ctx.scale(1, 0.28);
      ctx.strokeStyle = `rgba(0, 229, 255, ${(0.28 - (hoverY / 12) * 0.08).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 32 - hoverY * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.scale(hoverScale, hoverScale);
      this._drawRobot(ctx, fakePlayer, time, theme, characterId, paintId);
      ctx.restore();
      ctx.restore();

      // Rising / falling ambient motes
      for (const m of this.motes) {
        const my = (m.y - time * m.speed + 8000) % h;
        const mx = (m.x + Math.sin(time + m.y) * 12 + w) % w;
        ctx.fillStyle = m.speed > 35 ? `rgba(168, 85, 247, ${m.alpha})` : `rgba(0, 229, 255, ${m.alpha})`;
        ctx.fillRect(mx, my, m.size, m.size * 4);
      }

      ctx.restore();
    }

    /**
     * Render active gameplay world with camera transform & visual FX.
     */
    renderWorld(world, camera, particles, screenFlash, chromaticFlash, ghostPose, characterId, paintId, remoteRacers, wrGhostPose, liveFx, trailId, keybinds) {
      const ctx = this.ctx;
      const w = this.viewW;
      const h = this.viewH;
      const theme = GS.CONFIG.THEMES[world.levelDef.themeIndex % GS.CONFIG.THEMES.length];
      const time = world.time;

      // Compute responsive world scale so vertical height fits cleanly on both desktop & mobile
      const targetViewH = Math.min(world.height, 680);
      const scale = Math.max(0.55, Math.min(1.25, h / targetViewH));

      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      // 1. Background sky + sector landmark + parallax layers (screen space)
      this._drawBackground(ctx, w, h, camera, world, theme, time);

      // 2. World space camera transform
      ctx.save();
      const shakeX = camera.shakeX || 0;
      const shakeY = camera.shakeY || 0;
      ctx.scale(scale, scale);
      ctx.translate(-camera.x + shakeX, -camera.y + shakeY);

      const visLeft = camera.x - 100;
      const visRight = camera.x + w / scale + 100;

      // Switch -> Gate glowing circuit conduits (underneath tiles/entities)
      this._drawConduits(ctx, world, time);

      // Gravity Zones (Low-G & Forced Polarity Curtains), Ion Wind Streams & Chrono Stasis Fields
      this._drawGravityZones(ctx, world, time);
      this._drawWindZones(ctx, world, time);
      this._drawChronoZones(ctx, world, time);

      // World tutorial/diegetic hologram hints
      this._drawHints(ctx, world, time, keybinds);

      // Tiles
      this._drawTiles(ctx, world, theme, visLeft, visRight);

      // Moving platforms, Timed Crumble platforms & Gravity Phase Blocks
      this._drawPlatforms(ctx, world, theme, time);
      this._drawCrumblePlatforms(ctx, world, time);
      this._drawPhaseBlocks(ctx, world, time, visLeft, visRight);

      // Checkpoints
      this._drawCheckpoints(ctx, world, time);

      // Special Energy Devices (Boost Pads, Flux Rings, Quantum Bumpers, Paired Wormholes, Security Switches)
      this._drawBoostPads(ctx, world, time);
      this._drawFluxRings(ctx, world, time);
      this._drawBumpers(ctx, world, time);
      this._drawWormholes(ctx, world, time);
      this._drawSwitches(ctx, world, time);

      // Gates & Lasers & Drones & Plasma Saws & Mirror Prism Beams
      this._drawGates(ctx, world, time);
      this._drawLasers(ctx, world, time);
      this._drawDrones(ctx, world, time);
      this._drawSaws(ctx, world, time);
      this._drawPrismBeams(ctx, world, time);

      // Collectibles (Crystals & Hidden Data Cores)
      this._drawCrystals(ctx, world, time);
      this._drawRelics(ctx, world, time);

      // Energy Portal (skip in Endless mode)
      if (!world.isEndless) {
        this._drawPortal(ctx, world, theme, time);
      }

      // Endless / Royale Purge Laser Wall
      if ((world.isEndless || world.hasPurgeWall) && typeof world.endlessPurgeX === 'number') {
        this._drawPurgeWall(ctx, world, time);
      }

      // v2.0 Chapter 3 Core AI Boss Arena (AEGIS-IX, Overdrive Nodes, Beam & Plasma Orbs)
      if (world.boss) {
        this._drawBoss(ctx, world, time);
      }

      // Historical best-time Ghost Explorer (behind active player)
      if (ghostPose) {
        this._drawGhost(ctx, ghostPose, time);
      }

      // Global World Record Golden Crown Ghost
      if (wrGhostPose) {
        this._drawGhost(ctx, wrGhostPose, time);
      }

      // Live Realtime Multiplayer Racers (2-4 players on screen simultaneously!)
      if (Array.isArray(remoteRacers) && remoteRacers.length > 0) {
        this._drawRemoteRacers(ctx, remoteRacers, time);
      }

      // Player motion trail & Selected Character Model
      if (!world.player.dead) {
        this._drawPlayerTrail(ctx, world.player, characterId, paintId, trailId || 'default', time);
        this._drawRobot(ctx, world.player, time, theme, characterId, paintId);
        if (liveFx && liveFx.selfEmote) {
          this._drawEmoteBubble(ctx, world.player.x + world.player.w * 0.5, world.player.y - 26, liveFx.selfEmote);
        }
      }

      // Additive volumetric neon bloom pass (high quality mode; auto-disabled on mobile unless user chooses high)
      if (this.getEffectiveQuality() === 'high') {
        this._drawAdditiveGlows(ctx, world, time, visLeft, visRight);
      }

      // Particles, shockwaves & score popups
      particles.render(ctx);

      ctx.restore();

      // 2.5 Hardcore Mutator: Phantom Flux Dark-Field Spotlight Mask
      if (world.mutatorMap && world.mutatorMap.phantom_flux && world.player) {
        const p = world.player;
        const sx = (p.x + p.w * 0.5 - camera.x + shakeX) * scale;
        const sy = (p.y + p.h * 0.5 - camera.y + shakeY) * scale;
        const innerR = Math.max(58, 96 * scale);
        const outerR = Math.max(155, 275 * scale);
        const mask = ctx.createRadialGradient(sx, sy, innerR, sx, sy, outerR);
        mask.addColorStop(0, 'rgba(2, 6, 16, 0)');
        mask.addColorStop(0.58, 'rgba(3, 8, 22, 0.42)');
        mask.addColorStop(0.84, 'rgba(2, 6, 16, 0.86)');
        mask.addColorStop(1, 'rgba(2, 5, 14, 0.94)');
        ctx.fillStyle = mask;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.strokeStyle = p.gravityDir === -1 ? 'rgba(192, 132, 252, 0.28)' : 'rgba(56, 189, 248, 0.26)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.arc(sx, sy, outerR * 0.72, time * 0.5, time * 0.5 + Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Subtle gravity polarity screen vignette, flip feedback & chromatic edge pulse
      const isInverted = world.player.gravityDir === -1;
      const edgeColor = isInverted ? '168, 85, 247' : '0, 229, 255';
      const pulseAlpha = 0.08 + (screenFlash > 0 ? screenFlash * 0.24 : 0);

      const topBar = ctx.createLinearGradient(0, 0, 0, 56);
      topBar.addColorStop(0, `rgba(${edgeColor}, ${(isInverted ? pulseAlpha * 1.45 : pulseAlpha * 0.45).toFixed(3)})`);
      topBar.addColorStop(1, `rgba(${edgeColor}, 0)`);
      ctx.fillStyle = topBar;
      ctx.fillRect(0, 0, w, 56);

      const botBar = ctx.createLinearGradient(0, h - 56, 0, h);
      botBar.addColorStop(0, `rgba(${edgeColor}, 0)`);
      botBar.addColorStop(1, `rgba(${edgeColor}, ${(isInverted ? pulseAlpha * 0.45 : pulseAlpha * 1.45).toFixed(3)})`);
      ctx.fillStyle = botBar;
      ctx.fillRect(0, h - 56, w, 56);

      if (chromaticFlash > 0.02) {
        const ca = Math.min(0.28, chromaticFlash * 0.24);
        const strip = Math.round(12 + chromaticFlash * 22);
        const leftGrad = ctx.createLinearGradient(0, 0, strip, 0);
        leftGrad.addColorStop(0, `rgba(0, 229, 255, ${ca.toFixed(3)})`);
        leftGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.fillStyle = leftGrad;
        ctx.fillRect(0, 0, strip, h);

        const rightGrad = ctx.createLinearGradient(w - strip, 0, w, 0);
        rightGrad.addColorStop(0, 'rgba(168, 85, 247, 0)');
        rightGrad.addColorStop(1, `rgba(168, 85, 247, ${ca.toFixed(3)})`);
        ctx.fillStyle = rightGrad;
        ctx.fillRect(w - strip, 0, strip, h);
      }

      // v2.0 Screen-Space Gravity Tide Pulse Countdown, Chrono Slow-Mo Overlay & Boss HP Bar
      if (world.chronoActive || (world.chronoScale != null && world.chronoScale < 0.94)) {
        this._drawChronoOverlay(ctx, world, w, h, time);
      }
      if (world.gravityPulse) {
        this._drawGravityPulseOverlay(ctx, world, w, h, time);
      }
      if (world.boss && world.boss.active && !world.boss.defeated) {
        this._drawBossHudBar(ctx, world, w, h);
      }
      // v2.9 Screen-Space Kinetic Combo Badge & Offscreen Hazard / Boss Node Edge Warnings
      if (world.combo >= 2 && world.comboTimer > 0) {
        this._drawComboOverlay(ctx, world, w, h, time);
      }
      this._drawEdgeWarnings(ctx, world, camera, w, h, time);
      if (liveFx && liveFx.sabotageWarn && liveFx.sabotageWarn.timer > 0) {
        const sw = liveFx.sabotageWarn;
        const blink = 0.45 + 0.5 * Math.abs(Math.sin(time * 14));
        ctx.save();
        ctx.strokeStyle = `rgba(232, 121, 249, ${blink.toFixed(2)})`;
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, w - 6, h - 6);
        const bw = 380;
        const bx = (w - bw) * 0.5;
        const by = 68;
        ctx.fillStyle = 'rgba(26, 6, 38, 0.9)';
        this._roundRect(ctx, bx, by, bw, 36, 18);
        ctx.fill();
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#fae8ff';
        ctx.font = '800 13px "Segoe UI", "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`⚠ ${sw.fromName} 发射引力干扰波 · ${sw.timer.toFixed(1)}s 后强制反转！`, w * 0.5, by + 18);
        ctx.restore();
      }

      ctx.restore();
      return scale;
    }

    _drawBackground(ctx, w, h, camera, world, theme, time) {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, theme.bgTop);
      grad.addColorStop(1, theme.bgBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Distant parallax stars (use crisp fast rects and halve density on mobile/standard)
      const effQ = this.getEffectiveQuality();
      const starStep = effQ === 'standard' ? 2 : 1;
      for (let i = 0; i < this.stars.length; i += starStep) {
        const s = this.stars[i];
        const sx = (((s.x - camera.x * s.parallax) % w) + w) % w;
        const sy = (((s.y - camera.y * (s.parallax * 0.5)) % h) + h) % h;
        const alpha = 0.25 + 0.45 * Math.abs(Math.sin(time * 1.4 + s.phase));
        ctx.fillStyle = `rgba(203, 238, 255, ${alpha.toFixed(2)})`;
        ctx.fillRect(sx, sy, s.r * 2, s.r * 2);
      }

      // Far sci-fi skyline towers & pulsing beacons (high quality parallax layer 0.11)
      if (effQ === 'high' && this.spires && this.spires.length) {
        const span = 18 * 118;
        const sOff = (((camera.x * 0.11) % span) + span) % span;
        ctx.save();
        for (let rep = -1; rep <= 1; rep++) {
          for (const sp of this.spires) {
            const sx = sp.x - sOff + rep * span;
            if (sx + sp.w < -20 || sx > w + 20) continue;
            const sy = h - sp.h;
            ctx.fillStyle = 'rgba(6, 14, 30, 0.52)';
            ctx.fillRect(sx, sy, sp.w, sp.h);
            ctx.fillStyle = theme.grid;
            ctx.fillRect(sx + 2, sy, 2, sp.h);
            // Subtle lit facility window slits
            ctx.fillStyle = 'rgba(148, 225, 255, 0.12)';
            for (let wy = sy + 16; wy < h - 24; wy += 18) {
              ctx.fillRect(sx + 8, wy, sp.w - 16, 2);
            }
            if (sp.topSpire) {
              const bx = sx + sp.w * 0.5;
              ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(bx, sy);
              ctx.lineTo(bx, sy - 22);
              ctx.stroke();
              const pulse = 0.25 + 0.65 * Math.abs(Math.sin(time * 2.1 + sp.beaconPhase));
              ctx.fillStyle = `rgba(0, 229, 255, ${pulse.toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(bx, sy - 23, 2.3, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        // Subtle vertical holographic telemetry scan beam
        const scanX = ((time * 48 - camera.x * 0.18) % (w + 260) + (w + 260)) % (w + 260) - 130;
        const scanGrad = ctx.createLinearGradient(scanX - 55, 0, scanX + 55, 0);
        scanGrad.addColorStop(0, 'rgba(0, 229, 255, 0)');
        scanGrad.addColorStop(0.5, 'rgba(0, 229, 255, 0.055)');
        scanGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.fillStyle = scanGrad;
        ctx.fillRect(scanX - 55, 0, 110, h);
        ctx.restore();
      }

      // Mid-ground architectural facility struts (parallax 0.25)
      const pillarSpacing = 260;
      const pOff = (((camera.x * 0.22) % pillarSpacing) + pillarSpacing) % pillarSpacing;
      ctx.fillStyle = theme.pillar;
      for (let x = -pOff; x < w + pillarSpacing; x += pillarSpacing) {
        ctx.fillRect(x, 0, 52, h);
        ctx.fillStyle = theme.grid;
        ctx.fillRect(x + 24, 0, 4, h);
        ctx.fillStyle = theme.pillar;
      }

      // Sector-specific monumental background landmarks (deep parallax)
      this._drawSectorLandmark(ctx, w, h, camera, world.levelDef.themeIndex || 0, time);

      // Perspective tech grid (parallax 0.45)
      const gridStep = 64;
      const gxOff = (((camera.x * 0.45) % gridStep) + gridStep) % gridStep;
      const gyOff = (((camera.y * 0.45) % gridStep) + gridStep) % gridStep;
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = -gxOff; x < w; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = -gyOff; y < h; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Gravity-aligned ambient energy motes (halved on standard/mobile)
      const gDir = world.player.gravityDir;
      const moteColor = gDir === 1 ? '0, 229, 255' : '168, 85, 247';
      const moteStep = effQ === 'standard' ? 2 : 1;
      for (let i = 0; i < this.motes.length; i += moteStep) {
        const m = this.motes[i];
        const mx = (((m.x - camera.x * 0.35) % w) + w) % w;
        const my = (((m.y + time * m.speed * gDir) % h) + h) % h;
        ctx.fillStyle = `rgba(${moteColor}, ${m.alpha.toFixed(2)})`;
        ctx.fillRect(mx, my, m.size, m.size * 5);
      }
    }

    _drawSectorLandmark(ctx, w, h, camera, themeIndex, time) {
      ctx.save();
      if (themeIndex === 0) {
        // Sector 1: Holographic calibration rings & vertical telemetry scan line
        const cx = w * 0.62 - (camera.x * 0.08) % (w * 0.4);
        const cy = h * 0.48;
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.09)';
        ctx.lineWidth = 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(time * 0.12);
        ctx.setLineDash([42, 26]);
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(w, h) * 0.34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.rotate(-time * 0.24);
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(w, h) * 0.23, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        const scanX = (time * 95) % (w + 180) - 90;
        const scanGrad = ctx.createLinearGradient(scanX - 45, 0, scanX + 45, 0);
        scanGrad.addColorStop(0, 'rgba(0, 229, 255, 0)');
        scanGrad.addColorStop(0.5, 'rgba(0, 229, 255, 0.06)');
        scanGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.fillStyle = scanGrad;
        ctx.fillRect(scanX - 45, 0, 90, h);
      } else if (themeIndex === 1) {
        // Sector 2: Sweeping security searchlight beams & truss silhouettes
        const beamOriginX = w * 0.5;
        const sway = Math.sin(time * 0.65) * 0.35;
        ctx.save();
        ctx.translate(beamOriginX, 0);
        ctx.rotate(sway);
        const beam = ctx.createLinearGradient(0, 0, 0, h * 0.9);
        beam.addColorStop(0, 'rgba(244, 63, 94, 0.12)');
        beam.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(-24, 0);
        ctx.lineTo(24, 0);
        ctx.lineTo(190, h);
        ctx.lineTo(-190, h);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (themeIndex === 2) {
        // Sector 3: Floating quantum diamond monoliths
        const count = 4;
        for (let i = 0; i < count; i++) {
          const mx = (((i * 340 + 180 - camera.x * 0.14) % (w + 260)) + (w + 260)) % (w + 260) - 130;
          const my = h * (0.28 + (i % 2) * 0.36) + Math.sin(time * 0.9 + i * 1.7) * 14;
          const sz = 44 + (i % 2) * 20;
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(168, 85, 247, 0.14)' : 'rgba(0, 229, 255, 0.11)';
          ctx.fillStyle = 'rgba(168, 85, 247, 0.04)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(mx, my - sz);
          ctx.lineTo(mx + sz * 0.65, my);
          ctx.lineTo(mx, my + sz);
          ctx.lineTo(mx - sz * 0.65, my);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (themeIndex === 3) {
        // Sector 4: Giant containment stasis cylinders with rising teal/amber bubbles
        const tubeSpacing = 360;
        const off = (((camera.x * 0.16) % tubeSpacing) + tubeSpacing) % tubeSpacing;
        for (let x = -off + 90; x < w + tubeSpacing; x += tubeSpacing) {
          ctx.fillStyle = 'rgba(45, 212, 191, 0.045)';
          ctx.fillRect(x, 0, 74, h);
          ctx.strokeStyle = 'rgba(45, 212, 191, 0.14)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, 0, 74, h);
          // Rising bubbles
          for (let b = 0; b < 4; b++) {
            const by = ((h - ((time * (28 + b * 11) + b * 165) % h)) + h) % h;
            const bx = x + 16 + ((b * 19) % 44);
            ctx.fillStyle = b % 2 === 0 ? 'rgba(45, 212, 191, 0.16)' : 'rgba(245, 158, 11, 0.14)';
            ctx.beginPath();
            ctx.arc(bx, by, 3 + (b % 3) * 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (themeIndex === 5) {
        // Sector 6: Interlocking Quantum Warp Rings (Cyan & Amber)
        const cx = w * 0.52 - (camera.x * 0.08) % 240;
        const cy = h * 0.5;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-65, 0, 75, 130, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.14)';
        ctx.beginPath();
        ctx.ellipse(65, 0, 75, 130, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (themeIndex === 6) {
        // Sector 7: Zero-G Emerald Constellation Web
        for (let i = 0; i < 6; i++) {
          const mx = (((i * 250 + 120 - camera.x * 0.12) % (w + 200)) + (w + 200)) % (w + 200) - 100;
          const my = h * (0.2 + ((i * 29) % 60) / 100) + Math.sin(time * 0.8 + i) * 18;
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.13)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(mx, my, 24 + (i % 3) * 14, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (themeIndex === 13) {
        // Sector 14: Ion Wind Turbines & Vertical Airflow Conduits
        const spacing = 340;
        const off = (((camera.x * 0.14) % spacing) + spacing) % spacing;
        for (let x = -off + 110; x < w + spacing; x += spacing) {
          ctx.fillStyle = 'rgba(6, 182, 212, 0.045)';
          ctx.fillRect(x - 36, 0, 72, h);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
          ctx.lineWidth = 1.4;
          ctx.strokeRect(x - 36, 0, 72, h);
          const shift = (time * 90) % 120;
          ctx.strokeStyle = 'rgba(103, 232, 249, 0.2)';
          ctx.lineWidth = 1.5;
          for (let y = h - shift; y > -40; y -= 120) {
            ctx.beginPath();
            ctx.moveTo(x - 12, y + 10);
            ctx.lineTo(x, y - 4);
            ctx.lineTo(x + 12, y + 10);
            ctx.stroke();
          }
        }
      } else if (themeIndex === 14) {
        // Sector 15: Golden Resonance Tuning Forks & Harmonic Rings
        const cx = w * 0.54 - (camera.x * 0.09) % 260;
        const cy = h * 0.5;
        ctx.lineWidth = 1.8;
        for (let i = 0; i < 4; i++) {
          const r = 68 + i * 48 + ((time * 28) % 48);
          const alpha = Math.max(0.02, 0.18 - i * 0.038);
          ctx.strokeStyle = i % 2 === 0 ? `rgba(245, 158, 11, ${alpha.toFixed(3)})` : `rgba(34, 211, 238, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (themeIndex === 15) {
        // Sector 16: HYPERION-Σ Solar Resonance Prism Spire
        const cx = w * 0.55 - (camera.x * 0.05) % 200;
        const cy = h * 0.46;
        const baseR = Math.min(w, h) * 0.36;
        const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, baseR * 1.2);
        grad.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
        grad.addColorStop(0.5, 'rgba(244, 63, 94, 0.1)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * 1.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(cx, cy);
        for (let i = 0; i < 3; i++) {
          ctx.save();
          ctx.rotate(time * (0.22 + i * 0.15) * (i % 2 === 0 ? 1 : -1));
          ctx.strokeStyle = i === 1 ? 'rgba(244, 63, 94, 0.22)' : 'rgba(251, 191, 36, 0.22)';
          ctx.lineWidth = 2;
          const r = baseR * (0.42 + i * 0.24);
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (Math.PI / 3) * k;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      } else {
        // Sector 5 & Sector 8: Colossal spinning Singularity Reactor Core
        const cx = w * 0.56 - (camera.x * 0.05) % 180;
        const cy = h * 0.5;
        const baseR = Math.min(w, h) * 0.34;
        const isOmega = themeIndex === 7;
        const coreGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, baseR * 1.15);
        coreGrad.addColorStop(0, isOmega ? 'rgba(251, 113, 133, 0.24)' : 'rgba(232, 121, 249, 0.22)');
        coreGrad.addColorStop(0.45, 'rgba(0, 229, 255, 0.11)');
        coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * 1.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(cx, cy);
        for (let i = 0; i < 3; i++) {
          ctx.save();
          ctx.rotate(time * (0.25 + i * 0.14) * (i % 2 === 0 ? 1 : -1));
          ctx.strokeStyle = i === 1
            ? (isOmega ? 'rgba(251, 113, 133, 0.24)' : 'rgba(232, 121, 249, 0.2)')
            : 'rgba(0, 229, 255, 0.18)';
          ctx.lineWidth = 2.2;
          ctx.setLineDash([32 + i * 10, 18]);
          ctx.beginPath();
          ctx.arc(0, 0, baseR * (0.45 + i * 0.26), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    _drawTiles(ctx, world, theme, visLeft, visRight) {
      const T = GS.CONFIG.TILE;
      const grid = world.grid;
      const rows = grid.length;
      const cols = grid[0].length;
      const startCol = Math.max(0, Math.floor(visLeft / T) - 1);
      const endCol = Math.min(cols - 1, Math.ceil(visRight / T) + 1);

      for (let r = 0; r < rows; r++) {
        const rowStr = grid[r];
        for (let c = startCol; c <= endCol; c++) {
          if (rowStr[c] !== '#') continue;
          const x = c * T;
          const y = r * T;

          // Base dark metallic plate
          ctx.fillStyle = theme.tileFill;
          ctx.fillRect(x, y, T, T);

          // Inner recessed panel detail
          ctx.fillStyle = theme.tileInner;
          ctx.fillRect(x + 3, y + 3, T - 6, T - 6);

          // Subtle corner tech seam
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 3.5, y + 3.5, T - 7, T - 7);

          // Exposed walkable edges get crisp glowing neon trim!
          const openTop = r > 0 && grid[r - 1][c] !== '#';
          const openBot = r < rows - 1 && grid[r + 1][c] !== '#';
          const openLeft = c > 0 && rowStr[c - 1] !== '#';
          const openRight = c < cols - 1 && rowStr[c + 1] !== '#';

          if (openTop) {
            ctx.fillStyle = theme.tileEdge;
            ctx.fillRect(x, y, T, 3);
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.fillRect(x, y, T, 1);
          }
          if (openBot) {
            ctx.fillStyle = theme.accentAlt;
            ctx.fillRect(x, y + T - 3, T, 3);
            ctx.fillStyle = 'rgba(255,255,255,0.35)';
            ctx.fillRect(x, y + T - 1, T, 1);
          }
          if (openLeft) {
            ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
            ctx.fillRect(x, y, 2, T);
          }
          if (openRight) {
            ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
            ctx.fillRect(x + T - 2, y, 2, T);
          }
        }
      }
    }

    _formatHintLabel(rawText, keybinds) {
      if (!rawText || !keybinds || !GS.InputManager || !GS.InputManager.formatKeyCode) return rawText;
      const fmt = GS.InputManager.formatKeyCode;
      const kL = fmt(keybinds.left || 'KeyA');
      const kR = fmt(keybinds.right || 'KeyD');
      const kJ = fmt(keybinds.jump || 'KeyW');
      const kF = fmt(keybinds.flip || 'Space');
      return String(rawText)
        .replace(/A \/ D/g, `${kL} / ${kR}`)
        .replace(/SPACE/g, kF)
        .replace(/W 跳跃/g, `${kJ} 跳跃`);
    }

    _drawHints(ctx, world, time, keybinds) {
      const hints = (world && world.levelDef && world.levelDef.hints) || [];
      if (!hints.length) return;
      const T = GS.CONFIG.TILE;
      const touchEl = typeof document !== 'undefined' ? document.getElementById('touch-controls') : null;
      const isTouchVisible = Boolean(touchEl && touchEl.classList.contains('is-visible'));
      const p = world.player;
      const px = p ? p.x + p.w * 0.5 : 0;
      const py = p ? p.y + p.h * 0.5 : 0;

      ctx.save();
      ctx.font = '700 12.5px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let i = 0; i < hints.length; i++) {
        const h = hints[i];
        const baseLabel = isTouchVisible && h.touchText ? h.touchText : this._formatHintLabel(h.text, keybinds);
        const hx = h.x * T;
        const bob = Math.sin(time * 2.6 + i * 1.15) * 3.2;
        const hy = h.y * T + bob;

        // Proximity-based holographic visibility so nearby guides shine and far ones stay subtle
        const dist = p ? Math.hypot(hx - px, hy - py) : 0;
        const prox = p ? Math.max(0.28, Math.min(1, 1 - (dist - 280) / 380)) : 0.9;
        const pulse = (0.78 + 0.22 * Math.sin(time * 3.1 + i)) * prox;

        const padX = 14;
        const textW = ctx.measureText(baseLabel).width;
        const boxW = textW + padX * 2;
        const boxH = 28;
        const bx = hx - boxW * 0.5;
        const by = hy - boxH * 0.5;

        // Holographic translucent panel
        ctx.fillStyle = `rgba(5, 13, 30, ${(0.76 * prox).toFixed(2)})`;
        ctx.strokeStyle = `rgba(0, 229, 255, ${(0.58 * pulse).toFixed(2)})`;
        ctx.lineWidth = 1.2;
        this._roundRect(ctx, bx, by, boxW, boxH, 7);
        ctx.fill();
        ctx.stroke();

        // Top cyan-violet holographic scanline bar
        ctx.fillStyle = `rgba(0, 229, 255, ${(0.75 * pulse).toFixed(2)})`;
        ctx.fillRect(bx + 8, by + 1, boxW - 16, 1.8);

        // Corner accent brackets
        const cLen = 5;
        ctx.strokeStyle = `rgba(168, 85, 247, ${(0.75 * pulse).toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bx + 1, by + cLen);
        ctx.lineTo(bx + 1, by + 1);
        ctx.lineTo(bx + cLen, by + 1);
        ctx.moveTo(bx + boxW - cLen, by + boxH - 1);
        ctx.lineTo(bx + boxW - 1, by + boxH - 1);
        ctx.lineTo(bx + boxW - 1, by + boxH - cLen);
        ctx.stroke();

        // Downward anchor chevron pointer
        ctx.fillStyle = `rgba(0, 229, 255, ${(0.65 * pulse).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(hx - 4.5, by + boxH + 1);
        ctx.lineTo(hx + 4.5, by + boxH + 1);
        ctx.lineTo(hx, by + boxH + 6);
        ctx.closePath();
        ctx.fill();

        // Crisp luminous text
        ctx.fillStyle = `rgba(224, 242, 254, ${(0.95 * prox).toFixed(2)})`;
        ctx.fillText(baseLabel, hx, hy + 0.5);
      }
      ctx.restore();
    }

    _drawConduits(ctx, world, time) {
      for (const sw of world.switches) {
        const gate = world.gates.find((g) => g.id === sw.targetGateId);
        if (!gate) continue;
        const sx = sw.x + sw.w * 0.5;
        const sy = sw.y + sw.h * 0.5;
        const gx = gate.x + gate.w * 0.5;
        const gy = gate.y + gate.h * 0.5;

        ctx.save();
        ctx.strokeStyle = sw.activated ? 'rgba(0, 229, 255, 0.6)' : 'rgba(244, 63, 94, 0.42)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = -time * 28;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(gx, sy);
        ctx.lineTo(gx, gy);
        ctx.stroke();
        ctx.restore();
      }
    }

    _drawPlatforms(ctx, world, theme, time) {
      for (const p of world.platforms) {
        // Guide track rail
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(p.startX + p.w * 0.5, p.startY + p.h * 0.5);
        ctx.lineTo(p.endX + p.w * 0.5, p.endY + p.h * 0.5);
        ctx.stroke();
        ctx.setLineDash([]);

        // Endpoints nodes
        ctx.fillStyle = 'rgba(0, 229, 255, 0.4)';
        ctx.beginPath();
        ctx.arc(p.startX + p.w * 0.5, p.startY + p.h * 0.5, 3.5, 0, Math.PI * 2);
        ctx.arc(p.endX + p.w * 0.5, p.endY + p.h * 0.5, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Hover deck body
        ctx.fillStyle = '#14243e';
        this._roundRect(ctx, p.x, p.y, p.w, p.h, 4);
        ctx.fill();

        // Top & bottom magnetic rails
        ctx.fillStyle = '#00e5ff';
        ctx.fillRect(p.x + 3, p.y, p.w - 6, 3);
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(p.x + 3, p.y + p.h - 3, p.w - 6, 3);

        // Pulsing center core bar
        const glow = 0.55 + 0.35 * Math.sin(time * 5);
        ctx.fillStyle = `rgba(0, 229, 255, ${glow.toFixed(2)})`;
        ctx.fillRect(p.x + p.w * 0.25, p.y + p.h * 0.5 - 1.5, p.w * 0.5, 3);
        ctx.restore();
      }
    }

    _drawGravityZones(ctx, world, time) {
      for (const gz of world.gravityZones) {
        ctx.save();
        let fill = 'rgba(52, 211, 153, 0.08)';
        let border = 'rgba(52, 211, 153, 0.34)';
        let arrowCol = 'rgba(110, 231, 183, 0.48)';
        let dir = -1;
        if (gz.mode === 'invert') {
          fill = 'rgba(168, 85, 247, 0.12)';
          border = 'rgba(192, 132, 252, 0.55)';
          arrowCol = 'rgba(216, 180, 254, 0.72)';
          dir = -1;
        } else if (gz.mode === 'normal') {
          fill = 'rgba(0, 229, 255, 0.12)';
          border = 'rgba(56, 189, 248, 0.55)';
          arrowCol = 'rgba(125, 211, 252, 0.72)';
          dir = 1;
        }

        ctx.fillStyle = fill;
        ctx.fillRect(gz.x, gz.y, gz.w, gz.h);
        ctx.strokeStyle = border;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(gz.x, gz.y, gz.w, gz.h);
        ctx.setLineDash([]);

        // Animated field chevrons
        const spacing = 64;
        const shift = (time * (gz.mode === 'lowg' ? 22 : 58)) % spacing;
        ctx.strokeStyle = arrowCol;
        ctx.lineWidth = 2;
        const cx = gz.x + gz.w * 0.5;
        for (let y = gz.y + 24; y < gz.y + gz.h - 16; y += spacing) {
          const ay = gz.y + (((y - gz.y + shift * dir) % gz.h) + gz.h) % gz.h;
          ctx.beginPath();
          if (dir === -1) {
            ctx.moveTo(cx - 8, ay + 5);
            ctx.lineTo(cx, ay - 3);
            ctx.lineTo(cx + 8, ay + 5);
          } else {
            ctx.moveTo(cx - 8, ay - 5);
            ctx.lineTo(cx, ay + 3);
            ctx.lineTo(cx + 8, ay - 5);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    _drawChronoZones(ctx, world, time) {
      for (const cz of world.chronoZones || []) {
        const cx = cz.x + cz.w * 0.5;
        const cy = cz.y + cz.h * 0.5;
        const dialR = Math.min(cz.w, cz.h) * 0.34;
        ctx.save();
        const grad = ctx.createLinearGradient(cz.x, cz.y, cz.x + cz.w, cz.y + cz.h);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.12)');
        grad.addColorStop(0.5, 'rgba(250, 204, 21, 0.08)');
        grad.addColorStop(1, 'rgba(129, 140, 248, 0.14)');
        ctx.fillStyle = grad;
        ctx.fillRect(cz.x, cz.y, cz.w, cz.h);

        ctx.strokeStyle = cz.entered ? 'rgba(250, 204, 21, 0.85)' : 'rgba(56, 189, 248, 0.52)';
        ctx.lineWidth = cz.entered ? 2.2 : 1.5;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(cz.x + 1, cz.y + 1, cz.w - 2, cz.h - 2);
        ctx.setLineDash([]);

        // Rotating holographic chrono clock dial centered in stasis field
        ctx.translate(cx, cy);
        ctx.strokeStyle = cz.entered ? 'rgba(254, 240, 138, 0.48)' : 'rgba(125, 211, 252, 0.32)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(14, dialR), 0, Math.PI * 2);
        ctx.stroke();

        // 12 clock ticks
        const rTick = Math.max(14, dialR);
        for (let k = 0; k < 12; k++) {
          const a = (Math.PI * 2 * k) / 12;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (rTick - 4), Math.sin(a) * (rTick - 4));
          ctx.lineTo(Math.cos(a) * rTick, Math.sin(a) * rTick);
          ctx.stroke();
        }
        // Slow-motion clock hands
        const slowT = time * (cz.entered ? 0.45 : 1.1);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(slowT) * rTick * 0.72, Math.sin(slowT) * rTick * 0.72);
        ctx.stroke();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(-slowT * 0.4) * rTick * 0.48, Math.sin(-slowT * 0.4) * rTick * 0.48);
        ctx.stroke();
        ctx.restore();
      }
    }

    _drawPrismBeams(ctx, world, time) {
      for (const pb of world.prismBeams || []) {
        const stepA = (Math.PI * 2) / pb.arms;
        ctx.save();
        for (let k = 0; k < pb.arms; k++) {
          const a = pb.angle + k * stepA;
          const x2 = pb.x + Math.cos(a) * pb.length;
          const y2 = pb.y + Math.sin(a) * pb.length;
          if (pb.active) {
            ctx.strokeStyle = 'rgba(168, 85, 247, 0.34)';
            ctx.lineWidth = 14;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(pb.x, pb.y);
            ctx.lineTo(x2, y2);
            ctx.stroke();

            ctx.strokeStyle = '#e879f9';
            ctx.lineWidth = 5.5;
            ctx.beginPath();
            ctx.moveTo(pb.x, pb.y);
            ctx.lineTo(x2, y2);
            ctx.stroke();

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.moveTo(pb.x, pb.y);
            ctx.lineTo(x2, y2);
            ctx.stroke();

            ctx.fillStyle = '#f0abfc';
            ctx.beginPath();
            ctx.arc(x2, y2, 4.5 + Math.sin(time * 16 + k) * 1.2, 0, Math.PI * 2);
            ctx.fill();
          } else if (pb.warning) {
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
            ctx.lineWidth = 2;
            ctx.setLineDash([7, 7]);
            ctx.beginPath();
            ctx.moveTo(pb.x, pb.y);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }

        // Faceted Diamond Prism Emitter Hub
        ctx.translate(pb.x, pb.y);
        ctx.rotate(pb.angle * 0.6);
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = pb.active ? '#e879f9' : '#38bdf8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const rx = Math.cos(a) * 14;
          const ry = Math.sin(a) * 14;
          if (i === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pb.active ? '#ffffff' : '#7dd3fc';
        ctx.beginPath();
        ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawChronoOverlay(ctx, world, w, h, time) {
      const intensity = Math.max(0, Math.min(1, (1 - (world.chronoScale || 1)) / 0.64));
      if (intensity <= 0.02) return;
      ctx.save();
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.28 * intensity).toFixed(3)})`;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      if (world.chronoActive) {
        const bw = 188;
        const bx = (w - bw) * 0.5;
        const by = 60;
        ctx.fillStyle = 'rgba(6, 16, 36, 0.84)';
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
        ctx.lineWidth = 1.4;
        this._roundRect(ctx, bx, by, bw, 26, 13);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = '800 11px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const pulse = 0.7 + 0.3 * Math.sin(time * 8);
        ctx.globalAlpha = pulse;
        ctx.fillText('⏳ 时序减速力场 · ×0.36', w * 0.5, by + 13);
      }
      ctx.restore();
    }

    _drawWindZones(ctx, world, time) {
      for (const wz of world.windZones || []) {
        const fx = wz.fx || 0;
        const fy = wz.fy || 0;
        const mag = Math.hypot(fx, fy) || 1;
        const nx = fx / mag;
        const ny = fy / mag;
        const isVert = Math.abs(ny) >= Math.abs(nx);
        const accent = isVert
          ? ny < 0
            ? { fill: 'rgba(6, 182, 212, 0.11)', border: 'rgba(34, 211, 238, 0.48)', line: 'rgba(165, 243, 252, 0.72)', nozzle: '#22d3ee' }
            : { fill: 'rgba(59, 130, 246, 0.11)', border: 'rgba(96, 165, 250, 0.48)', line: 'rgba(191, 219, 254, 0.72)', nozzle: '#60a5fa' }
          : nx > 0
          ? { fill: 'rgba(45, 212, 191, 0.11)', border: 'rgba(45, 212, 191, 0.48)', line: 'rgba(153, 246, 228, 0.75)', nozzle: '#2dd4bf' }
          : { fill: 'rgba(251, 146, 60, 0.10)', border: 'rgba(251, 146, 60, 0.48)', line: 'rgba(254, 215, 170, 0.72)', nozzle: '#fb923c' };

        ctx.save();
        ctx.fillStyle = accent.fill;
        ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
        ctx.strokeStyle = accent.border;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([7, 7]);
        ctx.strokeRect(wz.x + 0.5, wz.y + 0.5, wz.w - 1, wz.h - 1);
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.rect(wz.x, wz.y, wz.w, wz.h);
        ctx.clip();

        const speed = 135;
        if (isVert) {
          const dir = ny < 0 ? -1 : 1;
          const lanes = Math.max(2, Math.floor(wz.w / 28));
          const stepX = wz.w / (lanes + 1);
          ctx.strokeStyle = accent.line;
          ctx.lineWidth = 1.8;
          for (let i = 1; i <= lanes; i++) {
            const lx = wz.x + stepX * i;
            const spacing = 56;
            const phase = (time * speed + i * 19) % spacing;
            for (let off = -spacing; off < wz.h + spacing; off += spacing) {
              const ly = dir < 0 ? wz.y + wz.h - (off + phase) : wz.y + (off + phase);
              ctx.beginPath();
              ctx.moveTo(lx, ly - dir * 16);
              ctx.lineTo(lx, ly + dir * 6);
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(lx - 5, ly + dir * 1);
              ctx.lineTo(lx, ly + dir * 8);
              ctx.lineTo(lx + 5, ly + dir * 1);
              ctx.stroke();
            }
          }
          ctx.fillStyle = accent.nozzle;
          ctx.fillRect(wz.x + 2, dir < 0 ? wz.y + wz.h - 5 : wz.y, wz.w - 4, 5);
        } else {
          const dir = nx > 0 ? 1 : -1;
          const lanes = Math.max(2, Math.floor(wz.h / 30));
          const stepY = wz.h / (lanes + 1);
          ctx.strokeStyle = accent.line;
          ctx.lineWidth = 1.8;
          for (let i = 1; i <= lanes; i++) {
            const ly = wz.y + stepY * i;
            const spacing = 64;
            const phase = (time * speed + i * 23) % spacing;
            for (let off = -spacing; off < wz.w + spacing; off += spacing) {
              const lx = dir > 0 ? wz.x + (off + phase) : wz.x + wz.w - (off + phase);
              ctx.beginPath();
              ctx.moveTo(lx - dir * 18, ly);
              ctx.lineTo(lx + dir * 6, ly);
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(lx + dir * 1, ly - 5);
              ctx.lineTo(lx + dir * 8, ly);
              ctx.lineTo(lx + dir * 1, ly + 5);
              ctx.stroke();
            }
          }
          ctx.fillStyle = accent.nozzle;
          ctx.fillRect(dir > 0 ? wz.x : wz.x + wz.w - 5, wz.y + 2, 5, wz.h - 4);
        }
        ctx.restore();
      }
    }

    _drawCrumblePlatforms(ctx, world, time) {
      for (const cp of world.crumblePlatforms) {
        ctx.save();
        if (cp.state === 'broken') {
          // Holographic regeneration outline
          const progress = 1 - cp.timer / cp.respawnDur;
          ctx.strokeStyle = `rgba(251, 146, 60, ${(0.22 + progress * 0.35).toFixed(2)})`;
          ctx.lineWidth = 1.4;
          ctx.setLineDash([5, 5]);
          ctx.strokeRect(cp.x, cp.y, cp.w, cp.h);
          ctx.fillStyle = `rgba(251, 146, 60, ${(0.08 + progress * 0.14).toFixed(2)})`;
          ctx.fillRect(cp.x, cp.y, cp.w * progress, cp.h);
          ctx.restore();
          continue;
        }

        const shaking = cp.state === 'shaking';
        const jx = shaking ? Math.sin(time * 75) * 3.2 : 0;
        const jy = shaking ? Math.cos(time * 62) * 1.8 : 0;
        const x = cp.x + jx;
        const y = cp.y + jy;

        ctx.fillStyle = shaking ? '#3b1822' : '#1b1d33';
        this._roundRect(ctx, x, y, cp.w, cp.h, 4);
        ctx.fill();

        const trim = shaking ? '#ff2a6d' : '#fb923c';
        ctx.strokeStyle = trim;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Segmented crack lines
        ctx.strokeStyle = shaking ? '#fde047' : 'rgba(251, 146, 60, 0.45)';
        ctx.lineWidth = 1.2;
        const segs = 3;
        for (let i = 1; i < segs; i++) {
          const sx = x + (cp.w * i) / segs;
          ctx.beginPath();
          ctx.moveTo(sx, y + 2);
          ctx.lineTo(sx - 3, y + cp.h * 0.5);
          ctx.lineTo(sx + 2, y + cp.h - 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    _drawWormholes(ctx, world, time) {
      for (const wh of world.wormholes) {
        const isB = wh.slot === 'B';
        const primary = isB ? '#fb923c' : '#38bdf8';
        const inner = isB ? '#fef08a' : '#e0f2fe';
        const ready = wh.cooldown <= 0;

        ctx.save();
        ctx.translate(wh.x, wh.y);
        ctx.globalAlpha = ready ? 1 : 0.42;

        // Outer spinning quantum aperture
        ctx.save();
        ctx.scale(0.76, 1.15);
        ctx.rotate(time * (isB ? -3.0 : 3.0));
        ctx.strokeStyle = primary;
        ctx.lineWidth = 3;
        ctx.setLineDash([16, 7]);
        ctx.beginPath();
        ctx.arc(0, 0, wh.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(-time * 5.2);
        ctx.strokeStyle = inner;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, wh.r * 0.62, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Dark vortex center + bright spark
        ctx.fillStyle = 'rgba(4, 8, 20, 0.75)';
        ctx.beginPath();
        ctx.ellipse(0, 0, wh.r * 0.45, wh.r * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = primary;
        ctx.beginPath();
        ctx.arc(0, 0, 4 + Math.sin(time * 7) * 1.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawPhaseBlocks(ctx, world, time, visLeft, visRight) {
      const blocks = world.phaseBlocks || [];
      if (!blocks.length) return;
      ctx.save();
      for (const pb of blocks) {
        if (pb.x + pb.w < visLeft || pb.x > visRight) continue;
        const isCyan = pb.polarity === 1;
        const mainCol = isCyan ? '#00e5ff' : '#c084fc';
        const fillSolid = isCyan ? 'rgba(0, 229, 255, 0.28)' : 'rgba(192, 132, 252, 0.30)';
        const fillGhost = isCyan ? 'rgba(0, 229, 255, 0.06)' : 'rgba(192, 132, 252, 0.07)';
        if (pb.solidActive) {
          ctx.fillStyle = '#0c1930';
          this._roundRect(ctx, pb.x + 1, pb.y + 1, pb.w - 2, pb.h - 2, 5);
          ctx.fill();
          ctx.fillStyle = fillSolid;
          this._roundRect(ctx, pb.x + 1, pb.y + 1, pb.w - 2, pb.h - 2, 5);
          ctx.fill();
          ctx.strokeStyle = mainCol;
          ctx.lineWidth = 2;
          ctx.setLineDash([]);
          this._roundRect(ctx, pb.x + 1.5, pb.y + 1.5, pb.w - 3, pb.h - 3, 5);
          ctx.stroke();
          // Polarity chevron center marker
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(isCyan ? '▼' : '▲', pb.x + pb.w * 0.5, pb.y + pb.h * 0.5 + 0.5);
        } else {
          const wantButBlocked = pb.polarity === world.player.gravityDir;
          ctx.fillStyle = fillGhost;
          this._roundRect(ctx, pb.x + 2, pb.y + 2, pb.w - 4, pb.h - 4, 5);
          ctx.fill();
          ctx.strokeStyle = isCyan ? 'rgba(0, 229, 255, 0.45)' : 'rgba(192, 132, 252, 0.48)';
          ctx.lineWidth = wantButBlocked ? 2 : 1.4;
          ctx.setLineDash([5, 5]);
          ctx.lineDashOffset = -time * 18;
          this._roundRect(ctx, pb.x + 2, pb.y + 2, pb.w - 4, pb.h - 4, 5);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = isCyan ? 'rgba(103, 232, 249, 0.48)' : 'rgba(216, 180, 254, 0.5)';
          ctx.font = '700 10px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(isCyan ? '▽' : '△', pb.x + pb.w * 0.5, pb.y + pb.h * 0.5 + 0.5);
        }
      }
      ctx.restore();
    }

    _drawCheckpoints(ctx, world, time) {
      for (const cp of world.checkpoints) {
        const cx = cp.x + cp.w * 0.5;
        const baseY = cp.gravityDir === 1 ? cp.y + cp.h : cp.y;
        const dir = cp.gravityDir === 1 ? -1 : 1;
        const active = cp.activated;
        const col = active ? '#34d399' : '#64748b';

        ctx.save();
        // Base pad
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(cp.x + 4, baseY + (dir === -1 ? -6 : 0), cp.w - 8, 6);
        ctx.fillStyle = col;
        ctx.fillRect(cp.x + 6, baseY + (dir === -1 ? -8 : 6), cp.w - 12, 2);

        // Twin holo pylon posts
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx - 2, baseY + dir * 48, 4, 48 * -dir);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, baseY);
        ctx.lineTo(cx, baseY + dir * 48);
        ctx.stroke();

        // Holographic beacon diamond
        const bob = Math.sin(time * 3.5) * 3;
        const by = baseY + dir * 48 + bob;
        ctx.fillStyle = active ? '#6ee7b7' : '#475569';
        ctx.beginPath();
        ctx.moveTo(cx, by - 9);
        ctx.lineTo(cx + 8, by);
        ctx.lineTo(cx, by + 9);
        ctx.lineTo(cx - 8, by);
        ctx.closePath();
        ctx.fill();

        if (active) {
          ctx.fillStyle = 'rgba(52, 211, 153, 0.16)';
          ctx.fillRect(cp.x + 5, cp.y + 4, cp.w - 10, cp.h - 8);
        }
        ctx.restore();
      }
    }

    _drawBoostPads(ctx, world, time) {
      for (const b of world.boostPads) {
        ctx.save();
        ctx.fillStyle = '#0f2438';
        this._roundRect(ctx, b.x, b.y, b.w, b.h, 4);
        ctx.fill();
        ctx.strokeStyle = '#2dd4bf';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Animated rising chevrons
        const cx = b.x + b.w * 0.5;
        const cy = b.y;
        const shift = (time * 28) % 18;
        ctx.strokeStyle = '#5eead4';
        ctx.lineWidth = 2.2;
        for (let i = 0; i < 2; i++) {
          const yOff = ((shift + i * 9) % 18) + 4;
          const alpha = 1 - yOff / 22;
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.beginPath();
          ctx.moveTo(cx - 10, cy - yOff + 5);
          ctx.lineTo(cx, cy - yOff);
          ctx.lineTo(cx + 10, cy - yOff + 5);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    _drawFluxRings(ctx, world, time) {
      for (const f of world.fluxRings) {
        const ready = f.cooldown <= 0;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.globalAlpha = ready ? 1 : 0.35;

        // Outer rotating arc
        ctx.save();
        ctx.rotate(time * 2.4);
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([14, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, f.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Inner counter-rotating arc
        ctx.save();
        ctx.rotate(-time * 3.2);
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, f.r * 0.64, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Center double-arrow glyph
        ctx.fillStyle = ready ? '#e0f2fe' : '#64748b';
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(5, 0);
        ctx.lineTo(0, 6);
        ctx.lineTo(-5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    _drawSwitches(ctx, world, time) {
      for (const sw of world.switches) {
        const cx = sw.x + sw.w * 0.5;
        const cy = sw.y + sw.h * 0.5;
        const isTimed = sw.duration > 0;
        const ratio = isTimed && sw.activated ? Math.max(0, Math.min(1, sw.timer / sw.duration)) : 0;
        const urgent = isTimed && sw.activated && sw.timer <= 2.0;
        const col = sw.activated ? (urgent ? '#fbbf24' : '#00e5ff') : isTimed ? '#f59e0b' : '#fb7185';

        ctx.save();
        ctx.fillStyle = '#0f172a';
        this._roundRect(ctx, sw.x + 2, sw.y + 4, sw.w - 4, sw.h - 4, 5);
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.stroke();

        const pulse = 0.65 + 0.35 * Math.sin(time * (urgent ? 18 : 5));
        ctx.fillStyle = col;
        ctx.globalAlpha = sw.activated ? (urgent ? pulse : 1) : pulse;
        ctx.beginPath();
        ctx.arc(cx, cy + 2, 6, 0, Math.PI * 2);
        ctx.fill();

        if (isTimed) {
          ctx.globalAlpha = 0.92;
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx, cy + 2, 13, 0, Math.PI * 2);
          ctx.stroke();

          if (sw.activated && ratio > 0) {
            ctx.strokeStyle = urgent ? '#fbbf24' : '#22d3ee';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(cx, cy + 2, 13, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * ratio);
            ctx.stroke();

            ctx.fillStyle = urgent ? '#fde68a' : '#a5f3fc';
            ctx.font = '800 10px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(`${sw.timer.toFixed(1)}s`, cx, sw.y - 2);
          } else {
            ctx.fillStyle = '#fde68a';
            ctx.font = '700 9px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(`${sw.duration.toFixed(0)}s`, cx, sw.y - 2);
          }
        }

        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - 8, sw.y + 8, 16, 2);
        ctx.restore();
      }
    }

    _drawGates(ctx, world, time) {
      for (const g of world.gates) {
        let activeTimedSw = null;
        for (const sw of world.switches || []) {
          if (sw.targetGateId === g.id && sw.duration > 0 && sw.activated) {
            if (!activeTimedSw || sw.timer > activeTimedSw.timer) activeTimedSw = sw;
          }
        }

        if (g.open && g.openAnim >= 1) {
          if (activeTimedSw) {
            const pct = Math.max(0, Math.min(1, activeTimedSw.timer / activeTimedSw.duration));
            const urgent = activeTimedSw.timer <= 2.0;
            ctx.save();
            ctx.strokeStyle = urgent ? 'rgba(251, 191, 36, 0.65)' : 'rgba(34, 211, 238, 0.35)';
            ctx.lineWidth = 1.4;
            ctx.setLineDash([5, 5]);
            ctx.strokeRect(g.x + 2, g.y + 3, g.w - 4, g.h - 6);
            ctx.setLineDash([]);
            ctx.fillStyle = urgent ? '#fbbf24' : '#22d3ee';
            ctx.fillRect(g.x - 4, g.y - 8, (g.w + 8) * pct, 3.5);
            ctx.fillStyle = '#334155';
            ctx.fillRect(g.x - 2, g.y - 3, g.w + 4, 6);
            ctx.fillRect(g.x - 2, g.y + g.h - 3, g.w + 4, 6);
            ctx.restore();
          }
          continue;
        }
        const remainH = g.h * (1 - g.openAnim);
        ctx.save();
        if (g.hazard) {
          if (g.closingWarn > 0) {
            const blink = 0.45 + 0.5 * Math.abs(Math.sin(time * 26));
            ctx.strokeStyle = `rgba(251, 191, 36, ${blink.toFixed(2)})`;
            ctx.lineWidth = 2.5;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.moveTo(g.x + g.w * 0.5, g.y);
            ctx.lineTo(g.x + g.w * 0.5, g.y + g.h);
            ctx.stroke();
            ctx.setLineDash([]);
          } else {
            const flicker = 0.78 + 0.22 * Math.sin(time * 26);
            ctx.fillStyle = `rgba(255, 42, 109, ${(0.28 * flicker).toFixed(2)})`;
            ctx.fillRect(g.x - 4, g.y, g.w + 8, remainH);
            ctx.fillStyle = '#ff2a6d';
            ctx.fillRect(g.x + 3, g.y, g.w - 6, remainH);
            ctx.fillStyle = '#ffe4e6';
            ctx.fillRect(g.x + g.w * 0.5 - 1.5, g.y, 3, remainH);
          }
        } else {
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(g.x, g.y, g.w, remainH);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(g.x, g.y, g.w, remainH);
        }
        ctx.fillStyle = '#334155';
        ctx.fillRect(g.x - 2, g.y - 3, g.w + 4, 6);
        ctx.fillRect(g.x - 2, g.y + g.h - 3, g.w + 4, 6);
        ctx.restore();
      }
    }

    _drawLasers(ctx, world, time) {
      for (const l of world.lasers) {
        if (l.disabled) continue;
        const isVert = l.h > l.w;
        ctx.save();

        // Emitter caps
        ctx.fillStyle = '#334155';
        if (isVert) {
          ctx.fillRect(l.x - 4, l.y - 3, l.w + 8, 6);
          ctx.fillRect(l.x - 4, l.y + l.h - 3, l.w + 8, 6);
        } else {
          ctx.fillRect(l.x - 3, l.y - 4, 6, l.h + 8);
          ctx.fillRect(l.x + l.w - 3, l.y - 4, 6, l.h + 8);
        }

        if (l.active) {
          const pulse = 0.8 + 0.2 * Math.sin(time * 32);
          ctx.fillStyle = `rgba(255, 42, 109, ${(0.28 * pulse).toFixed(2)})`;
          ctx.fillRect(l.x - 4, l.y - 4, l.w + 8, l.h + 8);

          ctx.fillStyle = '#ff2a6d';
          ctx.fillRect(l.x, l.y, l.w, l.h);

          ctx.fillStyle = '#fff1f2';
          if (isVert) {
            ctx.fillRect(l.x + l.w * 0.35, l.y, Math.max(2, l.w * 0.3), l.h);
          } else {
            ctx.fillRect(l.x, l.y + l.h * 0.35, l.w, Math.max(2, l.h * 0.3));
          }
        } else if (l.warning) {
          // Crisp telegraph beam before ignition
          const blink = 0.4 + 0.5 * Math.abs(Math.sin(time * 24));
          ctx.strokeStyle = `rgba(251, 146, 60, ${blink.toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          if (isVert) {
            ctx.moveTo(l.x + l.w * 0.5, l.y);
            ctx.lineTo(l.x + l.w * 0.5, l.y + l.h);
          } else {
            ctx.moveTo(l.x, l.y + l.h * 0.5);
            ctx.lineTo(l.x + l.w, l.y + l.h * 0.5);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    _drawDrones(ctx, world, time) {
      for (const d of world.drones) {
        const cx = d.x + d.w * 0.5;
        const cy = d.y + d.h * 0.5;
        const r = Math.min(d.w, d.h) * 0.5;

        ctx.save();
        // Faint patrol guide line
        ctx.strokeStyle = 'rgba(255, 42, 109, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(d.startX + d.w * 0.5, d.startY + d.h * 0.5);
        ctx.lineTo(d.endX + d.w * 0.5, d.endY + d.h * 0.5);
        ctx.stroke();
        ctx.setLineDash([]);

        // Rotating hazard chassis
        ctx.translate(cx, cy);
        ctx.rotate(d.angle);

        ctx.fillStyle = 'rgba(255, 42, 109, 0.2)';
        ctx.beginPath();
        ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1e1328';
        ctx.strokeStyle = '#ff2a6d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          const ox = Math.cos(a) * (r + 2);
          const oy = Math.sin(a) * (r + 2);
          const ix = Math.cos(a + Math.PI / 4) * (r * 0.65);
          const iy = Math.sin(a + Math.PI / 4) * (r * 0.65);
          if (i === 0) ctx.moveTo(ox, oy);
          else ctx.lineTo(ox, oy);
          ctx.lineTo(ix, iy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Pulsing crimson eye
        const eyeGlow = 0.7 + 0.3 * Math.sin(time * 9);
        ctx.fillStyle = `rgba(255, 90, 130, ${eyeGlow.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawBumpers(ctx, world, time) {
      const list = world.bumpers;
      if (!list || !list.length) return;
      for (const bm of list) {
        const pulse = 1 + 0.06 * Math.sin(time * 5.2) + (bm.hitAnim || 0) * 0.32;
        const r = bm.r * pulse;
        ctx.save();
        ctx.translate(bm.x, bm.y);

        // Outer rebound ripple on hit
        if (bm.hitAnim > 0.02) {
          ctx.strokeStyle = `rgba(52, 211, 153, ${(bm.hitAnim * 0.75).toFixed(2)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, bm.r + (1 - bm.hitAnim) * 28, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Soft emerald aura
        ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
        ctx.beginPath();
        ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
        ctx.fill();

        // Hexagonal bumper shell
        ctx.fillStyle = '#092425';
        ctx.strokeStyle = bm.hitAnim > 0.1 ? '#a7f3d0' : '#34d399';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i + time * 0.9;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner kinetic core ring
        ctx.strokeStyle = '#6ee7b7';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
        ctx.stroke();

        // Directional chevron if configured, else bright star center
        if (bm.vx !== 0 || bm.vy !== 0) {
          const ang = Math.atan2(bm.vy, bm.vx);
          ctx.rotate(ang);
          ctx.strokeStyle = '#ecfdf5';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(-4, -5);
          ctx.lineTo(4, 0);
          ctx.lineTo(-4, 5);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#a7f3d0';
          ctx.beginPath();
          ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    _drawSaws(ctx, world, time) {
      const list = world.saws;
      if (!list || !list.length) return;
      for (const saw of list) {
        ctx.save();
        // Orbit path & hub pivot if orbiting
        if (saw.orbitRadius > 0) {
          ctx.strokeStyle = 'rgba(251, 113, 133, 0.22)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 6]);
          ctx.beginPath();
          ctx.arc(saw.anchorX, saw.anchorY, saw.orbitRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Tether arm + center pivot
          ctx.strokeStyle = 'rgba(251, 113, 133, 0.35)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(saw.anchorX, saw.anchorY);
          ctx.lineTo(saw.x, saw.y);
          ctx.stroke();

          ctx.fillStyle = '#1f1229';
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(saw.anchorX, saw.anchorY, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Spinning 8-tooth plasma sawblade
        ctx.translate(saw.x, saw.y);
        ctx.rotate(saw.angle);
        const r = saw.r;

        // Hazard heat aura
        ctx.fillStyle = 'rgba(244, 63, 94, 0.2)';
        ctx.beginPath();
        ctx.arc(0, 0, r + 4, 0, Math.PI * 2);
        ctx.fill();

        const teeth = 8;
        ctx.fillStyle = '#241026';
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < teeth; i++) {
          const a0 = (Math.PI * 2 * i) / teeth;
          const a1 = a0 + Math.PI / teeth;
          const ox = Math.cos(a0) * r;
          const oy = Math.sin(a0) * r;
          const ix = Math.cos(a1) * (r * 0.64);
          const iy = Math.sin(a1) * (r * 0.64);
          if (i === 0) ctx.moveTo(ox, oy);
          else ctx.lineTo(ox, oy);
          ctx.lineTo(ix, iy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner energy ring & glowing core
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
        ctx.stroke();

        const coreGlow = 0.72 + 0.28 * Math.sin(time * 10);
        ctx.fillStyle = `rgba(255, 120, 90, ${coreGlow.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawCrystals(ctx, world, time) {
      for (const c of world.crystals) {
        if (c.collected) continue;
        const bob = Math.sin(time * 3.4 + c.bobPhase) * 4;
        const cy = c.y + bob;
        const r = c.r;

        ctx.save();
        ctx.translate(c.x, cy);

        // Soft cyan aura
        const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.1);
        aura.addColorStop(0, 'rgba(0, 229, 255, 0.36)');
        aura.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
        ctx.fill();

        // Faceted crystal polygon
        const spinW = r * (0.62 + 0.32 * Math.abs(Math.cos(time * 2.2 + c.bobPhase)));
        ctx.fillStyle = '#06b6d4';
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(spinW, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-spinW, 0);
        ctx.closePath();
        ctx.fill();

        // Specular highlight facet
        ctx.fillStyle = '#a5f3fc';
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(spinW * 0.45, -r * 0.1);
        ctx.lineTo(0, r * 0.25);
        ctx.lineTo(-spinW * 0.45, -r * 0.1);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(spinW, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-spinW, 0);
        ctx.closePath();
        ctx.stroke();

        ctx.restore();
      }
    }

    _drawRelics(ctx, world, time) {
      for (const r of world.relics) {
        if (r.collected) continue;
        const bob = Math.sin(time * 2.6 + r.bobPhase) * 4.5;
        ctx.save();
        ctx.translate(r.x, r.y + bob);

        // Golden glow
        const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 32);
        aura.addColorStop(0, 'rgba(251, 191, 36, 0.45)');
        aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.fill();

        // Orbiting ring
        ctx.save();
        ctx.rotate(time * 2.2);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Hexagonal data core
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i - Math.PI / 6;
          const x = Math.cos(a) * 11;
          const y = Math.sin(a) * 11;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner bright core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawPortal(ctx, world, theme, time) {
      const p = world.portal;
      const cx = p.x + p.w * 0.5;
      const cy = p.y + p.h * 0.5;

      ctx.save();
      // Portal glow backdrop
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, p.h * 0.78);
      grad.addColorStop(0, 'rgba(0, 229, 255, 0.55)');
      grad.addColorStop(0.55, 'rgba(168, 85, 247, 0.28)');
      grad.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, p.h * 0.78, 0, Math.PI * 2);
      ctx.fill();

      // Metallic portal arch frame
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 3;
      this._roundRect(ctx, p.x, p.y, p.w, p.h, 18);
      ctx.stroke();

      // Inner spinning energy vortex rings
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(0.65, 1);
      ctx.rotate(time * 2.5);
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([18, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, p.h * 0.36, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(-time * 4.8);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, p.h * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Bright core beam
      ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 6 + Math.sin(time * 6) * 2, p.h * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();

      // Clean floating label
      ctx.font = '700 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#67e8f9';
      ctx.fillText('PORTAL', cx, p.y - 8);
      ctx.restore();
    }

    _drawPurgeWall(ctx, world, time) {
      const x = world.endlessPurgeX;
      const h = world.height;
      ctx.save();
      // Left purged crimson danger wash
      const grad = ctx.createLinearGradient(x - 180, 0, x + 28, 0);
      grad.addColorStop(0, 'rgba(255, 42, 109, 0.52)');
      grad.addColorStop(0.75, 'rgba(255, 42, 109, 0.22)');
      grad.addColorStop(1, 'rgba(255, 42, 109, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - 180, 0, 208, h);

      // Razor laser front edge
      const flicker = 0.78 + 0.22 * Math.sin(time * 28);
      ctx.fillStyle = `rgba(255, 42, 109, ${flicker.toFixed(2)})`;
      ctx.fillRect(x - 4, 0, 8, h);
      ctx.fillStyle = '#fff1f2';
      ctx.fillRect(x - 1.5, 0, 3, h);
      ctx.restore();
    }

    _drawGhost(ctx, g, time) {
      const cx = g.x + g.w * 0.5;
      const cy = g.y + g.h * 0.5;
      const isRival = Boolean(g.isRival);
      const isWR = Boolean(g.isWorldRecord);
      const flicker = (isRival || isWR ? 0.6 : 0.32) + 0.1 * Math.sin(time * 8);
      const strokeCol = isWR ? '#fde047' : isRival ? '#fbbf24' : '#67e8f9';
      const fillCol = isWR
        ? 'rgba(245, 158, 11, 0.36)'
        : isRival
        ? 'rgba(255, 42, 109, 0.34)'
        : 'rgba(0, 229, 255, 0.26)';
      const visorCol = isWR ? '#ffffff' : isRival ? '#fef08a' : '#e0f2fe';

      ctx.save();
      ctx.translate(cx, cy);

      // Golden World Record aura or Rival golden-crimson aura for instant readability
      if ((isRival || isWR) && !g.finished) {
        const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, isWR ? 34 : 30);
        aura.addColorStop(0, isWR ? 'rgba(251, 191, 36, 0.42)' : 'rgba(255, 42, 109, 0.35)');
        aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, isWR ? 34 : 30, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = g.finished ? 0.22 : flicker;

      const visualScaleY = Math.abs(g.flipVisual) < 0.14 ? (g.flipVisual >= 0 ? 0.14 : -0.14) : g.flipVisual;
      ctx.save();
      ctx.scale(g.facing, visualScaleY);

      ctx.strokeStyle = strokeCol;
      ctx.fillStyle = fillCol;
      ctx.lineWidth = isRival ? 2 : 1.6;
      this._roundRect(ctx, -9, -18, 18, 13, 5);
      ctx.fill();
      ctx.stroke();
      this._roundRect(ctx, -8, -5, 16, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = visorCol;
      ctx.fillRect(0, -13, 6, 3);
      ctx.restore();

      // Label tag
      ctx.globalAlpha = g.finished ? 0.35 : 0.92;
      ctx.font = '700 10px "Segoe UI", "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = strokeCol;
      ctx.fillText(g.label || 'GHOST', 0, -25);
      ctx.restore();
    }

    _drawAdditiveGlows(ctx, world, time, visLeft, visRight) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const radialGlow = (x, y, r, rgbaCenter) => {
        if (x + r < visLeft || x - r > visRight) return;
        const sprite = this._getGlowSprite(rgbaCenter);
        if (sprite) {
          ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2);
          return;
        }
        const g = ctx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, rgbaCenter);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      };

      // Active lasers bloom
      for (const l of world.lasers) {
        if (!l.active || l.disabled) continue;
        if (l.x + l.w < visLeft || l.x > visRight) continue;
        ctx.fillStyle = 'rgba(255, 42, 109, 0.16)';
        ctx.fillRect(l.x - 8, l.y - 8, l.w + 16, l.h + 16);
      }

      // Closed hazard gates bloom
      for (const g of world.gates) {
        if (g.open || !g.hazard) continue;
        if (g.x + g.w < visLeft || g.x > visRight) continue;
        ctx.fillStyle = 'rgba(255, 42, 109, 0.18)';
        ctx.fillRect(g.x - 10, g.y, g.w + 20, g.h);
      }

      // Crystals bloom
      for (const c of world.crystals) {
        if (c.collected) continue;
        const bob = Math.sin(time * 3.4 + c.bobPhase) * 4;
        radialGlow(c.x, c.y + bob, 26, 'rgba(0, 229, 255, 0.24)');
      }

      // Relics bloom
      for (const r of world.relics) {
        if (r.collected) continue;
        const bob = Math.sin(time * 2.6 + r.bobPhase) * 4.5;
        radialGlow(r.x, r.y + bob, 38, 'rgba(251, 191, 36, 0.34)');
      }

      // Flux rings bloom
      for (const f of world.fluxRings) {
        if (f.cooldown > 0) continue;
        radialGlow(f.x, f.y, 34, 'rgba(192, 132, 252, 0.26)');
      }

      // Paired Wormholes bloom
      for (const wh of world.wormholes) {
        const col = wh.slot === 'B' ? 'rgba(251, 146, 60, 0.34)' : 'rgba(56, 189, 248, 0.34)';
        radialGlow(wh.x, wh.y, 44, col);
      }

      // Boost pads bloom
      for (const b of world.boostPads || []) {
        radialGlow(b.x + b.w * 0.5, b.y + b.h * 0.5, 34, 'rgba(45, 212, 191, 0.28)');
      }

      // Patrol drones scanner glow
      for (const d of world.drones || []) {
        radialGlow(d.x + d.w * 0.5, d.y + d.h * 0.5, 32, 'rgba(244, 63, 94, 0.24)');
      }

      // Portal bloom
      if (!world.isEndless) {
        const po = world.portal;
        radialGlow(po.x + po.w * 0.5, po.y + po.h * 0.5, 76, 'rgba(0, 229, 255, 0.28)');
      }

      // Active robot core glow
      if (!world.player.dead) {
        const p = world.player;
        const col = p.gravityDir === -1 ? 'rgba(168, 85, 247, 0.28)' : 'rgba(0, 229, 255, 0.26)';
        radialGlow(p.x + p.w * 0.5, p.y + p.h * 0.5, 36, col);
      }

      ctx.restore();
    }

    _drawBoss(ctx, world, time) {
      const b = world.boss;
      if (!b) return;

      // 1. Overdrive Nodes & energy conduits to Boss Core
      for (const n of b.nodes) {
        const nx = n.x + n.w * 0.5;
        const ny = n.y + n.h * 0.5;
        if (!n.destroyed && !b.defeated) {
          ctx.save();
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(nx, ny);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.restore();
        }
        ctx.save();
        ctx.translate(nx, ny);
        if (n.destroyed) {
          ctx.fillStyle = '#1e293b';
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1.5;
          this._roundRect(ctx, -16, -16, 32, 32, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#64748b';
          ctx.font = '700 10px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('OFF', 0, 1);
        } else {
          const pulse = 1 + Math.sin(time * 6) * 0.14;
          const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 34 * pulse);
          glow.addColorStop(0, 'rgba(251, 191, 36, 0.72)');
          glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, 34 * pulse, 0, Math.PI * 2);
          ctx.fill();

          ctx.rotate(time * 1.8);
          ctx.fillStyle = '#fbbf24';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -16);
          ctx.lineTo(16, 0);
          ctx.lineTo(0, 16);
          ctx.lineTo(-16, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      if (b.defeated) return;

      // 2. Boss Locked Sweep Beam (warning telegraph -> searing laser)
      if (b.beam.state === 'warning') {
        const blink = 0.45 + 0.45 * Math.sin(time * 28);
        ctx.save();
        ctx.strokeStyle = `rgba(251, 191, 36, ${blink.toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.moveTo(b.beam.x1, b.beam.y);
        ctx.lineTo(b.beam.x2, b.beam.y);
        ctx.stroke();
        ctx.restore();
      } else if (b.beam.state === 'firing') {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 42, 109, 0.36)';
        ctx.fillRect(b.beam.x1, b.beam.y - 18, b.beam.x2 - b.beam.x1, 36);
        ctx.fillStyle = '#ff2a6d';
        ctx.fillRect(b.beam.x1, b.beam.y - 9, b.beam.x2 - b.beam.x1, 18);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(b.beam.x1, b.beam.y - 3.5, b.beam.x2 - b.beam.x1, 7);
        ctx.restore();
      }

      // 3. Aimed Plasma Orbs
      for (const pr of b.projectiles) {
        ctx.save();
        const og = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 18);
        og.addColorStop(0, '#ffffff');
        og.addColorStop(0.45, '#ff2a6d');
        og.addColorStop(1, 'rgba(255, 42, 109, 0)');
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Boss Core AI Body (AEGIS-IX / SINGULARITY-Ω / HYPERION-Σ / CHRONOS-∞ Void Prism)
      if (b.active && b.prismPhase) {
        const armCount = b.hp <= 2 ? 3 : 2;
        const stepA = (Math.PI * 2) / armCount;
        const len = b.prismLength || 210;
        ctx.save();
        for (let k = 0; k < armCount; k++) {
          const a = (b.prismAngle || 0) + k * stepA;
          const x1 = b.x + Math.cos(a) * 38;
          const y1 = b.y + Math.sin(a) * 38;
          const x2 = b.x + Math.cos(a) * len;
          const y2 = b.y + Math.sin(a) * len;
          ctx.strokeStyle = 'rgba(129, 140, 248, 0.35)';
          ctx.lineWidth = 15;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 5.5;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.translate(b.x, b.y);
      const hurt = b.hurtFlash > 0.1;
      const isHyperion = b.style === 'hyperion';
      const isChronos = b.style === 'chronos';
      const coreCol = hurt ? '#ffffff' : isChronos ? '#38bdf8' : isHyperion ? '#fbbf24' : '#ff2a6d';
      const ringCol = isChronos ? '#fde047' : isHyperion ? '#22d3ee' : '#fbbf24';

      const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, isChronos ? 92 : isHyperion ? 84 : 74);
      aura.addColorStop(
        0,
        hurt
          ? 'rgba(255,255,255,0.68)'
          : isChronos
          ? 'rgba(56, 189, 248, 0.46)'
          : isHyperion
          ? 'rgba(251, 191, 36, 0.44)'
          : 'rgba(255, 42, 109, 0.42)'
      );
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, isChronos ? 92 : isHyperion ? 84 : 74, 0, Math.PI * 2);
      ctx.fill();

      if (isChronos) {
        // Octagonal crystal prism shell + 12-tick chrono clock halo
        ctx.save();
        ctx.rotate(-time * 0.75);
        ctx.strokeStyle = b.hp <= 2 ? '#f43f5e' : 'rgba(253, 224, 71, 0.88)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (Math.PI / 4) * k;
          const px = Math.cos(a) * 56;
          const py = Math.sin(a) * 56;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        for (let k = 0; k < 12; k++) {
          const a = (Math.PI * 2 * k) / 12;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 46, Math.sin(a) * 46);
          ctx.lineTo(Math.cos(a) * 51, Math.sin(a) * 51);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (isHyperion) {
        ctx.save();
        ctx.rotate(time * 0.9);
        ctx.strokeStyle = b.hp <= 1 ? '#f43f5e' : 'rgba(251, 191, 36, 0.85)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k;
          const hx = Math.cos(a) * 52;
          const hy = Math.sin(a) * 52;
          if (k === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // Outer counter-rotating armor rings
      ctx.save();
      ctx.rotate(time * 1.4);
      ctx.strokeStyle = ringCol;
      ctx.lineWidth = 3;
      ctx.setLineDash([22, 14]);
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate(-time * 2.1);
      ctx.strokeStyle = coreCol;
      ctx.lineWidth = 4;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Core dark sphere + tracking AI iris
      ctx.fillStyle = '#090414';
      ctx.strokeStyle = coreCol;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const p = world.player;
      const ang = Math.atan2(p.y + p.h * 0.5 - b.y, p.x + p.w * 0.5 - b.x);
      const ex = Math.cos(ang) * 7;
      const ey = Math.sin(ang) * 7;
      ctx.fillStyle = coreCol;
      ctx.beginPath();
      ctx.arc(ex, ey, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + Math.cos(ang) * 2, ey + Math.sin(ang) * 2, 3.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    _drawGravityPulseOverlay(ctx, world, w, h, time) {
      const gp = world.gravityPulse;
      const pct = Math.max(0, Math.min(1, 1 - gp.timer / gp.period));
      const bw = 220;
      const bx = (w - bw) * 0.5;
      const by = 60;

      ctx.save();
      if (gp.warning) {
        const wa = 0.14 + 0.12 * Math.sin(time * 22);
        ctx.strokeStyle = `rgba(251, 191, 36, ${wa.toFixed(3)})`;
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, w - 10, h - 10);
      }

      ctx.fillStyle = 'rgba(6, 13, 28, 0.8)';
      ctx.strokeStyle = gp.warning ? 'rgba(251, 191, 36, 0.85)' : 'rgba(168, 85, 247, 0.5)';
      ctx.lineWidth = 1.4;
      this._roundRect(ctx, bx, by, bw, 28, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = gp.warning ? '#fde68a' : '#e9d5ff';
      ctx.font = '700 11px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        gp.warning ? `⚠ 引力潮汐即将反转 (${gp.timer.toFixed(1)}s)` : `≋ 引力潮汐脉冲 · ${gp.timer.toFixed(1)}s`,
        w * 0.5,
        by + 13
      );

      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.fillRect(bx + 12, by + 19, bw - 24, 4);
      ctx.fillStyle = gp.warning ? '#fbbf24' : '#a855f7';
      ctx.fillRect(bx + 12, by + 19, (bw - 24) * pct, 4);
      ctx.restore();
    }

    _drawBossHudBar(ctx, world, w, h) {
      const b = world.boss;
      const bw = Math.min(380, w - 40);
      const bx = (w - bw) * 0.5;
      const by = h - 54;

      ctx.save();
      ctx.fillStyle = 'rgba(10, 6, 18, 0.86)';
      ctx.strokeStyle = 'rgba(255, 42, 109, 0.72)';
      ctx.lineWidth = 1.6;
      this._roundRect(ctx, bx, by, bw, 38, 12);
      ctx.fill();
      ctx.stroke();

      const isEn = Boolean(GS.I18n && typeof GS.I18n.getLang === 'function' && GS.I18n.getLang() === 'en');
      const rawName = String(b.name || 'BOSS');
      const bossDisplayName = isEn
        ? rawName
            .replace(/\/\/\s*共振塔主/, '// SOLAR CORE')
            .replace(/\/\/\s*相位织网/, '// PHASE NEXUS')
            .replace(/\/\/\s*零界守护/, '// ZERO GUARDIAN')
            .replace(/[\u4e00-\u9fa5]+/g, '')
            .replace(/\s+\/\//g, ' //')
            .replace(/\/\/\s*$/, '')
            .trim()
        : rawName;

      ctx.fillStyle = '#fda4af';
      ctx.font = '800 12px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`☠ ${bossDisplayName}`, bx + 14, by + 16);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(isEn ? `NODES ${b.hp} / ${b.maxHp}` : `过载节点 ${b.hp} / ${b.maxHp}`, bx + bw - 14, by + 16);

      // Segmented HP blocks
      const segW = (bw - 28 - (b.maxHp - 1) * 6) / b.maxHp;
      for (let i = 0; i < b.maxHp; i++) {
        const sx = bx + 14 + i * (segW + 6);
        ctx.fillStyle = i < b.hp ? '#ff2a6d' : 'rgba(148, 163, 184, 0.2)';
        ctx.fillRect(sx, by + 23, segW, 7);
      }
      ctx.restore();
    }

    _drawComboOverlay(ctx, world, w, h, time) {
      const combo = world.combo || 0;
      const mult = world.comboMultiplier || 1;
      const pct = Math.max(0, Math.min(1, (world.comboTimer || 0) / 3.2));
      const accent = mult >= 3 ? '#f472b6' : mult >= 2 ? '#fbbf24' : mult >= 1.5 ? '#a855f7' : '#38bdf8';
      const tier = mult >= 3 ? 'OVERDRIVE' : mult >= 2 ? 'SURGE' : mult >= 1.5 ? 'FLOW' : 'CHAIN';
      const bw = 166;
      const bh = 42;
      const bx = w - bw - 16;
      const by = 68;
      const pulse = 1 + 0.03 * Math.sin(time * 12);

      ctx.save();
      ctx.translate(bx + bw * 0.5, by + bh * 0.5);
      ctx.scale(pulse, pulse);
      ctx.translate(-(bx + bw * 0.5), -(by + bh * 0.5));

      ctx.fillStyle = 'rgba(6, 13, 28, 0.86)';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      this._roundRect(ctx, bx, by, bw, bh, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.font = '900 13px "Segoe UI", "PingFang SC", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`⚡ ${combo} COMBO`, bx + 11, by + 15);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 12px "Segoe UI", monospace';
      ctx.fillText(`×${mult.toFixed(1)}`, bx + bw - 10, by + 15);

      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.fillRect(bx + 11, by + 29, bw - 22, 4);
      ctx.fillStyle = accent;
      ctx.fillRect(bx + 11, by + 29, (bw - 22) * pct, 4);

      ctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
      ctx.font = '700 8px "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(tier, bx + 11, by + 37);
      ctx.restore();
    }

    _drawEdgeWarnings(ctx, world, camera, w, h, time) {
      if (!world || !camera) return;
      const camX = camera.x || 0;
      const camY = camera.y || 0;
      const visLeft = camX;
      const visRight = camX + w;
      const blink = 0.45 + 0.45 * Math.abs(Math.sin(time * 10));

      ctx.save();
      // 1) Offscreen Boss Overdrive Nodes (gold diamond pointers)
      if (world.boss && world.boss.active && !world.boss.defeated) {
        for (const node of world.boss.nodes) {
          if (node.destroyed) continue;
          const nx = node.x + node.w * 0.5;
          const ny = node.y + node.h * 0.5;
          const sx = nx - camX;
          const sy = Math.max(76, Math.min(h - 68, ny - camY));
          if (sx < 14 || sx > w - 14) {
            const onRight = sx > w - 14;
            const ex = onRight ? w - 18 : 18;
            ctx.fillStyle = `rgba(251, 191, 36, ${(0.55 + 0.35 * blink).toFixed(2)})`;
            ctx.beginPath();
            ctx.moveTo(ex + (onRight ? 8 : -8), sy);
            ctx.lineTo(ex + (onRight ? -4 : 4), sy - 7);
            ctx.lineTo(ex + (onRight ? -4 : 4), sy + 7);
            ctx.closePath();
            ctx.fill();
          }
        }
      }

      // 2) Upcoming offscreen Plasma Saws when sprinting fast
      const p = world.player;
      if (p && Math.abs(p.vx) > 170) {
        const goingRight = p.vx > 0;
        let drawn = 0;
        for (const saw of world.saws || []) {
          if (drawn >= 2) break;
          const ahead = goingRight
            ? saw.x > visRight + 10 && saw.x < visRight + 240
            : saw.x < visLeft - 10 && saw.x > visLeft - 240;
          if (!ahead) continue;
          drawn++;
          const sy = Math.max(78, Math.min(h - 56, saw.y - camY));
          const ex = goingRight ? w - 20 : 20;
          ctx.fillStyle = `rgba(251, 113, 133, ${(0.45 + 0.4 * blink).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(ex, sy, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 11px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('!', ex, sy + 0.5);
        }
      }
      ctx.restore();
    }

    _drawRemoteRacers(ctx, remoteRacers, time) {
      for (const r of remoteRacers) {
        ctx.save();
        ctx.globalAlpha = r.finished ? 0.55 : 0.86;
        if (GS.Characters && GS.Characters.draw) {
          GS.Characters.draw(ctx, r, time, r.characterId, r.paintId);
        }
        ctx.restore();

        // Crisp floating nameplate above remote racer (with explorer tier badge)
        const cx = r.x + r.w * 0.5;
        const tagY = r.y - 16;
        const tierPrefix = r.tierIcon ? r.tierIcon + ' ' : '';
        const label = r.finished ? `🏁 ${tierPrefix}${r.name}` : `${tierPrefix}${r.name} · ${r.pct}%`;
        ctx.save();
        ctx.font = '700 11px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        const tw = ctx.measureText(label).width;
        const bw = tw + 14;
        const bh = 18;
        ctx.fillStyle = 'rgba(6, 13, 28, 0.82)';
        ctx.strokeStyle = r.finished ? 'rgba(251, 191, 36, 0.85)' : (r.tierColor || 'rgba(56, 189, 248, 0.72)');
        ctx.lineWidth = 1.2;
        this._roundRect(ctx, cx - bw * 0.5, tagY - bh * 0.5, bw, bh, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = r.finished ? '#fde68a' : '#e0f2fe';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, cx, tagY + 0.5);
        ctx.restore();

        if (r.emoteText) {
          this._drawEmoteBubble(ctx, cx, tagY - 22, r.emoteText);
        }
      }
    }

    _drawEmoteBubble(ctx, cx, cy, text) {
      ctx.save();
      ctx.font = '800 12px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
      const tw = ctx.measureText(text).width;
      const bw = tw + 18;
      const bh = 24;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.4;
      this._roundRect(ctx, cx - bw * 0.5, cy - bh * 0.5, bw, bh, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, cx, cy + 0.5);
      ctx.restore();
    }

    _drawPlayerTrail(ctx, p, characterId, paintId, trailId, time) {
      if (!p.trail || p.trail.length === 0) return;
      const style = trailId || 'default';
      const nowT = typeof time === 'number' ? time : 0;
      const charDef = GS.Characters ? GS.Characters.getById(characterId) : null;

      if (style === 'prism_rainbow') {
        const len = p.trail.length;
        for (let i = 0; i < len; i++) {
          const t = p.trail[i];
          const hue = Math.round((nowT * 220 + i * 34) % 360);
          ctx.save();
          ctx.globalAlpha = Math.max(0, t.alpha * 0.56);
          ctx.fillStyle = `hsl(${hue}, 95%, 64%)`;
          const inset = 3 + (1 - t.alpha) * 4;
          this._roundRect(ctx, t.x + inset, t.y + inset, Math.max(4, p.w - inset * 2), Math.max(6, p.h - inset * 2), 6);
          ctx.fill();
          ctx.restore();
        }
        return;
      }

      if (style === 'quantum_lightning') {
        ctx.save();
        // Jagged glowing arc connecting trail nodes to player center
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < p.trail.length; i++) {
          const t = p.trail[i];
          const next = i + 1 < p.trail.length ? p.trail[i + 1] : p;
          const x1 = t.x + p.w * 0.5;
          const y1 = t.y + p.h * 0.5;
          const x2 = next.x + p.w * 0.5;
          const y2 = next.y + p.h * 0.5;
          const midX = (x1 + x2) * 0.5 + Math.sin(nowT * 38 + i * 2.7) * 5;
          const midY = (y1 + y2) * 0.5 + Math.cos(nowT * 42 + i * 3.1) * 5;
          ctx.globalAlpha = Math.max(0, t.alpha * 0.85);
          ctx.strokeStyle = i % 2 === 0 ? '#38bdf8' : '#fde047';
          ctx.lineWidth = 1.6 + t.alpha * 2.0;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(midX, midY);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(midX, midY, 1.4 + t.alpha * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      if (style === 'sakura_stream') {
        for (let i = 0; i < p.trail.length; i++) {
          const t = p.trail[i];
          const cx = t.x + p.w * 0.5 + Math.sin(nowT * 6 + i * 1.9) * 6;
          const cy = t.y + p.h * 0.5 + Math.cos(nowT * 5 + i * 2.3) * 5;
          const rot = nowT * 4.5 + i * 1.1;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rot);
          ctx.globalAlpha = Math.max(0, t.alpha * 0.82);
          ctx.fillStyle = i % 2 === 0 ? '#f472b6' : '#f0abfc';
          ctx.beginPath();
          ctx.ellipse(0, 0, 5.2 * t.alpha + 1.5, 2.7 * t.alpha + 1, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(1.2, 0, 1.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        return;
      }

      if (style === 'golden_stardust') {
        for (let i = 0; i < p.trail.length; i++) {
          const t = p.trail[i];
          const cx = t.x + p.w * 0.5 + Math.cos(nowT * 5 + i * 2.1) * 4;
          const cy = t.y + p.h * 0.5 + Math.sin(nowT * 6 + i * 1.7) * 4;
          const r = 3.5 + t.alpha * 4.5;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.globalAlpha = Math.max(0, t.alpha * 0.88);
          ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#fef08a';
          // 4-point cyber star sparkle
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * 0.28, -r * 0.28);
          ctx.lineTo(r, 0);
          ctx.lineTo(r * 0.28, r * 0.28);
          ctx.lineTo(0, r);
          ctx.lineTo(-r * 0.28, r * 0.28);
          ctx.lineTo(-r, 0);
          ctx.lineTo(-r * 0.28, -r * 0.28);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        return;
      }

      if (style === 'quantum_starlink') {
        if (p.trail.length >= 2) {
          ctx.save();
          ctx.lineWidth = 2.2;
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
          ctx.beginPath();
          for (let i = 0; i < p.trail.length; i++) {
            const t = p.trail[i];
            const cx = t.x + p.w * 0.5;
            const cy = t.y + p.h * 0.5;
            if (i === 0) ctx.moveTo(cx, cy);
            else ctx.lineTo(cx, cy);
          }
          ctx.stroke();
          for (let i = 0; i < p.trail.length; i++) {
            const t = p.trail[i];
            const cx = t.x + p.w * 0.5;
            const cy = t.y + p.h * 0.5;
            ctx.globalAlpha = Math.max(0, t.alpha * 0.92);
            ctx.fillStyle = i % 2 === 0 ? '#38bdf8' : '#c084fc';
            ctx.beginPath();
            ctx.arc(cx, cy, 2.4 + t.alpha * 2.6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        return;
      }

      if (style === 'cyber_matrix') {
        ctx.save();
        for (let i = 0; i < p.trail.length; i++) {
          const t = p.trail[i];
          const cx = t.x + p.w * 0.5;
          const cy = t.y + p.h * 0.5;
          const drift = Math.sin(nowT * 10 + i * 2.1) * 5;
          ctx.globalAlpha = Math.max(0, t.alpha * 0.82);
          ctx.fillStyle = i % 3 === 0 ? '#a7f3d0' : i % 2 === 0 ? '#34d399' : '#22d3ee';
          ctx.fillRect(cx - 5 + drift * 0.4, cy - 8 + drift * 0.3, 3.2, 8 * t.alpha + 2);
          ctx.fillRect(cx + 2 - drift * 0.3, cy - 4 - drift * 0.4, 3.2, 6 * t.alpha + 2);
          ctx.fillStyle = '#ecfeff';
          ctx.fillRect(cx - 5 + drift * 0.4, cy - 8 + drift * 0.3, 3.2, 2.2);
        }
        ctx.restore();
        return;
      }

      if (style === 'solar_corona') {
        ctx.save();
        for (let i = 0; i < p.trail.length; i++) {
          const t = p.trail[i];
          const cx = t.x + p.w * 0.5;
          const cy = t.y + p.h * 0.5;
          const r = 4.2 + t.alpha * 6.5;
          ctx.globalAlpha = Math.max(0, t.alpha * 0.78);
          const grad = ctx.createRadialGradient(cx, cy, 0.8, cx, cy, r);
          grad.addColorStop(0, '#fef08a');
          grad.addColorStop(0.55, '#fb923c');
          grad.addColorStop(1, 'rgba(244, 63, 94, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      if (style === 'starfleet_banner') {
        if (p.trail.length >= 2) {
          ctx.save();
          for (let i = 0; i < p.trail.length; i++) {
            const t = p.trail[i];
            const cx = t.x + p.w * 0.5;
            const cy = t.y + p.h * 0.5;
            ctx.globalAlpha = Math.max(0, t.alpha * 0.72);
            ctx.strokeStyle = i % 2 === 0 ? '#fbbf24' : '#38bdf8';
            ctx.lineWidth = 2.2;
            const sz = 5 + t.alpha * 5;
            ctx.beginPath();
            ctx.moveTo(cx - sz, cy - sz * 0.65);
            ctx.lineTo(cx + sz * 0.5, cy);
            ctx.lineTo(cx - sz, cy + sz * 0.65);
            ctx.stroke();
          }
          ctx.restore();
        }
        return;
      }

      if (style === 'coop_link') {
        if (p.trail.length >= 2) {
          ctx.save();
          for (let strand = 0; strand < 2; strand++) {
            ctx.beginPath();
            ctx.strokeStyle = strand === 0 ? '#34d399' : '#fde047';
            ctx.lineWidth = 2.2;
            ctx.globalAlpha = 0.8;
            for (let i = 0; i < p.trail.length; i++) {
              const t = p.trail[i];
              const phase = nowT * 9 + i * 0.85 + strand * Math.PI;
              const cx = t.x + p.w * 0.5;
              const cy = t.y + p.h * 0.5 + Math.sin(phase) * 6 * t.alpha;
              if (i === 0) ctx.moveTo(cx, cy);
              else ctx.lineTo(cx, cy);
            }
            ctx.stroke();
          }
          ctx.restore();
        }
        return;
      }

      for (const t of p.trail) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, t.alpha * 0.42);
        const col = charDef
          ? GS.Characters.getColors(charDef, t.gravityDir, paintId).trail
          : t.gravityDir === 1
          ? '#00e5ff'
          : '#a855f7';
        ctx.fillStyle = col;
        this._roundRect(ctx, t.x + 3, t.y + 3, p.w - 6, p.h - 6, 6);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawRobot(ctx, p, time, _theme, characterId, paintId) {
      if (GS.Characters && GS.Characters.draw) {
        GS.Characters.draw(ctx, p, time, characterId, paintId);
        return;
      }
    }

    _roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }
  }

  GS.Renderer = Renderer;
})(typeof window !== 'undefined' ? window : globalThis);

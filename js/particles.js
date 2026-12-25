(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  class ParticleSystem {
    constructor() {
      this.particles = [];
      this.rings = [];
      this.popups = [];
      const isMobile =
        typeof window !== 'undefined' &&
        ((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || window.innerWidth <= 900);
      this.maxParticles = isMobile ? Math.min(GS.CONFIG.MAX_PARTICLES, 95) : GS.CONFIG.MAX_PARTICLES;
    }

    clear() {
      this.particles.length = 0;
      this.rings.length = 0;
      this.popups.length = 0;
    }

    _pushParticle(p) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift();
      }
      this.particles.push(p);
    }

    spawnGravityFlip(x, y, gravityDir, fxId, accentColor) {
      const color = accentColor || (gravityDir === 1 ? '#00e5ff' : '#a855f7');
      const secondary = gravityDir === 1 ? '#7dd3fc' : '#e879f9';
      const style = fxId || 'classic';

      if (style === 'prism_shards') {
        this.rings.push({ x, y, r: 8, maxR: 74, color, life: 0.36, maxLife: 0.36, lineWidth: 3 });
        for (let i = 0; i < 24; i++) {
          const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.16;
          const speed = 95 + Math.random() * 210;
          this._pushParticle({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed + gravityDir * 55,
            size: 2.6 + Math.random() * 3.0,
            color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? secondary : color,
            life: 0.3 + Math.random() * 0.28,
            maxLife: 0.58,
            drag: 2.4,
            gravity: 0,
            shape: 'diamond',
          });
        }
        return;
      }

      if (style === 'nova_vortex') {
        this.rings.push({ x, y, r: 6, maxR: 84, color, life: 0.42, maxLife: 0.42, lineWidth: 3.4 });
        this.rings.push({ x, y, r: 44, maxR: 12, color: secondary, life: 0.3, maxLife: 0.3, lineWidth: 2.2, implode: true });
        for (let i = 0; i < 26; i++) {
          const baseA = (Math.PI * 2 * i) / 26;
          const swirlA = baseA + 0.55;
          const speed = 80 + Math.random() * 175;
          this._pushParticle({
            x: x + Math.cos(baseA) * 10,
            y: y + Math.sin(baseA) * 10,
            vx: Math.cos(swirlA) * speed,
            vy: Math.sin(swirlA) * speed,
            size: 2.2 + Math.random() * 2.8,
            color: i % 3 === 0 ? '#fde047' : i % 2 === 0 ? secondary : color,
            life: 0.32 + Math.random() * 0.28,
            maxLife: 0.6,
            drag: 2.1,
            gravity: 0,
            shape: 'streak',
          });
        }
        return;
      }

      if (style === 'plasma_bolt') {
        this.rings.push({ x, y, r: 10, maxR: 72, color: '#38bdf8', life: 0.28, maxLife: 0.28, lineWidth: 3.2 });
        for (let i = 0; i < 18; i++) {
          const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.3;
          const speed = 135 + Math.random() * 210;
          this._pushParticle({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 2.2 + Math.random() * 2.2,
            color: i % 2 === 0 ? '#ffffff' : color,
            life: 0.2 + Math.random() * 0.2,
            maxLife: 0.4,
            drag: 3.6,
            gravity: 0,
            shape: 'bolt',
          });
        }
        return;
      }

      if (style === 'cherry_quantum') {
        this.rings.push({ x, y, r: 8, maxR: 68, color: '#f472b6', life: 0.38, maxLife: 0.38, lineWidth: 2.6 });
        for (let i = 0; i < 24; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 60 + Math.random() * 160;
          this._pushParticle({
            x: x + (Math.random() - 0.5) * 14,
            y: y + (Math.random() - 0.5) * 16,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed + gravityDir * 45,
            size: 2.6 + Math.random() * 2.6,
            color: i % 3 === 0 ? '#fbcfe8' : i % 2 === 0 ? '#f472b6' : color,
            life: 0.42 + Math.random() * 0.35,
            maxLife: 0.77,
            drag: 2.2,
            gravity: gravityDir * 60,
            shape: 'petal',
          });
        }
        return;
      }

      if (style === 'supernova_ring') {
        this.rings.push({ x, y, r: 8, maxR: 88, color: '#fb923c', life: 0.42, maxLife: 0.42, lineWidth: 3.8 });
        this.rings.push({ x, y, r: 4, maxR: 62, color: '#fde047', life: 0.32, maxLife: 0.32, lineWidth: 2.4 });
        for (let i = 0; i < 28; i++) {
          const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.14;
          const speed = 110 + Math.random() * 230;
          this._pushParticle({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed + gravityDir * 35,
            size: 2.4 + Math.random() * 3.0,
            color: i % 4 === 0 ? '#ffffff' : i % 3 === 0 ? '#fde047' : i % 2 === 0 ? '#fb923c' : '#f43f5e',
            life: 0.3 + Math.random() * 0.28,
            maxLife: 0.58,
            drag: 2.3,
            gravity: 0,
            shape: i % 2 === 0 ? 'diamond' : 'streak',
          });
        }
        return;
      }

      // Classic: Expanding polarity shock ring + directional warp streaks
      this.rings.push({
        x,
        y,
        r: 8,
        maxR: 68,
        color,
        life: 0.36,
        maxLife: 0.36,
        lineWidth: 3,
      });

      for (let i = 0; i < 22; i++) {
        const angle = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.25;
        const speed = 75 + Math.random() * 195;
        this._pushParticle({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed + gravityDir * 70,
          size: 2 + Math.random() * 3.2,
          color: i % 3 === 0 ? secondary : color,
          life: 0.28 + Math.random() * 0.28,
          maxLife: 0.56,
          drag: 3.0,
          gravity: 0,
          shape: 'streak',
        });
      }
    }

    spawnShieldBreak(x, y) {
      this.rings.push({
        x,
        y,
        r: 12,
        maxR: 78,
        color: '#38bdf8',
        life: 0.42,
        maxLife: 0.42,
        lineWidth: 3.5,
      });
      for (let i = 0; i < 24; i++) {
        const a = (Math.PI * 2 * i) / 24;
        const spd = 95 + Math.random() * 165;
        this._pushParticle({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2.4 + Math.random() * 2.5,
          color: i % 2 === 0 ? '#e0f2fe' : '#38bdf8',
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          drag: 2.5,
          gravity: 0,
          shape: 'diamond',
        });
      }
      this.popups.push({
        x,
        y: y - 18,
        text: '🛡 护盾吸收伤害',
        color: '#7dd3fc',
        life: 1.2,
        maxLife: 1.2,
      });
    }

    spawnBossExplosion(x, y, isFinal, bossName) {
      const col = isFinal ? '#fbbf24' : '#ff2a6d';
      const shortName = String(bossName || 'AEGIS-IX').split('//')[0].trim();
      this.rings.push({
        x,
        y,
        r: 14,
        maxR: isFinal ? 160 : 95,
        color: col,
        life: isFinal ? 0.72 : 0.48,
        maxLife: isFinal ? 0.72 : 0.48,
        lineWidth: isFinal ? 4.5 : 3.5,
      });
      const count = isFinal ? 46 : 26;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const spd = 100 + Math.random() * (isFinal ? 280 : 185);
        this._pushParticle({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2.6 + Math.random() * 3.4,
          color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#fbbf24' : '#ff2a6d',
          life: 0.4 + Math.random() * 0.36,
          maxLife: 0.76,
          drag: 2.0,
          gravity: 80,
          shape: 'diamond',
        });
      }
      this.popups.push({
        x,
        y: y - 24,
        text: isFinal ? `${shortName} 核心瓦解！` : '过载节点引爆 · 核心受损!',
        color: isFinal ? '#fde047' : '#fda4af',
        life: 1.5,
        maxLife: 1.5,
      });
    }

    spawnWindGust(x, y, fx, fy) {
      const mag = Math.hypot(fx || 0, fy || 0) || 1;
      const nx = (fx || 0) / mag;
      const ny = (fy || 0) / mag;
      for (let i = 0; i < 10; i++) {
        const spd = 110 + Math.random() * 140;
        this._pushParticle({
          x: x + (Math.random() - 0.5) * 26,
          y: y + (Math.random() - 0.5) * 26,
          vx: nx * spd + (Math.random() - 0.5) * 35,
          vy: ny * spd + (Math.random() - 0.5) * 35,
          size: 2 + Math.random() * 2.2,
          color: i % 2 === 0 ? '#38bdf8' : '#a5f3fc',
          life: 0.25 + Math.random() * 0.22,
          maxLife: 0.47,
          drag: 1.8,
          gravity: 0,
          shape: 'streak',
        });
      }
    }

    spawnJump(x, y, gravityDir) {
      const color = gravityDir === 1 ? '#38bdf8' : '#c084fc';
      for (let i = 0; i < 10; i++) {
        this._pushParticle({
          x: x + (Math.random() - 0.5) * 18,
          y,
          vx: (Math.random() - 0.5) * 140,
          vy: gravityDir * (20 + Math.random() * 65),
          size: 2 + Math.random() * 2.5,
          color,
          life: 0.22 + Math.random() * 0.16,
          maxLife: 0.38,
          drag: 3.5,
          gravity: 0,
          shape: 'circle',
        });
      }
    }

    spawnLand(x, y, gravityDir) {
      const color = gravityDir === 1 ? '#00e5ff' : '#a855f7';
      for (let i = 0; i < 12; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        this._pushParticle({
          x: x + side * (4 + Math.random() * 8),
          y,
          vx: side * (55 + Math.random() * 110),
          vy: -gravityDir * (12 + Math.random() * 45),
          size: 1.8 + Math.random() * 2.2,
          color,
          life: 0.2 + Math.random() * 0.18,
          maxLife: 0.38,
          drag: 4.5,
          gravity: 0,
          shape: 'circle',
        });
      }
    }

    spawnStep(x, y, gravityDir) {
      const color = gravityDir === 1 ? 'rgba(0,229,255,0.7)' : 'rgba(168,85,247,0.7)';
      for (let i = 0; i < 2; i++) {
        this._pushParticle({
          x: x + (Math.random() - 0.5) * 8,
          y,
          vx: (Math.random() - 0.5) * 45,
          vy: -gravityDir * (10 + Math.random() * 25),
          size: 1.6 + Math.random() * 1.2,
          color,
          life: 0.16 + Math.random() * 0.1,
          maxLife: 0.26,
          drag: 4,
          gravity: 0,
          shape: 'circle',
        });
      }
    }

    spawnCrystal(x, y, points) {
      this.rings.push({
        x,
        y,
        r: 6,
        maxR: 42,
        color: '#22d3ee',
        life: 0.32,
        maxLife: 0.32,
        lineWidth: 2,
      });
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16 + Math.random() * 0.2;
        const spd = 65 + Math.random() * 140;
        this._pushParticle({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2.2 + Math.random() * 2.5,
          color: i % 2 === 0 ? '#67e8f9' : '#00e5ff',
          life: 0.3 + Math.random() * 0.25,
          maxLife: 0.55,
          drag: 2.6,
          gravity: 0,
          shape: 'diamond',
        });
      }
      this.popups.push({
        x,
        y: y - 10,
        text: '+' + points,
        color: '#67e8f9',
        life: 0.85,
        maxLife: 0.85,
      });
    }

    spawnRelic(x, y, points) {
      this.rings.push({
        x,
        y,
        r: 8,
        maxR: 72,
        color: '#fbbf24',
        life: 0.5,
        maxLife: 0.5,
        lineWidth: 3,
      });
      for (let i = 0; i < 28; i++) {
        const a = (Math.PI * 2 * i) / 28;
        const spd = 80 + Math.random() * 170;
        this._pushParticle({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2.5 + Math.random() * 3,
          color: i % 2 === 0 ? '#fde68a' : '#f59e0b',
          life: 0.45 + Math.random() * 0.3,
          maxLife: 0.75,
          drag: 2.2,
          gravity: 0,
          shape: 'diamond',
        });
      }
      this.popups.push({
        x,
        y: y - 14,
        text: '数据核心 +' + points,
        color: '#fde047',
        life: 1.25,
        maxLife: 1.25,
      });
    }

    spawnCheckpoint(x, y) {
      this.rings.push({
        x,
        y,
        r: 10,
        maxR: 64,
        color: '#34d399',
        life: 0.45,
        maxLife: 0.45,
        lineWidth: 2.5,
      });
      for (let i = 0; i < 18; i++) {
        this._pushParticle({
          x: x + (Math.random() - 0.5) * 20,
          y: y + (Math.random() - 0.5) * 32,
          vx: (Math.random() - 0.5) * 90,
          vy: -60 - Math.random() * 120,
          size: 2 + Math.random() * 2.5,
          color: i % 2 === 0 ? '#6ee7b7' : '#10b981',
          life: 0.4 + Math.random() * 0.3,
          maxLife: 0.7,
          drag: 1.5,
          gravity: 0,
          shape: 'circle',
        });
      }
      this.popups.push({
        x,
        y: y - 24,
        text: '检查点已同步',
        color: '#6ee7b7',
        life: 1.15,
        maxLife: 1.15,
      });
    }

    spawnSwitch(x, y) {
      this.rings.push({
        x,
        y,
        r: 8,
        maxR: 58,
        color: '#22d3ee',
        life: 0.4,
        maxLife: 0.4,
        lineWidth: 2.5,
      });
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 120;
        this._pushParticle({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2.2 + Math.random() * 2,
          color: '#38bdf8',
          life: 0.35 + Math.random() * 0.2,
          maxLife: 0.55,
          drag: 2.5,
          gravity: 0,
          shape: 'diamond',
        });
      }
      this.popups.push({
        x,
        y: y - 20,
        text: '屏障已解除',
        color: '#38bdf8',
        life: 1.15,
        maxLife: 1.15,
      });
    }

    spawnFlux(x, y) {
      this.rings.push({
        x,
        y,
        r: 12,
        maxR: 56,
        color: '#c084fc',
        life: 0.35,
        maxLife: 0.35,
        lineWidth: 2.5,
      });
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16;
        const spd = 85 + Math.random() * 90;
        this._pushParticle({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2.2 + Math.random() * 2,
          color: i % 2 === 0 ? '#e879f9' : '#00e5ff',
          life: 0.28 + Math.random() * 0.2,
          maxLife: 0.48,
          drag: 2.8,
          gravity: 0,
          shape: 'streak',
        });
      }
    }

    spawnBoost(x, y) {
      this.rings.push({
        x,
        y,
        r: 10,
        maxR: 54,
        color: '#38bdf8',
        life: 0.32,
        maxLife: 0.32,
        lineWidth: 2.5,
      });
      for (let i = 0; i < 16; i++) {
        this._pushParticle({
          x: x + (Math.random() - 0.5) * 28,
          y,
          vx: (Math.random() - 0.5) * 140,
          vy: -120 - Math.random() * 190,
          size: 2.4 + Math.random() * 2.2,
          color: i % 2 === 0 ? '#7dd3fc' : '#2dd4bf',
          life: 0.3 + Math.random() * 0.2,
          maxLife: 0.5,
          drag: 2.2,
          gravity: 0,
          shape: 'streak',
        });
      }
    }

    spawnBumper(x, y) {
      this.rings.push({
        x,
        y,
        r: 12,
        maxR: 58,
        color: '#34d399',
        life: 0.3,
        maxLife: 0.3,
        lineWidth: 2.8,
      });
      for (let i = 0; i < 14; i++) {
        const a = (Math.PI * 2 * i) / 14;
        const spd = 110 + Math.random() * 130;
        this._pushParticle({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2.2 + Math.random() * 2.0,
          color: i % 2 === 0 ? '#a7f3d0' : '#34d399',
          life: 0.24 + Math.random() * 0.16,
          maxLife: 0.4,
          drag: 2.8,
          gravity: 0,
          shape: 'diamond',
        });
      }
    }

    spawnWarp(x, y, color) {
      const col = color || '#38bdf8';
      this.rings.push({
        x,
        y,
        r: 10,
        maxR: 62,
        color: col,
        life: 0.36,
        maxLife: 0.36,
        lineWidth: 3,
      });
      for (let i = 0; i < 20; i++) {
        const a = (Math.PI * 2 * i) / 20;
        const spd = 90 + Math.random() * 140;
        this._pushParticle({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2.2 + Math.random() * 2.4,
          color: i % 2 === 0 ? '#ffffff' : col,
          life: 0.28 + Math.random() * 0.2,
          maxLife: 0.48,
          drag: 2.6,
          gravity: 0,
          shape: 'diamond',
        });
      }
    }

    spawnCrumble(x, y, w) {
      for (let i = 0; i < 16; i++) {
        this._pushParticle({
          x: x + Math.random() * w,
          y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 110,
          vy: -30 + Math.random() * 90,
          size: 2.6 + Math.random() * 2.4,
          color: i % 2 === 0 ? '#fb923c' : '#fde047',
          life: 0.35 + Math.random() * 0.28,
          maxLife: 0.63,
          drag: 1.2,
          gravity: 320,
          shape: 'diamond',
        });
      }
    }

    spawnDeath(x, y) {
      this.rings.push({
        x,
        y,
        r: 8,
        maxR: 88,
        color: '#ff2a6d',
        life: 0.48,
        maxLife: 0.48,
        lineWidth: 3.5,
      });
      for (let i = 0; i < 36; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 260;
        this._pushParticle({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2.5 + Math.random() * 3.8,
          color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? '#ff2a6d' : '#fb7185',
          life: 0.35 + Math.random() * 0.38,
          maxLife: 0.73,
          drag: 2.4,
          gravity: 160,
          shape: 'diamond',
        });
      }
    }

    spawnRespawn(x, y, gravityDir) {
      const col = gravityDir === -1 ? '#c084fc' : '#00e5ff';
      this.rings.push({
        x,
        y,
        r: 48,
        maxR: 12,
        color: col,
        life: 0.32,
        maxLife: 0.32,
        lineWidth: 3,
        implode: true,
      });
      for (let i = 0; i < 20; i++) {
        const a = (Math.PI * 2 * i) / 20;
        const dist = 28 + Math.random() * 22;
        this._pushParticle({
          x: x + Math.cos(a) * dist,
          y: y + Math.sin(a) * dist,
          vx: -Math.cos(a) * (dist * 3.1),
          vy: -Math.sin(a) * (dist * 3.1),
          size: 2 + Math.random() * 2.2,
          color: i % 2 === 0 ? '#e0f2fe' : col,
          life: 0.28 + Math.random() * 0.14,
          maxLife: 0.42,
          drag: 1.4,
          gravity: 0,
          shape: 'streak',
        });
      }
    }

    spawnPortalClear(x, y) {
      this.rings.push({
        x,
        y,
        r: 12,
        maxR: 110,
        color: '#00e5ff',
        life: 0.65,
        maxLife: 0.65,
        lineWidth: 3.5,
      });
      for (let i = 0; i < 38; i++) {
        const a = (Math.PI * 2 * i) / 38;
        const spd = 90 + Math.random() * 210;
        this._pushParticle({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 2.4 + Math.random() * 3,
          color: i % 2 === 0 ? '#00e5ff' : '#a855f7',
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8,
          drag: 1.8,
          gravity: 0,
          shape: 'diamond',
        });
      }
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        const damp = Math.max(0, 1 - p.drag * dt);
        p.vx *= damp;
        p.vy = p.vy * damp + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const ring = this.rings[i];
        ring.life -= dt;
        if (ring.life <= 0) {
          this.rings.splice(i, 1);
          continue;
        }
        const t = 1 - ring.life / ring.maxLife;
        const eased = 1 - Math.pow(1 - t, 3);
        if (ring.implode) {
          ring.r = 48 + (ring.maxR - 48) * eased;
        } else {
          ring.r = 8 + (ring.maxR - 8) * eased;
        }
      }

      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.life -= dt;
        if (pop.life <= 0) {
          this.popups.splice(i, 1);
          continue;
        }
        pop.y -= 34 * dt;
      }
    }

    render(ctx) {
      // Shockwave rings
      for (const ring of this.rings) {
        const alpha = Math.max(0, ring.life / ring.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.lineWidth * alpha;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Particles
      for (const p of this.particles) {
        const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        if (p.shape === 'diamond') {
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.PI / 4);
          const s = p.size * (0.5 + 0.5 * alpha);
          ctx.fillRect(-s, -s, s * 2, s * 2);
        } else if (p.shape === 'streak') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 0.75;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.032, p.y - p.vy * 0.032);
          ctx.stroke();
        } else if (p.shape === 'bolt') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(1.4, p.size * 0.7);
          const dx = -p.vx * 0.04;
          const dy = -p.vy * 0.04;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + dx * 0.5 - dy * 0.28, p.y + dy * 0.5 + dx * 0.28);
          ctx.lineTo(p.x + dx, p.y + dy);
          ctx.stroke();
        } else if (p.shape === 'petal') {
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.atan2(p.vy, p.vx) + alpha * 2.5);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.35, p.size * 0.65, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Score / status popups
      for (const pop of this.popups) {
        const alpha = Math.max(0, Math.min(1, pop.life / pop.maxLife));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 13px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#040814';
        ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }
    }
  }

  GS.ParticleSystem = ParticleSystem;
})(typeof window !== 'undefined' ? window : globalThis);

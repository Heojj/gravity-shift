(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  const CHARACTERS = [
    {
      id: 'explorer',
      code: 'UNIT-01',
      name: '零界探索者',
      tag: '经典均衡型',
      desc: '标准白色实验装甲，搭载磁力靴、背载喷射环与经典量子面罩。',
      accentNormal: '#00e5ff',
      accentInvert: '#c084fc',
      trailNormal: '#00e5ff',
      trailInvert: '#a855f7',
    },
    {
      id: 'phantom',
      code: 'KAGE-07',
      name: '幻影刺客',
      tag: '高机动隐匿',
      desc: '暗曜碳纤护甲配动态全息能量围巾，锐利双目面甲与迅捷刀锋步态。',
      accentNormal: '#38bdf8',
      accentInvert: '#f43f5e',
      trailNormal: '#38bdf8',
      trailInvert: '#fb7185',
    },
    {
      id: 'valkyrie',
      code: 'VALK-09',
      name: '苍穹女武神',
      tag: '光翼航空型',
      desc: '珍珠金饰高阶机甲，滞空与反转重力时展开一对半透明粒子光翼。',
      accentNormal: '#fbbf24',
      accentInvert: '#38bdf8',
      trailNormal: '#fde047',
      trailInvert: '#38bdf8',
    },
    {
      id: 'neko',
      code: 'NEKO-9',
      name: '量子机猫',
      tag: '灵动全息型',
      desc: '全息发光猫耳与动态摆尾机械体，面罩搭载会眨眼的 LED 电子双瞳。',
      accentNormal: '#f472b6',
      accentInvert: '#22d3ee',
      trailNormal: '#f472b6',
      trailInvert: '#22d3ee',
    },
    {
      id: 'titan',
      code: 'TITAN-X',
      name: '重装泰坦',
      tag: '重型护甲型',
      desc: '重工业厚肩甲与扫描独眼宽幅面罩，双背炉芯与强力液压磁力足。',
      accentNormal: '#fb923c',
      accentInvert: '#34d399',
      trailNormal: '#fb923c',
      trailInvert: '#34d399',
    },
    {
      id: 'specter',
      code: 'NOVA-∞',
      name: '奇点幽灵',
      tag: '悬浮能量体',
      desc: '无足悬浮于旋转反重力光环之上，头顶环绕量子光冕的神秘探索者。',
      accentNormal: '#a855f7',
      accentInvert: '#00e5ff',
      trailNormal: '#c084fc',
      trailInvert: '#00e5ff',
    },
  ];

  function getCharacterById(id) {
    return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
  }

  function getColors(charDef, gravityDir) {
    const isInv = gravityDir === -1;
    const accent = isInv ? charDef.accentInvert : charDef.accentNormal;
    const trail = isInv ? charDef.trailInvert : charDef.trailNormal;
    return { accent, trail, isInv };
  }

  // ---- Individual Character Drawers (centered at 0,0 in local facing/flip coords, bounds ~ -13..13 x -19..19) ----

  function drawExplorer(ctx, p, accent, coreReady, stride) {
    // Legs & magnetic boots
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3, 7);
    ctx.lineTo(-4 - stride, 16);
    ctx.moveTo(3, 7);
    ctx.lineTo(4 + stride, 16);
    ctx.stroke();

    ctx.fillStyle = p.grounded ? accent : '#64748b';
    ctx.fillRect(-7 - stride, 15, 6, 3);
    ctx.fillRect(1 + stride, 15, 6, 3);

    // Dorsal anti-grav pack
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.4;
    roundRect(ctx, -12, -5, 5, 12, 2);
    ctx.fill();
    ctx.stroke();

    // Armored torso
    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, -8, -5, 16, 14, 4);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Chest reactor core
    ctx.fillStyle = coreReady ? accent : '#334155';
    ctx.beginPath();
    ctx.arc(1, 2, 3.6, 0, Math.PI * 2);
    ctx.fill();
    if (coreReady) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(1, 2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rounded sci-fi helmet
    ctx.fillStyle = '#f1f5f9';
    roundRect(ctx, -9, -18, 18, 13, 5);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Visor + glowing strip
    ctx.fillStyle = '#090f1d';
    roundRect(ctx, -3, -15, 11, 7, 2.5);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(0, -13, 6.5, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, -12.5, 2.5, 1.8);

    // Antenna
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-4, -18);
    ctx.lineTo(-6, -22);
    ctx.stroke();
  }

  function drawPhantom(ctx, p, accent, coreReady, stride, time) {
    // Flowing holographic cyber scarf trailing behind
    const wave1 = Math.sin(time * 9) * 3.5;
    const wave2 = Math.cos(time * 7.5) * 4.5;
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.quadraticCurveTo(-13, -6 + wave1, -20, -2 + wave2);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(-5, -4);
    ctx.quadraticCurveTo(-12, -1 - wave1 * 0.7, -18, 3 - wave2 * 0.6);
    ctx.stroke();
    ctx.restore();

    // Agile blade legs
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, 7);
    ctx.lineTo(-5 - stride * 1.15, 16);
    ctx.moveTo(3, 7);
    ctx.lineTo(5 + stride * 1.15, 16);
    ctx.stroke();

    // Glowing stealth heels
    ctx.fillStyle = p.grounded ? accent : '#64748b';
    ctx.beginPath();
    ctx.moveTo(-8 - stride * 1.15, 18);
    ctx.lineTo(-3 - stride * 1.15, 15);
    ctx.lineTo(-2 - stride * 1.15, 18);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2 + stride * 1.15, 18);
    ctx.lineTo(6 + stride * 1.15, 15);
    ctx.lineTo(8 + stride * 1.15, 18);
    ctx.closePath();
    ctx.fill();

    // Tapered obsidian stealth torso
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-8, -5);
    ctx.lineTo(8, -5);
    ctx.lineTo(6, 9);
    ctx.lineTo(-6, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing V-slash energy core on chest
    ctx.strokeStyle = coreReady ? accent : '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3, -2);
    ctx.lineTo(1, 4);
    ctx.lineTo(5, -2);
    ctx.stroke();

    // Angular cyber-ninja hood / helmet
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-9, -6);
    ctx.lineTo(-10, -15);
    ctx.lineTo(0, -19);
    ctx.lineTo(10, -14);
    ctx.lineTo(8, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dark face mask + razor glowing cyber-eye slit
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.moveTo(-2, -14);
    ctx.lineTo(9, -13);
    ctx.lineTo(7, -8);
    ctx.lineTo(-2, -9);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(0, -12.5);
    ctx.lineTo(7.5, -11.5);
    ctx.lineTo(5.5, -10);
    ctx.lineTo(0, -10.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4, -11.8, 2.2, 1.3);
  }

  function drawValkyrie(ctx, p, accent, coreReady, stride, time) {
    // Twin translucent energy wings (flare wider when airborne!)
    const wingOpen = p.grounded ? 0.65 + Math.sin(time * 4) * 0.08 : 1.15 + Math.sin(time * 14) * 0.12;
    ctx.save();
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(-6, -3);
    ctx.lineTo(-20 * wingOpen, -14 * wingOpen);
    ctx.lineTo(-16 * wingOpen, -2);
    ctx.lineTo(-21 * wingOpen, 4 * wingOpen);
    ctx.lineTo(-7, 5);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Aerospace thruster legs
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3, 7);
    ctx.lineTo(-4 - stride, 15);
    ctx.moveTo(3, 7);
    ctx.lineTo(4 + stride, 15);
    ctx.stroke();

    // Jet boot flares
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(-6 - stride, 14, 5, 4);
    ctx.fillRect(1 + stride, 14, 5, 4);
    if (!p.grounded) {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-5 - stride, 18);
      ctx.lineTo(-3.5 - stride, 23 + Math.sin(time * 30) * 2);
      ctx.lineTo(-2 - stride, 18);
      ctx.moveTo(2 + stride, 18);
      ctx.lineTo(3.5 + stride, 23 + Math.cos(time * 30) * 2);
      ctx.lineTo(5 + stride, 18);
      ctx.fill();
    }

    // Pearl & cobalt chestplate
    ctx.fillStyle = '#f8fafc';
    roundRect(ctx, -8, -5, 16, 14, 4);
    ctx.fill();
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(-7, 3, 14, 5);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.2;
    roundRect(ctx, -8, -5, 16, 14, 4);
    ctx.stroke();

    // Diamond reactor core
    ctx.fillStyle = coreReady ? accent : '#334155';
    ctx.beginPath();
    ctx.moveTo(1, -2.5);
    ctx.lineTo(4.5, 1.5);
    ctx.lineTo(1, 5.5);
    ctx.lineTo(-2.5, 1.5);
    ctx.closePath();
    ctx.fill();

    // Valkyrie helmet + golden V-fin crest
    ctx.fillStyle = '#f8fafc';
    roundRect(ctx, -8.5, -17.5, 17, 12.5, 5);
    ctx.fill();
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Golden V-crest
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, -17.5);
    ctx.lineTo(-7, -23);
    ctx.moveTo(1, -17.5);
    ctx.lineTo(7, -22);
    ctx.stroke();

    // Sleek azure visor
    ctx.fillStyle = '#090f1d';
    roundRect(ctx, -2, -14.5, 10, 6.5, 2.5);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(0, -12.5, 7, 2.6);
  }

  function drawNeko(ctx, p, accent, coreReady, stride, time) {
    // Animated cyber-cat tail wagging behind
    const wag = Math.sin(time * 6.5) * 5;
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, 6);
    ctx.bezierCurveTo(-15, 5, -16, -4 + wag, -12, -9 + wag);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-12, -9 + wag, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Cute compact legs + paw-pad boots
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3, 7);
    ctx.lineTo(-4 - stride, 15.5);
    ctx.moveTo(3, 7);
    ctx.lineTo(4 + stride, 15.5);
    ctx.stroke();

    ctx.fillStyle = p.grounded ? accent : '#94a3b8';
    roundRect(ctx, -7 - stride, 14.5, 6, 3.8, 2);
    ctx.fill();
    roundRect(ctx, 1 + stride, 14.5, 6, 3.8, 2);
    ctx.fill();

    // Lavender-white sleek torso with collar bell core
    ctx.fillStyle = '#f5f3ff';
    roundRect(ctx, -8, -4.5, 16, 13.5, 5.5);
    ctx.fill();
    ctx.strokeStyle = '#6d28d9';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Glowing collar + bell core
    ctx.fillStyle = accent;
    ctx.fillRect(-6, -4.5, 12, 2.5);
    ctx.fillStyle = coreReady ? '#fde047' : '#475569';
    ctx.beginPath();
    ctx.arc(1, 0.5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Holographic Cat Ears!
    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.5;
    // Left ear
    ctx.beginPath();
    ctx.moveTo(-8, -15);
    ctx.lineTo(-9, -23.5);
    ctx.lineTo(-2, -17.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right ear
    ctx.beginPath();
    ctx.moveTo(2, -17.5);
    ctx.lineTo(8, -23.5);
    ctx.lineTo(9, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rounded cat-droid head
    ctx.fillStyle = '#f8fafc';
    roundRect(ctx, -9.5, -18, 19, 13.5, 6);
    ctx.fill();
    ctx.strokeStyle = '#6d28d9';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Digital LED visor face with blinking cute eyes!
    ctx.fillStyle = '#0f0a1f';
    roundRect(ctx, -4, -15.5, 12.5, 8.5, 3.5);
    ctx.fill();

    const blinking = Math.sin(time * 1.9) > 0.96;
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    ctx.lineWidth = 1.8;
    if (blinking) {
      ctx.beginPath();
      ctx.moveTo(-1, -11.5);
      ctx.lineTo(1.5, -11.5);
      ctx.moveTo(4.2, -11.5);
      ctx.lineTo(6.7, -11.5);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0.3, -11.8, 1.8, 0, Math.PI * 2);
      ctx.arc(5.5, -11.8, 1.8, 0, Math.PI * 2);
      ctx.fill();
      // Tiny digital cat smile
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(2.9, -9.6, 1.5, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }
  }

  function drawTitan(ctx, p, accent, coreReady, stride, time) {
    // Heavy piston legs
    ctx.fillStyle = '#475569';
    ctx.fillRect(-6 - stride * 0.75, 8, 4.5, 7);
    ctx.fillRect(1.5 + stride * 0.75, 8, 4.5, 7);
    ctx.fillStyle = p.grounded ? accent : '#64748b';
    ctx.fillRect(-7.5 - stride * 0.75, 14.5, 7, 3.8);
    ctx.fillRect(0.5 + stride * 0.75, 14.5, 7, 3.8);

    // Back twin reactor exhaust
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.2;
    ctx.fillRect(-13, -7, 4.5, 14);
    ctx.strokeRect(-13, -7, 4.5, 14);
    ctx.fillStyle = accent;
    ctx.fillRect(-12, -5, 2.5, 3);
    ctx.fillRect(-12, 2, 2.5, 3);

    // Broad armored industrial torso + heavy shoulder pauldrons
    ctx.fillStyle = '#334155';
    roundRect(ctx, -10.5, -6, 21, 15, 3);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Shoulder caution trim
    ctx.fillStyle = accent;
    ctx.fillRect(-10.5, -6, 21, 2.8);

    // Heavy hex furnace core
    ctx.fillStyle = coreReady ? accent : '#1e293b';
    ctx.fillRect(-3, 0, 7, 6);
    if (coreReady) {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-1, 1.5, 3, 3);
    }

    // Compact reinforced mech head embedded into shoulders
    ctx.fillStyle = '#475569';
    roundRect(ctx, -8.5, -17.5, 17, 11.5, 3);
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Panoramic dark visor slit with scanning cyclops eye
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-5, -14.5, 13, 5);
    const scanX = 1.5 + Math.sin(time * 4.5) * 4;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(scanX, -12, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(scanX, -12, 1, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSpecter(ctx, p, accent, coreReady, _stride, time) {
    const hover = Math.sin(time * 5.2) * 2.2;
    ctx.save();
    ctx.translate(0, hover);

    // Swirling anti-gravity plasma ring beneath (no legs!)
    ctx.save();
    ctx.translate(0, 15);
    ctx.scale(1, 0.36);
    ctx.rotate(time * 4.2);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Floating quantum cloak body
    ctx.fillStyle = '#1e1038';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-7, -6);
    ctx.lineTo(7, -6);
    ctx.lineTo(10, 11);
    ctx.lineTo(4, 8.5);
    ctx.lineTo(0, 12.5);
    ctx.lineTo(-4, 8.5);
    ctx.lineTo(-10, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner glowing singularity heart
    ctx.fillStyle = coreReady ? accent : '#3b0764';
    ctx.beginPath();
    ctx.arc(0, 1, 3.8, 0, Math.PI * 2);
    ctx.fill();
    if (coreReady) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 1, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hooded cosmic void head
    ctx.fillStyle = '#0f0720';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -11.5, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dual spectral diamond eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -13.5);
    ctx.lineTo(2, -11.5);
    ctx.lineTo(0, -9.5);
    ctx.lineTo(-2, -11.5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(5, -13.5);
    ctx.lineTo(7, -11.5);
    ctx.lineTo(5, -9.5);
    ctx.lineTo(3, -11.5);
    ctx.closePath();
    ctx.fill();

    // Floating rotating quantum halo crown above head
    ctx.save();
    ctx.translate(0, -22.5 + Math.cos(time * 4) * 1.2);
    ctx.scale(1, 0.35);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  /**
   * Main character render entry point used by Gameplay, Main Menu & Hangar Preview canvases.
   */
  function drawCharacter(ctx, p, time, characterId) {
    const charDef = getCharacterById(characterId);
    const { accent } = getColors(charDef, p.gravityDir);
    const cx = p.x + p.w * 0.5;
    const cy = p.y + p.h * 0.5;

    ctx.save();
    ctx.translate(cx, cy);

    // Flip energy flash ring
    if (p.flipFlash > 0.05) {
      ctx.strokeStyle = accent;
      ctx.globalAlpha = p.flipFlash * 0.72;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 22 + (1 - p.flipFlash) * 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Soft character aura
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 27);
    aura.addColorStop(0, accent + '55');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 27, 0, Math.PI * 2);
    ctx.fill();

    // Smooth vertical gravity flip orientation
    const visualScaleY = Math.abs(p.flipVisual) < 0.14 ? (p.flipVisual >= 0 ? 0.14 : -0.14) : p.flipVisual;
    ctx.scale(p.facing || 1, visualScaleY);

    // Subtle kinetic lean
    const lean = Math.max(-0.14, Math.min(0.14, ((p.vx || 0) * (p.facing || 1)) / 2200));
    ctx.rotate(lean);

    const stride = p.grounded && Math.abs(p.vx || 0) > 20 ? Math.sin(p.runCycle || 0) * 5 : 0;
    const coreReady = Boolean(p.grounded || p.airFlipsLeft > 0);

    switch (charDef.id) {
      case 'phantom':
        drawPhantom(ctx, p, accent, coreReady, stride, time);
        break;
      case 'valkyrie':
        drawValkyrie(ctx, p, accent, coreReady, stride, time);
        break;
      case 'neko':
        drawNeko(ctx, p, accent, coreReady, stride, time);
        break;
      case 'titan':
        drawTitan(ctx, p, accent, coreReady, stride, time);
        break;
      case 'specter':
        drawSpecter(ctx, p, accent, coreReady, stride, time);
        break;
      default:
        drawExplorer(ctx, p, accent, coreReady, stride, time);
        break;
    }

    ctx.restore();
  }

  GS.Characters = {
    LIST: CHARACTERS,
    getById: getCharacterById,
    getColors,
    draw: drawCharacter,
  };
})(typeof window !== 'undefined' ? window : globalThis);

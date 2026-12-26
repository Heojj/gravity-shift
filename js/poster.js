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

  function formatTime(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const m = Math.floor(s / 60);
    const rem = s - m * 60;
    return `${String(m).padStart(2, '0')}:${rem < 10 ? '0' : ''}${rem.toFixed(2)}`;
  }

  /**
   * Pure offline HTML5 Canvas 1080x640 Cyberpunk Victory Poster Generator.
   * Zero external image dependencies — works identically online, offline & in WebView2.
   */
  function renderPoster(canvas, info) {
    if (!canvas || !info) return null;
    const W = 1080;
    const H = 640;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const isWR = Boolean(info.isNewWr);
    const rank = String(info.rank || 'A').toUpperCase();
    const rankColors = {
      S: { main: '#00e5ff', glow: 'rgba(0, 229, 255, 0.35)' },
      A: { main: '#a855f7', glow: 'rgba(168, 85, 247, 0.35)' },
      B: { main: '#38bdf8', glow: 'rgba(56, 189, 248, 0.3)' },
      C: { main: '#94a3b8', glow: 'rgba(148, 163, 184, 0.25)' },
    };
    const rc = rankColors[rank] || rankColors.A;

    // 1. Deep space gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#030712');
    bg.addColorStop(0.5, '#09142b');
    bg.addColorStop(1, '#120826');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Ambient nebula glows
    const g1 = ctx.createRadialGradient(220, 290, 20, 220, 290, 340);
    g1.addColorStop(0, isWR ? 'rgba(251, 191, 36, 0.22)' : 'rgba(0, 229, 255, 0.2)');
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(860, 200, 20, 860, 200, 360);
    g2.addColorStop(0, 'rgba(168, 85, 247, 0.22)');
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // 3. Tech grid lines
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.065)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // 4. Outer futuristic frame
    roundRect(ctx, 24, 24, W - 48, H - 48, 22);
    ctx.strokeStyle = isWR ? 'rgba(251, 191, 36, 0.65)' : 'rgba(0, 229, 255, 0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 5. Left Character Showcase Pedestal
    roundRect(ctx, 52, 56, 330, 470, 18);
    ctx.fillStyle = 'rgba(7, 15, 32, 0.82)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Singularity rings behind character
    const charCx = 217;
    const charCy = 250;
    ctx.save();
    ctx.translate(charCx, charCy);
    ctx.strokeStyle = isWR ? 'rgba(251, 191, 36, 0.45)' : 'rgba(0, 229, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([22, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 96, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.4)';
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw actual equipped character model scaled up cleanly!
    if (GS.Characters && GS.Characters.draw) {
      ctx.save();
      ctx.scale(2.7, 2.7);
      const fakeP = {
        x: -13,
        y: -19,
        w: 26,
        h: 38,
        facing: 1,
        gravityDir: 1,
        flipVisual: 1,
        flipFlash: 0,
        airFlipsLeft: 1,
        grounded: true,
        runCycle: 0.4,
        vx: 0,
        vy: 0,
      };
      GS.Characters.draw(ctx, fakeP, 1.2, info.characterId || 'explorer', info.paintId || 'default');
      ctx.restore();
    }
    ctx.restore();

    // Character & Player Nameplate
    const charMeta = GS.Characters ? GS.Characters.getById(info.characterId || 'explorer') : null;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 26px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(String(info.playerName || '探索者').slice(0, 14), charCx, 405);

    if (info.tier) {
      const tierText = `${info.tier.icon || '🥉'} ${info.tier.name || '青铜探索者'}`;
      ctx.font = '700 14px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
      const tw = ctx.measureText(tierText).width + 26;
      roundRect(ctx, charCx - tw * 0.5, 422, tw, 30, 15);
      ctx.fillStyle = info.tier.bg || 'rgba(0, 229, 255, 0.16)';
      ctx.fill();
      ctx.strokeStyle = info.tier.color || '#00e5ff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = info.tier.color || '#67e8f9';
      ctx.fillText(tierText, charCx, 442);
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 13px "Segoe UI", "PingFang SC", sans-serif';
    ctx.fillText(charMeta ? `${charMeta.code} · ${charMeta.name}` : 'UNIT-01 · 探索者', charCx, 484);
    ctx.fillText(new Date().toISOString().slice(0, 10), charCx, 506);

    // 6. Right Side: Brand Header, Track Title, WR Badge & Rank Emblem
    const rx = 414;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#38bdf8';
    ctx.font = '800 14px "Segoe UI", sans-serif';
    ctx.fillText('GRAVITY SHIFT // 零界引力 · MISSION TELEMETRY', rx, 82);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 34px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(String(info.trackTitle || '实验区域突破').slice(0, 20), rx, 128);

    if (isWR) {
      roundRect(ctx, rx, 144, 296, 32, 16);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.24)';
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = '800 14px "Segoe UI", "PingFang SC", sans-serif';
      ctx.fillText('👑 NEW WORLD RECORD · 全服新世界纪录', rx + 14, 165);
    } else if (info.ghostDuel && info.ghostDuel.targetName) {
      const beat = Boolean(info.ghostDuel.beat);
      const deltaAbs = Math.abs(Number(info.ghostDuel.delta) || 0).toFixed(2);
      const badgeTxt = beat
        ? `👻 击败 ${String(info.ghostDuel.targetName).slice(0, 8)} 残影 · 领先 ${deltaAbs}s`
        : `👻 残影对决 ${String(info.ghostDuel.targetName).slice(0, 8)} · 差 +${deltaAbs}s`;
      ctx.font = '800 13.5px "Segoe UI", "PingFang SC", sans-serif';
      const bw = Math.min(460, ctx.measureText(badgeTxt).width + 28);
      roundRect(ctx, rx, 144, bw, 32, 16);
      ctx.fillStyle = beat ? 'rgba(16, 185, 129, 0.24)' : 'rgba(168, 85, 247, 0.22)';
      ctx.fill();
      ctx.strokeStyle = beat ? '#34d399' : '#c084fc';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = beat ? '#6ee7b7' : '#e9d5ff';
      ctx.fillText(badgeTxt, rx + 14, 165);
    } else if (info.mutatorMultiplier && Number(info.mutatorMultiplier) > 1.01) {
      const mutTxt = `⚡ 硬核变异加成 ×${Number(info.mutatorMultiplier).toFixed(2)}`;
      ctx.font = '800 13.5px "Segoe UI", "PingFang SC", sans-serif';
      const mw = ctx.measureText(mutTxt).width + 28;
      roundRect(ctx, rx, 144, mw, 32, 16);
      ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
      ctx.fill();
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#fecdd3';
      ctx.fillText(mutTxt, rx + 14, 165);
    } else if (info.wrHolder && info.wrTime) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 14px "Segoe UI", "PingFang SC", sans-serif';
      ctx.fillText(`当前全服 WR：${info.wrTime}s（${info.wrHolder}）`, rx, 164);
    }

    // Rank Circle (top right)
    const rankCx = 960;
    const rankCy = 122;
    const rGlow = ctx.createRadialGradient(rankCx, rankCy, 8, rankCx, rankCy, 64);
    rGlow.addColorStop(0, rc.glow);
    rGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rGlow;
    ctx.beginPath();
    ctx.arc(rankCx, rankCy, 64, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(rankCx, rankCy, 44, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(6, 13, 28, 0.9)';
    ctx.fill();
    ctx.strokeStyle = rc.main;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = rc.main;
    ctx.font = '900 46px "Segoe UI", sans-serif';
    ctx.fillText(rank, rankCx, rankCy + 16);

    // 7. 4-Card Stats Grid
    const stats = [
      { label: '最终得分', value: String(info.score || 0), color: '#00e5ff' },
      { label: '通关用时', value: formatTime(info.time), color: isWR ? '#fde68a' : '#f8fafc' },
      { label: '死亡次数', value: info.deaths === 0 ? '0 · 无伤!' : String(info.deaths || 0), color: info.deaths === 0 ? '#34d399' : '#f8fafc' },
      { label: '能量晶体', value: `${info.crystals || 0} / ${info.totalCrystals || 0}`, color: '#c084fc' },
    ];
    const cardW = 294;
    const cardH = 98;
    stats.forEach((st, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = rx + col * (cardW + 20);
      const cy = 200 + row * (cardH + 16);
      roundRect(ctx, cx, cy, cardW, cardH, 14);
      ctx.fillStyle = 'rgba(10, 20, 42, 0.85)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 14px "Segoe UI", "PingFang SC", sans-serif';
      ctx.fillText(st.label, cx + 20, cy + 32);

      ctx.fillStyle = st.color;
      ctx.font = '900 30px "Segoe UI", "PingFang SC", sans-serif';
      ctx.fillText(st.value, cx + 20, cy + 74);
    });

    // 8. Optional Custom Workshop Map Thumbnail Preview Strip
    const bottomCardY = 434;
    roundRect(ctx, rx, bottomCardY, 608, 92, 14);
    ctx.fillStyle = 'rgba(10, 20, 42, 0.8)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    if (info.shareCode && GS.CustomLevelCodec && GS.CustomLevelCodec.renderThumbnail) {
      try {
        const parsed = GS.CustomLevelCodec.decodeShareCode(info.shareCode);
        const off = document.createElement('canvas');
        off.width = 200;
        off.height = 75;
        GS.CustomLevelCodec.renderThumbnail(off, parsed.matrix);
        ctx.drawImage(off, rx + 12, bottomCardY + 8, 200, 75);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 14px "Segoe UI", "PingFang SC", sans-serif';
        ctx.fillText('🌐 云端创意工坊认证赛道', rx + 228, bottomCardY + 38);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 13px "Segoe UI", "PingFang SC", sans-serif';
        ctx.fillText('打开游戏进入创意工坊即可挑战本图全息幽灵！', rx + 228, bottomCardY + 64);
      } catch (_e) {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 15px "Segoe UI", "PingFang SC", sans-serif';
        ctx.fillText('⚡ 全息幽灵轨迹已记录 · 敢来刷新我的反重力纪录吗？', rx + 22, bottomCardY + 52);
      }
    } else if (info.isBossRush && Array.isArray(info.stageTimes) && info.stageTimes.length >= 3) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fbbf24';
      ctx.font = '800 15px "Segoe UI", "PingFang SC", sans-serif';
      ctx.fillText('☠ 四核 BOSS RUSH 分段耗时记录', rx + 22, bottomCardY + 34);
      const labels = ['AEGIS-IX', 'SINGULARITY-Ω', 'HYPERION-Σ', 'CHRONOS-∞'];
      const segText = info.stageTimes
        .map((t, i) => `${labels[i] || 'BOSS ' + (i + 1)}: ${Number(t).toFixed(2)}s`)
        .join('  ·  ');
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 12.5px ui-monospace, Consolas, monospace';
      ctx.fillText(segText.slice(0, 74), rx + 22, bottomCardY + 66);
    } else if (info.hasGhostCode) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#67e8f9';
      ctx.font = '700 15.5px "Segoe UI", "PingFang SC", sans-serif';
      ctx.fillText('👻 已封装真实操作残影（GSG1 残影挑战码）', rx + 22, bottomCardY + 38);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 13.5px "Segoe UI", "PingFang SC", sans-serif';
      ctx.fillText('好友在排行榜粘贴残影码或点链接，即可与你的全息幽灵同屏竞速！', rx + 22, bottomCardY + 66);
    } else {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#67e8f9';
      ctx.font = '700 16px "Segoe UI", "PingFang SC", sans-serif';
      ctx.fillText('⚡ 零界引力 · 2D 科幻反重力平台竞速', rx + 22, bottomCardY + 38);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 14px "Segoe UI", "PingFang SC", sans-serif';
      ctx.fillText('19 大实验区域 · 四核 Boss 连战 · 2–4 人实时协作 · 全服幽灵对决', rx + 22, bottomCardY + 66);
    }

    // 9. Footer Bar
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = '700 13px ui-monospace, Consolas, monospace';
    ctx.fillText(`PLAY ONLINE FREE: https://heojj.github.io/gravity-shift/   ·   v${GS.APP_VERSION || '3.6.0'}`, 52, H - 46);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 13px "Segoe UI", "PingFang SC", sans-serif';
    ctx.fillText('GRAVITY SHIFT · 零界引力', W - 52, H - 46);

    return canvas;
  }

  GS.PosterGenerator = {
    render: renderPoster,
  };
})(typeof window !== 'undefined' ? window : globalThis);

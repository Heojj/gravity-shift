(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  // Deterministic PRNG (Mulberry32) for Daily Seeded Endless Runs
  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function createSeededRng(seedStr) {
    let a = hashString(String(seedStr || 'gravity-shift')) || 1337;
    return function next() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getTodayDateKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  // Friend Run / Score Challenge Card Codec (GSR1:...) with FNV-1a integrity tag
  function computeChecksum(obj) {
    const sig = `${obj.n}|${obj.m}|${obj.s}|${obj.v}|${obj.r}|${obj.d}|GS_SALT_14`;
    return (hashString(sig) & 0xffff).toString(16).padStart(4, '0');
  }

  function encodeChallengeCard(entry) {
    const clean = {
      n: String(entry.name || '探索者').trim().slice(0, 14) || '探索者',
      m: String(entry.mode || 'CAMPAIGN').slice(0, 16), // e.g. 'SECTOR 01' | 'ENDLESS' | 'DAILY 2026-12-24'
      s: Math.max(0, Math.round(Number(entry.score) || 0)),
      v: String(entry.metric || '--').slice(0, 16), // time or distance e.g. '00:24.3' or '128m'
      r: String(entry.rank || 'A').slice(0, 6),
      d: String(entry.date || getTodayDateKey()).slice(0, 10),
    };
    clean.k = computeChecksum(clean);

    const bytes = new TextEncoder().encode(JSON.stringify(clean));
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return 'GSR1:' + b64;
  }

  function decodeChallengeCard(raw) {
    const clean = String(raw || '').trim();
    if (!clean.startsWith('GSR1:')) {
      throw new Error('战绩码格式无效（应以 GSR1: 开头）');
    }
    let b64 = clean.slice(5).replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed.s !== 'number' || !parsed.k) {
      throw new Error('战绩码数据不完整');
    }
    const expected = computeChecksum(parsed);
    if (parsed.k !== expected) {
      throw new Error('战绩码校验失败（数据已被篡改或截断）');
    }
    return {
      name: String(parsed.n || '好友').slice(0, 14),
      mode: String(parsed.m || 'CAMPAIGN').slice(0, 16),
      score: Math.max(0, Math.round(parsed.s)),
      metric: String(parsed.v || '--').slice(0, 16),
      rank: String(parsed.r || '-').slice(0, 6),
      date: String(parsed.d || getTodayDateKey()).slice(0, 10),
      sig: parsed.k,
    };
  }

  // 14 Sci-Fi Achievements / Exploration Medals
  const ACHIEVEMENTS = [
    { id: 'first_flip', icon: '⇅', title: '初次反转', desc: '首次启动引力反转装置' },
    { id: 'sector1_clear', icon: '◈', title: '引力觉醒', desc: '突破第 1 关「引力觉醒」' },
    { id: 'chapter1_clear', icon: '★', title: '核心突破者', desc: '通关第一章全部 5 个区域' },
    { id: 'tide_rider', icon: '≋', title: '潮汐驭手', desc: '突破第 9 关「引力潮汐」脉冲风暴' },
    { id: 'boss_slayer', icon: '☠', title: '核心终结者', desc: '击败第 10 关中控 AI「AEGIS-IX」达成真结局' },
    { id: 'all_clear', icon: '♛', title: '零界主宰', desc: '通关全部 10 个主线实验区域' },
    { id: 'flawless_run', icon: '✦', title: '零失误特工', desc: '零死亡通关任意主线关卡' },
    { id: 's_rank_master', icon: 'S', title: 'S 级同步', desc: '在任意主线关卡取得 S 级评价' },
    { id: 'relic_hunter', icon: '◆', title: '数据猎手', desc: '累计回收 3 枚隐藏数据核心' },
    { id: 'relic_all', icon: '❖', title: '全知档案', desc: '回收全部 10 枚隐藏数据核心' },
    { id: 'warp_traveler', icon: '◎', title: '空间跃迁者', desc: '首次穿越配对量子虫洞' },
    { id: 'endless_50', icon: '∞', title: '深空冲刺', desc: '无尽或每日挑战突破 50 米' },
    { id: 'endless_150', icon: '⚡', title: '光墙逃逸', desc: '无尽或每日挑战突破 150 米' },
    { id: 'architect', icon: '⚒', title: '设施架构师', desc: '在关卡工坊试玩或发布自定义关卡' },
  ];

  const PUBLIC_BASE_URL = 'https://heojj.github.io/gravity-shift/';

  function buildShareUrl(paramName, code) {
    return `${PUBLIC_BASE_URL}?${paramName}=${encodeURIComponent(code)}`;
  }

  GS.Social = {
    createSeededRng,
    getTodayDateKey,
    encodeChallengeCard,
    decodeChallengeCard,
    ACHIEVEMENTS,
    buildShareUrl,
  };
})(typeof window !== 'undefined' ? window : globalThis);

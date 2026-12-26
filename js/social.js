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

  function computeGhostChecksum(obj) {
    const first = Array.isArray(obj.g) && obj.g.length ? obj.g[0].join(',') : '';
    const last = Array.isArray(obj.g) && obj.g.length ? obj.g[obj.g.length - 1].join(',') : '';
    const sig = `${obj.l}|${obj.n}|${obj.t}|${obj.s}|${obj.d}|${obj.g ? obj.g.length : 0}|${first}|${last}|GS_GHOST_36`;
    return (hashString(sig) & 0xffff).toString(16).padStart(4, '0');
  }

  function downsampleGhostSamples(samples, maxPoints) {
    if (!Array.isArray(samples) || samples.length === 0) return [];
    const cap = Math.max(10, Math.min(120, Number(maxPoints) || 75));
    const step = Math.max(1, Math.ceil(samples.length / (cap - 1)));
    const out = [];
    for (let i = 0; i < samples.length; i += step) {
      const f = samples[i];
      if (Array.isArray(f) && f.length >= 3) {
        out.push([
          Math.max(0, Math.round(Number(f[0]) || 0)),
          Math.round(Number(f[1]) || 0),
          Math.round(Number(f[2]) || 0),
          f[3] === -1 ? -1 : 1,
          f[4] === -1 ? -1 : 1,
        ]);
      }
    }
    const tail = samples[samples.length - 1];
    if (Array.isArray(tail) && tail.length >= 3) {
      const normTail = [
        Math.max(0, Math.round(Number(tail[0]) || 0)),
        Math.round(Number(tail[1]) || 0),
        Math.round(Number(tail[2]) || 0),
        tail[3] === -1 ? -1 : 1,
        tail[4] === -1 ? -1 : 1,
      ];
      const prev = out[out.length - 1];
      if (!prev || prev[0] !== normTail[0] || prev[1] !== normTail[1] || prev[2] !== normTail[2]) {
        out.push(normTail);
      }
    }
    return out;
  }

  function encodeGhostChallenge(payload) {
    const p = payload || {};
    const samples = downsampleGhostSamples(p.samples || p.ghost || [], 75);
    if (samples.length < 2) {
      throw new Error('缺少可编码的残影轨迹');
    }
    const clean = {
      v: 1,
      l: Math.max(1, Math.min(99, Math.round(Number(p.levelId) || 1))),
      n: String(p.playerName || p.name || '探索者').trim().slice(0, 14) || '探索者',
      c: String(p.characterId || 'explorer').slice(0, 20),
      p: String(p.paintId || 'default').slice(0, 24),
      t: Number(Math.max(0.1, Number(p.time) || 0).toFixed(2)),
      s: Math.max(0, Math.round(Number(p.score) || 0)),
      d: Math.max(0, Math.round(Number(p.deaths) || 0)),
      r: String(p.rank || 'A').slice(0, 4),
      g: samples,
    };
    clean.k = computeGhostChecksum(clean);

    const bytes = new TextEncoder().encode(JSON.stringify(clean));
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return 'GSG1:' + b64;
  }

  function decodeGhostChallenge(raw) {
    const clean = String(raw || '').trim();
    const match = clean.match(/GSG1:[A-Za-z0-9_-]+/);
    const token = match ? match[0] : clean;
    if (!token.startsWith('GSG1:')) {
      throw new Error('残影挑战码格式无效（应以 GSG1: 开头）');
    }
    let b64 = token.slice(5).replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed.l !== 'number' || !Array.isArray(parsed.g) || parsed.g.length < 2 || !parsed.k) {
      throw new Error('残影挑战码数据不完整');
    }
    if (parsed.k !== computeGhostChecksum(parsed)) {
      throw new Error('残影挑战码校验失败（数据已被篡改或截断）');
    }
    return {
      levelId: Math.max(1, Math.min(99, Math.round(parsed.l))),
      playerName: String(parsed.n || '好友残影').slice(0, 14),
      characterId: String(parsed.c || 'explorer').slice(0, 20),
      paintId: String(parsed.p || 'default').slice(0, 24),
      time: Number(Math.max(0.1, Number(parsed.t) || 0).toFixed(2)),
      score: Math.max(0, Math.round(Number(parsed.s) || 0)),
      deaths: Math.max(0, Math.round(Number(parsed.d) || 0)),
      rank: String(parsed.r || 'A').slice(0, 4),
      samples: parsed.g,
      sig: parsed.k,
    };
  }

  // 18 Sci-Fi Achievements / Exploration Medals
  const ACHIEVEMENTS = [
    { id: 'first_flip', icon: '⇅', title: '初次反转', desc: '首次启动引力反转装置' },
    { id: 'sector1_clear', icon: '◈', title: '引力觉醒', desc: '突破第 1 关「引力觉醒」' },
    { id: 'chapter1_clear', icon: '★', title: '核心突破者', desc: '通关第一章全部 5 个区域' },
    { id: 'tide_rider', icon: '≋', title: '潮汐驭手', desc: '突破第 9 关「引力潮汐」脉冲风暴' },
    { id: 'boss_slayer', icon: '☠', title: '核心终结者', desc: '击败第 10 关中控 AI「AEGIS-IX」达成真结局' },
    { id: 'phase_walker', icon: '❖', title: '相位行者', desc: '突破第四章第 11 关「相位觉醒」' },
    { id: 'omega_ascendant', icon: 'Ω', title: '奇点飞升', desc: '击败第 13 关终极 Boss「SINGULARITY-Ω」' },
    { id: 'wind_surfer', icon: '🌬', title: '风洞驭者', desc: '突破第五章第 14 关「风洞跃升」' },
    { id: 'hyperion_breaker', icon: 'Σ', title: '共振塔主宰', desc: '击败第 16 关多阶段 Boss「HYPERION-Σ」' },
    { id: 'chrono_walker', icon: '⏳', title: '时序行者', desc: '突破第六章第 17 关「时序裂隙」时间减速矩阵' },
    { id: 'chronos_slayer', icon: '∞', title: '永恒终结者', desc: '击败第 19 关终极 Boss「CHRONOS-∞」' },
    { id: 'all_clear', icon: '♛', title: '零界主宰', desc: '通关全部 19 个主线实验区域' },
    { id: 'flawless_run', icon: '✦', title: '零失误特工', desc: '零死亡通关任意主线关卡' },
    { id: 's_rank_master', icon: 'S', title: 'S 级同步', desc: '在任意主线关卡取得 S 级评价' },
    { id: 'relic_hunter', icon: '◆', title: '数据猎手', desc: '累计回收 3 枚隐藏数据核心' },
    { id: 'relic_all', icon: '❖', title: '全知档案', desc: '回收全部 19 枚隐藏数据核心' },
    { id: 'warp_traveler', icon: '◎', title: '空间跃迁者', desc: '首次穿越配对量子虫洞' },
    { id: 'endless_50', icon: '∞', title: '深空冲刺', desc: '无尽或每日挑战突破 50 米' },
    { id: 'endless_150', icon: '⚡', title: '光墙逃逸', desc: '无尽或每日挑战突破 150 米' },
    { id: 'architect', icon: '⚒', title: '设施架构师', desc: '在关卡工坊试玩或发布自定义关卡' },
    { id: 'star_guide', icon: '✧', title: '引路架构师', desc: '通过邀请链接与好友结伴探索，共启云端旅途' },
    { id: 'mutator_master', icon: '⚡', title: '极限变异者', desc: '开启至少 2 项硬核变异因子（倍率 ≥ ×1.50）通关任意关卡' },
    { id: 'boss_rush_victor', icon: '👑', title: '四核制霸者', desc: '连续讨伐 AEGIS-IX、SINGULARITY-Ω、HYPERION-Σ 与 CHRONOS-∞ 通关 Boss Rush' },
    { id: 's2_supernova', icon: '☀', title: '超新星觉醒', desc: '第二赛季通行证达到 Lv.16 或解锁隐藏机甲 SOLARIS-V' },
    { id: 'weekly_ops_veteran', icon: '🎖', title: '周常特勤老兵', desc: '累计领取至少 3 项每周高阶战术任务悬赏' },
    { id: 'coop_resonance', icon: '🤝', title: '双核共鸣师', desc: '在实时联机「双核共鸣协作」模式中与队友协同完成 1 局探索' },
    { id: 'ghost_hunter', icon: '👻', title: '残影猎手', desc: '在残影对决中跑赢全服世界纪录或好友幽灵轨迹' },
    { id: 'chip_architect', icon: '🧩', title: '量子构筑师', desc: '在单局无尽奔袭 2.0 或每日挑战中装配至少 3 枚量子芯片' },
    { id: 'endless_overlord', icon: '🌀', title: '无尽星域主宰', desc: '在无尽奔袭 2.0 中突破 Wave 5 并推进超过 200 米' },
    { id: 'squad_founder', icon: '🛡', title: '星际战队先锋', desc: '创建或加入一支星际战队，开启周度锦标赛征程' },
    { id: 'squad_champion', icon: '🏅', title: '锦标赛核心贡献者', desc: '在星际战队周度锦标赛中累计贡献 ≥ 300 战力积分' },
  ];

  // 6 Competitive Explorer Tiers (deterministic from score, progression, relics & PK wins)
  const TIERS = [
    { id: 'ARCHITECT', icon: '👑', name: '零界架构师', color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.22)', minPoints: 28000 },
    { id: 'DIAMOND', icon: '💎', name: '量子大师', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.22)', minPoints: 19000 },
    { id: 'PLATINUM', icon: '💠', name: '铂金脉冲师', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.22)', minPoints: 12000 },
    { id: 'GOLD', icon: '🥇', name: '黄金跃迁者', color: '#facc15', bg: 'rgba(250, 204, 21, 0.18)', minPoints: 6500 },
    { id: 'SILVER', icon: '🥈', name: '白银引力手', color: '#cbd5e1', bg: 'rgba(148, 163, 184, 0.2)', minPoints: 2500 },
    { id: 'BRONZE', icon: '🥉', name: '青铜探索者', color: '#fb923c', bg: 'rgba(251, 146, 60, 0.18)', minPoints: 0 },
  ];

  function computeTier(stats) {
    const s = stats || {};
    const totalScore = Number(s.totalScore ?? s.total_score ?? 0) || 0;
    const unlocked = Number(s.unlockedLevel ?? s.unlocked_level ?? 1) || 1;
    const endlessBest = Number(s.endlessBest ?? s.endless_best ?? 0) || 0;
    const relics = Number(s.relics ?? s.relics_count ?? 0) || 0;
    const pkWins = Number(s.pkWins ?? s.pk_wins ?? 0) || 0;
    // Composite mastery power
    const points = Math.round(totalScore + (unlocked - 1) * 450 + endlessBest * 0.5 + relics * 400 + pkWins * 600);
    for (const tier of TIERS) {
      if (points >= tier.minPoints) {
        return Object.assign({ points }, tier);
      }
    }
    return Object.assign({ points }, TIERS[TIERS.length - 1]);
  }

  const PUBLIC_BASE_URL = 'https://heojj.github.io/gravity-shift/';

  function normalizeBaseUrl(raw) {
    const clean = String(raw || '').trim();
    if (!clean) return '';
    return clean.endsWith('/') ? clean : clean + '/';
  }

  function getPublicBaseUrl() {
    // 1. If running on a live public HTTPS host (e.g. Cloudflare Pages / EdgeOne mirror or custom domain),
    //    preserve that fast host when sharing with friends.
    try {
      if (typeof window !== 'undefined' && window.location && window.location.protocol === 'https:') {
        const host = String(window.location.hostname || '').toLowerCase();
        if (host && host !== 'localhost' && host !== '127.0.0.1' && !host.endsWith('.local')) {
          const dir = (window.location.pathname || '/').replace(/[^/]*$/, '');
          return `${window.location.origin}${dir.endsWith('/') ? dir : dir + '/'}`;
        }
      }
    } catch (_e) {}

    // 2. Otherwise prefer configured domestic mirror URL (for Desktop EXE / Android / local testing)
    const mirror = GS.CONFIG && GS.CONFIG.MIRROR_PUBLIC_URL ? normalizeBaseUrl(GS.CONFIG.MIRROR_PUBLIC_URL) : '';
    if (mirror && /^https?:\/\//i.test(mirror)) return mirror;

    // 3. Fallback to primary GitHub Pages URL
    return PUBLIC_BASE_URL;
  }

  function buildShareUrl(paramName, code) {
    return `${getPublicBaseUrl()}?${paramName}=${encodeURIComponent(code)}`;
  }

  function buildInviteMessage(accountUser) {
    const isEn = GS.I18n && GS.I18n.getLang && GS.I18n.getLang() === 'en';
    const hasFriend = accountUser && accountUser.friendCode;
    const originBase = getPublicBaseUrl();
    const baseUrl = isEn ? `${originBase}?lang=en` : originBase;
    const url = hasFriend
      ? `${originBase}?friend=${encodeURIComponent(accountUser.friendCode)}${isEn ? '&lang=en' : ''}`
      : baseUrl;
    const name = accountUser && accountUser.username ? accountUser.username : isEn ? 'Explorer' : '探索者';
    const text = isEn
      ? hasFriend
        ? `[GRAVITY SHIFT] ${name} invited you to a free sci-fi anti-gravity platformer! 16 sectors, 3 boss fights, live multiplayer & workshop — play instantly in browser:\n${url}\n(Friend Code: ${accountUser.friendCode})`
        : `[GRAVITY SHIFT] Free sci-fi anti-gravity platformer! Flip gravity, beat 16 sectors, race live & play custom Workshop tracks right in your browser:\n${url}`
      : hasFriend
        ? `【GRAVITY SHIFT · 零界引力】${name} 邀请你来玩超爽科幻反重力闯关！16大关卡 + 三核Boss + 实时同屏竞速 + 创意工坊，浏览器免安装即点即玩：\n${url}\n（好友码：${accountUser.friendCode}）`
        : `【GRAVITY SHIFT · 零界引力】免费科幻反重力平台跳跃游戏！一键反转天地，16大关卡 + 实时联机竞速 + 创意工坊，电脑/手机浏览器即点即玩：\n${url}`;
    return {
      title: isEn ? 'GRAVITY SHIFT — Sci-Fi Anti-Gravity Platformer' : 'GRAVITY SHIFT · 零界引力',
      text,
      url,
    };
  }

  // v3.2.5 Non-intrusive Mobile PWA "Add to Home Screen" Helper (7-day dismiss memory)
  const PwaInstallHelper = {
    DISMISS_KEY: 'gs_pwa_dismiss_until',
    DISMISS_DAYS: 7,

    isStandaloneOrShell(win, nav) {
      const w = win || (typeof window !== 'undefined' ? window : null);
      const n = nav || (typeof navigator !== 'undefined' ? navigator : null);
      const ua = n && n.userAgent ? String(n.userAgent) : '';
      if (w && w.location && w.location.protocol === 'file:') return true;
      if (w && w.chrome && w.chrome.webview) return true; // Windows WebView2 EXE shell
      if (/;\s*wv\)|MicroMessenger|QQ\//i.test(ua)) return true; // Android APK WebView or in-app browser
      if (n && n.standalone === true) return true; // iOS installed PWA
      if (w && typeof w.matchMedia === 'function') {
        if (w.matchMedia('(display-mode: standalone)').matches || w.matchMedia('(display-mode: fullscreen)').matches) {
          return true;
        }
      }
      return false;
    },

    isIosSafari(nav) {
      const n = nav || (typeof navigator !== 'undefined' ? navigator : null);
      const ua = n && n.userAgent ? String(n.userAgent) : '';
      const isIos = /iPhone|iPad|iPod/i.test(ua);
      const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|MicroMessenger/i.test(ua);
      return isIos && isSafari;
    },

    isDismissed(storageObj, nowMs) {
      const st = storageObj || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (!st || typeof st.getItem !== 'function') return false;
      try {
        const until = Number(st.getItem(this.DISMISS_KEY) || 0);
        const now = typeof nowMs === 'number' ? nowMs : Date.now();
        return Number.isFinite(until) && until > now;
      } catch (_e) {
        return false;
      }
    },

    markDismissed(storageObj, nowMs, days) {
      const st = storageObj || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (!st || typeof st.setItem !== 'function') return 0;
      const now = typeof nowMs === 'number' ? nowMs : Date.now();
      const d = Math.max(1, Number(days) || this.DISMISS_DAYS);
      const until = now + d * 24 * 60 * 60 * 1000;
      try {
        st.setItem(this.DISMISS_KEY, String(until));
      } catch (_e) {
        // ignore quota errors
      }
      return until;
    },

    shouldShowBanner(ctx) {
      const c = ctx || {};
      if (c.isStandalone || c.dismissed) return false;
      if (c.hasDeferredPrompt) return true;
      if (c.isMobile && c.isIosSafari) return true;
      return false;
    },

    getBannerCopy(isIos) {
      if (isIos) {
        return {
          title: '📲 添加到主屏幕 · 全屏畅玩零界引力',
          sub: '免下载安装包 · 离线秒开 · 媲美原生 App 手感',
          btn: '查看步骤',
          iosGuide: '轻点 Safari 底部「分享 ⎙」→ 下滑选择「添加到主屏幕 ⊕」→ 点右上角「添加」即可全屏秒开！',
        };
      }
      return {
        title: '📲 安装零界引力到桌面 · 离线全屏畅玩',
        sub: '仅占极小空间 · 无地址栏沉浸全屏 · 自动热更新',
        btn: '立即安装',
        iosGuide: '',
      };
    },
  };

  // v4.0.0 Interstellar Squad & Weekly Tournament Helper
  const SQUAD_EMBLEMS = ['✦', '⚡', '🛡', 'Ω', '❖', '👑', '🔥', '🌌'];
  const SQUAD_TOURNAMENT_TIERS = [
    { id: 'LEGEND', icon: '🌌', name: '传奇星域', color: '#f472b6', minPoints: 7000 },
    { id: 'QUANTUM', icon: '💎', name: '量子军团', color: '#38bdf8', minPoints: 3500 },
    { id: 'GOLD', icon: '👑', name: '黄金舰队', color: '#fbbf24', minPoints: 1500 },
    { id: 'SILVER', icon: '🛡', name: '白银星舰', color: '#cbd5e1', minPoints: 500 },
    { id: 'BRONZE', icon: '🚀', name: '青铜哨站', color: '#fb923c', minPoints: 0 },
  ];

  const SquadHelper = {
    EMBLEMS: SQUAD_EMBLEMS,
    TIERS: SQUAD_TOURNAMENT_TIERS,
    computeRunContribution(mode, meta) {
      const m = meta || {};
      const kind = String(mode || 'campaign').toLowerCase();
      let pts = 0;
      if (kind === 'campaign') {
        const rankBonus = m.rank === 'S' ? 60 : m.rank === 'A' ? 35 : m.rank === 'B' ? 15 : 0;
        const flawless = m.deaths === 0 ? 30 : 0;
        const mult = Math.max(1, Math.min(2, Number(m.mutatorMultiplier) || 1));
        pts = Math.round((80 + rankBonus + flawless) * mult);
      } else if (kind === 'boss_rush') {
        pts = 320 + (m.deaths === 0 ? 100 : 0);
      } else if (kind === 'coop') {
        pts = 180;
      } else if (kind === 'live_race') {
        pts = 110;
      } else if (kind === 'weekly_workshop') {
        pts = 160;
      } else if (kind === 'workshop') {
        pts = 70;
      } else if (kind === 'endless' || kind === 'daily') {
        const meters = Math.max(0, Number(m.meters) || 0);
        const chunks = Math.max(0, Number(m.chunks) || 0);
        if (meters < 10) return 0;
        pts = Math.min(450, Math.max(15, Math.floor(meters * 1.4) + chunks * 15));
      }
      return Math.max(0, Math.min(1500, Math.round(pts)));
    },
    computeTournamentTier(weeklyPoints) {
      const pts = Math.max(0, Number(weeklyPoints) || 0);
      let idx = SQUAD_TOURNAMENT_TIERS.length - 1;
      for (let i = 0; i < SQUAD_TOURNAMENT_TIERS.length; i++) {
        if (pts >= SQUAD_TOURNAMENT_TIERS[i].minPoints) {
          idx = i;
          break;
        }
      }
      const cur = SQUAD_TOURNAMENT_TIERS[idx];
      const next = idx > 0 ? SQUAD_TOURNAMENT_TIERS[idx - 1] : null;
      const pct = next
        ? Math.max(0, Math.min(100, Math.round(((pts - cur.minPoints) / Math.max(1, next.minPoints - cur.minPoints)) * 100)))
        : 100;
      return Object.assign({ points: pts, nextTier: next, progressPct: pct }, cur);
    },
    buildSquadInviteUrl(code) {
      return `${getPublicBaseUrl()}?squad=${encodeURIComponent(String(code || '').trim().toUpperCase())}`;
    },
  };

  GS.SquadHelper = SquadHelper;

  GS.PwaInstallHelper = PwaInstallHelper;

  GS.Social = {
    PUBLIC_BASE_URL,
    getPublicBaseUrl,
    createSeededRng,
    getTodayDateKey,
    encodeChallengeCard,
    decodeChallengeCard,
    encodeGhostChallenge,
    decodeGhostChallenge,
    downsampleGhostSamples,
    ACHIEVEMENTS,
    TIERS,
    computeTier,
    buildShareUrl,
    buildInviteMessage,
  };
})(typeof window !== 'undefined' ? window : globalThis);

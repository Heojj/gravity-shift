(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  GS.CONFIG = {
    TILE: 40,
    FIXED_DT: 1 / 60,
    MAX_FRAME_DT: 0.05,
    VIEW_WIDTH: 1280,
    VIEW_HEIGHT: 720,

    // Player dimensions (vertically symmetric so gravity flips never alter collision bounds)
    PLAYER_W: 26,
    PLAYER_H: 38,

    // Movement & gravity tuning
    MOVE_ACCEL_GROUND: 2400,
    MOVE_ACCEL_AIR: 1650,
    MOVE_FRICTION_GROUND: 2100,
    MOVE_FRICTION_AIR: 420,
    MAX_RUN_SPEED: 310,
    MAX_BOOST_SPEED: 520,
    GRAVITY: 1580,
    MAX_FALL_SPEED: 740,
    JUMP_SPEED: 540,
    FLIP_LAUNCH_SPEED: 135,
    FLIP_COOLDOWN: 0.14,
    COYOTE_TIME: 0.11,
    JUMP_BUFFER: 0.12,
    FLIP_BUFFER: 0.12,
    CORNER_CORRECTION: 7,
    MAX_STEP_DIST: 5,

    // Scoring
    SCORE_CRYSTAL: 150,
    SCORE_RELIC: 500,
    SCORE_LEVEL_CLEAR: 1000,
    SCORE_NO_DEATH_BONUS: 400,
    SCORE_DEATH_PENALTY: 120,
    SCORE_TIME_BONUS_MAX: 900,

    // Particles cap for stable 60 FPS
    MAX_PARTICLES: 260,

    // Optional domestic / custom mirror URL (e.g. Cloudflare Pages / EdgeOne Pages)
    // When set, Desktop EXE & Android APK share links automatically use this fast mirror.
    MIRROR_PUBLIC_URL: 'https://gravity-shift.edgeone.dev/',

    // Storage key
    STORAGE_KEY: 'gravity_shift_save_v1',

    // Game states
    STATE: {
      MENU: 'MENU',
      PLAYING: 'PLAYING',
      PAUSED: 'PAUSED',
      LEVEL_COMPLETE: 'LEVEL_COMPLETE',
      FAILED: 'FAILED',
    },

    // Color themes per sector
    THEMES: [
      {
        name: 'SECTOR 01 // CYAN LAB',
        bgTop: '#040814',
        bgBottom: '#0a1428',
        grid: 'rgba(0, 229, 255, 0.08)',
        accent: '#00e5ff',
        accentAlt: '#8b5cf6',
        tileFill: '#0e192d',
        tileInner: '#152540',
        tileEdge: '#00e5ff',
        pillar: 'rgba(14, 30, 56, 0.65)',
      },
      {
        name: 'SECTOR 02 // HAZARD CORRIDOR',
        bgTop: '#070713',
        bgBottom: '#141028',
        grid: 'rgba(56, 189, 248, 0.075)',
        accent: '#38bdf8',
        accentAlt: '#f43f5e',
        tileFill: '#121528',
        tileInner: '#1c203b',
        tileEdge: '#38bdf8',
        pillar: 'rgba(28, 22, 52, 0.65)',
      },
      {
        name: 'SECTOR 03 // QUANTUM MAZE',
        bgTop: '#070514',
        bgBottom: '#160d2d',
        grid: 'rgba(168, 85, 247, 0.085)',
        accent: '#a855f7',
        accentAlt: '#00e5ff',
        tileFill: '#140f2a',
        tileInner: '#211842',
        tileEdge: '#a855f7',
        pillar: 'rgba(34, 18, 66, 0.65)',
      },
      {
        name: 'SECTOR 04 // CONTAINMENT BAY',
        bgTop: '#050c14',
        bgBottom: '#0d1d29',
        grid: 'rgba(45, 212, 191, 0.08)',
        accent: '#2dd4bf',
        accentAlt: '#f59e0b',
        tileFill: '#0f1c26',
        tileInner: '#172c3a',
        tileEdge: '#2dd4bf',
        pillar: 'rgba(14, 39, 52, 0.65)',
      },
      {
        name: 'SECTOR 05 // SINGULARITY CORE',
        bgTop: '#080414',
        bgBottom: '#1b0a28',
        grid: 'rgba(0, 229, 255, 0.09)',
        accent: '#00e5ff',
        accentAlt: '#e879f9',
        tileFill: '#170f2b',
        tileInner: '#251745',
        tileEdge: '#22d3ee',
        pillar: 'rgba(42, 16, 62, 0.7)',
      },
      {
        name: 'SECTOR 06 // QUANTUM WARP',
        bgTop: '#040918',
        bgBottom: '#14112b',
        grid: 'rgba(56, 189, 248, 0.085)',
        accent: '#38bdf8',
        accentAlt: '#fb923c',
        tileFill: '#0e172c',
        tileInner: '#172542',
        tileEdge: '#38bdf8',
        pillar: 'rgba(18, 32, 62, 0.68)',
      },
      {
        name: 'SECTOR 07 // ZERO-G MATRIX',
        bgTop: '#041016',
        bgBottom: '#110c26',
        grid: 'rgba(52, 211, 153, 0.085)',
        accent: '#34d399',
        accentAlt: '#a855f7',
        tileFill: '#0c1c24',
        tileInner: '#142c38',
        tileEdge: '#34d399',
        pillar: 'rgba(14, 42, 48, 0.65)',
      },
      {
        name: 'SECTOR 08 // OMEGA SINGULARITY',
        bgTop: '#0a0412',
        bgBottom: '#21081d',
        grid: 'rgba(244, 63, 94, 0.085)',
        accent: '#00e5ff',
        accentAlt: '#fb7185',
        tileFill: '#190d22',
        tileInner: '#281538',
        tileEdge: '#22d3ee',
        pillar: 'rgba(52, 14, 42, 0.7)',
      },
      {
        name: 'SECTOR 09 // GRAVITY TIDE',
        bgTop: '#06071c',
        bgBottom: '#1c1038',
        grid: 'rgba(251, 191, 36, 0.085)',
        accent: '#fbbf24',
        accentAlt: '#a855f7',
        tileFill: '#12102c',
        tileInner: '#1f1848',
        tileEdge: '#fbbf24',
        pillar: 'rgba(42, 24, 72, 0.72)',
      },
      {
        name: 'SECTOR 10 // ZERO-CORE ARENA',
        bgTop: '#11030a',
        bgBottom: '#26081a',
        grid: 'rgba(255, 42, 109, 0.095)',
        accent: '#ff2a6d',
        accentAlt: '#00e5ff',
        tileFill: '#1e0b18',
        tileInner: '#301126',
        tileEdge: '#ff2a6d',
        pillar: 'rgba(62, 14, 34, 0.75)',
      },
      {
        name: 'SECTOR 11 // PHASE RIFT',
        bgTop: '#030a18',
        bgBottom: '#13092b',
        grid: 'rgba(0, 229, 255, 0.085)',
        accent: '#00e5ff',
        accentAlt: '#c084fc',
        tileFill: '#0e1730',
        tileInner: '#172547',
        tileEdge: '#22d3ee',
        pillar: 'rgba(18, 28, 60, 0.7)',
      },
      {
        name: 'SECTOR 12 // QUANTUM WEAVE',
        bgTop: '#070518',
        bgBottom: '#1a0a30',
        grid: 'rgba(192, 132, 252, 0.09)',
        accent: '#c084fc',
        accentAlt: '#00e5ff',
        tileFill: '#160e2e',
        tileInner: '#231747',
        tileEdge: '#c084fc',
        pillar: 'rgba(36, 18, 68, 0.72)',
      },
      {
        name: 'SECTOR 13 // SINGULARITY OMEGA',
        bgTop: '#090212',
        bgBottom: '#200729',
        grid: 'rgba(232, 121, 249, 0.095)',
        accent: '#e879f9',
        accentAlt: '#00e5ff',
        tileFill: '#190a26',
        tileInner: '#2a1240',
        tileEdge: '#e879f9',
        pillar: 'rgba(48, 12, 64, 0.75)',
      },
      {
        name: 'SECTOR 14 // ION UPDRAFT',
        bgTop: '#030c18',
        bgBottom: '#081e30',
        grid: 'rgba(6, 182, 212, 0.09)',
        accent: '#06b6d4',
        accentAlt: '#38bdf8',
        tileFill: '#0b1b2b',
        tileInner: '#132c44',
        tileEdge: '#22d3ee',
        pillar: 'rgba(12, 38, 58, 0.7)',
      },
      {
        name: 'SECTOR 15 // RESONANCE VAULT',
        bgTop: '#0b0814',
        bgBottom: '#1f1428',
        grid: 'rgba(245, 158, 11, 0.09)',
        accent: '#f59e0b',
        accentAlt: '#22d3ee',
        tileFill: '#1b1426',
        tileInner: '#2b203c',
        tileEdge: '#fbbf24',
        pillar: 'rgba(46, 28, 56, 0.72)',
      },
      {
        name: 'SECTOR 16 // HYPERION SPIRE',
        bgTop: '#0a0416',
        bgBottom: '#240d2e',
        grid: 'rgba(251, 191, 36, 0.095)',
        accent: '#fbbf24',
        accentAlt: '#f43f5e',
        tileFill: '#1d102a',
        tileInner: '#301a42',
        tileEdge: '#fbbf24',
        pillar: 'rgba(54, 18, 46, 0.76)',
      },
      {
        name: 'SECTOR 17 // CHRONO RIFT',
        bgTop: '#040a1a',
        bgBottom: '#0c1c36',
        grid: 'rgba(56, 189, 248, 0.095)',
        accent: '#38bdf8',
        accentAlt: '#fde047',
        tileFill: '#0e1b34',
        tileInner: '#172b52',
        tileEdge: '#38bdf8',
        pillar: 'rgba(18, 36, 72, 0.72)',
      },
      {
        name: 'SECTOR 18 // VOID PRISM',
        bgTop: '#07041a',
        bgBottom: '#1c0b38',
        grid: 'rgba(129, 140, 248, 0.1)',
        accent: '#818cf8',
        accentAlt: '#22d3ee',
        tileFill: '#150f36',
        tileInner: '#231954',
        tileEdge: '#a5b4fc',
        pillar: 'rgba(38, 22, 78, 0.74)',
      },
      {
        name: 'SECTOR 19 // CHRONOS INFINITY',
        bgTop: '#050314',
        bgBottom: '#1b1136',
        grid: 'rgba(250, 204, 21, 0.1)',
        accent: '#fde047',
        accentAlt: '#38bdf8',
        tileFill: '#14122e',
        tileInner: '#221e4d',
        tileEdge: '#fde047',
        pillar: 'rgba(34, 26, 74, 0.78)',
      },
    ],
  };

  GS.APP_VERSION = '4.0.1';
  GS.APP_VERSIONS = {
    desktop: '4.0.1',
    mobile: '4.0.1',
  };

  // v3.2.0 Optional Hardcore Mutators (stacked multiplier capped at x2.00)
  GS.MUTATORS = [
    {
      id: 'hyper_speed',
      icon: '⚡',
      name: '超频疾走',
      short: '超频',
      mult: 1.25,
      desc: '移动速度与全局机关节拍提速 +22%',
    },
    {
      id: 'no_checkpoint',
      icon: '💀',
      name: '零检查点',
      short: '无存点',
      mult: 1.3,
      desc: '禁用中途检查点，阵亡直返起点',
    },
    {
      id: 'iron_will',
      icon: '🩸',
      name: '一击必杀',
      short: '铁人',
      mult: 1.35,
      desc: '零容错铁人模式，禁用护盾且阵亡立即结算失败',
    },
    {
      id: 'gravity_lock',
      icon: '🧲',
      name: '重力迟滞',
      short: '迟滞',
      mult: 1.25,
      desc: '重力反转冷却延长至 0.55s，考验极限预判',
    },
    {
      id: 'phantom_flux',
      icon: '🌑',
      name: '暗域遮蔽',
      short: '暗域',
      mult: 1.2,
      desc: '视野收缩为角色周边科幻探照光环',
    },
  ];

  GS.MutatorHelper = {
    MAX_MULTIPLIER: 2.0,
    getById(id) {
      return GS.MUTATORS.find((m) => m.id === id) || null;
    },
    normalizeIds(ids) {
      if (!Array.isArray(ids) || !ids.length) return [];
      const seen = new Set();
      const out = [];
      for (const raw of ids) {
        const key = String(raw || '').trim();
        if (!key || seen.has(key)) continue;
        if (GS.MUTATORS.some((m) => m.id === key)) {
          seen.add(key);
          out.push(key);
        }
      }
      return out;
    },
    computeMultiplier(ids) {
      const clean = this.normalizeIds(ids);
      if (!clean.length) return 1.0;
      let raw = 1.0;
      for (const id of clean) {
        const m = this.getById(id);
        if (m) raw *= m.mult;
      }
      return Math.min(this.MAX_MULTIPLIER, Number(raw.toFixed(2)));
    },
    toMap(ids) {
      const map = {};
      for (const id of this.normalizeIds(ids)) map[id] = true;
      return map;
    },
  };

  // Strict semantic version comparison: returns >0 if a > b, 0 if equal, <0 if a < b
  GS.compareVersions = function (a, b) {
    const pa = String(a || '0')
      .replace(/^v/i, '')
      .split('.')
      .map((n) => parseInt(n, 10) || 0);
    const pb = String(b || '0')
      .replace(/^v/i, '')
      .split('.')
      .map((n) => parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length, 3);
    for (let i = 0; i < len; i++) {
      const diff = (pa[i] || 0) - (pb[i] || 0);
      if (diff !== 0) return diff;
    }
    return 0;
  };

  GS.isNewerVersion = function (remoteVer, localVer) {
    if (!remoteVer) return false;
    return GS.compareVersions(remoteVer, localVer) > 0;
  };

  GS.getClientPlatform = function (env) {
    const nav = (env && env.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
    const win = (env && env.window) || (typeof window !== 'undefined' ? window : null);
    const ua = nav && nav.userAgent ? String(nav.userAgent) : '';
    if (/Android|iPhone|iPad|iPod|Mobile|HarmonyOS|MicroMessenger/i.test(ua)) return 'mobile';
    if (win) {
      const coarse = Boolean(win.matchMedia && win.matchMedia('(pointer: coarse)').matches);
      const hasTouch = 'ontouchstart' in win || Boolean(nav && nav.maxTouchPoints > 0);
      const minDim = Math.min(Number(win.innerWidth) || 1280, Number(win.innerHeight) || 720);
      if (coarse || (hasTouch && minDim <= 920)) return 'mobile';
    }
    return 'desktop';
  };

  GS.getLocalChannelVersion = function (platform) {
    const p = platform === 'mobile' || platform === 'desktop' ? platform : GS.getClientPlatform();
    return (GS.APP_VERSIONS && GS.APP_VERSIONS[p]) || GS.APP_VERSION;
  };

  GS.matchesTargetPlatform = function (target, platform) {
    if (!target || target === 'all') return true;
    const p = platform === 'mobile' || platform === 'desktop' ? platform : GS.getClientPlatform();
    return target === p;
  };

  GS.resolveRemoteChannelInfo = function (remoteVer, platform) {
    const p = platform === 'mobile' || platform === 'desktop' ? platform : GS.getClientPlatform();
    const fallbackVer = GS.getLocalChannelVersion(p);
    if (!remoteVer || typeof remoteVer !== 'object') {
      return { platform: p, version: fallbackVer, summary: '', highlights: [], updatedAt: null };
    }
    const ch = remoteVer.channels && remoteVer.channels[p];
    if (ch && ch.version) {
      return {
        platform: p,
        version: String(ch.version).trim(),
        summary: ch.summary || remoteVer.summary || '',
        highlights: Array.isArray(ch.highlights) ? ch.highlights : (Array.isArray(remoteVer.highlights) ? remoteVer.highlights : []),
        updatedAt: ch.updatedAt || remoteVer.updatedAt || null,
      };
    }
    return {
      platform: p,
      version: remoteVer.version ? String(remoteVer.version).trim() : fallbackVer,
      summary: remoteVer.summary || '',
      highlights: Array.isArray(remoteVer.highlights) ? remoteVer.highlights : [],
      updatedAt: remoteVer.updatedAt || null,
    };
  };

  GS.RELEASE_NOTES = [
    {
      version: '4.0.1',
      tag: 'DAILY CHALLENGE ZERO-INTERRUPT REALTIME RACING',
      highlights: [
        '每日同步挑战全面回归纯净、零打断实时竞速：移除途中暂停弹出量子芯片选卡的机制，全局保持一气呵成的公平竞速节奏（无尽奔袭 2.0 完整保留 12 款量子芯片构筑）',
        '同步优化每日挑战局内 HUD 与结算展示，隐藏无关的波次芯片标识，手感更紧凑流畅',
      ],
    },
    {
      version: '4.0.0',
      tag: 'INTERSTELLAR SQUADS · WEEKLY SQUAD TOURNAMENT · STARFLEET COSMETICS',
      highlights: [
        '全新「🛡 星际战队（20 人编队）」上线：在「好友战队 → 星际战队」自定义队名、2–4 位英文 TAG、8 款科幻徽章与战队宣言，生成专属 6 位邀请码与直达邀请链接（?squad=SQXXXX）一键招兵买马',
        '全新「🏆 星际战队周度锦标赛」：主线通关、四核 Boss Rush、无尽奔袭 2.0、每日挑战、双核协作与工坊对局均自动为战队累加周赛战力积分，冲击「青铜哨站 → 白银星舰 → 黄金舰队 → 量子军团 → 传奇星域」5 大军团段位并登顶全服战队周赛榜',
        '新增 2 款战队专属限定外观（「星舰战队辉光」涂装加入战队免费领、「星舰旗舰光带」动态拖尾累计贡献 ≥ 300 积分永久解锁）与 2 枚荣誉勋章「星际战队先锋」「锦标赛核心贡献者」（总计 31 枚）',
      ],
    },
    {
      version: '3.7.0',
      tag: 'ENDLESS 2.0 ROGUELITE CHIPS · 12 BUILD UPGRADES · CH6 CHRONO PRISM CHUNK',
      highlights: [
        '无尽奔袭 & 每日挑战全面进化为「无尽 2.0 · 量子芯片肉鸽构筑」：每突破 2 个舱段触发波次升级，从 12 款稀有/史诗/传说芯片中三选一强化（支持快捷键 1/2/3 与触屏点击）',
        '涵盖多重引力折跃、广域晶体磁吸、应急量子护盾再充能、超频推进、时序减震、净化墙阻尼波、引力冲量加速等 12 种构筑流派，每日挑战同种子公平抽卡',
        '无尽舱段池扩充至 16 套（新增第六章时停力场+旋转棱镜舱段），新增 2 枚高难荣誉勋章「量子构筑师」与「无尽星域主宰」（总计 29 枚）',
      ],
    },
    {
      version: '3.6.1',
      tag: 'UNIFIED MULTIPLAYER ENTRY · 3-MODE VISUAL PICKER CARDS',
      highlights: [
        '精简主菜单冗余入口：将重复打开同一窗口的「双人联机」与「双人协作」合并为统一的「⚡ 实时联机 2–4P」按钮，主菜单更简洁高级',
        '联机大厅全新升级「三模式可视化大卡片」：一键直观切换「🏁 经典同屏竞速」「🤝 双核共鸣协作（推荐）」「☠ 净化光墙大逃杀」，创建按钮自动联动对应主题色',
      ],
    },
    {
      version: '3.6.0',
      tag: 'WR GHOST HALL OF FAME · GSG1 GHOST CHALLENGE CODES · CYBER SCORECARD 2.0',
      highlights: [
        '全新「👑 全服 WR 幽灵殿堂」上线：在排行榜一键查看 19 大关卡与四核 Boss Rush 全服世界纪录保持者，点击「👻 挑战 Ta」直接同屏追逐榜首金色残影！',
        '全新「👻 残影挑战码（GSG1:）」：通关主线可一键封存真实操作轨迹并生成残影挑战链接，好友点击链接或在排行榜粘贴残影码即可同屏对决，跑赢即可解锁第 27 枚荣誉勋章「残影猎手」',
        '赛博战报海报 2.0 升级：新增硬核变异倍率徽章、残影对决胜负标签、Boss Rush 四核分段耗时条与一键复制残影码入口',
      ],
    },
    {
      version: '3.5.5',
      tag: 'CHAPTER 6 AUDIO · CHRONO STASIS FX · OFFICIAL WORKSHOP MAPS · UI POLISH',
      highlights: [
        '音频全面升级：修复 CHRONOS-∞ 终极 Boss BGM 映射，新增第六章「虚空棱镜」空灵时序曲与「CHRONOS-∞」钟摆合成器 Boss 战原声，踏入时停力场实时触发低通滤波与时空伸缩音效',
        '主菜单新增「🤝 双人协作 · 双核共鸣」一键直达入口，并彻底优化桌面 901–1540px 底部导航栏与战绩统计卡防重叠排版',
        '创意工坊上架 3 张官方第六章示范地图（时停裂隙·棱镜穿越 / 双镜折跃·时序神殿 / 永恒回廊·共振时停），全服精选图库扩充至 14 张',
      ],
    },
    {
      version: '3.5.0',
      tag: 'REALTIME 2-4P CO-OP SYNC · QUANTUM AID PULSE · CO-OP LINK TRAIL',
      highlights: [
        '实时联机大厅新增第 3 种模式「双核共鸣协作（COOP）」：任意队友触发共振开关全队同步开启激光闸门，共享团队晶体池',
        '全新「量子援护脉冲 [E]」：拾取 3 枚晶体可一键为全队恢复护盾、补满空中反转并触发团队协同加分与 S+/S/A/B 团队战报',
        '新增双螺旋动态拖尾「双核共鸣带」与荣誉勋章「双核共鸣师」，同步接入云端协作次数持久化',
      ],
    },
    {
      version: '3.4.0',
      tag: 'CHAPTER 6 VOID PRISM (SECTORS 17-19) · CHRONOS-∞ BOSS · 4-BOSS RUSH',
      highlights: [
        '全新第六章「虚空棱镜」（SECTOR 17–19）开放：引入时停力场（机关 0.36× 慢放）与多臂旋转折射棱镜激光，迎战 6 节点终极 Boss「CHRONOS-∞」',
        'Boss Rush 全面升级为 4 核连战（AEGIS-IX → SINGULARITY-Ω → HYPERION-Σ → CHRONOS-∞），工坊 4.5 新增 N（时停力场）与 E（棱镜激光）画笔',
      ],
    },
    {
      version: '3.3.0',
      tag: 'SEASON 2 SUPERNOVA PASS (LV.20) · WEEKLY OPS · SOLARIS-V MECH',
      highlights: [
        '免费赛季通行证升级至 S2「超新星纪元」Lv.20，新增 ISO 周常战术任务与 5 款赛季限定涂装/拖尾/反转特效',
        '第 9 台隐藏机甲「SOLARIS-V 超新星行者」上线：专属特性「超新星冲量」让每次重力反转自动爆发前向冲刺',
      ],
    },
    {
      version: '3.2.5',
      tag: 'PWA INSTALL BANNER · v3.x HD COVERS · ITCH.IO DISTRIBUTION PACK',
      highlights: [
        '全新「📲 移动端无打扰 PWA 安装引导」上线：Android/Chrome 一键拉起系统安装，iOS Safari 优雅展开步骤指引，自动屏蔽桌面 EXE/安卓 APK 壳并支持 7 天免打扰记忆',
        '全面升级 v3.x 社交分享 OG 封面（1200×630）与 itch.io 商店封面（630×500），完整呈现 16 大关卡、三核 Boss、硬核变异因子与创意工坊 4.0',
        '同步打包 POSIX 规范 itch.io HTML5 分发包与双语上架指南，优化 Web App Manifest 独立全屏安装体验',
      ],
    },
    {
      version: '3.2.0',
      tag: 'HARDCORE MUTATORS · BOSS RUSH CLOUD LEADERBOARD & WR GHOSTS',
      highlights: [
        '全新 5 项可选「⚡ 硬核变异因子」上线：超频疾走(×1.25)、零检查点(×1.30)、一击必杀(×1.35)、重力迟滞(×1.25)、暗域遮蔽(×1.20)，自由叠算最高 ×2.00 分数与赛季经验倍率！',
        '全新「☠ 三连 Boss Rush 全服云端竞速榜」上线：AEGIS-IX → SINGULARITY-Ω → HYPERION-Σ 连战记录三段拆分耗时、云端实时排名，三场 Boss 战全部接入全服 WR 金色幽灵同屏竞速！',
        '新增 2 枚高难荣誉勋章：「⚡ 极限变异者」（×1.50+ 变异通关）与「👑 三核制霸者」（通关三连 Boss Rush），并同步修复云端档案 16 关进度上限',
      ],
    },
    {
      version: '3.1.5',
      tag: 'WORKSHOP 4.0 · CHAPTER 5 OFFICIAL MAPS · SEARCH · FAVORITES · CREATORS BOARD',
      highlights: [
        '全服创意工坊广场重磅上架 3 张官方精选第五章示范图：《风暴螺旋塔·风洞跃升》《极限六秒·共振冲刺》《双风相位·共振迷宫》（全部并入每周官方工坊挑战赛轮换池）',
        '创意工坊 4.0 广场全面升级：新增实时关键词搜索（搜地图名/作者）、一键收藏（⭐ 我的收藏，支持云端同步）、防重复点赞保护与「🏆 金牌架构师全服创作者榜」',
        '优化工坊编辑器引擎：相邻上升风洞(U)、顺风喷流(R)与竖向共振闸门(H)自动智能合并为连贯整体风道与一体激光闸，视觉更丝滑、帧率更稳',
      ],
    },
    {
      version: '3.1.0',
      tag: '7-DAY CHECK-IN · REFERRAL LOOP · NEBULA PAINT & STARLINK TRAIL',
      highlights: [
        '全新「🎁 7 日每日签到补给」上线：每日进任务面板一键领取高额赛季经验（+80 至 +250 XP），累计签到满 7 天免费永久解锁限定涂装「深空星云（NEBULA VOID）」！',
        '全新「✧ 好友邀请裂变闭环」上线：通过专属邀请链接（?friend=GS-XXXXXX）进入的好友完成 3 秒领号后，自动互加好友并获赠 +150 邀请经验，解锁限定动态拖尾「量子星链」与「引路架构师」荣誉勋章',
        '本地运维驾驶舱升级至 3.0：新增实时在线登录转化占比、24h 活跃留存、近 7 日拉新占比与全服 16 关主线推进热力分布',
      ],
    },
    {
      version: '3.0.0',
      tag: 'CHAPTER 5 · RESONANCE SPIRE · HYPERION-Σ · WORKSHOP 3.5',
      highlights: [
        '全新第五章「引力共振塔」第 14–16 关盛大开放：穿越风洞跃升、共振闸廊，直面 5 节点多阶段太阳共振塔主「HYPERION-Σ」（单发 → 双叉散射 → 三连共振扇射）',
        '两大全新核心机关上线：「定向离子风场（上升/顺风/下压气流）」与「金色定时共振开关 & 激光闸门」（含倒计时光环、3-2-1 声效提示与防夹死安全预警）',
        'Boss 连战竞速升级为「极速三核连战（AEGIS-IX → SINGULARITY-Ω → HYPERION-Σ）」，单次通关奖励提升至 +150 赛季经验；新增 2 枚第五章成就与 3 套远景视差地标',
        '工坊 3.5 开放 4 款新画笔：上升风洞(U)、顺风喷流(R)、定时终端(M)、共振闸门(H)；无尽奔袭与每日挑战同步扩容至 15 套拼接舱段，选关新增「第5章 共振塔」筛选',
        '全新「⚡ 3 秒免密一键领号」上线：无需设密码即可用随机科幻代号一键云端建档并 100% 继承游客进度，首登即送限定涂装「星穹先驱」+ 200 赛季经验！',
      ],
    },
    {
      version: '2.9.7',
      tag: 'SECTOR 11 PHASE RIFT SMOOTHING FIX',
      highlights: [
        '优化第 11 关（SECTOR 11 · 相位觉醒）35% 处高墙与紫色相位块通道间隙（32px → 72px）：反转重力贴上紫板底面即可丝滑跨过高墙，同时保留绕左侧高飞摘取隐藏核心路线',
        '修复该处全息交互提示牌被青色相位块遮挡的问题，提示文字移至上方空白区清晰可读',
      ],
    },
    {
      version: '2.9.6',
      tag: 'LIVE SPECTATE · WEEKLY WORKSHOP CHALLENGE · SOLAR CHAMPION PAINT',
      highlights: [
        '实时联机新增「👁 一键实时观战」：在经典同屏竞速或净化光墙大逃杀完赛/被淘汰后，支持平滑跟随当前领跑对手或按 Q / E 自由切换观战视角，观战期间仍可按 1–4 实时发送快捷表情助威',
        '创意工坊广场上线「🏆 每周官方工坊挑战赛」：按 ISO 周自动轮换官方精选赛道，接入独立全服云端周赛最速榜（广场置顶 Top 5 + 全服排行榜完整 Top 25）',
        '新增周赛限定奖励涂装「周赛耀金（SOLAR CHAMPION）」：任意完成 1 次每周工坊挑战赛通关即永久解锁，且每周首通额外奖励 +100 赛季经验并云端同步存档',
      ],
    },
    {
      version: '2.9.5',
      tag: 'UI OVERHAUL · MINIMAP LEVEL SELECT · ADAPTIVE BGM · HOLOGRAM GUIDES',
      highlights: [
        '重构全部 16 个弹窗为「固定顶栏 + 独立滚动体 + 固定底栏」架构，任何页面下滑后标题与右上角 ✕ 关闭按钮始终常驻可见，并全局定制赛博暗黑渐变纤细滚动条',
        '选关体验全面进阶：新增章节与目标筛选条（第 1–4 章 / 未拿 S / 未收核心），每张关卡卡内嵌实时渲染的微缩科幻地形预览图、主题色微光顶边与 Boss 专属徽章',
        '动态分层合成器 BGM 上线：连击倍率 ≥ ×2.0 或进入 Boss 战自动叠加高八度电子律动与和弦驱动，新增连击升档音效并修复第 13 关 Boss 战专属配乐',
        '第 1 关场景内全息交互路标升级：随玩家距离呼吸淡入淡出，并自动实时同步自定义改键或手机触屏按键提示；同步修复手机端选关网格与窄屏徽章裁切',
      ],
    },
    {
      version: '2.9.0',
      tag: 'WORKSHOP 3.0 · COMBO MULTIPLIER · BOSS RUSH',
      highlights: [
        '工坊 3.0 全新画笔：支持放置量子弹射球(O)、定点旋刃(J)、轨道旋刃(Q)，全服广场同步上线 3 张官方精选新机制示范图',
        '无尽奔袭与每日挑战扩容至 13 套拼接舱段：新增弹球连跳舱、双旋刃脉冲廊、双极相位裂隙、失重弹射井与虫洞相位连携',
        '全新「空中连技 Combo 倍率」系统（最高 ×3.0 加成与实时动态衰减条）+ 屏幕边缘高速旋刃/Boss 过载节点微光预警',
        '新增「☠ Boss 连战竞速」模式（跳过跑图直面 AEGIS-IX → SINGULARITY-Ω），含独立最速纪录存档与 +120 赛季经验',
      ],
    },
    {
      version: '2.8.1',
      tag: 'SEMVER HOT-UPDATE FIX & UNIFIED RELEASE',
      highlights: [
        '修复热更新版本判定为严格语义化比较（SemVer）：彻底杜绝旧版本推送或 CDN 缓存短暂回退导致的「无法更新 / 提示更新至更旧版本」死循环',
        '统一融合 v2.8.0 全 13 关扩充、量子弹射球/等离子旋刃机关 与 v2.7.4 极简赛博毛玻璃主菜单、扫光主按钮、悬浮 Dock 动效',
      ],
    },
    {
      version: '2.8.0',
      tag: 'LEVELS EXPANDED · BUMPERS & PLASMA SAWS',
      highlights: [
        '全部 13 个主线关卡小幅加长时长与挑战节奏（+19%～+26%），每关均新增趣味组合区段与前置检查点',
        '全新互动机关「量子弹射球」上线：撞击即高速弹飞并刷新空中重力反转与二段跳，串联流畅空中连跳',
        '全新节奏障碍「等离子旋刃 / 轨道锯轮」上线：定点旋转与圆轨巡航交错布局，Boss 关外环与竞技场同步升级',
      ],
    },
    {
      version: '2.7.4',
      tag: 'MAIN MENU MICRO-INTERACTIONS POLISH',
      highlights: [
        '主菜单细节与微动效升级：「开始探索」主按钮新增 4.6s 周期性斜向柔光扫光动画；底部 Dock 悬停新增缓动上浮与微光提亮交互',
        '优化右下角战绩卡片：移除累计最高分下方冗余进度条改为极细装饰底线；实时推送默认文案升级为正式版本公告',
      ],
    },
    {
      version: '2.7.3',
      tag: 'MINIMAL CYBER MAIN MENU REDESIGN',
      highlights: [
        '主菜单极简科幻 UI/UX 全面重构：移除顶部冗余公告弹窗、精简左侧为「开始探索」主按钮 + 2×2 半透明毛玻璃模式网格',
        '次要系统（机库/任务通行证/创意工坊/好友PK/排行榜/荣誉勋章）优雅迁移至底部居中悬浮毛玻璃 Dock 导航栏，设置与说明改为右上角圆形纯图标',
        '右下角战绩概览新增青紫微光进度条，右侧主视觉新增柔和青紫径向光晕、放大呼吸悬浮机器人、4 层异速反旋虚线轨道与漂浮几何数据微粒',
      ],
    },
    {
      version: '2.7.2',
      tag: 'AUTO-UNLOCK NEXT LEVEL FIX',
      highlights: [
        '修复前一关已通关后新增章节下一关未自动解锁的问题：任意关卡存在通关记录即自动解锁后一关（老存档通关第 10 关直接解锁第 11 关，并自动同步云端进度）',
      ],
    },
    {
      version: '2.7.1',
      tag: 'HOT-UPDATE CACHE FIX',
      highlights: [
        '彻底修复点击「立即更新」仍显示旧版本的问题：点击更新时自动清空全部 Cache Storage、注销旧 Service Worker 并绕过 10 分钟 HTTP 强缓存',
        '所有 JS / CSS 静态资源自动附加版本号查询戳（?v=x.y.z），HTML 导航改为网络优先，从此每次热更新 100% 秒切最新版',
      ],
    },
    {
      version: '2.7.0',
      tag: 'SEASON 1 · MISSIONS · HIDDEN MODELS · TRAILS',
      highlights: [
        '全新「🎯 每日战术任务」与免费第一赛季通行证「零界奇点」（Lv.1 → Lv.12）：每日 3 项确定性悬赏，通关主线/工坊/联机自动累积经验升级',
        '新增 2 款可解锁隐藏角色模型：「CHRONO-X · 时空旅者」（专属模组：⏳ 时空稳控，2.2x 土狼时间+高敏空控）与「AEGIS-MINI · 迷你核心机」（专属模组：🧲 量子磁吸，自动吸附周围晶体）',
        '新增 4 种动态移动拖尾特效（🌈 棱镜虹光 / ⚡ 量子雷弧 / ✿ 量子樱流 / ✦ 黄金星尘），角色机库支持实时预览与云端存档同步',
        '桌面独立单文件 EXE 与离线分享包同步重构升级至 v2.7.0',
      ],
    },
    {
      version: '2.6.1',
      tag: 'SPLIT MOBILE / DESKTOP CHANNELS',
      highlights: [
        '手机端与电脑端更新彻底分离：两端各自独立校验版本号、接收定向热更新与分端实时公告，互不打扰',
        '支持命令行 --target=mobile / desktop / all 定向发版，及管理员控制台按端推送公告与热更提醒',
      ],
    },
    {
      version: '2.6.0',
      tag: 'CHAPTER 4 · PHASE RIFT (LV 11-13)',
      highlights: [
        '全新第四章「相位裂隙」第 11–13 关正式开放，迎战 4 节点相位终极 Boss「SINGULARITY-Ω」',
        '全新标志性机关「青(▼)/紫(▲)重力相位同步块」：反转重力瞬间交替虚实转换，并具备防卡墙延迟实体保护',
        '创意工坊编辑器同步开放「青相位 X」与「紫相位 Z」新画笔，新增 2 枚第四章探索成就',
      ],
    },
    {
      version: '2.5.1',
      tag: 'MOBILE PERFORMANCE & DISPLAY FIX',
      highlights: [
        '手机端深度性能提速：自动限制高屏 DPR(<=1.25)、离屏缓存霓虹辉光贴图、弹窗打开时自动停绘后台画布、粒子降载，帧率飙升且不发烫',
        '彻底修复手机端界面显示慢、按钮/弹窗被裁切或画面消失：移除移动端磨砂模糊合成层、隐藏态脱离渲染树释放 GPU 显存，并全面恢复顺滑滚动',
        '修复手机竖屏游玩时 HUD 右侧重开/暂停按钮溢出问题，重构 PWA 秒开缓存策略（Stale-While-Revalidate + 超时保护）',
      ],
    },
    {
      version: '2.5.0',
      tag: 'PURGE ROYALE & LIVE EMOTES',
      highlights: [
        '实时联机房新增「☠ 净化光墙大逃杀」模式：步步紧逼的死亡光墙 + 吃满 3 晶体按 E 发射全房强制引力干扰波',
        '联机同屏新增快捷表情气泡（1🔥冲啊 / 2⚡极限 / 3😱翻车 / 4👑承让），开黑互动氛围拉满',
      ],
    },
    {
      version: '2.4.1',
      tag: 'MOBILE PERFORMANCE & DISPLAY FIX',
      highlights: [
        '手机端深度性能提速：自动限制高屏 DPR、离屏缓存霓虹辉光贴图、弹窗打开时自动停绘后台画布，帧率飙升且不发烫',
        '彻底修复手机端界面显示慢、按钮/弹窗被裁切或画面消失：移除常驻 GPU 磨砂层、释放 13 个闲置合成层并全面恢复手指顺滑滚动',
        '重构 PWA 缓存策略（Stale-While-Revalidate + 超时保护）与竖屏/横屏安全区排版，弱网也能瞬间秒开',
      ],
    },
    {
      version: '2.4.0',
      tag: 'WORLD RECORD GHOST & CYBER POSTER',
      highlights: [
        '全服世界纪录金色幽灵（WR Ghost）上线：破主线或工坊最速自动上云，全服玩家同屏挑战金色皇冠残影',
        '通关结算新增「📸 生成战绩海报」：纯离线合成 1080P 高清赛博战绩卡片（含角色立绘、段位与工坊地形图），一键保存或复制发群',
        '通关结算新增「🎬 高光回放」：支持 0.5x 慢放 / 1x 原速 / 2x 快进重温刚才的丝滑走位',
      ],
    },
    {
      version: '2.3.1',
      tag: 'UI MODAL FIX',
      highlights: [
        '修复「实时更新与新推送中心」弹窗点击右上角 × 无法退出的问题',
        '所有主菜单二级弹窗新增点击遮罩空白处关闭与按 ESC 快捷关闭支持',
      ],
    },
    {
      version: '2.3.0',
      tag: 'EXPLORER TIERS & OMEGA RELEASE',
      highlights: [
        '全新 6 阶全服段位徽章体系（青铜探索者 → 零界架构师），主菜单、好友榜与实时联机头顶名牌全同步展示',
        '桌面独立单文件 EXE 与离线分享包同步更新至 v2.3.0，断网也可畅玩最新全部特性',
        '后台运维驾驶舱升级 2.0：支持 7 日活跃/注册趋势图与玩家全量档案详情抽屉',
      ],
    },
    {
      version: '2.2.0',
      tag: 'CONTROLS & VISUALS 2.0',
      highlights: [
        '设置面板新增全键盘自定义改键（左/右/跳/反转重力/重开）并云端同步',
        '支持手机/平板虚拟按键大小、透明度调节与左右手布局互换',
        '新增远景科幻设施天际线视差、全息扫描光束与「标准流畅 / 高光效霓虹」画质切换',
      ],
    },
    {
      version: '2.1.1',
      tag: 'LIVE PUSH & AUTO UPDATE',
      highlights: [
        '主菜单实时显示新版本检测与云端新推送（支持毫秒级 Realtime 广播 + 25s 自动同步）',
        '检测到新版时主菜单直接弹出「立即热更新」按钮，点击秒切最新版',
        '新增「更新与推送中心」弹窗及创意工坊新图 NEW 实时红点提醒',
      ],
    },
    {
      version: '2.1.0',
      tag: 'WORKSHOP 2.0 + LIVE RACE',
      highlights: [
        '创意工坊 2.0：卡片微缩地形预览、官方精选标识、一键复制二创',
        '地图编辑器新增虫洞(W)、脉冲激光(T)、反重力场(V)、撤销重做与右键擦除',
        '实时同屏竞速房现已支持直接选用全服创意工坊地图开赛',
      ],
    },
    {
      version: '2.0.1',
      tag: 'CAMERA SMOOTH',
      highlights: ['优化左右换向镜头：死区 + 阻尼前瞻，彻底消除急转晃动'],
    },
    {
      version: '2.0.0',
      tag: 'OMEGA CHAPTER 3',
      highlights: ['新增第 9 关引力潮汐、第 10 关零界核心 Boss 战与全服创意工坊'],
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);

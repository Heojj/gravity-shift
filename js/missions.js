(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  const XP_PER_LEVEL = 150;
  const MAX_LEVEL = 20;

  const SEASON_META = {
    id: 'S2_SUPERNOVA',
    name: '第二赛季 · 超新星纪元',
    subtitle: 'FREE SEASON PASS 02 // 完整继承 S1 全部奖励，冲刺 Lv.20 解锁新机甲「超新星行者 SOLARIS-V」与日冕外观',
  };

  // Pool of Daily Tactical Missions (3 distinct missions are picked deterministically each day)
  const MISSION_POOL = [
    {
      id: 'flip_25',
      metric: 'flips',
      mode: 'sum',
      icon: '⇅',
      title: '引力调频',
      desc: '累计启动引力反转 25 次',
      target: 25,
      xp: 120,
    },
    {
      id: 'crystal_15',
      metric: 'crystals',
      mode: 'sum',
      icon: '◈',
      title: '晶体采样',
      desc: '累计收集 15 枚能量晶体',
      target: 15,
      xp: 120,
    },
    {
      id: 'clear_2',
      metric: 'clears',
      mode: 'sum',
      icon: '▶',
      title: '突破防线',
      desc: '完成任意 2 局关卡（主线 / 工坊 / 联机）',
      target: 2,
      xp: 150,
    },
    {
      id: 'flawless_1',
      metric: 'flawless',
      mode: 'sum',
      icon: '✦',
      title: '零损特工',
      desc: '以 0 死亡成绩通关任意 1 张关卡',
      target: 1,
      xp: 180,
    },
    {
      id: 'workshop_1',
      metric: 'workshop',
      mode: 'sum',
      icon: '⚒',
      title: '创意探索者',
      desc: '在创意工坊游玩并通关 1 张地图',
      target: 1,
      xp: 150,
    },
    {
      id: 'endless_50',
      metric: 'endless_meters',
      mode: 'max',
      icon: '∞',
      title: '深空突进',
      desc: '在无尽奔袭或每日挑战单局突破 50 米',
      target: 50,
      xp: 160,
    },
  ];

  // v3.3.0 Weekly Tactical Operations Pool (3 distinct high-XP missions picked deterministically each ISO week)
  const WEEKLY_MISSION_POOL = [
    {
      id: 'wk_clears_6',
      metric: 'clears',
      mode: 'sum',
      icon: '🚀',
      title: '星际远征',
      desc: '本周累计通关任意 6 局关卡（主线 / 工坊 / 联机）',
      target: 6,
      xp: 320,
    },
    {
      id: 'wk_crystals_60',
      metric: 'crystals',
      mode: 'sum',
      icon: '◈',
      title: '高能晶核采集',
      desc: '本周累计收集 60 枚能量晶体',
      target: 60,
      xp: 300,
    },
    {
      id: 'wk_flips_120',
      metric: 'flips',
      mode: 'sum',
      icon: '⇅',
      title: '引力共振专家',
      desc: '本周累计触发引力反转 120 次',
      target: 120,
      xp: 300,
    },
    {
      id: 'wk_mutator_2',
      metric: 'mutator_clears',
      mode: 'sum',
      icon: '⚡',
      title: '硬核变异试炼',
      desc: '开启至少 1 项硬核变异因子并通关 2 局关卡',
      target: 2,
      xp: 360,
    },
    {
      id: 'wk_boss_rush_1',
      metric: 'boss_rush',
      mode: 'sum',
      icon: '👑',
      title: '三核终结令',
      desc: '本周完成 1 次三连 Boss Rush 讨伐挑战',
      target: 1,
      xp: 400,
    },
    {
      id: 'wk_endless_100',
      metric: 'endless_meters',
      mode: 'max',
      icon: '∞',
      title: '超新星深空突围',
      desc: '本周在无尽奔袭或每日挑战单局突破 100 米',
      target: 100,
      xp: 340,
    },
  ];

  // v3.1.0 7-Day Daily Check-In Supply Box (Day 7 permanently unlocks Nebula Void paint!)
  const CHECKIN_REWARDS = [
    { day: 1, icon: '⚡', label: '新兵补给', xp: 80 },
    { day: 2, icon: '◈', label: '晶体补给', xp: 100 },
    { day: 3, icon: '✦', label: '跃迁补给', xp: 120 },
    { day: 4, icon: '❖', label: '量子补给', xp: 140 },
    { day: 5, icon: '🔥', label: '脉冲补给', xp: 160 },
    { day: 6, icon: '👑', label: '奇点补给', xp: 180 },
    { day: 7, icon: '🌌', label: '深空星云涂装', xp: 250, unlockPaint: 'nebula_void' },
  ];

  // Free Season Pass Milestones (Lv.1 -> Lv.12)
  const SEASON_REWARDS = [
    { level: 1, kind: 'title', icon: '✦', label: '赛季启程', detail: '免费通行证激活 · 全程零付费' },
    { level: 2, kind: 'trail', refId: 'prism_rainbow', icon: '🌈', label: '拖尾 · 棱镜虹光', detail: '动态赛博七彩渐变光带残影' },
    { level: 3, kind: 'title', icon: '⚡', label: '称号 · 相位潜行者', detail: '赛季进程 25% 达成里程碑' },
    { level: 4, kind: 'trail', refId: 'quantum_lightning', icon: '⚡', label: '拖尾 · 量子雷弧', detail: '移动轨迹跳跃高能闪电折线' },
    { level: 5, kind: 'character', refId: 'chrono', icon: '⏳', label: '隐藏角色 · 时空旅者', detail: 'CHRONO-X 解锁（专属模组：时空稳控）' },
    { level: 6, kind: 'title', icon: '◈', label: '称号 · 奇点猎手', detail: '赛季进程 50% 半程里程碑' },
    { level: 7, kind: 'trail', refId: 'sakura_stream', icon: '✿', label: '拖尾 · 量子樱流', detail: '全息霓虹樱花瓣旋转飘散尾迹' },
    { level: 8, kind: 'title', icon: '❖', label: '称号 · 维度织者', detail: '高阶探索者进阶荣耀' },
    { level: 9, kind: 'trail', refId: 'golden_stardust', icon: '✦', label: '拖尾 · 黄金星尘', detail: '闪烁星芒与流金彗尾高光残影' },
    { level: 10, kind: 'character', refId: 'aegis_mini', icon: '🧲', label: '隐藏角色 · 迷你核心机', detail: 'AEGIS-MINI 解锁（专属模组：量子磁吸）' },
    { level: 11, kind: 'title', icon: 'Ω', label: '称号 · 零界超越者', detail: '巅峰探索者终阶印记' },
    { level: 12, kind: 'title', icon: '👑', label: 'S1 荣耀 · 零界大师', detail: '完成 S1 全部 12 级经典里程碑' },
    // v3.3.0 Season 2: Supernova Era (Lv.13 -> Lv.20)
    { level: 13, kind: 'paint', refId: 'abyssal_frost', icon: '❄️', label: '涂装 · 深渊冰核', detail: '霜蓝与极光冰紫双极反重力限定涂装' },
    { level: 14, kind: 'title', icon: '🌟', label: '称号 · 日冕先锋', detail: '第二赛季高阶航道开启印记' },
    { level: 15, kind: 'trail', refId: 'cyber_matrix', icon: '▓', label: '拖尾 · 矩阵代码流', detail: '霓虹赛博码块与量子扫描数据残影' },
    { level: 16, kind: 'flipfx', refId: 'supernova_ring', icon: '☀', label: '反转特效 · 超新星冲击波', detail: '双层金红日冕光环与高能星芒爆发' },
    { level: 17, kind: 'paint', refId: 'supernova_flare', icon: '🔥', label: '涂装 · 超新星耀斑', detail: '炽阳流金与深红日冕双极限定涂装' },
    { level: 18, kind: 'trail', refId: 'solar_corona', icon: '☀', label: '拖尾 · 日冕焰流', detail: '炽热等离子星环与金色耀斑拖尾' },
    { level: 19, kind: 'character', refId: 'solaris', icon: '☀', label: '隐藏机甲 · 超新星行者', detail: 'SOLARIS-V 解锁（专属模组：炽阳推进）' },
    { level: 20, kind: 'title', icon: '👑', label: '满级荣耀 · S2 超新星主宰', detail: '完成第二赛季全部 20 级通行证终极试炼' },
  ];

  function getWeekKey(weekOrDateOverride) {
    if (typeof weekOrDateOverride === 'string' && /^\d{4}-W\d{2}$/.test(weekOrDateOverride)) {
      return weekOrDateOverride;
    }
    if (GS.WeeklyWorkshop && typeof GS.WeeklyWorkshop.getCurrentWeekKey === 'function') {
      return GS.WeeklyWorkshop.getCurrentWeekKey(weekOrDateOverride);
    }
    const base = weekOrDateOverride ? new Date(weekOrDateOverride) : new Date();
    const utc = new Date(Date.UTC(base.getFullYear(), base.getMonth(), base.getDate()));
    const dayNum = utc.getUTCDay() || 7;
    utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
    return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
  }

  function getWeeklyMissions(weekOverride) {
    const key = getWeekKey(weekOverride);
    const rng =
      GS.Social && typeof GS.Social.createSeededRng === 'function'
        ? GS.Social.createSeededRng('GS_WEEKLY_OPS_V33_' + key)
        : Math.random;
    const pool = WEEKLY_MISSION_POOL.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    return pool.slice(0, 3);
  }

  function getTodayKey(dateOverride) {
    if (dateOverride) return String(dateOverride);
    if (GS.Social && typeof GS.Social.getTodayDateKey === 'function') {
      return GS.Social.getTodayDateKey();
    }
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getDailyMissions(dateKey) {
    const key = getTodayKey(dateKey);
    const rng =
      GS.Social && typeof GS.Social.createSeededRng === 'function'
        ? GS.Social.createSeededRng('GS_DAILY_MISSIONS_V27_' + key)
        : Math.random;
    const pool = MISSION_POOL.slice();
    // Fisher-Yates deterministic shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    return pool.slice(0, 3);
  }

  function getSeasonProgress(totalXp) {
    const xp = Math.max(0, Math.floor(Number(totalXp) || 0));
    const maxXp = (MAX_LEVEL - 1) * XP_PER_LEVEL;
    const rawLevel = Math.floor(xp / XP_PER_LEVEL) + 1;
    const level = Math.min(MAX_LEVEL, Math.max(1, rawLevel));
    const isMax = level >= MAX_LEVEL;
    const levelXp = isMax ? XP_PER_LEVEL : xp - (level - 1) * XP_PER_LEVEL;
    const pct = isMax ? 100 : Math.min(100, Math.round((levelXp / XP_PER_LEVEL) * 100));
    return {
      level,
      maxLevel: MAX_LEVEL,
      xp,
      maxXp,
      levelXp,
      nextLevelXp: XP_PER_LEVEL,
      pct,
      isMax,
    };
  }

  function getClaimableCount(seasonState, dateKey, checkInState, weekKey) {
    const key = getTodayKey(dateKey);
    const wk = getWeekKey(weekKey || dateKey);
    const st = seasonState || {};
    const sameDay = st.dailyDate === key;
    const prog = sameDay && st.dailyProgress ? st.dailyProgress : {};
    const claimed = sameDay && st.dailyClaimed ? st.dailyClaimed : {};
    const missions = getDailyMissions(key);
    let count = 0;
    for (const m of missions) {
      const cur = Number(prog[m.metric]) || 0;
      if (cur >= m.target && !claimed[m.id]) count++;
    }
    const sameWeek = st.weeklyKey === wk;
    const wProg = sameWeek && st.weeklyProgress ? st.weeklyProgress : {};
    const wClaimed = sameWeek && st.weeklyClaimed ? st.weeklyClaimed : {};
    const weeklyMissions = getWeeklyMissions(wk);
    for (const wm of weeklyMissions) {
      const cur = Number(wProg[wm.metric]) || 0;
      if (cur >= wm.target && !wClaimed[wm.id]) count++;
    }
    if (checkInState && checkInState.lastClaimDate !== key) {
      count++;
    }
    return count;
  }

  GS.Missions = {
    XP_PER_LEVEL,
    MAX_LEVEL,
    SEASON_META,
    MISSION_POOL,
    WEEKLY_MISSION_POOL,
    CHECKIN_REWARDS,
    SEASON_REWARDS,
    getTodayKey,
    getWeekKey,
    getDailyMissions,
    getWeeklyMissions,
    getSeasonProgress,
    getClaimableCount,
  };
})(typeof window !== 'undefined' ? window : globalThis);

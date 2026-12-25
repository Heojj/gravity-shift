(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  const XP_PER_LEVEL = 150;
  const MAX_LEVEL = 12;

  const SEASON_META = {
    id: 'S1_ZERO_SINGULARITY',
    name: '第一赛季 · 零界奇点',
    subtitle: 'FREE SEASON PASS // 完成每日战术任务与各类关卡自动积累赛季经验',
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
    { level: 12, kind: 'title', icon: '👑', label: '满级荣耀 · S1 大师', detail: '完成第一赛季全部 12 级通行证挑战' },
  ];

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

  function getClaimableCount(seasonState, dateKey, checkInState) {
    const key = getTodayKey(dateKey);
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
    CHECKIN_REWARDS,
    SEASON_REWARDS,
    getTodayKey,
    getDailyMissions,
    getSeasonProgress,
    getClaimableCount,
  };
})(typeof window !== 'undefined' ? window : globalThis);

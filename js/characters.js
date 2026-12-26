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
      perk: {
        id: 'shield',
        name: '应急护盾',
        badge: '🛡 应急护盾',
        desc: '每次复活获得 1 次陷阱免死护盾（抵消激光/无人机致命撞击并短暂无敌）。',
      },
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
      perk: {
        id: 'speed',
        name: '暗影疾行',
        badge: '⚡ 暗影疾行',
        desc: '水平极速提升 +11%，起步与转身急停加速度大幅增强。',
      },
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
      perk: {
        id: 'glide',
        name: '光翼滑翔',
        badge: '✦ 光翼滑翔',
        desc: '滞空下落时按住跳跃键展开光翼缓降，精准落点极其稳定。',
      },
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
      perk: {
        id: 'double_jump',
        name: '灵动二段跳',
        badge: '▲▲ 二段跳',
        desc: '离地后额外拥有 1 次空中二段跳，探索隐藏数据核心更轻松。',
      },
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
      perk: {
        id: 'anchor',
        name: '重甲稳态',
        badge: '◆ 重甲稳态',
        desc: '碎裂平台塌陷延迟延长 85%，并免疫低重力场漂移影响。',
      },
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
      perk: {
        id: 'double_flip',
        name: '双重极性',
        badge: '⇅×2 双重极性',
        desc: '空中引力反转充能上限提升至 2 次，立体地形自由穿行。',
      },
    },
    {
      id: 'chrono',
      code: 'CHRONO-X',
      name: '时空旅者',
      tag: '赛季隐藏机型',
      desc: '深蓝时序披风与悬空黄金沙漏量子环，擅长高精度滞空轨迹修正。',
      accentNormal: '#38bdf8',
      accentInvert: '#fbbf24',
      trailNormal: '#60a5fa',
      trailInvert: '#fbbf24',
      unlockText: '赛季通行证 Lv.5 或 主线通关 ≥ 6 关',
      isUnlocked: (st) => (st.seasonLevel || 1) >= 5 || (st.clearedLevels || 0) >= 6,
      perk: {
        id: 'chrono_control',
        name: '时空稳控',
        badge: '⏳ 时空稳控',
        desc: '离地土狼时间延长至 2.2 倍，空中水平变向微调灵敏度提升 +45%。',
      },
    },
    {
      id: 'aegis_mini',
      code: 'AEGIS-MINI',
      name: '迷你核心机',
      tag: 'Boss 隐藏机型',
      desc: '由中控 AI 核心微缩重构的三瓣悬浮机甲，搭载黄金多面晶核与磁吸力场。',
      accentNormal: '#fbbf24',
      accentInvert: '#f43f5e',
      trailNormal: '#fde047',
      trailInvert: '#fb7185',
      unlockText: '赛季通行证 Lv.10 或 击败第 10 关 Boss（通关 ≥ 10 关）',
      isUnlocked: (st) => (st.seasonLevel || 1) >= 10 || (st.clearedLevels || 0) >= 10,
      perk: {
        id: 'magnet',
        name: '量子磁吸',
        badge: '🧲 量子磁吸',
        desc: '自动产生量子吸引场，将周围 125px 内的能量晶体高速磁吸收入囊中。',
      },
    },
    {
      id: 'solaris',
      code: 'SOLARIS-V',
      name: '超新星行者',
      tag: 'S2 炽阳突进型',
      desc: '搭载双层日冕光环与矢量炽阳推进器的 S2 巅峰机甲，每一次引力反转皆化作破空流光。',
      accentNormal: '#fb923c',
      accentInvert: '#f43f5e',
      trailNormal: '#fde047',
      trailInvert: '#fb7185',
      unlockText: '第二赛季 Lv.19 或 主线 16 关全通 或 完成 1 次 Boss Rush',
      isUnlocked: (st) => (st.seasonLevel || 1) >= 19 || (st.clearedLevels || 0) >= 16 || (st.bossRushClears || 0) >= 1,
      perk: {
        id: 'solar_surge',
        name: '炽阳推进',
        badge: '☀ 炽阳推进',
        desc: '每次发动引力反转瞬间朝当前方向爆发高能水平推进冲刺，大幅强化空中拉扯与竞速节奏。',
      },
    },
  ];

  // Unlockable Paint Schemes (work across all 6 character models!)
  const PAINTS = [
    {
      id: 'default',
      name: '原厂涂装',
      swatch: ['#00e5ff', '#a855f7'],
      unlockText: '默认已解锁',
      isUnlocked: () => true,
    },
    {
      id: 'cyber_gold',
      name: '赛博流金',
      swatch: ['#fbbf24', '#f59e0b'],
      accentNormal: '#fbbf24',
      accentInvert: '#fb7185',
      trailNormal: '#fde047',
      trailInvert: '#fb7185',
      unlockText: '收集 ≥ 1 枚隐藏数据核心 或 任意关 S 评级',
      isUnlocked: (st) => st.relics >= 1 || st.sRanks >= 1,
    },
    {
      id: 'crimson_overdrive',
      name: '深空猩红',
      swatch: ['#ff2a6d', '#fb923c'],
      accentNormal: '#ff2a6d',
      accentInvert: '#fb923c',
      trailNormal: '#fb7185',
      trailInvert: '#fdba74',
      unlockText: '通关 ≥ 2 个区域 或 赢得 1 场好友 PK',
      isUnlocked: (st) => st.clearedLevels >= 2 || st.pkWins >= 1,
    },
    {
      id: 'aurora_prism',
      name: '极光全息',
      swatch: ['#2dd4bf', '#e879f9'],
      accentNormal: '#2dd4bf',
      accentInvert: '#e879f9',
      trailNormal: '#5eead4',
      trailInvert: '#f0abfc',
      unlockText: '解锁 ≥ 3 枚荣誉勋章',
      isUnlocked: (st) => st.achievements >= 3,
    },
    {
      id: 'emerald_matrix',
      name: '矩阵翠绿',
      swatch: ['#34d399', '#38bdf8'],
      accentNormal: '#34d399',
      accentInvert: '#38bdf8',
      trailNormal: '#6ee7b7',
      trailInvert: '#7dd3fc',
      unlockText: '无尽奔袭 ≥ 50m 或 通关 ≥ 5 关',
      isUnlocked: (st) => st.endlessMeters >= 50 || st.clearedLevels >= 5,
    },
    {
      id: 'void_omega',
      name: '奇点终焉',
      swatch: ['#ffffff', '#a855f7'],
      accentNormal: '#f8fafc',
      accentInvert: '#c084fc',
      trailNormal: '#e2e8f0',
      trailInvert: '#a855f7',
      unlockText: '全 8 关通关 或 收集 ≥ 5 枚核心 或 ≥ 8 枚勋章',
      isUnlocked: (st) => st.clearedLevels >= 8 || st.relics >= 5 || st.achievements >= 8,
    },
    {
      id: 'solar_champion',
      name: '周赛耀金',
      swatch: ['#fde047', '#38bdf8'],
      accentNormal: '#facc15',
      accentInvert: '#38bdf8',
      trailNormal: '#fef08a',
      trailInvert: '#7dd3fc',
      unlockText: '完成任意 1 次「每周工坊挑战赛」通关即可永久解锁',
      isUnlocked: (st) => (st.weeklyWorkshopClears || 0) >= 1,
    },
    {
      id: 'pioneer_cyan',
      name: '星穹先驱',
      swatch: ['#38bdf8', '#fde047'],
      accentNormal: '#38bdf8',
      accentInvert: '#facc15',
      trailNormal: '#7dd3fc',
      trailInvert: '#fef08a',
      unlockText: '注册/登录云端探索者账号即可免费永久解锁',
      isUnlocked: (st) => Boolean(st && st.hasAccount),
    },
    {
      id: 'nebula_void',
      name: '深空星云',
      swatch: ['#818cf8', '#f472b6'],
      accentNormal: '#818cf8',
      accentInvert: '#f472b6',
      trailNormal: '#a5b4fc',
      trailInvert: '#f9a8d4',
      unlockText: '累计完成 7 日每日签到即可免费永久解锁',
      isUnlocked: (st) => (st.checkInTotal || 0) >= 7,
    },
    {
      id: 'abyssal_frost',
      name: '深渊冰核',
      swatch: ['#38bdf8', '#c084fc'],
      accentNormal: '#38bdf8',
      accentInvert: '#c084fc',
      trailNormal: '#bae6fd',
      trailInvert: '#e9d5ff',
      unlockText: '第二赛季 Lv.13 或 收集 ≥ 8 枚隐藏数据核心',
      isUnlocked: (st) => (st.seasonLevel || 1) >= 13 || (st.relics || 0) >= 8,
    },
    {
      id: 'supernova_flare',
      name: '超新星耀斑',
      swatch: ['#fb923c', '#f43f5e'],
      accentNormal: '#fb923c',
      accentInvert: '#f43f5e',
      trailNormal: '#fde047',
      trailInvert: '#fb7185',
      unlockText: '第二赛季 Lv.17 或 完成 1 次三连 Boss Rush',
      isUnlocked: (st) => (st.seasonLevel || 1) >= 17 || (st.bossRushClears || 0) >= 1,
    },
    {
      id: 'squad_vanguard',
      name: '星舰战队辉光',
      swatch: ['#38bdf8', '#fbbf24'],
      accentNormal: '#38bdf8',
      accentInvert: '#fbbf24',
      trailNormal: '#7dd3fc',
      trailInvert: '#fde047',
      unlockText: '创建或加入任意「星际战队」即可免费永久解锁',
      isUnlocked: (st) => Boolean(st.joinedSquad) || (st.squadPoints || 0) >= 1,
    },
  ];

  // Unlockable Gravity-Flip Particle VFX Styles
  const FLIP_FX = [
    {
      id: 'classic',
      name: '经典极性环',
      icon: '◎',
      unlockText: '默认已解锁',
      isUnlocked: () => true,
    },
    {
      id: 'prism_shards',
      name: '棱镜碎片',
      icon: '◈',
      unlockText: '解锁 ≥ 1 枚荣誉勋章',
      isUnlocked: (st) => st.achievements >= 1,
    },
    {
      id: 'nova_vortex',
      name: '双环超新星',
      icon: '✺',
      unlockText: '收集 ≥ 2 枚数据核心 或 通关 ≥ 3 关',
      isUnlocked: (st) => st.relics >= 2 || st.clearedLevels >= 3,
    },
    {
      id: 'plasma_bolt',
      name: '量子电弧',
      icon: '⚡',
      unlockText: '无尽奔袭 ≥ 50m 或 PK 胜场 ≥ 1',
      isUnlocked: (st) => st.endlessMeters >= 50 || st.pkWins >= 1,
    },
    {
      id: 'cherry_quantum',
      name: '星樱粒子',
      icon: '✿',
      unlockText: '收集 ≥ 4 枚数据核心 或 ≥ 6 枚勋章',
      isUnlocked: (st) => st.relics >= 4 || st.achievements >= 6,
    },
    {
      id: 'supernova_ring',
      name: '超新星冲击波',
      icon: '☀',
      unlockText: '第二赛季 Lv.16 或 获得 ≥ 6 个 S 评级',
      isUnlocked: (st) => (st.seasonLevel || 1) >= 16 || (st.sRanks || 0) >= 6,
    },
  ];

  // Unlockable Dynamic Movement Trails (v2.7 Season Pass + Mastery)
  const TRAILS = [
    {
      id: 'default',
      name: '经典残影',
      icon: '░',
      swatch: ['#00e5ff', '#a855f7'],
      unlockText: '默认已解锁',
      isUnlocked: () => true,
    },
    {
      id: 'prism_rainbow',
      name: '棱镜虹光',
      icon: '🌈',
      swatch: ['#22d3ee', '#f472b6'],
      unlockText: '赛季通行证 Lv.2 或 解锁 ≥ 2 枚勋章',
      isUnlocked: (st) => (st.seasonLevel || 1) >= 2 || (st.achievements || 0) >= 2,
    },
    {
      id: 'quantum_lightning',
      name: '量子雷弧',
      icon: '⚡',
      swatch: ['#38bdf8', '#fde047'],
      unlockText: '赛季通行证 Lv.4 或 收集 ≥ 3 枚数据核心',
      isUnlocked: (st) => (st.seasonLevel || 1) >= 4 || (st.relics || 0) >= 3,
    },
    {
      id: 'sakura_stream',
      name: '量子樱流',
      icon: '✿',
      swatch: ['#f472b6', '#c084fc'],
      unlockText: '赛季通行证 Lv.7 或 主线通关 ≥ 5 关',
      isUnlocked: (st) => (st.seasonLevel || 1) >= 7 || (st.clearedLevels || 0) >= 5,
    },
    {
      id: 'golden_stardust',
      name: '黄金星尘',
      icon: '✦',
      swatch: ['#fbbf24', '#fef08a'],
      unlockText: '赛季通行证 Lv.9 或 获得 ≥ 3 个 S 评级',
      isUnlocked: (st) => (st.seasonLevel || 1) >= 9 || (st.sRanks || 0) >= 3,
    },
    {
      id: 'quantum_starlink',
      name: '量子星链',
      icon: '✧',
      swatch: ['#38bdf8', '#c084fc'],
      unlockText: '通过邀请链接结伴 ≥ 1 位好友 或 拥有 ≥ 2 位好友永久解锁',
      isUnlocked: (st) => (st.referralCount || 0) >= 1 || (st.friendsCount || 0) >= 2,
    },
    {
      id: 'cyber_matrix',
      name: '矩阵代码流',
      icon: '▓',
      swatch: ['#34d399', '#22d3ee'],
      unlockText: '第二赛季 Lv.15 或 主线通关 ≥ 11 关',
      isUnlocked: (st) => (st.seasonLevel || 1) >= 15 || (st.clearedLevels || 0) >= 11,
    },
    {
      id: 'solar_corona',
      name: '日冕焰流',
      icon: '☀',
      swatch: ['#fb923c', '#fde047'],
      unlockText: '第二赛季 Lv.18 或 完成 1 次三连 Boss Rush',
      isUnlocked: (st) => (st.seasonLevel || 1) >= 18 || (st.bossRushClears || 0) >= 1,
    },
    {
      id: 'coop_link',
      name: '双核共鸣带',
      icon: '🤝',
      swatch: ['#34d399', '#fde047'],
      unlockText: '完成 1 局实时联机「双核共鸣协作」或拥有 ≥ 1 位好友永久解锁',
      isUnlocked: (st) => (st.coopClears || 0) >= 1 || (st.friendsCount || 0) >= 1,
    },
    {
      id: 'starfleet_banner',
      name: '星舰旗舰光带',
      icon: '🛡',
      swatch: ['#fbbf24', '#38bdf8'],
      unlockText: '在「星际战队周度锦标赛」累计贡献 ≥ 300 积分即可永久解锁',
      isUnlocked: (st) => (st.squadPoints || 0) >= 300,
    },
  ];

  function getCharacterById(id) {
    return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
  }

  function isCharacterUnlocked(charDef, st) {
    if (!charDef || typeof charDef.isUnlocked !== 'function') return true;
    return Boolean(charDef.isUnlocked(st || {}));
  }

  function getPaintById(id) {
    return PAINTS.find((p) => p.id === id) || PAINTS[0];
  }

  function getFlipFxById(id) {
    return FLIP_FX.find((f) => f.id === id) || FLIP_FX[0];
  }

  function getTrailById(id) {
    return TRAILS.find((t) => t.id === id) || TRAILS[0];
  }

  function computeUnlockStats(storage, account) {
    const levels = storage && storage.data && storage.data.levels ? storage.data.levels : {};
    let clearedLevels = 0;
    let sRanks = 0;
    for (const k of Object.keys(levels)) {
      clearedLevels++;
      if (levels[k] && levels[k].bestRank === 'S') sRanks++;
    }
    const relics = storage ? storage.getTotalRelics() : 0;
    const achievements = storage ? Object.keys(storage.getAchievements()).length : 0;
    const endlessMeters = storage ? (storage.getEndlessStats().bestMeters || 0) : 0;
    const seasonXp =
      storage && typeof storage.getSeasonState === 'function' ? Number(storage.getSeasonState().xp) || 0 : 0;
    const seasonLevel = GS.Missions ? GS.Missions.getSeasonProgress(seasonXp).level : 1;
    const weeklyWorkshopClears =
      storage && typeof storage.getWeeklyWorkshopStats === 'function'
        ? Number(storage.getWeeklyWorkshopStats().clears) || 0
        : 0;
    const bossRushClears =
      storage && typeof storage.getBossRushStats === 'function'
        ? Number(storage.getBossRushStats().clears) || 0
        : 0;
    const weeklyMissionsClaimed =
      storage && typeof storage.getSeasonState === 'function'
        ? Number(storage.getSeasonState().weeklyTotalClaimed) || 0
        : 0;
    const coopClears =
      storage && typeof storage.getCoopClears === 'function'
        ? Number(storage.getCoopClears()) || 0
        : 0;
    const joinedSquad = Boolean(
      (storage && typeof storage.hasJoinedSquad === 'function' && storage.hasJoinedSquad()) ||
        (account && typeof account.getMySquad === 'function' && account.getMySquad())
    );
    const squadPoints =
      storage && typeof storage.getSquadPointsContributed === 'function'
        ? Number(storage.getSquadPointsContributed()) || 0
        : 0;
    let pkWins = 0;
    let friendsCount = 0;
    if (account && account.getPkHistory) {
      pkWins = account.getPkHistory().filter((h) => h.outcome === 'WIN').length;
    }
    if (account && typeof account.getFriends === 'function') {
      friendsCount = account.getFriends().filter((f) => !f.isTrainer).length;
    }
    const checkInTotal =
      storage && typeof storage.getCheckInState === 'function'
        ? Number(storage.getCheckInState().totalCheckIns) || 0
        : 0;
    const referralCount =
      storage && typeof storage.getReferralState === 'function'
        ? Number(storage.getReferralState().referredCount) || (storage.getReferralState().invitedBy ? 1 : 0)
        : 0;
    const hasAccount = Boolean(
      account && typeof account.getCurrentUser === 'function' && account.getCurrentUser()
    );
    return {
      clearedLevels,
      sRanks,
      relics,
      achievements,
      endlessMeters,
      pkWins,
      friendsCount,
      seasonXp,
      seasonLevel,
      weeklyWorkshopClears,
      bossRushClears,
      weeklyMissionsClaimed,
      coopClears,
      joinedSquad,
      squadPoints,
      checkInTotal,
      referralCount,
      hasAccount,
    };
  }

  function getColors(charDef, gravityDir, paintId) {
    const isInv = gravityDir === -1;
    const paint = paintId && paintId !== 'default' ? getPaintById(paintId) : null;
    if (paint && paint.accentNormal) {
      return {
        accent: isInv ? paint.accentInvert : paint.accentNormal,
        trail: isInv ? paint.trailInvert : paint.trailNormal,
        isInv,
      };
    }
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
    // Twin translucent energy wings (flare extra wide while gliding!)
    const wingOpen = p.gliding
      ? 1.55 + Math.sin(time * 22) * 0.14
      : p.grounded
      ? 0.65 + Math.sin(time * 4) * 0.08
      : 1.15 + Math.sin(time * 14) * 0.12;
    ctx.save();
    ctx.fillStyle = accent;
    ctx.globalAlpha = p.gliding ? 0.48 : 0.28;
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

  function drawChrono(ctx, p, accent, coreReady, stride, time) {
    // Flowing temporal cloak behind body
    const flutter = Math.sin(time * 7) * 2.2;
    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, -5);
    ctx.quadraticCurveTo(-15, 2 + flutter, -13 - Math.abs(stride) * 0.4, 15 + flutter * 0.6);
    ctx.lineTo(-3, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Orbiting golden chronometer ring behind shoulders
    ctx.save();
    ctx.translate(-1, 0);
    ctx.rotate(time * 1.8);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Hourglass tick dots
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(14.5, 0, 2, 0, Math.PI * 2);
    ctx.arc(-14.5, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sleek cyber boots
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2.5, 7);
    ctx.lineTo(-4 - stride, 16);
    ctx.moveTo(2.5, 7);
    ctx.lineTo(4 + stride, 16);
    ctx.stroke();

    ctx.fillStyle = p.grounded ? '#fbbf24' : accent;
    ctx.fillRect(-6.5 - stride, 15, 5.5, 3);
    ctx.fillRect(1 + stride, 15, 5.5, 3);

    // Armored indigo torso with hourglass core
    ctx.fillStyle = '#0f172a';
    roundRect(ctx, -7.5, -5, 15, 13.5, 4);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Hourglass chest core
    ctx.fillStyle = coreReady ? '#fbbf24' : '#475569';
    ctx.beginPath();
    ctx.moveTo(-3.2, -2);
    ctx.lineTo(3.2, -2);
    ctx.lineTo(0, 2);
    ctx.lineTo(3.2, 6);
    ctx.lineTo(-3.2, 6);
    ctx.lineTo(0, 2);
    ctx.closePath();
    ctx.fill();

    // Hooded chrono helm
    ctx.fillStyle = '#1e293b';
    roundRect(ctx, -8.5, -18.5, 17, 13, 5.5);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Visor slit & dual temporal eyes
    ctx.fillStyle = '#020617';
    roundRect(ctx, -4.5, -15.5, 11.5, 7, 3);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-2, -13.5, 3, 2.8);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(3, -13.5, 3.2, 2.8);

    // Floating crystal crown node above hood
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(0, -24 + Math.sin(time * 5) * 1.2);
    ctx.lineTo(3.5, -20.5 + Math.sin(time * 5) * 1.2);
    ctx.lineTo(0, -18.5 + Math.sin(time * 5) * 1.2);
    ctx.lineTo(-3.5, -20.5 + Math.sin(time * 5) * 1.2);
    ctx.closePath();
    ctx.fill();
  }

  function drawAegisMini(ctx, p, accent, coreReady, _stride, time) {
    const hover = Math.sin(time * 5.2) * 2.2;
    ctx.save();
    ctx.translate(0, hover);

    // Bottom anti-gravity magnetic thruster ring
    ctx.save();
    ctx.translate(0, 14);
    ctx.scale(1, 0.36);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5 + Math.sin(time * 8) * 1.1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Magnetic crystal-pull pulse waves (subtle ambient indicator)
    ctx.save();
    const waveR = 15 + ((time * 18) % 10);
    ctx.globalAlpha = Math.max(0, 0.38 - (waveR - 15) * 0.036);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -1, waveR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Three rotating mini AEGIS shield petals
    for (let i = 0; i < 3; i++) {
      const ang = time * 2.4 + (i * Math.PI * 2) / 3;
      const sx = Math.cos(ang) * 12.5;
      const sy = -1 + Math.sin(ang) * 10.5;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.3;
      roundRect(ctx, -3, -4.5, 6, 9, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Golden hexagonal mini-core chassis
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const rx = Math.cos(a) * 10.5;
      const ry = -1 + Math.sin(a) * 10.5;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing AI cyclops iris (tracks movement!)
    const lookX = Math.max(-2.5, Math.min(2.5, (p.vx || 0) / 140));
    ctx.fillStyle = coreReady ? accent : '#64748b';
    ctx.beginPath();
    ctx.arc(1.5 + lookX, -1, 4.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(2.5 + lookX, -2.2, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Cute twin mini antennae horns
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -10.5);
    ctx.lineTo(-7, -16);
    ctx.moveTo(4, -10.5);
    ctx.lineTo(7, -16);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(-7, -16.5, 2, 0, Math.PI * 2);
    ctx.arc(7, -16.5, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawSolaris(ctx, p, accent, coreReady, stride, time) {
    const surge = Math.min(1, Math.max(0, (p.solarSurgeTimer || 0) / 0.28));

    // Rotating twin solar-corona halo behind torso
    ctx.save();
    ctx.translate(-3, -2);
    ctx.rotate(time * (2.6 + surge * 5.0));
    ctx.strokeStyle = surge > 0.05 ? '#fde047' : accent;
    ctx.lineWidth = 1.6 + surge * 1.1;
    ctx.globalAlpha = 0.72 + surge * 0.25;
    ctx.beginPath();
    ctx.arc(0, 0, 12.5 + surge * 2.5, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : accent;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 10.5, Math.sin(a) * 10.5);
      ctx.lineTo(Math.cos(a + 0.16) * 15.8, Math.sin(a + 0.16) * 15.8);
      ctx.lineTo(Math.cos(a - 0.16) * 15.8, Math.sin(a - 0.16) * 15.8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Twin dorsal plasma thruster plumes (intensifies during Solar Surge!)
    const flameLen = 7 + Math.sin(time * 26) * 2.2 + surge * 14;
    ctx.save();
    ctx.fillStyle = surge > 0.05 ? '#fef08a' : accent;
    ctx.globalAlpha = 0.75 + surge * 0.25;
    ctx.beginPath();
    ctx.moveTo(-7, -3);
    ctx.lineTo(-7 - flameLen, -1);
    ctx.lineTo(-7, 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, 3);
    ctx.lineTo(-6 - flameLen * 0.85, 5);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Articulated solar-titanium legs
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3.2, 6.5);
    ctx.lineTo(-4.8 - stride * 0.75, 16.5);
    ctx.moveTo(3.5, 6.5);
    ctx.lineTo(4.8 + stride * 0.75, 16.5);
    ctx.stroke();

    // Blazing boot thrusters
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-6.8 - stride * 0.75, 15.4, 4.4, 2.5);
    ctx.fillRect(2.6 + stride * 0.75, 15.4, 4.4, 2.5);

    // Sleek obsidian-gold armored torso
    ctx.fillStyle = '#1e1b2e';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    roundRect(ctx, -7.8, -5.5, 15.6, 13.5, 4.5);
    ctx.fill();
    ctx.stroke();

    // Solar reactor diamond core on chest
    ctx.fillStyle = coreReady ? '#fde047' : '#64748b';
    ctx.beginPath();
    ctx.moveTo(1.5, -3.2);
    ctx.lineTo(5.4, 1.2);
    ctx.lineTo(1.5, 5.6);
    ctx.lineTo(-2.4, 1.2);
    ctx.closePath();
    ctx.fill();

    // Streamlined solar helm with sweeping crown crest
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.4;
    roundRect(ctx, -7.2, -16.2, 15.2, 10.6, 4.8);
    ctx.fill();
    ctx.stroke();

    // Golden sun-crest fin on helmet
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-2, -16.2);
    ctx.lineTo(-8.5, -20.5);
    ctx.lineTo(3.5, -16.2);
    ctx.closePath();
    ctx.fill();

    // Glowing triangular plasma visor
    ctx.fillStyle = '#090d16';
    roundRect(ctx, -1.2, -14.2, 9.0, 6.2, 2.4);
    ctx.fill();
    ctx.fillStyle = surge > 0.05 ? '#ffffff' : accent;
    ctx.beginPath();
    ctx.moveTo(0.2, -12.6);
    ctx.lineTo(6.8, -11.1);
    ctx.lineTo(0.2, -9.6);
    ctx.closePath();
    ctx.fill();
  }

  /**
   * Main character render entry point used by Gameplay, Main Menu & Hangar Preview canvases.
   */
  function drawCharacter(ctx, p, time, characterId, paintId) {
    const charDef = getCharacterById(characterId);
    const { accent } = getColors(charDef, p.gravityDir, paintId);
    const cx = p.x + p.w * 0.5;
    const cy = p.y + p.h * 0.5;

    ctx.save();
    ctx.translate(cx, cy);

    // Invulnerability flicker after shield absorption
    if (p.invulnTimer > 0 && Math.floor(time * 24) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    // Active emergency shield bubble (Explorer tactical perk)
    if (p.shieldReady) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.52 + Math.sin(time * 5) * 0.14;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 24, time * 1.4, time * 1.4 + Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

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
      case 'chrono':
        drawChrono(ctx, p, accent, coreReady, stride, time);
        break;
      case 'aegis_mini':
        drawAegisMini(ctx, p, accent, coreReady, stride, time);
        break;
      case 'solaris':
        drawSolaris(ctx, p, accent, coreReady, stride, time);
        break;
      default:
        drawExplorer(ctx, p, accent, coreReady, stride, time);
        break;
    }

    ctx.restore();
  }

  GS.Characters = {
    LIST: CHARACTERS,
    PAINTS,
    FLIP_FX,
    TRAILS,
    getById: getCharacterById,
    isCharacterUnlocked,
    getPaintById,
    getFlipFxById,
    getTrailById,
    computeUnlockStats,
    getColors,
    draw: drawCharacter,
  };
})(typeof window !== 'undefined' ? window : globalThis);

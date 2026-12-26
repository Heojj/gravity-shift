(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  const STORAGE_KEY = 'gs_lang_v1';
  const TITLE_ZH = 'GRAVITY SHIFT · 零界引力 | 免费科幻反重力平台跳跃游戏';
  const TITLE_EN = 'GRAVITY SHIFT | Free Sci-Fi Anti-Gravity Platformer';

  // Exact string dictionary (Chinese -> English) for crisp, natural game UI
  const EXACT_MAP = {
    // HUD & Touch
    '重力': 'GRAVITY',
    '正常 ▼': 'NORMAL ▼',
    '反向 ▲': 'INVERT ▲',
    '区域进度': 'SECTOR PROGRESS',
    '晶体': 'CRYSTALS',
    '得分': 'SCORE',
    '离线': 'DEATHS',
    '用时': 'TIME',
    '跳跃': 'JUMP',
    '引力反转': 'FLIP',

    // Main Menu
    '零 界 引 力': 'ANTI-GRAVITY PLATFORMER',
    '实时推送': 'LIVE FEED',
    '详情 ▸': 'MORE ▸',
    '在失控的未来引力实验设施中反转天地，穿梭激光防线，回收遗落的数据核心，突破奇点核心区。':
      'Invert gravity inside a rogue sci-fi facility, dodge laser grids, recover lost data cores, and breach the singularity.',
    '开始探索': 'PLAY CAMPAIGN',
    '关卡选择': 'SECTORS',
    '无尽奔袭': 'ENDLESS',
    '每日挑战': 'DAILY RUN',
    '实时竞速': 'LIVE RACE',
    '实时联机': 'MULTIPLAYER',
    '双人联机': 'MULTIPLAYER',
    '经典同屏竞速': 'CLASSIC RACE',
    '双核共鸣协作': 'CO-OP RESONANCE',
    '净化光墙大逃杀': 'PURGE ROYALE',
    '推荐': 'HOT',
    '实时联机房间（双人协作 / 同屏竞速）': 'Live Multiplayer Room (Co-Op / Race)',
    '累计最高分': 'TOTAL BEST',
    '隐藏数据核心': 'DATA CORES',
    '已解锁区域': 'UNLOCKED',
    '机库装扮': 'HANGAR',
    '任务通行证': 'MISSIONS',
    '创意工坊': 'WORKSHOP',
    '好友 PK': 'FRIENDS PK',
    '排行榜': 'RECORDS',
    '荣誉勋章': 'MEDALS',
    '游客模式': 'Guest',
    '点击注册 / 登录': 'Sign In / Register',
    '点击云端注册 / 登录': 'Cloud Sign In / Register',
    '🚀 发现新版本可用': '🚀 Update Available',
    '点击右侧按钮立即热更新体验最新内容': 'Click to hot-update to the latest build',
    '🚀 立即更新': '🚀 Update Now',

    // Tiers
    '🥉 青铜探索者': '🥉 Bronze Explorer',
    '🥈 白银引力手': '🥈 Silver Shifter',
    '🥇 黄金跃迁者': '🥇 Gold Warper',
    '💠 铂金脉冲师': '💠 Platinum Pulser',
    '💎 量子大师': '💎 Quantum Master',
    '👑 零界架构师': '👑 Zero Architect',

    // Modal Titles
    '实时更新与新推送中心': 'Live Updates & Patch Notes',
    '选择实验区域': 'Select Sector',
    '操作与机制说明': 'Controls & Mechanics',
    '系统与音效设置': 'System & Audio Settings',
    '最高纪录榜': 'Records & Leaderboards',
    '角色与装扮机库': 'Explorer Hangar & Cosmetics',
    '每日战术任务 · 免费赛季通行证': 'Daily Missions & Free Season Pass',
    '账号中心 · 好友 PK 大厅': 'Account & Friends PK Hub',
    'PK 对决结果': 'PK Duel Results',
    '实时同屏好友竞速房间': 'Live Multiplayer Race Room',
    '实时同屏竞速完赛！': 'Live Race Finished!',
    '荣誉勋章档案': 'Achievement Medals',
    '云端创意工坊广场 · 地图绘制': 'Cloud Workshop & Level Editor',
    '系统已暂停': 'Paused',
    '区域突破完成': 'Sector Cleared',
    '赛博战绩分享海报': 'Victory Share Poster',
    '信号中断 · 探索者离线': 'Signal Lost',

    '🌐 全部': '🌐 All',
    '★ 官方精选': '★ Featured',
    '⭐ 我的收藏': '⭐ Favorites',
    '🏆 金牌创作者榜': '🏆 Top Creators',
    '♥ 最多点赞': '♥ Most Liked',
    '🎁 今日签到': '🎁 Daily Check-In',
    '✓ 今日已签到': '✓ Checked In Today',
    '↗ 复制专属邀请链接': '↗ Copy Invite Link',
    '深空星云': 'Nebula Void',
    '量子星链': 'Quantum Starlink',
    '引路架构师': 'Star Guide',
    '3秒领涂装 +200XP': '3s Login + Paint & 200XP',
    '⚡ 一键领号开玩（免设密码）': '⚡ Claim Callsign & Play (No Password)',
    '🎲 换一个': '🎲 Reroll',
    '已有账号？密码登录': 'Have an account? Sign In',
    '暂不建档，游客继续': 'Continue as Guest',
    '⚡ 3 秒领号领奖': '⚡ 3s Claim & Save',
    '🎁 限定涂装「星穹先驱」': '🎁 Pioneer Cyan Paint',
    '⚡ +200 赛季通行证经验': '⚡ +200 Season Pass XP',
    '🏆 全服榜单 & 云端防丢档': '🏆 Cloud Save & Global Ranks',
    // Level Select & Filters
    '全部': 'All',
    '全部 (13)': 'All (13)',
    '全部 (16)': 'All (16)',
    '第1章': 'Ch.1',
    '第2章': 'Ch.2',
    '第3章': 'Ch.3',
    '第4章': 'Ch.4',
    '第5章': 'Ch.5',
    '第1章 启程': 'Ch.1 Launch',
    '第2章 跃迁': 'Ch.2 Warp',
    '第3章 潮汐': 'Ch.3 Tide',
    '第4章 相位': 'Ch.4 Phase',
    '第5章 共振塔': 'Ch.5 Spire',
    '上升风洞 U': 'Updraft U',
    '顺风喷流 R': 'Tailwind R',
    '定时终端 M': 'Timed Sw M',
    '共振闸门 H': 'Res. Gate H',
    '★ 未拿 S': '★ Need S',
    '◆ 未收核心': '◆ Missing Core',
    '核心已收集': 'Core Collected',
    '未收集核心': 'Core Missing',
    '尚未通关': 'Not Cleared',
    '开始挑战': 'Play',
    '☠ Boss 连续战': '☠ Boss Rush',
    '连续挑战 10 关 AEGIS-IX & 13 关 SINGULARITY-Ω': 'Defeat AEGIS-IX (S10), SINGULARITY-Ω (S13) & HYPERION-Σ (S16)',
    '☠ Boss 连战竞速：AEGIS-IX → SINGULARITY-Ω → HYPERION-Σ': '☠ Boss Rush: AEGIS-IX → SINGULARITY-Ω → HYPERION-Σ',

    // Help Modal
    '基础操作': 'Controls',
    '设施机关与要素': 'Facility Mechanics',
    '左右移动探索者': 'Move explorer left / right',
    '反转重力方向（地面 ↔ 天花板）': 'Flip gravity (Floor ↔ Ceiling)',
    '沿反重力方向跳跃': 'Jump opposite to current gravity',
    '暂停 / 继续游戏': 'Pause / Resume',
    '速通一键重开当前关卡': 'Instant speedrun restart',
    '支持触屏虚拟按键与 Xbox / PS / Switch 手柄即插即玩（左摇杆移动、A 跳跃、X/RB 反转重力、Start 暂停）。':
      'Supports touch controls and Xbox / PS / Switch gamepads (Left Stick move, A jump, X/RB flip gravity, Start pause).',
    '明白了': 'Got It',

    // Settings Modal
    '探索者代号（排行榜署名）': 'Explorer Name (Leaderboards)',
    '界面语言 / Language': 'Language / 界面语言',
    '背景音乐 (BGM)': 'Background Music (BGM)',
    '背景音乐音量': 'BGM Volume',
    '交互与游戏音效 (SFX)': 'Sound Effects (SFX)',
    '音效音量': 'SFX Volume',
    '屏幕反馈震动': 'Screen Shake',
    '极速零打断复活（推荐）': 'Instant Respawn (Recommended)',
    '清屏高画质录制模式（隐藏HUD）': 'Clean Capture Mode (Hide HUD)',
    '竞赛公平模式（禁用角色被动）': 'Fair Speedrun Mode (Disable Perks)',
    '触屏按键布局': 'Touch Layout',
    '保存并关闭': 'Save & Close',
    '重置按键': 'Reset Keys',
    '清除本地存档': 'Reset Local Save',

    // Pause / Complete / Fail / Replay / Spectate
    '继续游戏': 'Resume',
    '重新开始本关': 'Restart Sector',
    '重新开始本关 (R)': 'Restart Sector (R)',
    '返回主菜单': 'Main Menu',
    '从检查点恢复': 'Respawn at Checkpoint',
    '进入下一关': 'Next Sector',
    '📸 生成战绩海报': '📸 Victory Poster',
    '🎬 高光回放': '🎬 Replay Run',
    '复制战绩链接': 'Copy Share Link',
    '复制战绩挑战链接': 'Copy Challenge Link',
    '重新挑战': 'Retry Sector',
    '最终得分': 'FINAL SCORE',
    '通关用时': 'CLEAR TIME',
    '死亡次数': 'DEATHS',
    '能量晶体': 'CRYSTALS',
    '当前得分': 'SCORE',
    '收集晶体': 'CRYSTALS',
    '已用时间': 'TIME',
    '本关死亡': 'DEATHS',
    '已回收 (+500)': 'Recovered (+500)',
    '未发现': 'Not Found',
    '★ 刷新历史最高分': '★ NEW PERSONAL BEST',
    '👑 新全服世界纪录 · 金色幽灵已上传': '👑 NEW WORLD RECORD · GOLD GHOST UPLOADED',
    '👁 实时观战': '👁 Live Spectate',
    '正在跟随领跑选手': 'Following Leader',
    '◀ 上一位': '◀ Prev',
    '下一位 ▶': 'Next ▶',
    '👑 跟随领跑': '👑 Leader',
    '返回结算': 'Back to Results',
    '下载 PNG': 'Download PNG',
    '复制图片': 'Copy Image',
    '关闭': 'Close',

    // Workshop & Weekly Challenge
    '工坊广场': 'Workshop Plaza',
    '地图编辑器': 'Level Editor',
    '刷新': 'Refresh',
    '立即挑战本周赛道': 'Play Weekly Track',
    '查看周赛总榜': 'Weekly Leaderboard',
    '🏆 本周工坊挑战赛榜': '🏆 Weekly Workshop Leaderboard',
    '暂无人上榜，立即出战拿下本周首杀！': 'No times yet — claim this week’s first clear!',
    '🎁 首通解锁限定涂装「周赛耀金」+ 100 赛季经验': '🎁 1st clear unlocks "Solar Champion" paint + 100 Season XP',
    '✅ 本周已完赛 · 「周赛耀金」已解锁': '✅ Cleared this week · "Solar Champion" unlocked',
    '✅ 「周赛耀金」已永久解锁 · 本周首通再领 +100 经验': '✅ "Solar Champion" unlocked · Clear for +100 weekly XP',

    // Records / Social / Hangar / Live Race Tabs
    '本地纪录': 'Local Records',
    '好友纪录': 'Friend Rivals',
    '🌐 全服排行榜': '🌐 Global Leaderboard',
    '我的账号': 'Account',
    '好友列表': 'Friends',
    '异步 PK': 'Async PK',
    '创建竞速房间（房主）': 'Create Race Room (Host)',
    '加入好友房间': 'Join Friend Room',
    '再来一局': 'Rematch',
    '退出房间': 'Leave Room',
    '周赛耀金': 'Solar Champion',
    '🔒 完成任意 1 次「每周工坊挑战赛」通关即可永久解锁': '🔒 Clear any Weekly Official Workshop Challenge once to unlock',
    '立即检查更新': 'Check for Updates',
  };

  // Level Chinese name -> English title mapping
  const LEVEL_NAME_MAP = {
    '引力觉醒': 'Gravity Awakening',
    '危险走廊': 'Hazard Corridor',
    '能量迷宫': 'Energy Labyrinth',
    '失控实验室': 'Runaway Lab',
    '核心突破': 'Core Breach',
    '量子跃迁': 'Quantum Warp',
    '失重矩阵': 'Zero-G Matrix',
    '终极奇点': 'Omega Singularity',
    '引力潮汐': 'Gravity Tide',
    '零界核心': 'Zero-Core // AEGIS-IX',
    '相位觉醒': 'Phase Rift',
    '量子编织': 'Quantum Weave',
    '奇点终焉': 'SINGULARITY-Ω',
    '风洞跃升': 'Ion Updraft',
    '共振闸廊': 'Resonance Vault',
    '塔顶奇点': 'HYPERION-Σ',
  };

  // Regex fallback translators for dynamic strings
  const DYNAMIC_RULES = [
    [
      /^SECTOR\s+(\d+)\s*·\s*(.+)$/,
      (_, num, name) => `SECTOR ${num} · ${LEVEL_NAME_MAP[name.trim()] || name.trim()}`,
    ],
    [/^🏆\s*本周官方工坊挑战赛\s*·\s*(.+)$/, (_, wk) => `🏆 Weekly Official Workshop · ${wk}`],
    [
      /距下期换图\s*(\d+)\s*天\s*(\d+)\s*小时/,
      (_, d, h) => `Resets in ${d}d ${h}h`,
    ],
    [
      /距下期换图\s*(\d+)\s*小时\s*(\d+)\s*分/,
      (_, h, m) => `Resets in ${h}h ${m}m`,
    ],
    [/^最高分\s+(\d+)\s*·\s*最佳\s+(.+)$/, (_, s, t) => `Best ${s} · Time ${t}`],
    [/^最高分\s+([0-9-]+)\s+最佳\s+(.+)$/, (_, s, t) => `Best ${s}  Time ${t}`],
    [/^最佳\s+(.+)$/, (_, t) => `Best ${t}`],
    [/^最高分\s+(.+)$/, (_, s) => `Best ${s}`],
    [/^★\s*未拿\s*S\s*\((\d+)\)$/, (_, n) => `★ Need S (${n})`],
    [/^◆\s*未收核心\s*\((\d+)\)$/, (_, n) => `◆ Missing Core (${n})`],
    [/^第\s*(\d+)\s*章(.*)$/, (_, n, rest) => `Ch.${n}${rest}`],
    [/^(\d+)\s*次通关$/, (_, n) => `${n} clears`],
    [/^作者[:：]\s*(.+)$/, (_, a) => `By ${a}`],
    [/^正在观战\s*(.+)$/, (_, name) => `Spectating ${name}`],
    [/^正在跟随领跑\s*·\s*(.+)$/, (_, name) => `Following Leader · ${name}`],
    [/^当前已是最新版本\s*(.+)$/, (_, v) => `Already on latest version ${v}`],
    [/^🚀\s*检测到新版本\s*(.+?)，可立即热更新！$/, (_, v) => `🚀 New version ${v} available! Ready to hot-update.`],
    [/^🔗\s*游戏直玩链接与推荐语已复制！.*$/, () => '🔗 Game link & invite copied! Share it with friends!'],
    [
      /^🔗\s*游戏直玩链接与你的好友码\s*\(([^)]+)\)\s*已复制！.*$/,
      (_, code) => `🔗 Game link & your Friend Code (${code}) copied!`,
    ],
    [/^战绩挑战链接与挑战码已复制！.*$/, () => 'Challenge link & score code copied!'],
    [/^感谢分享！.*$/, () => 'Thanks for sharing! Friends can play right in browser.'],
    [/^v([\d.]+)\s+已实装.*$/, (_, v) => `v${v} Live · Spectate Mode · Weekly Workshop · Solar Paint`],
  ];

  let currentLang = 'zh';
  let observer = null;
  let applying = false;
  const origTextMap = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  const origAttrMap = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  const touchedTextNodes = new Set();
  const touchedAttrEls = new Set();

  function detectDefaultLang() {
    // 1. Explicit URL parameter ?lang=en or ?lang=zh
    try {
      if (typeof window !== 'undefined' && window.location && window.location.search) {
        const p = new URLSearchParams(window.location.search).get('lang');
        if (p) {
          const norm = p.trim().toLowerCase();
          if (norm === 'en' || norm.startsWith('en-')) return 'en';
          if (norm === 'zh' || norm.startsWith('zh-')) return 'zh';
        }
      }
    } catch (_e) {}

    // 2. Saved user preference
    try {
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'en' || saved === 'zh') return saved;
      }
    } catch (_e) {}

    // 3. Browser language auto-detection (non-Chinese browsers default to English)
    try {
      const navLang =
        (typeof navigator !== 'undefined' &&
          ((Array.isArray(navigator.languages) && navigator.languages[0]) || navigator.language)) ||
        'zh-CN';
      return String(navLang).toLowerCase().startsWith('zh') ? 'zh' : 'en';
    } catch (_e) {
      return 'zh';
    }
  }

  function translateText(raw) {
    if (!raw || typeof raw !== 'string') return raw;
    const trimmed = raw.trim();
    if (!trimmed) return raw;

    // Fast path: skip pure ASCII text without Chinese characters
    if (!/[\u4e00-\u9fff]/.test(trimmed)) return raw;

    let translated = EXACT_MAP[trimmed] || LEVEL_NAME_MAP[trimmed] || null;
    if (!translated) {
      for (let i = 0; i < DYNAMIC_RULES.length; i++) {
        const [re, fn] = DYNAMIC_RULES[i];
        if (re.test(trimmed)) {
          translated = trimmed.replace(re, fn);
          break;
        }
      }
    }
    if (!translated) return raw;
    const lead = raw.slice(0, raw.indexOf(trimmed));
    const tail = raw.slice(raw.indexOf(trimmed) + trimmed.length);
    return lead + translated + tail;
  }

  function t(zhText, enFallback) {
    if (currentLang !== 'en') return zhText;
    if (typeof enFallback === 'string') return enFallback;
    return translateText(zhText);
  }

  function translateNodeTree(node) {
    if (!node || currentLang !== 'en') return;
    const nodeType = node.nodeType;
    if (nodeType === 3) {
      // Text node
      const parent = node.parentElement;
      if (parent && (parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE' || parent.id === 'btn-lang-toggle')) {
        return;
      }
      const cur = node.nodeValue || '';
      if (!/[\u4e00-\u9fff]/.test(cur)) return;
      const next = translateText(cur);
      if (next !== cur) {
        if (origTextMap && !origTextMap.has(node)) {
          origTextMap.set(node, cur);
          touchedTextNodes.add(node);
        }
        node.nodeValue = next;
      }
      return;
    }

    if (nodeType === 1) {
      if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE') return;
      if (node.id === 'btn-lang-toggle') return;

      // Translate placeholder / title attributes cleanly
      const attrs = ['placeholder', 'title', 'aria-label'];
      for (let i = 0; i < attrs.length; i++) {
        const a = attrs[i];
        const val = node.getAttribute(a);
        if (val && /[\u4e00-\u9fff]/.test(val)) {
          const next = translateText(val);
          if (next !== val) {
            if (origAttrMap) {
              let rec = origAttrMap.get(node);
              if (!rec) {
                rec = {};
                origAttrMap.set(node, rec);
                touchedAttrEls.add(node);
              }
              if (!(a in rec)) rec[a] = val;
            }
            node.setAttribute(a, next);
          }
        }
      }

      const kids = node.childNodes;
      for (let i = 0; i < kids.length; i++) {
        translateNodeTree(kids[i]);
      }
    }
  }

  function restoreOriginalChinese() {
    if (origTextMap) {
      touchedTextNodes.forEach((node) => {
        if (origTextMap.has(node)) {
          node.nodeValue = origTextMap.get(node);
          origTextMap.delete(node);
        }
      });
      touchedTextNodes.clear();
    }
    if (origAttrMap) {
      touchedAttrEls.forEach((el) => {
        const rec = origAttrMap.get(el);
        if (rec) {
          Object.keys(rec).forEach((k) => el.setAttribute(k, rec[k]));
          origAttrMap.delete(el);
        }
      });
      touchedAttrEls.clear();
    }
  }

  function syncControlsUI() {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
    document.title = currentLang === 'en' ? TITLE_EN : TITLE_ZH;

    const btn = document.getElementById('btn-lang-toggle');
    if (btn) {
      btn.textContent = currentLang === 'en' ? '中' : 'EN';
      btn.title = currentLang === 'en' ? '切换为简体中文 (Switch to Chinese)' : 'Switch to English (切换英文)';
      btn.setAttribute('aria-label', btn.title);
    }
    const sel = document.getElementById('set-lang-select');
    if (sel && sel.value !== currentLang) {
      sel.value = currentLang;
    }
  }

  function stopObserver() {
    if (observer) {
      try {
        observer.disconnect();
      } catch (_e) {}
      observer = null;
    }
  }

  function startObserver() {
    if (typeof MutationObserver === 'undefined' || typeof document === 'undefined' || !document.body) return;
    stopObserver();
    observer = new MutationObserver((mutations) => {
      if (applying || currentLang !== 'en') return;
      applying = true;
      try {
        for (let i = 0; i < mutations.length; i++) {
          const m = mutations[i];
          if (m.type === 'characterData' && m.target) {
            translateNodeTree(m.target);
          } else if (m.type === 'childList' && m.addedNodes) {
            for (let j = 0; j < m.addedNodes.length; j++) {
              translateNodeTree(m.addedNodes[j]);
            }
          }
        }
      } finally {
        applying = false;
      }
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  }

  function applyDom(targetRoot) {
    if (typeof document === 'undefined') return;
    applying = true;
    try {
      syncControlsUI();
      if (currentLang === 'en') {
        translateNodeTree(targetRoot || document.body);
        startObserver();
      } else {
        stopObserver();
        restoreOriginalChinese();
      }
    } finally {
      applying = false;
    }
  }

  function setLang(lang, persist = true) {
    const next = String(lang || '').toLowerCase().startsWith('en') ? 'en' : 'zh';
    currentLang = next;
    if (persist) {
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, next);
      } catch (_e) {}
    }
    applyDom();
    return currentLang;
  }

  function toggleLang() {
    return setLang(currentLang === 'en' ? 'zh' : 'en', true);
  }

  function init() {
    currentLang = detectDefaultLang();
    applyDom();
    return currentLang;
  }

  function getLang() {
    return currentLang;
  }

  // Initialize language state immediately so modules calling GS.I18n.getLang() see accurate state
  currentLang = detectDefaultLang();

  GS.I18n = {
    STORAGE_KEY,
    detectDefaultLang,
    getLang,
    setLang,
    toggleLang,
    init,
    applyDom,
    t,
    translateText,
    EXACT_MAP,
    LEVEL_NAME_MAP,
  };
})(typeof window !== 'undefined' ? window : globalThis);

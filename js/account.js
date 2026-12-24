(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  const ACCOUNTS_KEY = 'gravity_shift_accounts_v1';
  const SESSION_KEY = 'gravity_shift_session_v1';
  const CLOUD_CFG_KEY = 'gravity_shift_cloud_v1';
  const PUBLIC_BASE_URL = 'https://heojj.github.io/gravity-shift/';

  const AVATARS = [
    { id: 0, glyph: '◈', color: '#00e5ff', name: '量子蓝' },
    { id: 1, glyph: '❖', color: '#a855f7', name: '星云紫' },
    { id: 2, glyph: '⚡', color: '#fbbf24', name: '奇点金' },
    { id: 3, glyph: '✦', color: '#34d399', name: '零界翠' },
    { id: 4, glyph: '◎', color: '#fb7185', name: '脉冲红' },
    { id: 5, glyph: '▲', color: '#38bdf8', name: '深空青' },
  ];

  function hashStr(str) {
    let h1 = 2166136261 >>> 0;
    let h2 = 0x811c9dc5 >>> 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 16777619) >>> 0;
      h2 ^= ch + i * 31;
      h2 = Math.imul(h2, 2246822519) >>> 0;
    }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }

  function hashPassword(username, password) {
    return hashStr(`GS_PW_V1|${String(username).toLowerCase()}|${String(password)}|NODE09`);
  }

  function makeFriendCode(username) {
    const raw = hashStr(`${username}|${Date.now()}|${Math.random()}`).slice(0, 6).toUpperCase();
    return `GS-${raw}`;
  }

  function encodeBase64Url(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeBase64Url(b64url) {
    let b64 = String(b64url || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  // Friend Card Codec (GSF1:...)
  function encodeFriendCard(profile) {
    const payload = {
      id: String(profile.friendCode || 'GS-000000').slice(0, 12),
      n: String(profile.username || '探索者').slice(0, 14),
      a: Number(profile.avatar) || 0,
      s: Math.max(0, Math.round(Number(profile.totalScore) || 0)),
      c: Math.max(0, Math.round(Number(profile.unlockedLevel) || 1)),
      e: Math.max(0, Math.round(Number(profile.endlessBest) || 0)),
    };
    payload.k = hashStr(`${payload.id}|${payload.n}|${payload.s}|GSF1_SALT`).slice(0, 4);
    return 'GSF1:' + encodeBase64Url(payload);
  }

  function decodeFriendCard(raw) {
    let clean = String(raw || '').trim();
    const match = clean.match(/GSF1:[A-Za-z0-9_-]+/);
    if (match) clean = match[0];
    if (!clean.startsWith('GSF1:')) {
      throw new Error('好友名片码无效（应以 GSF1: 开头）');
    }
    const p = decodeBase64Url(clean.slice(5));
    const expected = hashStr(`${p.id}|${p.n}|${p.s}|GSF1_SALT`).slice(0, 4);
    if (!p || !p.id || !p.n || p.k !== expected) {
      throw new Error('好友名片码校验失败');
    }
    return {
      friendCode: String(p.id).slice(0, 12),
      username: String(p.n).slice(0, 14),
      avatar: Number(p.a) || 0,
      totalScore: Number(p.s) || 0,
      unlockedLevel: Number(p.c) || 1,
      endlessBest: Number(p.e) || 0,
    };
  }

  // Downsample a full 20Hz ghost recording into <= 95 crisp keyframes for compact shareable PK URLs
  function downsampleGhost(samples, maxPoints) {
    if (!Array.isArray(samples) || samples.length === 0) return [];
    const cap = maxPoints || 90;
    if (samples.length <= cap) return samples;
    const out = [];
    const step = (samples.length - 1) / (cap - 1);
    for (let i = 0; i < cap; i++) {
      const s = samples[Math.round(i * step)];
      out.push([s[0], s[1], s[2], s[3], s[4], s[5]]);
    }
    return out;
  }

  // PK Duel Challenge Codec (GSPK1:...)
  function encodePkChallenge(pk) {
    const compactGhost = downsampleGhost(pk.ghost || [], 85);
    const payload = {
      id: String(pk.challengerCode || 'GS-GUEST').slice(0, 12),
      n: String(pk.challengerName || '探索者').slice(0, 14),
      a: Number(pk.challengerAvatar) || 0,
      l: Math.max(1, Math.min(8, Number(pk.levelId) || 1)),
      s: Math.max(0, Math.round(Number(pk.score) || 0)),
      t: Number((Number(pk.time) || 0).toFixed(2)),
      d: Math.max(0, Math.round(Number(pk.deaths) || 0)),
      r: String(pk.rank || 'B').slice(0, 2),
      g: compactGhost,
    };
    payload.k = hashStr(`${payload.id}|${payload.l}|${payload.s}|${payload.t}|${payload.d}|GSPK1`).slice(0, 6);
    return 'GSPK1:' + encodeBase64Url(payload);
  }

  function decodePkChallenge(raw) {
    let clean = String(raw || '').trim();
    const match = clean.match(/GSPK1:[A-Za-z0-9_-]+/);
    if (match) clean = match[0];
    if (!clean.startsWith('GSPK1:')) {
      throw new Error('PK 战书格式无效（应以 GSPK1: 开头）');
    }
    const p = decodeBase64Url(clean.slice(6));
    const expected = hashStr(`${p.id}|${p.l}|${p.s}|${p.t}|${p.d}|GSPK1`).slice(0, 6);
    if (!p || !p.id || p.k !== expected) {
      throw new Error('PK 战书校验失败（数据已被篡改或截断）');
    }
    return {
      challengerCode: String(p.id).slice(0, 12),
      challengerName: String(p.n || '好友').slice(0, 14),
      challengerAvatar: Number(p.a) || 0,
      levelId: Math.max(1, Math.min(8, Number(p.l) || 1)),
      score: Math.max(0, Math.round(Number(p.s) || 0)),
      time: Number(p.t) || 30,
      deaths: Math.max(0, Math.round(Number(p.d) || 0)),
      rank: String(p.r || 'B').slice(0, 2),
      ghost: Array.isArray(p.g) ? p.g : [],
      sig: p.k,
    };
  }

  // Generate a smooth synthetic sparring ghost for the built-in Facility Trainer ARIA-01
  function buildTrainerPkChallenge(levelId) {
    const lvl = (GS.LEVELS || []).find((l) => l.id === levelId) || (GS.LEVELS && GS.LEVELS[0]);
    const T = GS.CONFIG.TILE;
    const sx = lvl ? lvl.spawn.x * T : 80;
    const sy = lvl ? lvl.spawn.y * T : 480;
    const px = lvl ? lvl.portal.x * T : 2200;
    const py = lvl ? lvl.portal.y * T : 400;
    const targetTime = lvl ? Math.round((lvl.parTime || 36) * 0.96) : 32;
    const samples = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const t100 = Math.round(f * targetTime * 100);
      const x = Math.round(sx + (px - sx) * f);
      const wave = Math.sin(f * Math.PI * 5);
      const y = Math.round(sy + (py - sy) * f - Math.abs(wave) * 140);
      const gDir = wave > 0.35 ? -1 : 1;
      samples.push([t100, x, y, 1, gDir, gDir]);
    }
    return {
      challengerCode: 'GS-ARIA01',
      challengerName: '零界教官 ARIA',
      challengerAvatar: 4,
      levelId: lvl ? lvl.id : 1,
      score: 2150 + (levelId - 1) * 260,
      time: targetTime,
      deaths: 1,
      rank: 'A',
      ghost: samples,
      isTrainer: true,
    };
  }

  function createDefaultFriends() {
    return [
      {
        friendCode: 'GS-ARIA01',
        username: '零界教官 ARIA',
        avatar: 4,
        totalScore: 16800,
        unlockedLevel: 8,
        endlessBest: 3600,
        wins: 0,
        losses: 0,
        draws: 0,
        isTrainer: true,
        addedAt: '内置陪练',
      },
    ];
  }

  class AccountManager {
    constructor() {
      this.accounts = this._loadAccounts();
      this.currentUser = this._loadSession();
      this.cloudConfig = this._loadCloudConfig();
    }

    _readJson(key, fallback) {
      try {
        if (typeof localStorage === 'undefined') return fallback;
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_err) {
        return fallback;
      }
    }

    _writeJson(key, val) {
      try {
        if (typeof localStorage === 'undefined') return;
        localStorage.setItem(key, JSON.stringify(val));
      } catch (_err) {
        // ignore
      }
    }

    _loadAccounts() {
      const list = this._readJson(ACCOUNTS_KEY, []);
      return Array.isArray(list) ? list : [];
    }

    _saveAccounts() {
      this._writeJson(ACCOUNTS_KEY, this.accounts);
    }

    _loadSession() {
      const code = this._readJson(SESSION_KEY, null);
      if (!code) return null;
      return this.accounts.find((a) => a.friendCode === code) || null;
    }

    _saveSession() {
      this._writeJson(SESSION_KEY, this.currentUser ? this.currentUser.friendCode : null);
    }

    _loadCloudConfig() {
      const cfg = this._readJson(CLOUD_CFG_KEY, { url: '', anonKey: '' });
      return { url: String(cfg.url || '').trim(), anonKey: String(cfg.anonKey || '').trim() };
    }

    saveCloudConfig(url, anonKey) {
      this.cloudConfig = {
        url: String(url || '').trim().replace(/\/+$/, ''),
        anonKey: String(anonKey || '').trim(),
      };
      this._writeJson(CLOUD_CFG_KEY, this.cloudConfig);
    }

    isCloudConfigured() {
      return Boolean(this.cloudConfig.url && this.cloudConfig.anonKey);
    }

    getCurrentUser() {
      return this.currentUser;
    }

    getActiveStorageKey() {
      return this.currentUser
        ? `${GS.CONFIG.STORAGE_KEY}_u_${this.currentUser.friendCode}`
        : GS.CONFIG.STORAGE_KEY;
    }

    register(username, password, avatarIndex) {
      const name = String(username || '').trim();
      const pw = String(password || '');
      if (name.length < 2 || name.length > 14) {
        throw new Error('用户名长度需为 2~14 个字符');
      }
      if (pw.length < 4) {
        throw new Error('密码长度至少为 4 位');
      }
      if (this.accounts.some((a) => a.username.toLowerCase() === name.toLowerCase())) {
        throw new Error('该用户名已注册，请直接登录或更换用户名');
      }

      const account = {
        friendCode: makeFriendCode(name),
        username: name,
        passwordHash: hashPassword(name, pw),
        avatar: Math.max(0, Math.min(AVATARS.length - 1, Number(avatarIndex) || 0)),
        createdAt: new Date().toISOString().slice(0, 10),
        friends: createDefaultFriends(),
        pkHistory: [], // [{ opponent, opponentCode, levelId, myScore, oppScore, outcome, date }]
      };

      this.accounts.push(account);
      this.currentUser = account;
      this._saveAccounts();
      this._saveSession();
      return account;
    }

    login(username, password) {
      const name = String(username || '').trim();
      const pw = String(password || '');
      const acc = this.accounts.find((a) => a.username.toLowerCase() === name.toLowerCase());
      if (!acc) {
        throw new Error('账号不存在，请先注册');
      }
      if (acc.passwordHash !== hashPassword(acc.username, pw)) {
        throw new Error('密码不正确');
      }
      if (!Array.isArray(acc.friends) || acc.friends.length === 0) {
        acc.friends = createDefaultFriends();
      }
      if (!Array.isArray(acc.pkHistory)) acc.pkHistory = [];
      this.currentUser = acc;
      this._saveSession();
      return acc;
    }

    logout() {
      this.currentUser = null;
      this._saveSession();
    }

    getFriends() {
      if (!this.currentUser) return createDefaultFriends();
      if (!Array.isArray(this.currentUser.friends)) {
        this.currentUser.friends = createDefaultFriends();
      }
      return this.currentUser.friends;
    }

    getPkHistory() {
      if (!this.currentUser || !Array.isArray(this.currentUser.pkHistory)) return [];
      return this.currentUser.pkHistory;
    }

    addFriend(rawInput, storageStatsLookup) {
      if (!this.currentUser) {
        throw new Error('请先注册或登录游戏账号后再添加好友');
      }
      const trimmed = String(rawInput || '').trim();
      if (!trimmed) throw new Error('请输入好友名片码、链接或好友 ID');

      let friendData = null;

      // Case 1: GSF1 friend card or URL containing GSF1
      if (trimmed.includes('GSF1:')) {
        friendData = decodeFriendCard(trimmed);
      } else {
        // Case 2: Local registered account lookup by Friend Code (GS-XXXXXX) or username
        const local = this.accounts.find(
          (a) =>
            a.friendCode.toUpperCase() === trimmed.toUpperCase() ||
            a.username.toLowerCase() === trimmed.toLowerCase()
        );
        if (local) {
          const stats = storageStatsLookup ? storageStatsLookup(local.friendCode) : null;
          friendData = {
            friendCode: local.friendCode,
            username: local.username,
            avatar: local.avatar,
            totalScore: stats ? stats.totalScore : 0,
            unlockedLevel: stats ? stats.unlockedLevel : 1,
            endlessBest: stats ? stats.endlessBest : 0,
          };
        } else {
          throw new Error('未找到该本机账号；跨设备加好友请让对方复制「好友名片码 (GSF1:...)」');
        }
      }

      if (friendData.friendCode === this.currentUser.friendCode) {
        throw new Error('不能添加自己为好友');
      }

      const list = this.getFriends();
      const existing = list.find((f) => f.friendCode === friendData.friendCode);
      if (existing) {
        existing.username = friendData.username;
        existing.avatar = friendData.avatar;
        existing.totalScore = Math.max(existing.totalScore || 0, friendData.totalScore || 0);
        existing.unlockedLevel = Math.max(existing.unlockedLevel || 1, friendData.unlockedLevel || 1);
        existing.endlessBest = Math.max(existing.endlessBest || 0, friendData.endlessBest || 0);
        this._saveAccounts();
        return { friend: existing, updated: true };
      }

      const entry = Object.assign(
        { wins: 0, losses: 0, draws: 0, addedAt: new Date().toISOString().slice(0, 10) },
        friendData
      );
      list.push(entry);
      this._saveAccounts();
      return { friend: entry, updated: false };
    }

    removeFriend(friendCode) {
      if (!this.currentUser) return false;
      const list = this.getFriends();
      const idx = list.findIndex((f) => f.friendCode === friendCode && !f.isTrainer);
      if (idx < 0) return false;
      list.splice(idx, 1);
      this._saveAccounts();
      return true;
    }

    recordPkOutcome(pkChallenge, myResult) {
      let outcome = 'DRAW';
      if (myResult.score > pkChallenge.score) outcome = 'WIN';
      else if (myResult.score < pkChallenge.score) outcome = 'LOSE';
      else if (myResult.time < pkChallenge.time) outcome = 'WIN';
      else if (myResult.time > pkChallenge.time) outcome = 'LOSE';

      if (this.currentUser) {
        const list = this.getFriends();
        let friend = list.find((f) => f.friendCode === pkChallenge.challengerCode);
        if (!friend && pkChallenge.challengerCode !== this.currentUser.friendCode) {
          friend = {
            friendCode: pkChallenge.challengerCode,
            username: pkChallenge.challengerName,
            avatar: pkChallenge.challengerAvatar || 0,
            totalScore: pkChallenge.score,
            unlockedLevel: pkChallenge.levelId,
            endlessBest: 0,
            wins: 0,
            losses: 0,
            draws: 0,
            addedAt: new Date().toISOString().slice(0, 10),
          };
          list.push(friend);
        }
        if (friend) {
          if (outcome === 'WIN') friend.wins = (friend.wins || 0) + 1;
          else if (outcome === 'LOSE') friend.losses = (friend.losses || 0) + 1;
          else friend.draws = (friend.draws || 0) + 1;
        }
        this.currentUser.pkHistory.unshift({
          opponent: pkChallenge.challengerName,
          opponentCode: pkChallenge.challengerCode,
          levelId: pkChallenge.levelId,
          myScore: myResult.score,
          oppScore: pkChallenge.score,
          myTime: Number(myResult.time.toFixed(2)),
          oppTime: pkChallenge.time,
          outcome,
          date: new Date().toISOString().slice(0, 10),
        });
        this.currentUser.pkHistory = this.currentUser.pkHistory.slice(0, 20);
        this._saveAccounts();
      }
      return outcome;
    }

    // Optional Supabase REST Cloud Sync helper (zero-code activation if user configures Supabase URL/Key)
    async syncProfileToCloud(stats) {
      if (!this.isCloudConfigured() || !this.currentUser) return false;
      const resp = await fetch(`${this.cloudConfig.url}/rest/v1/gs_profiles`, {
        method: 'POST',
        headers: {
          apikey: this.cloudConfig.anonKey,
          Authorization: `Bearer ${this.cloudConfig.anonKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          friend_code: this.currentUser.friendCode,
          username: this.currentUser.username,
          avatar: this.currentUser.avatar,
          total_score: stats.totalScore,
          unlocked_level: stats.unlockedLevel,
          endless_best: stats.endlessBest,
          updated_at: new Date().toISOString(),
        }),
      });
      return resp.ok;
    }
  }

  GS.AccountManager = AccountManager;
  GS.AccountCodec = {
    AVATARS,
    encodeFriendCard,
    decodeFriendCard,
    encodePkChallenge,
    decodePkChallenge,
    buildTrainerPkChallenge,
    buildFriendUrl: (code) => `${PUBLIC_BASE_URL}?friend=${encodeURIComponent(code)}`,
    buildPkUrl: (code) => `${PUBLIC_BASE_URL}?pk=${encodeURIComponent(code)}`,
  };
})(typeof window !== 'undefined' ? window : globalThis);

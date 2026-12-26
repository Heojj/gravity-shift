(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  const ACCOUNTS_KEY = 'gravity_shift_accounts_v1';
  const SESSION_KEY = 'gravity_shift_session_v1';
  const CLOUD_SESSION_KEY = 'gravity_shift_cloud_session_v1';
  const QUICK_SECRET_KEY = 'gravity_shift_quick_secret_v1';
  const LOCAL_SQUAD_KEY = 'gravity_shift_local_squad_v1';

  const CALLSIGN_PREFIXES = [
    '星穹行者',
    '量子疾风',
    '脉冲游侠',
    '零界先驱',
    '相位跃迁',
    '奇点猎手',
    '星轨脉冲',
    '风洞行者',
    'Nova',
    'Vortex',
    'Zephyr',
    'Aether',
  ];

  function generateRandomCallsign() {
    const pre = CALLSIGN_PREFIXES[Math.floor(Math.random() * CALLSIGN_PREFIXES.length)];
    const num = Math.floor(100 + Math.random() * 900);
    return `${pre}-${num}`.slice(0, 14);
  }

  function generateAutoSecret() {
    const partA = Math.random().toString(36).slice(2, 8);
    const partB = Date.now().toString(36).slice(-4);
    return ('GS' + partA + partB).slice(0, 14);
  }
  const PUBLIC_BASE_URL = 'https://heojj.github.io/gravity-shift/';

  // Live Supabase Project (Publishable key — safe for public frontend; protected by RLS & private_auth schema)
  const CLOUD_URL = 'https://jxzctbkabhtxiyzmkfhs.supabase.co';
  const CLOUD_KEY = 'sb_publishable_82RG41itBuTypvuTY7gjzg_lWS05oh-';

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

  function downsampleGhost(samples, maxPoints) {
    if (!Array.isArray(samples) || samples.length === 0) return [];
    const cap = maxPoints || 85;
    if (samples.length <= cap) return samples;
    const out = [];
    const step = (samples.length - 1) / (cap - 1);
    for (let i = 0; i < cap; i++) {
      const s = samples[Math.round(i * step)];
      out.push([s[0], s[1], s[2], s[3], s[4], s[5]]);
    }
    return out;
  }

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

  function createDefaultTrainer() {
    return {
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
    };
  }

  async function callRpc(fnName, params) {
    if (typeof fetch === 'undefined') {
      throw new Error('OFFLINE_ENV');
    }
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 7000) : null;
    try {
      const resp = await fetch(`${CLOUD_URL}/rest/v1/rpc/${fnName}`, {
        method: 'POST',
        headers: {
          apikey: CLOUD_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params || {}),
        signal: controller ? controller.signal : undefined,
      });
      const text = await resp.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch (_e) {
        data = text;
      }
      if (!resp.ok) {
        const msg = (data && (data.message || data.hint || data.error)) || `HTTP ${resp.status}`;
        const err = new Error(msg);
        err.isRemoteApiError = true;
        throw err;
      }
      return data;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  class AccountManager {
    constructor() {
      this.accounts = this._loadAccounts();
      this.cloudSession = this._readJson(CLOUD_SESSION_KEY, null); // { token, profile }
      this.cloudOnline = false;
      this.cloudFriends = [];
      this.cloudInbox = [];
      this.cloudHistory = [];
      this.mySquad = null;
      this.squadWeekKey = '';
      this.currentUser = this.cloudSession && this.cloudSession.profile
        ? Object.assign({ isCloud: true }, this.cloudSession.profile)
        : this._loadLocalSession();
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

    _loadLocalSession() {
      const code = this._readJson(SESSION_KEY, null);
      if (!code) return null;
      return this.accounts.find((a) => a.friendCode === code) || null;
    }

    _saveLocalSession() {
      this._writeJson(SESSION_KEY, this.currentUser && !this.currentUser.isCloud ? this.currentUser.friendCode : null);
    }

    _saveCloudSession() {
      this._writeJson(CLOUD_SESSION_KEY, this.cloudSession);
    }

    isCloudLoggedIn() {
      return Boolean(this.cloudSession && this.cloudSession.token && this.currentUser && this.currentUser.isCloud);
    }

    getCurrentUser() {
      return this.currentUser;
    }

    getActiveStorageKey() {
      return this.currentUser
        ? `${GS.CONFIG.STORAGE_KEY}_u_${this.currentUser.friendCode}`
        : GS.CONFIG.STORAGE_KEY;
    }

    // ---- Cloud-first Async Registration & Login (with seamless local fallback if offline) ----
    async registerAsync(username, password, avatarIndex) {
      try {
        const res = await callRpc('gs_register', {
          p_username: String(username || '').trim(),
          p_password: String(password || ''),
          p_avatar: Number(avatarIndex) || 0,
        });
        this.cloudOnline = true;
        this.cloudSession = { token: res.token, profile: res.profile };
        this.currentUser = Object.assign({ isCloud: true }, res.profile);
        this.cloudFriends = [];
        this.cloudInbox = [];
        this.cloudHistory = [];
        this._saveCloudSession();
        this._saveLocalSession();
        return { user: this.currentUser, saveBlob: res.saveBlob || {}, isCloud: true };
      } catch (err) {
        if (err.isRemoteApiError) throw err; // Real validation error (duplicate name / short password)
        // Network unreachable -> fallback to local offline registration
        const local = this.register(username, password, avatarIndex);
        return { user: local, saveBlob: null, isCloud: false };
      }
    }

    // ---- 3-Second Passwordless Quick-Claim Registration (auto-generates strong local secret & avoids name collisions) ----
    async quickRegisterAsync(username, avatarIndex) {
      let cleanName = String(username || '').trim().slice(0, 14);
      if (cleanName.length < 2) cleanName = generateRandomCallsign();
      const autoSecret = generateAutoSecret();
      const av = Number(avatarIndex) || 0;
      let res;
      try {
        res = await this.registerAsync(cleanName, autoSecret, av);
      } catch (err) {
        const msg = String((err && err.message) || '');
        if (err && err.isRemoteApiError && /已存在|已被占用|duplicate|exists|taken/i.test(msg)) {
          const suffix = String(Math.floor(10 + Math.random() * 90));
          const retryName = (cleanName.slice(0, 11) + '-' + suffix).slice(0, 14);
          res = await this.registerAsync(retryName, autoSecret, av);
        } else {
          throw err;
        }
      }
      this._writeJson(QUICK_SECRET_KEY, {
        username: res.user.username,
        friendCode: res.user.friendCode,
        secret: autoSecret,
      });
      return Object.assign({ quickSecret: autoSecret }, res);
    }

    getQuickRecoveryInfo() {
      const info = this._readJson(QUICK_SECRET_KEY, null);
      if (!info || !this.currentUser) return null;
      if (info.friendCode !== this.currentUser.friendCode) return null;
      return info;
    }

    async loginAsync(username, password) {
      try {
        const res = await callRpc('gs_login', {
          p_username: String(username || '').trim(),
          p_password: String(password || ''),
        });
        this.cloudOnline = true;
        this.cloudSession = { token: res.token, profile: res.profile };
        this.currentUser = Object.assign({ isCloud: true }, res.profile);
        this._saveCloudSession();
        this._saveLocalSession();
        await this.refreshCloudSocialAsync();
        return { user: this.currentUser, saveBlob: res.saveBlob || null, isCloud: true };
      } catch (err) {
        if (err.isRemoteApiError) throw err; // Wrong password or nonexistent user
        const local = this.login(username, password);
        return { user: local, saveBlob: null, isCloud: false };
      }
    }

    async restoreCloudSessionAsync() {
      if (!this.cloudSession || !this.cloudSession.token) return null;
      try {
        const res = await callRpc('gs_me', { p_token: this.cloudSession.token });
        this.cloudOnline = true;
        this.cloudSession.profile = res.profile;
        this.currentUser = Object.assign({ isCloud: true }, res.profile);
        this._saveCloudSession();
        await this.refreshCloudSocialAsync();
        return { user: this.currentUser, saveBlob: res.saveBlob || null };
      } catch (err) {
        if (err.isRemoteApiError) {
          // Session expired
          this.logout();
        }
        return null;
      }
    }

    async refreshCloudSocialAsync() {
      if (!this.isCloudLoggedIn()) return;
      try {
        const [friends, pkData] = await Promise.all([
          callRpc('gs_get_friends', { p_token: this.cloudSession.token }),
          callRpc('gs_get_pk_inbox', { p_token: this.cloudSession.token }),
        ]);
        this.cloudOnline = true;
        this.cloudFriends = Array.isArray(friends) ? friends : [];
        this.cloudInbox = pkData && Array.isArray(pkData.inbox) ? pkData.inbox : [];
        this.cloudHistory = pkData && Array.isArray(pkData.history) ? pkData.history : [];
        this.fetchMySquadAsync().catch(() => {});
      } catch (_err) {
        // Keep last cached cloud lists
      }
    }

    async syncCloudSaveAsync(storage, dailyMeta) {
      if (!this.isCloudLoggedIn() || !storage) return false;
      try {
        const endless = storage.getEndlessStats();
        // Exclude bulky ghost traces from cloud save blob to keep sync instant & light
        const compactBlob = {
          unlockedLevel: storage.getUnlockedLevel(),
          levels: storage.data.levels,
          records: (storage.data.records || []).slice(0, 12),
          endless: storage.data.endless,
          dailyBest: storage.data.dailyBest,
          achievements: storage.data.achievements,
          characterId: storage.getSettings().characterId || 'explorer',
          paintId: storage.getSettings().paintId || 'default',
          flipFxId: storage.getSettings().flipFxId || 'classic',
          trailId: storage.getSettings().trailId || 'default',
          season: storage.getSeasonState ? storage.getSeasonState() : null,
          bossRush: storage.getBossRushStats ? storage.getBossRushStats() : null,
          weeklyWorkshop: storage.getWeeklyWorkshopStats ? storage.getWeeklyWorkshopStats() : null,
          loginBonusClaimed: Boolean(storage.data && storage.data.loginBonusClaimed),
          checkIn: storage.getCheckInState ? storage.data.checkIn : null,
          referral: storage.getReferralState ? storage.data.referral : null,
          workshopFavorites: storage.getWorkshopFavorites ? storage.getWorkshopFavorites() : [],
          workshopLiked: storage.data && Array.isArray(storage.data.workshopLiked) ? storage.data.workshopLiked : [],
          mutators: storage.getActiveMutators ? storage.getActiveMutators() : [],
          coopClears: storage.getCoopClears ? storage.getCoopClears() : 0,
          joinedSquad: storage.hasJoinedSquad ? storage.hasJoinedSquad() : false,
          squadPointsContributed: storage.getSquadPointsContributed ? storage.getSquadPointsContributed() : 0,
          tacticalPerks: storage.getSettings().tacticalPerks !== false,
          keybinds: storage.getSettings().keybinds || null,
          touchScale: storage.getSettings().touchScale,
          touchOpacity: storage.getSettings().touchOpacity,
          touchSwap: Boolean(storage.getSettings().touchSwap),
          graphicsQuality: storage.getSettings().graphicsQuality || 'high',
        };
        await callRpc('gs_sync_save', {
          p_token: this.cloudSession.token,
          p_total_score: storage.getTotalBestScore(),
          p_unlocked_level: storage.getUnlockedLevel(),
          p_endless_best: endless.bestScore || 0,
          p_endless_meters: endless.bestMeters || 0,
          p_save_blob: compactBlob,
          p_daily_key: dailyMeta ? dailyMeta.dailyKey : null,
          p_daily_score: dailyMeta ? dailyMeta.score : 0,
          p_daily_meters: dailyMeta ? dailyMeta.meters : 0,
        });
        this.cloudOnline = true;
        return true;
      } catch (_err) {
        return false;
      }
    }

    getClientInstanceId() {
      if (!this._clientInstanceId) {
        this._clientInstanceId =
          'gs_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36).slice(-5);
      }
      return this._clientInstanceId;
    }

    async pingActivityAsync(meta) {
      if (typeof fetch !== 'function') return false;
      try {
        const m = meta || {};
        await callRpc('gs_ping_activity', {
          p_client_id: this.getClientInstanceId(),
          p_token: this.cloudSession && this.cloudSession.token ? this.cloudSession.token : null,
          p_display_name: m.displayName || '游客',
          p_state: m.state || 'MENU',
          p_mode: m.mode || 'MENU',
          p_level_id: typeof m.levelId === 'number' ? m.levelId : null,
          p_character_id: m.characterId || 'explorer',
          p_room_code: m.roomCode || null,
          p_app_version:
            (GS.getLocalChannelVersion ? GS.getLocalChannelVersion() : GS.APP_VERSION || '2.8.1') +
            '-' +
            (GS.getClientPlatform && GS.getClientPlatform() === 'mobile' ? 'm' : 'pc'),
        });
        return true;
      } catch (_err) {
        return false;
      }
    }

    async fetchWorldRecordAsync(trackKey) {
      if (!trackKey) return null;
      try {
        const res = await callRpc('gs_get_world_record', { p_track_key: String(trackKey) });
        return res && res.record ? res.record : null;
      } catch (_err) {
        return null;
      }
    }

    async fetchWorldRecordsListAsync(limit) {
      try {
        const rows = await callRpc('gs_list_world_records', { p_limit: Math.max(1, Math.min(60, Number(limit) || 40)) });
        return Array.isArray(rows) ? rows : [];
      } catch (_err) {
        return [];
      }
    }

    async submitWorldRecordAsync(trackKey, payload) {
      if (!trackKey || !payload || !Array.isArray(payload.ghost) || payload.ghost.length < 2) return null;
      // Downsample ghost to <= 600 points (~10Hz) while preserving first & last frames
      const raw = payload.ghost;
      const step = Math.max(1, Math.ceil(raw.length / 580));
      const compact = [];
      for (let i = 0; i < raw.length; i += step) compact.push(raw[i]);
      if (compact[compact.length - 1] !== raw[raw.length - 1]) compact.push(raw[raw.length - 1]);
      try {
        return await callRpc('gs_submit_world_record', {
          p_track_key: String(trackKey),
          p_holder_name: payload.holderName || '探索者',
          p_holder_code: payload.holderCode || null,
          p_character_id: payload.characterId || 'explorer',
          p_paint_id: payload.paintId || 'default',
          p_time: Number(Number(payload.time || 0).toFixed(2)),
          p_score: Math.round(Number(payload.score) || 0),
          p_deaths: Math.max(0, Math.round(Number(payload.deaths) || 0)),
          p_ghost: compact,
        });
      } catch (_err) {
        return null;
      }
    }

    async fetchWorkshopLevelsAsync(sort) {
      const res = await callRpc('gs_workshop_list', { p_sort: sort || 'hot', p_limit: 40 });
      return res && Array.isArray(res.levels) ? res.levels : [];
    }

    async publishWorkshopLevelAsync(title, shareCode, clearTime, fallbackName) {
      return callRpc('gs_workshop_publish', {
        p_token: this.cloudSession && this.cloudSession.token ? this.cloudSession.token : null,
        p_author_name: fallbackName || '探索者',
        p_title: title,
        p_share_code: shareCode,
        p_clear_time: Number(clearTime) || 10,
      });
    }

    async recordWorkshopRunAsync(levelId, cleared, time, playerName) {
      if (!levelId) return null;
      try {
        return await callRpc('gs_workshop_record_run', {
          p_level_id: levelId,
          p_cleared: Boolean(cleared),
          p_time: typeof time === 'number' ? Number(time.toFixed(2)) : null,
          p_player_name: playerName || '探索者',
        });
      } catch (_err) {
        return null;
      }
    }

    async likeWorkshopLevelAsync(levelId) {
      const res = await callRpc('gs_workshop_like', { p_level_id: levelId });
      return res && typeof res.likes === 'number' ? res.likes : 0;
    }

    async fetchActiveAnnouncementAsync(platform) {
      try {
        const plat = platform || (GS.getClientPlatform ? GS.getClientPlatform() : 'all');
        const res = await callRpc('gs_get_active_announcement', { p_platform: plat });
        return res && res.announcement ? res.announcement : null;
      } catch (_err) {
        return null;
      }
    }

    async fetchRemoteVersionAsync() {
      if (typeof fetch !== 'function') return null;
      const bust = 't=' + Date.now();
      const urls = [];
      try {
        if (typeof location !== 'undefined' && location.protocol && location.protocol.startsWith('http')) {
          urls.push(`version.json?${bust}`);
        }
      } catch (_e) {
        // ignore
      }
      urls.push(`https://heojj.github.io/gravity-shift/version.json?${bust}`);
      for (const u of urls) {
        try {
          const res = await fetch(u, { cache: 'no-store' });
          if (res && res.ok) {
            const data = await res.json();
            if (data && data.version) return data;
          }
        } catch (_err) {
          // try next fallback URL
        }
      }
      return null;
    }

    async addFriendAsync(rawInput, storageStatsLookup) {
      if (!this.currentUser) {
        throw new Error('请先注册或登录游戏账号后再添加好友');
      }
      const trimmed = String(rawInput || '').trim();
      if (!trimmed) throw new Error('请输入好友用户名、好友 ID (GS-XXXXXX) 或名片码');

      let queryCode = trimmed;
      if (trimmed.includes('GSF1:')) {
        const card = decodeFriendCard(trimmed);
        queryCode = card.friendCode;
      }

      if (this.isCloudLoggedIn()) {
        const added = await callRpc('gs_add_friend', {
          p_token: this.cloudSession.token,
          p_query: queryCode,
        });
        await this.refreshCloudSocialAsync();
        return { friend: added, updated: false, isCloud: true };
      }

      return this.addFriend(rawInput, storageStatsLookup);
    }

    async removeFriendAsync(friendCode) {
      if (this.isCloudLoggedIn()) {
        await callRpc('gs_remove_friend', {
          p_token: this.cloudSession.token,
          p_target_code: friendCode,
        });
        await this.refreshCloudSocialAsync();
        return true;
      }
      return this.removeFriend(friendCode);
    }

    async sendCloudPkAsync(toCode, levelId, result, ghost) {
      if (!this.isCloudLoggedIn() || !toCode || toCode === 'GS-ARIA01') return null;
      try {
        return await callRpc('gs_send_pk', {
          p_token: this.cloudSession.token,
          p_to_code: toCode,
          p_level_id: levelId,
          p_score: result.score,
          p_time: Number(result.time.toFixed(2)),
          p_deaths: result.deaths,
          p_rank: result.rank,
          p_ghost: downsampleGhost(ghost, 85),
        });
      } catch (_err) {
        return null;
      }
    }

    async completeCloudPkAsync(pkId, score, time) {
      if (!this.isCloudLoggedIn() || !pkId) return null;
      try {
        const res = await callRpc('gs_complete_pk', {
          p_token: this.cloudSession.token,
          p_pk_id: pkId,
          p_score: score,
          p_time: Number(time.toFixed(2)),
        });
        await this.refreshCloudSocialAsync();
        return res;
      } catch (_err) {
        return null;
      }
    }

    async fetchGlobalLeaderboardAsync(mode) {
      try {
        const rows = await callRpc('gs_get_leaderboard', { p_mode: mode || 'CAMPAIGN_TOTAL' });
        this.cloudOnline = true;
        return Array.isArray(rows) ? rows : [];
      } catch (_err) {
        return [];
      }
    }

    async submitWeeklyWorkshopScoreAsync(payload) {
      if (!payload || !payload.weekKey || !payload.levelId) return null;
      try {
        const res = await callRpc('gs_submit_weekly_workshop_score', {
          p_week_key: String(payload.weekKey),
          p_level_id: Number(payload.levelId),
          p_player_key: String(payload.playerKey || 'guest:explorer'),
          p_player_name: String(payload.playerName || '探索者'),
          p_friend_code: payload.friendCode || null,
          p_character_id: payload.characterId || 'explorer',
          p_paint_id: payload.paintId || 'default',
          p_time: Number(Number(payload.time || 0).toFixed(2)),
          p_score: Math.round(Number(payload.score) || 0),
          p_deaths: Math.max(0, Math.round(Number(payload.deaths) || 0)),
        });
        this.cloudOnline = true;
        return res;
      } catch (_err) {
        return null;
      }
    }

    async fetchWeeklyWorkshopLeaderboardAsync(weekKey, limit) {
      try {
        const wk = weekKey || (GS.WeeklyWorkshop ? GS.WeeklyWorkshop.getCurrentWeekKey() : '');
        const rows = await callRpc('gs_get_weekly_workshop_leaderboard', {
          p_week_key: String(wk),
          p_limit: Math.max(1, Math.min(50, Number(limit) || 20)),
        });
        this.cloudOnline = true;
        return Array.isArray(rows) ? rows : [];
      } catch (_err) {
        return [];
      }
    }

    async submitBossRushScoreAsync(payload) {
      if (!payload || typeof payload.time !== 'number') return null;
      try {
        const res = await callRpc('gs_submit_boss_rush_score', {
          p_player_key: String(payload.playerKey || 'guest:explorer'),
          p_player_name: String(payload.playerName || '探索者'),
          p_friend_code: payload.friendCode || null,
          p_character_id: payload.characterId || 'explorer',
          p_paint_id: payload.paintId || 'default',
          p_time: Number(Number(payload.time || 0).toFixed(2)),
          p_score: Math.round(Number(payload.score) || 0),
          p_deaths: Math.max(0, Math.round(Number(payload.deaths) || 0)),
          p_stage_times: Array.isArray(payload.stageTimes) ? payload.stageTimes : null,
        });
        this.cloudOnline = true;
        return res;
      } catch (_err) {
        return null;
      }
    }

    async fetchBossRushLeaderboardAsync(limit) {
      try {
        const rows = await callRpc('gs_get_boss_rush_leaderboard', {
          p_limit: Math.max(1, Math.min(50, Number(limit) || 30)),
        });
        this.cloudOnline = true;
        return Array.isArray(rows) ? rows : [];
      } catch (_err) {
        return [];
      }
    }

    // ---- v4.0.0 Interstellar Squad & Weekly Tournament Methods (Cloud + Offline Fallback) ----
    getMySquad() {
      if (this.mySquad) return this.mySquad;
      if (!this.isCloudLoggedIn() && this.currentUser) {
        const local = this._readJson(LOCAL_SQUAD_KEY, null);
        if (local && local.ownerCode === this.currentUser.friendCode) {
          this.mySquad = local;
          return local;
        }
      }
      return null;
    }

    async fetchMySquadAsync(weekKey) {
      const wk = weekKey || (GS.WeeklyWorkshop ? GS.WeeklyWorkshop.getCurrentWeekKey() : '');
      if (this.isCloudLoggedIn()) {
        try {
          const res = await callRpc('gs_get_my_squad', {
            p_token: this.cloudSession.token,
            p_week_key: wk || null,
          });
          this.cloudOnline = true;
          this.squadWeekKey = (res && res.weekKey) || wk;
          this.mySquad = res && res.squad ? res.squad : null;
          return this.mySquad;
        } catch (_err) {
          return this.mySquad;
        }
      }
      const local = this._readJson(LOCAL_SQUAD_KEY, null);
      if (local && this.currentUser && local.ownerCode === this.currentUser.friendCode) {
        this.mySquad = local;
        this.squadWeekKey = wk;
        return local;
      }
      this.mySquad = null;
      return null;
    }

    async createSquadAsync(name, tag, emblem, motto) {
      const cleanName = String(name || '').trim().slice(0, 16);
      const cleanTag = String(tag || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      const cleanEmblem = String(emblem || '✦').trim().slice(0, 4) || '✦';
      const cleanMotto = String(motto || '').trim().slice(0, 48);
      if (cleanName.length < 2) throw new Error('战队名称长度需为 2~16 个字符');
      if (cleanTag.length < 2) throw new Error('战队缩写 TAG 需为 2~4 位英文字母或数字');

      if (this.isCloudLoggedIn()) {
        const res = await callRpc('gs_create_squad', {
          p_token: this.cloudSession.token,
          p_name: cleanName,
          p_tag: cleanTag,
          p_emblem: cleanEmblem,
          p_motto: cleanMotto,
        });
        this.cloudOnline = true;
        this.squadWeekKey = (res && res.weekKey) || '';
        this.mySquad = res && res.squad ? res.squad : null;
        return this.mySquad;
      }

      if (!this.currentUser) throw new Error('请先登录或 3 秒领号后再创建星际战队');
      const wk = GS.WeeklyWorkshop ? GS.WeeklyWorkshop.getCurrentWeekKey() : '2026-W52';
      const code = 'SQ' + hashStr(cleanName + Date.now()).slice(0, 4).toUpperCase();
      const localSq = {
        id: Date.now(),
        code,
        tag: cleanTag,
        name: cleanName,
        emblem: cleanEmblem,
        motto: cleanMotto,
        leaderCode: this.currentUser.friendCode,
        ownerCode: this.currentUser.friendCode,
        maxMembers: 20,
        totalPoints: 0,
        weeklyPoints: 0,
        weeklyRuns: 0,
        weeklyRank: 1,
        myRole: 'leader',
        myTotalPoints: 0,
        memberCount: 1,
        isLocal: true,
        members: [
          {
            friendCode: this.currentUser.friendCode,
            username: this.currentUser.username,
            avatar: this.currentUser.avatar || 0,
            role: 'leader',
            totalPoints: 0,
            weeklyPoints: 0,
            weeklyRuns: 0,
          },
        ],
      };
      this.mySquad = localSq;
      this.squadWeekKey = wk;
      this._writeJson(LOCAL_SQUAD_KEY, localSq);
      return localSq;
    }

    async joinSquadAsync(codeOrTag) {
      const clean = String(codeOrTag || '').trim().toUpperCase();
      if (!clean) throw new Error('请输入 6 位战队邀请码或缩写 TAG');
      if (this.isCloudLoggedIn()) {
        const res = await callRpc('gs_join_squad', {
          p_token: this.cloudSession.token,
          p_code: clean,
        });
        this.cloudOnline = true;
        this.squadWeekKey = (res && res.weekKey) || '';
        this.mySquad = res && res.squad ? res.squad : null;
        return this.mySquad;
      }
      throw new Error('加入全服战队需先登录云端探索者账号');
    }

    async leaveSquadAsync() {
      if (this.isCloudLoggedIn()) {
        await callRpc('gs_leave_squad', { p_token: this.cloudSession.token });
        this.mySquad = null;
        return true;
      }
      this.mySquad = null;
      this._writeJson(LOCAL_SQUAD_KEY, null);
      return true;
    }

    async contributeSquadPointsAsync(points, mode, weekKey) {
      const pts = Math.max(0, Math.min(1500, Math.round(Number(points) || 0)));
      if (pts <= 0) return null;
      const wk = weekKey || (GS.WeeklyWorkshop ? GS.WeeklyWorkshop.getCurrentWeekKey() : '');
      if (this.isCloudLoggedIn()) {
        try {
          const res = await callRpc('gs_contribute_squad_points', {
            p_token: this.cloudSession.token,
            p_week_key: wk || null,
            p_points: pts,
            p_mode: String(mode || 'campaign'),
          });
          if (res && res.ok && this.mySquad) {
            this.mySquad.weeklyPoints = Number(res.squadWeeklyPoints) || (this.mySquad.weeklyPoints || 0) + pts;
            this.mySquad.totalPoints = (Number(this.mySquad.totalPoints) || 0) + pts;
          }
          return res;
        } catch (_err) {
          return null;
        }
      }
      const local = this.getMySquad();
      if (local && local.isLocal) {
        local.weeklyPoints = (local.weeklyPoints || 0) + pts;
        local.totalPoints = (local.totalPoints || 0) + pts;
        local.weeklyRuns = (local.weeklyRuns || 0) + 1;
        if (local.members && local.members[0]) {
          local.members[0].weeklyPoints = (local.members[0].weeklyPoints || 0) + pts;
          local.members[0].totalPoints = (local.members[0].totalPoints || 0) + pts;
          local.members[0].weeklyRuns = (local.members[0].weeklyRuns || 0) + 1;
        }
        this._writeJson(LOCAL_SQUAD_KEY, local);
        return { ok: true, added: pts, squadWeeklyPoints: local.weeklyPoints, isLocal: true };
      }
      return null;
    }

    async fetchSquadTournamentLeaderboardAsync(weekKey, limit) {
      try {
        const wk = weekKey || (GS.WeeklyWorkshop ? GS.WeeklyWorkshop.getCurrentWeekKey() : '');
        const rows = await callRpc('gs_get_squad_tournament_leaderboard', {
          p_week_key: wk || null,
          p_limit: Math.max(1, Math.min(50, Number(limit) || 30)),
        });
        this.cloudOnline = true;
        return Array.isArray(rows) ? rows : [];
      } catch (_err) {
        const local = this.getMySquad();
        if (local) {
          return [
            {
              rank: 1,
              squad_id: local.id,
              code: local.code,
              tag: local.tag,
              name: local.name,
              emblem: local.emblem,
              motto: local.motto,
              member_count: local.memberCount || 1,
              weekly_points: local.weeklyPoints || 0,
              weekly_runs: local.weeklyRuns || 0,
              total_points: local.totalPoints || 0,
              leader_name: this.currentUser ? this.currentUser.username : '探索者',
            },
          ];
        }
        return [];
      }
    }

    async fetchOpenSquadsAsync(limit) {
      try {
        const rows = await callRpc('gs_list_open_squads', {
          p_limit: Math.max(1, Math.min(30, Number(limit) || 16)),
        });
        this.cloudOnline = true;
        return Array.isArray(rows) ? rows : [];
      } catch (_err) {
        return [];
      }
    }

    // ---- Synchronous Local Fallback Methods (also used in unit tests & offline mode) ----
    register(username, password, avatarIndex) {
      const name = String(username || '').trim();
      const pw = String(password || '');
      if (name.length < 2 || name.length > 14) throw new Error('用户名长度需为 2~14 个字符');
      if (pw.length < 4) throw new Error('密码长度至少为 4 位');
      if (this.accounts.some((a) => a.username.toLowerCase() === name.toLowerCase())) {
        throw new Error('该用户名已注册，请直接登录或更换用户名');
      }
      const account = {
        friendCode: makeFriendCode(name),
        username: name,
        passwordHash: hashPassword(name, pw),
        avatar: Math.max(0, Math.min(AVATARS.length - 1, Number(avatarIndex) || 0)),
        createdAt: new Date().toISOString().slice(0, 10),
        friends: [createDefaultTrainer()],
        pkHistory: [],
      };
      this.accounts.push(account);
      this.currentUser = account;
      this.cloudSession = null;
      this._saveAccounts();
      this._saveCloudSession();
      this._saveLocalSession();
      return account;
    }

    login(username, password) {
      const name = String(username || '').trim();
      const pw = String(password || '');
      const acc = this.accounts.find((a) => a.username.toLowerCase() === name.toLowerCase());
      if (!acc) throw new Error('账号不存在，请先注册');
      if (acc.passwordHash !== hashPassword(acc.username, pw)) throw new Error('密码不正确');
      if (!Array.isArray(acc.friends) || acc.friends.length === 0) acc.friends = [createDefaultTrainer()];
      if (!Array.isArray(acc.pkHistory)) acc.pkHistory = [];
      this.currentUser = acc;
      this.cloudSession = null;
      this._saveCloudSession();
      this._saveLocalSession();
      return acc;
    }

    logout() {
      this.currentUser = null;
      this.cloudSession = null;
      this.cloudFriends = [];
      this.cloudInbox = [];
      this.cloudHistory = [];
      this.mySquad = null;
      this.squadWeekKey = '';
      this._saveCloudSession();
      this._saveLocalSession();
    }

    getFriends() {
      if (this.isCloudLoggedIn()) {
        return [createDefaultTrainer()].concat(this.cloudFriends);
      }
      if (!this.currentUser) return [createDefaultTrainer()];
      if (!Array.isArray(this.currentUser.friends)) this.currentUser.friends = [createDefaultTrainer()];
      return this.currentUser.friends;
    }

    getPkInbox() {
      return this.isCloudLoggedIn() ? this.cloudInbox : [];
    }

    getPkHistory() {
      if (this.isCloudLoggedIn()) return this.cloudHistory;
      if (!this.currentUser || !Array.isArray(this.currentUser.pkHistory)) return [];
      return this.currentUser.pkHistory;
    }

    addFriend(rawInput, storageStatsLookup) {
      if (!this.currentUser) throw new Error('请先注册或登录游戏账号后再添加好友');
      const trimmed = String(rawInput || '').trim();
      if (!trimmed) throw new Error('请输入好友名片码、链接或好友 ID');
      let friendData = null;
      if (trimmed.includes('GSF1:')) {
        friendData = decodeFriendCard(trimmed);
      } else {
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
          throw new Error('未找到该账号，请联网搜索或使用好友名片码 (GSF1:...)');
        }
      }
      if (friendData.friendCode === this.currentUser.friendCode) throw new Error('不能添加自己为好友');
      const list = this.currentUser.friends || [createDefaultTrainer()];
      const existing = list.find((f) => f.friendCode === friendData.friendCode);
      if (existing) {
        Object.assign(existing, friendData);
        this._saveAccounts();
        return { friend: existing, updated: true };
      }
      const entry = Object.assign({ wins: 0, losses: 0, draws: 0, addedAt: new Date().toISOString().slice(0, 10) }, friendData);
      list.push(entry);
      this.currentUser.friends = list;
      this._saveAccounts();
      return { friend: entry, updated: false };
    }

    removeFriend(friendCode) {
      if (!this.currentUser || this.currentUser.isCloud) return false;
      const list = this.currentUser.friends || [];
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

      if (this.currentUser && !this.currentUser.isCloud) {
        const list = this.currentUser.friends || [createDefaultTrainer()];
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
  }

  // Weekly Official Workshop Challenge rotation helpers (UTC ISO-8601 week)
  function getIsoWeekInfo(dateOverride) {
    const now = dateOverride ? new Date(dateOverride) : new Date();
    const utc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const dayNum = utc.getUTCDay() || 7;
    utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
    const weekKey = `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
    const weekSeq = utc.getUTCFullYear() * 53 + weekNo;
    return { weekKey, weekNo, year: utc.getUTCFullYear(), weekSeq };
  }

  function getWeekCountdownText(dateOverride) {
    const now = dateOverride ? new Date(dateOverride) : new Date();
    const day = now.getUTCDay() || 7; // Mon=1 .. Sun=7
    const nextMondayUtc = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + (8 - day),
      0,
      0,
      0
    );
    const diffMs = Math.max(0, nextMondayUtc - now.getTime());
    const days = Math.floor(diffMs / 86400000);
    const hours = Math.floor((diffMs % 86400000) / 3600000);
    return days > 0 ? `距下期换图 ${days} 天 ${hours} 小时` : `距下期换图 ${hours} 小时`;
  }

  function pickWeeklyFeaturedMap(levels, weekKeyOrDate) {
    if (!Array.isArray(levels) || !levels.length) return null;
    const pool = levels.filter((lv) => lv && lv.featured).sort((a, b) => (a.id || 0) - (b.id || 0));
    const list = pool.length ? pool : levels.slice().sort((a, b) => (a.id || 0) - (b.id || 0));
    let seq = 0;
    if (typeof weekKeyOrDate === 'string' && /^\d{4}-W\d{2}$/.test(weekKeyOrDate)) {
      const [y, w] = weekKeyOrDate.split('-W').map((n) => parseInt(n, 10) || 0);
      seq = y * 53 + w;
    } else {
      seq = getIsoWeekInfo(weekKeyOrDate).weekSeq;
    }
    return list[Math.abs(seq) % list.length];
  }

  function aggregateWorkshopCreators(levels) {
    const map = new Map();
    for (const lv of Array.isArray(levels) ? levels : []) {
      const name = String(lv.author_name || '匿名架构师').trim() || '匿名架构师';
      let rec = map.get(name);
      if (!rec) {
        rec = { authorName: name, maps: 0, featured: 0, plays: 0, clears: 0, likes: 0, score: 0 };
        map.set(name, rec);
      }
      rec.maps += 1;
      if (lv.featured) rec.featured += 1;
      rec.plays += Number(lv.plays) || 0;
      rec.clears += Number(lv.clears) || 0;
      rec.likes += Number(lv.likes) || 0;
      rec.score = rec.likes * 15 + rec.plays * 3 + rec.featured * 25 + rec.maps * 10;
    }
    return Array.from(map.values()).sort((a, b) => b.score - a.score || b.likes - a.likes || b.maps - a.maps);
  }

  function filterWorkshopLevels(levels, opts) {
    const cfg = opts || {};
    const q = String(cfg.query || '').trim().toLowerCase();
    const filter = cfg.filter || 'all';
    const favSet = new Set(Array.isArray(cfg.favorites) ? cfg.favorites.map(Number) : []);
    let list = (Array.isArray(levels) ? levels : []).filter((lv) => {
      if (filter === 'featured' && !lv.featured) return false;
      if (filter === 'favorites' && !favSet.has(Number(lv.id))) return false;
      if (q) {
        const titleMatch = String(lv.title || '').toLowerCase().includes(q);
        const authorMatch = String(lv.author_name || '').toLowerCase().includes(q);
        if (!titleMatch && !authorMatch) return false;
      }
      return true;
    });
    if (cfg.sort === 'likes') {
      list = list
        .slice()
        .sort((a, b) => (Number(b.likes) || 0) - (Number(a.likes) || 0) || (Number(b.plays) || 0) - (Number(a.plays) || 0));
    }
    return list;
  }

  GS.WeeklyWorkshop = {
    getCurrentWeekKey: (d) => getIsoWeekInfo(d).weekKey,
    getIsoWeekInfo,
    getWeekCountdownText,
    pickWeeklyFeaturedMap,
  };
  GS.WorkshopHelper = {
    aggregateWorkshopCreators,
    filterWorkshopLevels,
  };

  GS.AccountManager = AccountManager;
  GS.AccountCodec = {
    AVATARS,
    generateRandomCallsign,
    generateAutoSecret,
    encodeFriendCard,
    decodeFriendCard,
    encodePkChallenge,
    decodePkChallenge,
    buildTrainerPkChallenge,
    buildFriendUrl: (code) => `${PUBLIC_BASE_URL}?friend=${encodeURIComponent(code)}`,
    buildPkUrl: (code) => `${PUBLIC_BASE_URL}?pk=${encodeURIComponent(code)}`,
  };
})(typeof window !== 'undefined' ? window : globalThis);

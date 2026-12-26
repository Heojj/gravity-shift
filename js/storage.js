(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  const DEFAULT_KEYBINDS = {
    left: 'KeyA',
    right: 'KeyD',
    jump: 'KeyW',
    flip: 'Space',
    restart: 'KeyR',
  };

  const DEFAULT_SETTINGS = {
    bgmEnabled: true,
    sfxEnabled: true,
    bgmVolume: 0.45,
    sfxVolume: 0.7,
    screenShake: true,
    instantRespawn: true,
    showGhost: true,
    touchControls: 'auto', // 'auto' | 'on' | 'off'
    touchScale: 1.0,
    touchOpacity: 0.85,
    touchSwap: false,
    graphicsQuality: 'auto', // 'auto' | 'high' | 'standard'
    keybinds: Object.assign({}, DEFAULT_KEYBINDS),
    playerName: '探索者',
    characterId: 'explorer',
    paintId: 'default',
    flipFxId: 'classic',
    trailId: 'default',
    tacticalPerks: true,
  };

  GS.DEFAULT_KEYBINDS = DEFAULT_KEYBINDS;

  function normalizeSettings(raw) {
    const merged = Object.assign({}, DEFAULT_SETTINGS, raw || {});
    merged.keybinds = Object.assign({}, DEFAULT_KEYBINDS, (raw && raw.keybinds) || {});
    merged.touchScale = Math.max(0.75, Math.min(1.35, Number(merged.touchScale) || 1.0));
    merged.touchOpacity = Math.max(0.35, Math.min(1.0, Number(merged.touchOpacity) || 0.85));
    merged.touchSwap = Boolean(merged.touchSwap);
    merged.graphicsQuality =
      merged.graphicsQuality === 'standard' || merged.graphicsQuality === 'high' ? merged.graphicsQuality : 'auto';
    return merged;
  }

  function createEmptySave() {
    return {
      unlockedLevel: 1,
      settings: normalizeSettings(null),
      levels: {}, // { [levelId]: { bestScore, bestTime, minDeaths, bestRank, relicCollected, clears } }
      records: [], // [{ levelId, levelName, score, time, deaths, rank, date }]
      ghosts: {}, // { [levelId]: { time, samples: [[t10, x, y, f, gv], ...] } }
      endless: { bestScore: 0, bestMeters: 0, bestChunks: 0 },
      dailyBest: {}, // { [YYYY-MM-DD]: { bestScore, bestMeters, bestChunks } }
      achievements: {}, // { [achievementId]: dateString }
      rivals: [], // [{ name, mode, score, metric, rank, date, sig, isSelf? }]
      season: {
        xp: 0,
        dailyDate: '',
        dailyProgress: {},
        dailyClaimed: {},
        weeklyKey: '',
        weeklyProgress: {},
        weeklyClaimed: {},
        weeklyTotalClaimed: 0,
      },
      bossRush: { bestScore: 0, bestTime: null, clears: 0 },
      weeklyWorkshop: { clears: 0, weeks: {} },
      loginBonusClaimed: false,
      checkIn: { daysClaimed: 0, lastClaimDate: null, totalCheckIns: 0 },
      referral: { invitedBy: null, referredCount: 0 },
      workshopFavorites: [],
      workshopLiked: [],
      mutators: [],
      coopClears: 0,
      joinedSquad: false,
      squadPointsContributed: 0,
    };
  }

  class StorageManager {
    constructor(customKey) {
      this.key = customKey || GS.CONFIG.STORAGE_KEY;
      this.data = this.load();
    }

    switchStorageKey(newKey, migrateCurrentIfEmpty) {
      const nextKey = newKey || GS.CONFIG.STORAGE_KEY;
      if (nextKey === this.key) return;
      const prevData = this.data;
      this.key = nextKey;
      const existingRaw = typeof localStorage !== 'undefined' ? localStorage.getItem(this.key) : null;
      if (!existingRaw && migrateCurrentIfEmpty && prevData) {
        this.data = JSON.parse(JSON.stringify(prevData));
        this.save();
      } else {
        this.data = this.load();
      }
    }

    mergeCloudSave(blob) {
      if (!blob || typeof blob !== 'object') return;
      const rankOrder = { S: 4, A: 3, B: 2, C: 1 };
      if (typeof blob.unlockedLevel === 'number') {
        this.data.unlockedLevel = Math.max(this.data.unlockedLevel || 1, blob.unlockedLevel);
      }
      if (blob.levels && typeof blob.levels === 'object') {
        for (const id of Object.keys(blob.levels)) {
          const remote = blob.levels[id];
          const cur = this.data.levels[id];
          if (!cur) {
            this.data.levels[id] = Object.assign({}, remote);
          } else {
            cur.bestScore = Math.max(cur.bestScore || 0, remote.bestScore || 0);
            cur.bestTime = Math.min(cur.bestTime || 9999, remote.bestTime || 9999);
            cur.minDeaths = Math.min(cur.minDeaths ?? 999, remote.minDeaths ?? 999);
            if ((rankOrder[remote.bestRank] || 0) > (rankOrder[cur.bestRank] || 0)) {
              cur.bestRank = remote.bestRank;
            }
            cur.relicCollected = Boolean(cur.relicCollected || remote.relicCollected);
          }
        }
      }
      if (blob.endless && typeof blob.endless === 'object') {
        const curE = this.getEndlessStats();
        this.data.endless = {
          bestScore: Math.max(curE.bestScore, Number(blob.endless.bestScore) || 0),
          bestMeters: Math.max(curE.bestMeters, Number(blob.endless.bestMeters) || 0),
          bestChunks: Math.max(curE.bestChunks, Number(blob.endless.bestChunks) || 0),
        };
      }
      if (blob.bossRush && typeof blob.bossRush === 'object') {
        const curB = this.getBossRushStats();
        const rTime = Number(blob.bossRush.bestTime) || null;
        this.data.bossRush = {
          bestScore: Math.max(curB.bestScore, Number(blob.bossRush.bestScore) || 0),
          bestTime: curB.bestTime && rTime ? Math.min(curB.bestTime, rTime) : curB.bestTime || rTime,
          clears: Math.max(curB.clears, Number(blob.bossRush.clears) || 0),
        };
      }
      if (blob.loginBonusClaimed) {
        this.data.loginBonusClaimed = true;
      }
      if (blob.checkIn && typeof blob.checkIn === 'object') {
        const curC = this.getCheckInState();
        const rTotal = Number(blob.checkIn.totalCheckIns) || 0;
        const rDays = Number(blob.checkIn.daysClaimed) || 0;
        const rDate = blob.checkIn.lastClaimDate || null;
        this.data.checkIn = {
          daysClaimed: Math.max(curC.daysClaimed || 0, rDays),
          totalCheckIns: Math.max(curC.totalCheckIns || 0, rTotal),
          lastClaimDate:
            curC.lastClaimDate && rDate
              ? curC.lastClaimDate > rDate
                ? curC.lastClaimDate
                : rDate
              : curC.lastClaimDate || rDate,
        };
      }
      if (blob.referral && typeof blob.referral === 'object') {
        const curR = this.getReferralState();
        this.data.referral = {
          invitedBy: curR.invitedBy || blob.referral.invitedBy || null,
          referredCount: Math.max(curR.referredCount || 0, Number(blob.referral.referredCount) || 0),
        };
      }
      if (Array.isArray(blob.workshopFavorites)) {
        const mergedFav = new Set([...(this.data.workshopFavorites || []), ...blob.workshopFavorites.map(Number).filter(Boolean)]);
        this.data.workshopFavorites = Array.from(mergedFav).slice(0, 120);
      }
      if (Array.isArray(blob.workshopLiked)) {
        const mergedLikes = new Set([...(this.data.workshopLiked || []), ...blob.workshopLiked.map(Number).filter(Boolean)]);
        this.data.workshopLiked = Array.from(mergedLikes).slice(0, 200);
      }
      if (Array.isArray(blob.mutators) && (!Array.isArray(this.data.mutators) || !this.data.mutators.length)) {
        this.data.mutators = GS.MutatorHelper ? GS.MutatorHelper.normalizeIds(blob.mutators) : blob.mutators.slice(0, 5);
      }
      if (typeof blob.coopClears === 'number') {
        this.data.coopClears = Math.max(Number(this.data.coopClears) || 0, Math.floor(blob.coopClears) || 0);
      }
      if (blob.joinedSquad) {
        this.data.joinedSquad = true;
      }
      if (typeof blob.squadPointsContributed === 'number') {
        this.data.squadPointsContributed = Math.max(
          Number(this.data.squadPointsContributed) || 0,
          Math.floor(blob.squadPointsContributed) || 0
        );
      }
      if (blob.weeklyWorkshop && typeof blob.weeklyWorkshop === 'object') {
        const curW = this.getWeeklyWorkshopStats();
        const mergedWeeks = Object.assign({}, curW.weeks || {});
        const remoteWeeks = blob.weeklyWorkshop.weeks || {};
        for (const wk of Object.keys(remoteWeeks)) {
          const rw = remoteWeeks[wk];
          const cw = mergedWeeks[wk];
          if (!cw || (rw && rw.bestTime && (!cw.bestTime || rw.bestTime < cw.bestTime))) {
            mergedWeeks[wk] = Object.assign({}, rw);
          }
        }
        this.data.weeklyWorkshop = {
          clears: Math.max(curW.clears || 0, Number(blob.weeklyWorkshop.clears) || 0, Object.keys(mergedWeeks).length),
          weeks: mergedWeeks,
        };
      }
      if (blob.dailyBest && typeof blob.dailyBest === 'object') {
        for (const k of Object.keys(blob.dailyBest)) {
          const r = blob.dailyBest[k];
          const c = this.data.dailyBest[k];
          if (!c || (r.bestScore || 0) > (c.bestScore || 0)) this.data.dailyBest[k] = r;
        }
      }
      if (blob.achievements && typeof blob.achievements === 'object') {
        this.data.achievements = Object.assign({}, blob.achievements, this.data.achievements);
      }
      if (typeof blob.characterId === 'string' && blob.characterId) {
        this.data.settings.characterId = blob.characterId;
      }
      if (typeof blob.paintId === 'string' && blob.paintId) {
        this.data.settings.paintId = blob.paintId;
      }
      if (typeof blob.flipFxId === 'string' && blob.flipFxId) {
        this.data.settings.flipFxId = blob.flipFxId;
      }
      if (typeof blob.trailId === 'string' && blob.trailId) {
        this.data.settings.trailId = blob.trailId;
      }
      if (blob.season && typeof blob.season === 'object') {
        const curS = this.getSeasonState();
        curS.xp = Math.max(curS.xp || 0, Math.floor(Number(blob.season.xp) || 0));
        curS.weeklyTotalClaimed = Math.max(
          Number(curS.weeklyTotalClaimed) || 0,
          Math.floor(Number(blob.season.weeklyTotalClaimed) || 0)
        );
        if (blob.season.dailyDate && blob.season.dailyDate === curS.dailyDate) {
          const rp = blob.season.dailyProgress || {};
          for (const mk of Object.keys(rp)) {
            curS.dailyProgress[mk] = Math.max(Number(curS.dailyProgress[mk]) || 0, Number(rp[mk]) || 0);
          }
          const rc = blob.season.dailyClaimed || {};
          for (const ck of Object.keys(rc)) {
            if (rc[ck]) curS.dailyClaimed[ck] = true;
          }
        }
        if (blob.season.weeklyKey && blob.season.weeklyKey === curS.weeklyKey) {
          const rwp = blob.season.weeklyProgress || {};
          for (const mk of Object.keys(rwp)) {
            curS.weeklyProgress[mk] = Math.max(Number(curS.weeklyProgress[mk]) || 0, Number(rwp[mk]) || 0);
          }
          const rwc = blob.season.weeklyClaimed || {};
          for (const ck of Object.keys(rwc)) {
            if (rwc[ck]) curS.weeklyClaimed[ck] = true;
          }
        }
      }
      if (typeof blob.tacticalPerks === 'boolean') {
        this.data.settings.tacticalPerks = blob.tacticalPerks;
      }
      if (blob.keybinds && typeof blob.keybinds === 'object') {
        this.data.settings.keybinds = Object.assign({}, DEFAULT_KEYBINDS, blob.keybinds);
      }
      if (typeof blob.touchScale === 'number') this.data.settings.touchScale = blob.touchScale;
      if (typeof blob.touchOpacity === 'number') this.data.settings.touchOpacity = blob.touchOpacity;
      if (typeof blob.touchSwap === 'boolean') this.data.settings.touchSwap = blob.touchSwap;
      if (blob.graphicsQuality === 'standard' || blob.graphicsQuality === 'high' || blob.graphicsQuality === 'auto') {
        this.data.settings.graphicsQuality = blob.graphicsQuality;
      }
      this.data.settings = normalizeSettings(this.data.settings);
      this.reconcileUnlockedLevel();
      this.save();
    }

    static readStatsForKey(key) {
      try {
        if (typeof localStorage === 'undefined') return null;
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const d = JSON.parse(raw);
        let totalScore = 0;
        let maxClearedNext = 1;
        const cap = GS.LEVELS && GS.LEVELS.length ? GS.LEVELS.length : 999;
        if (d.levels) {
          for (const id of Object.keys(d.levels)) {
            const rec = d.levels[id];
            totalScore += Number(rec && rec.bestScore) || 0;
            const numId = Number(id);
            if (Number.isFinite(numId) && rec && (rec.clears > 0 || rec.bestScore > 0 || rec.bestRank)) {
              maxClearedNext = Math.max(maxClearedNext, Math.min(cap, numId + 1));
            }
          }
        }
        return {
          totalScore,
          unlockedLevel: Math.max(1, Number(d.unlockedLevel) || 1, maxClearedNext),
          endlessBest: d.endless ? Number(d.endless.bestScore) || 0 : 0,
        };
      } catch (_err) {
        return null;
      }
    }

    load() {
      try {
        if (typeof localStorage === 'undefined') return createEmptySave();
        const raw = localStorage.getItem(this.key);
        if (!raw) return createEmptySave();
        const parsed = JSON.parse(raw);
        const base = createEmptySave();
        return {
          unlockedLevel: Math.max(1, Number(parsed.unlockedLevel) || 1),
          settings: normalizeSettings(parsed.settings),
          levels: parsed.levels && typeof parsed.levels === 'object' ? parsed.levels : {},
          records: Array.isArray(parsed.records) ? parsed.records.slice(0, 25) : [],
          ghosts: parsed.ghosts && typeof parsed.ghosts === 'object' ? parsed.ghosts : {},
          endless: parsed.endless && typeof parsed.endless === 'object'
            ? {
                bestScore: Number(parsed.endless.bestScore) || 0,
                bestMeters: Number(parsed.endless.bestMeters) || 0,
                bestChunks: Number(parsed.endless.bestChunks) || 0,
              }
            : { bestScore: 0, bestMeters: 0, bestChunks: 0 },
          dailyBest: parsed.dailyBest && typeof parsed.dailyBest === 'object' ? parsed.dailyBest : {},
          achievements: parsed.achievements && typeof parsed.achievements === 'object' ? parsed.achievements : {},
          rivals: Array.isArray(parsed.rivals) ? parsed.rivals.slice(0, 40) : [],
          season:
            parsed.season && typeof parsed.season === 'object'
              ? {
                  xp: Math.max(0, Math.floor(Number(parsed.season.xp) || 0)),
                  dailyDate: String(parsed.season.dailyDate || ''),
                  dailyProgress:
                    parsed.season.dailyProgress && typeof parsed.season.dailyProgress === 'object'
                      ? Object.assign({}, parsed.season.dailyProgress)
                      : {},
                  dailyClaimed:
                    parsed.season.dailyClaimed && typeof parsed.season.dailyClaimed === 'object'
                      ? Object.assign({}, parsed.season.dailyClaimed)
                      : {},
                  weeklyKey: String(parsed.season.weeklyKey || ''),
                  weeklyProgress:
                    parsed.season.weeklyProgress && typeof parsed.season.weeklyProgress === 'object'
                      ? Object.assign({}, parsed.season.weeklyProgress)
                      : {},
                  weeklyClaimed:
                    parsed.season.weeklyClaimed && typeof parsed.season.weeklyClaimed === 'object'
                      ? Object.assign({}, parsed.season.weeklyClaimed)
                      : {},
                  weeklyTotalClaimed: Math.max(0, Math.floor(Number(parsed.season.weeklyTotalClaimed) || 0)),
                }
              : {
                  xp: 0,
                  dailyDate: '',
                  dailyProgress: {},
                  dailyClaimed: {},
                  weeklyKey: '',
                  weeklyProgress: {},
                  weeklyClaimed: {},
                  weeklyTotalClaimed: 0,
                },
          bossRush:
            parsed.bossRush && typeof parsed.bossRush === 'object'
              ? {
                  bestScore: Number(parsed.bossRush.bestScore) || 0,
                  bestTime: parsed.bossRush.bestTime != null ? Number(parsed.bossRush.bestTime) : null,
                  clears: Number(parsed.bossRush.clears) || 0,
                }
              : { bestScore: 0, bestTime: null, clears: 0 },
          weeklyWorkshop:
            parsed.weeklyWorkshop && typeof parsed.weeklyWorkshop === 'object'
              ? {
                  clears: Number(parsed.weeklyWorkshop.clears) || 0,
                  weeks:
                    parsed.weeklyWorkshop.weeks && typeof parsed.weeklyWorkshop.weeks === 'object'
                      ? Object.assign({}, parsed.weeklyWorkshop.weeks)
                      : {},
                }
              : { clears: 0, weeks: {} },
          loginBonusClaimed: Boolean(parsed.loginBonusClaimed),
          checkIn:
            parsed.checkIn && typeof parsed.checkIn === 'object'
              ? {
                  daysClaimed: Number(parsed.checkIn.daysClaimed) || 0,
                  lastClaimDate: parsed.checkIn.lastClaimDate || null,
                  totalCheckIns: Number(parsed.checkIn.totalCheckIns) || 0,
                }
              : { daysClaimed: 0, lastClaimDate: null, totalCheckIns: 0 },
          referral:
            parsed.referral && typeof parsed.referral === 'object'
              ? {
                  invitedBy: parsed.referral.invitedBy || null,
                  referredCount: Number(parsed.referral.referredCount) || 0,
                }
              : { invitedBy: null, referredCount: 0 },
          workshopFavorites: Array.isArray(parsed.workshopFavorites)
            ? parsed.workshopFavorites.map(Number).filter(Boolean).slice(0, 120)
            : [],
          workshopLiked: Array.isArray(parsed.workshopLiked)
            ? parsed.workshopLiked.map(Number).filter(Boolean).slice(0, 200)
            : [],
          mutators: Array.isArray(parsed.mutators)
            ? (GS.MutatorHelper ? GS.MutatorHelper.normalizeIds(parsed.mutators) : parsed.mutators.slice(0, 5))
            : [],
          coopClears: Math.max(0, Math.floor(Number(parsed.coopClears) || 0)),
          joinedSquad: Boolean(parsed.joinedSquad),
          squadPointsContributed: Math.max(0, Math.floor(Number(parsed.squadPointsContributed) || 0)),
        };
      } catch (_err) {
        return createEmptySave();
      }
    }

    save() {
      try {
        if (typeof localStorage === 'undefined') return;
        localStorage.setItem(this.key, JSON.stringify(this.data));
      } catch (_err) {
        // Ignore quota / privacy mode failures gracefully
      }
    }

    getSettings() {
      return this.data.settings;
    }

    updateSettings(partial) {
      Object.assign(this.data.settings, partial);
      this.save();
      return this.data.settings;
    }

    isLevelCleared(levelId) {
      const rec = this.data.levels && this.data.levels[String(levelId)];
      return Boolean(rec && (rec.clears > 0 || rec.bestScore > 0 || rec.bestRank));
    }

    reconcileUnlockedLevel(totalLevels) {
      const cap =
        typeof totalLevels === 'number' && totalLevels > 0
          ? totalLevels
          : GS.LEVELS && GS.LEVELS.length
          ? GS.LEVELS.length
          : 999;
      let nextUnlocked = Math.max(1, Number(this.data.unlockedLevel) || 1);
      const levels = this.data.levels || {};
      for (const key of Object.keys(levels)) {
        const lvlId = Number(key);
        if (Number.isFinite(lvlId) && this.isLevelCleared(lvlId)) {
          nextUnlocked = Math.max(nextUnlocked, Math.min(cap, lvlId + 1));
        }
      }
      nextUnlocked = Math.min(cap, nextUnlocked);
      if (nextUnlocked > (Number(this.data.unlockedLevel) || 1)) {
        this.data.unlockedLevel = nextUnlocked;
        return true;
      }
      return false;
    }

    getUnlockedLevel(totalLevels) {
      if (this.reconcileUnlockedLevel(totalLevels)) {
        this.save();
      }
      return this.data.unlockedLevel;
    }

    getLevelStats(levelId) {
      return this.data.levels[String(levelId)] || null;
    }

    getTotalBestScore() {
      let sum = 0;
      for (const id of Object.keys(this.data.levels)) {
        sum += Number(this.data.levels[id].bestScore) || 0;
      }
      return sum;
    }

    getTotalRelics() {
      let count = 0;
      for (const id of Object.keys(this.data.levels)) {
        if (this.data.levels[id].relicCollected) count += 1;
      }
      return count;
    }

    recordLevelClear(result, totalLevels) {
      const idKey = String(result.levelId);
      const prev = this.data.levels[idKey];
      const rankOrder = { S: 4, A: 3, B: 2, C: 1 };

      const isNewBest = !prev || result.score > prev.bestScore;
      if (!prev) {
        this.data.levels[idKey] = {
          bestScore: result.score,
          bestTime: result.time,
          minDeaths: result.deaths,
          bestRank: result.rank,
          relicCollected: Boolean(result.relicCollected),
          clears: 1,
        };
      } else {
        prev.bestScore = Math.max(prev.bestScore, result.score);
        prev.bestTime = Math.min(prev.bestTime, result.time);
        prev.minDeaths = Math.min(prev.minDeaths, result.deaths);
        if ((rankOrder[result.rank] || 0) > (rankOrder[prev.bestRank] || 0)) {
          prev.bestRank = result.rank;
        }
        prev.relicCollected = prev.relicCollected || Boolean(result.relicCollected);
        prev.clears = (prev.clears || 0) + 1;
      }

      if (result.levelId >= this.data.unlockedLevel && result.levelId < totalLevels) {
        this.data.unlockedLevel = result.levelId + 1;
      }

      this.data.records.unshift({
        levelId: result.levelId,
        levelName: result.levelName,
        score: result.score,
        time: Number(result.time.toFixed(2)),
        deaths: result.deaths,
        rank: result.rank,
        relic: Boolean(result.relicCollected),
        date: new Date().toISOString().slice(0, 10),
      });
      this.data.records.sort((a, b) => b.score - a.score || a.time - b.time);
      this.data.records = this.data.records.slice(0, 15);
      this.save();
      return { isNewBest };
    }

    getRecords() {
      return this.data.records;
    }

    getGhost(levelId) {
      return this.data.ghosts[String(levelId)] || null;
    }

    getEndlessStats() {
      return this.data.endless || { bestScore: 0, bestMeters: 0, bestChunks: 0 };
    }

    recordEndlessRun(score, meters, chunks, dailyKey) {
      const cur = this.getEndlessStats();
      const isNewBest = score > cur.bestScore;
      this.data.endless = {
        bestScore: Math.max(cur.bestScore, score),
        bestMeters: Math.max(cur.bestMeters, meters),
        bestChunks: Math.max(cur.bestChunks, chunks),
      };
      let isNewDaily = false;
      if (dailyKey) {
        const dPrev = this.data.dailyBest[dailyKey] || { bestScore: 0, bestMeters: 0, bestChunks: 0 };
        isNewDaily = score > dPrev.bestScore;
        this.data.dailyBest[dailyKey] = {
          bestScore: Math.max(dPrev.bestScore, score),
          bestMeters: Math.max(dPrev.bestMeters, meters),
          bestChunks: Math.max(dPrev.bestChunks, chunks),
        };
      }
      this.save();
      return { isNewBest: dailyKey ? isNewDaily : isNewBest, stats: dailyKey ? this.data.dailyBest[dailyKey] : this.data.endless };
    }

    getBossRushStats() {
      return this.data.bossRush || { bestScore: 0, bestTime: null, clears: 0 };
    }

    recordBossRushRun(score, timeSec, deaths) {
      const cur = this.getBossRushStats();
      const isNewBest = !cur.bestTime || timeSec < cur.bestTime || score > cur.bestScore;
      this.data.bossRush = {
        bestScore: Math.max(cur.bestScore || 0, Math.round(score || 0)),
        bestTime: cur.bestTime ? Math.min(cur.bestTime, timeSec) : timeSec,
        minDeaths: cur.minDeaths !== undefined ? Math.min(cur.minDeaths, deaths || 0) : deaths || 0,
        clears: (cur.clears || 0) + 1,
      };
      this.save();
      return { isNewBest, stats: this.data.bossRush };
    }

    getWeeklyWorkshopStats() {
      const cur = this.data.weeklyWorkshop;
      if (!cur || typeof cur !== 'object') {
        return { clears: 0, weeks: {} };
      }
      return {
        clears: Number(cur.clears) || 0,
        weeks: cur.weeks && typeof cur.weeks === 'object' ? cur.weeks : {},
      };
    }

    recordWeeklyWorkshopRun(weekKey, levelId, timeSec, score, deaths) {
      const cur = this.getWeeklyWorkshopStats();
      const prevWeek = cur.weeks[weekKey] || null;
      const isFirstClearEver = (cur.clears || 0) === 0;
      const isFirstThisWeek = !prevWeek;
      const cleanTime = Number(Number(timeSec || 0).toFixed(2));
      const cleanScore = Math.round(Number(score) || 0);
      const isNewBest =
        !prevWeek ||
        cleanTime < prevWeek.bestTime ||
        (cleanTime === prevWeek.bestTime && cleanScore > prevWeek.bestScore);
      const nextWeeks = Object.assign({}, cur.weeks);
      nextWeeks[weekKey] = isNewBest
        ? { levelId, bestTime: cleanTime, bestScore: cleanScore, deaths: deaths || 0 }
        : prevWeek;
      this.data.weeklyWorkshop = {
        clears: (cur.clears || 0) + 1,
        weeks: nextWeeks,
      };
      this.save();
      return { isNewBest, isFirstClearEver, isFirstThisWeek, stats: this.data.weeklyWorkshop };
    }

    getAchievements() {
      return this.data.achievements || {};
    }

    getSeasonState(dateOverride, weekOverride) {
      const today = GS.Missions ? GS.Missions.getTodayKey(dateOverride) : new Date().toISOString().slice(0, 10);
      const weekKey = GS.Missions && GS.Missions.getWeekKey ? GS.Missions.getWeekKey(weekOverride || dateOverride) : '';
      if (!this.data.season || typeof this.data.season !== 'object') {
        this.data.season = {
          xp: 0,
          dailyDate: today,
          dailyProgress: {},
          dailyClaimed: {},
          weeklyKey: weekKey,
          weeklyProgress: {},
          weeklyClaimed: {},
          weeklyTotalClaimed: 0,
        };
      }
      if (this.data.season.dailyDate !== today) {
        this.data.season.dailyDate = today;
        this.data.season.dailyProgress = {};
        this.data.season.dailyClaimed = {};
      }
      if (weekKey && this.data.season.weeklyKey !== weekKey) {
        this.data.season.weeklyKey = weekKey;
        this.data.season.weeklyProgress = {};
        this.data.season.weeklyClaimed = {};
      }
      if (!this.data.season.dailyProgress) this.data.season.dailyProgress = {};
      if (!this.data.season.dailyClaimed) this.data.season.dailyClaimed = {};
      if (!this.data.season.weeklyProgress) this.data.season.weeklyProgress = {};
      if (!this.data.season.weeklyClaimed) this.data.season.weeklyClaimed = {};
      if (typeof this.data.season.weeklyTotalClaimed !== 'number') {
        this.data.season.weeklyTotalClaimed = Math.max(0, Math.floor(Number(this.data.season.weeklyTotalClaimed) || 0));
      }
      return this.data.season;
    }

    addSeasonXp(amount) {
      const add = Math.max(0, Math.floor(Number(amount) || 0));
      if (!add) return { xp: this.getSeasonState().xp, leveledUp: false, newLevel: 1 };
      const st = this.getSeasonState();
      const prevLevel = GS.Missions ? GS.Missions.getSeasonProgress(st.xp).level : 1;
      st.xp = Math.max(0, (st.xp || 0) + add);
      const nextLevel = GS.Missions ? GS.Missions.getSeasonProgress(st.xp).level : 1;
      this.save();
      return { xp: st.xp, leveledUp: nextLevel > prevLevel, prevLevel, newLevel: nextLevel };
    }

    recordMissionMetric(metric, value, mode, dateOverride, weekOverride) {
      if (!metric) return [];
      const st = this.getSeasonState(dateOverride, weekOverride);
      const numVal = Number(value) || 0;
      const prevDaily = Number(st.dailyProgress[metric]) || 0;
      const nextDaily = mode === 'max' ? Math.max(prevDaily, numVal) : prevDaily + numVal;
      const prevWeekly = Number(st.weeklyProgress[metric]) || 0;
      const nextWeekly = mode === 'max' ? Math.max(prevWeekly, numVal) : prevWeekly + numVal;

      let changed = false;
      const newlyCompleted = [];
      if (nextDaily !== prevDaily) {
        st.dailyProgress[metric] = nextDaily;
        changed = true;
        if (GS.Missions) {
          const todays = GS.Missions.getDailyMissions(st.dailyDate);
          for (const m of todays) {
            if (m.metric === metric && prevDaily < m.target && nextDaily >= m.target && !st.dailyClaimed[m.id]) {
              newlyCompleted.push(Object.assign({ scope: 'daily' }, m));
            }
          }
        }
      }
      if (nextWeekly !== prevWeekly) {
        st.weeklyProgress[metric] = nextWeekly;
        changed = true;
        if (GS.Missions && typeof GS.Missions.getWeeklyMissions === 'function') {
          const weeklies = GS.Missions.getWeeklyMissions(st.weeklyKey);
          for (const wm of weeklies) {
            if (wm.metric === metric && prevWeekly < wm.target && nextWeekly >= wm.target && !st.weeklyClaimed[wm.id]) {
              newlyCompleted.push(Object.assign({ scope: 'weekly' }, wm));
            }
          }
        }
      }
      if (changed) this.save();
      return newlyCompleted;
    }

    claimDailyMission(missionId, dateOverride) {
      if (!GS.Missions) return { ok: false };
      const st = this.getSeasonState(dateOverride);
      const m = GS.Missions.getDailyMissions(st.dailyDate).find((item) => item.id === missionId);
      if (!m) return { ok: false, reason: 'not_found' };
      if (st.dailyClaimed[m.id]) return { ok: false, reason: 'already_claimed' };
      const cur = Number(st.dailyProgress[m.metric]) || 0;
      if (cur < m.target) return { ok: false, reason: 'incomplete' };
      st.dailyClaimed[m.id] = true;
      const res = this.addSeasonXp(m.xp);
      return Object.assign({ ok: true, mission: m, xpGain: m.xp }, res);
    }

    claimWeeklyMission(missionId, weekOverride) {
      if (!GS.Missions || typeof GS.Missions.getWeeklyMissions !== 'function') return { ok: false };
      const st = this.getSeasonState(null, weekOverride);
      const m = GS.Missions.getWeeklyMissions(st.weeklyKey).find((item) => item.id === missionId);
      if (!m) return { ok: false, reason: 'not_found' };
      if (st.weeklyClaimed[m.id]) return { ok: false, reason: 'already_claimed' };
      const cur = Number(st.weeklyProgress[m.metric]) || 0;
      if (cur < m.target) return { ok: false, reason: 'incomplete' };
      st.weeklyClaimed[m.id] = true;
      st.weeklyTotalClaimed = (Number(st.weeklyTotalClaimed) || 0) + 1;
      const res = this.addSeasonXp(m.xp);
      return Object.assign({ ok: true, mission: m, xpGain: m.xp, weeklyTotalClaimed: st.weeklyTotalClaimed }, res);
    }

    getCheckInState(dateOverride) {
      const today = GS.Missions ? GS.Missions.getTodayKey(dateOverride) : new Date().toISOString().slice(0, 10);
      if (!this.data.checkIn || typeof this.data.checkIn !== 'object') {
        this.data.checkIn = { daysClaimed: 0, lastClaimDate: null, totalCheckIns: 0 };
      }
      const c = this.data.checkIn;
      const canClaimToday = c.lastClaimDate !== today;
      const cycleDone = (c.daysClaimed || 0) >= 7;
      const nextDayIndex = cycleDone ? 1 : (c.daysClaimed || 0) + 1;
      return {
        daysClaimed: Number(c.daysClaimed) || 0,
        totalCheckIns: Number(c.totalCheckIns) || 0,
        lastClaimDate: c.lastClaimDate || null,
        canClaimToday,
        nextDayIndex,
        today,
      };
    }

    claimDailyCheckIn(dateOverride) {
      const st = this.getCheckInState(dateOverride);
      if (!st.canClaimToday) return { ok: false, reason: 'already_claimed' };
      const rewards = (GS.Missions && GS.Missions.CHECKIN_REWARDS) || [];
      const day = st.nextDayIndex;
      const reward = rewards.find((r) => r.day === day) || { day, icon: '⚡', label: '每日补给', xp: 80 };
      const prevTotal = st.totalCheckIns;
      this.data.checkIn = {
        daysClaimed: day,
        totalCheckIns: prevTotal + 1,
        lastClaimDate: st.today,
      };
      const xpRes = this.addSeasonXp(reward.xp || 80);
      const unlockedNebula = prevTotal < 7 && prevTotal + 1 >= 7;
      this.save();
      return Object.assign({ ok: true, day, reward, xpGain: reward.xp || 80, unlockedNebula }, xpRes);
    }

    getReferralState() {
      if (!this.data.referral || typeof this.data.referral !== 'object') {
        this.data.referral = { invitedBy: null, referredCount: 0 };
      }
      return this.data.referral;
    }

    recordInvitedBy(inviterCode) {
      const clean = String(inviterCode || '').trim().toUpperCase();
      if (!clean) return { ok: false, reason: 'empty' };
      const ref = this.getReferralState();
      if (ref.invitedBy) return { ok: false, reason: 'already_redeemed' };
      ref.invitedBy = clean;
      ref.referredCount = Math.max(1, (ref.referredCount || 0) + 1);
      const xpRes = this.addSeasonXp(150);
      this.save();
      return Object.assign({ ok: true, inviterCode: clean, xpGain: 150 }, xpRes);
    }

    getWorkshopFavorites() {
      if (!Array.isArray(this.data.workshopFavorites)) this.data.workshopFavorites = [];
      return this.data.workshopFavorites;
    }

    isWorkshopFavorite(levelId) {
      const num = Number(levelId);
      if (!num) return false;
      return this.getWorkshopFavorites().includes(num);
    }

    toggleWorkshopFavorite(levelId) {
      const num = Number(levelId);
      if (!num) return false;
      const list = this.getWorkshopFavorites();
      const idx = list.indexOf(num);
      let favorited = false;
      if (idx >= 0) {
        list.splice(idx, 1);
        favorited = false;
      } else {
        list.unshift(num);
        if (list.length > 120) list.length = 120;
        favorited = true;
      }
      this.save();
      return favorited;
    }

    hasLikedWorkshop(levelId) {
      const num = Number(levelId);
      if (!num) return false;
      if (!Array.isArray(this.data.workshopLiked)) this.data.workshopLiked = [];
      return this.data.workshopLiked.includes(num);
    }

    markWorkshopLiked(levelId) {
      const num = Number(levelId);
      if (!num) return false;
      if (!Array.isArray(this.data.workshopLiked)) this.data.workshopLiked = [];
      if (this.data.workshopLiked.includes(num)) return false;
      this.data.workshopLiked.unshift(num);
      if (this.data.workshopLiked.length > 200) this.data.workshopLiked.length = 200;
      this.save();
      return true;
    }

    getActiveMutators() {
      const raw = Array.isArray(this.data.mutators) ? this.data.mutators : [];
      return GS.MutatorHelper ? GS.MutatorHelper.normalizeIds(raw) : raw.slice();
    }

    setActiveMutators(ids) {
      this.data.mutators = GS.MutatorHelper ? GS.MutatorHelper.normalizeIds(ids) : [];
      this.save();
      return this.data.mutators.slice();
    }

    toggleMutator(id) {
      const list = this.getActiveMutators();
      const idx = list.indexOf(id);
      if (idx >= 0) list.splice(idx, 1);
      else if (!GS.MutatorHelper || GS.MutatorHelper.getById(id)) list.push(id);
      return this.setActiveMutators(list);
    }

    clearMutators() {
      return this.setActiveMutators([]);
    }

    getCoopClears() {
      return Math.max(0, Math.floor(Number(this.data.coopClears) || 0));
    }

    recordCoopClear() {
      this.data.coopClears = this.getCoopClears() + 1;
      this.save();
      return this.data.coopClears;
    }

    hasJoinedSquad() {
      return Boolean(this.data && this.data.joinedSquad);
    }

    recordSquadJoined() {
      if (!this.data.joinedSquad) {
        this.data.joinedSquad = true;
        this.save();
        return true;
      }
      return false;
    }

    getSquadPointsContributed() {
      return Math.max(0, Math.floor(Number(this.data && this.data.squadPointsContributed) || 0));
    }

    addSquadContribution(points) {
      const add = Math.max(0, Math.floor(Number(points) || 0));
      if (!add) return this.getSquadPointsContributed();
      this.data.joinedSquad = true;
      this.data.squadPointsContributed = this.getSquadPointsContributed() + add;
      this.save();
      return this.data.squadPointsContributed;
    }

    unlockAchievement(id) {
      if (!id) return false;
      if (!this.data.achievements) this.data.achievements = {};
      if (this.data.achievements[id]) return false;
      this.data.achievements[id] = new Date().toISOString().slice(0, 10);
      this.save();
      return true;
    }

    getRivals() {
      return this.data.rivals || [];
    }

    addRivalEntry(entry) {
      if (!entry) return false;
      if (!this.data.rivals) this.data.rivals = [];
      const exists = this.data.rivals.some(
        (r) => r.name === entry.name && r.mode === entry.mode && r.score === entry.score && r.date === entry.date
      );
      if (exists) return false;
      this.data.rivals.push(entry);
      this.data.rivals.sort((a, b) => b.score - a.score);
      this.data.rivals = this.data.rivals.slice(0, 40);
      this.save();
      return true;
    }

    saveGhostIfFaster(levelId, clearTime, samples) {
      if (!Array.isArray(samples) || samples.length < 2) return false;
      const key = String(levelId);
      const prev = this.data.ghosts[key];
      if (prev && typeof prev.time === 'number' && clearTime >= prev.time) {
        return false;
      }
      // Keep trace compact (cap at 1800 samples = 90s at 20Hz)
      const trimmed = samples.slice(0, 1800);
      this.data.ghosts[key] = {
        time: Number(clearTime.toFixed(2)),
        samples: trimmed,
      };
      this.save();
      return true;
    }

    resetProgress() {
      const settings = Object.assign({}, this.data.settings);
      this.data = createEmptySave();
      this.data.settings = settings;
      this.save();
    }
  }

  GS.StorageManager = StorageManager;
})(typeof window !== 'undefined' ? window : globalThis);

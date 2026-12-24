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
      this.save();
    }

    static readStatsForKey(key) {
      try {
        if (typeof localStorage === 'undefined') return null;
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const d = JSON.parse(raw);
        let totalScore = 0;
        if (d.levels) {
          for (const id of Object.keys(d.levels)) totalScore += Number(d.levels[id].bestScore) || 0;
        }
        return {
          totalScore,
          unlockedLevel: Math.max(1, Number(d.unlockedLevel) || 1),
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

    getUnlockedLevel() {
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

    getAchievements() {
      return this.data.achievements || {};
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

(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  function formatTime(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const mins = Math.floor(s / 60);
    const rem = s - mins * 60;
    return `${String(mins).padStart(2, '0')}:${rem < 10 ? '0' : ''}${rem.toFixed(1)}`;
  }

  class UIManager {
    constructor() {
      this.game = null;
      this.els = {};
      this._cacheElements();
    }

    _cacheElements() {
      const id = (s) => document.getElementById(s);
      this.els = {
        hud: id('game-hud'),
        hudLevel: id('hud-level'),
        hudScore: id('hud-score'),
        hudCrystals: id('hud-crystals'),
        hudGravity: id('hud-gravity'),
        hudGravityPill: id('hud-gravity-pill'),
        hudAirCharge: id('hud-air-charge'),
        hudProgressBar: id('hud-progress-bar'),
        hudProgressText: id('hud-progress-text'),
        hudProgressLabel: id('hud-progress-label'),
        hudTime: id('hud-time'),
        hudRelic: id('hud-relic'),
        hudDeathsWrap: id('hud-deaths-wrap'),
        hudDeaths: id('hud-deaths'),
        hudToast: id('hud-toast'),
        achBanner: id('ach-banner'),
        achBannerIcon: id('ach-banner-icon'),
        achBannerTitle: id('ach-banner-title'),
        achBannerDesc: id('ach-banner-desc'),

        screenMenu: id('screen-menu'),
        menuBestScore: id('menu-best-score'),
        menuRelicCount: id('menu-relic-count'),
        menuProgress: id('menu-progress'),

        modalLevels: id('modal-levels'),
        levelGrid: id('level-grid'),

        modalHelp: id('modal-help'),
        modalSettings: id('modal-settings'),
        modalRecords: id('modal-records'),
        modalEditor: id('modal-editor'),
        modalAchievements: id('modal-achievements'),
        achGrid: id('ach-grid'),
        achProgress: id('ach-progress'),
        editorCanvas: id('editor-canvas'),
        editorTitle: id('editor-title'),
        editorCodeInput: id('editor-code-input'),
        recordsBody: id('records-body'),
        rivalsBody: id('rivals-body'),
        rivalCodeInput: id('rival-code-input'),
        tabLocalRecords: id('tab-local-records'),
        tabRivalRecords: id('tab-rival-records'),
        paneLocalRecords: id('pane-local-records'),
        paneRivalRecords: id('pane-rival-records'),
        recordsSummary: id('records-summary'),

        modalPause: id('modal-pause'),
        modalComplete: id('modal-complete'),
        modalFailed: id('modal-failed'),

        // Settings controls
        setBgmToggle: id('set-bgm-toggle'),
        setBgmVol: id('set-bgm-vol'),
        setSfxToggle: id('set-sfx-toggle'),
        setSfxVol: id('set-sfx-vol'),
        setShakeToggle: id('set-shake-toggle'),
        setInstantRespawnToggle: id('set-instant-respawn-toggle'),
        setShowGhostToggle: id('set-show-ghost-toggle'),
        setTouchMode: id('set-touch-mode'),
        setPlayerName: id('set-player-name'),
        pauseBgmToggle: id('pause-bgm-toggle'),
        pauseSfxToggle: id('pause-sfx-toggle'),
        pauseBgmVol: id('pause-bgm-vol'),
        pauseSfxVol: id('pause-sfx-vol'),

        // Complete screen fields
        compTitle: id('comp-title'),
        compRank: id('comp-rank'),
        compNewBest: id('comp-new-best'),
        compScore: id('comp-score'),
        compTime: id('comp-time'),
        compDeaths: id('comp-deaths'),
        compCrystals: id('comp-crystals'),
        compRelic: id('comp-relic'),
        btnNextLevel: id('btn-next-level'),
        btnCompleteShare: id('btn-complete-share'),

        // Failed screen fields
        failTitle: id('fail-title'),
        failScore: id('fail-score'),
        failCrystals: id('fail-crystals'),
        failTime: id('fail-time'),
        failDeaths: id('fail-deaths'),
        btnRespawnCp: id('btn-respawn-cp'),
        btnFailShare: id('btn-fail-share'),
      };
    }

    attachGame(game) {
      this.game = game;
      this.editor = new GS.LevelEditor(this.els.editorCanvas, (def) => this.game.startCustomLevel(def));
      this._bindEvents();
      this._syncSettingsUI();
    }

    _bindEvents() {
      const click = (id, fn) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('click', () => {
          this.game.audio.unlock();
          this.game.audio.playUiClick();
          fn();
        });
        el.addEventListener('mouseenter', () => {
          this.game.audio.playUiHover();
        });
      };

      // Main Menu actions
      click('btn-start', () => {
        const unlocked = this.game.storage.getUnlockedLevel();
        this.game.startLevel(Math.min(unlocked - 1, GS.LEVELS.length - 1));
      });
      click('btn-levels', () => this.openLevelSelect());
      click('btn-endless', () => this.game.startEndless());
      click('btn-daily', () => this.game.startDailyChallenge());
      click('btn-editor', () => this.openEditor());
      click('btn-achievements', () => this.openAchievements());
      click('btn-help', () => this.openModal(this.els.modalHelp));
      click('btn-settings', () => {
        this._syncSettingsUI();
        this.openModal(this.els.modalSettings);
      });
      click('btn-records', () => this.openRecords('local'));

      // Records tabs & Friend Challenge import
      click('tab-local-records', () => this._switchRecordsTab('local'));
      click('tab-rival-records', () => this._switchRecordsTab('rivals'));
      click('btn-import-rival', () => this._importRivalFromInput());

      // Share challenge link from Complete / Endless Result
      const shareLastRun = () => {
        if (!this.game.lastChallengeEntry || !GS.Social) return;
        const code = GS.Social.encodeChallengeCard(this.game.lastChallengeEntry);
        const url = GS.Social.buildShareUrl('rival', code);
        const text = `【GRAVITY SHIFT · 零界引力】我刚刚在 ${this.game.lastChallengeEntry.mode} 打出了 ${this.game.lastChallengeEntry.score} 分（${this.game.lastChallengeEntry.metric}），敢来破我的纪录吗？\n直达挑战：${url}\n或复制战绩码：${code}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(() => {});
        }
        this.showToast('战绩挑战链接与挑战码已复制！直接发给好友即可');
      };
      click('btn-complete-share', shareLastRun);
      click('btn-fail-share', shareLastRun);

      // Editor controls
      document.querySelectorAll('[data-brush]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.game.audio.playUiClick();
          document.querySelectorAll('[data-brush]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          this.editor.setBrush(btn.dataset.brush);
        });
      });

      click('btn-editor-play', () => {
        if (this.els.editorTitle) this.editor.setTitle(this.els.editorTitle.value);
        const def = this.editor.buildLevelDef();
        this.game.startCustomLevel(def);
      });
      click('btn-editor-starter', () => this.editor.resetStarter());
      click('btn-editor-clear', () => this.editor.clearBlank());
      click('btn-editor-export', () => {
        if (this.els.editorTitle) this.editor.setTitle(this.els.editorTitle.value);
        const code = this.editor.exportCode();
        this.game.unlockAchievement('architect');
        if (this.els.editorCodeInput) this.els.editorCodeInput.value = code;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).catch(() => {});
        }
        this.showToast('分享码已生成并复制！可发给好友导入试玩');
      });
      click('btn-editor-link', () => {
        if (this.els.editorTitle) this.editor.setTitle(this.els.editorTitle.value);
        const code = this.editor.exportCode();
        this.game.unlockAchievement('architect');
        const url = GS.Social ? GS.Social.buildShareUrl('level', code) : code;
        if (this.els.editorCodeInput) this.els.editorCodeInput.value = url;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).catch(() => {});
        }
        this.showToast('关卡直达试玩链接已复制！好友点开即玩');
      });
      click('btn-editor-import', () => {
        let raw = this.els.editorCodeInput ? this.els.editorCodeInput.value.trim() : '';
        if (raw.includes('level=')) {
          try {
            const u = new URL(raw);
            raw = u.searchParams.get('level') || raw;
          } catch (_err) {
            // fallback
          }
        }
        try {
          const parsed = this.editor.importCode(raw);
          if (this.els.editorTitle) this.els.editorTitle.value = parsed.title;
          this.showToast(`已导入关卡「${parsed.title}」，点击一键试玩即可挑战！`);
        } catch (err) {
          this.showToast(err.message || '分享码无效', 'danger');
        }
      });

      // HUD buttons
      click('btn-hud-pause', () => this.game.togglePause());
      click('btn-hud-restart', () => this.game.restartLevel());

      // Close modal buttons
      document.querySelectorAll('[data-close-modal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.game.audio.playUiClick();
          this.closeSubModals();
        });
      });

      // Pause actions
      click('btn-resume', () => this.game.resumeGame());
      click('btn-pause-restart', () => this.game.restartLevel());
      click('btn-pause-menu', () => this.game.returnToMenu());

      // Complete actions
      click('btn-next-level', () => {
        if (this.game.mode === 'CUSTOM') {
          this.game.returnToMenu();
          this.openEditor();
        } else {
          this.game.nextLevel();
        }
      });
      click('btn-complete-retry', () => this.game.restartLevel());
      click('btn-complete-menu', () => this.game.returnToMenu());

      // Failed actions
      click('btn-respawn-cp', () => this.game.respawnFromCheckpoint());
      click('btn-fail-restart', () => this.game.restartLevel());
      click('btn-fail-menu', () => this.game.returnToMenu());

      // Reset progress button
      click('btn-reset-save', () => {
        if (window.confirm('确定要清除所有关卡进度与最高纪录吗？此操作无法撤销。')) {
          this.game.storage.resetProgress();
          this._refreshMenuStats();
          this.openRecords();
        }
      });

      // Settings listeners (main modal + pause modal synced)
      const bindToggle = (el, key) => {
        if (!el) return;
        el.addEventListener('change', () => {
          this.game.audio.unlock();
          this.game.updateSettings({ [key]: el.checked });
          this._syncSettingsUI();
          this.game.audio.playUiClick();
        });
      };

      const bindRange = (el, key) => {
        if (!el) return;
        el.addEventListener('input', () => {
          this.game.audio.unlock();
          this.game.updateSettings({ [key]: parseFloat(el.value) });
          this._syncSettingsUI();
        });
      };

      bindToggle(this.els.setBgmToggle, 'bgmEnabled');
      bindToggle(this.els.setSfxToggle, 'sfxEnabled');
      bindToggle(this.els.setShakeToggle, 'screenShake');
      bindToggle(this.els.setInstantRespawnToggle, 'instantRespawn');
      bindToggle(this.els.setShowGhostToggle, 'showGhost');
      bindRange(this.els.setBgmVol, 'bgmVolume');
      bindRange(this.els.setSfxVol, 'sfxVolume');

      bindToggle(this.els.pauseBgmToggle, 'bgmEnabled');
      bindToggle(this.els.pauseSfxToggle, 'sfxEnabled');
      bindRange(this.els.pauseBgmVol, 'bgmVolume');
      bindRange(this.els.pauseSfxVol, 'sfxVolume');

      if (this.els.setTouchMode) {
        this.els.setTouchMode.addEventListener('change', () => {
          this.game.updateSettings({ touchControls: this.els.setTouchMode.value });
          this.game.audio.playUiClick();
        });
      }
      if (this.els.setPlayerName) {
        this.els.setPlayerName.addEventListener('change', () => {
          const clean = this.els.setPlayerName.value.trim().slice(0, 14) || '探索者';
          this.els.setPlayerName.value = clean;
          this.game.updateSettings({ playerName: clean });
        });
      }
    }

    _syncSettingsUI() {
      const s = this.game.storage.getSettings();
      if (this.els.setBgmToggle) this.els.setBgmToggle.checked = s.bgmEnabled;
      if (this.els.setSfxToggle) this.els.setSfxToggle.checked = s.sfxEnabled;
      if (this.els.setShakeToggle) this.els.setShakeToggle.checked = s.screenShake;
      if (this.els.setInstantRespawnToggle) this.els.setInstantRespawnToggle.checked = s.instantRespawn;
      if (this.els.setShowGhostToggle) this.els.setShowGhostToggle.checked = s.showGhost;
      if (this.els.setBgmVol) this.els.setBgmVol.value = String(s.bgmVolume);
      if (this.els.setSfxVol) this.els.setSfxVol.value = String(s.sfxVolume);
      if (this.els.setTouchMode) this.els.setTouchMode.value = s.touchControls;
      if (this.els.setPlayerName) this.els.setPlayerName.value = s.playerName || '探索者';

      if (this.els.pauseBgmToggle) this.els.pauseBgmToggle.checked = s.bgmEnabled;
      if (this.els.pauseSfxToggle) this.els.pauseSfxToggle.checked = s.sfxEnabled;
      if (this.els.pauseBgmVol) this.els.pauseBgmVol.value = String(s.bgmVolume);
      if (this.els.pauseSfxVol) this.els.pauseSfxVol.value = String(s.sfxVolume);
    }

    _hideAllOverlays() {
      [
        this.els.screenMenu,
        this.els.modalLevels,
        this.els.modalHelp,
        this.els.modalSettings,
        this.els.modalRecords,
        this.els.modalEditor,
        this.els.modalAchievements,
        this.els.modalPause,
        this.els.modalComplete,
        this.els.modalFailed,
      ].forEach((el) => {
        if (el) el.classList.remove('is-open');
      });
    }

    closeSubModals() {
      [
        this.els.modalLevels,
        this.els.modalHelp,
        this.els.modalSettings,
        this.els.modalRecords,
        this.els.modalEditor,
        this.els.modalAchievements,
      ].forEach((el) => {
        if (el) el.classList.remove('is-open');
      });
    }

    openAchievements() {
      if (!GS.Social || !this.els.achGrid) return;
      const unlocked = this.game.storage.getAchievements();
      const list = GS.Social.ACHIEVEMENTS;
      let count = 0;
      this.els.achGrid.innerHTML = list
        .map((a) => {
          const date = unlocked[a.id];
          if (date) count++;
          return `
            <div class="ach-card ${date ? 'is-unlocked' : 'is-locked'}">
              <div class="ach-icon">${a.icon}</div>
              <div class="ach-info">
                <div class="ach-title">${a.title}</div>
                <div class="ach-desc">${a.desc}</div>
                <div class="ach-date">${date ? '已解锁 · ' + date : '未解锁'}</div>
              </div>
            </div>`;
        })
        .join('');
      if (this.els.achProgress) {
        this.els.achProgress.textContent = `已解锁 ${count} / ${list.length}`;
      }
      this.openModal(this.els.modalAchievements);
    }

    showAchievementBanner(meta) {
      if (!this.els.achBanner || !meta) return;
      if (this.els.achBannerIcon) this.els.achBannerIcon.textContent = meta.icon;
      if (this.els.achBannerTitle) this.els.achBannerTitle.textContent = meta.title;
      if (this.els.achBannerDesc) this.els.achBannerDesc.textContent = meta.desc;
      this.els.achBanner.classList.add('is-visible');
      clearTimeout(this._achTimer);
      this._achTimer = setTimeout(() => {
        this.els.achBanner.classList.remove('is-visible');
      }, 3200);
    }

    _switchRecordsTab(tab) {
      const isRivals = tab === 'rivals';
      if (this.els.tabLocalRecords) this.els.tabLocalRecords.classList.toggle('is-active', !isRivals);
      if (this.els.tabRivalRecords) this.els.tabRivalRecords.classList.toggle('is-active', isRivals);
      if (this.els.paneLocalRecords) this.els.paneLocalRecords.style.display = isRivals ? 'none' : 'block';
      if (this.els.paneRivalRecords) this.els.paneRivalRecords.style.display = isRivals ? 'block' : 'none';
    }

    _importRivalFromInput() {
      let raw = this.els.rivalCodeInput ? this.els.rivalCodeInput.value.trim() : '';
      if (!raw || !GS.Social) return;
      // Extract GSR1 code from either full link or pasted challenge message
      const match = raw.match(/GSR1:[A-Za-z0-9_-]+/);
      if (match) raw = match[0];
      try {
        const entry = GS.Social.decodeChallengeCard(raw);
        this.game.storage.addRivalEntry(entry);
        if (this.els.rivalCodeInput) this.els.rivalCodeInput.value = '';
        this.showToast(`已导入「${entry.name}」的战绩（${entry.score} 分）`);
        this.openRecords('rivals');
      } catch (err) {
        this.showToast(err.message || '战绩码无效', 'danger');
      }
    }

    openEditor() {
      if (this.els.editorTitle) this.els.editorTitle.value = this.editor.title;
      this.editor.render();
      this.openModal(this.els.modalEditor);
    }

    openModal(modalEl) {
      this.closeSubModals();
      if (modalEl) modalEl.classList.add('is-open');
    }

    _refreshMenuStats() {
      const best = this.game.storage.getTotalBestScore();
      const relics = this.game.storage.getTotalRelics();
      const unlocked = this.game.storage.getUnlockedLevel();
      if (this.els.menuBestScore) this.els.menuBestScore.textContent = String(best);
      if (this.els.menuRelicCount) this.els.menuRelicCount.textContent = `${relics} / ${GS.LEVELS.length}`;
      if (this.els.menuProgress) this.els.menuProgress.textContent = `${unlocked} / ${GS.LEVELS.length}`;
    }

    showMenu() {
      this._hideAllOverlays();
      this._refreshMenuStats();
      if (this.els.hud) this.els.hud.classList.remove('is-visible');
      if (this.els.screenMenu) this.els.screenMenu.classList.add('is-open');
    }

    showGameplay(world) {
      this._hideAllOverlays();
      if (this.els.hud) this.els.hud.classList.add('is-visible');
      this.updateHud(world);
    }

    hideModalsForGameplay() {
      this._hideAllOverlays();
      if (this.els.hud) this.els.hud.classList.add('is-visible');
    }

    openLevelSelect() {
      const grid = this.els.levelGrid;
      if (!grid) return;
      grid.innerHTML = '';
      const unlocked = this.game.storage.getUnlockedLevel();

      GS.LEVELS.forEach((lvl, idx) => {
        const isUnlocked = lvl.id <= unlocked;
        const stats = this.game.storage.getLevelStats(lvl.id);

        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'level-card' + (isUnlocked ? '' : ' is-locked');
        card.disabled = !isUnlocked;

        const rankBadge = stats
          ? `<span class="rank-pill rank-${stats.bestRank}">${stats.bestRank}</span>`
          : isUnlocked
          ? '<span class="rank-pill rank-none">NEW</span>'
          : '<span class="rank-pill rank-lock">LOCKED</span>';

        const relicTag = stats && stats.relicCollected ? '<span class="relic-tag">◆ 核心已收集</span>' : '';

        card.innerHTML = `
          <div class="level-card-top">
            <span class="level-code">${lvl.code}</span>
            ${rankBadge}
          </div>
          <div class="level-name">${lvl.name}</div>
          <div class="level-sub">${lvl.subtitle}</div>
          <div class="level-desc">${lvl.description}</div>
          <div class="level-meta">
            <span>最高分 ${stats ? stats.bestScore : '--'}</span>
            <span>最佳 ${stats ? formatTime(stats.bestTime) : '--:--'}</span>
            ${relicTag}
          </div>
        `;

        if (isUnlocked) {
          card.addEventListener('click', () => {
            this.game.audio.unlock();
            this.game.audio.playUiClick();
            this.game.startLevel(idx);
          });
        }
        grid.appendChild(card);
      });

      this.openModal(this.els.modalLevels);
    }

    openRecords(initialTab) {
      const records = this.game.storage.getRecords();
      const bestTotal = this.game.storage.getTotalBestScore();
      const relics = this.game.storage.getTotalRelics();
      const endless = this.game.storage.getEndlessStats();
      if (this.els.recordsSummary) {
        this.els.recordsSummary.innerHTML = `
          <div class="stat-chip"><span>剧情总最高分</span><strong>${bestTotal}</strong></div>
          <div class="stat-chip"><span>隐藏数据核心</span><strong>${relics} / ${GS.LEVELS.length}</strong></div>
          <div class="stat-chip"><span>无尽奔袭纪录</span><strong>${endless.bestScore} (${endless.bestMeters}m)</strong></div>
        `;
      }
      if (this.els.recordsBody) {
        if (!records.length) {
          this.els.recordsBody.innerHTML = '<tr><td colspan="6" class="empty-row">暂无通关纪录，启动探索创造第一条数据吧。</td></tr>';
        } else {
          this.els.recordsBody.innerHTML = records
            .map(
              (r, i) => `
              <tr>
                <td>#${i + 1}</td>
                <td>${r.levelId}. ${r.levelName}</td>
                <td class="num-accent">${r.score}</td>
                <td>${formatTime(r.time)}</td>
                <td>${r.deaths}</td>
                <td><span class="rank-pill rank-${r.rank}">${r.rank}</span></td>
              </tr>`
            )
            .join('');
        }
      }
      if (this.els.rivalsBody) {
        const rivals = this.game.storage.getRivals();
        if (!rivals.length) {
          this.els.rivalsBody.innerHTML = '<tr><td colspan="6" class="empty-row">暂无好友战绩，通关后可复制战绩挑战码互相导入 PK！</td></tr>';
        } else {
          this.els.rivalsBody.innerHTML = rivals
            .map(
              (r, i) => `
              <tr class="${r.isSelf ? 'self-row' : ''}">
                <td>#${i + 1}</td>
                <td>${r.name}${r.isSelf ? ' (我)' : ''}</td>
                <td>${r.mode}</td>
                <td class="num-accent">${r.score}</td>
                <td>${r.metric}</td>
                <td>${r.rank}</td>
              </tr>`
            )
            .join('');
        }
      }
      this._switchRecordsTab(initialTab === 'rivals' ? 'rivals' : 'local');
      this.openModal(this.els.modalRecords);
    }

    updateHud(world) {
      if (!world) return;
      const p = world.player;
      const lvl = world.levelDef;

      if (this.els.hudLevel) this.els.hudLevel.textContent = `${lvl.code} · ${lvl.name}`;
      if (this.els.hudScore) this.els.hudScore.textContent = String(world.score);
      if (this.els.hudCrystals) this.els.hudCrystals.textContent = `${world.crystalsCollected} / ${world.totalCrystals}`;
      if (this.els.hudTime) this.els.hudTime.textContent = formatTime(world.levelElapsed);

      const isInv = p.gravityDir === -1;
      if (this.els.hudGravity) this.els.hudGravity.textContent = isInv ? '反向 ▲' : '正常 ▼';
      if (this.els.hudGravityPill) {
        this.els.hudGravityPill.classList.toggle('is-inverted', isInv);
      }
      if (this.els.hudAirCharge) {
        const ready = p.grounded || p.airFlipsLeft > 0;
        this.els.hudAirCharge.classList.toggle('is-ready', ready);
        this.els.hudAirCharge.title = ready ? '空中引力反转已就绪' : '着陆或穿过充能环恢复反转';
      }

      if (this.els.hudRelic) {
        this.els.hudRelic.classList.toggle('is-collected', world.relicCollected);
      }

      if (this.els.hudDeathsWrap && this.els.hudDeaths) {
        this.els.hudDeaths.textContent = String(world.deaths);
        this.els.hudDeathsWrap.style.display = world.deaths > 0 ? 'inline-flex' : 'none';
      }

      // Level horizontal progress towards portal (or Endless distance telemetry)
      if (world.isEndless) {
        if (this.els.hudProgressLabel) this.els.hudProgressLabel.textContent = `无尽突破 · 舱段 ${world.endlessChunks || 0}`;
        if (this.els.hudProgressText) this.els.hudProgressText.textContent = `${world.endlessMeters || 0} m`;
        if (this.els.hudProgressBar) {
          const cyclePct = ((world.endlessMeters || 0) % 18) / 18 * 100;
          this.els.hudProgressBar.style.width = Math.max(8, Math.round(cyclePct)) + '%';
        }
        if (this.els.hudCrystals) this.els.hudCrystals.textContent = String(world.crystalsCollected);
      } else {
        if (this.els.hudProgressLabel) this.els.hudProgressLabel.textContent = '区域进度';
        const startX = world.spawn.x;
        const endX = world.portal.x;
        const pct = Math.max(0, Math.min(100, Math.round(((p.x - startX) / Math.max(1, endX - startX)) * 100)));
        if (this.els.hudProgressBar) this.els.hudProgressBar.style.width = pct + '%';
        if (this.els.hudProgressText) this.els.hudProgressText.textContent = pct + '%';
      }
    }

    showToast(message, tone) {
      const el = this.els.hudToast;
      if (!el) return;
      el.textContent = message;
      el.className = 'hud-toast is-visible' + (tone ? ' tone-' + tone : '');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        el.classList.remove('is-visible');
      }, 1150);
    }

    showPause() {
      this._syncSettingsUI();
      if (this.els.modalPause) this.els.modalPause.classList.add('is-open');
    }

    showLevelComplete(result, isNewBest, hasNext, isCustom) {
      if (this.els.compTitle) {
        this.els.compTitle.textContent = isCustom
          ? `自制关卡突破 · ${result.levelName}`
          : hasNext
          ? `区域突破 · ${result.levelName}`
          : `终极奇点突破 · 全设施已稳定`;
      }
      if (this.els.compRank) {
        this.els.compRank.textContent = result.rank;
        this.els.compRank.className = 'complete-rank rank-' + result.rank;
      }
      if (this.els.compNewBest) {
        this.els.compNewBest.style.display = isNewBest ? 'inline-flex' : 'none';
      }
      if (this.els.compScore) this.els.compScore.textContent = String(result.score);
      if (this.els.compTime) this.els.compTime.textContent = formatTime(result.time);
      if (this.els.compDeaths) this.els.compDeaths.textContent = String(result.deaths);
      if (this.els.compCrystals) {
        this.els.compCrystals.textContent = `${result.crystalsCollected} / ${result.totalCrystals}`;
      }
      if (this.els.compRelic) {
        this.els.compRelic.textContent = isCustom ? '自定义地图' : result.relicCollected ? '已回收 (+500)' : '未发现';
        this.els.compRelic.className = result.relicCollected ? 'val-gold' : 'val-muted';
      }
      if (this.els.btnNextLevel) {
        this.els.btnNextLevel.textContent = isCustom ? '返回关卡工坊' : hasNext ? '进入下一关' : '返回主菜单';
      }
      if (this.els.btnCompleteShare) {
        this.els.btnCompleteShare.style.display = isCustom ? 'none' : 'inline-flex';
      }
      if (this.els.modalComplete) this.els.modalComplete.classList.add('is-open');
    }

    showEndlessFailed(world, isNewBest, stats) {
      const label = world.isDaily ? `每日挑战 (${world.dailyKey})` : '无尽引力奔袭';
      if (this.els.failTitle) {
        this.els.failTitle.textContent = isNewBest
          ? `★ 刷新${world.isDaily ? '今日' : '无尽'}纪录 · 奔袭结束`
          : `${label} · 信号中断`;
      }
      if (this.els.failScore) this.els.failScore.textContent = `${world.score} (最高 ${stats.bestScore})`;
      if (this.els.failCrystals) this.els.failCrystals.textContent = `${world.crystalsCollected} 晶体 · ${world.endlessChunks || 0} 舱段`;
      if (this.els.failTime) this.els.failTime.textContent = `${world.endlessMeters || 0} m (最远 ${stats.bestMeters}m)`;
      if (this.els.failDeaths) this.els.failDeaths.textContent = formatTime(world.levelElapsed);
      if (this.els.btnRespawnCp) this.els.btnRespawnCp.style.display = 'none';
      if (this.els.btnFailShare) this.els.btnFailShare.style.display = 'inline-flex';
      if (this.els.modalFailed) this.els.modalFailed.classList.add('is-open');
    }

    showFailed(world) {
      const hasCheckpoint = world.checkpoints.some((c) => c.activated);
      if (this.els.failTitle) this.els.failTitle.textContent = '信号中断 · 探索者离线';
      if (this.els.failScore) this.els.failScore.textContent = String(world.score);
      if (this.els.failCrystals) {
        this.els.failCrystals.textContent = `${world.crystalsCollected} / ${world.totalCrystals}`;
      }
      if (this.els.failTime) this.els.failTime.textContent = formatTime(world.levelElapsed);
      if (this.els.failDeaths) this.els.failDeaths.textContent = String(world.deaths);
      if (this.els.btnRespawnCp) {
        this.els.btnRespawnCp.style.display = hasCheckpoint ? 'inline-flex' : 'none';
      }
      if (this.els.btnFailShare) this.els.btnFailShare.style.display = 'none';
      if (this.els.modalFailed) this.els.modalFailed.classList.add('is-open');
    }
  }

  GS.UIManager = UIManager;
})(typeof window !== 'undefined' ? window : globalThis);

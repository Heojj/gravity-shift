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
        hudPerkPill: id('hud-perk-pill'),
        hudPerkText: id('hud-perk-text'),
        hudMutatorPill: id('hud-mutator-pill'),
        hudMutatorText: id('hud-mutator-text'),
        hudChipsPill: id('hud-chips-pill'),
        hudChipsText: id('hud-chips-text'),
        modalChipDraft: id('modal-chip-draft'),
        chipDraftSubtitle: id('chip-draft-subtitle'),
        chipDraftGrid: id('chip-draft-grid'),
        failChipsWrap: id('fail-chips-wrap'),
        failChipsList: id('fail-chips-list'),
        hudProgressBar: id('hud-progress-bar'),
        hudProgressText: id('hud-progress-text'),
        hudProgressLabel: id('hud-progress-label'),
        hudTime: id('hud-time'),
        hudSplit: id('hud-split'),
        hudRelic: id('hud-relic'),
        hudDeathsWrap: id('hud-deaths-wrap'),
        hudDeaths: id('hud-deaths'),
        hudToast: id('hud-toast'),
        raceCountdown: id('race-countdown'),
        hudRaceStandings: id('hud-race-standings'),
        achBanner: id('ach-banner'),
        achBannerIcon: id('ach-banner-icon'),
        achBannerTitle: id('ach-banner-title'),
        achBannerDesc: id('ach-banner-desc'),

        screenMenu: id('screen-menu'),
        menuUpdateBanner: id('menu-update-banner'),
        menuUpdateTitle: id('menu-update-title'),
        menuUpdateSummary: id('menu-update-summary'),
        pwaInstallBanner: id('pwa-install-banner'),
        pwaInstallTitle: id('pwa-install-title'),
        pwaInstallSub: id('pwa-install-sub'),
        pwaIosSteps: id('pwa-ios-steps'),
        btnPwaInstall: id('btn-pwa-install'),
        btnPwaDismiss: id('btn-pwa-dismiss'),
        menuAnnouncement: id('menu-announcement'),
        menuAnnTitle: id('menu-ann-title'),
        menuAnnBody: id('menu-ann-body'),
        menuAnnTime: id('menu-ann-time'),
        menuBrandBadge: id('menu-brand-badge'),
        menuLiveStrip: id('menu-live-strip'),
        menuLiveTag: id('menu-live-tag'),
        menuLiveText: id('menu-live-text'),
        menuWorkshopBadge: id('menu-workshop-badge'),
        modalUpdates: id('modal-updates'),
        updatesVerStatus: id('updates-ver-status'),
        updatesCheckTime: id('updates-check-time'),
        btnUpdatesApply: id('btn-updates-apply'),
        updatesAnnBox: id('updates-ann-box'),
        updatesAnnContent: id('updates-ann-content'),
        updatesWorkshopList: id('updates-workshop-list'),
        updatesChangelog: id('updates-changelog'),
        menuAccountPill: id('menu-account-pill'),
        menuAccountAvatar: id('menu-account-avatar'),
        menuAccountName: id('menu-account-name'),
        menuAccountTier: id('menu-account-tier'),
        menuAccountCode: id('menu-account-code'),
        modalQuickLogin: id('modal-quick-login'),
        quickLoginEyebrow: id('quick-login-eyebrow'),
        quickLoginTitle: id('quick-login-title'),
        quickLoginSub: id('quick-login-sub'),
        quickLoginInput: id('quick-login-username'),
        quickAvatarPicker: id('quick-avatar-picker'),
        btnQuickSubmit: id('btn-quick-submit'),
        completeLoginBanner: id('complete-login-banner'),
        completeLoginTitle: id('complete-login-title'),
        completeLoginSub: id('complete-login-sub'),
        profileRecoveryNote: id('profile-recovery-note'),
        menuPkBadge: id('menu-pk-badge'),
        menuMissionBadge: id('menu-mission-badge'),
        tabPkBadge: id('tab-pk-badge'),
        menuBestScore: id('menu-best-score'),
        menuRelicCount: id('menu-relic-count'),
        menuProgress: id('menu-progress'),
        menuRelicBar: id('menu-relic-bar'),
        menuProgressBar: id('menu-progress-bar'),

        modalLevels: id('modal-levels'),
        mutatorBar: id('mutator-bar'),
        levelGrid: id('level-grid'),

        modalHelp: id('modal-help'),
        modalSettings: id('modal-settings'),
        modalRecords: id('modal-records'),
        modalEditor: id('modal-editor'),
        modalAchievements: id('modal-achievements'),
        modalSocialHub: id('modal-social-hub'),
        modalPkResult: id('modal-pk-result'),
        modalCharacters: id('modal-characters'),
        modalMissions: id('modal-missions'),
        modalLiveRoom: id('modal-live-room'),
        modalLiveResult: id('modal-live-result'),
        liveRoomStatusPill: id('live-room-status-pill'),
        liveEntryPane: id('live-entry-pane'),
        liveLobbyPane: id('live-lobby-pane'),
        liveLevelSelect: id('live-level-select'),
        liveModeSelect: id('live-mode-select'),
        liveLobbyLevelSelect: id('live-lobby-level-select'),
        liveLobbyModeSelect: id('live-lobby-mode-select'),
        liveEmoteBar: id('live-emote-bar'),
        btnLiveSabotage: id('btn-live-sabotage'),
        liveCustomPreview: id('live-custom-preview'),
        liveCustomThumb: id('live-custom-thumb'),
        liveCustomTitle: id('live-custom-title'),
        liveRoomCodeInput: id('live-room-code-input'),
        liveRoomCodeDisplay: id('live-room-code-display'),
        liveRosterList: id('live-roster-list'),
        liveLobbyHint: id('live-lobby-hint'),
        btnLiveReady: id('btn-live-ready'),
        btnLiveStart: id('btn-live-start'),
        liveResultTitle: id('live-result-title'),
        liveResultPlace: id('live-result-place'),
        livePodiumList: id('live-podium-list'),
        charGrid: id('char-grid'),
        charCurrentLabel: id('char-current-label'),
        charTacticalToggle: id('char-tactical-toggle'),
        charPaintRow: id('char-paint-row'),
        charFxRow: id('char-fx-row'),
        charTrailRow: id('char-trail-row'),
        seasonTitle: id('season-title'),
        seasonSubtitle: id('season-subtitle'),
        seasonLevelBadge: id('season-level-badge'),
        seasonXpText: id('season-xp-text'),
        seasonProgressFill: id('season-progress-fill'),
        missionsDateLabel: id('missions-date-label'),
        dailyMissionsList: id('daily-missions-list'),
        missionsWeekLabel: id('missions-week-label'),
        weeklyMissionsList: id('weekly-missions-list'),
        seasonRewardsTrack: id('season-rewards-track'),
        checkinGrid: id('checkin-grid'),
        checkinStatusLabel: id('checkin-status-label'),
        btnDailyCheckin: id('btn-daily-checkin'),
        referralStatusSub: id('referral-status-sub'),
        tabSocialAccount: id('tab-social-account'),
        tabSocialFriends: id('tab-social-friends'),
        tabSocialPk: id('tab-social-pk'),
        tabSocialSquad: id('tab-social-squad'),
        paneSocialAccount: id('pane-social-account'),
        paneSocialFriends: id('pane-social-friends'),
        paneSocialPk: id('pane-social-pk'),
        paneSocialSquad: id('pane-social-squad'),
        squadWeekLabel: id('squad-week-label'),
        squadWeekCountdown: id('squad-week-countdown'),
        squadEmptyPane: id('squad-empty-pane'),
        squadActivePane: id('squad-active-pane'),
        squadNameInput: id('squad-name-input'),
        squadTagInput: id('squad-tag-input'),
        squadMottoInput: id('squad-motto-input'),
        squadEmblemPicker: id('squad-emblem-picker'),
        squadJoinCodeInput: id('squad-join-code-input'),
        squadOpenList: id('squad-open-list'),
        squadHeroEmblem: id('squad-hero-emblem'),
        squadHeroTag: id('squad-hero-tag'),
        squadHeroName: id('squad-hero-name'),
        squadHeroTier: id('squad-hero-tier'),
        squadHeroMotto: id('squad-hero-motto'),
        squadHeroMeta: id('squad-hero-meta'),
        squadWeeklyPtsLabel: id('squad-weekly-pts-label'),
        squadNextTierLabel: id('squad-next-tier-label'),
        squadTierFill: id('squad-tier-fill'),
        squadMembersBody: id('squad-members-body'),
        authFormBox: id('auth-form-box'),
        profileBox: id('profile-box'),
        authUsername: id('auth-username'),
        authPassword: id('auth-password'),
        avatarPicker: id('avatar-picker'),
        profileAvatar: id('profile-avatar'),
        profileName: id('profile-name'),
        profileCode: id('profile-code'),
        profileStats: id('profile-stats'),
        friendInput: id('friend-input'),
        pkLevelSelect: id('pk-level-select'),
        friendsList: id('friends-list'),
        pkInboxList: id('pk-inbox-list'),
        pkCodeInput: id('pk-code-input'),
        pkHistoryBody: id('pk-history-body'),
        cloudStatusPill: id('cloud-status-pill'),
        tabGlobalRecords: id('tab-global-records'),
        paneGlobalRecords: id('pane-global-records'),
        globalModeSelect: id('global-mode-select'),
        globalBody: id('global-body'),
        pkResultEyebrow: id('pk-result-eyebrow'),
        pkResultTitle: id('pk-result-title'),
        pkResultBadge: id('pk-result-badge'),
        pkResultCompare: id('pk-result-compare'),
        pkCodeOutput: id('pk-code-output'),
        achGrid: id('ach-grid'),
        achProgress: id('ach-progress'),
        editorCanvas: id('editor-canvas'),
        editorTitle: id('editor-title'),
        editorCodeInput: id('editor-code-input'),
        tabWorkshopPlaza: id('tab-workshop-plaza'),
        tabWorkshopEditor: id('tab-workshop-editor'),
        paneWorkshopPlaza: id('pane-workshop-plaza'),
        paneWorkshopEditor: id('pane-workshop-editor'),
        workshopSortSelect: id('workshop-sort-select'),
        workshopSearchInput: id('workshop-search-input'),
        workshopFilterBar: id('workshop-filter-bar'),
        workshopCreatorsBoard: id('workshop-creators-board'),
        workshopList: id('workshop-list'),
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
        setTacticalPerksToggle: id('set-tactical-perks-toggle'),
        setTouchMode: id('set-touch-mode'),
        setGraphicsQuality: id('set-graphics-quality'),
        setTouchScale: id('set-touch-scale'),
        setTouchScaleVal: id('set-touch-scale-val'),
        setTouchOpacity: id('set-touch-opacity'),
        setTouchOpacityVal: id('set-touch-opacity-val'),
        setTouchSwap: id('set-touch-swap'),
        btnResetKeybinds: id('btn-reset-keybinds'),
        setPlayerName: id('set-player-name'),
        pauseBgmToggle: id('pause-bgm-toggle'),
        pauseSfxToggle: id('pause-sfx-toggle'),
        pauseBgmVol: id('pause-bgm-vol'),
        pauseSfxVol: id('pause-sfx-vol'),

        // Complete screen fields
        compTitle: id('comp-title'),
        compRank: id('comp-rank'),
        compNewBest: id('comp-new-best'),
        compNewWr: id('comp-new-wr'),
        compGhostDuel: id('comp-ghost-duel'),
        compMutatorBadge: id('comp-mutator-badge'),
        compScore: id('comp-score'),
        compTime: id('comp-time'),
        compDeaths: id('comp-deaths'),
        compCrystals: id('comp-crystals'),
        compRelic: id('comp-relic'),
        btnNextLevel: id('btn-next-level'),
        btnCompleteBrBoard: id('btn-complete-br-board'),
        btnCompleteShare: id('btn-complete-share'),
        btnCompletePoster: id('btn-complete-poster'),
        btnCompleteGhost: id('btn-complete-ghost'),
        btnCompleteReplay: id('btn-complete-replay'),
        replayBar: id('replay-bar'),
        replayTrackName: id('replay-track-name'),
        replayTimeLabel: id('replay-time-label'),
        btnReplayToggle: id('btn-replay-toggle'),
        modalPoster: id('modal-poster'),
        posterCanvas: id('poster-canvas'),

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
      click('btn-live-race', () =>
        this._promptQuickLoginOrRun({
          title: '⚡ 3 秒领号 · 带上代号与段位进入实时联机',
          sub: '免设密码一键建档，2–4 人实时协作/竞速自动展示你的专属昵称、段位徽章并同步联机胜绩！',
          onSuccess: () => this.openLiveRoomModal(),
          onSkip: () => this.openLiveRoomModal(),
        })
      );
      document.querySelectorAll('.live-mode-card[data-live-mode]').forEach((card) => {
        card.addEventListener('click', () => {
          this.game.audio.playUiClick();
          this._selectLiveEntryMode(card.dataset.liveMode || 'CLASSIC');
        });
      });
      click('btn-social-hub', () =>
        this._promptQuickLoginOrRun({
          title: '⚡ 3 秒领号 · 解锁专属好友 ID 与好友 PK',
          sub: '自动生成 GS-XXXXXX 好友码与云端存档，立即添加好友发起幽灵对战！',
          onSuccess: () => this.openSocialHub('friends'),
          onSkip: () => this.openSocialHub('friends'),
        })
      );
      click('btn-characters', () => this.openCharacterSelect());
      click('btn-missions', () => this.openMissionsModal());
      click('menu-account-pill', () => {
        if (!this.game.account || !this.game.account.getCurrentUser()) {
          this.openQuickLogin({
            title: '⚡ 3 秒领号 · 上云领涂装',
            sub: '无需设置密码！选一个酷炫探索者代号即可自动建档，当前游客进度与分数 100% 保留。',
          });
        } else {
          this.openSocialHub('account');
        }
      });
      click('btn-quick-reroll', () => {
        if (this.els.quickLoginInput && GS.AccountCodec && GS.AccountCodec.generateRandomCallsign) {
          this.els.quickLoginInput.value = GS.AccountCodec.generateRandomCallsign();
        }
      });
      click('btn-quick-to-password', () => {
        this._quickLoginCallbacks = null;
        this.openSocialHub('account');
      });
      click('btn-quick-skip', () => {
        const cbs = this._quickLoginCallbacks;
        this._quickLoginCallbacks = null;
        if (this.els.modalQuickLogin) this.els.modalQuickLogin.classList.remove('is-open');
        if (cbs && typeof cbs.onSkip === 'function') cbs.onSkip();
      });
      click('btn-quick-submit', async () => {
        const btn = this.els.btnQuickSubmit;
        if (btn && btn.disabled) return;
        const name = this.els.quickLoginInput ? this.els.quickLoginInput.value.trim() : '';
        const av = Number(this._quickSelectedAvatar) || 0;
        if (btn) {
          btn.disabled = true;
          btn.textContent = '正在为你生成云端探索者档案…';
        }
        try {
          const { user, isCloud, bonusGranted } = await this.game.quickClaimAccountAsync(name, av);
          const cbs = this._quickLoginCallbacks;
          this._quickLoginCallbacks = null;
          if (this.els.modalQuickLogin) this.els.modalQuickLogin.classList.remove('is-open');
          this._refreshMenuStats();
          if (this.els.completeLoginBanner) this.els.completeLoginBanner.style.display = 'none';
          const bonusTxt = bonusGranted ? ' · 🎁 已解锁「星穹先驱」涂装 +200 赛季经验！' : '';
          this.showToast(
            `${isCloud ? '☁ ' : ''}欢迎 ${user.username} (${user.friendCode})${bonusTxt}`
          );
          if (cbs && typeof cbs.onSuccess === 'function') cbs.onSuccess(user);
        } catch (err) {
          this.showToast((err && err.message) || '建档失败，请重试', 'danger');
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.textContent = '⚡ 一键领号开玩（免设密码）';
          }
        }
      });
      click('btn-complete-quick-login', () => {
        this.openQuickLogin({
          title: '⚡ 3 秒认领成绩 · 上全服榜并领限定涂装',
          sub: '免设密码立即建档！刚才的通关分数、最佳用时与数据核心将 100% 自动同步云端。',
          onSuccess: () => {
            if (this.els.completeLoginBanner) this.els.completeLoginBanner.style.display = 'none';
          },
        });
      });
      click('btn-daily-checkin', () => this._handleDailyCheckInClick());
      click('btn-copy-referral-link', () => {
        const copyRef = () => {
          const user = this.game.account ? this.game.account.getCurrentUser() : null;
          const inv = GS.Social && GS.Social.buildInviteMessage ? GS.Social.buildInviteMessage(user) : null;
          const text = inv ? inv.text : 'https://heojj.github.io/gravity-shift/';
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard
              .writeText(text)
              .then(() => this.showToast('↗ 专属邀请链接已复制！好友 3 秒领号后自动互加并双领奖励'))
              .catch(() => this.showToast(inv ? inv.url : text));
          } else {
            this.showToast(inv ? inv.url : text);
          }
        };
        this._promptQuickLoginOrRun({
          title: '⚡ 3 秒领号 · 生成你的专属好友邀请链接',
          sub: '建档后自动绑定你的专属好友 ID (GS-XXXXXX)，好友通过链接领号将自动与你结伴！',
          onSuccess: copyRef,
          onSkip: copyRef,
        });
      });
      click('btn-editor', () => this.openEditor('plaza'));
      click('btn-ann-close', () => {
        if (this._activeAnnSig) this._dismissedAnnSig = this._activeAnnSig;
        if (this.els.menuAnnouncement) this.els.menuAnnouncement.style.display = 'none';
      });
      click('btn-apply-update', () => this.game.applyHotUpdate());
      click('btn-updates-apply', () => this.game.applyHotUpdate());
      click('menu-live-strip', () => this.openUpdatesModal());
      click('btn-updates-check', async () => {
        this.showToast('正在向云端实时拉取最新更新与推送…');
        const feed = await this.game.pollLiveUpdatesAsync(false);
        if (feed && feed.hasUpdate) {
          this.showToast(`🚀 检测到新版本 v${feed.remoteVersion}，可立即热更新！`);
        } else {
          this.showToast(`当前已是最新版本 v${(feed && feed.localVersion) || GS.APP_VERSION || '2.1.1'}`);
        }
      });
      click('tab-workshop-plaza', () => this._switchWorkshopTab('plaza'));
      click('tab-workshop-editor', () => this._switchWorkshopTab('editor'));
      click('btn-workshop-refresh', () => this._loadWorkshopPlaza());
      if (this.els.workshopSortSelect) {
        this.els.workshopSortSelect.addEventListener('change', () => {
          const val = this.els.workshopSortSelect.value;
          if (val === 'likes' && this.workshopLevelsCache && this.workshopLevelsCache.length) {
            this._renderWorkshopPlazaCards();
          } else {
            this._loadWorkshopPlaza();
          }
        });
      }
      if (this.els.workshopSearchInput) {
        this.els.workshopSearchInput.addEventListener('input', () => {
          if (this._workshopFilter === 'creators') {
            this._setWorkshopFilter('all');
          } else {
            this._renderWorkshopPlazaCards();
          }
        });
      }
      if (this.els.workshopFilterBar) {
        this.els.workshopFilterBar.querySelectorAll('[data-ws-filter]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.game.audio.playUiClick();
            this._setWorkshopFilter(btn.dataset.wsFilter || 'all');
          });
        });
      }
      click('btn-achievements', () => this.openAchievements());
      click('btn-lang-toggle', () => {
        if (!GS.I18n) return;
        const next = GS.I18n.toggleLang();
        this.showToast(next === 'en' ? 'Language switched to English' : '已切换为简体中文');
      });
      const langSelect = document.getElementById('set-lang-select');
      if (langSelect) {
        langSelect.addEventListener('change', () => {
          if (!GS.I18n) return;
          const next = GS.I18n.setLang(langSelect.value);
          this.showToast(next === 'en' ? 'Language switched to English' : '已切换为简体中文');
        });
      }
      click('btn-share-game', () => this._shareGameInvite());
      this._initPwaInstallBanner();
      click('btn-help', () => this.openModal(this.els.modalHelp));
      click('btn-settings', () => {
        this._syncSettingsUI();
        this.openModal(this.els.modalSettings);
      });
      click('btn-records', () => this.openRecords('local'));

      // Social / Account / Friends / PK / Squad Hub events
      this._selectedAvatar = 0;
      this._selectedSquadEmblem = '✦';
      this._pendingFriendCode = null;
      click('tab-social-account', () => this._switchSocialTab('account'));
      click('tab-social-friends', () => this._switchSocialTab('friends'));
      click('tab-social-pk', () => this._switchSocialTab('pk'));
      click('tab-social-squad', () => this._switchSocialTab('squad'));

      if (this.els.squadEmblemPicker && GS.SquadHelper) {
        this.els.squadEmblemPicker.innerHTML = GS.SquadHelper.EMBLEMS.map(
          (em, idx) =>
            `<button type="button" class="avatar-opt ${idx === 0 ? 'is-active' : ''}" data-squad-emblem="${em}">${em}</button>`
        ).join('');
        this.els.squadEmblemPicker.querySelectorAll('[data-squad-emblem]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.game.audio.playUiClick();
            this._selectedSquadEmblem = btn.dataset.squadEmblem || '✦';
            this.els.squadEmblemPicker.querySelectorAll('[data-squad-emblem]').forEach((b) => b.classList.remove('is-active'));
            btn.classList.add('is-active');
          });
        });
      }

      click('btn-squad-open-board', () => {
        if (this.els.globalModeSelect) this.els.globalModeSelect.value = 'SQUAD_TOURNEY';
        this.openRecords('global');
      });

      click('btn-squad-create', () => {
        this._promptQuickLoginOrRun({
          title: '🛡 3 秒领号创建星际战队',
          sub: '免设密码一键领号后即可创建专属 20 人星际战队，免费解锁「星舰战队辉光」涂装！',
          onSuccess: async () => {
            try {
              const name = this.els.squadNameInput ? this.els.squadNameInput.value : '';
              const tag = this.els.squadTagInput ? this.els.squadTagInput.value : '';
              const motto = this.els.squadMottoInput ? this.els.squadMottoInput.value : '';
              this.showToast('正在创建星际战队…');
              const sq = await this.game.account.createSquadAsync(name, tag, this._selectedSquadEmblem, motto);
              if (sq) {
                if (this.game.storage && this.game.storage.recordSquadJoined) this.game.storage.recordSquadJoined();
                this.game.unlockAchievement('squad_founder');
                if (this.game.account.isCloudLoggedIn()) {
                  this.game.account.syncCloudSaveAsync(this.game.storage).catch(() => {});
                }
                this._refreshMenuStats();
                this._renderSquadTab();
                this.showToast(`🛡 战队 [${sq.tag}] ${sq.name} 创建成功！邀请码：${sq.code} · 已解锁涂装「星舰战队辉光」！`);
              }
            } catch (err) {
              this.showToast(err.message || '创建战队失败', 'danger');
            }
          },
        });
      });

      click('btn-squad-join', () => {
        const code = this.els.squadJoinCodeInput ? this.els.squadJoinCodeInput.value.trim() : '';
        this._joinSquadWithCode(code);
      });

      click('btn-squad-refresh-open', () => this._loadOpenSquads());
      click('btn-squad-refresh', async () => {
        this.showToast('正在刷新星际战队战绩…');
        await this.game.account.fetchMySquadAsync();
        this._refreshMenuStats();
        this._renderSquadTab();
      });

      click('btn-squad-copy-invite', () => {
        const sq = this.game.account ? this.game.account.getMySquad() : null;
        if (!sq || !GS.SquadHelper) return;
        const url = GS.SquadHelper.buildSquadInviteUrl(sq.code);
        const msg = `【GRAVITY SHIFT · 星际战队】邀请你加入 [${sq.tag}] ${sq.name}（邀请码：${sq.code}），一起征战周度锦标赛！\n${url}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(msg)
            .then(() => this.showToast(`↗ 战队邀请链接与邀请码 (${sq.code}) 已复制！`))
            .catch(() => this.showToast(`战队邀请码：${sq.code}`));
        } else {
          this.showToast(`战队邀请码：${sq.code}`);
        }
      });

      click('btn-squad-leave', async () => {
        const sq = this.game.account ? this.game.account.getMySquad() : null;
        if (!sq) return;
        if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
          const ok = window.confirm(`确定退出战队 [${sq.tag}] ${sq.name} 吗？${sq.myRole === 'leader' ? '（若你是队长，将自动移交队长给下一位成员或解散空战队）' : ''}`);
          if (!ok) return;
        }
        try {
          await this.game.account.leaveSquadAsync();
          this._refreshMenuStats();
          this._renderSquadTab();
          this.showToast('已退出当前星际战队');
        } catch (err) {
          this.showToast(err.message || '退出战队失败', 'danger');
        }
      });

      if (this.els.avatarPicker && GS.AccountCodec) {
        this.els.avatarPicker.innerHTML = GS.AccountCodec.AVATARS.map(
          (av, idx) =>
            `<button type="button" class="avatar-opt ${idx === 0 ? 'is-active' : ''}" data-avatar="${av.id}" style="color:${av.color}" title="${av.name}">${av.glyph}</button>`
        ).join('');
        this.els.avatarPicker.querySelectorAll('[data-avatar]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.game.audio.playUiClick();
            this._selectedAvatar = Number(btn.dataset.avatar) || 0;
            this.els.avatarPicker.querySelectorAll('[data-avatar]').forEach((b) => b.classList.remove('is-active'));
            btn.classList.add('is-active');
          });
        });
      }

      click('btn-auth-register', async () => {
        try {
          const u = this.els.authUsername ? this.els.authUsername.value : '';
          const p = this.els.authPassword ? this.els.authPassword.value : '';
          this.showToast('正在连接云端注册账号…');
          const { user, isCloud } = await this.game.registerAccountAsync(u, p, this._selectedAvatar);
          if (this.els.authPassword) this.els.authPassword.value = '';
          this._syncSettingsUI();
          this._refreshMenuStats();
          if (this._pendingFriendCode) {
            try {
              const { friend } = await this.game.account.addFriendAsync(this._pendingFriendCode);
              this.showToast(`注册成功！已自动添加好友「${friend.username}」`);
              this._pendingFriendCode = null;
            } catch (_e) {
              this.showToast(`${isCloud ? '云端' : '本地'}注册成功！你的好友 ID：${user.friendCode}`);
            }
          } else {
            this.showToast(`${isCloud ? '云端账号' : '本地账号'}注册成功！好友 ID：${user.friendCode}`);
          }
          this._renderSocialHub();
        } catch (err) {
          this.showToast(err.message || '注册失败', 'danger');
        }
      });

      click('btn-auth-login', async () => {
        try {
          const u = this.els.authUsername ? this.els.authUsername.value : '';
          const p = this.els.authPassword ? this.els.authPassword.value : '';
          this.showToast('正在登录并同步云端存档…');
          const { user, isCloud } = await this.game.loginAccountAsync(u, p);
          if (this.els.authPassword) this.els.authPassword.value = '';
          this._syncSettingsUI();
          this._refreshMenuStats();
          const inboxN = this.game.account.getPkInbox().length;
          this.showToast(
            inboxN > 0
              ? `欢迎回来 ${user.username}！你有 ${inboxN} 封好友 PK 战书待应战`
              : `欢迎回来，${user.username}（${isCloud ? '云端已同步' : '本地模式'}）`
          );
          this._renderSocialHub();
        } catch (err) {
          this.showToast(err.message || '登录失败', 'danger');
        }
      });

      click('btn-auth-logout', () => {
        this.game.logoutAccount();
        this._syncSettingsUI();
        this._refreshMenuStats();
        this.showToast('已退出登录，当前为游客模式');
        this._renderSocialHub();
      });

      click('btn-copy-friend-card', () => {
        const user = this.game.account.getCurrentUser();
        if (!user || !GS.AccountCodec) return;
        const stats = this.game.getMyProfileStats();
        const card = GS.AccountCodec.encodeFriendCard(Object.assign({}, user, stats));
        const url = GS.AccountCodec.buildFriendUrl(card);
        const text = `【GRAVITY SHIFT · 零界引力】来加我游戏好友一起 PK！\n探索者：${user.username}（云端好友 ID：${user.friendCode}）\n点击直达加好友：${url}\n或在游戏中直接搜索 ID：${user.friendCode}`;
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {});
        this.showToast('好友 ID 与直达名片链接已复制！');
      });

      click('btn-add-friend', async () => {
        try {
          const raw = this.els.friendInput ? this.els.friendInput.value : '';
          const { friend, updated, isCloud } = await this.game.account.addFriendAsync(raw, (fc) =>
            GS.StorageManager.readStatsForKey(`${GS.CONFIG.STORAGE_KEY}_u_${fc}`)
          );
          if (this.els.friendInput) this.els.friendInput.value = '';
          this.showToast(
            isCloud
              ? `云端互加好友成功：${friend.username} (${friend.friendCode})`
              : updated
              ? `已更新好友「${friend.username}」战绩档案`
              : `添加好友成功：${friend.username} (${friend.friendCode})`
          );
          this._renderSocialHub();
        } catch (err) {
          this.showToast(err.message || '添加好友失败', 'danger');
        }
      });

      click('btn-refresh-cloud', async () => {
        if (!this.game.account.isCloudLoggedIn()) {
          this.showToast('请先登录云端账号后再同步');
          return;
        }
        await this.game.account.refreshCloudSocialAsync();
        this._refreshMenuStats();
        this._renderSocialHub();
        this.showToast('云端好友列表与 PK 收件箱已刷新');
      });

      click('tab-global-records', () => {
        this._switchRecordsTab('global');
        this._loadGlobalLeaderboard();
      });
      click('btn-complete-br-board', () => {
        this.game.audio.playUiClick();
        if (this.els.modalComplete) this.els.modalComplete.classList.remove('is-open');
        this.openBossRushLeaderboard();
      });
      if (this.els.globalModeSelect) {
        this.els.globalModeSelect.addEventListener('change', () => this._loadGlobalLeaderboard());
      }

      click('btn-accept-pk-code', () => {
        try {
          const raw = this.els.pkCodeInput ? this.els.pkCodeInput.value : '';
          const pkData = GS.AccountCodec.decodePkChallenge(raw);
          if (this.els.pkCodeInput) this.els.pkCodeInput.value = '';
          this.game.acceptPkChallenge(pkData);
        } catch (err) {
          this.showToast(err.message || '战书解析失败', 'danger');
        }
      });

      click('btn-pk-copy-link', () => {
        if (!this.game.lastPkCode || !GS.AccountCodec) return;
        const url = GS.AccountCodec.buildPkUrl(this.game.lastPkCode);
        const user = this.game.account.getCurrentUser();
        const name = user ? user.username : this.game.storage.getSettings().playerName || '探索者';
        const text = `【GRAVITY SHIFT · 好友 PK 战书】${name} 向你发起实时幽灵竞速对决！\n点开直达应战：${url}\n或粘贴战书码：${this.game.lastPkCode}`;
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {});
        this.showToast('PK 战书链接已复制！发给好友即可同屏幽灵对决');
      });

      click('btn-pk-rematch', () => this.game.restartLevel());
      click('btn-pk-back-hub', () => {
        this.game.returnToMenu();
        this.openSocialHub('friends');
      });

      // Live Realtime Room Race bindings
      click('btn-live-create', async () => {
        try {
          const selVal = this.els.liveLevelSelect ? this.els.liveLevelSelect.value : '0';
          const raceMode = this.els.liveModeSelect ? this.els.liveModeSelect.value : 'CLASSIC';
          const picked = this._resolveLiveTrackSelection(selVal);
          this.showToast('正在连接云端实时房间…');
          const snap = await this.game.createLiveRoomAsync(picked.levelIndex, picked.customMap, raceMode);
          this.showToast(`实时房间 ${snap.roomCode} 创建成功！快发给好友加入`);
          this.onRealtimeState(snap);
        } catch (err) {
          this.showToast(err.message || '创建房间失败', 'danger');
        }
      });

      click('btn-live-join', async () => {
        try {
          const raw = this.els.liveRoomCodeInput ? this.els.liveRoomCodeInput.value : '';
          this.showToast('正在加入好友实时房间…');
          const snap = await this.game.joinLiveRoomAsync(raw);
          if (this.els.liveRoomCodeInput) this.els.liveRoomCodeInput.value = '';
          this.showToast(`已加入房间 ${snap.roomCode}！`);
          this.onRealtimeState(snap);
        } catch (err) {
          this.showToast(err.message || '加入房间失败', 'danger');
        }
      });

      click('btn-live-copy-invite', () => {
        if (!this.game.realtime || !this.game.realtime.roomCode) return;
        const code = this.game.realtime.roomCode;
        const url = GS.RealtimeCodec ? GS.RealtimeCodec.buildRoomUrl(code) : code;
        const cm = this.game.realtime.customMap;
        const lvl = GS.LEVELS[this.game.realtime.levelIndex] || GS.LEVELS[0];
        const trackLabel = cm ? `工坊赛道 · ${cm.title}` : `${lvl.code} · ${lvl.name}`;
        const text = `【GRAVITY SHIFT · 实时同屏竞速】快来和我一起飙车！\n房间号：${code}（关卡：${trackLabel}）\n点击直达加入：${url}`;
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {});
        this.showToast(`房间号 ${code} 与直达邀请链接已复制！`);
      });

      click('btn-live-leave', () => {
        this.game.leaveLiveRoom();
        this.showToast('已退出实时竞速房间');
      });

      click('btn-live-ready', () => {
        if (!this.game.realtime) return;
        const rdy = this.game.realtime.toggleReady();
        this.showToast(rdy ? '已准备就绪，等待房主发车！' : '已取消准备');
      });

      click('btn-live-start', () => {
        if (!this.game.realtime) return;
        this.game.realtime.startRace();
      });

      if (this.els.liveLobbyLevelSelect) {
        this.els.liveLobbyLevelSelect.addEventListener('change', () => {
          if (this.game.realtime && this.game.realtime.isHost) {
            const picked = this._resolveLiveTrackSelection(this.els.liveLobbyLevelSelect.value);
            if (picked.customMap) {
              this.game.realtime.setCustomMap(picked.customMap);
            } else {
              this.game.realtime.setLevelIndex(picked.levelIndex);
            }
          }
        });
      }
      if (this.els.liveLobbyModeSelect) {
        this.els.liveLobbyModeSelect.addEventListener('change', () => {
          if (this.game.realtime && this.game.realtime.isHost) {
            this.game.realtime.setRaceMode(this.els.liveLobbyModeSelect.value);
          }
        });
      }

      // Live Race quick emote buttons & keyboard shortcuts (1/2/3/4 & E)
      document.querySelectorAll('[data-emote]').forEach((btn) => {
        btn.addEventListener('click', () => this.game.sendLiveEmote(btn.dataset.emote));
      });
      click('btn-live-sabotage', () => this.game.triggerSabotagePulse());
      click('btn-live-spectate', () => this.game.enterLiveSpectate());
      click('btn-spectate-prev', () => this.game.cycleSpectateTarget(-1));
      click('btn-spectate-leader', () => this.game.followSpectateLeader());
      click('btn-spectate-next', () => this.game.cycleSpectateTarget(1));
      click('btn-spectate-podium', () => this.game.exitLiveSpectate(true));
      window.addEventListener('keydown', (e) => {
        if (!this.game || this.game.mode !== 'LIVE_RACE') return;
        const tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        const isSpectating = Boolean(this.game.spectateState && this.game.spectateState.active);
        if (this.game.state === GS.CONFIG.STATE.PLAYING || isSpectating) {
          if (e.code === 'Digit1') this.game.sendLiveEmote('fire');
          else if (e.code === 'Digit2') this.game.sendLiveEmote('zap');
          else if (e.code === 'Digit3') this.game.sendLiveEmote('oof');
          else if (e.code === 'Digit4') this.game.sendLiveEmote('crown');
          else if (this.game.state === GS.CONFIG.STATE.PLAYING && e.code === 'KeyE') this.game.triggerSabotagePulse();
        }
        if (isSpectating) {
          if (e.code === 'KeyQ' || e.code === 'ArrowLeft') this.game.cycleSpectateTarget(-1);
          else if (e.code === 'KeyE' || e.code === 'ArrowRight') this.game.cycleSpectateTarget(1);
          else if (e.code === 'Escape' || e.code === 'Tab') {
            e.preventDefault();
            this.game.exitLiveSpectate(true);
          }
        }
      });

      click('btn-live-rematch', () => this.game.returnToLiveLobby());
      click('btn-live-exit', () => this.game.returnToMenu());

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
        this._shareTextOrNative({
          title: 'GRAVITY SHIFT · 零界引力 战绩挑战',
          text,
          url,
          toastText: '战绩挑战链接与挑战码已复制！直接发给好友即可',
        });
      };
      click('btn-complete-share', shareLastRun);
      click('btn-fail-share', shareLastRun);
      const shareLastGhost = () => {
        const code = this.game.exportLastGhostChallengeCode ? this.game.exportLastGhostChallengeCode() : null;
        if (!code || !GS.Social) {
          this.showToast('当前关卡暂无可分享的残影轨迹（仅主线关卡支持残影挑战码）', 'danger');
          return;
        }
        const sum = this.game.lastRunSummary;
        const trackTitle = sum ? sum.trackTitle : '零界引力关卡';
        const timeStr = sum && sum.result ? `${Number(sum.result.time).toFixed(2)}s` : '';
        const url = GS.Social.buildShareUrl('ghost', code);
        const text = `【GRAVITY SHIFT · 残影挑战】我在「${trackTitle}」跑出了 ${timeStr}，已将真实操作残影封存！敢来和我的全息幽灵同屏竞速吗？\n直达残影对决：${url}\n或复制残影码进「排行榜 → 好友战绩」粘贴：${code}`;
        this._shareTextOrNative({
          title: 'GRAVITY SHIFT · 残影对决挑战',
          text,
          url,
          toastText: '👻 残影挑战码与直达链接已复制！发给好友即可同屏追逐你的幽灵',
        });
      };
      click('btn-complete-ghost', shareLastGhost);
      click('btn-poster-ghost', shareLastGhost);
      click('btn-complete-poster', () => this.openPosterModal());
      click('btn-complete-replay', () => {
        if (this.els.modalComplete) this.els.modalComplete.classList.remove('is-open');
        this.game.startLastRunReplay();
      });
      click('btn-replay-toggle', () => this.game.toggleReplayPlay());
      click('btn-replay-exit', () => this.game.exitReplay());
      document.querySelectorAll('[data-replay-speed]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-replay-speed]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          this.game.setReplaySpeed(parseFloat(btn.dataset.replaySpeed) || 1);
        });
      });
      click('btn-poster-download', () => {
        if (!this.els.posterCanvas) return;
        const link = document.createElement('a');
        link.download = `gravity-shift-poster-${Date.now()}.png`;
        link.href = this.els.posterCanvas.toDataURL('image/png');
        link.click();
        this.showToast('📸 高清赛博战绩海报已保存！');
      });
      click('btn-poster-copy', async () => {
        if (!this.els.posterCanvas) return;
        try {
          if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
            const blob = await new Promise((resolve) => this.els.posterCanvas.toBlob(resolve, 'image/png'));
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            this.showToast('📋 海报图片已复制到剪贴板，可直接 Ctrl+V 发群！');
            return;
          }
        } catch (_err) {
          // fallback below
        }
        const link = document.createElement('a');
        link.download = `gravity-shift-poster-${Date.now()}.png`;
        link.href = this.els.posterCanvas.toDataURL('image/png');
        link.click();
        this.showToast('当前环境不支持直贴图片，已为你直接下载 PNG 海报！');
      });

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
        const code = this.editor.exportCode();
        this.game.startCustomLevel(def, { shareCode: code, workshopId: null });
      });
      click('btn-editor-publish', async () => {
        if (this.els.editorTitle) this.editor.setTitle(this.els.editorTitle.value);
        const code = this.editor.exportCode();
        if (this.game.verifiedEditorCode !== code) {
          this.showToast('发布防恶意校验：请先自验通关当前地图，再一键发布！');
          const def = this.editor.buildLevelDef();
          this.game.startCustomLevel(def, { shareCode: code, workshopId: null });
          return;
        }
        const doPublish = async () => {
          try {
            const user = this.game.account.getCurrentUser();
            const authorName = user ? user.username : this.game.storage.getSettings().playerName || '匿名架构师';
            this.showToast('正在发布关卡到云端创意工坊…');
            const res = await this.game.account.publishWorkshopLevelAsync(
              this.editor.title,
              code,
              this.game.verifiedEditorClearTime || 10,
              authorName
            );
            this.game.unlockAchievement('architect');
            this.showToast(`☁ 发布成功！「${res.title}」已上架全服创意工坊！`);
            this._switchWorkshopTab('plaza');
            this._loadWorkshopPlaza();
          } catch (err) {
            this.showToast(err.message || '发布失败，请检查网络连接', 'danger');
          }
        };
        this._promptQuickLoginOrRun({
          title: '⚡ 3 秒领号 · 署名发布你的原创赛道',
          sub: '免设密码领一个专属架构师代号，让全服玩家看到你的大名并同步工坊数据！',
          onSuccess: doPublish,
          onSkip: doPublish,
        });
      });
      click('btn-editor-undo', () => {
        if (this.editor.undo()) this.showToast('已撤销上一步绘制');
      });
      click('btn-editor-redo', () => {
        if (this.editor.redo()) this.showToast('已重做绘制');
      });
      window.addEventListener('keydown', (e) => {
        if (!this.els.modalEditor || !this.els.modalEditor.classList.contains('is-open')) return;
        if (!this.els.paneWorkshopEditor || this.els.paneWorkshopEditor.style.display === 'none') return;
        if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) return;
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          if (e.shiftKey) this.editor.redo();
          else this.editor.undo();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
          e.preventDefault();
          this.editor.redo();
        }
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

      // Close modal buttons (plus clicking backdrop or pressing Escape on menu sub-modals)
      document.querySelectorAll('[data-close-modal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.game.audio.playUiClick();
          this.closeSubModals();
        });
      });

      const subModalIds = new Set(['modal-pause', 'modal-complete', 'modal-failed']);
      document.querySelectorAll('.modal-overlay').forEach((overlay) => {
        if (subModalIds.has(overlay.id)) return;
        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) {
            this.game.audio.playUiClick();
            this.closeSubModals();
          }
        });
      });

      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.game && this.game.state === GS.CONFIG.STATE.MENU) {
          const openSub = document.querySelector(
            '.modal-overlay.is-open:not(#modal-pause):not(#modal-complete):not(#modal-failed)'
          );
          if (openSub) {
            this.game.audio.playUiClick();
            this.closeSubModals();
          }
        }
      });

      // Pause actions
      click('btn-pause-close', () => this.game.resumeGame());
      click('btn-resume', () => this.game.resumeGame());
      click('btn-pause-restart', () => this.game.restartLevel());
      click('btn-pause-menu', () => this.game.returnToMenu());

      // Complete actions
      click('btn-next-level', () => {
        if (this.game.mode === 'CUSTOM') {
          this.game.returnToMenu();
          this.openEditor();
        } else {
          const isGuest = !this.game.account || !this.game.account.getCurrentUser();
          if (isGuest && this.game.currentLevelIndex === 4 && !this._ch2PromptShown) {
            this._ch2PromptShown = true;
            this.openQuickLogin({
              title: '☁ 进度已达第 2 章 · 3 秒云端防丢档',
              sub: '你已通关第一章全部 5 关！免设密码领号即可永久备份存档，还送限定涂装「星穹先驱」+200 赛季经验。',
              onSuccess: () => this.game.nextLevel(),
              onSkip: () => this.game.nextLevel(),
            });
            return;
          }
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
      bindToggle(this.els.setTacticalPerksToggle, 'tacticalPerks');
      if (this.els.charTacticalToggle) {
        this.els.charTacticalToggle.addEventListener('change', () => {
          this.game.audio.unlock();
          this.game.setTacticalPerks(this.els.charTacticalToggle.checked);
          this._syncSettingsUI();
          this.game.audio.playUiClick();
          this.showToast(
            this.els.charTacticalToggle.checked
              ? '已启用角色专属战术模组（单人模式生效）'
              : '已切换为标准公平物理模式'
          );
          this.openCharacterSelect();
        });
      }
      click('btn-char-preview-flip', () => this._triggerHangarFlipPreview());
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
      if (this.els.setGraphicsQuality) {
        this.els.setGraphicsQuality.addEventListener('change', () => {
          const v = this.els.setGraphicsQuality.value;
          const q = v === 'standard' || v === 'high' ? v : 'auto';
          this.game.updateSettings({ graphicsQuality: q });
          this.game.audio.playUiClick();
          const msg =
            q === 'auto'
              ? '已切换至智能自适应画质（手机端自动流畅省电）'
              : q === 'high'
              ? '已切换至高光效霓虹画质'
              : '已切换至标准流畅画质';
          this.showToast(msg);
        });
      }
      bindRange(this.els.setTouchScale, 'touchScale');
      bindRange(this.els.setTouchOpacity, 'touchOpacity');
      bindToggle(this.els.setTouchSwap, 'touchSwap');

      // Custom keyboard keybind capture buttons
      document.querySelectorAll('[data-rebind]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const action = btn.dataset.rebind;
          if (!action || !this.game.input) return;
          this.game.audio.playUiClick();
          document.querySelectorAll('[data-rebind]').forEach((b) => b.classList.remove('is-listening'));
          btn.classList.add('is-listening');
          btn.textContent = '请按键…';
          this.game.input.startKeyCapture((newCode) => {
            btn.classList.remove('is-listening');
            if (!newCode) {
              this._syncSettingsUI();
              this.showToast('已取消改键');
              return;
            }
            const curBinds = Object.assign({}, this.game.storage.getSettings().keybinds || GS.DEFAULT_KEYBINDS);
            const oldCode = curBinds[action];
            // Swap cleanly if another action already uses newCode
            for (const k of Object.keys(curBinds)) {
              if (k !== action && curBinds[k] === newCode) {
                curBinds[k] = oldCode;
              }
            }
            curBinds[action] = newCode;
            this.game.updateSettings({ keybinds: curBinds });
            this._syncSettingsUI();
            this.game.audio.playUiClick();
            const label = GS.InputManager ? GS.InputManager.formatKeyCode(newCode) : newCode;
            this.showToast(`按键已绑定为 [${label}]`);
          });
        });
      });

      click('btn-reset-keybinds', () => {
        if (this.game.input) this.game.input.cancelKeyCapture();
        this.game.updateSettings({ keybinds: Object.assign({}, GS.DEFAULT_KEYBINDS) });
        this._syncSettingsUI();
        this.showToast('键盘键位已恢复默认（A / D / W / SPACE / R）');
      });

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
      if (this.els.setTacticalPerksToggle) this.els.setTacticalPerksToggle.checked = s.tacticalPerks !== false;
      if (this.els.charTacticalToggle) this.els.charTacticalToggle.checked = s.tacticalPerks !== false;
      if (this.els.setBgmVol) this.els.setBgmVol.value = String(s.bgmVolume);
      if (this.els.setSfxVol) this.els.setSfxVol.value = String(s.sfxVolume);
      if (this.els.setTouchMode) this.els.setTouchMode.value = s.touchControls;
      if (this.els.setGraphicsQuality) this.els.setGraphicsQuality.value = s.graphicsQuality || 'auto';
      if (this.els.setTouchScale) this.els.setTouchScale.value = String(s.touchScale ?? 1.0);
      if (this.els.setTouchScaleVal) this.els.setTouchScaleVal.textContent = `${Math.round((s.touchScale ?? 1.0) * 100)}%`;
      if (this.els.setTouchOpacity) this.els.setTouchOpacity.value = String(s.touchOpacity ?? 0.85);
      if (this.els.setTouchOpacityVal) this.els.setTouchOpacityVal.textContent = `${Math.round((s.touchOpacity ?? 0.85) * 100)}%`;
      if (this.els.setTouchSwap) this.els.setTouchSwap.checked = Boolean(s.touchSwap);
      if (this.els.setPlayerName) this.els.setPlayerName.value = s.playerName || '探索者';

      const kb = s.keybinds || GS.DEFAULT_KEYBINDS || {};
      document.querySelectorAll('[data-rebind]').forEach((btn) => {
        btn.classList.remove('is-listening');
        const action = btn.dataset.rebind;
        btn.textContent = GS.InputManager ? GS.InputManager.formatKeyCode(kb[action]) : String(kb[action] || '?');
      });

      if (this.els.pauseBgmToggle) this.els.pauseBgmToggle.checked = s.bgmEnabled;
      if (this.els.pauseSfxToggle) this.els.pauseSfxToggle.checked = s.sfxEnabled;
      if (this.els.pauseBgmVol) this.els.pauseBgmVol.value = String(s.bgmVolume);
      if (this.els.pauseSfxVol) this.els.pauseSfxVol.value = String(s.sfxVolume);
    }

    _hideAllOverlays() {
      if (this.game && this.game.input) this.game.input.cancelKeyCapture();
      [
        this.els.screenMenu,
        this.els.modalUpdates,
        this.els.modalPoster,
        this.els.modalLevels,
        this.els.modalHelp,
        this.els.modalSettings,
        this.els.modalRecords,
        this.els.modalEditor,
        this.els.modalAchievements,
        this.els.modalSocialHub,
        this.els.modalPkResult,
        this.els.modalCharacters,
        this.els.modalMissions,
        this.els.modalLiveRoom,
        this.els.modalLiveResult,
        this.els.modalPause,
        this.els.modalComplete,
        this.els.modalFailed,
      ].forEach((el) => {
        if (el) el.classList.remove('is-open');
      });
      if (typeof document !== 'undefined') {
        document.querySelectorAll('.modal-overlay.is-open').forEach((el) => el.classList.remove('is-open'));
      }
      this._stopCharPreviewLoop();
    }

    closeSubModals() {
      if (this.game && this.game.input) this.game.input.cancelKeyCapture();
      [
        this.els.modalUpdates,
        this.els.modalPoster,
        this.els.modalLevels,
        this.els.modalHelp,
        this.els.modalSettings,
        this.els.modalRecords,
        this.els.modalEditor,
        this.els.modalAchievements,
        this.els.modalSocialHub,
        this.els.modalPkResult,
        this.els.modalCharacters,
        this.els.modalMissions,
        this.els.modalLiveRoom,
        this.els.modalLiveResult,
      ].forEach((el) => {
        if (el) el.classList.remove('is-open');
      });
      if (typeof document !== 'undefined') {
        document
          .querySelectorAll('.modal-overlay.is-open:not(#modal-pause):not(#modal-complete):not(#modal-failed)')
          .forEach((el) => el.classList.remove('is-open'));
      }
      this._stopCharPreviewLoop();
    }

    _stopCharPreviewLoop() {
      if (this._charPreviewRaf) {
        cancelAnimationFrame(this._charPreviewRaf);
        this._charPreviewRaf = null;
      }
    }

    _triggerHangarFlipPreview() {
      this._previewGravityDir = (this._previewGravityDir || 1) === 1 ? -1 : 1;
      this._previewFlipFlash = 1.0;
      if (!this._previewParticles && GS.ParticleSystem) {
        this._previewParticles = new GS.ParticleSystem();
      }
      if (this._previewParticles) {
        const ch = GS.Characters.getById(this.game.getSelectedCharacterId());
        const paintId = this.game.getSelectedPaintId();
        const fxId = this.game.getSelectedFlipFxId();
        const col = GS.Characters.getColors(ch, this._previewGravityDir, paintId).accent;
        this._previewParticles.spawnGravityFlip(48, 48, this._previewGravityDir, fxId, col);
      }
      this.game.audio.playGravityFlip(this._previewGravityDir);
    }

    openCharacterSelect() {
      if (!GS.Characters || !this.els.charGrid) return;
      const selectedId = this.game.getSelectedCharacterId();
      const paintId = this.game.getSelectedPaintId();
      const fxId = this.game.getSelectedFlipFxId();
      const trailId = this.game.getSelectedTrailId ? this.game.getSelectedTrailId() : 'default';
      const tacticalOn = this.game.isTacticalPerksEnabled();
      const currentDef = GS.Characters.getById(selectedId);
      const currentPaint = GS.Characters.getPaintById(paintId);
      const currentFx = GS.Characters.getFlipFxById(fxId);
      const currentTrail = GS.Characters.getTrailById ? GS.Characters.getTrailById(trailId) : { name: '经典残影' };
      const unlockStats = this.game.getUnlockStats();

      if (this.els.charTacticalToggle) {
        this.els.charTacticalToggle.checked = tacticalOn;
      }
      if (this.els.charCurrentLabel) {
        this.els.charCurrentLabel.textContent = `当前出战：${currentDef.code} · ${currentDef.name} ｜ ${currentPaint.name} ｜ ${currentTrail.name}`;
      }

      this.els.charGrid.innerHTML = '';
      this._charPreviewCanvases = [];

      GS.Characters.LIST.forEach((ch) => {
        const unlocked = GS.Characters.isCharacterUnlocked
          ? GS.Characters.isCharacterUnlocked(ch, unlockStats)
          : true;
        const isSelected = ch.id === selectedId;
        const colors = GS.Characters.getColors(ch, 1, paintId);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'char-card' + (isSelected ? ' is-selected' : '') + (unlocked ? '' : ' is-locked');
        card.innerHTML = `
          <div class="char-preview-box">
            <canvas class="char-preview-canvas" width="96" height="96"></canvas>
            <span class="char-equip-pill">${isSelected ? '✓ 出战中' : unlocked ? '点击装备' : '🔒 未解锁'}</span>
          </div>
          <div class="char-card-body">
            <div class="char-card-head">
              <span class="level-code" style="color:${colors.accent}">${ch.code}</span>
              <span class="char-tag">${ch.tag}</span>
            </div>
            <div class="char-name">${ch.name}</div>
            <div class="char-desc">${ch.desc}</div>
            <div class="char-perk-box ${tacticalOn ? '' : 'is-dim'}">
              <span class="char-perk-badge">${ch.perk.badge}</span>
              <span class="char-perk-desc">${ch.perk.desc}</span>
            </div>
            ${!unlocked && ch.unlockText ? `<div class="char-unlock-tip">🔓 解锁条件：${ch.unlockText}</div>` : ''}
          </div>
        `;
        const cvs = card.querySelector('canvas');
        this._charPreviewCanvases.push({ cvs, ctx: cvs.getContext('2d'), charDef: ch, isSelected });

        card.addEventListener('click', () => {
          this.game.audio.playUiClick();
          if (!unlocked) {
            this.showToast(`未解锁「${ch.name}」：${ch.unlockText}`, 'danger');
            return;
          }
          this.game.setSelectedCharacter(ch.id);
          this.showToast(`已切换出战角色：${ch.name} (${ch.perk.badge})`);
          this.openCharacterSelect();
        });
        this.els.charGrid.appendChild(card);
      });

      // Render Unlockable Paint Colorways
      if (this.els.charPaintRow) {
        this.els.charPaintRow.innerHTML = '';
        GS.Characters.PAINTS.forEach((pt) => {
          const unlocked = pt.isUnlocked(unlockStats);
          const active = pt.id === paintId;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className =
            'cosmetic-chip' + (active ? ' is-selected' : '') + (unlocked ? '' : ' is-locked');
          btn.title = unlocked ? `点击装备：${pt.name}` : `解锁条件：${pt.unlockText}`;
          btn.innerHTML = `
            <span class="paint-swatch" style="background:linear-gradient(135deg,${pt.swatch[0]},${pt.swatch[1]})"></span>
            <span class="cosmetic-meta">
              <strong>${pt.name}</strong>
              <small>${unlocked ? (active ? '✓ 已装备' : '已解锁') : '🔒 ' + pt.unlockText}</small>
            </span>
          `;
          btn.addEventListener('click', () => {
            if (!unlocked) {
              this.game.audio.playUiClick();
              this.showToast(`未解锁「${pt.name}」：${pt.unlockText}`, 'danger');
              return;
            }
            this.game.audio.playUiClick();
            this.game.setSelectedPaint(pt.id);
            this.showToast(`已切换机体涂装：${pt.name}`);
            this.openCharacterSelect();
          });
          this.els.charPaintRow.appendChild(btn);
        });
      }

      // Render Unlockable Gravity Flip VFX
      if (this.els.charFxRow) {
        this.els.charFxRow.innerHTML = '';
        GS.Characters.FLIP_FX.forEach((fx) => {
          const unlocked = fx.isUnlocked(unlockStats);
          const active = fx.id === fxId;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className =
            'cosmetic-chip' + (active ? ' is-selected' : '') + (unlocked ? '' : ' is-locked');
          btn.title = unlocked ? `点击装备并试看：${fx.name}` : `解锁条件：${fx.unlockText}`;
          btn.innerHTML = `
            <span class="fx-icon-badge">${fx.icon}</span>
            <span class="cosmetic-meta">
              <strong>${fx.name}</strong>
              <small>${unlocked ? (active ? '✓ 已装备' : '点击装备') : '🔒 ' + fx.unlockText}</small>
            </span>
          `;
          btn.addEventListener('click', () => {
            if (!unlocked) {
              this.game.audio.playUiClick();
              this.showToast(`未解锁「${fx.name}」：${fx.unlockText}`, 'danger');
              return;
            }
            this.game.audio.playUiClick();
            this.game.setSelectedFlipFx(fx.id);
            this.showToast(`已装备翻转特效：${fx.name}`);
            this.openCharacterSelect();
            this._triggerHangarFlipPreview();
          });
          this.els.charFxRow.appendChild(btn);
        });
      }

      // Render Unlockable Dynamic Movement Trails (v2.7)
      if (this.els.charTrailRow && GS.Characters.TRAILS) {
        this.els.charTrailRow.innerHTML = '';
        GS.Characters.TRAILS.forEach((tr) => {
          const unlocked = tr.isUnlocked(unlockStats);
          const active = tr.id === trailId;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className =
            'cosmetic-chip' + (active ? ' is-selected' : '') + (unlocked ? '' : ' is-locked');
          btn.title = unlocked ? `点击装备动态拖尾：${tr.name}` : `解锁条件：${tr.unlockText}`;
          btn.innerHTML = `
            <span class="paint-swatch" style="background:linear-gradient(135deg,${tr.swatch[0]},${tr.swatch[1]});display:inline-flex;align-items:center;justify-content:center;font-size:13px">${tr.icon}</span>
            <span class="cosmetic-meta">
              <strong>${tr.name}</strong>
              <small>${unlocked ? (active ? '✓ 已装备' : '点击装备') : '🔒 ' + tr.unlockText}</small>
            </span>
          `;
          btn.addEventListener('click', () => {
            if (!unlocked) {
              this.game.audio.playUiClick();
              this.showToast(`未解锁「${tr.name}」：${tr.unlockText}`, 'danger');
              return;
            }
            this.game.audio.playUiClick();
            this.game.setSelectedTrail(tr.id);
            this.showToast(`已装备移动拖尾：${tr.name}`);
            this.openCharacterSelect();
          });
          this.els.charTrailRow.appendChild(btn);
        });
      }

      this.openModal(this.els.modalCharacters);
      this._startCharPreviewLoop();
    }

    _handleDailyCheckInClick() {
      const doClaim = () => {
        const res = this.game.storage.claimDailyCheckIn();
        if (!res || !res.ok) {
          this.showToast('今日补给已领取，明天再来继续累积 7 日签到吧！');
          return;
        }
        this.game.audio.playRelic();
        if (this.game.account && this.game.account.isCloudLoggedIn()) {
          this.game.account.syncCloudSaveAsync(this.game.storage).catch(() => {});
        }
        const extra = res.unlockedNebula
          ? ' · 🌌 已解锁第 7 日限定涂装「深空星云」！'
          : res.leveledUp
          ? ` · 🎉 赛季通行证升级至 Lv.${res.newLevel}！`
          : '';
        this.showToast(`🎁 第 ${res.day} 天签到成功：+${res.xpGain} XP${extra}`);
        this._refreshMenuStats();
        this.openMissionsModal();
      };
      const isLoggedIn = Boolean(this.game.account && this.game.account.getCurrentUser());
      if (!isLoggedIn) {
        this.openQuickLogin({
          title: '🎁 3 秒领号 · 立即签到领每日补给',
          sub: '免设密码一键建档即可领取今日签到经验，累计 7 天解锁限定涂装「深空星云」并云端防丢档！',
          onSuccess: doClaim,
          onSkip: doClaim,
        });
        return;
      }
      doClaim();
    }

    openMissionsModal() {
      if (!GS.Missions || !this.els.modalMissions) return;
      const st = this.game.storage.getSeasonState();
      const prog = GS.Missions.getSeasonProgress(st.xp);
      const missions = GS.Missions.getDailyMissions(st.dailyDate);

      // v3.1.0 Render 7-Day Daily Check-In Supply Strip
      if (this.els.checkinGrid && GS.Missions.CHECKIN_REWARDS && this.game.storage.getCheckInState) {
        const ci = this.game.storage.getCheckInState();
        if (this.els.checkinStatusLabel) {
          this.els.checkinStatusLabel.textContent =
            ci.totalCheckIns >= 7
              ? `（累计已签 ${ci.totalCheckIns} 天 · ✓ 已解锁「深空星云」涂装）`
              : `（已累计 ${ci.totalCheckIns} / 7 天 · 满 7 天免费解锁限定涂装「深空星云」）`;
        }
        if (this.els.btnDailyCheckin) {
          this.els.btnDailyCheckin.disabled = !ci.canClaimToday;
          this.els.btnDailyCheckin.textContent = ci.canClaimToday
            ? `🎁 领取第 ${ci.nextDayIndex} 天补给`
            : '✓ 今日已签到';
        }
        this.els.checkinGrid.innerHTML = '';
        GS.Missions.CHECKIN_REWARDS.forEach((rw) => {
          const claimedInCycle = ci.daysClaimed >= rw.day && !(ci.daysClaimed >= 7 && ci.canClaimToday);
          const isToday = ci.canClaimToday && ci.nextDayIndex === rw.day;
          const tile = document.createElement('div');
          tile.className =
            'checkin-day-card' +
            (rw.day === 7 ? ' is-grand' : '') +
            (isToday ? ' is-today' : '') +
            (claimedInCycle ? ' is-claimed' : '');
          tile.innerHTML = `
            <span class="checkin-day-num">DAY ${rw.day}</span>
            <span class="checkin-day-icon">${claimedInCycle ? '✓' : rw.icon}</span>
            <span class="checkin-day-xp">+${rw.xp} XP</span>
            <span class="checkin-day-tag">${rw.label}</span>
          `;
          if (isToday) {
            tile.style.cursor = 'pointer';
            tile.addEventListener('click', () => this._handleDailyCheckInClick());
          }
          this.els.checkinGrid.appendChild(tile);
        });
      }

      if (this.els.seasonTitle) this.els.seasonTitle.textContent = GS.Missions.SEASON_META.name;
      if (this.els.seasonSubtitle) this.els.seasonSubtitle.textContent = GS.Missions.SEASON_META.subtitle;
      if (this.els.seasonLevelBadge) this.els.seasonLevelBadge.textContent = `LV.${prog.level}`;
      if (this.els.seasonXpText) {
        this.els.seasonXpText.textContent = prog.isMax
          ? `MAX · 总经验 ${prog.xp} XP`
          : `${prog.levelXp} / ${prog.nextLevelXp} XP（总 ${prog.xp}）`;
      }
      if (this.els.seasonProgressFill) this.els.seasonProgressFill.style.width = `${prog.pct}%`;
      if (this.els.missionsDateLabel) {
        this.els.missionsDateLabel.textContent = `（${st.dailyDate} 战术悬赏 · 每日 00:00 自动刷新）`;
      }

      if (this.els.dailyMissionsList) {
        this.els.dailyMissionsList.innerHTML = '';
        missions.forEach((m) => {
          const cur = Math.min(m.target, Number(st.dailyProgress[m.metric]) || 0);
          const pct = Math.min(100, Math.round((cur / m.target) * 100));
          const claimed = Boolean(st.dailyClaimed[m.id]);
          const ready = cur >= m.target && !claimed;
          const card = document.createElement('div');
          card.className = 'mission-card' + (ready ? ' is-ready' : '') + (claimed ? ' is-claimed' : '');
          card.innerHTML = `
            <div>
              <div class="mission-head">
                <span class="mission-title">${m.icon} ${m.title}</span>
                <span class="mission-xp">+${m.xp} XP</span>
              </div>
              <div class="mission-desc">${m.desc}</div>
            </div>
            <div class="mission-bar-wrap">
              <div class="mission-bar"><div class="mission-bar-fill" style="width:${pct}%"></div></div>
              <span>${cur} / ${m.target}</span>
            </div>
            <button type="button" class="btn btn-sm ${ready ? 'btn-primary' : 'btn-ghost'}" ${ready ? '' : 'disabled'}>
              ${claimed ? '✓ 今日已领取' : ready ? `领取 +${m.xp} XP` : '进行中…'}
            </button>
          `;
          const btn = card.querySelector('button');
          if (btn && ready) {
            btn.addEventListener('click', () => {
              this.game.audio.playRelic();
              const res = this.game.storage.claimDailyMission(m.id);
              if (res && res.ok) {
                if (this.game.account && this.game.account.isCloudLoggedIn()) {
                  this.game.account.syncCloudSaveAsync(this.game.storage).catch(() => {});
                }
                if (res.newLevel >= 16) this.game.unlockAchievement('s2_supernova');
                if (res.leveledUp) {
                  this.showToast(`🎉 赛季通行证升级至 Lv.${res.newLevel}！`);
                } else {
                  this.showToast(`✓ 已领取「${m.title}」奖励：+${res.xpGain} XP`);
                }
                this._refreshMenuStats();
                this.openMissionsModal();
              }
            });
          }
          this.els.dailyMissionsList.appendChild(card);
        });
      }

      // v3.3.0 Weekly Tactical Operations (ISO week rotation)
      if (this.els.missionsWeekLabel) {
        this.els.missionsWeekLabel.textContent = `（${st.weeklyKey || '本周'} 周常悬赏 · 每周一 00:00 自动轮换 · 已累计完成 ${st.weeklyTotalClaimed || 0} 项）`;
      }
      if (this.els.weeklyMissionsList && typeof GS.Missions.getWeeklyMissions === 'function') {
        const weeklyMissions = GS.Missions.getWeeklyMissions(st.weeklyKey);
        this.els.weeklyMissionsList.innerHTML = '';
        weeklyMissions.forEach((wm) => {
          const cur = Math.min(wm.target, Number((st.weeklyProgress && st.weeklyProgress[wm.metric]) || 0));
          const pct = Math.min(100, Math.round((cur / wm.target) * 100));
          const claimed = Boolean(st.weeklyClaimed && st.weeklyClaimed[wm.id]);
          const ready = cur >= wm.target && !claimed;
          const card = document.createElement('div');
          card.className = 'mission-card is-weekly' + (ready ? ' is-ready' : '') + (claimed ? ' is-claimed' : '');
          card.innerHTML = `
            <div>
              <div class="mission-head">
                <span class="mission-title">${wm.icon} ${wm.title}</span>
                <span class="mission-xp is-weekly-xp">+${wm.xp} XP</span>
              </div>
              <div class="mission-desc">${wm.desc}</div>
            </div>
            <div class="mission-bar-wrap">
              <div class="mission-bar"><div class="mission-bar-fill is-weekly-fill" style="width:${pct}%"></div></div>
              <span>${cur} / ${wm.target}</span>
            </div>
            <button type="button" class="btn btn-sm ${ready ? 'btn-gold' : 'btn-ghost'}" ${ready ? '' : 'disabled'}>
              ${claimed ? '✓ 本周已领取' : ready ? `领取周常 +${wm.xp} XP` : '周常推进中…'}
            </button>
          `;
          const btn = card.querySelector('button');
          if (btn && ready) {
            btn.addEventListener('click', () => {
              this.game.audio.playRelic();
              const res = this.game.storage.claimWeeklyMission(wm.id);
              if (res && res.ok) {
                if (res.newLevel >= 16) this.game.unlockAchievement('s2_supernova');
                if ((res.weeklyTotalClaimed || 0) >= 3) this.game.unlockAchievement('weekly_ops_veteran');
                if (this.game.account && this.game.account.isCloudLoggedIn()) {
                  this.game.account.syncCloudSaveAsync(this.game.storage).catch(() => {});
                }
                if (res.leveledUp) {
                  this.showToast(`🌟 周常悬赏助你升至 S2 通行证 Lv.${res.newLevel}！`);
                } else {
                  this.showToast(`🏆 已领取周常「${wm.title}」：+${res.xpGain} XP`);
                }
                this._refreshMenuStats();
                this.openMissionsModal();
              }
            });
          }
          this.els.weeklyMissionsList.appendChild(card);
        });
      }

      if (this.els.seasonRewardsTrack) {
        this.els.seasonRewardsTrack.innerHTML = '';
        GS.Missions.SEASON_REWARDS.forEach((rw) => {
          const unlocked = prog.level >= rw.level;
          const isEquippable =
            rw.kind === 'character' || rw.kind === 'trail' || rw.kind === 'paint' || rw.kind === 'flipfx';
          const isS2Tier = rw.level >= 13;
          const card = document.createElement('div');
          card.className =
            'season-tier-card' +
            (unlocked ? ' is-unlocked' : '') +
            (isEquippable ? ' is-featured' : '') +
            (isS2Tier ? ' is-s2-tier' : '');
          card.innerHTML = `
            <div class="season-tier-head">
              <span>${isS2Tier ? 'S2 · ' : ''}LV.${rw.level}</span>
              <span>${unlocked ? '✓ 已解锁' : '🔒 待解锁'}</span>
            </div>
            <div class="season-tier-label">${rw.icon} ${rw.label}</div>
            <div class="season-tier-detail">${rw.detail}</div>
            ${
              unlocked && isEquippable
                ? '<button type="button" class="btn btn-ghost btn-sm" style="margin-top:4px;padding:4px 8px;font-size:11px">前往机库装备 ▸</button>'
                : ''
            }
          `;
          const goBtn = card.querySelector('button');
          if (goBtn) {
            goBtn.addEventListener('click', () => {
              this.game.audio.playUiClick();
              if (rw.kind === 'trail') this.game.setSelectedTrail(rw.refId);
              if (rw.kind === 'character') this.game.setSelectedCharacter(rw.refId);
              if (rw.kind === 'paint') this.game.setSelectedPaint(rw.refId);
              if (rw.kind === 'flipfx') this.game.setSelectedFlipFx(rw.refId);
              this.showToast(`已装备：${rw.label}`);
              this.openCharacterSelect();
            });
          }
          this.els.seasonRewardsTrack.appendChild(card);
        });
      }

      this.openModal(this.els.modalMissions);
    }

    _startCharPreviewLoop() {
      this._stopCharPreviewLoop();
      if (!this._previewGravityDir) this._previewGravityDir = 1;
      if (typeof this._previewFlipVisual !== 'number') this._previewFlipVisual = 1;
      if (!this._previewParticles && GS.ParticleSystem) {
        this._previewParticles = new GS.ParticleSystem();
      }
      let lastNow = performance.now();
      const start = lastNow;
      const tick = (now) => {
        if (!this.els.modalCharacters || !this.els.modalCharacters.classList.contains('is-open')) {
          this._charPreviewRaf = null;
          return;
        }
        const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
        lastNow = now;
        const t = (now - start) / 1000;
        const paintId = this.game.getSelectedPaintId();
        const tacticalOn = this.game.isTacticalPerksEnabled();

        const targetVis = this._previewGravityDir || 1;
        this._previewFlipVisual += (targetVis - this._previewFlipVisual) * Math.min(1, dt * 16);
        if (this._previewFlipFlash > 0) this._previewFlipFlash = Math.max(0, this._previewFlipFlash - dt * 2.5);
        if (this._previewParticles) this._previewParticles.update(dt);

        for (const item of this._charPreviewCanvases || []) {
          const { ctx, charDef, isSelected } = item;
          const gDir = isSelected ? targetVis : 1;
          const colors = GS.Characters.getColors(charDef, gDir, paintId);
          ctx.clearRect(0, 0, 96, 96);

          // Subtle pedestal ring (moves to ceiling when preview gravity is inverted!)
          ctx.save();
          ctx.strokeStyle = colors.accent + '44';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(48, gDir === -1 ? 20 : 76, 26, 7, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.translate(48, 48);
          ctx.scale(1.5, 1.5);
          const trailId = this.game.getSelectedTrailId ? this.game.getSelectedTrailId() : 'default';
          const mockTrail = isSelected
            ? [0, 1, 2, 3, 4].map((idx) => ({
                x: -13 - (5 - idx) * 4.5,
                y: -19 + Math.sin(t * 6 + idx) * 1.4,
                alpha: (idx + 1) / 6,
                gravityDir: gDir,
              }))
            : [];
          const mock = {
            x: -13,
            y: -19,
            w: 26,
            h: 38,
            facing: 1,
            gravityDir: gDir,
            flipVisual: isSelected ? this._previewFlipVisual : 1,
            flipFlash: isSelected ? this._previewFlipFlash || 0 : 0,
            airFlipsLeft: 1,
            grounded: true,
            shieldReady: tacticalOn && charDef.id === 'explorer',
            gliding: tacticalOn && charDef.id === 'valkyrie' && gDir === -1,
            runCycle: t * 5.2,
            vx: 140,
            vy: 0,
            trail: mockTrail,
          };
          if (isSelected && this.game.renderer && typeof this.game.renderer._drawPlayerTrail === 'function') {
            this.game.renderer._drawPlayerTrail(ctx, mock, charDef.id, paintId, trailId, t);
          }
          GS.Characters.draw(ctx, mock, t, charDef.id, paintId);
          ctx.restore();

          if (isSelected && this._previewParticles) {
            this._previewParticles.render(ctx);
          }
        }
        this._charPreviewRaf = requestAnimationFrame(tick);
      };
      this._charPreviewRaf = requestAnimationFrame(tick);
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
      const isLocal = tab === 'local';
      const isRivals = tab === 'rivals';
      const isGlobal = tab === 'global';
      if (this.els.tabLocalRecords) this.els.tabLocalRecords.classList.toggle('is-active', isLocal);
      if (this.els.tabRivalRecords) this.els.tabRivalRecords.classList.toggle('is-active', isRivals);
      if (this.els.tabGlobalRecords) this.els.tabGlobalRecords.classList.toggle('is-active', isGlobal);
      if (this.els.paneLocalRecords) this.els.paneLocalRecords.style.display = isLocal ? 'block' : 'none';
      if (this.els.paneRivalRecords) this.els.paneRivalRecords.style.display = isRivals ? 'block' : 'none';
      if (this.els.paneGlobalRecords) this.els.paneGlobalRecords.style.display = isGlobal ? 'block' : 'none';
    }

    openBossRushLeaderboard() {
      if (this.els.globalModeSelect) this.els.globalModeSelect.value = 'BOSS_RUSH';
      this.openRecords('global');
    }

    async _loadGlobalLeaderboard() {
      if (!this.els.globalBody) return;
      this.els.globalBody.innerHTML = '<tr><td colspan="5" class="empty-row">正在拉取全服实时排行榜…</td></tr>';
      let mode = this.els.globalModeSelect ? this.els.globalModeSelect.value : 'CAMPAIGN_TOTAL';
      const globalThead = this.els.globalBody && this.els.globalBody.parentElement ? this.els.globalBody.parentElement.querySelector('thead tr') : null;
      if (globalThead) {
        globalThead.innerHTML =
          mode === 'WR_HALL'
            ? '<th>赛道</th><th>纪录保持者</th><th>WR 用时</th><th>详情</th><th>幽灵对决</th>'
            : mode === 'SQUAD_TOURNEY'
            ? '<th>排名</th><th>星际战队</th><th>成员</th><th>本周积分</th><th>军团段位</th>'
            : '<th>排名</th><th>探索者</th><th>好友 ID</th><th>得分</th><th>成绩</th>';
      }
      if (mode === 'SQUAD_TOURNEY' && this.game.account && this.game.account.fetchSquadTournamentLeaderboardAsync) {
        const wk = GS.WeeklyWorkshop ? GS.WeeklyWorkshop.getCurrentWeekKey() : '';
        const sRows = await this.game.account.fetchSquadTournamentLeaderboardAsync(wk, 30);
        if (!sRows.length) {
          this.els.globalBody.innerHTML = `<tr><td colspan="5" class="empty-row">本周（${wk || '当周'}）星际战队周度锦标赛暂未有战队上榜，前往「好友战队 → 🛡 星际战队」创建首支先锋战队抢占全服第一！</td></tr>`;
          return;
        }
        const mySq = this.game.account.getMySquad ? this.game.account.getMySquad() : null;
        const medals = ['🥇', '🥈', '🥉'];
        this.els.globalBody.innerHTML = sRows
          .map((r, idx) => {
            const isMine = mySq && String(mySq.code) === String(r.code);
            const tier = GS.SquadHelper ? GS.SquadHelper.computeTournamentTier(r.weekly_points || 0) : null;
            return `<tr class="${isMine ? 'self-row' : ''}"><td>${medals[idx] || '#' + (idx + 1)}</td><td><span class="squad-row-emblem">${r.emblem || '✦'}</span> <span class="squad-tag-badge">[${r.tag}]</span> <strong>${r.name}</strong>${isMine ? ' (我的战队)' : ''}<div class="squad-row-sub">队长 ${r.leader_name || '-'} · 邀请码 ${r.code}</div></td><td>${r.member_count || 1} 人</td><td class="num-accent">${r.weekly_points || 0} 分<div class="squad-row-sub">${r.weekly_runs || 0} 场出击</div></td><td>${tier ? `<span class="tier-pill" style="color:${tier.color};border-color:${tier.color}">${tier.icon} ${tier.name}</span>` : '-'}</td></tr>`;
          })
          .join('');
        return;
      }
      if (mode === 'WR_HALL' && this.game.account && this.game.account.fetchWorldRecordsListAsync) {
        const wrRows = await this.game.account.fetchWorldRecordsListAsync(40);
        if (!wrRows.length) {
          this.els.globalBody.innerHTML =
            '<tr><td colspan="5" class="empty-row">全服世界纪录殿堂暂未收录记录，通关任意主线关卡即可成为首位 WR 幽灵保持者！</td></tr>';
          return;
        }
        const me = this.game.account.getCurrentUser();
        const bossLabels = ['Boss 1 · AEGIS-IX', 'Boss 2 · SINGULARITY-Ω', 'Boss 3 · HYPERION-Σ', 'Boss 4 · CHRONOS-∞'];
        this.els.globalBody.innerHTML = wrRows
          .map((r) => {
            const key = String(r.track_key || '');
            let trackLabel = key;
            const cm = key.match(/^campaign_(\d+)$/);
            const bm = key.match(/^boss_rush_(\d+)$/);
            if (cm) {
              const lvlId = parseInt(cm[1], 10);
              const def = GS.LEVELS && GS.LEVELS[lvlId - 1];
              trackLabel = def ? `S${String(lvlId).padStart(2, '0')} · ${def.name}` : `SECTOR ${lvlId}`;
            } else if (bm) {
              trackLabel = bossLabels[parseInt(bm[1], 10)] || key;
            }
            const isMe = me && r.holder_code && me.friendCode === r.holder_code;
            const holderSafe = String(r.holder_name || '探索者').replace(/"/g, '&quot;');
            return `<tr class="${isMe ? 'self-row' : ''}"><td><span class="wr-track-tag">👑 ${trackLabel}</span></td><td>${r.holder_name}${isMe ? ' (我)' : ''}</td><td class="num-accent">${Number(r.best_time).toFixed(2)}s</td><td>${r.score || 0} 分 · ${r.deaths || 0}死</td><td><button type="button" class="btn btn-primary btn-sm btn-wr-chase" data-wr-track="${key}" data-wr-holder="${holderSafe}" data-wr-time="${Number(r.best_time).toFixed(2)}">👻 挑战 Ta</button></td></tr>`;
          })
          .join('');
        this.els.globalBody.querySelectorAll('.btn-wr-chase').forEach((btn) => {
          btn.addEventListener('click', () => {
            const trackKey = btn.dataset.wrTrack;
            const holder = btn.dataset.wrHolder;
            const bestTime = parseFloat(btn.dataset.wrTime) || 0;
            this._hideAllOverlays();
            if (this.game.startWrGhostChallenge) {
              this.game.startWrGhostChallenge(trackKey, holder, bestTime);
            }
          });
        });
        return;
      }
      if (mode === 'BOSS_RUSH' && this.game.account && this.game.account.fetchBossRushLeaderboardAsync) {
        const bRows = await this.game.account.fetchBossRushLeaderboardAsync(30);
        if (!bRows.length) {
          this.els.globalBody.innerHTML =
            '<tr><td colspan="5" class="empty-row">四连 Boss Rush 竞速榜暂无记录，前往选关顶部直面四核 Boss 抢占全服第一！</td></tr>';
          return;
        }
        const me = this.game.account.getCurrentUser();
        const medals = ['🥇', '🥈', '🥉'];
        this.els.globalBody.innerHTML = bRows
          .map((r, idx) => {
            const isMe = me && r.friend_code && me.friendCode === r.friend_code;
            const splitStr =
              Array.isArray(r.stage_times) && r.stage_times.length >= 3
                ? ` (${r.stage_times.map((t) => Number(t).toFixed(1)).join('/')})`
                : '';
            return `<tr class="${isMe ? 'self-row' : ''}"><td>${medals[idx] || '#' + (idx + 1)}</td><td>${r.player_name}${isMe ? ' (我)' : ''}</td><td>${r.friend_code || '游客'}</td><td class="num-accent">${r.best_score}</td><td>${Number(r.best_time).toFixed(2)}s${splitStr} · ${r.deaths || 0}死</td></tr>`;
          })
          .join('');
        return;
      }
      if (mode === 'WEEKLY_WORKSHOP' && GS.WeeklyWorkshop && this.game.account && this.game.account.fetchWeeklyWorkshopLeaderboardAsync) {
        const weekKey = GS.WeeklyWorkshop.getCurrentWeekKey();
        const wRows = await this.game.account.fetchWeeklyWorkshopLeaderboardAsync(weekKey, 25);
        if (!wRows.length) {
          this.els.globalBody.innerHTML = `<tr><td colspan="5" class="empty-row">本周（${weekKey}）工坊挑战赛暂无成绩，前往创意工坊抢占全服第一并解锁「周赛耀金」涂装！</td></tr>`;
          return;
        }
        const me = this.game.account.getCurrentUser();
        this.els.globalBody.innerHTML = wRows
          .map((r, idx) => {
            const isMe = me && r.friend_code && me.friendCode === r.friend_code;
            const medals = ['🥇', '🥈', '🥉'];
            return `<tr class="${isMe ? 'self-row' : ''}"><td>${medals[idx] || '#' + (idx + 1)}</td><td>${r.player_name}${isMe ? ' (我)' : ''}</td><td>${r.friend_code || '游客'}</td><td class="num-accent">${r.best_score}</td><td>${Number(r.best_time).toFixed(2)}s · ${r.deaths || 0}死</td></tr>`;
          })
          .join('');
        return;
      }
      if (mode === 'DAILY_TODAY' && GS.Social) {
        mode = 'DAILY_' + GS.Social.getTodayDateKey();
      }
      const rows = await this.game.account.fetchGlobalLeaderboardAsync(mode);
      if (!rows.length) {
        this.els.globalBody.innerHTML = '<tr><td colspan="5" class="empty-row">该榜单暂无全服记录，登录云端账号通关即可抢占榜首！</td></tr>';
        return;
      }
      const me = this.game.account.getCurrentUser();
      this.els.globalBody.innerHTML = rows
        .map((r, idx) => {
          const isMe = me && me.friendCode === r.friendCode;
          return `<tr class="${isMe ? 'self-row' : ''}"><td>#${idx + 1}</td><td>${r.username}${isMe ? ' (我)' : ''}</td><td>${r.friendCode}</td><td class="num-accent">${r.score}</td><td>${r.metric || r.date}</td></tr>`;
        })
        .join('');
    }

    _importRivalFromInput() {
      let raw = this.els.rivalCodeInput ? this.els.rivalCodeInput.value.trim() : '';
      if (!raw || !GS.Social) return;
      // v3.6.0: Support GSG1 ghost challenge code / ?ghost=GSG1:... link -> launch live ghost race!
      const ghostMatch = raw.match(/GSG1:[A-Za-z0-9_-]+/);
      if (ghostMatch && GS.Social.decodeGhostChallenge) {
        try {
          const gData = GS.Social.decodeGhostChallenge(ghostMatch[0]);
          if (this.els.rivalCodeInput) this.els.rivalCodeInput.value = '';
          this._hideAllOverlays();
          if (this.game.startGhostChallenge) this.game.startGhostChallenge(gData);
          return;
        } catch (err) {
          this.showToast(err.message || '残影挑战码无效', 'danger');
          return;
        }
      }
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

    openEditor(initialTab) {
      if (this.els.editorTitle) this.els.editorTitle.value = this.editor.title;
      this.editor.render();
      this._switchWorkshopTab(initialTab || 'plaza');
      this.openModal(this.els.modalEditor);
    }

    _switchWorkshopTab(tab) {
      const isPlaza = tab !== 'editor';
      if (this.els.tabWorkshopPlaza) this.els.tabWorkshopPlaza.classList.toggle('is-active', isPlaza);
      if (this.els.tabWorkshopEditor) this.els.tabWorkshopEditor.classList.toggle('is-active', !isPlaza);
      if (this.els.paneWorkshopPlaza) this.els.paneWorkshopPlaza.style.display = isPlaza ? 'block' : 'none';
      if (this.els.paneWorkshopEditor) this.els.paneWorkshopEditor.style.display = isPlaza ? 'none' : 'block';
      if (isPlaza) this._loadWorkshopPlaza();
      else this.editor.render();
    }

    async _renderWeeklyWorkshopBanner(levels) {
      const banner = typeof document !== 'undefined' ? document.getElementById('workshop-weekly-banner') : null;
      if (!banner || !GS.WeeklyWorkshop || !Array.isArray(levels) || !levels.length) {
        if (banner) banner.style.display = 'none';
        return;
      }
      const weekKey = GS.WeeklyWorkshop.getCurrentWeekKey();
      const weeklyMap = GS.WeeklyWorkshop.pickWeeklyFeaturedMap(levels, weekKey);
      if (!weeklyMap) {
        banner.style.display = 'none';
        return;
      }
      const countdown = GS.WeeklyWorkshop.getWeekCountdownText();
      const localStats = this.game.storage.getWeeklyWorkshopStats ? this.game.storage.getWeeklyWorkshopStats() : { clears: 0, weeks: {} };
      const myWeek = localStats.weeks && localStats.weeks[weekKey];
      const paintUnlocked = (localStats.clears || 0) >= 1;

      banner.style.display = 'block';
      banner.innerHTML = `
        <div class="weekly-ws-top">
          <div class="weekly-ws-badges">
            <span class="workshop-featured-badge">🏆 本周官方工坊挑战赛 · ${weekKey}</span>
            <span class="weekly-ws-timer">⏱ ${countdown}</span>
          </div>
          <span class="weekly-ws-reward">${paintUnlocked ? '✓ 已解锁限定涂装「周赛耀金」' : '🎁 首通解锁限定涂装「周赛耀金」+ 100 赛季经验'}</span>
        </div>
        <div class="weekly-ws-main">
          <canvas class="workshop-thumb weekly-ws-thumb" width="240" height="90"></canvas>
          <div class="weekly-ws-info">
            <h3>${weeklyMap.title}</h3>
            <p>作者：${weeklyMap.author_name} · 本周个人最佳：<strong>${myWeek ? myWeek.bestTime.toFixed(2) + 's (' + myWeek.bestScore + ' 分)' : '尚未参赛'}</strong></p>
            <div class="weekly-ws-actions">
              <button id="btn-weekly-ws-play" class="btn btn-gold btn-sm" type="button">⚡ 立即出战周赛</button>
              <button id="btn-weekly-ws-board" class="btn btn-secondary btn-sm" type="button">🏆 查看完整周赛榜</button>
            </div>
          </div>
          <div class="weekly-ws-top5">
            <div class="weekly-ws-top5-head">本周全服 Top 5 最速</div>
            <div id="weekly-ws-mini-rows" class="weekly-ws-mini-rows"><span class="help-note" style="margin:0">正在加载周赛榜单…</span></div>
          </div>
        </div>
      `;

      const thumbCanvas = banner.querySelector('.weekly-ws-thumb');
      if (thumbCanvas && GS.CustomLevelCodec && GS.CustomLevelCodec.renderThumbnail) {
        try {
          const parsedThumb = GS.CustomLevelCodec.decodeShareCode(weeklyMap.share_code);
          GS.CustomLevelCodec.renderThumbnail(thumbCanvas, parsedThumb.matrix);
        } catch (_e) {
          // ignore
        }
      }

      const playBtn = banner.querySelector('#btn-weekly-ws-play');
      if (playBtn) {
        playBtn.addEventListener('click', () => {
          const launchWeekly = () => {
            try {
              this.game.audio.playUiClick();
              const parsed = GS.CustomLevelCodec.decodeShareCode(weeklyMap.share_code);
              const def = GS.CustomLevelCodec.matrixToLevelDef(weeklyMap.title || parsed.title, parsed.matrix);
              this.game.account.recordWorkshopRunAsync(weeklyMap.id, false, null, '').catch(() => {});
              this.game.startCustomLevel(def, {
                shareCode: weeklyMap.share_code,
                workshopId: weeklyMap.id,
                weeklyKey: weekKey,
              });
            } catch (err) {
              console.error('[WEEKLY_LAUNCH_ERR]', err);
              this.showToast('周赛地图载入失败：' + (err && err.message ? err.message : err), 'danger');
            }
          };
          this._promptQuickLoginOrRun({
            title: '⚡ 3 秒领号 · 携专属代号冲击全服周赛榜',
            sub: '免设密码建档后，本周周赛最速纪录将实时登上全服 Top 25 排行榜并云端保存！',
            onSuccess: launchWeekly,
            onSkip: launchWeekly,
          });
        });
      }

      const boardBtn = banner.querySelector('#btn-weekly-ws-board');
      if (boardBtn) {
        boardBtn.addEventListener('click', () => {
          this.game.audio.playUiClick();
          if (this.els.globalModeSelect) this.els.globalModeSelect.value = 'WEEKLY_WORKSHOP';
          this.openRecords('global');
        });
      }

      // Async load Top 5 cloud leaderboard
      const miniRows = banner.querySelector('#weekly-ws-mini-rows');
      if (miniRows && this.game.account && this.game.account.fetchWeeklyWorkshopLeaderboardAsync) {
        this.game.account
          .fetchWeeklyWorkshopLeaderboardAsync(weekKey, 5)
          .then((rows) => {
            if (!rows || !rows.length) {
              miniRows.innerHTML = '<span class="help-note" style="margin:0">暂无人上榜，立即出战拿下本周首杀！</span>';
              return;
            }
            const medals = ['🥇', '🥈', '🥉', '#4', '#5'];
            miniRows.innerHTML = rows
              .map(
                (r, idx) =>
                  `<div class="weekly-mini-row"><span>${medals[idx] || '#' + (idx + 1)} ${r.player_name}</span><strong>${Number(r.best_time).toFixed(2)}s</strong></div>`
              )
              .join('');
          })
          .catch(() => {
            miniRows.innerHTML = '<span class="help-note" style="margin:0">榜单加载暂不可用</span>';
          });
      }
    }

    _setWorkshopFilter(filterKey) {
      this._workshopFilter = filterKey || 'all';
      if (this.els.workshopFilterBar) {
        this.els.workshopFilterBar.querySelectorAll('[data-ws-filter]').forEach((btn) => {
          btn.classList.toggle('is-active', btn.dataset.wsFilter === this._workshopFilter);
        });
      }
      this._renderWorkshopPlazaCards();
    }

    _renderWorkshopPlazaCards() {
      if (!this.els.workshopList) return;
      const allLevels = Array.isArray(this.workshopLevelsCache) ? this.workshopLevelsCache : [];
      const filter = this._workshopFilter || 'all';
      const query = this.els.workshopSearchInput ? this.els.workshopSearchInput.value.trim() : '';
      const sort = this.els.workshopSortSelect ? this.els.workshopSortSelect.value : 'hot';

      // Update Favorites chip count dynamically
      if (this.els.workshopFilterBar && this.game.storage && this.game.storage.getWorkshopFavorites) {
        const favCount = this.game.storage.getWorkshopFavorites().length;
        const favBtn = this.els.workshopFilterBar.querySelector('[data-ws-filter="favorites"]');
        if (favBtn) favBtn.textContent = favCount > 0 ? `⭐ 我的收藏 (${favCount})` : '⭐ 我的收藏';
      }

      if (filter === 'creators') {
        if (this.els.workshopCreatorsBoard) this.els.workshopCreatorsBoard.style.display = 'flex';
        this.els.workshopList.style.display = 'none';
        if (this.els.workshopCreatorsBoard) {
          const creators =
            GS.WorkshopHelper && GS.WorkshopHelper.aggregateWorkshopCreators
              ? GS.WorkshopHelper.aggregateWorkshopCreators(allLevels)
              : [];
          if (!creators.length) {
            this.els.workshopCreatorsBoard.innerHTML = '<div class="empty-inbox">暂无创作者数据</div>';
          } else {
            const medals = ['🥇', '🥈', '🥉'];
            this.els.workshopCreatorsBoard.innerHTML = creators
              .slice(0, 15)
              .map(
                (c, idx) => `
                <div class="creator-row-card ${idx < 3 ? 'is-top' : ''}">
                  <div class="creator-row-left">
                    <span class="creator-rank-pill">${medals[idx] || '#' + (idx + 1)}</span>
                    <div class="creator-meta-block">
                      <strong>${c.authorName}${c.featured > 0 ? ` <span class="workshop-featured-badge">★ ${c.featured} 精选</span>` : ''}</strong>
                      <span>作品 ${c.maps} 张 · 总游玩 ${c.plays} 次 · 获赞 ♥ ${c.likes} · 影响力 ${c.score}</span>
                    </div>
                  </div>
                  <button class="btn btn-secondary btn-sm" type="button" data-creator-search="${c.authorName}">查看作品 ▸</button>
                </div>`
              )
              .join('');
            this.els.workshopCreatorsBoard.querySelectorAll('[data-creator-search]').forEach((btn) => {
              btn.addEventListener('click', () => {
                this.game.audio.playUiClick();
                if (this.els.workshopSearchInput) this.els.workshopSearchInput.value = btn.dataset.creatorSearch || '';
                this._setWorkshopFilter('all');
              });
            });
          }
        }
        return;
      }

      if (this.els.workshopCreatorsBoard) this.els.workshopCreatorsBoard.style.display = 'none';
      this.els.workshopList.style.display = '';

      const favs = this.game.storage && this.game.storage.getWorkshopFavorites ? this.game.storage.getWorkshopFavorites() : [];
      const filtered =
        GS.WorkshopHelper && GS.WorkshopHelper.filterWorkshopLevels
          ? GS.WorkshopHelper.filterWorkshopLevels(allLevels, { query, filter, sort, favorites: favs })
          : allLevels;

      if (!filtered.length) {
        const msg =
          filter === 'favorites'
            ? '你还没有收藏任何地图！点击卡片上的「☆」即可一键收藏常玩赛道。'
            : query
            ? `没有找到包含「${query}」的工坊地图，换个关键词试试吧！`
            : '工坊广场还没有地图！点击上方「⚒ 绘制与发布新图」成为全服第一位架构师吧！';
        this.els.workshopList.innerHTML = `<div class="empty-inbox">${msg}</div>`;
        return;
      }

      this.els.workshopList.innerHTML = '';
      filtered.forEach((lv) => {
        const rate = lv.plays > 0 ? Math.round((lv.clears / lv.plays) * 100) : 100;
        const isFav = this.game.storage && this.game.storage.isWorkshopFavorite && this.game.storage.isWorkshopFavorite(lv.id);
        const isLiked = this.game.storage && this.game.storage.hasLikedWorkshop && this.game.storage.hasLikedWorkshop(lv.id);
        const card = document.createElement('div');
        card.className = 'workshop-card' + (lv.featured ? ' is-featured' : '');
        card.innerHTML = `
          <canvas class="workshop-thumb" width="240" height="90"></canvas>
          <div class="workshop-card-top">
            <strong class="workshop-title">${lv.title}</strong>
            ${lv.featured ? '<span class="workshop-featured-badge">★ 官方精选</span>' : `<span class="char-tag">通关率 ${rate}%</span>`}
          </div>
          <div class="workshop-meta">
            <span>作者：<button class="workshop-author-btn" type="button" data-author-filter="${lv.author_name}" title="筛选该作者的全部地图">${lv.author_name}</button>${lv.featured ? ` · 通关率 ${rate}%` : ''}</span>
            <span>最速：${lv.best_time != null ? lv.best_time + 's (' + (lv.best_player || '-') + ')' : '--'}</span>
          </div>
          <div class="workshop-foot">
            <span class="workshop-stats">▶ ${lv.plays} · ♥ <em data-like-cnt>${lv.likes}</em></span>
            <div class="workshop-actions">
              <button class="btn btn-ghost btn-sm btn-ws-fav ${isFav ? 'is-fav' : ''}" type="button" data-fav-id="${lv.id}" title="${isFav ? '取消收藏' : '收藏赛道'}">${isFav ? '★' : '☆'}</button>
              <button class="btn btn-ghost btn-sm btn-ws-like ${isLiked ? 'is-liked' : ''}" type="button" data-like-id="${lv.id}" ${isLiked ? 'disabled' : ''} title="${isLiked ? '已点赞' : '点赞'}">${isLiked ? '♥✓' : '♥'}</button>
              <button class="btn btn-ghost btn-sm" type="button" data-remix-id="${lv.id}" title="导入编辑器二次创作">⚒ 二创</button>
              <button class="btn btn-secondary btn-sm" type="button" data-race-id="${lv.id}" title="以本图创建好友联机竞速房">⚡ 联机</button>
              <button class="btn btn-primary btn-sm" type="button" data-play-id="${lv.id}">▶ 试玩</button>
            </div>
          </div>
        `;
        const thumbCanvas = card.querySelector('.workshop-thumb');
        if (thumbCanvas && GS.CustomLevelCodec && GS.CustomLevelCodec.renderThumbnail) {
          const shareCode = lv.share_code;
          const paintThumb = () => {
            try {
              const parsedThumb = GS.CustomLevelCodec.decodeShareCode(shareCode);
              GS.CustomLevelCodec.renderThumbnail(thumbCanvas, parsedThumb.matrix);
            } catch (_thumbErr) {
              // fallback dark canvas
            }
          };
          if (typeof requestAnimationFrame === 'function') requestAnimationFrame(paintThumb);
          else paintThumb();
        }
        const authorBtn = card.querySelector('[data-author-filter]');
        if (authorBtn) {
          authorBtn.addEventListener('click', () => {
            this.game.audio.playUiClick();
            if (this.els.workshopSearchInput) this.els.workshopSearchInput.value = lv.author_name || '';
            this._renderWorkshopPlazaCards();
          });
        }
        const favBtn = card.querySelector('[data-fav-id]');
        if (favBtn) {
          favBtn.addEventListener('click', () => {
            this.game.audio.playUiClick();
            if (!this.game.storage || !this.game.storage.toggleWorkshopFavorite) return;
            const nowFav = this.game.storage.toggleWorkshopFavorite(lv.id);
            if (this.game.account && this.game.account.isCloudLoggedIn()) {
              this.game.account.syncCloudSaveAsync(this.game.storage).catch(() => {});
            }
            this.showToast(nowFav ? `⭐ 已收藏「${lv.title}」` : `已取消收藏「${lv.title}」`);
            this._renderWorkshopPlazaCards();
          });
        }
        card.querySelector('[data-play-id]').addEventListener('click', () => {
          try {
            this.game.audio.playUiClick();
            const parsed = GS.CustomLevelCodec.decodeShareCode(lv.share_code);
            const def = GS.CustomLevelCodec.matrixToLevelDef(lv.title || parsed.title, parsed.matrix);
            this.game.account.recordWorkshopRunAsync(lv.id, false, null, '').catch(() => {});
            this.game.startCustomLevel(def, { shareCode: lv.share_code, workshopId: lv.id });
          } catch (err) {
            this.showToast('地图解析失败：' + err.message, 'danger');
          }
        });
        card.querySelector('[data-remix-id]').addEventListener('click', () => {
          try {
            this.game.audio.playUiClick();
            const parsed = this.editor.importCode(lv.share_code);
            const remixTitle = (lv.title || parsed.title || '工坊地图').slice(0, 15) + '·改';
            this.editor.setTitle(remixTitle);
            if (this.els.editorTitle) this.els.editorTitle.value = remixTitle;
            this._switchWorkshopTab('editor');
            this.showToast(`已导入「${lv.title}」，现在可以自由修改并二创发布！`);
          } catch (err) {
            this.showToast('导入失败：' + err.message, 'danger');
          }
        });
        card.querySelector('[data-race-id]').addEventListener('click', async () => {
          this.game.audio.playUiClick();
          try {
            this.showToast(`正在以「${lv.title}」创建实时联机竞速房…`);
            const snap = await this.game.createLiveRoomAsync(-1, {
              id: lv.id,
              title: lv.title,
              shareCode: lv.share_code,
            });
            this.openLiveRoomModal();
            this.onRealtimeState(snap);
            this.showToast(`联机房 ${snap.roomCode} 已创建！赛道：${lv.title}`);
          } catch (err) {
            this.showToast(err.message || '创建联机房失败', 'danger');
          }
        });
        const likeBtn = card.querySelector('[data-like-id]');
        likeBtn.addEventListener('click', async () => {
          if (likeBtn.disabled) return;
          if (this.game.storage && this.game.storage.hasLikedWorkshop && this.game.storage.hasLikedWorkshop(lv.id)) {
            this.showToast('你已经给这张赛道点过赞啦！');
            return;
          }
          likeBtn.disabled = true;
          this.game.audio.playUiClick();
          try {
            const newLikes = await this.game.account.likeWorkshopLevelAsync(lv.id);
            lv.likes = newLikes;
            if (this.game.storage && this.game.storage.markWorkshopLiked) {
              this.game.storage.markWorkshopLiked(lv.id);
              if (this.game.account.isCloudLoggedIn()) {
                this.game.account.syncCloudSaveAsync(this.game.storage).catch(() => {});
              }
            }
            const cntEl = card.querySelector('[data-like-cnt]');
            if (cntEl) cntEl.textContent = String(newLikes);
            likeBtn.textContent = '♥✓';
            likeBtn.classList.add('is-liked');
          } catch (_e) {
            likeBtn.disabled = false;
          }
        });
        this.els.workshopList.appendChild(card);
      });
    }

    async _loadWorkshopPlaza() {
      if (!this.els.workshopList || !this.game.account) return;
      const rawSort = this.els.workshopSortSelect ? this.els.workshopSortSelect.value : 'hot';
      const rpcSort = rawSort === 'likes' ? 'hot' : rawSort;
      this.els.workshopList.innerHTML = '<div class="empty-inbox">正在拉取全服创意工坊地图…</div>';
      try {
        const levels = await this.game.account.fetchWorkshopLevelsAsync(rpcSort);
        this.workshopLevelsCache = levels.slice();
        this._markWorkshopSeen(levels);
        this._populateLiveWorkshopOptions();
        this._renderWeeklyWorkshopBanner(levels);
        this._renderWorkshopPlazaCards();
      } catch (_err) {
        this.els.workshopList.innerHTML =
          '<div class="empty-inbox">云端创意工坊暂时无法连接，可切换到「绘制与发布新图」离线创作并使用分享码！</div>';
      }
    }

    _formatPushTime(iso) {
      if (!iso) return '实时';
      const ts = new Date(iso).getTime();
      if (!ts) return '实时';
      const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
      if (diffSec < 60) return '刚刚推送';
      if (diffSec < 3600) return `${Math.floor(diffSec / 60)} 分钟前`;
      const d = new Date(ts);
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    _markWorkshopSeen(levels) {
      if (!Array.isArray(levels) || !levels.length) return;
      const maxId = levels.reduce((acc, lv) => Math.max(acc, Number(lv.id) || 0), 0);
      if (maxId > 0) {
        try {
          localStorage.setItem('gs_last_seen_ws_id', String(maxId));
        } catch (_e) {
          // ignore
        }
        if (this.els.menuWorkshopBadge) this.els.menuWorkshopBadge.style.display = 'none';
      }
    }

    showServerAnnouncement(ann, opts) {
      if (!ann) return;
      const options = opts || {};
      const sig = options.sig || `${ann.id || ''}|${ann.title}|${ann.body || ''}`;
      this._activeAnnSig = sig;
      if (!options.isLivePush && this._dismissedAnnSig === sig) return;
      if (options.isLivePush) this._dismissedAnnSig = null;

      // Feed announcements directly into the compact capsule push strip under the title
      if (this.els.menuLiveTag && this.els.menuLiveText) {
        this.els.menuLiveTag.textContent = options.isLivePush ? 'LIVE 推送' : '实时推送';
        this.els.menuLiveTag.className = 'live-strip-tag' + (ann.tone === 'gold' || options.isLivePush ? ' is-hot' : '');
        const summary = `${ann.title}${ann.body ? ' · ' + ann.body : ''}`;
        this.els.menuLiveText.textContent = summary.slice(0, 64);
      }
      if (this.els.menuAnnouncement) {
        if (this.els.menuAnnTitle) this.els.menuAnnTitle.textContent = '📢 ' + ann.title;
        if (this.els.menuAnnBody) this.els.menuAnnBody.textContent = ann.body || '';
        if (this.els.menuAnnTime) this.els.menuAnnTime.textContent = this._formatPushTime(ann.created_at);
        this.els.menuAnnouncement.className =
          'menu-announcement tone-' + (ann.tone || 'info') + (options.isLivePush ? ' is-fresh-push' : '');
        this.els.menuAnnouncement.style.display = 'block';
      }
    }

    hideServerAnnouncement() {
      this._activeAnnSig = null;
      if (this.els.menuAnnouncement) this.els.menuAnnouncement.style.display = 'none';
    }

    updateMenuLiveFeed(feed) {
      if (!feed) return;
      this._lastLiveFeed = feed;
      const localVer = feed.localVersion || (GS.getLocalChannelVersion ? GS.getLocalChannelVersion() : GS.APP_VERSION) || '2.5.2';
      const plat = feed.platform || (GS.getClientPlatform ? GS.getClientPlatform() : 'desktop');
      const platTag = plat === 'mobile' ? '📱 手机端' : '💻 电脑端';
      if (this.els.menuBrandBadge) {
        this.els.menuBrandBadge.textContent = `EXPERIMENTAL FACILITY // ${plat === 'mobile' ? 'MOBILE' : 'DESKTOP'} · v${localVer}`;
      }

      // 1. Hot-Update Banner on Main Menu
      if (this.els.menuUpdateBanner) {
        if (feed.hasUpdate) {
          if (this.els.menuUpdateTitle) {
            this.els.menuUpdateTitle.textContent = `🚀 ${platTag}发现新版本 v${feed.remoteVersion}（当前 v${localVer}）`;
          }
          if (this.els.menuUpdateSummary) {
            this.els.menuUpdateSummary.textContent =
              feed.summary || '新内容与优化已发布上线，点击右侧立即热更新生效！';
          }
          this.els.menuUpdateBanner.style.display = 'flex';
          this.els.menuUpdateBanner.classList.toggle('is-fresh-push', Boolean(feed.highlightPulse));
        } else {
          this.els.menuUpdateBanner.style.display = 'none';
        }
      }

      // 2. Workshop NEW Badge check
      let unseenCount = 0;
      const maps = Array.isArray(feed.latestMaps) ? feed.latestMaps : [];
      if (maps.length) {
        let seenId = 0;
        try {
          seenId = Number(localStorage.getItem('gs_last_seen_ws_id') || 0);
        } catch (_e) {
          seenId = 0;
        }
        unseenCount = maps.filter((m) => (Number(m.id) || 0) > seenId).length;
        if (this.els.menuWorkshopBadge) {
          if (unseenCount > 0) {
            this.els.menuWorkshopBadge.textContent = unseenCount > 9 ? '9+' : 'NEW';
            this.els.menuWorkshopBadge.style.display = 'inline-flex';
          } else {
            this.els.menuWorkshopBadge.style.display = 'none';
          }
        }
      }

      // 3. Compact Live Strip summary on Main Menu
      if (this.els.menuLiveTag && this.els.menuLiveText) {
        if (feed.hasUpdate) {
          this.els.menuLiveTag.textContent = `NEW v${feed.remoteVersion}`;
          this.els.menuLiveTag.className = 'live-strip-tag is-hot';
          this.els.menuLiveText.textContent = feed.summary || `新版本 v${feed.remoteVersion} 已上线，点击查看更新或热重载`;
        } else if (unseenCount > 0 && maps[0]) {
          this.els.menuLiveTag.textContent = `新图 +${unseenCount}`;
          this.els.menuLiveTag.className = 'live-strip-tag is-new';
          this.els.menuLiveText.textContent = `创意工坊新推送：《${maps[0].title}》(${maps[0].author_name}) 已开放挑战`;
        } else if (feed.announcement && feed.announcement.title) {
          this.els.menuLiveTag.textContent = '实时推送';
          this.els.menuLiveTag.className = 'live-strip-tag';
          this.els.menuLiveText.textContent = `${feed.announcement.title} · ${feed.announcement.body || ''}`.slice(0, 46);
        } else {
          this.els.menuLiveTag.textContent = '实时推送';
          this.els.menuLiveTag.className = 'live-strip-tag';
          this.els.menuLiveText.textContent = `v${localVer} 已实装 · 新增奇点核心区挑战`;
        }
      }

      if (this.els.modalUpdates && this.els.modalUpdates.classList.contains('is-open')) {
        this._renderUpdatesModal(feed);
      }
    }

    openUpdatesModal() {
      const feed = this._lastLiveFeed || (this.game && this.game._latestFeedState) || {
        localVersion: GS.APP_VERSION || '2.1.1',
        remoteVersion: GS.APP_VERSION || '2.1.1',
        hasUpdate: false,
        latestMaps: [],
      };
      this._renderUpdatesModal(feed);
      this.openModal(this.els.modalUpdates);
      if (this.game && this.game.pollLiveUpdatesAsync) {
        this.game.pollLiveUpdatesAsync(false);
      }
    }

    _renderUpdatesModal(feed) {
      const localVer = feed.localVersion || GS.APP_VERSION || '2.1.1';
      if (this.els.updatesVerStatus) {
        this.els.updatesVerStatus.textContent = feed.hasUpdate
          ? `发现新版本：v${feed.remoteVersion}（当前本地 v${localVer}）`
          : `当前已是最新版本：v${localVer}`;
      }
      if (this.els.updatesCheckTime) {
        const checkedStr = feed.lastCheckedAt
          ? `最近实时同步：${new Date(feed.lastCheckedAt).toLocaleTimeString('zh-CN', { hour12: false })} · 自动监听中`
          : '自动实时监听云端更新与推送中';
        this.els.updatesCheckTime.textContent = checkedStr;
      }
      if (this.els.btnUpdatesApply) {
        this.els.btnUpdatesApply.style.display = feed.hasUpdate ? 'inline-flex' : 'none';
      }

      // Active announcement section
      if (this.els.updatesAnnBox && this.els.updatesAnnContent) {
        if (feed.announcement && feed.announcement.title) {
          this.els.updatesAnnBox.style.display = 'block';
          this.els.updatesAnnContent.innerHTML = `
            <div class="updates-ann-head">
              <strong>${feed.announcement.title}</strong>
              <span>${this._formatPushTime(feed.announcement.created_at)}</span>
            </div>
            <p>${feed.announcement.body || ''}</p>
          `;
        } else {
          this.els.updatesAnnBox.style.display = 'none';
        }
      }

      // Latest Workshop Maps section
      if (this.els.updatesWorkshopList) {
        const maps = Array.isArray(feed.latestMaps) ? feed.latestMaps : [];
        if (!maps.length) {
          this.els.updatesWorkshopList.innerHTML = '<div class="empty-inbox">暂无最新工坊地图推送</div>';
        } else {
          this.els.updatesWorkshopList.innerHTML = '';
          maps.slice(0, 5).forEach((lv) => {
            const row = document.createElement('div');
            row.className = 'updates-ws-item';
            row.innerHTML = `
              <div>
                <strong>${lv.featured ? '★ ' : ''}${lv.title}</strong>
                <small>作者：${lv.author_name} · ▶ ${lv.plays || 0} 游玩 · 最速 ${lv.best_time != null ? lv.best_time + 's' : '--'}</small>
              </div>
              <button class="btn btn-primary btn-sm" type="button">▶ 立即挑战</button>
            `;
            row.querySelector('button').addEventListener('click', () => {
              try {
                this.game.audio.playUiClick();
                const parsed = GS.CustomLevelCodec.decodeShareCode(lv.share_code);
                const def = GS.CustomLevelCodec.matrixToLevelDef(lv.title || parsed.title, parsed.matrix);
                this._markWorkshopSeen(maps);
                this.game.account.recordWorkshopRunAsync(lv.id, false, null, '').catch(() => {});
                this.game.startCustomLevel(def, { shareCode: lv.share_code, workshopId: lv.id });
              } catch (err) {
                this.showToast('地图加载失败：' + err.message, 'danger');
              }
            });
            this.els.updatesWorkshopList.appendChild(row);
          });
        }
      }

      // Release changelog timeline
      if (this.els.updatesChangelog) {
        const notes = [];
        if (feed.hasUpdate) {
          notes.push({
            version: feed.remoteVersion + ' (云端最新 · 待热更新)',
            tag: 'NEW UPDATE',
            highlights:
              feed.highlights && feed.highlights.length
                ? feed.highlights
                : [feed.summary || '全新内容与性能优化已发布，点击上方立即热更新！'],
          });
        }
        (GS.RELEASE_NOTES || []).forEach((n) => notes.push(n));
        this.els.updatesChangelog.innerHTML = notes
          .map(
            (n) => `
              <div class="changelog-entry">
                <div class="changelog-head">
                  <strong>v${n.version}</strong>
                  <span class="char-tag">${n.tag || 'RELEASE'}</span>
                </div>
                <ul>${(n.highlights || []).map((h) => `<li>${h}</li>`).join('')}</ul>
              </div>
            `
          )
          .join('');
      }
    }

    hasOpenModal() {
      const modals = [
        this.els.modalLevels,
        this.els.modalHelp,
        this.els.modalSettings,
        this.els.modalRecords,
        this.els.modalEditor,
        this.els.modalAchievements,
        this.els.modalSocialHub,
        this.els.modalPkResult,
        this.els.modalCharacters,
        this.els.modalMissions,
        this.els.modalLiveRoom,
        this.els.modalLiveResult,
        this.els.modalUpdates,
        this.els.modalPoster,
        this.els.modalPause,
        this.els.modalComplete,
        this.els.modalFailed,
      ];
      return modals.some((m) => m && m.classList.contains('is-open'));
    }

    openModal(modalEl) {
      this.closeSubModals();
      if (modalEl) {
        modalEl.classList.add('is-open');
        modalEl.scrollTop = 0;
        const card = modalEl.querySelector('.modal-card');
        if (card) card.scrollTop = 0;
        const body = modalEl.querySelector('.modal-body');
        if (body) body.scrollTop = 0;
      }
    }

    _refreshMenuStats() {
      const best = this.game.storage.getTotalBestScore();
      const relics = this.game.storage.getTotalRelics();
      const unlocked = this.game.storage.getUnlockedLevel();
      if (this.els.menuBestScore) this.els.menuBestScore.textContent = String(best);
      if (this.els.menuRelicCount) this.els.menuRelicCount.textContent = `${relics} / ${GS.LEVELS.length}`;
      if (this.els.menuProgress) this.els.menuProgress.textContent = `${unlocked} / ${GS.LEVELS.length}`;
      if (this.els.menuRelicBar) {
        const rPct = Math.max(0, Math.min(100, Math.round((relics / Math.max(1, GS.LEVELS.length)) * 100)));
        this.els.menuRelicBar.style.width = `${rPct}%`;
      }
      if (this.els.menuProgressBar) {
        const pPct = Math.max(4, Math.min(100, Math.round((unlocked / Math.max(1, GS.LEVELS.length)) * 100)));
        this.els.menuProgressBar.style.width = `${pPct}%`;
      }

      const user = this.game.account ? this.game.account.getCurrentUser() : null;
      const avs = GS.AccountCodec ? GS.AccountCodec.AVATARS : [];
      const myTier = this.game.getMyTier ? this.game.getMyTier() : null;
      if (this.els.menuAccountTier && myTier) {
        this.els.menuAccountTier.textContent = `${myTier.icon} ${myTier.name}`;
        this.els.menuAccountTier.style.color = myTier.color;
        this.els.menuAccountTier.style.background = myTier.bg;
        this.els.menuAccountTier.style.borderColor = myTier.color;
      }
      if (this.els.menuAccountAvatar && this.els.menuAccountName && this.els.menuAccountCode) {
        if (user) {
          const av = avs[user.avatar] || avs[0] || { glyph: '◈', color: '#00e5ff' };
          this.els.menuAccountAvatar.textContent = av.glyph;
          this.els.menuAccountAvatar.style.color = av.color;
          const mySq = this.game.account && this.game.account.getMySquad ? this.game.account.getMySquad() : null;
          this.els.menuAccountName.textContent = mySq && mySq.tag ? `[${mySq.tag}] ${user.username}` : user.username;
          this.els.menuAccountCode.textContent = `${user.isCloud ? '☁ ' : ''}${user.friendCode}`;
          if (this.els.menuAccountPill) this.els.menuAccountPill.classList.remove('is-guest-cta');
        } else {
          this.els.menuAccountAvatar.textContent = '🎁';
          this.els.menuAccountAvatar.style.color = '#fbbf24';
          this.els.menuAccountName.textContent = '游客模式';
          this.els.menuAccountCode.textContent = '3秒领涂装 +200XP';
          if (this.els.menuAccountPill) this.els.menuAccountPill.classList.add('is-guest-cta');
        }
      }

      const inboxCount = this.game.account ? this.game.account.getPkInbox().length : 0;
      [this.els.menuPkBadge, this.els.tabPkBadge].forEach((b) => {
        if (!b) return;
        b.textContent = String(inboxCount);
        b.style.display = inboxCount > 0 ? 'inline-flex' : 'none';
      });

      if (this.els.menuMissionBadge && GS.Missions && this.game.storage && this.game.storage.getSeasonState) {
        const ciState = this.game.storage.getCheckInState ? this.game.storage.getCheckInState() : null;
        const claimable = GS.Missions.getClaimableCount(this.game.storage.getSeasonState(), null, ciState);
        this.els.menuMissionBadge.textContent = String(claimable);
        this.els.menuMissionBadge.style.display = claimable > 0 ? 'inline-flex' : 'none';
      }
    }

    refreshAccountAndBadges() {
      this._refreshMenuStats();
      if (this.els.modalSocialHub && this.els.modalSocialHub.classList.contains('is-open')) {
        this._renderSocialHub();
      }
    }

    openQuickLogin(opts) {
      const cfg = opts || {};
      this._quickLoginCallbacks = {
        onSuccess: typeof cfg.onSuccess === 'function' ? cfg.onSuccess : null,
        onSkip: typeof cfg.onSkip === 'function' ? cfg.onSkip : null,
      };
      if (this.els.quickLoginTitle) {
        this.els.quickLoginTitle.textContent = cfg.title || '⚡ 3 秒领号 · 上云领涂装';
      }
      if (this.els.quickLoginSub) {
        this.els.quickLoginSub.textContent =
          cfg.sub || '无需设置密码！选一个酷炫探索者代号即可自动建档，当前游客进度与分数将 100% 保留。';
      }
      if (this.els.quickLoginInput) {
        const curName = this.game.storage ? (this.game.storage.getSettings().playerName || '').trim() : '';
        const useSaved = curName && curName !== '探索者' && curName.length >= 2 && curName.length <= 14;
        this.els.quickLoginInput.value = useSaved
          ? curName
          : GS.AccountCodec && GS.AccountCodec.generateRandomCallsign
          ? GS.AccountCodec.generateRandomCallsign()
          : 'Nova-742';
      }
      if (this.els.quickAvatarPicker && GS.AccountCodec && GS.AccountCodec.AVATARS) {
        if (typeof this._quickSelectedAvatar !== 'number') {
          this._quickSelectedAvatar = Math.floor(Math.random() * GS.AccountCodec.AVATARS.length);
        }
        this.els.quickAvatarPicker.innerHTML = '';
        GS.AccountCodec.AVATARS.forEach((av, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'avatar-opt' + (idx === this._quickSelectedAvatar ? ' is-selected' : '');
          btn.style.color = av.color;
          btn.textContent = av.glyph;
          btn.title = av.label;
          btn.addEventListener('click', () => {
            this._quickSelectedAvatar = idx;
            this.els.quickAvatarPicker.querySelectorAll('.avatar-opt').forEach((el, i) => {
              el.classList.toggle('is-selected', i === idx);
            });
          });
          this.els.quickAvatarPicker.appendChild(btn);
        });
      }
      this.openModal(this.els.modalQuickLogin);
    }

    _promptQuickLoginOrRun(opts) {
      const cfg = opts || {};
      const isLoggedIn = Boolean(this.game.account && this.game.account.getCurrentUser());
      if (isLoggedIn) {
        if (typeof cfg.onSuccess === 'function') cfg.onSuccess(this.game.account.getCurrentUser());
        return;
      }
      this.openQuickLogin(cfg);
    }

    openSocialHub(tab, pendingFriendCode) {
      if (pendingFriendCode) this._pendingFriendCode = pendingFriendCode;
      this._renderSocialHub();
      this._switchSocialTab(tab || 'account');
      this.openModal(this.els.modalSocialHub);
      if (this.game.account.isCloudLoggedIn()) {
        this.game.account
          .refreshCloudSocialAsync()
          .then(() => {
            this._refreshMenuStats();
            this._renderSocialHub();
          })
          .catch(() => {});
      }
    }

    _switchSocialTab(tab) {
      const isAcc = tab === 'account';
      const isFr = tab === 'friends';
      const isPk = tab === 'pk';
      const isSq = tab === 'squad';
      if (this.els.tabSocialAccount) this.els.tabSocialAccount.classList.toggle('is-active', isAcc);
      if (this.els.tabSocialFriends) this.els.tabSocialFriends.classList.toggle('is-active', isFr);
      if (this.els.tabSocialPk) this.els.tabSocialPk.classList.toggle('is-active', isPk);
      if (this.els.tabSocialSquad) this.els.tabSocialSquad.classList.toggle('is-active', isSq);
      if (this.els.paneSocialAccount) this.els.paneSocialAccount.style.display = isAcc ? 'block' : 'none';
      if (this.els.paneSocialFriends) this.els.paneSocialFriends.style.display = isFr ? 'block' : 'none';
      if (this.els.paneSocialPk) this.els.paneSocialPk.style.display = isPk ? 'block' : 'none';
      if (this.els.paneSocialSquad) this.els.paneSocialSquad.style.display = isSq ? 'block' : 'none';
      if (isSq) {
        this._renderSquadTab();
      }
    }

    _joinSquadWithCode(rawCode) {
      const code = String(rawCode || '').trim().toUpperCase();
      if (!code) {
        this.showToast('请输入 6 位战队邀请码（如 SQ7K9M）或战队 TAG', 'danger');
        return;
      }
      this._promptQuickLoginOrRun({
        title: `🛡 3 秒领号加入战队 (${code})`,
        sub: '免设密码一键领号后自动加入星际战队，免费解锁「星舰战队辉光」涂装！',
        onSuccess: async () => {
          try {
            this.showToast(`正在加入战队 ${code}…`);
            const sq = await this.game.account.joinSquadAsync(code);
            if (sq) {
              if (this.game.storage && this.game.storage.recordSquadJoined) this.game.storage.recordSquadJoined();
              this.game.unlockAchievement('squad_founder');
              if (this.game.account.isCloudLoggedIn()) {
                this.game.account.syncCloudSaveAsync(this.game.storage).catch(() => {});
              }
              if (this.els.squadJoinCodeInput) this.els.squadJoinCodeInput.value = '';
              this._refreshMenuStats();
              this._renderSquadTab();
              this.showToast(`🛡 欢迎加入 [${sq.tag}] ${sq.name}！已解锁涂装「星舰战队辉光」！`);
            }
          } catch (err) {
            this.showToast(err.message || '加入战队失败', 'danger');
          }
        },
      });
    }

    async _loadOpenSquads() {
      if (!this.els.squadOpenList || !this.game.account || !this.game.account.fetchOpenSquadsAsync) return;
      this.els.squadOpenList.innerHTML = '<div class="empty-inbox">正在拉取招募中战队…</div>';
      const rows = await this.game.account.fetchOpenSquadsAsync(12);
      if (!rows.length) {
        this.els.squadOpenList.innerHTML = '<div class="empty-inbox">全服暂无待招募战队，快在左侧创建第一支先锋星际战队吧！</div>';
        return;
      }
      this.els.squadOpenList.innerHTML = '';
      rows.forEach((sq) => {
        const card = document.createElement('div');
        card.className = 'squad-open-card';
        card.innerHTML = `
          <div class="squad-open-left">
            <span class="squad-row-emblem">${sq.emblem || '✦'}</span>
            <div>
              <div class="friend-name"><span class="squad-tag-badge">[${sq.tag}]</span> ${sq.name}</div>
              <div class="friend-meta">${sq.member_count || 1}/${sq.max_members || 20} 人 · 累计 ${sq.total_points || 0} 分 · 码 ${sq.code}</div>
            </div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-join-sq="${sq.code}">加入</button>
        `;
        card.querySelector('[data-join-sq]').addEventListener('click', () => {
          this.game.audio.playUiClick();
          this._joinSquadWithCode(sq.code);
        });
        this.els.squadOpenList.appendChild(card);
      });
    }

    _renderSquadTab() {
      const wk = GS.WeeklyWorkshop ? GS.WeeklyWorkshop.getCurrentWeekKey() : '2026-W52';
      if (this.els.squadWeekLabel) this.els.squadWeekLabel.textContent = wk;
      if (this.els.squadWeekCountdown && GS.WeeklyWorkshop) {
        this.els.squadWeekCountdown.textContent = GS.WeeklyWorkshop.getWeekCountdownText().replace('换图', '周赛结算');
      }

      if (this.game.pendingSquadCode && this.els.squadJoinCodeInput) {
        this.els.squadJoinCodeInput.value = this.game.pendingSquadCode;
        this.game.pendingSquadCode = null;
      }

      const sq = this.game.account && this.game.account.getMySquad ? this.game.account.getMySquad() : null;
      if (this.els.squadEmptyPane) this.els.squadEmptyPane.style.display = sq ? 'none' : 'block';
      if (this.els.squadActivePane) this.els.squadActivePane.style.display = sq ? 'block' : 'none';

      if (!sq) {
        this._loadOpenSquads();
        if (this.game.account && this.game.account.isCloudLoggedIn() && !this._squadFetchedOnce) {
          this._squadFetchedOnce = true;
          this.game.account
            .fetchMySquadAsync()
            .then((found) => {
              if (found) {
                this._refreshMenuStats();
                this._renderSquadTab();
              }
            })
            .catch(() => {});
        }
        return;
      }

      const tier = GS.SquadHelper ? GS.SquadHelper.computeTournamentTier(sq.weeklyPoints || 0) : null;
      if (this.els.squadHeroEmblem) this.els.squadHeroEmblem.textContent = sq.emblem || '✦';
      if (this.els.squadHeroTag) this.els.squadHeroTag.textContent = `[${sq.tag || 'SQ'}]`;
      if (this.els.squadHeroName) this.els.squadHeroName.textContent = sq.name || '星际战队';
      if (this.els.squadHeroMotto) this.els.squadHeroMotto.textContent = sq.motto || '反转引力，齐心征服周度锦标赛！';
      if (this.els.squadHeroMeta) {
        this.els.squadHeroMeta.textContent = `邀请码：${sq.code} · 成员 ${sq.memberCount || (sq.members ? sq.members.length : 1)}/${sq.maxMembers || 20} · 本周全服第 #${sq.weeklyRank || 1} 名`;
      }
      if (this.els.squadHeroTier && tier) {
        this.els.squadHeroTier.textContent = `${tier.icon} ${tier.name}`;
        this.els.squadHeroTier.style.color = tier.color;
        this.els.squadHeroTier.style.borderColor = tier.color;
      }
      if (this.els.squadWeeklyPtsLabel) {
        this.els.squadWeeklyPtsLabel.textContent = `本周军团战力：${sq.weeklyPoints || 0} 分（${sq.weeklyRuns || 0} 场有效出击）`;
      }
      if (this.els.squadNextTierLabel && tier) {
        this.els.squadNextTierLabel.textContent = tier.nextTier
          ? `下一段位：${tier.nextTier.icon} ${tier.nextTier.name} (${tier.nextTier.minPoints})`
          : '👑 已达成最高传奇星域段位！';
      }
      if (this.els.squadTierFill && tier) {
        this.els.squadTierFill.style.width = `${Math.max(4, tier.progressPct || 0)}%`;
      }

      if (this.els.squadMembersBody) {
        const members = Array.isArray(sq.members) ? sq.members : [];
        const me = this.game.account ? this.game.account.getCurrentUser() : null;
        const avs = GS.AccountCodec ? GS.AccountCodec.AVATARS : [];
        if (!members.length) {
          this.els.squadMembersBody.innerHTML = '<tr><td colspan="5" class="empty-row">暂无成员数据</td></tr>';
        } else {
          this.els.squadMembersBody.innerHTML = members
            .map((m, idx) => {
              const av = avs[m.avatar] || avs[0] || { glyph: '◈', color: '#00e5ff' };
              const isMe = me && me.friendCode === m.friendCode;
              const roleBadge =
                m.role === 'leader'
                  ? '<span class="tag tag-gold">队长</span>'
                  : m.role === 'officer'
                  ? '<span class="tag tag-cyan">副官</span>'
                  : '<span class="tag">队员</span>';
              return `<tr class="${isMe ? 'self-row' : ''}"><td>#${idx + 1}</td><td><span style="color:${av.color}">${av.glyph}</span> ${m.username}${isMe ? ' (我)' : ''}</td><td>${roleBadge}</td><td class="num-accent">${m.weeklyPoints || 0} 分</td><td>${m.totalPoints || 0} 分</td></tr>`;
            })
            .join('');
        }
      }
    }

    _renderSocialHub() {
      const user = this.game.account.getCurrentUser();
      const avs = GS.AccountCodec ? GS.AccountCodec.AVATARS : [];

      if (this.els.authFormBox && this.els.profileBox) {
        this.els.authFormBox.style.display = user ? 'none' : 'block';
        this.els.profileBox.style.display = user ? 'block' : 'none';
      }

      if (user) {
        const av = avs[user.avatar] || avs[0];
        const stats = this.game.getMyProfileStats();
        const hist = this.game.account.getPkHistory();
        const wins = hist.filter((h) => h.outcome === 'WIN').length;
        const losses = hist.filter((h) => h.outcome === 'LOSE').length;
        if (this.els.profileAvatar) {
          this.els.profileAvatar.textContent = av.glyph;
          this.els.profileAvatar.style.color = av.color;
        }
        if (this.els.profileName) this.els.profileName.textContent = user.username;
        if (this.els.profileCode) this.els.profileCode.textContent = `探索者 ID：${user.friendCode}`;
        if (this.els.profileStats) {
          const myTier = this.game.getMyTier ? this.game.getMyTier() : null;
          this.els.profileStats.innerHTML = `
            ${myTier ? `<div class="stat-chip"><span>当前段位</span><strong style="color:${myTier.color}">${myTier.icon} ${myTier.name}</strong></div>` : ''}
            <div class="stat-chip"><span>剧情总分</span><strong>${stats.totalScore}</strong></div>
            <div class="stat-chip"><span>无尽纪录</span><strong>${stats.endlessBest}</strong></div>
            <div class="stat-chip"><span>PK 战绩</span><strong>${wins} 胜 / ${losses} 负</strong></div>
          `;
        }
        if (this.els.profileRecoveryNote) {
          const rec = this.game.account.getQuickRecoveryInfo ? this.game.account.getQuickRecoveryInfo() : null;
          if (rec && rec.secret) {
            this.els.profileRecoveryNote.style.display = 'flex';
            this.els.profileRecoveryNote.innerHTML = `
              <span>🔑 免密登录换机凭据：用户名 <strong>${rec.username}</strong> · 密钥 <code>${rec.secret}</code></span>
              <button id="btn-copy-recovery-secret" class="btn btn-secondary btn-sm" type="button">复制换机密钥</button>
            `;
            const copyBtn = this.els.profileRecoveryNote.querySelector('#btn-copy-recovery-secret');
            if (copyBtn) {
              copyBtn.addEventListener('click', () => {
                const txt = `零界引力账号：${rec.username} / 密钥：${rec.secret}`;
                if (navigator.clipboard && navigator.clipboard.writeText) {
                  navigator.clipboard.writeText(txt).then(() => this.showToast('🔑 换机登录密钥已复制到剪贴板！')).catch(() => {});
                } else {
                  this.showToast(txt);
                }
              });
            }
          } else {
            this.els.profileRecoveryNote.style.display = 'none';
          }
        }
      }

      // Populate PK level selector once
      if (this.els.pkLevelSelect && this.els.pkLevelSelect.options.length === 0) {
        GS.LEVELS.forEach((lvl, idx) => {
          const opt = document.createElement('option');
          opt.value = String(idx);
          opt.textContent = `${lvl.code} · ${lvl.name}`;
          this.els.pkLevelSelect.appendChild(opt);
        });
      }

      // Render Referral Status Banner
      if (this.els.referralStatusSub) {
        const unlockStats = GS.Characters ? GS.Characters.computeUnlockStats(this.game.storage, this.game.account) : {};
        const starlinkUnlocked = (unlockStats.referralCount || 0) >= 1 || (unlockStats.friendsCount || 0) >= 2;
        this.els.referralStatusSub.textContent = starlinkUnlocked
          ? `✓ 已解锁限定拖尾「量子星链」（当前好友 ${unlockStats.friendsCount || 0} 位）· 继续邀请好友还可同屏开黑 PK！`
          : `复制专属链接发给好友，好友 3 秒领号即自动互加好友并获赠 +150 邀请经验，立即解锁「量子星链」拖尾！`;
      }

      // Render Friends List
      if (this.els.friendsList) {
        const friends = this.game.account.getFriends();
        this.els.friendsList.innerHTML = '';
        friends.forEach((f) => {
          const av = avs[f.avatar] || avs[0];
          const fTier = GS.Social && GS.Social.computeTier
            ? GS.Social.computeTier({ totalScore: f.totalScore || 0, unlockedLevel: f.unlockedLevel || 1, endlessBest: f.endlessBest || 0, pkWins: f.wins || 0 })
            : null;
          const row = document.createElement('div');
          row.className = 'friend-card';
          row.innerHTML = `
            <div class="friend-left">
              <div class="friend-avatar" style="color:${av.color}">${av.glyph}</div>
              <div>
                <div class="friend-name">${f.username} ${fTier ? `<span class="tier-pill" style="color:${fTier.color};background:${fTier.bg};border-color:${fTier.color}">${fTier.icon} ${fTier.name}</span>` : ''} ${f.isTrainer ? '<span class="tag tag-gold">实时陪练</span>' : ''}</div>
                <div class="friend-meta">${f.friendCode} · 战力 ${f.totalScore || 0} · PK ${f.wins || 0}胜 ${f.losses || 0}负</div>
              </div>
            </div>
            <div class="friend-actions">
              <button class="btn btn-gold btn-sm" type="button" data-pk-friend="${f.friendCode}">⚔ 发起 PK</button>
              ${f.isTrainer ? '' : `<button class="btn btn-ghost btn-sm" type="button" data-del-friend="${f.friendCode}">移除</button>`}
            </div>
          `;
          row.querySelector('[data-pk-friend]').addEventListener('click', () => {
            this.game.audio.playUiClick();
            const lvlIdx = this.els.pkLevelSelect ? Number(this.els.pkLevelSelect.value) || 0 : 0;
            this.game.startPkChallenge(f, lvlIdx);
          });
          const delBtn = row.querySelector('[data-del-friend]');
          if (delBtn) {
            delBtn.addEventListener('click', async () => {
              this.game.audio.playUiClick();
              await this.game.account.removeFriendAsync(f.friendCode);
              this._renderSocialHub();
            });
          }
          this.els.friendsList.appendChild(row);
        });
      }

      if (this.els.cloudStatusPill) {
        this.els.cloudStatusPill.textContent = this.game.account.isCloudLoggedIn()
          ? '● 云端联机已连接'
          : '○ 未登录云端（登录后自动跨设备同步）';
        this.els.cloudStatusPill.className =
          'cloud-pill ' + (this.game.account.isCloudLoggedIn() ? 'is-online' : '');
      }

      // Render Live Cloud PK Inbox (Pending Challenges)
      if (this.els.pkInboxList) {
        const inbox = this.game.account.getPkInbox();
        this.els.pkInboxList.innerHTML = '';
        if (!inbox.length) {
          this.els.pkInboxList.innerHTML = '<div class="empty-inbox">暂无待应战的云端好友战书。去好友列表点「⚔ 发起 PK」即可把战书直发对方收件箱！</div>';
        } else {
          inbox.forEach((pk) => {
            const av = avs[pk.challengerAvatar] || avs[0];
            const card = document.createElement('div');
            card.className = 'friend-card pk-inbox-card';
            card.innerHTML = `
              <div class="friend-left">
                <div class="friend-avatar" style="color:${av.color}">${av.glyph}</div>
                <div>
                  <div class="friend-name">${pk.challengerName} <span class="tag tag-red">第 ${pk.levelId} 关战书</span></div>
                  <div class="friend-meta">擂主得分 ${pk.score} · 用时 ${pk.time}s · 评级 ${pk.rank}</div>
                </div>
              </div>
              <button class="btn btn-gold btn-sm" type="button">⚔ 立即应战</button>
            `;
            card.querySelector('button').addEventListener('click', () => {
              this.game.audio.playUiClick();
              this.game.acceptPkChallenge(pk);
            });
            this.els.pkInboxList.appendChild(card);
          });
        }
      }

      // Render PK History
      if (this.els.pkHistoryBody) {
        const hist = this.game.account.getPkHistory();
        if (!hist.length) {
          this.els.pkHistoryBody.innerHTML = '<tr><td colspan="5" class="empty-row">暂无好友 PK 记录，快去向好友或「零界教官 ARIA」发起一场对决吧！</td></tr>';
        } else {
          this.els.pkHistoryBody.innerHTML = hist
            .map((h) => {
              const tag =
                h.outcome === 'WIN'
                  ? '<span class="rank-pill rank-S">胜</span>'
                  : h.outcome === 'LOSE'
                  ? '<span class="tag tag-red">负</span>'
                  : h.outcome === 'PENDING'
                  ? '<span class="tag tag-cyan">待应战</span>'
                  : '<span class="rank-pill rank-C">平</span>';
              return `<tr><td>${h.opponent}</td><td>第 ${h.levelId} 关</td><td class="num-accent">${h.myScore} vs ${h.oppScore}</td><td>${h.myTime}s</td><td>${tag}</td></tr>`;
            })
            .join('');
        }
      }
    }

    showPkResult(info) {
      if (info.kind === 'SEND') {
        if (this.els.pkResultEyebrow) this.els.pkResultEyebrow.textContent = info.cloudDelivered ? 'CLOUD PK DISPATCHED' : 'PK CHALLENGE READY';
        if (this.els.pkResultTitle) {
          this.els.pkResultTitle.textContent = info.cloudDelivered
            ? `云端战书已发送给「${info.targetName}」`
            : `向「${info.targetName}」的战书已录制完成`;
        }
        if (this.els.pkResultBadge) {
          this.els.pkResultBadge.textContent = '⚔';
          this.els.pkResultBadge.className = 'complete-rank rank-A';
        }
        if (this.els.pkResultCompare) {
          this.els.pkResultCompare.innerHTML = `
            <div class="result-stat"><span>挑战关卡</span><strong>第 ${info.myResult.levelId} 关 · ${info.myResult.levelName}</strong></div>
            <div class="result-stat"><span>你的擂主得分</span><strong class="text-cyan">${info.myResult.score}</strong></div>
            <div class="result-stat"><span>通关用时</span><strong>${formatTime(info.myResult.time)}</strong></div>
            <div class="result-stat"><span>死亡次数</span><strong>${info.myResult.deaths}</strong></div>
          `;
        }
      } else {
        const winText = info.outcome === 'WIN' ? 'PK 胜利 · 击败对手！' : info.outcome === 'LOSE' ? 'PK 惜败 · 再接再厉' : 'PK 平局 · 势均力敌';
        const rankCls = info.outcome === 'WIN' ? 'rank-S' : info.outcome === 'LOSE' ? 'rank-C' : 'rank-A';
        const badgeTxt = info.outcome === 'WIN' ? 'WIN' : info.outcome === 'LOSE' ? 'LOSE' : 'DRAW';
        if (this.els.pkResultEyebrow) this.els.pkResultEyebrow.textContent = 'HEAD-TO-HEAD DUEL RESULT';
        if (this.els.pkResultTitle) this.els.pkResultTitle.textContent = winText;
        if (this.els.pkResultBadge) {
          this.els.pkResultBadge.textContent = badgeTxt;
          this.els.pkResultBadge.className = 'complete-rank pk-badge-sm ' + rankCls;
        }
        if (this.els.pkResultCompare) {
          this.els.pkResultCompare.innerHTML = `
            <div class="result-stat"><span>你的得分</span><strong class="text-cyan">${info.myResult.score}</strong></div>
            <div class="result-stat"><span>${info.opponent.challengerName} 得分</span><strong class="val-gold">${info.opponent.score}</strong></div>
            <div class="result-stat"><span>你的用时</span><strong>${formatTime(info.myResult.time)}</strong></div>
            <div class="result-stat"><span>对手用时</span><strong>${formatTime(info.opponent.time)}</strong></div>
          `;
        }
      }
      if (this.els.pkCodeOutput) this.els.pkCodeOutput.value = info.pkCode || '';
      if (this.els.modalPkResult) this.els.modalPkResult.classList.add('is-open');
    }

    showMenu() {
      this._hideAllOverlays();
      this._refreshMenuStats();
      if (this.els.hud) this.els.hud.classList.remove('is-visible');
      if (this.els.hudRaceStandings) this.els.hudRaceStandings.style.display = 'none';
      this.updateLiveEmoteBar(false, false, 0);
      this.hideRaceCountdown();
      if (this.els.screenMenu) this.els.screenMenu.classList.add('is-open');
    }

    _resolveLiveTrackSelection(rawVal) {
      const str = String(rawVal || '0');
      if (str.startsWith('ws:')) {
        const wsId = Number(str.slice(3));
        const list = this.workshopLevelsCache || [];
        const found = list.find((lv) => Number(lv.id) === wsId);
        if (found) {
          return {
            levelIndex: -1,
            customMap: { id: found.id, title: found.title, shareCode: found.share_code },
          };
        }
        if (this.game.realtime && this.game.realtime.customMap) {
          return { levelIndex: -1, customMap: this.game.realtime.customMap };
        }
      }
      return { levelIndex: Math.max(0, Number(str) || 0), customMap: null };
    }

    _populateLiveWorkshopOptions() {
      const list = this.workshopLevelsCache || [];
      [this.els.liveLevelSelect, this.els.liveLobbyLevelSelect].forEach((sel) => {
        if (!sel) return;
        const prev = sel.value;
        let grp = sel.querySelector('optgroup[data-ws-group]');
        if (grp) grp.remove();
        if (!list.length) return;
        grp = document.createElement('optgroup');
        grp.label = '🌐 云端创意工坊赛道';
        grp.dataset.wsGroup = '1';
        list.slice(0, 25).forEach((lv) => {
          const opt = document.createElement('option');
          opt.value = `ws:${lv.id}`;
          opt.textContent = `${lv.featured ? '★ ' : ''}[工坊] ${lv.title}`;
          grp.appendChild(opt);
        });
        sel.appendChild(grp);
        if (prev) sel.value = prev;
      });
    }

    _ensureLiveLevelOptions() {
      [this.els.liveLevelSelect, this.els.liveLobbyLevelSelect].forEach((sel) => {
        if (!sel || sel.options.length > 0) return;
        const grp = document.createElement('optgroup');
        grp.label = '官方主线区域';
        GS.LEVELS.forEach((lvl, idx) => {
          const opt = document.createElement('option');
          opt.value = String(idx);
          opt.textContent = `${lvl.code} · ${lvl.name}`;
          grp.appendChild(opt);
        });
        sel.appendChild(grp);
      });
      if (this.workshopLevelsCache && this.workshopLevelsCache.length) {
        this._populateLiveWorkshopOptions();
      } else if (!this._loadingLiveWorkshop && this.game.account) {
        this._loadingLiveWorkshop = true;
        this.game.account
          .fetchWorkshopLevelsAsync('hot')
          .then((list) => {
            this.workshopLevelsCache = list || [];
            this._populateLiveWorkshopOptions();
            if (this.game.realtime && this.game.realtime.isActiveInRoom()) {
              this.onRealtimeState(this.game.realtime.getSnapshot());
            }
          })
          .catch(() => {})
          .finally(() => {
            this._loadingLiveWorkshop = false;
          });
      }
    }

    _selectLiveEntryMode(mode) {
      const m = mode === 'COOP' || mode === 'PURGE_ROYALE' ? mode : 'CLASSIC';
      if (this.els.liveModeSelect) this.els.liveModeSelect.value = m;
      document.querySelectorAll('.live-mode-card[data-live-mode]').forEach((c) => {
        c.classList.toggle('is-active', c.dataset.liveMode === m);
      });
      const createBtn = typeof document !== 'undefined' ? document.getElementById('btn-live-create') : null;
      if (createBtn) {
        createBtn.classList.remove('is-mode-coop', 'is-mode-royale');
        if (m === 'COOP') {
          createBtn.textContent = '🤝 创建双核共鸣协作房间';
          createBtn.classList.add('is-mode-coop');
        } else if (m === 'PURGE_ROYALE') {
          createBtn.textContent = '☠ 创建净化大逃杀房间';
          createBtn.classList.add('is-mode-royale');
        } else {
          createBtn.textContent = '⚡ 创建同屏竞速房间';
        }
      }
      if (this.game.realtime && this.game.realtime.status === 'IDLE' && typeof this.game.realtime.setRaceMode === 'function') {
        this.game.realtime.setRaceMode(m);
      }
    }

    openLiveRoomModal(autoJoinCode, defaultMode) {
      this._ensureLiveLevelOptions();
      const snap = this.game.realtime ? this.game.realtime.getSnapshot() : { status: 'IDLE', players: [] };
      const validMode =
        defaultMode === 'COOP' || defaultMode === 'PURGE_ROYALE' || defaultMode === 'CLASSIC'
          ? defaultMode
          : this.els.liveModeSelect
          ? this.els.liveModeSelect.value
          : 'CLASSIC';
      if (snap.status === 'IDLE') {
        this._selectLiveEntryMode(validMode);
      }
      this.onRealtimeState(snap);
      this.openModal(this.els.modalLiveRoom);
      if (defaultMode === 'COOP' && snap.status === 'IDLE') {
        this.showToast('🤝 已为你预选「双核共鸣协作」模式，点击创建房间即可发给好友！');
      }
      if (autoJoinCode && snap.status === 'IDLE') {
        if (this.els.liveRoomCodeInput) this.els.liveRoomCodeInput.value = String(autoJoinCode);
        this.game
          .joinLiveRoomAsync(autoJoinCode)
          .then((joined) => {
            this.showToast(`已通过邀请链接加入实时房间 ${joined.roomCode}！`);
            this.onRealtimeState(joined);
          })
          .catch((err) => this.showToast(err.message || '加入房间失败', 'danger'));
      }
    }

    onRealtimeState(snap) {
      if (!snap) return;
      this._ensureLiveLevelOptions();
      const inRoom = snap.status !== 'IDLE';
      if (this.els.liveEntryPane) this.els.liveEntryPane.style.display = inRoom ? 'none' : 'flex';
      if (this.els.liveLobbyPane) this.els.liveLobbyPane.style.display = inRoom ? 'block' : 'none';

      if (this.els.liveRoomStatusPill) {
        if (snap.status === 'CONNECTING') {
          this.els.liveRoomStatusPill.textContent = '◌ 正在连接 Supabase Realtime 通道…';
          this.els.liveRoomStatusPill.className = 'cloud-pill';
        } else if (inRoom) {
          this.els.liveRoomStatusPill.textContent = `● 实时通道已连接 · 房间 ${snap.roomCode} (${snap.players.length}/4 人)`;
          this.els.liveRoomStatusPill.className = 'cloud-pill is-online';
        } else {
          this.els.liveRoomStatusPill.textContent = '○ 未加入房间 · 无需注册也可直接开房';
          this.els.liveRoomStatusPill.className = 'cloud-pill';
        }
      }

      if (inRoom) {
        if (this.els.liveRoomCodeDisplay) this.els.liveRoomCodeDisplay.textContent = snap.roomCode || '0000';
        if (this.els.liveLobbyLevelSelect) {
          if (snap.customMap && snap.customMap.shareCode) {
            const wsVal = snap.customMap.id ? `ws:${snap.customMap.id}` : 'ws:custom';
            let opt = Array.from(this.els.liveLobbyLevelSelect.options).find((o) => o.value === wsVal);
            if (!opt) {
              opt = document.createElement('option');
              opt.value = wsVal;
              opt.textContent = `🌐 [工坊] ${snap.customMap.title || '自定义赛道'}`;
              this.els.liveLobbyLevelSelect.appendChild(opt);
            }
            this.els.liveLobbyLevelSelect.value = wsVal;
          } else {
            this.els.liveLobbyLevelSelect.value = String(Math.max(0, snap.levelIndex || 0));
          }
          this.els.liveLobbyLevelSelect.disabled = !snap.isHost;
        }
        if (this.els.liveLobbyModeSelect) {
          this.els.liveLobbyModeSelect.value =
            snap.raceMode === 'PURGE_ROYALE' || snap.raceMode === 'COOP' ? snap.raceMode : 'CLASSIC';
          this.els.liveLobbyModeSelect.disabled = !snap.isHost;
        }
        if (this.els.liveCustomPreview) {
          if (snap.customMap && snap.customMap.shareCode && GS.CustomLevelCodec) {
            this.els.liveCustomPreview.style.display = 'flex';
            if (this.els.liveCustomTitle) this.els.liveCustomTitle.textContent = snap.customMap.title || '创意工坊赛道';
            try {
              const parsed = GS.CustomLevelCodec.decodeShareCode(snap.customMap.shareCode);
              if (this.els.liveCustomThumb && GS.CustomLevelCodec.renderThumbnail) {
                GS.CustomLevelCodec.renderThumbnail(this.els.liveCustomThumb, parsed.matrix);
              }
            } catch (_e) {
              // ignore preview failure
            }
          } else {
            this.els.liveCustomPreview.style.display = 'none';
          }
        }
        if (this.els.btnLiveStart) {
          this.els.btnLiveStart.style.display = snap.isHost ? 'inline-flex' : 'none';
        }
        if (this.els.btnLiveReady) {
          const selfP = snap.players.find((p) => p.peerId === snap.peerId);
          this.els.btnLiveReady.style.display = snap.isHost ? 'none' : 'inline-flex';
          this.els.btnLiveReady.textContent = selfP && selfP.ready ? '✓ 已准备（点击取消）' : '✓ 准备就绪';
        }
        if (this.els.liveLobbyHint) {
          this.els.liveLobbyHint.textContent = snap.isHost
            ? snap.players.length >= 2
              ? `已就绪 ${snap.players.length} 名探索者，房主可随时点击发车！`
              : '复制上方房间号发给好友即可同屏飙车（也可单人直接发车热身）'
            : '等待房主启动 3-2-1 同步发车…';
        }
        if (this.els.liveRosterList) {
          this.els.liveRosterList.innerHTML = snap.players
            .map((pl) => {
              const ch = GS.Characters ? GS.Characters.getById(pl.characterId) : { code: 'UNIT-01', name: '探索者', accentNormal: '#00e5ff' };
              const isSelf = pl.peerId === snap.peerId;
              return `
                <div class="live-roster-card ${isSelf ? 'is-self' : ''}">
                  <div class="live-roster-top">
                    <span class="level-code" style="color:${ch.accentNormal}">${ch.code}</span>
                    <span class="live-ready-pill ${pl.isHost || pl.ready ? 'is-ready' : ''}">${pl.isHost ? '👑 房主' : pl.ready ? '✓ 已准备' : '等待中'}</span>
                  </div>
                  <div class="live-roster-name">${pl.tierIcon ? pl.tierIcon + ' ' : ''}${pl.name}${isSelf ? ' (我)' : ''}</div>
                  <div class="live-roster-sub">${ch.name}${pl.tierName ? ' · ' + pl.tierName : ''}</div>
                </div>
              `;
            })
            .join('');
        }
      }

      // Live-update Podium modal if open when more friends cross the finish line!
      if (this.els.modalLiveResult && this.els.modalLiveResult.classList.contains('is-open')) {
        this._renderLivePodium(snap);
      }
    }

    showRaceCountdown(val) {
      if (!this.els.raceCountdown) return;
      this.els.raceCountdown.textContent = String(val);
      this.els.raceCountdown.classList.remove('is-go');
      if (String(val) === 'GO!') this.els.raceCountdown.classList.add('is-go');
      this.els.raceCountdown.classList.add('is-visible');
    }

    hideRaceCountdown() {
      if (!this.els.raceCountdown) return;
      this.els.raceCountdown.classList.remove('is-visible', 'is-go');
    }

    showLiveRaceResult(myResult, snap) {
      this.updateLiveEmoteBar(false, false, 0);
      this.updateSpectateBar(false);
      this._renderLivePodium(snap, myResult);
      if (this.els.modalLiveResult) this.els.modalLiveResult.classList.add('is-open');
    }

    hideLiveResultForSpectate() {
      if (this.els.modalLiveResult) this.els.modalLiveResult.classList.remove('is-open');
    }

    updateSpectateBar(visible, peer, isAutoLeader, totalCandidates) {
      const bar = typeof document !== 'undefined' ? document.getElementById('spectate-bar') : null;
      if (!bar) return;
      bar.style.display = visible ? 'flex' : 'none';
      if (!visible) return;
      const nameEl = document.getElementById('spectate-target-name');
      const metaEl = document.getElementById('spectate-target-meta');
      const leaderBtn = document.getElementById('btn-spectate-leader');
      const prevBtn = document.getElementById('btn-spectate-prev');
      const nextBtn = document.getElementById('btn-spectate-next');
      if (nameEl) {
        nameEl.textContent = peer ? `${isAutoLeader ? '👑 ' : ''}${peer.name}` : '等待选手画面…';
      }
      if (metaEl) {
        metaEl.textContent = peer
          ? peer.finished
            ? (peer.eliminated ? `已淘汰 · ${peer.pct || 0}%` : '已完赛 100%')
            : `冲刺中 ${peer.pct || 0}%`
          : '--';
      }
      if (leaderBtn) leaderBtn.classList.toggle('is-active', Boolean(isAutoLeader));
      const canSwitch = (totalCandidates || 0) > 1;
      if (prevBtn) prevBtn.disabled = !canSwitch;
      if (nextBtn) nextBtn.disabled = !canSwitch;
    }

    updateLiveEmoteBar(visible, modeOrRoyale, charge) {
      if (this.els.liveEmoteBar) {
        this.els.liveEmoteBar.style.display = visible ? 'flex' : 'none';
      }
      if (this.els.btnLiveSabotage) {
        const isCoop = modeOrRoyale === 'COOP';
        const isRoyale = modeOrRoyale === true || modeOrRoyale === 'PURGE_ROYALE';
        this.els.btnLiveSabotage.style.display = visible && (isRoyale || isCoop) ? 'inline-flex' : 'none';
        const c = Math.max(0, Math.min(3, Number(charge) || 0));
        if (isCoop) {
          this.els.btnLiveSabotage.textContent = c >= 3 ? '🤝 发送量子援护! [E]' : `🤝 援护脉冲 (${c}/3) [E]`;
          this.els.btnLiveSabotage.classList.add('is-coop-aid');
        } else {
          this.els.btnLiveSabotage.textContent = c >= 3 ? '⚡ 发射引力干扰波! [E]' : `⚡ 干扰波 (${c}/3) [E]`;
          this.els.btnLiveSabotage.classList.remove('is-coop-aid');
        }
        this.els.btnLiveSabotage.classList.toggle('is-ready', c >= 3);
      }
    }

    _renderLivePodium(snap) {
      if (!snap || !this.els.livePodiumList) return;
      const results = snap.results || [];
      const isCoop = snap.raceMode === 'COOP';
      const myIdx = results.findIndex((r) => r.peerId === snap.peerId);
      const myRow = myIdx >= 0 ? results[myIdx] : null;
      const place = myIdx >= 0 ? myIdx + 1 : 1;
      const medals = ['🥇', '🥈', '🥉', '#4'];

      if (isCoop) {
        const teamScore = results.reduce((sum, r) => sum + (Number(r.score) || 0), 0);
        const teamDeaths = results.reduce((sum, r) => sum + (Number(r.deaths) || 0), 0);
        const cs = snap.coopStats || { sharedCrystals: 0, aidsSent: 0, switchesShared: 0 };
        const teamGrade =
          teamDeaths === 0 && results.length >= 2
            ? 'S+'
            : teamDeaths <= 2
            ? 'S'
            : teamDeaths <= 6
            ? 'A'
            : 'B';
        if (this.els.liveResultPlace) {
          this.els.liveResultPlace.textContent = teamGrade;
          this.els.liveResultPlace.className = 'complete-rank ' + (teamGrade.startsWith('S') ? 'rank-S' : teamGrade === 'A' ? 'rank-A' : 'rank-B');
        }
        if (this.els.liveResultTitle) {
          this.els.liveResultTitle.textContent = `🤝 双核共鸣协作突破 · 团队总分 ${teamScore}`;
        }
        const finishedIds = new Set(results.map((r) => r.peerId));
        const summaryRow = `
          <div class="live-podium-row is-coop-summary">
            <span class="podium-medal">🤝</span>
            <strong class="podium-name">团队协同战绩</strong>
            <span class="podium-time">共鸣晶体 ${cs.sharedCrystals || 0} · 共享闸门 ${cs.switchesShared || 0}</span>
            <span class="podium-score">援护 ${cs.aidsSent || 0} 次 · +90 赛季 XP</span>
          </div>
        `;
        const rows = [summaryRow].concat(
          results.map(
            (r) => `
          <div class="live-podium-row ${r.isSelf ? 'is-self' : ''}">
            <span class="podium-medal">✦</span>
            <strong class="podium-name">${r.name}${r.isSelf ? ' (我)' : ''}</strong>
            <span class="podium-time">${formatTime(r.time)}</span>
            <span class="podium-score">${r.score} 分 · ${r.deaths} 死</span>
          </div>
        `
          )
        );
        for (const pl of snap.players || []) {
          if (finishedIds.has(pl.peerId)) continue;
          rows.push(`
            <div class="live-podium-row is-racing">
              <span class="podium-medal">◌</span>
              <strong class="podium-name">${pl.name}（队友冲刺中）</strong>
              <span class="podium-time">进度 ${pl.pct || 0}%</span>
              <span class="podium-score">协同接力中…</span>
            </div>
          `);
        }
        this.els.livePodiumList.innerHTML = rows.join('');
        const spectateBtn = typeof document !== 'undefined' ? document.getElementById('btn-live-spectate') : null;
        if (spectateBtn) {
          const activeOthers = (snap.players || []).filter((pl) => pl.peerId !== snap.peerId && !finishedIds.has(pl.peerId));
          spectateBtn.style.display = activeOthers.length > 0 ? 'inline-flex' : 'none';
          if (activeOthers.length > 0) {
            spectateBtn.textContent = `👁 实时观战协同队友 (${activeOthers.length}人)`;
          }
        }
        return;
      }

      if (this.els.liveResultPlace) {
        this.els.liveResultPlace.textContent = myRow && myRow.eliminated ? '☠' : `#${place}`;
        this.els.liveResultPlace.className = 'complete-rank ' + (place === 1 && !(myRow && myRow.eliminated) ? 'rank-S' : place === 2 ? 'rank-A' : 'rank-B');
      }
      if (this.els.liveResultTitle) {
        this.els.liveResultTitle.textContent =
          myRow && myRow.eliminated
            ? `☠ 光墙大逃杀第 ${place} 名（被净化光墙淘汰）`
            : place === 1
            ? (snap.raceMode === 'PURGE_ROYALE' ? '🏆 净化大逃杀成功吃鸡！' : '🏆 同屏竞速夺冠！')
            : `⚡ 实时竞速第 ${place} 名完赛`;
      }

      const finishedIds = new Set(results.map((r) => r.peerId));
      const rows = results.map((r, i) => `
        <div class="live-podium-row ${r.isSelf ? 'is-self' : ''}">
          <span class="podium-medal">${r.eliminated ? '☠' : (medals[i] || '#' + (i + 1))}</span>
          <strong class="podium-name">${r.name}${r.isSelf ? ' (我)' : ''}</strong>
          <span class="podium-time">${r.eliminated ? `淘汰 · ${r.pct || 0}%` : formatTime(r.time)}</span>
          <span class="podium-score">${r.score} 分 · ${r.deaths} 死</span>
        </div>
      `);
      for (const pl of snap.players || []) {
        if (finishedIds.has(pl.peerId)) continue;
        rows.push(`
          <div class="live-podium-row is-racing">
            <span class="podium-medal">◌</span>
            <strong class="podium-name">${pl.name}</strong>
            <span class="podium-time">冲刺中 ${pl.pct || 0}%</span>
            <span class="podium-score">等待完赛…</span>
          </div>
        `);
      }
      this.els.livePodiumList.innerHTML = rows.join('');

      const spectateBtn = typeof document !== 'undefined' ? document.getElementById('btn-live-spectate') : null;
      if (spectateBtn) {
        const activeOthers = (snap.players || []).filter((pl) => pl.peerId !== snap.peerId && !finishedIds.has(pl.peerId));
        spectateBtn.style.display = activeOthers.length > 0 ? 'inline-flex' : 'none';
        if (activeOthers.length > 0) {
          spectateBtn.textContent = `👁 实时观战冲刺中对手 (${activeOthers.length}人)`;
        }
      }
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

    _renderLevelThumbnail(canvas, lvl, theme, isUnlocked) {
      if (!canvas || !lvl || !lvl.grid || !lvl.grid.length) return;
      const ctx = canvas.getContext && canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      const rows = lvl.grid.length;
      const cols = lvl.grid[0].length;
      const cellW = w / cols;
      const cellH = h / rows;

      // Background gradient tinted by sector theme
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, theme.bgTop || '#040814');
      bg.addColorStop(1, theme.bgBottom || '#0a1428');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle sci-fi grid lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 28; gx < w; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }

      // Draw solid walls + luminous top/bottom edges
      ctx.fillStyle = theme.tileInner || '#152540';
      for (let r = 0; r < rows; r++) {
        const line = lvl.grid[r];
        for (let c = 0; c < cols; c++) {
          if (line[c] === '#') {
            ctx.fillRect(c * cellW, r * cellH, Math.ceil(cellW), Math.ceil(cellH));
          }
        }
      }
      ctx.fillStyle = theme.accent || '#00e5ff';
      ctx.globalAlpha = 0.55;
      for (let r = 1; r < rows - 1; r++) {
        const line = lvl.grid[r];
        for (let c = 0; c < cols; c++) {
          if (line[c] === '#' && (lvl.grid[r - 1][c] !== '#' || lvl.grid[r + 1][c] !== '#')) {
            ctx.fillRect(c * cellW, r * cellH, Math.ceil(cellW), 1.3);
          }
        }
      }
      ctx.globalAlpha = 1;

      // Lasers
      if (Array.isArray(lvl.lasers)) {
        ctx.fillStyle = '#ff2a6d';
        for (const l of lvl.lasers) {
          ctx.fillRect(l.x * cellW, l.y * cellH, Math.max(2, (l.w || 0.4) * cellW), Math.max(1.5, (l.h || 0.4) * cellH));
        }
      }

      // Phase blocks
      if (Array.isArray(lvl.phaseBlocks)) {
        for (const pb of lvl.phaseBlocks) {
          ctx.fillStyle = pb.polarity === -1 ? '#c084fc' : '#22d3ee';
          ctx.fillRect(pb.x * cellW, pb.y * cellH, Math.max(2, (pb.w || 2) * cellW), Math.max(1.5, (pb.h || 0.6) * cellH));
        }
      }

      // Crystals
      if (Array.isArray(lvl.crystals)) {
        ctx.fillStyle = '#67e8f9';
        for (const cr of lvl.crystals) {
          ctx.fillRect(cr.x * cellW - 1, cr.y * cellH - 1, 2.2, 2.2);
        }
      }

      // Bumpers & Saws
      if (Array.isArray(lvl.bumpers)) {
        ctx.fillStyle = '#34d399';
        for (const b of lvl.bumpers) {
          ctx.beginPath();
          ctx.arc(b.x * cellW, b.y * cellH, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (Array.isArray(lvl.saws)) {
        ctx.fillStyle = '#fb7185';
        for (const s of lvl.saws) {
          ctx.beginPath();
          ctx.arc(s.x * cellW, s.y * cellH, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Wormholes
      if (Array.isArray(lvl.wormholes)) {
        for (const wh of lvl.wormholes) {
          ctx.fillStyle = wh.slot === 'B' ? '#fb923c' : '#38bdf8';
          ctx.beginPath();
          ctx.arc(wh.x * cellW, wh.y * cellH, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Ion Wind Streams
      if (Array.isArray(lvl.windZones)) {
        for (const wz of lvl.windZones) {
          ctx.fillStyle = Math.abs(wz.fx || 0) > Math.abs(wz.fy || 0) ? 'rgba(45, 212, 191, 0.34)' : 'rgba(34, 211, 238, 0.32)';
          ctx.fillRect(wz.x * cellW, wz.y * cellH, Math.max(3, (wz.w || 2) * cellW), Math.max(3, (wz.h || 4) * cellH));
        }
      }

      // Resonance Switches & Gates
      if (Array.isArray(lvl.gates)) {
        ctx.fillStyle = '#f59e0b';
        for (const g of lvl.gates) {
          ctx.fillRect(g.x * cellW, g.y * cellH, Math.max(2, (g.w || 0.5) * cellW), Math.max(3, (g.h || 3) * cellH));
        }
      }

      // Hidden Relics
      const relicList = Array.isArray(lvl.relics) ? lvl.relics : lvl.relic ? [lvl.relic] : [];
      if (relicList.length) {
        ctx.fillStyle = '#fbbf24';
        for (const rel of relicList) {
          ctx.beginPath();
          ctx.arc(rel.x * cellW, rel.y * cellH, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Boss arena marker
      if (lvl.boss) {
        const bx = (lvl.boss.x || cols - 14) * cellW;
        const by = (lvl.boss.y || rows * 0.45) * cellH;
        ctx.strokeStyle = 'rgba(255, 42, 109, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(bx, by, 7, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Spawn & Goal Portal beams
      if (lvl.spawn) {
        ctx.fillStyle = '#34d399';
        ctx.fillRect(lvl.spawn.x * cellW - 1.5, Math.max(0, (lvl.spawn.y - 2) * cellH), 3, cellH * 2.5);
      }
      if (lvl.portal) {
        ctx.fillStyle = theme.accentAlt || '#e879f9';
        ctx.fillRect(lvl.portal.x * cellW - 2, Math.max(0, (lvl.portal.y - 1.5) * cellH), 4, cellH * 3);
      }

      if (!isUnlocked) {
        ctx.fillStyle = 'rgba(4, 8, 20, 0.56)';
        ctx.fillRect(0, 0, w, h);
      }
    }

    _getLevelChapter(levelId) {
      if (levelId <= 5) return 'ch1';
      if (levelId <= 8) return 'ch2';
      if (levelId <= 10) return 'ch3';
      if (levelId <= 13) return 'ch4';
      if (levelId <= 16) return 'ch5';
      return 'ch6';
    }

    _renderMutatorBar() {
      const bar = this.els.mutatorBar || (typeof document !== 'undefined' ? document.getElementById('mutator-bar') : null);
      if (!bar || !Array.isArray(GS.MUTATORS) || !GS.MutatorHelper) return;
      const activeIds = this.game.storage.getActiveMutators ? this.game.storage.getActiveMutators() : [];
      const mult = GS.MutatorHelper.computeMultiplier(activeIds);
      const isBoosted = mult > 1.0;

      bar.innerHTML = `
        <div class="mutator-bar-head">
          <div class="mutator-bar-title">
            <span>⚡ 硬核变异因子</span>
            <span class="mutator-mult-pill ${isBoosted ? 'is-active' : ''}">得分 &amp; XP ×${mult.toFixed(2)}</span>
          </div>
          ${
            activeIds.length
              ? '<button type="button" id="btn-clear-mutators" class="mutator-clear-btn">清空</button>'
              : '<span class="mutator-bar-hint">可选叠加，最高 ×2.00（主线/工坊生效）</span>'
          }
        </div>
        <div class="mutator-chips" role="group" aria-label="切换硬核变异因子">
          ${GS.MUTATORS.map((m) => {
            const on = activeIds.includes(m.id);
            return `<button type="button" class="mutator-chip ${on ? 'is-on' : ''}" data-mutator-id="${m.id}" title="${m.desc}" aria-pressed="${on ? 'true' : 'false'}">
              <span class="mutator-chip-ico">${m.icon}</span>
              <span class="mutator-chip-name">${m.name}</span>
              <span class="mutator-chip-mult">×${m.mult.toFixed(2)}</span>
            </button>`;
          }).join('')}
        </div>
      `;

      const clearBtn = bar.querySelector('#btn-clear-mutators');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          this.game.audio.playUiClick();
          this.game.storage.clearMutators();
          this._renderMutatorBar();
          if (this.game.account && this.game.account.isCloudLoggedIn()) {
            this.game.account.syncCloudSaveAsync(this.game.storage).catch(() => {});
          }
        });
      }
      bar.querySelectorAll('[data-mutator-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mid = btn.getAttribute('data-mutator-id');
          if (!mid) return;
          this.game.audio.playUiClick();
          const next = this.game.storage.toggleMutator(mid);
          const nextMult = GS.MutatorHelper.computeMultiplier(next);
          this._renderMutatorBar();
          const meta = GS.MutatorHelper.getById(mid);
          if (meta) {
            const on = next.includes(mid);
            this.showToast(
              on
                ? `${meta.icon} 已启用「${meta.name}」· 当前倍率 ×${nextMult.toFixed(2)}`
                : `已关闭「${meta.name}」· 当前倍率 ×${nextMult.toFixed(2)}`
            );
          }
          if (this.game.account && this.game.account.isCloudLoggedIn()) {
            this.game.account.syncCloudSaveAsync(this.game.storage).catch(() => {});
          }
        });
      });
    }

    openLevelSelect(filterKey) {
      const grid = this.els.levelGrid;
      if (!grid) return;
      const activeFilter = filterKey || 'all';
      this._levelSelectFilter = activeFilter;
      grid.innerHTML = '';
      this._renderMutatorBar();

      const unlocked = this.game.storage.getUnlockedLevel();
      const totalRelics = this.game.storage.getTotalRelics ? this.game.storage.getTotalRelics() : 0;
      const progressPill = typeof document !== 'undefined' ? document.getElementById('levels-progress-pill') : null;
      if (progressPill) {
        progressPill.textContent = `已解锁 ${unlocked} / ${GS.LEVELS.length} · 数据核心 ${totalRelics} / ${GS.LEVELS.length}`;
      }

      // Compute counts for chapter & goal filters
      let needSCount = 0;
      let needRelicCount = 0;
      const levelMetaList = GS.LEVELS.map((lvl, idx) => {
        const isUnlocked =
          lvl.id <= unlocked || (lvl.id > 1 && this.game.storage.isLevelCleared && this.game.storage.isLevelCleared(lvl.id - 1));
        const stats = this.game.storage.getLevelStats(lvl.id);
        if (!stats || stats.bestRank !== 'S') needSCount++;
        if (!stats || !stats.relicCollected) needRelicCount++;
        return { lvl, idx, isUnlocked, stats, chapter: this._getLevelChapter(lvl.id) };
      });

      const filterBar = typeof document !== 'undefined' ? document.getElementById('level-filter-bar') : null;
      if (filterBar) {
        const filters = [
          { id: 'all', label: `全部 (${GS.LEVELS.length})` },
          { id: 'ch1', label: '第1章 启程' },
          { id: 'ch2', label: '第2章 跃迁' },
          { id: 'ch3', label: '第3章 潮汐' },
          { id: 'ch4', label: '第4章 相位' },
          { id: 'ch5', label: '第5章 共振塔' },
          { id: 'ch6', label: '第6章 虚空棱镜' },
          { id: 'need_s', label: `★ 未拿 S (${needSCount})` },
          { id: 'need_relic', label: `◆ 未收核心 (${needRelicCount})` },
        ];
        filterBar.innerHTML = '';
        filters.forEach((f) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'level-filter-chip' + (activeFilter === f.id ? ' is-active' : '');
          btn.textContent = f.label;
          btn.setAttribute('role', 'tab');
          btn.setAttribute('aria-selected', activeFilter === f.id ? 'true' : 'false');
          btn.addEventListener('click', () => {
            this.game.audio.playUiClick();
            this.openLevelSelect(f.id);
          });
          filterBar.appendChild(btn);
        });
      }

      // Boss Rush Quick-Launch Banner Card at top when showing "all"
      if (activeFilter === 'all') {
        const brStats = this.game.storage.getBossRushStats ? this.game.storage.getBossRushStats() : { bestScore: 0, bestTime: null, clears: 0 };
        const rushCard = document.createElement('button');
        rushCard.type = 'button';
        rushCard.className = 'level-card is-boss-rush';
        rushCard.innerHTML = `
          <div class="level-card-top">
            <span class="level-code boss-rush-code">BOSS RUSH // 四核连战 · WR</span>
            <span class="rank-pill rank-S">☠ ${brStats.clears > 0 ? brStats.clears + ' 次制霸' : '直通竞技场'}</span>
          </div>
          <div class="level-name">☠ Boss 连战竞速：AEGIS-IX → SINGULARITY-Ω → HYPERION-Σ → CHRONOS-∞</div>
          <div class="level-desc">跳过跑图直入四座核心竞技场连续讨伐，四段均接入全服 WR 金色幽灵，冲击四连云端竞速榜！</div>
          <div class="level-meta">
            <span>最高分 <strong>${brStats.bestScore || '--'}</strong></span>
            <span>最快连战 <strong>${brStats.bestTime ? formatTime(brStats.bestTime) : '--:--'}</strong></span>
            <span class="relic-tag">⚡ +150 赛季经验</span>
            <span class="boss-rush-board-btn" role="button" tabindex="0" data-open-br-board="1">👑 全服竞速榜 ▸</span>
          </div>
        `;
        const brBoardBtn = rushCard.querySelector('[data-open-br-board]');
        if (brBoardBtn) {
          brBoardBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.game.audio.playUiClick();
            this.openBossRushLeaderboard();
          });
        }
        rushCard.addEventListener('click', () => {
          this.game.audio.unlock();
          this.game.audio.playUiClick();
          this.game.startBossRush();
        });
        grid.appendChild(rushCard);
      }

      const filtered = levelMetaList.filter((item) => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'need_s') return !item.stats || item.stats.bestRank !== 'S';
        if (activeFilter === 'need_relic') return !item.stats || !item.stats.relicCollected;
        return item.chapter === activeFilter;
      });

      if (!filtered.length) {
        const empty = document.createElement('div');
        empty.className = 'level-filter-empty';
        empty.innerHTML =
          activeFilter === 'need_s'
            ? `🏆 <strong>全 ${GS.LEVELS.length} 关均已达成 S 级最高评价！</strong><span>你是真正的零界引力大师。</span>`
            : `💎 <strong>全 ${GS.LEVELS.length} 枚隐藏数据核心已全部回收！</strong><span>设施全部机密档案已解锁。</span>`;
        grid.appendChild(empty);
      }

      const themes = (GS.CONFIG && GS.CONFIG.THEMES) || [];
      filtered.forEach(({ lvl, idx, isUnlocked, stats }) => {
        const theme = themes[lvl.themeIndex] || themes[0] || { accent: '#00e5ff', accentAlt: '#a855f7' };
        const isBoss = Boolean(lvl.boss);

        const card = document.createElement('button');
        card.type = 'button';
        card.className =
          'level-card' +
          (isUnlocked ? '' : ' is-locked') +
          (isBoss ? ' is-boss' : '') +
          (stats && stats.bestRank === 'S' ? ' is-rank-s' : '');
        card.style.setProperty('--card-accent', theme.accent || '#00e5ff');
        card.style.setProperty('--card-accent-alt', theme.accentAlt || '#a855f7');
        card.disabled = !isUnlocked;

        const rankBadge = stats
          ? `<span class="rank-pill rank-${stats.bestRank}">${stats.bestRank}</span>`
          : isUnlocked
          ? '<span class="rank-pill rank-none">NEW</span>'
          : '<span class="rank-pill rank-lock">LOCKED</span>';

        const bossBadge = isBoss ? '<span class="level-boss-tag">☠ BOSS</span>' : '';
        const relicTag = stats && stats.relicCollected ? '<span class="relic-tag">◆ 核心已收集</span>' : '';

        card.innerHTML = `
          <div class="level-thumb-wrap">
            <canvas class="level-thumb" width="220" height="62" aria-hidden="true"></canvas>
            ${isUnlocked ? '' : '<span class="level-thumb-lock">🔒 未解锁</span>'}
          </div>
          <div class="level-card-top">
            <span class="level-code">${lvl.code}</span>
            ${rankBadge}
          </div>
          <div class="level-name"><span>${lvl.name}</span>${bossBadge}</div>
          <div class="level-sub">${lvl.subtitle}</div>
          <div class="level-desc">${lvl.description}</div>
          <div class="level-meta">
            <span>最高分 <strong>${stats ? stats.bestScore : '--'}</strong></span>
            <span>最佳 <strong>${stats ? formatTime(stats.bestTime) : '--:--'}</strong></span>
            ${relicTag}
          </div>
        `;

        const thumbCanvas = card.querySelector('.level-thumb');
        if (thumbCanvas) {
          this._renderLevelThumbnail(thumbCanvas, lvl, theme, isUnlocked);
        }

        if (isUnlocked) {
          card.addEventListener('click', () => {
            this.game.audio.unlock();
            this.game.audio.playUiClick();
            this.game.startLevel(idx);
          });
        }
        grid.appendChild(card);
      });

      if (!filterKey) {
        this.openModal(this.els.modalLevels);
      } else {
        const body = this.els.modalLevels && this.els.modalLevels.querySelector('.modal-body');
        if (body) body.scrollTop = 0;
      }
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
      const targetTab = initialTab === 'rivals' ? 'rivals' : initialTab === 'global' ? 'global' : 'local';
      this._switchRecordsTab(targetTab);
      this.openModal(this.els.modalRecords);
      if (targetTab === 'global') this._loadGlobalLeaderboard();
    }

    updateHud(world) {
      if (!world) return;
      const p = world.player;
      const lvl = world.levelDef;

      if (this.els.hudLevel) this.els.hudLevel.textContent = `${lvl.code} · ${lvl.name}`;
      if (this.els.hudScore) this.els.hudScore.textContent = String(world.score);
      if (this.els.hudCrystals) this.els.hudCrystals.textContent = `${world.crystalsCollected} / ${world.totalCrystals}`;
      if (this.els.hudTime) this.els.hudTime.textContent = formatTime(world.levelElapsed);

      // Speedrun Split Delta vs. PB / PK Ghost
      if (this.els.hudSplit) {
        const delta = this.game.getSplitDelta ? this.game.getSplitDelta() : null;
        if (typeof delta === 'number' && Number.isFinite(delta)) {
          const ahead = delta <= 0;
          this.els.hudSplit.style.display = 'inline-block';
          this.els.hudSplit.textContent = `${ahead ? '' : '+'}${delta.toFixed(2)}s`;
          this.els.hudSplit.className = 'hud-split ' + (ahead ? 'is-ahead' : 'is-behind');
        } else {
          this.els.hudSplit.style.display = 'none';
        }
      }

      // Active Tactical Perk or Fair Competitive Badge
      if (this.els.hudPerkPill && this.els.hudPerkText) {
        if (world.perkId && GS.Characters) {
          const ch = GS.Characters.getById(world.characterId);
          let label = ch.perk.badge;
          let spent = false;
          if (world.perkId === 'shield') {
            label = p.shieldReady ? '🛡 护盾就绪' : '🛡 护盾已耗';
            spent = !p.shieldReady;
          } else if (world.perkId === 'double_jump') {
            label = p.grounded || p.doubleJumpLeft > 0 ? '▲▲ 二段就绪' : '▲▲ 二段冷却';
            spent = !p.grounded && p.doubleJumpLeft <= 0;
          } else if (world.perkId === 'double_flip') {
            label = `⇅×${p.grounded ? 2 : p.airFlipsLeft}`;
            spent = !p.grounded && p.airFlipsLeft <= 0;
          } else if (world.perkId === 'glide' && p.gliding) {
            label = '✦ 滑翔中';
          }
          this.els.hudPerkText.textContent = label;
          this.els.hudPerkPill.style.display = 'inline-flex';
          this.els.hudPerkPill.classList.toggle('is-spent', spent);
          this.els.hudPerkPill.classList.remove('is-fair');
        } else if (
          this.game.mode === 'PK_ACCEPT' ||
          this.game.mode === 'PK_CHALLENGE' ||
          this.game.mode === 'DAILY' ||
          this.game.mode === 'LIVE_RACE'
        ) {
          this.els.hudPerkText.textContent = this.game.mode === 'LIVE_RACE' ? '⚡ 实时同屏' : '⚖ 公平物理';
          this.els.hudPerkPill.style.display = 'inline-flex';
          this.els.hudPerkPill.classList.remove('is-spent');
          this.els.hudPerkPill.classList.add('is-fair');
        } else {
          this.els.hudPerkPill.style.display = 'none';
        }
      }

      // Active Hardcore Mutators HUD Badge
      if (this.els.hudMutatorPill && this.els.hudMutatorText) {
        if (Array.isArray(world.mutators) && world.mutators.length > 0 && GS.MutatorHelper) {
          const icons = world.mutators
            .map((id) => {
              const m = GS.MutatorHelper.getById(id);
              return m ? m.icon : '';
            })
            .join('');
          this.els.hudMutatorText.textContent = `${icons} ×${(world.mutatorMultiplier || 1).toFixed(2)}`;
          this.els.hudMutatorPill.style.display = 'inline-flex';
        } else {
          this.els.hudMutatorPill.style.display = 'none';
        }
      }

      // Active Roguelite Chips HUD Badge (Endless 2.0 / Daily)
      if (this.els.hudChipsPill && this.els.hudChipsText) {
        if (world.isEndless && world.chips) {
          const ownedIcons = (world.chips.owned || [])
            .slice(-6)
            .map((cid) => {
              const c = GS.EndlessManager && GS.EndlessManager.getChipById(cid);
              return c ? c.icon : '';
            })
            .join('');
          this.els.hudChipsText.textContent = `W${world.chips.wave || 1}${ownedIcons ? ' · ' + ownedIcons : ' · 芯片构筑'}`;
          this.els.hudChipsPill.style.display = 'inline-flex';
        } else {
          this.els.hudChipsPill.style.display = 'none';
        }
      }

      // Live Race Real-time Standings Mini Overlay
      if (this.els.hudRaceStandings) {
        if (this.game.mode === 'LIVE_RACE' && this.game.realtime) {
          const standings = this.game.realtime.getLiveStandings();
          this.els.hudRaceStandings.style.display = 'flex';
          this.els.hudRaceStandings.innerHTML = standings
            .map(
              (st, idx) => `
              <div class="standing-row ${st.isSelf ? 'is-self' : ''}">
                <span class="standing-rank">#${idx + 1}</span>
                <span class="standing-name">${st.name}</span>
                <span class="standing-val">${st.finished ? '🏁 ' + formatTime(st.time) : st.pct + '%'}</span>
              </div>`
            )
            .join('');
        } else {
          this.els.hudRaceStandings.style.display = 'none';
        }
      }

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
      } else if (this.game.mode === 'PK_ACCEPT' && this.game.activePkChallenge) {
        const startX = world.spawn.x;
        const endX = world.portal.x;
        const myPct = Math.max(0, Math.min(100, Math.round(((p.x - startX) / Math.max(1, endX - startX)) * 100)));
        const gp = this.game.ghostPose;
        const oppPct = gp
          ? Math.max(0, Math.min(100, Math.round(((gp.x - startX) / Math.max(1, endX - startX)) * 100)))
          : 0;
        if (this.els.hudProgressLabel) {
          this.els.hudProgressLabel.textContent = `⚔ PK · 对手 ${oppPct}%`;
        }
        if (this.els.hudProgressText) this.els.hudProgressText.textContent = `你 ${myPct}%`;
        if (this.els.hudProgressBar) this.els.hudProgressBar.style.width = myPct + '%';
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
        this.els.compTitle.textContent = result.isBossRush
          ? '☠ Boss 连战制霸 · 四核心已全部摧毁'
          : isCustom
          ? `工坊关卡突破 · ${result.levelName}`
          : result.levelId === 19
          ? `∞ 第六章制霸 · CHRONOS-∞ 时空棱镜核已彻底终结`
          : result.levelId === 16
          ? `Σ 第五章突破 · HYPERION-Σ 已终结 · 第六章虚空棱镜开启`
          : result.levelId === 13
          ? `Ω 第四章突破 · SINGULARITY-Ω 已终结 · 第五章共振塔开启`
          : result.levelId === 10
          ? `🏆 第三章突破 · AEGIS-IX 已关闭 · 第四章相位裂隙开启`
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
      if (this.els.compNewWr) {
        this.els.compNewWr.style.display = 'none';
      }
      if (this.els.compGhostDuel) {
        if (result.ghostDuel && result.ghostDuel.targetName) {
          const gd = result.ghostDuel;
          const absD = Math.abs(Number(gd.delta) || 0).toFixed(2);
          this.els.compGhostDuel.textContent = gd.beat
            ? `👻 残影对决胜出！领先「${gd.targetName}」-${absD}s`
            : `👻 残影对决：距离「${gd.targetName}」仅差 +${absD}s`;
          this.els.compGhostDuel.className = gd.beat ? 'new-best-badge ghost-duel-badge is-win' : 'new-best-badge ghost-duel-badge';
          this.els.compGhostDuel.style.display = 'inline-flex';
        } else {
          this.els.compGhostDuel.style.display = 'none';
        }
      }
      if (this.els.compMutatorBadge) {
        if (result.isBossRush) {
          this.els.compMutatorBadge.textContent = '☁ 正在同步四连 Boss Rush 全服竞速榜…';
          this.els.compMutatorBadge.style.display = 'inline-flex';
        } else if (Array.isArray(result.mutators) && result.mutators.length > 0 && (result.mutatorMultiplier || 1) > 1) {
          const tags = GS.MutatorHelper
            ? result.mutators.map((id) => {
                const m = GS.MutatorHelper.getById(id);
                return m ? `${m.icon}${m.short}` : id;
              }).join(' · ')
            : '';
          this.els.compMutatorBadge.textContent = `⚡ 变异加成 ×${Number(result.mutatorMultiplier).toFixed(2)} (${tags})`;
          this.els.compMutatorBadge.style.display = 'inline-flex';
        } else {
          this.els.compMutatorBadge.style.display = 'none';
        }
      }
      if (this.els.btnCompleteBrBoard) {
        this.els.btnCompleteBrBoard.style.display = result.isBossRush ? 'inline-flex' : 'none';
      }
      if (this.els.btnCompleteReplay) {
        const hasSamples = Boolean(this.game.lastRunSummary && this.game.lastRunSummary.samples && this.game.lastRunSummary.samples.length >= 2);
        this.els.btnCompleteReplay.style.display = hasSamples ? 'inline-flex' : 'none';
      }
      if (this.els.compScore) this.els.compScore.textContent = String(result.score);
      if (this.els.compTime) this.els.compTime.textContent = formatTime(result.time);
      if (this.els.compDeaths) this.els.compDeaths.textContent = String(result.deaths);
      if (this.els.compCrystals) {
        this.els.compCrystals.textContent = `${result.crystalsCollected} / ${result.totalCrystals}`;
      }
      if (this.els.compRelic) {
        if (result.isBossRush) {
          const splitTxt =
            Array.isArray(result.stageTimes) && result.stageTimes.length >= 3
              ? `三段 ${result.stageTimes.map((t) => Number(t).toFixed(1) + 's').join(' / ')} · `
              : '';
          this.els.compRelic.textContent = `${splitTxt}最高连击 ${result.maxCombo || 0}x`;
          this.els.compRelic.className = 'val-gold';
        } else {
          const comboNote = result.maxCombo >= 4 ? ` · 连击${result.maxCombo}x` : '';
          this.els.compRelic.textContent = (isCustom ? '自定义地图' : result.relicCollected ? '已回收 (+500)' : '未发现') + comboNote;
          this.els.compRelic.className = result.relicCollected ? 'val-gold' : 'val-muted';
        }
      }
      if (this.els.btnNextLevel) {
        this.els.btnNextLevel.textContent = isCustom ? '返回关卡工坊' : hasNext ? '进入下一关' : '返回主菜单';
      }
      if (this.els.btnCompleteShare) {
        this.els.btnCompleteShare.style.display = isCustom ? 'none' : 'inline-flex';
      }
      if (this.els.btnCompleteGhost) {
        const canGhost = !isCustom && !result.isBossRush && Boolean(this.game.lastRunSummary && this.game.lastRunSummary.samples && this.game.lastRunSummary.samples.length >= 2);
        this.els.btnCompleteGhost.style.display = canGhost ? 'inline-flex' : 'none';
      }
      if (this.els.completeLoginBanner) {
        const isGuest = !this.game.account || !this.game.account.getCurrentUser();
        this.els.completeLoginBanner.style.display = isGuest ? 'flex' : 'none';
        if (isGuest && this.els.completeLoginTitle) {
          this.els.completeLoginTitle.textContent =
            result.levelId === 1
              ? '🎉 首关告捷！3 秒领号把这份成绩送上全服榜'
              : result.rank === 'S'
              ? '★ S 级神操作！3 秒领号永久锁定这份高光纪录'
              : '☁ 当前为本机游客成绩 · 3 秒领号同步云端不丢档';
        }
      }
      if (this.els.modalComplete) this.els.modalComplete.classList.add('is-open');
    }

    markNewWorldRecord(timeSec) {
      if (this.els.compNewWr) {
        this.els.compNewWr.textContent = `👑 新全服世界纪录 (${Number(timeSec).toFixed(2)}s) · 金色幽灵已上传`;
        this.els.compNewWr.style.display = 'inline-flex';
      }
    }

    markBossRushRank(res) {
      if (this.els.compMutatorBadge && res && res.rank) {
        this.els.compMutatorBadge.textContent = res.isNewBest
          ? `👑 四连 Boss Rush 全服第 #${res.rank} 名 · 刷新个人最速 (${Number(res.bestTime).toFixed(2)}s)`
          : `👑 四连 Boss Rush 全服第 #${res.rank} 名 · 个人最佳 ${Number(res.bestTime).toFixed(2)}s`;
        this.els.compMutatorBadge.style.display = 'inline-flex';
      }
    }

    openPosterModal() {
      const sum = this.game.lastRunSummary;
      if (!sum || !this.els.posterCanvas || !GS.PosterGenerator) {
        this.showToast('请先完成一局关卡以生成战绩海报', 'danger');
        return;
      }
      GS.PosterGenerator.render(this.els.posterCanvas, {
        playerName: sum.playerName,
        tier: sum.tier,
        characterId: sum.characterId,
        paintId: sum.paintId,
        trackTitle: sum.trackTitle,
        score: sum.result.score,
        time: sum.result.time,
        deaths: sum.result.deaths,
        crystals: sum.result.crystalsCollected,
        totalCrystals: sum.result.totalCrystals,
        rank: sum.result.rank,
        isNewWr: sum.isNewWr,
        wrHolder: sum.wrHolder,
        wrTime: sum.wrTime,
        shareCode: sum.shareCode,
        mutators: sum.result.mutators,
        mutatorMultiplier: sum.result.mutatorMultiplier,
        isBossRush: sum.result.isBossRush,
        stageTimes: sum.result.stageTimes,
        ghostDuel: sum.ghostDuel || sum.result.ghostDuel || null,
        hasGhostCode: Boolean(this.game.exportLastGhostChallengeCode && this.game.exportLastGhostChallengeCode()),
      });
      if (this.els.modalPoster) this.els.modalPoster.classList.add('is-open');
    }

    showReplayBar(trackTitle, rs) {
      if (this.els.replayTrackName) this.els.replayTrackName.textContent = trackTitle || '高光回放';
      if (this.els.replayBar) this.els.replayBar.style.display = 'flex';
      this.updateReplayBar(rs);
    }

    updateReplayBar(rs) {
      if (!rs) return;
      if (this.els.replayTimeLabel) {
        this.els.replayTimeLabel.textContent = `${formatTime(rs.t)} / ${formatTime(rs.maxT)}`;
      }
      if (this.els.btnReplayToggle) {
        this.els.btnReplayToggle.textContent = rs.t >= rs.maxT ? '↻ 重播' : rs.playing ? '⏸ 暂停' : '▶ 继续';
      }
    }

    hideReplayBar() {
      if (this.els.replayBar) this.els.replayBar.style.display = 'none';
    }

    showChipDraftModal(wave, meters, choices) {
      if (!this.els.modalChipDraft || !this.els.chipDraftGrid) return;
      if (this.els.chipDraftSubtitle) {
        this.els.chipDraftSubtitle.textContent = `WAVE ${wave || 2} 突破（已推进 ${meters || 0}m）· 选择 1 枚量子芯片永久强化本局构筑（快捷键 1 / 2 / 3）`;
      }
      this.els.chipDraftGrid.innerHTML = (choices || [])
        .map(
          (ch, idx) => `
          <button type="button" class="chip-card is-${ch.rarity || 'rare'}" data-chip-id="${ch.id}">
            <div class="chip-card-top">
              <span class="chip-key-badge">[${idx + 1}]</span>
              <span class="chip-rarity-tag is-${ch.rarity || 'rare'}">${ch.rarityLabel || '稀有'}</span>
            </div>
            <div class="chip-icon">${ch.icon}</div>
            <strong class="chip-name">${ch.name}</strong>
            <div class="chip-level">${ch.currentLevel > 0 ? `升级 Lv.${ch.currentLevel} → Lv.${ch.currentLevel + 1}` : '新芯片 Lv.1'}</div>
            <p class="chip-desc">${ch.desc}</p>
          </button>`
        )
        .join('');
      this.els.chipDraftGrid.querySelectorAll('.chip-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cid = btn.dataset.chipId;
          if (this.game && this.game.selectRogueliteChip) this.game.selectRogueliteChip(cid);
        });
      });
      this._chipDraftKeyHandler = (e) => {
        if (!this.els.modalChipDraft || !this.els.modalChipDraft.classList.contains('is-open')) return;
        const map = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 };
        const idx = map[e.code];
        if (idx !== undefined && choices && choices[idx]) {
          e.preventDefault();
          e.stopPropagation();
          if (this.game && this.game.selectRogueliteChip) this.game.selectRogueliteChip(choices[idx].id);
        }
      };
      if (typeof window !== 'undefined') {
        window.addEventListener('keydown', this._chipDraftKeyHandler, true);
      }
      this.els.modalChipDraft.classList.add('is-open');
    }

    hideChipDraftModal() {
      if (this._chipDraftKeyHandler && typeof window !== 'undefined') {
        window.removeEventListener('keydown', this._chipDraftKeyHandler, true);
        this._chipDraftKeyHandler = null;
      }
      if (this.els.modalChipDraft) this.els.modalChipDraft.classList.remove('is-open');
    }

    showEndlessFailed(world, isNewBest, stats) {
      const label = world.isDaily ? `每日挑战 (${world.dailyKey})` : '无尽引力奔袭 2.0';
      const waveSuffix = !world.isDaily && world.chips ? ` · Wave ${world.chips.wave || 1}` : '';
      if (this.els.failTitle) {
        this.els.failTitle.textContent = isNewBest
          ? `★ 刷新${world.isDaily ? '今日' : '无尽'}纪录${waveSuffix}`
          : `${label}${waveSuffix} 信号中断`;
      }
      if (this.els.failScore) this.els.failScore.textContent = `${world.score} (最高 ${stats.bestScore})`;
      if (this.els.failCrystals) this.els.failCrystals.textContent = `${world.crystalsCollected} 晶体 · ${world.endlessChunks || 0} 舱段`;
      if (this.els.failTime) this.els.failTime.textContent = `${world.endlessMeters || 0} m (最远 ${stats.bestMeters}m)`;
      if (this.els.failDeaths) this.els.failDeaths.textContent = formatTime(world.levelElapsed);
      if (this.els.failChipsWrap && this.els.failChipsList) {
        const counts = world.chips && world.chips.counts ? world.chips.counts : {};
        const keys = Object.keys(counts);
        if (keys.length > 0 && GS.EndlessManager) {
          this.els.failChipsList.innerHTML = keys
            .map((cid) => {
              const meta = GS.EndlessManager.getChipById(cid);
              return meta ? `<span class="fail-chip-pill is-${meta.rarity}">${meta.icon} ${meta.name} Lv.${counts[cid]}</span>` : '';
            })
            .join('');
          this.els.failChipsWrap.style.display = 'block';
        } else {
          this.els.failChipsWrap.style.display = 'none';
        }
      }
      if (this.els.btnRespawnCp) this.els.btnRespawnCp.style.display = 'none';
      if (this.els.btnFailShare) this.els.btnFailShare.style.display = 'inline-flex';
      if (this.els.modalFailed) this.els.modalFailed.classList.add('is-open');
    }

    showFailed(world) {
      if (this.els.failChipsWrap) this.els.failChipsWrap.style.display = 'none';
      const isIronWill = Boolean(world.mutatorMap && world.mutatorMap.iron_will);
      const hasCheckpoint = !isIronWill && !(world.mutatorMap && world.mutatorMap.no_checkpoint) && world.checkpoints.some((c) => c.activated);
      if (this.els.failTitle) {
        this.els.failTitle.textContent = isIronWill ? '🩸 铁人模式失败 · 一击必杀已触发' : '信号中断 · 探索者离线';
      }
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

    _shareTextOrNative({ title, text, url, toastText }) {
      const fallbackCopy = () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(() => {});
        }
        this.showToast(toastText || '分享链接与推荐语已复制，快发给好友一起玩！');
      };
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        navigator
          .share({
            title: title || 'GRAVITY SHIFT · 零界引力',
            text,
            url,
          })
          .then(() => {
            this.showToast('感谢分享！好友点开链接即可免安装开玩');
          })
          .catch((err) => {
            if (err && err.name === 'AbortError') return;
            fallbackCopy();
          });
        return;
      }
      fallbackCopy();
    }

    _initPwaInstallBanner() {
      this._deferredInstallPrompt = null;
      if (typeof window === 'undefined') return;
      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        this._deferredInstallPrompt = e;
        this._refreshPwaInstallBanner();
      });
      window.addEventListener('appinstalled', () => {
        this._deferredInstallPrompt = null;
        if (this.els.pwaInstallBanner) this.els.pwaInstallBanner.style.display = 'none';
        this.showToast('📲 已成功添加到主屏幕！下次从桌面图标即可全屏秒开');
      });
      if (this.els.btnPwaDismiss) {
        this.els.btnPwaDismiss.addEventListener('click', () => {
          if (this.game && this.game.audio) this.game.audio.playUiClick();
          if (GS.PwaInstallHelper) GS.PwaInstallHelper.markDismissed();
          if (this.els.pwaInstallBanner) this.els.pwaInstallBanner.style.display = 'none';
        });
      }
      if (this.els.btnPwaInstall) {
        this.els.btnPwaInstall.addEventListener('click', async () => {
          if (this.game && this.game.audio) this.game.audio.playUiClick();
          if (this._deferredInstallPrompt) {
            const promptEvt = this._deferredInstallPrompt;
            this._deferredInstallPrompt = null;
            try {
              await promptEvt.prompt();
              const choice = await promptEvt.userChoice;
              if (choice && choice.outcome === 'accepted') {
                if (this.els.pwaInstallBanner) this.els.pwaInstallBanner.style.display = 'none';
              } else if (GS.PwaInstallHelper) {
                GS.PwaInstallHelper.markDismissed(null, null, 3);
                if (this.els.pwaInstallBanner) this.els.pwaInstallBanner.style.display = 'none';
              }
            } catch (_err) {
              if (this.els.pwaInstallBanner) this.els.pwaInstallBanner.style.display = 'none';
            }
          } else if (this.els.pwaIosSteps) {
            const open = this.els.pwaIosSteps.style.display !== 'none';
            this.els.pwaIosSteps.style.display = open ? 'none' : 'block';
          }
        });
      }
      this._refreshPwaInstallBanner();
    }

    _refreshPwaInstallBanner() {
      const banner = this.els.pwaInstallBanner;
      if (!banner || !GS.PwaInstallHelper) return;
      const helper = GS.PwaInstallHelper;
      const isStandalone = helper.isStandaloneOrShell();
      const isIos = helper.isIosSafari();
      const isMobile = GS.getClientPlatform ? GS.getClientPlatform() === 'mobile' : false;
      const dismissed = helper.isDismissed();
      const hasPrompt = Boolean(this._deferredInstallPrompt);
      const show = helper.shouldShowBanner({
        isStandalone,
        isMobile,
        hasDeferredPrompt: hasPrompt,
        isIosSafari: isIos,
        dismissed,
      });
      if (!show) {
        banner.style.display = 'none';
        return;
      }
      const copy = helper.getBannerCopy(!hasPrompt && isIos);
      if (this.els.pwaInstallTitle) this.els.pwaInstallTitle.textContent = copy.title;
      if (this.els.pwaInstallSub) this.els.pwaInstallSub.textContent = copy.sub;
      if (this.els.btnPwaInstall) this.els.btnPwaInstall.textContent = copy.btn;
      if (this.els.pwaIosSteps) {
        this.els.pwaIosSteps.textContent = copy.iosGuide || '';
        this.els.pwaIosSteps.style.display = 'none';
      }
      banner.style.display = 'flex';
    }

    _shareGameInvite() {
      if (!GS.Social || !GS.Social.buildInviteMessage) return;
      const user = this.game && this.game.account ? this.game.account.getCurrentUser() : null;
      const payload = GS.Social.buildInviteMessage(user);
      const toastText =
        user && user.friendCode
          ? `🔗 游戏直玩链接与你的好友码 (${user.friendCode}) 已复制！发给好友秒开玩`
          : '🔗 游戏直玩链接与推荐语已复制！快发到群里拉好友一起冲榜';
      this._shareTextOrNative({
        title: payload.title,
        text: payload.text,
        url: payload.url,
        toastText,
      });
    }
  }

  GS.UIManager = UIManager;
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  class Game {
    constructor(canvas, ui) {
      this.canvas = canvas;
      this.ui = ui;
      this.account = new GS.AccountManager();
      this.storage = new GS.StorageManager(this.account.getActiveStorageKey());
      this.audio = new GS.AudioManager(this.storage.getSettings());
      this.input = new GS.InputManager();
      this.particles = new GS.ParticleSystem();
      this.renderer = new GS.Renderer(canvas);
      this.realtime = GS.RealtimeRaceManager ? new GS.RealtimeRaceManager() : null;

      this.state = GS.CONFIG.STATE.MENU;
      this.mode = 'CAMPAIGN'; // 'CAMPAIGN' | 'ENDLESS' | 'DAILY' | 'CUSTOM' | 'PK_CHALLENGE' | 'PK_ACCEPT' | 'LIVE_RACE'
      this.currentLevelIndex = 0;
      this.customLevelDef = null;
      this.customShareCode = '';
      this.activeWorkshopLevelId = null;
      this.verifiedEditorCode = '';
      this.verifiedEditorClearTime = 0;
      this.lastChallengeEntry = null;
      this.activePkTargetFriend = null;
      this.activePkChallenge = null;
      this.lastPkCode = '';
      this.raceCountdown = 0;
      this._lastCountdownBeep = 0;
      this.racePoseTimer = 0;
      this.endless = new GS.EndlessManager();
      this.world = null;

      this.camera = {
        x: 0,
        y: 0,
        focusX: 0,
        lookAheadX: 0,
        shakeTime: 0,
        shakeMag: 0,
        shakeX: 0,
        shakeY: 0,
      };
      this.screenFlash = 0;
      this.chromaticFlash = 0;
      this.hitStopTimer = 0;
      this.menuTime = 0;
      this.accumulator = 0;
      this.lastTimestamp = 0;
      this.rafId = null;
      this.currentScale = 1;
      this._deathDelayTimer = 0;
      this._pendingFail = false;

      // Ghost racing state
      this.ghostRecording = [];
      this.ghostSampleTimer = 0;
      this.activeGhost = null;
      this.ghostPose = null;

      this._loop = this._loop.bind(this);
      this._onResize = this._onResize.bind(this);

      this.ui.attachGame(this);
      if (this.realtime) {
        this.realtime.setListeners({
          onStateChange: (snap) => this.ui.onRealtimeState(snap),
          onRaceStart: ({ levelIndex, customMap, raceMode, countdownSec }) =>
            this._startLiveRace(levelIndex, countdownSec, customMap, raceMode),
          onPeerEvent: (ev) => {
            if (!this.world || this.mode !== 'LIVE_RACE') return;
            if (ev.kind === 'flip') this.particles.spawnGravityFlip(ev.x, ev.y, ev.g || 1, 'classic', '#38bdf8');
            else if (ev.kind === 'death') this.particles.spawnDeath(ev.x, ev.y);
            else if (ev.kind === 'sabotage_pulse') {
              this.incomingSabotage = { fromName: ev.fromName || '对手', timer: 1.4 };
              this.audio.playPulseWave();
              this.ui.showToast(`⚠ ${ev.fromName || '对手'} 向你发射了引力干扰波！1.4s 后强制反转！`, 'danger');
            } else if (ev.kind === 'coop_aid') {
              if (GS.PhysicsEngine.applyRemoteCoopAid(this.world)) {
                this.audio.playRelic();
                this.screenFlash = 0.65;
                this.chromaticFlash = 0.7;
                this.particles.spawnGravityFlip(
                  this.world.player.x + this.world.player.w * 0.5,
                  this.world.player.y + this.world.player.h * 0.5,
                  this.world.player.gravityDir,
                  'nova_vortex',
                  '#34d399'
                );
                this.ui.showToast(`🤝 队友 ${ev.fromName || '队友'} 发来量子援护！应急护盾已补满 +120 分！`);
              }
            } else if (ev.kind === 'coop_switch') {
              if (GS.PhysicsEngine.applyRemoteCoopSwitch(this.world, ev.targetGateId, ev.duration)) {
                this.audio.playSwitch();
                this._triggerShake(2.8, 0.12);
                this.ui.showToast(`🤝 队友 ${ev.fromName || '队友'} 同步开启了共振闸门！`);
              }
            } else if (ev.kind === 'coop_crystal') {
              if (this.world) {
                this.world.score += 40;
                if (ev.sharedCrystals && ev.sharedCrystals % 5 === 0) {
                  this.world.score += 100;
                  this.ui.showToast(`🤝 全队共鸣采样 ${ev.sharedCrystals} 枚晶体 · 协同加分 +100！`);
                }
              }
            }
          },
          onError: (msg) => this.ui.showToast(msg, 'danger'),
        });
      }
      this.input.bind({
        pause: () => this.togglePause(),
        restart: () => {
          if (this.state === GS.CONFIG.STATE.PLAYING || this.state === GS.CONFIG.STATE.FAILED) {
            this.restartLevel();
          }
        },
        anyInput: () => this.audio.unlock(),
      });

      const initSettings = this.storage.getSettings();
      this.input.setKeybinds(initSettings.keybinds);
      if (this.renderer.setQuality) this.renderer.setQuality(initSettings.graphicsQuality);

      const touchEl = document.getElementById('touch-controls');
      if (touchEl) this.input.bindTouchButtons(touchEl);

      window.addEventListener('resize', this._onResize);
      window.addEventListener('orientationchange', () => setTimeout(this._onResize, 120));
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', this._onResize);
      }
      this._menuRenderAccum = 0;
      this._pausedFrameRendered = false;
      this._applyTouchControlsVisibility();
      this.ui.showMenu();
      this._checkUrlDeepLinks();
      this._initCloudSession();
      this._lastAnnSig = null;
      this._lastNotifiedVersion = null;
      const initPlat = GS.getClientPlatform ? GS.getClientPlatform() : 'desktop';
      const initLocalVer = GS.getLocalChannelVersion ? GS.getLocalChannelVersion(initPlat) : (GS.APP_VERSION || '2.5.2');
      this._latestFeedState = {
        platform: initPlat,
        localVersion: initLocalVer,
        remoteVersion: initLocalVer,
        hasUpdate: false,
        summary: '',
        highlights: [],
        updatedAt: null,
        announcement: null,
        latestMaps: [],
        lastCheckedAt: null,
      };
      this._startLiveFeedSync();
      this._startActivityHeartbeat();
      this.startLoop();
    }

    _startLiveFeedSync() {
      this.pollLiveUpdatesAsync(true);

      // 1. Instant WebSocket Broadcast channel (sub-second live push from admin console / deploys)
      if (GS.LivePushSubscriber) {
        this.livePush = new GS.LivePushSubscriber({
          onPush: (eventName, payload) => {
            const myPlat = GS.getClientPlatform ? GS.getClientPlatform() : 'desktop';
            const target = payload && payload.target ? String(payload.target) : 'all';
            if (GS.matchesTargetPlatform && !GS.matchesTargetPlatform(target, myPlat)) {
              return;
            }
            if (eventName === 'announcement_push') {
              if (payload && payload.title) {
                const ann = {
                  id: payload.id || Date.now(),
                  title: payload.title,
                  body: payload.body || '',
                  tone: payload.tone || 'info',
                  target_platform: target,
                  created_at: payload.created_at || new Date().toISOString(),
                };
                this._applyLiveAnnouncement(ann, true);
              } else {
                this._applyLiveAnnouncement(null, false);
              }
            } else if (eventName === 'version_push') {
              if (payload && payload.version) {
                const localVer = GS.getLocalChannelVersion ? GS.getLocalChannelVersion(myPlat) : (GS.APP_VERSION || '2.8.1');
                const pushedVer = String(payload.version).trim();
                const isNewer = GS.isNewerVersion
                  ? GS.isNewerVersion(pushedVer, localVer)
                  : pushedVer && pushedVer !== String(localVer).trim();
                if (isNewer) {
                  this._lastNotifiedVersion = pushedVer;
                  this._latestFeedState = Object.assign({}, this._latestFeedState, {
                    platform: myPlat,
                    localVersion: localVer,
                    remoteVersion: pushedVer,
                    hasUpdate: true,
                    summary: payload.summary || this._latestFeedState.summary || '',
                    updatedAt: payload.updatedAt || new Date().toISOString(),
                    highlightPulse: true,
                  });
                  if (this.ui && this.ui.updateMenuLiveFeed) this.ui.updateMenuLiveFeed(this._latestFeedState);
                  if (this.state === GS.CONFIG.STATE.MENU && this.ui && this.ui.showToast) {
                    const pLabel = myPlat === 'mobile' ? '手机端' : '电脑端';
                    this.ui.showToast(`🚀 收到${pLabel}新版本 v${pushedVer}，点击主菜单立即热更新！`);
                  }
                }
              }
              this.pollLiveUpdatesAsync(false);
            } else if (eventName === 'workshop_push') {
              this.pollLiveUpdatesAsync(false);
            }
          },
        });
        this.livePush.start();
      }

      // 2. Periodic fallback polling + immediate refresh on tab focus / return to menu
      if (typeof setInterval !== 'undefined') {
        this._liveFeedTimer = setInterval(() => {
          if (typeof document !== 'undefined' && document.hidden) return;
          this.pollLiveUpdatesAsync(false);
        }, 25000);
      }
      if (typeof window !== 'undefined' && window.addEventListener) {
        window.addEventListener('focus', () => this.pollLiveUpdatesAsync(false));
      }
      if (typeof document !== 'undefined' && document.addEventListener) {
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) this.pollLiveUpdatesAsync(false);
        });
      }
    }

    _applyLiveAnnouncement(ann, isRealtimePush) {
      if (ann && ann.title) {
        const sig = `${ann.id || ''}|${ann.title}|${ann.body || ''}|${ann.tone || ''}|${ann.created_at || ''}`;
        const isFresh = this._lastAnnSig !== null && this._lastAnnSig !== sig;
        this._lastAnnSig = sig;
        this._latestFeedState.announcement = ann;
        if (this.ui && this.ui.showServerAnnouncement) {
          this.ui.showServerAnnouncement(ann, {
            sig,
            isLivePush: Boolean(isRealtimePush || isFresh),
          });
        }
        if ((isRealtimePush || isFresh) && this.state === GS.CONFIG.STATE.MENU) {
          if (this.audio && this.audio.playCrystal) this.audio.playCrystal();
          if (this.ui && this.ui.showToast) this.ui.showToast(`📢 收到实时新推送：${ann.title}`);
        }
      } else {
        this._lastAnnSig = null;
        this._latestFeedState.announcement = null;
        if (this.ui && this.ui.hideServerAnnouncement) {
          this.ui.hideServerAnnouncement();
        }
      }
      if (this.ui && this.ui.updateMenuLiveFeed) {
        this.ui.updateMenuLiveFeed(this._latestFeedState);
      }
    }

    async pollLiveUpdatesAsync(isInitial) {
      if (!this.account) return this._latestFeedState;
      try {
        const myPlat = GS.getClientPlatform ? GS.getClientPlatform() : 'desktop';
        const [ann, remoteVer, latestMaps] = await Promise.all([
          this.account.fetchActiveAnnouncementAsync ? this.account.fetchActiveAnnouncementAsync(myPlat) : null,
          this.account.fetchRemoteVersionAsync ? this.account.fetchRemoteVersionAsync() : null,
          this.account.fetchWorkshopLevelsAsync ? this.account.fetchWorkshopLevelsAsync('new').catch(() => []) : [],
        ]);

        // Announcement diff check (already filtered by platform)
        const nextSig = ann && ann.title ? `${ann.id || ''}|${ann.title}|${ann.body || ''}|${ann.tone || ''}|${ann.target_platform || 'all'}|${ann.created_at || ''}` : null;
        if (nextSig !== this._lastAnnSig) {
          this._applyLiveAnnouncement(ann && ann.title ? ann : null, !isInitial && Boolean(nextSig));
        }

        // Split-channel Version update diff check (Desktop vs Mobile isolated)
        const localVer = GS.getLocalChannelVersion ? GS.getLocalChannelVersion(myPlat) : (GS.APP_VERSION || '2.5.2');
        const chInfo = GS.resolveRemoteChannelInfo
          ? GS.resolveRemoteChannelInfo(remoteVer, myPlat)
          : {
              platform: myPlat,
              version: remoteVer && remoteVer.version ? String(remoteVer.version).trim() : localVer,
              summary: (remoteVer && remoteVer.summary) || '',
              highlights: (remoteVer && Array.isArray(remoteVer.highlights) ? remoteVer.highlights : []),
              updatedAt: (remoteVer && remoteVer.updatedAt) || null,
            };
        const remoteVersion = chInfo.version || localVer;
        const hasUpdate = GS.isNewerVersion
          ? GS.isNewerVersion(remoteVersion, localVer)
          : remoteVersion !== String(localVer).trim();
        const isNewlyDetected = hasUpdate && this._lastNotifiedVersion !== remoteVersion;
        if (hasUpdate) this._lastNotifiedVersion = remoteVersion;

        this._latestFeedState = {
          platform: myPlat,
          localVersion: localVer,
          remoteVersion,
          hasUpdate,
          summary: chInfo.summary || '',
          highlights: chInfo.highlights || [],
          updatedAt: chInfo.updatedAt || null,
          announcement: ann && ann.title ? ann : null,
          latestMaps: Array.isArray(latestMaps) ? latestMaps.slice(0, 6) : [],
          lastCheckedAt: new Date().toISOString(),
          highlightPulse: isNewlyDetected && !isInitial,
        };

        if (this.ui && this.ui.updateMenuLiveFeed) {
          this.ui.updateMenuLiveFeed(this._latestFeedState);
        }
        if (isNewlyDetected && !isInitial && this.state === GS.CONFIG.STATE.MENU) {
          if (this.audio && this.audio.playCrystal) this.audio.playCrystal();
          const pLabel = myPlat === 'mobile' ? '手机端' : '电脑端';
          if (this.ui && this.ui.showToast) this.ui.showToast(`🚀 检测到${pLabel}新版本 v${remoteVersion}，主菜单可一键热更新！`);
        }
      } catch (_err) {
        // silent offline fallback
      }
      return this._latestFeedState;
    }

    async applyHotUpdate() {
      if (this._applyingHotUpdate) return;
      this._applyingHotUpdate = true;
      try {
        const ver = (this._latestFeedState && this._latestFeedState.remoteVersion) || Date.now();
        if (this.ui && this.ui.showToast) {
          this.ui.showToast(`⏳ 正在清理旧版缓存并切换至 v${ver}…`);
        }

        // 1. Purge ALL Cache Storage buckets (prevents old SW caches from serving stale JS/HTML)
        if (typeof caches !== 'undefined' && caches.keys) {
          try {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
          } catch (_cErr) {
            // ignore
          }
        }

        // 2. Unregister active Service Workers so the next navigation hits fresh network directly
        if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
          try {
            const regs = await navigator.serviceWorker.getRegistrations();
            await Promise.all(regs.map((r) => r.unregister()));
          } catch (_swErr) {
            // ignore
          }
        }

        if (typeof location !== 'undefined' && location.protocol && location.protocol.startsWith('http')) {
          const url = new URL(location.href);
          url.searchParams.set('_v', String(ver));
          url.searchParams.set('_t', String(Date.now()));
          const nextHref = url.toString();
          // 3. Warm-reload index.html bypassing browser HTTP max-age=600 disk cache
          if (typeof fetch === 'function') {
            try {
              await fetch(nextHref, { cache: 'reload' });
            } catch (_fErr) {
              // proceed to navigation anyway
            }
          }
          location.replace(nextHref);
        } else if (typeof location !== 'undefined') {
          location.reload();
        }
      } catch (_err) {
        if (typeof location !== 'undefined') location.reload();
      } finally {
        setTimeout(() => {
          this._applyingHotUpdate = false;
        }, 4000);
      }
    }

    _startActivityHeartbeat() {
      if (typeof setInterval === 'undefined') return;
      this._sendActivityHeartbeat();
      this._heartbeatTimer = setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) return;
        this._sendActivityHeartbeat();
      }, 25000);
    }

    _sendActivityHeartbeat() {
      if (!this.account || !this.account.pingActivityAsync) return;
      const user = this.account.getCurrentUser();
      const settings = this.storage.getSettings();
      const roomCode = this.realtime && this.realtime.isActiveInRoom() ? this.realtime.roomCode : null;
      this.account.pingActivityAsync({
        displayName: user ? user.username : settings.playerName || '游客',
        state: this.state || 'MENU',
        mode: this.state === GS.CONFIG.STATE.MENU ? (roomCode ? 'LIVE_LOBBY' : 'MENU') : this.mode,
        levelId: this.world && this.world.levelDef ? this.world.levelDef.id : null,
        characterId: this.getSelectedCharacterId(),
        roomCode,
      });
    }

    async _initCloudSession() {
      const restored = await this.account.restoreCloudSessionAsync();
      if (restored && restored.user) {
        this.storage.switchStorageKey(this.account.getActiveStorageKey(), false);
        if (restored.saveBlob) this.storage.mergeCloudSave(restored.saveBlob);
        this.storage.updateSettings({ playerName: restored.user.username });
        this.ui.refreshAccountAndBadges();
        const inboxCount = this.account.getPkInbox().length;
        if (inboxCount > 0) {
          this.ui.showToast(`云端已同步：你有 ${inboxCount} 封好友 PK 战书待应战！`);
        }
      }
    }

    _checkUrlDeepLinks() {
      if (typeof window === 'undefined' || !window.location || !window.location.search) return;
      try {
        const params = new URLSearchParams(window.location.search);
        const rivalCode = params.get('rival');
        if (rivalCode && GS.Social) {
          const entry = GS.Social.decodeChallengeCard(rivalCode);
          this.storage.addRivalEntry(entry);
          this.ui.showToast(`收到好友「${entry.name}」的战绩挑战：${entry.score} 分！`);
          this.ui.openRecords('rivals');
        }
        const levelCode = params.get('level');
        if (levelCode && GS.CustomLevelCodec) {
          const parsed = GS.CustomLevelCodec.decodeShareCode(levelCode);
          const def = GS.CustomLevelCodec.matrixToLevelDef(parsed.title, parsed.matrix);
          this.ui.showToast(`已载入好友自制关卡「${parsed.title}」`);
          this.startCustomLevel(def);
        }
        const friendCode = params.get('friend');
        if (friendCode && GS.AccountCodec) {
          const cleanRef = String(friendCode).trim();
          this.pendingReferralCode = cleanRef;
          if (this.account.getCurrentUser()) {
            this._redeemPendingReferralAsync(cleanRef)
              .then(() => this.ui.openSocialHub('friends'))
              .catch(() => this.ui.openSocialHub('friends'));
          } else if (this.ui && typeof this.ui.openQuickLogin === 'function') {
            this.ui.openQuickLogin({
              title: `🤝 好友 (${cleanRef}) 邀请你一起玩！`,
              sub: '3 秒免密领号自动互加好友，额外加赠 +150 邀请经验（共 +350 经验）+ 限定涂装与「量子星链」拖尾！',
              onSuccess: () => this.ui.openSocialHub('friends'),
            });
          } else {
            this.ui.openSocialHub('account', cleanRef);
          }
        }
        const pkCode = params.get('pk');
        if (pkCode && GS.AccountCodec) {
          const pkData = GS.AccountCodec.decodePkChallenge(pkCode);
          this.ui.showToast(`收到「${pkData.challengerName}」的 PK 战书！`);
          this.acceptPkChallenge(pkData);
        }
        const ghostCode = params.get('ghost');
        if (ghostCode && GS.Social && GS.Social.decodeGhostChallenge) {
          const gData = GS.Social.decodeGhostChallenge(ghostCode);
          this.ui.showToast(`👻 已载入「${gData.playerName}」的残影挑战（${gData.time}s）！`);
          this.startGhostChallenge(gData);
        }
        const roomCode = params.get('room');
        if (roomCode && this.realtime) {
          this.ui.openLiveRoomModal(roomCode);
        }
        const squadCode = params.get('squad');
        if (squadCode) {
          const cleanSq = String(squadCode).trim().toUpperCase();
          this.pendingSquadCode = cleanSq;
          if (this.account && this.account.getCurrentUser()) {
            this.ui.openSocialHub('squad');
          } else if (this.ui && typeof this.ui.openQuickLogin === 'function') {
            this.ui.openQuickLogin({
              title: `🛡 星际战队 (${cleanSq}) 邀请你入队！`,
              sub: '3 秒免密领号即可一键加入战队，免费解锁「星舰战队辉光」涂装并角逐周度锦标赛！',
              onSuccess: () => this.ui.openSocialHub('squad'),
            });
          } else {
            this.ui.openSocialHub('squad');
          }
        }
      } catch (_err) {
        // Ignore malformed share query strings gracefully
      }
    }

    async _redeemPendingReferralAsync(overrideCode) {
      const code = String(overrideCode || this.pendingReferralCode || '').trim();
      if (!code) return null;
      const user = this.account ? this.account.getCurrentUser() : null;
      if (!user) return null;
      this.pendingReferralCode = null;
      const norm = code.toUpperCase();
      if (user.friendCode && norm === String(user.friendCode).toUpperCase()) return null;

      let addedFriend = null;
      try {
        const res = await this.account.addFriendAsync(code, (fc) =>
          GS.StorageManager.readStatsForKey(`${GS.CONFIG.STORAGE_KEY}_u_${fc}`)
        );
        addedFriend = res && res.friend ? res.friend : null;
      } catch (_e) {
        // Ignore if already friends or offline
      }

      const refRes = this.storage && this.storage.recordInvitedBy ? this.storage.recordInvitedBy(norm) : null;
      this.unlockAchievement('star_guide');
      if (this.account.isCloudLoggedIn()) {
        this.account.syncCloudSaveAsync(this.storage).catch(() => {});
      }
      if (this.ui && this.ui.refreshAccountAndBadges) this.ui.refreshAccountAndBadges();
      if (this.ui && this.ui.showToast) {
        const fname = addedFriend ? addedFriend.username : norm;
        const bonusTxt = refRes && refRes.ok ? ' · 🎁 获赠 +150 邀请经验 & 解锁「量子星链」拖尾！' : '';
        this.ui.showToast(`🤝 已自动与好友「${fname}」结伴${bonusTxt}`);
      }
      return { friend: addedFriend, referral: refRes };
    }

    _grantLoginWelcomeBonusIfEligible() {
      if (!this.storage || !this.storage.data || this.storage.data.loginBonusClaimed) return false;
      this.storage.data.loginBonusClaimed = true;
      this.storage.save();
      this._grantSeasonXp(200, 'login_bonus');
      return true;
    }

    async registerAccountAsync(username, password, avatarIndex) {
      const wasGuest = !this.account.getCurrentUser();
      const { user, saveBlob, isCloud } = await this.account.registerAsync(username, password, avatarIndex);
      this.storage.switchStorageKey(this.account.getActiveStorageKey(), wasGuest);
      if (saveBlob) this.storage.mergeCloudSave(saveBlob);
      this.storage.updateSettings({ playerName: user.username });
      const bonusGranted = this._grantLoginWelcomeBonusIfEligible();
      this.audio.applySettings(this.storage.getSettings());
      if (isCloud) {
        this.account.syncCloudSaveAsync(this.storage).catch(() => {});
      }
      this._sendActivityHeartbeat();
      if (this.pendingReferralCode) {
        this._redeemPendingReferralAsync().catch(() => {});
      }
      return { user, isCloud, bonusGranted };
    }

    async quickClaimAccountAsync(username, avatarIndex) {
      const wasGuest = !this.account.getCurrentUser();
      const { user, saveBlob, isCloud, quickSecret } = await this.account.quickRegisterAsync(username, avatarIndex);
      this.storage.switchStorageKey(this.account.getActiveStorageKey(), wasGuest);
      if (saveBlob) this.storage.mergeCloudSave(saveBlob);
      this.storage.updateSettings({ playerName: user.username });
      const bonusGranted = this._grantLoginWelcomeBonusIfEligible();
      this.audio.applySettings(this.storage.getSettings());
      if (isCloud) {
        this.account.syncCloudSaveAsync(this.storage).catch(() => {});
      }
      this._sendActivityHeartbeat();
      if (this.pendingReferralCode) {
        this._redeemPendingReferralAsync().catch(() => {});
      }
      return { user, isCloud, quickSecret, bonusGranted };
    }

    async loginAccountAsync(username, password) {
      const { user, saveBlob, isCloud } = await this.account.loginAsync(username, password);
      this.storage.switchStorageKey(this.account.getActiveStorageKey(), false);
      if (saveBlob) this.storage.mergeCloudSave(saveBlob);
      this.storage.updateSettings({ playerName: user.username });
      const bonusGranted = this._grantLoginWelcomeBonusIfEligible();
      this.audio.applySettings(this.storage.getSettings());
      if (isCloud) {
        this.account.syncCloudSaveAsync(this.storage).catch(() => {});
      }
      this._sendActivityHeartbeat();
      if (this.pendingReferralCode) {
        this._redeemPendingReferralAsync().catch(() => {});
      }
      return { user, isCloud, bonusGranted };
    }

    logoutAccount() {
      this.account.logout();
      this.storage.switchStorageKey(this.account.getActiveStorageKey(), false);
      this.audio.applySettings(this.storage.getSettings());
    }

    getMyProfileStats() {
      return {
        totalScore: this.storage.getTotalBestScore(),
        unlockedLevel: this.storage.getUnlockedLevel(),
        endlessBest: this.storage.getEndlessStats().bestScore,
      };
    }

    startPkChallenge(friend, levelIndex) {
      const idx = Math.max(0, Math.min(GS.LEVELS.length - 1, levelIndex));
      this.currentLevelIndex = idx;
      if (friend && friend.isTrainer && GS.AccountCodec) {
        // Built-in sparring trainer immediately runs a live head-to-head ghost duel!
        const trainerPk = GS.AccountCodec.buildTrainerPkChallenge(GS.LEVELS[idx].id);
        this.acceptPkChallenge(trainerPk);
        return;
      }
      this.mode = 'PK_CHALLENGE';
      this.activePkTargetFriend = friend || null;
      this.activePkChallenge = null;
      this._launchWorld(GS.LEVELS[idx], GS.PhysicsEngine.createWorld(GS.LEVELS[idx], this._getPhysicsOptions(true)));
      this.ui.showToast(`正在录制向「${friend ? friend.username : '好友'}」发起的 PK 战书（标准公平物理）…`);
    }

    acceptPkChallenge(pkData) {
      const idx = Math.max(0, Math.min(GS.LEVELS.length - 1, (pkData.levelId || 1) - 1));
      this.mode = 'PK_ACCEPT';
      this.currentLevelIndex = idx;
      this.activePkChallenge = pkData;
      this.activePkTargetFriend = null;
      this._launchWorld(GS.LEVELS[idx], GS.PhysicsEngine.createWorld(GS.LEVELS[idx], this._getPhysicsOptions(true)));
      this.ui.showToast(`PK 对决开始！对手：${pkData.challengerName}（标准公平物理 · 目标 ${pkData.score} 分）`);
    }

    unlockAchievement(id) {
      if (!GS.Social) return;
      if (this.storage.unlockAchievement(id)) {
        const meta = GS.Social.ACHIEVEMENTS.find((a) => a.id === id);
        if (meta) {
          this.audio.playRelic();
          this.ui.showAchievementBanner(meta);
        }
      }
    }

    startLoop() {
      if (this.rafId !== null) return;
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this._loop);
    }

    _onResize() {
      this.renderer.resize();
      if (this.world) {
        this._snapCameraToPlayer();
      }
      this._applyTouchControlsVisibility();
    }

    _applyTouchControlsVisibility() {
      const s = this.storage.getSettings();
      const mode = s.touchControls;
      const touchEl = document.getElementById('touch-controls');
      if (!touchEl) return;
      const isCoarse =
        typeof window !== 'undefined' &&
        (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window || window.innerWidth <= 900);

      const show =
        this.state === GS.CONFIG.STATE.PLAYING &&
        (mode === 'on' || (mode === 'auto' && isCoarse));
      touchEl.classList.toggle('is-visible', show);
      touchEl.classList.toggle('touch-swapped', Boolean(s.touchSwap));
      const scale = Math.max(0.75, Math.min(1.35, Number(s.touchScale) || 1.0));
      const opacity = Math.max(0.35, Math.min(1.0, Number(s.touchOpacity) || 0.85));
      touchEl.style.setProperty('--touch-scale', String(scale));
      touchEl.style.setProperty('--touch-opacity', String(opacity));
    }

    _getPhysicsOptions(forceStandard) {
      return {
        characterId: this.getSelectedCharacterId(),
        tacticalPerks: forceStandard ? false : this.isTacticalPerksEnabled(),
        mutators:
          forceStandard || !this.storage || !this.storage.getActiveMutators
            ? []
            : this.storage.getActiveMutators(),
      };
    }

    startLevel(levelIndex, opts) {
      const idx = Math.max(0, Math.min(GS.LEVELS.length - 1, levelIndex));
      this.mode = 'CAMPAIGN';
      this.currentLevelIndex = idx;
      this.activeGhostChallenge = opts && opts.ghostChallenge ? opts.ghostChallenge : null;
      this._launchWorld(GS.LEVELS[idx], GS.PhysicsEngine.createWorld(GS.LEVELS[idx], this._getPhysicsOptions(false)));
    }

    startGhostChallenge(ghostData) {
      if (!ghostData) return false;
      const lvlId = Math.max(1, Math.min(GS.LEVELS.length, Number(ghostData.levelId) || 1));
      const idx = lvlId - 1;
      this.startLevel(idx, {
        ghostChallenge: {
          kind: ghostData.kind || 'FRIEND',
          levelId: lvlId,
          playerName: ghostData.playerName || '神秘残影',
          time: Number(ghostData.time) || 0,
          characterId: ghostData.characterId || 'explorer',
          paintId: ghostData.paintId || 'default',
          samples: Array.isArray(ghostData.samples) ? ghostData.samples : null,
        },
      });
      if (this.ui && this.ui.showToast) {
        this.ui.showToast(
          `👻 残影对决开始！追逐「${ghostData.playerName || '残影'}」(${Number(ghostData.time || 0).toFixed(2)}s)`
        );
      }
      return true;
    }

    startWrGhostChallenge(trackKey, holderName, bestTime) {
      const key = String(trackKey || '');
      if (key.startsWith('boss_rush_')) {
        this.startBossRush();
        return true;
      }
      const m = key.match(/^campaign_(\d+)$/);
      if (!m) return false;
      const lvlId = Math.max(1, Math.min(GS.LEVELS.length, parseInt(m[1], 10)));
      return this.startGhostChallenge({
        kind: 'WR',
        levelId: lvlId,
        playerName: holderName || '全服 WR',
        time: Number(bestTime) || 0,
        samples: null,
      });
    }

    exportLastGhostChallengeCode() {
      const sum = this.lastRunSummary;
      if (!sum || !GS.Social || !GS.Social.encodeGhostChallenge) return null;
      if (!Array.isArray(sum.samples) || sum.samples.length < 2) return null;
      const levelId = sum.result && sum.result.levelId ? sum.result.levelId : sum.levelDef ? sum.levelDef.id : 0;
      if (!levelId || levelId < 1 || levelId > GS.LEVELS.length) return null;
      return GS.Social.encodeGhostChallenge({
        levelId,
        playerName: sum.playerName,
        characterId: sum.characterId,
        paintId: sum.paintId,
        time: sum.result.time,
        score: sum.result.score,
        deaths: sum.result.deaths,
        rank: sum.result.rank,
        samples: sum.samples,
      });
    }

    startEndless() {
      this.mode = 'ENDLESS';
      this.chipDraftActive = false;
      const world = this.endless.createWorld(null, this._getPhysicsOptions(false));
      this._launchWorld(world.levelDef, world);
    }

    startDailyChallenge() {
      this.mode = 'DAILY';
      this.chipDraftActive = false;
      const today = GS.Social ? GS.Social.getTodayDateKey() : new Date().toISOString().slice(0, 10);
      const world = this.endless.createWorld(today, this._getPhysicsOptions(true));
      this._launchWorld(world.levelDef, world);
    }

    _openChipDraft(ev) {
      if (this.mode === 'DAILY' || (this.world && this.world.isDaily)) return;
      if (!ev || !Array.isArray(ev.choices) || !ev.choices.length) return;
      this.chipDraftActive = true;
      this.state = GS.CONFIG.STATE.PAUSED;
      this.input.clearAll();
      this.audio.playRelic();
      this._applyTouchControlsVisibility();
      if (this.ui && this.ui.showChipDraftModal) {
        this.ui.showChipDraftModal(ev.wave, ev.meters, ev.choices, this.world ? this.world.chips : null);
      }
    }

    selectRogueliteChip(chipId) {
      if (!this.world || !this.endless || !this.chipDraftActive) return false;
      const applied = this.endless.applyChip(this.world, chipId);
      if (!applied) return false;
      this.chipDraftActive = false;
      this.state = GS.CONFIG.STATE.PLAYING;
      this.input.clearAll();
      this.accumulator = 0;
      const p = this.world.player;
      if (p) {
        this.particles.spawnRelic(p.x + p.w * 0.5, p.y + p.h * 0.5);
      }
      this.audio.playCheckpoint();
      if (this.ui && this.ui.hideChipDraftModal) this.ui.hideChipDraftModal();
      this._applyTouchControlsVisibility();
      if (this.ui && this.ui.showToast) {
        this.ui.showToast(`${applied.chip.icon} 已装配「${applied.chip.name}」Lv.${applied.level} · Wave ${applied.wave}`);
      }
      if (this.world.chips && this.world.chips.owned.length >= 3) {
        this.unlockAchievement('chip_architect');
      }
      return true;
    }

    startBossRush() {
      this.mode = 'BOSS_RUSH';
      this.bossRushState = {
        stages: [9, 12, 15, 18], // Level 10 (AEGIS-IX) -> 13 (SINGULARITY-Ω) -> 16 (HYPERION-Σ) -> 19 (CHRONOS-∞)
        stageIdx: 0,
        stageTimes: [],
        totalTime: 0,
        totalScore: 0,
        totalDeaths: 0,
        maxCombo: 0,
      };
      this._launchBossRushStage(0);
    }

    _launchBossRushStage(stageIdx) {
      const br = this.bossRushState;
      const lvlIdx = br.stages[stageIdx];
      const def = GS.LEVELS[lvlIdx];
      const world = GS.PhysicsEngine.createWorld(def, this._getPhysicsOptions(true));
      // Jump straight to the checkpoint right before the Boss Arena!
      const bossCp = world.checkpoints && world.checkpoints.length ? world.checkpoints[world.checkpoints.length - 1] : null;
      if (bossCp) {
        bossCp.activated = true;
        world.activeCheckpoint = {
          x: bossCp.x + (bossCp.w - world.player.w) * 0.5,
          y: bossCp.gravityDir === 1 ? bossCp.y + bossCp.h - world.player.h : bossCp.y,
          gravityDir: bossCp.gravityDir,
        };
        GS.PhysicsEngine.respawnPlayer(world);
      }
      this.currentLevelIndex = lvlIdx;
      this._launchWorld(def, world);
      if (this.ui && this.ui.showToast) {
        const toastLabels = [
          '☠ Boss 连战 [1/4]：直面 AEGIS-IX 零界核心！',
          '☠ Boss 连战 [2/4]：终极相位核心 SINGULARITY-Ω！',
          '☠ Boss 连战 [3/4]：多阶段共振塔主 HYPERION-Σ！',
          '☠ Boss 连战 [4/4]：时空棱镜主宰 CHRONOS-∞！',
        ];
        this.ui.showToast(toastLabels[stageIdx] || toastLabels[0], 'danger');
      }
    }

    startCustomLevel(levelDef, meta) {
      this.mode = 'CUSTOM';
      this.customLevelDef = levelDef;
      this.customShareCode = (meta && meta.shareCode) || '';
      this.activeWorkshopLevelId = (meta && meta.workshopId) || null;
      this.activeWeeklyKey = (meta && meta.weeklyKey) || null;
      this.unlockAchievement('architect');
      const isFairWeekly = Boolean(this.activeWeeklyKey);
      this._launchWorld(levelDef, GS.PhysicsEngine.createWorld(levelDef, this._getPhysicsOptions(isFairWeekly)));
    }

    _getCurrentTrackKey() {
      if (!this.world) return null;
      if (this.mode === 'CAMPAIGN') return `campaign_${this.world.levelId}`;
      if (this.mode === 'CUSTOM' && this.activeWorkshopLevelId) return `workshop_${this.activeWorkshopLevelId}`;
      if (this.mode === 'BOSS_RUSH' && this.bossRushState) return `boss_rush_${this.bossRushState.stageIdx}`;
      return null;
    }

    _launchWorld(levelDef, world) {
      // Clean teardown of prior level state
      this.particles.clear();
      this.input.clearAll();
      this.accumulator = 0;
      this._pendingFail = false;
      this._deathDelayTimer = 0;
      this.screenFlash = 0;
      this.chromaticFlash = 0;
      this.hitStopTimer = 0;
      this.camera.shakeTime = 0;
      this.replayState = null;
      this.sabotageCharge = 0;
      this.incomingSabotage = null;
      if (this.ui && this.ui.hideReplayBar) this.ui.hideReplayBar();
      if (this.ui && this.ui.updateLiveEmoteBar) this.ui.updateLiveEmoteBar(false, false, 0);

      this.world = world;
      this.ghostRecording = [];
      this.ghostSampleTimer = 0;
      this.activeWrGhost = null;
      this.wrGhostPose = null;
      if (this.mode === 'PK_ACCEPT' && this.activePkChallenge) {
        this.activeGhost = {
          time: this.activePkChallenge.time,
          samples: this.activePkChallenge.ghost,
          isRival: true,
          label: `PK · ${this.activePkChallenge.challengerName}`,
        };
      } else if (this.mode === 'CAMPAIGN' && this.activeGhostChallenge && Array.isArray(this.activeGhostChallenge.samples)) {
        this.activeGhost = {
          time: this.activeGhostChallenge.time,
          samples: this.activeGhostChallenge.samples,
          isRival: true,
          label: `👻 ${this.activeGhostChallenge.playerName} (${Number(this.activeGhostChallenge.time).toFixed(2)}s)`,
        };
      } else {
        this.activeGhost = this.mode === 'CAMPAIGN' ? this.storage.getGhost(levelDef.id) : null;
      }
      this.ghostPose = null;
      this._recordGhostSample(true);

      // Load Global World Record Golden Ghost asynchronously for Campaign & Workshop tracks
      const trackKey = this._getCurrentTrackKey();
      this._wrFetchToken = (this._wrFetchToken || 0) + 1;
      const myToken = this._wrFetchToken;
      if (trackKey && this.account && this.account.fetchWorldRecordAsync) {
        this.account
          .fetchWorldRecordAsync(trackKey)
          .then((rec) => {
            if (myToken !== this._wrFetchToken || !rec || !Array.isArray(rec.ghost) || rec.ghost.length < 2) return;
            this.activeWrGhost = {
              holderName: rec.holder_name || 'WR',
              time: Number(rec.best_time) || 0,
              characterId: rec.character_id || 'explorer',
              paintId: rec.paint_id || 'default',
              samples: rec.ghost,
              isWorldRecord: true,
              label: `👑 WR ${rec.best_time}s · ${rec.holder_name}`,
            };
          })
          .catch(() => {});
      }

      this.state = GS.CONFIG.STATE.PLAYING;
      this.audio.unlock();
      this.audio.setSectorTheme(levelDef.themeIndex || 0);
      this.audio.setPaused(false);
      this.audio.setGravityMood(this.world.player.gravityDir === -1);

      this._snapCameraToPlayer();
      this.ui.showGameplay(this.world);
      this._applyTouchControlsVisibility();
      this._sendActivityHeartbeat();
    }

    getMyTier() {
      const stats = this.getMyProfileStats();
      const hist = this.account ? this.account.getPkHistory() : [];
      const pkWins = hist.filter((h) => h.outcome === 'WIN').length;
      const relics = this.storage ? this.storage.getTotalRelics() : 0;
      return GS.Social && GS.Social.computeTier
        ? GS.Social.computeTier({
            totalScore: stats.totalScore,
            unlockedLevel: stats.unlockedLevel,
            endlessBest: stats.endlessBest,
            relics,
            pkWins,
          })
        : { id: 'BRONZE', icon: '🥉', name: '青铜探索者', color: '#fb923c', bg: 'rgba(251,146,60,0.18)', points: 0 };
    }

    getRealtimeProfile() {
      const user = this.account ? this.account.getCurrentUser() : null;
      const settings = this.storage.getSettings();
      const tier = this.getMyTier();
      return {
        name: user ? user.username : settings.playerName || '探索者',
        avatar: user ? user.avatar : 0,
        characterId: this.getSelectedCharacterId(),
        paintId: this.getSelectedPaintId(),
        tierIcon: tier.icon,
        tierName: tier.name,
        tierColor: tier.color,
      };
    }

    async createLiveRoomAsync(levelIndex, customMap, raceMode) {
      if (!this.realtime) throw new Error('当前环境不支持实时联机');
      return this.realtime.createRoom(this.getRealtimeProfile(), levelIndex || 0, customMap || null, raceMode || 'CLASSIC');
    }

    async joinLiveRoomAsync(rawCode) {
      if (!this.realtime) throw new Error('当前环境不支持实时联机');
      return this.realtime.joinRoom(rawCode, this.getRealtimeProfile(), false, 0);
    }

    leaveLiveRoom() {
      if (this.realtime) this.realtime.leaveRoom(false);
      this.raceCountdown = 0;
      this.ui.hideRaceCountdown();
    }

    returnToLiveLobby() {
      this.exitLiveSpectate(false);
      this.raceCountdown = 0;
      this.ui.hideRaceCountdown();
      if (this.realtime && this.realtime.isActiveInRoom()) {
        this.realtime.returnToLobby();
      }
      this.state = GS.CONFIG.STATE.MENU;
      this.world = null;
      this.particles.clear();
      this.input.clearAll();
      this.ui.showMenu();
      this.ui.openLiveRoomModal();
      this._applyTouchControlsVisibility();
    }

    _startLiveRace(levelIndex, countdownSec, customMap, raceMode) {
      let targetDef = null;
      if (customMap && customMap.shareCode && GS.CustomLevelCodec) {
        try {
          const parsed = GS.CustomLevelCodec.decodeShareCode(customMap.shareCode);
          targetDef = GS.CustomLevelCodec.matrixToLevelDef(customMap.title || parsed.title, parsed.matrix);
          targetDef.code = 'WORKSHOP';
          targetDef.subtitle = 'Live Workshop Race';
        } catch (_e) {
          targetDef = null;
        }
      }
      const idx = Math.max(0, Math.min(GS.LEVELS.length - 1, Number(levelIndex) || 0));
      if (!targetDef) targetDef = GS.LEVELS[idx];
      this.mode = 'LIVE_RACE';
      this.spectateState = { active: false, targetPeerId: null, autoLeader: true, notifiedAllDone: false };
      if (this.ui && this.ui.updateSpectateBar) this.ui.updateSpectateBar(false);
      this.liveRaceMode =
        raceMode === 'PURGE_ROYALE' || raceMode === 'COOP' ? raceMode : 'CLASSIC';
      this.sabotageCharge = 0;
      this.currentLevelIndex = idx;
      this.raceCountdown = Number(countdownSec) || 3;
      this._lastCountdownBeep = Math.ceil(this.raceCountdown) + 1;
      this.racePoseTimer = 0;
      const world = GS.PhysicsEngine.createWorld(targetDef, this._getPhysicsOptions(true));
      if (this.liveRaceMode === 'PURGE_ROYALE') {
        world.hasPurgeWall = true;
        world.endlessPurgeX = world.spawn.x - 240;
      }
      this._launchWorld(targetDef, world);
      if (this.ui && this.ui.updateLiveEmoteBar) {
        this.ui.updateLiveEmoteBar(true, this.liveRaceMode, 0);
      }
      if (this.realtime) this.realtime.broadcastPose(this.world);
      this.ui.showRaceCountdown(Math.ceil(this.raceCountdown));
    }

    sendLiveEmote(emoteId) {
      if (this.mode !== 'LIVE_RACE' || !this.realtime || !this.realtime.isActiveInRoom()) return;
      const text = this.realtime.sendEmote(emoteId);
      if (text) this.audio.playUiClick();
    }

    enterLiveSpectate() {
      if (this.mode !== 'LIVE_RACE' || !this.realtime || !this.world) return;
      const res = this.realtime.getSpectateTarget(null, true);
      if (!res.peer) {
        this.ui.showToast('当前房间内暂无其他可观战选手');
        return;
      }
      this.spectateState = {
        active: true,
        targetPeerId: res.peer.peerId,
        autoLeader: true,
        notifiedAllDone: false,
      };
      if (this.ui && this.ui.hideLiveResultForSpectate) {
        this.ui.hideLiveResultForSpectate();
      }
      if (this.ui && this.ui.updateLiveEmoteBar) {
        this.ui.updateLiveEmoteBar(true, false, 0);
      }
      if (this.ui && this.ui.updateSpectateBar) {
        this.ui.updateSpectateBar(true, res.peer, true, res.candidates.length);
      }
      this.ui.showToast(`👁 已切入实时观战视角 · 跟随 ${res.peer.name}`);
    }

    cycleSpectateTarget(delta) {
      if (!this.spectateState || !this.spectateState.active || !this.realtime) return;
      const list = this.realtime.getSpectateCandidates();
      if (!list.length) return;
      const curIdx = list.findIndex((p) => p.peerId === this.spectateState.targetPeerId);
      const nextIdx = (curIdx < 0 ? 0 : curIdx + delta + list.length) % list.length;
      this.spectateState.targetPeerId = list[nextIdx].peerId;
      this.spectateState.autoLeader = false;
      this.audio.playUiClick();
      if (this.ui && this.ui.updateSpectateBar) {
        this.ui.updateSpectateBar(true, list[nextIdx], false, list.length);
      }
    }

    followSpectateLeader() {
      if (!this.spectateState || !this.spectateState.active || !this.realtime) return;
      this.spectateState.autoLeader = true;
      const res = this.realtime.getSpectateTarget(null, true);
      if (res.peer) {
        this.spectateState.targetPeerId = res.peer.peerId;
        this.audio.playUiClick();
        if (this.ui && this.ui.updateSpectateBar) {
          this.ui.updateSpectateBar(true, res.peer, true, res.candidates.length);
        }
      }
    }

    exitLiveSpectate(reopenResult) {
      if (this.spectateState) {
        this.spectateState.active = false;
      }
      if (this.ui && this.ui.updateSpectateBar) {
        this.ui.updateSpectateBar(false);
      }
      if (reopenResult && this.mode === 'LIVE_RACE' && this.realtime && this.ui) {
        if (this.ui.updateLiveEmoteBar) this.ui.updateLiveEmoteBar(false, false, 0);
        this.ui.showLiveRaceResult(null, this.realtime.getSnapshot());
      }
    }

    triggerSabotagePulse() {
      if (this.mode !== 'LIVE_RACE' || !this.realtime) return;
      if (this.liveRaceMode === 'COOP') {
        if ((this.sabotageCharge || 0) < 3) {
          this.ui.showToast(`量子援护充能中 (${this.sabotageCharge || 0}/3 晶体)`);
          return;
        }
        this.sabotageCharge = 0;
        this.realtime.sendCoopAid();
        if (this.world) this.world.score += 120;
        this.audio.playRelic();
        this.screenFlash = 0.6;
        this.ui.showToast('🤝 已向全队发送量子援护脉冲（队友恢复护盾 + 全队 +120 协同分）！');
        if (this.ui && this.ui.updateLiveEmoteBar) this.ui.updateLiveEmoteBar(true, 'COOP', 0);
        return;
      }
      if (this.liveRaceMode !== 'PURGE_ROYALE') return;
      if ((this.sabotageCharge || 0) < 3) {
        this.ui.showToast(`干扰波充能中 (${this.sabotageCharge || 0}/3 晶体)`);
        return;
      }
      this.sabotageCharge = 0;
      this.realtime.sendSabotagePulse();
      this.audio.playPulseWave();
      this.screenFlash = 0.65;
      this.ui.showToast('⚡ 已向全房对手发射强制引力干扰波！');
      if (this.ui && this.ui.updateLiveEmoteBar) this.ui.updateLiveEmoteBar(true, 'PURGE_ROYALE', 0);
    }

    restartLevel() {
      if (this.mode === 'LIVE_RACE') {
        if (this.raceCountdown > 0) return;
        this.respawnFromCheckpoint(true);
      } else if (this.mode === 'ENDLESS') {
        this.startEndless();
      } else if (this.mode === 'DAILY') {
        this.startDailyChallenge();
      } else if (this.mode === 'BOSS_RUSH') {
        this.startBossRush();
      } else if (this.mode === 'CUSTOM' && this.customLevelDef) {
        this.startCustomLevel(this.customLevelDef, {
          shareCode: this.customShareCode,
          workshopId: this.activeWorkshopLevelId,
          weeklyKey: this.activeWeeklyKey,
        });
      } else if (this.mode === 'PK_ACCEPT' && this.activePkChallenge) {
        this.acceptPkChallenge(this.activePkChallenge);
      } else if (this.mode === 'PK_CHALLENGE') {
        this.startPkChallenge(this.activePkTargetFriend, this.currentLevelIndex);
      } else {
        this.startLevel(this.currentLevelIndex);
      }
    }

    respawnFromCheckpoint(isInstant) {
      if (!this.world) return;
      if (!isInstant) {
        this.particles.clear();
      }
      this.input.clearAll();
      this.accumulator = 0;
      this._pendingFail = false;
      this._deathDelayTimer = 0;

      GS.PhysicsEngine.respawnPlayer(this.world);
      const p = this.world.player;
      this.particles.spawnRespawn(p.x + p.w * 0.5, p.y + p.h * 0.5, p.gravityDir);
      this.audio.playRespawn();
      this.screenFlash = 0.55;

      this.state = GS.CONFIG.STATE.PLAYING;
      this.audio.setPaused(false);
      this.audio.setGravityMood(p.gravityDir === -1);
      this._snapCameraToPlayer();
      this.ui.showGameplay(this.world);
      this._applyTouchControlsVisibility();
    }

    nextLevel() {
      if (this.currentLevelIndex + 1 < GS.LEVELS.length) {
        this.startLevel(this.currentLevelIndex + 1);
      } else {
        this.returnToMenu();
      }
    }

    togglePause() {
      if (this.state === GS.CONFIG.STATE.PLAYING) {
        this.state = GS.CONFIG.STATE.PAUSED;
        this.input.clearAll();
        this.audio.setPaused(true);
        this.ui.showPause();
        this._applyTouchControlsVisibility();
      } else if (this.state === GS.CONFIG.STATE.PAUSED) {
        this.resumeGame();
      }
    }

    resumeGame() {
      if (this.state !== GS.CONFIG.STATE.PAUSED) return;
      this.state = GS.CONFIG.STATE.PLAYING;
      this.accumulator = 0;
      this.lastTimestamp = performance.now();
      this.audio.setPaused(false);
      this.ui.hideModalsForGameplay();
      this._applyTouchControlsVisibility();
    }

    returnToMenu() {
      this.exitLiveSpectate(false);
      if (this.mode === 'LIVE_RACE') {
        this.leaveLiveRoom();
      }
      this.raceCountdown = 0;
      this.ui.hideRaceCountdown();
      this.state = GS.CONFIG.STATE.MENU;
      this.world = null;
      this.particles.clear();
      this.input.clearAll();
      this.accumulator = 0;
      this.audio.setPaused(false);
      this.audio.setSectorTheme(0);
      this.audio.setGravityMood(false);
      if (this.audio.setChronoSlow) this.audio.setChronoSlow(false);
      if (this.audio.setMusicIntensity) this.audio.setMusicIntensity(0);
      this._lastComboMult = 1.0;
      this._lastChronoActive = false;
      this.ui.showMenu();
      this._applyTouchControlsVisibility();
      this._sendActivityHeartbeat();
      this.pollLiveUpdatesAsync(false);
    }

    updateSettings(partial) {
      const mergedPartial = Object.assign({}, partial || {});
      if (mergedPartial.keybinds) {
        mergedPartial.keybinds = Object.assign({}, this.storage.getSettings().keybinds, mergedPartial.keybinds);
      }
      const updated = this.storage.updateSettings(mergedPartial);
      this.audio.applySettings(updated);
      this.input.setKeybinds(updated.keybinds);
      if (this.renderer && this.renderer.setQuality) {
        this.renderer.setQuality(updated.graphicsQuality);
      }
      this._applyTouchControlsVisibility();
      if (this.account && this.account.isCloudLoggedIn() && (partial.keybinds || partial.graphicsQuality || partial.touchScale !== undefined || partial.touchOpacity !== undefined || partial.touchSwap !== undefined)) {
        this.account.syncCloudSaveAsync(this.storage).catch(() => {});
      }
      return updated;
    }

    getSelectedCharacterId() {
      return this.storage.getSettings().characterId || 'explorer';
    }

    setSelectedCharacter(characterId) {
      this.storage.updateSettings({ characterId });
      if (this.realtime && this.realtime.isActiveInRoom()) {
        this.realtime.updateSelfCosmetics(characterId, this.getSelectedPaintId());
      }
      if (this.account && this.account.isCloudLoggedIn()) {
        this.account.syncCloudSaveAsync(this.storage).catch(() => {});
      }
    }

    getSelectedPaintId() {
      return this.storage.getSettings().paintId || 'default';
    }

    setSelectedPaint(paintId) {
      this.storage.updateSettings({ paintId });
      if (this.realtime && this.realtime.isActiveInRoom()) {
        this.realtime.updateSelfCosmetics(this.getSelectedCharacterId(), paintId);
      }
      if (this.account && this.account.isCloudLoggedIn()) {
        this.account.syncCloudSaveAsync(this.storage).catch(() => {});
      }
    }

    getSelectedFlipFxId() {
      return this.storage.getSettings().flipFxId || 'classic';
    }

    setSelectedFlipFx(flipFxId) {
      this.storage.updateSettings({ flipFxId });
      if (this.account && this.account.isCloudLoggedIn()) {
        this.account.syncCloudSaveAsync(this.storage).catch(() => {});
      }
    }

    getSelectedTrailId() {
      return this.storage.getSettings().trailId || 'default';
    }

    setSelectedTrail(trailId) {
      this.storage.updateSettings({ trailId });
      if (this.account && this.account.isCloudLoggedIn()) {
        this.account.syncCloudSaveAsync(this.storage).catch(() => {});
      }
    }

    _recordMissionProgress(metric, value, mode) {
      if (!this.storage || typeof this.storage.recordMissionMetric !== 'function') return;
      const done = this.storage.recordMissionMetric(metric, value, mode);
      if (done && done.length > 0 && this.ui) {
        for (const m of done) {
          const prefix = m.scope === 'weekly' ? '🏆 每周高阶任务达成' : '🎯 每日任务达成';
          this.ui.showToast(`${prefix}：${m.title}（可领 +${m.xp} 赛季 XP）`);
        }
        if (typeof this.ui._refreshMenuStats === 'function') this.ui._refreshMenuStats();
      }
    }

    _grantSeasonXp(amount, label) {
      if (!amount || !this.storage || typeof this.storage.addSeasonXp !== 'function') return;
      const res = this.storage.addSeasonXp(amount);
      if (res.newLevel >= 16) {
        this.unlockAchievement('s2_supernova');
      }
      if (res.leveledUp && this.ui) {
        const reward =
          GS.Missions && GS.Missions.SEASON_REWARDS
            ? GS.Missions.SEASON_REWARDS.find((r) => r.level === res.newLevel)
            : null;
        this.ui.showToast(
          `✦ 赛季通行证升级至 Lv.${res.newLevel}！${reward ? ' 解锁：' + reward.label : ''}`
        );
      } else if (label && this.ui) {
        // Silent XP accrual in background; visible inside Season Pass modal
      }
      if (this.ui && typeof this.ui._refreshMenuStats === 'function') this.ui._refreshMenuStats();
    }

    isTacticalPerksEnabled() {
      return this.storage.getSettings().tacticalPerks !== false;
    }

    setTacticalPerks(enabled) {
      this.storage.updateSettings({ tacticalPerks: Boolean(enabled) });
      if (this.account && this.account.isCloudLoggedIn()) {
        this.account.syncCloudSaveAsync(this.storage).catch(() => {});
      }
    }

    getUnlockStats() {
      return GS.Characters ? GS.Characters.computeUnlockStats(this.storage, this.account) : {};
    }

    /**
     * Real-time speedrun split delta vs. PB ghost (negative = ahead, positive = behind).
     */
    getSplitDelta() {
      if (!this.world || !this.activeGhost || !this.activeGhost.samples || this.activeGhost.samples.length < 2) {
        return null;
      }
      if (this.world.isEndless) return null;
      const samples = this.activeGhost.samples;
      const px = this.world.player.x;
      if (px <= this.world.spawn.x + 24) return null;
      // Find first ghost sample that reached current horizontal progress px
      for (let i = 0; i < samples.length; i++) {
        if (samples[i][1] >= px) {
          const ghostSec = samples[i][0] / 100;
          return this.world.levelElapsed - ghostSec;
        }
      }
      return this.world.levelElapsed - samples[samples.length - 1][0] / 100;
    }

    _triggerShake(mag, duration) {
      if (!this.storage.getSettings().screenShake) return;
      this.camera.shakeMag = Math.max(this.camera.shakeMag, mag);
      this.camera.shakeTime = Math.max(this.camera.shakeTime, duration);
    }

    _snapCameraToPlayer() {
      if (!this.world) return;
      const targetViewH = Math.min(this.world.height, 680);
      const scale = Math.max(0.55, Math.min(1.25, this.renderer.viewH / targetViewH));
      this.currentScale = scale;
      const visibleW = this.renderer.viewW / scale;
      const visibleH = this.renderer.viewH / scale;
      const p = this.world.player;

      const centerX = p.x + p.w * 0.5;
      this.camera.focusX = centerX;
      this.camera.lookAheadX = 0;

      const desiredX = centerX - visibleW * 0.46;
      const desiredY = p.y + p.h * 0.5 - visibleH * 0.5;
      this.camera.x = Math.max(0, Math.min(Math.max(0, this.world.width - visibleW), desiredX));
      this.camera.y = Math.max(0, Math.min(Math.max(0, this.world.height - visibleH), desiredY));
    }

    _updateCamera(dt) {
      if (!this.world) return;
      const visibleW = this.renderer.viewW / this.currentScale;
      const visibleH = this.renderer.viewH / this.currentScale;
      let targetX = this.world.player.x + this.world.player.w * 0.5;
      let targetY = this.world.player.y + this.world.player.h * 0.5;
      let targetVx = this.world.player.vx;

      if (this.spectateState && this.spectateState.active && this.realtime) {
        const sp = this.realtime.getSpectateTarget(this.spectateState.targetPeerId, this.spectateState.autoLeader);
        if (sp.peer && sp.pose) {
          this.spectateState.targetPeerId = sp.peer.peerId;
          targetX = sp.pose.x + GS.CONFIG.PLAYER_W * 0.5;
          targetY = sp.pose.y + GS.CONFIG.PLAYER_H * 0.5;
          targetVx = sp.pose.vx || 0;
        }
      }

      const centerX = targetX;

      // 1. Horizontal deadzone (±36px): quick left/right turns or micro-adjustments keep the screen rock-steady
      const deadzone = 36;
      if (Math.abs(centerX - this.camera.focusX) > 260) {
        // Snap focus cleanly on wormhole warp or spectate target switch
        this.camera.focusX = centerX;
      } else if (centerX > this.camera.focusX + deadzone) {
        this.camera.focusX = centerX - deadzone;
      } else if (centerX < this.camera.focusX - deadzone) {
        this.camera.focusX = centerX + deadzone;
      }

      // 2. Gentle velocity-driven look-ahead (only engages on sustained running; never whips on facing flip!)
      const targetLookAhead =
        Math.abs(targetVx) > 110 ? Math.max(-52, Math.min(52, targetVx * 0.16)) : 0;
      const lookSmooth = 1 - Math.exp(-2.2 * dt);
      this.camera.lookAheadX += (targetLookAhead - this.camera.lookAheadX) * lookSmooth;

      const desiredX = this.camera.focusX + this.camera.lookAheadX - visibleW * 0.5;
      const desiredY = targetY - visibleH * 0.5;

      const maxX = Math.max(0, this.world.width - visibleW);
      const maxY = Math.max(0, this.world.height - visibleH);
      const clampedX = Math.max(0, Math.min(maxX, desiredX));
      const clampedY = Math.max(0, Math.min(maxY, desiredY));

      const smooth = 1 - Math.exp(-7.5 * dt);
      this.camera.x += (clampedX - this.camera.x) * smooth;
      this.camera.y += (clampedY - this.camera.y) * smooth;

      if (this.camera.shakeTime > 0) {
        this.camera.shakeTime = Math.max(0, this.camera.shakeTime - dt);
        const intensity = this.camera.shakeMag * (this.camera.shakeTime / 0.25);
        this.camera.shakeX = (Math.random() - 0.5) * 2 * Math.min(this.camera.shakeMag, intensity);
        this.camera.shakeY = (Math.random() - 0.5) * 2 * Math.min(this.camera.shakeMag, intensity);
        if (this.camera.shakeTime <= 0) {
          this.camera.shakeMag = 0;
          this.camera.shakeX = 0;
          this.camera.shakeY = 0;
        }
      }
    }

    _handlePhysicsEvents(events) {
      for (const ev of events) {
        switch (ev.type) {
          case 'flip': {
            const charDef = GS.Characters ? GS.Characters.getById(this.getSelectedCharacterId()) : null;
            const flipCol = charDef
              ? GS.Characters.getColors(charDef, ev.gravityDir, this.getSelectedPaintId()).accent
              : null;
            this.particles.spawnGravityFlip(ev.x, ev.y, ev.gravityDir, this.getSelectedFlipFxId(), flipCol);
            if (this.mode === 'LIVE_RACE' && this.realtime) {
              this.realtime.broadcastPeerFx('flip', ev.x, ev.y, ev.gravityDir);
            }
            this.audio.playGravityFlip(ev.gravityDir);
            this.audio.setGravityMood(ev.gravityDir === -1);
            this.screenFlash = 1.0;
            this.chromaticFlash = 1.0;
            this.hitStopTimer = Math.max(this.hitStopTimer, 0.026);
            this._triggerShake(4.2, 0.14);
            this.unlockAchievement('first_flip');
            this._recordMissionProgress('flips', 1, 'sum');
            break;
          }
          case 'shield_break':
            this.particles.spawnShieldBreak(ev.x, ev.y);
            this.audio.playFlux();
            this.screenFlash = 0.8;
            this.chromaticFlash = 0.7;
            this.hitStopTimer = Math.max(this.hitStopTimer, 0.045);
            this._triggerShake(6.0, 0.2);
            this.ui.showToast('🛡 应急护盾已抵消致命伤害！');
            break;
          case 'shield_recharge':
            this.particles.spawnCheckpoint(ev.x, ev.y);
            this.audio.playCheckpoint();
            this.ui.showToast('🛡 量子护盾芯片已自动再充能！');
            break;
          case 'jump':
            this.particles.spawnJump(ev.x, ev.y, ev.gravityDir);
            this.audio.playJump();
            break;
          case 'land':
            this.particles.spawnLand(ev.x, ev.y, ev.gravityDir);
            this.audio.playLand();
            if (ev.impact > 520) this._triggerShake(2.8, 0.09);
            break;
          case 'step':
            this.particles.spawnStep(ev.x, ev.y, ev.gravityDir);
            this.audio.playStep();
            break;
          case 'crystal':
            this.particles.spawnCrystal(ev.x, ev.y, ev.points);
            this.audio.playCrystal(ev.count);
            this._recordMissionProgress('crystals', 1, 'sum');
            if (this.mode === 'LIVE_RACE' && (this.liveRaceMode === 'PURGE_ROYALE' || this.liveRaceMode === 'COOP')) {
              this.sabotageCharge = Math.min(3, (this.sabotageCharge || 0) + 1);
              if (this.liveRaceMode === 'COOP' && this.realtime && this.realtime.sendCoopCrystal) {
                this.realtime.sendCoopCrystal();
              }
              if (this.ui && this.ui.updateLiveEmoteBar) {
                this.ui.updateLiveEmoteBar(true, this.liveRaceMode, this.sabotageCharge);
              }
              if (this.sabotageCharge === 3) {
                this.ui.showToast(
                  this.liveRaceMode === 'COOP'
                    ? '🤝 量子援护脉冲已满！按 E 键或点击按钮为队友恢复护盾！'
                    : '⚡ 引力干扰波已满！按 E 键或点击按钮干扰全房对手！'
                );
              }
            }
            break;
          case 'relic':
            this.particles.spawnRelic(ev.x, ev.y, ev.points);
            this.audio.playRelic();
            this.hitStopTimer = Math.max(this.hitStopTimer, 0.045);
            this.chromaticFlash = 0.85;
            this._triggerShake(4.5, 0.18);
            break;
          case 'checkpoint':
            this.particles.spawnCheckpoint(ev.x, ev.y);
            this.audio.playCheckpoint();
            break;
          case 'switch':
            this.particles.spawnSwitch(ev.x, ev.y);
            this.audio.playSwitch();
            this.hitStopTimer = Math.max(this.hitStopTimer, 0.03);
            this._triggerShake(3.5, 0.14);
            if (this.mode === 'LIVE_RACE' && this.liveRaceMode === 'COOP' && this.realtime && this.realtime.sendCoopSwitch) {
              this.realtime.sendCoopSwitch(ev.targetGateId, ev.duration || 0);
            }
            break;
          case 'flux':
            this.particles.spawnFlux(ev.x, ev.y);
            this.audio.playFlux();
            this.screenFlash = 0.68;
            this.chromaticFlash = 0.75;
            this.hitStopTimer = Math.max(this.hitStopTimer, 0.028);
            break;
          case 'boost':
            this.particles.spawnBoost(ev.x, ev.y);
            this.audio.playBoost();
            this._triggerShake(3.5, 0.12);
            break;
          case 'bumper':
            this.particles.spawnBumper(ev.x, ev.y);
            this.audio.playBumper();
            this.hitStopTimer = Math.max(this.hitStopTimer, 0.022);
            this._triggerShake(2.8, 0.1);
            break;
          case 'warp':
            this.particles.spawnWarp(ev.fromX, ev.fromY, ev.fromSlot === 'B' ? '#fb923c' : '#38bdf8');
            this.particles.spawnWarp(ev.toX, ev.toY, ev.toSlot === 'B' ? '#fb923c' : '#38bdf8');
            this.audio.playWarp();
            this.screenFlash = 0.78;
            this.chromaticFlash = 0.9;
            this.hitStopTimer = Math.max(this.hitStopTimer, 0.032);
            this._triggerShake(4.2, 0.14);
            this.unlockAchievement('warp_traveler');
            break;
          case 'crumble':
            this.particles.spawnCrumble(ev.x, ev.y, ev.w);
            this.audio.playCrumble();
            this._triggerShake(2.2, 0.08);
            break;
          case 'gravity_pulse':
            this.particles.spawnGravityFlip(ev.x, ev.y, ev.gravityDir, 'nova_vortex', '#fbbf24');
            this.audio.playPulseWave();
            this.audio.setGravityMood(ev.gravityDir === -1);
            this.screenFlash = 1.0;
            this.chromaticFlash = 1.0;
            this.hitStopTimer = Math.max(this.hitStopTimer, 0.032);
            this._triggerShake(6.5, 0.22);
            this.ui.showToast('≋ 引力潮汐脉冲触发 · 全场重力反转！');
            break;
          case 'wind_enter':
            if (this.particles.spawnWindGust) this.particles.spawnWindGust(ev.x, ev.y, ev.fx, ev.fy);
            if (this.audio.playWindWhoosh) this.audio.playWindWhoosh();
            break;
          case 'chrono_enter':
            if (this.audio.playFluxRing) this.audio.playFluxRing();
            this.chromaticFlash = Math.max(this.chromaticFlash, 0.35);
            break;
          case 'resonance_tick':
            if (this.audio.playResonanceTick) this.audio.playResonanceTick(ev.remaining);
            break;
          case 'gate_close':
            if (this.audio.playGateClose) this.audio.playGateClose();
            this._triggerShake(2.2, 0.1);
            break;
          case 'boss_awaken':
            this.audio.playPulseWave();
            this._triggerShake(5.5, 0.25);
            this.ui.showToast(`☠ 警报：${ev.name} 已苏醒！引爆 ${ev.maxHp || 3} 座金色过载节点！`, 'danger');
            break;
          case 'boss_hit': {
            const bShort = String(ev.bossName || 'BOSS').split('//')[0].trim();
            this.particles.spawnBossExplosion(ev.nodeX, ev.nodeY, false, ev.bossName);
            this.particles.spawnBossExplosion(ev.x, ev.y, false, ev.bossName);
            this.audio.playBossHit();
            this.screenFlash = 0.9;
            this.chromaticFlash = 0.9;
            this.hitStopTimer = Math.max(this.hitStopTimer, 0.055);
            this._triggerShake(8.0, 0.28);
            this.ui.showToast(`⚡ 过载节点引爆！${bShort} 剩余核心：${ev.hpLeft} / ${ev.maxHp}`);
            break;
          }
          case 'boss_defeat': {
            const bShort = String(ev.bossName || 'BOSS').split('//')[0].trim();
            this.particles.spawnBossExplosion(ev.nodeX, ev.nodeY, false, ev.bossName);
            this.particles.spawnBossExplosion(ev.x, ev.y, true, ev.bossName);
            this.audio.playBossDefeat();
            this.screenFlash = 1.0;
            this.chromaticFlash = 1.0;
            this.hitStopTimer = Math.max(this.hitStopTimer, 0.075);
            this._triggerShake(11.0, 0.42);
            this.ui.showToast(`🏆 ${bShort} 已被彻底瓦解！终极能源门已开启！`);
            break;
          }
          case 'death':
            this.world.deaths += 1;
            this.particles.spawnDeath(ev.x, ev.y);
            if (this.mode === 'LIVE_RACE' && this.realtime) {
              this.realtime.broadcastPeerFx('death', ev.x, ev.y, 1);
            }
            this.audio.playDeath();
            this.hitStopTimer = Math.max(this.hitStopTimer, 0.052);
            this.chromaticFlash = 1.0;
            this._triggerShake(9, 0.28);
            this._pendingFail = true;
            if (this.mode === 'ENDLESS' || this.mode === 'DAILY') {
              this._deathDelayTimer = 0.55;
            } else if (this.world.mutatorMap && this.world.mutatorMap.iron_will) {
              this._deathDelayTimer = 0.52;
              this.ui.showToast('🩸 铁人模式（一击必杀）触发 · 本次挑战终止', 'danger');
            } else {
              this._deathDelayTimer = this.storage.getSettings().instantRespawn ? 0.44 : 0.52;
              if (this.storage.getSettings().instantRespawn) {
                const hasCp = this.world.checkpoints.some((c) => c.activated);
                this.ui.showToast(hasCp ? '信号重连中 · 检查点极速恢复' : '信号重连中 · 起点极速恢复', 'danger');
              }
            }
            break;
          case 'portal':
            this._onLevelComplete(ev.x, ev.y);
            break;
        }
      }
    }

    _recordGhostSample(force) {
      if (!this.world || this.world.player.dead) return;
      const p = this.world.player;
      if (force || this.ghostSampleTimer >= 0.05) {
        this.ghostSampleTimer = 0;
        if (this.ghostRecording.length < 1800) {
          this.ghostRecording.push([
            Math.round(this.world.levelElapsed * 100),
            Math.round(p.x),
            Math.round(p.y),
            p.facing,
            Number(p.flipVisual.toFixed(2)),
            p.gravityDir,
          ]);
        }
      }
    }

    _sampleGhostAt(ghostObj, tSec) {
      if (!ghostObj || !Array.isArray(ghostObj.samples) || ghostObj.samples.length < 2) return null;
      const samples = ghostObj.samples;
      const t100 = tSec * 100;
      const last = samples[samples.length - 1];
      if (t100 >= last[0]) {
        return {
          x: last[1],
          y: last[2],
          w: GS.CONFIG.PLAYER_W,
          h: GS.CONFIG.PLAYER_H,
          facing: last[3],
          flipVisual: last[4],
          gravityDir: last[5],
          finished: true,
          isRival: Boolean(ghostObj.isRival),
          isWorldRecord: Boolean(ghostObj.isWorldRecord),
          label: ghostObj.label || 'GHOST',
        };
      }
      let lo = 0;
      let hi = samples.length - 1;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (samples[mid][0] <= t100) lo = mid;
        else hi = mid;
      }
      const a = samples[lo];
      const b = samples[hi];
      const span = Math.max(1, b[0] - a[0]);
      const frac = Math.max(0, Math.min(1, (t100 - a[0]) / span));
      return {
        x: a[1] + (b[1] - a[1]) * frac,
        y: a[2] + (b[2] - a[2]) * frac,
        w: GS.CONFIG.PLAYER_W,
        h: GS.CONFIG.PLAYER_H,
        facing: b[3],
        flipVisual: a[4] + (b[4] - a[4]) * frac,
        gravityDir: b[5],
        finished: false,
        isRival: Boolean(ghostObj.isRival),
        isWorldRecord: Boolean(ghostObj.isWorldRecord),
        label: ghostObj.label || 'GHOST',
      };
    }

    _updateGhostPose() {
      const showGhost = this.storage.getSettings().showGhost !== false;
      const isRival = Boolean(this.activeGhost && this.activeGhost.isRival);
      if (!this.world) {
        this.ghostPose = null;
        this.wrGhostPose = null;
        return;
      }
      this.ghostPose =
        this.activeGhost && (isRival || showGhost)
          ? this._sampleGhostAt(this.activeGhost, this.world.levelElapsed)
          : null;
      this.wrGhostPose =
        this.activeWrGhost && (showGhost || (this.activeGhostChallenge && this.activeGhostChallenge.kind === 'WR'))
          ? this._sampleGhostAt(this.activeWrGhost, this.world.levelElapsed)
          : null;
    }

    _captureLastRunAndSubmitWr(result, trackTitle) {
      const user = this.account ? this.account.getCurrentUser() : null;
      const playerName = (user && user.username) || this.storage.getSettings().playerName || '探索者';
      const trackKey = this._getCurrentTrackKey();
      this.lastRunSummary = {
        levelDef: this.world ? this.world.levelDef : null,
        samples: this.ghostRecording.slice(),
        result: Object.assign({}, result),
        trackTitle: trackTitle || (this.world && this.world.levelDef ? this.world.levelDef.name : '实验区域'),
        shareCode: this.mode === 'CUSTOM' ? this.customShareCode : '',
        isNewWr: false,
        wrHolder: this.activeWrGhost ? this.activeWrGhost.holderName : null,
        wrTime: this.activeWrGhost ? this.activeWrGhost.time : null,
        ghostDuel: result.ghostDuel || null,
        playerName,
        tier: this.getMyTier ? this.getMyTier() : null,
        characterId: this.getSelectedCharacterId(),
        paintId: this.getSelectedPaintId(),
        mode: this.mode,
      };
      if (trackKey && this.account && this.account.submitWorldRecordAsync && this.ghostRecording.length >= 2) {
        this.account
          .submitWorldRecordAsync(trackKey, {
            holderName: playerName,
            holderCode: user ? user.friendCode : null,
            characterId: this.getSelectedCharacterId(),
            paintId: this.getSelectedPaintId(),
            time: result.time,
            score: result.score,
            deaths: result.deaths,
            ghost: this.ghostRecording,
          })
          .then((wrRes) => {
            if (wrRes && wrRes.is_new_wr) {
              if (this.lastRunSummary) {
                this.lastRunSummary.isNewWr = true;
                this.lastRunSummary.wrHolder = playerName;
                this.lastRunSummary.wrTime = Number(result.time.toFixed(2));
              }
              this.unlockAchievement('ghost_hunter');
              if (this.ui && this.ui.markNewWorldRecord) {
                this.ui.markNewWorldRecord(result.time);
              }
              this.ui.showToast('👑 新全服世界纪录！你的金色幽灵已载入全服！');
            }
          })
          .catch(() => {});
      }
    }

    startLastRunReplay() {
      const sum = this.lastRunSummary;
      if (!sum || !sum.levelDef || !Array.isArray(sum.samples) || sum.samples.length < 2) {
        this.ui.showToast('当前局没有可播放的回放轨迹', 'danger');
        return;
      }
      const replayWorld = GS.PhysicsEngine.createWorld(sum.levelDef, this._getPhysicsOptions(true));
      this.world = replayWorld;
      this.particles.clear();
      this.input.clearAll();
      this.ghostPose = null;
      this.wrGhostPose = null;
      const maxT = Math.max(0.5, sum.samples[sum.samples.length - 1][0] / 100);
      this.replayState = {
        active: true,
        playing: true,
        speed: 1.0,
        t: 0,
        maxT,
        samples: sum.samples,
        characterId: sum.characterId || 'explorer',
        paintId: sum.paintId || 'default',
      };
      this.state = GS.CONFIG.STATE.LEVEL_COMPLETE;
      this._snapCameraToPlayer();
      if (this.ui && this.ui.showReplayBar) {
        this.ui.showReplayBar(sum.trackTitle, this.replayState);
      }
    }

    toggleReplayPlay() {
      if (!this.replayState) return;
      if (this.replayState.t >= this.replayState.maxT) {
        this.replayState.t = 0;
        this.replayState.playing = true;
      } else {
        this.replayState.playing = !this.replayState.playing;
      }
      if (this.ui && this.ui.updateReplayBar) this.ui.updateReplayBar(this.replayState);
    }

    setReplaySpeed(spd) {
      if (!this.replayState) return;
      this.replayState.speed = Number(spd) || 1.0;
      if (this.ui && this.ui.updateReplayBar) this.ui.updateReplayBar(this.replayState);
    }

    exitReplay() {
      this.replayState = null;
      if (this.ui && this.ui.hideReplayBar) this.ui.hideReplayBar();
      if (this.ui && this.ui.els && this.ui.els.modalComplete) {
        this.ui.els.modalComplete.classList.add('is-open');
      }
    }

    _onLevelComplete(px, py) {
      this._recordGhostSample(true);
      this.particles.spawnPortalClear(px, py);
      this.audio.playLevelComplete();
      this.state = GS.CONFIG.STATE.LEVEL_COMPLETE;
      this.input.clearAll();
      this._applyTouchControlsVisibility();

      const result = GS.PhysicsEngine.evaluateClear(this.world);
      this._recordMissionProgress('clears', 1, 'sum');
      if (result.deaths === 0) this._recordMissionProgress('flawless', 1, 'sum');
      if (this.mode === 'LIVE_RACE' && this.realtime) {
        if (this.liveRaceMode === 'COOP') {
          if (this.storage && this.storage.recordCoopClear) {
            this.storage.recordCoopClear();
          }
          this.unlockAchievement('coop_resonance');
          this._grantSeasonXp(90, 'live_coop');
          this._contributeSquadRun('coop', {});
          if (this.account && this.account.isCloudLoggedIn()) {
            this.account.syncCloudSaveAsync(this.storage).catch(() => {});
          }
        } else {
          this._grantSeasonXp(60, 'live_race');
          this._contributeSquadRun('live_race', {});
        }
        const results = this.realtime.broadcastFinish(result);
        this.ui.showLiveRaceResult(result, this.realtime.getSnapshot(), results);
        return;
      }
      if (this.mode === 'BOSS_RUSH' && this.bossRushState) {
        const br = this.bossRushState;
        const stageNames = [
          'Boss 连战 1/4 · AEGIS-IX',
          'Boss 连战 2/4 · SINGULARITY-Ω',
          'Boss 连战 3/4 · HYPERION-Σ',
          'Boss 连战 4/4 · CHRONOS-∞',
        ];
        br.stageTimes.push(Number(result.time.toFixed(2)));
        // Submit per-stage Boss Rush WR ghost automatically
        this._captureLastRunAndSubmitWr(result, stageNames[br.stageIdx] || 'Boss 连战');
        br.totalTime += result.time;
        br.totalScore += result.score;
        br.totalDeaths += result.deaths;
        br.maxCombo = Math.max(br.maxCombo, result.maxCombo || 0);
        if (br.stageIdx + 1 < br.stages.length) {
          br.stageIdx += 1;
          this._launchBossRushStage(br.stageIdx);
          return;
        }
        const combinedRank = br.totalDeaths === 0 && br.totalTime <= 155 ? 'S' : br.totalDeaths <= 5 ? 'A' : br.totalDeaths <= 11 ? 'B' : 'C';
        const rushResult = {
          levelId: 999,
          levelName: 'Boss 连战 · AEGIS-IX + SINGULARITY-Ω + HYPERION-Σ + CHRONOS-∞',
          score: br.totalScore,
          time: br.totalTime,
          deaths: br.totalDeaths,
          crystalsCollected: result.crystalsCollected,
          totalCrystals: result.totalCrystals,
          relicCollected: false,
          maxCombo: br.maxCombo,
          stageTimes: br.stageTimes.slice(),
          isBossRush: true,
          rank: combinedRank,
        };
        const { isNewBest } = this.storage.recordBossRushRun(rushResult.score, rushResult.time, rushResult.deaths);
        this.unlockAchievement('boss_rush_victor');
        this.unlockAchievement('s2_supernova');
        this._recordMissionProgress('boss_rush', 1, 'sum');
        this._grantSeasonXp(150, 'boss_rush');
        this._contributeSquadRun('boss_rush', { deaths: rushResult.deaths });
        if (this.account && this.account.submitBossRushScoreAsync) {
          const u = this.account.getCurrentUser();
          const playerName = (u && u.username) || this.storage.getSettings().playerName || '探索者';
          const playerKey = u && u.friendCode ? u.friendCode : `guest:${playerName}`;
          this.account
            .submitBossRushScoreAsync({
              playerKey,
              playerName,
              friendCode: u ? u.friendCode : null,
              characterId: this.getSelectedCharacterId(),
              paintId: this.getSelectedPaintId(),
              time: rushResult.time,
              score: rushResult.score,
              deaths: rushResult.deaths,
              stageTimes: rushResult.stageTimes,
            })
            .then((res) => {
              if (res && res.ok) {
                if (this.ui && this.ui.markBossRushRank) this.ui.markBossRushRank(res);
                if (res.isNewBest && res.rank) {
                  this.ui.showToast(`👑 三连 Boss Rush 成绩已上云 · 全服第 #${res.rank} 名！`);
                }
              }
            })
            .catch(() => {});
        }
        if (this.account && this.account.isCloudLoggedIn()) {
          this.account.syncCloudSaveAsync(this.storage).catch(() => {});
        }
        this.ui.showLevelComplete(rushResult, isNewBest, false, false);
        return;
      }
      if (this.mode === 'CUSTOM') {
        this._recordMissionProgress('workshop', 1, 'sum');
        this._grantSeasonXp(45, 'workshop');
        this._contributeSquadRun(this.activeWeeklyKey ? 'weekly_workshop' : 'workshop', { deaths: result.deaths });
        const playerName =
          (this.account && this.account.getCurrentUser() && this.account.getCurrentUser().username) ||
          this.storage.getSettings().playerName ||
          '探索者';
        if (this.activeWorkshopLevelId && this.account) {
          this.account
            .recordWorkshopRunAsync(this.activeWorkshopLevelId, true, result.time, playerName)
            .then((r) => {
              if (r && r.is_new_record) {
                this.ui.showToast('🏆 你刷新了该工坊地图的全服最速纪录！');
              }
            })
            .catch(() => {});
        } else if (this.customShareCode) {
          this.verifiedEditorCode = this.customShareCode;
          this.verifiedEditorClearTime = result.time;
          this.ui.showToast('✓ 自验通关成功！返回工坊即可一键发布到全服广场！');
        }
        if (this.activeWeeklyKey && this.activeWorkshopLevelId && this.storage.recordWeeklyWorkshopRun) {
          const wkRes = this.storage.recordWeeklyWorkshopRun(
            this.activeWeeklyKey,
            this.activeWorkshopLevelId,
            result.time,
            result.score,
            result.deaths
          );
          if (wkRes.isFirstThisWeek) {
            this._grantSeasonXp(100, 'weekly_workshop');
          }
          if (wkRes.isFirstClearEver) {
            this.ui.showToast('🏆 周赛首通达成！永久解锁限定涂装「周赛耀金」+ 100 赛季经验！');
          } else if (wkRes.isNewBest) {
            this.ui.showToast(`⚡ 刷新本周工坊挑战赛个人最速：${result.time.toFixed(2)}s！`);
          }
          if (this.account && this.account.submitWeeklyWorkshopScoreAsync) {
            const u = this.account.getCurrentUser();
            const playerKey = u && u.friendCode ? u.friendCode : `guest:${playerName}`;
            this.account
              .submitWeeklyWorkshopScoreAsync({
                weekKey: this.activeWeeklyKey,
                levelId: this.activeWorkshopLevelId,
                playerKey,
                playerName,
                friendCode: u ? u.friendCode : null,
                characterId: this.getSelectedCharacterId(),
                paintId: this.getSelectedPaintId(),
                time: result.time,
                score: result.score,
                deaths: result.deaths,
              })
              .then((res) => {
                if (res && res.isNewBest && res.rank) {
                  this.ui.showToast(`🏆 周赛成绩已上云 · 当前全服第 #${res.rank} 名！`);
                }
              })
              .catch(() => {});
          }
          if (this.account && this.account.isCloudLoggedIn()) {
            this.account.syncCloudSaveAsync(this.storage).catch(() => {});
          }
        }
        this._captureLastRunAndSubmitWr(result, this.world.levelDef.name);
        this.ui.showLevelComplete(result, false, false, true);
        return;
      }

      // PK Challenge Recording Mode -> push directly to friend's Cloud Inbox + generate GSPK1 fallback link!
      if (this.mode === 'PK_CHALLENGE' && GS.AccountCodec) {
        const user = this.account.getCurrentUser();
        const pkCode = GS.AccountCodec.encodePkChallenge({
          challengerCode: user ? user.friendCode : 'GS-GUEST',
          challengerName: user ? user.username : this.storage.getSettings().playerName || '探索者',
          challengerAvatar: user ? user.avatar : 0,
          levelId: result.levelId,
          score: result.score,
          time: result.time,
          deaths: result.deaths,
          rank: result.rank,
          ghost: this.ghostRecording,
        });
        this.lastPkCode = pkCode;
        const target = this.activePkTargetFriend;
        let cloudDelivered = false;
        if (target && !target.isTrainer && this.account.isCloudLoggedIn()) {
          this.account
            .sendCloudPkAsync(target.friendCode, result.levelId, result, this.ghostRecording)
            .then((sent) => {
              if (sent) {
                this.ui.showToast(`云端 PK 战书已直达「${target.username}」的收件箱！`);
              }
            })
            .catch(() => {});
          cloudDelivered = true;
        }
        this.ui.showPkResult({
          kind: 'SEND',
          targetName: target ? target.username : '好友',
          myResult: result,
          pkCode,
          cloudDelivered,
        });
        return;
      }

      // PK Accept Live Duel Mode -> compare score/time, settle in Cloud DB & offer counter-PK!
      if (this.mode === 'PK_ACCEPT' && this.activePkChallenge && GS.AccountCodec) {
        const outcome = this.account.recordPkOutcome(this.activePkChallenge, result);
        if (this.activePkChallenge.id && this.account.isCloudLoggedIn()) {
          this.account
            .completeCloudPkAsync(this.activePkChallenge.id, result.score, result.time)
            .then(() => this.ui.refreshAccountAndBadges())
            .catch(() => {});
        }
        const user = this.account.getCurrentUser();
        const counterCode = GS.AccountCodec.encodePkChallenge({
          challengerCode: user ? user.friendCode : 'GS-GUEST',
          challengerName: user ? user.username : this.storage.getSettings().playerName || '探索者',
          challengerAvatar: user ? user.avatar : 0,
          levelId: result.levelId,
          score: result.score,
          time: result.time,
          deaths: result.deaths,
          rank: result.rank,
          ghost: this.ghostRecording,
        });
        this.lastPkCode = counterCode;
        this.ui.showPkResult({
          kind: 'DUEL',
          outcome,
          opponent: this.activePkChallenge,
          myResult: result,
          pkCode: counterCode,
        });
        return;
      }
      const { isNewBest } = this.storage.recordLevelClear(result, GS.LEVELS.length);
      this.storage.saveGhostIfFaster(this.world.levelId, result.time, this.ghostRecording);

      // Evaluate Ghost Duel outcome (WR Hall chase or GSG1 friend ghost challenge)
      const ghostTarget =
        this.activeGhostChallenge && this.activeGhostChallenge.levelId === result.levelId && this.activeGhostChallenge.time > 0
          ? { targetName: this.activeGhostChallenge.playerName, targetTime: this.activeGhostChallenge.time, kind: this.activeGhostChallenge.kind }
          : this.activeWrGhost && this.activeWrGhost.time > 0
          ? { targetName: this.activeWrGhost.holderName, targetTime: this.activeWrGhost.time, kind: 'WR' }
          : null;
      if (ghostTarget) {
        const delta = Number((result.time - ghostTarget.targetTime).toFixed(2));
        const beat = result.time < ghostTarget.targetTime;
        result.ghostDuel = {
          kind: ghostTarget.kind,
          targetName: ghostTarget.targetName,
          targetTime: ghostTarget.targetTime,
          delta,
          beat,
        };
        if (beat) {
          this.unlockAchievement('ghost_hunter');
        }
      }

      this._captureLastRunAndSubmitWr(result, `${this.world.levelDef.code} · ${this.world.levelDef.name}`);

      // Prepare shareable Friend Challenge Card entry
      const playerName = this.storage.getSettings().playerName || '探索者';
      this.lastChallengeEntry = {
        name: playerName,
        mode: this.world.levelDef.code,
        score: result.score,
        metric: `${result.time.toFixed(1)}s`,
        rank: result.rank,
        date: GS.Social ? GS.Social.getTodayDateKey() : new Date().toISOString().slice(0, 10),
      };
      this.storage.addRivalEntry(Object.assign({ isSelf: true }, this.lastChallengeEntry));

      // Evaluate Campaign Achievements
      if (result.levelId === 1) this.unlockAchievement('sector1_clear');
      if (result.levelId === 9) this.unlockAchievement('tide_rider');
      if (result.levelId === 10) this.unlockAchievement('boss_slayer');
      if (result.levelId === 11) this.unlockAchievement('phase_walker');
      if (result.levelId === 13) this.unlockAchievement('omega_ascendant');
      if (result.levelId === 14) this.unlockAchievement('wind_surfer');
      if (result.levelId === 16) this.unlockAchievement('hyperion_breaker');
      if (result.levelId === 17) this.unlockAchievement('chrono_walker');
      if (result.levelId === 19) this.unlockAchievement('chronos_slayer');
      if (result.deaths === 0) this.unlockAchievement('flawless_run');
      if (result.rank === 'S') this.unlockAchievement('s_rank_master');
      const totalRelics = this.storage.getTotalRelics();
      if (totalRelics >= 3) this.unlockAchievement('relic_hunter');
      if (totalRelics >= GS.LEVELS.length) this.unlockAchievement('relic_all');
      const ch1Done = [1, 2, 3, 4, 5].every((id) => Boolean(this.storage.getLevelStats(id)));
      if (ch1Done) this.unlockAchievement('chapter1_clear');
      const allDone = GS.LEVELS.every((l) => Boolean(this.storage.getLevelStats(l.id)));
      if (allDone) this.unlockAchievement('all_clear');
      if (Array.isArray(result.mutators) && result.mutators.length >= 1) {
        this._recordMissionProgress('mutator_clears', 1, 'sum');
      }
      if (Array.isArray(result.mutators) && result.mutators.length >= 2 && (result.mutatorMultiplier || 1) >= 1.5) {
        this.unlockAchievement('mutator_master');
      }

      // Sync cloud save & Global Leaderboard
      const baseCampaignXp = result.rank === 'S' ? 55 : 40;
      const mutXp = Math.round(baseCampaignXp * (result.mutatorMultiplier || 1.0));
      this._grantSeasonXp(mutXp, 'campaign');
      this._contributeSquadRun('campaign', {
        rank: result.rank,
        deaths: result.deaths,
        mutatorMultiplier: result.mutatorMultiplier || 1.0,
      });
      if (this.account.isCloudLoggedIn()) {
        this.account.syncCloudSaveAsync(this.storage).catch(() => {});
      }

      this.ui.showLevelComplete(result, isNewBest, this.currentLevelIndex + 1 < GS.LEVELS.length, false);
    }

    _contributeSquadRun(mode, meta) {
      if (!GS.SquadHelper || !this.account) return;
      const sq = this.account.getMySquad ? this.account.getMySquad() : null;
      if (!sq) return;
      const pts = GS.SquadHelper.computeRunContribution(mode, meta);
      if (pts <= 0) return;
      const totalContributed = this.storage && this.storage.addSquadContribution ? this.storage.addSquadContribution(pts) : pts;
      if (totalContributed >= 300) {
        this.unlockAchievement('squad_champion');
      }
      if (this.account.contributeSquadPointsAsync) {
        this.account
          .contributeSquadPointsAsync(pts, mode)
          .then((res) => {
            if (res && res.ok && this.ui && this.ui.showToast) {
              this.ui.showToast(`🛡 已为战队 [${sq.tag}] 贡献 +${res.added || pts} 周赛积分！`);
            }
          })
          .catch(() => {});
      }
    }

    _loop(timestamp) {
      const rawDt = (timestamp - this.lastTimestamp) / 1000;
      this.lastTimestamp = timestamp;
      const dt = Math.min(GS.CONFIG.MAX_FRAME_DT, Math.max(0, rawDt));

      // Poll connected gamepads every frame (Xbox / PlayStation / Switch)
      this.input.pollGamepad();

      const charId = this.getSelectedCharacterId();
      const paintId = this.getSelectedPaintId();
      if (this.state === GS.CONFIG.STATE.MENU) {
        this._pausedFrameRendered = false;
        const modalOpen = this.ui && typeof this.ui.hasOpenModal === 'function' && this.ui.hasOpenModal();
        if (!modalOpen) {
          this.menuTime += dt;
          // Throttle menu background canvas to ~30fps on mobile to free GPU/CPU for instant UI responsiveness
          this._menuRenderAccum = (this._menuRenderAccum || 0) + dt;
          const minInterval = this.renderer && this.renderer.isMobile ? 1 / 30 : 0;
          if (this._menuRenderAccum >= minInterval) {
            this._menuRenderAccum = 0;
            this.renderer.renderMenuScene(this.menuTime, charId, paintId);
          }
        }
      } else if (this.world) {
        const isStaticPaused =
          this.state === GS.CONFIG.STATE.PAUSED &&
          !(this.mode === 'LIVE_RACE' && this.realtime) &&
          !(this.replayState && this.replayState.active);
        if (isStaticPaused && this._pausedFrameRendered) {
          this.rafId = requestAnimationFrame(this._loop);
          return;
        }
        this._pausedFrameRendered = isStaticPaused;
        // Strictly freeze ALL simulation, timers, particles & camera shake while PAUSED
        if (this.mode === 'LIVE_RACE' && this.realtime) {
          this.realtime.interpolateRemotePeers(dt);
        }
        if (this.state === GS.CONFIG.STATE.PLAYING) {
          if (this.mode === 'LIVE_RACE' && this.raceCountdown > 0) {
            this.raceCountdown = Math.max(0, this.raceCountdown - dt);
            const ceilSec = Math.ceil(this.raceCountdown);
            if (ceilSec > 0 && ceilSec < this._lastCountdownBeep) {
              this._lastCountdownBeep = ceilSec;
              this.audio.playUiClick();
              this.ui.showRaceCountdown(ceilSec);
            }
            this.racePoseTimer += dt;
            if (this.racePoseTimer >= 0.12 && this.realtime) {
              this.racePoseTimer = 0;
              this.realtime.broadcastPose(this.world);
            }
            if (this.raceCountdown <= 0) {
              this.input.clearAll();
              if (this.realtime) this.realtime.markRacingActive();
              this.audio.playFlux();
              this.ui.showRaceCountdown('GO!');
              setTimeout(() => this.ui.hideRaceCountdown(), 650);
            }
            this._updateCamera(dt);
          } else if (this.hitStopTimer > 0) {
            this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
            this._updateCamera(dt);
          } else {
            this.accumulator += dt;
            const fixedDt = GS.CONFIG.FIXED_DT;
            while (this.accumulator >= fixedDt) {
              if (!this._pendingFail) {
                const events = GS.PhysicsEngine.step(this.world, this.input, fixedDt);
                if (this.mode === 'ENDLESS' || this.mode === 'DAILY') {
                  const purgeEv = this.endless.update(this.world, fixedDt);
                  if (purgeEv) {
                    if (purgeEv.type === 'chip_draft') {
                      this._openChipDraft(purgeEv);
                      break;
                    }
                    events.push(purgeEv);
                  }
                  if ((this.world.endlessMeters || 0) >= 50) this.unlockAchievement('endless_50');
                  if ((this.world.endlessMeters || 0) >= 150) this.unlockAchievement('endless_150');
                  if (this.world.chips && this.world.chips.wave >= 5 && (this.world.endlessMeters || 0) >= 200) {
                    this.unlockAchievement('endless_overlord');
                  }
                }
                this._handlePhysicsEvents(events);
                if (this.world && this.audio) {
                  const mult = this.world.comboMultiplier || 1.0;
                  if (mult > (this._lastComboMult || 1.0) && mult >= 1.2 && this.audio.playComboTier) {
                    this.audio.playComboTier(mult);
                  }
                  this._lastComboMult = mult;
                  if (this.audio.setChronoSlow) {
                    const chronoNow = Boolean(this.world.chronoActive);
                    if (chronoNow !== Boolean(this._lastChronoActive)) {
                      this._lastChronoActive = chronoNow;
                      this.audio.setChronoSlow(chronoNow);
                      if (this.audio.playChronoShift) this.audio.playChronoShift(chronoNow);
                    }
                  }
                  if (this.audio.setMusicIntensity) {
                    const boss = this.world.boss;
                    const bossActive = Boolean(boss && boss.active && !boss.defeated);
                    const bossLow = Boolean(bossActive && boss.hp <= 1);
                    const intensity = mult >= 3.0 || bossLow ? 2 : mult >= 2.0 || bossActive ? 1 : 0;
                    this.audio.setMusicIntensity(intensity);
                  }
                }
                this.ghostSampleTimer += fixedDt;
                this._recordGhostSample(false);
                this._updateGhostPose();
                if (this.mode === 'LIVE_RACE' && this.realtime) {
                  if (this.world.hasPurgeWall && typeof this.world.endlessPurgeX === 'number') {
                    const wallSpeed = 120 + this.world.levelElapsed * 3.8;
                    this.world.endlessPurgeX += wallSpeed * fixedDt;
                    const p = this.world.player;
                    if (!p.dead && p.x + p.w * 0.5 < this.world.endlessPurgeX) {
                      p.dead = true;
                      this.particles.spawnDeath(p.x + p.w * 0.5, p.y + p.h * 0.5);
                      this.audio.playDeath();
                      this.state = GS.CONFIG.STATE.LEVEL_COMPLETE;
                      this.input.clearAll();
                      this._applyTouchControlsVisibility();
                      if (this.ui && this.ui.updateLiveEmoteBar) this.ui.updateLiveEmoteBar(false, false, 0);
                      const pct = Math.max(0, Math.min(99, Math.round(((p.x - this.world.spawn.x) / Math.max(1, this.world.portal.x - this.world.spawn.x)) * 100)));
                      const results = this.realtime.broadcastEliminated(pct, this.world.levelElapsed, this.world.score, this.world.deaths);
                      this.ui.showToast('☠ 你已被净化光墙淘汰！', 'danger');
                      this.ui.showLiveRaceResult({ time: this.world.levelElapsed, score: this.world.score, deaths: this.world.deaths, rank: '☠' }, this.realtime.getSnapshot(), results);
                      break;
                    }
                  }
                  if (this.incomingSabotage) {
                    this.incomingSabotage.timer -= fixedDt;
                    if (this.incomingSabotage.timer <= 0) {
                      this.incomingSabotage = null;
                      const p = this.world.player;
                      if (!p.dead) {
                        p.gravityDir = -p.gravityDir;
                        p.grounded = false;
                        p.vy = p.gravityDir * GS.CONFIG.FLIP_LAUNCH_SPEED;
                        p.flipFlash = 1.0;
                        this.particles.spawnGravityFlip(p.x + p.w * 0.5, p.y + p.h * 0.5, p.gravityDir, 'nova_vortex', '#e879f9');
                        this.audio.playFlip(p.gravityDir === -1);
                        this.screenFlash = 0.85;
                        this._triggerShake(6, 0.2);
                      }
                    }
                  }
                  this.racePoseTimer += fixedDt;
                  if (this.racePoseTimer >= 0.05) {
                    this.racePoseTimer = 0;
                    this.realtime.broadcastPose(this.world);
                  }
                }
              } else {
                this._deathDelayTimer -= fixedDt;
                if (this._deathDelayTimer <= 0) {
                  this._pendingFail = false;
                  if (this.mode === 'ENDLESS' || this.mode === 'DAILY') {
                    this.state = GS.CONFIG.STATE.FAILED;
                    this._applyTouchControlsVisibility();
                    const dKey = this.mode === 'DAILY' ? this.world.dailyKey : null;
                    const endRes = this.storage.recordEndlessRun(
                      this.world.score,
                      this.world.endlessMeters || 0,
                      this.world.endlessChunks || 0,
                      dKey
                    );
                    this._recordMissionProgress('endless_meters', this.world.endlessMeters || 0, 'max');
                    const endlessXp = Math.min(90, Math.floor((this.world.endlessMeters || 0) / 25) * 15);
                    if (endlessXp > 0) this._grantSeasonXp(endlessXp, 'endless');
                    this._contributeSquadRun(this.mode === 'DAILY' ? 'daily' : 'endless', {
                      meters: this.world.endlessMeters || 0,
                      chunks: this.world.endlessChunks || 0,
                    });
                    const playerName = this.storage.getSettings().playerName || '探索者';
                    this.lastChallengeEntry = {
                      name: playerName,
                      mode: dKey ? `DAILY ${dKey.slice(5)}` : 'ENDLESS',
                      score: this.world.score,
                      metric: `${this.world.endlessMeters || 0}m`,
                      rank: `${this.world.endlessChunks || 0}舱`,
                      date: GS.Social ? GS.Social.getTodayDateKey() : new Date().toISOString().slice(0, 10),
                    };
                    this.storage.addRivalEntry(Object.assign({ isSelf: true }, this.lastChallengeEntry));
                    if (this.account.isCloudLoggedIn()) {
                      this.account
                        .syncCloudSaveAsync(
                          this.storage,
                          dKey ? { dailyKey: dKey, score: this.world.score, meters: this.world.endlessMeters || 0 } : null
                        )
                        .catch(() => {});
                    }
                    this.ui.showEndlessFailed(this.world, endRes.isNewBest, endRes.stats);
                  } else if (this.storage.getSettings().instantRespawn && !(this.world.mutatorMap && this.world.mutatorMap.iron_will)) {
                    this.respawnFromCheckpoint(true);
                  } else {
                    this.state = GS.CONFIG.STATE.FAILED;
                    this._applyTouchControlsVisibility();
                    this.ui.showFailed(this.world);
                  }
                }
              }
              this.particles.update(fixedDt);
              this._updateCamera(fixedDt);
              if (this.screenFlash > 0) this.screenFlash = Math.max(0, this.screenFlash - fixedDt * 3.4);
              if (this.chromaticFlash > 0) this.chromaticFlash = Math.max(0, this.chromaticFlash - fixedDt * 6.5);
              this.accumulator -= fixedDt;
              if (this.state !== GS.CONFIG.STATE.PLAYING || this.hitStopTimer > 0) break;
            }
          }
          this.ui.updateHud(this.world);
        } else if (this.state === GS.CONFIG.STATE.LEVEL_COMPLETE || this.state === GS.CONFIG.STATE.FAILED) {
          this.particles.update(dt);
          if (this.screenFlash > 0) this.screenFlash = Math.max(0, this.screenFlash - dt * 2.5);
          if (this.chromaticFlash > 0) this.chromaticFlash = Math.max(0, this.chromaticFlash - dt * 5.0);
          if (this.replayState && this.replayState.active && this.world) {
            const rs = this.replayState;
            if (rs.playing) {
              rs.t = Math.min(rs.maxT, rs.t + dt * rs.speed);
              if (rs.t >= rs.maxT) rs.playing = false;
            }
            this.world.time += dt * rs.speed;
            const pose = this._sampleGhostAt({ samples: rs.samples }, rs.t);
            if (pose) {
              const p = this.world.player;
              const prevX = p.x;
              p.x = pose.x;
              p.y = pose.y;
              p.vx = (p.x - prevX) / Math.max(0.008, dt);
              p.facing = pose.facing;
              p.flipVisual = pose.flipVisual;
              p.gravityDir = pose.gravityDir;
              p.dead = false;
              p.runCycle += dt * rs.speed * 10;
            }
            this._updateCamera(dt);
            if (this.ui && this.ui.updateReplayBar) this.ui.updateReplayBar(rs);
          } else if (this.spectateState && this.spectateState.active && this.mode === 'LIVE_RACE' && this.realtime && this.world) {
            this.world.time += dt;
            if (this.world.hasPurgeWall && typeof this.world.endlessPurgeX === 'number') {
              const wallSpeed = 120 + this.world.levelElapsed * 3.8;
              this.world.endlessPurgeX += wallSpeed * dt;
            }
            this._updateCamera(dt);
            const sp = this.realtime.getSpectateTarget(this.spectateState.targetPeerId, this.spectateState.autoLeader);
            if (this.ui && this.ui.updateSpectateBar) {
              this.ui.updateSpectateBar(true, sp.peer, this.spectateState.autoLeader, sp.candidates.length);
            }
            if (this.ui && this.ui.updateRaceStandings) {
              this.ui.updateRaceStandings(this.realtime.getLiveStandings());
            }
            if (!this.realtime.hasActiveRemoteRacers() && !this.spectateState.notifiedAllDone) {
              this.spectateState.notifiedAllDone = true;
              this.ui.showToast('🏁 全员已完赛！点击「返回结算榜」查看最终排名');
            }
          }
        }

        const remoteRacers =
          this.mode === 'LIVE_RACE' && this.realtime ? this.realtime.getRemoteRacersForRender() : null;
        const liveFx =
          this.mode === 'LIVE_RACE' && this.realtime
            ? {
                selfEmote: this.realtime.getSelfEmoteText(),
                sabotageWarn: this.incomingSabotage,
              }
            : null;
        this.currentScale = this.renderer.renderWorld(
          this.world,
          this.camera,
          this.particles,
          this.screenFlash,
          this.chromaticFlash,
          this.ghostPose,
          this.replayState && this.replayState.active ? this.replayState.characterId : charId,
          this.replayState && this.replayState.active ? this.replayState.paintId : paintId,
          remoteRacers,
          this.wrGhostPose,
          liveFx,
          this.getSelectedTrailId(),
          this.input && this.input.getKeybinds ? this.input.getKeybinds() : null
        );
      }

      this.rafId = requestAnimationFrame(this._loop);
    }
  }

  GS.Game = Game;
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  const REALTIME_WS_URL =
    'wss://jxzctbkabhtxiyzmkfhs.supabase.co/realtime/v1/websocket?apikey=sb_publishable_82RG41itBuTypvuTY7gjzg_lWS05oh-&vsn=1.0.0';
  const PUBLIC_BASE_URL = 'https://heojj.github.io/gravity-shift/';
  const MAX_ROOM_PLAYERS = 4;
  const EMOTES = [
    { id: 'fire', key: '1', text: '🔥 冲啊!' },
    { id: 'zap', key: '2', text: '⚡ 极限!' },
    { id: 'oof', key: '3', text: '😱 翻车了' },
    { id: 'crown', key: '4', text: '👑 承让' },
  ];

  function randomRoomCode() {
    return String(1000 + Math.floor(Math.random() * 9000));
  }

  function makePeerId() {
    return 'p_' + Math.random().toString(36).slice(2, 8) + '_' + Date.now().toString(36).slice(-4);
  }

  function normalizeRoomCode(raw) {
    let s = String(raw || '').trim();
    const urlMatch = s.match(/[?&]room=(\d{4,6})/i);
    if (urlMatch) s = urlMatch[1];
    const digits = s.replace(/\D/g, '');
    if (digits.length < 4 || digits.length > 6) {
      throw new Error('请输入有效的 4 位数字房间号（如 4829）或房间邀请链接');
    }
    return digits;
  }

  function buildRoomUrl(roomCode) {
    return `${PUBLIC_BASE_URL}?room=${encodeURIComponent(roomCode)}`;
  }

  /**
   * Zero-dependency Supabase Realtime Phoenix WebSocket Race Room Manager.
   * Supports 2-4 players racing simultaneously on screen with live character models,
   * 3-2-1 synchronized countdown, smooth pose interpolation & live podium results.
   */
  class RealtimeRaceManager {
    constructor(options) {
      const opts = options || {};
      this.wsUrl = opts.wsUrl || REALTIME_WS_URL;
      this.WebSocketCtor = opts.WebSocket || (typeof WebSocket !== 'undefined' ? WebSocket : null);
      this.ws = null;
      this.refCounter = 1;
      this.heartbeatTimer = null;

      this.peerId = makePeerId();
      this.roomCode = null;
      this.topic = null;
      this.status = 'IDLE'; // 'IDLE' | 'CONNECTING' | 'LOBBY' | 'COUNTDOWN' | 'RACING' | 'FINISHED'
      this.isHost = false;
      this.levelIndex = 0;
      this.customMap = null; // optional { id, title, shareCode } for Workshop track racing
      this.raceMode = 'CLASSIC'; // 'CLASSIC' | 'PURGE_ROYALE' | 'COOP'
      this.coopStats = { sharedCrystals: 0, aidsSent: 0, switchesShared: 0 };
      this.selfProfile = null;

      // Map<peerId, { peerId, name, avatar, characterId, paintId, isHost, ready, joinedAt, pose, targetPose, finished, finishData, pct, deaths, lastSeen }>
      this.peers = new Map();
      this.raceResults = []; // sorted array of { peerId, name, characterId, time, score, deaths, rank, isSelf }
      this.listeners = {
        onStateChange: null,
        onRaceStart: null,
        onPeerEvent: null,
        onError: null,
      };
    }

    setListeners(listeners) {
      Object.assign(this.listeners, listeners || {});
    }

    _nextRef() {
      return String(this.refCounter++);
    }

    _emitState() {
      if (this.listeners.onStateChange) {
        this.listeners.onStateChange(this.getSnapshot());
      }
    }

    getSnapshot() {
      const list = Array.from(this.peers.values()).sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
      return {
        status: this.status,
        roomCode: this.roomCode,
        isHost: this.isHost,
        levelIndex: this.levelIndex,
        customMap: this.customMap ? Object.assign({}, this.customMap) : null,
        raceMode: this.raceMode || 'CLASSIC',
        coopStats: Object.assign({}, this.coopStats || { sharedCrystals: 0, aidsSent: 0, switchesShared: 0 }),
        peerId: this.peerId,
        players: list,
        results: this.raceResults.slice(),
      };
    }

    _sendRaw(obj) {
      if (!this.ws || this.ws.readyState !== 1) return false;
      try {
        this.ws.send(JSON.stringify(obj));
        return true;
      } catch (_err) {
        return false;
      }
    }

    _sendBroadcast(eventName, payload) {
      if (!this.topic) return false;
      return this._sendRaw({
        topic: this.topic,
        event: 'broadcast',
        ref: this._nextRef(),
        payload: {
          type: 'broadcast',
          event: eventName,
          payload: Object.assign({ from: this.peerId }, payload || {}),
        },
      });
    }

    _trackPresence() {
      if (!this.topic || !this.selfProfile) return;
      this._sendRaw({
        topic: this.topic,
        event: 'presence',
        ref: this._nextRef(),
        payload: {
          type: 'presence',
          event: 'track',
          payload: {
            peerId: this.peerId,
            name: this.selfProfile.name,
            avatar: this.selfProfile.avatar,
            characterId: this.selfProfile.characterId,
            paintId: this.selfProfile.paintId,
            tierIcon: this.selfProfile.tierIcon || '🥉',
            tierName: this.selfProfile.tierName || '青铜探索者',
            tierColor: this.selfProfile.tierColor || '#fb923c',
            isHost: this.isHost,
            ready: Boolean(this.selfProfile.ready),
            joinedAt: this.selfProfile.joinedAt,
            levelIndex: this.levelIndex,
            customMap: this.customMap || null,
            raceMode: this.raceMode || 'CLASSIC',
          },
        },
      });
    }

    createRoom(profile, levelIndex, customMap, raceMode) {
      const code = randomRoomCode();
      return this.joinRoom(code, profile, true, levelIndex || 0, customMap || null, raceMode || 'CLASSIC');
    }

    joinRoom(rawCode, profile, asHost, initialLevelIndex, initialCustomMap, initialRaceMode) {
      const code = asHost ? String(rawCode) : normalizeRoomCode(rawCode);
      if (!this.WebSocketCtor) {
        return Promise.reject(new Error('当前运行环境不支持 WebSocket 实时联机'));
      }

      this.leaveRoom(true);
      this.roomCode = code;
      this.topic = `realtime:gs_race_room_${code}`;
      this.isHost = Boolean(asHost);
      this.raceMode =
        initialRaceMode === 'PURGE_ROYALE' || initialRaceMode === 'COOP' ? initialRaceMode : 'CLASSIC';
      this.coopStats = { sharedCrystals: 0, aidsSent: 0, switchesShared: 0 };
      this.customMap = initialCustomMap && initialCustomMap.shareCode ? {
        id: initialCustomMap.id || null,
        title: String(initialCustomMap.title || '创意工坊赛道').slice(0, 24),
        shareCode: String(initialCustomMap.shareCode),
      } : null;
      this.levelIndex = this.customMap ? -1 : (Number(initialLevelIndex) || 0);
      this.status = 'CONNECTING';
      this.raceResults = [];
      this.selfProfile = {
        peerId: this.peerId,
        name: String((profile && profile.name) || '探索者').slice(0, 14),
        avatar: Number(profile && profile.avatar) || 0,
        characterId: (profile && profile.characterId) || 'explorer',
        paintId: (profile && profile.paintId) || 'default',
        tierIcon: (profile && profile.tierIcon) || '🥉',
        tierName: (profile && profile.tierName) || '青铜探索者',
        tierColor: (profile && profile.tierColor) || '#fb923c',
        isHost: this.isHost,
        ready: this.isHost,
        joinedAt: Date.now(),
        pct: 0,
        deaths: 0,
        finished: false,
      };
      this.peers.set(this.peerId, Object.assign({}, this.selfProfile));
      this._emitState();

      return new Promise((resolve, reject) => {
        let settled = false;
        const joinRef = this._nextRef();
        const ws = new this.WebSocketCtor(this.wsUrl);
        this.ws = ws;

        const timeout = setTimeout(() => {
          if (!settled) {
            settled = true;
            this.leaveRoom(true);
            reject(new Error('连接实时竞速服务器超时，请检查网络后重试'));
          }
        }, 7000);

        ws.addEventListener('open', () => {
          this._sendRaw({
            topic: this.topic,
            event: 'phx_join',
            ref: joinRef,
            payload: {
              config: {
                broadcast: { self: false, ack: false },
                presence: { key: this.peerId },
              },
            },
          });
          this._startHeartbeat();
        });

        ws.addEventListener('message', (ev) => {
          let msg;
          try {
            msg = JSON.parse(ev.data);
          } catch (_e) {
            return;
          }

          if (msg.event === 'phx_reply' && msg.ref === joinRef) {
            clearTimeout(timeout);
            if (msg.payload && msg.payload.status === 'ok') {
              this.status = 'LOBBY';
              this._trackPresence();
              this._sendBroadcast('hello', {
                profile: this.selfProfile,
                levelIndex: this.levelIndex,
                customMap: this.customMap || null,
                raceMode: this.raceMode,
              });
              this._emitState();
              if (!settled) {
                settled = true;
                resolve(this.getSnapshot());
              }
            } else {
              this.leaveRoom(true);
              if (!settled) {
                settled = true;
                reject(new Error('加入房间失败，请稍后重试'));
              }
            }
            return;
          }

          this._handleSocketMessage(msg);
        });

        ws.addEventListener('error', () => {
          clearTimeout(timeout);
          if (!settled) {
            settled = true;
            this.leaveRoom(true);
            reject(new Error('实时联机通道连接失败'));
          } else if (this.listeners.onError) {
            this.listeners.onError('实时联机连接中断');
          }
        });

        ws.addEventListener('close', () => {
          clearTimeout(timeout);
          if (this.ws === ws && this.status !== 'IDLE') {
            this._stopHeartbeat();
            this.ws = null;
          }
        });
      });
    }

    _startHeartbeat() {
      this._stopHeartbeat();
      this.heartbeatTimer = setInterval(() => {
        this._sendRaw({
          topic: 'phoenix',
          event: 'heartbeat',
          payload: {},
          ref: this._nextRef(),
        });
      }, 20000);
    }

    _stopHeartbeat() {
      if (this.heartbeatTimer) {
        clearInterval(this.heartbeatTimer);
        this.heartbeatTimer = null;
      }
    }

    _handleSocketMessage(msg) {
      if (!msg || !msg.event) return;

      if (msg.event === 'presence_state') {
        this._applyPresenceState(msg.payload || {});
        return;
      }

      if (msg.event === 'presence_diff') {
        this._applyPresenceDiff(msg.payload || {});
        return;
      }

      if (msg.event === 'broadcast' && msg.payload) {
        const evName = msg.payload.event;
        const data = msg.payload.payload || {};
        this._handleBroadcast(evName, data);
      }
    }

    _upsertPeer(meta) {
      if (!meta || !meta.peerId) return;
      if (meta.peerId === this.peerId) return;
      if (!this.peers.has(meta.peerId) && this.peers.size >= MAX_ROOM_PLAYERS) return;
      const existing = this.peers.get(meta.peerId) || {};
      this.peers.set(
        meta.peerId,
        Object.assign(
          {
            pct: 0,
            deaths: 0,
            finished: false,
            pose: null,
            targetPose: null,
          },
          existing,
          {
            peerId: meta.peerId,
            name: String(meta.name || existing.name || '探索者').slice(0, 14),
            avatar: Number(meta.avatar ?? existing.avatar ?? 0),
            characterId: meta.characterId || existing.characterId || 'explorer',
            paintId: meta.paintId || existing.paintId || 'default',
            tierIcon: meta.tierIcon || existing.tierIcon || '🥉',
            tierName: meta.tierName || existing.tierName || '青铜探索者',
            tierColor: meta.tierColor || existing.tierColor || '#fb923c',
            isHost: Boolean(meta.isHost),
            ready: Boolean(meta.ready),
            joinedAt: Number(meta.joinedAt || existing.joinedAt || Date.now()),
            lastSeen: Date.now(),
          }
        )
      );
      if (meta.isHost && !this.isHost) {
        if (typeof meta.levelIndex === 'number') this.levelIndex = meta.levelIndex;
        if (meta.customMap && meta.customMap.shareCode) this.customMap = meta.customMap;
        else if (typeof meta.levelIndex === 'number' && meta.levelIndex >= 0) this.customMap = null;
        if (meta.raceMode === 'PURGE_ROYALE' || meta.raceMode === 'COOP' || meta.raceMode === 'CLASSIC') this.raceMode = meta.raceMode;
      }
    }

    _applyPresenceState(stateObj) {
      for (const key of Object.keys(stateObj)) {
        const entry = stateObj[key];
        const metas = entry && Array.isArray(entry.metas) ? entry.metas : [];
        if (metas.length > 0) this._upsertPeer(metas[metas.length - 1]);
      }
      this._reconcileHost();
      this._emitState();
    }

    _applyPresenceDiff(diff) {
      const joins = diff.joins || {};
      for (const key of Object.keys(joins)) {
        const metas = joins[key] && Array.isArray(joins[key].metas) ? joins[key].metas : [];
        if (metas.length > 0) this._upsertPeer(metas[metas.length - 1]);
      }
      const leaves = diff.leaves || {};
      for (const key of Object.keys(leaves)) {
        // Ignore presence metadata update diffs where the same peer re-tracks in joins
        if (key !== this.peerId && !joins[key]) {
          this.peers.delete(key);
        }
      }
      this._reconcileHost();
      this._emitState();
    }

    _reconcileHost() {
      const list = Array.from(this.peers.values()).sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
      if (!list.length) return;
      const anyHost = list.some((p) => p.isHost);
      if (!anyHost) {
        list[0].isHost = true;
        if (list[0].peerId === this.peerId) {
          this.isHost = true;
          if (this.selfProfile) this.selfProfile.isHost = true;
          this._trackPresence();
        }
      }
    }

    _handleBroadcast(evName, data) {
      const from = data.from;
      if (from === this.peerId) return;

      if (evName === 'hello' && data.profile) {
        this._upsertPeer(data.profile);
        if (this.isHost) {
          this._sendBroadcast('room_sync', {
            levelIndex: this.levelIndex,
            customMap: this.customMap || null,
            raceMode: this.raceMode,
            profile: this.selfProfile,
          });
        }
        this._emitState();
      } else if (evName === 'room_sync') {
        if (data.profile) this._upsertPeer(data.profile);
        if (!this.isHost) {
          if (typeof data.levelIndex === 'number') this.levelIndex = data.levelIndex;
          this.customMap = data.customMap && data.customMap.shareCode ? data.customMap : null;
          if (data.raceMode === 'PURGE_ROYALE' || data.raceMode === 'COOP' || data.raceMode === 'CLASSIC') this.raceMode = data.raceMode;
        }
        this._emitState();
      } else if (evName === 'ready_toggle') {
        const peer = this.peers.get(from);
        if (peer) {
          peer.ready = Boolean(data.ready);
          this._emitState();
        }
      } else if (evName === 'mode_change') {
        if (data.raceMode === 'PURGE_ROYALE' || data.raceMode === 'COOP' || data.raceMode === 'CLASSIC') {
          this.raceMode = data.raceMode;
          this._emitState();
        }
      } else if (evName === 'level_change') {
        if (typeof data.levelIndex === 'number') {
          this.levelIndex = data.levelIndex;
        }
        this.customMap = data.customMap && data.customMap.shareCode ? data.customMap : null;
        this._emitState();
      } else if (evName === 'race_start') {
        this.levelIndex = typeof data.levelIndex === 'number' ? data.levelIndex : 0;
        this.customMap = data.customMap && data.customMap.shareCode ? data.customMap : null;
        if (data.raceMode === 'PURGE_ROYALE' || data.raceMode === 'COOP' || data.raceMode === 'CLASSIC') this.raceMode = data.raceMode;
        if (Array.isArray(data.roster)) {
          for (const pl of data.roster) this._upsertPeer(pl);
        }
        this._prepareRaceState();
        if (this.listeners.onRaceStart) {
          this.listeners.onRaceStart({
            levelIndex: this.levelIndex,
            customMap: this.customMap,
            raceMode: this.raceMode,
            countdownSec: Number(data.countdownSec) || 3,
          });
        }
      } else if (evName === 'emote') {
        const peer = this.peers.get(from);
        if (peer && data.text) {
          peer.emote = { text: String(data.text).slice(0, 14), expiresAt: Date.now() + 2600 };
        }
      } else if (evName === 'sabotage_pulse') {
        if (this.listeners.onPeerEvent) {
          this.listeners.onPeerEvent({
            kind: 'sabotage_pulse',
            fromName: String(data.fromName || '对手').slice(0, 14),
          });
        }
      } else if (evName === 'coop_aid') {
        this.coopStats.aidsSent = (this.coopStats.aidsSent || 0) + 1;
        if (this.listeners.onPeerEvent) {
          this.listeners.onPeerEvent({
            kind: 'coop_aid',
            fromName: String(data.fromName || '队友').slice(0, 14),
          });
        }
      } else if (evName === 'coop_switch') {
        this.coopStats.switchesShared = (this.coopStats.switchesShared || 0) + 1;
        if (this.listeners.onPeerEvent) {
          this.listeners.onPeerEvent({
            kind: 'coop_switch',
            fromName: String(data.fromName || '队友').slice(0, 14),
            targetGateId: String(data.targetGateId || ''),
            duration: Number(data.duration) || 0,
          });
        }
      } else if (evName === 'coop_crystal') {
        this.coopStats.sharedCrystals = (this.coopStats.sharedCrystals || 0) + 1;
        if (this.listeners.onPeerEvent) {
          this.listeners.onPeerEvent({
            kind: 'coop_crystal',
            fromName: String(data.fromName || '队友').slice(0, 14),
            sharedCrystals: this.coopStats.sharedCrystals,
          });
        }
      } else if (evName === 'race_eliminated') {
        const peer = this.peers.get(from);
        if (peer) {
          peer.eliminated = true;
          peer.finished = true;
          peer.pct = Math.max(0, Math.min(99, Number(data.pct) || peer.pct || 0));
          peer.finishData = {
            peerId: from,
            name: peer.name,
            characterId: peer.characterId,
            time: Number(data.surviveTime) || 0,
            score: Number(data.score) || 0,
            deaths: Number(data.deaths) || 0,
            pct: peer.pct,
            rank: '☠',
            eliminated: true,
            isSelf: false,
          };
          this._upsertRaceResult(peer.finishData);
          this._emitState();
        }
      } else if (evName === 'pose') {
        let peer = this.peers.get(from);
        if (!peer && from) {
          this._upsertPeer({
            peerId: from,
            name: data.n || '探索者',
            characterId: data.ch || 'explorer',
            paintId: data.pt || 'default',
          });
          peer = this.peers.get(from);
        }
        if (peer) {
          if (data.n) peer.name = String(data.n).slice(0, 14);
          if (data.ch) peer.characterId = data.ch;
          if (data.pt) peer.paintId = data.pt;
          const nextPose = {
            x: Number(data.x) || 0,
            y: Number(data.y) || 0,
            vx: Number(data.vx) || 0,
            vy: Number(data.vy) || 0,
            facing: data.f === -1 ? -1 : 1,
            gravityDir: data.g === -1 ? -1 : 1,
            flipVisual: typeof data.fv === 'number' ? data.fv : (data.g === -1 ? -1 : 1),
            grounded: Boolean(data.gr),
            dead: Boolean(data.dd),
            runCycle: Number(data.rc) || 0,
          };
          if (!peer.pose) {
            peer.pose = Object.assign({}, nextPose);
          }
          peer.targetPose = nextPose;
          peer.pct = Math.max(0, Math.min(100, Number(data.pct) || 0));
          peer.deaths = Number(data.d) || 0;
          peer.lastSeen = Date.now();
        }
      } else if (evName === 'peer_fx') {
        if (this.listeners.onPeerEvent) {
          this.listeners.onPeerEvent(data);
        }
      } else if (evName === 'race_finish') {
        const peer = this.peers.get(from);
        if (peer) {
          peer.finished = true;
          peer.pct = 100;
          peer.deaths = Number(data.deaths) || 0;
          peer.finishData = {
            peerId: from,
            name: peer.name,
            characterId: peer.characterId,
            time: Number(data.time) || 0,
            score: Number(data.score) || 0,
            deaths: Number(data.deaths) || 0,
            rank: data.rank || 'B',
            isSelf: false,
          };
          this._upsertRaceResult(peer.finishData);
          this._emitState();
        }
      } else if (evName === 'back_to_lobby') {
        this.status = 'LOBBY';
        this.raceResults = [];
        for (const peer of this.peers.values()) {
          peer.finished = false;
          peer.finishData = null;
          peer.pct = 0;
          peer.pose = null;
          peer.targetPose = null;
        }
        this._emitState();
      }
    }

    _prepareRaceState() {
      this.status = 'COUNTDOWN';
      this.raceResults = [];
      this.coopStats = { sharedCrystals: 0, aidsSent: 0, switchesShared: 0 };
      for (const peer of this.peers.values()) {
        peer.finished = false;
        peer.eliminated = false;
        peer.finishData = null;
        peer.pct = 0;
        peer.deaths = 0;
        peer.pose = null;
        peer.targetPose = null;
      }
      this._emitState();
    }

    _upsertRaceResult(entry) {
      const idx = this.raceResults.findIndex((r) => r.peerId === entry.peerId);
      if (idx >= 0) this.raceResults[idx] = entry;
      else this.raceResults.push(entry);
      this.raceResults.sort((a, b) => {
        const aElim = Boolean(a.eliminated);
        const bElim = Boolean(b.eliminated);
        if (aElim !== bElim) return aElim ? 1 : -1;
        if (!aElim) return a.time - b.time || b.score - a.score;
        return (b.pct || 0) - (a.pct || 0) || b.time - a.time;
      });
    }

    setRaceMode(mode) {
      if (!this.isHost) return;
      this.raceMode = mode === 'PURGE_ROYALE' || mode === 'COOP' ? mode : 'CLASSIC';
      this._trackPresence();
      this._sendBroadcast('mode_change', { raceMode: this.raceMode });
      this._emitState();
    }

    sendEmote(emoteId) {
      if (this.status === 'IDLE') return null;
      const found = EMOTES.find((e) => e.id === emoteId || e.key === String(emoteId)) || EMOTES[0];
      const selfPeer = this.peers.get(this.peerId);
      if (selfPeer) {
        selfPeer.emote = { text: found.text, expiresAt: Date.now() + 2600 };
      }
      this._sendBroadcast('emote', { id: found.id, text: found.text });
      return found.text;
    }

    getSelfEmoteText() {
      const selfPeer = this.peers.get(this.peerId);
      if (selfPeer && selfPeer.emote && selfPeer.emote.expiresAt > Date.now()) {
        return selfPeer.emote.text;
      }
      return '';
    }

    sendSabotagePulse() {
      if (this.status !== 'RACING') return false;
      return this._sendBroadcast('sabotage_pulse', {
        fromName: this.selfProfile ? this.selfProfile.name : '对手',
      });
    }

    sendCoopAid() {
      if (this.status !== 'RACING') return false;
      this.coopStats.aidsSent = (this.coopStats.aidsSent || 0) + 1;
      return this._sendBroadcast('coop_aid', {
        fromName: this.selfProfile ? this.selfProfile.name : '队友',
      });
    }

    sendCoopSwitch(targetGateId, duration) {
      if (this.status !== 'RACING' || !targetGateId) return false;
      this.coopStats.switchesShared = (this.coopStats.switchesShared || 0) + 1;
      return this._sendBroadcast('coop_switch', {
        fromName: this.selfProfile ? this.selfProfile.name : '队友',
        targetGateId: String(targetGateId),
        duration: Number(duration) || 0,
      });
    }

    sendCoopCrystal() {
      if (this.status !== 'RACING') return false;
      this.coopStats.sharedCrystals = (this.coopStats.sharedCrystals || 0) + 1;
      return this._sendBroadcast('coop_crystal', {
        fromName: this.selfProfile ? this.selfProfile.name : '队友',
      });
    }

    broadcastEliminated(pct, surviveTime, score, deaths) {
      this.status = 'FINISHED';
      const selfPeer = this.peers.get(this.peerId);
      const entry = {
        peerId: this.peerId,
        name: this.selfProfile ? this.selfProfile.name : '探索者',
        characterId: this.selfProfile ? this.selfProfile.characterId : 'explorer',
        time: Number((surviveTime || 0).toFixed(2)),
        score: score || 0,
        deaths: deaths || 0,
        pct: Math.max(0, Math.min(99, Math.round(pct || 0))),
        rank: '☠',
        eliminated: true,
        isSelf: true,
      };
      if (selfPeer) {
        selfPeer.finished = true;
        selfPeer.eliminated = true;
        selfPeer.pct = entry.pct;
        selfPeer.finishData = entry;
      }
      this._upsertRaceResult(entry);
      this._sendBroadcast('race_eliminated', {
        pct: entry.pct,
        surviveTime: entry.time,
        score: entry.score,
        deaths: entry.deaths,
      });
      this._emitState();
      return this.raceResults.slice();
    }

    setLevelIndex(idx) {
      if (!this.isHost) return;
      this.levelIndex = Math.max(0, Number(idx) || 0);
      this.customMap = null;
      this._trackPresence();
      this._sendBroadcast('level_change', { levelIndex: this.levelIndex, customMap: null });
      this._emitState();
    }

    setCustomMap(customMap) {
      if (!this.isHost || !customMap || !customMap.shareCode) return;
      this.levelIndex = -1;
      this.customMap = {
        id: customMap.id || null,
        title: String(customMap.title || '创意工坊赛道').slice(0, 24),
        shareCode: String(customMap.shareCode),
      };
      this._trackPresence();
      this._sendBroadcast('level_change', { levelIndex: -1, customMap: this.customMap });
      this._emitState();
    }

    toggleReady() {
      if (!this.selfProfile) return false;
      this.selfProfile.ready = !this.selfProfile.ready;
      const selfPeer = this.peers.get(this.peerId);
      if (selfPeer) selfPeer.ready = this.selfProfile.ready;
      this._trackPresence();
      this._sendBroadcast('ready_toggle', { ready: this.selfProfile.ready });
      this._emitState();
      return this.selfProfile.ready;
    }

    updateSelfCosmetics(characterId, paintId) {
      if (!this.selfProfile) return;
      this.selfProfile.characterId = characterId || 'explorer';
      this.selfProfile.paintId = paintId || 'default';
      const selfPeer = this.peers.get(this.peerId);
      if (selfPeer) {
        selfPeer.characterId = this.selfProfile.characterId;
        selfPeer.paintId = this.selfProfile.paintId;
      }
      this._trackPresence();
      this._emitState();
    }

    startRace() {
      if (!this.isHost || this.status === 'IDLE') return false;
      this._prepareRaceState();
      const roster = Array.from(this.peers.values()).map((p) => ({
        peerId: p.peerId,
        name: p.name,
        avatar: p.avatar,
        characterId: p.characterId,
        paintId: p.paintId,
        isHost: p.isHost,
        ready: p.ready,
        joinedAt: p.joinedAt,
      }));
      this._sendBroadcast('race_start', {
        levelIndex: this.levelIndex,
        customMap: this.customMap || null,
        raceMode: this.raceMode,
        countdownSec: 3,
        roster,
      });
      if (this.listeners.onRaceStart) {
        this.listeners.onRaceStart({
          levelIndex: this.levelIndex,
          customMap: this.customMap || null,
          raceMode: this.raceMode,
          countdownSec: 3,
        });
      }
      return true;
    }

    markRacingActive() {
      if (this.status === 'COUNTDOWN') {
        this.status = 'RACING';
        this._emitState();
      }
    }

    returnToLobby() {
      this.status = 'LOBBY';
      this.raceResults = [];
      for (const peer of this.peers.values()) {
        peer.finished = false;
        peer.finishData = null;
        peer.pct = 0;
        peer.pose = null;
        peer.targetPose = null;
      }
      if (this.isHost) {
        this._sendBroadcast('back_to_lobby', {});
      }
      this._emitState();
    }

    broadcastPose(world) {
      if (!world || (this.status !== 'RACING' && this.status !== 'COUNTDOWN')) return;
      const p = world.player;
      const startX = world.spawn.x;
      const endX = world.portal.x;
      const pct = Math.max(0, Math.min(100, Math.round(((p.x - startX) / Math.max(1, endX - startX)) * 100)));
      const selfPeer = this.peers.get(this.peerId);
      if (selfPeer) {
        selfPeer.pct = pct;
        selfPeer.deaths = world.deaths;
      }
      this._sendBroadcast('pose', {
        n: this.selfProfile ? this.selfProfile.name : '探索者',
        ch: this.selfProfile ? this.selfProfile.characterId : 'explorer',
        pt: this.selfProfile ? this.selfProfile.paintId : 'default',
        x: Math.round(p.x),
        y: Math.round(p.y),
        vx: Math.round(p.vx),
        vy: Math.round(p.vy),
        f: p.facing,
        g: p.gravityDir,
        fv: Number(p.flipVisual.toFixed(2)),
        gr: p.grounded ? 1 : 0,
        dd: p.dead ? 1 : 0,
        rc: Number((p.runCycle || 0).toFixed(2)),
        pct,
        d: world.deaths,
      });
    }

    broadcastPeerFx(kind, x, y, gravityDir) {
      if (this.status !== 'RACING') return;
      this._sendBroadcast('peer_fx', { kind, x: Math.round(x), y: Math.round(y), g: gravityDir || 1 });
    }

    broadcastFinish(result) {
      this.status = 'FINISHED';
      const selfPeer = this.peers.get(this.peerId);
      const entry = {
        peerId: this.peerId,
        name: this.selfProfile ? this.selfProfile.name : '探索者',
        characterId: this.selfProfile ? this.selfProfile.characterId : 'explorer',
        time: Number(result.time.toFixed(2)),
        score: result.score,
        deaths: result.deaths,
        rank: result.rank,
        isSelf: true,
      };
      if (selfPeer) {
        selfPeer.finished = true;
        selfPeer.pct = 100;
        selfPeer.finishData = entry;
      }
      this._upsertRaceResult(entry);
      this._sendBroadcast('race_finish', {
        time: entry.time,
        score: entry.score,
        deaths: entry.deaths,
        rank: entry.rank,
      });
      this._emitState();
      return this.raceResults.slice();
    }

    /**
     * Smoothly interpolate remote racers at 60 FPS between 20 Hz network pose packets.
     */
    interpolateRemotePeers(dt) {
      const alpha = Math.min(1, dt * 15);
      for (const peer of this.peers.values()) {
        if (peer.peerId === this.peerId || !peer.pose || !peer.targetPose) continue;
        const cur = peer.pose;
        const tgt = peer.targetPose;
        const dx = tgt.x - cur.x;
        const dy = tgt.y - cur.y;
        // Snap if respawned / warped far away
        if (dx * dx + dy * dy > 220 * 220) {
          cur.x = tgt.x;
          cur.y = tgt.y;
        } else {
          cur.x += dx * alpha;
          cur.y += dy * alpha;
        }
        cur.vx = tgt.vx;
        cur.vy = tgt.vy;
        cur.facing = tgt.facing;
        cur.gravityDir = tgt.gravityDir;
        cur.flipVisual += (tgt.flipVisual - cur.flipVisual) * Math.min(1, dt * 18);
        cur.grounded = tgt.grounded;
        cur.dead = tgt.dead;
        cur.runCycle = tgt.runCycle;
      }
    }

    getRemoteRacersForRender() {
      const out = [];
      const now = Date.now();
      for (const peer of this.peers.values()) {
        if (peer.peerId === this.peerId || !peer.pose || peer.pose.dead) continue;
        const emoteText = peer.emote && peer.emote.expiresAt > now ? peer.emote.text : '';
        out.push({
          peerId: peer.peerId,
          name: peer.name,
          characterId: peer.characterId,
          paintId: peer.paintId,
          tierIcon: peer.tierIcon || '',
          tierColor: peer.tierColor || '#38bdf8',
          emoteText,
          eliminated: Boolean(peer.eliminated),
          pct: peer.pct || 0,
          finished: Boolean(peer.finished),
          x: peer.pose.x,
          y: peer.pose.y,
          w: GS.CONFIG.PLAYER_W,
          h: GS.CONFIG.PLAYER_H,
          vx: peer.pose.vx,
          vy: peer.pose.vy,
          facing: peer.pose.facing,
          gravityDir: peer.pose.gravityDir,
          flipVisual: peer.pose.flipVisual,
          flipFlash: 0,
          airFlipsLeft: 1,
          grounded: peer.pose.grounded,
          runCycle: peer.pose.runCycle,
        });
      }
      return out;
    }

    getLiveStandings() {
      const list = Array.from(this.peers.values()).map((p) => ({
        peerId: p.peerId,
        name: p.name,
        characterId: p.characterId,
        isSelf: p.peerId === this.peerId,
        finished: Boolean(p.finished),
        time: p.finishData ? p.finishData.time : null,
        pct: p.finished ? 100 : p.pct || 0,
      }));
      list.sort((a, b) => {
        if (a.finished && b.finished) return (a.time || 9999) - (b.time || 9999);
        if (a.finished !== b.finished) return a.finished ? -1 : 1;
        return b.pct - a.pct;
      });
      return list;
    }

    /**
     * Return remote peers ordered for Live Spectate:
     * active racing peers first (sorted by highest progress %), then finished/eliminated peers.
     */
    getSpectateCandidates() {
      const peers = [];
      for (const p of this.peers.values()) {
        if (p.peerId === this.peerId) continue;
        peers.push(p);
      }
      peers.sort((a, b) => {
        const aActive = !a.finished && !a.eliminated;
        const bActive = !b.finished && !b.eliminated;
        if (aActive !== bActive) return aActive ? -1 : 1;
        return (b.pct || 0) - (a.pct || 0);
      });
      return peers;
    }

    hasActiveRemoteRacers() {
      for (const p of this.peers.values()) {
        if (p.peerId !== this.peerId && !p.finished && !p.eliminated) return true;
      }
      return false;
    }

    getSpectateTarget(preferredPeerId, autoLeader) {
      const candidates = this.getSpectateCandidates();
      if (!candidates.length) return { peer: null, pose: null, candidates: [] };
      let chosen = null;
      if (!autoLeader && preferredPeerId) {
        const match = candidates.find((p) => p.peerId === preferredPeerId && p.pose);
        if (match && (!match.finished || !this.hasActiveRemoteRacers())) {
          chosen = match;
        }
      }
      if (!chosen) {
        chosen = candidates.find((p) => p.pose) || candidates[0];
      }
      return {
        peer: chosen,
        pose: chosen && chosen.pose ? chosen.pose : null,
        candidates,
      };
    }

    isActiveInRoom() {
      return this.status !== 'IDLE';
    }

    leaveRoom(silent) {
      this._stopHeartbeat();
      if (this.ws) {
        try {
          if (this.ws.readyState === 1 && this.topic) {
            this._sendRaw({ topic: this.topic, event: 'phx_leave', payload: {}, ref: this._nextRef() });
          }
          this.ws.close();
        } catch (_err) {
          // ignore
        }
        this.ws = null;
      }
      this.roomCode = null;
      this.topic = null;
      this.isHost = false;
      this.customMap = null;
      this.status = 'IDLE';
      this.peers.clear();
      this.raceResults = [];
      if (!silent) this._emitState();
    }
  }

  /**
   * Lightweight global broadcast subscriber on Supabase Realtime (`realtime:gs_global_broadcast`)
   * so new announcements, version pushes, and workshop launches appear on Main Menu in real time.
   */
  class LivePushSubscriber {
    constructor(options) {
      const opts = options || {};
      this.wsUrl = opts.wsUrl || REALTIME_WS_URL;
      this.WebSocketCtor = opts.WebSocket || (typeof WebSocket !== 'undefined' ? WebSocket : null);
      this.topic = 'realtime:gs_global_broadcast';
      this.ws = null;
      this.refCounter = 1;
      this.heartbeatTimer = null;
      this.reconnectTimer = null;
      this.stopped = false;
      this.onPush = opts.onPush || null;
    }

    _nextRef() {
      return String(this.refCounter++);
    }

    _sendRaw(obj) {
      if (!this.ws || this.ws.readyState !== 1) return false;
      try {
        this.ws.send(JSON.stringify(obj));
        return true;
      } catch (_err) {
        return false;
      }
    }

    start() {
      if (!this.WebSocketCtor || this.ws) return;
      this.stopped = false;
      try {
        const ws = new this.WebSocketCtor(this.wsUrl);
        this.ws = ws;
        ws.addEventListener('open', () => {
          this._sendRaw({
            topic: this.topic,
            event: 'phx_join',
            ref: this._nextRef(),
            payload: {
              config: {
                broadcast: { self: false, ack: false },
              },
            },
          });
          this._startHeartbeat();
        });
        ws.addEventListener('message', (ev) => {
          let msg;
          try {
            msg = JSON.parse(ev.data);
          } catch (_e) {
            return;
          }
          if (msg && msg.event === 'broadcast' && msg.payload && this.onPush) {
            this.onPush(msg.payload.event, msg.payload.payload || {});
          }
        });
        ws.addEventListener('close', () => {
          this._stopHeartbeat();
          if (this.ws === ws) this.ws = null;
          if (!this.stopped) this._scheduleReconnect();
        });
        ws.addEventListener('error', () => {
          // close event will handle reconnect
        });
      } catch (_err) {
        this._scheduleReconnect();
      }
    }

    _startHeartbeat() {
      this._stopHeartbeat();
      if (typeof setInterval !== 'function') return;
      this.heartbeatTimer = setInterval(() => {
        this._sendRaw({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: this._nextRef() });
      }, 22000);
    }

    _stopHeartbeat() {
      if (this.heartbeatTimer) {
        if (typeof clearInterval === 'function') clearInterval(this.heartbeatTimer);
        this.heartbeatTimer = null;
      }
    }

    _scheduleReconnect() {
      if (this.reconnectTimer || this.stopped || typeof setTimeout !== 'function') return;
      this.reconnectTimer = setTimeout(() => {
        this.reconnectTimer = null;
        if (!this.stopped) this.start();
      }, 8000);
    }

    stop() {
      this.stopped = true;
      this._stopHeartbeat();
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
      }
      if (this.ws) {
        try {
          this.ws.close();
        } catch (_e) {
          // ignore
        }
        this.ws = null;
      }
    }
  }

  GS.RealtimeRaceManager = RealtimeRaceManager;
  GS.LivePushSubscriber = LivePushSubscriber;
  GS.RealtimeCodec = {
    normalizeRoomCode,
    buildRoomUrl,
    MAX_ROOM_PLAYERS,
    REALTIME_WS_URL,
    EMOTES,
  };
})(typeof window !== 'undefined' ? window : globalThis);

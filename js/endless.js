(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  const ROWS = 15;
  const CHUNK_COLS = 18;

  function makeEmptyChunkGrid() {
    const g = [];
    for (let r = 0; r < ROWS; r++) {
      g.push(new Array(CHUNK_COLS).fill('.'));
    }
    // Standard floor (row 13-14) & ceiling (row 0-1)
    for (let c = 0; c < CHUNK_COLS; c++) {
      g[0][c] = '#';
      g[1][c] = '#';
      g[13][c] = '#';
      g[14][c] = '#';
    }
    return g;
  }

  function fill(g, c1, r1, c2, r2, ch) {
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        g[r][c] = ch;
      }
    }
  }

  // 8 handcrafted, guaranteed-passable chunks (cols 0..1 and 16..17 are always safe entry/exit decks)
  const CHUNK_TEMPLATES = [
    function chunkCeilingAbyss() {
      const g = makeEmptyChunkGrid();
      fill(g, 4, 13, 13, 14, '.'); // bottom abyss -> flip to ceiling
      return {
        grid: g,
        crystals: [{ x: 6, y: 2.5 }, { x: 9, y: 2.5 }, { x: 12, y: 2.5 }],
        lasers: [],
        drones: [],
        crumblePlatforms: [],
        fluxRings: [{ x: 14, y: 7.5, boostX: 300 }],
        boostPads: [],
        gravityZones: [],
        wormholes: [],
      };
    },
    function chunkAlternatingLasers() {
      const g = makeEmptyChunkGrid();
      fill(g, 4, 13, 7, 13, '.');
      fill(g, 10, 1, 13, 1, '.');
      return {
        grid: g,
        crystals: [{ x: 5.5, y: 2.6 }, { x: 11.5, y: 11.5 }],
        lasers: [
          { x: 4.1, y: 13.35, w: 3.8, h: 0.35, period: 0 },
          { x: 10.1, y: 1.3, w: 3.8, h: 0.35, period: 0 },
        ],
        drones: [],
        crumblePlatforms: [],
        fluxRings: [],
        boostPads: [],
        gravityZones: [],
        wormholes: [],
      };
    },
    function chunkCrumbleBridge() {
      const g = makeEmptyChunkGrid();
      fill(g, 3, 13, 14, 13, '.');
      return {
        grid: g,
        crystals: [{ x: 5.2, y: 9.5 }, { x: 9.2, y: 8.5 }, { x: 13.2, y: 9.5 }],
        lasers: [{ x: 3.1, y: 13.35, w: 11.8, h: 0.35, period: 0 }],
        drones: [],
        crumblePlatforms: [
          { x: 4, y: 11, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
          { x: 8, y: 10, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
          { x: 12, y: 11, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
        ],
        fluxRings: [],
        boostPads: [],
        gravityZones: [],
        wormholes: [],
      };
    },
    function chunkLowGLasers() {
      const g = makeEmptyChunkGrid();
      fill(g, 4, 13, 13, 13, '.');
      return {
        grid: g,
        crystals: [{ x: 6, y: 8.5 }, { x: 9.5, y: 5.5 }, { x: 13, y: 8.5 }],
        lasers: [
          { x: 4.1, y: 13.35, w: 9.8, h: 0.35, period: 0 },
          { x: 7.35, y: 2, w: 0.3, h: 7, period: 2.5, onDuration: 1.0, phase: 0 },
          { x: 11.35, y: 6, w: 0.3, h: 7, period: 2.5, onDuration: 1.0, phase: 1.2 },
        ],
        drones: [],
        crumblePlatforms: [],
        fluxRings: [],
        boostPads: [],
        gravityZones: [{ x: 4, y: 2, w: 10, h: 11, mode: 'lowg' }],
        wormholes: [],
      };
    },
    function chunkFluxChasm() {
      const g = makeEmptyChunkGrid();
      fill(g, 4, 13, 13, 14, '.');
      fill(g, 4, 0, 13, 1, '.');
      fill(g, 8, 8, 10, 8, '#');
      return {
        grid: g,
        crystals: [{ x: 6, y: 6.5 }, { x: 9, y: 6.5 }, { x: 12, y: 6.5 }],
        lasers: [],
        drones: [],
        crumblePlatforms: [],
        fluxRings: [
          { x: 5.5, y: 8.5, boostX: 300 },
          { x: 12.5, y: 8.5, boostX: 300 },
        ],
        boostPads: [],
        gravityZones: [],
        wormholes: [],
      };
    },
    function chunkBaffleWeave() {
      const g = makeEmptyChunkGrid();
      fill(g, 5, 2, 6, 8, '#');
      fill(g, 11, 7, 12, 12, '#');
      return {
        grid: g,
        crystals: [{ x: 5.5, y: 11.5 }, { x: 8.5, y: 6.5 }, { x: 11.5, y: 3 }],
        lasers: [],
        drones: [{ x: 8.2, y: 3.5, endX: 8.2, endY: 10.5, w: 0.75, h: 0.75, speed: 1.5, phase: 0 }],
        crumblePlatforms: [],
        fluxRings: [],
        boostPads: [],
        gravityZones: [],
        wormholes: [],
      };
    },
    function chunkBoostVault() {
      const g = makeEmptyChunkGrid();
      fill(g, 8, 8, 9, 12, '#');
      fill(g, 10, 13, 14, 13, '.');
      return {
        grid: g,
        crystals: [{ x: 6, y: 7 }, { x: 8.5, y: 4.5 }, { x: 12, y: 5 }],
        lasers: [{ x: 10.1, y: 13.35, w: 4.8, h: 0.35, period: 0 }],
        drones: [],
        crumblePlatforms: [],
        fluxRings: [{ x: 12.5, y: 7, boostX: 310 }],
        boostPads: [{ x: 4, y: 12.55, w: 1.4, h: 0.45, vx: 260, vy: -690 }],
        gravityZones: [],
        wormholes: [],
      };
    },
    function chunkWormholeBypass() {
      const g = makeEmptyChunkGrid();
      fill(g, 9, 2, 9, 12, '#'); // full vertical wall bypassed by wormhole!
      return {
        grid: g,
        crystals: [{ x: 5, y: 4 }, { x: 13.5, y: 11 }],
        lasers: [],
        drones: [],
        crumblePlatforms: [],
        fluxRings: [],
        boostPads: [],
        gravityZones: [],
        wormholes: [
          { pairId: 'ew', slot: 'A', x: 6.5, y: 4, exitVx: -140, exitVy: 0 },
          { pairId: 'ew', slot: 'B', x: 12, y: 10.5, exitVx: 290, exitVy: 0 },
        ],
      };
    },
  ];

  class EndlessManager {
    constructor() {
      this.chunksSpawned = 0;
      this.lastTemplateIdx = -1;
      this.purgeX = -180;
      this.purgeSpeed = 148;
      this.chunksCleared = 0;
      this.distanceMeters = 0;
      this.rng = Math.random;
      this.dailyKey = null;
    }

    createWorld(dailyDateKey, physicsOptions) {
      this.chunksSpawned = 0;
      this.lastTemplateIdx = -1;
      this.purgeX = -160;
      this.purgeSpeed = 148;
      this.chunksCleared = 0;
      this.distanceMeters = 0;
      this.dailyKey = dailyDateKey || null;
      this.rng =
        this.dailyKey && GS.Social && GS.Social.createSeededRng
          ? GS.Social.createSeededRng('GRAVITY_SHIFT_DAILY_' + this.dailyKey)
          : Math.random;

      // Safe starting runway (14 cols)
      const startCols = 14;
      const g = [];
      for (let r = 0; r < ROWS; r++) {
        const row = new Array(startCols).fill('.');
        if (r === 0 || r === 1 || r === 13 || r === 14) row.fill('#');
        row[0] = '#';
        g.push(row.join(''));
      }

      const isDaily = Boolean(this.dailyKey);
      const baseDef = {
        id: isDaily ? 98 : 99,
        code: isDaily ? `DAILY ${this.dailyKey}` : 'ENDLESS',
        name: isDaily ? '每日同步挑战' : '无尽引力奔袭',
        subtitle: isDaily ? `Daily Seed // ${this.dailyKey}` : 'Endless Gravity Rush',
        description: isDaily
          ? '全球玩家今日共享完全相同的引力舱段序列，与好友公平冲榜！'
          : '逃离红色净化光墙，在无限拼接的引力舱段中不断突破极限距离！',
        themeIndex: isDaily ? 7 : 4,
        parTime: 999,
        isEndless: true,
        isDaily,
        dailyKey: this.dailyKey,
        spawn: { x: 3, y: 12, gravityDir: 1 },
        portal: { x: 99999, y: 10 }, // unreachable sentinel
        grid: g,
        hints: [
          {
            x: 6.5,
            y: 9.8,
            text: isDaily ? `今日固定种子 (${this.dailyKey}) · 公平竞速开始！` : '躲避后方追击激光墙 · 持续向前冲刺！',
          },
        ],
        platforms: [],
        crumblePlatforms: [],
        wormholes: [],
        gravityZones: [],
        lasers: [],
        drones: [],
        switches: [],
        gates: [],
        fluxRings: [],
        boostPads: [],
        checkpoints: [],
        crystals: [{ x: 8, y: 11.5 }, { x: 11, y: 11.5 }],
        relics: [],
      };

      const world = GS.PhysicsEngine.createWorld(baseDef, physicsOptions);
      world.isEndless = true;
      world.isDaily = isDaily;
      world.dailyKey = this.dailyKey;
      world.endlessPurgeX = this.purgeX;
      world.endlessMeters = 0;
      world.endlessChunks = 0;

      // Pre-generate 4 chunks ahead
      for (let i = 0; i < 4; i++) {
        this.appendNextChunk(world);
      }
      return world;
    }

    appendNextChunk(world) {
      const T = GS.CONFIG.TILE;
      const rand = this.rng || Math.random;
      let idx = Math.floor(rand() * CHUNK_TEMPLATES.length);
      if (idx === this.lastTemplateIdx) {
        idx = (idx + 1 + Math.floor(rand() * (CHUNK_TEMPLATES.length - 1))) % CHUNK_TEMPLATES.length;
      }
      // Keep first chunk gentle
      if (this.chunksSpawned === 0) idx = 0;
      this.lastTemplateIdx = idx;

      const chunk = CHUNK_TEMPLATES[idx]();
      const baseCol = world.grid[0].length;
      const chunkId = this.chunksSpawned++;

      // Append grid columns
      for (let r = 0; r < ROWS; r++) {
        world.grid[r] += chunk.grid[r].join('');
      }
      world.width = world.grid[0].length * T;

      // Append solid rects for newly added chunk
      for (let r = 0; r < ROWS; r++) {
        const line = chunk.grid[r];
        let c = 0;
        while (c < CHUNK_COLS) {
          if (line[c] === '#') {
            const start = c;
            while (c < CHUNK_COLS && line[c] === '#') c++;
            world.solids.push({
              x: (baseCol + start) * T,
              y: r * T,
              w: (c - start) * T,
              h: T,
              type: 'solid',
            });
          } else {
            c++;
          }
        }
      }

      // Append chunk entities offset by baseCol
      for (const c of chunk.crystals) {
        world.crystals.push({
          id: `ec_${chunkId}_${world.crystals.length}`,
          x: (baseCol + c.x) * T + T * 0.5,
          y: c.y * T + T * 0.5,
          r: 12,
          collected: false,
          bobPhase: world.crystals.length * 0.65,
        });
        world.totalCrystals += 1;
      }

      for (const l of chunk.lasers) {
        world.lasers.push({
          id: `el_${chunkId}_${world.lasers.length}`,
          x: (baseCol + l.x) * T,
          y: l.y * T,
          w: l.w * T,
          h: l.h * T,
          period: l.period || 0,
          onDuration: l.onDuration || 1.1,
          phase: l.phase || 0,
          active: true,
          warning: false,
          gateId: null,
          disabled: false,
        });
      }

      for (const d of chunk.drones) {
        world.drones.push({
          id: `ed_${chunkId}_${world.drones.length}`,
          x: (baseCol + d.x) * T,
          y: d.y * T,
          w: d.w * T,
          h: d.h * T,
          startX: (baseCol + d.x) * T,
          startY: d.y * T,
          endX: (baseCol + d.endX) * T,
          endY: d.endY * T,
          speed: d.speed,
          phase: d.phase,
          angle: 0,
        });
      }

      for (const cp of chunk.crumblePlatforms) {
        world.crumblePlatforms.push({
          id: `ecp_${chunkId}_${world.crumblePlatforms.length}`,
          x: (baseCol + cp.x) * T,
          y: cp.y * T,
          w: cp.w * T,
          h: cp.h * T,
          state: 'intact',
          timer: 0,
          shakeDur: cp.shakeDur,
          respawnDur: cp.respawnDur,
          type: 'crumble',
        });
      }

      for (const f of chunk.fluxRings) {
        world.fluxRings.push({
          id: `ef_${chunkId}_${world.fluxRings.length}`,
          x: (baseCol + f.x) * T + T * 0.5,
          y: f.y * T + T * 0.5,
          r: 20,
          cooldown: 0,
          boostX: f.boostX || 300,
        });
      }

      for (const b of chunk.boostPads) {
        world.boostPads.push({
          id: `eb_${chunkId}_${world.boostPads.length}`,
          x: (baseCol + b.x) * T,
          y: b.y * T,
          w: b.w * T,
          h: b.h * T,
          vx: b.vx,
          vy: b.vy,
          cooldown: 0,
        });
      }

      for (const gz of chunk.gravityZones) {
        world.gravityZones.push({
          id: `egz_${chunkId}_${world.gravityZones.length}`,
          x: (baseCol + gz.x) * T,
          y: gz.y * T,
          w: gz.w * T,
          h: gz.h * T,
          mode: gz.mode,
          triggered: false,
        });
      }

      for (const wh of chunk.wormholes) {
        world.wormholes.push({
          id: `ewh_${chunkId}_${wh.slot}`,
          pairId: `ep_${chunkId}_${wh.pairId}`,
          slot: wh.slot,
          x: (baseCol + wh.x) * T + T * 0.5,
          y: wh.y * T + T * 0.5,
          r: 22,
          exitVx: wh.exitVx || 0,
          exitVy: wh.exitVy || 0,
          cooldown: 0,
        });
      }
    }

    update(world, dt) {
      if (!world || !world.isEndless || world.player.dead) return null;
      const T = GS.CONFIG.TILE;
      const p = world.player;

      // Ensure at least 3 chunks ahead of player
      while (world.width - p.x < CHUNK_COLS * T * 2.6) {
        this.appendNextChunk(world);
      }

      // Distance & chunk progression scoring
      const meters = Math.max(0, Math.floor((p.x - world.spawn.x) / T));
      if (meters > this.distanceMeters) {
        const diff = meters - this.distanceMeters;
        this.distanceMeters = meters;
        world.endlessMeters = meters;
        world.score += diff * 12;
      }
      const passedChunks = Math.floor(Math.max(0, (p.x - 14 * T) / (CHUNK_COLS * T)));
      if (passedChunks > this.chunksCleared) {
        const gain = passedChunks - this.chunksCleared;
        this.chunksCleared = passedChunks;
        world.endlessChunks = passedChunks;
        world.score += gain * 250;
      }

      // Dynamic Purge Wall chasing from the left (gentle ramp, rubber-bands if way behind)
      this.purgeSpeed = Math.min(235, 148 + this.distanceMeters * 0.35);
      const minPurgeX = p.x - 560;
      this.purgeX = Math.max(this.purgeX + this.purgeSpeed * dt, minPurgeX);
      world.endlessPurgeX = this.purgeX;

      // Prune far-behind entities for perpetual 60 FPS
      const cullX = this.purgeX - 320;
      if (world.solids.length > 140) {
        world.solids = world.solids.filter((s) => s.x + s.w > cullX);
        world.lasers = world.lasers.filter((l) => l.x + l.w > cullX);
        world.drones = world.drones.filter((d) => Math.max(d.startX, d.endX) + d.w > cullX);
        world.crystals = world.crystals.filter((c) => !c.collected && c.x > cullX);
        world.crumblePlatforms = world.crumblePlatforms.filter((c) => c.x + c.w > cullX);
        world.fluxRings = world.fluxRings.filter((f) => f.x > cullX);
        world.boostPads = world.boostPads.filter((b) => b.x + b.w > cullX);
        world.gravityZones = world.gravityZones.filter((g) => g.x + g.w > cullX);
        world.wormholes = world.wormholes.filter((w) => w.x > cullX);
      }

      // Check Purge Wall catch
      if (p.x < this.purgeX) {
        p.dead = true;
        return { type: 'death', reason: 'purge', x: p.x + p.w * 0.5, y: p.y + p.h * 0.5 };
      }
      return null;
    }
  }

  GS.EndlessManager = EndlessManager;
})(typeof window !== 'undefined' ? window : globalThis);

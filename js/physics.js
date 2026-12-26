(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  function aabbOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function expandRect(r, pad) {
    return { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 };
  }

  function pointSegmentDistSq(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq <= 0.0001) {
      const ex = px - x1;
      const ey = py - y1;
      return ex * ex + ey * ey;
    }
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    const cx = x1 + t * dx;
    const cy = y1 + t * dy;
    const ex = px - cx;
    const ey = py - cy;
    return ex * ex + ey * ey;
  }

  class PhysicsEngine {
    /**
     * Create a fresh runtime world from a level blueprint.
     * options?: { characterId?: string, tacticalPerks?: boolean }
     */
    static createWorld(levelDef, options) {
      const T = GS.CONFIG.TILE;
      const rows = levelDef.grid.length;
      const cols = levelDef.grid[0].length;
      const solids = [];

      // Merge contiguous horizontal solid tiles into rectangles for fast, seam-free collision
      for (let r = 0; r < rows; r++) {
        const line = levelDef.grid[r];
        let c = 0;
        while (c < cols) {
          if (line[c] === '#') {
            const start = c;
            while (c < cols && line[c] === '#') c++;
            solids.push({
              x: start * T,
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

      const platforms = (levelDef.platforms || []).map((p, idx) => {
        const sx = p.x * T;
        const sy = p.y * T;
        const ex = p.endX * T;
        const ey = p.endY * T;
        return {
          id: 'plat_' + idx,
          x: sx,
          y: sy,
          w: p.w * T,
          h: (p.h || 0.5) * T,
          startX: sx,
          startY: sy,
          endX: ex,
          endY: ey,
          speed: p.speed || 1.1,
          phase: p.phase || 0,
          dx: 0,
          dy: 0,
          type: 'platform',
        };
      });

      const gates = (levelDef.gates || []).map((g) => ({
        id: g.id,
        x: g.x * T,
        y: g.y * T,
        w: (g.w || 0.5) * T,
        h: g.h * T,
        open: false,
        openAnim: 0,
        hazard: Boolean(g.hazard),
        closingWarn: 0,
        pendingClose: false,
      }));

      const switches = (levelDef.switches || []).map((sw, idx) => ({
        id: sw.id || 'sw_' + idx,
        x: sw.x * T,
        y: sw.y * T,
        w: T * 0.85,
        h: T * 0.85,
        targetGateId: sw.targetGateId,
        activated: false,
        duration: sw.duration || 0,
        timer: 0,
        lastTickSec: 0,
      }));

      const lasers = (levelDef.lasers || []).map((l, idx) => ({
        id: 'laser_' + idx,
        x: l.x * T,
        y: l.y * T,
        w: l.w * T,
        h: l.h * T,
        period: l.period || 0, // 0 = always on
        onDuration: l.onDuration || 1.6,
        phase: l.phase || 0,
        active: true,
        warning: false,
        gateId: l.gateId || null,
        disabled: false,
      }));

      const drones = (levelDef.drones || []).map((d, idx) => {
        const sx = d.x * T;
        const sy = d.y * T;
        return {
          id: 'drone_' + idx,
          x: sx,
          y: sy,
          w: (d.w || 0.75) * T,
          h: (d.h || 0.75) * T,
          startX: sx,
          startY: sy,
          endX: d.endX * T,
          endY: d.endY * T,
          speed: d.speed || 1.4,
          phase: d.phase || 0,
          angle: 0,
        };
      });

      const crystals = (levelDef.crystals || []).map((c, idx) => ({
        id: 'cry_' + idx,
        x: c.x * T + T * 0.5,
        y: c.y * T + T * 0.5,
        r: 12,
        collected: false,
        bobPhase: idx * 0.65,
      }));

      const relics = (levelDef.relics || []).map((r, idx) => ({
        id: 'relic_' + idx,
        x: r.x * T + T * 0.5,
        y: r.y * T + T * 0.5,
        r: 15,
        collected: false,
        bobPhase: idx * 1.1,
      }));

      const checkpoints = (levelDef.checkpoints || []).map((cp, idx) => ({
        id: 'cp_' + idx,
        x: cp.x * T,
        y: cp.y * T,
        w: T * 0.9,
        h: T * 1.5,
        gravityDir: cp.gravityDir === -1 ? -1 : 1,
        activated: false,
        anim: 0,
      }));

      const fluxRings = (levelDef.fluxRings || []).map((f, idx) => ({
        id: 'flux_' + idx,
        x: f.x * T + T * 0.5,
        y: f.y * T + T * 0.5,
        r: 20,
        cooldown: 0,
        boostX: f.boostX || 0,
      }));

      const boostPads = (levelDef.boostPads || []).map((b, idx) => ({
        id: 'boost_' + idx,
        x: b.x * T,
        y: b.y * T,
        w: (b.w || 1.2) * T,
        h: (b.h || 0.45) * T,
        vx: b.vx || 0,
        vy: b.vy || -680,
        cooldown: 0,
      }));

      // v2.8 Interactive Props: Quantum Kinetic Bumpers & Orbital Plasma Saws
      const bumpers = (levelDef.bumpers || []).map((bm, idx) => ({
        id: 'bumper_' + idx,
        x: bm.x * T + T * 0.5,
        y: bm.y * T + T * 0.5,
        r: bm.r || 18,
        power: bm.power || 560,
        vx: bm.vx || 0,
        vy: bm.vy || 0,
        cooldown: 0,
        hitAnim: 0,
      }));

      const saws = (levelDef.saws || []).map((sw, idx) => {
        const ax = sw.x * T + T * 0.5;
        const ay = sw.y * T + T * 0.5;
        const orbR = (sw.orbitRadius || 0) * T;
        const ph = sw.phase || 0;
        return {
          id: 'saw_' + idx,
          anchorX: ax,
          anchorY: ay,
          x: orbR > 0 ? ax + Math.cos(ph) * orbR : ax,
          y: orbR > 0 ? ay + Math.sin(ph) * orbR : ay,
          r: (sw.r || 0.58) * T,
          orbitRadius: orbR,
          orbitSpeed: sw.orbitSpeed || 1.55,
          phase: ph,
          spinSpeed: sw.spinSpeed || 5.4,
          angle: 0,
        };
      });

      // v1.2 Spatial Mechanics: Paired Wormholes, Crumble Platforms & Gravity Fields
      const wormholes = (levelDef.wormholes || []).map((wh, idx) => ({
        id: wh.id || 'wh_' + idx,
        pairId: wh.pairId,
        slot: wh.slot === 'B' ? 'B' : 'A', // 'A' = cyan, 'B' = amber-orange
        x: wh.x * T + T * 0.5,
        y: wh.y * T + T * 0.5,
        r: 22,
        exitVx: wh.exitVx || 0,
        exitVy: wh.exitVy || 0,
        cooldown: 0,
      }));

      const crumblePlatforms = (levelDef.crumblePlatforms || []).map((cp, idx) => ({
        id: 'crumble_' + idx,
        x: cp.x * T,
        y: cp.y * T,
        w: (cp.w || 2.2) * T,
        h: (cp.h || 0.48) * T,
        state: 'intact', // 'intact' | 'shaking' | 'broken'
        timer: 0,
        shakeDur: cp.shakeDur || 0.68,
        respawnDur: cp.respawnDur || 2.8,
        type: 'crumble',
      }));

      const gravityZones = (levelDef.gravityZones || []).map((gz, idx) => ({
        id: 'gzone_' + idx,
        x: gz.x * T,
        y: gz.y * T,
        w: gz.w * T,
        h: gz.h * T,
        mode: gz.mode || 'lowg', // 'lowg' | 'invert' | 'normal'
        triggered: false,
      }));

      // v3.0 Chapter 5: Directional Ion Wind Streams
      const windZones = (levelDef.windZones || []).map((wz, idx) => ({
        id: 'wind_' + idx,
        x: wz.x * T,
        y: wz.y * T,
        w: (wz.w || 2) * T,
        h: (wz.h || 4) * T,
        fx: wz.fx || 0,
        fy: wz.fy || 0,
        maxSpeedX: wz.maxSpeedX || 480,
        maxSpeedY: wz.maxSpeedY || 560,
        entered: false,
      }));

      // v3.4 Chapter 6: Chrono Stasis Fields (slows world hazards/lasers/drones/saws/prisms/boss to 0.36x!)
      const chronoZones = (levelDef.chronoZones || []).map((cz, idx) => ({
        id: 'chrono_' + idx,
        x: cz.x * T,
        y: cz.y * T,
        w: (cz.w || 4) * T,
        h: (cz.h || 4) * T,
        slowFactor: cz.slowFactor || 0.36,
        entered: false,
      }));

      // v3.4 Chapter 6: Rotating / Refracting Mirror Prism Lasers
      const prismBeams = (levelDef.prismBeams || []).map((pb, idx) => ({
        id: 'prism_' + idx,
        x: pb.x * T,
        y: pb.y * T,
        length: (pb.length || 4.2) * T,
        arms: Math.max(1, Math.min(4, pb.arms || 2)),
        baseAngle: pb.baseAngle != null ? pb.baseAngle : pb.phase || 0,
        angle: pb.baseAngle != null ? pb.baseAngle : pb.phase || 0,
        rotSpeed: pb.rotSpeed !== undefined ? pb.rotSpeed : 0.85,
        swingAmp: pb.swingAmp || 0,
        period: pb.period || 0,
        onDuration: pb.onDuration || 2.2,
        phase: pb.phase || 0,
        active: true,
        warning: false,
      }));

      // v2.6 Chapter 4: Gravity Phase Blocks (polarity 1 = cyan solid in normal G; -1 = purple solid in inverted G)
      const initG = levelDef.spawn && levelDef.spawn.gravityDir === -1 ? -1 : 1;
      const phaseBlocks = (levelDef.phaseBlocks || []).map((pb, idx) => {
        const pol = pb.polarity === -1 ? -1 : 1;
        return {
          id: 'phase_' + idx,
          x: pb.x * T,
          y: pb.y * T,
          w: (pb.w || 1) * T,
          h: (pb.h || 1) * T,
          polarity: pol,
          solidActive: pol === initG,
          type: 'phase',
        };
      });

      // v2.0 Chapter 3: Periodic Global Gravity Tide Pulse (Level 9)
      const gravityPulse = levelDef.gravityPulse
        ? {
            period: levelDef.gravityPulse.period || 5.4,
            warnDuration: levelDef.gravityPulse.warnDuration || 1.2,
            timer: levelDef.gravityPulse.period || 5.4,
            warning: false,
          }
        : null;

      // v2.0/v3.0 Core AI Boss Arena (AEGIS-IX / SINGULARITY-Ω / HYPERION-Σ)
      const boss = levelDef.boss
        ? {
            name: levelDef.boss.name || 'AEGIS-IX // 零界核心',
            style: levelDef.boss.style || 'aegis',
            spreadPhase: Boolean(levelDef.boss.spreadPhase),
            prismPhase: Boolean(levelDef.boss.prismPhase),
            prismAngle: 0,
            prismLength: (levelDef.boss.prismLength || 5.4) * T,
            anchorX: levelDef.boss.x * T,
            anchorY: levelDef.boss.y * T,
            x: levelDef.boss.x * T,
            y: levelDef.boss.y * T,
            r: 34,
            triggerX: (levelDef.boss.triggerX || 0) * T,
            exitGateId: levelDef.boss.exitGateId || 'boss_exit',
            maxHp: (levelDef.boss.nodes || []).length || 3,
            hp: (levelDef.boss.nodes || []).length || 3,
            active: false,
            defeated: false,
            hurtFlash: 0,
            firePeriod: levelDef.boss.firePeriod || 2.35,
            fireTimer: 1.5,
            laserPeriod: levelDef.boss.laserPeriod || 5.0,
            laserTimer: 3.4,
            beam: { state: 'idle', timer: 0, y: levelDef.boss.y * T, x1: (levelDef.boss.arenaLeft || 44) * T, x2: (levelDef.boss.arenaRight || 78) * T },
            projectiles: [],
            nodes: (levelDef.boss.nodes || []).map((n, idx) => ({
              id: n.id || 'node_' + idx,
              x: n.x * T,
              y: n.y * T,
              w: (n.w || 1.0) * T,
              h: (n.h || 1.0) * T,
              destroyed: false,
            })),
          }
        : null;

      const portal = {
        x: levelDef.portal.x * T,
        y: levelDef.portal.y * T,
        w: T * 1.3,
        h: T * 2.0,
      };

      const spawn = {
        x: levelDef.spawn.x * T + (T - GS.CONFIG.PLAYER_W) * 0.5,
        y: levelDef.spawn.y * T + (T - GS.CONFIG.PLAYER_H),
        gravityDir: levelDef.spawn.gravityDir === -1 ? -1 : 1,
      };

      const charId = options && options.characterId ? options.characterId : 'explorer';
      const tacticalEnabled = Boolean(options && options.tacticalPerks);
      const perkId =
        tacticalEnabled && GS.Characters && GS.Characters.getById(charId).perk
          ? GS.Characters.getById(charId).perk.id
          : null;
      const mutators = GS.MutatorHelper
        ? GS.MutatorHelper.normalizeIds(options && options.mutators)
        : [];
      const mutatorMap = GS.MutatorHelper ? GS.MutatorHelper.toMap(mutators) : {};
      const mutatorMultiplier = GS.MutatorHelper ? GS.MutatorHelper.computeMultiplier(mutators) : 1.0;

      const player = PhysicsEngine.createPlayer(spawn, perkId);
      if (mutatorMap.iron_will) {
        player.shieldReady = false;
      }

      const world = {
        levelId: levelDef.id,
        levelDef,
        characterId: charId,
        tacticalPerks: tacticalEnabled,
        perkId,
        mutators,
        mutatorMap,
        mutatorMultiplier,
        width: cols * T,
        height: rows * T,
        grid: levelDef.grid,
        solids,
        platforms,
        gates,
        switches,
        lasers,
        drones,
        crystals,
        relics,
        checkpoints,
        fluxRings,
        boostPads,
        bumpers,
        saws,
        wormholes,
        crumblePlatforms,
        gravityZones,
        windZones,
        chronoZones,
        prismBeams,
        chronoActive: false,
        chronoScale: 1.0,
        phaseBlocks,
        gravityPulse,
        boss,
        portal,
        spawn: Object.assign({}, spawn),
        activeCheckpoint: Object.assign({}, spawn),
        time: 0,
        levelElapsed: 0,
        deaths: 0,
        crystalsCollected: 0,
        totalCrystals: crystals.length,
        relicCollected: false,
        score: 0,
        combo: 0,
        comboTimer: 0,
        maxCombo: 0,
        comboMultiplier: 1.0,
        player,
        events: [],
      };

      return world;
    }

    static addCombo(world, delta) {
      const add = delta === undefined ? 1 : delta;
      const decayScale = world && world.chips && world.chips.comboDecayScale ? world.chips.comboDecayScale : 1;
      world.combo = (world.combo || 0) + add;
      world.comboTimer = 3.2 * decayScale;
      if (world.combo > (world.maxCombo || 0)) world.maxCombo = world.combo;
      if (world.combo >= 12) world.comboMultiplier = 3.0;
      else if (world.combo >= 7) world.comboMultiplier = 2.0;
      else if (world.combo >= 4) world.comboMultiplier = 1.5;
      else if (world.combo >= 2) world.comboMultiplier = 1.2;
      else world.comboMultiplier = 1.0;
      return world.comboMultiplier;
    }

    static createPlayer(spawn, perkId) {
      const maxAirFlips = perkId === 'double_flip' ? 2 : 1;
      return {
        x: spawn.x,
        y: spawn.y,
        w: GS.CONFIG.PLAYER_W,
        h: GS.CONFIG.PLAYER_H,
        vx: 0,
        vy: 0,
        gravityDir: spawn.gravityDir === -1 ? -1 : 1, // 1 = normal (down), -1 = inverted (up)
        grounded: false,
        coyoteTimer: 0,
        flipCooldown: 0,
        maxAirFlips,
        airFlipsLeft: maxAirFlips,
        doubleJumpLeft: perkId === 'double_jump' ? 1 : 0,
        shieldReady: perkId === 'shield',
        invulnTimer: 0,
        gliding: false,
        perkId: perkId || null,
        facing: 1,
        runCycle: 0,
        flipVisual: spawn.gravityDir === -1 ? -1 : 1, // smooth animated orientation -1..1
        flipFlash: 0,
        boostTimer: 0,
        solarSurgeTimer: 0,
        stepSoundTimer: 0,
        ridingPlatform: null,
        dead: false,
        trail: [],
      };
    }

    static respawnPlayer(world) {
      world.player = PhysicsEngine.createPlayer(world.activeCheckpoint, world.perkId);
      if (world.mutatorMap && world.mutatorMap.iron_will) {
        world.player.shieldReady = false;
      }
      world.combo = 0;
      world.comboTimer = 0;
      world.comboMultiplier = 1.0;
      // Reset transient device cooldowns & crumble platforms so respawn is always fair
      for (const f of world.fluxRings) f.cooldown = 0;
      for (const b of world.boostPads) b.cooldown = 0;
      for (const bm of world.bumpers || []) {
        bm.cooldown = 0;
        bm.hitAnim = 0;
      }
      for (const wh of world.wormholes) wh.cooldown = 0;
      for (const cp of world.crumblePlatforms) {
        cp.state = 'intact';
        cp.timer = 0;
      }
      for (const gz of world.gravityZones) gz.triggered = false;
      for (const wz of world.windZones || []) wz.entered = false;
      for (const cz of world.chronoZones || []) cz.entered = false;
      world.chronoActive = false;
      world.chronoScale = 1.0;
      for (const sw of world.switches || []) {
        if (sw.duration > 0) {
          sw.activated = false;
          sw.timer = 0;
          sw.lastTickSec = 0;
          for (const g of world.gates) {
            if (g.id === sw.targetGateId) {
              g.open = false;
              g.openAnim = 0;
              g.closingWarn = 0;
              g.pendingClose = false;
            }
          }
          for (const l of world.lasers) {
            if (l.gateId === sw.targetGateId) l.disabled = false;
          }
        }
      }
      for (const pb of world.phaseBlocks || []) {
        pb.solidActive = pb.polarity === world.player.gravityDir;
      }
      if (world.gravityPulse) {
        world.gravityPulse.timer = world.gravityPulse.period;
        world.gravityPulse.warning = false;
      }
      if (world.boss && !world.boss.defeated) {
        world.boss.hp = world.boss.maxHp;
        world.boss.fireTimer = 1.5;
        world.boss.laserTimer = 3.4;
        world.boss.hurtFlash = 0;
        world.boss.beam.state = 'idle';
        world.boss.beam.timer = 0;
        world.boss.projectiles.length = 0;
        for (const n of world.boss.nodes) n.destroyed = false;
      }
    }

    /**
     * Collect all currently solid collision rectangles (static tiles, moving platforms, intact crumble decks, closed non-hazard gates).
     */
    static getAllSolids(world) {
      const list = world.solids.slice();
      for (const p of world.platforms) {
        list.push(p);
      }
      for (const cp of world.crumblePlatforms) {
        if (cp.state !== 'broken') list.push(cp);
      }
      for (const pb of world.phaseBlocks || []) {
        if (pb.solidActive) list.push(pb);
      }
      for (const g of world.gates) {
        if (!g.open && !g.hazard) {
          list.push(g);
        }
      }
      return list;
    }

    /**
     * Advance physics by one fixed timestep dt.
     * Returns an array of gameplay events produced this step.
     */
    static step(world, input, dt) {
      const C = GS.CONFIG;
      const events = [];
      const p = world.player;
      if (p.dead) return events;

      const mut = world.mutatorMap || {};
      // v3.4.0 Chapter 6: Chrono Stasis Field detection (slows world hazards to 0.36x while keeping player responsive!)
      let inChrono = false;
      let chronoFactor = 1.0;
      for (const cz of world.chronoZones || []) {
        if (aabbOverlap(p, cz)) {
          inChrono = true;
          chronoFactor = Math.min(chronoFactor, cz.slowFactor || 0.36);
          if (!cz.entered) {
            cz.entered = true;
            p.airFlipsLeft = p.maxAirFlips || 1;
            events.push({ type: 'chrono_enter', x: p.x + p.w * 0.5, y: p.y + p.h * 0.5 });
          }
        } else {
          cz.entered = false;
        }
      }
      world.chronoActive = inChrono;
      const targetScale = inChrono ? chronoFactor : 1.0;
      world.chronoScale = (world.chronoScale || 1.0) + (targetScale - (world.chronoScale || 1.0)) * Math.min(1, dt * 14);
      const chipSlow = world.chips && world.chips.hazardSlow ? world.chips.hazardSlow : 1.0;
      const hazardScale = (inChrono ? chronoFactor : 1.0) * chipSlow;
      const worldDt = (mut.hyper_speed ? dt * 1.22 : dt) * hazardScale;
      const hazardDt = dt * hazardScale;
      world.time += worldDt;
      world.levelElapsed += dt;
      if (world.comboTimer > 0) {
        world.comboTimer = Math.max(0, world.comboTimer - dt);
        if (world.comboTimer <= 0) {
          world.combo = 0;
          world.comboMultiplier = 1.0;
        }
      }

      // 1. Update moving platforms & drones deterministically
      for (const plat of world.platforms) {
        const prevX = plat.x;
        const prevY = plat.y;
        const t = 0.5 - 0.5 * Math.cos(world.time * plat.speed + plat.phase);
        plat.x = plat.startX + (plat.endX - plat.startX) * t;
        plat.y = plat.startY + (plat.endY - plat.startY) * t;
        plat.dx = plat.x - prevX;
        plat.dy = plat.y - prevY;
      }

      for (const d of world.drones) {
        const t = 0.5 - 0.5 * Math.cos(world.time * d.speed + d.phase);
        d.x = d.startX + (d.endX - d.startX) * t;
        d.y = d.startY + (d.endY - d.startY) * t;
        d.angle += hazardDt * 3.2;
      }

      for (const saw of world.saws || []) {
        saw.angle += hazardDt * saw.spinSpeed;
        if (saw.orbitRadius > 0) {
          const a = world.time * saw.orbitSpeed + saw.phase;
          saw.x = saw.anchorX + Math.cos(a) * saw.orbitRadius;
          saw.y = saw.anchorY + Math.sin(a) * saw.orbitRadius;
        }
      }

      // 1b. v3.4.0 Chapter 6: Update Rotating / Refracting Mirror Prism Lasers
      for (const pb of world.prismBeams || []) {
        pb.angle =
          pb.swingAmp > 0
            ? pb.baseAngle + Math.sin(world.time * pb.rotSpeed + pb.phase) * pb.swingAmp
            : pb.baseAngle + world.time * pb.rotSpeed;
        if (pb.period > 0) {
          const cycle = (world.time + pb.phase) % pb.period;
          const warnWindow = 0.5;
          if (cycle < pb.onDuration) {
            pb.active = true;
            pb.warning = false;
          } else if (cycle > pb.period - warnWindow) {
            pb.active = false;
            pb.warning = true;
          } else {
            pb.active = false;
            pb.warning = false;
          }
        } else {
          pb.active = true;
          pb.warning = false;
        }
      }

      // 2. Update timed lasers & gate animations
      for (const l of world.lasers) {
        if (l.disabled) {
          l.active = false;
          l.warning = false;
          continue;
        }
        if (l.period > 0) {
          const cycle = (world.time + l.phase) % l.period;
          const warnWindow = 0.45;
          if (cycle < l.onDuration) {
            l.active = true;
            l.warning = false;
          } else if (cycle > l.period - warnWindow) {
            l.active = false;
            l.warning = true;
          } else {
            l.active = false;
            l.warning = false;
          }
        } else {
          l.active = true;
          l.warning = false;
        }
      }

      for (const g of world.gates) {
        if (g.closingWarn > 0) {
          g.closingWarn = Math.max(0, g.closingWarn - dt);
        }
        if (g.pendingClose && !aabbOverlap(p, g)) {
          g.pendingClose = false;
          g.open = false;
        }
        if (g.open && g.openAnim < 1) {
          g.openAnim = Math.min(1, g.openAnim + dt * 3.5);
        } else if (!g.open && g.openAnim > 0) {
          g.openAnim = Math.max(0, g.openAnim - dt * 3.8);
        }
      }

      // 2a. v3.0 Timed Resonance Switches countdown & gate re-arm
      for (const sw of world.switches || []) {
        if (sw.activated && sw.duration > 0) {
          sw.timer -= dt;
          const ceilSec = Math.ceil(sw.timer);
          if (ceilSec <= 3 && ceilSec >= 1 && ceilSec < sw.lastTickSec) {
            sw.lastTickSec = ceilSec;
            events.push({
              type: 'resonance_tick',
              x: sw.x + sw.w * 0.5,
              y: sw.y + sw.h * 0.5,
              remaining: ceilSec,
              targetGateId: sw.targetGateId,
            });
          }
          if (sw.timer <= 0) {
            sw.activated = false;
            sw.timer = 0;
            sw.lastTickSec = 0;
            const stillHeld = world.switches.some(
              (other) => other !== sw && other.activated && other.targetGateId === sw.targetGateId
            );
            if (!stillHeld) {
              for (const g of world.gates) {
                if (g.id === sw.targetGateId) {
                  if (!g.hazard && aabbOverlap(p, g)) {
                    g.pendingClose = true;
                  } else {
                    g.open = false;
                    g.closingWarn = g.hazard ? 0.42 : 0;
                  }
                }
              }
              for (const l of world.lasers) {
                if (l.gateId === sw.targetGateId) l.disabled = false;
              }
              events.push({
                type: 'gate_close',
                x: sw.x + sw.w * 0.5,
                y: sw.y + sw.h * 0.5,
                targetGateId: sw.targetGateId,
              });
            }
          }
        }
      }

      for (const f of world.fluxRings) {
        if (f.cooldown > 0) f.cooldown = Math.max(0, f.cooldown - dt);
      }
      for (const b of world.boostPads) {
        if (b.cooldown > 0) b.cooldown = Math.max(0, b.cooldown - dt);
      }
      for (const bm of world.bumpers || []) {
        if (bm.cooldown > 0) bm.cooldown = Math.max(0, bm.cooldown - dt);
        if (bm.hitAnim > 0) bm.hitAnim = Math.max(0, bm.hitAnim - dt * 4.0);
      }
      for (const wh of world.wormholes) {
        if (wh.cooldown > 0) wh.cooldown = Math.max(0, wh.cooldown - dt);
      }
      for (const cp of world.crumblePlatforms) {
        if (cp.state === 'shaking') {
          cp.timer -= dt;
          if (cp.timer <= 0) {
            cp.state = 'broken';
            cp.timer = cp.respawnDur;
            events.push({ type: 'crumble', x: cp.x, y: cp.y, w: cp.w });
          }
        } else if (cp.state === 'broken') {
          cp.timer -= dt;
          if (cp.timer <= 0) {
            cp.state = 'intact';
            cp.timer = 0;
          }
        }
      }

      // 2b. v2.0 Global Gravity Tide Pulse (Level 9)
      if (world.gravityPulse) {
        const gp = world.gravityPulse;
        gp.timer -= dt;
        gp.warning = gp.timer <= gp.warnDuration && gp.timer > 0;
        if (gp.timer <= 0) {
          gp.timer = gp.period;
          gp.warning = false;
          p.gravityDir = -p.gravityDir;
          p.grounded = false;
          p.coyoteTimer = 0;
          p.ridingPlatform = null;
          p.airFlipsLeft = p.maxAirFlips || 1;
          p.flipFlash = 1.0;
          p.vy = p.gravityDir * Math.max(C.FLIP_LAUNCH_SPEED * 1.15, Math.abs(p.vy) * 0.5);
          events.push({
            type: 'gravity_pulse',
            x: p.x + p.w * 0.5,
            y: p.y + p.h * 0.5,
            gravityDir: p.gravityDir,
          });
        }
      }

      // 2c. v2.0/v3.0 Core AI Boss Simulation (AEGIS-IX / SINGULARITY-Ω / HYPERION-Σ)
      if (world.boss && !world.boss.defeated) {
        const b = world.boss;
        if (!b.active && p.x >= b.triggerX) {
          b.active = true;
          events.push({ type: 'boss_awaken', name: b.name, maxHp: b.maxHp, x: b.x, y: b.y });
        }
        if (b.hurtFlash > 0) b.hurtFlash = Math.max(0, b.hurtFlash - dt * 2.5);
        const rage = 1 + (b.maxHp - b.hp) * 0.22;
        b.x = b.anchorX + Math.sin(world.time * 1.15 * rage) * 68;
        b.y = b.anchorY + Math.sin(world.time * 2.1 * rage) * 58;

        if (b.active) {
          // Aimed plasma orbs (HYPERION-Σ & CHRONOS-∞ scale spread fan as HP drops!)
          b.fireTimer -= hazardDt * rage;
          if (b.fireTimer <= 0) {
            b.fireTimer = b.firePeriod;
            const dx = p.x + p.w * 0.5 - b.x;
            const dy = p.y + p.h * 0.5 - b.y;
            const baseAngle = Math.atan2(dy, dx);
            const spd = 235 + (b.maxHp - b.hp) * 20;
            let angles = [0];
            if (b.spreadPhase) {
              if (b.hp <= 1) angles = [-0.28, 0, 0.28];
              else if (b.hp <= Math.ceil(b.maxHp * 0.6)) angles = [-0.22, 0.22];
            }
            for (const offset of angles) {
              const ang = baseAngle + offset;
              b.projectiles.push({
                x: b.x,
                y: b.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                r: 10,
                life: 4.5,
              });
            }
          }

          if (b.prismPhase) {
            const pSpeed = 0.55 + (b.maxHp - b.hp) * 0.12;
            b.prismAngle = (b.prismAngle || 0) + hazardDt * pSpeed;
          }

          // Locked core sweep laser (1.15s telegraph -> 0.65s active beam)
          if (b.beam.state === 'idle') {
            b.laserTimer -= hazardDt * (0.9 + (b.maxHp - b.hp) * 0.16);
            if (b.laserTimer <= 0) {
              b.beam.state = 'warning';
              b.beam.timer = 1.15;
              b.beam.y = p.y + p.h * 0.5;
            }
          } else if (b.beam.state === 'warning') {
            b.beam.timer -= hazardDt;
            if (b.beam.timer <= 0) {
              b.beam.state = 'firing';
              b.beam.timer = 0.65;
            }
          } else if (b.beam.state === 'firing') {
            b.beam.timer -= hazardDt;
            if (b.beam.timer <= 0) {
              b.beam.state = 'idle';
              b.laserTimer = b.laserPeriod;
            }
          }
        }

        // Advance boss projectiles
        for (let i = b.projectiles.length - 1; i >= 0; i--) {
          const pr = b.projectiles[i];
          pr.life -= hazardDt;
          pr.x += pr.vx * hazardDt;
          pr.y += pr.vy * hazardDt;
          const pBox = { x: pr.x - 5, y: pr.y - 5, w: 10, h: 10 };
          const hitWall = world.solids.some((s) => aabbOverlap(pBox, s));
          if (pr.life <= 0 || hitWall) {
            b.projectiles.splice(i, 1);
          }
        }
      }

      // 3. Carry player with moving platform they were anchored to
      const staticSolids = world.solids.slice();
      for (const g of world.gates) {
        if (!g.open && !g.hazard) staticSolids.push(g);
      }

      if (p.ridingPlatform && p.grounded) {
        const plat = p.ridingPlatform;
        if (plat.dx !== 0) {
          p.x += plat.dx;
          for (const s of staticSolids) {
            if (aabbOverlap(p, s)) {
              if (plat.dx > 0) p.x = s.x - p.w;
              else p.x = s.x + s.w;
            }
          }
        }
        if (plat.dy !== 0) {
          p.y += plat.dy;
          for (const s of staticSolids) {
            if (aabbOverlap(p, s)) {
              if (plat.dy > 0) p.y = s.y - p.h;
              else p.y = s.y + s.h;
            }
          }
        }
      }

      // 4. Timers & Input handling
      input.tickTimers(dt);
      if (p.flipCooldown > 0) p.flipCooldown = Math.max(0, p.flipCooldown - dt);
      if (p.boostTimer > 0) p.boostTimer = Math.max(0, p.boostTimer - dt);
      if (p.solarSurgeTimer > 0) p.solarSurgeTimer = Math.max(0, p.solarSurgeTimer - dt);
      if (p.flipFlash > 0) p.flipFlash = Math.max(0, p.flipFlash - dt);
      if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      p.gliding = false;

      if (p.grounded) {
        p.coyoteTimer = p.perkId === 'chrono_control' ? C.COYOTE_TIME * 2.2 : C.COYOTE_TIME;
        p.airFlipsLeft = p.maxAirFlips || 1;
        p.doubleJumpLeft = p.perkId === 'double_jump' ? 1 : 0;
      } else if (p.coyoteTimer > 0) {
        p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
      }

      // Horizontal movement (KAGE-07 speed perk +11%; CHRONO-X +45% air control; hyper_speed +22%; Endless Roguelite chips)
      const chips = world.chips || null;
      const moveAxis = input.getMoveAxis();
      const hyperMult = mut.hyper_speed ? 1.22 : 1.0;
      const chipSpeedMult = chips && chips.speedBonus ? 1 + chips.speedBonus : 1.0;
      const speedMult = (p.perkId === 'speed' ? 1.11 : 1.0) * hyperMult * chipSpeedMult;
      const accelMult =
        (p.perkId === 'speed' ? 1.35 : !p.grounded && p.perkId === 'chrono_control' ? 1.45 : 1.0) *
        (mut.hyper_speed ? 1.25 : 1.0);
      const fricMult =
        p.perkId === 'speed' ? 1.25 : !p.grounded && p.perkId === 'chrono_control' ? 1.35 : 1.0;
      const maxSpeed = p.boostTimer > 0 ? C.MAX_BOOST_SPEED * speedMult : C.MAX_RUN_SPEED * speedMult;
      const accel = (p.grounded ? C.MOVE_ACCEL_GROUND : C.MOVE_ACCEL_AIR) * accelMult;
      const friction = (p.grounded ? C.MOVE_FRICTION_GROUND : C.MOVE_FRICTION_AIR) * fricMult;

      if (moveAxis !== 0) {
        p.facing = moveAxis;
        p.vx += moveAxis * accel * dt;
        if (Math.abs(p.vx) > maxSpeed && p.boostTimer <= 0) {
          p.vx = Math.sign(p.vx) * maxSpeed;
        }
      } else {
        const decel = friction * dt;
        if (Math.abs(p.vx) <= decel) p.vx = 0;
        else p.vx -= Math.sign(p.vx) * decel;
      }

      // Gravity Flip (Space) — grounded/coyote or air-flip charges, with brief cooldown
      const canFlip = p.flipCooldown <= 0 && (p.grounded || p.coyoteTimer > 0 || p.airFlipsLeft > 0);
      if (canFlip && input.consumeFlip()) {
        const wasGrounded = p.grounded || p.coyoteTimer > 0;
        if (!wasGrounded) {
          p.airFlipsLeft = Math.max(0, p.airFlipsLeft - 1);
          PhysicsEngine.addCombo(world, 1);
        }
        p.gravityDir = -p.gravityDir;
        p.grounded = false;
        p.coyoteTimer = 0;
        p.ridingPlatform = null;
        p.flipCooldown = (mut.gravity_lock ? 0.55 : C.FLIP_COOLDOWN) * (chips && chips.flipCooldownScale ? chips.flipCooldownScale : 1.0);
        p.flipFlash = 1.0;

        // Dampen opposite momentum and give crisp polarity impulse
        if (Math.sign(p.vy) !== p.gravityDir) {
          p.vy = p.gravityDir * C.FLIP_LAUNCH_SPEED;
        } else {
          p.vy = Math.sign(p.vy) * Math.max(Math.abs(p.vy) * 0.7, C.FLIP_LAUNCH_SPEED);
        }

        // SOLARIS-V perk OR Roguelite solar_kick chip: crisp forward propulsion burst on every gravity flip!
        const isSolarSurge = p.perkId === 'solar_surge' || Boolean(chips && chips.solarKick);
        if (isSolarSurge) {
          const surgeDir = moveAxis !== 0 ? moveAxis : p.facing || 1;
          const surgeSpeed = 420 * hyperMult * chipSpeedMult;
          p.vx = surgeDir * Math.max(Math.abs(p.vx) * 1.15, surgeSpeed);
          p.facing = surgeDir;
          p.boostTimer = Math.max(p.boostTimer, 0.28);
          p.solarSurgeTimer = 0.28;
        }

        events.push({
          type: 'flip',
          x: p.x + p.w * 0.5,
          y: p.y + p.h * 0.5,
          gravityDir: p.gravityDir,
          solarSurge: isSolarSurge,
        });
      }

      // Jump (W / ArrowUp) — launches opposite to active gravity direction (+ NEKO-9 double jump & chip booster!)
      const jumpMult = chips && chips.jumpBonus ? 1 + chips.jumpBonus : 1.0;
      if (p.grounded || p.coyoteTimer > 0) {
        if (input.consumeJump()) {
          p.vy = -p.gravityDir * C.JUMP_SPEED * jumpMult;
          p.grounded = false;
          p.coyoteTimer = 0;
          p.ridingPlatform = null;
          events.push({
            type: 'jump',
            x: p.x + p.w * 0.5,
            y: p.gravityDir === 1 ? p.y + p.h : p.y,
            gravityDir: p.gravityDir,
          });
        }
      } else if (p.doubleJumpLeft > 0 && input.consumeJump()) {
        p.doubleJumpLeft -= 1;
        p.vy = -p.gravityDir * C.JUMP_SPEED * 0.85;
        events.push({
          type: 'jump',
          x: p.x + p.w * 0.5,
          y: p.gravityDir === 1 ? p.y + p.h : p.y,
          gravityDir: p.gravityDir,
          isDoubleJump: true,
        });
      }

      // Check Gravity Zones (Low-G drift or Forced Polarity Fields)
      let inLowG = false;
      for (const gz of world.gravityZones) {
        const inside = aabbOverlap(p, gz);
        if (inside) {
          if (gz.mode === 'lowg') {
            if (p.perkId !== 'anchor') {
              inLowG = true;
            }
            if (!gz.triggered) {
              gz.triggered = true;
              p.airFlipsLeft = p.maxAirFlips || 1;
              if (p.perkId !== 'anchor') p.vy *= 0.55;
            }
          } else if (gz.mode === 'invert' && p.gravityDir !== -1 && !gz.triggered) {
            gz.triggered = true;
            p.gravityDir = -1;
            p.grounded = false;
            p.flipFlash = 1.0;
            p.vy = Math.min(p.vy, -C.FLIP_LAUNCH_SPEED);
            events.push({ type: 'flip', x: p.x + p.w * 0.5, y: p.y + p.h * 0.5, gravityDir: -1 });
          } else if (gz.mode === 'normal' && p.gravityDir !== 1 && !gz.triggered) {
            gz.triggered = true;
            p.gravityDir = 1;
            p.grounded = false;
            p.flipFlash = 1.0;
            p.vy = Math.max(p.vy, C.FLIP_LAUNCH_SPEED);
            events.push({ type: 'flip', x: p.x + p.w * 0.5, y: p.y + p.h * 0.5, gravityDir: 1 });
          }
        } else {
          gz.triggered = false;
        }
      }

      // Apply gravity (reduced inside Low-G drift fields; VALK-09 glide caps fall speed while holding Jump)
      const activeGravity = inLowG ? C.GRAVITY * 0.34 : C.GRAVITY;
      let maxFall = inLowG ? C.MAX_FALL_SPEED * 0.45 : C.MAX_FALL_SPEED;
      const wantsGlide =
        p.perkId === 'glide' &&
        !p.grounded &&
        typeof input.isJumpHeld === 'function' &&
        input.isJumpHeld() &&
        p.vy * p.gravityDir > 35;
      if (wantsGlide) {
        p.gliding = true;
        maxFall = Math.min(maxFall, 185);
      }
      p.vy += p.gravityDir * activeGravity * dt;

      // v3.0 Directional Ion Wind Streams (smooth directional thrust + air-flip recharge on lifting drafts)
      let inWindZone = false;
      for (const wz of world.windZones || []) {
        if (aabbOverlap(p, wz)) {
          inWindZone = true;
          if (wz.fx !== 0) {
            p.vx += wz.fx * dt;
            if (p.vx > wz.maxSpeedX) p.vx = wz.maxSpeedX;
            if (p.vx < -wz.maxSpeedX) p.vx = -wz.maxSpeedX;
            if (Math.abs(wz.fx) >= 900) p.boostTimer = Math.max(p.boostTimer, 0.14);
          }
          if (wz.fy !== 0) {
            p.vy += wz.fy * dt;
            if (p.vy > wz.maxSpeedY) p.vy = wz.maxSpeedY;
            if (p.vy < -wz.maxSpeedY) p.vy = -wz.maxSpeedY;
            if (wz.fy * p.gravityDir < -400) {
              p.grounded = false;
              p.ridingPlatform = null;
            }
          }
          if (!wz.entered) {
            wz.entered = true;
            if (wz.fy * p.gravityDir < -400 || Math.abs(wz.fx) >= 1000) {
              p.airFlipsLeft = p.maxAirFlips || 1;
            }
            events.push({
              type: 'wind_enter',
              x: p.x + p.w * 0.5,
              y: p.y + p.h * 0.5,
              fx: wz.fx,
              fy: wz.fy,
            });
          }
        } else {
          wz.entered = false;
        }
      }

      const effMaxFall = inWindZone ? Math.max(maxFall, 580) : maxFall;
      if (p.vy > effMaxFall) p.vy = effMaxFall;
      if (p.vy < -effMaxFall) p.vy = -effMaxFall;

      // Sync Gravity Phase Blocks with active polarity (Ghost-Inside safe: never trap player inside)
      for (const pb of world.phaseBlocks || []) {
        const wantSolid = pb.polarity === p.gravityDir;
        if (!wantSolid) {
          pb.solidActive = false;
        } else if (!pb.solidActive && !aabbOverlap(p, pb)) {
          pb.solidActive = true;
        }
      }

      // 5. Sub-stepped swept AABB movement & collision resolution (guarantees no tunneling/clipping)
      const solids = PhysicsEngine.getAllSolids(world);
      const wasGroundedBefore = p.grounded;
      p.grounded = false;
      p.ridingPlatform = null;

      const totalDx = p.vx * dt;
      const totalDy = p.vy * dt;
      const maxMove = Math.max(Math.abs(totalDx), Math.abs(totalDy));
      const steps = Math.max(1, Math.ceil(maxMove / C.MAX_STEP_DIST));
      const stepDx = totalDx / steps;
      const stepDy = totalDy / steps;

      let landedImpact = 0;

      for (let sIdx = 0; sIdx < steps; sIdx++) {
        // Horizontal axis
        if (stepDx !== 0) {
          p.x += stepDx;
          for (const solid of solids) {
            if (aabbOverlap(p, solid)) {
              if (stepDx > 0) {
                p.x = solid.x - p.w;
              } else {
                p.x = solid.x + solid.w;
              }
              p.vx = 0;
            }
          }
        }

        // Vertical axis (with Celeste-style Corner Correction when barely clipping an overhead corner!)
        if (stepDy !== 0) {
          const prevVy = p.vy;
          p.y += stepDy;
          const isAscending = stepDy * p.gravityDir < 0;
          const cornerMax = C.CORNER_CORRECTION || 7;
          for (const solid of solids) {
            if (aabbOverlap(p, solid)) {
              if (isAscending) {
                // Try gentle horizontal corner nudge if only grazing an edge by <= cornerMax px
                const nudgeLeft = p.x + p.w - solid.x;
                const nudgeRight = solid.x + solid.w - p.x;
                let nudged = false;
                if (nudgeLeft > 0 && nudgeLeft <= cornerMax) {
                  const testRect = { x: p.x - nudgeLeft - 0.1, y: p.y, w: p.w, h: p.h };
                  if (testRect.x >= 0 && !solids.some((s2) => aabbOverlap(testRect, s2))) {
                    p.x = testRect.x;
                    nudged = true;
                  }
                } else if (nudgeRight > 0 && nudgeRight <= cornerMax) {
                  const testRect = { x: p.x + nudgeRight + 0.1, y: p.y, w: p.w, h: p.h };
                  if (testRect.x + p.w <= world.width && !solids.some((s2) => aabbOverlap(testRect, s2))) {
                    p.x = testRect.x;
                    nudged = true;
                  }
                }
                if (nudged) continue;
              }
              const crumbleMult = p.perkId === 'anchor' ? 1.85 : 1.0;
              if (stepDy > 0) {
                p.y = solid.y - p.h;
                if (p.gravityDir === 1) {
                  p.grounded = true;
                  if (solid.type === 'platform') p.ridingPlatform = solid;
                  if (solid.type === 'crumble' && solid.state === 'intact') {
                    solid.state = 'shaking';
                    solid.timer = solid.shakeDur * crumbleMult;
                  }
                  if (!wasGroundedBefore) landedImpact = Math.max(landedImpact, Math.abs(prevVy));
                }
              } else {
                p.y = solid.y + solid.h;
                if (p.gravityDir === -1) {
                  p.grounded = true;
                  if (solid.type === 'platform') p.ridingPlatform = solid;
                  if (solid.type === 'crumble' && solid.state === 'intact') {
                    solid.state = 'shaking';
                    solid.timer = solid.shakeDur * crumbleMult;
                  }
                  if (!wasGroundedBefore) landedImpact = Math.max(landedImpact, Math.abs(prevVy));
                }
              }
              p.vy = 0;
            }
          }
        }
      }

      // Check if a moving platform encroached into the player while standing still
      for (const plat of world.platforms) {
        if (aabbOverlap(p, plat)) {
          // Resolve along minimum penetration axis
          const penLeft = p.x + p.w - plat.x;
          const penRight = plat.x + plat.w - p.x;
          const penTop = p.y + p.h - plat.y;
          const penBottom = plat.y + plat.h - p.y;
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);

          if (minPen === penTop) {
            p.y = plat.y - p.h;
            if (p.gravityDir === 1) {
              p.grounded = true;
              p.ridingPlatform = plat;
            }
          } else if (minPen === penBottom) {
            p.y = plat.y + plat.h;
            if (p.gravityDir === -1) {
              p.grounded = true;
              p.ridingPlatform = plat;
            }
          } else if (minPen === penLeft) {
            p.x = plat.x - p.w;
          } else {
            p.x = plat.x + plat.w;
          }

          // If pushed into a static solid => crushed by moving platform
          for (const s of staticSolids) {
            if (aabbOverlap(p, s)) {
              p.dead = true;
              events.push({ type: 'death', reason: 'crush', x: p.x + p.w * 0.5, y: p.y + p.h * 0.5 });
              return events;
            }
          }
        }
      }

      // Clamp to horizontal world bounds
      if (p.x < 0) {
        p.x = 0;
        p.vx = 0;
      } else if (p.x + p.w > world.width) {
        p.x = world.width - p.w;
        p.vx = 0;
      }

      // Out-of-bounds vertical void check (falling into abyss or floating into open space)
      if (p.y > world.height + 60 || p.y + p.h < -60) {
        p.dead = true;
        events.push({
          type: 'death',
          reason: 'void',
          x: p.x + p.w * 0.5,
          y: Math.max(20, Math.min(world.height - 20, p.y + p.h * 0.5)),
        });
        return events;
      }

      if (landedImpact > 190) {
        events.push({
          type: 'land',
          x: p.x + p.w * 0.5,
          y: p.gravityDir === 1 ? p.y + p.h : p.y,
          gravityDir: p.gravityDir,
          impact: landedImpact,
        });
      }

      // 6. Visual animation state updates
      const targetVisual = p.gravityDir;
      p.flipVisual += (targetVisual - p.flipVisual) * Math.min(1, dt * 18);
      if (Math.abs(targetVisual - p.flipVisual) < 0.01) p.flipVisual = targetVisual;

      if (p.grounded && Math.abs(p.vx) > 25) {
        p.runCycle += dt * (Math.abs(p.vx) * 0.048);
        p.stepSoundTimer -= dt;
        if (p.stepSoundTimer <= 0) {
          p.stepSoundTimer = 0.24;
          events.push({
            type: 'step',
            x: p.x + p.w * 0.5,
            y: p.gravityDir === 1 ? p.y + p.h : p.y,
            gravityDir: p.gravityDir,
          });
        }
      } else {
        p.stepSoundTimer = Math.min(p.stepSoundTimer, 0.06);
      }

      // Motion ghost trail when moving fast or flipping
      if (p.flipFlash > 0.1 || Math.abs(p.vy) > 360 || p.boostTimer > 0) {
        p.trail.push({
          x: p.x,
          y: p.y,
          flipVisual: p.flipVisual,
          gravityDir: p.gravityDir,
          alpha: 0.45,
        });
        if (p.trail.length > 8) p.trail.shift();
      }
      for (let i = p.trail.length - 1; i >= 0; i--) {
        p.trail[i].alpha -= dt * 2.2;
        if (p.trail[i].alpha <= 0) p.trail.splice(i, 1);
      }

      // 7. Interactive Entities: Switches (permanent or timed resonance), Flux Rings, Boost Pads, Checkpoints, Crystals, Relics
      for (const sw of world.switches) {
        const canRetrigger = sw.duration > 0 && sw.activated && sw.timer < sw.duration * 0.85;
        if ((!sw.activated || canRetrigger) && aabbOverlap(p, sw)) {
          sw.activated = true;
          if (sw.duration > 0) {
            sw.timer = sw.duration;
            sw.lastTickSec = Math.ceil(sw.duration) + 1;
          }
          for (const g of world.gates) {
            if (g.id === sw.targetGateId) {
              g.open = true;
              g.pendingClose = false;
              g.closingWarn = 0;
            }
          }
          for (const l of world.lasers) {
            if (l.gateId === sw.targetGateId) {
              l.disabled = true;
              l.active = false;
              l.warning = false;
            }
          }
          events.push({
            type: 'switch',
            x: sw.x + sw.w * 0.5,
            y: sw.y + sw.h * 0.5,
            targetGateId: sw.targetGateId,
            timed: sw.duration > 0,
            duration: sw.duration,
          });
        }
      }

      const pxCenter = p.x + p.w * 0.5;
      const pyCenter = p.y + p.h * 0.5;

      for (const f of world.fluxRings) {
        if (f.cooldown > 0) continue;
        const dx = pxCenter - f.x;
        const dy = pyCenter - f.y;
        if (dx * dx + dy * dy <= (f.r + 16) * (f.r + 16)) {
          f.cooldown = 0.65;
          p.airFlipsLeft = p.maxAirFlips || 1;
          p.doubleJumpLeft = p.perkId === 'double_jump' ? 1 : 0;
          p.flipCooldown = 0;
          p.boostTimer = 0.65;
          if (f.boostX !== 0) {
            p.vx = f.boostX;
          } else {
            p.vx = (p.vx === 0 ? p.facing : Math.sign(p.vx)) * Math.max(Math.abs(p.vx), 360);
          }
          PhysicsEngine.addCombo(world, 1);
          events.push({ type: 'flux', x: f.x, y: f.y, combo: world.combo, mult: world.comboMultiplier });
        }
      }

      for (const b of world.boostPads) {
        if (b.cooldown > 0) continue;
        if (aabbOverlap(p, expandRect(b, 2))) {
          b.cooldown = 0.35;
          if (b.vx !== 0) p.vx = b.vx;
          if (b.vy !== 0) p.vy = b.vy;
          p.grounded = false;
          p.ridingPlatform = null;
          p.airFlipsLeft = p.maxAirFlips || 1;
          p.doubleJumpLeft = p.perkId === 'double_jump' ? 1 : 0;
          p.boostTimer = 0.55;
          PhysicsEngine.addCombo(world, 1);
          events.push({ type: 'boost', x: b.x + b.w * 0.5, y: b.y + b.h * 0.5, combo: world.combo, mult: world.comboMultiplier });
        }
      }

      // v2.8 Quantum Kinetic Bumpers (elastic bounce + air-flip recharge)
      for (const bm of world.bumpers || []) {
        if (bm.cooldown > 0) continue;
        const dx = pxCenter - bm.x;
        const dy = pyCenter - bm.y;
        const hitR = bm.r + 16;
        if (dx * dx + dy * dy <= hitR * hitR) {
          bm.cooldown = 0.24;
          bm.hitAnim = 1.0;
          if (bm.vx !== 0 || bm.vy !== 0) {
            if (bm.vx !== 0) p.vx = bm.vx;
            if (bm.vy !== 0) p.vy = bm.vy;
          } else {
            const dist = Math.hypot(dx, dy) || 1;
            const nx = dx / dist;
            const ny = dy / dist;
            p.vx = nx * bm.power;
            p.vy = ny * bm.power;
            if (Math.abs(p.vy) < 220) {
              p.vy = (ny === 0 ? -p.gravityDir : Math.sign(ny)) * 260;
            }
          }
          p.grounded = false;
          p.ridingPlatform = null;
          p.airFlipsLeft = p.maxAirFlips || 1;
          p.doubleJumpLeft = p.perkId === 'double_jump' ? 1 : 0;
          p.flipCooldown = 0;
          p.boostTimer = 0.45;
          PhysicsEngine.addCombo(world, 1);
          events.push({ type: 'bumper', x: bm.x, y: bm.y, combo: world.combo, mult: world.comboMultiplier });
        }
      }

      // Paired Spatial Wormholes (preserve/redirect momentum cleanly without clipping)
      for (const wh of world.wormholes) {
        if (wh.cooldown > 0) continue;
        const dx = pxCenter - wh.x;
        const dy = pyCenter - wh.y;
        if (dx * dx + dy * dy <= (wh.r + 14) * (wh.r + 14)) {
          const target = world.wormholes.find((other) => other.pairId === wh.pairId && other.id !== wh.id);
          if (target) {
            wh.cooldown = 0.55;
            target.cooldown = 0.55;
            p.x = target.x - p.w * 0.5;
            p.y = target.y - p.h * 0.5;
            p.grounded = false;
            p.ridingPlatform = null;
            p.airFlipsLeft = p.maxAirFlips || 1;
            p.doubleJumpLeft = p.perkId === 'double_jump' ? 1 : 0;
            p.boostTimer = 0.45;
            if (target.exitVx !== 0) p.vx = target.exitVx;
            if (target.exitVy !== 0) p.vy = target.exitVy;
            PhysicsEngine.addCombo(world, 1);
            events.push({
              type: 'warp',
              fromX: wh.x,
              fromY: wh.y,
              toX: target.x,
              toY: target.y,
              fromSlot: wh.slot,
              toSlot: target.slot,
              combo: world.combo,
              mult: world.comboMultiplier,
            });
            break;
          }
        }
      }

      for (const cp of world.checkpoints) {
        if (cp.activated && cp.anim < 1) {
          cp.anim = Math.min(1, cp.anim + dt * 2.5);
        }
        if (mut.no_checkpoint) continue;
        if (!cp.activated && aabbOverlap(p, cp)) {
          cp.activated = true;
          cp.anim = 0.05;
          world.activeCheckpoint = {
            x: cp.x + (cp.w - p.w) * 0.5,
            y: cp.gravityDir === 1 ? cp.y + cp.h - p.h : cp.y,
            gravityDir: cp.gravityDir,
          };
          events.push({ type: 'checkpoint', x: cp.x + cp.w * 0.5, y: cp.y + cp.h * 0.5 });
        }
      }

      const magnetRad = (p.perkId === 'magnet' ? 126 : 0) + (chips && chips.magnetRadius ? chips.magnetRadius : 0);
      const chipScoreMult = chips && chips.scoreBonus ? 1 + chips.scoreBonus : 1.0;
      for (const c of world.crystals) {
        if (c.collected) continue;
        let dx = pxCenter - c.x;
        let dy = pyCenter - c.y;
        let distSq = dx * dx + dy * dy;
        // AEGIS-MINI tactical perk / Roguelite Magnet Core chip pulls nearby crystals toward player
        if (magnetRad > 0 && distSq > 1 && distSq <= magnetRad * magnetRad) {
          const dist = Math.sqrt(distSq);
          const pull = Math.min(dist, (320 + (magnetRad - dist) * 2.4) * dt);
          c.x += (dx / dist) * pull;
          c.y += (dy / dist) * pull;
          dx = pxCenter - c.x;
          dy = pyCenter - c.y;
          distSq = dx * dx + dy * dy;
        }
        if (distSq <= (c.r + 16) * (c.r + 16)) {
          c.collected = true;
          world.crystalsCollected += 1;
          const mult = PhysicsEngine.addCombo(world, 1 + (chips && chips.comboExtra ? chips.comboExtra : 0));
          const pts = Math.round(C.SCORE_CRYSTAL * mult * chipScoreMult);
          world.score += pts;
          if (chips && chips.shieldOnCrystal > 0) {
            chips.crystalShieldCounter = (chips.crystalShieldCounter || 0) + 1;
            if (chips.crystalShieldCounter >= chips.shieldOnCrystal) {
              chips.crystalShieldCounter = 0;
              if (!p.shieldReady) {
                p.shieldReady = true;
                events.push({ type: 'shield_recharge', x: pxCenter, y: pyCenter });
              }
            }
          }
          events.push({
            type: 'crystal',
            x: c.x,
            y: c.y,
            count: world.crystalsCollected,
            total: world.totalCrystals,
            points: pts,
            combo: world.combo,
            mult,
          });
        }
      }

      for (const r of world.relics) {
        if (r.collected) continue;
        const dx = pxCenter - r.x;
        const dy = pyCenter - r.y;
        if (dx * dx + dy * dy <= (r.r + 18) * (r.r + 18)) {
          r.collected = true;
          world.relicCollected = true;
          const mult = PhysicsEngine.addCombo(world, 2);
          const pts = Math.round(C.SCORE_RELIC * mult);
          world.score += pts;
          events.push({
            type: 'relic',
            x: r.x,
            y: r.y,
            points: pts,
            combo: world.combo,
            mult,
          });
        }
      }

      // 7b. v2.0 Boss Overdrive Nodes (player strikes 3 anti-gravity nodes to shatter AEGIS-IX!)
      if (world.boss && !world.boss.defeated) {
        const b = world.boss;
        for (const node of b.nodes) {
          if (!node.destroyed && aabbOverlap(p, node)) {
            node.destroyed = true;
            b.hp = Math.max(0, b.hp - 1);
            b.hurtFlash = 1.0;
            const mult = PhysicsEngine.addCombo(world, 2);
            world.score += Math.round(400 * mult);
            if (b.hp <= 0) {
              b.defeated = true;
              b.projectiles.length = 0;
              b.beam.state = 'idle';
              for (const g of world.gates) {
                if (g.id === b.exitGateId) g.open = true;
              }
              events.push({
                type: 'boss_defeat',
                bossName: b.name,
                x: b.x,
                y: b.y,
                nodeX: node.x + node.w * 0.5,
                nodeY: node.y + node.h * 0.5,
              });
            } else {
              events.push({
                type: 'boss_hit',
                bossName: b.name,
                x: b.x,
                y: b.y,
                nodeX: node.x + node.w * 0.5,
                nodeY: node.y + node.h * 0.5,
                hpLeft: b.hp,
                maxHp: b.maxHp,
              });
            }
          }
        }
      }

      // 8. Hazard checks (forgiving inner player hitbox by 3px; UNIT-01 shield absorbs 1 lethal hit)
      if (p.invulnTimer <= 0) {
        const hurtbox = { x: p.x + 3, y: p.y + 3, w: p.w - 6, h: p.h - 6 };
        let hitReason = null;

        for (const l of world.lasers) {
          if (l.active && aabbOverlap(hurtbox, l)) {
            hitReason = 'laser';
            break;
          }
        }
        if (!hitReason) {
          for (const g of world.gates) {
            if (!g.open && g.hazard && !(g.closingWarn > 0) && aabbOverlap(hurtbox, g)) {
              hitReason = 'laser_gate';
              break;
            }
          }
        }
        if (!hitReason) {
          for (const d of world.drones) {
            const dBox = { x: d.x + 4, y: d.y + 4, w: d.w - 8, h: d.h - 8 };
            if (aabbOverlap(hurtbox, dBox)) {
              hitReason = 'drone';
              break;
            }
          }
        }
        if (!hitReason) {
          for (const saw of world.saws || []) {
            const dx = pxCenter - saw.x;
            const dy = pyCenter - saw.y;
            const lethalR = saw.r * 0.76 + 10;
            if (dx * dx + dy * dy <= lethalR * lethalR) {
              hitReason = 'saw';
              break;
            }
          }
        }
        if (!hitReason) {
          for (const pb of world.prismBeams || []) {
            if (!pb.active) continue;
            const stepA = (Math.PI * 2) / pb.arms;
            for (let k = 0; k < pb.arms; k++) {
              const a = pb.angle + k * stepA;
              const x2 = pb.x + Math.cos(a) * pb.length;
              const y2 = pb.y + Math.sin(a) * pb.length;
              if (pointSegmentDistSq(pxCenter, pyCenter, pb.x, pb.y, x2, y2) <= 13 * 13) {
                hitReason = 'prism_beam';
                break;
              }
            }
            if (hitReason) break;
          }
        }
        if (!hitReason && world.boss && !world.boss.defeated && world.boss.active) {
          const b = world.boss;
          for (const pr of b.projectiles) {
            const prBox = { x: pr.x - 6, y: pr.y - 6, w: 12, h: 12 };
            if (aabbOverlap(hurtbox, prBox)) {
              hitReason = 'boss_orb';
              break;
            }
          }
          if (!hitReason && b.beam.state === 'firing') {
            const beamBox = { x: b.beam.x1, y: b.beam.y - 9, w: b.beam.x2 - b.beam.x1, h: 18 };
            if (aabbOverlap(hurtbox, beamBox)) {
              hitReason = 'boss_beam';
            }
          }
          if (!hitReason && b.prismPhase) {
            const armCount = b.hp <= 2 ? 3 : 2;
            const stepA = (Math.PI * 2) / armCount;
            const len = b.prismLength || 210;
            for (let k = 0; k < armCount; k++) {
              const a = (b.prismAngle || 0) + k * stepA;
              const x1 = b.x + Math.cos(a) * 38;
              const y1 = b.y + Math.sin(a) * 38;
              const x2 = b.x + Math.cos(a) * len;
              const y2 = b.y + Math.sin(a) * len;
              if (pointSegmentDistSq(pxCenter, pyCenter, x1, y1, x2, y2) <= 13 * 13) {
                hitReason = 'boss_prism';
                break;
              }
            }
          }
        }

        if (hitReason) {
          if (p.shieldReady) {
            p.shieldReady = false;
            p.invulnTimer = 1.0 + (chips && chips.invulnBonus ? chips.invulnBonus : 0);
            p.vy = -p.gravityDir * 240;
            events.push({ type: 'shield_break', reason: hitReason, x: pxCenter, y: pyCenter });
          } else {
            p.dead = true;
            events.push({ type: 'death', reason: hitReason, x: pxCenter, y: pyCenter });
            return events;
          }
        }
      }

      // 9. Energy Portal (Level Completion)
      if (aabbOverlap(p, world.portal)) {
        events.push({
          type: 'portal',
          x: world.portal.x + world.portal.w * 0.5,
          y: world.portal.y + world.portal.h * 0.5,
        });
      }

      return events;
    }

    /**
     * Compute final score and grade for a completed level.
     */
    static applyRemoteCoopSwitch(world, targetGateId, duration) {
      if (!world || !targetGateId) return false;
      let affected = false;
      for (const sw of world.switches || []) {
        if (sw.targetGateId === targetGateId) {
          sw.activated = true;
          if (duration > 0 || sw.duration > 0) {
            const d = duration > 0 ? duration : sw.duration;
            sw.timer = Math.max(sw.timer || 0, d);
            sw.lastTickSec = Math.ceil(sw.timer) + 1;
          }
          affected = true;
        }
      }
      for (const g of world.gates || []) {
        if (g.id === targetGateId) {
          g.open = true;
          g.pendingClose = false;
          g.closingWarn = 0;
          affected = true;
        }
      }
      for (const l of world.lasers || []) {
        if (l.gateId === targetGateId) {
          l.disabled = true;
          l.active = false;
          l.warning = false;
          affected = true;
        }
      }
      return affected;
    }

    static applyRemoteCoopAid(world) {
      if (!world || !world.player || world.player.dead) return false;
      const p = world.player;
      p.shieldReady = true;
      p.airFlipsLeft = p.maxAirFlips || 1;
      p.flipFlash = 1.0;
      world.score = (world.score || 0) + 120;
      return true;
    }

    static evaluateClear(world) {
      const C = GS.CONFIG;
      const parTime = world.levelDef.parTime || 45;
      const timeRatio = Math.max(0, Math.min(1, (parTime * 1.8 - world.levelElapsed) / (parTime * 0.9)));
      const timeBonus = Math.round(timeRatio * C.SCORE_TIME_BONUS_MAX);
      const deathPenalty = world.deaths * C.SCORE_DEATH_PENALTY;
      const noDeathBonus = world.deaths === 0 ? C.SCORE_NO_DEATH_BONUS : 0;
      const maxCombo = world.maxCombo || 0;
      const comboBonus = Math.min(600, maxCombo * 30);

      const baseScore = Math.max(
        200,
        world.score + C.SCORE_LEVEL_CLEAR + timeBonus + noDeathBonus + comboBonus - deathPenalty
      );
      const mutatorMultiplier = world.mutatorMultiplier || 1.0;
      const finalScore = Math.round(baseScore * mutatorMultiplier);

      // Rank calculation based on crystals, time, and deaths
      const crystalPct = world.totalCrystals > 0 ? world.crystalsCollected / world.totalCrystals : 1;
      let rankScore = 0;
      if (world.levelElapsed <= parTime) rankScore += 40;
      else if (world.levelElapsed <= parTime * 1.35) rankScore += 28;
      else if (world.levelElapsed <= parTime * 1.8) rankScore += 18;
      else rankScore += 10;

      rankScore += Math.round(crystalPct * 35);
      if (world.deaths === 0) rankScore += 25;
      else if (world.deaths <= 2) rankScore += 16;
      else if (world.deaths <= 5) rankScore += 8;
      if (world.relicCollected) rankScore += 10;

      let rank = 'C';
      if (rankScore >= 88) rank = 'S';
      else if (rankScore >= 70) rank = 'A';
      else if (rankScore >= 50) rank = 'B';

      return {
        levelId: world.levelId,
        levelName: world.levelDef.name,
        score: finalScore,
        baseScore,
        mutators: Array.isArray(world.mutators) ? world.mutators.slice() : [],
        mutatorMultiplier,
        time: world.levelElapsed,
        deaths: world.deaths,
        crystalsCollected: world.crystalsCollected,
        totalCrystals: world.totalCrystals,
        relicCollected: world.relicCollected,
        timeBonus,
        noDeathBonus,
        maxCombo,
        comboBonus,
        rank,
      };
    }
  }

  GS.PhysicsEngine = PhysicsEngine;
  GS.aabbOverlap = aabbOverlap;
})(typeof window !== 'undefined' ? window : globalThis);

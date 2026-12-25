(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  /**
   * Build a clean tile grid without manual ASCII alignment mistakes.
   * '#' = solid tile, '.' = empty space
   */
  function createGrid(cols, rows) {
    const g = [];
    for (let r = 0; r < rows; r++) {
      g.push(new Array(cols).fill('.'));
    }
    const api = {
      fill(c1, r1, c2, r2, ch) {
        const val = ch === undefined ? '#' : ch;
        for (let r = Math.max(0, r1); r <= Math.min(rows - 1, r2); r++) {
          for (let c = Math.max(0, c1); c <= Math.min(cols - 1, c2); c++) {
            g[r][c] = val;
          }
        }
        return api;
      },
      clear(c1, r1, c2, r2) {
        return api.fill(c1, r1, c2, r2, '.');
      },
      border(top, bottom) {
        // Left & right walls
        api.fill(0, 0, 0, rows - 1, '#');
        api.fill(cols - 1, 0, cols - 1, rows - 1, '#');
        if (top !== false) api.fill(0, 0, cols - 1, 0, '#');
        if (bottom !== false) api.fill(0, rows - 1, cols - 1, rows - 1, '#');
        return api;
      },
      build() {
        return g.map((row) => row.join(''));
      },
    };
    return api;
  }

  // =========================================================================
  // LEVEL 1: 引力觉醒 (Gravity Awakening)
  // Teaches movement, jump, gravity flip, ceiling walk, checkpoint, moving platform,
  // flux ring, kinetic bumper, crumble bridge & hidden relic
  // =========================================================================
  function buildLevel1() {
    const g = createGrid(78, 15).border(true, true);
    // Floor thick base at row 13-14, ceiling at row 0-1
    g.fill(1, 13, 76, 14, '#');
    g.fill(1, 0, 76, 1, '#');

    // Step obstacle for basic jump practice
    g.fill(8, 12, 9, 12, '#');

    // Pit 1 (cols 15..23): bottom abyss -> forces gravity flip to ceiling
    g.clear(15, 13, 23, 14);

    // Mid-section baffle wall (cols 30..31, rows 7..12) + hidden relic ceiling alcove
    g.fill(30, 7, 31, 12, '#');
    g.clear(31, 1, 35, 1); // recessed ceiling pocket for hidden data core
    g.fill(35, 2, 35, 4, '#'); // framing rib

    // Chamber 2 (cols 38..49): lower laser bay with moving platform + optional ceiling path
    g.clear(38, 13, 49, 13); // sunken laser floor at row 13
    g.fill(43, 2, 44, 4, '#'); // hanging bulkhead

    // Chamber 3 (cols 57..70): Kinetic Bumper & Crumble Trial
    g.clear(58, 13, 69, 13); // lower laser bay
    g.fill(63, 2, 64, 4, '#'); // upper framing bulkhead

    // Raised exit platform
    g.fill(71, 12, 76, 14, '#');

    return {
      id: 1,
      code: 'SECTOR 01',
      name: '引力觉醒',
      subtitle: 'Gravity Awakening',
      description: '适应引力反转装置，掌握基础移动、天花板穿梭、碎裂踏板与量子弹射。',
      themeIndex: 0,
      parTime: 42,
      spawn: { x: 2, y: 12, gravityDir: 1 },
      portal: { x: 74, y: 10 },
      grid: g.build(),
      hints: [
        { x: 4, y: 10.2, text: 'A / D 移动 · W 跳跃', touchText: '◀ / ▶ 移动 · ▲ 跳跃' },
        { x: 13.5, y: 9.8, text: 'SPACE 反转重力', touchText: '点击 ⇅ 反转重力' },
        { x: 25.5, y: 5.5, text: '再次 SPACE 回到地面', touchText: '再次点击 ⇅ 回到地面' },
        { x: 52, y: 6.2, text: '穿过充能环恢复空中反转' },
        { x: 60.5, y: 8.8, text: '撞击绿色弹射球可弹飞并刷新空中反转！' },
      ],
      platforms: [
        { x: 39, y: 8.2, endX: 46, endY: 8.2, w: 3, h: 0.45, speed: 1.15, phase: 0 },
      ],
      crumblePlatforms: [
        { x: 58.6, y: 10.6, w: 2.6, h: 0.48, shakeDur: 0.78, respawnDur: 2.4 },
      ],
      bumpers: [
        { x: 63.5, y: 9.8, vx: 300, vy: -360 },
        { x: 67.5, y: 6.8, vx: 290, vy: 220 },
      ],
      saws: [
        { x: 65.5, y: 11.4, r: 0.5 },
      ],
      lasers: [
        { x: 38.2, y: 13.35, w: 11.6, h: 0.35, period: 0 },
        { x: 58.2, y: 13.35, w: 11.6, h: 0.35, period: 0 },
        { x: 61.85, y: 2, w: 0.3, h: 5.5, period: 2.9, onDuration: 1.05, phase: 0.4 },
      ],
      drones: [],
      switches: [],
      gates: [],
      fluxRings: [
        { x: 52, y: 8.2, boostX: 360 },
      ],
      boostPads: [
        { x: 56.2, y: 12.55, w: 1.3, h: 0.45, vx: 230, vy: -520 },
      ],
      checkpoints: [
        { x: 26, y: 11.5, gravityDir: 1 },
        { x: 54.2, y: 11.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 6, y: 11.5 },
        { x: 11, y: 11.5 },
        { x: 17, y: 2.5 },
        { x: 21, y: 2.5 },
        { x: 33, y: 5.5 },
        { x: 42, y: 6.5 },
        { x: 46, y: 6.5 },
        { x: 59.5, y: 8.8 },
        { x: 63.5, y: 6.8 },
        { x: 67.5, y: 9.5 },
        { x: 70.5, y: 9.5 },
        { x: 72.2, y: 10.5 },
      ],
      relics: [
        { x: 33, y: 1.5 }, // Hidden in ceiling alcove behind baffle
      ],
    };
  }

  // =========================================================================
  // LEVEL 2: 危险走廊 (Hazard Corridor)
  // Static & pulsed lasers, patrol drones, orbital saw, security switch/gate & bumper finale
  // =========================================================================
  function buildLevel2() {
    const g = createGrid(88, 15).border(true, true);
    g.fill(1, 13, 86, 14, '#');
    g.fill(1, 0, 86, 1, '#');

    // Alternating floor & ceiling laser bays
    g.clear(8, 13, 11, 13);
    g.clear(13, 1, 16, 1);

    // Mid-corridor divider pillars for pulsed lasers
    g.fill(22, 1, 22, 2, '#');
    g.fill(26, 12, 26, 12, '#');
    g.fill(30, 1, 30, 2, '#');

    // Security Puzzle Chamber (cols 35..49)
    g.fill(37, 6, 46, 6, '#');
    g.fill(47, 1, 47, 5, '#');
    g.clear(47, 2, 47, 3);
    g.fill(49, 2, 49, 5, '#');

    // Chasm 1 (cols 53..64)
    g.clear(53, 13, 64, 13);
    g.fill(57, 2, 60, 3, '#');

    // Section 4 (cols 69..82): Orbital Saw & Bumper Corridor
    g.clear(69, 13, 81, 13);
    g.clear(73, 1, 77, 1);

    return {
      id: 2,
      code: 'SECTOR 02',
      name: '危险走廊',
      subtitle: 'Hazard Corridor',
      description: '躲避脉冲激光、巡逻无人机与轨道旋刃，启动安全终端并借弹射球突破尾廊。',
      themeIndex: 1,
      parTime: 56,
      spawn: { x: 2, y: 12, gravityDir: 1 },
      portal: { x: 84, y: 11 },
      grid: g.build(),
      hints: [
        { x: 9.5, y: 8.5, text: '交替反转避开地顶激光' },
        { x: 24, y: 6.2, text: '观察激光充能提示线' },
        { x: 39, y: 4.5, text: '激活终端解除前方屏障' },
        { x: 70.5, y: 7.5, text: '小心轨道旋刃 · 借弹射球跃过脉冲尾廊' },
      ],
      platforms: [
        { x: 53.5, y: 9.5, endX: 57.5, endY: 9.5, w: 2.6, h: 0.45, speed: 1.35, phase: 0 },
        { x: 61.5, y: 7.5, endX: 58.2, endY: 7.5, w: 2.6, h: 0.45, speed: 1.35, phase: 1.4 },
      ],
      crumblePlatforms: [
        { x: 70.2, y: 10.2, w: 2.6, h: 0.48, shakeDur: 0.74, respawnDur: 2.4 },
      ],
      bumpers: [
        { x: 33.5, y: 7.2, vx: 220, vy: -360 },
        { x: 74.2, y: 9.2, vx: 310, vy: -320 },
        { x: 79.2, y: 6.5, vx: 290, vy: 220 },
      ],
      saws: [
        { x: 20.2, y: 6.8, r: 0.5 },
        { x: 76.6, y: 8.8, r: 0.52, orbitRadius: 1.9, orbitSpeed: 1.45, phase: 0.5 },
      ],
      lasers: [
        // Static alternating trenches
        { x: 8.1, y: 13.35, w: 3.8, h: 0.35, period: 0 },
        { x: 13.1, y: 1.3, w: 3.8, h: 0.35, period: 0 },
        // Pulsed vertical lasers
        { x: 22.35, y: 3, w: 0.3, h: 10, period: 2.75, onDuration: 1.2, phase: 0 },
        { x: 26.35, y: 2, w: 0.3, h: 10, period: 2.75, onDuration: 1.2, phase: 0.9 },
        { x: 30.35, y: 3, w: 0.3, h: 10, period: 2.75, onDuration: 1.2, phase: 1.8 },
        // Pulsed laser guarding the switch catwalk
        { x: 41.35, y: 2, w: 0.3, h: 4, period: 2.6, onDuration: 1.1, phase: 0.4 },
        // Chasm floor trench
        { x: 53.1, y: 13.35, w: 11.8, h: 0.35, period: 0 },
        // Finale corridor trenches & pulse gate
        { x: 69.1, y: 13.35, w: 12.8, h: 0.35, period: 0 },
        { x: 73.1, y: 1.3, w: 4.8, h: 0.35, period: 0 },
        { x: 80.35, y: 2, w: 0.3, h: 10.5, period: 2.7, onDuration: 1.05, phase: 0.6 },
      ],
      drones: [
        { x: 21, y: 3.2, endX: 29, endY: 3.2, w: 0.75, h: 0.75, speed: 1.3, phase: 0 },
        { x: 58.6, y: 4.5, endX: 58.6, endY: 11.5, w: 0.75, h: 0.75, speed: 1.55, phase: 0.7 },
      ],
      switches: [
        { id: 'sw_2a', x: 44.5, y: 5.05, targetGateId: 'gate_2a' },
      ],
      gates: [
        { id: 'gate_2a', x: 47.25, y: 6, w: 0.5, h: 7, hazard: true },
      ],
      fluxRings: [
        { x: 35.2, y: 9.2, boostX: 260 },
      ],
      boostPads: [
        { x: 67.4, y: 12.55, w: 1.3, h: 0.45, vx: 260, vy: -520 },
      ],
      checkpoints: [
        { x: 18.5, y: 11.5, gravityDir: 1 },
        { x: 50.5, y: 11.5, gravityDir: 1 },
        { x: 65.8, y: 11.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 9.5, y: 2.6 },
        { x: 14.5, y: 11.5 },
        { x: 24, y: 11.5 },
        { x: 28, y: 2.6 },
        { x: 32, y: 11.5 },
        { x: 39, y: 4.5 },
        { x: 43, y: 4.5 },
        { x: 55.5, y: 7.5 },
        { x: 61, y: 5.5 },
        { x: 66.5, y: 9.2 },
        { x: 71.5, y: 8.5 },
        { x: 75.5, y: 5.5 },
        { x: 78.8, y: 9.5 },
        { x: 82.2, y: 11.5 },
      ],
      relics: [
        { x: 48, y: 2.5 }, // Hidden alcove past upper switch wall
      ],
    };
  }

  // =========================================================================
  // LEVEL 3: 能量迷宫 (Energy Labyrinth)
  // Multi-tier gravity maze + chained Flux Ring aerial void crossing + switch vault + Low-G Pinball Gallery
  // =========================================================================
  function buildLevel3() {
    const g = createGrid(92, 18).border(true, true);
    g.fill(1, 16, 90, 17, '#');
    g.fill(1, 0, 90, 1, '#');

    // Section 1: S-curve offset baffles (cols 6..20)
    g.fill(8, 2, 9, 10, '#');
    g.fill(13, 8, 14, 15, '#');
    g.fill(18, 2, 19, 10, '#');

    // Section 2: Split quantum chamber (cols 23..37)
    g.fill(25, 9, 35, 9, '#');
    g.fill(30, 2, 30, 5, '#');
    g.fill(30, 13, 30, 15, '#');

    // Section 3: Wide Anti-Gravity Flux Chasm (cols 39..54)
    g.clear(39, 16, 54, 17);
    g.clear(39, 0, 54, 1);
    g.fill(42, 12, 44, 12, '#');
    g.fill(46, 5, 48, 5, '#');
    g.fill(50, 12, 52, 12, '#');
    g.fill(46, 1, 48, 1, '#');

    // Section 4: Vertical Switch Chamber (cols 56..73)
    g.fill(66, 8, 73, 8, '#');
    g.fill(66, 9, 66, 15, '#');
    g.fill(59, 12, 62, 12, '#');
    g.fill(60, 5, 64, 5, '#');

    // Section 5: Low-G Pinball Gallery (cols 74..90)
    g.clear(74, 16, 85, 16);
    g.fill(78, 2, 79, 4, '#');
    g.fill(83, 12, 84, 15, '#');

    return {
      id: 3,
      code: 'SECTOR 03',
      name: '能量迷宫',
      subtitle: 'Energy Labyrinth',
      description: '穿越多层引力隔舱，利用充能环与低重力弹球矩阵跨越能量裂谷。',
      themeIndex: 2,
      parTime: 68,
      spawn: { x: 2, y: 15, gravityDir: 1 },
      portal: { x: 88, y: 14 },
      grid: g.build(),
      hints: [
        { x: 11, y: 6.2, text: '利用隔板规划反转路径' },
        { x: 40.5, y: 9.2, text: '充能环可连续空中反转' },
        { x: 61, y: 3.5, text: '启动上方终端开启能量门' },
        { x: 75.5, y: 6.5, text: '低重力弹球区 · 借弹射球穿梭旋刃阵！' },
      ],
      platforms: [
        { x: 26, y: 13.5, endX: 33.2, endY: 13.5, w: 2.4, h: 0.45, speed: 1.4, phase: 0 },
      ],
      crumblePlatforms: [
        { x: 75.5, y: 11.2, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.5 },
      ],
      bumpers: [
        { x: 16, y: 12.2, vx: 220, vy: -380 },
        { x: 76.5, y: 8.2, vx: 280, vy: 210 },
        { x: 80.5, y: 11.5, vx: 300, vy: -350 },
        { x: 84.5, y: 6.5, vx: 270, vy: 220 },
      ],
      saws: [
        { x: 34, y: 11.2, r: 0.48 },
        { x: 79.5, y: 6.8, r: 0.52, orbitRadius: 1.6, orbitSpeed: 1.4, phase: 0 },
        { x: 85.2, y: 10.8, r: 0.52, orbitRadius: 1.5, orbitSpeed: -1.45, phase: 1.2 },
      ],
      gravityZones: [
        { x: 74, y: 2, w: 12, h: 14, mode: 'lowg' },
      ],
      lasers: [
        { x: 13.35, y: 2, w: 0.3, h: 2.5, period: 2.6, onDuration: 1.1, phase: 0 },
        { x: 27.5, y: 15.6, w: 6.5, h: 0.35, period: 0 },
        { x: 32.5, y: 2, w: 0.3, h: 7, period: 2.7, onDuration: 1.15, phase: 0.8 },
        { x: 63.35, y: 9, w: 0.3, h: 7, period: 2.5, onDuration: 1.0, phase: 0.5 },
        { x: 74.1, y: 16.35, w: 11.8, h: 0.35, period: 0 },
      ],
      drones: [
        { x: 26.5, y: 4.5, endX: 34, endY: 4.5, w: 0.75, h: 0.75, speed: 1.45, phase: 0 },
        { x: 58, y: 8.2, endX: 64.5, endY: 8.2, w: 0.75, h: 0.75, speed: 1.5, phase: 1.2 },
      ],
      switches: [
        { id: 'sw_3a', x: 62.5, y: 4.05, targetGateId: 'gate_3a' },
      ],
      gates: [
        { id: 'gate_3a', x: 66.25, y: 2, w: 0.5, h: 6, hazard: true },
      ],
      fluxRings: [
        { x: 40.2, y: 11.5, boostX: 290 },
        { x: 45, y: 8.5, boostX: 290 },
        { x: 49.2, y: 8.5, boostX: 290 },
        { x: 53.5, y: 11.5, boostX: 280 },
      ],
      boostPads: [
        { x: 57.2, y: 15.55, w: 1.3, h: 0.45, vx: 120, vy: -680 },
      ],
      checkpoints: [
        { x: 21.5, y: 14.5, gravityDir: 1 },
        { x: 55.5, y: 14.5, gravityDir: 1 },
        { x: 70, y: 6.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 6, y: 3 },
        { x: 11, y: 14.5 },
        { x: 16, y: 3 },
        { x: 27, y: 7.5 },
        { x: 33, y: 7.5 },
        { x: 29, y: 12 },
        { x: 43, y: 10.5 },
        { x: 47, y: 6.5 },
        { x: 51, y: 10.5 },
        { x: 60.5, y: 10.5 },
        { x: 60.5, y: 3.5 },
        { x: 69, y: 6.5 },
        { x: 76.5, y: 4.5 },
        { x: 80.5, y: 14 },
        { x: 82.5, y: 6.5 },
        { x: 86.5, y: 14 },
      ],
      relics: [
        { x: 47, y: 2.5 }, // Suspended above upper chasm island
      ],
    };
  }

  // =========================================================================
  // LEVEL 4: 失控实验室 (Runaway Lab)
  // Boost pads, synchronized platforms, containment gauntlet & experimental warp bay
  // =========================================================================
  function buildLevel4() {
    const g = createGrid(98, 18).border(true, true);
    g.fill(1, 16, 96, 17, '#');
    g.fill(1, 0, 96, 1, '#');

    // Section 1: Containment Launch Bay (cols 1..22)
    g.clear(10, 16, 21, 16);
    g.fill(10, 8, 25, 8, '#');
    g.fill(16, 2, 16, 4, '#');

    // Section 2: Synchronized Reactor Shaft (cols 26..44)
    g.clear(26, 16, 44, 17);
    g.fill(45, 16, 96, 17, '#');

    // Section 3: High-Speed Kinetic Gauntlet (cols 46..63)
    g.clear(49, 16, 61, 16);
    g.fill(51, 9, 53, 9, '#');
    g.fill(57, 9, 59, 9, '#');
    g.fill(51, 5, 58, 5, '#');
    g.clear(54, 5, 55, 5);

    // Section 4: Vertical Elevator & Blast Gate (cols 64..76)
    g.fill(70, 6, 75, 6, '#');
    g.fill(75, 2, 75, 8, '#');
    g.clear(66, 16, 70, 16);

    // Section 5: Runaway Warp & Crumble Containment (cols 78..96)
    g.clear(80, 16, 92, 16);
    g.fill(86, 2, 86, 10, '#'); // upper containment bulkhead

    return {
      id: 4,
      code: 'SECTOR 04',
      name: '失控实验室',
      subtitle: 'Runaway Lab',
      description: '借力推进装置飞跃隔离舱，在同步平台、轨道旋刃与实验虫洞间高速穿行。',
      themeIndex: 3,
      parTime: 76,
      spawn: { x: 2, y: 15, gravityDir: 1 },
      portal: { x: 94, y: 14 },
      grid: g.build(),
      hints: [
        { x: 6.5, y: 12.8, text: '踩上推进垫高速升空' },
        { x: 27, y: 6.5, text: '把握移动平台与旋刃节奏' },
        { x: 67, y: 11.5, text: '乘坐垂直升降平台' },
        { x: 80, y: 10.5, text: '进入实验虫洞或碎裂桥冲刺出口！' },
      ],
      platforms: [
        { x: 27, y: 10.5, endX: 32, endY: 10.5, w: 2.8, h: 0.45, speed: 1.35, phase: 0 },
        { x: 35.5, y: 12.5, endX: 35.5, endY: 5.5, w: 2.8, h: 0.45, speed: 1.25, phase: 0.8 },
        { x: 39.5, y: 8.5, endX: 42.5, endY: 13.5, w: 2.8, h: 0.45, speed: 1.35, phase: 1.8 },
        { x: 66.8, y: 14.5, endX: 66.8, endY: 6.5, w: 2.6, h: 0.45, speed: 1.15, phase: 0 },
      ],
      crumblePlatforms: [
        { x: 81.2, y: 12.6, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
        { x: 88.2, y: 11.8, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
      ],
      wormholes: [
        { id: 'wh_4a_in', pairId: 'lab4', slot: 'A', x: 83.2, y: 5.2, exitVx: -140, exitVy: 0 },
        { id: 'wh_4a_out', pairId: 'lab4', slot: 'B', x: 89.5, y: 6.2, exitVx: 260, exitVy: 0 },
      ],
      bumpers: [
        { x: 54.5, y: 12.2, vx: 0, vy: -440 },
        { x: 85.2, y: 12.8, vx: 260, vy: -320 },
      ],
      saws: [
        { x: 38.2, y: 7.5, r: 0.5, orbitRadius: 1.8, orbitSpeed: 1.35, phase: 0.3 },
        { x: 86.2, y: 13.2, r: 0.52, orbitRadius: 1.5, orbitSpeed: -1.5, phase: 0.8 },
      ],
      lasers: [
        { x: 10.1, y: 16.35, w: 11.8, h: 0.35, period: 0 },
        { x: 13.35, y: 2, w: 0.3, h: 6, period: 2.5, onDuration: 1.0, phase: 0 },
        { x: 19.35, y: 2, w: 0.3, h: 6, period: 2.5, onDuration: 1.0, phase: 1.25 },
        { x: 49.1, y: 16.35, w: 12.8, h: 0.35, period: 0 },
        { x: 54.85, y: 6, w: 0.3, h: 9.5, period: 2.7, onDuration: 1.1, phase: 0.4 },
        { x: 60.85, y: 2, w: 0.3, h: 13.5, period: 2.7, onDuration: 1.1, phase: 1.6 },
        { x: 66.1, y: 16.35, w: 4.8, h: 0.35, period: 0 },
        { x: 80.1, y: 16.35, w: 12.8, h: 0.35, period: 0 },
        { x: 91.35, y: 2, w: 0.3, h: 13.5, period: 2.6, onDuration: 1.0, phase: 0.5 },
      ],
      drones: [
        { x: 31.5, y: 3.5, endX: 31.5, endY: 13, w: 0.75, h: 0.75, speed: 1.4, phase: 0 },
        { x: 40, y: 3.2, endX: 44, endY: 3.2, w: 0.75, h: 0.75, speed: 1.6, phase: 1.0 },
        { x: 71, y: 10.5, endX: 71, endY: 14.8, w: 0.75, h: 0.75, speed: 1.5, phase: 0.5 },
        { x: 88, y: 3.5, endX: 93, endY: 3.5, w: 0.75, h: 0.75, speed: 1.5, phase: 0.2 },
      ],
      switches: [
        { id: 'sw_4a', x: 73.2, y: 5.05, targetGateId: 'gate_4a' },
      ],
      gates: [
        { id: 'gate_4a', x: 75.25, y: 9, w: 0.5, h: 7, hazard: true },
      ],
      fluxRings: [
        { x: 49.5, y: 11.2, boostX: 340 },
        { x: 55.2, y: 7.5, boostX: 340 },
        { x: 61.5, y: 11.2, boostX: 300 },
        { x: 88.5, y: 9.2, boostX: 280 },
      ],
      boostPads: [
        { x: 7.2, y: 15.55, w: 1.5, h: 0.45, vx: 210, vy: -760 },
        { x: 47.4, y: 15.55, w: 1.3, h: 0.45, vx: 380, vy: -520 },
        { x: 78.6, y: 15.55, w: 1.3, h: 0.45, vx: 240, vy: -600 },
      ],
      checkpoints: [
        { x: 23, y: 6.5, gravityDir: 1 },
        { x: 45.5, y: 14.5, gravityDir: 1 },
        { x: 63.5, y: 14.5, gravityDir: 1 },
        { x: 77, y: 14.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 8, y: 10 },
        { x: 11.5, y: 6.5 },
        { x: 17.5, y: 6.5 },
        { x: 21.5, y: 3.2 },
        { x: 29.5, y: 8.5 },
        { x: 36.8, y: 4.5 },
        { x: 41, y: 11.5 },
        { x: 52, y: 7.5 },
        { x: 58, y: 7.5 },
        { x: 62.5, y: 14.5 },
        { x: 68, y: 9.5 },
        { x: 71.5, y: 4.5 },
        { x: 73, y: 14.5 },
        { x: 82.2, y: 10.2 },
        { x: 84.5, y: 3.5 },
        { x: 89.2, y: 9.8 },
        { x: 92.2, y: 8.2 },
        { x: 93, y: 14.5 },
      ],
      relics: [
        { x: 54.5, y: 3 }, // Hidden upper containment chamber
      ],
    };
  }

  // =========================================================================
  // LEVEL 5: 核心突破 (Core Breach)
  // Grand Chapter 1 finale: dual switches, flux run, reactor tower & singularity overdrive sprint
  // =========================================================================
  function buildLevel5() {
    const g = createGrid(112, 19).border(true, true);
    g.fill(1, 17, 110, 18, '#');
    g.fill(1, 0, 110, 1, '#');

    // Section 1: Core Entry Gauntlet (cols 1..22)
    g.clear(7, 17, 10, 17);
    g.clear(13, 1, 16, 1);
    g.fill(18, 10, 19, 16, '#');

    // Section 2: Dual-Platform Flux Chasm (cols 24..44)
    g.clear(25, 17, 43, 18);
    g.fill(32, 3, 36, 3, '#');
    g.fill(38, 12, 41, 12, '#');

    // Section 3: Singularity Tower (cols 46..68) — dual switch core puzzle
    g.fill(49, 7, 56, 7, '#');
    g.fill(59, 12, 65, 12, '#');
    g.fill(56, 2, 56, 5, '#');
    g.fill(61, 2, 61, 5, '#');
    g.clear(57, 1, 60, 1);
    g.fill(66, 2, 66, 10, '#');
    g.fill(57, 7, 57, 12, '#');

    // Section 4: Reactor Run (cols 69..90)
    g.clear(72, 17, 86, 17);
    g.fill(87, 10, 90, 18, '#'); // mid singularity relay podium

    // Section 5: Singularity Overdrive Finale (cols 91..110)
    g.clear(91, 17, 105, 17);
    g.clear(96, 1, 101, 1);
    g.fill(106, 10, 110, 18, '#'); // final singularity podium

    return {
      id: 5,
      code: 'SECTOR 05',
      name: '核心突破',
      subtitle: 'Core Breach',
      description: '综合运用所有反重力技巧，突破双核防线与奇点共振终幕，抵达零界奇点。',
      themeIndex: 4,
      parTime: 90,
      spawn: { x: 2, y: 16, gravityDir: 1 },
      portal: { x: 108, y: 8 },
      grid: g.build(),
      hints: [
        { x: 11.5, y: 8.5, text: '进入核心区域 · 保持节奏' },
        { x: 49.5, y: 5.5, text: '依次解锁两处核心终端' },
        { x: 70.5, y: 12.2, text: '穿过反应堆连跳抵达中继台' },
        { x: 92, y: 8.2, text: '终幕冲刺 · 借失重弹射阵跃向奇点！' },
      ],
      platforms: [
        { x: 25.5, y: 13.5, endX: 30, endY: 10.5, w: 2.6, h: 0.45, speed: 1.35, phase: 0 },
        { x: 46.5, y: 15.5, endX: 46.5, endY: 7.5, w: 2.2, h: 0.45, speed: 1.2, phase: 0 },
        { x: 79, y: 11.5, endX: 84, endY: 9.5, w: 2.8, h: 0.45, speed: 1.35, phase: 0.5 },
      ],
      crumblePlatforms: [
        { x: 92.2, y: 11.2, w: 2.6, h: 0.48, shakeDur: 0.7, respawnDur: 2.4 },
        { x: 101.2, y: 11.2, w: 2.6, h: 0.48, shakeDur: 0.7, respawnDur: 2.4 },
      ],
      bumpers: [
        { x: 34, y: 10.2, vx: 290, vy: -260 },
        { x: 96.2, y: 11.8, vx: 320, vy: -340 },
        { x: 100.2, y: 6.5, vx: 300, vy: 220 },
      ],
      saws: [
        { x: 61, y: 14.2, r: 0.5, orbitRadius: 1.4, orbitSpeed: 1.45, phase: 0.2 },
        { x: 95.8, y: 7.2, r: 0.52, orbitRadius: 1.6, orbitSpeed: 1.5, phase: 0 },
        { x: 103.2, y: 7.5, r: 0.52, orbitRadius: 1.6, orbitSpeed: -1.5, phase: 1.4 },
      ],
      gravityZones: [
        { x: 93, y: 2, w: 11, h: 15, mode: 'lowg' },
      ],
      lasers: [
        { x: 7.1, y: 17.35, w: 3.8, h: 0.35, period: 0 },
        { x: 13.1, y: 1.3, w: 3.8, h: 0.35, period: 0 },
        { x: 18.35, y: 2, w: 0.3, h: 8, period: 2.5, onDuration: 1.05, phase: 0.3 },
        { x: 52.35, y: 2, w: 0.3, h: 5, period: 2.5, onDuration: 1.0, phase: 0 },
        { x: 62.35, y: 2, w: 0.3, h: 10, period: 2.7, onDuration: 1.1, phase: 1.1 },
        { x: 72.1, y: 17.35, w: 14.8, h: 0.35, period: 0 },
        { x: 76.35, y: 2, w: 0.3, h: 14.5, period: 2.6, onDuration: 1.05, phase: 0.6 },
        { x: 83.35, y: 2, w: 0.3, h: 14.5, period: 2.6, onDuration: 1.05, phase: 1.9 },
        { x: 91.1, y: 17.35, w: 14.8, h: 0.35, period: 0 },
        { x: 96.1, y: 1.3, w: 5.8, h: 0.35, period: 0 },
      ],
      drones: [
        { x: 11.5, y: 4.5, endX: 11.5, endY: 13.5, w: 0.75, h: 0.75, speed: 1.5, phase: 0 },
        { x: 34, y: 6.5, endX: 34, endY: 14, w: 0.75, h: 0.75, speed: 1.45, phase: 0.9 },
        { x: 59, y: 8.2, endX: 64.5, endY: 8.2, w: 0.75, h: 0.75, speed: 1.5, phase: 0.4 },
        { x: 79.5, y: 4, endX: 85.5, endY: 4, w: 0.75, h: 0.75, speed: 1.65, phase: 1.3 },
      ],
      switches: [
        { id: 'sw_5a', x: 54.2, y: 6.05, targetGateId: 'gate_5a' },
        { id: 'sw_5b', x: 63.6, y: 16.05, targetGateId: 'gate_5b' },
      ],
      gates: [
        { id: 'gate_5a', x: 57.25, y: 13, w: 0.5, h: 4, hazard: true },
        { id: 'gate_5b', x: 66.25, y: 11, w: 0.5, h: 6, hazard: true },
      ],
      fluxRings: [
        { x: 31.2, y: 7.5, boostX: 310 },
        { x: 36.8, y: 8.5, boostX: 310 },
        { x: 74, y: 11.5, boostX: 370 },
        { x: 78, y: 7.5, boostX: 350 },
        { x: 104.5, y: 8.5, boostX: 320 },
      ],
      boostPads: [
        { x: 40, y: 11.55, w: 1.3, h: 0.45, vx: 340, vy: -520 },
        { x: 70.5, y: 16.55, w: 1.4, h: 0.45, vx: 360, vy: -640 },
      ],
      checkpoints: [
        { x: 22.5, y: 15.5, gravityDir: 1 },
        { x: 44.5, y: 15.5, gravityDir: 1 },
        { x: 68, y: 15.5, gravityDir: 1 },
        { x: 88.2, y: 8.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 8.5, y: 3 },
        { x: 14.5, y: 15.5 },
        { x: 20.5, y: 5.5 },
        { x: 27.5, y: 9.5 },
        { x: 34, y: 5 },
        { x: 39.5, y: 10 },
        { x: 50.5, y: 5.5 },
        { x: 55.2, y: 15.5 },
        { x: 61, y: 10.5 },
        { x: 61, y: 15.5 },
        { x: 64.5, y: 5 },
        { x: 72.5, y: 12.5 },
        { x: 76, y: 7.5 },
        { x: 81.5, y: 7.5 },
        { x: 85.5, y: 8 },
        { x: 93.2, y: 9.2 },
        { x: 97.5, y: 8.5 },
        { x: 102, y: 9.2 },
        { x: 105, y: 6.5 },
        { x: 107, y: 8.5 },
      ],
      relics: [
        { x: 58.5, y: 2.2 }, // Hidden in Reactor Crown alcove
      ],
    };
  }

  // =========================================================================
  // LEVEL 6: 量子跃迁 (Quantum Warp) — Chapter 2 Opener
  // Paired Spatial Wormholes, Timed Crumble Platforms, Kinetic Bumpers & Warp Vault Finale
  // =========================================================================
  function buildLevel6() {
    const g = createGrid(96, 18).border(true, true);
    g.fill(1, 16, 94, 17, '#');
    g.fill(1, 0, 94, 1, '#');

    // Section 1: Crumble platform run over laser pit (cols 7..23)
    g.clear(7, 16, 22, 16);

    // Section 2: Solid Quantum Vault Wall (col 34, full floor-to-ceiling!)
    g.fill(34, 2, 34, 15, '#');
    g.fill(28, 7, 33, 7, '#');

    // Sealed Secret Relic Chamber (cols 44..49, rows 2..5)
    g.fill(43, 2, 43, 6, '#');
    g.fill(50, 2, 50, 6, '#');
    g.fill(43, 6, 50, 6, '#');

    // Section 3: Momentum Wormhole + Crumble Gauntlet (cols 54..72)
    g.clear(54, 16, 71, 16);
    g.fill(61, 8, 66, 8, '#');

    // Section 4: Twin Warp & Bumper Relay (cols 75..92)
    g.clear(76, 16, 90, 16);
    g.fill(83, 2, 83, 10, '#'); // bulkhead bypassed via warp or lower crumble

    return {
      id: 6,
      code: 'SECTOR 06',
      name: '量子跃迁',
      subtitle: 'Quantum Warp',
      description: '穿梭青橙配对空间虫洞绕过密封隔墙，在碎裂平台与量子弹射阵间精准连跳。',
      themeIndex: 5,
      parTime: 70,
      spawn: { x: 2, y: 15, gravityDir: 1 },
      portal: { x: 92, y: 14 },
      grid: g.build(),
      hints: [
        { x: 10.5, y: 11.5, text: '能量平台踩踏后会迅速碎裂' },
        { x: 30.5, y: 5.5, text: '进入青色虫洞穿越密封隔墙' },
        { x: 56, y: 11.2, text: '虫洞动量跃迁 · 保持方向' },
        { x: 76.5, y: 9.5, text: '利用尾段双虫洞与弹射球冲刺终点' },
      ],
      platforms: [
        { x: 77, y: 12.2, endX: 81.2, endY: 9.5, w: 2.5, h: 0.45, speed: 1.35, phase: 0 },
      ],
      crumblePlatforms: [
        { x: 8, y: 13.5, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.6 },
        { x: 13, y: 11.5, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.6 },
        { x: 18, y: 13.5, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.6 },
        { x: 67.5, y: 11.5, w: 2.6, h: 0.48, shakeDur: 0.7, respawnDur: 2.6 },
        { x: 86.2, y: 12.2, w: 2.6, h: 0.48, shakeDur: 0.7, respawnDur: 2.5 },
      ],
      wormholes: [
        { id: 'wh_6a_in', pairId: 'p6a', slot: 'A', x: 31.5, y: 5, exitVx: -180, exitVy: 0 },
        { id: 'wh_6a_out', pairId: 'p6a', slot: 'B', x: 37, y: 13.5, exitVx: 260, exitVy: 0 },
        { id: 'wh_6r_in', pairId: 'p6r', slot: 'A', x: 40.5, y: 3.5, exitVx: -160, exitVy: 0 },
        { id: 'wh_6r_out', pairId: 'p6r', slot: 'B', x: 45, y: 4, exitVx: 140, exitVy: 0 },
        { id: 'wh_6b_in', pairId: 'p6b', slot: 'A', x: 55.5, y: 13, exitVx: -180, exitVy: 0 },
        { id: 'wh_6b_out', pairId: 'p6b', slot: 'B', x: 62.5, y: 5.5, exitVx: 320, exitVy: -120 },
        { id: 'wh_6c_in', pairId: 'p6c', slot: 'A', x: 80.5, y: 4.8, exitVx: -160, exitVy: 0 },
        { id: 'wh_6c_out', pairId: 'p6c', slot: 'B', x: 86.2, y: 6.2, exitVx: 280, exitVy: -80 },
      ],
      bumpers: [
        { x: 42.5, y: 11.2, vx: -80, vy: -460 },
        { x: 83.2, y: 13.0, vx: 290, vy: -320 },
        { x: 89.2, y: 8.8, vx: 260, vy: 200 },
      ],
      saws: [
        { x: 16, y: 7.4, r: 0.5, orbitRadius: 1.7, orbitSpeed: 1.35, phase: 0.4 },
        { x: 84.8, y: 11.2, r: 0.52, orbitRadius: 1.5, orbitSpeed: 1.5, phase: 0.9 },
      ],
      gravityZones: [],
      lasers: [
        { x: 7.1, y: 16.35, w: 15.8, h: 0.35, period: 0 },
        { x: 54.1, y: 16.35, w: 17.8, h: 0.35, period: 0 },
        { x: 59.35, y: 2, w: 0.3, h: 13.5, period: 2.6, onDuration: 1.05, phase: 0.4 },
        { x: 66.35, y: 2, w: 0.3, h: 6, period: 2.5, onDuration: 1.0, phase: 1.3 },
        { x: 76.1, y: 16.35, w: 14.8, h: 0.35, period: 0 },
        { x: 88.85, y: 2, w: 0.3, h: 13.5, period: 2.6, onDuration: 1.0, phase: 0.7 },
      ],
      drones: [
        { x: 15, y: 4, endX: 21, endY: 4, w: 0.75, h: 0.75, speed: 1.35, phase: 0 },
        { x: 68, y: 4.5, endX: 68, endY: 10, w: 0.75, h: 0.75, speed: 1.45, phase: 0.7 },
      ],
      switches: [],
      gates: [],
      fluxRings: [
        { x: 26, y: 11, boostX: 240 },
        { x: 79.5, y: 7.2, boostX: 250 },
      ],
      boostPads: [
        { x: 38.5, y: 15.55, w: 1.3, h: 0.45, vx: 120, vy: -720 },
      ],
      checkpoints: [
        { x: 24.5, y: 14.5, gravityDir: 1 },
        { x: 51.5, y: 14.5, gravityDir: 1 },
        { x: 73, y: 14.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 9.2, y: 11.8 },
        { x: 14.2, y: 9.8 },
        { x: 19.2, y: 11.8 },
        { x: 29.5, y: 5.5 },
        { x: 39, y: 14 },
        { x: 47, y: 14 },
        { x: 53.5, y: 13 },
        { x: 64.5, y: 6.5 },
        { x: 68.8, y: 9.8 },
        { x: 78.2, y: 9.8 },
        { x: 81.5, y: 3.5 },
        { x: 87.2, y: 9.8 },
        { x: 89.5, y: 6 },
        { x: 91, y: 14 },
      ],
      relics: [
        { x: 48, y: 4 }, // Inside sealed quantum chamber via secret wormhole!
      ],
    };
  }

  // =========================================================================
  // LEVEL 7: 失重矩阵 (Zero-G Matrix)
  // Low-G Drift Fields, Forced Gravity Polarity Curtains, Bumpers & Dual Polarity Finale
  // =========================================================================
  function buildLevel7() {
    const g = createGrid(102, 18).border(true, true);
    g.fill(1, 16, 100, 17, '#');
    g.fill(1, 0, 100, 1, '#');

    // Section 1: Low-G Laser Matrix (cols 7..24)
    g.clear(8, 16, 23, 16);

    // Section 2: Polarity Curtain Gauntlet (cols 30..50)
    g.clear(32, 16, 48, 16);
    g.fill(38, 1, 42, 1, '#');

    // Section 3: Vertical Low-G Reactor & Switch Gate (cols 55..76)
    g.fill(69, 6, 75, 6, '#');
    g.fill(75, 2, 75, 9, '#');
    g.clear(58, 16, 71, 16);

    // Section 4: Polarity Wave & Bumper Gauntlet (cols 80..97)
    g.clear(80, 16, 95, 16);
    g.clear(86, 1, 91, 1);

    return {
      id: 7,
      code: 'SECTOR 07',
      name: '失重矩阵',
      subtitle: 'Zero-G Matrix',
      description: '在失重力场中优雅滑翔穿越激光与旋刃阵列，应对双极性幕墙与弹射碎裂连桥。',
      themeIndex: 6,
      parTime: 78,
      spawn: { x: 2, y: 15, gravityDir: 1 },
      portal: { x: 98, y: 14 },
      grid: g.build(),
      hints: [
        { x: 11, y: 10.5, text: '绿色力场进入低重力滑翔状态' },
        { x: 33.5, y: 8.5, text: '紫/青力场会强制切换重力极性' },
        { x: 64, y: 9.5, text: '利用失重区升空启动上方终端' },
        { x: 81.5, y: 9.2, text: '顺应极性力场交替弹射冲线！' },
      ],
      platforms: [
        { x: 34, y: 11, endX: 43, endY: 11, w: 2.8, h: 0.45, speed: 1.3, phase: 0 },
        { x: 88, y: 10.8, endX: 93, endY: 10.8, w: 2.6, h: 0.45, speed: 1.35, phase: 0.6 },
      ],
      crumblePlatforms: [
        { x: 45, y: 12.5, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.5 },
        { x: 62, y: 10.5, w: 2.6, h: 0.48, shakeDur: 0.75, respawnDur: 2.5 },
        { x: 81.2, y: 12.2, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.5 },
      ],
      wormholes: [],
      bumpers: [
        { x: 15, y: 13.2, vx: 220, vy: -320 },
        { x: 85.2, y: 6.2, vx: 290, vy: 210 },
        { x: 93.8, y: 8.2, vx: 280, vy: 220 },
      ],
      saws: [
        { x: 39.5, y: 8.2, r: 0.52, orbitRadius: 1.8, orbitSpeed: 1.4, phase: 0.2 },
        { x: 89.5, y: 6.8, r: 0.52, orbitRadius: 1.7, orbitSpeed: -1.45, phase: 1.0 },
      ],
      gravityZones: [
        { x: 8, y: 2, w: 15, h: 14, mode: 'lowg' },
        { x: 32.5, y: 2, w: 1.4, h: 14, mode: 'invert' },
        { x: 44, y: 2, w: 1.4, h: 14, mode: 'normal' },
        { x: 58, y: 2, w: 12, h: 14, mode: 'lowg' },
        { x: 82.5, y: 2, w: 1.3, h: 14, mode: 'invert' },
        { x: 87.2, y: 2, w: 1.3, h: 14, mode: 'normal' },
        { x: 89.2, y: 2, w: 6, h: 14, mode: 'lowg' },
      ],
      lasers: [
        { x: 8.1, y: 16.35, w: 15.8, h: 0.35, period: 0 },
        { x: 12.35, y: 2, w: 0.3, h: 8, period: 2.7, onDuration: 1.05, phase: 0 },
        { x: 17.35, y: 8, w: 0.3, h: 8, period: 2.7, onDuration: 1.05, phase: 1.3 },
        { x: 21.35, y: 2, w: 0.3, h: 9, period: 2.7, onDuration: 1.05, phase: 0.6 },
        { x: 32.1, y: 16.35, w: 16.8, h: 0.35, period: 0 },
        { x: 58.1, y: 16.35, w: 13.8, h: 0.35, period: 0 },
        { x: 65.35, y: 6, w: 0.3, h: 10, period: 2.6, onDuration: 1.0, phase: 0.5 },
        { x: 80.1, y: 16.35, w: 15.8, h: 0.35, period: 0 },
        { x: 86.1, y: 1.3, w: 5.8, h: 0.35, period: 0 },
      ],
      drones: [
        { x: 37, y: 4.5, endX: 42, endY: 4.5, w: 0.75, h: 0.75, speed: 1.4, phase: 0 },
        { x: 60.5, y: 4.5, endX: 60.5, endY: 13, w: 0.75, h: 0.75, speed: 1.3, phase: 0.8 },
        { x: 92, y: 3.5, endX: 96, endY: 3.5, w: 0.75, h: 0.75, speed: 1.5, phase: 0.4 },
      ],
      switches: [
        { id: 'sw_7a', x: 72.5, y: 5.05, targetGateId: 'gate_7a' },
      ],
      gates: [
        { id: 'gate_7a', x: 75.25, y: 10, w: 0.5, h: 6, hazard: true },
      ],
      fluxRings: [
        { x: 15, y: 7, boostX: 250 },
        { x: 68, y: 4.5, boostX: 240 },
        { x: 86.2, y: 11.5, boostX: 270 },
      ],
      boostPads: [
        { x: 56, y: 15.55, w: 1.4, h: 0.45, vx: 210, vy: -640 },
      ],
      checkpoints: [
        { x: 26, y: 14.5, gravityDir: 1 },
        { x: 52.5, y: 14.5, gravityDir: 1 },
        { x: 77.2, y: 14.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 10, y: 10 },
        { x: 15, y: 11.2 },
        { x: 19.5, y: 5.5 },
        { x: 23, y: 12 },
        { x: 35, y: 3 },
        { x: 40, y: 3 },
        { x: 46.2, y: 10.5 },
        { x: 60, y: 7.5 },
        { x: 64, y: 5 },
        { x: 70.5, y: 4.5 },
        { x: 73.5, y: 14.5 },
        { x: 82.2, y: 9.8 },
        { x: 84.5, y: 3.2 },
        { x: 90.2, y: 9.2 },
        { x: 94.5, y: 11.5 },
        { x: 96.8, y: 14.5 },
      ],
      relics: [
        { x: 64.5, y: 2.6 }, // High in the vertical Low-G drift shaft
      ],
    };
  }

  // =========================================================================
  // LEVEL 8: 终极奇点 (Omega Singularity) — Chapter 2 Master Finale
  // Combines Wormholes, Crumble Decks, Low-G, Bumpers, Saws, Dual Switches & Phase Finale!
  // =========================================================================
  function buildLevel8() {
    const g = createGrid(114, 19).border(true, true);
    g.fill(1, 17, 112, 18, '#');
    g.fill(1, 0, 112, 1, '#');

    // Section 1: Crumble & Laser Entry (cols 7..22)
    g.clear(7, 17, 21, 17);

    // Section 2: Low-G Abyss + Solid Obsidian Monolith bypassed via Wormhole Pair omega1
    g.clear(28, 17, 42, 18);
    g.fill(43, 2, 43, 16, '#');

    // Section 3: Dual-Switch Omega Vault (cols 49..71) + Sealed Crown Relic Chamber
    g.fill(52, 7, 58, 7, '#');
    g.fill(59, 2, 65, 2, '#');
    g.fill(59, 6, 65, 6, '#');
    g.fill(59, 2, 59, 6, '#');
    g.fill(65, 2, 65, 6, '#');
    g.fill(59, 7, 59, 12, '#');
    g.fill(69, 2, 69, 11, '#');

    // Section 4: Omega Reactor Run (cols 74..92)
    g.clear(75, 17, 88, 17);
    g.fill(89, 10, 92, 18, '#'); // relay podium

    // Section 5: Omega Phase & Wormhole Crescendo (cols 93..112)
    g.clear(93, 17, 106, 17);
    g.fill(107, 10, 112, 18, '#'); // final Omega podium

    return {
      id: 8,
      code: 'SECTOR 08',
      name: '终极奇点',
      subtitle: 'Omega Singularity',
      description: '第二章终极试炼：融合虫洞跃迁、失重滑翔、弹射旋刃、双核防线与相位终跃。',
      themeIndex: 7,
      parTime: 98,
      spawn: { x: 2, y: 16, gravityDir: 1 },
      portal: { x: 109.5, y: 8 },
      grid: g.build(),
      hints: [
        { x: 10.5, y: 12, text: '终极试炼 · 综合运用全部机关' },
        { x: 35, y: 7.5, text: '借失重滑翔切入量子虫洞' },
        { x: 76, y: 12, text: '突破奇点反应堆抵达中继台' },
        { x: 94.5, y: 8.5, text: '青(▼)紫(▲)相位台与双旋刃终极连跳！' },
      ],
      platforms: [
        { x: 49.5, y: 15.5, endX: 49.5, endY: 7.5, w: 2.2, h: 0.45, speed: 1.25, phase: 0 },
        { x: 81, y: 12, endX: 85.5, endY: 9.5, w: 2.8, h: 0.45, speed: 1.35, phase: 0.4 },
      ],
      crumblePlatforms: [
        { x: 8.5, y: 14, w: 2.5, h: 0.48, shakeDur: 0.68, respawnDur: 2.4 },
        { x: 14, y: 11.5, w: 2.5, h: 0.48, shakeDur: 0.68, respawnDur: 2.4 },
        { x: 18.5, y: 14, w: 2.5, h: 0.48, shakeDur: 0.68, respawnDur: 2.4 },
        { x: 77, y: 13.5, w: 2.6, h: 0.48, shakeDur: 0.68, respawnDur: 2.4 },
      ],
      phaseBlocks: [
        { x: 94, y: 12.2, w: 3.4, h: 0.7, polarity: 1 },
        { x: 98.8, y: 6.5, w: 3.6, h: 0.7, polarity: -1 },
        { x: 103, y: 11.8, w: 3.2, h: 0.7, polarity: 1 },
      ],
      wormholes: [
        { id: 'wh_8a_in', pairId: 'omega1', slot: 'A', x: 40.5, y: 8.5, exitVx: -160, exitVy: 0 },
        { id: 'wh_8a_out', pairId: 'omega1', slot: 'B', x: 45.5, y: 14, exitVx: 240, exitVy: 0 },
        { id: 'wh_8r_in', pairId: 'omega_r', slot: 'A', x: 54, y: 3.5, exitVx: -140, exitVy: 0 },
        { id: 'wh_8r_out', pairId: 'omega_r', slot: 'B', x: 60.5, y: 4, exitVx: 140, exitVy: 0 },
      ],
      bumpers: [
        { x: 53.5, y: 13.2, vx: 120, vy: -420 },
        { x: 75.5, y: 10.2, vx: 300, vy: -280 },
        { x: 100.5, y: 11.2, vx: 310, vy: -320 },
      ],
      saws: [
        { x: 34.5, y: 12.5, r: 0.52, orbitRadius: 1.7, orbitSpeed: 1.4, phase: 0.2 },
        { x: 97.5, y: 10.5, r: 0.52, orbitRadius: 1.5, orbitSpeed: 1.5, phase: 0 },
        { x: 104.5, y: 7.2, r: 0.52, orbitRadius: 1.5, orbitSpeed: -1.5, phase: 1.1 },
      ],
      gravityZones: [
        { x: 28, y: 2, w: 14, h: 15, mode: 'lowg' },
      ],
      lasers: [
        { x: 7.1, y: 17.35, w: 14.8, h: 0.35, period: 0 },
        { x: 12.35, y: 2, w: 0.3, h: 14, period: 2.6, onDuration: 1.0, phase: 0.3 },
        { x: 34.35, y: 2, w: 0.3, h: 9, period: 2.6, onDuration: 1.0, phase: 0 },
        { x: 64.35, y: 7, w: 0.3, h: 9.5, period: 2.5, onDuration: 1.0, phase: 0.9 },
        { x: 75.1, y: 17.35, w: 13.8, h: 0.35, period: 0 },
        { x: 80.35, y: 2, w: 0.3, h: 14.5, period: 2.6, onDuration: 1.0, phase: 0.5 },
        { x: 93.1, y: 17.35, w: 13.8, h: 0.35, period: 0 },
      ],
      drones: [
        { x: 16.5, y: 4.5, endX: 21, endY: 4.5, w: 0.75, h: 0.75, speed: 1.45, phase: 0 },
        { x: 37, y: 5, endX: 37, endY: 13.5, w: 0.75, h: 0.75, speed: 1.35, phase: 0.6 },
        { x: 61, y: 9.5, endX: 67, endY: 9.5, w: 0.75, h: 0.75, speed: 1.5, phase: 0.2 },
        { x: 83, y: 4.2, endX: 88, endY: 4.2, w: 0.75, h: 0.75, speed: 1.6, phase: 1.0 },
      ],
      switches: [
        { id: 'sw_8a', x: 56.2, y: 6.05, targetGateId: 'gate_8a' },
        { id: 'sw_8b', x: 66.5, y: 16.05, targetGateId: 'gate_8b' },
      ],
      gates: [
        { id: 'gate_8a', x: 59.25, y: 13, w: 0.5, h: 4, hazard: true },
        { id: 'gate_8b', x: 69.25, y: 12, w: 0.5, h: 5, hazard: true },
      ],
      fluxRings: [
        { x: 31, y: 11, boostX: 260 },
        { x: 37.5, y: 8.5, boostX: 260 },
        { x: 86.5, y: 7.5, boostX: 330 },
        { x: 105.5, y: 8.2, boostX: 310 },
      ],
      boostPads: [
        { x: 73.5, y: 16.55, w: 1.4, h: 0.45, vx: 320, vy: -640 },
      ],
      checkpoints: [
        { x: 24, y: 15.5, gravityDir: 1 },
        { x: 47, y: 15.5, gravityDir: 1 },
        { x: 71.2, y: 15.5, gravityDir: 1 },
        { x: 90.2, y: 8.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 9.5, y: 12 },
        { x: 15.2, y: 9.8 },
        { x: 19.5, y: 12 },
        { x: 31, y: 6.5 },
        { x: 36, y: 12 },
        { x: 53, y: 5.5 },
        { x: 57, y: 15.5 },
        { x: 62, y: 15.5 },
        { x: 66.5, y: 8 },
        { x: 75.5, y: 12.2 },
        { x: 78.5, y: 11.5 },
        { x: 83, y: 8.5 },
        { x: 87, y: 8 },
        { x: 95.5, y: 10.2 },
        { x: 100.5, y: 4.8 },
        { x: 104.2, y: 10.2 },
        { x: 106.2, y: 6.5 },
        { x: 108.2, y: 8.5 },
      ],
      relics: [
        { x: 63.2, y: 4 }, // Inside sealed Omega Crown chamber via wormhole!
      ],
    };
  }

  // =========================================================================
  // LEVEL 9: 引力潮汐 (Gravity Tide) — Chapter 3
  // Periodic global gravity pulse wave (5.2s) + Bumpers + Saws + Tidal Resonance Finale!
  // =========================================================================
  function buildLevel9() {
    const g = createGrid(104, 17).border(true, true);
    g.fill(1, 15, 102, 16, '#');
    g.fill(1, 0, 102, 1, '#');

    // Tidal floor laser pit + safe mid deck (cols 12..23)
    g.clear(12, 15, 22, 15);
    g.fill(15, 9, 20, 9, '#');

    // Tidal ceiling laser trench (cols 32..43)
    g.clear(32, 1, 43, 1);

    // Dual-layer tidal islands & alternating baffles (cols 46..74)
    g.fill(46, 8, 52, 8, '#');
    g.clear(60, 15, 68, 15);
    g.fill(64, 2, 64, 7, '#');
    g.fill(72, 9, 72, 14, '#');

    // Section 4: Tidal Resonance Bumper Gallery (cols 83..99)
    g.clear(84, 15, 91, 15);
    g.clear(91, 1, 98, 1);

    return {
      id: 9,
      code: 'SECTOR 09',
      name: '引力潮汐',
      subtitle: 'Gravity Tide',
      description: '第三章开启：设施核心每 5.2 秒释放全局引力潮汐脉冲，借弹射球与虫洞顺势穿梭！',
      themeIndex: 8,
      parTime: 82,
      gravityPulse: { period: 5.2, warnDuration: 1.25 },
      spawn: { x: 2, y: 14, gravityDir: 1 },
      portal: { x: 100.5, y: 13 },
      grid: g.build(),
      hints: [
        { x: 9, y: 12, text: '警报：每 5.2 秒全图强制反转重力！' },
        { x: 36, y: 11.5, text: '看准顶部脉冲倒计时 · 避开顶部激光槽' },
        { x: 63, y: 11, text: '借潮汐翻转穿越错位舱壁' },
        { x: 84, y: 8.5, text: '潮汐共振尾廊 · 借弹射球避开地顶交替激光' },
      ],
      platforms: [
        { x: 35, y: 10.5, endX: 41, endY: 7.5, w: 2.6, h: 0.45, speed: 1.3, phase: 0 },
        { x: 88, y: 9.2, endX: 94.5, endY: 9.2, w: 2.6, h: 0.45, speed: 1.35, phase: 0.4 },
      ],
      crumblePlatforms: [
        { x: 12.8, y: 12.5, w: 2.4, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
        { x: 61.5, y: 12, w: 2.5, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
        { x: 66, y: 12, w: 2.5, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
        { x: 85, y: 11.8, w: 2.5, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
      ],
      wormholes: [
        { id: 'wh_9a', pairId: 'tide1', slot: 'A', x: 50, y: 4.5, exitVx: -140, exitVy: 0 },
        { id: 'wh_9b', pairId: 'tide1', slot: 'B', x: 54.5, y: 12.5, exitVx: 220, exitVy: 0 },
      ],
      bumpers: [
        { x: 25.5, y: 9.5, vx: 220, vy: -280 },
        { x: 87.5, y: 6.2, vx: 290, vy: 220 },
        { x: 95.5, y: 11.2, vx: 280, vy: -280 },
      ],
      saws: [
        { x: 54.5, y: 7.2, r: 0.5, orbitRadius: 1.6, orbitSpeed: 1.45, phase: 0.3 },
        { x: 91.5, y: 6.5, r: 0.52, orbitRadius: 1.6, orbitSpeed: -1.45, phase: 0.8 },
      ],
      gravityZones: [],
      lasers: [
        { x: 12.1, y: 15.35, w: 10.8, h: 0.35, period: 0 },
        { x: 32.1, y: 1.3, w: 11.8, h: 0.35, period: 0 },
        { x: 60.1, y: 15.35, w: 8.8, h: 0.35, period: 0 },
        { x: 76.35, y: 2, w: 0.3, h: 12.5, period: 2.6, onDuration: 1.0, phase: 0.3 },
        { x: 84.1, y: 15.35, w: 7.8, h: 0.35, period: 0 },
        { x: 91.1, y: 1.3, w: 7.8, h: 0.35, period: 0 },
        { x: 97.35, y: 3.5, w: 0.3, h: 11, period: 2.6, onDuration: 1.0, phase: 0.9 },
      ],
      drones: [
        { x: 24, y: 5, endX: 29, endY: 5, w: 0.75, h: 0.75, speed: 1.4, phase: 0 },
        { x: 47, y: 12, endX: 52, endY: 12, w: 0.75, h: 0.75, speed: 1.5, phase: 0.8 },
        { x: 67, y: 5, endX: 70.5, endY: 5, w: 0.75, h: 0.75, speed: 1.45, phase: 0.4 },
      ],
      switches: [],
      gates: [],
      fluxRings: [
        { x: 17.5, y: 5.5, boostX: 260 },
        { x: 68.5, y: 8.5, boostX: 280 },
        { x: 93, y: 12.2, boostX: 260 },
      ],
      boostPads: [
        { x: 29.5, y: 14.55, w: 1.4, h: 0.45, vx: 300, vy: -580 },
      ],
      checkpoints: [
        { x: 27, y: 13.5, gravityDir: 1 },
        { x: 56, y: 13.5, gravityDir: 1 },
        { x: 80.5, y: 13.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 13.5, y: 10.5 },
        { x: 17.5, y: 7.5 },
        { x: 21.5, y: 10.5 },
        { x: 34, y: 13 },
        { x: 38, y: 9 },
        { x: 42, y: 13 },
        { x: 48.5, y: 6.5 },
        { x: 51, y: 13.5 },
        { x: 62.5, y: 10 },
        { x: 67.5, y: 10 },
        { x: 74, y: 5 },
        { x: 79, y: 13 },
        { x: 86, y: 9.8 },
        { x: 90, y: 11.8 },
        { x: 94.5, y: 6.5 },
        { x: 98.8, y: 13 },
      ],
      relics: [
        { x: 38, y: 3.5 }, // High beneath ceiling trench — grab during upward tide!
      ],
    };
  }

  // =========================================================================
  // LEVEL 10: 零界核心 (Zero-Core Arena) — Final AI Boss Battle (AEGIS-IX)
  // Extended Reactor Approach (with Warp, Bumpers & Saws) + Colossal Boss Arena!
  // =========================================================================
  function buildLevel10() {
    const g = createGrid(104, 19).border(true, true);
    g.fill(1, 17, 102, 18, '#');
    g.fill(1, 0, 102, 1, '#');

    // Act 1A: Reactor Approach Gauntlet (cols 9..35)
    g.clear(10, 17, 22, 17);
    g.fill(26, 2, 26, 11, '#');
    g.fill(32, 8, 32, 16, '#');

    // Act 1B: Outer Reactor Ring (cols 38..54)
    g.clear(40, 17, 52, 17);
    g.fill(46, 2, 46, 10, '#'); // bulkhead with warp bypass or lower bounce

    // Act 2: Colossal Zero-Core Boss Arena (cols 58..93)
    g.fill(62, 10, 67, 10, '#'); // west mid cover deck
    g.fill(72, 7, 79, 7, '#');   // center high cover deck
    g.fill(84, 10, 89, 10, '#'); // east mid cover deck
    g.fill(94, 2, 94, 12, '#');  // Boss exit vault bulkhead (gate_boss_exit at rows 13..16)

    return {
      id: 10,
      code: 'SECTOR 10',
      name: '零界核心',
      subtitle: 'Zero-Core // AEGIS-IX',
      description: '终极决战：突破外环反应堆直面「AEGIS-IX」，借弹射球与反重力引爆 3 座过载节点！',
      themeIndex: 9,
      parTime: 108,
      spawn: { x: 2, y: 16, gravityDir: 1 },
      portal: { x: 99.5, y: 15 },
      grid: g.build(),
      hints: [
        { x: 9, y: 13, text: '前方进入零界核心外环 · 准备决战' },
        { x: 40, y: 11, text: '借反应堆弹射球或虫洞突破外环防线' },
        { x: 61, y: 14, text: '触碰天花板与地面 3 座金色过载节点摧毁 AEGIS-IX！' },
        { x: 76, y: 13.5, text: '红线预警时立即反转重力或借弹射球闪避光束！' },
      ],
      boss: {
        name: 'AEGIS-IX // 零界核心',
        x: 76,
        y: 11.5,
        triggerX: 57,
        arenaLeft: 58,
        arenaRight: 94,
        exitGateId: 'gate_boss_exit',
        firePeriod: 2.15,
        laserPeriod: 4.6,
        nodes: [
          { id: 'node_west', x: 64, y: 2.1, w: 1.1, h: 1.1 },
          { id: 'node_mid', x: 75.5, y: 15.85, w: 1.1, h: 1.1 },
          { id: 'node_east', x: 86.5, y: 2.1, w: 1.1, h: 1.1 },
        ],
      },
      platforms: [
        { x: 41, y: 13, endX: 44.5, endY: 10, w: 2.4, h: 0.45, speed: 1.35, phase: 0 },
        { x: 59, y: 14, endX: 59, endY: 6.5, w: 2.2, h: 0.45, speed: 1.25, phase: 0 },
        { x: 90, y: 6.5, endX: 90, endY: 14, w: 2.2, h: 0.45, speed: 1.25, phase: 0.9 },
      ],
      crumblePlatforms: [
        { x: 11.5, y: 14, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
        { x: 16, y: 11.5, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
        { x: 20, y: 14, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
        { x: 48.2, y: 12.2, w: 2.6, h: 0.48, shakeDur: 0.7, respawnDur: 2.4 },
      ],
      wormholes: [
        { id: 'wh_10a', pairId: 'core10', slot: 'A', x: 43.2, y: 4.8, exitVx: -140, exitVy: 0 },
        { id: 'wh_10b', pairId: 'core10', slot: 'B', x: 49.5, y: 6.2, exitVx: 260, exitVy: 0 },
      ],
      bumpers: [
        { x: 46.2, y: 13.8, vx: 290, vy: -320 },
        { x: 66.5, y: 13.2, vx: 0, vy: -460 },
        { x: 85.5, y: 13.2, vx: 0, vy: -460 },
      ],
      saws: [
        { x: 44.2, y: 11.5, r: 0.52, orbitRadius: 1.5, orbitSpeed: 1.45, phase: 0 },
        { x: 51.2, y: 8.5, r: 0.52, orbitRadius: 1.5, orbitSpeed: -1.5, phase: 1.0 },
      ],
      gravityZones: [],
      lasers: [
        { x: 10.1, y: 17.35, w: 12.8, h: 0.35, period: 0 },
        { x: 29.35, y: 2, w: 0.3, h: 14.5, period: 2.6, onDuration: 1.0, phase: 0.2 },
        { x: 40.1, y: 17.35, w: 12.8, h: 0.35, period: 0 },
        { x: 52.35, y: 2, w: 0.3, h: 14.5, period: 2.5, onDuration: 1.0, phase: 0.7 },
      ],
      drones: [
        { x: 15, y: 5, endX: 21, endY: 5, w: 0.75, h: 0.75, speed: 1.45, phase: 0 },
      ],
      switches: [],
      gates: [
        { id: 'gate_boss_exit', x: 94.25, y: 13, w: 0.5, h: 4, hazard: true },
      ],
      fluxRings: [
        { x: 34.5, y: 6, boostX: 280 },
        { x: 69.5, y: 5.2, boostX: 0 },
        { x: 81.5, y: 5.2, boostX: 0 },
      ],
      boostPads: [
        { x: 63.8, y: 16.55, w: 1.4, h: 0.45, vx: 0, vy: -640 },
        { x: 85.8, y: 16.55, w: 1.4, h: 0.45, vx: 0, vy: -640 },
      ],
      checkpoints: [
        { x: 24, y: 15.5, gravityDir: 1 },
        { x: 37, y: 15.5, gravityDir: 1 },
        { x: 55.5, y: 15.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 12.5, y: 12 },
        { x: 17, y: 9.5 },
        { x: 21, y: 12 },
        { x: 28, y: 14.5 },
        { x: 34, y: 4 },
        { x: 42, y: 10.5 },
        { x: 44.2, y: 3.5 },
        { x: 49.5, y: 10.2 },
        { x: 52, y: 5.5 },
        { x: 64.5, y: 8.2 },
        { x: 70, y: 15 },
        { x: 81, y: 15 },
        { x: 86.5, y: 8.2 },
        { x: 96.5, y: 15 },
      ],
      relics: [
        { x: 75.5, y: 5.2 }, // Crown of the Zero-Core central deck!
      ],
    };
  }

  // =========================================================================
  // LEVEL 11: 相位觉醒 (Phase Rift) — Chapter 4 Introduction
  // Cyan/Purple Phase Blocks + Kinetic Bumpers + Orbital Saws + Phase Canyon Finale!
  // =========================================================================
  function buildLevel11() {
    const g = createGrid(104, 17).border(true, true);
    g.fill(1, 15, 102, 16, '#');
    g.fill(1, 0, 102, 1, '#');

    // Pit 1 (cols 12..25)
    g.clear(12, 15, 25, 15);
    // Pit 2 (cols 34..49)
    g.clear(34, 1, 49, 1);
    g.fill(42, 8, 42, 14, '#');
    // Pit 3 (cols 57..75)
    g.clear(57, 15, 75, 15);
    g.clear(62, 1, 72, 1);

    // Pit 4 (cols 81..97): Phase Pinball Rift
    g.clear(81, 15, 97, 15);
    g.clear(85, 1, 93, 1);

    return {
      id: 11,
      code: 'SECTOR 11',
      name: '相位觉醒',
      subtitle: 'Phase Rift',
      description: '第四章开启：青(▼)/紫(▲)相位块随重力虚实切换，结合弹射球与旋刃跨越相位裂隙！',
      themeIndex: 10,
      parTime: 78,
      spawn: { x: 2, y: 14, gravityDir: 1 },
      portal: { x: 100, y: 13 },
      grid: g.build(),
      hints: [
        { x: 9, y: 12, text: '青色块(▼)正向实心 · 紫色块(▲)反向实心！' },
        { x: 36.8, y: 8.4, text: '反转重力贴上紫板跨过高墙 · 绕左侧可摘取高空核心！' },
        { x: 63, y: 10.5, text: '交替切换正反重力跨越双相位深渊' },
        { x: 82.5, y: 9.5, text: '终段相位弹球裂隙 · 空中切换更流畅！' },
      ],
      platforms: [
        { x: 88, y: 9.5, endX: 92, endY: 9.5, w: 2.5, h: 0.45, speed: 1.35, phase: 0 },
      ],
      crumblePlatforms: [
        { x: 82.2, y: 12.2, w: 2.5, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
      ],
      phaseBlocks: [
        { x: 13, y: 12.5, w: 3.5, h: 0.7, polarity: 1 },
        { x: 18, y: 6.5, w: 4.0, h: 0.7, polarity: -1 },
        { x: 22.5, y: 12.5, w: 3.0, h: 0.7, polarity: 1 },
        { x: 35, y: 11, w: 3.5, h: 0.7, polarity: 1 },
        { x: 38.5, y: 5.5, w: 5.0, h: 0.7, polarity: -1 },
        { x: 45, y: 10.5, w: 3.5, h: 0.7, polarity: 1 },
        { x: 58, y: 12.5, w: 3.2, h: 0.7, polarity: 1 },
        { x: 62.5, y: 5.5, w: 3.6, h: 0.7, polarity: -1 },
        { x: 67, y: 11.5, w: 3.4, h: 0.7, polarity: 1 },
        { x: 71.5, y: 6.0, w: 3.4, h: 0.7, polarity: -1 },
        // Section 4 Phase Rift
        { x: 85.2, y: 5.8, w: 3.6, h: 0.7, polarity: -1 },
        { x: 92.2, y: 12.0, w: 3.4, h: 0.7, polarity: 1 },
        { x: 94.5, y: 6.2, w: 3.2, h: 0.7, polarity: -1 },
      ],
      bumpers: [
        { x: 20, y: 11.8, vx: 260, vy: -320 },
        { x: 86.2, y: 10.8, vx: 290, vy: -310 },
        { x: 93.2, y: 7.5, vx: 280, vy: 220 },
      ],
      saws: [
        { x: 65, y: 9.2, r: 0.5, orbitRadius: 1.7, orbitSpeed: 1.35, phase: 0.4 },
        { x: 90.2, y: 6.5, r: 0.52, orbitRadius: 1.6, orbitSpeed: -1.45, phase: 0.9 },
      ],
      wormholes: [],
      gravityZones: [],
      lasers: [
        { x: 12.1, y: 15.35, w: 13.8, h: 0.35, period: 0 },
        { x: 34.1, y: 1.3, w: 15.8, h: 0.35, period: 0 },
        { x: 57.1, y: 15.35, w: 18.8, h: 0.35, period: 0 },
        { x: 62.1, y: 1.3, w: 10.8, h: 0.35, period: 0 },
        { x: 81.1, y: 15.35, w: 16.8, h: 0.35, period: 0 },
        { x: 85.1, y: 1.3, w: 8.8, h: 0.35, period: 0 },
        { x: 96.35, y: 2, w: 0.3, h: 12.5, period: 2.5, onDuration: 1.0, phase: 0.5 },
      ],
      drones: [
        { x: 29, y: 5, endX: 29, endY: 12, w: 0.75, h: 0.75, speed: 1.35, phase: 0 },
        { x: 53, y: 12, endX: 53, endY: 5, w: 0.75, h: 0.75, speed: 1.4, phase: 0.7 },
      ],
      switches: [],
      gates: [],
      fluxRings: [
        { x: 20, y: 9.2, boostX: 240 },
        { x: 65, y: 8.5, boostX: 260 },
        { x: 89.5, y: 12.2, boostX: 270 },
      ],
      boostPads: [
        { x: 31, y: 14.55, w: 1.4, h: 0.45, vx: 220, vy: -600 },
      ],
      checkpoints: [
        { x: 28, y: 13.5, gravityDir: 1 },
        { x: 52, y: 13.5, gravityDir: 1 },
        { x: 78.5, y: 13.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 14.5, y: 10.8 },
        { x: 20, y: 7.8 },
        { x: 24, y: 10.8 },
        { x: 36.5, y: 9.2 },
        { x: 41, y: 4.0 },
        { x: 46.5, y: 8.8 },
        { x: 59.5, y: 10.8 },
        { x: 64, y: 7.2 },
        { x: 68.5, y: 9.8 },
        { x: 73, y: 7.6 },
        { x: 83.2, y: 10.2 },
        { x: 87, y: 7.5 },
        { x: 90.5, y: 8.0 },
        { x: 94, y: 10.2 },
        { x: 98.5, y: 13.5 },
      ],
      relics: [
        { x: 41, y: 2.8 }, // Hovering above purple phase deck over col 42 divider
      ],
    };
  }

  // =========================================================================
  // LEVEL 12: 量子编织 (Quantum Weave) — Phase Blocks + Wormholes + Crumble + Bumpers + Saws
  // =========================================================================
  function buildLevel12() {
    const g = createGrid(106, 17).border(true, true);
    g.fill(1, 15, 104, 16, '#');
    g.fill(1, 0, 104, 1, '#');

    // Weave 1: Vertical phase shaft + wormhole chamber (cols 12..34)
    g.clear(12, 15, 30, 15);
    g.fill(22, 2, 22, 10, '#');
    // Weave 2: Mid-air phase + crumble laser corridor (cols 38..62)
    g.clear(38, 15, 62, 15);
    g.clear(42, 1, 58, 1);
    // Weave 3: Precision phase tunnel (cols 66..80)
    g.fill(71, 2, 71, 9, '#');
    g.fill(77, 8, 77, 14, '#');

    // Weave 4: Spacetime Loom Finale (cols 85..101)
    g.clear(85, 15, 99, 15);
    g.fill(92, 2, 92, 10, '#'); // bulkhead with wormhole weave2 bypass

    return {
      id: 12,
      code: 'SECTOR 12',
      name: '量子编织',
      subtitle: 'Quantum Weave',
      description: '相位同步块、双组空间虫洞、轨道旋刃与弹射球交织，穿梭高危量子织网。',
      themeIndex: 11,
      parTime: 88,
      spawn: { x: 2, y: 14, gravityDir: 1 },
      portal: { x: 102, y: 13 },
      grid: g.build(),
      hints: [
        { x: 10, y: 12, text: '青/紫相位台与虫洞配合跃迁' },
        { x: 45, y: 11, text: '穿过虚化块 · 紧抓碎裂桥落脚时机' },
        { x: 85, y: 10.5, text: '时空织网终段 · 虫洞与相位双切！' },
      ],
      platforms: [],
      crumblePlatforms: [
        { x: 44, y: 11.5, w: 2.6, h: 0.48, shakeDur: 0.7, respawnDur: 2.4 },
        { x: 54, y: 11.5, w: 2.6, h: 0.48, shakeDur: 0.7, respawnDur: 2.4 },
      ],
      phaseBlocks: [
        { x: 13, y: 12.5, w: 3.2, h: 0.7, polarity: 1 },
        { x: 17.5, y: 8.5, w: 3.2, h: 0.7, polarity: -1 },
        { x: 25, y: 12.0, w: 3.5, h: 0.7, polarity: 1 },
        { x: 39, y: 12.0, w: 3.2, h: 0.7, polarity: 1 },
        { x: 48.5, y: 6.0, w: 4.0, h: 0.7, polarity: -1 },
        { x: 58, y: 11.5, w: 3.2, h: 0.7, polarity: 1 },
        { x: 67, y: 11.5, w: 3.0, h: 0.7, polarity: 1 },
        { x: 72.5, y: 5.5, w: 3.5, h: 0.7, polarity: -1 },
        // Weave 4 phase decks
        { x: 86, y: 12.0, w: 3.2, h: 0.7, polarity: 1 },
        { x: 93.8, y: 6.0, w: 3.6, h: 0.7, polarity: -1 },
        { x: 96.5, y: 11.8, w: 3.2, h: 0.7, polarity: 1 },
      ],
      wormholes: [
        { id: 'wh_12a', pairId: 'weave1', slot: 'A', x: 19, y: 4.5, exitVx: 180, exitVy: 0 },
        { id: 'wh_12b', pairId: 'weave1', slot: 'B', x: 26.5, y: 6.0, exitVx: 200, exitVy: 0 },
        { id: 'wh_12c', pairId: 'weave2', slot: 'A', x: 89.2, y: 4.8, exitVx: -140, exitVy: 0 },
        { id: 'wh_12d', pairId: 'weave2', slot: 'B', x: 95.2, y: 4.2, exitVx: 240, exitVy: 0 },
      ],
      bumpers: [
        { x: 29, y: 12.0, vx: 260, vy: -300 },
        { x: 52.5, y: 9.8, vx: 280, vy: -280 },
        { x: 91.5, y: 12.2, vx: 290, vy: -320 },
      ],
      saws: [
        { x: 46.5, y: 6.8, r: 0.5, orbitRadius: 1.6, orbitSpeed: 1.45, phase: 0.2 },
        { x: 89.8, y: 9.2, r: 0.52, orbitRadius: 1.5, orbitSpeed: 1.5, phase: 0.5 },
        { x: 97.5, y: 8.2, r: 0.52, orbitRadius: 1.5, orbitSpeed: -1.5, phase: 1.3 },
      ],
      gravityZones: [
        { x: 64, y: 4, w: 3, h: 9, mode: 'lowg' },
        { x: 86, y: 2, w: 5, h: 12, mode: 'lowg' },
      ],
      lasers: [
        { x: 12.1, y: 15.35, w: 18.8, h: 0.35, period: 0 },
        { x: 38.1, y: 15.35, w: 24.8, h: 0.35, period: 0 },
        { x: 42.1, y: 1.3, w: 16.8, h: 0.35, period: 0 },
        { x: 50.35, y: 7.0, w: 0.3, h: 7.5, period: 2.6, onDuration: 1.0, phase: 0.4 },
        { x: 85.1, y: 15.35, w: 14.8, h: 0.35, period: 0 },
      ],
      drones: [
        { x: 33, y: 4, endX: 33, endY: 12, w: 0.75, h: 0.75, speed: 1.5, phase: 0 },
        { x: 60, y: 4, endX: 60, endY: 11, w: 0.75, h: 0.75, speed: 1.45, phase: 1.1 },
        { x: 80, y: 5, endX: 80, endY: 13, w: 0.75, h: 0.75, speed: 1.4, phase: 0.5 },
      ],
      switches: [],
      gates: [],
      fluxRings: [
        { x: 29, y: 8.8, boostX: 260 },
        { x: 47, y: 9.0, boostX: 260 },
        { x: 74, y: 9.0, boostX: 260 },
        { x: 94.5, y: 9.2, boostX: 280 },
      ],
      boostPads: [
        { x: 35.5, y: 14.55, w: 1.4, h: 0.45, vx: 220, vy: -600 },
      ],
      checkpoints: [
        { x: 32, y: 13.5, gravityDir: 1 },
        { x: 63.5, y: 13.5, gravityDir: 1 },
        { x: 82, y: 13.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 14.5, y: 10.5 },
        { x: 19, y: 7.0 },
        { x: 26.5, y: 10.2 },
        { x: 40.5, y: 10.2 },
        { x: 45, y: 9.5 },
        { x: 50.5, y: 4.2 },
        { x: 55, y: 9.5 },
        { x: 59.5, y: 9.8 },
        { x: 68.5, y: 9.8 },
        { x: 74, y: 4.0 },
        { x: 81.5, y: 13.5 },
        { x: 87.2, y: 10.2 },
        { x: 90, y: 3.5 },
        { x: 95, y: 7.5 },
        { x: 98, y: 10.2 },
      ],
      relics: [
        { x: 26.5, y: 3.2 }, // Grabbed right after exiting Wormhole B
      ],
    };
  }

  // =========================================================================
  // LEVEL 13: 奇点终焉 (SINGULARITY-Ω) — Chapter 4 Final Phase Boss Arena!
  // Extended Dual-Phase Approach + 4-Node Phase Boss Arena with Bumpers & Flank Saws!
  // =========================================================================
  function buildLevel13() {
    const g = createGrid(108, 19).border(true, true);
    g.fill(1, 17, 106, 18, '#');
    g.fill(1, 0, 106, 1, '#');

    // Act 1A: Phase Gauntlet Approach (cols 10..36)
    g.clear(10, 17, 25, 17);
    g.fill(29, 2, 29, 10, '#');
    g.fill(34, 9, 34, 16, '#');

    // Act 1B: Dual-Phase Outer Ring (cols 41..55)
    g.clear(41, 17, 54, 17);
    g.clear(45, 1, 51, 1);

    // Act 2: SINGULARITY-Ω Phase Boss Arena (cols 60..97)
    g.fill(98, 2, 98, 12, '#'); // Boss vault bulkhead (gate_omega_exit at rows 13..16)

    return {
      id: 13,
      code: 'SECTOR 13',
      name: '奇点终焉',
      subtitle: 'SINGULARITY-Ω // Phase Boss',
      description: '第四章终极决战：突破双极相位外环迎战「SINGULARITY-Ω」，引爆 4 座过载节点！',
      themeIndex: 12,
      parTime: 114,
      spawn: { x: 2, y: 16, gravityDir: 1 },
      portal: { x: 103, y: 15 },
      grid: g.build(),
      hints: [
        { x: 10, y: 13.5, text: '穿越相位裂隙，迎战终极核心 SINGULARITY-Ω！' },
        { x: 42, y: 10.5, text: '借外环相位台与弹射球冲入奇点竞技场！' },
        { x: 63, y: 14.5, text: '利用青(▼)/紫(▲)相位台与弹射球引爆 4 座过载节点！' },
      ],
      boss: {
        name: 'SINGULARITY-Ω // 相位奇点',
        x: 79,
        y: 10.5,
        triggerX: 59,
        arenaLeft: 60,
        arenaRight: 98,
        exitGateId: 'gate_omega_exit',
        firePeriod: 1.95,
        laserPeriod: 4.25,
        nodes: [
          { id: 'omega_nw', x: 64, y: 2.1, w: 1.1, h: 1.1 },
          { id: 'omega_sw', x: 70, y: 15.85, w: 1.1, h: 1.1 },
          { id: 'omega_ne', x: 92, y: 2.1, w: 1.1, h: 1.1 },
          { id: 'omega_se', x: 87, y: 15.85, w: 1.1, h: 1.1 },
        ],
      },
      platforms: [],
      crumblePlatforms: [
        { x: 42, y: 13.2, w: 2.6, h: 0.48, shakeDur: 0.7, respawnDur: 2.4 },
      ],
      phaseBlocks: [
        // Act 1A Approach phase bridge
        { x: 11.5, y: 14, w: 3.4, h: 0.7, polarity: 1 },
        { x: 16.5, y: 8.5, w: 3.6, h: 0.7, polarity: -1 },
        { x: 21.5, y: 14, w: 3.4, h: 0.7, polarity: 1 },
        // Act 1B Outer Ring
        { x: 45.5, y: 6.5, w: 3.8, h: 0.7, polarity: -1 },
        { x: 50.2, y: 13.0, w: 3.4, h: 0.7, polarity: 1 },
        // Boss arena dual-polarity cover & staging decks
        { x: 63, y: 11.5, w: 4.2, h: 0.7, polarity: 1 },
        { x: 69, y: 6.5, w: 4.2, h: 0.7, polarity: -1 },
        { x: 77, y: 13.0, w: 4.2, h: 0.7, polarity: 1 },
        { x: 84, y: 6.5, w: 4.2, h: 0.7, polarity: -1 },
        { x: 90, y: 11.5, w: 4.2, h: 0.7, polarity: 1 },
      ],
      wormholes: [],
      bumpers: [
        { x: 47.5, y: 12.2, vx: 300, vy: -320 },
        { x: 67.5, y: 13.8, vx: 0, vy: -460 },
        { x: 89.5, y: 13.8, vx: 0, vy: -460 },
      ],
      saws: [
        { x: 49.5, y: 9.2, r: 0.52, orbitRadius: 1.6, orbitSpeed: 1.5, phase: 0.2 },
        { x: 61.8, y: 7.5, r: 0.5, orbitRadius: 1.4, orbitSpeed: 1.3, phase: 0 },
        { x: 95.8, y: 7.5, r: 0.5, orbitRadius: 1.4, orbitSpeed: -1.3, phase: 1.5 },
      ],
      gravityZones: [],
      lasers: [
        { x: 10.1, y: 17.35, w: 15.8, h: 0.35, period: 0 },
        { x: 31.35, y: 2, w: 0.3, h: 14.5, period: 2.4, onDuration: 0.95, phase: 0.2 },
        { x: 41.1, y: 17.35, w: 13.8, h: 0.35, period: 0 },
        { x: 45.1, y: 1.3, w: 6.8, h: 0.35, period: 0 },
      ],
      drones: [
        { x: 18, y: 4, endX: 23, endY: 4, w: 0.75, h: 0.75, speed: 1.5, phase: 0 },
      ],
      switches: [],
      gates: [
        { id: 'gate_omega_exit', x: 98.25, y: 13, w: 0.5, h: 4, hazard: true },
      ],
      fluxRings: [
        { x: 36.5, y: 6.5, boostX: 280 },
        { x: 52.5, y: 8.5, boostX: 280 },
        { x: 66.5, y: 7.5, boostX: 0 },
        { x: 79, y: 4.8, boostX: 0 },
        { x: 91.5, y: 7.5, boostX: 0 },
      ],
      boostPads: [
        { x: 63, y: 16.55, w: 1.4, h: 0.45, vx: 0, vy: -640 },
        { x: 93, y: 16.55, w: 1.4, h: 0.45, vx: 0, vy: -640 },
      ],
      checkpoints: [
        { x: 26.5, y: 15.5, gravityDir: 1 },
        { x: 39, y: 15.5, gravityDir: 1 },
        { x: 57.5, y: 15.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 13, y: 12 },
        { x: 18, y: 6.5 },
        { x: 23, y: 12 },
        { x: 31, y: 14 },
        { x: 43, y: 11.2 },
        { x: 47.2, y: 8.2 },
        { x: 51.5, y: 11.2 },
        { x: 54.5, y: 6.5 },
        { x: 65, y: 9.8 },
        { x: 71, y: 4.8 },
        { x: 79, y: 11.2 },
        { x: 86, y: 4.8 },
        { x: 92, y: 9.8 },
        { x: 100.5, y: 15 },
      ],
      relics: [
        { x: 79, y: 2.8 }, // Crown above SINGULARITY-Ω core!
      ],
    };
  }

  // =========================================================================
  // LEVEL 14: 风洞跃升 (Ion Updraft) — Chapter 5 Opener!
  // Introduces Directional Ion Wind Streams (Updraft, Tailwind, Downdraft)
  // =========================================================================
  function buildLevel14() {
    const g = createGrid(102, 17).border(true, true);
    g.fill(1, 15, 100, 16, '#');
    g.fill(1, 0, 100, 1, '#');

    // Chamber 1: Vertical Updraft Shaft over divider bulkhead (cols 11..24)
    g.clear(11, 15, 23, 15);
    g.fill(18, 7, 18, 14, '#');
    g.fill(20, 8, 24, 8, '#');

    // Chamber 2: Tailwind Jet Corridor (cols 32..48)
    g.clear(32, 15, 48, 15);

    // Chamber 3: Dual Wind Slalom + Phase Decks (cols 57..75)
    g.clear(57, 15, 75, 15);
    g.fill(66, 9, 66, 14, '#');

    // Chamber 4: Vortex Vault S-Curve Finale (cols 82..94)
    g.clear(82, 15, 94, 15);
    g.fill(88, 9, 88, 14, '#');
    g.fill(92, 2, 92, 8, '#');

    return {
      id: 14,
      code: 'SECTOR 14',
      name: '风洞跃升',
      subtitle: 'Ion Updraft',
      description: '第五章开启：驾驭上升、顺风与下压定向离子风场，乘气流跃越高墙与能量裂谷。',
      themeIndex: 13,
      parTime: 86,
      spawn: { x: 2, y: 14, gravityDir: 1 },
      portal: { x: 97, y: 13 },
      grid: g.build(),
      hints: [
        { x: 9.5, y: 12.2, text: '第五章 · 踏入青色离子上升风洞，顺气流跃越高墙！' },
        { x: 31, y: 11.8, text: '借顺风喷流高速飞跃裂谷 · 衔接弹射球！' },
        { x: 56.5, y: 12.0, text: '乘上升气流冲顶可回收隐藏数据核心 ◆' },
      ],
      platforms: [],
      crumblePlatforms: [
        { x: 41.5, y: 11.5, w: 3.0, h: 0.48, shakeDur: 0.72, respawnDur: 2.3 },
      ],
      phaseBlocks: [
        { x: 62.2, y: 6.5, w: 3.8, h: 0.7, polarity: -1 },
        { x: 69.5, y: 12.0, w: 4.2, h: 0.7, polarity: 1 },
      ],
      windZones: [
        { x: 11.5, y: 2.5, w: 5.5, h: 12.5, fx: 0, fy: -2350 },
        { x: 31.5, y: 9.5, w: 9.5, h: 4.5, fx: 1650, fy: 0 },
        { x: 57.5, y: 2.2, w: 4.2, h: 12.8, fx: 0, fy: -2420 },
        { x: 67.2, y: 2.5, w: 3.4, h: 11.5, fx: 0, fy: 2150 },
        { x: 82.5, y: 2.5, w: 4.5, h: 12.5, fx: 0, fy: -2350 },
        { x: 87.0, y: 2.8, w: 4.5, h: 5.2, fx: 1550, fy: 0 },
        { x: 89.2, y: 3.0, w: 2.5, h: 11.2, fx: 0, fy: 2100 },
      ],
      wormholes: [],
      bumpers: [
        { x: 46.2, y: 11.2, vx: 290, vy: -300 },
        { x: 93.2, y: 12.0, vx: 280, vy: -260 },
      ],
      saws: [
        { x: 39, y: 5.8, r: 0.5, orbitRadius: 1.4, orbitSpeed: 1.4, phase: 0.3 },
        { x: 64.5, y: 10.5, r: 0.5, orbitRadius: 1.2, orbitSpeed: -1.4, phase: 0.8 },
      ],
      gravityZones: [],
      lasers: [
        { x: 11.1, y: 15.35, w: 12.8, h: 0.35, period: 0 },
        { x: 32.1, y: 15.35, w: 16.8, h: 0.35, period: 0 },
        { x: 57.1, y: 15.35, w: 18.8, h: 0.35, period: 0 },
        { x: 82.1, y: 15.35, w: 12.8, h: 0.35, period: 0 },
      ],
      drones: [
        { x: 22, y: 3.5, endX: 22, endY: 6.5, w: 0.75, h: 0.75, speed: 1.35, phase: 0 },
      ],
      switches: [],
      gates: [],
      fluxRings: [
        { x: 24.5, y: 6.0, boostX: 250 },
        { x: 74.5, y: 9.5, boostX: 270 },
      ],
      boostPads: [],
      checkpoints: [
        { x: 27, y: 13.5, gravityDir: 1 },
        { x: 51.5, y: 13.5, gravityDir: 1 },
        { x: 78, y: 13.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 14, y: 10.5 },
        { x: 14, y: 5.5 },
        { x: 21.5, y: 6.5 },
        { x: 34.5, y: 11.2 },
        { x: 38.5, y: 11.2 },
        { x: 43, y: 9.8 },
        { x: 47.5, y: 8.8 },
        { x: 59.5, y: 9.5 },
        { x: 64, y: 5.0 },
        { x: 71.5, y: 10.2 },
        { x: 84.5, y: 9.5 },
        { x: 84.5, y: 5.0 },
        { x: 90.2, y: 6.5 },
        { x: 94.2, y: 11.0 },
      ],
      relics: [
        { x: 59.5, y: 3.0 }, // High updraft apex in Chamber 3
      ],
    };
  }

  // =========================================================================
  // LEVEL 15: 共振闸廊 (Resonance Vault) — Timed Resonance Switches & Gates!
  // Combines Timed Countdown Gates, Ion Wind Streams, Wormholes & Phase Decks
  // =========================================================================
  function buildLevel15() {
    const g = createGrid(106, 17).border(true, true);
    g.fill(1, 15, 104, 16, '#');
    g.fill(1, 0, 104, 1, '#');

    // Hall 1: Timed Switch + Tailwind Sprint Gate (cols 9..29)
    g.fill(25, 2, 25, 10, '#');

    // Hall 2: Ceiling Timed Switch + Updraft + Crumble Bridge (cols 32..55)
    g.clear(35, 15, 50, 15);
    g.fill(51, 2, 51, 10, '#');

    // Hall 3: Wormhole Resonance Bypass + Relic Vault (cols 58..81)
    g.fill(70, 2, 70, 10, '#');
    g.fill(78, 2, 78, 10, '#');

    // Hall 4: Final Phase & Wind Timed Gate Sprint (cols 84..99)
    g.clear(86, 15, 96, 15);
    g.fill(97, 2, 97, 10, '#');

    return {
      id: 15,
      code: 'SECTOR 15',
      name: '共振闸廊',
      subtitle: 'Resonance Vault',
      description: '触发金色定时共振终端，在倒计时归零前借风场、虫洞与相位台疾驰穿越激光闸门！',
      themeIndex: 14,
      parTime: 96,
      spawn: { x: 2, y: 14, gravityDir: 1 },
      portal: { x: 101, y: 13 },
      grid: g.build(),
      hints: [
        { x: 10.5, y: 11.8, text: '触发金色定时共振终端，在倒计时结束前冲过前方激光闸门！' },
        { x: 35, y: 11.2, text: '乘风洞直冲顶部终端解锁闸门 · 顺势飞跃碎裂桥！' },
        { x: 60.5, y: 11.5, text: '触发终端后乘虫洞捷径直穿隔墙并拾取隐藏核心 ◆' },
      ],
      platforms: [],
      crumblePlatforms: [
        { x: 40.5, y: 11.5, w: 3.0, h: 0.48, shakeDur: 0.72, respawnDur: 2.3 },
      ],
      phaseBlocks: [
        { x: 87.5, y: 12.0, w: 3.4, h: 0.7, polarity: 1 },
        { x: 91.5, y: 6.5, w: 3.6, h: 0.7, polarity: -1 },
      ],
      windZones: [
        { x: 13.0, y: 10.5, w: 10.5, h: 4.2, fx: 1620, fy: 0 },
        { x: 34.5, y: 2.2, w: 4.0, h: 12.8, fx: 0, fy: -2380 },
        { x: 63.0, y: 2.5, w: 4.0, h: 12.5, fx: 0, fy: -2350 },
        { x: 86.5, y: 8.2, w: 9.5, h: 3.4, fx: 1520, fy: 0 },
      ],
      wormholes: [
        { id: 'wh_15a', pairId: 'res15', slot: 'A', x: 65.0, y: 4.5, exitVx: 180, exitVy: 0 },
        { id: 'wh_15b', pairId: 'res15', slot: 'B', x: 74.0, y: 5.5, exitVx: 230, exitVy: 0 },
      ],
      bumpers: [
        { x: 45.2, y: 11.2, vx: 295, vy: -290 },
        { x: 94.8, y: 11.8, vx: 270, vy: -240 },
      ],
      saws: [
        { x: 73.5, y: 11.2, r: 0.5, orbitRadius: 1.3, orbitSpeed: 1.45, phase: 0.4 },
      ],
      gravityZones: [],
      lasers: [
        { x: 18.35, y: 2.0, w: 0.3, h: 8.2, period: 2.6, onDuration: 1.0, phase: 0.3 },
        { x: 35.1, y: 15.35, w: 15.8, h: 0.35, period: 0 },
        { x: 86.1, y: 15.35, w: 10.8, h: 0.35, period: 0 },
      ],
      drones: [
        { x: 47.5, y: 4.5, endX: 47.5, endY: 9.5, w: 0.75, h: 0.75, speed: 1.4, phase: 0.2 },
      ],
      switches: [
        { id: 'sw_15_1', x: 11.0, y: 14.1, targetGateId: 'rg_15_1', duration: 6.5 },
        { id: 'sw_15_2', x: 36.1, y: 2.1, targetGateId: 'rg_15_2', duration: 7.2 },
        { id: 'sw_15_3', x: 60.2, y: 14.1, targetGateId: 'rg_15_3', duration: 7.5 },
        { id: 'sw_15_4', x: 84.0, y: 14.1, targetGateId: 'rg_15_4', duration: 7.2 },
      ],
      gates: [
        { id: 'rg_15_1', x: 25.25, y: 11, w: 0.5, h: 4, hazard: true },
        { id: 'rg_15_2', x: 51.25, y: 11, w: 0.5, h: 4, hazard: true },
        { id: 'rg_15_3', x: 78.25, y: 11, w: 0.5, h: 4, hazard: true },
        { id: 'rg_15_4', x: 97.25, y: 11, w: 0.5, h: 4, hazard: true },
      ],
      fluxRings: [
        { x: 48.2, y: 9.2, boostX: 260 },
        { x: 90.2, y: 9.5, boostX: 260 },
      ],
      boostPads: [],
      checkpoints: [
        { x: 28, y: 13.5, gravityDir: 1 },
        { x: 54, y: 13.5, gravityDir: 1 },
        { x: 81, y: 13.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 15, y: 12.5 },
        { x: 19, y: 12.5 },
        { x: 22.5, y: 12.5 },
        { x: 36.5, y: 8.5 },
        { x: 42, y: 9.8 },
        { x: 46.5, y: 8.8 },
        { x: 65, y: 9.5 },
        { x: 71.8, y: 13.5 },
        { x: 75.5, y: 7.5 },
        { x: 88.8, y: 10.2 },
        { x: 93, y: 5.0 },
        { x: 95.5, y: 10.5 },
        { x: 99, y: 13.5 },
      ],
      relics: [
        { x: 74.0, y: 2.8 }, // Crown right above Wormhole B exit!
      ],
    };
  }

  // =========================================================================
  // LEVEL 16: 塔顶奇点 (HYPERION-Σ) — Chapter 5 Multi-Phase Resonance Boss!
  // 5-Node Solar Resonance Boss with Twin Updrafts, Phase Decks & Spread Phases
  // =========================================================================
  function buildLevel16() {
    const g = createGrid(112, 19).border(true, true);
    g.fill(1, 17, 110, 18, '#');
    g.fill(1, 0, 110, 1, '#');

    // Act 1A: Timed Resonance Gate + Wind Ascent (cols 10..30)
    g.clear(10, 17, 24, 17);
    g.fill(29, 2, 29, 12, '#');

    // Act 1B: Spire Outer Conduit (cols 37..52)
    g.clear(37, 17, 51, 17);

    // Act 2: HYPERION-Σ Resonance Boss Arena (cols 59..101)
    g.fill(102, 2, 102, 12, '#'); // Boss vault bulkhead (gate_hyperion_exit at rows 13..16)

    return {
      id: 16,
      code: 'SECTOR 16',
      name: '塔顶奇点',
      subtitle: 'HYPERION-Σ // Resonance Boss',
      description: '第五章终极对决：突破共振风洞外塔直面多阶段塔主「HYPERION-Σ」，引爆 5 座过载节点！',
      themeIndex: 15,
      parTime: 122,
      spawn: { x: 2, y: 16, gravityDir: 1 },
      portal: { x: 107, y: 15 },
      grid: g.build(),
      hints: [
        { x: 8.5, y: 13.5, text: '触发共振终端并乘上升气流冲过共振塔外闸！' },
        { x: 37, y: 12.2, text: '借碎裂桥、上升风洞与弹射球冲入塔顶核心竞技场！' },
        { x: 61, y: 14.5, text: '双侧离子风洞 + 相位台协同机动，引爆 5 座金色过载节点！' },
      ],
      boss: {
        name: 'HYPERION-Σ // 共振塔主',
        style: 'hyperion',
        spreadPhase: true,
        x: 80.5,
        y: 10.2,
        triggerX: 58.5,
        arenaLeft: 59,
        arenaRight: 102,
        exitGateId: 'gate_hyperion_exit',
        firePeriod: 1.9,
        laserPeriod: 4.15,
        nodes: [
          { id: 'hyp_nw', x: 63.5, y: 2.2, w: 1.1, h: 1.1 },
          { id: 'hyp_sw', x: 69.5, y: 15.85, w: 1.1, h: 1.1 },
          { id: 'hyp_top', x: 80.0, y: 2.2, w: 1.1, h: 1.1 },
          { id: 'hyp_ne', x: 96.2, y: 2.2, w: 1.1, h: 1.1 },
          { id: 'hyp_se', x: 90.5, y: 15.85, w: 1.1, h: 1.1 },
        ],
      },
      platforms: [],
      crumblePlatforms: [
        { x: 38.5, y: 13.2, w: 2.8, h: 0.48, shakeDur: 0.72, respawnDur: 2.3 },
      ],
      phaseBlocks: [
        { x: 19.0, y: 13.5, w: 3.6, h: 0.7, polarity: 1 },
        // Boss arena dual-polarity staging decks
        { x: 66.5, y: 11.5, w: 4.0, h: 0.7, polarity: 1 },
        { x: 72.5, y: 6.8, w: 4.2, h: 0.7, polarity: -1 },
        { x: 78.5, y: 13.0, w: 4.2, h: 0.7, polarity: 1 },
        { x: 85.0, y: 6.8, w: 4.2, h: 0.7, polarity: -1 },
        { x: 91.0, y: 11.5, w: 4.0, h: 0.7, polarity: 1 },
      ],
      windZones: [
        { x: 11.0, y: 3.0, w: 4.5, h: 14.0, fx: 0, fy: -2350 },
        { x: 16.0, y: 5.8, w: 9.5, h: 4.5, fx: 1650, fy: 0 },
        { x: 42.5, y: 3.0, w: 4.0, h: 14.0, fx: 0, fy: -2350 },
        // Arena twin lateral updraft towers
        { x: 60.2, y: 2.5, w: 3.5, h: 14.5, fx: 0, fy: -2300 },
        { x: 97.6, y: 2.5, w: 3.5, h: 14.5, fx: 0, fy: -2300 },
      ],
      wormholes: [],
      bumpers: [
        { x: 48.0, y: 11.5, vx: 300, vy: -300 },
        { x: 70.5, y: 13.8, vx: 0, vy: -460 },
        { x: 90.0, y: 13.8, vx: 0, vy: -460 },
      ],
      saws: [
        { x: 47.5, y: 6.2, r: 0.5, orbitRadius: 1.5, orbitSpeed: 1.45, phase: 0.2 },
      ],
      gravityZones: [],
      lasers: [
        { x: 10.1, y: 17.35, w: 14.8, h: 0.35, period: 0 },
        { x: 37.1, y: 17.35, w: 14.8, h: 0.35, period: 0 },
      ],
      drones: [],
      switches: [
        { id: 'sw_16_1', x: 8.5, y: 16.1, targetGateId: 'rg_16_1', duration: 7.5 },
      ],
      gates: [
        { id: 'rg_16_1', x: 29.25, y: 13, w: 0.5, h: 4, hazard: true },
        { id: 'gate_hyperion_exit', x: 102.25, y: 13, w: 0.5, h: 4, hazard: true },
      ],
      fluxRings: [
        { x: 25.5, y: 10.5, boostX: 260 },
        { x: 68.5, y: 7.5, boostX: 0 },
        { x: 80.5, y: 6.2, boostX: 0 },
        { x: 92.5, y: 7.5, boostX: 0 },
      ],
      boostPads: [
        { x: 65.0, y: 16.55, w: 1.4, h: 0.45, vx: 0, vy: -640 },
        { x: 94.5, y: 16.55, w: 1.4, h: 0.45, vx: 0, vy: -640 },
      ],
      checkpoints: [
        { x: 31.5, y: 15.5, gravityDir: 1 },
        { x: 56.5, y: 15.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 13.2, y: 10.5 },
        { x: 19.5, y: 7.5 },
        { x: 24.5, y: 14.5 },
        { x: 39.8, y: 11.2 },
        { x: 44.5, y: 8.5 },
        { x: 49.5, y: 9.8 },
        { x: 62.0, y: 9.5 },
        { x: 68.5, y: 9.8 },
        { x: 74.5, y: 5.0 },
        { x: 80.5, y: 11.2 },
        { x: 87.0, y: 5.0 },
        { x: 93.0, y: 9.8 },
        { x: 99.2, y: 9.5 },
        { x: 104.5, y: 15.0 },
      ],
      relics: [
        { x: 80.5, y: 4.5 }, // Suspended beneath HYPERION-Σ top node
      ],
    };
  }

  // =========================================================================
  // LEVEL 17: 时序裂隙 (Chrono Rift) — Chapter 6 Opening: Chrono Stasis Fields!
  // Enter cyan-gold Chrono Stasis Fields to slow hazards/lasers/saws to 0.36x
  // =========================================================================
  function buildLevel17() {
    const g = createGrid(104, 17).border(true, true);
    g.fill(1, 15, 102, 16, '#');
    g.fill(1, 0, 102, 1, '#');

    // Chamber 1: Intro Chrono Stasis Field through rapid timed lasers (cols 10..27)
    g.fill(16, 2, 16, 8, '#');
    g.fill(22, 8, 22, 14, '#');

    // Chamber 2: Chrono Field + Fast Orbital Saw Pit (cols 32..51)
    g.clear(34, 15, 49, 15);
    g.fill(42, 2, 42, 6, '#');

    // Chamber 3: Dual Chrono Fields + Updraft + Drone Gauntlet (cols 56..77)
    g.clear(58, 15, 74, 15);
    g.fill(66, 9, 66, 14, '#');

    // Chamber 4: Chrono Phase Finale Sprint (cols 82..96)
    g.clear(83, 15, 95, 15);
    g.fill(90, 2, 90, 7, '#');

    return {
      id: 17,
      code: 'SECTOR 17',
      name: '时序裂隙',
      subtitle: 'Chrono Rift',
      description: '第六章开启：踏入「时间减速力场」将全局激光、旋刃与无人机放缓至 0.36× 子弹时间，借时差穿针引线！',
      themeIndex: 16,
      parTime: 92,
      spawn: { x: 2, y: 14, gravityDir: 1 },
      portal: { x: 99, y: 13 },
      grid: g.build(),
      hints: [
        { x: 9.5, y: 11.8, text: '第六章 · 踏入青金「时间减速力场」，机关骤降至 0.36× 慢动作！' },
        { x: 34.5, y: 11.2, text: '借时间减速优雅穿越高速轨道旋刃与弹射球连段！' },
        { x: 60.5, y: 11.5, text: '上升风洞顶端藏有第六章隐藏数据核心 ◆' },
      ],
      platforms: [],
      crumblePlatforms: [
        { x: 38.5, y: 11.8, w: 3.0, h: 0.48, shakeDur: 0.72, respawnDur: 2.3 },
      ],
      phaseBlocks: [
        { x: 84.5, y: 12.0, w: 3.6, h: 0.7, polarity: 1 },
        { x: 91.5, y: 6.5, w: 3.6, h: 0.7, polarity: -1 },
      ],
      windZones: [
        { x: 59.0, y: 2.4, w: 4.2, h: 12.6, fx: 0, fy: -2350 },
      ],
      chronoZones: [
        { x: 11.0, y: 2.5, w: 15.0, h: 12.0, slowFactor: 0.36 },
        { x: 34.0, y: 3.0, w: 15.0, h: 11.5, slowFactor: 0.36 },
        { x: 63.5, y: 2.5, w: 11.5, h: 12.0, slowFactor: 0.36 },
        { x: 83.5, y: 3.0, w: 12.0, h: 11.5, slowFactor: 0.36 },
      ],
      prismBeams: [],
      wormholes: [],
      bumpers: [
        { x: 45.5, y: 11.2, vx: 290, vy: -290 },
        { x: 71.5, y: 11.0, vx: 280, vy: -280 },
      ],
      saws: [
        { x: 39.5, y: 7.5, r: 0.52, orbitRadius: 1.8, orbitSpeed: 2.6, phase: 0.2 },
        { x: 69.5, y: 6.5, r: 0.52, orbitRadius: 1.7, orbitSpeed: -2.5, phase: 1.0 },
        { x: 89.5, y: 11.0, r: 0.52, orbitRadius: 1.5, orbitSpeed: 2.4, phase: 0.5 },
      ],
      gravityZones: [],
      lasers: [
        { x: 16.35, y: 9.0, w: 0.3, h: 5.8, period: 1.4, onDuration: 0.72, phase: 0.0 },
        { x: 22.35, y: 2.2, w: 0.3, h: 5.6, period: 1.4, onDuration: 0.72, phase: 0.7 },
        { x: 34.1, y: 15.35, w: 15.8, h: 0.35, period: 0 },
        { x: 58.1, y: 15.35, w: 16.8, h: 0.35, period: 0 },
        { x: 83.1, y: 15.35, w: 12.8, h: 0.35, period: 0 },
      ],
      drones: [
        { x: 47.0, y: 3.5, endX: 47.0, endY: 8.5, w: 0.75, h: 0.75, speed: 2.3, phase: 0 },
        { x: 65.0, y: 3.0, endX: 65.0, endY: 7.5, w: 0.75, h: 0.75, speed: 2.4, phase: 0.6 },
      ],
      switches: [],
      gates: [],
      fluxRings: [
        { x: 25.0, y: 7.0, boostX: 250 },
        { x: 75.0, y: 8.5, boostX: 260 },
      ],
      boostPads: [],
      checkpoints: [
        { x: 29.5, y: 13.5, gravityDir: 1 },
        { x: 54.0, y: 13.5, gravityDir: 1 },
        { x: 79.0, y: 13.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 13.5, y: 11.5 },
        { x: 19.0, y: 11.5 },
        { x: 24.5, y: 5.0 },
        { x: 36.5, y: 10.2 },
        { x: 41.5, y: 10.2 },
        { x: 46.5, y: 9.2 },
        { x: 61.0, y: 9.5 },
        { x: 61.0, y: 5.0 },
        { x: 68.5, y: 4.5 },
        { x: 72.5, y: 9.0 },
        { x: 86.2, y: 10.2 },
        { x: 93.2, y: 5.0 },
        { x: 96.5, y: 12.5 },
      ],
      relics: [
        { x: 61.0, y: 2.8 }, // Apex of Chamber 3 updraft
      ],
    };
  }

  // =========================================================================
  // LEVEL 18: 虚空棱镜 (Void Prism) — Rotating & Refracting Mirror Prism Lasers!
  // Combines Mirror Prism Beams, Chrono Stasis Fields, Wormholes & Phase Decks
  // =========================================================================
  function buildLevel18() {
    const g = createGrid(108, 17).border(true, true);
    g.fill(1, 15, 106, 16, '#');
    g.fill(1, 0, 106, 1, '#');

    // Hall 1: Twin Prism Gallery (cols 10..29)
    g.clear(12, 15, 27, 15);

    // Hall 2: Chrono-Assisted Triple Prism Chamber (cols 34..56)
    g.clear(36, 15, 53, 15);
    g.fill(46, 2, 46, 5, '#');

    // Hall 3: Wormhole Prism Vault + Hidden Relic (cols 61..83)
    g.fill(71, 2, 71, 11, '#');
    g.clear(73, 15, 81, 15);

    // Hall 4: Final Twin Prism & Phase Conduit (cols 87..101)
    g.clear(88, 15, 100, 15);

    return {
      id: 18,
      code: 'SECTOR 18',
      name: '虚空棱镜',
      subtitle: 'Void Prism',
      description: '穿越旋转折射的「虚空棱镜激光」阵列，配合时间减速力场、空间虫洞与相位平台开辟生路！',
      themeIndex: 17,
      parTime: 100,
      spawn: { x: 2, y: 14, gravityDir: 1 },
      portal: { x: 103, y: 13 },
      grid: g.build(),
      hints: [
        { x: 9.5, y: 11.8, text: '留意紫晶「棱镜激光」旋转轨迹，随光束空隙切换重力穿越！' },
        { x: 35.5, y: 11.2, text: '踏入时间减速力场放慢三叉棱镜转速，安全穿梭中庭！' },
        { x: 63.0, y: 11.5, text: '穿越配对虫洞绕过隔墙，虫洞出口上方藏有隐藏数据核心 ◆' },
      ],
      platforms: [],
      crumblePlatforms: [
        { x: 15.0, y: 12.0, w: 3.2, h: 0.48, shakeDur: 0.72, respawnDur: 2.3 },
        { x: 40.5, y: 11.8, w: 3.2, h: 0.48, shakeDur: 0.72, respawnDur: 2.3 },
      ],
      phaseBlocks: [
        { x: 20.5, y: 6.5, w: 3.6, h: 0.7, polarity: -1 },
        { x: 89.5, y: 12.0, w: 3.6, h: 0.7, polarity: 1 },
        { x: 94.5, y: 6.5, w: 3.6, h: 0.7, polarity: -1 },
      ],
      windZones: [
        { x: 64.0, y: 2.5, w: 4.0, h: 12.5, fx: 0, fy: -2350 },
      ],
      chronoZones: [
        { x: 36.5, y: 2.5, w: 16.5, h: 12.0, slowFactor: 0.36 },
        { x: 88.5, y: 2.5, w: 12.0, h: 12.0, slowFactor: 0.36 },
      ],
      prismBeams: [
        { x: 18.0, y: 8.5, length: 4.0, arms: 2, rotSpeed: 0.9, phase: 0.0 },
        { x: 25.0, y: 8.5, length: 4.0, arms: 2, rotSpeed: -0.95, phase: 0.8 },
        { x: 45.0, y: 9.0, length: 4.4, arms: 3, rotSpeed: 1.35, phase: 0.3 },
        { x: 77.5, y: 8.5, length: 4.0, arms: 2, rotSpeed: 1.0, phase: 0.5, period: 3.4, onDuration: 2.1 },
        { x: 94.5, y: 9.2, length: 4.3, arms: 3, rotSpeed: -1.45, phase: 0.4 },
      ],
      wormholes: [
        { id: 'wh_18a', pairId: 'prism18', slot: 'A', x: 66.0, y: 4.8, exitVx: 180, exitVy: 0 },
        { id: 'wh_18b', pairId: 'prism18', slot: 'B', x: 75.5, y: 5.2, exitVx: 220, exitVy: 0 },
      ],
      bumpers: [
        { x: 24.5, y: 12.5, vx: 280, vy: -290 },
        { x: 50.5, y: 11.2, vx: 295, vy: -280 },
        { x: 98.5, y: 11.8, vx: 260, vy: -260 },
      ],
      saws: [
        { x: 49.5, y: 5.5, r: 0.5, orbitRadius: 1.3, orbitSpeed: 1.8, phase: 0.4 },
      ],
      gravityZones: [],
      lasers: [
        { x: 12.1, y: 15.35, w: 15.8, h: 0.35, period: 0 },
        { x: 36.1, y: 15.35, w: 17.8, h: 0.35, period: 0 },
        { x: 73.1, y: 15.35, w: 8.8, h: 0.35, period: 0 },
        { x: 88.1, y: 15.35, w: 12.8, h: 0.35, period: 0 },
      ],
      drones: [],
      switches: [],
      gates: [],
      fluxRings: [
        { x: 53.5, y: 9.0, boostX: 260 },
        { x: 80.5, y: 8.5, boostX: 250 },
      ],
      boostPads: [],
      checkpoints: [
        { x: 31.5, y: 13.5, gravityDir: 1 },
        { x: 58.0, y: 13.5, gravityDir: 1 },
        { x: 84.5, y: 13.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 16.5, y: 10.2 },
        { x: 22.0, y: 5.0 },
        { x: 26.5, y: 10.5 },
        { x: 39.5, y: 9.8 },
        { x: 45.0, y: 5.8 },
        { x: 51.5, y: 9.2 },
        { x: 66.0, y: 9.5 },
        { x: 76.5, y: 11.5 },
        { x: 80.0, y: 10.5 },
        { x: 91.2, y: 10.2 },
        { x: 96.2, y: 5.0 },
        { x: 99.5, y: 10.5 },
        { x: 101.5, y: 13.5 },
      ],
      relics: [
        { x: 75.5, y: 2.8 }, // Above Wormhole B exit in Hall 3
      ],
    };
  }

  // =========================================================================
  // LEVEL 19: 永恒核心 (CHRONOS-∞) — Chapter 6 Ultimate Void Prism Boss!
  // 6-Node Chrono Prism Boss with Rotating Prism Beams, Chrono Stasis Wings & Updrafts
  // =========================================================================
  function buildLevel19() {
    const g = createGrid(116, 19).border(true, true);
    g.fill(1, 17, 114, 18, '#');
    g.fill(1, 0, 114, 1, '#');

    // Act 1A: Chrono Prism Approach + Resonance Outer Gate (cols 10..31)
    g.clear(11, 17, 26, 17);
    g.fill(30, 2, 30, 12, '#');

    // Act 1B: Void Conduit Corridor (cols 37..54)
    g.clear(38, 17, 53, 17);

    // Act 2: CHRONOS-∞ Void Prism Boss Arena (cols 61..105)
    g.fill(106, 2, 106, 12, '#'); // Boss vault bulkhead (gate_chronos_exit at rows 13..16)

    return {
      id: 19,
      code: 'SECTOR 19',
      name: '永恒核心',
      subtitle: 'CHRONOS-∞ // Void Boss',
      description: '第六章终极决战：穿越时序棱镜外廊直面时空主宰「CHRONOS-∞」，借双翼减速力场引爆 6 座过载节点！',
      themeIndex: 18,
      parTime: 132,
      spawn: { x: 2, y: 16, gravityDir: 1 },
      portal: { x: 111, y: 15 },
      grid: g.build(),
      hints: [
        { x: 8.5, y: 13.5, text: '触发定时终端，在时间减速力场掩护下穿梭棱镜冲过外闸！' },
        { x: 38.5, y: 12.2, text: '借上升气流与弹射球冲入永恒核心决战区！' },
        { x: 63.0, y: 14.5, text: '双翼时间减速力场可放慢 CHRONOS-∞ 旋转棱镜光束，逐一引爆 6 座节点！' },
      ],
      boss: {
        name: 'CHRONOS-∞ // 时空棱镜核',
        style: 'chronos',
        spreadPhase: true,
        prismPhase: true,
        prismLength: 5.1,
        x: 83.5,
        y: 10.0,
        triggerX: 60.5,
        arenaLeft: 61,
        arenaRight: 106,
        exitGateId: 'gate_chronos_exit',
        firePeriod: 2.0,
        laserPeriod: 4.35,
        nodes: [
          { id: 'chr_nw', x: 65.0, y: 2.2, w: 1.1, h: 1.1 },
          { id: 'chr_sw', x: 71.0, y: 15.85, w: 1.1, h: 1.1 },
          { id: 'chr_top_l', x: 78.5, y: 2.2, w: 1.1, h: 1.1 },
          { id: 'chr_top_r', x: 88.5, y: 2.2, w: 1.1, h: 1.1 },
          { id: 'chr_ne', x: 100.0, y: 2.2, w: 1.1, h: 1.1 },
          { id: 'chr_se', x: 95.0, y: 15.85, w: 1.1, h: 1.1 },
        ],
      },
      platforms: [],
      crumblePlatforms: [
        { x: 39.5, y: 13.2, w: 3.0, h: 0.48, shakeDur: 0.72, respawnDur: 2.3 },
      ],
      phaseBlocks: [
        { x: 19.5, y: 13.5, w: 3.6, h: 0.7, polarity: 1 },
        // Boss arena dual-polarity staging decks
        { x: 68.5, y: 11.8, w: 4.0, h: 0.7, polarity: 1 },
        { x: 74.5, y: 6.8, w: 4.2, h: 0.7, polarity: -1 },
        { x: 81.5, y: 13.4, w: 4.2, h: 0.7, polarity: 1 },
        { x: 88.5, y: 6.8, w: 4.2, h: 0.7, polarity: -1 },
        { x: 94.5, y: 11.8, w: 4.0, h: 0.7, polarity: 1 },
      ],
      windZones: [
        { x: 12.0, y: 3.0, w: 4.2, h: 14.0, fx: 0, fy: -2350 },
        { x: 43.5, y: 3.0, w: 4.0, h: 14.0, fx: 0, fy: -2350 },
        // Arena twin lateral updrafts
        { x: 62.2, y: 2.5, w: 3.4, h: 14.5, fx: 0, fy: -2300 },
        { x: 101.6, y: 2.5, w: 3.4, h: 14.5, fx: 0, fy: -2300 },
      ],
      chronoZones: [
        { x: 16.5, y: 3.0, w: 10.5, h: 13.0, slowFactor: 0.36 },
        // Arena twin Chrono Stasis Wings — step in to enter bullet-time against CHRONOS-∞!
        { x: 66.0, y: 3.0, w: 8.5, h: 13.5, slowFactor: 0.36 },
        { x: 92.5, y: 3.0, w: 8.5, h: 13.5, slowFactor: 0.36 },
      ],
      prismBeams: [
        { x: 21.5, y: 8.8, length: 4.0, arms: 2, rotSpeed: 1.25, phase: 0.2 },
      ],
      wormholes: [],
      bumpers: [
        { x: 49.5, y: 11.8, vx: 300, vy: -300 },
        { x: 72.5, y: 14.0, vx: 0, vy: -460 },
        { x: 94.0, y: 14.0, vx: 0, vy: -460 },
      ],
      saws: [
        { x: 49.0, y: 6.2, r: 0.5, orbitRadius: 1.5, orbitSpeed: 1.65, phase: 0.2 },
      ],
      gravityZones: [],
      lasers: [
        { x: 11.1, y: 17.35, w: 15.8, h: 0.35, period: 0 },
        { x: 38.1, y: 17.35, w: 15.8, h: 0.35, period: 0 },
      ],
      drones: [],
      switches: [
        { id: 'sw_19_1', x: 8.5, y: 16.1, targetGateId: 'rg_19_1', duration: 8.2 },
      ],
      gates: [
        { id: 'rg_19_1', x: 30.25, y: 13, w: 0.5, h: 4, hazard: true },
        { id: 'gate_chronos_exit', x: 106.25, y: 13, w: 0.5, h: 4, hazard: true },
      ],
      fluxRings: [
        { x: 26.5, y: 10.5, boostX: 260 },
        { x: 70.5, y: 7.5, boostX: 0 },
        { x: 83.5, y: 5.5, boostX: 0 },
        { x: 96.5, y: 7.5, boostX: 0 },
      ],
      boostPads: [
        { x: 66.8, y: 16.55, w: 1.4, h: 0.45, vx: 0, vy: -640 },
        { x: 98.5, y: 16.55, w: 1.4, h: 0.45, vx: 0, vy: -640 },
      ],
      checkpoints: [
        { x: 32.5, y: 15.5, gravityDir: 1 },
        { x: 58.5, y: 15.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 14.0, y: 10.5 },
        { x: 21.5, y: 12.0 },
        { x: 25.5, y: 14.5 },
        { x: 41.0, y: 11.2 },
        { x: 45.5, y: 8.5 },
        { x: 51.0, y: 9.8 },
        { x: 64.0, y: 9.5 },
        { x: 70.5, y: 9.8 },
        { x: 76.5, y: 5.0 },
        { x: 83.5, y: 11.4 },
        { x: 90.5, y: 5.0 },
        { x: 96.5, y: 9.8 },
        { x: 103.2, y: 9.5 },
        { x: 108.5, y: 15.0 },
      ],
      relics: [
        { x: 83.5, y: 3.8 }, // Crown above CHRONOS-∞ core!
      ],
    };
  }

  GS.LEVELS = [
    buildLevel1(),
    buildLevel2(),
    buildLevel3(),
    buildLevel4(),
    buildLevel5(),
    buildLevel6(),
    buildLevel7(),
    buildLevel8(),
    buildLevel9(),
    buildLevel10(),
    buildLevel11(),
    buildLevel12(),
    buildLevel13(),
    buildLevel14(),
    buildLevel15(),
    buildLevel16(),
    buildLevel17(),
    buildLevel18(),
    buildLevel19(),
  ];
})(typeof window !== 'undefined' ? window : globalThis);

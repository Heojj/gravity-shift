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
  // Teaches movement, jump, gravity flip, ceiling walk, checkpoint, moving platform, flux ring & relic
  // =========================================================================
  function buildLevel1() {
    const g = createGrid(62, 15).border(true, true);
    // Floor thick base at row 13-14, ceiling at row 0-1
    g.fill(1, 13, 60, 14, '#');
    g.fill(1, 0, 60, 1, '#');

    // Step obstacle for basic jump practice
    g.fill(8, 12, 9, 12, '#');

    // Pit 1 (cols 15..23): bottom abyss -> forces gravity flip to ceiling
    g.clear(15, 13, 23, 14);
    // Safe overhead ceiling runway already solid at row 0-1

    // Mid-section baffle wall (cols 30..31, rows 7..12) + hidden relic ceiling alcove
    g.fill(30, 7, 31, 12, '#');
    g.clear(31, 1, 35, 1); // recessed ceiling pocket for hidden data core
    g.fill(35, 2, 35, 4, '#'); // framing rib

    // Chamber 2 (cols 38..49): lower laser bay with moving platform + optional ceiling path
    g.clear(38, 13, 49, 13); // sunken laser floor at row 13
    g.fill(43, 2, 44, 4, '#'); // hanging bulkhead

    // Raised exit platform
    g.fill(54, 12, 60, 14, '#');

    return {
      id: 1,
      code: 'SECTOR 01',
      name: '引力觉醒',
      subtitle: 'Gravity Awakening',
      description: '适应引力反转装置，掌握基础移动、跳跃与天花板穿梭。',
      themeIndex: 0,
      parTime: 32,
      spawn: { x: 2, y: 12, gravityDir: 1 },
      portal: { x: 58, y: 10 },
      grid: g.build(),
      hints: [
        { x: 4, y: 10.2, text: 'A / D 移动 · W 跳跃', touchText: '◀ / ▶ 移动 · ▲ 跳跃' },
        { x: 13.5, y: 9.8, text: 'SPACE 反转重力', touchText: '点击 ⇅ 反转重力' },
        { x: 25.5, y: 5.5, text: '再次 SPACE 回到地面', touchText: '再次点击 ⇅ 回到地面' },
        { x: 52, y: 6.2, text: '穿过充能环恢复空中反转' },
      ],
      platforms: [
        { x: 39, y: 8.2, endX: 46, endY: 8.2, w: 3, h: 0.45, speed: 1.15, phase: 0 },
      ],
      lasers: [
        { x: 38.2, y: 13.35, w: 11.6, h: 0.35, period: 0 },
      ],
      drones: [],
      switches: [],
      gates: [],
      fluxRings: [
        { x: 52, y: 8.2, boostX: 360 },
      ],
      boostPads: [],
      checkpoints: [
        { x: 26, y: 11.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 6, y: 11.5 },
        { x: 11, y: 11.5 },
        { x: 17, y: 2.5 },
        { x: 21, y: 2.5 },
        { x: 33, y: 5.5 },
        { x: 42, y: 6.5 },
        { x: 46, y: 6.5 },
        { x: 55, y: 10.5 },
      ],
      relics: [
        { x: 33, y: 1.5 }, // Hidden in ceiling alcove behind baffle
      ],
    };
  }

  // =========================================================================
  // LEVEL 2: 危险走廊 (Hazard Corridor)
  // Introduces static & pulsed lasers, patrol drones, and a security switch/gate
  // =========================================================================
  function buildLevel2() {
    const g = createGrid(72, 15).border(true, true);
    g.fill(1, 13, 70, 14, '#');
    g.fill(1, 0, 70, 1, '#');

    // Alternating floor & ceiling laser bays
    g.clear(8, 13, 11, 13);
    g.clear(13, 1, 16, 1);

    // Mid-corridor divider pillars for pulsed lasers
    g.fill(22, 1, 22, 2, '#');
    g.fill(26, 12, 26, 12, '#');
    g.fill(30, 1, 30, 2, '#');

    // Security Puzzle Chamber (cols 35..49)
    // Upper catwalk leading to Security Switch
    g.fill(37, 6, 46, 6, '#');
    // Solid ceiling bulkhead above laser gate so player must disable gate_2a
    g.fill(47, 1, 47, 5, '#');
    // Hidden relic pocket behind upper right wall (accessible via gap at row 2..3 from col 46)
    g.clear(47, 2, 47, 3);
    g.fill(49, 2, 49, 5, '#');

    // Final hazard chasm (cols 53..64)
    g.clear(53, 13, 64, 13);
    // Ceiling overhang forcing platform usage or tight timing
    g.fill(57, 2, 60, 3, '#');

    return {
      id: 2,
      code: 'SECTOR 02',
      name: '危险走廊',
      subtitle: 'Hazard Corridor',
      description: '躲避脉冲激光与巡逻无人机，启动安全终端解除能量封锁。',
      themeIndex: 1,
      parTime: 44,
      spawn: { x: 2, y: 12, gravityDir: 1 },
      portal: { x: 68, y: 11 },
      grid: g.build(),
      hints: [
        { x: 9.5, y: 8.5, text: '交替反转避开地顶激光' },
        { x: 24, y: 6.2, text: '观察激光充能提示线' },
        { x: 39, y: 4.5, text: '激活终端解除前方屏障' },
      ],
      platforms: [
        { x: 53.5, y: 9.5, endX: 57.5, endY: 9.5, w: 2.6, h: 0.45, speed: 1.35, phase: 0 },
        { x: 61.5, y: 7.5, endX: 58.2, endY: 7.5, w: 2.6, h: 0.45, speed: 1.35, phase: 1.4 },
      ],
      lasers: [
        // Static alternating trenches
        { x: 8.1, y: 13.35, w: 3.8, h: 0.35, period: 0 },
        { x: 13.1, y: 1.3, w: 3.8, h: 0.35, period: 0 },
        // Pulsed vertical lasers
        { x: 22.35, y: 3, w: 0.3, h: 10, period: 2.8, onDuration: 1.2, phase: 0 },
        { x: 26.35, y: 2, w: 0.3, h: 10, period: 2.8, onDuration: 1.2, phase: 0.9 },
        { x: 30.35, y: 3, w: 0.3, h: 10, period: 2.8, onDuration: 1.2, phase: 1.8 },
        // Pulsed laser guarding the switch catwalk
        { x: 41.35, y: 2, w: 0.3, h: 4, period: 2.6, onDuration: 1.1, phase: 0.4 },
        // Final floor trench
        { x: 53.1, y: 13.35, w: 11.8, h: 0.35, period: 0 },
      ],
      drones: [
        { x: 21, y: 3.2, endX: 29, endY: 3.2, w: 0.75, h: 0.75, speed: 1.25, phase: 0 },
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
      boostPads: [],
      checkpoints: [
        { x: 18.5, y: 11.5, gravityDir: 1 },
        { x: 50.5, y: 11.5, gravityDir: 1 },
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
        { x: 66, y: 11.5 },
      ],
      relics: [
        { x: 48, y: 2.5 }, // Hidden alcove past upper switch wall
      ],
    };
  }

  // =========================================================================
  // LEVEL 3: 能量迷宫 (Energy Labyrinth)
  // Multi-tier gravity maze + chained Flux Ring aerial void crossing + switch vault
  // =========================================================================
  function buildLevel3() {
    const g = createGrid(76, 18).border(true, true);
    g.fill(1, 16, 74, 17, '#');
    g.fill(1, 0, 74, 1, '#');

    // Section 1: S-curve offset baffles (cols 6..20)
    g.fill(8, 2, 9, 10, '#'); // hangs down, pass underneath
    g.fill(13, 8, 14, 15, '#'); // rises up, pass overhead
    g.fill(18, 2, 19, 10, '#'); // hangs down, pass underneath

    // Section 2: Split quantum chamber (cols 23..37)
    g.fill(25, 9, 35, 9, '#'); // middle deck dividing upper & lower lanes
    g.fill(30, 2, 30, 5, '#'); // upper rib
    g.fill(30, 13, 30, 15, '#'); // lower rib

    // Section 3: Wide Anti-Gravity Flux Chasm (cols 39..54)
    g.clear(39, 16, 54, 17); // open abyss below
    g.clear(39, 0, 54, 1); // open void above!
    // Floating anchor islands
    g.fill(42, 12, 44, 12, '#');
    g.fill(46, 5, 48, 5, '#');
    g.fill(50, 12, 52, 12, '#');
    // High ceiling relic island
    g.fill(46, 1, 48, 1, '#');

    // Section 4: Vertical Finale Chamber (cols 56..74)
    // Upper exit deck where portal lives
    g.fill(66, 8, 74, 8, '#');
    // Blocking wall between lower floor & upper exit; gate_3a sits at col 66, rows 2..7
    g.fill(66, 9, 66, 15, '#');
    // Mid-air stepping slabs to reach upper switch & exit
    g.fill(59, 12, 62, 12, '#');
    g.fill(60, 5, 64, 5, '#');

    return {
      id: 3,
      code: 'SECTOR 03',
      name: '能量迷宫',
      subtitle: 'Energy Labyrinth',
      description: '穿越多层引力隔舱，利用充能环连续空中反转跨越能量裂谷。',
      themeIndex: 2,
      parTime: 54,
      spawn: { x: 2, y: 15, gravityDir: 1 },
      portal: { x: 71, y: 6 },
      grid: g.build(),
      hints: [
        { x: 11, y: 6.2, text: '利用隔板规划反转路径' },
        { x: 40.5, y: 9.2, text: '充能环可连续空中反转' },
        { x: 61, y: 3.5, text: '启动上方终端开启能量门' },
      ],
      platforms: [
        { x: 26, y: 13.5, endX: 33.2, endY: 13.5, w: 2.4, h: 0.45, speed: 1.4, phase: 0 },
      ],
      lasers: [
        // Maze alcove lasers
        { x: 13.35, y: 2, w: 0.3, h: 2.5, period: 2.6, onDuration: 1.1, phase: 0 },
        // Lower lane pulsed laser
        { x: 27.5, y: 15.6, w: 6.5, h: 0.35, period: 0 },
        // Upper lane pulsed laser
        { x: 32.5, y: 2, w: 0.3, h: 7, period: 2.7, onDuration: 1.15, phase: 0.8 },
        // Finale laser guard
        { x: 63.35, y: 9, w: 0.3, h: 7, period: 2.5, onDuration: 1.0, phase: 0.5 },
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
      ],
      relics: [
        { x: 47, y: 2.5 }, // Suspended above upper chasm island
      ],
    };
  }

  // =========================================================================
  // LEVEL 4: 失控实验室 (Runaway Lab)
  // Boost pads, synchronized vertical/horizontal moving platforms, containment gauntlet
  // =========================================================================
  function buildLevel4() {
    const g = createGrid(82, 18).border(true, true);
    g.fill(1, 16, 80, 17, '#');
    g.fill(1, 0, 80, 1, '#');

    // Section 1: Containment Launch Bay (cols 1..22)
    g.clear(10, 16, 21, 16); // laser pit below
    g.fill(10, 8, 25, 8, '#'); // upper containment deck (open at cols 7..9 so boost pad launches cleanly!)
    g.fill(16, 2, 16, 4, '#');

    // Section 2: Synchronized Reactor Shaft (cols 26..44)
    g.clear(26, 16, 44, 17); // bottom abyss
    g.fill(45, 16, 80, 17, '#'); // restore floor at col 45

    // Section 3: High-Speed Kinetic Gauntlet (cols 46..63)
    g.clear(49, 16, 61, 16); // floor laser run
    g.fill(51, 9, 53, 9, '#'); // mid island 1
    g.fill(57, 9, 59, 9, '#'); // mid island 2
    // Hidden upper containment chamber (cols 52..57, row 2..5)
    g.fill(51, 5, 58, 5, '#');
    g.clear(54, 5, 55, 5); // entry slot from below

    // Section 4: Vertical Elevator & Blast Gate (cols 64..80)
    g.fill(70, 6, 75, 6, '#'); // upper switch balcony
    g.fill(75, 2, 75, 8, '#'); // upper bulkhead above blast gate
    g.clear(66, 16, 70, 16); // sunken elevator pit

    return {
      id: 4,
      code: 'SECTOR 04',
      name: '失控实验室',
      subtitle: 'Runaway Lab',
      description: '借力推进装置飞跃隔离舱，在同步移动平台与连续陷阱间高速穿行。',
      themeIndex: 3,
      parTime: 62,
      spawn: { x: 2, y: 15, gravityDir: 1 },
      portal: { x: 78, y: 14 },
      grid: g.build(),
      hints: [
        { x: 6.5, y: 12.8, text: '踩上推进垫高速升空' },
        { x: 27, y: 6.5, text: '把握移动平台节奏' },
        { x: 67, y: 11.5, text: '乘坐垂直升降平台' },
      ],
      platforms: [
        // Reactor shaft synchronized platforms
        { x: 27, y: 10.5, endX: 32, endY: 10.5, w: 2.8, h: 0.45, speed: 1.35, phase: 0 },
        { x: 35.5, y: 12.5, endX: 35.5, endY: 5.5, w: 2.8, h: 0.45, speed: 1.25, phase: 0.8 },
        { x: 39.5, y: 8.5, endX: 42.5, endY: 13.5, w: 2.8, h: 0.45, speed: 1.35, phase: 1.8 },
        // Vertical elevator in section 4
        { x: 66.8, y: 14.5, endX: 66.8, endY: 6.5, w: 2.6, h: 0.45, speed: 1.15, phase: 0 },
      ],
      lasers: [
        // Section 1 bottom & upper pulsed lasers
        { x: 10.1, y: 16.35, w: 11.8, h: 0.35, period: 0 },
        { x: 13.35, y: 2, w: 0.3, h: 6, period: 2.5, onDuration: 1.0, phase: 0 },
        { x: 19.35, y: 2, w: 0.3, h: 6, period: 2.5, onDuration: 1.0, phase: 1.25 },
        // Section 3 gauntlet lasers
        { x: 49.1, y: 16.35, w: 12.8, h: 0.35, period: 0 },
        { x: 54.85, y: 6, w: 0.3, h: 9.5, period: 2.7, onDuration: 1.1, phase: 0.4 },
        { x: 60.85, y: 2, w: 0.3, h: 13.5, period: 2.7, onDuration: 1.1, phase: 1.6 },
        // Elevator pit hazard
        { x: 66.1, y: 16.35, w: 4.8, h: 0.35, period: 0 },
      ],
      drones: [
        { x: 31.5, y: 3.5, endX: 31.5, endY: 13, w: 0.75, h: 0.75, speed: 1.4, phase: 0 },
        { x: 40, y: 3.2, endX: 44, endY: 3.2, w: 0.75, h: 0.75, speed: 1.6, phase: 1.0 },
        { x: 71, y: 10.5, endX: 71, endY: 14.8, w: 0.75, h: 0.75, speed: 1.5, phase: 0.5 },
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
      ],
      boostPads: [
        { x: 7.2, y: 15.55, w: 1.5, h: 0.45, vx: 210, vy: -760 },
        { x: 47.4, y: 15.55, w: 1.3, h: 0.45, vx: 380, vy: -520 },
      ],
      checkpoints: [
        { x: 23, y: 6.5, gravityDir: 1 },
        { x: 45.5, y: 14.5, gravityDir: 1 },
        { x: 63.5, y: 14.5, gravityDir: 1 },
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
        { x: 76.8, y: 14.5 },
      ],
      relics: [
        { x: 54.5, y: 3 }, // Hidden upper containment chamber
      ],
    };
  }

  // =========================================================================
  // LEVEL 5: 核心突破 (Core Breach)
  // Grand finale combining every mechanic: dual switches, flux run, reactor tower & singularity gate
  // =========================================================================
  function buildLevel5() {
    const g = createGrid(94, 19).border(true, true);
    g.fill(1, 17, 92, 18, '#');
    g.fill(1, 0, 92, 1, '#');

    // Section 1: Core Entry Gauntlet (cols 1..22)
    g.clear(7, 17, 10, 17);
    g.clear(13, 1, 16, 1);
    g.fill(18, 10, 19, 16, '#');

    // Section 2: Dual-Platform Flux Chasm (cols 24..44)
    g.clear(25, 17, 43, 18); // abyss
    g.fill(32, 3, 36, 3, '#'); // ceiling anchor deck
    g.fill(38, 12, 41, 12, '#'); // mid anchor deck

    // Section 3: Singularity Tower (cols 46..68) — dual switch core puzzle
    g.fill(49, 7, 56, 7, '#'); // upper west deck (Switch A)
    g.fill(59, 12, 65, 12, '#'); // mid-east deck
    g.fill(56, 2, 56, 5, '#'); // crown west rib
    g.fill(61, 2, 61, 5, '#'); // crown east rib
    g.clear(57, 1, 60, 1); // recessed reactor crown for Hidden Data Core!
    // Vertical core bulkhead separating Section 3 & Section 4
    g.fill(66, 2, 66, 10, '#'); // gate_5b sits below at rows 11..16
    // Gate 5a blocks entry to east lower switch B deck
    g.fill(57, 13, 57, 16, '#'); // wait: let gate_5a occupy col 57 rows 8..12 instead so lower path opens cleanly!
    g.clear(57, 13, 57, 16);
    g.fill(57, 7, 57, 12, '#'); // bulkhead; gate_5a guards col 57 rows 13..16!

    // Section 4: Final Reactor Run (cols 69..92)
    g.clear(72, 17, 86, 17); // pulsing reactor laser floor
    g.fill(87, 10, 92, 18, '#'); // singularity podium (portal on top at y=8)

    return {
      id: 5,
      code: 'SECTOR 05',
      name: '核心突破',
      subtitle: 'Core Breach',
      description: '综合运用所有反重力技巧，突破双层核心防线，抵达零界奇点。',
      themeIndex: 4,
      parTime: 74,
      spawn: { x: 2, y: 16, gravityDir: 1 },
      portal: { x: 90, y: 8 },
      grid: g.build(),
      hints: [
        { x: 11.5, y: 8.5, text: '进入核心区域 · 保持节奏' },
        { x: 49.5, y: 5.5, text: '依次解锁两处核心终端' },
        { x: 70.5, y: 12.2, text: '最终冲刺 · 直抵零界奇点' },
      ],
      platforms: [
        // Chasm entry platform
        { x: 25.5, y: 13.5, endX: 30, endY: 10.5, w: 2.6, h: 0.45, speed: 1.35, phase: 0 },
        // Tower elevator
        { x: 46.5, y: 15.5, endX: 46.5, endY: 7.5, w: 2.2, h: 0.45, speed: 1.2, phase: 0 },
        // Final reactor hover deck
        { x: 79, y: 11.5, endX: 84, endY: 9.5, w: 2.8, h: 0.45, speed: 1.35, phase: 0.5 },
      ],
      lasers: [
        // Section 1
        { x: 7.1, y: 17.35, w: 3.8, h: 0.35, period: 0 },
        { x: 13.1, y: 1.3, w: 3.8, h: 0.35, period: 0 },
        { x: 18.35, y: 2, w: 0.3, h: 8, period: 2.5, onDuration: 1.05, phase: 0.3 },
        // Section 3 tower lasers
        { x: 52.35, y: 2, w: 0.3, h: 5, period: 2.5, onDuration: 1.0, phase: 0 },
        { x: 62.35, y: 2, w: 0.3, h: 10, period: 2.7, onDuration: 1.1, phase: 1.1 },
        // Section 4 final reactor floor
        { x: 72.1, y: 17.35, w: 14.8, h: 0.35, period: 0 },
        { x: 76.35, y: 2, w: 0.3, h: 14.5, period: 2.6, onDuration: 1.05, phase: 0.6 },
        { x: 83.35, y: 2, w: 0.3, h: 14.5, period: 2.6, onDuration: 1.05, phase: 1.9 },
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
      ],
      boostPads: [
        { x: 40, y: 11.55, w: 1.3, h: 0.45, vx: 340, vy: -520 },
        { x: 70.5, y: 16.55, w: 1.4, h: 0.45, vx: 360, vy: -640 },
      ],
      checkpoints: [
        { x: 22.5, y: 15.5, gravityDir: 1 },
        { x: 44.5, y: 15.5, gravityDir: 1 },
        { x: 68, y: 15.5, gravityDir: 1 },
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
        { x: 88.5, y: 8.5 },
      ],
      relics: [
        { x: 58.5, y: 2.2 }, // Hidden in Reactor Crown alcove
      ],
    };
  }

  GS.LEVELS = [
    buildLevel1(),
    buildLevel2(),
    buildLevel3(),
    buildLevel4(),
    buildLevel5(),
  ];
})(typeof window !== 'undefined' ? window : globalThis);

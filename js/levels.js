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

  // =========================================================================
  // LEVEL 6: 量子跃迁 (Quantum Warp) — Chapter 2 Opener
  // Introduces Paired Spatial Wormholes (Cyan <-> Amber) & Timed Crumble Platforms
  // =========================================================================
  function buildLevel6() {
    const g = createGrid(78, 18).border(true, true);
    g.fill(1, 16, 76, 17, '#');
    g.fill(1, 0, 76, 1, '#');

    // Section 1: Crumble platform run over laser pit (cols 7..23)
    g.clear(7, 16, 22, 16);

    // Section 2: Solid Quantum Vault Wall (col 34, full floor-to-ceiling!)
    // Only bypassable via Wormhole Pair 6a!
    g.fill(34, 2, 34, 15, '#');
    g.fill(28, 7, 33, 7, '#'); // upper entry deck for Wormhole 6a-A

    // Sealed Secret Relic Chamber (cols 44..49, rows 2..5) accessible ONLY via Wormhole Pair relic6!
    g.fill(43, 2, 43, 6, '#');
    g.fill(50, 2, 50, 6, '#');
    g.fill(43, 6, 50, 6, '#');

    // Section 3: Momentum Wormhole + Crumble Gauntlet (cols 54..72)
    g.clear(54, 16, 71, 16);
    g.fill(61, 8, 66, 8, '#'); // mid island for exit wormhole landing

    return {
      id: 6,
      code: 'SECTOR 06',
      name: '量子跃迁',
      subtitle: 'Quantum Warp',
      description: '穿梭青橙配对空间传送门绕过密封隔墙，在定时碎裂能量平台上精准落脚。',
      themeIndex: 5,
      parTime: 56,
      spawn: { x: 2, y: 15, gravityDir: 1 },
      portal: { x: 74, y: 14 },
      grid: g.build(),
      hints: [
        { x: 10.5, y: 11.5, text: '能量平台踩踏后会迅速碎裂' },
        { x: 30.5, y: 5.5, text: '进入青色虫洞穿越密封隔墙' },
        { x: 56, y: 11.2, text: '虫洞动量跃迁 · 保持方向' },
      ],
      platforms: [],
      crumblePlatforms: [
        { x: 8, y: 13.5, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.6 },
        { x: 13, y: 11.5, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.6 },
        { x: 18, y: 13.5, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.6 },
        { x: 67.5, y: 11.5, w: 2.6, h: 0.48, shakeDur: 0.7, respawnDur: 2.6 },
      ],
      wormholes: [
        // Main vault bypass pair
        { id: 'wh_6a_in', pairId: 'p6a', slot: 'A', x: 31.5, y: 5, exitVx: -180, exitVy: 0 },
        { id: 'wh_6a_out', pairId: 'p6a', slot: 'B', x: 37, y: 13.5, exitVx: 260, exitVy: 0 },
        // Secret relic chamber pair
        { id: 'wh_6r_in', pairId: 'p6r', slot: 'A', x: 40.5, y: 3.5, exitVx: -160, exitVy: 0 },
        { id: 'wh_6r_out', pairId: 'p6r', slot: 'B', x: 45, y: 4, exitVx: 140, exitVy: 0 },
        // Finale momentum chain pair
        { id: 'wh_6b_in', pairId: 'p6b', slot: 'A', x: 55.5, y: 13, exitVx: -180, exitVy: 0 },
        { id: 'wh_6b_out', pairId: 'p6b', slot: 'B', x: 62.5, y: 5.5, exitVx: 320, exitVy: -120 },
      ],
      gravityZones: [],
      lasers: [
        { x: 7.1, y: 16.35, w: 15.8, h: 0.35, period: 0 },
        { x: 54.1, y: 16.35, w: 17.8, h: 0.35, period: 0 },
        { x: 59.35, y: 2, w: 0.3, h: 13.5, period: 2.6, onDuration: 1.05, phase: 0.4 },
        { x: 66.35, y: 2, w: 0.3, h: 6, period: 2.5, onDuration: 1.0, phase: 1.3 },
      ],
      drones: [
        { x: 15, y: 4, endX: 21, endY: 4, w: 0.75, h: 0.75, speed: 1.35, phase: 0 },
        { x: 68, y: 4.5, endX: 68, endY: 10, w: 0.75, h: 0.75, speed: 1.45, phase: 0.7 },
      ],
      switches: [],
      gates: [],
      fluxRings: [
        { x: 26, y: 11, boostX: 240 },
      ],
      boostPads: [
        { x: 38.5, y: 15.55, w: 1.3, h: 0.45, vx: 120, vy: -720 },
      ],
      checkpoints: [
        { x: 24.5, y: 14.5, gravityDir: 1 },
        { x: 51.5, y: 14.5, gravityDir: 1 },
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
        { x: 72.5, y: 14 },
      ],
      relics: [
        { x: 48, y: 4 }, // Inside sealed quantum chamber via secret wormhole!
      ],
    };
  }

  // =========================================================================
  // LEVEL 7: 失重矩阵 (Zero-G Matrix)
  // Introduces Low-G Drift Fields & Forced Gravity Polarity Curtains
  // =========================================================================
  function buildLevel7() {
    const g = createGrid(84, 18).border(true, true);
    g.fill(1, 16, 82, 17, '#');
    g.fill(1, 0, 82, 1, '#');

    // Section 1: Low-G Laser Matrix (cols 7..24)
    g.clear(8, 16, 23, 16);

    // Section 2: Polarity Curtain Gauntlet (cols 30..50)
    g.clear(32, 16, 48, 16);
    g.fill(38, 1, 42, 1, '#'); // solid ceiling runway

    // Section 3: Vertical Low-G Reactor & Switch Gate (cols 55..82)
    g.fill(69, 6, 75, 6, '#'); // upper switch balcony
    g.fill(75, 2, 75, 9, '#'); // bulkhead above gate_7a
    g.clear(58, 16, 71, 16); // sunken laser floor under low-g shaft

    return {
      id: 7,
      code: 'SECTOR 07',
      name: '失重矩阵',
      subtitle: 'Zero-G Matrix',
      description: '在失重力场中优雅滑翔穿越激光阵列，应对强制极性力场与碎裂踏板。',
      themeIndex: 6,
      parTime: 64,
      spawn: { x: 2, y: 15, gravityDir: 1 },
      portal: { x: 80, y: 14 },
      grid: g.build(),
      hints: [
        { x: 11, y: 10.5, text: '绿色力场进入低重力滑翔状态' },
        { x: 33.5, y: 8.5, text: '紫/青力场会强制切换重力极性' },
        { x: 64, y: 9.5, text: '利用失重区升空启动上方终端' },
      ],
      platforms: [
        { x: 34, y: 11, endX: 43, endY: 11, w: 2.8, h: 0.45, speed: 1.3, phase: 0 },
      ],
      crumblePlatforms: [
        { x: 45, y: 12.5, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.5 },
        { x: 62, y: 10.5, w: 2.6, h: 0.48, shakeDur: 0.75, respawnDur: 2.5 },
      ],
      wormholes: [],
      gravityZones: [
        { x: 8, y: 2, w: 15, h: 14, mode: 'lowg' },
        { x: 32.5, y: 2, w: 1.4, h: 14, mode: 'invert' },
        { x: 44, y: 2, w: 1.4, h: 14, mode: 'normal' },
        { x: 58, y: 2, w: 12, h: 14, mode: 'lowg' },
      ],
      lasers: [
        { x: 8.1, y: 16.35, w: 15.8, h: 0.35, period: 0 },
        { x: 12.35, y: 2, w: 0.3, h: 8, period: 2.7, onDuration: 1.05, phase: 0 },
        { x: 17.35, y: 8, w: 0.3, h: 8, period: 2.7, onDuration: 1.05, phase: 1.3 },
        { x: 21.35, y: 2, w: 0.3, h: 9, period: 2.7, onDuration: 1.05, phase: 0.6 },
        { x: 32.1, y: 16.35, w: 16.8, h: 0.35, period: 0 },
        { x: 58.1, y: 16.35, w: 13.8, h: 0.35, period: 0 },
        { x: 65.35, y: 6, w: 0.3, h: 10, period: 2.6, onDuration: 1.0, phase: 0.5 },
      ],
      drones: [
        { x: 37, y: 4.5, endX: 42, endY: 4.5, w: 0.75, h: 0.75, speed: 1.4, phase: 0 },
        { x: 60.5, y: 4.5, endX: 60.5, endY: 13, w: 0.75, h: 0.75, speed: 1.3, phase: 0.8 },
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
      ],
      boostPads: [
        { x: 56, y: 15.55, w: 1.4, h: 0.45, vx: 210, vy: -640 },
      ],
      checkpoints: [
        { x: 26, y: 14.5, gravityDir: 1 },
        { x: 52.5, y: 14.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 10, y: 10 },
        { x: 15, y: 12 },
        { x: 19.5, y: 5.5 },
        { x: 23, y: 12 },
        { x: 35, y: 3 },
        { x: 40, y: 3 },
        { x: 46.2, y: 10.5 },
        { x: 60, y: 7.5 },
        { x: 64, y: 5 },
        { x: 70.5, y: 4.5 },
        { x: 73.5, y: 14.5 },
        { x: 77.5, y: 14.5 },
      ],
      relics: [
        { x: 64.5, y: 2.6 }, // High in the vertical Low-G drift shaft
      ],
    };
  }

  // =========================================================================
  // LEVEL 8: 终极奇点 (Omega Singularity) — Grand Master Finale
  // Combines every mechanic: Wormholes, Crumble Decks, Low-G, Flux Rings, Boost Pads, Dual Switches & Drones
  // =========================================================================
  function buildLevel8() {
    const g = createGrid(96, 19).border(true, true);
    g.fill(1, 17, 94, 18, '#');
    g.fill(1, 0, 94, 1, '#');

    // Section 1: Crumble & Laser Entry (cols 7..22)
    g.clear(7, 17, 21, 17);

    // Section 2: Low-G Abyss + Solid Obsidian Monolith bypassed via Wormhole Pair omega1
    g.clear(28, 17, 42, 18);
    g.fill(43, 2, 43, 16, '#'); // full monolith wall!

    // Section 3: Dual-Switch Omega Vault (cols 49..71) + Sealed Crown Relic Chamber
    g.fill(52, 7, 58, 7, '#'); // west upper deck (Switch A)
    g.fill(59, 2, 65, 2, '#');
    g.fill(59, 6, 65, 6, '#');
    g.fill(59, 2, 59, 6, '#');
    g.fill(65, 2, 65, 6, '#'); // sealed crown chamber cols 60..64, rows 3..5!
    g.fill(59, 7, 59, 12, '#'); // bulkhead above gate_8a
    g.fill(69, 2, 69, 11, '#'); // bulkhead above gate_8b

    // Section 4: Omega Reactor Finale Run (cols 74..94)
    g.clear(75, 17, 88, 17);
    g.fill(89, 10, 94, 18, '#'); // final Omega podium

    return {
      id: 8,
      code: 'SECTOR 08',
      name: '终极奇点',
      subtitle: 'Omega Singularity',
      description: '零界引力最终试炼：融合虫洞跃迁、失重滑翔、碎裂踏板与双核防线的终极突破。',
      themeIndex: 7,
      parTime: 82,
      spawn: { x: 2, y: 16, gravityDir: 1 },
      portal: { x: 91.5, y: 8 },
      grid: g.build(),
      hints: [
        { x: 10.5, y: 12, text: '终极试炼 · 综合运用全部机关' },
        { x: 35, y: 7.5, text: '借失重滑翔切入量子虫洞' },
        { x: 76, y: 12, text: '突破终极奇点反应堆' },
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
      wormholes: [
        // Monolith bypass
        { id: 'wh_8a_in', pairId: 'omega1', slot: 'A', x: 40.5, y: 8.5, exitVx: -160, exitVy: 0 },
        { id: 'wh_8a_out', pairId: 'omega1', slot: 'B', x: 45.5, y: 14, exitVx: 240, exitVy: 0 },
        // Sealed Omega Crown relic pair
        { id: 'wh_8r_in', pairId: 'omega_r', slot: 'A', x: 54, y: 3.5, exitVx: -140, exitVy: 0 },
        { id: 'wh_8r_out', pairId: 'omega_r', slot: 'B', x: 60.5, y: 4, exitVx: 140, exitVy: 0 },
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
      ],
      boostPads: [
        { x: 73.5, y: 16.55, w: 1.4, h: 0.45, vx: 320, vy: -640 },
      ],
      checkpoints: [
        { x: 24, y: 15.5, gravityDir: 1 },
        { x: 47, y: 15.5, gravityDir: 1 },
        { x: 71.2, y: 15.5, gravityDir: 1 },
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
        { x: 75.5, y: 11.5 },
        { x: 78.5, y: 11.5 },
        { x: 83, y: 8.5 },
        { x: 87, y: 8 },
        { x: 90, y: 8.5 },
      ],
      relics: [
        { x: 63.2, y: 4 }, // Inside sealed Omega Crown chamber via wormhole!
      ],
    };
  }

  // =========================================================================
  // LEVEL 9: 引力潮汐 (Gravity Tide) — Chapter 3
  // Periodic global gravity pulse wave flips the arena every 5.5s with telegraph!
  // =========================================================================
  function buildLevel9() {
    const g = createGrid(86, 17).border(true, true);
    g.fill(1, 15, 84, 16, '#');
    g.fill(1, 0, 84, 1, '#');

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

    return {
      id: 9,
      code: 'SECTOR 09',
      name: '引力潮汐',
      subtitle: 'Gravity Tide',
      description: '第三章开启：设施核心每 5.5 秒释放一次全局引力潮汐脉冲，顺应天翻地覆的节拍穿梭防线！',
      themeIndex: 8,
      parTime: 66,
      gravityPulse: { period: 5.5, warnDuration: 1.25 },
      spawn: { x: 2, y: 14, gravityDir: 1 },
      portal: { x: 82.5, y: 13 },
      grid: g.build(),
      hints: [
        { x: 9, y: 12, text: '警报：每 5.5 秒全图强制反转重力！' },
        { x: 36, y: 11.5, text: '看准顶部脉冲倒计时 · 避开顶部激光槽' },
        { x: 63, y: 11, text: '借潮汐翻转穿越错位舱壁' },
      ],
      platforms: [
        { x: 35, y: 10.5, endX: 41, endY: 7.5, w: 2.6, h: 0.45, speed: 1.3, phase: 0 },
      ],
      crumblePlatforms: [
        { x: 12.8, y: 12.5, w: 2.4, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
        { x: 61.5, y: 12, w: 2.5, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
        { x: 66, y: 12, w: 2.5, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
      ],
      wormholes: [
        { id: 'wh_9a', pairId: 'tide1', slot: 'A', x: 50, y: 4.5, exitVx: -140, exitVy: 0 },
        { id: 'wh_9b', pairId: 'tide1', slot: 'B', x: 54.5, y: 12.5, exitVx: 220, exitVy: 0 },
      ],
      gravityZones: [],
      lasers: [
        { x: 12.1, y: 15.35, w: 10.8, h: 0.35, period: 0 },
        { x: 32.1, y: 1.3, w: 11.8, h: 0.35, period: 0 },
        { x: 60.1, y: 15.35, w: 8.8, h: 0.35, period: 0 },
        { x: 76.35, y: 2, w: 0.3, h: 12.5, period: 2.6, onDuration: 1.0, phase: 0.3 },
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
      ],
      boostPads: [
        { x: 29.5, y: 14.55, w: 1.4, h: 0.45, vx: 300, vy: -580 },
      ],
      checkpoints: [
        { x: 27, y: 13.5, gravityDir: 1 },
        { x: 56, y: 13.5, gravityDir: 1 },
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
      ],
      relics: [
        { x: 38, y: 3.5 }, // High beneath ceiling trench — grab during upward tide!
      ],
    };
  }

  // =========================================================================
  // LEVEL 10: 零界核心 (Zero-Core Arena) — Final AI Boss Battle (AEGIS-IX)
  // Approach gauntlet + Colossal Anti-Gravity Boss Arena with 3 Overdrive Nodes!
  // =========================================================================
  function buildLevel10() {
    const g = createGrid(86, 19).border(true, true);
    g.fill(1, 17, 84, 18, '#');
    g.fill(1, 0, 84, 1, '#');

    // Act 1: Reactor Approach Gauntlet (cols 9..35)
    g.clear(10, 17, 22, 17);
    g.fill(26, 2, 26, 11, '#'); // upper reactor bulkhead
    g.fill(32, 8, 32, 16, '#'); // lower reactor bulkhead

    // Act 2: Colossal Zero-Core Boss Arena (cols 40..75)
    g.fill(44, 10, 49, 10, '#'); // west mid cover deck
    g.fill(54, 7, 61, 7, '#');   // center high cover deck
    g.fill(66, 10, 71, 10, '#'); // east mid cover deck
    g.fill(76, 2, 76, 12, '#');  // Boss exit vault bulkhead (gate_boss_exit at rows 13..16)

    return {
      id: 10,
      code: 'SECTOR 10',
      name: '零界核心',
      subtitle: 'Zero-Core // AEGIS-IX',
      description: '终极决战：直面失控中控 AI「AEGIS-IX」，闪避锁定激光与等离子球，引爆 3 座反重力过载节点关闭核心！',
      themeIndex: 9,
      parTime: 90,
      spawn: { x: 2, y: 16, gravityDir: 1 },
      portal: { x: 81.5, y: 15 },
      grid: g.build(),
      hints: [
        { x: 9, y: 13, text: '前方进入零界核心反应堆 · 准备决战' },
        { x: 43, y: 14, text: '触碰天花板与地面 3 座金色过载节点摧毁 AEGIS-IX！' },
        { x: 58, y: 13.5, text: '红线预警时立即反转重力躲避核心光束！' },
      ],
      boss: {
        name: 'AEGIS-IX // 零界核心',
        x: 58,
        y: 11.5,
        triggerX: 39,
        arenaLeft: 40,
        arenaRight: 76,
        exitGateId: 'gate_boss_exit',
        firePeriod: 2.35,
        laserPeriod: 4.9,
        nodes: [
          { id: 'node_west', x: 46, y: 2.1, w: 1.1, h: 1.1 },
          { id: 'node_mid', x: 57.5, y: 15.85, w: 1.1, h: 1.1 },
          { id: 'node_east', x: 68.5, y: 2.1, w: 1.1, h: 1.1 },
        ],
      },
      platforms: [
        { x: 41, y: 14, endX: 41, endY: 6.5, w: 2.2, h: 0.45, speed: 1.25, phase: 0 },
        { x: 72, y: 6.5, endX: 72, endY: 14, w: 2.2, h: 0.45, speed: 1.25, phase: 0.9 },
      ],
      crumblePlatforms: [
        { x: 11.5, y: 14, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
        { x: 16, y: 11.5, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
        { x: 20, y: 14, w: 2.6, h: 0.48, shakeDur: 0.72, respawnDur: 2.4 },
      ],
      wormholes: [],
      gravityZones: [],
      lasers: [
        { x: 10.1, y: 17.35, w: 12.8, h: 0.35, period: 0 },
        { x: 29.35, y: 2, w: 0.3, h: 14.5, period: 2.6, onDuration: 1.0, phase: 0.2 },
      ],
      drones: [
        { x: 15, y: 5, endX: 21, endY: 5, w: 0.75, h: 0.75, speed: 1.45, phase: 0 },
      ],
      switches: [],
      gates: [
        { id: 'gate_boss_exit', x: 76.25, y: 13, w: 0.5, h: 4, hazard: true },
      ],
      fluxRings: [
        { x: 34.5, y: 6, boostX: 280 },
        { x: 51.5, y: 5.2, boostX: 0 },
        { x: 63.5, y: 5.2, boostX: 0 },
      ],
      boostPads: [
        { x: 45.8, y: 16.55, w: 1.4, h: 0.45, vx: 0, vy: -640 },
        { x: 67.8, y: 16.55, w: 1.4, h: 0.45, vx: 0, vy: -640 },
      ],
      checkpoints: [
        { x: 24, y: 15.5, gravityDir: 1 },
        { x: 37.5, y: 15.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 12.5, y: 12 },
        { x: 17, y: 9.5 },
        { x: 21, y: 12 },
        { x: 28, y: 14.5 },
        { x: 34, y: 4 },
        { x: 46.5, y: 8.2 },
        { x: 52, y: 15 },
        { x: 63, y: 15 },
        { x: 68.5, y: 8.2 },
        { x: 78.5, y: 15 },
      ],
      relics: [
        { x: 57.5, y: 5.2 }, // Crown of the Zero-Core central deck!
      ],
    };
  }

  // =========================================================================
  // LEVEL 11: 相位觉醒 (Phase Rift) — Chapter 4 Introduction
  // Cyan phase blocks solidify in normal gravity (▼); Purple in inverted (▲)!
  // =========================================================================
  function buildLevel11() {
    const g = createGrid(86, 17).border(true, true);
    g.fill(1, 15, 84, 16, '#');
    g.fill(1, 0, 84, 1, '#');

    // Pit 1 (cols 12..25): floor laser trench bridged by Cyan/Purple phase pads
    g.clear(12, 15, 25, 15);
    // Pit 2 (cols 34..49): ceiling laser trench + mid wall divider
    g.clear(34, 1, 49, 1);
    g.fill(42, 7, 42, 14, '#');
    // Pit 3 (cols 57..75): dual-polarity staircase canyon
    g.clear(57, 15, 75, 15);
    g.clear(62, 1, 72, 1);

    return {
      id: 11,
      code: 'SECTOR 11',
      name: '相位觉醒',
      subtitle: 'Phase Rift',
      description: '第四章开启：青色相位块(▼)仅在正向重力实体化，紫色相位块(▲)仅在反向重力实体化！',
      themeIndex: 10,
      parTime: 62,
      spawn: { x: 2, y: 14, gravityDir: 1 },
      portal: { x: 82, y: 13 },
      grid: g.build(),
      hints: [
        { x: 9, y: 12, text: '青色块(▼)正向实心 · 紫色块(▲)反向实心！' },
        { x: 37, y: 11.5, text: '利用虚化相位板穿行 · 切重力后踩上实体台' },
        { x: 63, y: 10.5, text: '交替切换正反重力跨越双相位深渊' },
      ],
      platforms: [],
      crumblePlatforms: [],
      phaseBlocks: [
        // Section 1: Cyan floor steps + Purple ceiling steps
        { x: 13, y: 12.5, w: 3.5, h: 0.7, polarity: 1 },
        { x: 18, y: 6.5, w: 4.0, h: 0.7, polarity: -1 },
        { x: 22.5, y: 12.5, w: 3.0, h: 0.7, polarity: 1 },
        // Section 2: Climb over col 42 divider using alternating phase decks
        { x: 35, y: 11, w: 3.5, h: 0.7, polarity: 1 },
        { x: 38.5, y: 5.5, w: 5.0, h: 0.7, polarity: -1 },
        { x: 45, y: 10.5, w: 3.5, h: 0.7, polarity: 1 },
        // Section 3: Alternating phase canyon
        { x: 58, y: 12.5, w: 3.2, h: 0.7, polarity: 1 },
        { x: 62.5, y: 5.5, w: 3.6, h: 0.7, polarity: -1 },
        { x: 67, y: 11.5, w: 3.4, h: 0.7, polarity: 1 },
        { x: 71.5, y: 6.0, w: 3.4, h: 0.7, polarity: -1 },
      ],
      wormholes: [],
      gravityZones: [],
      lasers: [
        { x: 12.1, y: 15.35, w: 13.8, h: 0.35, period: 0 },
        { x: 34.1, y: 1.3, w: 15.8, h: 0.35, period: 0 },
        { x: 57.1, y: 15.35, w: 18.8, h: 0.35, period: 0 },
        { x: 62.1, y: 1.3, w: 10.8, h: 0.35, period: 0 },
      ],
      drones: [
        { x: 29, y: 5, endX: 29, endY: 12, w: 0.75, h: 0.75, speed: 1.35, phase: 0 },
        { x: 53, y: 12, endX: 53, endY: 5, w: 0.75, h: 0.75, speed: 1.4, phase: 0.7 },
      ],
      switches: [],
      gates: [],
      fluxRings: [
        { x: 20, y: 9.5, boostX: 240 },
        { x: 65, y: 8.5, boostX: 260 },
      ],
      boostPads: [
        { x: 31, y: 14.55, w: 1.4, h: 0.45, vx: 220, vy: -600 },
      ],
      checkpoints: [
        { x: 28, y: 13.5, gravityDir: 1 },
        { x: 52, y: 13.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 14.5, y: 10.8 },
        { x: 20, y: 8.0 },
        { x: 24, y: 10.8 },
        { x: 36.5, y: 9.2 },
        { x: 41, y: 4.0 },
        { x: 46.5, y: 8.8 },
        { x: 59.5, y: 10.8 },
        { x: 64, y: 7.2 },
        { x: 68.5, y: 9.8 },
        { x: 73, y: 7.6 },
        { x: 78, y: 13.5 },
      ],
      relics: [
        { x: 41, y: 2.8 }, // Hovering above purple phase deck over col 42 divider
      ],
    };
  }

  // =========================================================================
  // LEVEL 12: 量子编织 (Quantum Weave) — Phase Blocks + Wormholes + Crumble
  // =========================================================================
  function buildLevel12() {
    const g = createGrid(88, 17).border(true, true);
    g.fill(1, 15, 86, 16, '#');
    g.fill(1, 0, 86, 1, '#');

    // Weave 1: Vertical phase shaft + wormhole chamber (cols 12..34)
    g.clear(12, 15, 30, 15);
    g.fill(22, 2, 22, 10, '#');
    // Weave 2: Mid-air phase + crumble laser corridor (cols 38..62)
    g.clear(38, 15, 62, 15);
    g.clear(42, 1, 58, 1);
    // Weave 3: Final precision phase tunnel (cols 66..80)
    g.fill(71, 2, 71, 9, '#');
    g.fill(77, 8, 77, 14, '#');

    return {
      id: 12,
      code: 'SECTOR 12',
      name: '量子编织',
      subtitle: 'Quantum Weave',
      description: '相位同步块、空间虫洞与脉冲激光交织，利用虚实切换与空间跃迁穿梭高危实验室。',
      themeIndex: 11,
      parTime: 72,
      spawn: { x: 2, y: 14, gravityDir: 1 },
      portal: { x: 84, y: 13 },
      grid: g.build(),
      hints: [
        { x: 10, y: 12, text: '青/紫相位台与虫洞配合跃迁' },
        { x: 45, y: 11, text: '穿过虚化块 · 紧抓碎裂桥落脚时机' },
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
        // Weave 2 alternating decks
        { x: 39, y: 12.0, w: 3.2, h: 0.7, polarity: 1 },
        { x: 48.5, y: 6.0, w: 4.0, h: 0.7, polarity: -1 },
        { x: 58, y: 11.5, w: 3.2, h: 0.7, polarity: 1 },
        // Weave 3 tunnel
        { x: 67, y: 11.5, w: 3.0, h: 0.7, polarity: 1 },
        { x: 72.5, y: 5.5, w: 3.5, h: 0.7, polarity: -1 },
      ],
      wormholes: [
        { id: 'wh_12a', pairId: 'weave1', slot: 'A', x: 19, y: 4.5, exitVx: 180, exitVy: 0 },
        { id: 'wh_12b', pairId: 'weave1', slot: 'B', x: 26.5, y: 6.0, exitVx: 200, exitVy: 0 },
      ],
      gravityZones: [
        { x: 64, y: 4, w: 3, h: 9, mode: 'lowg' },
      ],
      lasers: [
        { x: 12.1, y: 15.35, w: 18.8, h: 0.35, period: 0 },
        { x: 38.1, y: 15.35, w: 24.8, h: 0.35, period: 0 },
        { x: 42.1, y: 1.3, w: 16.8, h: 0.35, period: 0 },
        { x: 50.35, y: 7.0, w: 0.3, h: 7.5, period: 2.6, onDuration: 1.0, phase: 0.4 },
      ],
      drones: [
        { x: 33, y: 4, endX: 33, endY: 12, w: 0.75, h: 0.75, speed: 1.5, phase: 0 },
        { x: 60, y: 4, endX: 60, endY: 11, w: 0.75, h: 0.75, speed: 1.45, phase: 1.1 },
        { x: 80, y: 5, endX: 80, endY: 13, w: 0.75, h: 0.75, speed: 1.4, phase: 0.5 },
      ],
      switches: [],
      gates: [],
      fluxRings: [
        { x: 29, y: 9.0, boostX: 260 },
        { x: 47, y: 9.0, boostX: 260 },
        { x: 74, y: 9.0, boostX: 260 },
      ],
      boostPads: [
        { x: 35.5, y: 14.55, w: 1.4, h: 0.45, vx: 220, vy: -600 },
      ],
      checkpoints: [
        { x: 32, y: 13.5, gravityDir: 1 },
        { x: 63.5, y: 13.5, gravityDir: 1 },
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
      ],
      relics: [
        { x: 26.5, y: 3.2 }, // Grabbed right after exiting Wormhole B
      ],
    };
  }

  // =========================================================================
  // LEVEL 13: 奇点终焉 (SINGULARITY-Ω) — Chapter 4 Final Phase Boss Arena!
  // 4 Overdrive Nodes guarded by alternating Cyan/Purple Phase Decks!
  // =========================================================================
  function buildLevel13() {
    const g = createGrid(90, 19).border(true, true);
    g.fill(1, 17, 88, 18, '#');
    g.fill(1, 0, 88, 1, '#');

    // Act 1: Phase Gauntlet Approach (cols 10..36)
    g.clear(10, 17, 25, 17);
    g.fill(29, 2, 29, 10, '#');
    g.fill(34, 9, 34, 16, '#');

    // Act 2: SINGULARITY-Ω Phase Boss Arena (cols 42..79)
    g.fill(80, 2, 80, 12, '#'); // Boss vault bulkhead (gate_omega_exit at rows 13..16)

    return {
      id: 13,
      code: 'SECTOR 13',
      name: '奇点终焉',
      subtitle: 'SINGULARITY-Ω // Phase Boss',
      description: '第四章终极决战：在双极相位竞技场迎战「SINGULARITY-Ω」，借青/紫相位台引爆全部 4 座过载节点终结奇点危机！',
      themeIndex: 12,
      parTime: 96,
      spawn: { x: 2, y: 16, gravityDir: 1 },
      portal: { x: 85, y: 15 },
      grid: g.build(),
      hints: [
        { x: 10, y: 13.5, text: '穿越相位裂隙，迎战终极核心 SINGULARITY-Ω！' },
        { x: 45, y: 14.5, text: '利用青(▼)/紫(▲)相位台引爆 4 座过载节点！' },
      ],
      boss: {
        name: 'SINGULARITY-Ω // 相位奇点',
        x: 61,
        y: 10.5,
        triggerX: 41,
        arenaLeft: 42,
        arenaRight: 80,
        exitGateId: 'gate_omega_exit',
        firePeriod: 2.1,
        laserPeriod: 4.5,
        nodes: [
          { id: 'omega_nw', x: 46, y: 2.1, w: 1.1, h: 1.1 },
          { id: 'omega_sw', x: 52, y: 15.85, w: 1.1, h: 1.1 },
          { id: 'omega_ne', x: 74, y: 2.1, w: 1.1, h: 1.1 },
          { id: 'omega_se', x: 69, y: 15.85, w: 1.1, h: 1.1 },
        ],
      },
      platforms: [],
      crumblePlatforms: [],
      phaseBlocks: [
        // Approach phase bridge
        { x: 11.5, y: 14, w: 3.4, h: 0.7, polarity: 1 },
        { x: 16.5, y: 8.5, w: 3.6, h: 0.7, polarity: -1 },
        { x: 21.5, y: 14, w: 3.4, h: 0.7, polarity: 1 },
        // Boss arena dual-polarity cover & staging decks
        { x: 45, y: 11.5, w: 4.2, h: 0.7, polarity: 1 },
        { x: 51, y: 6.5, w: 4.2, h: 0.7, polarity: -1 },
        { x: 59, y: 13.0, w: 4.2, h: 0.7, polarity: 1 },
        { x: 66, y: 6.5, w: 4.2, h: 0.7, polarity: -1 },
        { x: 72, y: 11.5, w: 4.2, h: 0.7, polarity: 1 },
      ],
      wormholes: [],
      gravityZones: [],
      lasers: [
        { x: 10.1, y: 17.35, w: 15.8, h: 0.35, period: 0 },
        { x: 31.35, y: 2, w: 0.3, h: 14.5, period: 2.4, onDuration: 0.95, phase: 0.2 },
      ],
      drones: [
        { x: 18, y: 4, endX: 23, endY: 4, w: 0.75, h: 0.75, speed: 1.5, phase: 0 },
      ],
      switches: [],
      gates: [
        { id: 'gate_omega_exit', x: 80.25, y: 13, w: 0.5, h: 4, hazard: true },
      ],
      fluxRings: [
        { x: 36.5, y: 6.5, boostX: 280 },
        { x: 48.5, y: 7.5, boostX: 0 },
        { x: 61, y: 4.8, boostX: 0 },
        { x: 73.5, y: 7.5, boostX: 0 },
      ],
      boostPads: [
        { x: 45, y: 16.55, w: 1.4, h: 0.45, vx: 0, vy: -640 },
        { x: 75, y: 16.55, w: 1.4, h: 0.45, vx: 0, vy: -640 },
      ],
      checkpoints: [
        { x: 26.5, y: 15.5, gravityDir: 1 },
        { x: 39.5, y: 15.5, gravityDir: 1 },
      ],
      crystals: [
        { x: 13, y: 12 },
        { x: 18, y: 6.5 },
        { x: 23, y: 12 },
        { x: 31, y: 14 },
        { x: 47, y: 9.8 },
        { x: 53, y: 4.8 },
        { x: 61, y: 11.2 },
        { x: 68, y: 4.8 },
        { x: 74, y: 9.8 },
        { x: 82.5, y: 15 },
      ],
      relics: [
        { x: 61, y: 2.8 }, // Crown above SINGULARITY-Ω core!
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
  ];
})(typeof window !== 'undefined' ? window : globalThis);

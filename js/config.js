(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  GS.CONFIG = {
    TILE: 40,
    FIXED_DT: 1 / 60,
    MAX_FRAME_DT: 0.05,
    VIEW_WIDTH: 1280,
    VIEW_HEIGHT: 720,

    // Player dimensions (vertically symmetric so gravity flips never alter collision bounds)
    PLAYER_W: 26,
    PLAYER_H: 38,

    // Movement & gravity tuning
    MOVE_ACCEL_GROUND: 2400,
    MOVE_ACCEL_AIR: 1650,
    MOVE_FRICTION_GROUND: 2100,
    MOVE_FRICTION_AIR: 420,
    MAX_RUN_SPEED: 310,
    MAX_BOOST_SPEED: 520,
    GRAVITY: 1580,
    MAX_FALL_SPEED: 740,
    JUMP_SPEED: 540,
    FLIP_LAUNCH_SPEED: 135,
    FLIP_COOLDOWN: 0.14,
    COYOTE_TIME: 0.11,
    JUMP_BUFFER: 0.12,
    FLIP_BUFFER: 0.12,
    MAX_STEP_DIST: 5,

    // Scoring
    SCORE_CRYSTAL: 150,
    SCORE_RELIC: 500,
    SCORE_LEVEL_CLEAR: 1000,
    SCORE_NO_DEATH_BONUS: 400,
    SCORE_DEATH_PENALTY: 120,
    SCORE_TIME_BONUS_MAX: 900,

    // Particles cap for stable 60 FPS
    MAX_PARTICLES: 260,

    // Storage key
    STORAGE_KEY: 'gravity_shift_save_v1',

    // Game states
    STATE: {
      MENU: 'MENU',
      PLAYING: 'PLAYING',
      PAUSED: 'PAUSED',
      LEVEL_COMPLETE: 'LEVEL_COMPLETE',
      FAILED: 'FAILED',
    },

    // Color themes per sector
    THEMES: [
      {
        name: 'SECTOR 01 // CYAN LAB',
        bgTop: '#040814',
        bgBottom: '#0a1428',
        grid: 'rgba(0, 229, 255, 0.08)',
        accent: '#00e5ff',
        accentAlt: '#8b5cf6',
        tileFill: '#0e192d',
        tileInner: '#152540',
        tileEdge: '#00e5ff',
        pillar: 'rgba(14, 30, 56, 0.65)',
      },
      {
        name: 'SECTOR 02 // HAZARD CORRIDOR',
        bgTop: '#070713',
        bgBottom: '#141028',
        grid: 'rgba(56, 189, 248, 0.075)',
        accent: '#38bdf8',
        accentAlt: '#f43f5e',
        tileFill: '#121528',
        tileInner: '#1c203b',
        tileEdge: '#38bdf8',
        pillar: 'rgba(28, 22, 52, 0.65)',
      },
      {
        name: 'SECTOR 03 // QUANTUM MAZE',
        bgTop: '#070514',
        bgBottom: '#160d2d',
        grid: 'rgba(168, 85, 247, 0.085)',
        accent: '#a855f7',
        accentAlt: '#00e5ff',
        tileFill: '#140f2a',
        tileInner: '#211842',
        tileEdge: '#a855f7',
        pillar: 'rgba(34, 18, 66, 0.65)',
      },
      {
        name: 'SECTOR 04 // CONTAINMENT BAY',
        bgTop: '#050c14',
        bgBottom: '#0d1d29',
        grid: 'rgba(45, 212, 191, 0.08)',
        accent: '#2dd4bf',
        accentAlt: '#f59e0b',
        tileFill: '#0f1c26',
        tileInner: '#172c3a',
        tileEdge: '#2dd4bf',
        pillar: 'rgba(14, 39, 52, 0.65)',
      },
      {
        name: 'SECTOR 05 // SINGULARITY CORE',
        bgTop: '#080414',
        bgBottom: '#1b0a28',
        grid: 'rgba(0, 229, 255, 0.09)',
        accent: '#00e5ff',
        accentAlt: '#e879f9',
        tileFill: '#170f2b',
        tileInner: '#251745',
        tileEdge: '#22d3ee',
        pillar: 'rgba(42, 16, 62, 0.7)',
      },
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);

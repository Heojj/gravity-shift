(function (root) {
  'use strict';
  const GS = (root.GS = root.GS || {});

  const COLS = 40;
  const ROWS = 15;

  // Compact brush legend stored directly in a single 40x15 char matrix
  // '#' solid, '.' empty, 'S' spawn, 'P' portal, 'C' crystal, 'L' laser,
  // 'T' timed laser, 'K' crumble platform, 'F' flux ring, 'B' boost pad,
  // 'G' low-g zone, 'V' invert-g field, 'D' drone, 'W' paired wormhole,
  // 'X' cyan phase block (normal G solid), 'Z' purple phase block (inverted G solid),
  // 'O' quantum bumper orb, 'J' static plasma saw, 'Q' orbiting plasma saw,
  // 'U' ion updraft wind, 'R' ion tailwind right, 'M' timed resonance switch, 'H' resonance laser gate,
  // 'N' chrono stasis field (0.36x hazard slow-mo), 'E' rotating mirror prism laser emitter
  const VALID_CHARS = new Set(['#', '.', 'S', 'P', 'C', 'L', 'T', 'K', 'F', 'B', 'G', 'V', 'D', 'W', 'X', 'Z', 'O', 'J', 'Q', 'U', 'R', 'M', 'H', 'N', 'E']);
  const MAX_HISTORY = 40;

  function cloneMatrix(m) {
    return m.map((row) => row.slice());
  }

  function matricesEqual(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (let r = 0; r < a.length; r++) {
      for (let c = 0; c < a[r].length; c++) {
        if (a[r][c] !== b[r][c]) return false;
      }
    }
    return true;
  }

  function createStarterMatrix() {
    const m = [];
    for (let r = 0; r < ROWS; r++) {
      const row = new Array(COLS).fill('.');
      if (r === 0 || r === 1 || r === ROWS - 2 || r === ROWS - 1) row.fill('#');
      row[0] = '#';
      row[COLS - 1] = '#';
      m.push(row);
    }
    // Starter gap + obstacle + elements so users immediately see how editing works
    for (let c = 12; c <= 18; c++) {
      m[13][c] = '.';
      m[14][c] = '.';
    }
    m[12][2] = 'S';
    m[11][36] = 'P';
    m[11][7] = 'C';
    m[2][15] = 'C';
    m[11][23] = 'K';
    m[11][24] = 'K';
    m[8][29] = 'F';
    m[12][22] = 'L';
    m[12][23] = 'L';
    m[12][24] = 'L';
    m[12][25] = 'L';
    return m;
  }

  function createBlankMatrix() {
    const m = [];
    for (let r = 0; r < ROWS; r++) {
      const row = new Array(COLS).fill('.');
      if (r === 0 || r === ROWS - 1) row.fill('#');
      row[0] = '#';
      row[COLS - 1] = '#';
      m.push(row);
    }
    m[ROWS - 2][2] = 'S';
    m[ROWS - 3][COLS - 4] = 'P';
    return m;
  }

  function rleEncode(str) {
    let out = '';
    let i = 0;
    while (i < str.length) {
      const ch = str[i];
      let run = 1;
      while (i + run < str.length && str[i + run] === ch && run < 99) run++;
      out += run > 2 ? `${run}${ch}` : ch.repeat(run);
      i += run;
    }
    return out;
  }

  function rleDecode(rle) {
    let out = '';
    let i = 0;
    while (i < rle.length) {
      if (rle[i] >= '0' && rle[i] <= '9') {
        let numStr = '';
        while (i < rle.length && rle[i] >= '0' && rle[i] <= '9') {
          numStr += rle[i++];
        }
        const count = Math.min(99, parseInt(numStr, 10) || 1);
        const ch = rle[i++] || '.';
        out += ch.repeat(count);
      } else {
        out += rle[i++];
      }
    }
    return out;
  }

  function encodeShareCode(title, matrix) {
    const flat = matrix.map((row) => row.join('')).join('');
    const payload = JSON.stringify({
      t: String(title || '自定义关卡').slice(0, 18),
      c: COLS,
      r: ROWS,
      d: rleEncode(flat),
    });
    const bytes = new TextEncoder().encode(payload);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return 'GS1:' + b64;
  }

  function decodeShareCode(rawCode) {
    const clean = String(rawCode || '').trim();
    if (!clean.startsWith('GS1:')) {
      throw new Error('分享码格式无效（应以 GS1: 开头）');
    }
    let b64 = clean.slice(4).replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    if (payload.c !== COLS || payload.r !== ROWS || typeof payload.d !== 'string') {
      throw new Error('分享码尺寸不受支持');
    }
    const flat = rleDecode(payload.d);
    if (flat.length !== COLS * ROWS) {
      throw new Error('分享码数据已损坏');
    }
    const matrix = [];
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        const ch = flat[r * COLS + c];
        row.push(VALID_CHARS.has(ch) ? ch : '.');
      }
      matrix.push(row);
    }
    return {
      title: String(payload.t || '好友自定义关卡').slice(0, 18),
      matrix,
    };
  }

  function matrixToLevelDef(title, matrix) {
    const grid = [];
    let spawn = { x: 2, y: ROWS - 3, gravityDir: 1 };
    let portal = { x: COLS - 4, y: ROWS - 4 };
    const crystals = [];
    const lasers = [];
    const drones = [];
    const crumblePlatforms = [];
    const fluxRings = [];
    const boostPads = [];
    const bumpers = [];
    const saws = [];
    const gravityZones = [];
    const windZones = [];
    const chronoZones = [];
    const prismBeams = [];
    const phaseBlocks = [];
    const switches = [];
    const gates = [];
    const wormholeCoords = [];

    // Merge contiguous 2D rectangles of a target char into minimal clean zones
    function collectMergedRects(targetChar) {
      const visited = Array.from({ length: ROWS }, () => new Array(COLS).fill(false));
      const rects = [];
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (visited[r][c] || matrix[r][c] !== targetChar) continue;
          let w = 1;
          while (c + w < COLS && matrix[r][c + w] === targetChar && !visited[r][c + w]) w++;
          let h = 1;
          let canGrow = true;
          while (r + h < ROWS && canGrow) {
            for (let cc = c; cc < c + w; cc++) {
              if (matrix[r + h][cc] !== targetChar || visited[r + h][cc]) {
                canGrow = false;
                break;
              }
            }
            if (canGrow) h++;
          }
          for (let rr = r; rr < r + h; rr++) {
            for (let cc = c; cc < c + w; cc++) visited[rr][cc] = true;
          }
          rects.push({ x: c, y: r, w, h });
        }
      }
      return rects;
    }

    for (let r = 0; r < ROWS; r++) {
      let line = '';
      for (let c = 0; c < COLS; c++) {
        const ch = matrix[r][c];
        line += ch === '#' ? '#' : '.';
        if (ch === 'S') spawn = { x: c, y: r, gravityDir: 1 };
        else if (ch === 'P') portal = { x: c, y: Math.max(1, r - 1) };
        else if (ch === 'C') crystals.push({ x: c, y: r });
        else if (ch === 'L') lasers.push({ x: c + 0.1, y: r + 0.3, w: 0.8, h: 0.4, period: 0 });
        else if (ch === 'T') lasers.push({ x: c + 0.1, y: r + 0.3, w: 0.8, h: 0.4, period: 2.8, duty: 0.52, phase: (c % 3) * 0.45 });
        else if (ch === 'K') crumblePlatforms.push({ x: c, y: r + 0.25, w: 1, h: 0.48, shakeDur: 0.68, respawnDur: 2.5 });
        else if (ch === 'F') fluxRings.push({ x: c, y: r, boostX: 280 });
        else if (ch === 'B') boostPads.push({ x: c, y: r + 0.55, w: 1, h: 0.45, vx: 160, vy: -680 });
        else if (ch === 'G') gravityZones.push({ x: c, y: r, w: 1, h: 1, mode: 'lowg' });
        else if (ch === 'V') gravityZones.push({ x: c, y: r, w: 1, h: 1, mode: 'invert' });
        else if (ch === 'X') phaseBlocks.push({ x: c, y: r, w: 1, h: 1, polarity: 1 });
        else if (ch === 'Z') phaseBlocks.push({ x: c, y: r, w: 1, h: 1, polarity: -1 });
        else if (ch === 'O') bumpers.push({ x: c, y: r, power: 560 });
        else if (ch === 'J') saws.push({ x: c, y: r, r: 0.54 });
        else if (ch === 'Q') saws.push({ x: c, y: r, r: 0.5, orbitRadius: 1.65, orbitSpeed: 1.45, phase: (c % 4) * 0.8 });
        else if (ch === 'E') prismBeams.push({ x: c + 0.5, y: r + 0.5, length: 3.8, arms: 2, rotSpeed: 0.95, phase: (c % 4) * 0.7 });
        else if (ch === 'M') switches.push({ id: `csw_${r}_${c}`, x: c, y: r, targetGateId: 'custom_rg', duration: 6.5 });
        else if (ch === 'W') wormholeCoords.push({ x: c, y: r });
        else if (ch === 'D') {
          drones.push({
            x: c,
            y: r,
            endX: c,
            endY: Math.max(2, r - 3),
            w: 0.75,
            h: 0.75,
            speed: 1.4,
            phase: 0,
          });
        }
      }
      grid.push(line);
    }

    // Merge contiguous U / R wind cells, N chrono stasis zones & vertical H resonance gates
    for (const rc of collectMergedRects('U')) {
      windZones.push({ x: rc.x, y: rc.y, w: rc.w, h: rc.h, fx: 0, fy: -2300 });
    }
    for (const rc of collectMergedRects('R')) {
      windZones.push({ x: rc.x, y: rc.y, w: rc.w, h: rc.h, fx: 1650, fy: 0 });
    }
    for (const rc of collectMergedRects('N')) {
      chronoZones.push({ x: rc.x, y: rc.y, w: rc.w, h: rc.h, slowFactor: 0.36 });
    }
    for (let c = 0; c < COLS; c++) {
      let r = 0;
      while (r < ROWS) {
        if (matrix[r][c] === 'H') {
          const startR = r;
          while (r < ROWS && matrix[r][c] === 'H') r++;
          gates.push({ id: 'custom_rg', x: c + 0.25, y: startR, w: 0.5, h: r - startR, hazard: true });
        } else {
          r++;
        }
      }
    }

    const wormholes = [];
    for (let i = 0; i + 1 < wormholeCoords.length; i += 2) {
      const pairId = 'wh_pair_' + (i >> 1);
      const a = wormholeCoords[i];
      const b = wormholeCoords[i + 1];
      wormholes.push({ id: pairId + '_a', pairId, slot: 'A', x: a.x, y: a.y });
      wormholes.push({ id: pairId + '_b', pairId, slot: 'B', x: b.x, y: b.y });
    }

    return {
      id: 900,
      code: 'CUSTOM',
      name: title || '自定义关卡',
      subtitle: 'Custom Sector',
      description: '玩家自制反重力实验关卡。',
      themeIndex: 2,
      parTime: 40,
      isCustom: true,
      spawn,
      portal,
      grid,
      hints: [],
      platforms: [],
      crumblePlatforms,
      wormholes,
      gravityZones,
      windZones,
      chronoZones,
      prismBeams,
      phaseBlocks,
      lasers,
      drones,
      switches,
      gates,
      fluxRings,
      boostPads,
      bumpers,
      saws,
      checkpoints: [],
      crystals,
      relics: [],
    };
  }

  const THUMB_COLORS = {
    '#': '#1a3154',
    S: '#38bdf8',
    P: '#c084fc',
    C: '#00e5ff',
    L: '#ff2a6d',
    T: '#fb7185',
    K: '#fb923c',
    F: '#a855f7',
    B: '#2dd4bf',
    G: 'rgba(52, 211, 153, 0.42)',
    V: 'rgba(232, 121, 249, 0.42)',
    D: '#f43f5e',
    W: '#f59e0b',
    X: '#06b6d4',
    Z: '#a855f7',
    O: '#34d399',
    J: '#fb7185',
    Q: '#f97316',
    U: 'rgba(34, 211, 238, 0.55)',
    R: 'rgba(45, 212, 191, 0.55)',
    M: '#f59e0b',
    H: '#f43f5e',
    N: 'rgba(56, 189, 248, 0.48)',
    E: '#e879f9',
  };

  function renderThumbnail(canvas, matrix) {
    if (!canvas || !matrix || !matrix.length) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cw = canvas.width || 240;
    const ch = canvas.height || 90;
    const sx = cw / COLS;
    const sy = ch / ROWS;

    const grad = ctx.createLinearGradient(0, 0, 0, ch);
    grad.addColorStop(0, '#040915');
    grad.addColorStop(1, '#0c1830');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = matrix[r][c];
        if (cell === '.') continue;
        const x = c * sx;
        const y = r * sy;
        ctx.fillStyle = THUMB_COLORS[cell] || '#334155';
        if (cell === '#') {
          ctx.fillRect(x, y, Math.ceil(sx), Math.ceil(sy));
          if (r > 0 && matrix[r - 1][c] !== '#') {
            ctx.fillStyle = 'rgba(0, 229, 255, 0.45)';
            ctx.fillRect(x, y, Math.ceil(sx), 1);
          }
        } else if (cell === 'L' || cell === 'T') {
          ctx.fillRect(x + 0.5, y + sy * 0.3, Math.max(1, sx - 1), Math.max(1.5, sy * 0.4));
        } else if (cell === 'P') {
          ctx.fillRect(x, Math.max(0, y - sy), Math.ceil(sx * 1.2), Math.ceil(sy * 2));
        } else if (cell === 'G' || cell === 'V' || cell === 'U' || cell === 'R' || cell === 'N') {
          ctx.fillRect(x, y, Math.ceil(sx), Math.ceil(sy));
        } else {
          ctx.beginPath();
          ctx.arc(x + sx * 0.5, y + sy * 0.5, Math.max(1.8, Math.min(sx, sy) * 0.42), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  class LevelEditor {
    constructor(canvas, onPlayCustom) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.onPlayCustom = onPlayCustom;
      this.matrix = createStarterMatrix();
      this.title = '零界自制关';
      this.brush = '#';
      this.painting = false;
      this._erasingRightClick = false;
      this._strokeSnapshot = null;
      this.history = [];
      this.future = [];
      this.cellSize = 18;

      if (this.canvas) {
        this._bindCanvas();
        this.render();
      }
    }

    _commitHistory(prevMatrix) {
      if (!prevMatrix || matricesEqual(prevMatrix, this.matrix)) return;
      this.history.push(prevMatrix);
      if (this.history.length > MAX_HISTORY) this.history.shift();
      this.future.length = 0;
    }

    undo() {
      if (!this.history.length) return false;
      this.future.push(cloneMatrix(this.matrix));
      this.matrix = this.history.pop();
      this.render();
      return true;
    }

    redo() {
      if (!this.future.length) return false;
      this.history.push(cloneMatrix(this.matrix));
      this.matrix = this.future.pop();
      this.render();
      return true;
    }

    canUndo() {
      return this.history.length > 0;
    }

    canRedo() {
      return this.future.length > 0;
    }

    setBrush(ch) {
      if (VALID_CHARS.has(ch)) this.brush = ch;
    }

    setTitle(t) {
      this.title = String(t || '零界自制关').slice(0, 18);
    }

    resetStarter() {
      const prev = cloneMatrix(this.matrix);
      this.matrix = createStarterMatrix();
      this._commitHistory(prev);
      this.render();
    }

    clearBlank() {
      const prev = cloneMatrix(this.matrix);
      this.matrix = createBlankMatrix();
      this._commitHistory(prev);
      this.render();
    }

    exportCode() {
      return encodeShareCode(this.title, this.matrix);
    }

    importCode(code) {
      const parsed = decodeShareCode(code);
      const prev = cloneMatrix(this.matrix);
      this.title = parsed.title;
      this.matrix = parsed.matrix;
      this._commitHistory(prev);
      this.render();
      return parsed;
    }

    buildLevelDef() {
      return matrixToLevelDef(this.title, this.matrix);
    }

    _bindCanvas() {
      this.canvas.width = COLS * this.cellSize;
      this.canvas.height = ROWS * this.cellSize;

      const paintAt = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const c = Math.floor(((e.clientX - rect.left) * scaleX) / this.cellSize);
        const r = Math.floor(((e.clientY - rect.top) * scaleY) / this.cellSize);
        if (c <= 0 || c >= COLS - 1 || r <= 0 || r >= ROWS - 1) return;

        const activeBrush = this._erasingRightClick ? '.' : this.brush;
        // Unique spawn & portal placement
        if (activeBrush === 'S' || activeBrush === 'P') {
          for (let rr = 0; rr < ROWS; rr++) {
            for (let cc = 0; cc < COLS; cc++) {
              if (this.matrix[rr][cc] === activeBrush) this.matrix[rr][cc] = '.';
            }
          }
        }
        if (this.matrix[r][c] !== activeBrush) {
          this.matrix[r][c] = activeBrush;
          this.render();
        }
      };

      this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
      this.canvas.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.painting = true;
        this._erasingRightClick = e.button === 2;
        this._strokeSnapshot = cloneMatrix(this.matrix);
        paintAt(e);
      });
      this.canvas.addEventListener('pointermove', (e) => {
        if (!this.painting) return;
        paintAt(e);
      });
      window.addEventListener('pointerup', () => {
        if (this.painting && this._strokeSnapshot) {
          this._commitHistory(this._strokeSnapshot);
        }
        this.painting = false;
        this._erasingRightClick = false;
        this._strokeSnapshot = null;
      });
    }

    render() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const s = this.cellSize;
      ctx.fillStyle = '#060c1b';
      ctx.fillRect(0, 0, COLS * s, ROWS * s);

      const colors = {
        '#': '#1b2e4d',
        S: '#38bdf8',
        P: '#c084fc',
        C: '#00e5ff',
        L: '#ff2a6d',
        T: '#fb7185',
        K: '#fb923c',
        F: '#a855f7',
        B: '#2dd4bf',
        G: 'rgba(52, 211, 153, 0.4)',
        V: 'rgba(232, 121, 249, 0.42)',
        D: '#f43f5e',
        W: '#f59e0b',
        X: '#06b6d4',
        Z: '#a855f7',
        O: '#10b981',
        J: '#e11d48',
        Q: '#ea580c',
        U: 'rgba(34, 211, 238, 0.5)',
        R: 'rgba(45, 212, 191, 0.5)',
        M: '#f59e0b',
        H: '#f43f5e',
        N: 'rgba(56, 189, 248, 0.5)',
        E: '#e879f9',
      };

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const ch = this.matrix[r][c];
          const x = c * s;
          const y = r * s;
          if (ch !== '.') {
            ctx.fillStyle = colors[ch] || '#334155';
            ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
            if (ch === '#') {
              ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
              ctx.lineWidth = 1;
              ctx.strokeRect(x + 1.5, y + 1.5, s - 3, s - 3);
            } else {
              ctx.fillStyle = '#ffffff';
              ctx.font = '700 10px monospace';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(ch, x + s * 0.5, y + s * 0.5 + 0.5);
            }
          }
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, s, s);
        }
      }
    }
  }

  GS.LevelEditor = LevelEditor;
  GS.CustomLevelCodec = { encodeShareCode, decodeShareCode, matrixToLevelDef, createStarterMatrix, renderThumbnail };
})(typeof window !== 'undefined' ? window : globalThis);

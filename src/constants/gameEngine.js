import {
  MAZES, COLS, ROWS, LEVEL_CONFIGS,
  DIR_VEC, OPPOSITE, PLAYER_SPEED_MS, FRIGHT_DURATION,
} from './gameConfig';

export function cloneMaze(lvl) { return MAZES[lvl].map(r => [...r]); }

export function countDots(maze) {
  let n = 0;
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (maze[r][c] === 0 || maze[r][c] === 3) n++;
  return n;
}

function isWall(maze, r, c) {
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return true;
  return maze[r][c] === 1 || maze[r][c] === 4;
}
function wrapC(c) { return ((c % COLS) + COLS) % COLS; }

// Find a valid open starting cell near a target for ghosts
function findOpen(maze, preferR, preferC) {
  // try the preferred spot first, then spiral outward
  for (let d = 0; d < 5; d++) {
    for (let dr = -d; dr <= d; dr++) {
      for (let dc = -d; dc <= d; dc++) {
        const r = preferR + dr, c = preferC + dc;
        if (r >= 0 && r < ROWS && c >= 0 && c < COLS && maze[r][c] === 2) {
          return { r, c };
        }
      }
    }
  }
  return { r: preferR, c: preferC };
}

function ghostStarts(maze, n) {
  // Try to find the ghost house (cell=4), otherwise use centre
  let houseR = Math.floor(ROWS / 2), houseC = Math.floor(COLS / 2);
  outer: for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (maze[r][c] === 4) { houseR = r; houseC = c; break outer; }

  const offsets = [[-1,-1],[-1,1],[1,-1],[1,1]];
  return offsets.slice(0, n).map((o, i) => {
    const pos = findOpen(maze, houseR + o[0], houseC + o[1]);
    return { ...pos, id: i, dir: i % 2 === 0 ? 'left' : 'right', frightened: false, respawnMs: 0 };
  });
}

function playerStart(maze) {
  // Bottom-centre open corridor
  for (let r = ROWS - 2; r >= ROWS / 2; r--) {
    const c = Math.floor(COLS / 2);
    if (!isWall(maze, r, c)) return { r, c };
  }
  return { r: ROWS - 2, c: Math.floor(COLS / 2) };
}

export function buildState(lvl) {
  const maze = cloneMaze(lvl);
  const ps   = playerStart(maze);
  return {
    lvl, maze,
    dotsTotal: countDots(maze),
    dotsEaten: 0, score: 0, lives: 3,
    player: { ...ps, dir:'right', nextDir:'right' },
    ghosts: ghostStarts(maze, LEVEL_CONFIGS[lvl].numGhosts),
    frightMs: 0, frightFlash: false,
    mouthPct: 0, mouthDir: 1,
    lastPlayerMs: 0, lastGhostMs: 0, lastMouthMs: 0,
    dead: false, deadTimer: 0, cleared: false,
    floats: [], floatIdSeq: 0, nowMs: 0,
  };
}

export function tick(state, nowMs, dtMs) {
  const s = state;
  const lcfg = LEVEL_CONFIGS[s.lvl];
  const events = [];
  s.nowMs = nowMs;

  // mouth
  if (nowMs - s.lastMouthMs > 60) {
    s.lastMouthMs = nowMs;
    s.mouthPct += s.mouthDir * 10;
    if (s.mouthPct >= 100) { s.mouthPct = 100; s.mouthDir = -1; }
    if (s.mouthPct <= 0)   { s.mouthPct = 0;   s.mouthDir =  1; }
  }

  if (s.dead) {
    s.deadTimer -= dtMs;
    if (s.deadTimer <= 0) {
      s.dead = false;
      const ps = playerStart(s.maze);
      s.player = { ...ps, dir:'right', nextDir:'right' };
      s.ghosts = ghostStarts(s.maze, lcfg.numGhosts);
      s.frightMs = 0;
    }
    return events;
  }

  if (s.cleared) return events;

  if (s.frightMs > 0) {
    s.frightMs -= dtMs;
    s.frightFlash = s.frightMs < 2500 && Math.floor(s.frightMs / 300) % 2 === 0;
    if (s.frightMs <= 0) {
      s.frightMs = 0;
      s.ghosts.forEach(g => { g.frightened = false; });
    }
  }

  if (nowMs - s.lastPlayerMs > PLAYER_SPEED_MS) {
    s.lastPlayerMs = nowMs;
    _movePlayer(s, events);
  }
  if (nowMs - s.lastGhostMs > lcfg.ghostSpeedMs) {
    s.lastGhostMs = nowMs;
    s.ghosts.forEach(g => {
      if (g.respawnMs > 0) return;
      _moveGhost(s, g, lcfg.chaseChance);
    });
  }

  s.ghosts.forEach(g => {
    if (g.respawnMs <= 0) return;
    g.respawnMs -= dtMs;
    if (g.respawnMs <= 0) {
      const centre = { r: Math.floor(ROWS / 2), c: Math.floor(COLS / 2) };
      const open = findOpen(s.maze, centre.r, centre.c);
      g.r = open.r;
      g.c = open.c;
      g.dir = 'left';
      g.frightened = false;
      g.respawnMs = 0;
    }
  });

  _checkCollisions(s, events);
  s.floats = s.floats.filter(f => nowMs - f.born < 900);
  return events;
}

function _movePlayer(s, events) {
  const p = s.player;
  const { dr: dr2, dc: dc2 } = DIR_VEC[p.nextDir];
  let dir = p.dir;
  if (!isWall(s.maze, p.r + dr2, p.c + dc2)) dir = p.nextDir;
  const { dr, dc } = DIR_VEC[dir];
  const nr = p.r + dr, nc = wrapC(p.c + dc);
  if (isWall(s.maze, nr, nc)) { p.dir = dir; return; }
  p.r = nr; p.c = nc; p.dir = dir;

  const cell = s.maze[nr][nc];
  if (cell === 0) { s.maze[nr][nc] = 2; s.dotsEaten++; s.score += 10; }
  else if (cell === 3) {
    s.maze[nr][nc] = 2; s.dotsEaten++; s.score += 50;
    events.push('power');
    s.frightMs = FRIGHT_DURATION;
    s.ghosts.forEach(g => { g.frightened = true; });
  }
  if (s.dotsEaten >= s.dotsTotal) { s.cleared = true; events.push('cleared'); }
}

function _moveGhost(s, g, chaseChance) {
  const dirs = ['up','down','left','right'];

  // All passable neighbours (including U-turn as last resort)
  const all = dirs.filter(d => {
    const { dr, dc } = DIR_VEC[d];
    return !isWall(s.maze, g.r + dr, wrapC(g.c + dc));
  });

  // Prefer no U-turn
  const noUturn = all.filter(d => d !== OPPOSITE[g.dir]);
  const valid   = noUturn.length > 0 ? noUturn : all; // allow U-turn if truly stuck

  if (!valid.length) return;

  let chosen;
  if (g.frightened) {
    // Run away: pick direction furthest from player
    chosen = valid.reduce((w, d) => {
      const { dr, dc } = DIR_VEC[d];
      const dist  = Math.abs(g.r+dr-s.player.r) + Math.abs(wrapC(g.c+dc)-s.player.c);
      const { dr:wd, dc:wdc } = DIR_VEC[w];
      const wDist = Math.abs(g.r+wd-s.player.r) + Math.abs(wrapC(g.c+wdc)-s.player.c);
      return dist > wDist ? d : w;
    }, valid[0]);
  } else if (Math.random() < chaseChance) {
    // Chase: pick direction closest to player
    chosen = valid.reduce((best, d) => {
      const { dr, dc } = DIR_VEC[d];
      const dist  = Math.abs(g.r+dr-s.player.r) + Math.abs(wrapC(g.c+dc)-s.player.c);
      const { dr:bd, dc:bdc } = DIR_VEC[best];
      const bDist = Math.abs(g.r+bd-s.player.r) + Math.abs(wrapC(g.c+bdc)-s.player.c);
      return dist < bDist ? d : best;
    }, valid[0]);
  } else {
    chosen = valid[Math.floor(Math.random() * valid.length)];
  }

  const { dr, dc } = DIR_VEC[chosen];
  g.r += dr; g.c = wrapC(g.c + dc); g.dir = chosen;
}

function _checkCollisions(s, events) {
  s.ghosts.forEach(g => {
    if (g.r !== s.player.r || g.c !== s.player.c) return;
    if (g.frightened) {
      g.frightened = false;
      events.push('dead');
      g.respawnMs = 7000;
      g.r = -1;
      g.c = -1;
      s.score += 200;
      s.floats.push({ id: s.floatIdSeq++, col: s.player.c, row: s.player.r, text: '+200', born: s.nowMs });
    } else if (!s.dead) {
      s.lives--; s.dead = true; s.deadTimer = 1400;
      events.push('dead');
      if (s.lives <= 0) events.push('gameover');
    }
  });
}

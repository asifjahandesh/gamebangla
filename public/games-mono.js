'use strict';
/* Monochrome era recreations - original code and pixel art. */
window.ENG = {};

/* Shared snake engine. opts: maze, bonus, wrap, color, speed, obstacles */
ENG.snake = function (E, o) {
  o = o || {};
  const COLS = 20, ROWS = 22, CS = 8, TOP = 16;
  let snake = [{ x: 9, y: 11 }, { x: 8, y: 11 }, { x: 7, y: 11 }];
  let dir = { x: 1, y: 0 }, next = dir, score = 0, eaten = 0, level = 1;
  let walls = [], bonus = null, bonusT = 0, acc = 0;
  const bg = o.color ? '#10241a' : E.monoBg, fg = o.color ? '#4ade80' : E.dark;
  function makeWalls() {
    walls = [];
    if (o.maze) {
      const lvl = level % 3;
      if (lvl === 1) for (let x = 4; x < 16; x++) { walls.push({ x, y: 5 }); walls.push({ x, y: 16 }); }
      if (lvl === 2) for (let y = 4; y < 18; y++) { walls.push({ x: 5, y }); walls.push({ x: 14, y }); }
      if (lvl === 0) { for (let i = 0; i < 6; i++) { walls.push({ x: 3 + i, y: 6 }); walls.push({ x: 11 + i, y: 15 }); } }
    }
    if (o.obstacles) for (let i = 0; i < 8; i++) walls.push({ x: E.randi(1, 18), y: E.randi(1, 20) });
  }
  makeWalls();
  function freeCell() {
    let f, tries = 0;
    do { f = { x: E.randi(0, COLS - 1), y: E.randi(0, ROWS - 1) }; tries++; }
    while (tries < 200 && (snake.some((s) => s.x === f.x && s.y === f.y) || walls.some((w) => w.x === f.x && w.y === f.y)));
    return f;
  }
  let food = freeCell();
  E.onKey((k) => {
    const m = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
    if (m[k] && (m[k].x !== -dir.x || m[k].y !== -dir.y)) next = m[k];
  });
  E.status(o.hint || 'Eat the dots. 2/4/6/8 or arrows to steer.');
  function draw() {
    E.bg(bg);
    E.text('SCORE ' + score, 4, 3, fg, 10);
    E.text('LV ' + level, 128, 3, fg, 10);
    walls.forEach((w) => E.rect(w.x * CS, TOP + w.y * CS, CS, CS, o.color ? '#64748b' : E.mid));
    E.circle(food.x * CS + 4, TOP + food.y * CS + 4, 3.4, o.color ? '#facc15' : fg);
    if (bonus) { E.text('*', bonus.x * CS + 1, TOP + bonus.y * CS - 1, o.color ? '#fb7185' : fg, 12); }
    snake.forEach((s, i) => E.rect(s.x * CS + (i ? 1 : 0), TOP + s.y * CS + (i ? 1 : 0), i ? 6 : 8, i ? 6 : 8,
      o.color ? (i ? '#22c55e' : '#bbf7d0') : fg));
  }
  draw();
  E.loop((dt) => {
    acc += dt;
    const step = Math.max(0.06, (o.speed || 0.16) - level * 0.012);
    if (bonus) { bonusT -= dt; if (bonusT <= 0) bonus = null; }
    if (acc < step) { draw(); return; }
    acc = 0; dir = next;
    let head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (o.wrap) { head.x = (head.x + COLS) % COLS; head.y = (head.y + ROWS) % ROWS; }
    if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS ||
        snake.some((s) => s.x === head.x && s.y === head.y) ||
        walls.some((w) => w.x === head.x && w.y === head.y)) {
      E.end(score, 'Game over.'); return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      eaten++; score += 10 * level; E.setScore(score); E.beep(990, 0.06);
      food = freeCell();
      if (o.bonus && eaten % 5 === 0) { bonus = freeCell(); bonusT = 6; }
      if (eaten % 8 === 0) { level++; makeWalls(); E.status('Level ' + level + ' - faster now.'); }
    } else if (bonus && head.x === bonus.x && head.y === bonus.y) {
      score += 50; E.setScore(score); E.beep(1320, 0.12); bonus = null;
    } else snake.pop();
    draw();
  });
};
register('snake-classic', (E) => ENG.snake(E, { speed: 0.17, hint: 'The original snake. Walls are deadly.' }));
register('snake-ii', (E) => ENG.snake(E, { maze: true, bonus: true, wrap: true, speed: 0.15, hint: 'Mazes and bonus stars. Edges wrap around.' }));

/* Shared side-scrolling shooter. opts: boss, color, hard */
ENG.shooter = function (E, o) {
  o = o || {};
  let ship = { x: 18, y: 96 }, bullets = [], foes = [], rocks = [], stars = [];
  let score = 0, lives = 3, t = 0, spawn = 0, boss = null, bossHp = 30, inv = 0;
  for (let i = 0; i < 36; i++) stars.push({ x: E.rand(0, 160), y: E.rand(14, 190) });
  const bg = o.color ? '#0b1026' : E.monoBg, fg = o.color ? '#e2e8f0' : E.dark;
  E.onKey((k) => { if (k === 'action') shoot(); });
  function shoot() { bullets.push({ x: ship.x + 12, y: ship.y }); E.beep(1180, 0.05); }
  E.status('Move with 2/4/6/8, fire with 5 or OK.');
  E.loop((dt) => {
    t += dt; spawn -= dt; inv = Math.max(0, inv - dt);
    if (E.keys.has('up')) ship.y -= 95 * dt;
    if (E.keys.has('down')) ship.y += 95 * dt;
    if (E.keys.has('left')) ship.x -= 80 * dt;
    if (E.keys.has('right')) ship.x += 80 * dt;
    ship.x = E.clamp(ship.x, 8, 120); ship.y = E.clamp(ship.y, 22, 180);
    if (spawn <= 0 && !boss) {
      spawn = Math.max(0.45, 1.05 - t * 0.012) * (o.hard ? 0.75 : 1);
      if (Math.random() < 0.72) foes.push({ x: 168, y: E.rand(26, 176), ph: E.rand(0, 6), hp: o.hard && Math.random() < 0.3 ? 2 : 1 });
      else rocks.push({ x: 168, y: E.rand(26, 176), r: E.rand(6, 11) });
    }
    if (o.boss && !boss && t > 35) { boss = { x: 138, y: 96, ph: 0 }; E.status('Boss ship. Keep firing.'); }
    bullets.forEach((b) => b.x += 190 * dt);
    bullets = bullets.filter((b) => b.x < 168);
    foes.forEach((f) => { f.x -= (46 + t) * dt; f.ph += dt * 4; f.y += Math.sin(f.ph) * 26 * dt; });
    rocks.forEach((r) => r.x -= 38 * dt);
    stars.forEach((s) => { s.x -= 22 * dt; if (s.x < 0) { s.x = 160; s.y = E.rand(14, 190); } });
    function hitShip(x, y, r) {
      if (inv > 0) return false;
      if (Math.hypot(x - ship.x, y - ship.y) < r + 7) {
        lives--; inv = 1.6; E.beep(196, 0.25);
        if (lives <= 0) { E.end(score, 'Ship destroyed.'); }
        return true;
      }
      return false;
    }
    foes = foes.filter((f) => {
      if (f.x < -10) return false;
      if (hitShip(f.x, f.y, 7)) return false;
      const bi = bullets.findIndex((b) => Math.hypot(b.x - f.x, b.y - f.y) < 9);
      if (bi >= 0) { bullets.splice(bi, 1); f.hp--; if (f.hp <= 0) { score += 25; E.setScore(score); E.beep(660, 0.07); return false; } }
      return true;
    });
    rocks = rocks.filter((r) => r.x > -14 && !hitShip(r.x, r.y, r.r));
    if (boss) {
      boss.ph += dt; boss.y = 96 + Math.sin(boss.ph * 1.4) * 52;
      if (Math.random() < dt * 1.4) foes.push({ x: boss.x - 14, y: boss.y, ph: 0, hp: 1 });
      const bi = bullets.findIndex((b) => Math.hypot(b.x - boss.x, b.y - boss.y) < 20);
      if (bi >= 0) { bullets.splice(bi, 1); bossHp--; score += 10; E.setScore(score);
        if (bossHp <= 0) { score += 500; E.end(score, 'Boss destroyed. Mission complete.'); return; } }
      hitShip(boss.x, boss.y, 18);
    }
    E.bg(bg);
    stars.forEach((s) => E.rect(s.x, s.y, 2, 2, o.color ? '#475569' : E.mid));
    E.text('SCORE ' + score, 4, 3, fg, 10);
    E.text('LIVES ' + lives, 104, 3, fg, 10);
    if (inv <= 0 || Math.floor(t * 8) % 2 === 0) {
      E.rect(ship.x - 8, ship.y - 3, 14, 6, o.color ? '#38bdf8' : fg);
      E.rect(ship.x + 4, ship.y - 1, 7, 3, o.color ? '#e0f2fe' : fg);
      E.rect(ship.x - 10, ship.y - 8, 5, 4, o.color ? '#f97316' : fg);
      E.rect(ship.x - 10, ship.y + 5, 5, 4, o.color ? '#f97316' : fg);
    }
    bullets.forEach((b) => E.rect(b.x, b.y - 1, 7, 2, o.color ? '#facc15' : fg));
    foes.forEach((f) => { E.circle(f.x, f.y, 7, o.color ? '#fb7185' : fg); E.circle(f.x - 2, f.y - 2, 2.4, bg); });
    rocks.forEach((r) => E.circle(r.x, r.y, r.r, o.color ? '#64748b' : E.mid));
    if (boss) { E.rect(boss.x - 16, boss.y - 16, 32, 32, o.color ? '#7c3aed' : fg);
      E.circle(boss.x, boss.y, 8, o.color ? '#facc15' : bg);
      E.rect(30, 184, 100, 5, E.mid); E.rect(30, 184, 100 * bossHp / 30, 5, '#ef4444'); }
  });
};
register('space-shooter', (E) => ENG.shooter(E, {}));
register('space-impact-ii', (E) => ENG.shooter(E, { boss: true, hard: true }));

/* Logic - code breaker */
register('logic-code', (E) => {
  E.digits = true;
  const colors = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#a78bfa', '#f97316'];
  const secret = [0, 1, 2, 3].map(() => E.randi(0, 5));
  let guess = [0, 0, 0, 0], pos = 0, rows = [], done = false;
  E.status('Arrows pick peg and colour, OK to submit. Digits 1-6 set colour.');
  function draw() {
    E.bg('#1e293b');
    E.text('LOGIC', 6, 4, '#e2e8f0', 13);
    E.text('Tries left ' + (10 - rows.length), 84, 6, '#94a3b8', 9);
    rows.forEach((r, i) => {
      const y = 24 + i * 13;
      r.g.forEach((c, j) => E.circle(22 + j * 18, y + 5, 6, colors[c]));
      E.text('B' + r.black + ' W' + r.white, 104, y, '#e2e8f0', 10);
    });
    const y = 24 + rows.length * 13;
    if (!done && rows.length < 10) {
      guess.forEach((c, j) => {
        E.circle(22 + j * 18, y + 5, 7, colors[c]);
        if (j === pos) { E.c.strokeStyle = '#fff'; E.c.lineWidth = 2;
          E.c.beginPath(); E.c.arc(22 + j * 18, y + 5, 9, 0, 7); E.c.stroke(); }
      });
      E.text('B=right place', 6, 176, '#94a3b8', 9);
      E.text('W=right colour', 84, 176, '#94a3b8', 9);
    }
  }
  draw();
  E.onKey((k) => {
    if (done) return;
    if (k === 'left') pos = (pos + 3) % 4;
    else if (k === 'right') pos = (pos + 1) % 4;
    else if (k === 'up') guess[pos] = (guess[pos] + 1) % 6;
    else if (k === 'down') guess[pos] = (guess[pos] + 5) % 6;
    else if (/^[1-6]$/.test(k)) { guess[pos] = Number(k) - 1; pos = Math.min(3, pos + 1); }
    else if (k === 'action') {
      let black = 0, white = 0;
      const sLeft = [], gLeft = [];
      guess.forEach((c, i) => { if (c === secret[i]) black++; else { sLeft.push(secret[i]); gLeft.push(c); } });
      gLeft.forEach((c) => { const i = sLeft.indexOf(c); if (i >= 0) { white++; sLeft.splice(i, 1); } });
      rows.push({ g: guess.slice(), black, white });
      E.beep(black === 4 ? 1320 : 700, 0.1);
      if (black === 4) { done = true; draw();
        E.end(Math.max(100, 1100 - rows.length * 100), 'Code cracked in ' + rows.length + ' tries.'); return; }
      if (rows.length >= 10) { done = true; draw();
        E.end(50, 'Out of tries. The code stayed secret.'); return; }
    }
    draw();
  });
});

/* Rotation - rotate 2x2 blocks */
register('rotation', (E) => {
  let board = Array.from({ length: 16 }, (_, i) => i + 1);
  let cx = 0, cy = 0, moves = 0;
  const started = Date.now();
  function rotate(x, y) {
    const a = board[y * 4 + x], b = board[y * 4 + x + 1], c = board[(y + 1) * 4 + x + 1], d = board[(y + 1) * 4 + x];
    board[y * 4 + x] = d; board[y * 4 + x + 1] = a; board[(y + 1) * 4 + x + 1] = b; board[(y + 1) * 4 + x] = c;
  }
  for (let i = 0; i < 14; i++) rotate(E.randi(0, 2), E.randi(0, 2));
  if (board.every((v, i) => v === i + 1)) rotate(1, 1);
  E.status('Arrows move the frame, OK rotates the 4 numbers.');
  function draw() {
    E.bg(E.monoBg);
    E.text('ROTATION', 6, 5, E.dark, 13);
    E.text('Moves ' + moves, 104, 7, E.dark, 10);
    board.forEach((v, i) => {
      const x = 24 + (i % 4) * 28, y = 34 + Math.floor(i / 4) * 32;
      E.rect(x, y, 25, 29, v === i + 1 ? E.pale : E.mid);
      E.text(v, x + 12, y + 9, E.dark, 13, 'center');
    });
    E.c.strokeStyle = E.dark; E.c.lineWidth = 3;
    E.c.strokeRect(22 + cx * 28, 32 + cy * 32, 56, 64);
    E.text('Put 1-16 in order', 32, 172, E.dark, 10);
  }
  draw();
  E.onKey((k) => {
    if (k === 'left') cx = Math.max(0, cx - 1);
    else if (k === 'right') cx = Math.min(2, cx + 1);
    else if (k === 'up') cy = Math.max(0, cy - 1);
    else if (k === 'down') cy = Math.min(2, cy + 1);
    else if (k === 'action') {
      rotate(cx, cy); moves++; E.beep(880, 0.06);
      E.setScore(Math.max(0, 800 - moves * 10));
      if (board.every((v, i) => v === i + 1)) {
        const secs = Math.round((Date.now() - started) / 1000);
        draw();
        E.end(Math.max(100, 900 - moves * 12 - secs * 2), 'Solved in ' + moves + ' rotations.');
        return;
      }
    }
    draw();
  });
});

/* Bantumi mancala */
register('bantumi', (E) => {
  // pits 0-5 player, 6 player store, 7-12 phone, 13 phone store
  let pits = [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0];
  let turn = 'you', busy = false, cursor = 2;
  E.digits = true;
  E.status('Your pits are at the bottom. Keys 1-6 or tap a pit.');
  function sow(start) {
    let seeds = pits[start]; pits[start] = 0; let i = start;
    const ownStore = start < 6 ? 6 : 13, skip = start < 6 ? 13 : 6;
    while (seeds > 0) { i = (i + 1) % 14; if (i === skip) continue; pits[i]++; seeds--; }
    if (i !== ownStore && pits[i] === 1) {
      const mine = start < 6 ? i < 6 : (i > 6 && i < 13);
      const opp = 12 - i;
      if (mine && pits[opp] > 0) { pits[ownStore] += pits[opp] + 1; pits[opp] = 0; pits[i] = 0; }
    }
    return i === ownStore;
  }
  function finished() {
    const a = pits.slice(0, 6).reduce((s, v) => s + v, 0);
    const b = pits.slice(7, 13).reduce((s, v) => s + v, 0);
    if (a > 0 && b > 0) return false;
    pits[6] += a; pits[13] += b;
    for (let i = 0; i < 6; i++) { pits[i] = 0; pits[7 + i] = 0; }
    draw();
    const win = pits[6] > pits[13];
    E.end(pits[6] * 20 + (win ? 200 : 0),
      (win ? 'You win ' : pits[6] === pits[13] ? 'Draw ' : 'Phone wins ') + pits[6] + '-' + pits[13] + '.');
    return true;
  }
  function phoneMove() {
    if (finished()) return;
    busy = true; turn = 'phone'; draw();
    E.later(650, () => {
      let best = -1, bestVal = -99;
      for (let i = 7; i < 13; i++) {
        if (!pits[i]) continue;
        const copy = pits.slice();
        let seeds = copy[i]; copy[i] = 0; let j = i;
        while (seeds > 0) { j = (j + 1) % 14; if (j === 6) continue; copy[j]++; seeds--; }
        const val = copy[13] - pits[13] + (j === 13 ? 3 : 0) + Math.random();
        if (val > bestVal) { bestVal = val; best = i; }
      }
      if (best < 0) { busy = false; return; }
      const again = sow(best);
      E.beep(520, 0.08); E.setScore(pits[6] * 20);
      if (finished()) return;
      busy = false;
      if (again) phoneMove();
      else { turn = 'you'; E.status('Your turn. Keys 1-6 or tap a pit.'); draw(); }
    });
  }
  function play(i) {
    if (busy || turn !== 'you' || i < 0 || i > 5 || !pits[i]) return;
    const again = sow(i);
    E.beep(760, 0.08); E.setScore(pits[6] * 20);
    if (finished()) return;
    if (again) { E.status('Landed in your store - play again.'); draw(); }
    else phoneMove();
  }
  function pitXY(i) {
    if (i === 6) return { x: 138, y: 96 };
    if (i === 13) return { x: 22, y: 96 };
    if (i < 6) return { x: 40 + i * 16, y: 132 };
    return { x: 40 + (12 - i) * 16, y: 60 };
  }
  function draw() {
    E.bg(E.monoBg);
    E.text('BANTUMI', 6, 5, E.dark, 13);
    E.text(turn === 'you' && !busy ? 'YOUR TURN' : 'PHONE...', 92, 7, E.dark, 9);
    E.text('PHONE', 58, 26, E.dark, 10);
    E.text('YOU', 70, 158, E.dark, 10);
    for (let i = 0; i < 14; i++) {
      const p = pitXY(i), store = i === 6 || i === 13;
      E.circle(p.x, p.y, store ? 17 : 13, i === cursor && i < 6 ? E.dark : E.mid);
      E.text(pits[i], p.x, p.y - 6, E.pale, 12, 'center');
    }
    for (let i = 0; i < 6; i++) E.text(i + 1, 40 + i * 16, 148, E.dark, 9, 'center');
  }
  draw();
  E.onKey((k) => {
    if (/^[1-6]$/.test(k)) { cursor = Number(k) - 1; play(cursor); }
    else if (k === 'left') { cursor = Math.max(0, cursor - 1); draw(); }
    else if (k === 'right') { cursor = Math.min(5, cursor + 1); draw(); }
    else if (k === 'action') play(cursor);
  });
  E.onClick((x, y) => {
    for (let i = 0; i < 6; i++) { const p = pitXY(i); if (Math.hypot(x - p.x, y - p.y) < 15) { cursor = i; play(i); } }
  });
});

/* Pairs memory */
register('pairs-memory', (E) => {
  const syms = ['*', '#', '+', 'O', 'X', '@'];
  const deck = syms.concat(syms).sort(() => Math.random() - 0.5);
  let open = [], done = new Set(), moves = 0, lock = false, cx = 0, cy = 0;
  const started = Date.now();
  E.status('Arrows move, OK flips a card. Match all 6 pairs.');
  function draw() {
    E.bg(E.monoBg);
    E.text('PAIRS', 6, 5, E.dark, 13);
    E.text('Moves ' + moves, 104, 7, E.dark, 10);
    deck.forEach((s, i) => {
      const x = 14 + (i % 4) * 34, y = 30 + Math.floor(i / 4) * 48;
      const shown = open.includes(i) || done.has(i);
      E.rect(x, y, 30, 42, done.has(i) ? E.pale : shown ? '#fff' : E.mid);
      E.text(shown ? s : '?', x + 15, y + 13, E.dark, 18, 'center');
      if (i % 4 === cx && Math.floor(i / 4) === cy) {
        E.c.strokeStyle = E.dark; E.c.lineWidth = 3; E.c.strokeRect(x - 2, y - 2, 34, 46);
      }
    });
  }
  function flip(i) {
    if (lock || open.includes(i) || done.has(i)) return;
    open.push(i); E.beep(880, 0.05); draw();
    if (open.length < 2) return;
    moves++;
    const [a, b] = open; open = [];
    if (deck[a] === deck[b]) {
      done.add(a); done.add(b); E.beep(1320, 0.1);
      E.setScore(Math.max(0, 600 - moves * 25));
      draw();
      if (done.size === 12) {
        const secs = Math.round((Date.now() - started) / 1000);
        E.end(Math.max(80, 650 - moves * 25 - secs * 2), 'All pairs found in ' + moves + ' moves.');
      }
    } else {
      lock = true;
      E.later(650, () => { lock = false; draw(); });
    }
    draw();
  }
  draw();
  E.onKey((k) => {
    if (k === 'left') cx = Math.max(0, cx - 1);
    else if (k === 'right') cx = Math.min(3, cx + 1);
    else if (k === 'up') cy = Math.max(0, cy - 1);
    else if (k === 'down') cy = Math.min(2, cy + 1);
    else if (k === 'action') flip(cy * 4 + cx);
    draw();
  });
  E.onClick((x, y) => {
    const col = Math.floor((x - 14) / 34), row = Math.floor((y - 30) / 48);
    if (col >= 0 && col < 4 && row >= 0 && row < 3) { cx = col; cy = row; flip(row * 4 + col); }
  });
});

/* Shared pinball engine. opts: color, targets */
ENG.pinball = function (E, o) {
  o = o || {};
  let ball = null, balls = 3, score = 0, flipL = 0, flipR = 0;
  const bumpers = [{ x: 46, y: 58, r: 11 }, { x: 114, y: 58, r: 11 }, { x: 80, y: 92, r: 12 }];
  const targets = o.targets ? [{ x: 24, y: 120, hit: false }, { x: 136, y: 120, hit: false }, { x: 80, y: 34, hit: false }] : [];
  const bg = o.color ? '#1e1b4b' : E.monoBg, fg = o.color ? '#e2e8f0' : E.dark;
  function launch() { ball = { x: 146, y: 168, vx: -18, vy: -265 }; E.beep(990, 0.08); }
  launch();
  E.status('Left flipper 4, right flipper 6. OK launches.');
  E.onKey((k) => { if (k === 'action' && !ball) launch(); });
  E.loop((dt) => {
    flipL = E.keys.has('left') ? 1 : Math.max(0, flipL - dt * 9);
    flipR = E.keys.has('right') ? 1 : Math.max(0, flipR - dt * 9);
    if (ball) {
      ball.vy += 330 * dt;
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.x < 12) { ball.x = 12; ball.vx = Math.abs(ball.vx) * 0.85; }
      if (ball.x > 148) { ball.x = 148; ball.vx = -Math.abs(ball.vx) * 0.85; }
      if (ball.y < 24) { ball.y = 24; ball.vy = Math.abs(ball.vy) * 0.85; }
      bumpers.forEach((b) => {
        const d = Math.hypot(ball.x - b.x, ball.y - b.y);
        if (d < b.r + 5 && d > 0) {
          const nx = (ball.x - b.x) / d, ny = (ball.y - b.y) / d;
          ball.x = b.x + nx * (b.r + 5); ball.y = b.y + ny * (b.r + 5);
          const sp = Math.max(190, Math.hypot(ball.vx, ball.vy));
          ball.vx = nx * sp; ball.vy = ny * sp;
          score += 50; E.setScore(score); E.beep(1250, 0.06);
        }
      });
      targets.forEach((tg) => {
        if (!tg.hit && Math.hypot(ball.x - tg.x, ball.y - tg.y) < 11) {
          tg.hit = true; score += 150; E.setScore(score); E.beep(1560, 0.1);
          if (targets.every((x) => x.hit)) targets.forEach((x) => x.hit = false);
        }
      });
      // flippers: left pivot (48,172) tip to (76,180-flip*14); right mirrored
      function flipHit(px, py, tx, ty, active, dirSign) {
        const dx = tx - px, dy = ty - py, len2 = dx * dx + dy * dy;
        let t = ((ball.x - px) * dx + (ball.y - py) * dy) / len2;
        t = E.clamp(t, 0, 1);
        const cxp = px + dx * t, cyp = py + dy * t;
        if (Math.hypot(ball.x - cxp, ball.y - cyp) < 7 && ball.vy > -40) {
          ball.y = cyp - 7;
          ball.vy = active ? -285 : -Math.abs(ball.vy) * 0.45 - 40;
          ball.vx += dirSign * (active ? 55 : 8) + (t - 0.5) * 60 * dirSign;
          if (active) E.beep(740, 0.05);
        }
      }
      flipHit(46, 170, 76, 180 - flipL * 16, flipL > 0.4, 1);
      flipHit(114, 170, 84, 180 - flipR * 16, flipR > 0.4, -1);
      if (ball.y > 196) {
        balls--; ball = null; E.beep(220, 0.25);
        if (balls <= 0) { E.end(score, 'All balls drained.'); return; }
        E.status(balls + ' ball(s) left. OK to launch.');
        E.later(700, () => { if (!E.over && !ball) launch(); });
      }
    }
    E.bg(bg);
    E.rect(6, 16, 148, 3, fg); E.rect(6, 16, 3, 176, fg); E.rect(151, 16, 3, 176, fg);
    E.text('SCORE ' + score, 6, 3, fg, 10);
    E.text('BALLS ' + balls, 106, 3, fg, 10);
    bumpers.forEach((b) => { E.circle(b.x, b.y, b.r, o.color ? '#7c3aed' : E.mid); E.circle(b.x, b.y, 4, o.color ? '#facc15' : fg); });
    targets.forEach((tg) => E.rect(tg.x - 6, tg.y - 6, 12, 12, tg.hit ? '#334155' : '#facc15'));
    E.c.strokeStyle = o.color ? '#38bdf8' : fg; E.c.lineWidth = 6; E.c.lineCap = 'round';
    E.c.beginPath(); E.c.moveTo(46, 170); E.c.lineTo(76, 180 - flipL * 16); E.c.stroke();
    E.c.beginPath(); E.c.moveTo(114, 170); E.c.lineTo(84, 180 - flipR * 16); E.c.stroke();
    if (ball) E.circle(ball.x, ball.y, 5, o.color ? '#f8fafc' : fg);
  });
};
register('bumper', (E) => ENG.pinball(E, {}));

/* Link5 connect five */
register('link5', (E) => {
  const COLS = 9, ROWS = 7;
  let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  let cursor = 4, busy = false, moves = 0;
  E.status('Arrows choose column, OK drops. Link five to win.');
  function drop(col, who) {
    for (let r = ROWS - 1; r >= 0; r--) if (!board[r][col]) { board[r][col] = who; return r; }
    return -1;
  }
  function wins(who) {
    const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (board[r][c] !== who) continue;
      for (const [dx, dy] of dirs) {
        let n = 0;
        for (let i = 0; i < 5; i++) {
          const x = c + dx * i, y = r + dy * i;
          if (x < 0 || y < 0 || x >= COLS || y >= ROWS || board[y][x] !== who) break;
          n++;
        }
        if (n === 5) return true;
      }
    }
    return false;
  }
  function draw() {
    E.bg(E.monoBg);
    E.text('LINK5', 6, 5, E.dark, 13);
    E.text('You O  Phone X', 74, 7, E.dark, 9);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = 16 + c * 15, y = 40 + r * 19;
      E.rect(x - 6, y - 7, 13, 16, E.pale);
      if (board[r][c]) E.text(board[r][c] === 1 ? 'O' : 'X', x, y - 6, E.dark, 13, 'center');
    }
    E.text('v', 16 + cursor * 15, 24, E.dark, 13, 'center');
  }
  draw();
  function phone() {
    busy = true;
    E.later(450, () => {
      let col = -1;
      // win if possible, else block, else centre-ish random
      for (const who of [2, 1]) {
        for (let c = 0; c < COLS && col < 0; c++) {
          const r = drop(c, who);
          if (r >= 0) { if (wins(who)) col = c; board[r][c] = 0; }
        }
        if (col >= 0) break;
      }
      if (col < 0) {
        const openCols = [];
        for (let c = 0; c < COLS; c++) if (!board[0][c]) openCols.push(c);
        col = openCols.length ? openCols[E.randi(0, openCols.length - 1)] : -1;
      }
      busy = false;
      if (col < 0) { E.end(150, 'Board full. Draw.'); return; }
      drop(col, 2); E.beep(520, 0.07); draw();
      if (wins(2)) E.end(80, 'Phone linked five first.');
    });
  }
  E.onKey((k) => {
    if (busy) return;
    if (k === 'left') cursor = Math.max(0, cursor - 1);
    else if (k === 'right') cursor = Math.min(COLS - 1, cursor + 1);
    else if (k === 'action') {
      if (drop(cursor, 1) < 0) { E.status('That column is full.'); return; }
      moves++; E.beep(880, 0.07); draw();
      if (wins(1)) { E.end(Math.max(200, 900 - moves * 30), 'You linked five.'); return; }
      if (board[0].every((v) => v)) { E.end(150, 'Board full. Draw.'); return; }
      phone(); return;
    }
    draw();
  });
  E.onClick((x) => { cursor = E.clamp(Math.floor((x - 9) / 15), 0, COLS - 1); draw(); });
});

/* Shared grid adventure. opts: theme */
ENG.gridQuest = function (E, o) {
  o = o || {};
  const COLS = 10, ROWS = 11, CS = 15, TOP = 24;
  let level = 1, score = 0, lives = 3;
  let player, walls, items, foes, exit, keysHeld;
  const bg = o.color ? '#172554' : E.monoBg, fg = o.color ? '#e2e8f0' : E.dark;
  function setup() {
    walls = new Set(); items = []; foes = []; keysHeld = 0;
    for (let i = 0; i < 16 + level * 2; i++) walls.add(E.randi(0, COLS - 1) + ',' + E.randi(0, ROWS - 1));
    player = { x: 0, y: ROWS - 1 };
    exit = { x: COLS - 1, y: 0 };
    walls.delete(player.x + ',' + player.y); walls.delete(exit.x + ',' + exit.y);
    walls.delete('0,' + (ROWS - 2)); walls.delete('1,' + (ROWS - 1));
    walls.delete((COLS - 2) + ',0'); walls.delete((COLS - 1) + ',1');
    const spots = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++)
      if (!walls.has(x + ',' + y) && !(x === player.x && y === player.y) && !(x === exit.x && y === exit.y)) spots.push({ x, y });
    spots.sort(() => Math.random() - 0.5);
    for (let i = 0; i < 5; i++) if (spots[i]) items.push({ x: spots[i].x, y: spots[i].y, kind: o.keys && i === 0 ? 'key' : 'gem' });
    for (let i = 0; i < Math.min(2 + level, 5); i++) if (spots[6 + i]) foes.push({ x: spots[6 + i].x, y: spots[6 + i].y });
  }
  setup();
  E.status(o.hint || 'Collect gems, reach the exit door.');
  function draw() {
    E.bg(bg);
    E.text('SCORE ' + score, 4, 4, fg, 10);
    E.text('LV ' + level + '  HP ' + lives, 96, 4, fg, 10);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const px = 5 + x * CS, py = TOP + y * CS;
      E.rect(px, py, CS - 1, CS - 1, o.color ? '#1e3a5f' : E.pale);
      if (walls.has(x + ',' + y)) E.rect(px, py, CS - 1, CS - 1, o.color ? '#475569' : E.mid);
    }
    E.rect(5 + exit.x * CS, TOP + exit.y * CS, CS - 1, CS - 1, o.color ? '#f59e0b' : fg);
    E.text('E', 5 + exit.x * CS + 7, TOP + exit.y * CS + 2, bg, 10, 'center');
    items.forEach((it) => E.text(it.kind === 'key' ? 'K' : '*', 5 + it.x * CS + 7, TOP + it.y * CS + 1,
      o.color ? (it.kind === 'key' ? '#facc15' : '#22d3ee') : fg, 12, 'center'));
    foes.forEach((f) => E.circle(5 + f.x * CS + 7, TOP + f.y * CS + 7, 6, o.color ? '#ef4444' : fg));
    E.circle(5 + player.x * CS + 7, TOP + player.y * CS + 7, 6, o.color ? '#facc15' : fg);
    E.circle(5 + player.x * CS + 7, TOP + player.y * CS + 7, 2.4, bg);
  }
  draw();
  let foeTimer = 0;
  E.loop((dt) => {
    foeTimer += dt;
    if (foeTimer > Math.max(0.45, 0.95 - level * 0.08)) {
      foeTimer = 0;
      foes.forEach((f) => {
        const dx = Math.sign(player.x - f.x), dy = Math.sign(player.y - f.y);
        const opts = Math.random() < 0.5 ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]];
        for (const [mx, my] of opts) {
          const nx = f.x + mx, ny = f.y + my;
          if (nx >= 0 && ny >= 0 && nx < COLS && ny < ROWS && !walls.has(nx + ',' + ny)) { f.x = nx; f.y = ny; break; }
        }
        if (f.x === player.x && f.y === player.y) hurt();
      });
      draw();
    }
  });
  function hurt() {
    lives--; E.beep(196, 0.25);
    if (lives <= 0) { E.end(score, 'Caught by the guards.'); return; }
    player = { x: 0, y: ROWS - 1 };
    E.status('Caught. ' + lives + ' lives left.');
  }
  E.onKey((k) => {
    const m = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    if (!m[k]) return;
    const nx = player.x + m[k][0], ny = player.y + m[k][1];
    if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || walls.has(nx + ',' + ny)) return;
    player.x = nx; player.y = ny; E.beep(600, 0.03);
    const ii = items.findIndex((it) => it.x === nx && it.y === ny);
    if (ii >= 0) {
      if (items[ii].kind === 'key') { keysHeld++; E.status('Key found. Now reach the exit.'); }
      else score += 40;
      items.splice(ii, 1); E.setScore(score); E.beep(1320, 0.09);
    }
    if (foes.some((f) => f.x === nx && f.y === ny)) hurt();
    if (nx === exit.x && ny === exit.y) {
      if (o.keys && !keysHeld) { E.status('Locked. Find the key first.'); }
      else {
        score += 150 + level * 50; E.setScore(score); level++;
        if (level > (o.levels || 3)) { E.end(score, 'You escaped every level.'); return; }
        setup(); E.status('Level ' + level + '.');
      }
    }
    draw();
  });
};
register('munkikis-castles', (E) => ENG.gridQuest(E, { keys: true, levels: 3, hint: 'Find the key K, dodge guards, reach exit E.' }));
register('diamond-rush', (E) => ENG.gridQuest(E, { color: true, levels: 4, hint: 'Collect diamonds, dodge red guards, reach exit E.' }));

/* Nature Park - guide animals to water */
register('nature-park', (E) => {
  let ranger = { x: 80, y: 150 }, animals = [], score = 0, lives = 3, t = 0, spawn = 0, saved = 0;
  E.status('Move the ranger. Herd animals to the blue pond, dodge poachers.');
  E.loop((dt) => {
    t += dt; spawn -= dt;
    if (E.keys.has('left')) ranger.x -= 85 * dt;
    if (E.keys.has('right')) ranger.x += 85 * dt;
    if (E.keys.has('up')) ranger.y -= 85 * dt;
    if (E.keys.has('down')) ranger.y += 85 * dt;
    ranger.x = E.clamp(ranger.x, 10, 150); ranger.y = E.clamp(ranger.y, 30, 182);
    if (spawn <= 0) { spawn = 1.6;
      animals.push({ x: E.rand(14, 146), y: 24, vx: E.rand(-14, 14), vy: E.rand(12, 24), kind: E.randi(0, 2) }); }
    animals = animals.filter((a) => {
      // animals flee from ranger, drift down to pond at bottom centre
      const dx = a.x - ranger.x, dy = a.y - ranger.y, d = Math.hypot(dx, dy) || 1;
      if (d < 42) { a.vx += dx / d * 130 * dt; a.vy += dy / d * 130 * dt; }
      a.vx *= 0.985; a.vy = a.vy * 0.985 + 7 * dt;
      a.x += a.vx * dt; a.y += a.vy * dt;
      a.x = E.clamp(a.x, 8, 152);
      if (a.y > 168 && a.x > 52 && a.x < 108) {
        saved++; score += 60; E.setScore(score); E.beep(1180, 0.09);
        if (saved >= 12) E.end(score, 'All animals safe at the pond.');
        return false;
      }
      if (a.y > 190) {
        lives--; E.beep(220, 0.2);
        if (lives <= 0) E.end(score, 'Too many animals wandered off.');
        return false;
      }
      return true;
    });
    E.bg(E.monoBg);
    E.text('SAVED ' + saved + '/12', 4, 4, E.dark, 10);
    E.text('LIVES ' + lives, 112, 4, E.dark, 10);
    for (let i = 0; i < 7; i++) { E.circle(14 + i * 22, 44 + (i % 3) * 34, 8, E.mid); }
    E.rect(52, 168, 56, 20, E.dark);
    E.text('POND', 80, 173, E.pale, 10, 'center');
    animals.forEach((a) => { E.circle(a.x, a.y, 6, E.dark); E.circle(a.x - 4, a.y - 5, 2.6, E.dark); E.circle(a.x + 4, a.y - 5, 2.6, E.dark); });
    E.circle(ranger.x, ranger.y, 7, E.pale);
    E.rect(ranger.x - 8, ranger.y - 10, 16, 4, E.dark);
  });
});

/* Millennium Mission - top-down room shooter */
register('millennium-mission', (E) => {
  let hero = { x: 80, y: 160, face: -1 }, bullets = [], bots = [], score = 0, lives = 3, wave = 1, inv = 0;
  function spawnWave() {
    bots = [];
    for (let i = 0; i < 3 + wave; i++) bots.push({ x: E.rand(18, 142), y: E.rand(30, 90), hp: wave > 2 ? 2 : 1, ph: E.rand(0, 6) });
  }
  spawnWave();
  E.status('Move with arrows, OK fires upward. Clear each wave.');
  E.onKey((k) => { if (k === 'action') { bullets.push({ x: hero.x, y: hero.y - 10 }); E.beep(1100, 0.05); } });
  E.loop((dt) => {
    inv = Math.max(0, inv - dt);
    if (E.keys.has('left')) hero.x -= 90 * dt;
    if (E.keys.has('right')) hero.x += 90 * dt;
    if (E.keys.has('up')) hero.y -= 90 * dt;
    if (E.keys.has('down')) hero.y += 90 * dt;
    hero.x = E.clamp(hero.x, 12, 148); hero.y = E.clamp(hero.y, 28, 182);
    bullets.forEach((b) => b.y -= 210 * dt);
    bullets = bullets.filter((b) => b.y > 14);
    bots.forEach((b) => {
      b.ph += dt * 2;
      b.x += Math.sign(hero.x - b.x) * (14 + wave * 3) * dt + Math.sin(b.ph) * 12 * dt;
      b.y += Math.sign(hero.y - b.y) * (10 + wave * 3) * dt;
      if (inv <= 0 && Math.hypot(b.x - hero.x, b.y - hero.y) < 13) {
        lives--; inv = 1.5; E.beep(196, 0.25);
        if (lives <= 0) E.end(score, 'Mission failed on wave ' + wave + '.');
      }
    });
    bots = bots.filter((b) => {
      const bi = bullets.findIndex((x) => Math.hypot(x.x - b.x, x.y - b.y) < 11);
      if (bi >= 0) { bullets.splice(bi, 1); b.hp--;
        if (b.hp <= 0) { score += 50; E.setScore(score); E.beep(720, 0.07); return false; } }
      return true;
    });
    if (!bots.length && !E.over) {
      wave++; score += 100; E.setScore(score);
      if (wave > 4) { E.end(score, 'All waves cleared. Mission complete.'); return; }
      spawnWave(); E.status('Wave ' + wave + ' incoming.');
    }
    E.bg(E.monoBg);
    E.rect(4, 16, 152, 172, E.pale);
    E.text('SCORE ' + score, 4, 3, E.dark, 10);
    E.text('WAVE ' + wave + ' HP ' + lives, 92, 3, E.dark, 10);
    bots.forEach((b) => { E.rect(b.x - 8, b.y - 8, 16, 16, E.dark); E.circle(b.x, b.y, 3.4, E.pale); });
    bullets.forEach((b) => E.rect(b.x - 1, b.y - 5, 3, 8, E.dark));
    if (inv <= 0 || Math.floor(inv * 10) % 2 === 0) {
      E.circle(hero.x, hero.y, 8, E.dark); E.rect(hero.x - 2, hero.y - 15, 4, 8, E.dark);
    }
  });
});

/* Canal Control - rotate pipes to connect flow */
register('canal-control', (E) => {
  // 4x5 pipes, each has openings bitmask N=1 E=2 S=4 W=8, rotate on select
  const COLS = 4, ROWS = 5;
  let pipes = [], cx = 0, cy = 0, moves = 0, level = 1, score = 0;
  function setup() {
    pipes = [];
    // build a guaranteed path: random walk from left of row 2 to right
    const path = new Set();
    let x = 0, y = 2; path.add(x + ',' + y);
    while (x < COLS - 1) {
      if (Math.random() < 0.55) x++;
      else y = E.clamp(y + (Math.random() < 0.5 ? -1 : 1), 0, ROWS - 1);
      path.add(x + ',' + y);
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const onPath = path.has(c + ',' + r);
      let mask = 0;
      if (onPath) {
        if (path.has(c + ',' + (r - 1))) mask |= 1;
        if (path.has((c + 1) + ',' + r) || c === COLS - 1) mask |= 2;
        if (path.has(c + ',' + (r + 1))) mask |= 4;
        if (path.has((c - 1) + ',' + r) || c === 0) mask |= 8;
        if (mask === 0) mask = 10;
        if ((mask & (mask - 1)) === 0) mask |= 2; // ensure at least two openings
      } else mask = [5, 10, 3, 6, 12, 9][E.randi(0, 5)];
      // scramble rotation
      const rot = E.randi(0, 3);
      for (let i = 0; i < rot; i++) mask = ((mask << 1) & 15) | (mask >> 3);
      pipes.push(mask);
    }
  }
  setup();
  E.status('Arrows select pipe, OK rotates. Connect left water to right field.');
  function connected() {
    // BFS from entry (0,2) west opening to exit east of any right column cell reachable... require (3, y) with E opening
    const seen = new Set(), queue = [];
    const start = 2 * COLS + 0;
    if (pipes[start] & 8) { queue.push(start); seen.add(start); }
    while (queue.length) {
      const i = queue.pop(), x = i % COLS, y = Math.floor(i / COLS), m = pipes[i];
      if (x === COLS - 1 && (m & 2)) return true;
      const nb = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
      for (const [dx, dy, out, into] of nb) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const ni = ny * COLS + nx;
        if ((m & out) && (pipes[ni] & into) && !seen.has(ni)) { seen.add(ni); queue.push(ni); }
      }
    }
    return false;
  }
  function draw() {
    E.bg(E.monoBg);
    E.text('CANAL LV ' + level, 6, 5, E.dark, 12);
    E.text('Moves ' + moves, 104, 7, E.dark, 10);
    E.text('WATER >', 2, 86, E.dark, 9);
    E.text('> FIELD', 118, 86, E.dark, 9);
    pipes.forEach((m, i) => {
      const x = 34 + (i % COLS) * 26, y = 30 + Math.floor(i / COLS) * 30;
      E.rect(x, y, 24, 28, E.pale);
      const cxp = x + 12, cyp = y + 14;
      E.c.strokeStyle = E.dark; E.c.lineWidth = 6; E.c.lineCap = 'round';
      E.c.beginPath();
      if (m & 1) { E.c.moveTo(cxp, cyp); E.c.lineTo(cxp, y); }
      if (m & 2) { E.c.moveTo(cxp, cyp); E.c.lineTo(x + 24, cyp); }
      if (m & 4) { E.c.moveTo(cxp, cyp); E.c.lineTo(cxp, y + 28); }
      if (m & 8) { E.c.moveTo(cxp, cyp); E.c.lineTo(x, cyp); }
      E.c.stroke();
      if (i % COLS === cx && Math.floor(i / COLS) === cy) {
        E.c.strokeStyle = E.dark; E.c.lineWidth = 2; E.c.strokeRect(x - 2, y - 2, 28, 32);
      }
    });
  }
  draw();
  E.onKey((k) => {
    if (k === 'left') cx = Math.max(0, cx - 1);
    else if (k === 'right') cx = Math.min(COLS - 1, cx + 1);
    else if (k === 'up') cy = Math.max(0, cy - 1);
    else if (k === 'down') cy = Math.min(ROWS - 1, cy + 1);
    else if (k === 'action') {
      const i = cy * COLS + cx;
      pipes[i] = ((pipes[i] << 1) & 15) | (pipes[i] >> 3);
      moves++; E.beep(700, 0.05);
      if (connected()) {
        score += Math.max(100, 500 - moves * 8); E.setScore(score); E.beep(1320, 0.15);
        level++; moves = 0;
        if (level > 3) { draw(); E.end(score, 'Water reached the field on every level.'); return; }
        setup(); E.status('Connected. Level ' + level + ' canal.');
      }
    }
    draw();
  });
  E.onClick((x, y) => {
    const c = Math.floor((x - 34) / 26), r = Math.floor((y - 30) / 30);
    if (c >= 0 && c < COLS && r >= 0 && r < ROWS) { cx = c; cy = r; draw(); }
  });
});

/* Mobile Soccer - dribble and score */
register('mobile-soccer', (E) => {
  let p = { x: 80, y: 160 }, ball = { x: 80, y: 146, vx: 0, vy: 0, held: true };
  let foes = [], goals = 0, t = 60, score = 0;
  function resetPlay() {
    p = { x: 80, y: 160 }; ball = { x: 80, y: 146, vx: 0, vy: 0, held: true };
    foes = [0, 1, 2].map((i) => ({ x: E.rand(24, 136), y: 56 + i * 30, ph: E.rand(0, 6) }));
  }
  resetPlay();
  E.status('Dribble up, OK shoots. Score in 60 seconds.');
  E.onKey((k) => {
    if (k === 'action' && ball.held) { ball.held = false; ball.vy = -240; ball.vx = (p.x - 80) * 0.4; E.beep(900, 0.08); }
  });
  E.loop((dt) => {
    t -= dt;
    if (t <= 0) { E.end(score, 'Full time. Goals: ' + goals + '.'); return; }
    if (E.keys.has('left')) p.x -= 92 * dt;
    if (E.keys.has('right')) p.x += 92 * dt;
    if (E.keys.has('up')) p.y -= 92 * dt;
    if (E.keys.has('down')) p.y += 92 * dt;
    p.x = E.clamp(p.x, 12, 148); p.y = E.clamp(p.y, 34, 184);
    if (ball.held) { ball.x = p.x; ball.y = p.y - 13; }
    else {
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.y < 26) {
        if (ball.x > 56 && ball.x < 104) {
          goals++; score += 200; E.setScore(score); E.beep(1400, 0.2);
          E.status('GOAL. ' + goals + ' scored.');
        } else E.status('Missed the goal.');
        resetPlay();
      }
      if (ball.x < 8 || ball.x > 152) ball.vx *= -1;
    }
    foes.forEach((f) => {
      f.ph += dt * 2.4;
      f.x += Math.sin(f.ph) * 34 * dt;
      f.y += Math.sign(p.y - f.y) * 15 * dt;
      if (ball.held && Math.hypot(f.x - p.x, f.y - p.y) < 14) {
        E.beep(220, 0.2); E.status('Tackled. Try again.');
        resetPlay();
      }
    });
    E.bg(E.monoBg);
    E.rect(8, 22, 144, 164, E.pale);
    E.rect(56, 18, 48, 8, E.dark);
    E.text('GOAL', 80, 9, E.dark, 9, 'center');
    E.text('Goals ' + goals, 6, 3, E.dark, 10);
    E.text(Math.ceil(t) + 's', 132, 3, E.dark, 10);
    foes.forEach((f) => { E.circle(f.x, f.y, 7, E.mid); E.text('X', f.x, f.y - 5, E.pale, 10, 'center'); });
    E.circle(p.x, p.y, 8, E.dark);
    E.circle(ball.x, ball.y, 4.5, '#fff');
    E.c.strokeStyle = E.dark; E.c.lineWidth = 1;
    E.c.beginPath(); E.c.arc(ball.x, ball.y, 4.5, 0, 7); E.c.stroke();
  });
});

/* Shared lane racer. opts: color, kart, night, rally3d, beach2 */
ENG.racer = function (E, o) {
  o = o || {};
  let carX = 80, speed = 0, dist = 0, score = 0, items = [], spawn = 0, roadOff = 0, curve = 0, time = o.time || 45;
  const bg = o.night ? '#0f172a' : o.color ? '#7dd3fc' : E.monoBg;
  const fg = o.night || o.color ? '#f8fafc' : E.dark;
  E.status(o.hint || 'Steer with 4/6. OK boosts. Dodge traffic.');
  E.loop((dt) => {
    time -= dt;
    if (time <= 0) { E.end(score, o.finishMsg || 'Race finished.'); return; }
    const boost = E.keys.has('action') ? 1.55 : 1;
    speed = Math.min(1, speed + dt * 0.25);
    const v = (60 + speed * 130) * boost;
    dist += v * dt / 50; roadOff = (roadOff + v * dt) % 24;
    score = Math.round(dist * 6);
    E.setScore(score);
    if (o.curve) curve = Math.sin(dist * 0.16) * 26;
    if (E.keys.has('left')) carX -= 105 * dt;
    if (E.keys.has('right')) carX += 105 * dt;
    if (o.lanes) carX += (Math.round((carX - 44) / 36) * 36 + 44 - carX) * dt * 3;
    carX = E.clamp(carX, 30, 130);
    spawn -= dt;
    if (spawn <= 0) {
      spawn = E.rand(0.55, 1.05) / boost;
      const kind = Math.random() < 0.62 ? 'car' : 'coin';
      items.push({ x: E.rand(38, 122), y: -16, kind, vy: kind === 'car' ? E.rand(24, 52) : 0 });
    }
    items = items.filter((it) => {
      it.y += (v - it.vy) * dt;
      if (it.y > 205) return false;
      if (Math.abs(it.x - (carX + curve * 0.2)) < 15 && Math.abs(it.y - 158) < 20) {
        if (it.kind === 'coin') { score += 40; dist += 6; E.beep(1320, 0.07); }
        else { speed = 0.15; time -= 3; E.beep(180, 0.25); E.status('Crash. 3 seconds lost.'); }
        return false;
      }
      return true;
    });
    E.bg(bg);
    // road
    E.c.fillStyle = o.color || o.night ? '#334155' : E.mid;
    E.c.beginPath();
    E.c.moveTo(22 + curve, 16); E.c.lineTo(138 + curve, 16); E.c.lineTo(152, 192); E.c.lineTo(8, 192);
    E.c.closePath(); E.c.fill();
    for (let y = -24 + roadOff; y < 192; y += 24) {
      const t = (y - 16) / 176, cxr = 80 + curve * (1 - t);
      E.rect(cxr - 2, y, 4, 13, o.color || o.night ? '#f8fafc' : E.pale);
    }
    if (o.beach) { E.rect(0, 16, 18, 176, '#fde68a'); E.rect(142, 16, 18, 176, '#38bdf8'); }
    E.text('SCORE ' + score, 4, 3, fg, 10);
    E.text(Math.ceil(time) + 's', 130, 3, fg, 10);
    items.forEach((it) => {
      const t = E.clamp((it.y - 16) / 176, 0, 1), x = it.x + curve * (1 - t) * 0.7, s = 0.55 + t * 0.65;
      if (it.kind === 'coin') E.circle(x, it.y, 6 * s, '#facc15');
      else { E.rect(x - 11 * s, it.y - 15 * s, 22 * s, 30 * s, o.color ? '#ef4444' : E.dark);
        E.rect(x - 8 * s, it.y - 6 * s, 16 * s, 9 * s, o.color ? '#bae6fd' : E.pale); }
    });
    const px = carX + curve * 0.2;
    E.rect(px - 13, 140, 26, 36, o.kart ? '#f97316' : o.color ? '#2563eb' : E.dark);
    E.rect(px - 9, 150, 18, 12, o.color ? '#bae6fd' : E.pale);
    E.circle(px - 13, 148, 5, '#111'); E.circle(px + 13, 148, 5, '#111');
    E.circle(px - 13, 170, 5, '#111'); E.circle(px + 13, 170, 5, '#111');
    if (o.kart) E.circle(px, 146, 7, '#facc15');
  });
};
register('kart-racing', (E) => ENG.racer(E, { kart: true, lanes: true, time: 40, hint: 'Kart laps. Steer 4/6, OK boosts, grab coins.' }));

/* Shared dance rhythm. opts: color, delight */
ENG.dance = function (E, o) {
  o = o || {};
  const dirs = ['left', 'up', 'down', 'right'];
  const glyph = { left: '<', up: '^', down: 'v', right: '>' };
  let notes = [], t = 0, nextNote = 0.6, score = 0, combo = 0, judged = '';
  const total = 42, speed = o.delight ? 118 : 96;
  const bg = o.color ? '#2e1065' : E.monoBg, fg = o.color ? '#f5f3ff' : E.dark;
  const laneX = { left: 32, up: 64, down: 96, right: 128 };
  E.status('Press the matching arrow as notes cross the line.');
  E.onKey((k) => {
    if (!dirs.includes(k)) return;
    const idx = notes.findIndex((n) => n.dir === k && Math.abs(n.y - 156) < 26);
    if (idx >= 0) {
      const d = Math.abs(notes[idx].y - 156);
      notes.splice(idx, 1);
      combo++;
      const pts = d < 9 ? 100 : d < 17 ? 60 : 30;
      score += pts + Math.min(50, combo * 2);
      judged = d < 9 ? 'PERFECT' : d < 17 ? 'GOOD' : 'OK';
      E.setScore(score); E.beep(660 + combo * 12, 0.07);
    } else { combo = 0; judged = 'MISS'; E.beep(220, 0.1); }
  });
  E.loop((dt) => {
    t += dt; nextNote -= dt;
    if (nextNote <= 0 && t < total) {
      nextNote = o.delight ? E.rand(0.42, 0.8) : E.rand(0.55, 0.95);
      notes.push({ dir: dirs[E.randi(0, 3)], y: 8 });
      E.beep([523, 587, 659, 784][E.randi(0, 3)], 0.09);
    }
    notes.forEach((n) => n.y += speed * dt);
    const before = notes.length;
    notes = notes.filter((n) => n.y < 186);
    if (notes.length < before) { combo = 0; judged = 'MISS'; }
    if (t >= total && !notes.length) { E.end(score, 'Song finished. Combo best effort.'); return; }
    E.bg(bg);
    E.text('SCORE ' + score, 4, 3, fg, 10);
    E.text('COMBO ' + combo, 96, 3, fg, 10);
    dirs.forEach((d) => {
      E.rect(laneX[d] - 13, 16, 26, 164, o.color ? 'rgba(255,255,255,.08)' : E.pale);
      E.text(glyph[d], laneX[d], 160, fg, 17, 'center');
    });
    E.rect(12, 154, 136, 3, o.color ? '#facc15' : fg);
    notes.forEach((n) => {
      E.circle(laneX[n.dir], n.y, 12, o.color ? '#ec4899' : fg);
      E.text(glyph[n.dir], laneX[n.dir], n.y - 8, o.color ? '#fff' : E.pale, 16, 'center');
    });
    if (judged) E.text(judged, 80, 128, o.color ? '#facc15' : fg, 14, 'center');
  });
};
register('dance-music', (E) => ENG.dance(E, {}));

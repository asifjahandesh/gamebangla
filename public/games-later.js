'use strict';
/* Later feature phone recreations - original code and pixel art. */

/* Sudoku */
register('sudoku', (E) => {
  E.digits = true;
  const base = [
    [5,3,4,6,7,8,9,1,2],[6,7,2,1,9,5,3,4,8],[1,9,8,3,4,2,5,6,7],
    [8,5,9,7,6,1,4,2,3],[4,2,6,8,5,3,7,9,1],[7,1,3,9,2,4,8,5,6],
    [9,6,1,5,3,7,2,8,4],[2,8,7,4,1,9,6,3,5],[3,4,5,2,8,6,1,7,9]
  ];
  // shuffle digits for a fresh puzzle each game
  const perm = [1,2,3,4,5,6,7,8,9].sort(() => Math.random() - 0.5);
  const solution = base.map((row) => row.map((v) => perm[v - 1]));
  let board = solution.map((row) => row.slice());
  let given = Array.from({ length: 9 }, () => Array(9).fill(true));
  const cells = [];
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) cells.push([x, y]);
  cells.sort(() => Math.random() - 0.5).slice(0, 38).forEach(([x, y]) => { board[y][x] = 0; given[y][x] = false; });
  let cx = 0, cy = 0, mistakes = 0;
  const started = Date.now();
  E.status('Arrows move, digits 1-9 fill, 0 clears.');
  function draw() {
    E.bg('#f8fafc');
    E.text('SUDOKU', 6, 5, '#0f172a', 14);
    E.text('Mistakes ' + mistakes, 96, 8, '#b91c1c', 10);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      const px = 8 + x * 16, py = 30 + y * 16;
      E.rect(px, py, 15, 15, cx === x && cy === y ? '#fde68a' : (Math.floor(x / 3) + Math.floor(y / 3)) % 2 ? '#e2e8f0' : '#fff');
      if (board[y][x]) E.text(board[y][x], px + 7.5, py + 2, given[y][x] ? '#0f172a' : '#2563eb', 12, 'center');
    }
    E.c.strokeStyle = '#0f172a'; E.c.lineWidth = 2;
    [8, 56, 104, 152].forEach((x) => { E.c.beginPath(); E.c.moveTo(x, 30); E.c.lineTo(x, 174); E.c.stroke(); });
    [30, 78, 126, 174].forEach((y) => { E.c.beginPath(); E.c.moveTo(8, y); E.c.lineTo(152, y); E.c.stroke(); });
    E.text('Fill every row, column, box 1-9', 14, 180, '#475569', 9);
  }
  draw();
  E.onKey((k) => {
    if (k === 'left') cx = Math.max(0, cx - 1);
    else if (k === 'right') cx = Math.min(8, cx + 1);
    else if (k === 'up') cy = Math.max(0, cy - 1);
    else if (k === 'down') cy = Math.min(8, cy + 1);
    else if (/^[0-9]$/.test(k) && !given[cy][cx]) {
      const v = Number(k);
      board[cy][cx] = v;
      if (v && v !== solution[cy][cx]) { mistakes++; E.beep(240, 0.12); }
      else if (v) E.beep(950, 0.06);
      const filled = board.flat().filter(Boolean).length;
      E.setScore(Math.max(0, filled * 8 - mistakes * 25));
      if (board.every((row, y) => row.every((v, x) => v === solution[y][x]))) {
        const secs = Math.round((Date.now() - started) / 1000);
        draw();
        E.end(Math.max(150, 1000 - secs * 2 - mistakes * 60), 'Sudoku solved.');
        return;
      }
    }
    draw();
  });
  E.onClick((x, y) => {
    const gx = Math.floor((x - 8) / 16), gy = Math.floor((y - 30) / 16);
    if (gx >= 0 && gx < 9 && gy >= 0 && gy < 9) { cx = gx; cy = gy; draw(); }
  });
});

/* City Bloxx tower stacking */
register('city-bloxx', (E) => {
  let stack = [{ x: 52, w: 56 }], swing = 0, falling = null, score = 0, lives = 3;
  const blockH = 17;
  E.status('OK drops the swinging block. Line it up with the tower.');
  function spawnFalling() {
    falling = null;
  }
  E.onKey((k) => {
    if (k === 'action' && !falling) {
      const top = stack[stack.length - 1];
      const x = 80 + Math.sin(swing) * 52 - top.w / 2;
      falling = { x, y: 34, w: top.w, vy: 0 };
      E.beep(700, 0.06);
    }
  });
  E.loop((dt) => {
    swing += dt * (1.5 + stack.length * 0.07);
    if (falling) {
      falling.vy += 620 * dt;
      falling.y += falling.vy * dt;
      const topY = 176 - stack.length * blockH;
      if (falling.y + blockH >= topY) {
        const top = stack[stack.length - 1];
        const overlapL = Math.max(falling.x, top.x);
        const overlapR = Math.min(falling.x + falling.w, top.x + top.w);
        const overlap = overlapR - overlapL;
        if (overlap < 9) {
          lives--; falling = null; E.beep(200, 0.25);
          if (lives <= 0) { E.end(score, 'Tower finished at ' + stack.length + ' floors.'); return; }
          E.status('Missed. ' + lives + ' lives left.');
        } else {
          const perfect = Math.abs(falling.x - top.x) < 4;
          stack.push({ x: overlapL, w: overlap });
          score += perfect ? 90 : 45;
          E.setScore(score); E.beep(perfect ? 1450 : 980, 0.1);
          E.status(perfect ? 'Perfect drop.' : 'Floor ' + stack.length + ' placed.');
          falling = null;
          if (stack.length >= 18) { E.end(score + 300, 'Skyscraper complete.'); return; }
        }
      }
    }
    E.bg('#7dd3fc');
    E.circle(136, 28, 13, '#facc15');
    E.text('FLOORS ' + stack.length, 4, 4, '#0c4a6e', 11);
    E.text('HP ' + lives, 126, 4, '#0c4a6e', 11);
    E.rect(0, 176, 160, 16, '#57534e');
    const camY = Math.max(0, stack.length * blockH - 118);
    stack.forEach((b, i) => {
      const y = 176 - (i + 1) * blockH + camY;
      if (y > 192) return;
      E.rect(b.x, y, b.w, blockH - 1, ['#f97316', '#38bdf8', '#a78bfa', '#34d399'][i % 4]);
      for (let wx = b.x + 5; wx < b.x + b.w - 6; wx += 11) E.rect(wx, y + 4, 6, 7, '#fef9c3');
    });
    if (!falling) {
      const top = stack[stack.length - 1];
      const x = 80 + Math.sin(swing) * 52;
      E.c.strokeStyle = '#334155'; E.c.lineWidth = 2;
      E.c.beginPath(); E.c.moveTo(80, 14); E.c.lineTo(x, 34); E.c.stroke();
      E.rect(x - top.w / 2, 34, top.w, blockH - 1, '#ef4444');
      for (let wx = x - top.w / 2 + 5; wx < x + top.w / 2 - 6; wx += 11) E.rect(wx, 38, 6, 7, '#fef9c3');
    } else {
      E.rect(falling.x, falling.y + camY, falling.w, blockH - 1, '#ef4444');
    }
  });
});

/* Brain Champion */
register('brain-champion', (E) => {
  const qs = [];
  for (let i = 0; i < 6; i++) {
    const a = E.randi(12, 89), b = E.randi(11, 79);
    const ans = a + b;
    const opts = [ans, ans + E.randi(2, 12), ans - E.randi(2, 12), ans + 20].sort(() => Math.random() - 0.5);
    qs.push(['What is ' + a + ' + ' + b + '?', opts.map(String), opts.indexOf(ans)]);
  }
  for (let i = 0; i < 4; i++) {
    const a = E.randi(3, 12), b = E.randi(3, 9), ans = a * b;
    const opts = [ans, ans + a, ans - b, ans + 10].sort(() => Math.random() - 0.5);
    qs.push(['What is ' + a + ' x ' + b + '?', opts.map(String), opts.indexOf(ans)]);
  }
  qs.push(['Next in sequence 2, 6, 12, 20, ?', ['28', '30', '32', '26'], 1]);
  qs.push(['Which is the odd one out?', ['Apple', 'Banana', 'Carrot', 'Mango'], 2]);
  qs.push(['If today is Friday, 10 days later is?', ['Sunday', 'Monday', 'Tuesday', 'Saturday'], 1]);
  ENG.quiz(E, qs, { title: 'BRAIN CHAMPION', bg: '#581c87', perQ: 15, doneMsg: 'Brain training complete.' });
});

register('snake-iii', (E) => ENG.snake(E, { color: true, maze: true, bonus: true, speed: 0.14,
  hint: 'Snake III levels. Mazes, bonus stars, rising speed.' }));
register('bounce-tales', (E) => ENG.platformer(E, { tales: true }));
register('rally-3d', (E) => ENG.racer(E, { color: true, curve: true, time: 55, hint: 'Rally 3D simplified. Steer the curves, OK boosts.' }));
register('dance-delight', (E) => ENG.dance(E, { color: true, delight: true }));

/* Block'd sliding block puzzle */
register('blockd', (E) => {
  // 6x6 board, horizontal/vertical blocks, red block must exit right on row 2
  let blocks, moves = 0, sel = 0;
  function setup() {
    blocks = [
      { x: 1, y: 2, len: 2, horiz: true, red: true },
      { x: 3, y: 0, len: 3, horiz: false },
      { x: 0, y: 0, len: 2, horiz: true },
      { x: 4, y: 4, len: 2, horiz: true },
      { x: 1, y: 4, len: 3, horiz: false },
      { x: 5, y: 1, len: 2, horiz: false },
      { x: 2, y: 5, len: 3, horiz: true }
    ];
  }
  setup();
  E.status('OK selects a block, arrows slide it. Free the red block right.');
  function cells(b) {
    const out = [];
    for (let i = 0; i < b.len; i++) out.push([b.x + (b.horiz ? i : 0), b.y + (b.horiz ? 0 : i)]);
    return out;
  }
  function occupied(x, y, except) {
    return blocks.some((b, i) => i !== except && cells(b).some(([cx, cy]) => cx === x && cy === y));
  }
  function draw() {
    E.bg('#292524');
    E.text("BLOCK'D", 6, 6, '#f5f5f4', 14);
    E.text('Moves ' + moves, 108, 8, '#facc15', 11);
    E.rect(14, 30, 132, 132, '#44403c');
    E.rect(146, 74, 12, 22, '#22c55e');
    E.text('>', 152, 79, '#052e16', 13, 'center');
    blocks.forEach((b, i) => {
      const x = 16 + b.x * 22, y = 32 + b.y * 22;
      const w = b.horiz ? b.len * 22 - 3 : 19, h = b.horiz ? 19 : b.len * 22 - 3;
      E.rect(x, y, w, h, b.red ? '#dc2626' : ['#38bdf8', '#a78bfa', '#34d399', '#f59e0b'][i % 4]);
      if (i === sel) { E.c.strokeStyle = '#fff'; E.c.lineWidth = 3; E.c.strokeRect(x - 1, y - 1, w + 2, h + 2); }
    });
    E.text('Red block out the green exit', 18, 172, '#d6d3d1', 10);
  }
  draw();
  E.onKey((k) => {
    if (k === 'action') { sel = (sel + 1) % blocks.length; E.beep(700, 0.05); draw(); return; }
    const b = blocks[sel];
    const dirs = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
    if (!dirs[k]) return;
    const [dx, dy] = dirs[k];
    if ((b.horiz && dy) || (!b.horiz && dx)) { E.status('That block only slides ' + (b.horiz ? 'sideways.' : 'up and down.')); return; }
    const nx = b.x + dx, ny = b.y + dy;
    const test = { ...b, x: nx, y: ny };
    const inside = cells(test).every(([x, y]) => x >= 0 && x < 6 && y >= 0 && y < 6);
    const blocked = cells(test).some(([x, y]) => occupied(x, y, sel));
    if (b.red && dx === 1 && nx + b.len > 6) {
      moves++; draw();
      E.end(Math.max(150, 900 - moves * 22), 'Red block escaped in ' + moves + ' moves.');
      return;
    }
    if (inside && !blocked) { b.x = nx; b.y = ny; moves++; E.beep(820, 0.05);
      E.setScore(Math.max(0, 700 - moves * 15)); }
    else E.beep(240, 0.09);
    draw();
  });
  E.onClick((x, y) => {
    const gx = Math.floor((x - 16) / 22), gy = Math.floor((y - 32) / 22);
    const i = blocks.findIndex((b) => cells(b).some(([cx, cy]) => cx === gx && cy === gy));
    if (i >= 0) { sel = i; draw(); }
  });
});

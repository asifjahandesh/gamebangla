'use strict';
/* Series 40 colour era recreations - original code and pixel art. */

/* Shared platformer. opts: tales (shape change), race (run/swim), color */
ENG.platformer = function (E, o) {
  o = o || {};
  const levels = [
    { w: 900, plats: [[0, 168, 220], [260, 140, 110], [410, 112, 110], [560, 140, 120], [720, 168, 180]],
      hoops: [[300, 104], [455, 76], [610, 104]], spikes: [[500, 156]], water: [] },
    { w: 1050, plats: [[0, 168, 180], [220, 128, 90], [350, 92, 90], [480, 128, 90], [610, 92, 90], [740, 140, 110], [890, 168, 160]],
      hoops: [[260, 92], [520, 92], [655, 56], [790, 104]], spikes: [[430, 156], [700, 156]], water: [[180, 176, 700]] },
    { w: 900, plats: [[0, 168, 160], [200, 120, 80], [320, 84, 80], [440, 120, 80], [560, 84, 80], [680, 132, 90], [800, 168, 100]],
      hoops: [[235, 84], [475, 84], [595, 48]], spikes: [[380, 156], [640, 156]], water: [] }
  ];
  let level = 0, score = 0, lives = 3, shape = 0;
  let p, cam, hoops, doneHoops;
  function setup() {
    const L = levels[level];
    p = { x: 24, y: 140, vx: 0, vy: 0, ground: false };
    cam = 0; hoops = L.hoops.map((h) => ({ x: h[0], y: h[1], got: false }));
    doneHoops = 0;
    E.status(o.tales ? 'OK changes shape: ball, heavy, floaty. Get hoops, reach flag.'
      : o.race ? 'Run and jump. Water slows you. Reach the flag fast.'
      : 'Arrows roll, up jumps. Through every hoop, then exit.');
  }
  setup();
  const started = Date.now();
  E.onKey((k) => {
    if (o.tales && k === 'action') { shape = (shape + 1) % 3; E.beep(700 + shape * 160, 0.08);
      E.status('Shape: ' + ['ball', 'heavy stone', 'floaty bubble'][shape]); }
  });
  E.loop((dt) => {
    const L = levels[level];
    const speed = o.race ? 118 : 96;
    if (E.keys.has('left')) p.vx = -speed;
    else if (E.keys.has('right')) p.vx = speed;
    else p.vx *= 0.8;
    const inWater = o.race && L.water.some((w) => p.x > w[0] && p.x < w[0] + w[2] && p.y > 158);
    if (inWater) p.vx *= 0.55;
    if ((E.keys.has('up') || (!o.tales && E.keys.has('action'))) && p.ground) {
      p.vy = shape === 1 && o.tales ? -215 : shape === 2 && o.tales ? -300 : -268;
      p.ground = false; E.beep(840, 0.07);
    }
    p.vy += (shape === 2 && o.tales ? 430 : 720) * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.x = E.clamp(p.x, 10, L.w - 12);
    p.ground = false;
    L.plats.forEach((pl) => {
      if (p.x > pl[0] - 8 && p.x < pl[0] + pl[2] + 8 && p.vy >= 0 &&
          p.y + 10 >= pl[1] && p.y + 10 <= pl[1] + 16) {
        p.y = pl[1] - 10; p.vy = 0; p.ground = true;
      }
    });
    hoops.forEach((h) => {
      if (!h.got && Math.hypot(p.x - h.x, p.y - h.y) < 17) {
        h.got = true; doneHoops++; score += 100; E.setScore(score); E.beep(1350, 0.12);
        E.status('Hoop ' + doneHoops + ' of ' + hoops.length + '.');
      }
    });
    const hurt = L.spikes.some((s) => Math.abs(p.x - s[0]) < 14 && p.y > s[1] - 16) || p.y > 205;
    if (hurt) {
      if (shape === 1 && o.tales && p.y <= 205) { /* heavy crushes spikes */ }
      else {
        lives--; E.beep(200, 0.25);
        if (lives <= 0) { E.end(score, 'Out of lives on level ' + (level + 1) + '.'); return; }
        p = { x: 24, y: 140, vx: 0, vy: 0, ground: false };
        E.status('Ouch. ' + lives + ' lives left.');
      }
    }
    if (p.x > L.w - 34) {
      if (doneHoops < hoops.length && !o.race) { p.x = L.w - 34; E.status('Get every hoop first.'); }
      else {
        score += 200; level++;
        if (level >= levels.length) {
          const secs = Math.round((Date.now() - started) / 1000);
          E.end(score + Math.max(0, 300 - secs * 2), 'All levels complete.');
          return;
        }
        setup(); E.status('Level ' + (level + 1) + '.');
      }
    }
    cam = E.clamp(p.x - 70, 0, Math.max(0, L.w - 160));
    E.bg(o.race ? '#bae6fd' : '#1e3a5f');
    E.circle(138, 30, 13, '#facc15');
    E.text('LV ' + (level + 1) + '  HOOPS ' + doneHoops + '/' + hoops.length, 4, 4, o.race ? '#0c4a6e' : '#e2e8f0', 10);
    E.text('HP ' + lives, 128, 4, o.race ? '#0c4a6e' : '#e2e8f0', 10);
    L.water.forEach((w) => E.rect(w[0] - cam, w[1], w[2], 16, '#0284c7'));
    L.plats.forEach((pl) => { E.rect(pl[0] - cam, pl[1], pl[2], 10, '#65a30d'); E.rect(pl[0] - cam, pl[1] + 10, pl[2], 14, '#854d0e'); });
    L.spikes.forEach((s) => { for (let x = -12; x < 14; x += 8) {
      E.c.fillStyle = '#e2e8f0'; E.c.beginPath();
      E.c.moveTo(s[0] + x - cam, 168); E.c.lineTo(s[0] + x + 4 - cam, 152); E.c.lineTo(s[0] + x + 8 - cam, 168); E.c.fill(); } });
    hoops.forEach((h) => {
      E.c.strokeStyle = h.got ? 'rgba(250,204,21,.3)' : '#facc15'; E.c.lineWidth = 4;
      E.c.beginPath(); E.c.arc(h.x - cam, h.y, 13, 0, 7); E.c.stroke();
    });
    E.rect(L.w - 30 - cam, 116, 4, 52, '#f8fafc');
    E.c.fillStyle = '#22c55e'; E.c.beginPath();
    E.c.moveTo(L.w - 26 - cam, 116); E.c.lineTo(L.w - 6 - cam, 124); E.c.lineTo(L.w - 26 - cam, 132); E.c.fill();
    const px = p.x - cam;
    if (o.race) {
      E.circle(px, p.y - 12, 7, '#fbbf24');
      E.rect(px - 5, p.y - 6, 10, 13, '#2563eb');
      E.rect(px - 6, p.y + 7, 5, 8, '#1e3a8a'); E.rect(px + 2, p.y + 7, 5, 8, '#1e3a8a');
    } else {
      E.circle(px, p.y, 10, shape === 1 && o.tales ? '#78716c' : shape === 2 && o.tales ? '#7dd3fc' : '#ef4444');
      E.circle(px - 3, p.y - 3, 3, 'rgba(255,255,255,.75)');
    }
  });
};
register('bounce', (E) => ENG.platformer(E, {}));
register('adventure-race', (E) => ENG.platformer(E, { race: true }));

/* Triple Pop match-3 */
register('triple-pop', (E) => {
  const N = 6, CS = 24, OX = 8, OY = 34;
  const cols = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#a78bfa'];
  let board = [], sel = null, cx = 0, cy = 0, score = 0, time = 75, busy = false;
  function randomBoard() {
    board = Array.from({ length: N }, () => Array.from({ length: N }, () => E.randi(0, 4)));
    resolve(true);
  }
  function matches() {
    const hit = new Set();
    for (let y = 0; y < N; y++) for (let x = 0; x < N - 2; x++)
      if (board[y][x] === board[y][x + 1] && board[y][x] === board[y][x + 2])
        [0, 1, 2].forEach((i) => hit.add((x + i) + ',' + y));
    for (let x = 0; x < N; x++) for (let y = 0; y < N - 2; y++)
      if (board[y][x] === board[y + 1][x] && board[y][x] === board[y + 2][x])
        [0, 1, 2].forEach((i) => hit.add(x + ',' + (y + i)));
    return hit;
  }
  function resolve(silent) {
    let hit = matches(), chain = 0;
    while (hit.size) {
      chain++;
      if (!silent) { score += hit.size * 20 * chain; E.setScore(score); E.beep(900 + chain * 120, 0.08); }
      hit.forEach((key) => { const [x, y] = key.split(',').map(Number); board[y][x] = -1; });
      for (let x = 0; x < N; x++) {
        const col = [];
        for (let y = N - 1; y >= 0; y--) if (board[y][x] >= 0) col.push(board[y][x]);
        for (let y = N - 1; y >= 0; y--) board[y][x] = col.length ? col.shift() : E.randi(0, 4);
      }
      hit = matches();
    }
  }
  randomBoard();
  E.status('OK selects a gem, arrow swaps it. Match 3 to pop.');
  function draw() {
    E.bg('#3b0764');
    E.text('TRIPLE POP', 6, 6, '#f5d0fe', 13);
    E.text(Math.ceil(time) + 's', 126, 8, '#facc15', 12);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const px = OX + x * CS, py = OY + y * CS;
      E.rect(px, py, CS - 2, CS - 2, 'rgba(255,255,255,.1)');
      E.circle(px + 11, py + 11, 9, cols[board[y][x]]);
      E.circle(px + 8, py + 8, 3, 'rgba(255,255,255,.7)');
      if (sel && sel.x === x && sel.y === y) { E.c.strokeStyle = '#fff'; E.c.lineWidth = 3; E.c.strokeRect(px - 1, py - 1, CS, CS); }
      if (cx === x && cy === y) { E.c.strokeStyle = '#facc15'; E.c.lineWidth = 2; E.c.strokeRect(px + 1, py + 1, CS - 4, CS - 4); }
    }
  }
  draw();
  E.loop((dt) => {
    time -= dt;
    if (time <= 0) { E.end(score, 'Time up. Gems popped for ' + score + ' points.'); return; }
    draw();
  });
  function swap(a, b) {
    const tmp = board[a.y][a.x]; board[a.y][a.x] = board[b.y][b.x]; board[b.y][b.x] = tmp;
    if (!matches().size) {
      const t2 = board[a.y][a.x]; board[a.y][a.x] = board[b.y][b.x]; board[b.y][b.x] = t2;
      E.status('No match. Swap undone.'); E.beep(240, 0.1);
    } else resolve(false);
    sel = null; draw();
  }
  E.onKey((k) => {
    const dirs = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
    if (k === 'action') { sel = sel && sel.x === cx && sel.y === cy ? null : { x: cx, y: cy }; E.beep(760, 0.05); }
    else if (dirs[k]) {
      const nx = E.clamp(cx + dirs[k][0], 0, N - 1), ny = E.clamp(cy + dirs[k][1], 0, N - 1);
      if (sel && (nx !== cx || ny !== cy)) { const from = sel; cx = nx; cy = ny; swap(from, { x: nx, y: ny }); return; }
      cx = nx; cy = ny;
    }
    draw();
  });
  E.onClick((x, y) => {
    const gx = Math.floor((x - OX) / CS), gy = Math.floor((y - OY) / CS);
    if (gx < 0 || gy < 0 || gx >= N || gy >= N) return;
    if (sel && Math.abs(sel.x - gx) + Math.abs(sel.y - gy) === 1) { cx = gx; cy = gy; swap(sel, { x: gx, y: gy }); }
    else { cx = gx; cy = gy; sel = { x: gx, y: gy }; draw(); }
  });
});

register('beach-rally', (E) => ENG.racer(E, { color: true, beach: true, time: 45, hint: 'Beach rally. Steer 4/6, OK boosts, grab flags.' }));
register('beach-rally-ii', (E) => ENG.racer(E, { color: true, beach: true, curve: true, time: 50, hint: 'Winding beach track. Watch the curves.' }));
register('street-racer', (E) => ENG.racer(E, { night: true, curve: true, time: 45, hint: 'Night streets. Dodge traffic, OK boosts.' }));

/* Bowling */
register('bowling', (E) => {
  let frame = 1, total = 0, phase = 'aim', aim = 80, power = 0, charging = false;
  let ball = null, pins = [], msg = '';
  function setupPins() {
    pins = [];
    const rows = [[80, 44], [70, 56], [90, 56], [60, 68], [80, 68], [100, 68], [50, 80], [70, 80], [90, 80], [110, 80]];
    rows.forEach((r) => pins.push({ x: r[0], y: r[1], down: false }));
  }
  setupPins();
  E.status('Arrows aim, hold OK for power, release to bowl.');
  E.onKey((k) => {
    if (phase === 'aim' && k === 'action') { charging = true; power = 0; }
  });
  E.onRelease((k) => {
    if (k === 'action' && charging && phase === 'aim') {
      charging = false; phase = 'roll';
      ball = { x: aim, y: 176, vx: (aim - 80) * 0.14, vy: -(120 + power * 1.7) };
      E.beep(700, 0.08);
    }
  });
  E.loop((dt) => {
    if (phase === 'aim') {
      if (E.keys.has('left')) aim = Math.max(36, aim - 55 * dt);
      if (E.keys.has('right')) aim = Math.min(124, aim + 55 * dt);
      if (charging) power = Math.min(100, power + dt * 85);
    }
    if (phase === 'roll' && ball) {
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      pins.forEach((p) => {
        if (!p.down && Math.hypot(ball.x - p.x, ball.y - p.y) < 13) {
          p.down = true; E.beep(1050, 0.06);
          // neighbours may topple
          pins.forEach((q) => { if (!q.down && Math.hypot(q.x - p.x, q.y - p.y) < 24 && Math.random() < 0.55) q.down = true; });
        }
      });
      if (ball.y < 30) {
        const down = pins.filter((p) => p.down).length;
        total += down * 10 + (down === 10 ? 50 : 0);
        E.setScore(total);
        msg = down === 10 ? 'STRIKE.' : down + ' pins down.';
        phase = 'pause';
        E.later(1100, () => {
          frame++;
          if (frame > 10) E.end(total, 'Ten frames complete.');
          else { setupPins(); phase = 'aim'; ball = null; msg = ''; }
        });
      }
    }
    E.bg('#451a03');
    E.rect(30, 18, 100, 168, '#d6a35c');
    for (let x = 42; x < 130; x += 12) E.rect(x, 18, 2, 168, 'rgba(120,72,20,.35)');
    E.text('FRAME ' + Math.min(10, frame) + '/10', 4, 4, '#fde68a', 11);
    E.text('SCORE ' + total, 96, 4, '#fde68a', 11);
    pins.forEach((p) => {
      if (p.down) { E.rect(p.x - 7, p.y - 2, 14, 4, '#e7e5e4'); }
      else { E.circle(p.x, p.y, 6, '#f8fafc'); E.rect(p.x - 4, p.y - 3, 8, 3, '#dc2626'); }
    });
    if (phase === 'aim') {
      E.c.strokeStyle = '#dc2626'; E.c.setLineDash([4, 5]); E.c.lineWidth = 2;
      E.c.beginPath(); E.c.moveTo(aim, 168); E.c.lineTo(aim + (aim - 80) * 0.14, 40); E.c.stroke();
      E.c.setLineDash([]);
      E.circle(aim, 172, 9, '#1e293b');
      if (charging) { E.rect(30, 186, 100, 5, '#78350f'); E.rect(30, 186, power, 5, '#dc2626'); }
    }
    if (ball && phase === 'roll') E.circle(ball.x, ball.y, 9, '#1e293b');
    if (msg) E.text(msg, 80, 118, '#fff', 15, 'center');
  });
});

/* Golf mini golf */
register('golf', (E) => {
  const holes = [
    { tee: { x: 30, y: 164 }, hole: { x: 126, y: 44 }, walls: [[70, 80, 8, 70]] },
    { tee: { x: 26, y: 44 }, hole: { x: 132, y: 160 }, walls: [[40, 96, 80, 8], [96, 40, 8, 56]] },
    { tee: { x: 80, y: 170 }, hole: { x: 80, y: 36 }, walls: [[20, 92, 52, 8], [88, 92, 52, 8], [66, 58, 28, 8]] }
  ];
  let hi = 0, ball, angle = -Math.PI / 2, power = 0, charging = false, strokes = 0, totalStrokes = 0;
  function setup() { ball = { x: holes[hi].tee.x, y: holes[hi].tee.y, vx: 0, vy: 0 }; strokes = 0; }
  setup();
  E.status('Arrows aim, hold OK for power. Fewest strokes wins.');
  E.onKey((k) => { if (k === 'action' && !ball.vx && !ball.vy) { charging = true; power = 0; } });
  E.onRelease((k) => {
    if (k === 'action' && charging) {
      charging = false; strokes++; totalStrokes++;
      ball.vx = Math.cos(angle) * (40 + power * 2.6);
      ball.vy = Math.sin(angle) * (40 + power * 2.6);
      E.beep(820, 0.07);
    }
  });
  E.loop((dt) => {
    if (!ball.vx && !ball.vy) {
      if (E.keys.has('left')) angle -= 1.7 * dt;
      if (E.keys.has('right')) angle += 1.7 * dt;
      if (charging) power = Math.min(100, power + dt * 80);
    }
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    ball.vx *= Math.pow(0.16, dt); ball.vy *= Math.pow(0.16, dt);
    if (Math.abs(ball.vx) < 4) ball.vx = 0;
    if (Math.abs(ball.vy) < 4) ball.vy = 0;
    if (ball.x < 14) { ball.x = 14; ball.vx = Math.abs(ball.vx) * 0.8; }
    if (ball.x > 146) { ball.x = 146; ball.vx = -Math.abs(ball.vx) * 0.8; }
    if (ball.y < 26) { ball.y = 26; ball.vy = Math.abs(ball.vy) * 0.8; }
    if (ball.y > 182) { ball.y = 182; ball.vy = -Math.abs(ball.vy) * 0.8; }
    holes[hi].walls.forEach((w) => {
      if (ball.x > w[0] - 5 && ball.x < w[0] + w[2] + 5 && ball.y > w[1] - 5 && ball.y < w[1] + w[3] + 5) {
        if (w[2] > w[3]) ball.vy *= -0.8; else ball.vx *= -0.8;
        ball.x += ball.vx * dt * 2; ball.y += ball.vy * dt * 2;
      }
    });
    const hole = holes[hi].hole;
    if (Math.hypot(ball.x - hole.x, ball.y - hole.y) < 8 && Math.hypot(ball.vx, ball.vy) < 130) {
      E.beep(1400, 0.18);
      const pts = Math.max(50, 400 - strokes * 60);
      E.setScore(E.score + pts);
      hi++;
      if (hi >= holes.length) { E.end(E.score, 'Round complete in ' + totalStrokes + ' strokes.'); return; }
      setup(); E.status('Hole ' + (hi + 1) + ' of 3.');
    }
    E.bg('#15803d');
    E.rect(8, 18, 144, 170, '#22c55e');
    E.text('HOLE ' + (hi + 1) + '/3', 6, 4, '#f0fdf4', 11);
    E.text('Strokes ' + totalStrokes, 96, 4, '#f0fdf4', 11);
    holes[hi].walls.forEach((w) => E.rect(w[0], w[1], w[2], w[3], '#854d0e'));
    E.circle(hole.x, hole.y, 7, '#052e16');
    E.rect(hole.x, hole.y - 26, 2, 26, '#f8fafc');
    E.c.fillStyle = '#dc2626'; E.c.beginPath();
    E.c.moveTo(hole.x + 2, hole.y - 26); E.c.lineTo(hole.x + 16, hole.y - 21); E.c.lineTo(hole.x + 2, hole.y - 16); E.c.fill();
    if (!ball.vx && !ball.vy) {
      E.c.strokeStyle = '#fff'; E.c.setLineDash([3, 4]); E.c.lineWidth = 2;
      E.c.beginPath(); E.c.moveTo(ball.x, ball.y);
      E.c.lineTo(ball.x + Math.cos(angle) * 42, ball.y + Math.sin(angle) * 42); E.c.stroke();
      E.c.setLineDash([]);
      if (charging) { E.rect(30, 186, 100, 5, 'rgba(255,255,255,.3)'); E.rect(30, 186, power, 5, '#facc15'); }
    }
    E.circle(ball.x, ball.y, 5, '#fff');
  });
});

/* Puzzle Chess - knight captures */
register('puzzle-chess', (E) => {
  let knight = { x: 0, y: 7 }, pawns = [], moves = 0, cx = 0, cy = 7, captured = 0;
  const spots = [[2, 6], [4, 5], [6, 4], [5, 2], [3, 1], [6, 0]];
  pawns = spots.map((s) => ({ x: s[0], y: s[1], taken: false }));
  E.status('Arrows move cursor, OK jumps the knight. Capture all pawns.');
  function legal(x, y) {
    const dx = Math.abs(x - knight.x), dy = Math.abs(y - knight.y);
    return (dx === 1 && dy === 2) || (dx === 2 && dy === 1);
  }
  function draw() {
    E.bg('#292524');
    E.text('PUZZLE CHESS', 6, 5, '#f5f5f4', 12);
    E.text('Moves ' + moves, 108, 7, '#facc15', 10);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const px = 16 + x * 16, py = 28 + y * 19;
      E.rect(px, py, 15, 18, (x + y) % 2 ? '#a16207' : '#fef3c7');
      if (legal(x, y)) E.circle(px + 7, py + 9, 3, '#22c55e');
      if (cx === x && cy === y) { E.c.strokeStyle = '#dc2626'; E.c.lineWidth = 2; E.c.strokeRect(px, py, 15, 18); }
    }
    pawns.forEach((p) => { if (!p.taken) E.text('P', 16 + p.x * 16 + 7, 28 + p.y * 19 + 3, '#111827', 13, 'center'); });
    E.text('N', 16 + knight.x * 16 + 7, 28 + knight.y * 19 + 2, '#2563eb', 15, 'center');
    E.text('Captured ' + captured + '/6', 48, 184, '#f5f5f4', 10);
  }
  draw();
  E.onKey((k) => {
    if (k === 'left') cx = Math.max(0, cx - 1);
    else if (k === 'right') cx = Math.min(7, cx + 1);
    else if (k === 'up') cy = Math.max(0, cy - 1);
    else if (k === 'down') cy = Math.min(7, cy + 1);
    else if (k === 'action') {
      if (!legal(cx, cy)) { E.status('Knight moves in an L shape. Green dots are legal.'); E.beep(240, 0.1); }
      else {
        knight = { x: cx, y: cy }; moves++; E.beep(760, 0.06);
        const p = pawns.find((q) => !q.taken && q.x === cx && q.y === cy);
        if (p) { p.taken = true; captured++; E.beep(1300, 0.12); }
        E.setScore(Math.max(0, captured * 120 - moves * 8));
        if (captured >= 6) { draw(); E.end(Math.max(120, 900 - moves * 25), 'All pawns captured in ' + moves + ' moves.'); return; }
        if (moves >= 24) { draw(); E.end(captured * 80, 'Out of moves. Captured ' + captured + ' pawns.'); return; }
      }
    }
    draw();
  });
  E.onClick((x, y) => {
    const gx = Math.floor((x - 16) / 16), gy = Math.floor((y - 28) / 19);
    if (gx >= 0 && gx < 8 && gy >= 0 && gy < 8) { cx = gx; cy = gy; draw(); }
  });
});

/* Phantom Spider - climb the web */
register('phantom-spider', (E) => {
  let spider = { x: 80, y: 168 }, flies = [], phantom = { x: 20, y: 40, ph: 0 };
  let score = 0, lives = 3, t = 0, spawn = 0, inv = 0;
  E.status('Climb with arrows, catch flies, dodge the phantom spider.');
  E.loop((dt) => {
    t += dt; spawn -= dt; inv = Math.max(0, inv - dt);
    if (E.keys.has('left')) spider.x -= 92 * dt;
    if (E.keys.has('right')) spider.x += 92 * dt;
    if (E.keys.has('up')) spider.y -= 92 * dt;
    if (E.keys.has('down')) spider.y += 92 * dt;
    spider.x = E.clamp(spider.x, 12, 148); spider.y = E.clamp(spider.y, 28, 182);
    if (spawn <= 0) { spawn = 1.15; flies.push({ x: E.rand(16, 144), y: E.rand(34, 150), ph: E.rand(0, 6) }); }
    phantom.ph += dt;
    phantom.x += Math.sign(spider.x - phantom.x) * (26 + t * 0.55) * dt;
    phantom.y += Math.sign(spider.y - phantom.y) * (26 + t * 0.55) * dt;
    if (inv <= 0 && Math.hypot(phantom.x - spider.x, phantom.y - spider.y) < 17) {
      lives--; inv = 1.8; E.beep(196, 0.25);
      spider = { x: 80, y: 168 };
      if (lives <= 0) { E.end(score, 'The phantom caught you.'); return; }
      E.status('Caught. ' + lives + ' lives left.');
    }
    flies = flies.filter((f) => {
      f.ph += dt * 6; f.x += Math.sin(f.ph) * 18 * dt; f.y += Math.cos(f.ph * 0.8) * 10 * dt;
      if (Math.hypot(f.x - spider.x, f.y - spider.y) < 15) {
        score += 40; E.setScore(score); E.beep(1250, 0.08);
        if (score >= 800) E.end(score, 'Web master. 20 flies caught.');
        return false;
      }
      return true;
    });
    E.bg('#111827');
    E.c.strokeStyle = 'rgba(226,232,240,.28)'; E.c.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      E.c.beginPath(); E.c.moveTo(80, 104); E.c.lineTo(80 + Math.cos(a) * 95, 104 + Math.sin(a) * 95); E.c.stroke();
    }
    [24, 48, 72, 92].forEach((r) => { E.c.beginPath(); E.c.arc(80, 104, r, 0, 7); E.c.stroke(); });
    E.text('SCORE ' + score, 4, 4, '#e2e8f0', 10);
    E.text('HP ' + lives, 128, 4, '#e2e8f0', 10);
    flies.forEach((f) => { E.circle(f.x, f.y, 4, '#facc15'); E.circle(f.x - 5, f.y - 4, 3, 'rgba(255,255,255,.7)'); E.circle(f.x + 5, f.y - 4, 3, 'rgba(255,255,255,.7)'); });
    function drawSpider(x, y, color, ghost) {
      E.c.strokeStyle = color; E.c.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        E.c.beginPath(); E.c.moveTo(x, y); E.c.lineTo(x - 13, y - 8 + i * 5); E.c.stroke();
        E.c.beginPath(); E.c.moveTo(x, y); E.c.lineTo(x + 13, y - 8 + i * 5); E.c.stroke();
      }
      E.circle(x, y, ghost ? 9 : 7, color);
      E.circle(x - 3, y - 2, 1.8, '#111827'); E.circle(x + 3, y - 2, 1.8, '#111827');
    }
    drawSpider(phantom.x, phantom.y, 'rgba(167,139,250,.85)', true);
    if (inv <= 0 || Math.floor(inv * 9) % 2 === 0) drawSpider(spider.x, spider.y, '#f8fafc', false);
  });
});

register('club-pinball', (E) => ENG.pinball(E, { color: true, targets: true }));

/* Solitaire simplified Klondike */
register('solitaire', (E) => {
  const suits = ['S', 'H', 'D', 'C'];
  let deck = [], cols = [], waste = [], found = [0, 0, 0, 0], sel = null, moves = 0, score = 0;
  function newDeck() {
    deck = [];
    suits.forEach((s, si) => { for (let r = 1; r <= 13; r++) deck.push({ r, s: si, red: si === 1 || si === 2, up: false }); });
    deck.sort(() => Math.random() - 0.5);
    cols = Array.from({ length: 7 }, (_, i) => {
      const col = deck.splice(0, i + 1);
      col[col.length - 1].up = true;
      return col;
    });
  }
  newDeck();
  const rankTxt = (r) => r === 1 ? 'A' : r === 11 ? 'J' : r === 12 ? 'Q' : r === 13 ? 'K' : String(r);
  E.status('Tap stock to draw. Tap a card, then tap where it goes.');
  function canStack(card, target) {
    if (!target) return card.r === 13;
    return target.up && card.red !== target.red && card.r === target.r - 1;
  }
  function tryFoundation(card) {
    if (card.r === found[card.s] + 1) { found[card.s]++; score += 60; E.setScore(score); return true; }
    return false;
  }
  function draw() {
    E.bg('#14532d');
    E.text('SOLITAIRE', 6, 5, '#f0fdf4', 12);
    E.text('Moves ' + moves, 108, 7, '#bbf7d0', 10);
    // stock + waste
    E.rect(6, 24, 20, 28, deck.length ? '#2563eb' : 'rgba(255,255,255,.15)');
    E.text(deck.length ? '##' : '-', 16, 32, '#fff', 10, 'center');
    if (waste.length) card(waste[waste.length - 1], 32, 24, sel && sel.from === 'waste');
    else E.rect(32, 24, 20, 28, 'rgba(255,255,255,.12)');
    found.forEach((f, i) => {
      const x = 72 + i * 22;
      E.rect(x, 24, 20, 28, 'rgba(255,255,255,.14)');
      E.text(f ? rankTxt(f) + suits[i] : suits[i], x + 10, 32, i === 1 || i === 2 ? '#fca5a5' : '#e2e8f0', 10, 'center');
    });
    cols.forEach((col, ci) => {
      const x = 4 + ci * 22;
      if (!col.length) E.rect(x, 62, 20, 28, 'rgba(255,255,255,.12)');
      col.forEach((c, ri) => card(c, x, 62 + ri * 13, sel && sel.from === ci && sel.idx === ri));
    });
    E.text('Foundations top right', 34, 180, '#bbf7d0', 9);
  }
  function card(c, x, y, selected) {
    E.rect(x, y, 20, 28, c.up ? '#f8fafc' : '#2563eb');
    if (selected) { E.c.strokeStyle = '#facc15'; E.c.lineWidth = 3; E.c.strokeRect(x - 1, y - 1, 22, 30); }
    if (c.up) E.text(rankTxt(c.r) + suits[c.s], x + 10, y + 3, c.red ? '#dc2626' : '#111827', 9, 'center');
  }
  draw();
  function selectedCards() {
    if (!sel) return null;
    if (sel.from === 'waste') return waste.length ? [waste[waste.length - 1]] : null;
    return cols[sel.from].slice(sel.idx);
  }
  function removeSelected() {
    if (sel.from === 'waste') waste.pop();
    else {
      cols[sel.from].splice(sel.idx);
      const col = cols[sel.from];
      if (col.length && !col[col.length - 1].up) { col[col.length - 1].up = true; score += 15; E.setScore(score); }
    }
    sel = null;
  }
  function checkWin() {
    if (found.every((f) => f === 13)) E.end(score + 500, 'Solitaire complete. Every card home.');
    else if (!deck.length && !waste.length && cols.every((c) => !c.length)) E.end(score, 'All cards placed.');
  }
  E.onClick((x, y) => {
    moves++;
    if (x < 28 && y >= 24 && y < 54) {
      if (deck.length) { const c = deck.pop(); c.up = true; waste.push(c); }
      else { deck = waste.reverse().map((c) => ({ ...c, up: false })); waste = []; }
      sel = null; E.beep(700, 0.05); draw(); return;
    }
    if (y >= 24 && y < 54 && x >= 70) {
      const cards = selectedCards();
      if (cards && cards.length === 1 && tryFoundation(cards[0])) { removeSelected(); E.beep(1300, 0.1); }
      draw(); checkWin(); return;
    }
    if (x >= 32 && x < 54 && y >= 24 && y < 54) {
      if (waste.length) {
        const c = waste[waste.length - 1];
        if (sel && sel.from === 'waste' && tryFoundation(c)) { removeSelected(); E.beep(1300, 0.1); }
        else sel = { from: 'waste' };
      }
      draw(); checkWin(); return;
    }
    const ci = Math.floor((x - 4) / 22);
    if (ci < 0 || ci > 6 || y < 58) return;
    const col = cols[ci];
    const ri = col.length ? Math.min(col.length - 1, Math.floor((y - 62) / 13)) : -1;
    if (sel) {
      const cards = selectedCards();
      const target = col.length ? col[col.length - 1] : null;
      if (cards && sel.from !== ci && canStack(cards[0], target)) {
        removeSelected();
        cols[ci].push(...cards);
        score += 10; E.setScore(score); E.beep(950, 0.07);
        draw(); checkWin(); return;
      }
      if (cards && cards.length === 1 && sel.from === ci && tryFoundation(cards[0])) {
        removeSelected(); E.beep(1300, 0.1); draw(); checkWin(); return;
      }
    }
    if (ri >= 0 && col[ri].up) sel = { from: ci, idx: ri };
    else sel = null;
    draw();
  });
  E.onKey((k) => {
    if (k === 'action') {
      // auto-move helper: send any possible card to foundation, else draw
      let moved = false;
      cols.forEach((col, ci) => {
        if (moved || !col.length) return;
        const c = col[col.length - 1];
        if (c.up && tryFoundation(c)) {
          col.pop();
          if (col.length && !col[col.length - 1].up) col[col.length - 1].up = true;
          moved = true;
        }
      });
      if (!moved && waste.length && tryFoundation(waste[waste.length - 1])) { waste.pop(); moved = true; }
      if (!moved) {
        if (deck.length) { const c = deck.pop(); c.up = true; waste.push(c); }
        else if (waste.length) { deck = waste.reverse().map((c) => ({ ...c, up: false })); waste = []; }
        else E.end(score, 'No moves left. Foundations: ' + found.reduce((s, v) => s + v, 0) + ' cards home.');
      }
      moves++; E.beep(800, 0.06); draw(); checkWin();
    }
  });
});

/* Backgammon simplified race */
register('backgammon', (E) => {
  // 12 points each side simplified: positions 0..23, player moves 23->0 home off, phone opposite
  let mine = [0, 0, 0, 0, 0, 5, 0, 3, 0, 0, 0, 0, 5, 0, 0, 0, 3, 0, 5, 0, 0, 0, 0, 2];
  let theirs = mine.slice().reverse();
  let dice = [], sel = -1, busy = false, offMine = 0, offTheirs = 0;
  E.status('OK rolls. Tap your point, then it moves by a die.');
  function draw() {
    E.bg('#451a03');
    E.text('BACKGAMMON', 6, 5, '#fde68a', 12);
    E.text('Off you ' + offMine + ' phone ' + offTheirs, 76, 7, '#fde68a', 9);
    for (let i = 0; i < 12; i++) {
      const x = 8 + i * 12.4;
      E.c.fillStyle = i % 2 ? '#92400e' : '#d6a35c';
      E.c.beginPath(); E.c.moveTo(x, 28); E.c.lineTo(x + 11, 28); E.c.lineTo(x + 5.5, 84); E.c.fill();
      E.c.beginPath(); E.c.moveTo(x, 164); E.c.lineTo(x + 11, 164); E.c.lineTo(x + 5.5, 108); E.c.fill();
      // top row points 12..23, bottom row 11..0
      stack(mine[12 + i], x + 5.5, 34, 1, '#f8fafc');
      stack(theirs[12 + i], x + 5.5, 34, 1, '#111827');
      stack(mine[11 - i], x + 5.5, 158, -1, '#f8fafc');
      stack(theirs[11 - i], x + 5.5, 158, -1, '#111827');
      if (sel === 12 + i || sel === 11 - i) { E.c.strokeStyle = '#facc15'; E.c.lineWidth = 2; E.c.strokeRect(x, 26, 11, 140); }
    }
    E.text(dice.length ? 'Dice: ' + dice.join('  ') : 'OK to roll', 52, 176, '#fff', 12);
  }
  function stack(n, x, y, dir, color) {
    for (let i = 0; i < Math.min(n, 5); i++) {
      E.circle(x, y + dir * i * 11, 5, color);
      if (i === 4 && n > 5) E.text(n, x, y + dir * i * 11 - 4, color === '#f8fafc' ? '#111' : '#fff', 8, 'center');
    }
  }
  draw();
  function legalMoves(board, foe, dirSign) {
    const out = [];
    dice.forEach((d, di) => {
      for (let i = 0; i < 24; i++) {
        if (!board[i]) continue;
        const to = i + dirSign * d;
        if (to < 0 || to > 23) { out.push({ from: i, to: -1, di }); continue; }
        if (foe[to] < 2) out.push({ from: i, to, di });
      }
    });
    return out;
  }
  function apply(board, foe, move, isMine) {
    board[move.from]--;
    if (move.to === -1) { if (isMine) offMine++; else offTheirs++; }
    else {
      if (foe[move.to] === 1) { foe[move.to] = 0; foe[isMine ? 23 : 0]++; }
      board[move.to]++;
    }
    dice.splice(move.di, 1);
  }
  function phoneTurn() {
    busy = true;
    E.later(600, () => {
      dice = [E.randi(1, 6), E.randi(1, 6)];
      if (dice[0] === dice[1]) dice = dice.concat(dice);
      let guard = 0;
      while (dice.length && guard++ < 6) {
        const moves = legalMoves(theirs, mine, 1);
        if (!moves.length) break;
        apply(theirs, mine, moves[E.randi(0, moves.length - 1)], false);
      }
      dice = []; busy = false;
      E.setScore(offMine * 60);
      draw();
      if (offTheirs >= 15) E.end(offMine * 60, 'Phone bore off first.');
      else E.status('Your roll. OK to throw dice.');
    });
  }
  E.onKey((k) => {
    if (k === 'action' && !busy && !dice.length) {
      dice = [E.randi(1, 6), E.randi(1, 6)];
      if (dice[0] === dice[1]) dice = dice.concat(dice);
      E.beep(700, 0.08); draw();
      if (!legalMoves(mine, theirs, -1).length) { dice = []; E.status('No legal move. Phone plays.'); phoneTurn(); }
    }
  });
  E.onClick((x, y) => {
    if (busy || !dice.length) return;
    const col = Math.floor((x - 8) / 12.4);
    if (col < 0 || col > 11) return;
    const point = y < 96 ? 12 + col : 11 - col;
    const moves = legalMoves(mine, theirs, -1).filter((m) => m.from === point);
    if (!moves.length) { E.status('No move from that point.'); return; }
    apply(mine, theirs, moves[0], true);
    E.beep(900, 0.07); E.setScore(offMine * 60); draw();
    if (offMine >= 15) { E.end(900, 'You bore off every checker.'); return; }
    if (!dice.length || !legalMoves(mine, theirs, -1).length) { dice = []; phoneTurn(); }
  });
});

/* Opposite reversi */
register('opposite', (E) => {
  const N = 8, CS = 18, OX = 8, OY = 30;
  let board = Array.from({ length: N }, () => Array(N).fill(0));
  board[3][3] = 2; board[4][4] = 2; board[3][4] = 1; board[4][3] = 1;
  let cx = 2, cy = 3, busy = false;
  E.status('You are white. Arrows + OK place. Flip the most discs.');
  function flips(x, y, who) {
    if (board[y][x]) return [];
    const out = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const line = [];
      let nx = x + dx, ny = y + dy;
      while (nx >= 0 && ny >= 0 && nx < N && ny < N && board[ny][nx] === 3 - who) {
        line.push([nx, ny]); nx += dx; ny += dy;
      }
      if (line.length && nx >= 0 && ny >= 0 && nx < N && ny < N && board[ny][nx] === who) out.push(...line);
    }
    return out;
  }
  function legal(who) {
    const out = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
      if (flips(x, y, who).length) out.push([x, y]);
    return out;
  }
  function counts() {
    let a = 0, b = 0;
    board.flat().forEach((v) => { if (v === 1) a++; if (v === 2) b++; });
    return [a, b];
  }
  function draw() {
    E.bg('#14532d');
    const [a, b] = counts();
    E.text('OPPOSITE', 6, 6, '#f0fdf4', 13);
    E.text('You ' + a + '  Phone ' + b, 82, 8, '#facc15', 11);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const px = OX + x * CS, py = OY + y * CS;
      E.rect(px, py, CS - 1, CS - 1, '#16a34a');
      if (board[y][x]) E.circle(px + 8.5, py + 8.5, 7, board[y][x] === 1 ? '#f8fafc' : '#111827');
      else if (!busy && flips(x, y, 1).length) E.circle(px + 8.5, py + 8.5, 2.4, 'rgba(255,255,255,.55)');
      if (cx === x && cy === y) { E.c.strokeStyle = '#facc15'; E.c.lineWidth = 2; E.c.strokeRect(px, py, CS - 1, CS - 1); }
    }
    E.setScore(a * 15);
  }
  function finish() {
    const [a, b] = counts();
    E.end(a * 15 + (a > b ? 200 : 0), (a > b ? 'You win ' : a === b ? 'Draw ' : 'Phone wins ') + a + '-' + b + '.');
  }
  function phone() {
    busy = true; draw();
    E.later(500, () => {
      const moves = legal(2);
      if (moves.length) {
        moves.sort((m1, m2) => flips(m2[0], m2[1], 2).length - flips(m1[0], m1[1], 2).length);
        const [x, y] = moves[0];
        flips(x, y, 2).forEach(([fx, fy]) => board[fy][fx] = 2);
        board[y][x] = 2; E.beep(520, 0.07);
      }
      busy = false;
      if (!legal(1).length && !legal(2).length) { draw(); finish(); return; }
      if (!legal(1).length) { E.status('No move for you. Phone again.'); phone(); return; }
      draw();
    });
  }
  draw();
  E.onKey((k) => {
    if (busy) return;
    if (k === 'left') cx = Math.max(0, cx - 1);
    else if (k === 'right') cx = Math.min(7, cx + 1);
    else if (k === 'up') cy = Math.max(0, cy - 1);
    else if (k === 'down') cy = Math.min(7, cy + 1);
    else if (k === 'action') {
      const f = flips(cx, cy, 1);
      if (!f.length) { E.status('That move flips nothing. Dots show legal moves.'); E.beep(240, 0.1); }
      else {
        f.forEach(([fx, fy]) => board[fy][fx] = 1);
        board[cy][cx] = 1; E.beep(950, 0.08); draw();
        if (!legal(2).length && !legal(1).length) { finish(); return; }
        phone(); return;
      }
    }
    draw();
  });
  E.onClick((x, y) => {
    const gx = Math.floor((x - OX) / CS), gy = Math.floor((y - OY) / CS);
    if (gx >= 0 && gx < 8 && gy >= 0 && gy < 8) { cx = gx; cy = gy; draw(); }
  });
});

/* Trail Biker hill climb */
register('trail-biker', (E) => {
  let bike = { x: 44, y: 80, vy: 0, angle: 0, va: 0 };
  let dist = 0, score = 0, coins = [];
  for (let i = 0; i < 14; i++) coins.push({ x: 140 + i * 95 + E.rand(-18, 18), taken: false });
  const groundY = (wx) => 138 + Math.sin(wx * 0.012) * 26 + Math.sin(wx * 0.031) * 10;
  E.status('OK accelerates, 4/6 lean. Do not land on your head.');
  E.loop((dt) => {
    const throttle = E.keys.has('action') ? 1 : 0.35;
    dist += (46 + throttle * 62) * dt;
    score = Math.round(dist / 4);
    E.setScore(score);
    const gy = groundY(dist + bike.x);
    if (E.keys.has('left')) bike.va -= 3.4 * dt;
    if (E.keys.has('right')) bike.va += 3.4 * dt;
    bike.vy += 520 * dt;
    bike.y += bike.vy * dt;
    bike.angle += bike.va * dt;
    bike.va *= 0.92;
    if (bike.y >= gy - 9) {
      const slope = Math.atan2(groundY(dist + bike.x + 12) - groundY(dist + bike.x - 12), 24);
      let diff = Math.abs(((bike.angle - slope) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
      if (diff > 1.85) { E.end(score, 'You flipped the bike at ' + Math.round(dist / 10) + 'm.'); return; }
      bike.y = gy - 9; bike.vy = 0;
      bike.angle += (slope - bike.angle) * dt * 9;
      bike.va = 0;
      if (throttle > 0.5 && slope < -0.32) bike.vy = -95;
    }
    coins.forEach((c) => {
      const sx = c.x - dist;
      if (!c.taken && Math.abs(sx - bike.x) < 17 && Math.abs(groundY(c.x) - 26 - bike.y) < 24) {
        c.taken = true; dist += 30; E.beep(1350, 0.09);
      }
    });
    if (dist > 1500) { E.end(score + 300, 'Trail complete.'); return; }
    E.bg('#7dd3fc');
    E.circle(134, 30, 14, '#facc15');
    E.text(Math.round(dist / 10) + 'm', 6, 5, '#0c4a6e', 13);
    E.c.fillStyle = '#65a30d';
    E.c.beginPath(); E.c.moveTo(0, 192);
    for (let x = 0; x <= 160; x += 8) E.c.lineTo(x, groundY(dist + x));
    E.c.lineTo(160, 192); E.c.closePath(); E.c.fill();
    coins.forEach((c) => { if (!c.taken) E.circle(c.x - dist, groundY(c.x) - 26, 6, '#facc15'); });
    E.c.save();
    E.c.translate(bike.x, bike.y);
    E.c.rotate(bike.angle);
    E.circle(-11, 7, 7, '#111827'); E.circle(12, 7, 7, '#111827');
    E.rect(-11, -3, 24, 6, '#dc2626');
    E.circle(1, -12, 6, '#fbbf24');
    E.rect(-4, -9, 9, 10, '#2563eb');
    E.c.restore();
  });
});

/* Sky Diver */
register('sky-diver', (E) => {
  let diver = { x: 80, y: 36 }, alt = 1000, chute = false, score = 0, planes = [], clouds = [], spawn = 0;
  for (let i = 0; i < 8; i++) clouds.push({ x: E.rand(0, 160), y: E.rand(20, 190) });
  E.status('Steer with 4/6. OK opens parachute - not too early, not too late.');
  E.onKey((k) => {
    if (k === 'action' && !chute) {
      chute = true; E.beep(900, 0.15);
      E.status(alt > 420 ? 'Opened very high. Slow drift down.' : 'Parachute open.');
    }
  });
  E.loop((dt) => {
    const fall = chute ? 42 : 150;
    alt -= fall * dt * 0.62;
    if (E.keys.has('left')) diver.x -= (chute ? 42 : 78) * dt;
    if (E.keys.has('right')) diver.x += (chute ? 42 : 78) * dt;
    diver.x = E.clamp(diver.x, 14, 146);
    spawn -= dt;
    if (spawn <= 0 && alt > 140) { spawn = E.rand(0.9, 1.6);
      planes.push({ x: Math.random() < 0.5 ? -24 : 184, y: E.rand(50, 130), vx: 0 });
      planes[planes.length - 1].vx = planes[planes.length - 1].x < 0 ? E.rand(70, 105) : -E.rand(70, 105);
    }
    planes = planes.filter((p) => {
      p.x += p.vx * dt;
      if (Math.hypot(p.x - diver.x, p.y - 92) < 17) {
        E.end(Math.round(score), 'You hit a plane.');
      }
      return p.x > -40 && p.x < 200;
    });
    clouds.forEach((c) => { c.y -= fall * dt * 0.55; if (c.y < 8) { c.y = 196; c.x = E.rand(0, 160); } });
    score = Math.max(0, 1000 - Math.abs(alt - 0)) / 10 + (chute ? 0 : 0);
    if (alt <= 0) {
      const centre = 100 - Math.abs(diver.x - 80);
      if (!chute) E.end(30, 'No parachute. Very hard landing.');
      else E.end(Math.round(centre * 6 + 200), Math.abs(diver.x - 80) < 18 ? 'Bullseye landing.' : 'Safe landing.');
      return;
    }
    E.bg('#38bdf8');
    clouds.forEach((c) => { E.circle(c.x, c.y, 11, 'rgba(255,255,255,.9)'); E.circle(c.x + 12, c.y + 2, 9, 'rgba(255,255,255,.9)'); });
    E.text('ALT ' + Math.max(0, Math.round(alt)) + 'm', 4, 4, '#082f49', 12);
    E.text(chute ? 'CHUTE OPEN' : 'FREEFALL', 92, 4, chute ? '#166534' : '#b91c1c', 10);
    if (alt < 190) {
      const gy = 192 - (190 - alt) * 0.42;
      E.rect(0, gy, 160, 192 - gy, '#22c55e');
      E.circle(80, gy + 14, 15, '#facc15');
      E.circle(80, gy + 14, 7, '#dc2626');
    }
    planes.forEach((p) => {
      E.rect(p.x - 16, p.y - 4, 32, 8, '#e2e8f0');
      E.rect(p.x - 4, p.y - 12, 9, 20, '#94a3b8');
    });
    if (chute) {
      E.c.fillStyle = '#ef4444';
      E.c.beginPath(); E.c.arc(diver.x, 78, 24, Math.PI, 0); E.c.fill();
      E.c.strokeStyle = '#334155'; E.c.lineWidth = 1;
      E.c.beginPath(); E.c.moveTo(diver.x - 23, 78); E.c.lineTo(diver.x, 96);
      E.c.moveTo(diver.x + 23, 78); E.c.lineTo(diver.x, 96); E.c.stroke();
    }
    E.circle(diver.x, 92, 7, '#fbbf24');
    E.rect(diver.x - 5, 98, 10, 14, '#2563eb');
    E.rect(diver.x - 13, 96, 8, 4, '#2563eb'); E.rect(diver.x + 5, 96, 8, 4, '#2563eb');
  });
});

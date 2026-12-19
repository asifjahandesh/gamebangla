'use strict';
/* Ultrabasic era recreations - original code and pixel art. */

register('snake-xenzia', (E) => ENG.snake(E, { color: true, obstacles: true, bonus: true, speed: 0.15,
  hint: 'Colour Xenzia snake. Bonus stars worth 50.' }));

/* Pocket Carrom */
register('pocket-carrom', (E) => {
  let coins = [], striker = null, angle = -Math.PI / 2, power = 0, charging = false;
  let shots = 10, score = 0, sx = 80;
  function rack() {
    coins = [];
    const cx = 80, cy = 74;
    coins.push({ x: cx, y: cy, vx: 0, vy: 0, r: 6, queen: true });
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      coins.push({ x: cx + Math.cos(a) * 15, y: cy + Math.sin(a) * 15, vx: 0, vy: 0, r: 6 });
      coins.push({ x: cx + Math.cos(a + 0.5) * 28, y: cy + Math.sin(a + 0.5) * 28, vx: 0, vy: 0, r: 6 });
    }
  }
  rack();
  E.status('4/6 aim and move striker, hold OK for power, release to shoot.');
  E.onKey((k) => { if (k === 'action' && !striker) { charging = true; power = 0; } });
  E.onRelease((k) => {
    if (k === 'action' && charging) {
      charging = false;
      striker = { x: sx, y: 162, vx: Math.cos(angle) * (90 + power * 2.4), vy: Math.sin(angle) * (90 + power * 2.4), r: 7 };
      shots--; E.beep(700, 0.07);
    }
  });
  const pockets = [{ x: 16, y: 26 }, { x: 144, y: 26 }, { x: 16, y: 172 }, { x: 144, y: 172 }];
  E.loop((dt) => {
    if (E.keys.has('left')) { angle -= 1.5 * dt; sx = E.clamp(sx - 34 * dt, 34, 126); }
    if (E.keys.has('right')) { angle += 1.5 * dt; sx = E.clamp(sx + 34 * dt, 34, 126); }
    angle = E.clamp(angle, -Math.PI + 0.35, -0.35);
    if (charging) power = Math.min(100, power + dt * 95);
    const bodies = striker ? coins.concat([striker]) : coins;
    bodies.forEach((b) => {
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.vx *= Math.pow(0.28, dt); b.vy *= Math.pow(0.28, dt);
      if (Math.abs(b.vx) < 3) b.vx = 0;
      if (Math.abs(b.vy) < 3) b.vy = 0;
      if (b.x < 15) { b.x = 15; b.vx = Math.abs(b.vx) * 0.8; }
      if (b.x > 145) { b.x = 145; b.vx = -Math.abs(b.vx) * 0.8; }
      if (b.y < 25) { b.y = 25; b.vy = Math.abs(b.vy) * 0.8; }
      if (b.y > 173) { b.y = 173; b.vy = -Math.abs(b.vy) * 0.8; }
    });
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i], b = bodies[j];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d > 0 && d < a.r + b.r) {
        const nx = dx / d, ny = dy / d, overlap = (a.r + b.r - d) / 2;
        a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
        const va = a.vx * nx + a.vy * ny, vb = b.vx * nx + b.vy * ny;
        a.vx += (vb - va) * nx; a.vy += (vb - va) * ny;
        b.vx += (va - vb) * nx; b.vy += (va - vb) * ny;
        E.beep(980, 0.04);
      }
    }
    coins = coins.filter((c) => {
      if (pockets.some((p) => Math.hypot(c.x - p.x, c.y - p.y) < 11)) {
        score += c.queen ? 150 : 50; E.setScore(score); E.beep(1400, 0.12);
        E.status(c.queen ? 'Queen pocketed. 150 points.' : 'Coin pocketed.');
        return false;
      }
      return true;
    });
    if (striker && pockets.some((p) => Math.hypot(striker.x - p.x, striker.y - p.y) < 11)) {
      score = Math.max(0, score - 40); E.setScore(score);
      E.status('Striker pocketed. Minus 40.');
      striker = null;
    }
    const moving = bodies.some((b) => b.vx || b.vy);
    if (striker && !moving) striker = null;
    if (!coins.length) { E.end(score + shots * 25, 'Board cleared.'); return; }
    if (shots <= 0 && !striker && !moving) { E.end(score, 'Out of shots. Coins left: ' + coins.length + '.'); return; }
    E.bg('#f5deb3');
    E.rect(8, 18, 144, 162, '#e8c88a');
    E.c.strokeStyle = '#8b5a2b'; E.c.lineWidth = 2;
    E.c.strokeRect(14, 24, 132, 150);
    E.c.beginPath(); E.c.arc(80, 99, 30, 0, 7); E.c.stroke();
    pockets.forEach((p) => E.circle(p.x, p.y, 10, '#2b1a08'));
    E.text('SCORE ' + score, 4, 3, '#5b3a17', 10);
    E.text('SHOTS ' + shots, 112, 3, '#5b3a17', 10);
    coins.forEach((c) => { E.circle(c.x, c.y, c.r, c.queen ? '#dc2626' : '#fff7ed');
      E.c.strokeStyle = '#8b5a2b'; E.c.beginPath(); E.c.arc(c.x, c.y, c.r, 0, 7); E.c.stroke(); });
    if (striker) E.circle(striker.x, striker.y, 7, '#1d4ed8');
    else {
      E.circle(sx, 162, 7, '#1d4ed8');
      E.c.strokeStyle = '#dc2626'; E.c.lineWidth = 2; E.c.setLineDash([4, 4]);
      E.c.beginPath(); E.c.moveTo(sx, 162);
      E.c.lineTo(sx + Math.cos(angle) * 52, 162 + Math.sin(angle) * 52); E.c.stroke();
      E.c.setLineDash([]);
      if (charging) { E.rect(30, 184, 100, 6, '#d6b25e'); E.rect(30, 184, power, 6, '#dc2626'); }
    }
  });
});

/* Dice Games */
register('dice-games', (E) => {
  let dice = [1, 2, 3, 4, 5], held = [false, false, false, false, false];
  let rolls = 3, round = 1, total = 0, cursor = 0, rolling = 0;
  E.status('OK rolls. Arrows + 5 hold dice. 3 rolls, 5 rounds.');
  function comboScore() {
    const counts = {};
    dice.forEach((d) => counts[d] = (counts[d] || 0) + 1);
    const vals = Object.values(counts).sort((a, b) => b - a);
    const sum = dice.reduce((s, d) => s + d, 0);
    const uniq = [...new Set(dice)].sort().join('');
    if (vals[0] === 5) return sum + 100;
    if (vals[0] === 4) return sum + 50;
    if (vals[0] === 3 && vals[1] === 2) return sum + 40;
    if (uniq === '12345' || uniq === '23456') return sum + 45;
    if (vals[0] === 3) return sum + 25;
    if (vals[0] === 2 && vals[1] === 2) return sum + 15;
    return sum;
  }
  function draw() {
    E.bg('#14532d');
    E.text('DICE GAMES', 6, 6, '#f0fdf4', 14);
    E.text('Round ' + round + '/5', 6, 28, '#bbf7d0', 11);
    E.text('Total ' + total, 92, 28, '#facc15', 11);
    E.text('Rolls left ' + rolls, 6, 46, '#bbf7d0', 11);
    dice.forEach((d, i) => {
      const x = 12 + i * 29, y = 76;
      E.rect(x, y, 25, 25, held[i] ? '#facc15' : '#f8fafc');
      if (i === cursor) { E.c.strokeStyle = '#38bdf8'; E.c.lineWidth = 3; E.c.strokeRect(x - 2, y - 2, 29, 29); }
      const pip = (px, py) => E.circle(x + px, y + py, 2.6, '#111827');
      if ([1, 3, 5].includes(d)) pip(12, 12);
      if ([2, 3, 4, 5, 6].includes(d)) { pip(6, 6); pip(18, 18); }
      if ([4, 5, 6].includes(d)) { pip(18, 6); pip(6, 18); }
      if (d === 6) { pip(6, 12); pip(18, 12); }
      if (held[i]) E.text('HOLD', x + 12, 106, '#facc15', 8, 'center');
    });
    E.text('Hand value ' + comboScore(), 40, 128, '#f0fdf4', 12);
    E.text('OK roll / bank', 42, 152, '#bbf7d0', 10);
    E.text('5 hold selected', 40, 166, '#bbf7d0', 10);
  }
  draw();
  E.onKey((k) => {
    if (rolling > 0) return;
    if (k === 'left') cursor = Math.max(0, cursor - 1);
    else if (k === 'right') cursor = Math.min(4, cursor + 1);
    else if (k === '5' || k === 'up' || k === 'down') { held[cursor] = !held[cursor]; E.beep(700, 0.05); }
    else if (k === 'action') {
      if (rolls > 0) {
        rolls--; rolling = 6; E.beep(500, 0.12);
        const anim = setInterval(() => {
          dice = dice.map((d, i) => held[i] ? d : E.randi(1, 6));
          draw();
          if (--rolling <= 0) { clearInterval(anim); draw(); }
        }, 70);
        cleanupFns.push(() => clearInterval(anim));
        return;
      }
      total += comboScore(); E.setScore(total); E.beep(1200, 0.12);
      if (round >= 5) { draw(); E.end(total, 'Five rounds complete.'); return; }
      round++; rolls = 3; held = [false, false, false, false, false];
      E.status('Round ' + round + '. OK to roll.');
    }
    draw();
  });
});

/* Cricket Cup timing batting */
register('cricket-cup', (E) => {
  let balls = 12, wickets = 3, runs = 0, ball = null, state = 'wait', msg = 'OK to face the ball';
  E.status('Press OK as the ball reaches the bat. Timing is runs.');
  function bowl() {
    ball = { x: 80 + E.rand(-16, 16), y: 34, vy: E.rand(150, 215), drift: E.rand(-22, 22) };
    state = 'bowling'; msg = '';
  }
  E.onKey((k) => {
    if (k !== 'action') return;
    if (state === 'wait') { bowl(); return; }
    if (state !== 'bowling' || !ball) return;
    const dy = Math.abs(ball.y - 158);
    let r = 0;
    if (dy < 7) r = 6; else if (dy < 15) r = 4; else if (dy < 26) r = E.randi(1, 3); else if (dy < 38) r = 1;
    balls--;
    if (r === 0) { wickets--; msg = 'Missed. Wicket down.'; E.beep(220, 0.2); }
    else { runs += r; msg = r === 6 ? 'SIX. Huge hit.' : r === 4 ? 'FOUR. Lovely timing.' : r + ' run(s).'; E.beep(1000 + r * 60, 0.12); }
    E.setScore(runs * 20);
    ball = null; state = 'wait';
    if (wickets <= 0 || balls <= 0) E.later(500, () => E.end(runs * 20 + (wickets > 0 ? 50 : 0),
      'Innings over. ' + runs + ' runs, ' + (3 - wickets) + ' wickets down.'));
  });
  E.loop((dt) => {
    if (state === 'bowling' && ball) {
      ball.y += ball.vy * dt; ball.x += ball.drift * dt;
      if (ball.y > 178) {
        balls--; wickets--; msg = 'Bowled. No shot played.'; E.beep(220, 0.2);
        ball = null; state = 'wait';
        if (wickets <= 0 || balls <= 0) E.end(runs * 20, 'Innings over. ' + runs + ' runs.');
      }
    }
    E.bg('#166534');
    E.rect(58, 20, 44, 164, '#e7d8a8');
    E.text('RUNS ' + runs, 4, 4, '#f0fdf4', 11);
    E.text('WKTS ' + wickets, 104, 4, '#f0fdf4', 11);
    E.text('Balls ' + balls, 4, 176, '#bbf7d0', 10);
    E.circle(80, 30, 8, '#1e3a8a');
    E.rect(66, 150, 28, 5, '#92400e');
    E.circle(80, 164, 9, '#facc15');
    E.rect(88, 146, 5, 26, '#d6a35c');
    if (ball) E.circle(ball.x, ball.y, 5, '#dc2626');
    if (msg) E.text(msg, 80, 104, '#fff', 11, 'center');
    if (state === 'wait') E.text('OK - face ball', 80, 122, '#facc15', 11, 'center');
  });
});

/* Shared penalty shootout */
ENG.penalty = function (E, o) {
  o = o || {};
  let shots = 0, goals = 0, aimX = 80, aimY = 70, phase = 'aim', ball = null, keeperX = 80, msg = '';
  const total = o.total || 5;
  E.status('Arrows aim in the goal, OK shoots. ' + total + ' penalties.');
  E.onKey((k) => {
    if (phase !== 'aim') return;
    if (k === 'left') aimX = Math.max(28, aimX - 9);
    else if (k === 'right') aimX = Math.min(132, aimX + 9);
    else if (k === 'up') aimY = Math.max(34, aimY - 8);
    else if (k === 'down') aimY = Math.min(96, aimY + 8);
    else if (k === 'action') {
      phase = 'shot'; shots++;
      keeperX = [44, 80, 116][E.randi(0, 2)] + E.rand(-8, 8);
      ball = { x: 80, y: 168, tx: aimX + E.rand(-4, 4), ty: aimY + E.rand(-4, 4), t: 0 };
      E.beep(800, 0.08);
    }
  });
  E.loop((dt) => {
    if (phase === 'shot' && ball) {
      ball.t += dt * 2.6;
      ball.x = 80 + (ball.tx - 80) * ball.t;
      ball.y = 168 + (ball.ty - 168) * ball.t;
      if (ball.t >= 1) {
        const saved = Math.abs(ball.tx - keeperX) < 20 && ball.ty > 52;
        if (saved) { msg = 'Saved by the keeper.'; E.beep(240, 0.2); }
        else { goals++; msg = 'GOAL.'; E.beep(1400, 0.18); }
        E.setScore(goals * 100);
        phase = 'pause';
        E.later(950, () => {
          if (shots >= total) E.end(goals * 100 + (goals === total ? 150 : 0),
            'Shootout over. ' + goals + ' of ' + total + ' scored.');
          else { phase = 'aim'; ball = null; msg = ''; }
        });
      }
    }
    E.bg('#15803d');
    E.text('GOALS ' + goals + '/' + total, 4, 4, '#f0fdf4', 11);
    E.text('Shot ' + Math.min(total, shots + (phase === 'aim' ? 1 : 0)), 104, 4, '#f0fdf4', 11);
    E.rect(22, 28, 116, 76, '#f8fafc');
    E.rect(26, 32, 108, 68, '#22c55e');
    E.c.strokeStyle = 'rgba(255,255,255,.5)'; E.c.lineWidth = 1;
    for (let x = 38; x < 134; x += 12) { E.c.beginPath(); E.c.moveTo(x, 32); E.c.lineTo(x, 100); E.c.stroke(); }
    for (let y = 44; y < 100; y += 12) { E.c.beginPath(); E.c.moveTo(26, y); E.c.lineTo(134, y); E.c.stroke(); }
    const kx = phase === 'aim' ? 80 + Math.sin(performance.now() / 420) * 16 : keeperX;
    E.circle(kx, 66, 9, '#facc15');
    E.rect(kx - 16, 58, 32, 6, '#1e3a8a');
    E.rect(kx - 7, 74, 14, 24, '#1e3a8a');
    if (phase === 'aim') {
      E.c.strokeStyle = '#ef4444'; E.c.lineWidth = 2;
      E.c.beginPath(); E.c.arc(aimX, aimY, 9, 0, 7); E.c.stroke();
      E.c.beginPath(); E.c.moveTo(aimX - 13, aimY); E.c.lineTo(aimX + 13, aimY);
      E.c.moveTo(aimX, aimY - 13); E.c.lineTo(aimX, aimY + 13); E.c.stroke();
    }
    if (ball) E.circle(ball.x, ball.y, 6, '#fff');
    else E.circle(80, 168, 7, '#fff');
    E.circle(80, 182, 8, '#2563eb');
    if (msg) E.text(msg, 80, 122, '#fff', 14, 'center');
  });
};
register('soccer-league', (E) => ENG.penalty(E, { total: 5 }));

/* Rapid Roll */
register('rapid-roll', (E) => {
  let ball = { x: 80, y: 60, vy: 0 }, plats = [], score = 0, t = 0, lives = 1;
  for (let i = 0; i < 6; i++) plats.push({ x: E.rand(6, 104), y: 60 + i * 34, w: E.rand(38, 56), spike: i > 2 && Math.random() < 0.22 });
  E.status('Roll left and right. Stay on platforms, avoid spikes.');
  E.loop((dt) => {
    t += dt;
    const scroll = 34 + t * 1.7;
    if (E.keys.has('left')) ball.x -= 105 * dt;
    if (E.keys.has('right')) ball.x += 105 * dt;
    ball.x = E.clamp(ball.x, 8, 152);
    ball.vy += 420 * dt;
    ball.y += ball.vy * dt;
    let grounded = false;
    plats.forEach((p) => {
      p.y -= scroll * dt;
      if (ball.vy >= 0 && ball.x > p.x - 4 && ball.x < p.x + p.w + 4 &&
          ball.y + 7 >= p.y && ball.y + 7 <= p.y + 12) {
        if (p.spike) { lives--; if (lives <= 0) E.end(Math.round(score), 'Landed on the spikes.'); }
        ball.y = p.y - 7; ball.vy = 0; grounded = true;
        ball.y -= scroll * dt;
      }
    });
    plats = plats.filter((p) => p.y > 8);
    while (plats.length < 6) {
      const lastY = Math.max(...plats.map((p) => p.y));
      plats.push({ x: E.rand(6, 104), y: lastY + E.rand(30, 40), w: E.rand(36, 56), spike: Math.random() < 0.2 });
    }
    score += dt * 12;
    E.setScore(Math.round(score));
    if (ball.y < 20 || ball.y > 196) { E.end(Math.round(score), ball.y < 20 ? 'Crushed at the top.' : 'You fell.'); return; }
    E.bg('#0f172a');
    for (let x = 0; x < 160; x += 10) {
      E.c.fillStyle = '#ef4444';
      E.c.beginPath(); E.c.moveTo(x, 14); E.c.lineTo(x + 5, 24); E.c.lineTo(x + 10, 14); E.c.fill();
    }
    E.text('SCORE ' + Math.round(score), 4, 2, '#e2e8f0', 10);
    plats.forEach((p) => {
      E.rect(p.x, p.y, p.w, 6, p.spike ? '#7f1d1d' : '#38bdf8');
      if (p.spike) for (let x = p.x; x < p.x + p.w - 6; x += 9) {
        E.c.fillStyle = '#ef4444';
        E.c.beginPath(); E.c.moveTo(x, p.y); E.c.lineTo(x + 4, p.y - 8); E.c.lineTo(x + 8, p.y); E.c.fill();
      }
    });
    E.circle(ball.x, ball.y, 7, '#facc15');
    E.circle(ball.x - 2, ball.y - 2, 2.2, '#fff7cc');
  });
});

/* Shared quiz engine */
ENG.quiz = function (E, questions, o) {
  o = o || {};
  const qs = questions.slice().sort(() => Math.random() - 0.5).slice(0, o.count || 10);
  let idx = 0, score = 0, sel = 0, feedback = '', lock = false, timeLeft = o.perQ || 20;
  E.status('Arrows choose, OK answers. Faster is more points.');
  function draw() {
    E.bg(o.bg || '#312e81');
    E.text((o.title || 'QUIZ') + ' ' + (idx + 1) + '/' + qs.length, 6, 6, '#e0e7ff', 11);
    E.text('Score ' + score, 104, 6, '#facc15', 11);
    E.rect(6, 24, 148, 5, 'rgba(255,255,255,.2)');
    E.rect(6, 24, 148 * Math.max(0, timeLeft) / (o.perQ || 20), 5, '#facc15');
    const q = qs[idx];
    if (!q) return;
    const words = q[0].split(' ');
    let line = '', ly = 40;
    words.forEach((w) => {
      if ((line + ' ' + w).trim().length > 24) { E.text(line.trim(), 8, ly, '#fff', 11); ly += 15; line = w; }
      else line += ' ' + w;
    });
    if (line.trim()) E.text(line.trim(), 8, ly, '#fff', 11);
    q[1].forEach((opt, i) => {
      const y = 96 + i * 23;
      E.rect(8, y, 144, 19, i === sel ? '#facc15' : 'rgba(255,255,255,.13)');
      E.text((i + 1) + '. ' + opt, 14, y + 4, i === sel ? '#111827' : '#e0e7ff', 11);
    });
    if (feedback) E.text(feedback, 80, 76, '#4ade80', 12, 'center');
  }
  function answer(i) {
    if (lock) return;
    lock = true;
    const q = qs[idx];
    if (i === q[2]) {
      const pts = 60 + Math.round(timeLeft * 2);
      score += pts; feedback = 'Correct +' + pts; E.beep(1250, 0.12);
    } else { feedback = 'Wrong. It was ' + q[1][q[2]]; E.beep(240, 0.18); }
    E.setScore(score); draw();
    E.later(1050, () => {
      idx++; sel = 0; feedback = ''; lock = false; timeLeft = o.perQ || 20;
      if (idx >= qs.length) E.end(score, o.doneMsg || 'Quiz complete.');
      else draw();
    });
  }
  draw();
  E.loop((dt) => {
    if (lock) return;
    timeLeft -= dt;
    if (timeLeft <= 0) { feedback = 'Time up.'; answer(-1); return; }
    draw();
  });
  E.onKey((k) => {
    if (k === 'up') sel = (sel + 3) % 4;
    else if (k === 'down') sel = (sel + 1) % 4;
    else if (/^[1-4]$/.test(k)) { sel = Number(k) - 1; answer(sel); return; }
    else if (k === 'action') { answer(sel); return; }
    draw();
  });
  E.onClick((x, y) => {
    const i = Math.floor((y - 96) / 23);
    if (i >= 0 && i < 4) { sel = i; answer(i); }
  });
};
register('adventure-quiz', (E) => ENG.quiz(E, [
  ['Which is the largest planet?', ['Mars', 'Jupiter', 'Saturn', 'Venus'], 1],
  ['How many days are in a leap year?', ['364', '365', '366', '367'], 2],
  ['Which animal is called mans best friend?', ['Cat', 'Horse', 'Dog', 'Cow'], 2],
  ['What colour do you get mixing blue and yellow paint?', ['Green', 'Purple', 'Orange', 'Brown'], 0],
  ['Which is the longest river in Bangladesh?', ['Padma', 'Jamuna', 'Meghna', 'Surma'], 2],
  ['How many legs does a spider have?', ['6', '8', '10', '4'], 1],
  ['Which fruit keeps the doctor away in the saying?', ['Banana', 'Mango', 'Apple', 'Grape'], 2],
  ['What is 15 + 27?', ['32', '42', '52', '41'], 1],
  ['Which bird cannot fly but swims?', ['Eagle', 'Penguin', 'Owl', 'Crow'], 1],
  ['How many minutes in 2.5 hours?', ['120', '140', '150', '160'], 2],
  ['Which metal is liquid at room temperature?', ['Iron', 'Mercury', 'Copper', 'Gold'], 1],
  ['What is the capital of Japan?', ['Seoul', 'Beijing', 'Tokyo', 'Bangkok'], 2]
], { title: 'ADVENTURE QUIZ', bg: '#14532d' }));

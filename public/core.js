'use strict';
/* GameBangla core - catalog, phone frame, input, leaderboard.
   Fan recreations inspired by classic phone games. Not affiliated with Nokia.
   All code and pixel art here is original. */

const RAW_GAMES = [
  ['snake-classic','Snake Classic','Monochrome','Nokia 6110 / 3210','The first phone snake. Eat, grow, do not bite yourself.','#34d399'],
  ['logic-code','Logic','Monochrome','Nokia 5110','Crack the secret 4-peg colour code in 10 guesses.','#a78bfa'],
  ['rotation','Rotation','Monochrome','Nokia 3210','Rotate blocks of four numbers back into order.','#22d3ee'],
  ['snake-ii','Snake II','Monochrome','Nokia 3310','Mazes, bonus items and rising speed, 3310 style.','#34d399'],
  ['space-shooter','Space Shooter','Monochrome','Nokia 3310','Side-scrolling shooter. Blast the waves, dodge the rocks.','#facc15'],
  ['bantumi','Bantumi','Monochrome','Nokia 3310','Mancala against the phone. Collect the most seeds.','#f97316'],
  ['pairs-memory','Pairs Memory','Monochrome','Nokia 3310','Flip cards and match all the pairs from memory.','#fb7185'],
  ['bumper','Bumper','Monochrome','Nokia 3410','Pinball on a tiny screen. Keep the ball alive.','#22d3ee'],
  ['link5','Link5','Monochrome','Nokia 3410','Drop tokens and link five in a row before the phone.','#a78bfa'],
  ['munkikis-castles','Munkiki\'s Castles','Monochrome','Nokia 3410','Grid castle adventure. Grab keys, dodge guards, escape.','#facc15'],
  ['nature-park','Nature Park','Monochrome','Nokia 5510','Guide animals to water while avoiding the ranger.','#34d399'],
  ['millennium-mission','Millennium Mission','Monochrome','Nokia 5510','Top-down mission shooter. Clear each room of bots.','#fb7185'],
  ['canal-control','Canal Control','Monochrome','Nokia 3410 / 3510','Rotate canal pieces so water flows to the field.','#22d3ee'],
  ['mobile-soccer','Mobile Soccer','Monochrome','Nokia 3510i','Tiny football. Dribble past defenders and score.','#34d399'],
  ['space-impact-ii','Space Impact II','Monochrome','Nokia 3510','Harder shooter mode with a boss ship at the end.','#f97316'],
  ['kart-racing','Kart Racing','Monochrome','Nokia 3510','Kart laps against the clock, dodge the cones.','#facc15'],
  ['dance-music','Dance 2 Music','Monochrome','Nokia 3510','Hit the arrows on the beat of the beeps.','#fb7185'],
  ['snake-xenzia','Snake Xenzia','Ultrabasic','Nokia 1110 / 1600','Colour snake with special fruit and obstacles.','#34d399'],
  ['pocket-carrom','Pocket Carrom','Ultrabasic','Nokia 1110 / 1600','Flick the striker and pocket the carrom coins.','#facc15'],
  ['dice-games','Dice Games','Ultrabasic','Nokia 1110 / 1600','Roll five dice, hold the good ones, chase combos.','#e2e8f0'],
  ['cricket-cup','Cricket Cup','Ultrabasic','Nokia 1110 / 1600','Timing batting. Smash fours and sixes, guard your wicket.','#34d399'],
  ['soccer-league','Soccer League','Ultrabasic','Nokia 1600','Penalty shootout. Aim, shoot, beat the keeper.','#22d3ee'],
  ['rapid-roll','Rapid Roll','Ultrabasic','Nokia 1112 / 1600','Fall from platform to platform, never touch the spikes.','#fb7185'],
  ['adventure-quiz','Adventure Quiz','Ultrabasic','Nokia 1600','General knowledge quiz trek, 10 questions.','#a78bfa'],
  ['bounce','Bounce','Series 40','Nokia 6610 / 7210','Roll the red ball through the hoops to the exit.','#ef4444'],
  ['triple-pop','Triple Pop','Series 40','Nokia 7210 / 7250','Swap gems, match three, pop them before time runs out.','#fb7185'],
  ['beach-rally','Beach Rally','Series 40','Nokia 6610','Top-down beach racing. Dodge cars, grab flags.','#f97316'],
  ['beach-rally-ii','Beach Rally II','Series 40','Nokia 6230','Faster rally mode with a winding beach track.','#facc15'],
  ['bowling','Bowling','Series 40','Nokia 6610','Aim, set power, knock down all ten pins.','#e2e8f0'],
  ['golf','Golf','Series 40','Nokia 6230','Mini golf, three holes, fewest strokes wins.','#34d399'],
  ['puzzle-chess','Puzzle Chess','Series 40','Nokia 6230','Knight puzzle. Capture every pawn in limited moves.','#a78bfa'],
  ['phantom-spider','Phantom Spider','Series 40','Nokia 5100','Climb the web, catch flies, dodge the phantom.','#94a3b8'],
  ['club-pinball','Club Pinball','Series 40','Nokia 5100 / 6100','Colour pinball table with ramps and targets.','#22d3ee'],
  ['solitaire','Solitaire','Series 40','Nokia 6230i','Klondike patience, simplified for the keypad.','#34d399'],
  ['street-racer','Street Racer','Series 40','Nokia 3220','Night street racing through traffic.','#f97316'],
  ['backgammon','Backgammon','Series 40','Nokia 6230','Race your checkers home against the phone.','#facc15'],
  ['trail-biker','Trail Biker','Series 40','Nokia 6610','Hill-climb biking. Balance, jump, do not flip.','#fb7185'],
  ['opposite','Opposite','Series 40','Nokia 6230i','Reversi. Flip the board to your colour.','#34d399'],
  ['sky-diver','Sky Diver','Series 40','Nokia 3220','Freefall, dodge planes, open the parachute in time.','#22d3ee'],
  ['adventure-race','Adventure Race','Series 40','Nokia 3220','Run, jump and swim through the adventure course.','#f97316'],
  ['sudoku','Sudoku','Later Phones','Nokia X2-00','Classic 9x9 number puzzle, easy grid.','#e2e8f0'],
  ['city-bloxx','City Bloxx','Later Phones','Nokia X2-00','Stack swinging blocks into the tallest tower.','#facc15'],
  ['diamond-rush','Diamond Rush','Later Phones','Nokia X2-00','Explore the temple grid, collect diamonds, escape.','#22d3ee'],
  ['brain-champion','Brain Champion','Later Phones','Nokia X2-00','Maths and logic brain training rounds.','#a78bfa'],
  ['snake-iii','Snake III','Later Phones','Nokia X2-00','Colour snake with levels, walls and bonus stars.','#34d399'],
  ['bounce-tales','Bounce Tales','Later Phones','Nokia 5130 / X2-00','Story bounce mode. Change shape, solve the level.','#ef4444'],
  ['blockd','Block\'d','Later Phones','Nokia X2-00','Slide the red block out of the jammed board.','#fb7185'],
  ['rally-3d','Rally 3D','Later Phones','Nokia X2-00','Pseudo-3D rally driving, simplified.','#f97316'],
  ['dance-delight','Dance Delight','Later Phones','Nokia 6300','Dance floor rhythm mode with combo scoring.','#fb7185']
];
const FALLBACK_GAMES = RAW_GAMES.map((r, i) => ({
  slug: r[0], title: r[1], category: r[2], model: r[3], description: r[4], color: r[5],
  controls: 'Keypad 2/4/6/8 + OK, or arrows + space', sortOrder: i + 1
}));

window.PLAYERS = {};
function register(slug, fn) { window.PLAYERS[slug] = fn; }

let games = FALLBACK_GAMES.slice();
let currentSlug = 'snake-ii';
let currentScore = 0;
let cleanupFns = [];
let audioCtx = null;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));

function beep(freq, dur) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'square'; o.frequency.value = freq || 880;
    g.gain.setValueAtTime(0.05, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur || 0.08));
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + (dur || 0.08));
  } catch (e) { /* sound is optional */ }
}

function setScore(v) { currentScore = Math.max(0, Math.round(v)); $('live-score').textContent = currentScore; }
function setStatus(t) { $('stage-status').textContent = t || ''; }
function stopGame() { cleanupFns.forEach((f) => { try { f(); } catch (e) {} }); cleanupFns = []; }

function gameOver(score, message) {
  stopGame();
  setScore(score);
  $('final-text').textContent = message + ' Final score: ' + currentScore;
  $('submit-box').hidden = currentScore <= 0;
  $('submit-status').textContent = '';
  const saved = localStorage.getItem('gamebangla-name');
  if (saved) $('player-name').value = saved;
  setStatus('Press start to play again, or pick another game.');
}

/* Phone frame + game environment */
function makeEnv(stage, title) {
  stage.innerHTML =
    '<div class="phone"><div class="speaker"></div>' +
    '<div class="lcd"><canvas width="160" height="192" aria-label="' + esc(title) + ' screen"></canvas></div>' +
    '<div class="brandline">GameBangla</div>' +
    '<div class="keypad">' +
    ['1','2','3','4','5','6','7','8','9','*','0','#'].map((k) =>
      '<button type="button" data-k="' + k + '">' + k +
      (k === '2' ? '<small>UP</small>' : k === '4' ? '<small>LEFT</small>' :
       k === '6' ? '<small>RIGHT</small>' : k === '8' ? '<small>DOWN</small>' :
       k === '5' ? '<small>OK</small>' : '<small>&nbsp;</small>') + '</button>').join('') +
    '<button type="button" class="wide" data-k="action">OK / ACTION</button>' +
    '</div></div>';
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const E = {
    c: ctx, W: 160, H: 192, keys: new Set(), digits: false, over: false,
    monoBg: '#a8bc84', dark: '#243015', mid: '#5a6e3f', pale: '#c9dcab',
    beep, clamp, rand, randi,
    setScore, addScore: (n) => setScore(currentScore + n),
    get score() { return currentScore; },
    status: setStatus,
    end: (score, msg) => { if (!E.over) { E.over = true; beep(330, 0.25); gameOver(score, msg); } },
    bg: (color) => { ctx.fillStyle = color; ctx.fillRect(0, 0, 160, 192); },
    rect: (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); },
    circle: (x, y, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); },
    text: (str, x, y, color, size, align) => {
      ctx.fillStyle = color || '#243015';
      ctx.font = 'bold ' + (size || 10) + 'px monospace';
      ctx.textAlign = align || 'left'; ctx.textBaseline = 'top';
      ctx.fillText(String(str), x, y);
    },
    loop: (fn) => {
      let raf, last = performance.now(), alive = true;
      const tick = (now) => {
        if (!alive) return;
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        fn(dt);
        if (alive && !E.over) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      cleanupFns.push(() => { alive = false; cancelAnimationFrame(raf); });
    },
    every: (ms, fn) => { const t = setInterval(fn, ms); cleanupFns.push(() => clearInterval(t)); return t; },
    later: (ms, fn) => { const t = setTimeout(fn, ms); cleanupFns.push(() => clearTimeout(t)); return t; },
    onKey: (fn) => { E.keyHandler = fn; },
    onClick: (fn) => { E.clickHandler = fn; },
    onRelease: (fn) => { E.releaseHandler = fn; }
  };
  const dirMap = { '2': 'up', '8': 'down', '4': 'left', '6': 'right', '5': 'action' };
  function dispatch(raw, pressed) {
    if (E.over) return;
    let key = raw;
    if (!E.digits && dirMap[raw]) key = dirMap[raw];
    if (raw === '*') key = 'action';
    if (pressed) { E.keys.add(key); if (E.keyHandler) E.keyHandler(key); }
    else { E.keys.delete(key); if (E.releaseHandler) E.releaseHandler(key); }
  }
  stage.querySelectorAll('[data-k]').forEach((b) => {
    const k = b.dataset.k;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); dispatch(k, true); });
    b.addEventListener('pointerup', () => dispatch(k, false));
    b.addEventListener('pointerleave', () => dispatch(k, false));
  });
  const keyMap = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    w: 'up', s: 'down', a: 'left', d: 'right', ' ': 'action', Enter: 'action' };
  const kd = (e) => {
    let k = keyMap[e.key] || (/^[0-9*#]$/.test(e.key) ? e.key : null);
    if (!k) return;
    e.preventDefault();
    if (!e.repeat) dispatch(k === 'action' ? 'action' : k, true);
    else if (['up','down','left','right'].includes(k)) E.keys.add(k);
  };
  const ku = (e) => {
    let k = keyMap[e.key] || (/^[0-9*#]$/.test(e.key) ? e.key : null);
    if (k) dispatch(k, false);
  };
  document.addEventListener('keydown', kd);
  document.addEventListener('keyup', ku);
  cleanupFns.push(() => { document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); });
  canvas.addEventListener('pointerdown', (e) => {
    if (E.over || !E.clickHandler) return;
    const r = canvas.getBoundingClientRect();
    E.clickHandler((e.clientX - r.left) / r.width * 160, (e.clientY - r.top) / r.height * 192);
  });
  let tx = 0, ty = 0;
  canvas.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  canvas.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
    dispatch(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? '6' : '4') : (dy > 0 ? '8' : '2'), true);
  }, { passive: true });
  return E;
}

/* Catalog, tabs, leaderboard */
function iconFor(g) {
  const c = g.color || '#7c3aed';
  return '<svg viewBox="0 0 48 48" width="34" height="34"><rect x="3" y="13" width="42" height="24" rx="12" fill="rgba(255,255,255,.22)"/>' +
    '<rect x="13" y="22" width="4" height="8" rx="1" fill="#fff"/><rect x="11" y="24" width="8" height="4" rx="1" fill="#fff"/>' +
    '<circle cx="32" cy="23" r="2.6" fill="#fff"/><circle cx="38" cy="28" r="2.6" fill="' + esc(c) + '"/></svg>';
}
function renderCatalog() {
  const q = $('search').value.trim().toLowerCase();
  const cat = document.querySelector('.chip.active').dataset.cat;
  const list = games.filter((g) => (cat === 'all' || g.category === cat) &&
    (g.title.toLowerCase().includes(q) || g.description.toLowerCase().includes(q) ||
     (g.model || '').toLowerCase().includes(q)));
  $('catalog').innerHTML = list.length ? list.map((g) =>
    '<article class="card"><div class="icon" style="background:' + esc(g.color || '#7c3aed') + '">' + iconFor(g) + '</div>' +
    '<h3>' + esc(g.title) + '</h3><p>' + esc(g.description) + '</p>' +
    '<div class="meta"><span class="badge">' + esc(g.category) + '</span><span>' + esc(g.model || '') + '</span></div>' +
    '<button class="btn primary" data-play="' + esc(g.slug) + '">Play ' + esc(g.title) + '</button></article>').join('')
    : '<p class="muted">No game found. Try another search.</p>';
  document.querySelectorAll('[data-play]').forEach((b) => b.addEventListener('click', () => {
    selectGame(b.dataset.play);
    document.getElementById('play').scrollIntoView({ behavior: 'smooth' });
    startCurrent();
  }));
}
function renderTabs() {
  $('tabs').innerHTML = games.map((g) =>
    '<button class="tab' + (g.slug === currentSlug ? ' active' : '') + '" data-tab="' + esc(g.slug) + '" role="tab">' + esc(g.title) + '</button>').join('');
  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => selectGame(b.dataset.tab)));
  const filter = $('board-filter'), keep = filter.value;
  filter.innerHTML = '<option value="">All games</option>' +
    games.map((g) => '<option value="' + esc(g.slug) + '">' + esc(g.title) + '</option>').join('');
  filter.value = keep;
  $('stat-games').textContent = games.length;
}
function selectGame(slug) {
  stopGame();
  currentSlug = slug;
  const g = games.find((x) => x.slug === slug) || games[0];
  $('stage-title').textContent = g.title;
  $('stage-desc').textContent = g.description + ' Known on: ' + (g.model || '') + '. Controls: ' + (g.controls || '');
  $('play-hint').textContent = 'Now playing: ' + g.title + ' (' + g.category + ' era)';
  $('submit-box').hidden = true;
  setScore(0);
  setStatus('Press start when ready.');
  $('stage').innerHTML = '<p class="muted" style="font-size:18px;text-align:center">Press <strong>Start game</strong> to begin ' + esc(g.title) + '.<br><small>' + esc(g.model || '') + ' era recreation</small></p>';
  renderTabs();
}
function startCurrent() {
  stopGame();
  $('submit-box').hidden = true;
  setScore(0);
  const g = games.find((x) => x.slug === currentSlug) || games[0];
  const fn = window.PLAYERS[currentSlug];
  if (!fn) { setStatus('This game failed to load.'); return; }
  const E = makeEnv($('stage'), g.title);
  fn(E);
}
async function loadBoard() {
  const slug = $('board-filter').value;
  try {
    const res = await fetch('/api/scores?limit=20' + (slug ? '&game=' + encodeURIComponent(slug) : ''));
    const data = await res.json();
    const rows = data.scores || [];
    $('board-body').innerHTML = rows.length ? rows.map((r, i) =>
      '<tr><td class="rank">' + (i + 1) + '</td><td>' + esc(r.player) + '</td><td>' + esc(r.gameTitle || r.game) + '</td>' +
      '<td class="score">' + Number(r.score).toLocaleString() + '</td><td>' + esc(String(r.createdAt || '').slice(0, 10)) + '</td></tr>').join('')
      : '<tr><td colspan="5" class="muted">No scores yet. Be the first on the board.</td></tr>';
    if (!slug && typeof data.total === 'number') $('stat-scores').textContent = data.total;
  } catch (e) {
    $('board-body').innerHTML = '<tr><td colspan="5" class="muted">Could not load scores right now.</td></tr>';
  }
}
$('submit-box').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = $('player-name').value.trim();
  if (name.length < 2) { $('submit-status').textContent = 'Name must be at least 2 characters.'; return; }
  $('submit-status').textContent = 'Saving...';
  try {
    const res = await fetch('/api/scores', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ player: name, game: currentSlug, score: currentScore }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Save failed');
    localStorage.setItem('gamebangla-name', name);
    $('submit-status').textContent = 'Saved. You are on the leaderboard.';
    $('board-filter').value = currentSlug;
    loadBoard();
    document.getElementById('leaderboard').scrollIntoView({ behavior: 'smooth' });
  } catch (err) { $('submit-status').textContent = err.message; }
});
$('search').addEventListener('input', renderCatalog);
document.querySelectorAll('.chip').forEach((chip) => chip.addEventListener('click', () => {
  document.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
  chip.classList.add('active'); renderCatalog();
}));
$('start-btn').addEventListener('click', startCurrent);
$('board-filter').addEventListener('change', loadBoard);
$('board-refresh').addEventListener('click', loadBoard);
window.addEventListener('load', async () => {
  renderTabs(); renderCatalog(); selectGame('snake-ii');
  try {
    const res = await fetch('/api/games');
    const data = await res.json();
    if (Array.isArray(data.games) && data.games.length) {
      games = data.games; renderTabs(); renderCatalog(); selectGame(currentSlug);
    }
  } catch (e) { /* fallback catalog stays */ }
  loadBoard();
});

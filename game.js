/* ============================================================
   Leah's Memory Match — game logic
   No frameworks, no build step. Plain JavaScript.
   ============================================================ */

// How many matching PAIRS each level has, and how many grid columns.
const LEVELS = {
  easy:   { pairs: 6,  cols: 3 },   // 12 cards
  medium: { pairs: 8,  cols: 4 },   // 16 cards
  hard:   { pairs: 10, cols: 4 },   // 20 cards
};

// Soft pastel colour behind each set's icon on the start screen.
const CHIP_COLORS = {
  animals: 'linear-gradient(135deg, #bff3dd, #cfe6ff)',
  cars:    'linear-gradient(135deg, #cfe6ff, #cdc6ff)',
  fun:     'linear-gradient(135deg, #ffe1c9, #ffd3e8)',
};

// ---- Element references ----
const themeScreen = document.getElementById('theme-screen');
const levelScreen = document.getElementById('level-screen');
const gameScreen  = document.getElementById('game-screen');
const winScreen   = document.getElementById('win-screen');
const themeList   = document.getElementById('theme-list');
const levelThemeLabel = document.getElementById('level-theme-label');
const board       = document.getElementById('board');
const movesEl     = document.getElementById('moves');
const matchesEl   = document.getElementById('matches');
const winStatsEl  = document.getElementById('win-stats');
const soundToggle = document.getElementById('sound-toggle');

// ---- Game state ----
let selectedThemeKey = null;
let firstCard = null;     // the first flipped card waiting for a match
let lockBoard = false;    // true while two cards are being compared
let moves = 0;
let matches = 0;
let totalPairs = 0;
let soundOn = true;

// ============================================================
//  Start screen: build the list of picture sets
// ============================================================
function buildThemeList() {
  themeList.innerHTML = '';
  for (const [key, theme] of Object.entries(THEMES)) {
    const card = document.createElement('button');
    card.className = 'theme-card';
    card.dataset.theme = key;

    const chip = document.createElement('span');
    chip.className = 'theme-chip';
    chip.style.background = CHIP_COLORS[key] || 'var(--lavender)';
    chip.textContent = theme.icon;

    const meta = document.createElement('span');
    meta.className = 'theme-meta';
    const name = document.createElement('span');
    name.className = 'theme-name';
    name.textContent = theme.label;
    const sub = document.createElement('span');
    sub.className = 'theme-sub';
    sub.textContent = theme.count > 0 ? `${theme.count} pictures` : 'Colourful emoji';
    meta.appendChild(name);
    meta.appendChild(sub);

    const chev = document.createElement('span');
    chev.className = 'chev';
    chev.textContent = '›';

    card.appendChild(chip);
    card.appendChild(meta);
    card.appendChild(chev);
    card.addEventListener('click', () => chooseTheme(key));
    themeList.appendChild(card);
  }
}

function chooseTheme(key) {
  selectedThemeKey = key;
  levelThemeLabel.textContent = THEMES[key].icon + ' ' + THEMES[key].label;
  showScreen(levelScreen);
}

// ============================================================
//  Building a game
// ============================================================

// Pick the faces (photos from the chosen set first, then emoji to fill).
function pickFaces(theme, pairs) {
  const faces = [];

  if (theme.dir && theme.count > 0) {
    // Shuffle the available picture numbers so each game looks different.
    const numbers = shuffle(Array.from({ length: theme.count }, (_, i) => i + 1));
    for (const n of numbers) {
      if (faces.length >= pairs) break;
      const file = String(n).padStart(2, '0') + '.jpg';
      faces.push({ type: 'img', value: theme.dir + file });
    }
  }

  // Fill any remainder with this set's emoji.
  const emojiPool = shuffle([...theme.fallback]);
  for (const e of emojiPool) {
    if (faces.length >= pairs) break;
    faces.push({ type: 'emoji', value: e });
  }

  return faces.slice(0, pairs);
}

function startGame(level) {
  const config = LEVELS[level];
  const theme = THEMES[selectedThemeKey];
  totalPairs = config.pairs;
  moves = 0;
  matches = 0;
  firstCard = null;
  lockBoard = false;
  movesEl.textContent = '0';
  matchesEl.textContent = '0';

  // Two of each face, then shuffle the whole deck.
  const faces = pickFaces(theme, config.pairs);
  const deck = shuffle([...faces, ...faces]);

  board.dataset.cols = config.cols;
  board.dataset.level = level;
  board.innerHTML = '';
  deck.forEach((face) => board.appendChild(makeCard(face)));

  showScreen(gameScreen);
}

function makeCard(face) {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.id = face.value;   // image path or emoji — used to check matches

  const inner = document.createElement('div');
  inner.className = 'card-inner';

  const back = document.createElement('div');
  back.className = 'card-face card-back';
  back.textContent = '?';

  const front = document.createElement('div');
  front.className = 'card-face card-front';
  if (face.type === 'img') {
    const img = document.createElement('img');
    img.src = face.value;
    img.alt = '';
    img.draggable = false;
    front.appendChild(img);
  } else {
    front.textContent = face.value;
  }

  inner.appendChild(back);
  inner.appendChild(front);
  card.appendChild(inner);

  card.addEventListener('click', () => onCardClick(card));
  return card;
}

// ============================================================
//  Playing
// ============================================================

function onCardClick(card) {
  if (lockBoard) return;
  if (card === firstCard) return;
  if (card.classList.contains('matched')) return;
  if (card.classList.contains('flipped')) return;

  card.classList.add('flipped');
  beep('flip');

  if (!firstCard) {
    firstCard = card;
    return;
  }

  moves++;
  movesEl.textContent = String(moves);

  if (firstCard.dataset.id === card.dataset.id) {
    handleMatch(firstCard, card);
  } else {
    handleMismatch(firstCard, card);
  }
}

function handleMatch(a, b) {
  lockBoard = true;
  setTimeout(() => {
    a.classList.add('matched');
    b.classList.add('matched');
    beep('match');
    matches++;
    matchesEl.textContent = String(matches);
    firstCard = null;
    lockBoard = false;
    if (matches === totalPairs) setTimeout(winGame, 600);
  }, 350);
}

function handleMismatch(a, b) {
  lockBoard = true;
  a.classList.add('wrong');
  b.classList.add('wrong');
  setTimeout(() => {
    a.classList.remove('flipped', 'wrong');
    b.classList.remove('flipped', 'wrong');
    firstCard = null;
    lockBoard = false;
  }, 850);
}

function winGame() {
  winStatsEl.textContent = `You found all ${totalPairs} pairs in ${moves} moves!`;
  showScreen(winScreen);
  launchConfetti();
  beep('win');
}

// ============================================================
//  Helpers
// ============================================================
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function showScreen(screen) {
  [themeScreen, levelScreen, gameScreen, winScreen].forEach((s) => s.classList.add('hidden'));
  screen.classList.remove('hidden');
}

// ---- Gentle sound effects (made in the browser, no files needed) ----
let audioCtx = null;
function beep(kind) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = {
      flip:  [{ f: 520, t: 0.08 }],
      match: [{ f: 660, t: 0.1 }, { f: 880, t: 0.12 }],
      win:   [{ f: 523, t: 0.12 }, { f: 659, t: 0.12 }, { f: 784, t: 0.18 }],
    }[kind] || [];
    let when = audioCtx.currentTime;
    for (const n of notes) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = n.f;
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(0.2, when + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + n.t);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(when);
      osc.stop(when + n.t);
      when += n.t;
    }
  } catch (e) { /* sound is optional; never let it break the game */ }
}

// ---- Pastel confetti for the win screen ----
function launchConfetti() {
  const canvas = document.getElementById('confetti');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#cdc6ff', '#ffd3e8', '#bff3dd', '#ffe1c9', '#cfe6ff', '#fff0c2'];
  const pieces = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height,
    r: 5 + Math.random() * 7,
    c: colors[Math.floor(Math.random() * colors.length)],
    vy: 2 + Math.random() * 3,
    vx: -1 + Math.random() * 2,
    rot: Math.random() * Math.PI,
    vr: -0.1 + Math.random() * 0.2,
  }));

  let frames = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.roundRect(-p.r / 2, -p.r / 2, p.r, p.r, 2);
      ctx.fill();
      ctx.restore();
    }
    frames++;
    if (frames < 260) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw();
}

// ============================================================
//  Wire up the buttons
// ============================================================
buildThemeList();

document.querySelectorAll('.level-btn').forEach((btn) => {
  btn.addEventListener('click', () => startGame(btn.dataset.level));
});
document.getElementById('level-back').addEventListener('click', () => showScreen(themeScreen));
document.getElementById('back-btn').addEventListener('click', () => showScreen(levelScreen));
document.getElementById('restart-btn').addEventListener('click', () => startGame(board.dataset.level || 'easy'));
document.getElementById('play-again-btn').addEventListener('click', () => showScreen(themeScreen));

soundToggle.addEventListener('click', () => {
  soundOn = !soundOn;
  soundToggle.textContent = soundOn ? '🔊' : '🔇';
});

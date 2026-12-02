const $ = s => document.querySelector(s);
const wait = ms => new Promise(r => setTimeout(r, ms));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let sound = true;
const SFX = {};
function sfx(n, vol = .5) {
  if (!sound || reduce) return;
  try { const a = SFX[n] || (SFX[n] = new Audio(`assets/sfx/${n}.mp3`)); a.volume = vol; a.currentTime = 0; a.play().catch(() => {}); } catch {}
}
// Browsers only allow sound after one click or key press on the page.
let unlocked = false;
const sndBtn = $('#snd'), sndT = $('#snd-t');
function setSnd() {
  sndBtn.classList.toggle('on', sound && unlocked);
  sndT.textContent = !sound ? 'sound off' : unlocked ? 'sound on' : 'sound: click page';
}
function unlock() {
  if (unlocked) return; unlocked = true; setSnd();
  ['honk', 'crunch', 'meow', 'hit', 'brains'].forEach(n => { SFX[n] = SFX[n] || new Audio(`assets/sfx/${n}.mp3`); SFX[n].preload = 'auto'; });
}
['pointerdown', 'keydown', 'touchstart'].forEach(t => addEventListener(t, unlock, { passive: true }));
sndBtn.onclick = () => { sound = !sound; setSnd(); };
setSnd();
$('#jg').onclick = () => {
  const on = document.body.classList.toggle('jargon');
  $('#jg').setAttribute('aria-pressed', on); $('#jg-t').textContent = on ? 'jargon: on' : 'jargon: off'; $('#jg-i').textContent = on ? '∑∂' : 'Aa';
};

/* ---------- notification ---------- */
let toastTimer;
function toast(msg, ms = 3800) {
  $('#toast-text').textContent = msg;
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), ms);
}

/* ---------- mood + timeline reveal ---------- */
const moodIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) document.body.dataset.mood = e.target.dataset.mood;
}), { rootMargin: '-45% 0px -45% 0px' });
document.querySelectorAll('[data-mood]:not(body)').forEach(el => moodIO.observe(el));
const jobIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); jobIO.unobserve(e.target); }
}), { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('.job').forEach(j => jobIO.observe(j));

/* ---------- sparkles: long vertical, short horizontal, curved ("webbed") sides ---------- */
const STAR = '<svg viewBox="-1 -1 2 2"><path d="M0-1Q.06-.06 .42 0Q.06.06 0 1Q-.06.06 -.42 0Q-.06-.06 0-1Z" fill="currentColor"/></svg>';
for (let i = 0; i < 46; i++) {
  const s = document.createElement('i');
  const size = Math.random() < .82 ? 8 + Math.random() * 8 : 22 + Math.random() * 10;
  s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${size}px;height:${size}px;--d:${2.5 + Math.random() * 3}s;--l:-${Math.random() * 5}s` + (reduce ? ';animation:none;opacity:.6' : '');
  s.innerHTML = STAR;
  $('.sky').append(s);
}

/* ---------- sprites: assets/<name>.png if it exists, else an emoji ---------- */

/* ---------- sprites made of text: white, see-through, and identical on every device ---------- */
const ART = {
  'goose-sit': String.raw`
       _
      (o>
      ||
   ,-'  \
 <(_____ )
   '~~~~'
`.slice(1, -1),
  'goose-honk': String.raw`
       _
      (O>>
      ||
   ,-'  \
 <(_____ )
   '~~~~'
`.slice(1, -1),
  'goose-fly1': String.raw`
  \\   _
   \\ (o>
    \\||
   ,-'  \
 <(_____ )
   '~~~~'
`.slice(1, -1),
  'goose-fly2': String.raw`
       _
      (o>
      ||
   ,-'  \
 <(_____ )
   //  \\
  //    \\
`.slice(1, -1),
  'goose-eat': String.raw`
   ,-'--.
 <(_____ )
   '~~~~'|
         (o>
`.slice(1, -1),
  'goose-sad': String.raw`
       _
      (-_>
      ||
   ,-'  \
 <(_____ )
   '~~~~'
`.slice(1, -1),
  'cat-sit': String.raw`
 /\_/\
( o.o )
 > ^ <
 /   \
(_/ \_)~
`.slice(1, -1),
  'cat-lick': String.raw`
 /\_/\
( -.- )
 > p <
 /   \
(_/ \_)~
`.slice(1, -1),
  crumb: '.:'
};
const EMOJI = {
  sunflower1: '🌻', sunflower2: '🌻', peashooter1: '🌱', 'peashooter-shoot': '🌱', pea: '🟢',
  'zombie-walk1': '🧟', 'zombie-walk2': '🧟', 'zombie-noarm': '🧟', 'zombie-noleg': '🧟', 'zombie-down': '🧟'
};
const have = {};
Object.keys(EMOJI).forEach(k => { const i = new Image(); i.onload = () => { have[k] = true; if (k === 'peashooter1') frame(shooter, k); if (k === 'goose-sit') frame(pg, k); }; i.src = `assets/${k}.png`; });
function frame(el, k) {
  if (ART[k]) { el.classList.add('ascii'); el.style.backgroundImage = 'none'; el.textContent = ART[k]; return; }
  el.classList.remove('ascii');
  if (have[k]) { el.style.backgroundImage = `url(assets/${k}.png)`; el.textContent = ''; }
  else { el.style.backgroundImage = 'none'; el.textContent = EMOJI[k]; }
}
function place(el, x, y, ms) {
  el.style.transition = ms ? `transform ${ms}ms ease-in-out` : 'none';
  el.style.transform = `translate(${x}px,${y}px)`;
}
const say = (el, t) => t ? el.dataset.say = t : el.removeAttribute('data-say');

/* ---------- skeleton: three clips, green removed live on a canvas ---------- */
// Played in this order. scale only applies on desktop; rate < 1 slows the clip.
const CLIPS = [
  { src: 'assets/skeleton3.mp4', scale: 1, rate: 1 },
  { src: 'assets/skeleton1.mp4', scale: .6, rate: 1 },
  { src: 'assets/skeleton2.mp4', scale: 1, rate: .75 }
];
const SKELETON_CHANCE = .65;  // chance per open; guaranteed by the 4th open if none has played
const vid = $('#vid'), cv = $('#gag');
const ctx = cv.getContext('2d', { willReadFrequently: true });
const off = document.createElement('canvas');
const octx = off.getContext('2d', { willReadFrequently: true });
let running = false, lastRun = 0, runs = 0, lastClip = -1;
const KEY_HARD = 60, KEY_SOFT = 20;   // tune if green edges remain
const EDGE = 3;                        // pixels cropped off every edge of the keyed frame (hides border lines)

function keyFrame() {
  const w = off.width, h = off.height;
  octx.drawImage(vid, 0, 0, w, h);
  const img = octx.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const px = (i >> 2) % w, py = ((i >> 2) / w) | 0;
    if (px < EDGE || py < EDGE || px >= w - EDGE || py >= h - EDGE) { d[i + 3] = 0; continue; }
    if (d[i] < 45 && d[i + 1] < 45 && d[i + 2] < 45) { d[i + 3] = 0; continue; }  // clip's black bars/frames
    const m = Math.max(d[i], d[i + 2]), k = d[i + 1] - m;
    if (k > KEY_HARD) d[i + 3] = 0;
    else if (k > KEY_SOFT) { d[i + 3] = 255 * (KEY_HARD - k) / (KEY_HARD - KEY_SOFT); d[i + 1] = m; }
    else if (k > 0) d[i + 1] = m;
  }
  ctx.putImageData(img, 0, 0);
}
async function runVideo() {
  const clip = CLIPS[Math.min(runs, CLIPS.length - 1)];
  vid.defaultPlaybackRate = clip.rate; vid.src = clip.src; vid.muted = !sound;
  try { await vid.play(); }
  catch { vid.muted = true; try { await vid.play(); } catch { return runEmoji(); } }
  vid.playbackRate = clip.rate;
  cv.style.transform = innerWidth > 800 ? `scale(${clip.scale})` : 'none';
  const s = Math.min(1, 640 / vid.videoWidth);
  off.width = cv.width = Math.round(vid.videoWidth * s);
  off.height = cv.height = Math.round(vid.videoHeight * s);
  await new Promise(res => {
    let done = false, shown = false;
    vid.onended = vid.onerror = () => { done = true; res(); };
    const tick = () => {
      if (done) return;
      keyFrame();
      if (!shown && vid.currentTime > .12) { cv.style.display = 'block'; shown = true; }
      requestAnimationFrame(tick);
    };
    tick();
  });
  cv.style.display = 'none';
}
async function runEmoji() {
  const s = document.createElement('div');
  s.className = 'sprite'; s.textContent = '💀'; s.style.fontSize = '96px'; s.style.top = '55vh';
  document.body.append(s);
  await s.animate([{ transform: `translateX(${innerWidth + 100}px) rotate(-10deg)` }, { transform: 'translateX(-160px) rotate(10deg)' }], { duration: 900, easing: 'linear' }).finished;
  s.remove();
}
const LINES = ["must've been the wind..", '...did you see that?', "alright, I'll stop with that"];
let opens = 0;
async function skeleton() {
  if (running || runs >= 3 || Date.now() - lastRun < 6000) return;
  opens++;
  if (!(runs === 0 && opens >= 4) && Math.random() > SKELETON_CHANCE) return;
  running = true;
  if (!reduce) await runVideo();
  await wait(800);
  toast(LINES[Math.min(runs++, LINES.length - 1)]);
  lastRun = Date.now(); running = false;
}
document.querySelectorAll('.job-btn').forEach(b => b.addEventListener('click', () => {
  const open = b.getAttribute('aria-expanded') !== 'true';
  b.setAttribute('aria-expanded', open);
  $('#' + b.getAttribute('aria-controls')).classList.toggle('open', open);
  if (open) skeleton();
}));

/* ---------- goose: guards LinkedIn once, eats the crumb from "unpaid" ---------- */
const link = $('#linkedin'), pg = $('#pgoose'), goose = pg;   // one goose: it sits on LinkedIn and also fetches the crumb
frame(pg, 'goose-sit');
let goosed = false, gooseBusy = false, flap;
try { goosed = sessionStorage.getItem('goosed') === '1'; } catch {}
if (location.search.includes('goose')) goosed = false;   // add ?goose to the URL to test it again
async function fly(x, y, ms) {
  let n = 0;
  flap = setInterval(() => frame(goose, n++ % 2 ? 'goose-fly1' : 'goose-fly2'), 140);
  place(goose, x, y, ms); await wait(ms + 50); clearInterval(flap);
}
async function perch(a, b, label, times, el = goose) {
  for (let i = 0; i < times; i++) {
    frame(el, a); say(el, label); if (label === 'HONK') sfx('honk'); await wait(500);
    frame(el, b); say(el, ''); await wait(150);
  }
}
async function honk() {
  if (goosed || gooseBusy) return;
  gooseBusy = true;
  if (!reduce) {
    $('main').classList.add('shake');
    await perch('goose-honk', 'goose-sit', 'HONK', 3, pg);
    $('main').classList.remove('shake');
  }
  goosed = true; gooseBusy = false;
  try { sessionStorage.setItem('goosed', '1'); } catch {}
}
link.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') honk(); });   // only hovering LinkedIn itself
link.addEventListener('click', e => { if (!goosed) { e.preventDefault(); honk(); } });

const FEED = ["thanks for feeding it. it will expect this daily now.", 'oh...', 'alright.. maybe just..', 'maybe we should stop now..', "now now, I'll have to disable that button if you keep going", 'okay. that is it. the goose is full.'];
let fed = 0, spam = 0, lastSpam = 0;
$('#unpaid').addEventListener('click', async () => {
  if (gooseBusy) return;
  if (fed >= FEED.length) {   // already overfed: scold only if someone keeps clicking
    if (++spam >= 3 && Date.now() - lastSpam > 8000) { toast('geez, stop spamming'); lastSpam = Date.now(); spam = 0; }
    return;
  }
  gooseBusy = true;
  const crumb = $('#crumb'), r = $('#unpaid').getBoundingClientRect(), cx = r.right + 10, cy = r.top - 6;
  if (!reduce) {
    const g = pg.getBoundingClientRect(), dx = cx - g.width * 1.1 - g.left, dy = cy - g.height - g.top, ms = Math.max(1000, Math.hypot(dx, dy) * 3);
    frame(crumb, 'crumb'); crumb.hidden = false; place(crumb, cx, cy, 0);
    pg.classList.add('fly'); await fly(dx, dy, ms);
    sfx('crunch');
    await perch('goose-eat', 'goose-sit', '', 2);
    crumb.hidden = true;
    await fly(0, 0, ms);                   // ...and goes back to its spot
    frame(pg, 'goose-sit'); pg.classList.remove('fly');
  }
  toast(FEED[fed++]);
  if (fed >= FEED.length) { $('#unpaid').setAttribute('aria-disabled', 'true'); $('#unpaid').textContent = 'overfed'; }
  gooseBusy = false;
});

/* ---------- cat: shows up when you go idle ---------- */
const cat = $('#cat');
const fine = matchMedia('(pointer:fine)').matches;
const IDLE = 15000;   // seconds of doing nothing before the cat shows up (raise it if it startles readers)
let inside = false, idleTimer, catOn = false, lx = innerWidth / 2, ly = innerHeight * .6;
async function catShow() {
  if (reduce || catOn || running || gooseBusy || !document.hasFocus() || (fine && !inside)) return;
  catOn = true;
  const y = Math.min(ly, innerHeight - 160);
  cat.hidden = false; frame(cat, 'cat-sit'); place(cat, innerWidth + 80, y, 0); cat.offsetWidth;
  sfx('meow', .2); place(cat, lx + 20, y + 10, 2200); await wait(2250);
  if (!catOn) return;
  let n = 0;
  cat._t = setInterval(() => { const l = n++ % 2; frame(cat, l ? 'cat-lick' : 'cat-sit'); say(cat, l ? '*lick*' : ''); }, 350);
}
function catLeave() {
  if (!catOn) return;
  catOn = false; clearInterval(cat._t); say(cat, '');
  place(cat, innerWidth + 80, Math.min(ly, innerHeight - 160), 1400);
  setTimeout(() => { if (!catOn) cat.hidden = true; }, 1450);
}
function poke(e) {
  if (e && e.clientX != null) { lx = e.clientX; ly = e.clientY; }
  catLeave(); clearTimeout(idleTimer); idleTimer = setTimeout(catShow, IDLE);
}
['pointermove', 'pointerdown', 'keydown', 'scroll', 'wheel'].forEach(t => addEventListener(t, poke, { passive: true }));
poke();
function catHide() { catOn = false; clearInterval(cat._t); say(cat, ''); cat.hidden = true; }
document.documentElement.addEventListener('mouseleave', () => { inside = false; catHide(); });
document.documentElement.addEventListener('mouseenter', () => inside = true);
addEventListener('pointermove', () => inside = true, { passive: true });
addEventListener('blur', catHide);
addEventListener('focus', () => poke());
addEventListener('resize', () => { catHide(); poke(); });

/* ---------- lawn: swaying pixel grass, sunflower, peashooter, approaching zombie ---------- */
const gc = $('#grass'), g = gc.getContext('2d'), PX = 4;
let gt = 0;
function sizeGrass() { gc.width = Math.ceil(innerWidth / PX); gc.height = 24; drawGrass(); }
function drawGrass() {
  const W = gc.width, H = gc.height;
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#3b2a1a'; g.fillRect(0, H - 2, W, 2);
  for (let x = 0; x < W; x += 3) {
    const h = 6 + ((x * 7919) % 7) + (x % 5 === 0 ? 3 : 0), lean = Math.sin(gt + x * .15);
    for (let y = 0; y < h; y++) {
      g.fillStyle = y > h - 3 ? '#9be35f' : y > h / 2 ? '#4fae3a' : '#2f7d32';
      g.fillRect(x + Math.round(lean * y * y / (h * 2.2)), H - 2 - y, 2, 1);
    }
  }
}
sizeGrass(); addEventListener('resize', sizeGrass);
if (!reduce) setInterval(() => { gt += .5; drawGrass(); }, 160);

const sun = $('#sun'), shooter = $('#shooter'), zombie = $('#zombie');
frame(sun, 'sunflower1'); frame(shooter, 'peashooter1');
if (!reduce) { let s = 0; setInterval(() => frame(sun, ++s % 2 ? 'sunflower2' : 'sunflower1'), 700); }

const zStart = () => innerWidth - 90, zEnd = () => Math.max(innerWidth * .02 + 150, 160);
let lastShot = 0, lastK = '';
function progress() { return Math.min(1, Math.max(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))); }
function updateZombie() {
  const p = progress();
  zombie.style.transform = `translateX(${zStart() + (zEnd() - zStart()) * p}px)`;
  zombie.classList.toggle('down', p >= .97);
  const k = p >= .97 ? 'zombie-down' : p >= .8 ? 'zombie-noleg' : p >= .55 ? 'zombie-noarm' : (Math.floor(scrollY / 40) % 2 ? 'zombie-walk1' : 'zombie-walk2');
  lastK = k;
  frame(zombie, k);
  if (p >= .97 && !have['zombie-down']) zombie.style.transform += ' rotate(90deg)';
}
// Peas are real objects: they fly at a fixed speed and vanish at the zombie's horizontal midpoint.
const PEA_SPEED = 560;   // px per second
const peas = [];
let peaLoop = false, hits = 0, lastT = 0;
const zx = () => zStart() + (zEnd() - zStart()) * progress();
function shoot() {
  if (reduce || peas.length >= 4) return;
  frame(shooter, 'peashooter-shoot'); setTimeout(() => frame(shooter, 'peashooter1'), 160);
  const el = document.createElement('div');
  el.className = 'sprite pea'; frame(el, 'pea'); $('#lawn').append(el);
  peas.push({ el, x: innerWidth * .02 + 120 });
  if (!peaLoop) { peaLoop = true; lastT = performance.now(); requestAnimationFrame(movePeas); }
}
function hitZombie() {
  hits++;
  sfx('hit', .08);
  if (hits % 4 === 0) sfx('brains', .3);   // only on hits, so never while scrolling up
  zombie.classList.add('hit'); setTimeout(() => zombie.classList.remove('hit'), 120);
}
function movePeas(t) {
  const dt = Math.min(.05, (t - lastT) / 1000); lastT = t;
  const mid = zx() + 32;                    // zombie sprite is 64px wide
  for (let i = peas.length - 1; i >= 0; i--) {
    const p = peas[i]; p.x += PEA_SPEED * dt;
    p.el.style.transform = `translateX(${p.x}px)`;
    if (p.x + 10 >= mid) { p.el.remove(); peas.splice(i, 1); hitZombie(); }
    else if (p.x > innerWidth) { p.el.remove(); peas.splice(i, 1); }
  }
  if (peas.length) requestAnimationFrame(movePeas); else peaLoop = false;
}
const tl = $('.timeline'), vtxt = $('#vtxt'), idc = $('.idcard');
const idRows = [...idc.querySelectorAll('dl div')];
function updateSpine() {
  const r = tl.getBoundingClientRect();
  tl.style.setProperty('--fill', Math.min(1, Math.max(0, (innerHeight * .65 - r.top) / r.height)));
}
function updateId() {
  const p = Math.min(1, scrollY / (innerHeight * .6));
  idRows.forEach((r, i) => r.classList.toggle('ok', p >= (i + 1) / 5));
  idc.classList.toggle('ok', p >= 1);
  vtxt.textContent = p >= 1 ? 'verified human ✓' : 'verifying…';
}
function onScroll() {
  updateZombie(); updateSpine(); updateId();
  if (scrollY - lastShot > 170) { lastShot = scrollY; shoot(); }   // only when scrolling down
  else if (scrollY < lastShot) lastShot = scrollY;
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* ---------- email: copy to clipboard (mailto does nothing without a mail app) ---------- */
$('#email').addEventListener('click', async e => {
  e.preventDefault();
  try { await navigator.clipboard.writeText('sutharya8@gmail.com'); toast('email copied: sutharya8@gmail.com'); }
  catch { location.href = 'mailto:sutharya8@gmail.com'; }
});


/* ---------- caption deck: stacked cards, arrow keys or swipe, caption types itself out ---------- */
const deck = $('.deck'), cards = [...deck.querySelectorAll('.card')], dots = [...deck.querySelectorAll('.dots i')];
const genzEl = deck.querySelector('.genz');
let di = 0, typing, deckSeen = false;
function typeInto(el, text) {
  clearInterval(typing); el.textContent = '';
  if (reduce) { el.textContent = text; return; }
  let i = 0;
  typing = setInterval(() => { el.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(typing); }, 12);
}
function setDeck(n) {
  di = (n + cards.length) % cards.length;
  cards.forEach((c, k) => c.dataset.pos = (k - di + cards.length) % cards.length);
  dots.forEach((d, k) => d.classList.toggle('on', k === di));
  const c = cards[di];
  deck.querySelector('.cap .tag').textContent = c.dataset.tag;
  deck.querySelector('.cap .note').textContent = c.dataset.note;
  clearInterval(typing); genzEl.textContent = '';
  if (c.dataset.done) genzEl.textContent = c.dataset.text;          // already seen: no retyping
  else if (deckSeen) { typeInto(genzEl, c.dataset.text); c.dataset.done = '1'; }
}
setDeck(0);
new IntersectionObserver((es, o) => {
  if (es[0].isIntersecting) { deckSeen = true; typeInto(genzEl, cards[di].dataset.text); cards[di].dataset.done = '1'; o.disconnect(); }
}, { threshold: .5 }).observe(deck);
deck.querySelector('.prev').addEventListener('click', () => setDeck(di - 1));
deck.querySelector('.next').addEventListener('click', () => setDeck(di + 1));
cards.forEach((c, k) => c.addEventListener('click', () => { if (k !== di) setDeck(k); }));
addEventListener('keydown', e => {
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && deck.matches(':hover, :focus-within')) {
    e.preventDefault(); setDeck(di + (e.key === 'ArrowRight' ? 1 : -1));
  }
});
let swipeX = 0;
deck.addEventListener('touchstart', e => { swipeX = e.touches[0].clientX; }, { passive: true });
deck.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - swipeX;
  if (Math.abs(dx) > 40) setDeck(di + (dx < 0 ? 1 : -1));
});

/* ---------- real-or-fake mini game (EchoFake samples in assets/sfx) ---------- */
const GAME = [
  { name: 'bonafide', real: true, label: 'real voice' },
  { name: 'fake', real: false, label: 'AI voice' },
  { name: 'replay_bonafide', real: true, label: 'real voice, replayed through a speaker' },
  { name: 'replay_fake', real: false, label: 'AI voice, replayed through a speaker' }
];
const gAudio = $('#g-audio'), gWave = $('#wave'), gctx = gWave.getContext('2d');
const gRes = $('#g-res'), gGoose = $('#g-goose'), gPlay = $('#g-play'), gAgain = $('#g-again');
const gAns = [...document.querySelectorAll('#game-box .ans')], gDots = [...document.querySelectorAll('#game-box .dots i')];
let gOrder = [], gi = 0, gScore = 0, gAnswered = false, gAC = null, gAnalyser = null, gLoop = false;

function gShuffle(a) { return a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]); }
function gLoad(clip) {
  gAudio.innerHTML = '';
  const exts = ['wav', 'mp3', 'ogg', 'flac'];          // the first one that exists is used
  exts.forEach((ext, k) => {
    const s = document.createElement('source'); s.src = `assets/sfx/${clip.name}.${ext}`;
    if (k === exts.length - 1) s.addEventListener('error', () => { gRes.textContent = 'clip not found'; });
    gAudio.append(s);
  });
  gAudio.load();
}
function gSetup() {                                       // needs a click, so it runs on the first play
  if (gAC) return;
  try {
    gAC = new (window.AudioContext || window.webkitAudioContext)();
    const src = gAC.createMediaElementSource(gAudio);
    gAnalyser = gAC.createAnalyser(); gAnalyser.fftSize = 128;
    src.connect(gAnalyser); gAnalyser.connect(gAC.destination);
  } catch { gAC = null; gAnalyser = null; }
}
function gDraw() {
  const w = gWave.width, h = gWave.height, n = 32, bw = w / n;
  gctx.clearRect(0, 0, w, h);
  let d = null;
  if (gAnalyser) { d = new Uint8Array(gAnalyser.frequencyBinCount); gAnalyser.getByteFrequencyData(d); }
  gctx.fillStyle = 'rgba(242,234,216,.9)';
  for (let k = 0; k < n; k++) {
    const v = d ? d[Math.floor(k * d.length / n)] / 255 : 0;
    const bh = Math.max(3, Math.round(v * h / 4) * 4);     // stepped bars, pixel feel
    gctx.fillRect(k * bw + 2, h - bh, bw - 6, bh);
  }
  if (!gAudio.paused && !gAudio.ended) requestAnimationFrame(gDraw); else gLoop = false;
}
gAudio.addEventListener('play', () => { if (!gLoop) { gLoop = true; requestAnimationFrame(gDraw); } });
gAudio.addEventListener('ended', gDraw);
gAudio.addEventListener('playing', () => { if (!gAnswered) gAns.forEach(b => b.disabled = false); });

function gShow(i) {
  gi = i; gAnswered = false; gRes.textContent = ''; gGoose.textContent = '';
  gAns.forEach(b => b.disabled = true);
  gDots.forEach((d, k) => d.classList.toggle('on', k <= i));
  gLoad(gOrder[i]);
}
function gStart() { gOrder = gShuffle(GAME); gScore = 0; gAgain.hidden = true; gShow(0); gDraw(); }
function confetti() {                                      // a small handful of pieces falling beside the goose
  if (reduce) return;
  const stage = $('#g-stage'), cols = ['#a8c3a0', '#f2ead8', '#e6a8c0', '#e8c872', '#8fb7d6'];
  for (let k = 0; k < 12; k++) {
    const c = document.createElement('i'); c.className = 'cf';
    c.style.cssText = `left:calc(50% + ${Math.round(Math.random() * 150 - 75)}px);background:${cols[k % cols.length]};animation-delay:${(Math.random() * .4).toFixed(2)}s;animation-duration:${(1.1 + Math.random() * .7).toFixed(2)}s`;
    stage.append(c); setTimeout(() => c.remove(), 2200);
  }
}
function gAnswer(a) {
  if (gAnswered) return;
  gAnswered = true; gAns.forEach(b => b.disabled = true);
  const clip = gOrder[gi], ok = (a === 'real') === clip.real;
  if (ok) gScore++;
  gRes.textContent = (ok ? '✓ ' : '✗ ') + clip.label;
  gGoose.textContent = ART[ok ? 'goose-sit' : 'goose-sad'];
  if (ok) confetti();
  setTimeout(() => {
    if (gi < gOrder.length - 1) { gShow(gi + 1); gAudio.play().catch(() => {}); }   // next clip starts by itself
    else { gRes.textContent = `${gScore} / ${gOrder.length}`; gGoose.textContent = ''; gAgain.hidden = false; }
  }, 2400);
}
gPlay.addEventListener('click', async () => {
  gSetup();
  if (gAC && gAC.state === 'suspended') await gAC.resume();
  gAudio.play().catch(() => {});
});
gAns.forEach(b => b.addEventListener('click', () => gAnswer(b.dataset.a)));
gAgain.addEventListener('click', () => { gStart(); gAudio.play().catch(() => {}); });
gStart();
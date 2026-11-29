const $ = s => document.querySelector(s);
const wait = ms => new Promise(r => setTimeout(r, ms));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let sound = true;
const SFX = {};
function sfx(n, vol = .5) {
  if (!sound || reduce) return;
  try { const a = SFX[n] || (SFX[n] = new Audio(`assets/sfx/${n}.mp3`)); a.volume = vol; a.currentTime = 0; a.play().catch(() => {}); } catch {}
}
$('#snd').onclick = e => { sound = !sound; e.target.textContent = sound ? 'sound: on' : 'sound: off'; };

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
const EMOJI = {
  'goose-fly1': '🪿', 'goose-fly2': '🪿', 'goose-sit': '🪿', 'goose-honk': '🪿', 'goose-eat': '🪿', crumb: '🍞',
  'cat-sit': '🐈', 'cat-lick': '😸',
  sunflower1: '🌻', sunflower2: '🌻', peashooter1: '🌱', 'peashooter-shoot': '🌱', pea: '🟢',
  'zombie-walk1': '🧟', 'zombie-walk2': '🧟', 'zombie-noarm': '🧟', 'zombie-noleg': '🧟', 'zombie-down': '🧟'
};
const have = {};
Object.keys(EMOJI).forEach(k => { const i = new Image(); i.onload = () => { have[k] = true; if (k === 'peashooter1') frame(shooter, k); if (k === 'goose-sit') frame(pg, k); }; i.src = `assets/${k}.png`; });
function frame(el, k) {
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

function keyFrame() {
  const w = off.width, h = off.height;
  octx.drawImage(vid, 0, 0, w, h);
  const img = octx.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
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
const LINES = ["must've been the wind..", '...did you see that?', 'ok i am done now'];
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
  $('#' + b.getAttribute('aria-controls')).hidden = !open;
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
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || goosed || gooseBusy) return;
  const r = link.getBoundingClientRect();
  const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
  if (Math.hypot(dx, dy) < 120) honk();
});
link.addEventListener('click', e => { if (!goosed) { e.preventDefault(); honk(); } });

const FEED = ["thanks for feeding it. it will probably come back because of this.", 'oh...', 'alright.. maybe just..', 'maybe we should stop now..', "now now, I'll have to disable that button if you keep going"];
let fed = 0;
$('#unpaid').addEventListener('click', async () => {
  if (gooseBusy) return;
  if (fed >= FEED.length) {
    $('#unpaid').disabled = true; $('#unpaid').textContent = 'overfed';
    toast('okay. that is it. the goose is full.'); return;
  }
  gooseBusy = true;
  const crumb = $('#crumb'), r = $('#unpaid').getBoundingClientRect(), cx = r.right + 10, cy = r.top - 6;
  if (!reduce) {
    const g = pg.getBoundingClientRect(), dx = cx - 20 - g.left, dy = cy - 40 - g.top, ms = Math.max(1000, Math.hypot(dx, dy) * 3);
    frame(crumb, 'crumb'); crumb.hidden = false; place(crumb, cx, cy, 0);
    await fly(dx, dy, ms);                 // the LinkedIn goose goes to the crumb...
    sfx('crunch');
    await perch('goose-eat', 'goose-sit', '', 2);
    crumb.hidden = true;
    await fly(0, 0, ms);                   // ...and goes back to its spot
    frame(pg, 'goose-sit');
  }
  toast(FEED[fed++]);
  gooseBusy = false;
});

/* ---------- cat: shows up when you go idle ---------- */
const cat = $('#cat');
const fine = matchMedia('(pointer:fine)').matches;
let inside = false, idleTimer, catOn = false, lx = innerWidth / 2, ly = innerHeight * .6;
async function catShow() {
  if (reduce || catOn || running || gooseBusy || !document.hasFocus() || (fine && !inside)) return;
  catOn = true;
  const y = Math.min(ly, innerHeight - 160);
  cat.hidden = false; frame(cat, 'cat-sit'); place(cat, innerWidth + 80, y, 0); cat.offsetWidth;
  sfx('meow', .4); place(cat, lx + 20, y + 10, 2200); await wait(2250);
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
  catLeave(); clearTimeout(idleTimer); idleTimer = setTimeout(catShow, 7000);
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
  sfx('hit', .1);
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
  const p = Math.min(1, scrollY / (innerHeight * .45));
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
// North Pole Cam and Santa Radio. Shared by the website and the Windows app.
// Reads the tracker's state from window.NPT (set by app.js); everything here is pretend.
(() => {
'use strict';
const el = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2, wave = (t, speed, off = 0) => Math.sin(t * speed + off);
const clock = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
const hhmm = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });
const nameOf = r => !r || r.home ? 'the North Pole' : r.n;

// ==================== North Pole Cam ====================
el('npCam').innerHTML = `
  <div class="camView"><canvas id="camCanvas" role="img" aria-label="Animated view of Santa's Village"></canvas></div>
  <div class="camTabs" role="group" aria-label="Choose a camera">
    <button data-cam="village" class="on">Village</button><button data-cam="runway">Runway</button><button data-cam="workshop">Workshop</button>
  </div>`;
const cv = el('camCanvas'), c = cv.getContext('2d');
const W = 1200, H = 750;
const pics = {};
for (const n of ['village', 'runway']) { pics[n] = new Image(); pics[n].src = `cam-${n}.webp`; }
let cam = 'village', onScreen = true, lastPhase = null, eventAt = -1e9, eventKind = '';
el('npCam').addEventListener('click', e => {
  const b = e.target.closest('[data-cam]'); if (!b) return;
  cam = b.dataset.cam;
  el('npCam').querySelectorAll('[data-cam]').forEach(x => x.classList.toggle('on', x === b));
  render();
});
new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }).observe(cv);

const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(2412);
const stars = Array.from({ length: 170 }, () => [rnd() * W, rnd() ** 1.3 * 470, .5 + rnd() * 1.2, rnd() * 6]);
const flakes = Array.from({ length: 150 }, () => [rnd() * W, rnd() * H, .8 + rnd() * 2.4, rnd() * 6]);
const confetti = Array.from({ length: 110 }, () => [rnd() * W, rnd() * H, rnd() * 6, ['#ff5a5f', '#ffd45c', '#69e08c', '#6fc6ff', '#fff'][Math.floor(rnd() * 5)]]);

const au = document.createElement('canvas'), ac2 = au.getContext('2d'); au.width = W / 10; au.height = H / 5;
function sky(t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#030a20'); g.addColorStop(.45, '#0b2358'); g.addColorStop(.78, '#2b5a9c'); g.addColorStop(1, '#7fa9d6');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (const [x, y, r, o] of stars) { c.globalAlpha = .55 + .4 * wave(t, 1.6, o); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  // northern lights: drifting curtains, drawn tiny and scaled up so they stay soft
  ac2.clearRect(0, 0, au.width, au.height);
  for (const [base, amp, ph, ht, op] of [[290, 34, 0, 215, .42], [355, 26, 2.1, 165, .34], [225, 30, 4, 160, .26]]) {
    for (let i = 0; i < au.width; i++) {
      const x = i * 10;
      const y = base + amp * Math.sin(x / 130 + ph + t * .13) + amp * .45 * Math.sin(x / 48 + ph * 2 - t * .2);
      const h = ht * (.68 + .32 * Math.sin(x / 34 + ph + t * .3) * Math.sin(x / 74 - t * .11));
      const a = op * (.62 + .38 * Math.sin(x / 25 + ph - t * .45));
      const q = ac2.createLinearGradient(0, (y - h) / 5, 0, (y + 8) / 5);
      q.addColorStop(0, 'rgba(138,107,255,0)'); q.addColorStop(.45, `rgba(72,214,200,${a * .4})`); q.addColorStop(.9, `rgba(109,255,180,${a})`); q.addColorStop(1, 'rgba(109,255,180,0)');
      ac2.fillStyle = q; ac2.fillRect(i, (y - h) / 5, 1, (h + 8) / 5);
    }
  }
  c.globalAlpha = 1; c.imageSmoothingQuality = 'high'; c.drawImage(au, 0, 0, W, H);
  const m = c.createRadialGradient(965, 130, 30, 965, 130, 150);
  m.addColorStop(0, 'rgba(255,243,200,.45)'); m.addColorStop(1, 'rgba(255,243,200,0)');
  c.fillStyle = m; c.fillRect(800, 0, 330, 300);
  c.fillStyle = '#fbf0cb'; c.beginPath(); c.arc(965, 130, 44, 0, TAU); c.fill();
  c.fillStyle = 'rgba(214,196,146,.6)'; for (const [x, y, r] of [[950, 117, 8], [977, 144, 11], [981, 111, 5], [951, 150, 4]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
}
function picture(n) { if (pics[n].complete && pics[n].naturalWidth) c.drawImage(pics[n], 0, 0, W, H); }
function snowfall(t, x0 = 0, y0 = 0, w = W, h = H) {
  c.fillStyle = 'rgba(255,255,255,.85)';
  for (const [x, y, r, o] of flakes) {
    const yy = (y + t * (18 + r * 16)) % H, xx = (x + 22 * wave(t, .7, o) + t * 6) % W;
    c.beginPath(); c.arc(x0 + xx / W * w, y0 + yy / H * h, r, 0, TAU); c.fill();
  }
}
function party(t) {
  for (const [x, y, o, col] of confetti) {
    c.save(); c.translate((x + 30 * wave(t, 1.1, o) + W) % W, (y + t * 70) % H); c.rotate(t * 2 + o);
    c.fillStyle = col; c.fillRect(-6, -3, 12, 6 * Math.abs(wave(t, 4, o)) + 1.5); c.restore();
  }
}
function gift(x, y, s, col, rib = '#ffd45c') {
  c.fillStyle = col; c.fillRect(x - s / 2, y - s, s, s);
  c.fillStyle = rib; c.fillRect(x - s * .09, y - s, s * .18, s); c.fillRect(x - s / 2, y - s * .62, s, s * .16);
  c.strokeStyle = rib; c.lineWidth = s * .09; c.beginPath(); c.ellipse(x - s * .15, y - s * 1.08, s * .15, s * .09, .5, 0, TAU); c.ellipse(x + s * .15, y - s * 1.08, s * .15, s * .09, -.5, 0, TAU); c.stroke();
}
// feet at (x,y); step swings the legs, arm is 0 (down) to 1 (up)
function elf(x, y, s, { col = '#2f9e55', step = 0, arm = 0, hop = 0, dir = 1, hold = null, tool = false } = {}) {
  c.save(); c.translate(x, y - hop); c.scale(s * dir, s); c.lineCap = 'round';
  for (const k of [-1, 1]) {
    const fx = k * 6 + k * step * 6;
    c.strokeStyle = '#f2f5ff'; c.lineWidth = 6; c.beginPath(); c.moveTo(k * 5, -20); c.lineTo(fx, -5); c.stroke();
    c.fillStyle = '#7a2a1d'; c.beginPath(); c.ellipse(fx + 3, -3, 8, 4, 0, 0, TAU); c.fill();
  }
  c.fillStyle = col; c.beginPath(); c.moveTo(-10, -44); c.lineTo(10, -44); c.lineTo(16, -17); c.lineTo(-16, -17); c.closePath(); c.fill();
  c.fillStyle = '#3b1d23'; c.fillRect(-13.5, -30, 27, 5); c.fillStyle = '#ffd45c'; c.fillRect(-3.5, -31, 7, 7);
  c.strokeStyle = col; c.lineWidth = 7; const ay = -40 + (1 - arm) * 18 - arm * 20;
  c.beginPath(); c.moveTo(-9, -40); c.lineTo(hold ? 14 : -19, hold ? -28 : ay); c.moveTo(9, -40); c.lineTo(20, hold ? -28 : ay); c.stroke();
  c.fillStyle = '#ffdcc2'; c.beginPath(); c.arc(20, hold ? -28 : ay, 4, 0, TAU); c.fill();
  if (tool) { c.strokeStyle = '#8a5a34'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(20, ay); c.lineTo(31, ay - 12); c.stroke(); c.fillStyle = '#c3ccda'; c.save(); c.translate(32, ay - 13); c.rotate(.8); c.fillRect(-5, -8, 9, 16); c.restore(); }
  if (hold) gift(28, -20, 20, hold);
  c.fillStyle = '#ffdcc2'; c.beginPath(); c.moveTo(-9, -58); c.lineTo(-20, -63); c.lineTo(-10, -51); c.moveTo(9, -58); c.lineTo(20, -63); c.lineTo(10, -51); c.fill();
  c.beginPath(); c.arc(0, -55, 12, 0, TAU); c.fill();
  c.fillStyle = '#2d2130'; c.beginPath(); c.arc(1, -56, 1.7, 0, TAU); c.arc(8, -56, 1.7, 0, TAU); c.fill();
  c.strokeStyle = '#b4583f'; c.lineWidth = 1.6; c.beginPath(); c.arc(4.5, -52, 4, .2, 2.7); c.stroke();
  c.fillStyle = col; c.beginPath(); c.moveTo(-13, -62); c.quadraticCurveTo(-7, -90, -21, -92); c.quadraticCurveTo(8, -96, 13, -62); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-15, -66, 30, 7, 3.5); c.fill(); c.beginPath(); c.arc(-21, -92, 4.5, 0, TAU); c.fill();
  c.restore();
}
function deer(x, y, s, { step = 0, dir = 1, head = 0, red = false } = {}) {
  c.save(); c.translate(x, y); c.scale(s * dir, s); c.lineCap = 'round'; c.fillStyle = c.strokeStyle = '#4a3040';
  c.lineWidth = 7; for (const [k, a] of [[-26, 1], [-16, -1], [20, -1], [29, 1]]) { c.beginPath(); c.moveTo(k, -54); c.lineTo(k + a * step * 13, 0); c.stroke(); }
  c.beginPath(); c.ellipse(0, -62, 38, 19, 0, 0, TAU); c.fill();
  c.translate(28, -68); c.rotate(head);
  c.lineWidth = 16; c.beginPath(); c.moveTo(0, 0); c.lineTo(22, -36); c.stroke();
  c.beginPath(); c.ellipse(32, -41, 18, 10, 0, 0, TAU); c.fill();
  c.lineWidth = 4; for (const p of ['M22 -48 q-8 -24 -26 -32 M13 -66 q2 -14 -2 -24', 'M26 -49 q6 -24 22 -32 M34 -69 q-2 -12 2 -22']) c.stroke(new Path2D(p));
  c.strokeStyle = '#e8283c'; c.lineWidth = 7; c.stroke(new Path2D('M5 -24 l18 10'));
  c.fillStyle = red ? '#ff3b4e' : '#2d1c26'; c.beginPath(); c.arc(50, -40, red ? 6 : 4, 0, TAU); c.fill();
  c.restore();
}
function sleigh(x, y, s, load = 1, santa = true) {       // runners touch y; faces right
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  c.fillStyle = '#7a4a24'; c.beginPath(); c.ellipse(-34, -66, 40 * (.45 + .55 * load), 46 * (.35 + .65 * load), 0, 0, TAU); c.fill();
  if (load > .6) { gift(-54, -92, 24, '#3f8fe0'); gift(-24, -98, 22, '#2f9e55'); }
  if (santa) {
    c.fillStyle = '#d3213a'; c.beginPath(); c.ellipse(32, -62, 25, 30, 0, 0, TAU); c.fill();
    c.strokeStyle = '#d3213a'; c.lineWidth = 11; c.beginPath(); c.moveTo(36, -72); c.lineTo(62, -64); c.stroke();
    c.fillStyle = '#ffdcc2'; c.beginPath(); c.arc(36, -98, 14, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(38, -86, 14, 15, 0, 0, TAU); c.fill(); c.fillStyle = '#2d2130'; c.beginPath(); c.arc(43, -101, 2, 0, TAU); c.fill();
    c.fillStyle = '#d3213a'; c.beginPath(); c.moveTo(22, -106); c.quadraticCurveTo(26, -136, 2, -130); c.quadraticCurveTo(40, -148, 52, -106); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(19, -111, 35, 9, 4); c.fill(); c.beginPath(); c.arc(2, -129, 6, 0, TAU); c.fill();
  }
  c.fillStyle = '#b01e34'; c.fill(new Path2D('M-84 -74 Q-92 -22 -52 -18 H48 Q84 -20 82 -64 Q66 -44 40 -46 H-34 Q-62 -48 -84 -74Z'));
  c.strokeStyle = '#ffd45c'; c.lineWidth = 5; c.stroke(new Path2D('M-84 -74 Q-62 -48 -34 -46 H40 Q66 -44 82 -64 M-74 0 H76 Q104 -2 100 -28 M-44 -18 V0 M38 -18 V0'));
  c.restore();
}
function team(x, y, s, run, load, santa) {                // sleigh plus four reindeer in front
  c.strokeStyle = '#c98b3a'; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(x + 80 * s, y - 50 * s); c.lineTo(x + 520 * s, y - 62 * s); c.stroke();
  for (let k = 0; k < 4; k++) deer(x + (170 + k * 108) * s, y - (run ? 5 * Math.abs(Math.sin(run + k)) : 0), s * .95, { step: run ? Math.sin(run + k * 1.3) : 0, red: k === 3 });
  sleigh(x, y, s, load, santa);
}

const f2 = x => 631 + 11 * Math.sin(x * 2 / 380 + 2.4) + 4.4 * Math.sin(x * 2 / 163.4 + 2.4);
const f3 = x => 681 + 12 * Math.sin(x * 2 / 430 + .4) + 4.8 * Math.sin(x * 2 / 184.9 + .4);
const HOUSES = [[425, 62.5, 41, 1], [505, 75, 50, 1], [805, 67.5, 43, 1], [725, 75, 49, 1], [615, 117.5, 70, 1.05]];
const walk = (t, speed, a, b, off = 0) => {              // pace back and forth: [x, direction]
  const span = b - a, q = (t * speed + off) % (span * 2); return q < span ? [a + q, 1] : [b - (q - span), -1];
};

function village(t, s, since) {
  sky(t);
  if (eventKind === 'takeoff' && since < 11) { const q = since / 11; team(-420 + q * 1900, 330 - q * 250, .42, t * 9, 1, true); }
  if (eventKind === 'landing' && since < 11) { const q = since / 11; team(-420 + q * 1900, 90 + q * 190, .42, t * 9, .1, true); }
  picture('village');
  for (const [x, w, h, roof] of HOUSES) {
    const y = f2(x) + 7, top = y - h, rh = w * .55 * roof;
    for (let k = 0; k < 6; k++) {                         // chimney smoke
      const q = (t * .16 + k / 6 + x) % 1;
      c.fillStyle = `rgba(226,236,250,${.34 * (1 - q)})`; c.beginPath(); c.arc(x + w * .28 + q * 26 + 5 * wave(t, 1.2, k), top - rh * 1.02 - q * 74, 3 + q * 13, 0, TAU); c.fill();
    }
    for (const sx of [-.3, .3]) {                         // window flicker
      const wx = x + sx * w, wy = y - h * .52, g = c.createRadialGradient(wx, wy, 1, wx, wy, w * .3);
      g.addColorStop(0, `rgba(255,214,110,${.4 + .22 * wave(t, 5.3, wx) * wave(t, 2.1, wx)})`); g.addColorStop(1, 'rgba(255,190,80,0)');
      c.fillStyle = g; c.fillRect(wx - w * .3, wy - w * .3, w * .6, w * .6);
    }
  }
  const done = s.phase === 'done', busy = s.phase === 'pre';
  if (done || busy) {
    const [dx, dd] = walk(t, 24, 330, 540); deer(dx, f3(dx) + 5, .36, { step: wave(t, 6), dir: dd, red: true });
    deer(880, f3(880) + 5, .38, { dir: -1, head: .35 + .3 * wave(t, .9) });
  }
  if (done) [430, 500, 570, 650, 730, 800].forEach((x, i) => elf(x, f3(x) + 14, .62, { col: ['#2f9e55', '#d3213a', '#3f7fd6'][i % 3], arm: 1, hop: 13 * Math.abs(wave(t, 5, i)) }));
  else {
    const [a, ad] = walk(t, 34, 400, 640, 60), [b, bd] = walk(t, 28, 560, 840, 310);
    elf(a, f3(a) + 14, .62, { step: wave(t, 7), dir: ad, hold: busy ? '#3f8fe0' : null });
    elf(b, f3(b) + 20, .66, { col: '#d3213a', step: wave(t, 6), dir: bd, hold: busy ? '#2f9e55' : null });
    if (!busy) { elf(480, f3(480) + 22, .66, { col: '#3f7fd6', arm: .5 + .5 * wave(t, 2.4) }); }   // waving at the sky
  }
}

function runway(t, s, since) {
  sky(t); picture('runway');
  const G = 671, taking = eventKind === 'takeoff' && since < 9, landing = eventKind === 'landing' && since < 9;
  const live = taking || landing || s.phase === 'pre';
  for (let k = 0; k < 13; k++) for (const y of [641, 701]) {   // runway lights chase towards take-off
    const lit = live ? ((t * 9 | 0) % 13 === k ? 1 : .35) : .2 + .1 * wave(t, 1, k), x = 40 + k * 94;
    c.fillStyle = `rgba(255,212,92,${lit * .5})`; c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fill();
    c.fillStyle = lit > .9 ? '#fff6d0' : '#ffcf5c'; c.globalAlpha = .4 + lit * .6; c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.fill(); c.globalAlpha = 1;
  }
  const bl = Math.max(0, wave(t, 3)); c.fillStyle = `rgba(255,59,78,${bl * .5})`; c.beginPath(); c.arc(1020, 328, 20 * bl + 4, 0, TAU); c.fill(); c.fillStyle = '#ff3b4e'; c.beginPath(); c.arc(1020, 328, 5, 0, TAU); c.fill();
  if (taking) {
    const q = since / 9, x = 240 + q * q * 1500, up = Math.max(0, q - .42) / .58;
    c.save(); c.translate(x, G - up * up * 640 + 6); c.rotate(-.34 * Math.min(1, up * 2.4)); team(0, 0, .72, t * 14, 1, true); c.restore();
  } else if (landing) {
    const q = 1 - (1 - since / 9) ** 2, up = Math.max(0, 1 - q * 1.5);
    c.save(); c.translate(-700 + q * 960, G - up * up * 420 + 6); c.rotate(.2 * Math.min(1, up * 2)); team(0, 0, .72, q < .97 ? t * 12 : 0, .1, true); c.restore();
  } else if (s.phase === 'pre') {
    const load = Math.min(1, Math.max(.3, 1 - (s.T0 - s.t) / 3 / 864e5)); team(260, G + 6, .72, 0, load, s.T0 - s.t < 36e5);
    for (let k = 0; k < 3; k++) { const x = 40 + k * 46, [px, pd] = walk(t, 30, x, x + 100, k * 70); elf(px, 716 + k * 5, .8, { col: ['#2f9e55', '#d3213a', '#3f7fd6'][k], step: wave(t, 7, k), dir: pd, hold: pd > 0 ? ['#3f8fe0', '#2f9e55', '#e8283c'][k] : null }); }
    elf(720, 726, .85, { col: '#ff8b2b', arm: .5 + .5 * wave(t, 3) });
  } else if (s.phase === 'done') {
    team(260, G + 6, .72, 0, .1, false);
    [700, 770, 840, 910].forEach((x, i) => elf(x, 728, .85, { col: ['#2f9e55', '#d3213a', '#3f7fd6', '#ff8b2b'][i], arm: 1, hop: 16 * Math.abs(wave(t, 5, i)) }));
  } else {                                                // empty runway: one elf keeps it clear of snow
    const [x, d] = walk(t, 38, 150, 900); elf(x, G + 12, .85, { col: '#ff8b2b', step: wave(t, 7), dir: d });
    c.strokeStyle = '#8a5a34'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + d * 16, G - 26); c.lineTo(x + d * 42, G + 8); c.stroke();
    c.fillStyle = '#e3b04b'; c.beginPath(); c.moveTo(x + d * 38, G + 2); c.lineTo(x + d * 58, G + 14); c.lineTo(x + d * 30, G + 16); c.closePath(); c.fill();
  }
}

function toyBear(x, y) { c.fillStyle = '#a8693c'; for (const [a, b, r] of [[0, -14, 14], [0, -36, 11], [-9, -45, 5], [9, -45, 5]]) { c.beginPath(); c.arc(x + a, y + b, r, 0, TAU); c.fill(); } c.fillStyle = '#2d1c26'; c.beginPath(); c.arc(x - 4, y - 37, 1.6, 0, TAU); c.arc(x + 4, y - 37, 1.6, 0, TAU); c.fill(); }
function toyTrain(x, y) { c.fillStyle = '#3f7fd6'; c.fillRect(x - 24, y - 24, 32, 16); c.fillRect(x - 26, y - 40, 18, 30); c.fillStyle = '#d3213a'; c.fillRect(x, y - 36, 8, 14); c.fillStyle = '#ffd45c'; for (const k of [-18, -3, 12]) { c.beginPath(); c.arc(x + k, y - 6, 6, 0, TAU); c.fill(); } }
function toyBall(x, y) { c.fillStyle = '#ffd45c'; c.beginPath(); c.arc(x, y - 16, 16, 0, TAU); c.fill(); c.fillStyle = '#e8283c'; c.beginPath(); c.arc(x, y - 16, 16, -.6, .6); c.lineTo(x, y - 16); c.arc(x, y - 16, 16, 2.5, 3.7); c.closePath(); c.fill(); }
function workshop(t, s) {
  c.fillStyle = '#6b3a2a'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(40,16,12,.35)'; c.lineWidth = 3; for (let x = 0; x <= W; x += 75) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 560); c.stroke(); }
  c.fillStyle = '#43231c'; c.fillRect(0, 0, W, 34); c.fillStyle = '#8a4f34'; c.fillRect(0, 556, W, 194);
  // window with real snowfall outside
  c.save(); c.beginPath(); c.roundRect(60, 120, 230, 230, 14); c.clip(); c.fillStyle = '#0b2358'; c.fillRect(60, 120, 230, 230); c.fillStyle = '#fbf0cb'; c.beginPath(); c.arc(235, 175, 20, 0, TAU); c.fill(); c.fillStyle = '#dbe8fb'; c.beginPath(); c.ellipse(175, 365, 180, 55, 0, 0, TAU); c.fill(); snowfall(t, 60, 120, 230, 230); c.restore();
  c.strokeStyle = '#f6e3c0'; c.lineWidth = 12; c.beginPath(); c.roundRect(60, 120, 230, 230, 14); c.moveTo(175, 120); c.lineTo(175, 350); c.moveTo(60, 235); c.lineTo(290, 235); c.stroke();
  // mission screen, fed by the tracker
  c.fillStyle = '#1b2233'; c.beginPath(); c.roundRect(350, 96, 500, 290, 18); c.fill(); c.fillStyle = '#081a3d'; c.beginPath(); c.roundRect(366, 112, 468, 258, 10); c.fill();
  c.strokeStyle = 'rgba(127,212,255,.25)'; c.lineWidth = 2; for (const r of [45, 85, 125]) { c.beginPath(); c.arc(600, 241, Math.min(r, 125), 0, TAU); c.stroke(); }
  const sw = calm ? 1 : t * 1.4; c.fillStyle = 'rgba(109,255,180,.16)'; c.beginPath(); c.moveTo(600, 241); c.arc(600, 241, 125, sw, sw + .6); c.closePath(); c.fill();
  const txt = s.phase === 'pre' ? ['Loading the sleigh', 'First stop', nameOf(s.next)] : s.phase === 'done' ? ['Mission complete', 'Welcome home', 'Merry Christmas!'] : s.phase === 'deliver' ? ['Delivering now', 'Santa is in', nameOf(s.cur)] : ['Santa is flying', 'Next stop', nameOf(s.next)];
  c.textAlign = 'center'; c.fillStyle = '#6dffb4'; c.font = '500 24px Outfit,"Segoe UI",sans-serif'; c.fillText(txt[0], 600, 156);
  c.fillStyle = '#b9c8e6'; c.fillText(txt[1], 600, 212); c.fillStyle = '#fff'; c.font = '700 44px Outfit,"Segoe UI",sans-serif'; c.fillText(txt[2], 600, 264, 440);
  c.fillStyle = '#ffd45c'; c.font = '600 25px Outfit,"Segoe UI",sans-serif'; c.fillText(Math.round(s.gifts || 0).toLocaleString() + ' gifts delivered', 600, 332); c.textAlign = 'start';
  // toy shelves
  for (const y of [210, 330]) { c.fillStyle = '#43231c'; c.fillRect(905, y, 250, 12); }
  toyBear(945, 210); toyTrain(1035, 210); toyBall(1115, 210); toyBall(940, 330); toyBear(1025, 330); toyTrain(1110, 330);
  // garland
  c.strokeStyle = '#2f7d47'; c.lineWidth = 13; c.beginPath(); for (let x = 0; x <= W; x += 10) c.lineTo(x, 44 + 26 * Math.abs(Math.sin(x / W * Math.PI * 5))); c.stroke();
  for (let k = 0; k < 30; k++) { const x = 20 + k * 40; c.fillStyle = ['#ff5a5f', '#ffd45c', '#69e08c', '#6fc6ff'][k % 4]; c.globalAlpha = .55 + .45 * wave(t, 3, k * 1.7); c.beginPath(); c.arc(x, 50 + 26 * Math.abs(Math.sin(x / W * Math.PI * 5)), 7, 0, TAU); c.fill(); } c.globalAlpha = 1;
  const pre = s.phase === 'pre', done = s.phase === 'done', cols = ['#2f9e55', '#d3213a', '#3f7fd6', '#ff8b2b', '#2f9e55'];
  [140, 370, 600, 830, 1060].forEach((x, i) => elf(x, done ? 640 : 600, 1.75, { col: cols[i], tool: pre, arm: done ? 1 : pre ? .5 + .5 * wave(t, 6, i * 1.4) : .15 + .15 * wave(t, 1.4, i), hop: done ? 24 * Math.abs(wave(t, 5, i)) : pre ? 0 : 3 * Math.abs(wave(t, 1.6, i)), dir: i > 2 ? -1 : 1 }));
  if (!done) {                                            // conveyor belt; it stops once Santa has the gifts
    const mv = pre ? t * 70 : 0;
    c.fillStyle = '#2b3348'; c.beginPath(); c.roundRect(-20, 580, W + 40, 40, 14); c.fill(); c.fillStyle = '#4a5674'; for (let k = -1; k < 26; k++) { c.beginPath(); c.arc(k * 50 + mv % 50, 600, 11, 0, TAU); c.fill(); } c.fillStyle = '#8f9ab5'; c.fillRect(0, 574, W, 9);
    if (pre) for (let k = 0; k < 8; k++) gift((k * 170 + mv) % 1360 - 80, 575, 44 + (k % 3) * 9, ['#3f8fe0', '#2f9e55', '#e8283c', '#8a5be0'][k % 4], k % 4 === 2 ? '#fff' : '#ffd45c');
    else for (const x of [255, 485, 715, 945]) { c.fillStyle = '#fff'; c.fillRect(x, 546, 26, 29); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(x + 28, 560, 8, -1.4, 1.4); c.stroke(); c.fillStyle = '#e8283c'; c.fillRect(x, 555, 26, 7); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 24; k += 3) c.lineTo(x + 13 + 5 * wave(t, 2.4, k / 5), 540 - k); c.stroke(); }
  }
}

function label(text, x, y, right, dot) {
  const z = Math.max(24, 12.5 * W / cv.clientWidth);      // stays readable on a phone
  c.font = `600 ${z}px Outfit,"Segoe UI",sans-serif`; const w = c.measureText(text).width + z * (dot ? 2 : 1.1), x0 = right ? x - w : x;
  c.fillStyle = 'rgba(4,10,28,.72)'; c.beginPath(); c.roundRect(x0, y, w, z * 1.7, z * .4); c.fill();
  if (dot) { c.fillStyle = '#ff3b4e'; c.beginPath(); c.arc(x0 + z * .85, y + z * .85, z * .28, 0, TAU); c.fill(); }
  c.fillStyle = '#fff'; c.fillText(text, x0 + z * (dot ? 1.45 : .55), y + z * 1.2);
}
function render() {
  const s = window.NPT; if (!s) return;
  const p = performance.now() / 1000;
  if (lastPhase && s.phase !== lastPhase) {
    if (lastPhase === 'pre' && s.phase === 'fly') { eventKind = 'takeoff'; eventAt = p; }
    else if (s.phase === 'done' && lastPhase !== 'pre') { eventKind = 'landing'; eventAt = p; }
    else if (s.phase === 'pre' || s.phase === 'done') eventKind = '';
  }
  lastPhase = s.phase;
  const w = Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1)); if (!w) return;
  if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * H / W); }
  const t = calm ? 40 : p + 40, since = calm ? 1e9 : p - eventAt;
  c.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); c.globalAlpha = 1;
  ({ village, runway, workshop })[cam](t, s, since);
  if (s.phase === 'done') party(t);
  if (cam !== 'workshop') snowfall(t);
  label({ village: 'Cam 1: Village', runway: 'Cam 2: Runway', workshop: 'Cam 3: Workshop' }[cam], 20, 20, false, true);
  label(clock.format(s.t), W - 20, 20, true);
}
let lastDraw = 0;
(function loop(ts) { if (onScreen && ts - lastDraw > (calm ? 1000 : 33)) { lastDraw = ts; render(); } requestAnimationFrame(loop); })(0);

// ==================== Santa Radio ====================
el('npRadio').innerHTML = `
  <div class="radioTop"><button id="radioPlay" aria-pressed="false">Turn on sound</button>
    <label for="radioVol">Volume</label><input id="radioVol" type="range" min="0" max="100" value="70"></div>
  <div class="radioNow"><span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span id="radioWho">Channel 24, listening</span></div>
  <ol id="radioLog" class="radioLog" role="log" aria-live="off" tabindex="0" aria-label="Radio transcript"></ol>`;
const WHO = { santa: 'Santa', tower: 'North Pole Tower', claus: 'Mrs. Claus', elf: 'Elf Dispatch', deer: 'Reindeer Crew' };
const VOICE = { santa: [.55, .9], tower: [1, 1.05], claus: [1.35, .98], elf: [1.9, 1.12], deer: [.8, 1.15] };
const mins = ms => { const m = Math.max(1, Math.round(ms / 6e4)), h = Math.floor(m / 60); return m < 60 ? `${m} minute${m > 1 ? 's' : ''}` : m < 2880 ? `${h} hour${h > 1 ? 's' : ''}` : `${Math.floor(h / 24)} days`; };
const N = s => nameOf(s.next), C = s => nameOf(s.cur), big = n => Math.round(n).toLocaleString();
const eta = s => mins(s.nextT - s.t);

// Each exchange is a list of [speaker, line]; lines are written when spoken, so they match the map.
const TALK = {
  early: [
    [['tower', s => `Sleigh One, North Pole Tower. Radio check. We are ${mins(s.T0 - s.t)} from liftoff.`], ['santa', () => 'Tower, Sleigh One. Loud and clear. Ho ho ho!'], ['tower', () => 'Copy that. One ho would have been enough, sir.']],
    [['elf', () => 'Dispatch to Santa. The sack is packed, but it will not close.'], ['santa', () => 'Sit on it, please.'], ['elf', () => 'Eleven of us are sitting on it, sir.']],
    [['claus', () => 'Nicholas, did you pack your warm socks?'], ['santa', () => 'Yes, dear.'], ['claus', () => 'I am holding them, dear.']],
    [['deer', () => 'Reindeer crew here. Practice lap complete. Everyone wants carrots.'], ['tower', () => 'Tower copies. Carrots are on the way to the barn.']],
    [['tower', s => `Route check. First stop on the list is ${N(s)}.`], ['santa', s => `${N(s)}, roger. I have been looking forward to it all year.`]],
    [['elf', () => 'Naughty and Nice List has been checked once.'], ['santa', () => 'And the second time?'], ['elf', () => 'Checking it twice now, sir.']],
    [['tower', () => 'Weather for Christmas Eve: snow, stars, and a small chance of cookies.'], ['santa', () => 'Tower, please raise that chance.']],
    [['deer', () => 'Nose test in three, two, one. The nose is very bright.'], ['tower', () => 'We can see it from the tower. We could see it with the blinds down.']],
  ],
  soon: [
    [['tower', s => `Sleigh One, you are ${mins(s.T0 - s.t)} from liftoff. Begin final checks.`], ['santa', () => 'Bells?'], ['elf', () => 'Jingling.'], ['santa', () => 'Runners?'], ['elf', () => 'Waxed.'], ['santa', () => 'Cocoa?'], ['elf', () => 'Extra marshmallows.']],
    [['deer', () => 'Reindeer crew is hitched up and ready.'], ['santa', () => 'Good team. Nice and quiet on those rooftops tonight.']],
    [['claus', () => 'Fly safe, dear. And one cookie per house.'], ['santa', () => 'You are breaking up. Something about more cookies.']],
    [['tower', s => `Runway lights are on. Heading is set for ${N(s)}.`], ['santa', () => 'I see them, Tower. Beautiful.']],
  ],
  out: [
    [['tower', () => 'Sleigh One, you are clear for takeoff.'], ['santa', () => 'Here we go! Up, up and away, team!'], ['tower', () => 'We have liftoff! Safe travels, Santa.']],
    [['santa', s => `Tower, we are over the ice and heading for ${N(s)}.`], ['tower', s => `Copy. We have you arriving in about ${eta(s)}.`]],
    [['claus', () => 'You look wonderful from down here, dear.'], ['santa', () => 'Thank you, my love. Keep the fire going.']],
  ],
  fly: [
    [['tower', s => `Sleigh One, your next stop is ${N(s)}.`], ['santa', s => `${N(s)}, roger. About ${eta(s)} out.`]],
    [['santa', s => `Tower, wheels up from ${C(s)}. Well, runners up.`], ['tower', s => `Copy, runners up. Continue to ${N(s)}.`]],
    [['deer', () => 'Crew to Santa. Small bump ahead. It was a cloud.'], ['santa', () => 'Thank you, crew. My cocoa noticed.']],
    [['tower', s => `Gift count is ${big(s.gifts)} and climbing.`], ['santa', () => 'And the cookie count is none of your business.']],
    [['elf', s => `Dispatch here. The children of ${N(s)} are going to bed.`], ['santa', () => 'Good. We will be quiet as snow.']],
    [['tower', s => `Weather over ${N(s)}: dark, with a chance of presents.`], ['santa', () => 'My favourite forecast.']],
    [['claus', () => 'Are you wearing the scarf?'], ['santa', () => 'A reindeer is wearing the scarf.']],
    [['santa', s => `Tower, how am I doing on time?`], ['tower', s => `${Math.round((s.prog || 0) * 100)} percent of the night complete. Right on schedule.`]],
  ],
  deliver: [
    [['santa', s => `Touchdown in ${C(s)}. Shh.`], ['tower', () => 'Whispering. Copy that.']],
    [['santa', s => `${C(s)} left me cookies and a note. How kind.`], ['deer', () => 'And carrots?'], ['santa', () => 'And carrots.']],
    [['elf', s => `Dispatch confirms deliveries under way in ${C(s)}.`], ['santa', s => `Nearly done. ${N(s)} is next.`]],
    [['santa', s => `Every stocking in ${C(s)} is hung with care.`], ['claus', () => 'They always do such a lovely job.']],
  ],
  homeward: [
    [['santa', () => 'Tower, the sack is empty. We are coming home.'], ['tower', s => `Wonderful news, Sleigh One. We have you landing in about ${eta(s)}.`]],
    [['claus', () => 'Dinner is in the oven, dear.'], ['santa', () => 'Is it cookies?'], ['claus', () => 'It is vegetables.']],
    [['deer', () => 'Crew can smell the barn from here.'], ['tower', () => 'Runway lights are on for you.']],
  ],
  done: [
    [['tower', () => 'Sleigh One is home. Welcome back, Santa!'], ['santa', () => 'Thank you, Tower. What a night!']],
    [['elf', () => 'Final report: every gift delivered.'], ['santa', () => 'Well done, all of you. Merry Christmas!']],
    [['claus', () => 'Boots off at the door, please.'], ['santa', () => 'Yes, dear. Merry Christmas, everyone, and good night.']],
    [['deer', () => 'Reindeer crew signing off. We are going to sleep until spring.'], ['tower', () => 'You have earned it, crew.']],
  ],
};
const bucket = s => s.phase === 'pre' ? (s.T0 - s.t < 36e5 ? 'soon' : 'early') : s.phase === 'done' ? 'done' : s.phase === 'deliver' ? 'deliver' : s.cur.home ? 'out' : s.next.home ? 'homeward' : 'fly';
const isAir = b => b === 'fly' || b === 'deliver';

let sound = false, vol = .7, ac = null, master = null, hiss = null, voices = [];
let queue = [], inBucket = '', timer = 0, turn = 0;
const decks = {};
function nextExchange(b) {
  const d = decks[b] ||= { left: [], first: true };
  if (!d.left.length) { d.left = TALK[b].map((_, i) => i); if (!d.first || isAir(b)) d.left.sort(() => Math.random() - .5); d.first = false; }
  return TALK[b][d.left.shift()].slice();
}
function addLine(s, who, text) {
  const li = document.createElement('li'), b = document.createElement('b'), tm = document.createElement('time'), p = document.createElement('p');
  li.className = who; b.textContent = WHO[who]; tm.textContent = hhmm.format(s.t); p.textContent = text; li.append(b, tm, p);
  const log = el('radioLog'), stick = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
  log.append(li); while (log.children.length > 40) log.firstChild.remove();
  if (stick) log.scrollTop = log.scrollHeight;
}
function setUp() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); master = ac.createGain(); master.connect(ac.destination);
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = .8;
    hiss = ac.createGain(); hiss.gain.value = .008; src.connect(bp).connect(hiss).connect(master); src.start();
  }
  ac.resume().catch(() => {}); master.gain.value = vol;
}
function level(v) { if (ac) hiss.gain.setTargetAtTime(v, ac.currentTime, .04); }
function beep(f, at = 0, len = .11) {
  if (!ac || !sound) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.1, t + .01); g.gain.setValueAtTime(.1, t + len - .02); g.gain.linearRampToValueAtTime(0, t + len);
  o.connect(g).connect(master); o.start(t); o.stop(t + len + .02);
}
const synth = window.speechSynthesis;
const getVoices = () => { voices = synth ? synth.getVoices().filter(v => /^en/i.test(v.lang)).sort((a, b) => b.localService - a.localService) : []; };
if (synth) { getVoices(); synth.addEventListener?.('voiceschanged', getVoices); }
function voiceFor(who) {
  const f = voices.filter(v => /female|zira|hazel|susan|samantha|karen|moira|aria|jenny|libby|sonia/i.test(v.name)), m = voices.filter(v => !f.includes(v));
  return who === 'claus' ? f[0] || voices[0] : who === 'elf' ? f[1] || f[0] || voices[0] : m[who === 'tower' && m.length > 1 ? 1 : 0] || voices[0];
}
function say(who, text, done) {
  const my = ++turn, read = 1500 + text.length * 62; let ended = false;
  const end = () => { if (ended || my !== turn) return; ended = true; clearTimeout(timer); done(); };
  if (sound && synth && voices.length) {
    const u = new SpeechSynthesisUtterance(text), [pitch, rate] = VOICE[who];
    u.voice = voiceFor(who) || null; u.lang = u.voice?.lang || 'en-US'; u.pitch = pitch; u.rate = rate; u.volume = vol; u.onend = u.onerror = () => setTimeout(end, 250);
    say.keep = u;                                         // Chrome drops the end event if this is collected
    synth.speak(u); timer = setTimeout(end, read * 2.2 + 3000);
  } else timer = setTimeout(end, sound ? read : read + 1800);
}
function next() {
  clearTimeout(timer);
  const s = window.NPT; if (!s) { timer = setTimeout(next, 400); return; }
  const b = bucket(s);
  // a new part of the night cuts in; hopping between stops lets the talk finish
  if (!queue.length || (b !== inBucket && !(isAir(b) && isAir(inBucket)))) { queue = nextExchange(b); inBucket = b; }
  const [who, line] = queue.shift(), text = line(s);
  addLine(s, who, text); el('radioWho').textContent = WHO[who]; el('npRadio').classList.add('talking');
  if (sound) { beep(1250); level(.05); }
  say(who, text, () => {
    if (sound) { beep(880, 0, .07); beep(660, .08, .07); level(.008); }
    el('npRadio').classList.remove('talking'); el('radioWho').textContent = 'Channel 24, listening';
    timer = setTimeout(next, queue.length ? 550 : 3200);
  });
}
el('radioPlay').onclick = () => {
  sound = !sound; const b = el('radioPlay'); b.textContent = sound ? 'Turn off sound' : 'Turn on sound'; b.setAttribute('aria-pressed', sound); b.classList.toggle('on', sound);
  turn++; clearTimeout(timer); synth?.cancel();
  if (sound) { getVoices(); setUp(); level(.008); queue = []; timer = setTimeout(next, 250); }
  else { ac?.suspend(); el('npRadio').classList.remove('talking'); timer = setTimeout(next, 2500); }
};
el('radioVol').addEventListener('input', e => { vol = e.target.value / 100; if (master) master.gain.value = vol; });
next();
})();

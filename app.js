(async () => {
'use strict';
const $ = id => document.getElementById(id);
async function load(url, label) {           // fetch JSON, reporting bytes received
  const res = await fetch(url);
  const rd = res.body.getReader(), parts = [];
  let got = 0;
  for (;;) {
    const { done, value } = await rd.read(); if (done) break;
    parts.push(value); got += value.length;
    $('loader').textContent = `Loading ${label}… ${(got / 1024).toFixed(0)} KB`;
  }
  return JSON.parse(await new Blob(parts).text());
}
let R, WORLD;
try {
  R = await load('route.json', 'route');
  WORLD = await load('world-lite.json', 'world map');
} catch (e) { $('loader').textContent = 'The map could not load. Please refresh the page.'; return; }
$('loader').remove();
const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const EARTH_KM = 6371;
const DWELL = 0.3;               // fraction of each leg Santa spends delivering at the stop
const TOTAL_GIFTS = 2.4e9;
const fmt = n => Math.round(n).toLocaleString();
const T0 = R[0].t, T1 = R[R.length - 1].t;

// ---------- precompute cumulative stats ----------
const popSum = R.reduce((s, r) => s + r.p, 0);
const cumG = [], cumD = [], legD = [];
let g = 0, d = 0;
R.forEach((r, i) => {
  if (i > 0) { legD[i - 1] = d3.geoDistance([R[i - 1].lng, R[i - 1].lat], [r.lng, r.lat]) * EARTH_KM; d += legD[i - 1]; }
  g += r.p / popSum * TOTAL_GIFTS;
  cumG.push(g); cumD.push(d);
});
legD.push(0);
R.forEach(r => r.key = (r.n + ' ' + r.r + ' ' + r.c).toLowerCase());

// ---------- time / mode ----------
let mode = 'live', simTime = T0 - 30 * 60000, playing = true, lastTick = performance.now();
const now = () => mode === 'live' ? Date.now() : simTime;

function legIndex(t) {           // largest i with R[i].t <= t
  let lo = 0, hi = R.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (R[m].t <= t) lo = m; else hi = m - 1; }
  return lo;
}

function state(t) {
  if (t < T0) return { phase: 'pre', pos: [0, 90], i: 0, gifts: 0, dist: 0, speed: 0, next: R[1], nextT: R[1].t, prog: 0 };
  if (t >= T1) return { phase: 'done', pos: [0, 90], i: R.length - 1, gifts: cumG.at(-1), dist: cumD.at(-1), speed: 0, prog: 1 };
  const i = legIndex(t), a = R[i], b = R[i + 1];
  const f = (t - a.t) / (b.t - a.t);
  const gifts = cumG[i] + (cumG[i + 1] - cumG[i]) * f;
  const pa = [a.lng, a.lat], pb = [b.lng, b.lat];
  const prog = (t - T0) / (T1 - T0);
  if (f < DWELL && !a.home) {
    return { phase: 'deliver', pos: pa, i, gifts, dist: cumD[i], speed: 0, cur: a, next: b, nextT: b.t, prog };
  }
  const ff = a.home ? f : (f - DWELL) / (1 - DWELL);
  const flyMs = (b.t - a.t) * (a.home ? 1 : 1 - DWELL);
  return {
    phase: 'fly', pos: d3.geoInterpolate(pa, pb)(ff), i, gifts, dist: cumD[i] + legD[i] * ff,
    speed: legD[i] / (flyMs / 3600000), cur: a, next: b, nextT: b.t, prog,
  };
}

// ---------- formatting ----------
const localFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' });
const clockFmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const utcFmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'UTC', hourCycle: 'h23' });
const dayFmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const fullFmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' });
function dur(ms) {
  ms = Math.max(0, ms); const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
  return h ? `${h}h ${m}m` : m ? `${m}m ${ss}s` : `${ss}s`;
}
const place = r => esc(r.home ? 'North Pole' : `${r.n}, ${r.c}`);

// ---------- pre-flight messages ----------
const PRE = [
  'Elves are wrapping the last of the gifts in the workshop.',
  'The reindeer are running pre-flight checks on the runway.',
  'Mrs. Claus is double-checking the Nice List.',
  'Sleigh navigation system: calibrated. Weather radar: online.',
  'Rudolph’s nose has been tested at full brightness.',
  'Loading the sleigh — one very, very large sack.',
  'Elves are mapping the fastest route across 647 cities.',
  'Santa is warming up with a mug of hot cocoa.',
];

// ---------- UI update (4x per second) ----------
let lastLogI = -1;
function updateUI() {
  const t = now(), s = state(t);

  // countdown
  let target, label;
  if (s.phase === 'pre') { target = T0; label = `until liftoff · ${fullFmt.format(T0)} your time`; }
  else if (s.phase === 'done') {
    const nx = new Date(T0); nx.setUTCFullYear(new Date(t).getUTCFullYear() + (t > T0 ? 1 : 0));
    target = +nx; label = 'until next Christmas Eve liftoff';
  } else { target = T1; label = 'until Santa returns to the North Pole'; }
  const left = Math.max(0, target - t), sec = Math.floor(left / 1000);
  $('cdD').textContent = Math.floor(sec / 86400);
  $('cdH').textContent = Math.floor(sec % 86400 / 3600);
  $('cdM').textContent = Math.floor(sec % 3600 / 60);
  $('cdS').textContent = sec % 60;
  $('cdLabel').textContent = label;

  // status
  let status, banner;
  if (s.phase === 'pre') {
    status = PRE[Math.floor(t / 8000) % PRE.length];
    banner = `Santa is preparing at the <b>North Pole</b> · liftoff in <b>${dur(T0 - t)}</b>`;
    $('curLoc').textContent = 'North Pole'; $('curSub').textContent = 'Santa’s Village · Pre-flight';
    $('nextLoc').textContent = R[1].n + ', ' + R[1].c; $('nextEta').textContent = 'First stop · ' + localFmt.format(R[1].t);
  } else if (s.phase === 'done') {
    status = 'Mission complete! Santa is back home, feet up by the fire. Merry Christmas!';
    banner = 'Every gift delivered — <b>Merry Christmas!</b>';
    $('curLoc').textContent = 'North Pole'; $('curSub').textContent = 'Resting after the big night';
    $('nextLoc').textContent = '—'; $('nextEta').textContent = 'See you next year!';
  } else if (s.phase === 'deliver') {
    status = `Delivering gifts in ${s.cur.n}. Shh… everyone should be asleep!`;
    banner = `Santa is delivering in <b>${place(s.cur)}</b>`;
    $('curLoc').textContent = s.cur.n; $('curSub').textContent = [s.cur.r, s.cur.c].filter(Boolean).join(', ');
    $('nextLoc').textContent = s.next.home ? 'North Pole' : s.next.n + ', ' + s.next.c; $('nextEta').textContent = 'Arriving in ' + dur(s.nextT - t);
  } else {
    status = s.cur.home ? 'Liftoff! The sleigh has left the North Pole.' : (s.next.home ? 'All done! Heading home to the North Pole.' : `Flying through the night sky toward ${s.next.n}.`);
    banner = `En route to <b>${place(s.next)}</b> · ETA <b>${dur(s.nextT - t)}</b>`;
    $('curLoc').textContent = 'In flight'; $('curSub').textContent = `${Math.abs(s.pos[1]).toFixed(2)}°${s.pos[1] >= 0 ? 'N' : 'S'}, ${Math.abs(s.pos[0]).toFixed(2)}°${s.pos[0] >= 0 ? 'E' : 'W'} · departed ${s.cur.home ? 'North Pole' : s.cur.n}`;
    $('nextLoc').textContent = s.next.home ? 'North Pole' : s.next.n + ', ' + s.next.c; $('nextEta').textContent = 'Arriving in ' + dur(s.nextT - t);
  }
  $('statusText').textContent = status;
  $('banner').innerHTML = banner;

  // stats
  const stops = s.phase === 'pre' ? 0 : s.phase === 'done' ? R.length - 2 : Math.max(0, s.i);
  $('stGifts').textContent = fmt(s.gifts);
  $('stCookies').textContent = fmt(s.gifts / 620);
  $('stDist').textContent = fmt(s.dist) + ' km';
  $('stSpeed').textContent = s.phase === 'deliver' ? 'Delivering' : fmt(s.speed) + ' km/h';
  $('stStops').textContent = fmt(stops) + ' / ' + (R.length - 2);
  $('stEnergy').textContent = Math.round(s.phase === 'pre' ? 100 : 100 - 35 * s.prog + 4 * Math.sin(t / 60000)) + '%';

  // recent stops log
  const lastVisited = s.phase === 'pre' ? 0 : s.phase === 'done' ? R.length - 2 : s.i;
  if (lastVisited !== lastLogI) {
    lastLogI = lastVisited;
    const items = [];
    for (let k = lastVisited; k > 0 && items.length < 10; k--) items.push(`<li>${esc(R[k].n + ', ' + R[k].c)}<span>${localFmt.format(R[k].t)}</span></li>`);
    $('log').innerHTML = items.join('') || '<li>Waiting for liftoff…<span></span></li>';
  }

  // scrubber
  const S0 = T0 - 2 * 3600000, S1 = T1 + 3600000;
  if (!scrubbing) $('scrub').value = Math.round(Math.min(1, Math.max(0, (t - S0) / (S1 - S0))) * 1000);
  $('scrubTime').textContent = fullFmt.format(t);
  current = s;
  window.NPT = { ...s, t, T0, T1, mode };       // read by extras.js (cam and radio)
  const dd = Math.floor((T0 - t) / 86400000);
  $('heroCount').textContent = s.phase === 'pre' ? `Liftoff in ${dd ? dd + (dd === 1 ? ' day ' : ' days ') : ''}${dur((T0 - t) % 86400000)}`
    : s.phase === 'done' ? 'Every gift delivered. Merry Christmas!' : `${fmt(s.gifts)} gifts delivered so far`;
  markZones(s);
}

// ---------- map ----------
const canvas = $('map'), ctx = canvas.getContext('2d');
// simple outlines keep the globe smooth; the detailed ones are used when zoomed in
const shapes = w => ({ land: topojson.feature(w, w.objects.countries), borders: topojson.mesh(w, w.objects.countries, (a, b) => a !== b) });
const simple = shapes(WORLD);
let detailed = null;
fetch('world.json').then(r => r.json()).then(w => { detailed = shapes(w); }).catch(() => {});
const graticule = d3.geoGraticule10();
let view = 'globe', follow = true, zoom = 1, rot = [-20, -40, 0], highlight = null, current = null;
let W = 0, H = 0, dpr = 1;
let proj = d3.geoOrthographic().clipAngle(90);
const path = d3.geoPath(proj, ctx);

function resize() {
  dpr = window.devicePixelRatio || 1;
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
}
window.addEventListener('resize', resize);

function setView(v) {
  view = v;
  proj = v === 'globe' ? d3.geoOrthographic().clipAngle(90) : d3.geoNaturalEarth1();
  path.projection(proj);
  $('btnGlobe').classList.toggle('on', v === 'globe');
  $('btnFlat').classList.toggle('on', v === 'flat');
}

function sunPosition(t) {         // approximate subsolar point
  const d = new Date(t);
  const start = Date.UTC(d.getUTCFullYear(), 0, 0);
  const day = (t - start) / 86400000;
  const decl = -23.44 * Math.cos(2 * Math.PI / 365 * (day + 10));
  const hrs = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
  return [(12 - hrs) * 15, decl];
}

function visible(p) {
  if (view !== 'globe') return true;
  return d3.geoDistance(p, [-rot[0], -rot[1]]) < Math.PI / 2 - 0.02;
}

function drawSleigh(x, y, delivering) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#e8283c'; ctx.strokeStyle = '#ffc94a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath();                 // white star
  for (let k = 0; k < 10; k++) { const r = k % 2 ? 2.6 : 6.5, a = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath(); ctx.fill();
  if (delivering) { ctx.fillStyle = '#ffc94a'; ctx.font = '600 12px Outfit, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('delivering', 0, 26); }
  ctx.restore();
}
let mapSeen = true, lastMap = 0;
new IntersectionObserver(es => { mapSeen = es[0].isIntersecting; }).observe(canvas);
function draw() {
  if (!current || !mapSeen || performance.now() - lastMap < 28) return;
  lastMap = performance.now();
  const { land, borders } = zoom > 2.2 && detailed || simple;
  const s = current, t = now();
  if (follow && !drag) {
    const target = [-s.pos[0], view === 'globe' ? -Math.max(-60, Math.min(70, s.pos[1])) : 0];
    let dl = target[0] - rot[0]; dl = ((dl + 540) % 360) - 180;
    rot[0] += dl * 0.11; rot[1] += (target[1] - rot[1]) * 0.11;
  }
  if (view === 'flat') rot[1] = 0;
  const base = view === 'globe' ? Math.min(W, H) * 0.46 : W / 6.2;
  proj.rotate(rot).scale(base * zoom).translate([W / 2, H / 2]);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  // ocean + atmosphere glow
  if (view === 'globe') {
    const r = base * zoom;
    const glow = ctx.createRadialGradient(W / 2, H / 2, r * 0.9, W / 2, H / 2, r * 1.15);
    glow.addColorStop(0, 'rgba(90,160,255,.35)'); glow.addColorStop(1, 'rgba(90,160,255,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(W / 2, H / 2, r * 1.15, 0, 7); ctx.fill();
  }
  const ocean = ctx.createRadialGradient(W / 2 - 80, H / 2 - 80, 10, W / 2, H / 2, Math.max(W, H) / 1.4);
  ocean.addColorStop(0, '#13336e'); ocean.addColorStop(1, '#081a3d');
  ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = ocean; ctx.fill();
  ctx.beginPath(); path(graticule); ctx.strokeStyle = 'rgba(127,212,255,.08)'; ctx.lineWidth = 1; ctx.stroke();

  ctx.beginPath(); path(land); ctx.fillStyle = '#1f4475'; ctx.fill();
  ctx.beginPath(); path(borders); ctx.strokeStyle = 'rgba(160,200,255,.28)'; ctx.lineWidth = 0.6; ctx.stroke();

  // night side
  const sun = sunPosition(t);
  const night = d3.geoCircle().center([sun[0] + 180, -sun[1]]).radius(90)();
  ctx.beginPath(); path(night); ctx.fillStyle = 'rgba(2,6,20,.42)'; ctx.fill();

  ctx.beginPath(); path({ type: 'Sphere' }); ctx.strokeStyle = 'rgba(127,212,255,.35)'; ctx.lineWidth = 1.2; ctx.stroke();

  // stops
  const visitedUpTo = s.phase === 'pre' ? 0 : s.phase === 'done' ? R.length - 1 : s.i;
  for (let k = 1; k < R.length - 1; k++) {
    const p = [R[k].lng, R[k].lat];
    if (!visible(p)) continue;
    const xy = proj(p); if (!xy) continue;
    const done = k <= visitedUpTo;
    ctx.fillStyle = done ? 'rgba(255,201,74,.95)' : 'rgba(200,225,255,.35)';
    ctx.beginPath(); ctx.arc(xy[0], xy[1], done ? 2.2 : 1.4, 0, 7); ctx.fill();
  }

  // trail
  if (s.phase !== 'pre') {
    const coords = [];
    const from = Math.max(0, visitedUpTo - 120);
    for (let k = from; k <= Math.min(visitedUpTo, R.length - 1); k++) coords.push([R[k].lng, R[k].lat]);
    if (s.phase === 'fly') coords.push(s.pos);
    ctx.beginPath(); path({ type: 'LineString', coordinates: coords });
    ctx.strokeStyle = 'rgba(255,201,74,.75)'; ctx.lineWidth = 1.8; ctx.stroke();
  }
  // next leg
  if (s.next && s.phase !== 'done') {
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); path({ type: 'LineString', coordinates: [s.pos, [s.next.lng, s.next.lat]] });
    ctx.strokeStyle = 'rgba(255,59,78,.9)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.setLineDash([]);
  }

  // highlighted search result
  if (highlight && visible([highlight.lng, highlight.lat])) {
    const xy = proj([highlight.lng, highlight.lat]);
    ctx.strokeStyle = '#7fd4ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(xy[0], xy[1], 9 + 3 * Math.sin(t / 200), 0, 7); ctx.stroke();
    ctx.fillStyle = '#e8f0ff'; ctx.font = '600 13px Segoe UI, sans-serif';
    ctx.fillText(highlight.n, xy[0] + 14, xy[1] + 4);
  }

  // Santa
  if (visible(s.pos)) {
    const xy = proj(s.pos);
    if (xy) {
      const pulse = (performance.now() / 1400) % 1;
      ctx.strokeStyle = `rgba(255,59,78,${1 - pulse})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(xy[0], xy[1], 10 + pulse * 34, 0, 7); ctx.stroke();
      const halo = ctx.createRadialGradient(xy[0], xy[1], 0, xy[0], xy[1], 26);
      halo.addColorStop(0, 'rgba(255,220,120,.85)'); halo.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(xy[0], xy[1], 26, 0, 7); ctx.fill();
      drawSleigh(xy[0], xy[1], s.phase === 'deliver');
    }
  }
}

// interaction
let drag = null, followPause = 0;
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, r: rot.slice() }; setFollow(false); });
canvas.addEventListener('pointermove', e => {
  if (!drag) return;
  const k = 0.25 / zoom;
  rot[0] = drag.r[0] + (e.clientX - drag.x) * k;
  rot[1] = Math.max(-90, Math.min(90, drag.r[1] - (e.clientY - drag.y) * k));
});
canvas.addEventListener('pointerup', () => drag = null);
canvas.addEventListener('pointercancel', () => drag = null);
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(0.6, Math.min(8, zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); }, { passive: false });
function setFollow(v) { follow = v; $('btnFollow').classList.toggle('on', v); }
$('btnFollow').onclick = () => { setFollow(!follow); if (follow) highlight = null; };
$('btnGlobe').onclick = () => setView('globe');
$('btnFlat').onclick = () => setView('flat');
$('btnZoomIn').onclick = () => zoom = Math.min(8, zoom * 1.3);
$('btnZoomOut').onclick = () => zoom = Math.max(0.6, zoom / 1.3);

// ---------- time controls ----------
let scrubbing = false;
function setMode(m) {
  mode = m;
  $('btnLive').classList.toggle('on', m === 'live');
  $('btnPreview').classList.toggle('on', m === 'sim');
  const b = $('modeBadge');
  b.className = 'badge ' + (m === 'live' ? 'live' : 'sim');
  b.textContent = m === 'live' ? 'Live' : 'Preview';
  lastLogI = -1;
}
$('btnLive').onclick = () => setMode('live');
$('btnPreview').onclick = () => { simTime = T0 - 20 * 60000; playing = true; $('btnPause').textContent = 'Pause'; setMode('sim'); setFollow(true); };
$('heroPreview').onclick = () => { $('btnPreview').click(); $('tracker').scrollIntoView(); };
$('btnPause').onclick = () => {
  if (mode === 'live') { simTime = Date.now(); setMode('sim'); playing = false; }
  else playing = !playing;
  $('btnPause').textContent = playing ? 'Pause' : 'Play';
};
const scrub = $('scrub');
scrub.addEventListener('input', () => {
  scrubbing = true;
  const S0 = T0 - 2 * 3600000, S1 = T1 + 3600000;
  simTime = S0 + (S1 - S0) * scrub.value / 1000;
  if (mode !== 'sim') { setMode('sim'); }
  lastLogI = -1; updateUI();
});
scrub.addEventListener('change', () => scrubbing = false);

// ---------- search ----------
const search = $('search'), results = $('results');
search.addEventListener('input', () => {
  const q = search.value.trim().toLowerCase();
  if (q.length < 2) { results.innerHTML = ''; return; }
  const hits = R.filter(r => !r.home && r.key.includes(q)).slice(0, 6);
  results.innerHTML = hits.length
    ? hits.map(r => `<button data-i="${R.indexOf(r)}">${esc(r.n + ', ' + r.c)}<span>${esc(dayFmt.format(r.t))}</span></button>`).join('')
    : '<p>Not on the main route, but Santa still visits. Try the nearest big city.</p>';
});
results.addEventListener('click', e => {
  const el = e.target.closest('[data-i]'); if (!el) return;
  const r = R[+el.dataset.i];
  highlight = r; setFollow(false);
  rot = [-r.lng, view === 'globe' ? -r.lat : 0, 0]; zoom = Math.max(zoom, 1.6);
  const left = r.t - now();
  $('statusText').textContent = left > 0
    ? `Santa should reach ${r.n} around ${fullFmt.format(r.t)} your time — in ${dur(left)}. Be asleep by then!`
    : `Santa already visited ${r.n} at ${fullFmt.format(r.t)} your time.`;
});

// ---------- snow ----------
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sc = $('snow'), sctx = sc.getContext('2d');
let flakes = [];
function snowResize() {
  sc.width = innerWidth; sc.height = innerHeight;
  flakes = Array.from({ length: Math.round(innerWidth / 14) }, () => ({ x: Math.random() * sc.width, y: Math.random() * sc.height, r: Math.random() * 1.8 + 0.4, v: Math.random() * 0.5 + 0.2, w: Math.random() * 6 }));
}
window.addEventListener('resize', snowResize);
function snow() {
  sctx.clearRect(0, 0, sc.width, sc.height);
  sctx.fillStyle = 'rgba(255,255,255,.7)';
  for (const f of flakes) {
    f.y += f.v; f.x += Math.sin((f.y + f.w * 50) / 40) * 0.3;
    if (f.y > sc.height) { f.y = -4; f.x = Math.random() * sc.width; }
    sctx.beginPath(); sctx.arc(f.x, f.y, f.r, 0, 7); sctx.fill();
  }
}

// ---------- timeline of the night ----------
const zoneList = [];
R.forEach((r, i) => {
  if (r.home) return;
  let z = zoneList.at(-1);
  if (!z || z.o !== r.o) zoneList.push(z = { o: r.o, first: i, last: i, cities: [] });
  z.last = i; z.cities.push(r);
});
const maxN = Math.max(...zoneList.map(z => z.cities.length));
const offLbl = o => 'UTC' + (o >= 0 ? '+' : '−') + Math.floor(Math.abs(o) / 60) + (Math.abs(o) % 60 ? ':' + String(Math.abs(o) % 60).padStart(2, '0') : '');
$('zones').innerHTML = zoneList.map((z, k) => {
  const top = [...z.cities].sort((a, b) => b.p - a.p).slice(0, 3).map(c => c.n).join(', ');
  return `<div class="zone" id="z${k}"><span class="off">${offLbl(z.o)}</span><span class="when">${esc(dayFmt.format(R[z.first].t))}</span>` +
    `<span class="bar"><i style="width:${Math.max(8, z.cities.length / maxN * 100)}%"></i><em>${esc(top)}</em></span><span class="n">${z.cities.length}</span></div>`;
}).join('');
let zoneNow = -2;
function markZones(s) {
  const idx = s.phase === 'pre' ? -1 : s.phase === 'done' ? zoneList.length : zoneList.findIndex(z => s.i <= z.last);
  if (idx === zoneNow) return; zoneNow = idx;
  zoneList.forEach((z, k) => { const el = $('z' + k); el.classList.toggle('done', k < idx); el.classList.toggle('now', k === idx); });
}
$('fStops').textContent = fmt(R.length - 2);
$('fCountries').textContent = fmt(new Set(R.filter(r => !r.home).map(r => r.c)).size);
$('fZones').textContent = zoneList.length;
$('fKm').textContent = fmt(cumD.at(-1));

// ---------- main loop ----------
let uiAcc = 0;
function frame(ts) {
  const dt = ts - lastTick; lastTick = ts;
  if (mode === 'sim' && playing && !scrubbing) {
    simTime += dt * +$('speed').value;
    if (simTime > T1 + 3600000) simTime = T1 + 3600000;
  }
  uiAcc += dt;
  if (uiAcc > 200) { uiAcc = 0; updateUI(); }
  draw(); if (!calm) snow();
  requestAnimationFrame(frame);
}
resize(); snowResize(); updateUI();
requestAnimationFrame(frame);
})();

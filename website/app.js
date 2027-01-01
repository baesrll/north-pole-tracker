(async () => {
'use strict';
const $ = id => document.getElementById(id);
if (location.protocol === 'app:') document.documentElement.classList.add('inApp');
else document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Limelight&family=Outfit:wght@400;500;600;700&display=swap">');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const MIN = 60000, HOUR = 3600000, DAY = 86400000, put = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };

// ---------- which New Year ----------
// During January 1 to 7 the page still shows the New Year that just started.
const NY = (d => d.getMonth() === 0 && d.getDate() <= 7 ? d.getFullYear() : d.getFullYear() + 1)(new Date());
const MID = Date.UTC(NY, 0, 1);                  // midnight in UTC
const at = o => MID - o * MIN;                   // moment a zone with offset o (minutes) gets there
const HOME = +new Date(NY, 0, 1);                // midnight on this device
const T0 = at(840), T1 = at(-720), S0 = T0 - HOUR, S1 = T1 + HOUR;

// ---------- text ----------
const timeFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' });
const fullFmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const two = n => String(n).padStart(2, '0');
function dur(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
  return d ? `${d}d ${h}h ${m}m` : h ? `${h}h ${m}m` : m ? `${m}m ${two(s % 60)}s` : `${s}s`;
}
const utc = o => 'UTC' + (o < 0 ? '−' : '+') + Math.floor(Math.abs(o) / 60) + (o % 60 ? ':' + two(Math.abs(o) % 60) : '');
const names = (l, n) => l.slice(0, n).map(p => p.n).join(', ');

// ---------- fireworks behind the page ----------
const sky = $('sky'), sx = sky.getContext('2d'), COL = ['255,207,92', '223,233,251', '255,236,180', '159,205,255'];
let bursts = [], lastSky = 0, nextShow = 0, party = 0;
function skySize() { sky.width = innerWidth; sky.height = innerHeight; if (calm) stillSky(); }
function burst(x, y, size) {
  const n = 34, c = COL[Math.random() * COL.length | 0];
  bursts.push({ x, y, size, c, age: 0, rays: Array.from({ length: n }, (_, k) => [k / n * 6.283 + Math.random() * .12, .72 + Math.random() * .28]) });
}
function drawBurst(b) {
  const p = b.age / 2.4, r = b.size * (1 - (1 - p) ** 3), fade = 1 - p * p;
  sx.lineWidth = 2; sx.lineCap = 'round'; sx.strokeStyle = `rgba(${b.c},${fade * .8})`; sx.fillStyle = `rgba(255,255,255,${fade})`;
  sx.beginPath();
  for (const [a, l] of b.rays) { const g = p * p * b.size * .22, c = Math.cos(a) * l, s = Math.sin(a) * l; sx.moveTo(b.x + c * r * (.45 + p * .4), b.y + s * r * (.45 + p * .4) + g * .6); sx.lineTo(b.x + c * r, b.y + s * r + g); }
  sx.stroke();
  for (const [a, l] of b.rays) { sx.beginPath(); sx.arc(b.x + Math.cos(a) * l * r, b.y + Math.sin(a) * l * r + p * p * b.size * .22, 1.8, 0, 7); sx.fill(); }
}
function randomBurst(big) {
  const W = innerWidth, side = Math.random() < .5 ? .04 + Math.random() * .24 : .72 + Math.random() * .24;   // keep clear of the countdown
  burst(W * side, innerHeight * (.14 + Math.random() * .36), Math.min(W, 900) * (big ? .14 : .09) * (.8 + Math.random() * .5));
}
function stillSky() {                            // reduced motion: a few still fireworks
  sx.clearRect(0, 0, sky.width, sky.height); bursts = [];
  for (const [x, y, s] of [[.08, .3, .1], [.92, .42, .11], [.77, .55, .06]]) { burst(innerWidth * x, innerHeight * y, Math.min(innerWidth, 900) * s); bursts.at(-1).age = 1.1; drawBurst(bursts.at(-1)); }
}
function skyFrame(ts) {
  const dt = Math.min(.1, (ts - lastSky) / 1000); if (ts - lastSky < 28) return; lastSky = ts;
  if (ts > nextShow) { randomBurst(ts < party); nextShow = ts + (ts < party ? 380 : 1500 + Math.random() * 1500); }
  sx.clearRect(0, 0, sky.width, sky.height);
  bursts = bursts.filter(b => (b.age += dt) < 2.4); bursts.forEach(drawBurst);
}
addEventListener('resize', skySize); skySize();

// ---------- the big countdown: always real time, on this device's clock ----------
const zoneName = (Intl.DateTimeFormat().resolvedOptions().timeZone || 'your time zone').split('/').pop().replace(/_/g, ' ');
let cheered = Date.now() >= HOME;
function hero() {
  const left = HOME - Date.now(), s = Math.max(0, Math.ceil(left / 1000)), over = left <= 0;
  $('clock').hidden = over; $('happy').hidden = !over;
  if (over) {
    put('happy', `Happy New Year ${NY}!`); put('heroLine', Date.now() < T1 ? 'It’s here on your clock. See who is still waiting on the map.' : 'The whole world is in the New Year.');
    if (!cheered) { cheered = true; party = performance.now() + 60000; }
    return;
  }
  const d = Math.floor(s / 86400);
  put('hD', String(d)); put('hDl', d === 1 ? 'day' : 'days'); put('hH', two(Math.floor(s % 86400 / 3600))); put('hM', two(Math.floor(s % 3600 / 60))); put('hS', two(s % 60));
  put('heroLine', `until ${NY} on your clock (${zoneName} time)`);
}
hero();

// ---------- webcam cards ----------
function tzOffset(tz) {                          // minutes from UTC at the New Year
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(MID).map(x => [x.type, +x.value]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - MID) / MIN);
}
const cams = window.CAMS.map(c => ({ ...c, t: at(tzOffset(c.tz)), f: new Intl.DateTimeFormat(undefined, { timeZone: c.tz, hour: 'numeric', minute: '2-digit' }) }));
// YouTube's player only runs on the public site: claude.ai blocks it, and so does the app's security policy.
const CAN_PLAY = /(^|\.)github\.io$|^127\.0\.0\.1$/.test(location.hostname);
const video = c => CAN_PLAY ? (/[?&]v=([\w-]{11})/.exec(c.yt || c.url) || [])[1] : undefined;
const canWatch = c => !!(CAN_PLAY && c.hls || video(c));
const link = (url, by, ghost) => `<a class="btn${ghost ? ' ghost' : ''}" href="${esc(url)}" target="_blank" rel="noopener">Open on ${esc(by)}</a>`;
$('camGrid').innerHTML = cams.map((c, i) => `<article class="cam"><h3>${esc(c.city)}</h3><p>${esc(c.view)}</p><p class="t" id="ct${i}"></p><p class="m" id="cm${i}"></p>${canWatch(c) ? `<button class="btn" data-cam="${i}">Watch here</button>` : ''}${link(c.url, c.by, canWatch(c))}${c.yt && !video(c) ? link(c.yt, 'YouTube', true) : ''}</article>`).join('');
let hls = null, turn = 0;
function closePlayer() { turn++; if (hls) { hls.destroy(); hls = null; } $('playerBox').innerHTML = ''; $('player').hidden = true; }
function openPlayer(name, note, url, label) {
  closePlayer(); put('playerName', name); put('playerNote', note);
  const a = $('playerLink'); a.hidden = !url; if (url) { a.href = url; a.textContent = label; }
  $('player').hidden = false; $('player').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
}
let hlsLib = null;
const loadHls = () => hlsLib ||= new Promise((ok, no) => {     // the library loads only when a stream is played
  const e = document.createElement('script'); e.src = 'vendor/hls.min.js'; e.onload = ok; e.onerror = () => { hlsLib = null; e.remove(); no(); }; document.head.append(e);
});
async function playHls(src) {
  const mine = turn, v = document.createElement('video'), good = $('playerNote').textContent;
  const fail = () => { if (mine === turn) put('playerNote', 'This stream didn’t play. It may be offline, or its owner may not allow it on other websites.'); };
  v.controls = v.muted = v.autoplay = v.playsInline = true; v.setAttribute('aria-label', $('playerName').textContent);
  v.onplaying = () => { if (mine === turn) put('playerNote', good); };
  $('playerBox').append(v); put('playerNote', 'Connecting to the stream…');
  try { await loadHls(); } catch { return fail(); }
  if (mine !== turn) return;
  if (window.Hls.isSupported()) {
    hls = new window.Hls(); let repairs = 0;
    hls.on(window.Hls.Events.ERROR, (_, d) => {
      if (!d.fatal) return;
      if (d.type === window.Hls.ErrorTypes.MEDIA_ERROR && repairs++ < 2) hls.recoverMediaError(); else fail();
    });
    hls.loadSource(src); hls.attachMedia(v);
  } else if (v.canPlayType('application/vnd.apple.mpegurl')) { v.onerror = fail; v.src = src; }   // iPhone plays HLS itself
  else return fail();
  v.play().catch(() => {});
}
$('camGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-cam]'); if (!b) return;
  const c = cams[+b.dataset.cam], name = `${c.city}, ${c.view}`;
  if (c.hls) { openPlayer(name, 'Live stream.', c.url, `Open on ${c.by}`); return playHls(c.hls); }
  openPlayer(name, `Live stream from ${c.ch}, shown in YouTube’s player. If it doesn’t start,`, c.yt || c.url, 'open it on YouTube.');
  $('playerBox').innerHTML = `<iframe src="https://www.youtube.com/embed/${video(c)}?autoplay=1&amp;mute=1&amp;playsinline=1" title="${esc(name)}: live webcam" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
});
$('hlsForm').addEventListener('submit', e => {
  e.preventDefault(); let u = null; try { u = new URL($('hlsUrl').value.trim()); } catch {}
  const secure = u && (u.protocol === 'https:' || u.hostname === '127.0.0.1');
  if (!secure || !/\.m3u8$/i.test(u.pathname)) return put('hlsMsg', 'Please paste a full link that starts with https:// and has .m3u8 at the end of its address.');
  put('hlsMsg', ''); openPlayer('Your stream', `Playing from ${u.hostname}.`); playHls(u.href);
});
if (CAN_PLAY) { $('hlsForm').hidden = false; put('camHow', 'Press “Watch here” to play a camera on this page. The other buttons open its operator’s website or YouTube channel.'); }
$('playerClose').onclick = closePlayer;
function camTimes() {
  const n = Date.now();
  cams.forEach((c, i) => { put('ct' + i, c.f.format(n)); put('cm' + i, n < c.t ? 'Midnight in ' + dur(c.t - n) : `In ${NY} already`); });
}
camTimes();

// ---------- load map data ----------
async function load(url, label) {
  const res = await fetch(url); if (!res.ok) throw new Error(url);
  const rd = res.body.getReader(), parts = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; $('loader').textContent = `Loading ${label}… ${(got / 1024).toFixed(0)} KB`; }
  return JSON.parse(await new Blob(parts).text());
}
let DATA, WORLD;
const early = setInterval(() => { hero(); camTimes(); }, 250), earlySky = ts => { if (!DATA || !WORLD) { skyFrame(ts); requestAnimationFrame(earlySky); } };
if (!calm) requestAnimationFrame(earlySky);
try { DATA = await load('places.json', 'cities'); WORLD = await load('world-lite.json', 'world map'); }
catch { $('loader').textContent = 'The map could not load. Please refresh the page.'; return; }
clearInterval(early); $('loader').remove();

const P = DATA.places;
P.forEach(p => { p.t = at(p.o); p.key = `${p.n} ${p.r} ${p.c}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); });
const zones = [];
for (const p of P) { let z = zones.at(-1); if (!z || z.o !== p.o) zones.push(z = { o: p.o, t: p.t, list: [] }); z.list.push(p); }
const landFirst = new Map(); P.forEach(p => landFirst.has(p.c) || landFirst.set(p.c, p.t));

// ---------- time ----------
let mode = 'live', simTime = S0, playing = true, scrubbing = false, lastTick = performance.now();
const now = () => mode === 'live' ? Date.now() : simTime;

$('zones').innerHTML = zones.map((z, i) => `<div class="zone" id="z${i}"><span class="o">${utc(z.o)}</span><span>${esc(timeFmt.format(z.t))}</span><span class="p">${esc(names(z.list, 3))}</span><span class="s" id="zs${i}"></span></div>`).join('');

let lastDone = null;
function updateUI() {
  const t = now(), done = zones.filter(z => z.t <= t).length, nx = zones[done], la = zones[done - 1];
  if (nx) {
    put('nextHead', 'Next midnight'); put('nextName', nx.list[0].n);
    put('nextMore', (nx.list.length > 1 ? `with ${names(nx.list.slice(1), 3)}. ` : nx.list[0].c + '. ') + timeFmt.format(nx.t) + ' on your clock'); put('nextIn', 'in ' + dur(nx.t - t));
  } else { put('nextHead', 'All done'); put('nextName', `Happy New Year ${NY}!`); put('nextMore', 'Every time zone has reached midnight.'); put('nextIn', ''); }
  if (la) { put('lastName', names(la.list, 2)); put('lastMore', `${utc(la.o)}, ${dur(t - la.t)} ago`); }
  else { put('lastName', 'Nobody yet'); put('lastMore', `The first is Kiritimati, ${fullFmt.format(T0)} on your clock`); }
  put('stZones', `${done} of ${zones.length}`);
  put('stLands', `${[...landFirst.values()].filter(x => x <= t).length} of ${landFirst.size}`);
  zones.forEach((z, i) => put('zs' + i, z.t <= t ? `In ${NY}` : 'in ' + dur(z.t - t)));
  if (done !== lastDone) {
    zones.forEach((z, i) => { $('z' + i).className = 'zone' + (i < done ? ' done' : i === done ? ' now' : ''); });
    if (lastDone !== null && done === lastDone + 1) { if (!calm) { party = Math.max(party, performance.now() + 5000); mapBurst(la); } }
    lastDone = done; paint = null;
  }
  if (!scrubbing) $('scrub').value = Math.round(Math.min(1, Math.max(0, (t - S0) / (S1 - S0))) * 1000);
  put('scrubTime', fullFmt.format(t));
  hero(); camTimes();
}

// ---------- map ----------
const canvas = $('map'), ctx = canvas.getContext('2d');
const mix = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * f));
const WAIT = [35, 76, 138], IN = [226, 169, 47], NEXT = [92, 168, 222];
const shapes = w => ({ list: topojson.feature(w, w.objects.countries).features, borders: topojson.mesh(w, w.objects.countries, (a, b) => a !== b) });
const simple = shapes(WORLD); let detailed = null, paint = null;
fetch('world.json').then(r => r.json()).then(w => { detailed = shapes(w); }).catch(() => {});
function colours(t) {                            // country id -> colour, by share of its city population
  const nx = zones.find(z => z.t > t), out = {};
  for (const id in DATA.countries) {
    let f = 0, n = 0; for (const [o, share] of DATA.countries[id]) { if (at(o) <= t) f += share; else if (nx && o === nx.o) n += share; }
    out[id] = `rgb(${mix(mix(WAIT, NEXT, n > .02 ? .35 + n * .65 : 0), IN, Math.min(1, f))})`;
  }
  return out;
}
let view = 'globe', follow = true, zoom = 1, rot = [170, -12, 0], pick = null, drag = null, sparks = [];
let W = 0, H = 0, dpr = 1, proj = d3.geoOrthographic().clipAngle(90);
const path = d3.geoPath(proj, ctx), graticule = d3.geoGraticule10();
function resize() { dpr = Math.min(2, devicePixelRatio || 1); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; lastMap = 0; }
function setView(v) {
  view = v; proj = v === 'globe' ? d3.geoOrthographic().clipAngle(90) : d3.geoNaturalEarth1(); path.projection(proj);
  $('btnGlobe').classList.toggle('on', v === 'globe'); $('btnFlat').classList.toggle('on', v === 'flat');
  if (v === 'flat') rot = [0, 0, 0];
}
const visible = p => view !== 'globe' || d3.geoDistance(p, [-rot[0], -rot[1]]) < Math.PI / 2 - .02;
const wrapLng = x => ((x + 540) % 360 + 360) % 360 - 180;
const front = t => (MID - t) / MIN / 4;          // longitude where it is nominally midnight (may pass 180)
function sun(t) {
  const d = new Date(t), day = (t - Date.UTC(d.getUTCFullYear(), 0, 0)) / DAY;
  return [(12 - (t % DAY) / HOUR) * 15, -23.44 * Math.cos(2 * Math.PI / 365 * (day + 10))];
}
function mapBurst(z) { z.list.slice(0, 14).forEach((p, i) => sparks.push({ p, start: performance.now() + i * 90 })); }
let mapSeen = true, lastMap = 0;
new IntersectionObserver(es => { mapSeen = es.at(-1).isIntersecting; }).observe(canvas);
function draw() {
  const clock = performance.now();
  if (!mapSeen || !W || clock - lastMap < 28) return; lastMap = clock;
  const t = now(), g = zoom > 2.2 && detailed || simple; paint ||= colours(t);
  const f = Math.max(-180, Math.min(210, front(t)));
  if (follow && !drag && view === 'globe') {
    const k = calm ? 1 : .08; rot[0] += wrapLng(-f + 18 - rot[0]) * k; rot[1] += (-12 - rot[1]) * k;
  }
  const base = view === 'globe' ? Math.min(W, H - 60) * .45 : Math.min(W / 5.6, H / 3);
  proj.rotate(rot).scale(base * zoom).translate([W / 2, H / 2 + 14]);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  if (view === 'globe') {
    const r = base * zoom, y = H / 2 + 14, gl = ctx.createRadialGradient(W / 2, y, r * .95, W / 2, y, r * 1.14);
    gl.addColorStop(0, 'rgba(110,170,255,.4)'); gl.addColorStop(1, 'rgba(110,170,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(W / 2, y, r * 1.14, 0, 7); ctx.fill();
  }
  ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = '#0a1d4a'; ctx.fill();
  ctx.beginPath(); path(graticule); ctx.strokeStyle = 'rgba(160,200,255,.09)'; ctx.lineWidth = 1; ctx.stroke();
  const groups = {}; for (const c of g.list) (groups[paint[c.id] || `rgb(${WAIT})`] ||= []).push(c);
  for (const col in groups) { ctx.beginPath(); groups[col].forEach(c => path(c)); ctx.fillStyle = col; ctx.fill(); }
  ctx.beginPath(); path(g.borders); ctx.strokeStyle = 'rgba(8,20,54,.7)'; ctx.lineWidth = .7; ctx.stroke();
  const s = sun(t); ctx.beginPath(); path(d3.geoCircle().center([s[0] + 180, -s[1]]).radius(90)()); ctx.fillStyle = 'rgba(2,6,24,.3)'; ctx.fill();
  ctx.beginPath(); path({ type: 'Sphere' }); ctx.strokeStyle = 'rgba(190,215,255,.5)'; ctx.lineWidth = 1.2; ctx.stroke();

  // places
  const nx = zones.find(z => z.t > t);
  for (const p of P) {
    const ll = [p.lng, p.lat]; if (!visible(ll)) continue; const xy = proj(ll); if (!xy) continue;
    const inNew = p.t <= t, next = nx && p.o === nx.o;
    ctx.fillStyle = inNew ? '#fff0c4' : next ? '#c9efff' : 'rgba(205,222,250,.5)';
    ctx.beginPath(); ctx.arc(xy[0], xy[1], (inNew ? 1.9 : next ? 2.6 : 1.3) * Math.min(1.6, Math.sqrt(zoom)), 0, 7); ctx.fill();
  }
  // the midnight line
  if (t >= T0 && t <= T1) {
    ctx.beginPath(); path({ type: 'LineString', coordinates: d3.range(-80, 81, 5).map(y => [wrapLng(f), y]) });
    ctx.strokeStyle = 'rgba(255,240,196,.95)'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]);
  }
  // fireworks where midnight just struck
  sparks = sparks.filter(k => clock - k.start < 1900);
  for (const k of sparks) {
    const q = (clock - k.start) / 1900, ll = [k.p.lng, k.p.lat]; if (q < 0 || !visible(ll)) continue; const xy = proj(ll);
    ctx.strokeStyle = `rgba(255,226,140,${1 - q})`; ctx.lineWidth = 2; ctx.beginPath();
    for (let a = 0; a < 6.28; a += .5236) { const r = 30 * (1 - (1 - q) ** 3); ctx.moveTo(xy[0] + Math.cos(a) * r * .55, xy[1] + Math.sin(a) * r * .55); ctx.lineTo(xy[0] + Math.cos(a) * r, xy[1] + Math.sin(a) * r); }
    ctx.stroke();
  }
  // labels: the next place, and a search result
  const label = (p, col) => {
    const ll = [p.lng, p.lat]; if (!visible(ll)) return; const xy = proj(ll);
    ctx.font = '600 14px Outfit, OutfitLocal, sans-serif'; const w = ctx.measureText(p.n).width, left = xy[0] + w + 26 > W;
    ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(xy[0], xy[1], 8, 0, 7); ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(4,10,30,.85)'; ctx.fillStyle = '#fff'; const x = left ? xy[0] - w - 14 : xy[0] + 14;
    ctx.strokeText(p.n, x, xy[1] + 5); ctx.fillText(p.n, x, xy[1] + 5);
  };
  if (nx && nx.list[0] !== pick) label(nx.list[0], '#7fd4ff');
  if (pick) label(pick, '#ffcf5c');
}
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, r: rot.slice() }; setFollow(false); });
canvas.addEventListener('pointermove', e => {
  if (!drag) return; const k = .25 / zoom;
  rot[0] = drag.r[0] + (e.clientX - drag.x) * k;
  if (view === 'globe') rot[1] = Math.max(-90, Math.min(90, drag.r[1] - (e.clientY - drag.y) * k));
});
for (const x of ['pointerup', 'pointercancel']) canvas.addEventListener(x, () => { drag = null; });
canvas.addEventListener('wheel', e => { if (!e.ctrlKey && !document.documentElement.classList.contains('inApp')) return; e.preventDefault(); setZoom(e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
const setZoom = k => { zoom = Math.max(.7, Math.min(8, zoom * k)); };
function setFollow(v) { follow = v; $('btnFollow').classList.toggle('on', v); }
$('btnFollow').onclick = () => { setFollow(!follow); if (follow) { pick = null; zoom = 1; if (view === 'flat') rot = [0, 0, 0]; } };
$('btnGlobe').onclick = () => setView('globe'); $('btnFlat').onclick = () => setView('flat');
$('btnZoomIn').onclick = () => setZoom(1.35); $('btnZoomOut').onclick = () => setZoom(1 / 1.35);

// ---------- time controls ----------
function setMode(m) {
  mode = m; lastDone = null; paint = null; sparks = [];
  $('btnLive').classList.toggle('on', m === 'live'); $('btnPreview').classList.toggle('on', m === 'sim');
  put('modeTag', m === 'live' ? 'Live' : 'Preview'); $('modeTag').className = m === 'live' ? '' : 'sim';
}
const setPlay = v => { playing = v; put('btnPause', v ? 'Pause' : 'Play'); };
$('btnLive').onclick = () => { setMode('live'); setPlay(true); updateUI(); };
$('btnPreview').onclick = () => { simTime = T0 - 30 * MIN; setMode('sim'); setPlay(true); setFollow(true); updateUI(); };
$('btnPause').onclick = () => { if (mode === 'live') { simTime = Date.now(); setMode('sim'); setPlay(false); } else setPlay(!playing); };
$('scrub').addEventListener('input', () => { scrubbing = true; if (mode !== 'sim') { setMode('sim'); setPlay(false); } simTime = S0 + (S1 - S0) * $('scrub').value / 1000; paint = null; updateUI(); });
$('scrub').addEventListener('change', () => { scrubbing = false; });

// ---------- search ----------
$('search').addEventListener('input', () => {
  const q = $('search').value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); put('found', '');
  if (q.length < 2) { $('results').innerHTML = ''; return; }
  const hits = P.filter(p => p.key.includes(q)).sort((a, b) => b.key.startsWith(q) - a.key.startsWith(q) || b.p - a.p).slice(0, 5);
  $('results').innerHTML = hits.map(p => `<button data-i="${P.indexOf(p)}">${esc(p.n)}, ${esc(p.c)}<span>${esc(timeFmt.format(p.t))}</span></button>`).join('');
  if (!hits.length) put('found', 'Not in the list. Try the nearest big city, or the country.');
});
$('results').addEventListener('click', e => {
  const b = e.target.closest('[data-i]'); if (!b) return; const p = pick = P[+b.dataset.i]; $('results').innerHTML = '';
  setFollow(false); rot = [-p.lng, view === 'globe' ? -p.lat : 0, 0]; zoom = Math.max(zoom, 1.5);
  const left = p.t - now();
  put('found', left > 0 ? `${p.n} reaches midnight in ${dur(left)}: ${fullFmt.format(p.t)} on your clock (${utc(p.o)}).` : `${p.n} reached midnight at ${fullFmt.format(p.t)} on your clock (${utc(p.o)}).`);
});

// ---------- loop ----------
addEventListener('resize', resize); resize(); updateUI();
document.documentElement.dataset.ready = '1';
let acc = 0; lastTick = performance.now();
requestAnimationFrame(function frame(ts) {
  const dt = Math.max(0, Math.min(1000, ts - lastTick)); lastTick = ts;
  if (mode === 'sim' && playing && !scrubbing) simTime = Math.min(S1, simTime + dt * +$('speed').value);
  acc += dt; if (acc > (mode === 'sim' ? 60 : 200)) { acc = 0; updateUI(); }
  draw(); if (!calm) skyFrame(ts);
  requestAnimationFrame(frame);
});
})();

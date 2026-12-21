// Builds app/route.js: Santa's ordered stops with delivery times (UTC ms).
const fs = require('fs'), path = require('path');
const { cityMapping } = require('city-timezones');
const YEAR = 2026;
const REF = Date.UTC(YEAR, 11, 24, 12);
const offCache = {};
function offsetMin(tz) {
  if (tz in offCache) return offCache[tz];
  try {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(REF));
    const g = t => +p.find(x => x.type === t).value;
    const local = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'));
    return (offCache[tz] = Math.round((local - REF) / 60000));
  } catch { return (offCache[tz] = null); }
}
const valid = cityMapping.filter(c => c.timezone && offsetMin(c.timezone) !== null && c.pop > 0);
const pick = new Map();
const key = c => c.city_ascii + '|' + c.iso2;
[...valid].sort((a, b) => b.pop - a.pop).slice(0, 380).forEach(c => pick.set(key(c), c));
// top 2 cities per country so every nation gets a visit
const byCountry = {};
valid.forEach(c => (byCountry[c.iso2] ||= []).push(c));
Object.values(byCountry).forEach(l => l.sort((a, b) => b.pop - a.pop).slice(0, 2).forEach(c => pick.set(key(c), c)));
// a few fun extras
['Rovaniemi', 'Reykjavik', 'Nuuk', 'Anchorage', 'Honolulu', 'Ushuaia', 'Hobart', 'Christchurch', 'Bethlehem', 'Pago Pago', 'Apia', 'Papeete', 'Avarua']
  .forEach(n => { const c = valid.filter(x => x.city_ascii === n).sort((a, b) => b.pop - a.pop)[0]; if (c) pick.set(key(c), c); });

const groups = {};
for (const c of pick.values()) (groups[offsetMin(c.timezone)] ||= []).push(c);
const offs = Object.keys(groups).map(Number).sort((a, b) => b - a); // east (UTC+14) first
const midnightUTC = o => Date.UTC(YEAR, 11, 25) - o * 60000;
const stops = [];
const rad = Math.PI / 180;
const gdist = (a, b) => Math.acos(Math.min(1, Math.sin(a.lat * rad) * Math.sin(b.lat * rad) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.cos((a.lng - b.lng) * rad)));
// greedy nearest-neighbour chain, nudged to keep moving westward with the night
function order(cities, from) {
  const left = cities.slice(), out = [];
  let cur = from;
  while (left.length) {
    let best = 0, bc = Infinity;
    left.forEach((c, k) => {
      let dl = ((c.lng - cur.lng + 540) % 360) - 180;           // >0 means east of us
      const cost = gdist(cur, c) + (dl > 0 ? dl * rad * 0.6 : 0);
      if (cost < bc) { bc = cost; best = k; }
    });
    cur = left.splice(best, 1)[0]; out.push(cur);
  }
  return out;
}
offs.forEach((o, i) => {
  const start = midnightUTC(o);
  const next = i + 1 < offs.length ? midnightUTC(offs[i + 1]) : start + 3600000;
  const win = Math.min(3600000, next - start) * 0.95;
  const list = order(groups[o], stops.length ? stops[stops.length - 1] : { lat: 90, lng: 180 });
  list.forEach((c, j) => stops.push({
    n: c.city, c: c.country, r: c.province || '', lat: +c.lat.toFixed(3), lng: +c.lng.toFixed(3),
    p: Math.round(c.pop), t: Math.round(start + (win * j) / Math.max(1, list.length)), o,
  }));
});
const pole = { n: 'North Pole', c: "Santa's Village", r: 'Arctic', lat: 90, lng: 0, p: 0, o: 0 };
const route = [
  { ...pole, t: stops[0].t - 3600000, home: 1 },
  ...stops,
  { ...pole, t: stops[stops.length - 1].t + 3600000, home: 1 },
];
fs.writeFileSync(path.join(__dirname, '../app/route.js'), 'window.SANTA_ROUTE=' + JSON.stringify(route) + ';\n');
console.log('stops', route.length, new Date(route[0].t).toISOString(), new Date(route.at(-1).t).toISOString());

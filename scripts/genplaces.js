// Builds website/places.json: places grouped by the moment they reach the New Year,
// plus how each country's city population splits across time zones (for the map colours).
const fs = require('fs'), path = require('path');
const { cityMapping } = require('city-timezones');
const topojson = require('topojson-client');
const world = require('world-atlas/countries-110m.json');
const REF = Date.UTC(2027, 0, 1), cache = {};
function off(tz) {
  if (tz in cache) return cache[tz];
  try {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(REF));
    const g = t => +p.find(x => x.type === t).value;
    return cache[tz] = Math.round((Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute')) - REF) / 6e4);
  } catch { return cache[tz] = null; }
}
const all = cityMapping.filter(c => c.timezone && c.pop > 0 && off(c.timezone) !== null);
const pick = new Map(), add = c => pick.set(c.city_ascii + '|' + c.iso2, { n: c.city === 'Rangoon' ? 'Yangon' : c.city, c: c.country, r: c.province || '', lat: +c.lat.toFixed(2), lng: +c.lng.toFixed(2), p: Math.round(c.pop), o: off(c.timezone) });
[...all].sort((a, b) => b.pop - a.pop).slice(0, 420).forEach(add);
const by = {}; all.forEach(c => (by[c.iso2] ||= []).push(c));
Object.values(by).forEach(l => l.sort((a, b) => b.pop - a.pop).slice(0, 2).forEach(add));
for (const n of ['Reykjavik', 'Nuuk', 'Anchorage', 'Honolulu', 'Hobart', 'Christchurch', 'Darwin', 'Adelaide', 'Apia', 'Papeete', 'Las Vegas', 'Edinburgh', 'St. John\'s', 'Halifax']) { const c = all.filter(x => x.city_ascii === n).sort((a, b) => b.pop - a.pop)[0]; if (c) add(c); else console.log('missing', n); }
const places = [...pick.values(),
  // zones the city list leaves out
  { n: 'Kiritimati', c: 'Kiribati', r: 'Line Islands', lat: 1.98, lng: -157.48, p: 7000, o: 840 },
  { n: 'Chatham Islands', c: 'New Zealand', r: '', lat: -43.95, lng: -176.56, p: 660, o: off('Pacific/Chatham') },
  { n: 'Lord Howe Island', c: 'Australia', r: '', lat: -31.55, lng: 159.08, p: 440, o: off('Australia/Lord_Howe') },
  { n: 'Eucla', c: 'Australia', r: 'Western Australia', lat: -31.68, lng: 128.88, p: 50, o: off('Australia/Eucla') },
  { n: 'Taiohae', c: 'French Polynesia', r: 'Marquesas Islands', lat: -8.91, lng: -140.1, p: 2200, o: off('Pacific/Marquesas') },
  { n: 'Alofi', c: 'Niue', r: '', lat: -19.06, lng: -169.92, p: 600, o: off('Pacific/Niue') },
  { n: 'Baker Island', c: 'uninhabited US island', r: '', lat: .19, lng: -176.48, p: 1, o: -720 },
].sort((a, b) => b.o - a.o || b.p - a.p);

const inRing = (x, y, r) => { let q = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) q = !q; return q; };
const countries = {};
for (const f of topojson.feature(world, world.objects.countries).features) {
  if (!f.id || f.properties.name === 'Antarctica') continue;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  let list = all.filter(c => polys.some(p => inRing(c.lng, c.lat, p[0])));
  if (!list.length) { const [x, y] = polys[0][0][0]; list = [all.reduce((m, c) => (d => d < m.d ? { ...c, d } : m)(Math.hypot(c.lng - x, c.lat - y)), { d: 1e9 })]; }
  const sum = {}; let tot = 0; list.forEach(c => { const o = off(c.timezone); sum[o] = (sum[o] || 0) + c.pop; tot += c.pop; });
  countries[f.id] = Object.entries(sum).map(([o, p]) => [+o, +(p / tot).toFixed(3)]).filter(x => x[1] > 0);
}
fs.writeFileSync(path.join(__dirname, '../website/places.json'), '{"countries":' + JSON.stringify(countries) + ',\n"places":[\n' + places.map(p => JSON.stringify(p)).join(',\n') + '\n]}\n');
const zones = [...new Set(places.map(p => p.o))];
console.log(places.length, 'places', zones.length, 'zones', new Set(places.map(p => p.c)).size, 'countries'); console.log(zones.map(o => o / 60 + ':' + places.find(p => p.o === o).n).join(', '));

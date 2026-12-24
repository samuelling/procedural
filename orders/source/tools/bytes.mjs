// Where each rung's bytes go. node tools/bytes.mjs : writes site/bytes.json for the index page.
// The packer pays for every letter of the script what its predictor makes of it, in fractions of a bit; those costs are summed by the
// statement each letter belongs to, and statements by the section of the source file they stand in.
import fs from 'fs'; import { execFileSync } from 'child_process';
const size = (f) => fs.statSync(f).size;
const NAMES = {                                                  // a module: its group, and what it is in plain words
  gl: ['The engine', 'Talking to the graphics card'], common: ['The engine', 'Noise, the same in script and shader'], math: ['The engine', 'Small sums'], light: ['The engine', 'Light, shadow, mist and the lens'], main20: ['The engine', 'The forest’s plan, the walk and the frame'], main3: ['The engine', 'The valley’s plan, the walk and the frame'], main4: ['The engine', 'The world’s plan, the journey and the frame'],
  codec: ['Measured data', 'Unfolding the packed maps'], sky: ['Sky and weather', 'The air and the clouds'], heaven: ['Sky and weather', 'Sun, Moon and real stars'], motes: ['Sky and weather', 'Rain, snow, dust and fireflies'],
  tex: ['Plants', 'Leaves and forest floor, drawn on arrival'], plant: ['Plants', 'Growing trees, ferns, grass and flowers'], plant_more: ['Plants', 'Boulders, logs and litter'], kinds20: ['Plants', 'Leaves as numbers'], kinds3: ['Plants', 'The valley’s species as numbers'], kinds4: ['Plants', 'Leaves, barks and ways of growing as numbers'], flora4: ['Plants', 'Who grows where'],
  world: ['Plants', 'Placing and drawing the forest'], world3: ['Plants', 'Placing and drawing the forest'], world4: ['Plants', 'Placing and drawing the forest'],
  beast: ['Animals', 'Bodies, bones and gaits'], beast3: ['Animals', 'Bodies, bones and gaits'], beast4: ['Animals', 'Bodies, bones and gaits'], life4: ['Animals', 'What animals do'], small4: ['Animals', 'The small ones: reptiles, frogs, butterflies'], life: ['Animals', 'What animals do'], life20: ['Animals', 'What animals do'], species20: ['Animals', 'The species as numbers'], fauna3: ['Animals', 'The valley’s species as numbers'], fauna4: ['Animals', 'The world’s species as numbers'],
  land20: ['Ground and water', 'The shape of the valley'], land3: ['Ground and water', 'Reading the measured ground'], land4: ['Ground and water', 'Reading the measured Earth'], ground3: ['Ground and water', 'Rock, meadow, ice and forest roof'], ground4: ['Ground and water', 'Rock, field, desert, ice and forest roof'], water: ['Ground and water', 'The stream'], water3: ['Ground and water', 'Rivers and waterfalls'], water4: ['Ground and water', 'Sea, lakes and rivers'], streams4: ['Ground and water', 'Tracing the streams'],
  hands: ['Finding your way', 'Mouse, keys and thumbs'], sound20: ['Sound', 'Wind, water, birds'], sound3: ['Sound', 'Wind, water, birds, storms'], ui: ['Finding your way', 'Panels, compass and dot lettering'], hud3: ['Finding your way', 'Places, map, sky and names'], hud4: ['Finding your way', 'Places, map, sky, scale and names'], guide3: ['Finding your way', 'The field guide’s words'], guide4: ['Finding your way', 'The field guide’s words'],
  cosmos4: ['Space', 'From the Moon to the cosmic web'], micro4: ['The very small', 'From grains to quarks'], globe4: ['Space', 'The Earth from above'],
};
// the section of a source file a definition stands in: the last line of comment above it
const sect = {}; const section = (file, names, text) => {
  const S = sect[file] ||= fs.readFileSync(file, 'utf8').split('\n'); let at = -1;
  for (const n of names) { const r = new RegExp(`(^|[ ,(\\[{])(${n.replace(/[$]/g, '\\$&').replace(/\d+$/, '')})\\d*( =|\\(|,|;| \\})`); at = S.findIndex((l) => r.test(l) && !/^import|^\/\//.test(l)); if (at >= 0) break; }
  if (at < 0) { const k = text.replace(/\s+/g, ' ').slice(0, 24); at = S.findIndex((l) => l.replace(/\s+/g, ' ').includes(k)); } if (at < 0) return '';
  for (let i = at; i > 0; i--) { const m = S[i].match(/^\/\/ (?:-+ )?(.*)/); if (m && !/^\/\/ /.test(S[i - 1] || '')) return m[1]; } return '';
};
const tidy = (t) => { t = t.replace(/\s+/g, ' ').replace(/^(.{20,}?)[.:;(].*$/, '$1').trim(); return t ? t[0].toUpperCase() + t.slice(1) : ''; };
const rung = (name, lim, page, entry, tier, cm, data) => {
  execFileSync('node', ['tools/build.mjs', entry, tier, '/tmp/mark.html', '0', '--round', '--mark'], { maxBuffer: 1e9 }); execFileSync('/tmp/cm4', ['/tmp/mark.html.js', '0', '26', '1', ...cm.split(/\s+/)], { maxBuffer: 1e9 });
  const s = fs.readFileSync('/tmp/mark.html.js', 'latin1'), c = new Float32Array(fs.readFileSync('/tmp/mark.html.js.cost').buffer.slice(0)), L = JSON.parse(fs.readFileSync('/tmp/mark.html.marks')), cost = new Float64Array(L.length); let cur = 0; const re = /__m\((\d+)\)[,;]?/g; let at = 0, m;
  while ((m = re.exec(s))) { for (let i = at; i < m.index; i++) cost[cur] += c[i]; cur = +m[1]; at = re.lastIndex; } for (let i = at; i < s.length; i++) cost[cur] += c[i];
  const used = size(page), D = data ? data.reduce((q, d) => q + d[1], 0) : 0, code = +fs.readFileSync(page + '.code', 'utf8'), k = code / (cost.reduce((a, b) => a + b) / 8) / 8, G = {};
  L.map(([f, names, text], i) => { const mod = f.replace(/^s\/|\.js$/g, '') || 'gl', [g, w] = NAMES[mod] || ['The engine', mod], S = tidy(f ? section(f, names, text) : ''); const a = (G[g] ||= {}), b = (a[mod] ||= { name: w, path: f, b: 0, kids: {} }); b.b += cost[i] * k; b.kids[S || 'The rest'] = (b.kids[S || 'The rest'] || 0) + cost[i] * k; });
  const kids = Object.entries(G).map(([g, M]) => ({ name: g, b: 0, kids: Object.values(M).map((x) => { const q = Object.entries(x.kids).map(([name, b]) => ({ name, b: Math.round(b) })).filter((x) => x.b > 0).sort((a, b) => b.b - a.b); return { name: x.name, path: x.path, b: Math.round(x.b), ...(q.length > 1 ? { kids: q } : {}) }; }) }));
  if (data) { let g = kids.find((x) => x.name === 'Measured data'); if (!g) kids.push(g = { name: 'Measured data', kids: [] }); g.kids.push(...data.map(([name, b, kk]) => ({ name, b, ...(kk ? { kids: kk } : {}) }))); }
  kids.push({ name: 'The page and its unpacker', kids: [{ name: 'The unpacker: reads the coded script letter by letter', b: used - code - D - 160 }, { name: 'The tag that starts it', b: 160 }] });
  for (const g of kids) g.b = g.kids.reduce((q, x) => q + x.b, 0); kids.sort((a, b) => b.b - a.b); const sum = kids.reduce((q, x) => q + x.b, 0); kids[0].kids[0].b += used - sum; kids[0].b += used - sum;
  if (lim > used) kids.push({ name: 'Room left', b: lim - used, free: 1 }); return { name, lim, used, b: lim, kids };
};
export { rung, NAMES };
const B = {};
// ---- the two smallest, counted from the pages themselves
B['0.2kb'] = JSON.parse(fs.readFileSync('site/bytes02.json')); B['2kb'] = JSON.parse(fs.readFileSync('site/bytes2.json'));
const P20 = '0.00055 0.039 1.02 2.64 7678 4569  0 7 386 172 10 4 20 14 3 56 224 84 1 22 2 402 12 6 340 2 38 26 98 1 0 42', P200 = '0.00044 0.038 1.02 2.51 4718 8509  0 38 386 0 10 4 26 14 3 1 98 178 1 22 84 424 12 6 28 326 7 42 48 2 212 292';
B['20kb'] = rung('20 kB', 20000, 'p20.html', 's/main20.js', '2', P20); B['200kb'] = rung('200 kB', 200000, 'p200.html', 's/main3.js', '3', P200, JSON.parse(fs.readFileSync('data/d200.json')));
if (fs.existsSync('p2000.html')) B['2mb'] = rung('2 MB', 2000000, 'p2000.html', 's/main4.js', '4', P200, JSON.parse(fs.readFileSync('data/d2000.json')));
fs.writeFileSync('site/bytes.json', JSON.stringify(B)); for (const r in B) { console.log(B[r].name, B[r].used); for (const g of B[r].kids) console.log('  ', String(g.b).padStart(8), g.name, '|', (g.kids || []).slice(0, 5).map((x) => x.name + ' ' + x.b).join(', ')); }

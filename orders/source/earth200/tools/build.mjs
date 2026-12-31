// node tools/build.mjs <entry> <tier> <out.html> [limit] [--dev] : bundles a rung, shrinks its script and shaders, and packs it.
// Conventions in the source: shaders are template strings tagged /*g*/; every name that starts with $ (uniforms, varyings,
// shared fields) is the same name in script and shader and is shortened everywhere at once.
import * as esbuild from 'esbuild'; import { minify } from 'terser'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const [entry, tier, out, limit] = process.argv.slice(2), dev = process.argv.includes('--dev');
const alias = { name: 'tier', setup(b) { if (process.env.LAB) b.onResolve({ filter: /\/globe4\.js$/ }, () => ({ path: path.resolve('test/lab/globe.js') })); b.onResolve({ filter: /\/(world|kinds|land)\.js$/ }, (a) => { const n = a.path.match(/(\w+)\.js$/)[1], d = path.resolve(a.resolveDir, path.dirname(a.path)); for (let t = +tier; t > 1; t--) { const f = path.join(d, n + (t === 2 && n === 'land' ? '20' : t === 2 && n === 'kinds' ? '20' : t === 2 ? '' : t) + '.js'); if (fs.existsSync(f)) return { path: f }; } }); } };
const b = await esbuild.build({ plugins: [alias], entryPoints: [entry], bundle: true, write: false, format: 'esm', target: 'es2022', define: { TIER: tier, DEV: String(dev) }, minifySyntax: true, minifyWhitespace: false, legalComments: 'none', loader: { '.html': 'text', '.css': 'text' } });
let s = b.outputFiles[0].text;
// --mark: before every statement of every module a call that says which one it is, so that bytes.mjs can tell what each costs
if (process.argv.includes('--mark')) { const { parse } = await import('acorn'), T = parse(s, { ecmaVersion: 'latest', sourceType: 'module' }).body, L = []; let o = '', at = 0; T.map((n, i) => { const f = [...s.slice(0, n.start).matchAll(/^\/\/ (s\/[\w]+\.js)$/gm)].pop(), d = n.declaration || n, nm = d.declarations ? d.declarations.flatMap((e) => e.id.name || (e.id.properties || []).map((q) => q.value.name)) : d.id ? [d.id.name] : []; L.push([f ? f[1] : '', nm, s.slice(n.start, n.end)]); if (n.type.startsWith('Export') || n.type.startsWith('Import')) return; o += s.slice(at, n.start) + `__m(${i});`; at = n.start; }); s = o + s.slice(at); fs.writeFileSync(out + '.marks', JSON.stringify(L)); }
const GK = new Set(`attribute const uniform varying layout centroid flat smooth break continue do for while switch case default if else in out inout float int void bool true false invariant discard return mat2 mat3 mat4 vec2 vec3 vec4 ivec2 ivec3 ivec4 bvec2 bvec3 bvec4 uint uvec2 uvec3 uvec4 lowp mediump highp precision sampler2D sampler3D samplerCube sampler2DShadow sampler2DArray sampler2DArrayShadow isampler2D usampler2D struct location std140 version es define ifdef endif
radians degrees sin cos tan asin acos atan sinh cosh tanh pow exp log exp2 log2 sqrt inversesqrt abs sign floor trunc round roundEven ceil fract mod modf min max clamp mix step smoothstep isnan isinf floatBitsToInt floatBitsToUint intBitsToFloat uintBitsToFloat length distance dot cross normalize faceforward reflect refract matrixCompMult outerProduct transpose determinant inverse lessThan lessThanEqual greaterThan greaterThanEqual equal notEqual any all not textureSize texture textureProj textureLod textureOffset texelFetch texelFetchOffset textureGrad textureLodOffset dFdx dFdy fwidth main gl_Position gl_FragCoord gl_VertexID gl_InstanceID gl_FragDepth gl_PointSize gl_PointCoord gl_FrontFacing packHalf2x16 unpackHalf2x16 packUnorm4x8 unpackUnorm4x8`.split(/\s+/));
function gmin(t) {        // whitespace and number shortening inside one shader piece, leaving ${...} holes alone
  t = t.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([{}()=+\-*\/,;<>?:&|!\[\]^%]) ?/g, '$1').replace(/(^|[^\w.])0\.(\d)/g, '$1.$2').replace(/(\d)\.0+(?![\d])/g, '$1.');
  return t;
}
// where the hole that starts at p ends: braces inside strings do not count
const hole = (s, p) => { for (let d = 0; ; p++) { const c = s[p]; if (c === "'" || c === '"') { for (p++; s[p] !== c; p++) if (s[p] === '\\') p++; } else if (c === '`') { for (p++; s[p] !== '`'; p++) { if (s[p] === '\\') p++; else if (s[p] === '$' && s[p + 1] === '{') p = hole(s, p + 2); } } else if (c === '{') d++; else if (c === '}' && !d--) return p; } };
// pull out the shader strings: a list of ['j', script] and ['g', pieces], where a piece is text or (in a hole) a list again
function split(s) {
  const out = []; let i = 0;
  for (;;) {
    const m = s.slice(i).search(/\bG`/); if (m < 0) { out.push(['j', s.slice(i)]); return out; }
    out.push(['j', s.slice(i, i + m)]); let p = i + m + 2, seg = ''; const P = [];
    for (; ; p++) {
      if (s[p] === '\\') { seg += s[p] + s[p + 1]; p++; continue; } if (s[p] === '`') break;
      if (s[p] === '$' && s[p + 1] === '{') { const q = hole(s, p + 2) + 1; P.push(seg, split(s.slice(p + 2, q - 1))); seg = ''; p = q - 1; continue; }
      seg += s[p];
    }
    P.push(seg); out.push(['g', P]); i = p + 1;
  }
}
const parts = split(s);
// names used in shaders, by how often; the short names go to the busiest
const cnt = new Map(), swz = /^[xyzwrgbastpq]{1,4}$/;
const texts = (L) => L.flatMap(([k, t]) => k === 'j' ? [] : t.flatMap((x) => typeof x === 'string' ? [x] : texts(x)));
const TOK = /(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?u?|\$?[A-Za-z_]\w*|\s+|[^]/g;
if (!dev) for (const t of texts(parts)) { let pv = ''; for (const m of gmin(t).matchAll(TOK)) { const w = m[0]; if (/^\$?[A-Za-z_]/.test(w) && pv !== '.' && !GK.has(w) && w[0] !== '$') cnt.set(w, (cnt.get(w) || 0) + 1); if (w.trim()) pv = w; } }
const A = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', short = new Map(); { const one = [...A], two = []; for (const a of A) for (const c of A + '0123456789') two.push(a + c); const pool = [...one, ...two.filter((x) => !GK.has(x) && x !== 'if' && x !== 'in' && x !== 'do' && x !== 'es')]; let i = 0; for (const [w] of [...cnt].sort((a, b) => b[1] - a[1])) short.set(w, pool[i++]); }
const ren = (t) => { let pv = '', o = '', st = 0; for (const m of t.matchAll(TOK)) { const w = m[0]; if (pv === 'struct') st = 1; if (st === 1 && w === '{') st = 2; if (w === '}') st = 0; o += st !== 2 && pv !== '.' && short.has(w) ? short.get(w) : w; if (w.trim()) pv = w; } return o; };   // (fields of a struct keep their names: after a dot nothing is shortened)
const join = (L) => L.map(([k, t]) => k === 'j' ? t : '`' + t.map((x) => typeof x === 'string' ? ren(gmin(x)) : '${' + join(x) + '}').join('') + '`').join('');
s = join(parts);
if (!process.argv.includes('--hash')) s = s.replace(/console\.log\(["']HASH["']\);/, '');
if (!dev && process.argv.includes('--round')) { const keep = new Set((+tier < 3 ? '.5' : fs.readFileSync('s/codec.js', 'utf8') + ['s/land3.js', 's/land4.js'].filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, 'utf8').split('\n').filter((l) => /wave\(|finer\(|stand\(/.test(l)).join('\n')).join('\n')).match(/\d*\.\d+/g).map((v) => v.replace(/^0+/, '').replace(/0+$/, '')).join(' ').concat(+tier < 3 ? ' .985' : ' ' + fs.readFileSync('s/heaven.js', 'utf8').split('\n').slice(0, 10).join('\n').match(/\d*\.\d+/g).map((v) => v.replace(/^0+/, '')).join(' ')).concat(' 3.14159 6.28318 6.2832 .0671106 .00583715 52.983 5.588 .99994 .99997 .99992 .99995').split(' ')); s = s.replace(/(?<![\w$.])\d*\.\d+(?![\w.])/g, (t) => { if (keep.has(t.replace(/^0/, '')) || +tier > 2 && t > .9 && t < 1.1) return t; const d = t.replace('.', '').replace(/^0+/, ''); if (d.replace(/0+$/, '').length < 2) return t; const v = +t, q = +v.toPrecision(1), r = Math.abs(q - v) <= .035 * Math.abs(v) ? q : +v.toPrecision(2); if (Math.abs(r - v) > .05 * Math.abs(v)) return t; let u = r.toFixed(7).replace(/0+$/, '').replace(/^0\./, '.'); return u.length < t.length ? u : t; }); }
const RESERVE = +tier > 2 ? 'ariaPressed ariaLabel ariaHidden role title type min max step value onclick oninput onchange className textContent width height href target rel fillStyle strokeStyle lineWidth lineCap lineJoin globalAlpha shadowColor shadowBlur font textAlign textBaseline roundRect measureText createRadialGradient addColorStop createImageData putImageData drawImage clearRect fillRect fillText strokeText beginPath moveTo lineTo arc fill stroke setTransform clientWidth clientHeight clientX clientY isConnected replaceChildren createConvolver normalize createPanner panningModel distanceModel refDistance rolloffFactor maxDistance positionX positionY positionZ forwardX forwardY forwardZ upX upY upZ setOrientation setPosition listener createDynamicsCompressor threshold ratio knee attack release createStereoPanner createBufferSource createBiquadFilter createGain createOscillator createBuffer getChannelData sampleRate currentTime destination connect disconnect start stop setTargetAtTime setValueAtTime linearRampToValueAtTime exponentialRampToValueAtTime detune formatToParts timeZone month day hour minute hourCycle hourCycle part type value DateTimeFormat getFullYear toLocaleString pointerType pointerId setPointerCapture buttons metaKey ctrlKey shiftKey altKey tagName isPrimary preventDefault deltaY deltaX visibilityState requestFullscreen fetch then pipeThrough readable body bytes arrayBuffer blob text decode encode fromCharCode charCodeAt codePointAt padStart padEnd repeat trim split join slice splice map filter reduce sort reverse find findIndex indexOf includes some every flat flatMap forEach entries values keys fill set get has delete add clear size push pop shift unshift concat length subarray from of'.split(' ') : [];
const codes = [];
if (!dev && process.argv.includes('--hash')) {
  const all = JSON.parse(fs.readFileSync('tools/webgl2.json'))[0], fn = new Set(all.filter((x) => x[1] === 'function').map((x) => x[0]));
  const used = [...new Set([...s.matchAll(/\bg\.(\w+)\(/g)].map((m) => m[1]).filter((k) => fn.has(k)))];
  let M = 2; const code = (k) => { let h = 0; for (const c of k) h = h * M ^ c.charCodeAt(0); return 'x' + (h >>> 0).toString(36).slice(-3); };
  for (; ; M++) { const n = new Map(); for (const [k] of all) n.set(code(k), (n.get(code(k)) || 0) + 1); if (used.every((k) => n.get(code(k)) === 1)) break; }
  s = s.replace(/\bg\.(\w+)\(/g, (m, k) => used.includes(k) ? 'g.' + code(k) + '(' : m).replace(/console\.log\(["']HASH["']\);/, `for (let k in g.__proto__) { let h = 0; for (let c of k) h = h * ${M} ^ c.charCodeAt(); g['x' + (h >>> 0).toString(36).slice(-3)] = g[k]; }`); codes.push(...used.map(code)); console.log('graphics calls', used.length, 'multiplier', M);
}
if (!dev) {
  const r = await minify(s, { ecma: 2022, module: true, toplevel: true, compress: { passes: 4, unsafe: true, unsafe_arrows: true, unsafe_math: true, booleans_as_integers: true, keep_fargs: false, hoist_funs: true, pure_getters: true, drop_console: false, inline: 3, global_defs: {}, ...(process.argv.includes('--mark') ? { inline: 1, reduce_funcs: false, reduce_vars: false, collapse_vars: false, hoist_funs: false, passes: 2 } : {}) }, mangle: { toplevel: true, properties: +tier > 3 ? false : { regex: /^[a-z]\w*$/, reserved: ['frequency', 'playbackRate', 'gain', 'pan', 'Q', 'loop', 'buffer', 'state', 'suspend', 'resume', 'code', 'fly', 'hidden', 'hour', 'year', 'rain', ...RESERVE, ...codes] } }, format: { ascii_only: +tier > 2, quote_style: 0 } });
  s = r.code;
  // $names: one short name each, in script and shader alike
  const c2 = new Map(); for (const m of s.matchAll(/\$[A-Za-z]\w*/g)) c2.set(m[0], (c2.get(m[0]) || 0) + 1);
  const used = new Set([...short.values()]); const jsNames = new Set((s.match(/[A-Za-z_$][\w$]*/g) || []));
  const pool = []; for (const a of A) for (const c of A) { const n = a + c; if (!used.has(n) && !jsNames.has(n) && !GK.has(n)) pool.push(n); } let i = 0; const m2 = new Map(); for (const [w] of [...c2].sort((a, b) => b[1] - a[1])) m2.set(w, pool[i++]);
  fs.writeFileSync(out + '.names', JSON.stringify([[...m2], [...short]])); s = s.replace(/\$[A-Za-z]\w*/g, (w) => m2.get(w));
} else s = s.replace(/\$([A-Za-z]\w*)/g, 'u_$1');
fs.writeFileSync(out + '.js', s);
const dat = fs.existsSync(`data/d${tier === '3' ? '200' : tier === '4' ? '2000' : 'x'}.bin`) ? `<script>window.D8=Uint8Array.from(atob("${fs.readFileSync(`data/d${tier === '3' ? '200' : '2000'}.bin`).toString('base64')}"),c=>c.charCodeAt(0))</script>` : '';
if (dev) { fs.writeFileSync(out + '.dat', dat); fs.writeFileSync(out, `<!doctype html><meta charset=utf-8><body>${dat}<script type=module>${s.replace(/<\/script/g, '<\\/script')}</script>`); console.log(out, s.length, 'B of script (dev)'); }
else console.log(execFileSync('python3', ['tools/gz.py', out + '.js', out, limit || '0', '15']).toString().trim());

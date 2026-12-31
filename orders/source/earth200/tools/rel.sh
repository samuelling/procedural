#!/bin/bash
# rel.sh : the 200 MB rung as visitors get it: rel/page.html and rel/world.bin (run from the folder that holds s/, tools/ and data/)
set -eo pipefail; mkdir -p rel; node tools/build.mjs s/main4.js 4 out.html 0 --hash | tail -1
python3 -c "import zopfli.zlib as z; s=open('out.html.js','rb').read(); open('rel/prog.z','wb').write(z.compress(s,numiterations=60,blocksplittingmax=0)[2:-4])"
node tools/pack20.mjs rel/prog.z rel/world.bin
node - <<'J'
const fs = require('fs'), { minify } = require('terser'); (async () => {
  const boot = (await minify(fs.readFileSync('s/boot20.js', 'utf8').replaceAll("world.bin'", `world.bin?${require('crypto').createHash('md5').update(fs.readFileSync('rel/world.bin')).digest('hex').slice(0, 6)}'`), { ecma: 2022, compress: { passes: 3 }, mangle: { toplevel: false } })).code, h = fs.readFileSync('s/page20.html', 'utf8').replace('BOOT\n', () => boot).trim();
  fs.writeFileSync('rel/page.html', h); const a = Buffer.byteLength(h), b = fs.statSync('rel/world.bin').size; console.log('page', a, 'world', b, 'together', a + b, 'left', 2e8 - a - b); })();
J

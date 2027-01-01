// node tools/holes.mjs file.js... : shader text inside a ${hole} that is not tagged G, so that its names would not be shortened
import fs from 'fs';
for (const f of process.argv.slice(2)) { const s = fs.readFileSync(f, 'utf8'); let line = (p) => s.slice(0, p).split('\n').length;
  // walk the file: stack of modes: js, g (tagged text), t (plain template), and strings
  const out = []; const walk = (p, end, inG) => { // js mode from p until matching end char
    let d = 0; for (; p < s.length; p++) { const c = s[p];
      if (c === '/' && s[p + 1] === '/' ) { while (p < s.length && s[p] !== '\n') p++; continue; }
      if (c === "'" || c === '"') { const a = p; p++; while (s[p] !== c) { if (s[p] === '\\') p++; p++; } if (inG) out.push([a, s.slice(a, p + 1)]); continue; }
      if (c === '`') { const tagged = s[p - 1] === 'G' && !/[\w$]/.test(s[p - 2] || ' '), a = p; p = text(p + 1, tagged); if (inG && !tagged) out.push([a, s.slice(a, p + 1)]); continue; }
      if (c === '{') d++; if (c === '}') { if (!d && end) return p; d--; } }
    return p; };
  const text = (p, tagged) => { for (; s[p] !== '`'; p++) { if (s[p] === '\\') { p++; continue; } if (s[p] === '$' && s[p + 1] === '{') p = walk(p + 2, 1, tagged); } return p; };
  walk(0, 0, false); for (const [a, t] of out) if (/[A-Za-z_]{1}/.test(t.replace(/^['"`]|['"`]$/g, '')) && /[;=(.*+]/.test(t)) console.log(f + ':' + line(a), t.length > 200 ? t.slice(0, 200) + '…' : t);
}
// numbers in sixteens (0x3ffu) would be taken for names by the shortener
for (const f of process.argv.slice(2)) { const s = (await import('fs')).readFileSync(f, 'utf8'); for (const m of s.matchAll(/\b0x[0-9a-fA-F]+u\b/g)) console.log(f, m[0], 'in sixteens'); }

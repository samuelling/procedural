// brings the file in: f runs as soon as what the start needs is there; the rest comes on behind it
const boot20 = async (f, say) => {
  let r = await fetch('world.bin'); if (!r.ok) throw Error('world.bin ' + r.status); const n = +r.headers.get('content-length') || 0, at = r.headers.get('last-modified'); let rd = r.body.getReader(), no = 0, D = new Uint8Array(n || 21e6), got = 0, toc = 0, first = 1e9, on = 0; const wait = []; window.W20 = { D8: D, toc: {}, need: (e) => e <= got ? Promise.resolve() : new Promise((ok) => wait.push([e, ok])), all: n };
  for (;;) { let x; try { x = await rd.read(); no = 0; } catch (e) {     // the line broke: go on from where it did, for some minutes
      if (!got || no++ > 60) throw e; await new Promise((ok) => setTimeout(ok, 3e3)); try { r = await fetch('world.bin', { headers: { Range: `bytes=${got}-`, 'If-Range': at } }); if (r.status === 206) rd = r.body.getReader(); } catch { } continue; }
    const { done, value: v } = x; if (done) break; if (got + v.length > D.length) { const E = new Uint8Array(got + v.length + 4e6); E.set(D); D = E; window.W20.D8 = D; } D.set(v, got); got += v.length;
    if (!toc && got > 8) { const V = new DataView(D.buffer), m = V.getUint32(0, true); if (got >= 8 + m) { toc = 1; const L = JSON.parse(await new Response(new Blob([D.subarray(8, 8 + m)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()); let o = 8 + m; first = o + V.getUint32(4, true); for (const [k, l] of L) window.W20.toc[k] = [o, l], o += l; window.W20.size = o; } }
    window.W20.got = got; say && say(Math.min(1, got / first)); if (toc && !on && got >= first) { on = 1; f(); } for (let i = wait.length; i--;) if (wait[i][0] <= got) wait.splice(i, 1)[0][1](); }
  window.W20.free?.(); for (const w of wait.splice(0)) w[1](); if (!on) f();
};

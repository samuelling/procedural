// The file: its pieces by name. Those that the start needs are there when the program begins; the rest go on coming in behind it. Who wants a piece
// that is still far off (somebody has gone to the other end of the Earth) fetches that piece by itself.
const W = window.W20, own = new Map(); export const D8 = W.D8, TOC = W.toc;
export const has = (k) => k in TOC, piece = (k) => own.get(k) || W.D8.subarray(TOC[k][0], TOC[k][0] + TOC[k][1]);
const going = new Map(); export const need = (k) => { const [o, l] = TOC[k], late = () => W.need(o + l).then(() => piece(k)); if (own.has(k) || o + l <= W.got) return Promise.resolve(piece(k)); if (W.part === 0 || o + l < W.got + 3e5) return late(); if (!going.has(k)) going.set(k, fetch('world.bin', { cache: 'no-store', headers: { Range: `bytes=${o}-${o + l - 1}` } }).then((r) => { if (r.status !== 206) { W.part = 0; r.body && r.body.cancel(); throw 0; } return r.arrayBuffer(); }).then((b) => { if (b.byteLength !== l) throw 0; if (o + l > W.got) own.set(k, new Uint8Array(b)); return piece(k); }).catch(late).finally(() => going.delete(k))); return going.get(k); };
W.free = () => own.clear();

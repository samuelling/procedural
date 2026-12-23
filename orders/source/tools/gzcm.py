# python3 gzcm.py decoder.js code.bin out.html : one gzip stream that is also an HTML page. The decoder is squeezed, the
# code that follows is stored as it is; the page's own tag unzips the page and starts the decoder on it.
import sys, zlib, struct
import zopfli.zlib as zz
dec = open(sys.argv[1], 'rb').read(); body = open(sys.argv[2], 'rb').read(); n = len(dec)
raw = min((zz.compress(dec, numiterations=k, blocksplitting=False)[2:-4] for k in (15, 60, 200, 500)), key=len)
want = dec + body
def stored(bits, nb):      # append stored blocks after nb bits
    out = bytearray(bits); b = body
    while True:
        part, b = b[:65535], b[65535:]; last = not b
        if nb % 8 == 0: out.append(0)
        out[nb >> 3] &= (1 << (nb & 7)) - 1
        if last: out[nb >> 3] |= (1 << (nb & 7)) & 255
        nb += 3; nb = (nb + 7) // 8 * 8 if True else nb
        while len(out) < nb // 8: out.append(0)
        out += struct.pack('<HH', len(part), len(part) ^ 0xffff) + part; nb = len(out) * 8
        if last: return bytes(out)
res = None
for end in range(len(raw) * 8 - 7, len(raw) * 8 + 1):
    r = bytearray(raw); r[0] &= 0xfe
    try:
        s = stored(r[:(end + 7) // 8], end)
        if zlib.decompress(s, -15) == want: res = s; break
    except Exception: pass
assert res, 'no fit'
tag = ("""hidden onload="fetch``.then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).bytes()).then(d=>eval(String.fromCharCode(...d.slice(0,%d))))">""" % n).encode()
page = b'\x1f\x8b\x08\x08<body ' + tag + b'\0' + res + struct.pack('<II', zlib.crc32(want), len(want) & 0xffffffff)
open(sys.argv[3], 'wb').write(page); print(sys.argv[3], 'decoder', n, '->', len(raw), 'code', len(body), 'page', len(page))

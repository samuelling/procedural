# python3 gz.py in.js out.html limit [iterations]
# One file that is an HTML page and a gzip stream at once. The gzip header's four fixed bytes are followed by six free
# ones (time, flags, system), which hold "<body "; the rest of the tag sits in the header's file-name field, up to its
# NUL. The browser reads the tag, and the tag fetches the page again and unzips it as it stands: no slicing.
import sys, zlib, struct
import zopfli.zlib as zz
def page(src, it=60, blocks=15):
    raw = zz.compress(src, numiterations=it)[2:-4]
    assert zlib.decompress(raw, -15) == src
    tag = b"""hidden onload="fetch``.then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text()).then(eval)">"""
    return b'\x1f\x8b\x08\x08<body ' + tag + b'\0' + raw + struct.pack('<II', zlib.crc32(src), len(src) & 0xffffffff)
if __name__ == '__main__':
    src = open(sys.argv[1], 'rb').read(); lim = int(sys.argv[3]); it = int(sys.argv[4]) if len(sys.argv) > 4 else 60
    out = page(src, it); open(sys.argv[2], 'wb').write(out)
    print(f'{sys.argv[2]}: {len(src)} B of script -> {len(out)} B ({lim - len(out)} to spare); the wrapper is {len(page(b"", 1)) - 2} B')

import numpy as np, ctypes, os
C = ctypes.CDLL('/home/claude/w200/codec/codec.so'); vp = ctypes.c_void_p; f = ctypes.c_float; i32 = ctypes.c_int; C.fin.restype = ctypes.c_long; C.at.restype = ctypes.c_long; C.init()
def ptr(a): return None if a is None else a.ctypes.data_as(vp)
def bands(R, P, ox, oy, hide, step, mask, pd, lev, side=None, Q=None):
    """codes (or reads, if R are blank) the three bands R (list of float32 arrays), parents P (list or None); returns the whole numbers"""
    h, w = R[0].shape; Q = Q or [np.zeros((h, w), 'i2') for _ in range(3)]; ch, cw = (h + oy + 1) // 2, (w + ox + 1) // 2; scr = np.empty(5 * cw * ch + 16, 'f4'); ph, pw = P[0].shape if P else (0, 0)
    C.bands(w, h, *[ptr(q) for q in Q], *[ptr(r) for r in R], None, pw, ph, *([ptr(p) for p in P] if P else [None] * 3), ox, oy, ptr(hide), f(step), f(mask), f(pd), lev, ptr(side), None, ptr(scr)); return Q
BUF = np.zeros(80_000_000, 'u1')
def begin(state='fresh'): C.fresh() if state == 'fresh' else C.back(state[1]); C.calm(); C.wt(ptr(BUF))
def end(): return BUF[:C.fin()].copy()
def read(b, state='fresh'): global RB; RB = np.concatenate([b, np.zeros(8, 'u1')]); C.fresh() if state == 'fresh' else C.back(state[1]); C.calm(); C.rd(ptr(RB))
def join(L, r, s):
    lh, lw = L.shape; w, h = lw * 2, lh * 2; O = np.empty((h, w), 'f4'); L = np.ascontiguousarray(L); r = [np.ascontiguousarray(a) for a in r]; C.join(ptr(O), w, h, ptr(L), lw, *[ptr(a) for a in r], r[0].shape[1], f(s)); return O
W, H = 43200, 21600; RAW = '/home/claude/w200/raw/'
def un(v): return np.where(v > 0, 1500 * np.sinh(v / 1500), 400 * np.sinh(v / 400))
def lev(l): return [np.memmap(f'{RAW}h{l}_{b}.f4', 'f4', 'r', shape=((H >> l) // 2, (W >> l) // 2)) for b in range(3)]

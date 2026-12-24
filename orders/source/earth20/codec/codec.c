// Sylva's packer for measured maps, third make: a wavelet transform whose numbers are coded bit by bit, each bit foretold from the
// numbers round it by several small models whose votes are weighed as they go. The same source is compiled twice: for this machine, to
// write, and to WebAssembly, to read in the page. Only + - * / on doubles and floats, so both come to the very same numbers.
#include <stdint.h>
#ifdef __wasm__
#define X(n) __attribute__((export_name(#n)))
void *memcpy(void *d, const void *s, unsigned long n) { return __builtin_memcpy(d, s, n); }
void *memset(void *d, int c, unsigned long n) { return __builtin_memset(d, c, n); }
#else
#include <string.h>
#include <stdlib.h>
#define X(n)
#endif
#ifndef LIM
#define LIM 250
#endif
#ifndef LRA
#define LRA 1.6f
#endif
#ifndef W0
#define W0 .22f
#endif
#ifndef RO
#define RO .36f
#endif
#ifndef R0
#define R0 1.6
#endif
#ifndef APR
#define APR 64
#define NI 8
#define TB 16
typedef float v4 __attribute__((vector_size(16)));
typedef struct { uint32_t t[NI][1 << TB]; float w[64 * NI], v[64 * NI]; uint32_t s[4096]; uint16_t apm[1024 * 33]; } Model;
static Model M, S0[4]; static int snapped[4];
static int16_t ST[4096]; static uint16_t SQ[4096]; static float LG[4096];
static double ex(double x) { int n = 0; while (x > .5 || x < -.5) x *= .5, n++; double r = 1, t = 1; for (int i = 1; i < 14; i++) t *= x / i, r += t; while (n--) r *= r; return r; }
static double ln(double x) { double k = 0; while (x > 1.5) x /= 2, k++; while (x < .75) x *= 2, k--; double y = (x - 1) / (x + 1), z = y * y, r = 0, t = y; for (int i = 1; i < 40; i += 2) r += t / i, t *= z; return 2 * r + k * 0.69314718055994530942; }
static uint32_t RT[256];
X(init) void init(void) {
  for (int i = 0; i < 4096; i++) { double p = (i + .5) / 4096; ST[i] = (int16_t)(ln(p / (1 - p)) * 256 + (p > .5 ? .5 : -.5)); double q = 65536 / (1 + ex((2048 - i) / 170.)); SQ[i] = q < 24 ? 24 : q > 65512 ? 65512 : (uint16_t)(q + .5); }
  for (int i = 0; i < 256; i++) RT[i] = (uint32_t)(65536 / (i + R0));
}
X(fresh) void fresh(void) {                  // a model that knows nothing yet
  for (int i = 0; i < NI; i++) for (int k = 0; k < 1 << TB; k++) M.t[i][k] = 0x80000000u;
  for (int i = 0; i < 64 * NI; i++) M.w[i] = M.v[i] = W0; for (int i = 0; i < 4096; i++) M.s[i] = 0x80000000u;
  for (int i = 0; i < 1024; i++) for (int k = 0; k < 33; k++) M.apm[i * 33 + k] = SQ[k * 128 > 4095 ? 4095 : k * 128];
}
X(keep) void keep(int k) { memcpy(&S0[k], &M, sizeof M); snapped[k] = 1; }            // four things one can have learnt: the Earth's heights, its cover, the places' heights, their kinds of ground
X(back) void back(int k) { if (snapped[k]) memcpy(&M, &S0[k], sizeof M); else fresh(); }
// ---- the coder of single bits
static uint32_t A, B, C; static const uint8_t *in; static uint8_t *out; static long ip, op; static int wr;
X(rd) void rd(const uint8_t *p) { wr = 0; in = p; ip = 0; A = 0; B = 0xffffffffu; C = 0; for (int i = 0; i < 4; i++) C = C << 8 | in[ip++]; }
X(at) long at(void) { return wr ? op : ip; }
#ifndef __wasm__
void wt(uint8_t *p) { wr = 1; out = p; op = 0; A = 0; B = 0xffffffffu; }
long fin(void) { out[op++] = B >> 24; out[op++] = 0; out[op++] = 0; out[op++] = 0; return op; }
#endif
#ifndef __wasm__
#include <math.h>
double COST[256]; int FLD; double *costs(void) { return COST; }
#define COUNT if (wr) COST[FLD & 255] -= log2((y ? p : 65536 - p) / 65536.);
#define FIELD(f) FLD = f;
#else
#define COUNT
#define FIELD(f)
#endif
static inline int code(uint32_t p, int y) {   // p: chance of a one, of 65536
  COUNT
  uint32_t m = A + (uint32_t)(((uint64_t)(B - A) * p) >> 16); if (!wr) y = C <= m; if (y) B = m; else A = m + 1;
  while (!((A ^ B) & 0xff000000u)) { if (wr) out[op++] = B >> 24; else C = C << 8 | in[ip++]; A <<= 8; B = B << 8 | 255; } return y; }
#endif

static inline void up(uint32_t *t, int y, int lim) { uint32_t v = *t, n = v & 255; int32_t p = v >> 10, e = ((y << 22) - p) >> 3; p += (int32_t)(((int64_t)e * RT[n]) >> 13); if (p < 1) p = 1; if (p > 4194303) p = 4194303; *t = (uint32_t)p << 10 | (n < (uint32_t)lim ? n + 1 : n); }
static uint32_t cx[NI]; static float si[NI] __attribute__((aligned(16)));
// a bit told from the NI contexts cx; ma, mb: which weights (64 sets each); ap: which correction (1024), or -1
static inline int bit(int ma, int mb, int ap, int y) {
  uint32_t *q[NI]; for (int i = 0; i < NI; i++) { q[i] = &M.t[i][cx[i] & ((1 << TB) - 1)]; si[i] = ST[*q[i] >> 20]; }
  float *w = M.w + ma * NI, *v = M.v + mb * NI; v4 a = *(v4 *)si * *(v4 *)w + *(v4 *)(si + 4) * *(v4 *)(w + 4), b = *(v4 *)si * *(v4 *)v + *(v4 *)(si + 4) * *(v4 *)(v + 4);
  float fa = (a[0] + a[1]) + (a[2] + a[3]), fb = (b[0] + b[1]) + (b[2] + b[3]), k = 170.f / 256; int ia = (int)(fa * k + 2048.5f), ib = (int)(fb * k + 2048.5f), ic = (int)((fa + fb) * k * .5f + 2048.5f); ia = ia < 0 ? 0 : ia > 4095 ? 4095 : ia; ib = ib < 0 ? 0 : ib > 4095 ? 4095 : ib; ic = ic < 0 ? 0 : ic > 4095 ? 4095 : ic;
  int pa = SQ[ia], pb = SQ[ib], p = SQ[ic]; uint16_t *z = 0; int f = 0;
  if (ap >= 0) { z = M.apm + ap * 33 + (ic >> 7); f = ic & 127; int r = (z[0] * (128 - f) + z[1] * f) >> 7; p = (p + r) >> 1; if (p < 24) p = 24; if (p > 65512) p = 65512; }
  y = code(p, y);
  float ea = ((y << 16) - pa) * (LRA*1e-7f), eb = ((y << 16) - pb) * (LRA*1e-7f); v4 ka = {ea, ea, ea, ea}, kb = {eb, eb, eb, eb}; *(v4 *)w += ka * *(v4 *)si; *(v4 *)(w + 4) += ka * *(v4 *)(si + 4); *(v4 *)v += kb * *(v4 *)si; *(v4 *)(v + 4) += kb * *(v4 *)(si + 4);
  for (int i = 0; i < NI; i++) up(q[i], y, LIM); if (z) { int g = y ? 65535 : 0; z += f >> 6; *z += (g - *z) / APR; }
  return y; }
static inline int bitk(const uint32_t *k, int ma, int mb, int ap, int y) { for (int i = 0; i < NI; i++) cx[i] = k[i]; return bit(ma, mb, ap, y); }
static inline int one(int c, int y) { uint32_t *t = &M.s[c]; uint32_t p = *t >> 16; p = p < 64 ? 64 : p > 65472 ? 65472 : p; y = code(p, y); up(t, y, 60); return y; }
// ---- the three bands of one level of a piece. q: the whole numbers, r: what they stand for, in steps of the level; P: the level above
typedef struct { int w, h; int16_t *q[3]; float *r[3]; } Lev;
static inline int lq(float x) { return x < .02f ? 0 : x < .06f ? 1 : x < .12f ? 2 : x < .2f ? 3 : x < .3f ? 4 : x < .42f ? 5 : x < .58f ? 6 : x < .78f ? 7 : x < 1.05f ? 8 : x < 1.4f ? 9 : x < 1.9f ? 10 : x < 2.6f ? 11 : x < 3.6f ? 12 : x < 5.f ? 13 : x < 7.f ? 14 : x < 10.f ? 15 : x < 15.f ? 16 : x < 24.f ? 17 : x < 40.f ? 18 : 19; }
static const uint8_t H7[20] = {0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 6, 6};
static float sqr_(float x) { double a = x, r = x > 1 ? x : 1; for (int i = 0; i < 12; i++) r = .5 * (r + a / r); return (float)r; }
static float MS[1024]; static float mk_ = -1; static void masks(float k) { if (k == mk_) return; mk_ = k; for (int i = 0; i < 1024; i++) MS[i] = 1 + k * sqr_(i / 16.f + 1e-9f); }
// what: the coarser picture's cells that need nothing finer (or 0); q: the step; mask: how much coarser it may be where the ground is rough; lev: 0 the finest; scratch: 6 floats for every cell of the coarser level
X(bands) void bands(int w, int h, int16_t *q0, int16_t *q1, int16_t *q2, float *r0, float *r1, float *r2, float **unused, int pw, int ph, const float *p0, const float *p1, const float *p2, int ox, int oy, const uint8_t *hide, float step, float mask, float pd, int lev, const int16_t *side, const float *wt, float *scr) {
  (void)unused; int16_t *Q[3] = {q0, q1, q2}; float *R[3] = {r0, r1, r2}; const float *PP[3] = {p0, p1, p2}; masks(mask); if (lev > 3) lev = 3;
  int cw = (w + ox + 1) >> 1, ch = (h + oy + 1) >> 1; float *ac = scr, *am = scr + cw * ch, *zz = scr + 2 * cw * ch;        // the level above round every cell: all its bands, how much coarser the step is, each band by itself
  for (int y = 0; y < ch; y++) for (int x = 0; x < cw; x++) { float t = 0; for (int b = 0; b < 3; b++) { float s = 0; if (p0) for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { int u = x + i, v = y + j; u = u < 0 ? 0 : u >= pw ? pw - 1 : u; v = v < 0 ? 0 : v >= ph ? ph - 1 : v; float e = PP[b][v * pw + u]; s += (e < 0 ? -e : e) * (i ? j ? 1 : 2 : j ? 2 : 4); } s *= .0625f * pd; zz[b * cw * ch + y * cw + x] = s; t += s; }
      int k = (int)(t * 16); float m = MS[k > 1023 ? 1023 : k]; if (wt) m *= wt[y * cw + x]; ac[y * cw + x] = t / m; am[y * cw + x] = m; for (int b = 0; b < 3; b++) zz[b * cw * ch + y * cw + x] /= m; }
  for (int b = 0; b < 3; b++) { int16_t *q = Q[b]; const float *ps = zz + b * cw * ch; float bq = b > 1 ? 1.25f : 1.f;
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { long i = (long)y * w + x; int pi = ((y + oy) >> 1) * cw + ((x + ox) >> 1);
      if (hide && hide[i]) { q[i] = 0; R[b][i] = 0; continue; }
#define AB(v) ((v) < 0 ? -(v) : (v))
      int W = x ? AB(q[i - 1]) : 0, WW = x > 1 ? AB(q[i - 2]) : 0, N = y ? AB(q[i - w]) : 0, NN = y > 1 ? AB(q[i - 2 * w]) : 0, NW = x && y ? AB(q[i - w - 1]) : 0, NE = y && x + 1 < w ? AB(q[i - w + 1]) : 0, nb = 2 * W + 2 * N + NW + NE + WW + NN, cz = 0;
      if (b) { const int16_t *c = b == 1 ? q0 : q0; int xa = x ? 1 : 0, xb = x + 1 < w ? 1 : 0; long ya = y ? w : 0, yb = y + 1 < h ? w : 0; cz = 4 * AB(c[i]) + 2 * (AB(c[i - xa]) + AB(c[i + xb]) + AB(c[i - ya]) + AB(c[i + yb])); if (b == 2) { c = q1; cz += 4 * AB(c[i]) + 2 * (AB(c[i - xa]) + AB(c[i + xb]) + AB(c[i - ya]) + AB(c[i + yb])); cz >>= 1; } }
      int sd = side ? AB(side[i]) : 0; if (sd > 3) sd = 3;
      float m = am[pi], P1 = ps[pi], PA = ac[pi], fn = nb * .125f, fc = cz * .0833f, mu = b == 0 ? .58f * fn + .42f * P1 + .10f * PA : .50f * fn + .30f * P1 + .06f * PA + .22f * fc; if (side) mu += .1f * sd;
      int u = lq(mu), n = lq(fn), p = lq(P1), pa = lq(PA), c = lq(fc), bl = b * 4 + lev;
      float st = step * bq * m; int v = 0, s = 0; if (wr) { float a = R[b][i]; s = a < 0; a = (s ? -a : a) / st; v = (int)(a + RO); if (v > 30000) v = 30000; }
      uint32_t k0 = u * 12 + bl, k1 = (n * 7 + H7[c]) * 7 + H7[p], k2 = ((W > 6 ? 6 : W) * 7 + (N > 6 ? 6 : N)) * 40 + p * 2 + (b > 1), k3 = ((W + WW > 9 ? 9 : W + WW) * 10 + (N + NN > 9 ? 9 : N + NN)) * 6 + (NE + NW > 5 ? 5 : NE + NW), k4 = (p * 20 + pa) * 6 + b * 2 + (lev > 0), k5 = (c * 20 + n) * 3 + b, k6 = (u * 4 + sd) * 7 + H7[pa], k7 = ((((((W > 2 ? 2 : W) * 3 + (N > 2 ? 2 : N)) * 3 + (NW > 2 ? 2 : NW)) * 3 + (NE > 2 ? 2 : NE)) * 3 + (WW > 2 ? 2 : WW)) * 3 + (NN > 2 ? 2 : NN)) * 4 + (p > 9 ? 3 : p > 6 ? 2 : p > 3 ? 1 : 0);
      int g = 0; for (int k = 0; k < 18; k++) { cx[0] = k0 * 18 + k; cx[1] = k1 * 18 + k; cx[2] = k2 * 18 + k; cx[3] = k3 * 18 + k; cx[4] = k4 * 18 + k; cx[5] = k5 * 18 + k; cx[6] = k6 * 18 + k; cx[7] = k7 * 18 + k; if (!bit(k ? 12 + (k > 6 ? 6 : k) * 3 + b : bl, (k > 2 ? 2 : k) * 20 + u, k ? 320 + (k > 9 ? 9 : k) * 20 + u : u * 16 + (n > 15 ? 15 : n), v > k)) break; g++; }
      if (g == 18) { int e = v - 18 + 1, k = 0; while (one(100 + k, wr ? e >> (k + 1) != 0 : 0)) k++; int z = 1; for (int j = k; j--;) z = z * 2 + one(140 + k * 2 + (j == k - 1), e >> j & 1); g += z - 1; }
      if (g) { int a = x ? q[i - 1] : 0, d = y ? q[i - w] : 0, t = (a > 0 ? 2 : a < 0 ? 0 : 1) * 3 + (d > 0 ? 2 : d < 0 ? 0 : 1); float e = p0 ? PP[b][((y + oy) >> 1 < ph ? (y + oy) >> 1 : ph - 1) * pw + ((x + ox) >> 1 < pw ? (x + ox) >> 1 : pw - 1)] : 0; s = one(b * 27 + t * 3 + (e > .4f ? 2 : e < -.4f ? 0 : 1), s); }
      q[i] = s ? -g : g; R[b][i] = g ? (s ? -1 : 1) * (g - (g < 2 ? .02f : .015f)) * bq * m : 0;        // (in steps of the level)
    } }
}
// the smallest picture, number by number, each told from its neighbours
X(base) void base(float *a, int w, int h, float q) { int e1 = 0; for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { long i = (long)y * w + x; float p = x && y ? a[i - 1] + a[i - w] - a[i - w - 1] : x ? a[i - 1] : y ? a[i - w] : 0; int v = 0, s = 0; if (wr) { float d = (a[i] - p) / q; v = (int)(d + (d < 0 ? -.5f : .5f)); s = v < 0; v = v < 0 ? -v : v; } int c = e1 > 14 ? 14 : e1, k = 0, e = v + 1; while (one(1000 + c * 32 + k, wr ? e >> (k + 1) != 0 : 0)) k++; int z = 1; for (int j = k; j--;) z = z * 2 + one(1600 + k * 32 + j, e >> j & 1); v = z - 1; if (v) s = one(2200 + (c > 7), s); a[i] = p + (s ? -v : v) * q; e1 = (e1 + k * 2 + 1) >> 1; } }
// ---- the transform (Cohen, Daubechies, Feauveau 9/7) by lifting. One line of n numbers, even places the coarse ones, odd the fine; per: the ends join (longitude), else they mirror
#define K9 1.230174105f
static inline void step(float *b, int n, int s, float c, int per) { int e = n - 1; if (s == 0) { b[0] += c * (b[per ? e : 1] + b[1]); for (int i = 2; i < e; i += 2) b[i] += c * (b[i - 1] + b[i + 1]); if (!(e & 1)) b[e] += c * (b[e - 1] + b[per ? 0 : e - 1]); } else { for (int i = 1; i < e; i += 2) b[i] += c * (b[i - 1] + b[i + 1]); if (e & 1) b[e] += c * (b[e - 1] + b[per ? 0 : e - 1]); } }
X(unlift) void unlift(float *b, int n, int per) { for (int i = 0; i < n; i += 2) b[i] *= K9; for (int i = 1; i < n; i += 2) b[i] *= 1 / K9; step(b, n, 0, -.4435068522f, per); step(b, n, 1, -.8829110762f, per); step(b, n, 0, .05298011854f, per); step(b, n, 1, 1.586134342f, per); }
static int PER = 0; X(wrap) void wrap(int p) { PER = p; }        // whether the rows that are joined run round the Earth
// one level back: L (coarse, lw to a row) and three bands (steps of size s) that begin at the same place; the window's own size w, h (even start); out: O, ow to a row. scale[b]: the step of each band
X(join) void join(float *O, int w, int h, const float *L, int lw, const float *r0, const float *r1, const float *r2, int rw, float s) {
  for (int y = 0; y < h; y++) { float *o = O + (long)y * w; const float *a = y & 1 ? 0 : L + (long)(y >> 1) * lw, *d = y & 1 ? r1 + (long)(y >> 1) * rw : r0 + (long)(y >> 1) * rw, *e = r2 + (long)(y >> 1) * rw; if (y & 1) for (int x = 0; x < w; x++) o[x] = x & 1 ? e[x >> 1] * s : d[x >> 1] * s; else for (int x = 0; x < w; x++) o[x] = x & 1 ? d[x >> 1] * s : a[x >> 1]; }
  // columns first, whole rows at a time, then rows
#define ROW(i, c, a, b) { float *t = O + (long)(i) * w; const float *u = O + (long)(a) * w, *v = O + (long)(b) * w; for (int x = 0; x < w; x++) t[x] += c * (u[x] + v[x]); }
  for (int y = 0; y < h; y++) { float *t = O + (long)y * w, k = y & 1 ? 1 / K9 : K9; for (int x = 0; x < w; x++) t[x] *= k; }
  int e = h - 1; const float c4[4] = {-.4435068522f, -.8829110762f, .05298011854f, 1.586134342f};
  for (int k = 0; k < 4; k++) for (int i = k & 1; i < h; i += 2) ROW(i, c4[k], i ? i - 1 : 1, i < e ? i + 1 : e - 1)
  for (int y = 0; y < h; y++) unlift(O + (long)y * w, w, PER);
}
void dolift(float *b, int n, int per) { step(b, n, 1, -1.586134342f, per); step(b, n, 0, -.05298011854f, per); step(b, n, 1, .8829110762f, per); step(b, n, 0, .4435068522f, per); for (int i = 0; i < n; i += 2) b[i] *= 1 / K9; for (int i = 1; i < n; i += 2) b[i] *= K9; }
// one level of the whole picture, in place: a is w by h (both even, or h odd); then L, 0: across, 1: down, 2: both, each its own picture
void split(float *O, long w, long h, int per, float *L, float *a0, float *a1, float *a2) { for (long y = 0; y < h; y++) dolift(O + y * w, w, per); const float c4[4] = {-1.586134342f, -.05298011854f, .8829110762f, .4435068522f}; long e = h - 1; for (int k = 0; k < 4; k++) for (long i = 1 - (k & 1); i < h; i += 2) ROW(i, c4[k], i ? i - 1 : 1, i < e ? i + 1 : e - 1)
  long lw = (w + 1) / 2; for (long y = 0; y < h; y++) { float k = y & 1 ? K9 : 1 / K9; float *o = O + y * w, *l = (y & 1 ? a1 : L) + (y >> 1) * lw, *d = (y & 1 ? a2 : a0) + (y >> 1) * (w / 2); for (long x = 0; x < w; x++) (x & 1 ? d : l)[x >> 1] = o[x] * k; } }
// ---- whole pictures, and nested ones. S: scratch, taken from the front
static char *SP; static void *get(long n) { void *p = SP; SP += (n + 15) & ~15L; return p; }
// (towards the middle, where finer squares lie inside, the steps are finer: far times for every square)
static float FAR = 1; static int RING = 0; X(rings) void rings(int n, float far) { RING = n; FAR = far; }
static void lvl(float **R, const float **P, int pw, int ph, int w, int h, float q, float mask, float pd, int lev, const uint8_t *hide, int16_t **Q) { char *k = SP; float *scr = get(5L * ((w + 1) / 2) * ((h + 1) / 2) * 4 + 64), *wt = 0;
  if (RING) { int cw = (w + 1) / 2, ch = (h + 1) / 2; wt = get((long)cw * ch * 4); for (int y = 0; y < ch; y++) for (int x = 0; x < cw; x++) { float u = x + .5f - cw * .5f, v = y + .5f - ch * .5f, t = 1, l = .56f; u = (u < 0 ? -u : u) / (cw * .5f); v = (v < 0 ? -v : v) / (ch * .5f); if (v > u) u = v; for (int r = 0; r < RING; r++, l *= .5f) if (u < l) t /= FAR; wt[(long)y * cw + x] = t; } } bands(w, h, Q[0], Q[1], Q[2], R[0], R[1], R[2], 0, pw, ph, P ? P[0] : 0, P ? P[1] : 0, P ? P[2] : 0, 0, 0, hide, q, mask, pd, lev, 0, wt, scr); SP = k; }
// a picture w by h (both divisible by 2^nl) with nl levels: read into a, or written from it and made what the reader will see. K: gets the three finest bands
X(pic) void pic(float *a, int w, int h, int nl, float q, float g, float mask, float pd, int l0, char *scr, float **K) {
  SP = scr; float *R[8][3]; int16_t *Q[8][3]; float *X_ = get((long)w * h * 4); float gl[8]; gl[0] = 1; for (int l = 1; l < 8; l++) gl[l] = gl[l - 1] * g; memcpy(X_, a, (long)w * h * 4);
  for (int l = 0; l < nl; l++) { int W = w >> l, H = h >> l; long n = (long)(W / 2) * (H / 2); for (int b = 0; b < 3; b++) R[l][b] = get(n * 4), Q[l][b] = get(n * 2); if (wr) { float *L = get(n * 4); split(X_, W, H, 0, L, R[l][0], R[l][1], R[l][2]); X_ = L; } }
  int W = w >> nl, H = h >> nl; float *L = get((long)W * H * 4); if (wr) memcpy(L, X_, (long)W * H * 4); base(L, W, H, q * gl[nl] * .6f);
  for (int l = nl - 1; l >= 0; l--) { int W = w >> l, H = h >> l; lvl(R[l], l < nl - 1 ? (const float **)R[l + 1] : 0, W / 4, H / 4, W / 2, H / 2, q * gl[l], mask, pd, l + l0, 0, Q[l]); float *O = l ? get((long)W * H * 4) : a; join(O, W, H, L, W / 2, R[l][0], R[l][1], R[l][2], W / 2, q * gl[l]); L = O; }
  if (K) for (int b = 0; b < 3; b++) K[b] = R[0][b];
}
// nested squares, n cells wide each, every one half as wide as the next: o holds them, the finest first. qs: the step in the outermost, finer by qg with every square further in
X(nest) void nest(float *o, int n, int lv, int nl, float qs, float qg, float mask, float pd, char *scr) {
  float *K[3]; long nn = (long)n * n; int m = n / 2, m2 = n / 4; float fa = qg; RING = lv - 1; FAR = fa; pic(o + (lv - 1) * nn, n, n, nl, qs, .85f, mask, pd, 1, scr, K);
  for (int k = lv - 2; k >= 0; k--) { qs /= fa; RING = k; float *C = get((long)m * m * 4), *R[3], *P[3]; int16_t *Q[3]; const float *a = o + (k + 1) * nn; for (int y = 0; y < m; y++) memcpy(C + (long)y * m, a + (long)(y + m2) * n + m2, m * 4);
    for (int b = 0; b < 3; b++) { P[b] = get((long)m2 * m2 * 4); for (int y = 0; y < m2; y++) for (int x = 0; x < m2; x++) P[b][y * m2 + x] = K[b][(y + m2 / 2) * m + x + m2 / 2]; R[b] = get((long)m * m * 4); Q[b] = get((long)m * m * 2); }
    if (wr) { char *z = SP; float *T = get(nn * 4), *L = get((long)m * m * 4); memcpy(T, o + k * nn, nn * 4); split(T, n, n, 0, L, R[0], R[1], R[2]); SP = z; }
    lvl(R, (const float **)P, m2, m2, m, m, qs, mask, pd, 0, 0, Q); join(o + k * nn, n, n, C, m, R[0], R[1], R[2], m, qs); for (int b = 0; b < 3; b++) K[b] = R[b]; }
  RING = 0; }
// ---- kinds of ground, cell by cell: each guessed from its neighbours and from the coarser picture round it. c: that picture (cw to a row, or 0), whose cell cx, cy lies under our first one
static inline uint32_t hx(uint32_t a) { a *= 0x9E3779B1u; a ^= a >> 15; a *= 0x85EBCA6Bu; return a >> 13; }
X(kinds) void kinds(uint8_t *a, int w, int h, const uint8_t *c, int cw, int ch, int cx, int cy, int nb, int tag) {
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { long i = (long)y * w + x; int W = x ? a[i - 1] : 0, N = y ? a[i - w] : 0, NW = x && y ? a[i - w - 1] : 0, NE = y && x + 1 < w ? a[i - w + 1] : N, WW = x > 1 ? a[i - 2] : W, NN = y > 1 ? a[i - 2 * w] : N, C = W, D = W, E = N, F = N;
    if (c) { int u = cx + (x >> 1), v = cy + (y >> 1); u = u >= cw ? cw - 1 : u; v = v >= ch ? ch - 1 : v; int du = u + (x & 1 ? 1 : -1), dv = v + (y & 1 ? 1 : -1); du = du < 0 ? 0 : du >= cw ? cw - 1 : du; dv = dv < 0 ? 0 : dv >= ch ? ch - 1 : dv; C = c[(long)v * cw + u]; D = c[(long)v * cw + du]; E = c[(long)dv * cw + u]; F = c[(long)dv * cw + du]; }
    int G[6] = {C, W, N, NE, D, E}, S[6], n = 0, v = wr ? a[i] : 0, r = -1; if (!c) G[0] = W, G[1] = N; for (int j = 0; j < 6; j++) { int k = 0; while (k < n && S[k] != G[j]) k++; if (k == n) S[n++] = G[j]; }
#define Q_(v) ((v) == s)
    for (int j = 0; j < n; j++) { int s = S[j], e1 = Q_(W) | Q_(N) << 1 | Q_(NW) << 2 | Q_(NE) << 3 | Q_(WW) << 4 | Q_(NN) << 5, e2 = Q_(C) | Q_(D) << 1 | Q_(E) << 2 | Q_(F) << 3 | (c ? 16 : 0); uint32_t t = tag * 64 + j, ps = (x & 1) + 2 * (y & 1);
      uint32_t K_[NI] = {hx(t * 4096 + e1 * 32 + e2), hx(0x10000000 + (t * 64 + e1) * 16 + s), hx(0x20000000 + ((t * 32 + e2) * 16 + s) * 4 + ps), hx(0x30000000 + ((t * 16 + W) * 16 + N) * 16 + s), hx(0x40000000 + ((t * 16 + C) * 16 + W) * 256 + N * 16 + s), hx(0x50000000 + (t * 16 + (e1 & 15)) * 16 + (e2 & 15)), hx(0x60000000 + ((t * 16 + D) * 16 + E) * 256 + C * 16 + s), hx(0x70000000 + t * 64 + n * 8 + j)};
      if (bitk(K_, 32 + (j > 3 ? 3 : j) * 4 + tag % 4, 40 + (e1 & 15), 900 + (e1 & 31), v == s)) { r = s; break; } }
    if (r < 0) { int z = 1; for (int b = nb; b--;) z = z * 2 + one(2300 + tag * 64 + z, v >> b & 1); r = z - (1 << nb); }
    a[i] = r; } }
// ---- single numbers and letters, for lines, houses and names. a: which field, b: what else is known about it
static uint8_t LK[4096]; static uint32_t w1, w2, w3, wd; X(calm) void calm(void) { memset(LK, 0, sizeof LK); w1 = w2 = w3 = wd = 0; }
// a whole number from nought up: how many bits it has, one by one, then the bits
X(un) int un(int a, int b, int v) { FIELD(a) uint32_t f = a & 4095, h = LK[f], e = v + 1, k = 0, z = 1; int bb = b & 0xffff;
  for (;; k++) { uint32_t K[NI] = {hx(f * 64 + k), hx(0x11000000 + (f * 32 + (h & 15)) * 32 + k), hx(0x22000000 + ((f * 65536 + bb) * 32 + k)), hx(0x33000000 + ((f * 256 + h) * 32 + k)), hx(0x44000000 + (((f * 65536 + bb) * 16 + (h & 15)) * 32 + k)), hx(0x55000000 + (bb * 32 + k)), hx(0x66000000 + ((f * 256 + (bb >> 4)) * 32 + k)), hx(0x77000000 + k)}; if (!bitk(K, 48 + (k > 7 ? 7 : k), 56 + (h & 7), 800 + (k > 15 ? 15 : k), wr ? e >> (k + 1) != 0 : 0)) break; }
  for (int j = k; j--;) { uint32_t p = k - j; int y = e >> j & 1; if (p < 5) { uint32_t K[NI] = {hx(0x81000000 + (f * 32 + k) * 32 + z), hx(0x82000000 + ((f * 65536 + bb) * 32 + k) * 32 + z), hx(0x83000000 + ((f * 16 + (h & 15)) * 32 + k) * 32 + z), hx(0x84000000 + k * 32 + z), hx(0x85000000 + (bb * 32 + k) * 32 + z), hx(0x86000000 + p * 32 + (z & 1)), hx(0x87000000 + ((f * 256 + (bb >> 4)) * 32 + k) * 32 + z), hx(0x88000000 + f)}; y = bitk(K, 56 + p, 48 + p, 820 + p, y); } else y = one(3000 + (p > 12 ? 12 : p), y); z = z * 2 + y; }
  LK[f] = (h << 4 | (k > 15 ? 15 : k)); return z - 1; }
// n bits that nothing foretells
X(rw) int rw(int n, int v) { FIELD(200) int z = 0; for (int j = n; j--;) z = z * 2 + code(32768, wr ? v >> j & 1 : 0); return z; }
X(sn) int sn(int a, int b, int v) { int m = un(a, b, v < 0 ? -v : v); if (!m) return 0; int s = one(3100 + (a & 255) * 2 + (b & 1), v < 0); return s ? -m : m; }
// a letter (0 to 255) told from the three before it, the word so far, and the field
X(ch) int ch(int f, int v) { FIELD(210 + f) uint32_t z = 1; for (int j = 7; j >= 0; j--) { uint32_t K[NI] = {hx(0x91000000 + z + f * 256), hx(0x92000000 + w1 * 256 + z), hx(0x93000000 + (w1 * 256 + w2) * 256 + z), hx(0xA4000000u + ((w1 * 256 + w2) * 256 + w3) * 97 + z * 0x10001u), hx(0x95000000 + wd * 0x2F0B4C47u + z), hx(0x96000000 + (w1 * 32 + f) * 256 + z), hx(0x97000000 + (w2 * 256 + w3) * 256 + z), hx(0x98000000 + (wd & 0xffff) * 0x3D4D51CBu + f * 256 + z)}; z = z * 2 + bitk(K, 60 + (j > 4), 8 + (w1 == 0 ? 0 : w1 < 48 ? 1 : w1 < 97 ? 2 : 3) , -1, v >> j & 1); } z &= 255; w3 = w2; w2 = w1; w1 = z; wd = z == 32 || z == 0 ? 0 : wd * 0x2F0B4C47u + z + 1; return z; }
// ---- the names of towns, tens of thousands of them: each letter told from those before it, from the word so far and from the country, in tables so large that few of them share a place
#ifndef TL
#define TL 8e-10f
#endif
#ifndef TM
#define TM 30
#endif
#define TN 21
static uint32_t *TT; static float tw[2][256 * 8] __attribute__((aligned(16))); static uint32_t th[8], tc; X(tx0) void tx0(uint32_t *t) { TT = t; for (long i = 0; i < 8L << TN; i++) t[i] = 0x80000000u; for (int i = 0; i < 2048; i++) tw[0][i] = tw[1][i] = .32f; tc = 0; for (int i = 0; i < 8; i++) th[i] = 0; }
X(tx) int tx(int land, int v) { uint32_t z = 1, w = tc; const uint32_t H[8] = {land * 0x1003u + 77, w & 255, w & 0xffff, w & 0xffffff, w * 0x2F0B4C47u + 5, th[0] * 0x9E3779B1u + 9, (w & 255) * 0x3D4D51CBu + land * 0x10007u + 11, th[1] * 0x85EBCA6Bu + 13};
  for (int j = 7; j >= 0; j--) { uint32_t *q[8]; int n = 0; for (int i = 0; i < 8; i++) { uint32_t a = (H[i] + i * 0x7F4A7C15u) * 0x9E3779B1u ^ z * 0x6C8E9CF5u; a ^= a >> 15; a *= 0x85EBCA6Bu; a ^= a >> 13; q[i] = TT + ((long)i << TN) + (a & ((1u << TN) - 1)); int c = *q[i] & 255; si[i] = c ? ST[*q[i] >> 20] * (c < 3 ? .7f : 1.f) : 0; if (c && i > 1) n++; }
    float *a = tw[0] + (j * 8 + n) * 8, *b = tw[1] + (z & 255) * 8; v4 e = *(v4 *)si * *(v4 *)a + *(v4 *)(si + 4) * *(v4 *)(a + 4), g = *(v4 *)si * *(v4 *)b + *(v4 *)(si + 4) * *(v4 *)(b + 4); float fa = (e[0] + e[1]) + (e[2] + e[3]), fb = (g[0] + g[1]) + (g[2] + g[3]), k = 170.f / 256; int ia = (int)(fa * k + 2048.5f), ib = (int)(fb * k + 2048.5f), ic = (int)((fa + fb) * k * .5f + 2048.5f); ia = ia < 0 ? 0 : ia > 4095 ? 4095 : ia; ib = ib < 0 ? 0 : ib > 4095 ? 4095 : ib; ic = ic < 0 ? 0 : ic > 4095 ? 4095 : ic;
    int y = code(SQ[ic], wr ? v >> j & 1 : 0); float ea = ((y << 16) - SQ[ia]) * TL, eb = ((y << 16) - SQ[ib]) * TL; v4 ka = {ea, ea, ea, ea}, kb = {eb, eb, eb, eb}; *(v4 *)a += ka * *(v4 *)si; *(v4 *)(a + 4) += ka * *(v4 *)(si + 4); *(v4 *)b += kb * *(v4 *)si; *(v4 *)(b + 4) += kb * *(v4 *)(si + 4); for (int i = 0; i < 8; i++) up(q[i], y, TM); z = z * 2 + y; }
  z &= 255; tc = tc << 8 | z; th[1] = th[1] * 0x2F0B4C47u + z + 1; if (!z) tc = 0, th[1] = 0; th[0] = z < 48 ? 0 : th[0] * 0x2F0B4C47u + z + 1; return z; }
#ifdef __wasm__
extern unsigned char __heap_base; X(heap) int heap(void) { return (int)&__heap_base; }
#endif
#ifndef __wasm__
// halves of a transform, for pictures too large to hold whole: rows (w to a row) into coarse and fine halves; columns likewise
void rows2(float *O, long w, long h, int per, float *L, float *H) { long lw = (w + 1) / 2, hw = w / 2; for (long y = 0; y < h; y++) { float *o = O + y * w; dolift(o, w, per); for (long x = 0; x < w; x++) if (x & 1) H[y * hw + (x >> 1)] = o[x]; else L[y * lw + (x >> 1)] = o[x]; } }
void cols2(float *O, long w, long h, float *L, float *H) { const float c4[4] = {-1.586134342f, -.05298011854f, .8829110762f, .4435068522f}; long e = h - 1; for (int k = 0; k < 4; k++) for (long i = 1 - (k & 1); i < h; i += 2) ROW(i, c4[k], i ? i - 1 : 1, i < e ? i + 1 : e - 1)
  for (long y = 0; y < h; y++) { float k = y & 1 ? K9 : 1 / K9, *o = O + y * w, *d = (y & 1 ? H : L) + (y >> 1) * w; for (long x = 0; x < w; x++) d[x] = o[x] * k; } }
#endif

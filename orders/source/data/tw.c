// gcc -O3 -march=native -ffast-math tw.c -o /tmp/tw -lm ; /tmp/tw in.f4 W H levels step gamma : cost and error of a wavelet + context-mixing coder
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
static double cost;
// ---- binary decisions predicted by several small contexts, mixed
#define TB 22
static uint16_t *PT; static float ST[4096]; static float WT[4096][8];
static void init() { PT = malloc(2 << TB); for (int i = 0; i < 1 << TB; i++) PT[i] = 32768; for (int i = 0; i < 4096; i++) ST[i] = log((i + .5) / (4095.5 - i)); for (int i = 0; i < 4096; i++) for (int j = 0; j < 8; j++) WT[i][j] = .3; }
static void code(int bit, uint32_t *cx, int n, int ws) {
  float t = 0, s[8]; uint32_t h[8]; for (int i = 0; i < n; i++) { h[i] = (cx[i] * 0x9E3779B1u + i * 0x7F4A7C15u); h[i] = (h[i] ^ h[i] >> 15) * 0x85EBCA6Bu >> (32 - TB); s[i] = ST[PT[h[i]] >> 4]; t += WT[ws][i] * s[i]; }
  float p = 1 / (1 + expf(-t)); if (p < 1 / 4096.) p = 1 / 4096.; if (p > 4095 / 4096.) p = 4095 / 4096.; cost -= log2f(bit ? p : 1 - p); float e = (bit - p) * .015f;
  for (int i = 0; i < n; i++) { WT[ws][i] += e * s[i]; PT[h[i]] += ((bit ? 65535 : 0) - PT[h[i]]) / 24; }
}
static int W, H; static float *A; 
static void f97(float *x, int n, int st, float *b) { // forward 9/7 lifting on n samples
  static const float a = -1.586134342f, be = -.05298011854f, g = .8829110762f, d = .4435068522f, K = 1.149604398f; for (int i = 0; i < n; i++) b[i] = x[i * st];
  #define L(c, s) for (int i = s; i < n; i += 2) { float l = b[i ? i - 1 : 1], r = b[i + 1 < n ? i + 1 : n - 2]; b[i] += c * (l + r); }
  L(a, 1) L(be, 0) L(g, 1) L(d, 0) int h = (n + 1) / 2; for (int i = 0; i < n; i++) x[(i & 1 ? h + i / 2 : i / 2) * st] = b[i] * (i & 1 ? K : 1 / K);
}
static void i97(float *x, int n, int st, float *b) {
  static const float a = -1.586134342f, be = -.05298011854f, g = .8829110762f, d = .4435068522f, K = 1.149604398f; int h = (n + 1) / 2; for (int i = 0; i < n; i++) b[i] = x[(i & 1 ? h + i / 2 : i / 2) * st] * (i & 1 ? 1 / K : K);
  L(-d, 0) L(-g, 1) L(-be, 0) L(-a, 1) for (int i = 0; i < n; i++) x[i * st] = b[i];
}
int main(int ac, char **av) {
  W = atoi(av[2]); H = atoi(av[3]); int lv = atoi(av[4]); float step = atof(av[5]), gam = atof(av[6]); A = malloc(4 * W * H); FILE *f = fopen(av[1], "rb"); if (fread(A, 4, W * H, f) != W * H) return 1; fclose(f); float *O = malloc(4 * W * H); memcpy(O, A, 4 * W * H); init();
  float *b = malloc(4 * (W > H ? W : H)); int w = W, h = H; int ws[12], hs[12]; for (int l = 0; l < lv; l++) { ws[l] = w; hs[l] = h; for (int y = 0; y < h; y++) f97(A + y * W, w, 1, b); for (int x = 0; x < w; x++) f97(A + x, h, W, b); w = (w + 1) / 2; h = (h + 1) / 2; }
  int *Q = calloc(W * H, 4); double tot0 = 0;
  // the smallest picture: plain differences
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { float q = step * .5; int v = lrintf(A[y * W + x] / q); Q[y * W + x] = v; A[y * W + x] = v * q; int p = x ? Q[y * W + x - 1] : y ? Q[(y - 1) * W] : 0; cost += 2 * log2(fabs((float)v - p) + 1) + 1; }
  printf("base %dx%d %.0f B\n", w, h, cost / 8);
  for (int l = lv - 1; l >= 0; l--) { double c0 = cost; int w0 = ws[l], h0 = hs[l], lw = (w0 + 1) / 2, lh = (h0 + 1) / 2; float q = step * powf(gam, l); long nz = 0;
    for (int bd = 0; bd < 3; bd++) { int x0 = bd != 1 ? lw : 0, y0 = bd ? lh : 0, x1 = bd != 1 ? w0 : lw, y1 = bd ? h0 : lh, bw = x1 - x0; float qq = bd == 2 ? q * 1.3 : q;
      for (int y = y0; y < y1; y++) for (int x = x0; x < x1; x++) {
        float c = A[y * W + x]; int s = c < 0, m = (fabsf(c) / qq + .38f); 
        #define AB(X, Y) ((X) < x0 || (Y) < y0 || (X) >= x1 ? 0 : abs(Q[(Y) * W + (X)]))
        int n1 = AB(x - 1, y), n2 = AB(x, y - 1), n3 = AB(x - 1, y - 1), n4 = AB(x + 1, y - 1), n5 = AB(x - 2, y), n6 = AB(x, y - 2), px = 0, pn = 0, co = 0;
        if (l < lv - 1) { int X = (x - x0) / 2 + (bd != 1 ? (lw + 1) / 2 : 0), Y = (y - y0) / 2 + (bd ? (lh + 1) / 2 : 0); if (X < lw && Y < lh) { px = abs(Q[Y * W + X]); pn = px * 2 + (X + 1 < lw ? abs(Q[Y * W + X + 1]) : 0) + (Y + 1 < lh ? abs(Q[(Y + 1) * W + X]) : 0) + (X ? abs(Q[Y * W + X - 1]) : 0) + (Y ? abs(Q[(Y - 1) * W + X]) : 0); } }
        if (bd == 1) { int X = x + lw, Y = y - lh; if (X < w0 && Y < h0) co = abs(Q[Y * W + X]); } if (bd == 2) { int X = x, Y = y - lh; co = abs(Q[Y * W + X]); X = x - lw; Y = y; co += abs(Q[Y * W + X]); }
        #define MN(a, b) ((a) < (b) ? (a) : (b))
        int sm = 2 * (n1 + n2) + n3 + n4 + n5 + n6, sq = sm < 6 ? sm : sm < 12 ? 6 + (sm - 6) / 2 : sm < 40 ? 9 + (sm - 12) / 7 : 13 + MN(6, (sm - 40) / 40), pq = pn < 4 ? pn : pn < 16 ? 4 + (pn - 4) / 4 : 7 + MN(5, (pn - 16) / 16), L3 = l < 3 ? l : 3;
        #define CX(k) uint32_t cx[6] = {k << 24 | L3 << 20 | bd << 18 | sq << 8 | MN(co, 3), k << 24 | 1 << 22 | pq << 12 | bd << 10 | sq, k << 24 | 2 << 22 | MN(n1, 7) << 12 | MN(n2, 7) << 8 | MN(px, 7) << 4 | bd, k << 24 | 3 << 22 | MN(n1 + n5, 15) << 12 | MN(n2 + n6, 15) << 6 | MN(n3 + n4, 15), k << 24 | 5 << 20 | MN(co, 15) << 8 | MN(px, 15) << 4 | L3, k << 24 | 7 << 20 | MN(sm + pn + 2 * co, 63) << 4 | bd}
        { CX(0); code(m > 0, cx, 6, bd * 4 + L3); }
        if (m) { nz++; int k = 1; for (; k < 14; k++) { CX(k); code(m > k, cx, 6, 16 + MN(k, 6)); if (m == k) break; } if (m >= 14) cost += 2 * log2(m - 12); cost += 1; }
        Q[y * W + x] = s ? -m : m; A[y * W + x] = m ? (s ? -1 : 1) * (m - (m == 1 ? .06f : .02f)) * qq : 0;
      } }
    printf("level %d %dx%d step %.2f nz %.3f %.0f B\n", l, w0, h0, q, nz / (.75 * w0 * h0), (cost - c0) / 8); }
  for (int l = lv - 1; l >= 0; l--) { for (int x = 0; x < ws[l]; x++) i97(A + x, hs[l], W, b); for (int y = 0; y < hs[l]; y++) i97(A + y * W, ws[l], 1, b); }
  double e2 = 0, mx = 0; for (int i = 0; i < W * H; i++) { double e = A[i] - O[i]; e2 += e * e; if (fabs(e) > mx) mx = fabs(e); } printf("total %.0f B  %.3f bit/sample  rmse %.2f m max %.1f\n", cost / 8, cost / W / H, sqrt(e2 / W / H), mx);
  if (ac > 7) { f = fopen(av[7], "wb"); fwrite(A, 4, W * H, f); fclose(f); }
}

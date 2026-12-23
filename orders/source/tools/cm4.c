// gcc -O3 -march=native -ffast-math tools/cm4.c -o /tmp/cm4 -lm
// /tmp/cm4 file secs maxk seed lr w0 r0 r1 G Q ctx... : the packer's model as the page runs it; contexts are 2 * (which of the last bytes) + 1 if the word so far counts
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
#include <time.h>
#define MAXK 26
#ifndef SZ
#define SZ 1000000
#endif
typedef struct { int K, ctx[MAXK]; double lr, w0, r0, r1; long G, Q; } P;
static uint8_t *T; static int N; static double LT[4097], *CB; static float *pr; static long *W1;
static long WG = 0;
static void words(P *p) { if (WG == p->G) return; WG = p->G; long w = 0; for (int i = 0; i < N; i++) { W1[i] = w; int c = T[i]; int a = (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') || c == '_' || c == '$'; w = a ? (w * p->G + c + 1) % 1000000000 : 0; } }
static double run(P *p, int rec) {
  int K = p->K; long base[MAXK]; int h[MAXK]; double s[MAXK], cost = 0, tot = 0; for (long i = 0; i < (long)K * SZ; i++) pr[i] = .5f; words(p);
  static double W[256][MAXK]; for (int a = 0; a < 256; a++) for (int k = 0; k < K; k++) W[a][k] = p->w0; float r0 = 1 / p->r0, r1 = 1 / p->r1;
  for (int i = 0; i < N; i++) {
    cost = 0; for (int k = 0; k < K; k++) { int c = p->ctx[k]; long a = c & 1 ? W1[i] : 0; for (int j = 1; c >>= 1; j++) if (c & 1) a = (a * p->G + (i >= j ? T[i - j] : 0) + 1) % 1000000000; base[k] = a % SZ; }
    int c = 1;
    for (int bi = 7; bi >= 0; bi--) {
      double t = 0, *w = W[c]; int cq = c * p->Q % SZ; for (int k = 0; k < K; k++) { int q = base[k] + cq; if (q >= SZ) q -= SZ; q += k * SZ; h[k] = q; s[k] = LT[(int)(pr[q] * 4096)]; t += w[k] * s[k]; }
      double y = 1 / (1 + exp(-t)); int b = T[i] >> bi & 1; double yy = y < 1 / 65536. ? 1 / 65536. : y > 65535 / 65536. ? 65535 / 65536. : y; cost -= log2(b ? yy : 1 - yy); double e = (b - y) * p->lr;
      for (int k = 0; k < K; k++) { w[k] += e * s[k]; int q = h[k]; pr[q] += (b - pr[q]) * (pr[q] == .5f ? r0 : r1); }
      c = c * 2 + b;
    }
    tot += cost; if (rec) CB[i] = cost;
  }
  return tot / 8;
}
static void show(P *p, double c) { printf("%.0f  %.5f %.3f %.2f %.2f %ld %ld ", c, p->lr, p->w0, p->r0, p->r1, p->G, p->Q); for (int i = 0; i < p->K; i++) printf(" %d", p->ctx[i]); puts(""); fflush(stdout); }
static int rc() { return rand() % 6 ? 2 * (rand() % (rand() % 2 ? 64 : 256)) : 1 + 2 * (rand() % 3 ? 0 : rand() % 8); }
int main(int ac, char **av) {
  FILE *f = fopen(av[1], "rb"); fseek(f, 0, 2); N = ftell(f); rewind(f); T = malloc(N); if (!fread(T, 1, N, f)) return 1; double secs = atof(av[2]); int maxk = atoi(av[3]); srand(atoi(av[4]));
  pr = malloc(4L * MAXK * SZ); W1 = malloc(8 * (N + 1)); CB = malloc(8 * N); for (int i = 0; i <= 4096; i++) LT[i] = round(log((i + .5) / (4096.5 - i)) * 1024) / 1024;
  P b = { .lr = atof(av[5]), .w0 = atof(av[6]), .r0 = atof(av[7]), .r1 = atof(av[8]), .G = atol(av[9]), .Q = atol(av[10]) }; for (int i = 11; i < ac; i++) b.ctx[b.K++] = atoi(av[i]);
  double bc = run(&b, 0); P v; if (secs > 1) printf("start %.0f\n", bc);
  clock_t t0 = clock();
  while ((clock() - t0) / (double)CLOCKS_PER_SEC < secs) {
    v = b; int r = rand() % 13;
    if (r < 6) { int i = rand() % v.K; if (rand() % 3) v.ctx[i] = rc(); else v.ctx[i] ^= 2 << rand() % 7; } else if (r == 6) { if (v.K < maxk) v.ctx[v.K++] = rc(); else { int i = rand() % v.K; v.ctx[i] = v.ctx[--v.K]; v.ctx[v.K++] = rc(); } }
    else if (r == 7) v.lr *= exp((rand() % 100 - 50) / 150.); else if (r == 8) v.w0 *= exp((rand() % 100 - 50) / 200.); else if (r == 9) v.r1 = 1.8 + (rand() % 200) / 100.; else if (r == 10) v.r0 = 1.01 + (rand() % 100) / 200.; else if (r == 11) { if (rand() % 2) v.G = 200 + rand() % 9800; else v.Q = 200 + rand() % 9800; } else { int i = rand() % v.K; if (v.K > 8) v.ctx[i] = v.ctx[--v.K]; }
    double c = run(&v, 0); if (c + v.K * 2.2 < bc + b.K * 2.2) { b = v; bc = c; }
  }
  show(&b, bc); run(&b, 1); char nm[500]; sprintf(nm, "%s.cost", av[1]); f = fopen(nm, "wb"); for (int i = 0; i < N; i++) { float q = CB[i]; fwrite(&q, 4, 1, f); } fclose(f);
}

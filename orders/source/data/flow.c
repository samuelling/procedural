// flow.c: priority-flood with a tiny slope, D8 directions, drained area. in: h.f4 W H ; out: dir.i1 area.f4 fill.f4
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
typedef struct { float h; int i; } Q; static Q *q; static int n; 
static void push(float h, int i) { int k = n++; while (k && q[(k - 1) / 2].h > h) q[k] = q[(k - 1) / 2], k = (k - 1) / 2; q[k].h = h; q[k].i = i; }
static Q pop() { Q r = q[0], l = q[--n]; int k = 0; for (;;) { int c = 2 * k + 1; if (c >= n) break; if (c + 1 < n && q[c + 1].h < q[c].h) c++; if (q[c].h >= l.h) break; q[k] = q[c]; k = c; } q[k] = l; return r; }
int main(int ac, char **av) { int W = atoi(av[2]), H = atoi(av[3]), N = W * H; float *h = malloc(4 * N), *A = malloc(4 * N); int8_t *d = malloc(N); uint8_t *s = calloc(N, 1); int *ord = malloc(4 * N), m = 0; q = malloc(sizeof(Q) * (N + 9)); FILE *f = fopen(av[1], "rb"); if (!fread(h, 4, N, f)) return 1; fclose(f);
  static const int dx[8] = {1, 1, 0, -1, -1, -1, 0, 1}, dy[8] = {0, 1, 1, 1, 0, -1, -1, -1};
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) if (!x || !y || x == W - 1 || y == H - 1) { int i = y * W + x; s[i] = 1; d[i] = -1; push(h[i], i); }
  while (n) { Q c = pop(); int i = c.i, x = i % W, y = i / W; ord[m++] = i; for (int k = 0; k < 8; k++) { int X = x + dx[k], Y = y + dy[k]; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; int j = Y * W + X; if (s[j]) continue; s[j] = 1; d[j] = (k + 4) & 7; if (h[j] <= h[i]) h[j] = h[i] + 1e-4f; push(h[j], j); } }
  // steepest descent where the ground itself falls
  for (int y = 1; y < H - 1; y++) for (int x = 1; x < W - 1; x++) { int i = y * W + x; float b = 0; for (int k = 0; k < 8; k++) { int j = (y + dy[k]) * W + x + dx[k]; float g = (h[i] - h[j]) / (k & 1 ? 1.41421f : 1); if (g > b) b = g, d[i] = k; } }
  for (int i = 0; i < N; i++) A[i] = 1; for (int k = m - 1; k >= 0; k--) { int i = ord[k]; if (d[i] < 0) continue; A[i + dy[d[i]] * W + dx[d[i]]] += A[i]; }
  f = fopen("dir.i1", "wb"); fwrite(d, 1, N, f); fclose(f); f = fopen("area.f4", "wb"); fwrite(A, 4, N, f); fclose(f); f = fopen("fill.f4", "wb"); fwrite(h, 4, N, f); fclose(f); }

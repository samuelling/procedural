// The thin layer over WebGL2: programs whose uniforms set themselves by name, textures, targets.
export const cv = document.createElement('canvas');
export const g = cv.getContext('webgl2', DEV ? { antialias: false, alpha: false, preserveDrawingBuffer: true } : { antialias: false, alpha: false, powerPreference: 'high-performance' });
console.log('HASH');
g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float');
const aniso = g.getExtension('EXT_texture_filter_anisotropic');
g.getExtension('WEBGL_provoking_vertex')?.provokingVertexWEBGL(36429);      // (Apple's cards ask for the first corner; else the browser rewrites every list of triangles, each time it is drawn)
// What this device is given (pick): 2 Full, unless its owner chose otherwise, 0 Automatic, 1 Light. Where one touches there is less memory: one hand to unpack with, one place kept (lite), and outside Full
// smaller pictures (phone: 0, 1, 2). `on` stands in the tab while a page is looked at; if it still stands when the page begins, the browser had put it out (outs: how often in a row): then Full becomes Automatic for good, and Automatic gets the smallest pictures
export const safe = (f) => { try { return f(); } catch { } }, rec = safe(() => JSON.parse(sessionStorage.trip)), lite = matchMedia('(pointer:coarse)').matches || DEV && !!localStorage.phone, outs = safe(() => +sessionStorage.on) || 0;
export let pick = safe(() => (localStorage.detail21 ?? (+localStorage.detail20 || 2)) | 0) ?? 2; const less = lite && outs && pick > 1; if (less) pick = 0, safe(() => localStorage.detail21 = 0);
export const phone = Math.min(2, [+lite, 2, 0][pick] + outs - less);
export const G = String.raw;
export const U = {};                                       // the present value of every uniform, by name
export const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler2DArrayShadow;${TIER > 3 ? `
#define pow(a,b) pow(max(a,0.),b)
#define sqrt(a) sqrt(max(a,0.))
#define acos(a) acos(clamp(a,-1.,1.))
#define asin(a) asin(clamp(a,-1.,1.))
` : ''}`;
export const lib = ['', ''];                               // text put before every vertex and fragment shader
export const prog = (v, f) => {
  const p = g.createProgram(); if (DEV) p.s = [];
  [v || G`void main(){gl_Position=vec4(gl_VertexID%2*4-1,gl_VertexID/2*4-1,0,1);}`, f].map((t, i) => { const h = g.createShader(35633 - i); g.shaderSource(h, HEAD + lib[i] + t); g.compileShader(h); g.attachShader(p, h); if (DEV) p.s.push(h); });
  g.linkProgram(p); if (DEV) (self.PG ||= []).push(p); return p;
};
export const use = (p) => {
  if (DEV && self.ALT && p.alt) p = p.alt;
  if (DEV && !p.u) { for (const h of p.s) if (!g.getShaderParameter(h, 35713)) { const L = g.getShaderInfoLog(h), n = +(L.match(/0:(\d+)/) || [])[1]; throw new Error(L + '\n' + g.getShaderSource(h).split('\n').slice(Math.max(0, n - 3), n + 2).join('\n')); } if (!g.getProgramParameter(p, 35714)) throw new Error(g.getProgramInfoLog(p)); }
  if (!p.u) { p.u = []; for (let i = 0, a; i < g.getProgramParameter(p, 35718); i++) a = g.getActiveUniform(p, i), p.u.push([g.getUniformLocation(p, a.name), a.type, a.name.replace('[0]', '')]); }
  g.useProgram(p); let n = 0;
  for (const [l, t, k] of p.u) {
    const v = U[k]; if (DEV && v === undefined) throw new Error('uniform ' + k + ' has no value'); if (DEV && t > 35663 && t < 35667 && (v.length || 1) % (t - 35662)) console.error('uniform ' + k + ' has ' + v.length + ' numbers');
    t > 35677 ? (g.activeTexture(33984 + n), g.bindTexture(v.t, v.x), g.uniform1i(l, n++)) : t > 35670 ? TIER > 3 ? g['uniformMatrix' + (t - 35672) + 'fv'](l, 0, v) : g.uniformMatrix4fv(l, 0, v) : g['uniform' + (t < 35660 ? 1 : t - 35662) + 'fv'](l, v.length ? v : [v]);
  }
};
// tex(width, height, sized format, layers (0: a plain 2D texture), mip levels, 1: clamp, 1: nearest)
export const tex = (w, h, f, L = 0, mips = 1, clamp = 0, near = 0) => {
  const t = L ? 35866 : 3553, x = g.createTexture(); g.bindTexture(t, x);
  L ? g.texStorage3D(t, mips, f, w, h, L) : g.texStorage2D(t, mips, f, w, h);
  g.texParameteri(t, 10241, near ? 9728 : mips > 1 ? 9987 : 9729); g.texParameteri(t, 10240, near ? 9728 : 9729);
  if (clamp) g.texParameteri(t, 10242, 33071), g.texParameteri(t, 10243, 33071);
  if (mips > 1 && aniso && !clamp) g.texParameteri(t, 34046, 8);
  return { x, t, w, h };
};
export const fbo = (cols, depth, layer = 0) => {
  const f = g.createFramebuffer(); g.bindFramebuffer(36160, f);
  const at = (a, t) => t.t === 3553 ? g.framebufferTexture2D(36160, a, 3553, t.x, 0) : g.framebufferTextureLayer(36160, a, t.x, 0, layer.length ? layer[a - 36064] : layer);
  cols.map((t, i) => at(36064 + i, t)); depth && at(36096, depth);
  g.drawBuffers(cols.map((_, i) => 36064 + i));
  if (DEV) { const s = g.checkFramebufferStatus(36160); if (s !== 36053) throw new Error('framebuffer ' + s); }
  const t = cols[0] || depth; return { f, w: t.w, h: t.h };
};
export const to = (f, w, h) => { g.bindFramebuffer(36160, f ? f.f : null); g.viewport(0, 0, f ? f.w : w, f ? f.h : h); };
export const quad = (p) => { use(p); g.bindVertexArray(null); g.drawArrays(4, 0, 3); };
export const mips = (t) => { g.bindTexture(t.t, t.x); g.generateMipmap(t.t); };

// (for the workshop) other words in every program that has them, without starting anew: HOT('old', 'new')
if (DEV) self.HOT = (a, b) => { let n = 0; for (const p of self.PG) { let c = 0; for (const h of p.s) { const t = g.getShaderSource(h); if (t.includes(a)) { g.shaderSource(h, t.replaceAll(a, () => b)); g.compileShader(h); if (!g.getShaderParameter(h, 35713)) throw Error(g.getShaderInfoLog(h)); c = 1; } } if (c) { g.linkProgram(p); p.u = 0; n++; } } return n; };

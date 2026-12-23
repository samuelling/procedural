// The same thin layer over WebGL2 as in the worlds (engine/gl.js), for a page: one hidden canvas draws for every picture
// here, and each picture is copied onto its own sheet of the page.
export const cv = document.createElement('canvas');
export const g = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
if (g) g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float');
const aniso = g && g.getExtension('EXT_texture_filter_anisotropic');
export const G = String.raw, U = {}, lib = ['', ''];
export const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;`;
const plain = (t) => t.replace(/\$/g, 'u_');              // the worlds' names begin with $; a shader may not have that
export const prog = (v, f) => {
  if (!g) return null; const p = g.createProgram(); p.s = [];
  [v || G`void main(){gl_Position=vec4(gl_VertexID%2*4-1,gl_VertexID/2*4-1,0,1);}`, f].map((t, i) => { const h = g.createShader(35633 - i); g.shaderSource(h, HEAD + plain(lib[i] + t)); g.compileShader(h); g.attachShader(p, h); p.s.push(h); });
  g.linkProgram(p); return p;
};
export const use = (p) => {
  if (!p.u) {
    for (const h of p.s) if (!g.getShaderParameter(h, 35713)) throw new Error(g.getShaderInfoLog(h));
    p.u = []; for (let i = 0, a; i < g.getProgramParameter(p, 35718); i++) a = g.getActiveUniform(p, i), p.u.push([g.getUniformLocation(p, a.name), a.type, a.name.replace('[0]', '').replace(/^u_/, '$')]);
  }
  g.useProgram(p); let n = 0;
  for (const [l, t, k] of p.u) {
    const v = U[k]; if (v === undefined) throw new Error('uniform ' + k + ' has no value');
    t > 35677 ? (g.activeTexture(33984 + n), g.bindTexture(v.t, v.x), g.uniform1i(l, n++)) : t > 35670 ? g.uniformMatrix4fv(l, 0, v) : g['uniform' + (t < 35660 ? 1 : t - 35662) + 'fv'](l, v.length ? v : [v]);
  }
};
export const tex = (w, h, f, L = 0, mips = 1, clamp = 0, near = 0) => {
  const t = L ? 35866 : 3553, x = g.createTexture(); g.activeTexture(33984); g.bindTexture(t, x);
  L ? g.texStorage3D(t, mips, f, w, h, L) : g.texStorage2D(t, mips, f, w, h);
  g.texParameteri(t, 10241, near ? 9728 : mips > 1 ? 9987 : 9729); g.texParameteri(t, 10240, near ? 9728 : 9729);
  if (clamp) g.texParameteri(t, 10242, 33071), g.texParameteri(t, 10243, 33071);
  if (mips > 1 && aniso && !clamp) g.texParameteri(t, 34046, 8);
  return { x, t, w, h };
};
export const fbo = (cols, depth, layer = 0) => {
  const f = g.createFramebuffer(); g.bindFramebuffer(36160, f);
  cols.map((t, i) => t.t === 3553 ? g.framebufferTexture2D(36160, 36064 + i, 3553, t.x, 0) : g.framebufferTextureLayer(36160, 36064 + i, t.x, 0, layer));
  g.drawBuffers(cols.map((_, i) => 36064 + i)); return { f, w: cols[0].w, h: cols[0].h };
};
export const to = (f, w, h) => { g.bindFramebuffer(36160, f ? f.f : null); g.viewport(0, 0, f ? f.w : w, f ? f.h : h); };
export const quad = (p) => { use(p); g.bindVertexArray(null); g.drawArrays(4, 0, 3); };
export const mips = (t) => { g.activeTexture(33984); g.bindTexture(t.t, t.x); g.generateMipmap(t.t); };
// draw(w, h) into the hidden canvas, then put the picture on a sheet of the page
export const shot = (sheet, draw) => {
  const w = sheet.width, h = sheet.height; if (cv.width < w) cv.width = w; if (cv.height < h) cv.height = h;
  g.bindFramebuffer(36160, null); g.viewport(0, 0, w, h); g.scissor(0, 0, w, h); g.enable(3089); g.clearColor(0, 0, 0, 0); g.clear(16640); draw(w, h); g.disable(3089);
  const c = sheet.getContext('2d'); c.clearRect(0, 0, w, h); c.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
};

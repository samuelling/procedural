// node tools/cmpack.mjs script.js out.html lr w0 r0 r1 G Q ctx... : the page is a small decoder followed by the coded script.
// Every bit of the script is predicted by many contexts of the bytes before it, mixed by weights that learn as they go.
import fs from 'fs'; import { execFileSync } from 'child_process';
const AR = process.argv.slice(2), di = AR.indexOf('--data'), DATA = di < 0 ? null : fs.readFileSync(AR.splice(di, 2)[1]); const [src, out, lr, w0, r0, r1, G, Q, ...cs] = AR, T = fs.readFileSync(src), n = T.length, C = cs.map(Number), K = C.length;
if (T.some((c) => c > 127)) throw 'the script must be plain ASCII';
function encode() {
  const P = new Float32Array(K * 1e6).fill(.5), W = [], J = [], S = [], h = [], bits = []; let w = 0, cost = 0;
  for (let i = 0; i < n; i++) {
    C.map((m, k) => { let a = m % 2 * w, j = i; for (; m >>= 1;) j--, m & 1 && (a = (a * G - ~T[j]) % 1e9); h[k] = a; });
    let c = 1, y; for (let bi = 7; bi >= 0; bi--) {
      let t = 0; for (let k = 0; k < K; k++) t += (W[c * K + k] ??= +w0) * (S[k] = Math.round(1e3 * Math.log((y = P[J[k] = (h[k] + c * Q) % 1e6 + k * 1e6] * 4096 | 0, (y + .5) / (4096.5 - y)))) / 1e3);
      const e = 65536 / (1 + Math.exp(-t)) | 0 || 1; y = T[i] >> bi & 1; bits.push(e, y); cost -= Math.log2(y ? e / 65536 : 1 - e / 65536);
      for (let k = K; k--;) W[c * K + k] += (y - e / 65536) * lr * S[k], P[J[k]] += (y - P[J[k]]) / (P[J[k]] === .5 ? r0 : r1);
      c = c * 2 + y;
    }
    w = /[\w$]/.test(String.fromCharCode(T[i])) ? (w * G - ~T[i]) % 1e9 : 0;
  }
  return { bits, cost: cost / 8 };
}
// range coder: the decoder keeps code and range as whole numbers below 2^53 and reads a byte whenever the range falls under 2^40
function range(bits) {
  let r = 1, low = 0n, digits = 0;
  for (let i = 0; i < bits.length; i += 2) { while (r < 2 ** 40) r *= 256, low <<= 8n, digits++; const v = Math.floor(r / 65536) * bits[i]; if (bits[i + 1]) r = v; else low += BigInt(v), r -= v; }
  let x = low + BigInt(r) - 1n, k = 0n; for (;;) { const m = (x >> (k + 8n)) << (k + 8n); if (m < low) break; x = m; k += 8n; }
  const b = Buffer.from(x.toString(16).padStart(digits * 2, '0'), 'hex'); let e = b.length; while (e && b[e - 1] === 0) e--; return b.subarray(0, e);
}
let { bits, cost } = encode(), body = range(bits); const CL = body.length; if (DATA) body = Buffer.concat([body, DATA]); const Z = (x) => String(+x).replace(/^0\./, '.');
// every variable is the decoder's own (let), and the script runs as a function: as globals, or inside eval, both run ten times slower
const dec = (off) => `let a,c,e,j,k,t,v,y,K=${K},P=new Float32Array(1e6*K).fill(.5),W=[],J=[],S=[],h=[],o=[],s='',x=0,w=0,i=0,r=1,p=${off};for(;i<${n};w=/[\\w$]/.test(t=String.fromCharCode(o[i++]=c&=255))?(w*${G}-~c)%1e9:0,s+=t){[${C}].map((m,k)=>{for(a=m%2*w,j=i;m>>=1;)j--,m&1&&(a=(a*${G}-~o[j])%1e9);h[k]=a});for(c=1;c<256;c+=c+y){for(t=k=0;k<K;k++)y=P[J[k]=(h[k]+c*${Q})%1e6+k*1e6]*4096|0,t+=(W[c*K+k]??=${Z(w0)})*(S[k]=Math.round(1e3*Math.log((y+.5)/(4096.5-y)))/1e3);for(e=65536/(1+Math.exp(-t))|0||1;r<2**40;r*=256)x=x*256+~~d[p++];v=Math.floor(r/65536)*e;y=x<v?(r=v,1):(x-=v,r-=v,0);for(;k--;)W[c*K+k]+=(y-e/65536)*${Z(lr)}*S[k],P[J[k]]+=(y-P[J[k]])/(P[J[k]]==.5?${Z(r0)}:${Z(r1)})}}`;
// plain: the decoder as text
const plain = (off) => `<body hidden onload="fetch\`\`.then(r=>r.bytes()).then(d=>{${dec(off)}eval(s)})">`;
let off = plain(600).length; off = plain(off).length; const A = Buffer.concat([Buffer.from(plain(off)), body]);
// zipped: the page is a gzip stream whose first part is the decoder and whose rest is the code, kept as it is
const TAIL = (o) => (DATA ? `D8=d;O8=${o + CL};` : '') + 'Function(s)()'; let D = dec(600) + TAIL(600); D = dec(D.length) + TAIL(D.length); D = dec(D.length) + TAIL(D.length); const t = out + '.tmp'; fs.writeFileSync(t + '.js', D); fs.writeFileSync(t + '.bin', body);
fs.writeFileSync(out + '.code', String(CL)); console.log('ideal', cost.toFixed(0), 'code', CL, 'data', DATA ? DATA.length : 0, 'plain page', A.length, execFileSync('python3', ['tools/gzcm.py', t + '.js', t + '.bin', out]).toString().trim()); fs.unlinkSync(t + '.js'); fs.unlinkSync(t + '.bin');

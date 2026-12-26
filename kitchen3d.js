// A small 3D engine for food: builds shapes, then lights and draws them with WebGL.
// dishes.js uses it to put meals together.
'use strict';

const Kitchen3D = (() => {

/* ---------- little helpers ---------- */

const TAU = Math.PI * 2;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const wobble = (x, y, z, s) => (Math.sin(x * 3.1 + s) + Math.sin(y * 3.7 + s * 1.7) + Math.sin(z * 3.3 + s * 2.3) + Math.sin((x + z) * 5.3 + s * 3.1) * 0.6 + Math.sin((y - x) * 6.1 + s) * 0.4) / 4;
const dice = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const circle = (n = 40, r = 1) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r]);
const soften = (pts, times = 2) => { // rounds off the corners of an outline
  for (let k = 0; k < times; k++) pts = pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length]; return [[p[0] * .75 + q[0] * .25, p[1] * .75 + q[1] * .25], [p[0] * .25 + q[0] * .75, p[1] * .25 + q[1] * .75]]; });
  return pts;
};
const rect = (w, d, round = 2) => soften([[-w, -d], [0, -d], [w, -d], [w, 0], [w, d], [0, d], [-w, d], [-w, 0]], round);

// How surfaces behave: [roughness, bumpiness, patchiness]
const MAT = { china: [.18, 0, 0], food: [.55, .5, .25], wet: [.22, .35, .2], dry: [.85, .8, .35], bready: [.9, 1, .3], crisp: [.6, 1, .6], leaf: [.45, .4, .3], metal: [.35, .05, .1], wood: [.7, .3, .5], smooth: [.4, .1, .1] };

/* ---------- shapes ---------- */

class Mesh {
  constructor(seed) { this.v = []; this.i = []; this.rnd = dice(seed); this.seed = 1; }

  // Places a point: scale, then turn (z, x, y), then move.
  static place(o) {
    const [rx, ry, rz] = o.rot || [0, 0, 0], s = o.s || 1, [ax, ay, az] = o.at || [0, 0, 0];
    const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
    return ([x, y, z]) => {
      x *= s; y *= s; z *= s;
      let a = x * cz - y * sz, b = x * sz + y * cz, c = z;
      let d = b * cx - c * sx, e = b * sx + c * cx;
      return [a * cy + e * sy + ax, d + ay, -a * sy + e * cy + az];
    };
  }

  // A surface from a function of (u, v), both 0 to 1.
  sheet(nu, nv, fn, o) {
    const put = Mesh.place(o), base = this.v.length / 12, m = MAT[o.m || 'food'] || o.m, E = 1e-3;
    const flat = typeof o.c === 'function' ? null : o.c;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, vv = clamp(v, 2 * E, 1 - 2 * E);
      const raw = fn(u, v), p = put(raw);
      const a = put(fn(u + E, vv)), b = put(fn(u - E, vv)), c = put(fn(u, vv + E)), d = put(fn(u, vv - E));
      const ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], wx = c[0] - d[0], wy = c[1] - d[1], wz = c[2] - d[2];
      let nx = wy * uz - wz * uy, ny = wz * ux - wx * uz, nz = wx * uy - wy * ux;
      const l = Math.hypot(nx, ny, nz) || 1;
      const k = flat || o.c(raw, u, v);
      this.v.push(p[0], p[1], p[2], nx / l, ny / l, nz / l, k[0], k[1], k[2], m[0], m[1], m[2]);
    }
    const w = nu + 1;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = base + j * w + i; this.i.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); }
    return this;
  }

  // Round thing, optionally lumpy. r is a number or [x, y, z].
  ball(o) {
    const [a, b, c] = Array.isArray(o.r) ? o.r : [o.r, o.r, o.r], L = o.lump || 0, f = o.freq || 1.6 / Math.max(a, c), s = this.seed += 1.37;
    return this.sheet(o.nu || 14, o.nv || 9, (u, v) => {
      const t = u * TAU, p = v * Math.PI, x = Math.sin(p) * Math.cos(t) * a, y = Math.cos(p) * b, z = Math.sin(p) * Math.sin(t) * c;
      const k = L ? 1 + L * wobble(x * f, y * f, z * f, s) : 1;
      return [x * k, y * k, z * k];
    }, o);
  }

  // Box with soft edges. r is [half width, half height, half depth], e is how square it is.
  block(o) {
    const [a, b, c] = o.r, e = o.e || .3, L = o.lump || 0, s = this.seed += 1.37;
    const pw = (v, k) => Math.sign(v) * Math.abs(v) ** k;
    const put = Mesh.place(o), turn = Mesh.place({ rot: o.rot }), base = this.v.length / 12, m = MAT[o.m || 'food'] || o.m, nu = o.nu || 20, nv = o.nv || 12;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const t = (i + .5) / nu * TAU, p = (j / nv - .5) * Math.PI, cp = Math.max(0, Math.cos(p)), sp = Math.sin(p), ct = Math.cos(t), st = Math.sin(t);
      const raw = [a * pw(cp, e) * pw(ct, e), b * pw(sp, e), c * pw(cp, e) * pw(st, e)];
      const k = L ? 1 + L * wobble(raw[0] * 3 / a, raw[1] * 3 / a, raw[2] * 3 / a, s) : 1;
      const q = put(raw.map(v => v * k)), g = 2 - e;
      let n = turn([pw(cp, g) * pw(ct, g) / a, pw(sp, g) / b, pw(cp, g) * pw(st, g) / c]);
      const l = Math.hypot(...n) || 1, col = typeof o.c === 'function' ? o.c(raw) : o.c;
      this.v.push(...q, n[0] / l, n[1] / l, n[2] / l, ...col, ...m);
    }
    const w = nu + 1;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = base + j * w + i; this.i.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); }
    return this;
  }

  // An outline swept through a side profile of [how far out, height]. Makes plates, bowls, slices, bread and tins.
  form(o) {
    const out = o.out || circle(40), pro = o.pro, n = out.length, h = pro.length;
    const put = Mesh.place(o), turn = Mesh.place({ rot: o.rot }), base = this.v.length / 12, m = MAT[o.m || 'food'] || o.m;
    for (let j = 0; j < h; j++) for (let i = 0; i <= n; i++) {
      const P = out[i % n], A = out[(i + n - 1) % n], B = out[(i + 1) % n], [k, y] = pro[j];
      const J0 = pro[Math.max(0, j - 1)], J1 = pro[Math.min(h - 1, j + 1)];
      const tx = B[0] - A[0], tz = B[1] - A[1], dk = J1[0] - J0[0], dy = J1[1] - J0[1];
      let nx = tz * dy, nz = -tx * dy, ny = tx * P[1] * dk - tz * P[0] * dk;
      if (k < .001) { nx = nz = 0; ny = j ? 1 : -1; }
      const raw = [P[0] * k, y, P[1] * k], l = Math.hypot(nx, ny, nz) || 1, q = put(raw), g = turn([nx / l, ny / l, nz / l]);
      const c = typeof o.c === 'function' ? o.c(raw, k, i / n) : o.c;
      this.v.push(...q, ...g, ...c, ...m);
    }
    const w = n + 1;
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < n; i++) { const q = base + j * w + i; this.i.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); }
    return this;
  }

  // Flat piece with a rounded edge.
  slab(o) {
    const h = o.h / 2, b = Math.min(h, o.bevel || h * .6), e = o.edge || b;
    return this.form({ ...o, pro: [[0, -h], [1 - e, -h], [1 - e * .3, -h + b * .3], [1, -h + b], [1, h - b], [1 - e * .3, h - b * .3], [1 - e, h], ...(o.fine === false ? [] : [.86, .72, .58, .44, .3, .15].map(k => [k * (1 - e), h])), [0, h]] });
  }

  // A tube along a path of points. r can be a function of 0..1.
  tube(o) {
    const pts = o.path, n = pts.length - 1, R = typeof o.r === 'function' ? o.r : () => o.r;
    const at = t => { const f = clamp(t) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
      return [0, 1, 2].map(a => .5 * (2 * p1[a] + (p2[a] - p0[a]) * k + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * k * k + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * k * k * k)); };
    const rings = o.nv || Math.max(4, n * 3), frames = new Map();
    const frame = t => { let f = frames.get(t); if (f) return f;
      const a = at(clamp(t - .01)), b = at(clamp(t + .01)), d = b.map((v, i) => v - a[i]), l = Math.hypot(...d) || 1, D = d.map(v => v / l);
      const up = Math.abs(D[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
      let S = [D[1] * up[2] - D[2] * up[1], D[2] * up[0] - D[0] * up[2], D[0] * up[1] - D[1] * up[0]]; const sl = Math.hypot(...S) || 1; S = S.map(v => v / sl);
      f = { c: at(t), S, U: [S[1] * D[2] - S[2] * D[1], S[2] * D[0] - S[0] * D[2], S[0] * D[1] - S[1] * D[0]] }; frames.set(t, f); return f; };
    const flat = o.flat || 1;
    return this.sheet(o.nu || 7, rings, (u, v) => { const f = frame(v), r = R(v), a = u * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r * flat; return [0, 1, 2].map(i => f.c[i] + f.S[i] * x + f.U[i] * y); }, o);
  }

  // A round heap or pool. top(x, z, d) gives the height, d is 0 in the middle and 1 at the edge.
  heap(o) {
    return this.sheet(o.nu || 44, o.nv || 14, (u, v) => { const a = u * TAU, e = o.edge ? 1 + o.edge * wobble(Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0, o.k || 2) : 1, x = Math.cos(a) * v * o.r * e, z = Math.sin(a) * v * o.r * e; return [x, o.top(x, z, v), z]; }, o);
  }

  leaf(o) {
    const L = o.l || .3, W = o.w || .13, bend = o.bend ?? .4;
    return this.sheet(5, 8, (u, v) => { const x = (u - .5) * 2, w = W * Math.sin(Math.PI * v ** .7) * (1 + .12 * Math.sin(v * 22)); return [x * w, bend * L * Math.sin(v * Math.PI) * .5 + Math.abs(x) * w * .45, (v - .5) * L * 2]; }, { m: 'leaf', ...o });
  }
}

/* ---------- drawing ---------- */

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in vec3 m;
uniform mat4 view, sun; uniform mat3 spin; out vec3 P, N, C, M, O; out vec3 S;
void main(){ vec3 w = spin*p; P=w; O=p; N=spin*n; C=c; M=m; vec4 s=sun*vec4(w,1.); S=s.xyz*.5+.5; gl_Position=view*vec4(w,1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 P, N, C, M, O, S; out vec4 o; uniform vec3 eye, bounce; uniform sampler2DShadow dark; uniform float ground;
float h(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
float shade(float b){ float s=0.; for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) s+=texture(dark, vec3(S.xy+vec2(x,y)*.0016, S.z-b)); return s/9.; }
vec3 room(vec3 d){ float up=d.y*.5+.5; vec3 c=mix(bounce*.55, vec3(1.,1.02,1.05), smoothstep(.25,.85,up)); c+=vec3(1.6,1.5,1.35)*smoothstep(.93,.985,dot(d,normalize(vec3(-.55,.75,.35)))); return c; }
void main(){
 vec3 L=normalize(vec3(.55,1.05,.45));
 if(ground>.5){ float r=length(P.xz); float a=(1.-shade(.002))*.42*smoothstep(2.6,1.6,r)+.22*smoothstep(1.75,.7,r); o=vec4(vec3(.0,.06,.03)*a,a); return; }
 vec3 V=normalize(eye-P), n=normalize(N); if(dot(n,V)<0.) n=-n;
 vec3 q=O*13.; float e=.35;
 if(M.y>.01){ float a=ns(q)+.5*ns(q*2.3); vec3 g=vec3(ns(q+vec3(e,0,0))+.5*ns((q+vec3(e,0,0))*2.3),ns(q+vec3(0,e,0))+.5*ns((q+vec3(0,e,0))*2.3),ns(q+vec3(0,0,e))+.5*ns((q+vec3(0,0,e))*2.3))-a; n=normalize(n-g*M.y*.55); }
 vec3 base=pow(C,vec3(2.2)); float pat=ns(O*7.)*.6+ns(O*19.)*.4; base*=1.+M.z*(pat-.5)*1.6;
 float sh=shade(.0035), nl=dot(n,L), wrap=clamp((nl+.25)/1.25,0.,1.)*mix(.12,1.,sh);
 float R=M.x*M.x; vec3 H=normalize(L+V); float nh=max(dot(n,H),0.), nv=max(dot(n,V),.02), lh=max(dot(L,H),0.);
 float d=R*R/(3.1416*pow(nh*nh*(R*R-1.)+1.,2.)), k=R*.5+.05, G=1./((max(nl,0.)*(1.-k)+k)*(nv*(1.-k)+k)), F=.04+.96*pow(1.-lh,5.);
 vec3 amb=mix(bounce*.3+.1, vec3(.46,.49,.52), n.y*.5+.5)*mix(.62,1.,sh);
 vec3 col=base*(amb+vec3(1.62,1.52,1.36)*wrap)+vec3(1.9)*min(d*G*F*.25,3.)*max(nl,0.)*sh;
 float fr=.04+.5*pow(1.-nv,4.)*(1.-M.x*.75); col+=room(reflect(-V,n))*fr*(1.-M.x*.7)*mix(.5,1.,sh);
 float g=dot(col,vec3(.3,.59,.11)); col=max(mix(vec3(g),col,1.18),0.)*.8; col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
 o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.); }`;
const VS2 = `#version 300 es
layout(location=0) in vec3 p; uniform mat4 sun; uniform mat3 spin; void main(){ gl_Position=sun*vec4(spin*p,1.); }`;
const FS2 = `#version 300 es
precision mediump float; void main(){}`;

const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
function look(eye, to) {
  const f = to.map((v, i) => v - eye[i]), fl = Math.hypot(...f), F = f.map(v => v / fl), s = [-F[2], 0, F[0]], sl = Math.hypot(...s), S = s.map(v => v / sl);
  const U = [S[1] * F[2] - S[2] * F[1], S[2] * F[0] - S[0] * F[2], S[0] * F[1] - S[1] * F[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return [S[0], U[0], -F[0], 0, S[1], U[1], -F[1], 0, S[2], U[2], -F[2], 0, -d(S, eye), -d(U, eye), d(F, eye), 1];
}
const lens = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; };
const boxLens = (r, n, f) => [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1];

let G; // the one shared WebGL canvas. null = not available
function start() {
  if (G !== undefined) return G;
  const cv = document.createElement('canvas');
  cv.width = 1000; cv.height = 800;
  const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return G = null;
  const prog = (a, b) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p);
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  try {
    const main = prog(VS, FS), cast = prog(VS2, FS2), tex = gl.createTexture(), fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1024, 1024);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const sun = mul(boxLens(2.5, 1, 9), look([2.2, 4.2, 1.8], [0, .3, 0]));
    G = { cv, gl, main, cast, tex, fb, sun };
    const floor = new Mesh(1); floor.v = [-3, -3, 3, -3, 3, 3, -3, 3].reduce((a, _, i, q) => i % 2 ? a : [...a, q[i], 0, q[i + 1], 0, 1, 0, 1, 1, 1, 1, 0, 0], []); floor.i = [0, 1, 2, 0, 2, 3];
    G.floor = upload(floor);
    cv.addEventListener('webglcontextlost', () => { G = null; });
  } catch (err) { console.error('3D is off:', err); G = null; }
  return G;
}

function upload(mesh) {
  const { gl } = G, vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.v), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(mesh.i), gl.STATIC_DRAW);
  for (let k = 0; k < 4; k++) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 48, k * 12); }
  gl.bindVertexArray(null);
  return { vao, n: mesh.i.length, free() { if (G) { gl.deleteVertexArray(vao); gl.deleteBuffer(vb); gl.deleteBuffer(ib); } } };
}

// Draws a model and copies the picture onto a normal canvas.
function paint(target, model, { yaw = .5, pitch = .62, bounce = [.5, .9, .6], zoom = 1, floor = true } = {}) {
  if (!start()) return false;
  const { gl, cv, main, cast, tex, fb, sun } = G, W = Math.min(target.width, cv.width), H = Math.min(target.height, cv.height);
  const c = Math.cos(yaw), s = Math.sin(yaw), spin = new Float32Array([c, 0, -s, 0, 1, 0, s, 0, c]);
  gl.enable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, 1024, 1024); gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(cast.p); gl.uniformMatrix4fv(cast.u.sun, false, sun); gl.uniformMatrix3fv(cast.u.spin, false, spin);
  gl.bindVertexArray(model.vao); gl.drawElements(gl.TRIANGLES, model.n, gl.UNSIGNED_INT, 0);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const asp = W / H, D = (asp < 1.15 ? 6.9 * 1.15 / asp : 6.9) / zoom, eye = [0, Math.sin(pitch) * D + .25, Math.cos(pitch) * D];
  gl.useProgram(main.p); gl.uniformMatrix4fv(main.u.view, false, mul(lens(.52, asp, 1, 30), look(eye, [0, .25, 0])));
  gl.uniformMatrix4fv(main.u.sun, false, sun); gl.uniformMatrix3fv(main.u.spin, false, spin);
  gl.uniform3fv(main.u.eye, eye); gl.uniform3fv(main.u.bounce, bounce);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(main.u.dark, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  if (floor) { gl.uniform1f(main.u.ground, 1); gl.bindVertexArray(G.floor.vao); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_INT, 0); }
  gl.disable(gl.BLEND); gl.depthMask(true);
  gl.uniform1f(main.u.ground, 0); gl.bindVertexArray(model.vao); gl.drawElements(gl.TRIANGLES, model.n, gl.UNSIGNED_INT, 0);
  gl.bindVertexArray(null);
  const x = target.getContext('2d');
  x.clearRect(0, 0, target.width, target.height);
  x.drawImage(cv, 0, cv.height - H, W, H, 0, 0, target.width, target.height);
  return true;
}

return { Mesh, MAT, TAU, hex, mix, clamp, smooth, wobble, dice, circle, soften, rect, start, upload, paint };
})();

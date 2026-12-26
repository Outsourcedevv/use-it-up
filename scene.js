// Everything that moves. One live 3D picture sits behind the whole page: the plate at the top, the cookers, and the food drifting around the edges.
'use strict';

const Scene = (() => {
const wants = matchMedia('(prefers-reduced-motion: reduce)');
let calm = wants.matches || localStorage.getItem('use-it-up-calm') === '1';
document.documentElement.classList.toggle('calm', calm);

const { Mesh, TAU, hex, mix, clamp, circle, rect } = Kitchen3D;
const H = Object.fromEntries(Object.entries({ red: '#f0301c', dark: '#b3170f', green: '#2f9e35', lime: '#8fd63f', deep: '#17672a', yellow: '#ffd21c', pale: '#fff0a8', orange: '#ff7d14', brown: '#8a4b22', shell: '#f0b27a', cream: '#fff3dc', pink: '#ff5a78', white: '#ffffff', ink: '#16201b', coal: '#2b3630', steel: '#cfd8d6', glass: '#4b5f63', sky: '#58c8ff', violet: '#8d2f7c', lilac: '#e9b6e0', toast: '#d9913f' }).map(([k, v]) => [k, hex(v)]));

/* ---------- food ---------- */

const crown = (m, y, n, l, tilt) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; m.leaf({ l, w: l * .42, c: H.green, at: [Math.cos(a) * l * .75, y, Math.sin(a) * l * .75], rot: [tilt, Math.PI / 2 - a, 0] }); } };
const turned = (m, R, top, tall, o) => m.sheet(o.nu || 40, o.nv || 30, (u, v) => { const a = u * TAU, r = R(v, a); return [Math.cos(a) * r, top - v * tall, Math.sin(a) * r]; }, o);
const SHAPES = {
  tomato(m) { m.ball({ r: [1.05, .88, 1.05], nu: 44, nv: 30, m: 'wet', c: p => mix(H.red, H.dark, clamp(-p[1] * .4)) }); crown(m, .86, 6, .34, .15); m.tube({ path: [[0, .8, 0], [.03, 1.05, 0], [.12, 1.25, .02]], r: .06, c: H.deep }); },
  lemon(m) { m.sheet(36, 30, (u, v) => { const p = v * Math.PI, r = .78 * Math.sin(p) ** .85, a = u * TAU, y = Math.cos(p); return [Math.cos(a) * r, y * 1.02 + Math.sign(y) * Math.max(0, Math.abs(y) - .9) * 1.6, Math.sin(a) * r]; }, { m: 'crisp', rot: [0, 0, 1], c: H.yellow }); },
  carrot(m) { const o = { rot: [0, 0, -.55] }; m.tube({ ...o, path: [[0, .75, 0], [0, .3, 0], [0, -.4, 0], [.02, -1.25, 0]], r: s => .42 * (1 - s) ** .62 * Math.min(1, .55 + s * 9) + .012 + Math.sin(s * 60) * .008, nu: 24, nv: 44, m: 'food', c: (p, u, v) => mix(H.orange, H.brown, Math.max(0, Math.sin(v * 47)) ** 14 * .35) }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; m.tube({ ...o, path: [[0, .72, 0], [Math.cos(a) * .12, 1, Math.sin(a) * .12], [Math.cos(a) * .36, 1.35, Math.sin(a) * .36]], r: s => .035 + s * .07, c: mix(H.green, H.lime, i % 3 * .3), m: 'leaf' }); } },
  broccoli(m) { m.tube({ path: [[0, -1, 0], [0, -.4, 0], [0, .1, 0]], r: s => .26 + s * .14, nu: 18, c: H.lime }); for (let i = 0; i < 34; i++) { const p = Math.acos(1 - (i + .5) / 34 * 1.15), a = i * 2.4; m.ball({ r: .3, lump: .22, freq: 9, nu: 14, nv: 10, m: 'dry', at: [Math.sin(p) * Math.cos(a) * .72, .15 + Math.cos(p) * .62, Math.sin(p) * Math.sin(a) * .72], c: mix(H.green, H.deep, m.rnd() * .5) }); } },
  strawberry(m) { const R = v => .82 * Math.sin(Math.PI * clamp(v) ** .62) ** .72; turned(m, R, .85, 1.95, { m: 'wet', c: p => mix(H.red, H.pink, clamp((p[1] - .3) * .5)) }); for (let j = 1; j < 9; j++) for (let i = 0, n = Math.max(3, Math.round(R(j / 9.5) * 15)); i < n; i++) { const a = (i + j % 2 * .5) / n * TAU, r = R(j / 9.5); m.ball({ r: [.03, .05, .03], nu: 6, nv: 5, c: H.yellow, at: [Math.cos(a) * r, .85 - j / 9.5 * 1.95, Math.sin(a) * r] }); } crown(m, .84, 8, .34, .1); },
  egg(m) { m.sheet(36, 28, (u, v) => { const p = v * Math.PI, y = Math.cos(p), r = .8 * Math.sin(p) * (1 - y * .14), a = u * TAU; return [Math.cos(a) * r, y * 1.05, Math.sin(a) * r]; }, { m: 'smooth', rot: [0, 0, .35], c: H.shell }); },
  mushroom(m) { m.tube({ path: [[0, -.85, 0], [0, -.35, 0], [0, .1, 0]], r: s => .34 - Math.sin(s * 3) * .05, nu: 20, c: H.cream }); m.ball({ r: .33, nu: 18, nv: 10, c: H.cream, at: [0, -.82, 0] }); m.sheet(40, 24, (u, v) => { const a = u * TAU, p = v * Math.PI * .62, r = Math.sin(p); return [Math.cos(a) * r, Math.cos(p) * .8, Math.sin(a) * r]; }, { at: [0, .05, 0], c: mix(H.shell, H.cream, .4) }); m.sheet(40, 4, (u, v) => { const a = u * TAU, r = .93 * (1 - v); return [Math.cos(a) * r, -.29 + v * .12, Math.sin(a) * r]; }, { at: [0, .05, 0], c: (p, u) => mix(H.brown, H.shell, .35 + .3 * Math.sin(u * TAU * 40)) }); },
  chilli(m) { m.tube({ path: [[-.75, .75, 0], [-.35, .6, .05], [.1, .15, .08], [.35, -.45, 0], [.3, -1.05, -.05]], r: s => .27 * Math.sin(Math.PI * clamp(.24 + s * .76)) ** .8 + .012, nu: 22, nv: 34, m: 'wet', c: H.red }); m.ball({ r: [.2, .16, .2], nu: 16, nv: 10, at: [-.74, .76, 0], c: H.green }); m.tube({ path: [[-.76, .78, 0], [-.9, 1, 0], [-1.05, 1.1, .05]], r: .055, c: H.deep }); },
  onion(m) { turned(m, v => .98 * Math.sin(Math.PI * clamp(v * .93 + .05) ** 1.25) ** .8 + .03, 1.05, 1.95, { m: 'smooth', c: (p, u) => mix(H.violet, H.lilac, .12 + .3 * Math.max(0, Math.sin(u * TAU * 13)) ** 3) }); m.tube({ path: [[0, .9, 0], [.02, 1.15, 0], [.12, 1.4, .03]], r: s => .13 * (1 - s * .7), c: H.shell, m: 'dry' }); for (let i = 0; i < 9; i++) { const a = i * .7; m.tube({ path: [[Math.cos(a) * .08, -.86, Math.sin(a) * .08], [Math.cos(a) * .16, -1, Math.sin(a) * .16], [Math.cos(a) * .2, -1.12, Math.sin(a) * .2]], r: .015, nu: 5, c: H.cream, m: 'dry' }); } },
  garlic(m) { turned(m, (v, a) => (.95 * Math.sin(Math.PI * clamp(v * .92 + .05) ** .62) ** .9) * (1 + .09 * Math.abs(Math.cos(a * 3.5)) - .05) + .04, 1, 1.75, { nu: 70, m: 'smooth', c: (p, u) => mix(H.white, H.lilac, .1 + .25 * Math.max(0, Math.sin(u * TAU * 14)) ** 4) }); m.tube({ path: [[0, .8, 0], [.02, 1.1, 0], [.1, 1.4, .02]], r: s => .13 - s * .05, c: H.cream, m: 'dry' }); },
  pepper(m) { turned(m, (v, a) => (.88 * Math.sin(Math.PI * clamp(v * .9 + .07) ** .55) ** .5 - v * .14) * (1 + .1 * Math.cos(a * 3)), .85, 1.85, { nu: 60, nv: 34, m: 'wet', c: H.yellow }); m.tube({ path: [[0, .72, 0], [.02, 1, 0], [.14, 1.3, .03]], r: s => .13 - s * .04, c: H.green }); crown(m, .84, 5, .26, 0); },
  cheese(m) { const w = [[-1.1, -.62], [-1.1, .62], [1.15, .05], [1.15, -.05]]; m.form({ out: w, c: (p, k) => k > .985 && p[0] < -1.05 ? H.orange : H.yellow, m: 'smooth', at: [0, 0, 0], rot: [.25, 0, 0], pro: [[0, -.5], [.99, -.5], [1, -.48], [1, .48], [.99, .5], [0, .5]] }); for (const [x, y, z, r] of [[-.4, .5, .05, .2], [.2, .5, -.02, .13], [-.8, .5, -.2, .13], [-.2, -.05, .4, .17], [-.75, .1, .55, .14], [.4, .05, .24, .1]]) m.ball({ r: [r, r * .5, r], nu: 16, nv: 9, c: mix(H.yellow, H.orange, .55), at: [x, y - .02, z], rot: [y > .4 ? .25 : 1.5, 0, 0] }); },
  avocado(m) { const S = (k, d) => (u, v) => { const a = u * TAU, r = Math.sin(v * Math.PI / 2), y = Math.cos(a) * r, x = Math.sin(a) * r * (.72 - y * .2) * k; return [x, y * 1.12 * k, -Math.cos(v * Math.PI / 2) * d]; }; m.sheet(44, 16, S(1, .72), { m: 'crisp', c: mix(H.deep, H.ink, .45) }); m.sheet(44, 16, (u, v) => { const p = S(1, 0)(u, v); return [p[0], p[1], .02]; }, { m: 'smooth', c: (p, u, v) => v > .93 ? H.green : mix(hex('#f3f0a0'), H.lime, clamp((v - .45) * 1.7)) }); m.ball({ r: [.36, .38, .32], nu: 26, nv: 18, m: 'smooth', c: H.brown, at: [0, -.28, .08] }); },
  basil(m) { for (const [x, y, t, l] of [[0, .25, 0, .72], [-.45, -.25, .9, .52], [.45, -.25, -.9, .52]]) m.sheet(9, 14, (u, v) => { const k = (u - .5) * 2, w = l * .62 * Math.sin(Math.PI * v ** .8) ** .85; return [k * w, (v - .5) * l * 2, .16 * (1 - k * k) * Math.sin(v * Math.PI) - Math.abs(k) * .03 + .03 * Math.sin(v * 26) * Math.abs(k)]; }, { at: [x, y, 0], rot: [0, 0, t], m: 'leaf', c: (p, u) => Math.abs(u - .5) < .06 ? H.lime : mix(H.green, H.deep, Math.abs(u - .5)) }); m.tube({ path: [[0, -.3, 0], [0, -.7, .02], [.06, -1.1, 0]], r: .05, c: H.lime }); }
};

/* ---------- cookers ---------- */

const box = (m, x, y, z, a, b, c, col, mat = 'smooth', e = .14, rot) => m.block({ r: [a, b, c], at: [x, y, z], c: col, m: mat, e, nu: 44, nv: 22, rot });
const pot = (m, r, y0, y1, col, mat = 'smooth', o = {}) => m.form({ out: o.out || circle(48, r), c: col, m: mat, at: [o.x || 0, 0, o.z || 0], pro: [[0, y0], [.94, y0], [1, y0 + .05], [1, y1 - .05], [.95, y1], [0, y1]] });
const bar = (m, pts, r, col, mat = 'metal') => m.tube({ path: pts, r, nu: 12, nv: 18, c: col, m: mat });
const dial = (m, x, y, z, r, col) => m.form({ out: circle(24, r), c: col, m: 'smooth', at: [x, y, z], rot: [Math.PI / 2, 0, 0], pro: [[0, -.05], [1, -.05], [1, .07], [.85, .1], [0, .1]] });
const GLOW = hex('#ffb01f'), HOT = hex('#ff3d18'), JUICE = hex('#58d63b');
const COOKERS = {
  oven(m) { box(m, 0, 0, 0, .95, 1, .7, H.white); box(m, 0, .76, .62, .9, .17, .12, H.coal); for (let i = 0; i < 4; i++) dial(m, -.6 + i * .4, .76, .74, .1, i === 1 ? HOT : H.steel); box(m, 0, -.14, .64, .84, .62, .1, H.coal, 'china', .1); box(m, 0, -.18, .7, .66, .42, .06, GLOW, 'china', .12); for (const y of [-.05, -.32]) bar(m, [[-.62, y, .77], [0, y, .77], [.62, y, .77]], .018, H.coal); m.ball({ r: [.3, .17, .1], nu: 22, nv: 12, c: H.toast, m: 'bready', at: [0, .05, .76] }); bar(m, [[-.7, .42, .7], [-.7, .42, .88], [0, .42, .9], [.7, .42, .88], [.7, .42, .7]], .045, H.steel); },
  hob(m) { box(m, 0, -.5, 0, 1.15, .1, .85, H.ink, 'china', .1); for (const [x, z, r, on] of [[-.55, -.35, .28, 0], [.55, -.35, .28, 1], [-.5, .35, .34, 1], [.58, .36, .24, 0]]) for (const k of [1, .66]) bar(m, [...Array(25)].map((_, i) => [x + Math.cos(i / 24 * TAU) * r * k, -.4, z + Math.sin(i / 24 * TAU) * r * k]), .024, on ? HOT : H.glass, 'smooth'); m.form({ out: circle(48, .55), at: [-.5, -.38, .3], c: (p, k) => k > .9 ? H.red : H.coal, m: 'china', pro: [[0, 0], [.82, 0], [1, .34], [1.03, .36], [.98, .36], [.8, .06], [0, .06]] }); bar(m, [[-.02, -.08, .45], [.4, .02, .62], [.95, .1, .82]], .07, H.ink); m.ball({ r: [.3, .06, .27], lump: .14, nu: 26, nv: 9, c: H.white, m: 'wet', at: [-.5, -.28, .3] }); m.ball({ r: [.12, .1, .12], nu: 16, nv: 10, c: H.orange, m: 'wet', at: [-.46, -.22, .3] }); },
  air(m) { m.sheet(56, 36, (u, v) => { const a = u * TAU, y = 1.05 - v * 2.05, r = .92 * (1 - Math.max(0, (y - .35) / .72) ** 2.6 * .7) * (v > .97 ? .9 : 1) * (v < .001 ? 0 : 1), q = x => Math.sign(x) * Math.abs(x) ** .72; return [q(Math.cos(a)) * r, y, q(Math.sin(a)) * r * .95]; }, { m: 'smooth', c: H.coal }); m.ball({ r: [.62, .09, .58], nu: 30, nv: 10, at: [0, 1, 0], c: H.ink, m: 'china' }); box(m, 0, -.35, .56, .66, .4, .36, H.ink, 'china', .22); bar(m, [[0, -.12, .88], [0, -.12, 1.2], [0, -.35, 1.28], [0, -.55, 1.22]], .11, H.yellow, 'smooth'); m.form({ out: circle(36, .24), c: (p, k) => k > .8 ? H.steel : GLOW, m: 'china', at: [0, .42, .84], rot: [Math.PI / 2 - .12, 0, 0], pro: [[0, -.05], [1, -.05], [1, .04], [.8, .06], [0, .06]] }); },
  aga(m) { box(m, 0, -.12, 0, 1.3, .72, .66, H.red, 'china', .1); box(m, 0, .62, 0, 1.36, .07, .7, H.ink, 'china', .1); for (const x of [-.62, .62]) { m.ball({ r: [.52, .2, .5], nu: 36, nv: 14, at: [x, .7, 0], c: H.steel, m: 'metal' }); bar(m, [[x - .16, .82, .3], [x - .16, .96, .42], [x + .16, .96, .42], [x + .16, .82, .3]], .035, H.coal); } for (const [x, y] of [[-.62, .2], [.62, .2], [-.62, -.42], [.62, -.42]]) { box(m, x, y, .64, .52, .25, .07, mix(H.red, H.dark, .25), 'china', .16); bar(m, [[x + (x < 0 ? .4 : -.4), y - .08, .74], [x + (x < 0 ? .4 : -.4), y, .8], [x + (x < 0 ? .4 : -.4), y + .1, .74]], .035, H.steel); } bar(m, [[-1.25, .5, .72], [-1.2, .5, .9], [0, .5, .92], [1.2, .5, .9], [1.25, .5, .72]], .035, H.steel); box(m, 0, -.88, 0, 1.24, .06, .6, H.ink); },
  micro(m) { box(m, 0, 0, 0, 1.2, .7, .62, H.steel); box(m, -.24, 0, .58, .84, .56, .1, H.ink, 'china', .1); box(m, -.24, 0, .66, .66, .4, .05, GLOW, 'china', .14); m.form({ out: circle(36, .34), at: [-.24, -.2, .72], c: H.white, m: 'china', pro: [[0, 0], [.7, 0], [1, .13], [.95, .14], [.6, .05], [0, .05]] }); box(m, .88, .32, .62, .2, .13, .04, JUICE, 'china', .2); for (let i = 0; i < 6; i++) m.ball({ r: [.06, .06, .04], nu: 12, nv: 8, c: H.white, at: [.78 + i % 2 * .2, .02 - Math.floor(i / 2) * .18, .64] }); bar(m, [[.56, .42, .66], [.57, .4, .78], [.57, -.4, .78], [.56, -.42, .66]], .035, H.coal); },
  slow(m) { const o = circle(52).map(p => [p[0] * 1.15, p[1] * .85]); pot(m, 1, -.75, .3, H.steel, 'metal', { out: o }); m.form({ out: o, c: H.ink, m: 'china', pro: [[.98, .28], [1.06, .3], [1.06, .38], [.96, .4], [.9, .34]] }); m.form({ out: o, c: H.orange, m: 'wet', pro: [[.92, .33], [.5, .37], [0, .38]] }); for (let i = 0; i < 9; i++) m.ball({ r: .13, lump: .2, nu: 12, nv: 8, at: [Math.cos(i * 2.3) * (.25 + i * .06), .4, Math.sin(i * 2.3) * (.2 + i * .04)], c: [H.brown, H.orange, H.green][i % 3] }); bar(m, [[-.3, 1.05, .12], [-.2, 1.2, .1], [.2, 1.2, .1], [.3, 1.05, .12]], .05, H.ink); m.form({ out: o, c: mix(H.sky, H.white, .72), m: 'china', at: [0, .62, 0], rot: [-.35, 0, 0], pro: [[.98, 0], [.99, .05], [.7, .26], [.3, .36], [0, .38]] }); for (const s of [-1, 1]) bar(m, [[s * 1.1, .05, -.2], [s * 1.36, .1, 0], [s * 1.1, .05, .2]], .06, H.ink); dial(m, 0, -.3, .87, .15, H.ink); },
  pressure(m) { pot(m, .92, -.95, .35, H.steel, 'metal'); pot(m, .98, .28, .5, H.ink, 'china'); m.form({ out: circle(48, .95), c: H.coal, m: 'china', pro: [[1, .48], [.92, .66], [.5, .8], [0, .84]] }); bar(m, [[-.42, .76, 0], [-.36, 1, 0], [.36, 1, 0], [.42, .76, 0]], .085, H.ink); m.form({ out: circle(20, .1), c: H.red, at: [.5, .74, .3], pro: [[0, 0], [1, 0], [1, .2], [.6, .26], [0, .26]] }); box(m, 0, -.35, .88, .36, .32, .09, H.ink, 'china', .2); box(m, 0, -.24, .96, .24, .12, .03, HOT, 'china', .2); for (const s of [-1, 1]) box(m, s * .98, .22, 0, .16, .08, .2, H.ink, 'smooth', .4); },
  bbq(m) { m.sheet(48, 18, (u, v) => { const a = u * TAU, p = Math.PI / 2 + v * Math.PI / 2; return [Math.sin(p) * Math.cos(a), Math.cos(p) * .72, Math.sin(p) * Math.sin(a)]; }, { m: 'china', c: H.ink }); m.form({ out: circle(48, .97), c: (p, k) => mix(HOT, H.ink, .35 + .5 * Math.sin(p[0] * 40) ** 2), m: 'dry', pro: [[1, .02], [0, .03]] }); for (let i = 0; i < 3; i++) bar(m, [[-.5 + i * .42, .1, -.32], [-.5 + i * .42, .12, 0], [-.5 + i * .42, .1, .42]], .12, i % 2 ? H.brown : H.toast, 'crisp'); m.sheet(48, 18, (u, v) => { const a = u * TAU, p = v * Math.PI / 2; return [Math.sin(p) * Math.cos(a) * 1.02, Math.cos(p) * .68, Math.sin(p) * Math.sin(a) * 1.02]; }, { m: 'china', c: H.red, at: [0, .42, -.62], rot: [-.85, 0, 0] }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; bar(m, [[Math.cos(a) * .45, -.55, Math.sin(a) * .45], [Math.cos(a) * .62, -1, Math.sin(a) * .62], [Math.cos(a) * .78, -1.45, Math.sin(a) * .78]], .045, H.steel); } },
  blend(m) { m.form({ out: rect(.52, .48, 3), c: H.pink, m: 'china', pro: [[0, -1.2], [1, -1.2], [1.05, -1.15], [.82, -.55], [.76, -.5], [0, -.5]] }); dial(m, 0, -.88, .5, .15, H.white); m.form({ out: circle(44, .62), c: p => p[1] > .5 ? mix(H.sky, H.white, .75) : JUICE, m: 'china', pro: [[0, -.5], [.66, -.5], [.7, -.45], [.84, .1], [.93, .48], [.94, .52], [1, .85], [.96, .86]] }); pot(m, .6, .84, 1, H.ink); pot(m, .22, 1, 1.18, H.ink); bar(m, [[.54, .66, 0], [.95, .62, 0], [.92, -.05, 0], [.46, -.18, 0]], .075, H.ink); },
  toaster(m) { box(m, 0, -.12, 0, 1.02, .66, .52, H.sky, 'china', .3); for (const z of [-.2, .2]) { box(m, 0, .52, z, .74, .04, .1, H.ink); const out = rect(.52, .44, 2); m.form({ out, at: [0, .62, z], rot: [Math.PI / 2, 0, 0], m: 'bready', c: (p, k) => k > .9 ? H.brown : H.toast, pro: [[0, -.07], [.94, -.07], [1, -.03], [1, .03], [.94, .07], [0, .07]] }); } box(m, 1.02, .1, 0, .1, .07, .16, H.ink); dial(m, -.5, -.42, .52, .11, H.white); box(m, 0, -.8, 0, .92, .06, .44, H.ink); }
};
const PLATE = m => m.form({ out: circle(96), m: 'china', c: H.white, pro: [[0, -.14], [.58, -.14], [.6, -.17], [.64, -.17], [.67, -.12], [.9, -.03], [1.05, .1], [1.08, .135], [1.07, .16], [1.04, .155], [.99, .08], [.96, .03], [.93, -.01], [0, -.03]] });
const FOOD = m => m.sheet(120, 44, (u, v) => { const a = u * TAU; return [Math.cos(a) * v, .012, Math.sin(a) * v]; }, { c: H.white, m: 'food' });

/* ---------- drawing ---------- */

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in vec3 m;
uniform mat4 view, sun; uniform mat3 spin; uniform vec3 at; uniform float size, lift; uniform sampler2D pic; uniform vec2 crop;
out vec3 P, N, C, M, O; out vec3 S; out vec2 T;
void main(){ vec3 q=p; T=vec2(.5)+vec2(p.x,p.z)*.5*crop;
 if(lift>0.){ float r=length(p.xz); vec3 k=textureLod(pic,T,4.).rgb; q.y+=(dot(k,vec3(.35,.5,.15))*lift+.09*(1.-r*r))*smoothstep(1.,.78,r); q.xz*=.965; }
 vec3 w=at+spin*q*size; P=w; O=p; N=spin*n; C=c; M=m; vec4 s=sun*vec4(w+N*2.,1.); S=s.xyz*.5+.5; gl_Position=view*vec4(w,1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 P, N, C, M, O, S; in vec2 T; out vec4 o; uniform vec3 eye, rim; uniform sampler2DShadow dark; uniform sampler2D pic; uniform float kind, dim; uniform highp float size; uniform mat3 spin; uniform vec2 crop;
float h(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
float shade(){ float s=0.; for(int i=0;i<4;i++) s+=texture(dark, vec3(S.xy+(vec2(i&1,i>>1)-.5)*.0018, S.z-.0016)); return s/4.; }
vec3 room(vec3 d){ float up=d.y*.5+.5; vec3 c=mix(vec3(.16,.42,.26), vec3(1.), smoothstep(.2,.8,up)); c+=vec3(1.7,1.65,1.5)*smoothstep(.9,.97,dot(d,normalize(vec3(-.55,.7,.5)))); c+=.8*smoothstep(.06,.0,abs(d.x-.62))*smoothstep(-.2,.5,d.y); return c; }
void main(){
 vec3 L=normalize(vec3(-.42,.72,.62)), V=normalize(eye-P), n=normalize(N); float sh=shade();
 if(kind>1.5){ float r=length(O.xz); vec3 t=texture(pic,T).rgb; float a=dot(textureLod(pic,T-vec2(.012,0.),2.5).rgb,vec3(.33)), b=dot(textureLod(pic,T+vec2(.012,0.),2.5).rgb,vec3(.33)), c=dot(textureLod(pic,T-vec2(0.,.012),2.5).rgb,vec3(.33)), d=dot(textureLod(pic,T+vec2(0.,.012),2.5).rgb,vec3(.33));
  n=normalize(spin*normalize(vec3((a-b)*2.2,1.,(c-d)*2.2))); vec3 H=normalize(L+V); float nl=max(dot(n,L),0.);
  vec3 col=pow(t,vec3(2.2))*(.62+.62*nl*mix(.45,1.,sh))+vec3(1.)*pow(max(dot(n,H),0.),42.)*.22*sh; col*=1.-.5*smoothstep(.86,1.,r); o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.); return; }
 if(dot(n,V)<0.) n=-n;
 vec3 q=O*13.; float e=.35;
 if(M.y>.15){ float a=ns(q); vec3 u=dFdx(P), v=dFdy(P), r1=cross(v,n), r2=cross(n,u); float j=dot(u,r1); vec3 g=(dFdx(a)*r1+dFdy(a)*r2)*sign(j)/max(abs(j),1e-4); float gl=length(g)*size/13.*e; if(gl>0.) n=normalize(n-normalize(g)*min(gl,1.)*M.y*.6); }
 vec3 base=pow(C,vec3(2.2)); if(kind>.5){ float r=length(O.xz); base=mix(base,rim,smoothstep(.985,1.0,r)); }
 if(M.z>.01) base*=1.+M.z*(ns(O*7.)-.5)*1.4;
 float nl=dot(n,L), wrap=clamp((nl+.25)/1.25,0.,1.)*mix(.15,1.,sh);
 float R=M.x*M.x; vec3 H=normalize(L+V); float nh=max(dot(n,H),0.), nv=max(dot(n,V),.02), lh=max(dot(L,H),0.);
 float d=R*R/(3.1416*pow(nh*nh*(R*R-1.)+1.,2.)), k=R*.5+.05, G=1./((max(nl,0.)*(1.-k)+k)*(nv*(1.-k)+k)), F=.04+.96*pow(1.-lh,5.);
 vec3 amb=mix(vec3(.2,.34,.24), vec3(.5,.53,.55), n.y*.5+.5)*mix(.68,1.,sh);
 vec3 col=base*(amb+vec3(1.62,1.55,1.42)*wrap)+vec3(1.9)*min(d*G*F*.25,3.)*max(nl,0.)*sh;
 float fr=.045+.55*pow(1.-nv,4.)*(1.-M.x*.75); col+=room(reflect(-V,n))*fr*(1.-M.x*.7)*mix(.55,1.,sh);
 float g=dot(col,vec3(.3,.59,.11)); col=max(mix(vec3(g),col,1.2),0.)*.8; col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
 col=mix(col,vec3(dot(col,vec3(.33)))*.75,dim); o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.); }`;
const VS2 = `#version 300 es
layout(location=0) in vec3 p; uniform mat4 sun; uniform mat3 spin; uniform vec3 at; uniform float size; void main(){ gl_Position=sun*vec4(at+spin*p*size,1.); }`;
const FS2 = `#version 300 es
precision mediump float; void main(){}`;
const VS3 = `#version 300 es
uniform mat4 view; uniform vec3 at; uniform vec2 wide; out vec2 q; void main(){ q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; gl_Position=view*vec4(at+vec3(q*wide,0.),1.); }`;
const FS3 = `#version 300 es
precision mediump float; in vec2 q; out vec4 o; uniform float deep; void main(){ float r=length(q), a=deep*pow(max(0.,1.-r),1.6); o=vec4(0.,.07*a,.03*a,a); }`;

const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
function euler(x, y, z) { // turn round z, then x, then y
  const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z);
  return new Float32Array([c * e + d * b * f, a * f, -d * e + c * b * f, -c * f + d * b * e, a * e, d * f + c * b * e, d * a, -b, c * a]);
}
const FOV = .5;
let gl, cv, prog, cast, blob, tex, fb, W = 0, HH = 0, D = 1, view, sun, res = 1, dead = false;
const models = new Map(), queue = [];

function start(canvas) {
  cv = canvas;
  gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return false;
  const make = (a, b) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  try { prog = make(VS, FS); cast = make(VS2, FS2); blob = make(VS3, FS3); } catch (err) { console.error('3D is off:', err); gl = null; return false; }
  tex = gl.createTexture(); fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  cv.addEventListener('webglcontextlost', () => { dead = true; });
  size(); addEventListener('resize', size);
  return true;
}
function size() {
  W = document.documentElement.clientWidth; HH = innerHeight; D = HH / 2 / Math.tan(FOV / 2);
  const k = Math.min(devicePixelRatio || 1, 1.5) * res; cv.width = Math.round(W * k); cv.height = Math.round(HH * k);
  const t = 1 / Math.tan(FOV / 2), n = D * .25, f = D * 2;
  view = mul([t * HH / W, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0], [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -D, 1]);
  // The light comes from the top left, in front of the page.
  const L = [-.42, .72, .62], l = Math.hypot(...L), F = L.map(v => v / l), s0 = [F[2], 0, -F[0]], sl = Math.hypot(...s0), S = s0.map(v => v / sl), U = [F[1] * S[2] - F[2] * S[1], F[2] * S[0] - F[0] * S[2], F[0] * S[1] - F[1] * S[0]], r = Math.max(W, HH) * .6, z = 2000;
  sun = new Float32Array([S[0] / r, U[0] / r, -F[0] / z, 0, S[1] / r, U[1] / r, -F[1] / z, 0, S[2] / r, U[2] / r, -F[2] / z, 0, 0, 0, 0, 1]);
}
function model(name) { // shapes are built one at a time, so nothing stutters
  if (models.has(name)) return models.get(name);
  if (!queue.includes(name)) queue.push(name);
  return null;
}
function build(name) {
  const m = new Mesh(7); (SHAPES[name] || COOKERS[name] || { plate: PLATE, food: FOOD }[name])(m);
  const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(m.i), gl.STATIC_DRAW);
  for (let k = 0; k < 4; k++) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 48, k * 12); }
  gl.bindVertexArray(null); models.set(name, { vao, n: m.i.length });
}

// Everything to draw this moment: { name, at, rot, size, kind, pic, rim, dim, shadow: [dx, dy, wide, tall, strength] }
function paint(list) {
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(cast.p); gl.uniformMatrix4fv(cast.u.sun, false, sun);
  for (const o of list) { if (o.kind === 2) continue; gl.uniformMatrix3fv(cast.u.spin, false, o.spin = o.own || euler(...o.rot)); gl.uniform3fv(cast.u.at, o.at); gl.uniform1f(cast.u.size, o.size); gl.bindVertexArray(o.model.vao); gl.drawElements(gl.TRIANGLES, o.model.n, gl.UNSIGNED_INT, 0); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.useProgram(blob.p); gl.uniformMatrix4fv(blob.u.view, false, view); gl.bindVertexArray(null);
  for (const o of list) if (o.shadow) { const [x, y, w, h, k] = o.shadow; gl.uniform3f(blob.u.at, o.at[0] + x, o.at[1] + y, -o.size); gl.uniform2f(blob.u.wide, w, h); gl.uniform1f(blob.u.deep, k); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
  gl.useProgram(prog.p); gl.uniformMatrix4fv(prog.u.view, false, view); gl.uniformMatrix4fv(prog.u.sun, false, sun); gl.uniform3f(prog.u.eye, 0, 0, D);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(prog.u.dark, 0); gl.uniform1i(prog.u.pic, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, blank());
  for (const o of list) {
    if (o.pic) gl.bindTexture(gl.TEXTURE_2D, o.pic.tex);
    gl.uniform1f(prog.u.kind, o.kind || 0); gl.uniform1f(prog.u.lift, o.kind === 2 ? .16 : 0); gl.uniform1f(prog.u.dim, o.dim || 0); gl.uniform3fv(prog.u.rim, o.rim || [1, 1, 1]); gl.uniform2fv(prog.u.crop, o.pic?.crop || [1, 1]);
    gl.uniformMatrix3fv(prog.u.spin, false, o.spin || o.own || euler(...o.rot)); gl.uniform3fv(prog.u.at, o.at); gl.uniform1f(prog.u.size, o.size);
    gl.bindVertexArray(o.model.vao); gl.drawElements(gl.TRIANGLES, o.model.n, gl.UNSIGNED_INT, 0);
  }
  gl.bindVertexArray(null);
}
let empty;
const blank = () => { if (!empty) { empty = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, empty); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); } return empty; };

/* ---------- photos for the plate ---------- */

const pics = new Map();
function picture(src) {
  if (pics.has(src)) return pics.get(src);
  const p = { ready: false, failed: false, crop: [1, 1] }; pics.set(src, p);
  // A dropped connection can hang for ages, so give up after a few seconds and ask again.
  p.done = new Promise(ok => {
    let tries = 0, late;
    const fail = () => { p.failed = true; pics.delete(src); ok(false); };
    const get = () => {
    const img = new Image(); let over = false; img.crossOrigin = 'anonymous'; img.referrerPolicy = 'no-referrer';
    const again = () => { if (over) return; over = true; clearTimeout(late); img.src = ''; if (++tries < 4) setTimeout(get, tries * 700); else fail(); };
    late = setTimeout(again, 7000);
    img.onerror = again;
    img.onload = () => {
      if (over) return; over = true; clearTimeout(late);
      try {
        p.tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, p.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const s = Math.min(img.width, img.height) * .94; p.crop = [s / img.width, s / img.height]; p.ready = true; ok(true);
      } catch { fail(); }
    };
    img.src = src;
    };
    get();
  });
  if (pics.size > 24) { const [old, q] = pics.entries().next().value; if (q.tex && q !== plate?.pic) { gl.deleteTexture(q.tex); pics.delete(old); } }
  return p;
}

/* ---------- the plate at the top ---------- */

const RIMS = [hex('#ff4a2e'), hex('#ffd90f'), hex('#ff5fa8'), hex('#1d7dff'), hex('#0a5c33')].map(c => c.map(v => v ** 2.2));
let plate = null;
// dishes: [{ src, food: [names] }]. onShow is told which one has landed.
function serve(spot, dishes, onShow) {
  const old = plate;
  plate = { spot, dishes, onShow, at: 0, pic: null, rim: 0, toss: -1, next: null, since: 0, tilt: [0, 0], turn: old?.turn || 0, pull: 0, held: false, land: 1, full: old?.pic ? 1 : 0, bits: old?.bits || [] };
  const it = plate;
  // The plate only changes once the new photo is here. If the next one is slow, one that's ready goes first.
  const show = async i => {
    if (!dishes[i] || plate !== it) return;
    const n = dishes.length, order = dishes.map((_, k) => (i + k) % n).filter(k => k !== it.at || !it.shown), quick = order.find(k => picture(dishes[k].src).ready);
    const ask = it.ask = {}, k = quick ?? await Promise.any(order.slice(0, 3).map(async k => { if (await picture(dishes[k].src).done) return k; throw 0; })).catch(() => -1);
    if (plate !== it || it.ask !== ask || it.toss >= 0) return;
    if (k < 0) return;
    const p = picture(dishes[k].src); i = k; it.shown = true;
    if (!it.pic) { it.pic = p; it.at = i; it.land = 0; scatter(dishes[i].food); onShow(i); }
    else { it.next = { pic: p, i }; it.toss = calm ? .5 : 0; if (calm) { land(it); it.toss = -1; } }
    if (dishes.length > 1) setTimeout(() => plate === it && picture(dishes[(i + 1) % dishes.length].src), 600);
  };
  it.pic = old?.pic || null; it.rim = old?.rim || 0;
  it.show = show; show(0);
  // No photo yet? Name the dish anyway and pile its ingredients on the plate until one turns up.
  const bare = () => { if (plate === it && !it.shown) { it.pic = null; scatter(dishes[0].food); onShow(0); } };
  if (it.pic) setTimeout(bare, 4000); else bare();
  let from = null;
  const o = { signal: (it.off = new AbortController()).signal };
  old?.off?.abort();
  spot.addEventListener('pointerdown', e => { if (e.button) return; from = e.clientX; it.moved = 0; it.held = true; }, o);
  addEventListener('pointermove', e => { if (from == null) return; const dx = e.clientX - from; it.moved = Math.max(it.moved, Math.abs(dx)); it.pull += (e.clientX - from) * .008; from = e.clientX; }, o);
  addEventListener('pointerup', () => { from = null; it.held = false; }, o); addEventListener('pointercancel', () => { from = null; it.held = false; }, o);
  spot.addEventListener('click', e => { if (it.moved > 6) { e.preventDefault(); it.moved = 0; } }, o);
  spot.addEventListener('dragstart', e => e.preventDefault(), o);
}
const land = it => { it.pic = it.next.pic; it.at = it.next.i; it.next = null; it.rim = (it.rim + 1) % RIMS.length; it.since = 0; scatter(it.dishes[it.at].food); it.onShow(it.at); };
const toss = (by = 1) => { if (plate && plate.toss < 0) plate.show((plate.at + by + plate.dishes.length) % plate.dishes.length); };
const clear = () => { plate?.off?.abort(); plate = null; };

// The food that circles the plate. It changes to suit whatever is on it.
function scatter(food) {
  const n = W < 760 ? 5 : 7, was = plate.bits;
  plate.bits = food.slice(0, n).map((name, i) => { const b = was[i]; return b && b.name === name ? b : { name, a: b?.a ?? i / n * TAU, r: 1.16 + (i * .37 % .26), z: (i % 3 - 1) * .35, k: .17 + (i * .29 % .07), grow: 0, x: 0, y: 0, vx: 0, vy: 0, t: i * 1.9, spin: [i, i * 2, i * .7], w: [.5 + i % 3 * .2, .7 - i % 2 * .3] }; });
  if (!calm) for (const b of plate.bits) { const p = Math.random() * TAU; b.vx += Math.cos(p) * 500; b.vy += 500 + Math.random() * 500; }
}

/* ---------- food drifting past the edges of the page ---------- */

let drift = [];
function strew() {
  const wide = W > 900, names = ['tomato', 'lemon', 'broccoli', 'chilli', 'strawberry', 'avocado', 'carrot', 'onion', 'mushroom', 'cheese', 'pepper', 'egg'].slice(0, wide ? 11 : 6);
  drift = names.map((name, i) => { const left = i % 2 === 0, size = (wide ? 48 : 26) * (.7 + (i * .41 % .7)); return { name, size, near: .35 + (i * .53 % .65), x: left ? i * 7 % 24 - size * .35 : W - i * 7 % 24 + size * .35, y: i / names.length, vx: 0, vy: 0, ox: 0, oy: 0, spin: [i, i * 1.3, i * .5], w: [.25 + i % 3 * .13, .35 + i % 4 * .1], t: i * 2.1 }; });
}

/* ---------- the clock ---------- */

let mouse = null, last = 0, scrolled = 0, was = 0, slow = 0, count = 0, asked = false, hop = {}, easy = 0, again = false, odd = false;
const cookers = new Map();
function push(b, x, y, reach, force, dt) { if (!mouse) return; const dx = x - mouse[0], dy = y - mouse[1], d = Math.hypot(dx, dy) || 1; if (d < reach) { const k = (1 - d / reach) * force * dt; b.vx += dx / d * k; b.vy += dy / d * k; b.spin[1] += k * .004; } }
const ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;

function frame(now) {
  asked = false;
  if (dead) return;
  const raw = (now - last) / 1000, dt = Math.min(.04, raw || .016), t = now / 1000, list = [];
  last = now;
  // If this PC can't keep up, draw it a bit less sharp.
  // The first few seconds don't count, as everything is loading. It gets one go at being sharp again.
  if (raw < .2 && now > 5000) { slow += raw; if (++count === 90) { const each = slow / 90; if (each > .024 && res > .6) { res = Math.max(.6, res * .8); size(); } else if (each < .0175 && res < 1 && ++easy === 6 && !again) { again = true; res = Math.min(1, res * 1.25); size(); } slow = count = 0; } }
  if (queue.length) { const n = queue.shift(); try { build(n); } catch (err) { console.error("Couldn't make the 3D", n, err); } }
  const y = scrollY, fast = clamp((y - was) / 60, -3, 3); was = y; scrolled += (fast - scrolled) * .2;

  if (plate) {
    const b = plate.spot.getBoundingClientRect(), R = Math.min(b.width, b.height) / 2.3;
    if (R > 20 && b.bottom > -R * .6 && b.top < HH + R) {
      const p = plate, cx = b.left + b.width / 2 - W / 2; let cy = HH / 2 - b.top - b.height / 2, flip = 0, up = 0, big = 1;
      if (!calm) { p.since += p.held || document.hidden || p.spot.matches(':focus-visible') ? 0 : dt; if (p.since > 5.5 && p.toss < 0 && p.dishes.length > 1 && !document.querySelector('dialog[open]')) { p.since = 0; toss(); } }
      if (p.toss >= 0) { const before = p.toss; p.toss += dt / 1.15; if (before < .5 && p.toss >= .5 && p.next) land(p); if (p.toss >= 1) { p.toss = -1; p.land = 0; } else { up = Math.sin(Math.PI * p.toss) * HH * .2; flip = ease(p.toss) * TAU; big = 1 + Math.sin(Math.PI * p.toss) * .1; } }
      p.land = Math.min(1, p.land + dt / 1.1); const wob = calm ? 0 : Math.exp(-p.land * 5) * Math.sin(p.land * 26) * (p.land < 1 ? 1 : 0);
      const mx = mouse ? clamp((mouse[0] - cx) / W, -.6, .6) : 0, my = mouse ? clamp((mouse[1] - cy) / HH, -.6, .6) : 0, soft = 1 - Math.exp(-dt * 5);
      p.tilt[0] += (my * -.42 - p.tilt[0]) * soft; p.tilt[1] += (mx * .7 - p.tilt[1]) * soft; p.turn += (p.pull - p.turn) * soft; if (!p.held) p.pull *= Math.exp(-dt * 1.4);
      const idle = calm ? 0 : 1, rx = 1.13 + Math.sin(t * .8) * .09 * idle + p.tilt[0] - flip + wob * .2, ry = Math.sin(t * .55) * .2 * idle + p.tilt[1] + wob * .1, spin = p.turn + Math.sin(t * .4) * .14 * idle;
      cy += up + Math.sin(t * 1.1) * R * .025 * idle;
      const at = [cx, cy, up * .5], size = R * big, china = model('plate'), food = model('food');
      // The plate leans about its middle, then turns on the spot underneath that lean.
      const rot = [rx, 0, 0], m = turnBy(euler(ry * .35, ry, ry * -.25), euler(...rot), euler(0, spin, 0));
      if (china) list.push({ model: china, at, rot, own: m, size, kind: 1, rim: RIMS[p.rim], shadow: [R * .14, -R * .42 - up, R * 1.5, R * 1.35, .5 - clamp(up / HH) * 1.2] });
      p.full += ((p.pic ? 1 : 0) - p.full) * (1 - Math.exp(-dt * 7)); if (food && p.pic && p.full > .02) list.push({ model: food, at, rot, own: m, size: size * p.full, kind: 2, pic: p.pic });
      const near = .4 + .6 * p.full;
      for (const f of p.bits) {
        const g = model(f.name); f.grow += ((g ? 1 : 0) - f.grow) * (1 - Math.exp(-dt * 6)); if (!calm) f.a += dt * .1;
        const hx = cx + Math.cos(f.a) * R * f.r * 1.02 * near, hy = cy - up + Math.sin(f.a) * R * f.r * .95 * near + (calm ? 0 : Math.sin(t * 1.3 + f.t) * R * .05);
        push(f, hx + f.x, hy + f.y, R * .6, 5200, dt); if (p.toss > .02 && p.toss < .12) { f.vy += 2600 * dt; }
        f.vx += -f.x * 26 * dt; f.vy += -f.y * 26 * dt; f.vx *= Math.exp(-dt * 2.6); f.vy *= Math.exp(-dt * 2.6); f.x += f.vx * dt; f.y += f.vy * dt;
        const go = calm ? 0 : dt * (1 + Math.hypot(f.vx, f.vy) * .006); f.spin[0] += f.w[0] * go; f.spin[1] += f.w[1] * go;
        if (g) { const s = R * f.k * f.grow * (1.25 - .25 * p.full); list.push({ model: g, at: [hx + f.x, hy + f.y, f.z * R + R * .3], rot: f.spin, size: s, shadow: [s * .3, -s * .95, s * 1.8, s * 1.6, .3 * f.grow] }); }
      }
    }
  }

  const slots = document.querySelectorAll('[data-gear]');
  if (slots.length) {
    const near = slots[0].parentElement.getBoundingClientRect();
    if (near.width && near.bottom > -100 && near.top < HH + 100) slots.forEach((el, i) => {
      const id = el.dataset.gear, spot = el.firstElementChild.getBoundingClientRect(), g = model(id); if (!g || spot.bottom < -80 || spot.top > HH + 80) return;
      const c = cookers.get(id) || { turn: 0, v: 0, jump: 0, hv: 0, dim: 0 }; cookers.set(id, c);
      const on = el.getAttribute('aria-pressed') === 'true', over = el.matches(':hover, :focus-visible'), idle = calm ? 0 : 1;
      if (hop[id]) { c.hv = calm ? 0 : 9; c.v += 9 * idle; delete hop[id]; }
      c.v += ((over ? .75 : 0) + Math.sin(t * .9 + i) * .32 * idle - c.turn) * 30 * dt; c.v *= Math.exp(-dt * 4.5); c.turn += c.v * dt;
      c.hv -= 26 * dt; c.jump += c.hv * dt; if (c.jump < 0) { c.jump = 0; c.hv = c.hv < -2.5 ? -c.hv * .42 : 0; }
      const some = document.querySelector('[data-gear][aria-pressed="true"]'); c.dim += ((some && !on && !over ? .55 : 0) - c.dim) * (1 - Math.exp(-dt * 6));
      const s = Math.min(spot.width, spot.height) * .335, x = spot.left + spot.width / 2 - W / 2, yy = HH / 2 - spot.top - spot.height / 2;
      list.push({ model: g, at: [x, yy + c.jump * s * .55 + Math.sin(t * 1.4 + i * .8) * s * .03 * idle, 0], rot: [.3, c.turn - .42, 0], size: s * (over ? 1.08 : 1), dim: c.dim, shadow: [0, -s * 1.12 - c.jump * s * .55, s * 1.9, s * .5, .75 - Math.min(.4, c.jump * .3)] });
    });
  }

  for (const f of drift) {
    const g = model(f.name); if (!g) continue;
    const span = HH + f.size * 4, sy = (((f.y * span - y * f.near * .35) % span) + span) % span - f.size * 2, hx = f.x - W / 2, hy = HH / 2 - sy;
    push(f, hx + f.ox, hy + f.oy, 190, 3600, dt); f.vy += scrolled * f.near * 900 * dt; f.vx += -f.ox * 9 * dt; f.vy += -f.oy * 9 * dt; f.vx *= Math.exp(-dt * 1.8); f.vy *= Math.exp(-dt * 1.8); f.ox += f.vx * dt; f.oy += f.vy * dt;
    const go = calm ? 0 : dt * (1 + Math.abs(scrolled) * 5 + Math.hypot(f.vx, f.vy) * .004); f.spin[0] += f.w[0] * go; f.spin[1] += f.w[1] * go;
    const bob = calm ? 0 : Math.sin(t * .9 + f.t) * 12;
    list.push({ model: g, at: [hx + f.ox, hy + f.oy + bob, -200 * (1 - f.near)], rot: f.spin, size: f.size, shadow: [f.size * .3, -f.size * .95, f.size * 1.9, f.size * 1.6, .24] });
  }
  paint(list); letters(t);
  if (!calm || queue.length) ask();
}
const turnBy = (a, b, c) => { const m3 = (p, q) => { const o = new Float32Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = p[j] * q[i * 3] + p[3 + j] * q[i * 3 + 1] + p[6 + j] * q[i * 3 + 2]; return o; }; return m3(m3(a, b), c); };
const ask = () => { if (!asked && gl) { asked = true; requestAnimationFrame(frame); } };

/* ---------- the big words ---------- */

// Each letter gets its own width, so a wave can run through them and they swell near the pointer.
let words = [];
function speak(el) { words = [...el.querySelectorAll('i')].map((i, n) => ({ el: i, n, w: 0 })); }
function letters(t) {
  if (!words.length || !words[0].el.isConnected || scrollY > HH) return;
  if (odd = !odd) return; // every other frame is plenty for these, and they're the dearest thing on the page
  for (const l of words) {
    let w = calm ? 74 : 74 + Math.sin(t * 1.7 - l.n * .55) * 22;
    if (mouse && !calm) { l.box ||= l.el.parentElement.getBoundingClientRect(); const r = l.at || (l.at = [l.el.offsetLeft + l.el.offsetWidth / 2, l.el.offsetTop + l.el.offsetHeight / 2]), d = Math.hypot(r[0] + l.el.offsetParent.getBoundingClientRect().left - (mouse[0] + W / 2), r[1] + l.el.offsetParent.getBoundingClientRect().top - (HH / 2 - mouse[1])); w += Math.max(0, 1 - d / 210) * 50; }
    w = clamp(w, 50, 140); l.w += (w - l.w) * (l.w ? .3 : 1); const to = l.w.toFixed(1); if (to !== l.was) l.el.style.fontVariationSettings = `"wdth" ${l.was = to}, "wght" 900`;
  }
  if (mouse) for (const l of words) l.at = null;
}

/* ---------- little page things ---------- */

// The dark pill slides to whichever button is picked.
function pills() { document.querySelectorAll('.seg').forEach(s => { const b = s.querySelector('[aria-pressed="true"], [aria-current="page"]'); s.classList.toggle('none', !b || !b.offsetWidth); if (b?.offsetWidth) { s.style.setProperty('--x', b.offsetLeft + 'px'); s.style.setProperty('--y', b.offsetTop + 'px'); s.style.setProperty('--w', b.offsetWidth + 'px'); s.style.setProperty('--h', b.offsetHeight + 'px'); } }); }

// The page changes colour as each part comes past.
let ground = '';
function tint() {
  const mid = HH * .55; let c = '';
  document.querySelectorAll('main > section:not([hidden]) [data-ground]').forEach(z => { const b = z.getBoundingClientRect(); if (b.top < mid && b.bottom > 0) c = z.dataset.ground; });
  if (c !== ground) { ground = c; document.documentElement.dataset.ground = c; }
}

function begin(canvas) {
  const ok = start(canvas);
  W = document.documentElement.clientWidth; HH = innerHeight; strew(); tint(); pills();
  addEventListener('resize', () => { W = document.documentElement.clientWidth; HH = innerHeight; strew(); pills(); ask(); });
  addEventListener('scroll', () => { tint(); if (calm) ask(); }, { passive: true });
  if (!calm) addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = [e.clientX - W / 2, HH / 2 - e.clientY]; lean(e); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse = null; });
  document.fonts?.ready.then(pills);
  if (ok) ask(); else document.documentElement.classList.add('no3d');
  return ok;
}

let leaning = null;
function lean(e) {
  if (e.pointerType !== 'mouse') return;
  const el = e.target.closest?.('.lean');
  if (leaning && leaning !== el) { leaning.style.setProperty('--rx', '0deg'); leaning.style.setProperty('--ry', '0deg'); }
  if (!(leaning = el)) return;
  const b = el.getBoundingClientRect(), x = clamp((e.clientX - b.left) / b.width), y = clamp((e.clientY - b.top) / b.height);
  el.style.setProperty('--ry', ((x - .5) * 22).toFixed(1) + 'deg'); el.style.setProperty('--rx', ((.5 - y) * 16).toFixed(1) + 'deg'); el.style.setProperty('--gx', (x * 100).toFixed(0) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
}
const setCalm = on => { localStorage.setItem('use-it-up-calm', on ? '1' : ''); location.reload(); };

return { begin, serve, toss, clear, speak, pills, tint, ask, jump: id => { hop[id] = true; ask(); }, setCalm, has: () => !!gl && !dead, FOODS: Object.keys(SHAPES), get calm() { return calm; } };
})();

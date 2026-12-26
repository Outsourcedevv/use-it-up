// What every meal looks like in 3D. Each one is put together from its own ingredients,
// so swapping carrots for peas changes the picture too.
'use strict';

const Dishes = (() => {
const { Mesh, TAU, hex, mix, clamp, smooth, wobble, circle, soften, rect } = Kitchen3D;

const C = Object.fromEntries(Object.entries({
  white: '#fbf8f1', cream: '#f6ecd2', milk: '#fffaf0', green: '#3fae3a', deep: '#1f6e2c', lime: '#9ed04b', pea: '#5cc23a',
  red: '#e0301e', sauce: '#c8321a', orange: '#f58a1f', carrot: '#ff7d14', yellow: '#f8bf42', yolk: '#ffb20f', gold: '#e6a83f', toast: '#dfa24d',
  crust: '#a9622a', brown: '#8a4b22', dark: '#4a2513', beige: '#e5c990', pasta: '#f3d079', rice: '#fdf9ee', pink: '#f59a9a', ham: '#f4a3a0',
  meat: '#7d4526', purple: '#a2468a', blue: '#4a56a8', curry: '#e39a22', mash: '#fbe9ab', steel: '#a9b2b6', iron: '#2c3032', wood: '#c98d50',
  chicken: '#dda56c', salmon: '#ff8a5e', prawn: '#ff8f6b', honey: '#e8920c', wrap: '#f1d9a6', char: '#7a4a1e', onion: '#f3e4ee', skin: '#8f5a2c'
}).map(([k, v]) => [k, hex(v)]));

// Crockery colours, chosen to pop against each card.
const WARE = { white: '#fdfcf7', pink: '#ff6fa8', blue: '#3b8cff', yellow: '#ffd21f', green: '#0fa958', orange: '#ff7a2f', teal: '#13b5b1' };

const SHOWS = [['blue', 'pink'], ['blue', 'yellow'], ['blue', 'yellow'], ['pink', 'orange'], ['pink', 'orange']]; // by card colour: yellow, red, pink, sky, violet

class Dish extends Mesh {
  constructor(seed) { super(seed); this.top = () => .1; this.R = 1; }
  n(a, b) { return a + (b - a) * this.rnd(); }
  turn() { return this.rnd() * TAU; }

  // Builds something, then moves it all together.
  group(o, fn) {
    const from = this.v.length, keep = this.top, put = Mesh.place(o), turn = Mesh.place({ rot: o.rot });
    fn();
    this.top = keep;
    for (let i = from; i < this.v.length; i += 12) {
      const p = put([this.v[i], this.v[i + 1], this.v[i + 2]]), n = turn([this.v[i + 3], this.v[i + 4], this.v[i + 5]]);
      for (let k = 0; k < 3; k++) { this.v[i + k] = p[k]; this.v[i + 3 + k] = n[k]; }
    }
    return this;
  }

  /* ----- plates, bowls and tins ----- */
  // Swaps a colour that would vanish into its card or the green page.
  ware(col) { const good = SHOWS[this.tile] || []; return col === 'white' || !good.length || good.includes(col) ? col : good[Math.floor(this.rnd() * good.length)]; }
  plate(col = 'white', r = 1) {
    col = this.ware(col);
    const c = hex(WARE[col]), w = hex(WARE.white);
    this.form({ out: circle(64, r), c: (p, k) => col === 'white' ? w : k > 1.02 ? c : mix(w, c, .08), m: 'china', pro: [[0, 0], [.85, 0], [.95, .02], [1.28, .14], [1.4, .2], [1.42, .23], [1.38, .25], [1.28, .2], [1.12, .12], [1.02, .085], [.9, .075], [0, .075]] });
    this.top = () => .08; this.R = 1.02 * r;
  }
  bowl(col = 'blue', fill, m = 'wet', level = .58) {
    col = this.ware(col);
    const c = hex(WARE[col]), w = hex(WARE.white);
    this.form({ out: circle(64), m: 'china', c: (p, k) => p[1] > .1 && this.inside ? w : c, pro: [[0, 0], [.6, 0], [.66, .05], [1.02, .2], [1.32, .52], [1.45, .84], [1.44, .88], [1.39, .88]] });
    this.form({ out: circle(64), m: 'china', c: w, pro: [[1.39, .88], [1.35, .8], [1.24, .54], [.95, .26], [.5, .14], [0, .13]] });
    this.R = 1.12;
    if (fill) this.fill(fill, level, m);
  }
  fill(c, y, m = 'wet', r) {
    if (this.wide) { this.slab({ out: rect(1.5, 1.0, 3), h: .1, edge: .03, at: [0, y - .05, 0], c: typeof c === 'string' ? C[c] : c, m }); this.top = () => y; return; }
    r = r || 1.0 + .28 * smooth(.3, .75, y);
    this.heap({ r, c: typeof c === 'string' ? C[c] : c, m, top: (x, z) => y + .018 * wobble(x * 2, z * 2, 0, 4) });
    this.top = () => y + .01;
  }
  board() {
    this.slab({ out: rect(1.65, 1.08, 3), h: .14, at: [0, .07, 0], c: (p) => mix(C.wood, C.brown, .22 + .22 * Math.sin(p[2] * 16 + Math.sin(p[0] * 2) * 1.5)), m: 'wood', edge: .05 });
    this.top = () => .145; this.R = 1;
  }
  tin(c = 'steel', depth = .24) {
    const col = C[c] || hex(WARE[c]), m = C[c] ? 'metal' : 'china';
    this.form({ out: rect(1.6, 1.1, 3), c: col, m, pro: [[0, 0], [.86, 0], [.92, .03], [.98, depth], [1.06, depth + .02], [1.06, depth + .05], [.96, depth + .04], [.9, .06], [.84, .035], [0, .035]] });
    this.top = () => .05; this.R = 1.02; this.wide = 1.42;
  }
  pan() {
    this.form({ out: circle(64), c: C.iron, m: 'metal', pro: [[0, 0], [1.2, 0], [1.28, .04], [1.42, .34], [1.44, .37], [1.38, .37], [1.24, .08], [1.15, .05], [0, .05]] });
    this.tube({ path: [[1.3, .3, 0], [1.8, .38, 0], [2.35, .42, 0]], r: t => .1 + .03 * t - (t > .97 ? .1 : 0), flat: .55, c: C.iron, m: 'metal', nu: 10, nv: 20 });
    this.top = () => .07; this.R = 1.1;
  }

  /* ----- spreading things about ----- */
  scatter(n, fn, R = this.R, lift = 0) {
    const off = this.turn(), wide = this.wide || 1;
    for (let i = 0; i < n; i++) {
      const a = off + i * 2.39996, r = R * Math.sqrt((i + .5) / n) * this.n(.88, 1.06), x = Math.cos(a) * r * wide, z = Math.sin(a) * r;
      fn([x, this.top(x, z) + lift, z], this.turn(), i);
    }
    return this;
  }
  put(id, n, R, lift) { if (id && n) this.scatter(n, (at, t, i) => this.bit(id, at, t, i), R, lift); return this; }
  // a rounded heap to pile things on
  hill(c, r, h, m = 'food', bump = .03, x0 = 0, z0 = 0) {
    const base = this.top(x0, z0), f = (x, z) => { const d = Math.hypot(x, z) / r; return base + h * (1 - d * d) ** 1 * (d < 1 ? 1 : 0) + bump * wobble(x * 4, z * 4, 0, 3) * (d < 1 ? 1 : 0); };
    this.heap({ at: [x0, 0, z0], r, c: typeof c === 'string' ? C[c] : c, m, top: f });
    const under = this.top;
    this.top = (x, z) => Math.max(under(x, z), f(x - x0, z - z0));
  }
  grains(c, n, size, long = 1, R = this.R, x0 = 0, z0 = 0) {
    const off = this.turn(), wide = this.wide || 1;
    for (let i = 0; i < n; i++) { const a = off + i * 2.39996, r = R * Math.sqrt((i + .5) / n), x = x0 + Math.cos(a) * r * wide, z = z0 + Math.sin(a) * r;
      this.ball({ r: [size * long, size, size], at: [x, this.top(x, z) + size * .4, z], rot: [this.n(-.5, .5), this.turn(), this.n(-.4, .4)], c: mix(C[c], C.crust, this.rnd() * .1), nu: 6, nv: 4, m: 'smooth' }); }
  }
  rice(x0 = 0, z0 = 0, r = .75, h = .34, n = 420) { this.hill('rice', r, h, 'food', .03, x0, z0); const w = this.wide; this.wide = 1; this.grains('rice', n, .026, 2.4, r * .97, x0, z0); this.wide = w; }
  crumbs(n, c = 'gold', s = .06, R = this.R) { this.scatter(n, at => this.ball({ r: this.n(.5, 1.3) * s, at, lump: .3, c: mix(C[c], C.crust, this.rnd() * .5), m: 'crisp', nu: 7, nv: 5 }), R); }
  herbs(n = 26, R = this.R * .9, lift = .02) { this.scatter(n, (at, t) => this.leaf({ l: this.n(.03, .06), w: .025, at, rot: [this.n(-.4, .4), t, 0], c: mix(C.deep, C.pea, this.rnd() * .6) }), R, lift); }
  drizzle(c, pts, r = .035, m = 'smooth') { this.tube({ path: pts, r: t => r * (.7 + .5 * Math.sin(t * 9) ** 2) * (t < .02 || t > .98 ? .1 : 1), flat: .5, c: C[c], m, nv: 50 }); }

  /* ----- bready things ----- */
  toast(o = {}) {
    const out = soften([[-.62, -.55], [0, -.58], [.62, -.55], [.66, 0], [.62, .32], [.74, .5], [.6, .74], [.3, .7], [0, .74], [-.3, .7], [-.6, .74], [-.74, .5], [-.62, .32], [-.66, 0]], 2);
    this.slab({ out, h: .17, edge: .07, c: (p, k) => k > .93 ? C.crust : mix(C.toast, C.gold, clamp(.5 + wobble(p[0] * 3, p[2] * 3, 0, 5))), m: 'crisp', ...o, at: o.at || [0, .16, 0] });
  }
  roll(o, fills) { // half a wrap with the filling showing at the cut end
    this.group(o, () => {
      this.form({ out: circle(36), m: 'bready', c: p => { const s = wobble(p[0] * 5, p[1] * 6, p[2] * 5, 7); return s > .28 ? mix(C.wrap, C.char, clamp((s - .28) * 1.8)) : C.wrap; }, pro: [[0, 0], [.2, .01], [.29, .06], [.33, .2], [.34, .6], [.34, 1.12], [.33, 1.15], [.3, 1.15], [.29, 1.1], [0, 1.08]] });
      this.tube({ path: [0, 1, 2, 3, 4, 5, 6].map(i => [Math.cos(i * .75) * (.3 - i * .028), 1.13, Math.sin(i * .75) * (.3 - i * .028)]), r: .02, c: C.wrap, m: 'bready' });
      this.top = () => 1.1; const w = this.wide; this.wide = 1;
      fills.filter(Boolean).forEach((f, i) => this.group({ at: [0, .5, 0], s: .55 }, () => { this.top = () => 1.16; this.put(f, 5, .38); }));
      this.wide = w;
    });
  }
  wedge(o, fill, extras = []) {
    const out = soften([[-.62, .5], [-.3, -.12], [0, -.72], [.3, -.12], [.62, .5], [.32, .64], [0, .68], [-.32, .64]], 2);
    this.group(o, () => {
      const skin = p => { const s = wobble(p[0] * 7, 0, p[2] * 7, this.seed); return mix(mix(C.wrap, C.gold, .35), C.brown, clamp(s * 1.7 - .1)); };
      this.slab({ out, h: .07, at: [0, .035, 0], c: skin, m: 'crisp' });
      this.slab({ out: out.map(p => { const k = .97 + .09 * wobble(p[0] * 6, p[1] * 6, 0, 2); return [p[0] * k, p[1] * k]; }), h: .1, at: [0, .11, 0], c: C[fill], m: 'wet' });
      extras.filter(Boolean).forEach((id, k) => { for (let i = 0; i < 4; i++) { const t = (i + .5) / 4 - .5; this.group({ at: [t * 1.1, .02, .56 - Math.abs(t) * .15], s: .7 }, () => this.bit(id, [0, .13 + k * .02, 0], this.turn(), i)); } });
      this.slab({ out, h: .07, at: [0, .19, 0], c: skin, m: 'crisp' });
    });
  }
  pancake(r, y, x = 0, z = 0, c = 'gold') {
    this.slab({ out: circle(44, r).map(p => { const k = 1 + .05 * wobble(p[0] * 2, p[1] * 2, y * 9, 2); return [p[0] * k, p[1] * k]; }), h: .13, edge: .045, at: [x, y, z], c: (p, k) => k > .975 ? mix(C.beige, C.gold, .35) : mix(C[c], C.crust, clamp(.35 + .8 * wobble(p[0] * 4, y * 7, p[2] * 4, 2))), m: 'bready' });
  }

  /* ----- pasta ----- */
  spaghetti(c = 'pasta', n = 30, R = .92, h = .42) {
    const col = C[c];
    for (let i = 0; i < n; i++) {
      const a0 = this.turn(), k = this.n(.25, 1), r0 = R * k, y0 = this.top(0, 0) + .05, pts = [], steps = 12, dir = this.rnd() < .5 ? 1 : -1, ox = this.n(-.12, .12), oz = this.n(-.12, .12), lay = this.n(.25, 1);
      for (let s = 0; s <= steps; s++) { const t = s / steps, a = a0 + dir * t * this.n(3.6, 4.4), r = r0 * (1 + .18 * Math.sin(t * 7 + i)); const x = ox + Math.cos(a) * r, z = oz + Math.sin(a) * r, d = Math.min(1, Math.hypot(x, z) / (R * 1.1)); pts.push([x, y0 + h * (1 - d * d) * lay + .02 * Math.sin(t * 11 + i), z]); }
      this.tube({ path: pts, r: .036, c: mix(col, C.gold, this.rnd() * .2), nu: 6, nv: 44, m: 'smooth' });
    }
    const base = this.top(0, 0); this.top = (x, z) => base + .05 + h * Math.max(0, 1 - (x * x + z * z) / (R * R * 1.2));
  }
  penne(c = 'pasta', n = 60, R = .95, h = .36, short = false) {
    const base = this.top;
    this.hill(c, R, h * .75, 'smooth', .03);
    this.scatter(n, (at, t) => { const l = short ? .11 : .17, b = this.n(-.35, .35), pts = short
        ? [[-l, 0, 0], [-l * .6, .05, .04], [0, .07, .055], [l * .6, .05, .04], [l, 0, 0]] : [[-l, 0, 0], [0, 0, 0], [l, 0, 0]];
      this.tube({ path: pts, r: short ? .05 : .062, at, rot: [this.n(-.5, .5), t, b], c: mix(C[c], C.gold, this.rnd() * .25), nu: 9, nv: short ? 8 : 4, m: 'smooth' });
      if (!short) this.tube({ path: pts, r: .046, at, rot: [0, t, b], c: mix(C[c], C.crust, .45), nu: 7, nv: 2, m: 'smooth' }); }, R * .96, .045);
    return base;
  }

  /* ----- one piece of each food ----- */
  bit(id, at, t = 0, i = 0) {
    const [x, y, z] = at, r = (a, b) => this.n(a, b), lean = r(-.35, .35), up = h => [x, y + h, z];
    const disc = (R, h, c, m = 'wet') => this.slab({ out: circle(18, R), h, at: up(h * .6), rot: [lean, t, r(-.3, .3)], c, m });
    const cube = (s, c, m = 'food', e = .35) => this.block({ r: [s * r(.85, 1.2), s * r(.75, 1), s * r(.85, 1.1)], e, lump: .08, at: up(s * .7), rot: [lean, t, r(-.3, .3)], c, m, nu: 16, nv: 8 });
    switch (id) {
      case 'carrot': return disc(r(.11, .15), .06, (p, k) => k < .45 ? mix(C.carrot, C.yellow, .3) : C.carrot);
      case 'parsnip': return disc(r(.1, .15), .07, (p, k) => k < .4 ? C.cream : C.beige);
      case 'peas': return this.ball({ r: .068, at: up(.045), c: mix(C.pea, C.green, r(0, .5)), m: 'wet', nu: 10, nv: 6 });
      case 'frozen_veg': return this.bit(['carrot', 'peas', 'sweetcorn', 'peas'][i % 4], at, t, i);
      case 'sweetcorn': return this.block({ r: [.05, .045, .038], e: .6, at: up(.04), rot: [lean, t, 0], c: C.yellow, m: 'wet', nu: 8, nv: 5 });
      case 'pepper': { const c = [C.red, C.yellow, C.green][i % 3]; return this.tube({ path: [[-.2, 0, 0], [-.1, .02, .07], [0, .03, .09], [.1, .02, .07], [.2, 0, 0]], r: s => .05 * (s < .03 || s > .97 ? .3 : 1), flat: .55, at: up(.05), rot: [lean, t, r(-.3, .3)], c, m: 'wet', nv: 10 }); }
      case 'onion': return this.tube({ path: [[-.17, 0, 0], [-.1, .01, .1], [0, .02, .14], [.1, .01, .1], [.17, 0, 0]], r: .024, flat: 1.4, at: up(.04), rot: [lean, t, 0], c: mix(C.onion, C.purple, i % 2 ? .35 : .05), m: 'wet', nv: 10 });
      case 'leek': return this.tube({ path: Array.from({ length: 9 }, (_, k) => [Math.cos(k / 8 * TAU) * .11, 0, Math.sin(k / 8 * TAU) * .11]), r: .03, at: up(.03), rot: [lean, t, 0], c: mix(C.lime, C.cream, r(.1, .7)), m: 'wet', nv: 14, nu: 6 });
      case 'spring_onion': return this.tube({ path: Array.from({ length: 8 }, (_, k) => [Math.cos(k / 7 * TAU) * .048, 0, Math.sin(k / 7 * TAU) * .048]), r: .017, at: up(.02), rot: [lean * 1.6, t, 0], c: mix(C.pea, C.cream, i % 3 ? .1 : .6), m: 'wet', nv: 10, nu: 5 });
      case 'celery': return this.tube({ path: [[-.08, 0, 0], [0, .03, 0], [.08, 0, 0]], r: .045, flat: .6, at: up(.03), rot: [lean, t, 0], c: C.lime, m: 'wet' });
      case 'broccoli':
        return this.group({ at: up(.05), rot: [r(-.5, .5), t, r(-.5, .5)], s: r(.85, 1.15) }, () => {
          this.tube({ path: [[0, -.05, 0], [0, .06, 0], [0, .12, 0]], r: s => .05 + .03 * s, c: C.lime, nu: 8, nv: 5 });
          for (let k = 0; k < 8; k++) { const a = k * 2.4, q = k ? .1 : 0; this.ball({ r: .085, lump: .35, freq: 26, at: [Math.cos(a) * q, .17 - q * .3 + (k ? 0 : .04), Math.sin(a) * q], c: mix(C.deep, C.green, r(.1, .7)), nu: 14, nv: 9, m: 'dry' }); }
        });
      case 'spinach': return this.leaf({ l: r(.13, .19), w: r(.08, .12), at: up(.03), rot: [r(-.4, .4), t, r(-.4, .4)], bend: r(.2, .8), c: mix(C.deep, C.green, r(0, .5)) });
      case 'cabbage': case 'kale': case 'lettuce': return this.leaf({ l: r(.14, .22), w: r(.1, .16), at: up(.03), rot: [r(-.5, .5), t, r(-.5, .5)], bend: r(.4, 1), c: mix(id === 'kale' ? C.deep : C.lime, id === 'kale' ? C.green : C.cream, r(0, .45)) });
      case 'courgette': case 'cucumber': return disc(r(.13, .16), .045, (p, k) => k > .86 ? C.deep : mix(C.lime, C.cream, k < .5 ? .75 : .5));
      case 'tomato': return this.form({ out: circle(20), m: 'wet', at: up(.02), rot: [lean, t, r(-.3, .3)], c: (p, k) => p[1] > .118 ? (k > .118 ? C.red : k > .06 ? mix(C.red, C.orange, .25) : mix(C.red, C.orange, .55)) : C.red, pro: [[0, 0], [.07, .012], [.12, .05], [.14, .1], [.138, .12], [.12, .125], [.09, .12], [.06, .125], [0, .122]] });
      case 'mushroom': return this.slab({ out: soften([[-.16, .02], [-.12, .12], [0, .16], [.12, .12], [.16, .02], [.05, 0], [.045, -.12], [0, -.14], [-.045, -.12], [-.05, 0]], 2), h: .045, at: up(.03), rot: [lean, t, r(-.3, .3)], c: (p, k) => k > .9 ? C.skin : mix(C.beige, C.crust, .12), m: 'wet' });
      case 'potato': return cube(r(.12, .16), mix(C.gold, C.yellow, r(0, .5)), 'crisp', .4);
      case 'boiled_potato': return cube(r(.13, .18), mix(C.mash, C.gold, r(.2, .5)), 'food', .5);
      case 'sweet_potato': return cube(r(.12, .15), mix(C.orange, C.crust, r(0, .3)), 'crisp', .4);
      case 'chickpeas': return this.ball({ r: .085, lump: .14, at: up(.06), c: mix(C.beige, C.gold, r(0, .4)), m: 'food', nu: 10, nv: 7 });
      case 'kidney_beans': case 'baked_beans': case 'butter_beans': {
        const [s, c] = { kidney_beans: [.1, mix(C.red, C.dark, .62)], baked_beans: [.09, mix(C.orange, C.crust, .3)], butter_beans: [.13, C.cream] }[id];
        return this.tube({ path: [[-s, 0, 0], [-s * .5, 0, s * .28], [0, 0, s * .36], [s * .5, 0, s * .28], [s, 0, 0]], r: q => s * .58 * Math.sqrt(Math.max(.004, 1 - (2 * q - 1) ** 2)), at: up(s * .4), rot: [lean, t, r(-.3, .3)], c, m: 'wet', nu: 9, nv: 9 }); }
      case 'egg': return this.ball({ r: [r(.12, .2), r(.07, .11), r(.1, .16)], lump: .4, at: up(.05), rot: [lean, t, 0], c: mix(C.yellow, C.cream, r(.1, .5)), m: 'wet' });
      case 'cheese': return this.tube({ path: [[-.1, 0, 0], [0, r(0, .04), r(-.03, .03)], [.1, 0, 0]], r: .017, at: up(.02), rot: [lean, t, r(-.2, .2)], c: mix(C.yellow, C.orange, r(0, .3)), m: 'smooth', nu: 5, nv: 4 });
      case 'feta': return cube(r(.05, .085), C.white, 'dry', .3);
      case 'mozzarella': return this.ball({ r: [r(.12, .2), .035, r(.12, .18)], lump: .2, at: up(.015), rot: [0, t, 0], c: mix(C.milk, C.cream, r(0, .5)), m: 'wet' });
      case 'halloumi': return this.block({ r: [.24, .05, .14], e: .25, at: up(.06), rot: [lean * .5, t, r(-.15, .15)], c: p => Math.abs(p[1]) > .03 ? mix(C.gold, C.crust, clamp(.3 + wobble(p[0] * 9, 0, p[2] * 9, 3))) : C.cream, m: 'crisp' });
      case 'ham': return this.sheet(10, 6, (u, v) => [(u - .5) * .36, .05 * Math.sin(u * 9) + .02, (v - .5) * .22], { at: up(.04), rot: [lean, t, 0], c: mix(C.ham, C.white, .1), m: 'wet' });
      case 'bacon': return this.sheet(22, 5, (u, v) => [(u - .5) * .52, .045 * Math.sin(u * 17), (v - .5) * .16], { at: up(.06), rot: [lean * .4, t, 0], c: (p, u, v) => Math.abs(v - .55) < .12 || v > .88 ? mix(C.cream, C.pink, .35) : mix(C.red, C.brown, .55), m: 'wet' });
      case 'chorizo': return disc(r(.13, .16), .045, (p, k) => mix(mix(C.sauce, C.dark, .4), C.pink, .55 * clamp(wobble(p[0] * 16, 0, p[2] * 16, i))));
      case 'black_pudding': return disc(.24, .13, (p, k) => mix(mix(C.dark, [0, 0, 0], .35), C.crust, clamp(wobble(p[0] * 11, 0, p[2] * 11, i + 4))), 'crisp');
      case 'sausage': return this.banger(up(.1), t, .85);
      case 'chicken': case 'cooked_chicken': return cube(r(.13, .18), mix(C.chicken, C.crust, r(0, .4)), 'crisp', .6);
      case 'beef': case 'lamb': return cube(r(.14, .18), mix(C.meat, C.dark, r(0, .4)), 'food', .55);
      case 'mince': return this.ball({ r: r(.05, .09), lump: .4, at: up(.03), c: mix(C.meat, C.dark, r(0, .5)), m: 'food', nu: 8, nv: 6 });
      case 'tuna': return this.block({ r: [r(.08, .14), .04, .06], e: .5, lump: .25, at: up(.03), rot: [lean, t, 0], c: mix(C.beige, C.pink, r(.1, .4)), m: 'dry', nu: 10, nv: 6 });
      case 'tofu': return cube(.12, p => Math.max(Math.abs(p[0]), Math.abs(p[2])) > .1 ? C.gold : C.cream, 'crisp', .25);
      case 'prawns': return this.tube({ path: Array.from({ length: 8 }, (_, k) => { const a = k / 7 * 4.1; return [Math.cos(a) * .15, .02 * k / 7, Math.sin(a) * .15]; }), r: s => .078 * (1 - s * .55) * (s < .04 ? .5 : 1) * (1 + .07 * Math.sin(s * 40)) + (s > .92 ? .02 : 0), at: up(.08), rot: [lean, t, r(-.3, .3)], c: (p, u, v) => Math.sin(v * 40) > .3 ? mix(C.prawn, C.red, .3) : mix(C.prawn, C.white, .45), m: 'wet', nu: 10, nv: 34 });
      case 'banana': return disc(.13, .06, (p, k) => k < .35 ? mix(C.cream, C.gold, .6) : mix(C.cream, C.yellow, .4));
      case 'apple': return this.block({ r: [.16, .07, .075], e: .7, at: up(.06), rot: [lean, t, r(-.3, .3)], c: p => p[2] > .05 ? C.red : C.cream, m: 'wet' });
      case 'berries': case 'frozen_berries': {
        if (i % 3) return this.ball({ r: .085, at: up(.06), c: mix(C.blue, C.dark, i % 3 === 1 ? .35 : .55), m: 'food', nu: 12, nv: 8 });
        return this.tube({ path: [[0, .16, 0], [0, .08, 0], [0, 0, 0], [0, -.08, 0]], r: s => .125 * Math.sin(Math.PI * (.12 + .86 * s) ** .8), at: up(.09), rot: [r(1, 1.8), t, 0], c: (p, u, v) => v < .1 ? C.pea : mix(C.red, C.orange, .12), m: 'wet', nu: 16, nv: 14 }); }
      case 'avocado': return this.tube({ path: [[-.26, 0, 0], [-.13, .02, .1], [0, .03, .13], [.13, .02, .1], [.26, 0, 0]], r: s => .075 * Math.sin(Math.PI * clamp(s, .04, .96)) ** .6, flat: .6, at: up(.05), rot: [0, t, 0], c: (p, u) => u > .1 && u < .4 ? C.green : mix(C.lime, C.yellow, .4), m: 'smooth', nu: 12, nv: 14 });
      case 'lemon': return this.form({ out: circle(20), at: up(.12), rot: [1.15, t, 0], m: 'wet', c: (p, k, a) => p[1] > .1 && k < .15 ? (Math.abs(Math.sin(a * TAU * 4)) < .16 ? C.cream : C.yellow) : p[1] > .1 ? C.cream : mix(C.yellow, C.yolk, .2), pro: [[0, -.12], [.05, -.1], [.12, -.05], [.17, .03], [.18, .1], [.175, .112], [.15, .11], [.14, .108], [0, .108]] });
      case 'chips': return this.block({ r: [r(.24, .36), .055, .055], e: .22, at: up(.06), rot: [lean, t, r(-.25, .25)], c: p => mix(C.yellow, C.crust, Math.abs(p[0]) > .24 ? .45 : .12), m: 'crisp', nu: 14, nv: 8 });
      case 'fish_fingers': return this.block({ r: [.12, .2, .1], e: .3, at: up(.05), rot: [0, t, 0], c: p => p[1] > .16 && Math.hypot(p[0], p[2]) < .1 ? C.white : mix(C.gold, C.orange, .35), m: 'crisp' });
      case 'gnocchi': return this.ball({ r: [.13, .085, .09], at: up(.07), rot: [lean, t, 0], c: p => mix(C.mash, C.crust, clamp(.15 + .5 * Math.sin(p[0] * 60))), m: 'crisp', nu: 18, nv: 8 });
      case 'bread': case 'garlic_bread': return this.group({ at: up(.12), rot: [.25, t, 0], s: .55 }, () => this.toast({ at: [0, 0, 0] }));
      case 'pesto': return this.ball({ r: [.09, .03, .08], lump: .35, at: up(.01), c: mix(C.green, C.deep, r(0, .6)), m: 'wet', nu: 9, nv: 6 });
      default: return this;
    }
  }
  banger(at, t, s = 1) { this.tube({ path: [[-.42, 0, 0], [-.22, .02, .05], [0, .03, .07], [.22, .02, .05], [.42, 0, 0]], r: q => .125 * Math.min(1, Math.sqrt(Math.max(.002, 1 - Math.abs(2 * q - 1) ** 7))), at, rot: [0, t, 0], s, c: p => mix(C.crust, C.dark, clamp(.12 + .7 * wobble(p[0] * 7, p[1] * 8, p[2] * 8, 6))), m: 'wet', nu: 14, nv: 26 }); }
  friedEgg(x, z, s = 1, y = this.top(x, z)) {
    this.heap({ at: [x, y, z], s, r: .42, edge: .16, k: x * 7 + 1, c: (p) => Math.hypot(p[0], p[2]) > .4 ? mix(C.white, C.gold, .35) : C.white, m: 'wet', top: (a, b, d) => .055 * (1 - d ** 3) + .012 * wobble(a * 6, b * 6, 0, 3), nu: 34, nv: 10 });
    this.ball({ r: [.16 * s, .11 * s, .16 * s], at: [x + .03, y + .05 * s, z], c: C.yolk, m: [.12, 0, 0], nu: 20, nv: 12 });
  }
  scramble(x, z, n, R, base) { const keep = this.top; this.top = () => base; const w = this.wide; this.wide = 1; const g = this.group({ at: [x, 0, z] }, () => { this.top = (a, b) => base + .2 * Math.max(0, 1 - (a * a + b * b) / (R * R)); this.put('egg', n, R); }); this.wide = w; this.top = keep; return g; }
  mash(r, h, ridged, brown = 0, wide = 1) {
    const base = this.top(0, 0), f = (x, z) => { const d = Math.hypot(x, z) / r; return base + h * (1 - d ** 3) + (ridged ? .045 * Math.sin(x * 19 + Math.sin(z * 4)) : .05 * wobble(x * 4, z * 4, 0, 5)); };
    if (wide > 1) this.form({ out: rect(1.42, .95, 3), m: 'food', c: p => mix(C.mash, C.crust, clamp(brown * (.5 + .9 * Math.sin(p[0] * 19 + Math.sin(p[2] * 4)) * .5 + .4 * wobble(p[0] * 3, p[2] * 3, 0, 2)))), pro: [[1, base], ...Array.from({ length: 22 }, (_, i) => [1 - (i + 1) / 22, base + h])] });
    else this.heap({ r, c: p => mix(C.mash, C.crust, clamp(brown * (.4 + .8 * wobble(p[0] * 4, p[2] * 4, 0, 2)))), m: 'food', top: f, nu: 60, nv: 24 });
    this.top = wide > 1 ? () => base + h : f;
  }
}

/* ---------- the meals ---------- */
// r(0) is the food being used for the first ingredient, and so on. It is null if it is being left out.

const beans = (d, id, n, R) => d.put(id, n, R);
const curry = (ware, c, main) => (d, r) => { d.bowl(ware, C[c]); d.fill(C[c], .6); d.rice(-.62, -.35, .62, .34, 330); d.R = .8; d.group({ at: [.28, 0, .28] }, () => { d.top = () => .59; main(d, r); }); d.herbs(18, .9, .03); };
const soup = (ware, c, main) => (d, r) => { d.bowl(ware, c); main(d, r); };
const wrapPlate = (ware, fills) => (d, r) => { d.plate(ware); const f = fills(r); d.roll({ at: [-.72, .4, -.28], rot: [0, -.75, -1.3], s: 1.12 }, f); d.roll({ at: [-.02, .44, -.62], rot: [0, -.95, -1.12], s: 1.12 }, f); };

const LOOKS = {
  'microwave-scrambled-eggs-on-toast'(d, r) { d.plate('orange'); d.toast({ at: [-.34, .17, .12], rot: [0, .3, 0] }); d.toast({ at: [.42, .25, -.1], rot: [0, -.4, -.12] }); d.scramble(0, .02, 46, .72, .3); if (r(3)) { d.top = () => .52; d.put('cheese', 16, .5); } d.top = () => .5; d.herbs(20, .55); },
  'loaded-beans-on-toast'(d, r) { d.plate('blue'); d.toast({ at: [-.4, .17, .1], rot: [0, .3, 0] }); d.toast({ at: [.42, .2, -.1], rot: [0, -.35, -.05] }); d.top = () => .24; d.hill(mix(C.sauce, C.orange, .45), .84, .2, 'wet'); beans(d, 'baked_beans', 74, .82); if (r(2)) d.put('cheese', 26, .5, .07); },
  'jacket-potato-with-beans'(d, r) {
    d.plate('green'); d.ball({ r: [.95, .5, .66], lump: .05, at: [0, .5, 0], c: p => p[1] > .32 && Math.abs(p[2]) < .34 ? C.mash : mix(C.skin, C.crust, .5), m: 'crisp', nu: 40, nv: 26 });
    d.top = (x, z) => .92 - x * x * .3 - z * z * .4; d.scatter(14, (at) => d.ball({ r: d.n(.08, .14), lump: .35, at, c: C.mash }), .4); d.top = (x, z) => 1.0 - .75 * (x * x + z * z); d.put('baked_beans', 46, .55); d.top = () => .1; d.group({ at: [.55, 0, .75] }, () => { d.top = () => .1; d.hill(mix(C.sauce, C.orange, .45), .42, .08, 'wet'); d.put('baked_beans', 24, .4); }); if (r(2)) { d.top = (x, z) => 1.06 - .7 * (x * x + z * z); d.put('cheese', 26, .42); } },
  'chilli-bean-sweet-potato'(d, r) {
    d.plate('blue'); for (const [x, z, t] of [[-.42, .05, .5], [.48, -.05, .7]]) d.group({ at: [x, .06, z], rot: [0, t, 0] }, () => { d.form({ out: circle(36).map(p => [p[0] * .42, p[1] * .82]), m: 'crisp', c: (p, k) => k > .88 ? mix(C.purple, C.brown, .6) : mix(C.orange, C.carrot, .5), pro: [[0, 0], [.5, .03], [.85, .15], [1, .3], [1, .36], [.92, .38], [.7, .33], [0, .3]] }); d.top = () => .36; const w = d.wide; d.wide = .55; d.put('kidney_beans', 24, .62); if (r(3)) d.put('cheese', 14, .5, .1); if (r(4)) d.ball({ r: [.17, .09, .17], lump: .1, at: [0, .52, 0], c: C.white, m: 'smooth' }); d.wide = w; });
    d.herbs(16, .9); },
  'tuna-mayo-wrap': wrapPlate('yellow', r => ['tuna', r(3), r(4), r(5)]),
  'lemony-chickpea-salad'(d, r) { d.bowl('orange', C.lime, 'wet', .45); d.hill('lime', 1.1, .25, 'wet'); d.put('chickpeas', 40, 1.05); d.put(r(1), 14, .95, .06); d.put('cucumber', 14, .95, .08); if (r(4)) d.put('feta', 16, .85, .13); d.herbs(26, 1, .15); d.put('lemon', 1, .5, .2); },
  'kettle-couscous-bowl'(d, r) { d.bowl('pink', C.beige, 'dry', .5); d.hill('beige', 1.12, .25, 'dry'); d.grains('beige', 480, .034, 1, 1.14); d.put(r(2), 14, .9, .02); if (r(3)) d.put('chickpeas', 14, .9, .03); if (r(4)) d.put('feta', 14, .8, .05); if (r(5)) d.put('lemon', 1, .6, .1); d.herbs(20, .9, .05); },
  'two-minute-quesadilla'(d, r) { d.plate('green'); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .5; d.wedge({ at: [Math.sin(a) * .5, .1 + (i % 2) * .05, Math.cos(a) * .5], rot: [i % 2 ? .06 : 0, a, 0], s: .86 }, 'yellow', [r(2), r(3), r(4)]); } },
  'avocado-toast'(d, r) { d.plate('pink'); for (const [x, z, t, y] of [[-.42, .12, .25, .17], [.45, -.1, -.3, .2]]) d.group({ at: [x, y, z], rot: [0, t, 0] }, () => { d.toast({ at: [0, 0, 0] }); d.top = () => .09; d.hill(mix(C.lime, C.yellow, .25), .6, .1, 'wet', .06); for (let i = 0; i < 4; i++) d.bit('avocado', [0, .15, -.33 + i * .2], .1, i); if (r(3)) d.put('tomato', 4, .42, .12); if (r(4)) d.put('feta', 8, .45, .12); d.herbs(10, .45, .16); }); },
  'microwave-egg-fried-rice': friedRice('teal'),
  'leftover-fried-rice': friedRice('pink'),
  'peanut-butter-noodles'(d, r) { d.bowl('green', mix(C.crust, C.gold, .4), 'wet', .5); d.spaghetti('toast', 34, 1.05, .42); if (r(4)) d.put('cucumber', 8, .7, .03); if (r(5)) d.put('spring_onion', 22, .8, .05); d.crumbs(20, 'gold', .045, .7); },
  'microwave-porridge'(d, r) { d.bowl('blue', C.cream, 'food', .62); d.scatter(70, (at, t) => d.ball({ r: [.07, .018, .05], at, rot: [0, t, 0], c: mix(C.cream, C.beige, d.rnd() * .6), nu: 7, nv: 4 }), 1.15); if (r(2)) d.group({ at: [-.35, 0, .1] }, () => { d.top = () => .64; for (let i = 0; i < 6; i++) d.bit('banana', [-.1 + i * .02, .64, -.6 + i * .24], .2, i); }); if (r(4)) d.group({ at: [.4, 0, .1] }, () => { d.top = () => .64; d.put('berries', 11, .48); }); if (r(3)) d.drizzle('honey', [[-.8, .68, -.5], [-.2, .69, -.1], [.1, .69, -.6], [.3, .69, .7], [-.4, .69, .8]]); },
  'yogurt-and-fruit-bowl'(d, r) { d.bowl('pink', C.white, 'smooth', .6); d.hill('white', 1.0, .12, 'smooth', .05); d.put(r(1), 16, .8, .02); if (r(2)) d.scatter(40, (at, t) => d.ball({ r: [.06, .02, .045], at, rot: [.3, t, 0], c: mix(C.beige, C.gold, d.rnd()), nu: 7, nv: 4 }), .95, .03); if (r(3)) d.drizzle('honey', [[-.7, .72, -.3], [-.1, .77, .3], [.3, .77, -.4], [.8, .7, .3]]); },

  'crispy-cheese-toastie'(d, r) {
    d.board(); const tri = soften([[-.72, -.5], [0, -.5], [.72, -.5], [.36, .2], [0, .9], [-.36, .2]], 2);
    for (const [x, z, t, y, lean] of [[-.5, .1, .5, .15, 0], [.5, .05, -1.1, .2, .1]]) d.group({ at: [x, y, z], rot: [lean, t, 0] }, () => { const sk = p => mix(C.gold, C.brown, clamp(.35 + .9 * wobble(p[0] * 4, p[1], p[2] * 4, 5))); d.slab({ out: tri, h: .15, at: [0, .08, 0], c: sk, m: 'crisp' }); d.slab({ out: tri.map((p, i) => { const k = .97 + .1 * wobble(p[0] * 7, p[1] * 7, 0, 3); return [p[0] * k, p[1] * k]; }), h: .1, at: [0, .19, 0], c: C.yellow, m: 'wet' }); if (r(3)) d.slab({ out: tri.map(p => [p[0] * 1.03, p[1] * 1.03]), h: .04, at: [0, .25, 0], c: C.ham, m: 'wet' }); d.slab({ out: tri, h: .15, at: [0, .34, 0], c: sk, m: 'crisp' }); for (const q of [-.4, -.05, .3]) d.tube({ path: [[q, .2, -.48], [q + .02, .12, -.54], [q, .02, -.55]], r: s => .06 * (1 - s * .35) * (s > .95 ? .4 : 1), c: C.yellow, m: 'wet' }); });
  },
  'clear-out-omelette'(d, r) {
    d.plate('green'); const half = soften([[-1, 0], [-.92, -.4], [-.6, -.76], [0, -.92], [.6, -.76], [.92, -.4], [1, 0], [.5, .1], [0, .12], [-.5, .1]], 2), sk = p => mix(C.yellow, C.crust, clamp(.05 + 1.1 * wobble(p[0] * 4, 0, p[2] * 4, 7) - .1));
    d.group({ at: [0, 0, .28] }, () => { d.slab({ out: half, h: .16, edge: .14, at: [0, .17, 0], c: sk, m: 'food' }); d.top = () => .24; d.scatter(26, (at, t, i) => d.bit(i % 4 === 3 && r(2) ? 'cheese' : i % 5 === 4 && r(3) ? 'ham' : r(1), [d.n(-.82, .82), .22 + d.n(0, .06), d.n(-.08, .2)], t, i)); d.slab({ out: half.map(p => [p[0] * .97, p[1] * .98 - .04]), h: .16, edge: .14, at: [0, .41, 0], rot: [-.09, 0, 0], c: sk, m: 'food' }); }); d.top = () => .52; d.group({ at: [0, 0, -.2] }, () => { d.top = () => .52; d.herbs(22, .5); }); },
  'garlic-tomato-pasta'(d, r) { d.plate('yellow'); d.fill('sauce', .11, 'wet', 1.05); d.spaghetti('pasta', 38, .95, .45); d.hill('sauce', .62, .12, 'wet', .06); d.put('tomato', 6, .5); if (r(4)) d.put('cheese', 26, .45, .05); d.group({ at: [.05, d.top(0, 0) + .05, 0] }, () => { for (let i = 0; i < 4; i++) d.leaf({ l: .17, w: .1, rot: [-.3, i * 1.6, 0], at: [Math.sin(i * 1.6) * .1, .02, Math.cos(i * 1.6) * .1], c: C.green }); }); },
  'green-pesto-pasta'(d, r) { d.bowl('white', C.green, 'wet', .45); d.penne('pasta', 64, 1.08, .45); d.put('pesto', 46, 1, .03); d.put(r(2), 16, .9, .05); if (r(3)) d.put('cheese', 20, .6, .1); },
  'tuna-sweetcorn-pasta'(d, r) { d.bowl('orange', C.cream, 'wet', .45); d.penne('pasta', 60, 1.08, .42); d.put('tuna', 26, .95, .05); d.put('sweetcorn', 60, 1, .06); if (r(4)) d.put('peas', 24, .95, .06); },
  'creamy-bacon-and-mushroom-pasta'(d, r) { d.plate('teal'); d.fill('cream', .11, 'wet', 1.05); d.spaghetti('pasta', 36, .95, .42); d.put('mushroom', 13, .75, .03); d.put('bacon', 9, .62, .05); d.herbs(22, .7, .07); },
  'garlic-butter-prawns'(d, r) { d.plate('blue'); d.spaghetti(r(3) === 'noodles' ? 'yellow' : 'pasta', 34, .95, .38); d.put('prawns', 12, .72, .02); d.herbs(34, .85, .06); if (r(4)) d.bit('lemon', [.85, .15, .55], .6); },
  'clear-out-noodle-stir-fry'(d, r) { d.bowl('orange', mix(C.dark, C.crust, .4), 'wet', .48); d.spaghetti('toast', 32, 1.05, .4); d.put(r(2), 24, .95, .04); if (r(6)) d.put('tofu', 8, .7, .06); if (r(4)) d.put('egg', 7, .75, .05); d.herbs(18, .8, .08); },
  'eggs-in-tomato-sauce'(d, r) { d.pan(); d.fill('sauce', .22, 'wet', 1.3); d.put('onion', 14, 1.1); if (r(4)) d.put('pepper', 14, 1.1); for (const [x, z] of [[-.52, -.4], [.5, -.45], [-.42, .52], [.55, .42]]) d.friedEgg(x, z, 1, .24); if (r(5)) d.scatter(18, (at, t, i) => d.bit('feta', at, t, i), 1.1, .02); d.herbs(40, 1.15, .05); },
  'easy-chickpea-curry': curry('blue', 'curry', (d, r) => { d.put('chickpeas', 32, .85); if (r(4)) d.put('spinach', 14, .85); }),
  'red-lentil-soup': soup('green', C.orange, (d, r) => { d.scatter(120, at => d.ball({ r: .035, at, c: mix(C.orange, C.yellow, d.rnd() * .5), nu: 6, nv: 4 }), 1.15); d.put('carrot', 10, .9); d.drizzle('milk', [[-.6, .62, -.2], [-.1, .62, .35], [.5, .62, .1], [.2, .62, -.45], [-.3, .62, -.3]], .045); d.herbs(16, .7, .03); if (r(5)) d.bit('bread', [.95, .75, -.65], .8); }),
  'use-it-up-veg-soup'(d, r) { const c = { carrot: C.orange, broccoli: C.pea, courgette: C.lime, spinach: C.green, cabbage: C.lime, sweet_potato: C.orange, tomato: C.sauce }[r(2)] || C.orange; d.bowl('yellow', mix(c, C.cream, .15)); d.put(r(2), 9, .75); if (r(4)) d.drizzle('milk', [[-.8, .62, .1], [-.3, .62, -.5], [.3, .62, -.4], [.6, .62, .2], [.1, .62, .6], [-.4, .62, .4]], .05); d.herbs(20, .8, .03); if (r(5)) d.bit('bread', [.95, .75, -.65], .8); },
  'sausage-traybake'(d, r) { d.tin(); d.put('potato', 30, .92); d.put(r(3), 16, .85, .02); d.put('onion', 14, .85, .02); for (let i = 0; i < 5; i++) d.banger([-1 + i * .5, .27, i % 2 ? .3 : -.3], 1.2 + i * .35, .95); d.herbs(34, .9, .14); },
  'salmon-traybake'(d, r) { d.tin(); d.put('potato', 30, .95); d.put(r(2), 14, .9, .02); for (const x of [-.55, .55]) { d.block({ r: [.42, .13, .28], e: .4, at: [x, .3, .05], rot: [0, x * .5, 0], c: p => Math.sin(p[0] * 26 + p[2] * 5) > .75 ? mix(C.salmon, C.cream, .55) : C.salmon, m: 'wet', nu: 40, nv: 16 }); d.slab({ out: circle(20, .17), h: .04, at: [x, .45, .05], c: (p, k, a) => k > .85 ? C.yellow : k > .75 ? C.cream : mix(C.yellow, C.cream, Math.abs(Math.sin(a * TAU * 4)) < .2 ? .7 : .1), m: 'wet' }); } d.herbs(34, .9, .16); },
  'fish-finger-wraps'(d, r) { d.plate('blue'); d.roll({ at: [-.78, .42, -.42], rot: [0, -.8, -1.2], s: 1.1 }, ['fish_fingers', r(3), r(4)]); for (const [x, z, t, y] of [[.5, -.35, .3, .2], [.62, .02, -.2, .2], [.55, -.15, .9, .4]]) d.block({ r: [.42, .1, .13], e: .25, at: [x, y, z], rot: [0, t, 0], c: mix(C.gold, C.orange, .35), m: 'crisp' }); },
  'leftover-chicken-quesadillas'(d, r) { d.board(); for (let i = 0; i < 4; i++) d.wedge({ at: [-.85 + i * .55, .15 + i * .035, i % 2 ? .12 : -.1], rot: [0, i * .45 - .5, .05], s: .9 }, 'yellow', ['cooked_chicken', r(3), r(4)]); d.herbs(18, .9, .3); },
  'french-toast'(d, r) { d.plate('teal'); d.toast({ at: [-.12, .17, .05], rot: [0, .2, 0], c: p => mix(C.gold, C.brown, clamp(.3 + .8 * wobble(p[0] * 4, 0, p[2] * 4, 5))) }); d.toast({ at: [.12, .34, -.05], rot: [0, -.35, .03], c: p => mix(C.gold, C.brown, clamp(.3 + .8 * wobble(p[0] * 4, 0, p[2] * 4, 8))) }); d.top = () => .43; d.block({ r: [.13, .06, .13], at: [-.2, .49, .2], c: C.yellow, m: 'smooth' }); if (r(5)) d.group({ at: [.2, 0, -.1] }, () => { d.top = () => .43; d.put(r(5), 9, .4); }); if (r(4)) d.drizzle('honey', [[-.6, .44, .3], [-.1, .45, .5], [.3, .45, .3], [.62, .4, .5], [.75, .12, .75]], .05); },
  'banana-pancakes'(d, r) { d.plate('pink'); for (let i = 0; i < 5; i++) d.pancake(.82 - i * .015, .15 + i * .135, d.n(-.05, .05), d.n(-.05, .05)); d.top = () => .77; for (let i = 0; i < 4; i++) d.bit('banana', [-.25 + i * .17, .76, .2 - i * .06], i); if (r(4)) d.group({ at: [.1, 0, -.2] }, () => { d.top = () => .77; d.put('berries', 8, .35); }); for (const [a, l] of [[.4, .4], [1.7, .55], [2.7, .3], [4.2, .5], [5.4, .4]]) d.tube({ path: [[Math.cos(a) * .35, .78, Math.sin(a) * .35], [Math.cos(a) * .76, .77, Math.sin(a) * .76], [Math.cos(a) * .86, .66, Math.sin(a) * .86], [Math.cos(a) * .86, .68 - l, Math.sin(a) * .86]], r: s => .06 * (s > .97 ? .4 : 1), flat: .7, c: C.honey, m: [.08, 0, 0], nv: 18 }); },

  'spaghetti-bolognese'(d, r) { d.plate('green'); d.spaghetti('pasta', 40, 1, .4); d.hill(mix(C.sauce, C.meat, .45), .7, .22, 'wet', .07); d.put('mince', 95, .7); if (r(5)) d.put('carrot', 6, .5, .05); if (r(7)) d.put('cheese', 26, .4, .1); for (let i = 0; i < 3; i++) d.leaf({ l: .17, w: .1, rot: [-.25, i * 2.1, 0], at: [Math.sin(i * 2.1) * .1, d.top(0, 0) + .12, Math.cos(i * 2.1) * .1], c: C.green }); },
  'chilli-with-rice': curry('yellow', 'sauce', (d, r) => { d.put('mince', 80, .85); d.put('kidney_beans', 26, .82, .02); if (r(6)) d.put('pepper', 9, .75, .03); if (r(8)) d.put('cheese', 18, .4, .08); }),
  'chicken-curry': curry('pink', 'curry', (d, r) => { d.put('chicken', 15, .82); if (r(6)) d.put(r(6), 13, .82, .02); }),
  'paprika-chicken-traybake'(d, r) { d.tin(); d.put('potato', 30, .95); d.put(r(3), 16, .9, .02); for (const [x, z, t] of [[-.75, .1, .4], [.05, -.25, 1.4], [.75, .2, 2.4]]) d.ball({ r: [.42, .2, .3], lump: .16, at: [x, .32, z], rot: [0, t, 0], c: p => mix(C.orange, C.crust, clamp(.45 + wobble(p[0] * 7, p[1] * 7, p[2] * 7, 4))), m: 'crisp', nu: 30, nv: 18 }); if (r(5)) d.bit('lemon', [1.15, .2, -.55], .4); d.herbs(34, .9, .16); },
  'cottage-pie'(d, r) { d.tin('orange', .42); d.top = () => .3; d.fill(mix(C.meat, C.dark, .2), .32, 'wet', 1); d.top = () => .33; pieTop(d, .18); d.put('peas', 9, .95); if (r(7)) d.put('cheese', 40, .85, .04); d.herbs(20, .8, .06); },
  'meatballs-in-tomato-sauce'(d, r) { d.plate('white'); d.spaghetti('pasta', 38, 1, .3); d.hill('sauce', .78, .1, 'wet', .06); d.scatter(8, (at) => d.ball({ r: .2, lump: .1, at: [at[0], at[1] + .12, at[2]], c: p => mix(C.meat, C.dark, clamp(.3 + wobble(p[0] * 12, p[1] * 12, p[2] * 12, 2))), m: 'crisp', nu: 20, nv: 13 }), .62); d.put('tomato', 3, .5, .15); if (r(7)) d.put('cheese', 26, .55, .25); d.herbs(20, .6, .3); },
  'toad-in-the-hole'(d, r) { d.tin('iron', .3); d.group({}, () => { const f = p => { const e = Math.max(Math.abs(p[0]) / 1.42, Math.abs(p[1]) / .95); return e; }; for (const [x, z] of [[0, 0]]) d.sheet(54, 36, (u, v) => { const x = (u - .5) * 2.8, z = (v - .5) * 1.86, e = f([x, z]); return [x, .16 + .34 * smooth(.7, .95, e) * (1 + .22 * wobble(x * 2, z * 2, 0, 3)) * (e > .99 ? .7 : 1) + .05 * wobble(x * 4, z * 4, 0, 1), z]; }, { c: (p) => mix(C.gold, C.brown, clamp(.1 + 1.4 * (p[1] - .2) + .4 * wobble(p[0] * 5, 0, p[2] * 5, 5))), m: 'bready' }); }); for (let i = 0; i < 6; i++) d.banger([-.72 + (i % 3) * .72, .28, i < 3 ? -.33 : .33], .3 + i * .5, 1); if (r(4)) d.top = () => .22, d.put('onion', 9, .7); d.herbs(20, .7, .12); },
  'tuna-fishcakes'(d, r) { d.plate('teal'); for (const [x, z, y, t] of [[-.45, .15, .2, 0], [.4, .3, .2, 0], [.02, -.12, .42, .16]]) d.slab({ out: circle(36, .46), h: .25, edge: .2, at: [x, y, z], rot: [t, 0, 0], c: p => mix(C.gold, C.crust, clamp(.35 + .9 * wobble(p[0] * 6, p[1] * 5, p[2] * 6, 4))), m: 'crisp' }); d.bit('lemon', [-.55, .12, -.62], .5); if (r(6)) d.ball({ r: [.24, .1, .24], at: [.7, .14, -.42], c: C.cream, m: 'smooth' }); d.group({ at: [-.1, 0, .8] }, () => { d.top = () => .1; d.put('lettuce', 6, .3); }); d.top = () => .55; d.herbs(12, .3); },
  'spanish-omelette'(d, r) { d.board(); const arc = [[0, 0], ...Array.from({ length: 34 }, (_, i) => { const a = .75 + i / 33 * (TAU - .95); return [Math.cos(a) * .95, Math.sin(a) * .95]; })]; const sk = p => p[1] > .12 || p[1] < -.12 ? mix(C.yellow, C.crust, clamp(.35 + wobble(p[0] * 4, 0, p[2] * 4, 3))) : Math.sin(p[1] * 60 + p[0] * 5) > .2 ? C.mash : C.yellow; d.slab({ out: arc, h: .34, bevel: .05, edge: .05, at: [-.12, .33, 0], c: sk, m: 'food' }); d.group({ at: [.28, .33, .28], rot: [0, -.0, 0] }, () => d.slab({ out: [[0, 0], ...Array.from({ length: 8 }, (_, i) => { const a = -.05 + i / 7 * .68; return [Math.cos(a) * .95, Math.sin(a) * .95]; })], h: .34, bevel: .04, edge: .05, c: sk, m: 'food' })); d.top = () => .5; d.herbs(24, .7); },
  'mac-and-cheese'(d, r) { d.tin('blue', .42); d.top = () => .28; d.fill('yellow', .34, 'wet', 1); d.top = () => .34; const c = mix(C.yellow, C.orange, .25); C.mac = c; d.wide = 1.42; d.scatter(120, (at, t) => d.tube({ path: [[-.12, 0, 0], [-.07, .05, .04], [0, .07, .055], [.07, .05, .04], [.12, 0, 0]], r: .055, at: [at[0], at[1] + d.n(0, .06), at[2]], rot: [d.n(-.6, .6), t, d.n(-.3, .3)], c: mix(c, C.crust, d.rnd() * .3), nu: 8, nv: 8, m: 'smooth' }), .95); if (r(6)) d.put(r(6), 11, .85, .08); if (r(7)) d.put('bacon', 7, .8, .1); d.crumbs(70, 'gold', .045, .92); d.put('cheese', 50, .92, .09); },
  'sweet-potato-and-chickpea-curry': curry('green', 'curry', (d, r) => { d.put('sweet_potato', 15, .85); d.put('chickpeas', 20, .8, .02); if (r(6)) d.put('spinach', 11, .8, .02); }),
  'stuffed-peppers'(d, r) { d.plate('blue'); for (const [x, z, t, c] of [[-.6, .15, .5, C.red], [.58, .25, -.4, C.yellow], [.02, -.5, 1.5, C.red]]) d.group({ at: [x, .1, z], rot: [0, t, 0] }, () => { d.form({ out: circle(40).map(([a, b], i) => { const q = 1 + .06 * Math.cos(i / 40 * TAU * 3); return [a * .42 * q, b * .55 * q]; }), c, m: 'wet', pro: [[0, 0], [.6, .02], [.9, .14], [1, .3], [.98, .4], [.92, .4], [.9, .32], [0, .3]] }); d.tube({ path: [[0, .28, -.52], [0, .33, -.62], [.03, .4, -.68]], r: .05, c: C.green }); const w = d.wide; d.wide = .75; d.top = () => .33; d.hill('beige', .4, .12, 'dry'); d.grains('beige', 90, .034, 1, .46); d.put(r(4), 4, .35, .02); if (r(5)) d.put('chickpeas', 5, .35, .02); d.put(r(3), r(3) === 'feta' ? 8 : 18, .35, .05); d.wide = w; }); d.herbs(18, .8, .3); },
  'banana-bread'(d, r) {
    d.board(); const loaf = soften([[-.4, 0], [-.44, .4], [-.42, .52], [-.2, .68], [0, .72], [.2, .68], [.42, .52], [.44, .4], [.4, 0], [0, 0]], 2).map(p => [p[0], -p[1]]);
    const cut = (z, h, x = 0, t = 0, y = .14) => d.slab({ out: loaf, h, at: [x, y, z], rot: [Math.PI / 2, 0, 0], bevel: .02, edge: .06, c: (p, k) => k > .92 ? mix(C.brown, C.crust, p[2] < -.5 ? .2 : .6) : mix(C.gold, wobble(p[0] * 14, 0, p[2] * 14, 3) > .4 ? C.dark : C.beige, .45), m: 'bready' });
    d.group({ rot: [0, 1.15, 0], at: [-.2, 0, -.1] }, () => { cut(-.25, 1.15); });
    d.group({ rot: [0, 1.15, 0], at: [-.2, 0, -.1] }, () => d.group({ at: [0, .02, .62], rot: [.5, 0, 0] }, () => cut(0, .16, 0, 0, .14)));
    d.top = () => .15; for (let i = 0; i < 4; i++) d.bit('banana', [.75 + i * .14, .14, .72 - i * .12], i); d.crumbs(16, 'crust', .03, .9); },
  'apple-crumble'(d, r) { d.tin('pink', .42); d.fill(r(4) ? mix(C.purple, C.red, .5) : C.honey, .32, 'wet', 1); d.top = () => .33; pieTop(d, .1, C.gold); d.crumbs(330, 'gold', .07, .97); d.put('apple', 5, .9, .04); if (r(4)) d.put('berries', 9, .9, .03); if (r(5)) { d.ball({ r: [.3, .2, .3], lump: .1, at: [.1, .62, .05], c: C.milk, m: 'smooth', nu: 24, nv: 14 }); } },

  /* Irish ones and other extras */
  'irish-fry'(d, r) { d.plate('blue', 1.08); d.friedEgg(-.42, .42, 1.05); d.banger([.3, .2, .62], .35); d.banger([.42, .2, .32], .2); d.group({ at: [.55, 0, -.25] }, () => { d.top = () => .1; for (let i = 0; i < 3; i++) d.group({ at: [0, .02 * i, -.24 + i * .2], s: 1.5 }, () => d.bit('bacon', [0, .06, 0], .15, i)); }); if (r(3)) { d.bit('black_pudding', [-.85, .08, -.05], 0); d.bit('black_pudding', [-.62, .12, -.38], 1); } if (r(4)) d.group({ at: [-.15, 0, -.62], s: 1.45 }, () => { d.bit('tomato', [-.13, .06, 0], 0); d.bit('tomato', [.16, .06, 0], 0); }); if (r(5)) d.group({ at: [.05, 0, -.18] }, () => { d.top = () => .1; d.put('mushroom', 6, .24); }); if (r(6)) d.group({ at: [-.05, 0, .05] }, () => { d.top = () => .1; d.hill(mix(C.sauce, C.orange, .45), .3, .06, 'wet'); d.put('baked_beans', 18, .28); }); if (r(7)) d.group({ at: [.95, .2, .05], rot: [0, .5, .3], s: .55 }, () => d.toast({ at: [0, 0, 0] })); },
  'colcannon'(d, r) { d.bowl('green'); d.top = () => .42; d.fill('mash', .5, 'food', 1.2); d.mash(1.16, .38, false, .08); d.put(r(1), 28, 1, .0); if (r(4)) d.put('spring_onion', 26, .95, .02); d.block({ r: [.19, .08, .19], e: .3, at: [0, .95, 0], rot: [.06, .4, 0], c: C.yellow, m: 'smooth' }); d.heap({ at: [0, .89, 0], r: .36, edge: .2, c: C.yolk, m: [.08, 0, 0], top: (x, z, q) => .015 - .04 * q * q }); },
  'boxty'(d, r) { d.plate('orange'); for (const [x, z, y] of [[-.35, .2, .15], [.4, .25, .2], [.05, -.3, .28]]) d.pancake(.62, y, x, z, 'toast'); d.block({ r: [.13, .06, .13], at: [.05, .4, -.25], rot: [0, .5, 0], c: C.yellow, m: 'smooth' }); d.heap({ at: [.05, .36, -.25], r: .28, edge: .25, c: C.yolk, m: [.08, 0, 0], top: (x, z, q) => .01 - .02 * q }); d.top = () => .3; d.put('spring_onion', 18, .7, .03); },
  'irish-stew'(d, r) { d.bowl('teal', mix(C.crust, C.brown, .5)); d.put(r(0), 14, .95, -.03); d.put('boiled_potato', 14, 1, -.02); d.put('carrot', 14, .95, .03); d.put('onion', 9, .9, .02); if (r(5)) d.put(r(5), 9, .9, .03); d.herbs(30, 1, .06); },
  'dublin-coddle'(d, r) { d.bowl('yellow', mix(C.beige, C.gold, .35)); d.put('boiled_potato', 16, 1, -.03); if (r(5)) d.put('carrot', 10, .95, .02); d.put('onion', 10, .9, .02); for (let i = 0; i < 4; i++) d.banger([Math.cos(i * 1.6) * .5, .72, Math.sin(i * 1.6) * .5], i * 1.4, .85); d.put('bacon', 6, .8, .06); d.herbs(34, 1, .08); },
  'leek-and-potato-soup': soup('pink', mix(C.lime, C.cream, .7), (d, r) => { d.put('leek', 12, .85); d.drizzle('milk', [[-.7, .62, .1], [-.2, .62, -.45], [.35, .62, -.3], [.55, .62, .25], [0, .62, .5]], .05); d.herbs(22, .85, .03); if (r(5)) d.bit('bread', [.95, .75, -.65], .8); }),
  'creamy-chicken-pasta'(d, r) { d.bowl('orange', 'cream', 'wet', .45); d.spaghetti('pasta', 34, 1.05, .42); d.put('chicken', 14, .8, .06); d.put(r(3), 14, .85, .05); if (r(5)) d.put('cheese', 16, .6, .1); d.herbs(16, .8, .08); },
  'chicken-fajita-wraps': wrapPlate('blue', r => ['chicken', r(2), r(5) || r(3)]),
  'chicken-and-veg-stir-fry'(d, r) { d.bowl('yellow', mix(C.dark, C.crust, .4), 'wet', .48); if (r(3) === 'noodles') d.spaghetti('toast', 32, 1.05, .4); else d.rice(0, 0, 1.05, .3, 620); d.put('chicken', 14, .85, .06); d.put(r(2), 18, .95, .05); if (r(6)) d.put('spring_onion', 12, .8, .08); else d.herbs(16, .8, .08); },
  'halloumi-wraps'(d, r) { d.plate('pink'); d.roll({ at: [-.72, .42, -.45], rot: [0, -.75, -1.2], s: 1.1 }, ['halloumi', r(2), r(4)]); d.group({ at: [.55, 0, -.1] }, () => { d.top = () => .1; for (let i = 0; i < 3; i++) d.bit('halloumi', [0, .1 + i * .03, -.3 + i * .32], .3 + i * .2, i); }); d.herbs(12, .8); },
  'crispy-gnocchi-traybake'(d, r) { d.tin('green', .3); d.fill('sauce', .1, 'wet', 1); d.put('gnocchi', 48, .95); d.put(r(1), 16, .9, .06); d.put(r(2), r(2) === 'feta' ? 26 : 12, .85, .1); if (r(3)) d.put('pesto', 20, .85, .13); d.herbs(20, .85, .14); },
  'loaded-frozen-pizza': pizza('board', 1.02, (d, r) => { d.put(r(1), 14, .72, .02); if (r(2)) d.put(r(2), 9, .68, .03); if (r(3)) d.put('cheese', 40, .75, .03); }),
  'ten-minute-naan-pizza': pizza('plate', .95, (d, r) => { d.put(r(2), r(2) === 'cheese' ? 60 : 12, .72, .01); if (r(3)) d.put(r(3), 11, .66, .04); }),
  'chorizo-and-bean-stew'(d, r) { d.bowl('blue', C.sauce); d.put(r(1), 20, 1); d.put('chorizo', 18, .9, .07); d.put('onion', 8, .9, .02); d.herbs(30, 1, .07); if (r(5)) d.bit('bread', [.95, .75, -.65], .8); },
  'fish-and-chips'(d, r) { d.plate('blue', 1.06); d.group({ at: [.35, 0, -.25] }, () => { d.top = (x, z) => .1 + .3 * Math.max(0, 1 - (x * x + z * z) / .5); d.put('chips', 26, .6); }); d.ball({ r: [.85, .17, .32], lump: .2, freq: 3, at: [-.2, .3, .38], rot: [0, .35, .04], c: p => mix(C.gold, C.crust, clamp(.35 + .9 * wobble(p[0] * 5, p[1] * 5, p[2] * 5, 4))), m: 'crisp', nu: 44, nv: 22 }); d.group({ at: [-.62, 0, -.42] }, () => { d.top = (x, z) => .1 + .1 * Math.max(0, 1 - (x * x + z * z) / .12); d.put('peas', 46, .36); }); if (r(3)) d.bit('lemon', [.75, .15, .55], .5); }
};

function friedRice(ware) {
  return (d, r) => { const veg = r(3) && r(3) !== 'soy_sauce' ? r(3) : 'peas'; d.bowl(ware, C.beige, 'food', .45); d.hill(mix(C.rice, C.gold, .3), 1.12, .38, 'food'); d.scatter(520, (at, t) => d.ball({ r: [.062, .026, .026], at, rot: [d.n(-.5, .5), t, d.n(-.4, .4)], c: mix(C.rice, C.gold, d.n(.05, .45)), nu: 6, nv: 4, m: 'smooth' }), 1.12, .015); d.put(ware === 'teal' ? 'peas' : veg, veg === 'peas' || ware === 'teal' ? 40 : 18, 1, .02); d.put('egg', 10, .85, .02); if (r(4) || r(5)) d.put('spring_onion', 24, .9, .05); };
}
function pizza(on, R, tops) {
  return (d, r) => { on === 'board' ? d.board() : d.plate('green'); const y = d.top(0, 0), out = circle(56, R).map(p => { const k = 1 + .025 * wobble(p[0] * 4, p[1] * 4, 0, 5); return [p[0] * k, p[1] * k]; });
    d.form({ out, at: [0, y, 0], m: 'bready', c: (p, k) => mix(C.toast, C.crust, clamp(.1 + (k > .82 ? .7 * wobble(p[0] * 7, 0, p[2] * 7, 3) : 0))), pro: [[0, 0], [.92, 0], [1, .05], [1, .11], [.95, .16], [.88, .15], [.83, .09], [0, .08]] });
    d.heap({ at: [0, y + .09, 0], r: R * .85, edge: .05, c: p => wobble(p[0] * 5, 0, p[2] * 5, 8) > .05 ? mix(C.cream, C.yellow, .4) : C.sauce, m: 'wet', top: (x, z) => .012 * wobble(x * 6, z * 6, 0, 3), nu: 60, nv: 24 });
    d.wide = 1; d.top = () => y + .1; tops(d, r); d.herbs(18, .65, .06); };
}
function pieTop(d, h, col) {
  const y = d.top(0, 0);
  d.sheet(80, 40, (u, v) => { const x = (u - .5) * 2.84, z = (v - .5) * 1.9, e = Math.max(Math.abs(x) / 1.42, Math.abs(z) / .95); return [x, y + (e > .985 ? -.05 : h * (1 - e ** 8) + .04 * Math.sin(x * 15 + Math.sin(z * 5) * 1.2) * (col ? .2 : 1)), z]; },
    { m: 'food', c: p => col ? mix(col, C.crust, .3) : mix(C.mash, C.crust, clamp(.12 + .55 * Math.sin(p[0] * 15 + Math.sin(p[2] * 5) * 1.2) + .4 * wobble(p[0] * 3, 0, p[2] * 3, 4))) });
  d.top = () => y + h;
}

/* ---------- turning them into pictures ---------- */

const seedOf = s => [...s].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
const plan = (recipe, picks) => { const ids = recipe.needs.map((n, i) => picks ? picks[i]?.id || null : n.any[0]); return { key: recipe.id + '|' + ids.join(), get: i => ids[i] ?? null }; };

function build(recipe, picks) {
  const d = new Dish(seedOf(recipe.id));
  d.tile = RECIPES.indexOf(recipe) % 5;
  LOOKS[recipe.id](d, plan(recipe, picks).get);
  return d;
}

const pictures = new Map(); // finished card pictures
function thumb(canvas, recipe, picks, bounce) {
  if (!LOOKS[recipe.id] || !Kitchen3D.start()) return false;
  const { key } = plan(recipe, picks);
  let pic = pictures.get(key);
  if (!pic) {
    const model = Kitchen3D.upload(build(recipe, picks));
    pic = document.createElement('canvas'); pic.width = 560; pic.height = 420;
    Kitchen3D.paint(pic, model, { bounce, yaw: .45, zoom: 1.3 });
    model.free();
    pictures.set(key, pic);
    if (pictures.size > 90) pictures.delete(pictures.keys().next().value);
  }
  canvas.width = pic.width; canvas.height = pic.height;
  canvas.getContext('2d').drawImage(pic, 0, 0);
  return true;
}

// A big one you can spin. Returns a function that stops it.
function stage(canvas, recipe, picks, bounce) {
  if (!LOOKS[recipe.id] || !Kitchen3D.start()) return null;
  const model = Kitchen3D.upload(build(recipe, picks)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let yaw = .45, pitch = .62, speed = calm ? 0 : .35, drag = null, last = 0, live = true, dirty = true;
  const down = e => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); };
  const move = e => { if (!drag) return; yaw += (e.clientX - drag[0]) * .01; pitch = clamp(pitch + (e.clientY - drag[1]) * .006, .18, 1.35); drag = [e.clientX, e.clientY]; speed = 0; dirty = true; };
  const up = () => { drag = null; if (!calm) setTimeout(() => { if (!drag) speed = .35; }, 1500); };
  const key = e => { const k = { ArrowLeft: -.2, ArrowRight: .2 }[e.key]; if (k) { yaw += k; dirty = true; e.preventDefault(); } };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('keydown', key);
  const tick = now => {
    if (!live) return;
    if (!canvas.isConnected) return stop();
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (speed || dirty) { yaw += speed * dt; dirty = false; if (!Kitchen3D.paint(canvas, model, { yaw, pitch, bounce, zoom: 1.18 })) return stop(); }
    requestAnimationFrame(tick);
  };
  const stop = () => { if (!live) return; live = false; model.free(); };
  requestAnimationFrame(tick);
  return stop;
}

const ready = (recipe, picks) => pictures.has(plan(recipe, picks).key);

return { LOOKS, build, thumb, stage, ready };
})();

// Reads shop barcodes (EAN-13, UPC-A and EAN-8) from a camera or a photo. All on this PC.
'use strict';

const Scan = (() => {

const L = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'].map(s => [...s].map(Number)); // digit patterns, as bar widths
const FIRST = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

const checks = code => { const d = [...code].map(Number), last = d.pop(); return (10 - d.reverse().reduce((s, v, i) => s + v * (i % 2 ? 1 : 3), 0) % 10) % 10 === last; };

// Finds the edges between light and dark along a line of brightness values.
function edges(line) {
  const n = line.length, w = Math.max(12, n >> 5), sum = new Float32Array(n + 1);
  for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + line[i];
  const cut = i => { const a = Math.max(0, i - w), b = Math.min(n, i + w); return (sum[b] - sum[a]) / (b - a); };
  const out = [0]; let dark = line[0] < cut(0) - 4; const first = dark;
  for (let i = 1; i < n; i++) {
    const t = cut(i), now = dark ? line[i] < t + 3 : line[i] < t - 3;
    if (now !== dark) { const a = line[i - 1] - t, b = line[i] - t; out.push(a === b ? i : i - 1 + Math.max(0, Math.min(1, a / (a - b)))); dark = now; }
  }
  out.push(n);
  return { at: out, first };
}

// Reads one digit from four bars. Compares edge to matching edge as well, which copes with blur.
function digit(at, i, size, right) {
  const w = [0, 1, 2, 3].map(k => at[i + k + 1] - at[i + k]), total = at[i + 4] - at[i];
  if (Math.abs(total / size - 7) > 1.6) return null;
  const u = total / 7, e1 = (w[0] + w[1]) / u, e2 = (w[1] + w[2]) / u;
  let best = null, second = 9;
  for (let d = 0; d < 10; d++) for (const g of right ? [0] : [0, 1]) {
    const p = g ? [...L[d]].reverse() : L[d];
    const err = Math.abs(e1 - p[0] - p[1]) + Math.abs(e2 - p[1] - p[2]) + .35 * p.reduce((s, v, k) => s + Math.abs(w[k] / u - v), 0);
    if (!best || err < best.err) { second = best ? best.err : 9; best = { d, g, err }; } else if (err < second) second = err;
  }
  return best.err < 1.7 && second - best.err > .12 ? best : null;
}

function readLine(line) {
  const { at, first } = edges(line), n = at.length - 1;
  for (let i = first ? 0 : 1; i + 43 <= n; i += 2) { // i is a dark bar
    const quiet = i ? at[i] - at[i - 1] : 0, g = at[i + 3] - at[i], size = g / 3;
    if (size < .9 || quiet < size * 4) continue;
    if ([0, 1, 2].some(k => Math.abs((at[i + k + 1] - at[i + k]) / size - 1) > .75)) continue;
    for (const [half, bars, mods] of [[6, 59, 95], [4, 43, 67]]) {
      if (i + bars > n) continue;
      const m = (at[i + bars] - at[i]) / mods;
      if (Math.abs(m / size - 1) > .45) continue;
      const mid = i + 3 + half * 4, midW = at[mid + 5] - at[mid];
      if (Math.abs(midW / m - 5) > 1.5) continue;
      if (i + bars < n && at[i + bars + 1] - at[i + bars] < m * 4) continue;
      let code = '', kinds = '', ok = true;
      for (let k = 0; k < half && ok; k++) { const r = digit(at, i + 3 + k * 4, m, false); if (!r) ok = false; else { code += r.d; kinds += r.g ? 'G' : 'L'; } }
      for (let k = 0; k < half && ok; k++) { const r = digit(at, mid + 5 + k * 4, m, true); if (!r) ok = false; else code += r.d; }
      if (!ok) continue;
      if (half === 6) { const f = FIRST.indexOf(kinds); if (f < 0) continue; code = f + code; } else if (kinds !== 'LLLL') continue;
      if (checks(code)) return code;
    }
  }
  return null;
}

// Looks for a barcode in a picture by trying lots of lines across it, at several angles.
function read(image) {
  const { data, width: W, height: H } = image, grey = new Uint8Array(W * H), votes = new Map();
  for (let i = 0, j = 0; j < grey.length; i += 4, j++) grey[j] = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
  for (const deg of [0, 90, 8, -8, 20, -20, 82, 98, 45, -45, 70, 110]) {
    const a = deg * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), half = Math.min(Math.abs(W / 2 / (dx || 1e-6)), Math.abs(H / 2 / (dy || 1e-6))), n = Math.floor(half * 2) - 2;
    if (n < 90) continue;
    const span = (Math.abs(dx) > Math.abs(dy) ? H : W) * .45;
    for (let k = 0; k < 15; k++) {
      const off = (k % 2 ? 1 : -1) * Math.ceil(k / 2) / 7 * span, cx = W / 2 - dy * off, cy = H / 2 + dx * off, line = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = Math.round(cx + dx * (i - n / 2)), y = Math.round(cy + dy * (i - n / 2));
        let s = 0, c = 0; // average a few pixels alongside to calm the noise
        for (let q = -1; q <= 1; q++) { const xx = Math.round(x - dy * q), yy = Math.round(y + dx * q); if (xx >= 0 && yy >= 0 && xx < W && yy < H) { s += grey[yy * W + xx]; c++; } }
        line[i] = c ? s / c : 200;
      }
      const code = readLine(line) || readLine(line.slice().reverse());
      if (code) { const v = (votes.get(code) || 0) + 1; votes.set(code, v); if (v >= 2) return code; } // two lines must agree
    }
  }
  return null;
}

const barcodeIn = text => { const t = String(text).trim(); if (/^\d{8}$|^\d{12,14}$/.test(t)) return t; return t.match(/(?:\/01\/|\(01\)|^01)(\d{14})/)?.[1].replace(/^0/, '') || null; };

// Uses the browser's own reader too where there is one. That one also does QR codes.
let own;
async function builtIn(source) {
  if (own === undefined) {
    own = null;
    try { const kinds = await window.BarcodeDetector?.getSupportedFormats(); if (kinds?.length) own = new BarcodeDetector({ formats: kinds.filter(k => ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'qr_code'].includes(k)) }); } catch { /* not here */ }
  }
  if (!own) return null;
  try { for (const r of await own.detect(source)) { const c = barcodeIn(r.rawValue); if (c) return c; } } catch { /* carry on with ours */ }
  return null;
}

function grab(source, w, h, max) {
  const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(source, 0, 0, c.width, c.height);
  return x.getImageData(0, 0, c.width, c.height);
}

async function photo(file) {
  const pic = await createImageBitmap(file);
  try {
    const found = await builtIn(pic);
    if (found) return found;
    for (const size of [1000, 1600, 640]) { const c = read(grab(pic, pic.width, pic.height, size)); if (c) return c; }
    return null;
  } finally { pic.close(); }
}

// Watches the camera and calls found(code). Returns a function that turns the camera off.
async function camera(video, found) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('none');
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
  let live = true, last = '', lastAt = 0;
  const stop = () => { live = false; stream.getTracks().forEach(t => t.stop()); video.srcObject = null; };
  video.srcObject = stream;
  try { await video.play(); } catch (err) { stop(); throw err; }
  (async () => {
    while (live) {
      if (video.videoWidth && !document.hidden) {
        const c = await builtIn(video) || read(grab(video, video.videoWidth, video.videoHeight, 1280));
        if (live && c && (c !== last || Date.now() - lastAt > 4000)) { last = c; lastAt = Date.now(); found(c); }
      }
      await new Promise(r => setTimeout(r, 120));
    }
  })();
  return stop;
}

return { read, readLine, checks, photo, camera, barcodeIn, L, FIRST };
})();

if (typeof module !== 'undefined') module.exports = Scan;

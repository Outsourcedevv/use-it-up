// Made by make-phone-app.mjs from server.mjs. Looks things up straight from the phone.
'use strict';
const Online = (() => {
const AGENT = {}; // a browser fills this in itself
const SHELF = 'use-it-up-recipes';
const load = async () => { const r = await (await caches.open(SHELF)).match('book'); return r ? r.json() : null; };
const store = async book => { await (await caches.open(SHELF)).put('book', new Response(JSON.stringify(book), { headers: { 'Content-Type': 'application/json' } })); };

// How people have typed each shop's name into the database.
const SHOPS = {
  tesco: ['Tesco', 'tesco', 'Tescos', 'tesco-ireland'], dunnes: ['Dunnes Stores', 'dunnes-stores', 'Dunnes', 'dunnes', 'Dunnesstores'],
  supervalu: ['SuperValu', 'supervalu', 'Supervalu', 'Super Valu', 'super-valu', 'Supervalue'], lidl: ['Lidl', 'lidl'], aldi: ['Aldi', 'aldi', 'ALDI'],
  centra: ['Centra', 'centra'], spar: ['Spar', 'spar', 'SPAR', 'Eurospar', 'eurospar'], ms: ['Marks & Spencer', 'marks-spencer', 'M&S', 'm-s', 'Marks and Spencer', 'marks-and-spencer'],
  mace: ['Mace', 'mace'], londis: ['Londis', 'londis'], iceland: ['Iceland', 'iceland']
};

/* ---------- Open Food Facts ---------- */

const cache = new Map();
const remember = (key, value) => { cache.set(key, value); if (cache.size > 600) cache.delete(cache.keys().next().value); return value; };
const hits = { find: [], product: [] };
const LIMIT = { find: 10, product: 15 }; // a minute, as Open Food Facts asks
function allowed(kind) {
  const now = Date.now();
  hits[kind] = hits[kind].filter(t => now - t < 60000);
  if (hits[kind].length >= LIMIT[kind]) return false;
  hits[kind].push(now);
  return true;
}
class Trouble extends Error { constructor(status, message) { super(message); this.status = status; } }

async function ask(url) {
  let r;
  try { r = await fetch(url, { headers: AGENT, signal: AbortSignal.timeout(15000) }); }
  catch { throw new Trouble(502, "Couldn't reach the food database. Check your internet and try again."); }
  if (r.status === 404) return null;
  if (!r.ok) throw new Trouble(502, 'The food database is busy right now. Try again in a minute.');
  return r.json().catch(() => { throw new Trouble(502, 'The food database sent something odd. Try again in a minute.'); });
}

const words = v => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : []).map(s => String(s).trim()).filter(Boolean);
const tidy = p => ({
  code: String(p.code || ''),
  name: String(p.product_name || p.product_name_en || '').trim().slice(0, 120),
  brand: (words(p.brands)[0] || '').replace(/^\w\w:/, '').replace(/-/g, ' ').slice(0, 60),
  size: String(p.quantity || '').slice(0, 30),
  img: /^https:\/\/images\.openfoodfacts\.org\//.test(p.image_front_small_url || '') ? p.image_front_small_url : '',
  shops: words(p.stores || p.stores_tags).slice(0, 12),
  cats: words(p.categories || p.categories_tags).slice(0, 40),
  has: words(p.allergens || p.allergens_tags).slice(0, 20)
});

async function find(q, shop) {
  const text = q.replace(/[^\p{L}\p{N}\s&'%.-]/gu, ' ').replace(/[&'.-]+(?=\s|$)|(?<=^|\s)[&'.-]+/g, ' ').replace(/\b(AND|OR|NOT)\b/g, s => s.toLowerCase()).replace(/\s+/g, ' ').trim().slice(0, 80);
  if (text.length < 2) throw new Trouble(400, 'Type at least two letters.');
  const key = `find|${text.toLowerCase()}|${shop}`;
  if (cache.has(key)) return cache.get(key);
  const search = async (what, filter) => {
    if (!allowed('find')) throw new Trouble(429, 'That was a lot of searches. Give it a minute and try again.');
    const u = new URL('https://search.openfoodfacts.org/search');
    u.search = new URLSearchParams({ q: `${what.replace(/[&']/g, ' ')}${filter}`, page_size: '40', langs: 'en', fields: 'code,product_name,product_name_en,brands,stores,categories,quantity,allergens,image_front_small_url' });
    const j = await ask(u);
    const seen = new Set();
    return { total: j?.count || 0, items: (j?.hits || []).map(tidy).filter(p => { const k = `${p.name}|${p.brand}|${p.size}`.toLowerCase(); if (!p.name || !p.code || seen.has(k)) return false; seen.add(k); return true; }) };
  };
  const at = SHOPS[shop] ? ` stores:(${SHOPS[shop].map(s => `"${s}"`).join(' OR ')})` : '';
  const loose = text.split(' ').filter(w => w.length > 2).map(w => `"${w}"`);
  let out = await search(text, ` countries:"en:ireland"${at}`);
  if (!out.items.length && loose.length > 1) out = { ...await search(`(${loose.join(' OR ')})`, ` countries:"en:ireland"${at}`), close: true };
  if (!out.items.length && !at) out = { ...await search(text, ''), wider: true }; // not listed for Ireland, so look everywhere
  return remember(key, out);
}

async function product(code) {
  const key = 'code|' + code;
  if (cache.has(key)) return cache.get(key);
  if (!allowed('product')) throw new Trouble(429, 'That was a lot of scans. Give it a minute and try again.');
  const j = await ask(`https://world.openfoodfacts.org/api/v2/product/${code}?fields=code,product_name,product_name_en,brands,stores_tags,categories_tags,quantity,allergens_tags,image_front_small_url`);
  if (!j?.product || j.status === 0) return { missing: true, code };
  return remember(key, { ...tidy(j.product), code });
}

/* ---------- recipes from TheMealDB ---------- */

const MONTH = 30 * 864e5;
let book = null, fetching = null;
const text = v => typeof v === 'string' ? v.slice(0, 20000) : '';
function trim(m) {
  if (!/^\d+$/.test(m.idMeal || '') || !m.strMeal || !/^https:\/\/www\.themealdb\.com\/images\/[\w./-]+$/.test(m.strMealThumb || '')) return null;
  const out = {};
  for (const k of ['idMeal', 'strMeal', 'strCategory', 'strCountry', 'strInstructions', 'strMealThumb', 'strSource', 'strYoutube']) out[k] = text(m[k]);
  for (let i = 1; i <= 20; i++) if (text(m['strIngredient' + i]).trim()) { out['strIngredient' + i] = text(m['strIngredient' + i]); out['strMeasure' + i] = text(m['strMeasure' + i]); }
  return out;
}
async function fetchBook() {
  const letters = [...'abcdefghijklmnopqrstuvwxyz'], found = new Map();
  await Promise.all([0, 1, 2, 3].map(async () => {
    for (let l; (l = letters.shift());) {
      for (let go = 0; ; go++) {
        try {
          const r = await fetch('https://www.themealdb.com/api/json/v1/1/search.php?f=' + l, { headers: AGENT, signal: AbortSignal.timeout(20000) });
          if (!r.ok) throw new Error('status ' + r.status);
          const j = await r.json();
          for (const m of Array.isArray(j.meals) ? j.meals : []) { const t = trim(m); if (t) found.set(t.idMeal, t); }
          break;
        } catch (err) { if (go === 2) throw err; await new Promise(ok => setTimeout(ok, 800 * (go + 1))); }
      }
    }
  }));
  if (found.size < 100) throw new Error('too few recipes');
  book = { got: Date.now(), meals: [...found.values()] };
  await store(book).catch(err => console.error("Couldn't save the recipes:", err.message));
  return book;
}
async function recipes() {
  book ||= await load().then(b => Array.isArray(b?.meals) && b.meals.length ? b : null).catch(() => null);
  if (!book || Date.now() - book.got > MONTH) {
    fetching ||= fetchBook().finally(() => { fetching = null; });
    if (book) fetching.catch(() => {}); // the old copy will do for now
    else await fetching.catch(() => { throw new Trouble(502, "Couldn't get the extra recipes. Check your internet and try again."); });
  }
  return { meals: book.meals };
}


return async where => {
  const url = new URL(where, 'https://app.invalid'), code = url.pathname.match(/^\/product\/(\d{6,14})$/)?.[1];
  if (url.pathname === '/find') return find(url.searchParams.get('q') || '', url.searchParams.get('shop') || '');
  if (code) return product(code);
  if (url.pathname === '/recipes') return recipes();
  throw new Error('Something went wrong. Try again.');
};
})();

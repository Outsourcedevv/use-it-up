// Use It Up. Your food is kept in this browser. Only product searches and barcodes go out, to Open Food Facts.
// Recipes and photos come in from TheMealDB, Wikimedia Commons and Flickr.
'use strict';

const $ = id => document.getElementById(id);
const esc = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lower = name => name.toLowerCase();
const list = names => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

const EFFORT = [
  { name: 'Wiped out', about: 'Microwave, kettle or toaster', tag: 'barely any effort' },
  { name: 'A bit', about: 'Easy cooking, not much chopping', tag: 'easy' },
  { name: "I'll cook properly", about: 'Show me everything', tag: 'proper cooking' }
];
const FREEZES = new Set(['chicken', 'mince', 'sausage', 'bacon', 'salmon', 'bread', 'wrap', 'cooked_chicken', 'berries', 'butter']);

/* ---------- saved things ---------- */

const KEY = 'use-it-up';
const fresh = () => ({ have: {}, custom: {}, shop: [], avoid: [], energy: 2, serves: 2, timers: [], codes: {}, saved: {}, rated: {}, extra: {}, kit: [] });
let state = fresh();
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* start empty */ }

// The first version ran straight from the file. This hands its food over to the new one.
const NEW_HOME = 'http://localhost:4488/';
if (location.protocol === 'file:') {
  const go = () => location.replace(NEW_HOME + '#bring=' + encodeURIComponent(JSON.stringify({ have: state.have, custom: state.custom, shop: state.shop, avoid: state.avoid, energy: state.energy, serves: state.serves })));
  document.body.innerHTML = '<main><section><div class="empty"><h1>Opening Use It Up</h1><p id="stuck">One second.</p></div></section></main>';
  const look = () => fetch(NEW_HOME + 'hello', { mode: 'no-cors', signal: AbortSignal.timeout(2500) }).then(go, () => {
    $('stuck').textContent = 'It isn\'t running yet. Double-click "Start Use It Up" in the same folder as this page, then try again.';
    if (!document.querySelector('.main')) $('stuck').insertAdjacentHTML('afterend', '<button class="main">Try again</button>');
    document.querySelector('.main').onclick = look;
  });
  look();
  throw new Error('Moving over to ' + NEW_HOME);
}
if (location.hash.startsWith('#bring=')) {
  try {
    const old = JSON.parse(decodeURIComponent(location.hash.slice(7)));
    if (!Object.keys(state.have).length && !state.shop.length) {
      const own = Object.fromEntries(Object.entries(old.custom || {}).filter(([k, v]) => k.startsWith('my:') && typeof v === 'string').map(([k, v]) => [k, v.slice(0, 40)]));
      const real = id => !!(FOODS[id] || own[id]);
      state = { ...state, custom: own,
        have: Object.fromEntries(Object.entries(old.have || {}).filter(([k]) => real(k)).map(([k, v]) => [k, { use: Number.isFinite(v?.use) ? v.use : null, ...(v?.frozen ? { frozen: true } : {}) }])),
        shop: (Array.isArray(old.shop) ? old.shop : []).filter(x => real(x?.id)).map(x => ({ id: x.id, done: !!x.done })),
        avoid: (Array.isArray(old.avoid) ? old.avoid : []).filter(a => AVOIDS[a]),
        energy: [0, 1, 2].includes(old.energy) ? old.energy : 2, serves: old.serves >= 1 && old.serves <= 8 ? Math.round(old.serves) : 2 };
      localStorage.setItem(KEY, JSON.stringify(state));
    }
  } catch { /* nothing worth bringing */ }
  history.replaceState(null, '', location.pathname);
}
const food = id => FOODS[id] || MORE[id] || state.extra[id] || (state.custom[id] && { id, name: state.custom[id], pic: '🍽️', days: null, risky: false, has: [], other: [] });
const inRecipes = id => !!(FOODS[id] || MORE[id]);
// Foods that only come with the extra recipes are kept with your things, so they still have a name offline.
const keep = id => { if (MORE[id]) { const { name, pic, place, days, risky, has } = MORE[id]; state.extra[id] = { id, name, pic, place, days, risky, has, other: [] }; } };
for (const id of Object.keys(state.have)) if (!food(id)) delete state.have[id];

let saveWarned = false;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { if (!saveWarned) { saveWarned = true; toast("Your browser isn't letting this page save, so changes will be lost when you close it."); } }
}


/* ---------- days ---------- */

const today = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; };
const daysLeft = id => { const h = state.have[id]; return !h || h.use == null ? null : h.use - today(); };
const asDate = day => new Date(day * 864e5).toISOString().slice(0, 10);

function when(id) {
  const d = daysLeft(id);
  if (state.have[id]?.frozen) return { cls: 'fine', text: 'in the freezer' };
  if (d == null) return { cls: 'fine', text: 'keeps for ages' };
  if (d < 0) return { cls: 'gone', text: 'past its date' };
  if (d === 0) return { cls: 'today', text: 'use today' };
  if (d === 1) return { cls: 'soon', text: 'use by tomorrow' };
  return { cls: d <= 3 ? 'soon' : 'fine', text: `${d} days left` };
}
const whenTag = id => { const w = when(id); return `<span class="when ${w.cls}">${w.text}</span>`; };

/* ---------- matching meals to the kitchen ---------- */

const usable = id => id in state.have && !(daysLeft(id) < 0);
// What's in it: the usual things, plus whatever is printed for the exact product they have.
const traits = id => [...new Set([...food(id).has, ...(state.have[id]?.has || [])])];
const avoided = id => traits(id).some(x => state.avoid.includes(x));
const urgency = id => { const d = daysLeft(id); return d == null ? 0 : d <= 0 ? 6 : d === 1 ? 4 : d <= 3 ? 2 : d <= 5 ? 1 : 0; };

// Works out which ingredients to use. Gives null if the meal can't be made without something they avoid.
function match(recipe) {
  if (recipe.has?.some(x => state.avoid.includes(x))) return null;
  const picks = [];
  for (const need of recipe.needs) {
    const options = need.any.filter(id => !avoided(id));
    if (!options.length) {
      if (!need.extra) return null;
      picks.push(null);
      continue;
    }
    const got = options.filter(usable).sort((a, b) => (b === only) - (a === only) || urgency(b) - urgency(a));
    picks.push({ need, id: got[0] || options[0], have: got.length > 0, swaps: options });
  }
  const real = picks.filter(Boolean);
  return {
    recipe, picks,
    missing: real.filter(p => !p.have && !p.need.extra).map(p => p.id),
    saves: [...new Set(real.filter(p => p.have && urgency(p.id) >= 2).map(p => p.id))],
    score: real.reduce((n, p) => n + (p.have ? urgency(p.id) * (p.need.extra ? 0.5 : 1) : 0), 0)
  };
}

/* ---------- changing the kitchen ---------- */

const kitchenSnapshot = () => { const old = JSON.stringify([state.have, state.custom, state.shop]); return () => { [state.have, state.custom, state.shop] = JSON.parse(old); save(); render(); }; };

function put(id, p) {
  const f = food(id);
  keep(id);
  state.have[id] = { use: f.days ? today() + f.days : null };
  if (p) Object.assign(state.have[id], { as: p.name, img: p.img, has: allergensOf(p) });
}

const plain = s => s.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, '').replace(/\s+/g, ' ').trim();
const FILLER = /^(some|a|an|the|half|of|few|bit|bits|bag|tin|can|pack|packet|bunch|leftover|\d+)\s+/;
function findFood(text) {
  const full = plain(text);
  const tries = [full];
  let t = full;
  while (FILLER.test(t)) { t = t.replace(FILLER, ''); tries.push(t); }
  for (const word of tries) {
    const hit = [...Object.values(FOODS), ...Object.values(MORE)].find(f => plain(f.name) === word || f.other.includes(word));
    if (hit) return hit.id;
  }
  return null;
}
// Also understands longer names, like "cheddar cheese" or "Brennans bread".
const guessFood = text => findFood(text) || foodFor({ name: text, cats: [] });
function customFood(text) {
  const name = text.trim().slice(0, 40);
  const id = 'my:' + plain(name);
  if (id === 'my:') return null;
  state.custom[id] ||= name[0].toUpperCase() + name.slice(1);
  return id;
}
const pieces = text => text.split(/[,\n;]+/).map(s => s.trim()).filter(Boolean);

/* ---------- drawing ---------- */

let only = null;         // a food picked on the shelf
let more = '';           // which long list is showing in full
let crossed = new Set(); // steps ticked off on the open recipe
const scrolls = { cook: 0, recipes: 0 };
let cameFrom = 'cook';   // the page to go back to from a recipe
let shown = '';

const route = () => {
  const hash = decodeURIComponent(location.hash.slice(1));
  if (hash.startsWith('make/')) {
    const recipe = RECIPES.find(r => r.id === hash.slice(5));
    if (recipe || (!book.ready && hash.startsWith('make/w'))) return { page: 'recipe', recipe };
  }
  if (['cook', 'recipes', 'kitchen', 'find', 'shop'].includes(hash)) return { page: hash };
  return { page: 'cook' };
};

function render() {
  const active = document.activeElement?.dataset;
  const mark = active?.act ? [active.act, active.id] : null;

  const { page, recipe } = route();
  for (const id of ['cook', 'recipes', 'kitchen', 'find', 'shop', 'recipe']) $(id).hidden = id !== page;
  document.querySelectorAll('[data-tab]').forEach(a => {
    if (a.dataset.tab === (page === 'recipe' ? cameFrom : page)) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $('kitchen-count').textContent = Object.keys(state.have).length || '';
  $('shop-count').textContent = state.shop.filter(s => !s.done).length || '';
  document.title = recipe ? `${recipe.name} · Use It Up` : 'Use It Up';

  if (page !== 'recipe') { stop3d('recipe-top'); $('recipe-top').dataset.key = ''; }
  ({ cook: drawCook, recipes: drawBook, kitchen: drawKitchen, find: drawFind, shop: drawShop, recipe: () => drawRecipe(recipe) })[page]();

  Scene.pills(); Scene.tint(); Scene.ask();
  if (mark && !document.activeElement?.dataset?.act) {
    [...document.querySelectorAll('[data-act]')].find(b => b.dataset.act === mark[0] && b.dataset.id === mark[1])?.focus({ preventScroll: true });
  }
}

/* ---------- pictures ---------- */

const TILE = [[1, .85, .1], [1, .32, .19], [1, .45, .71], [.45, .86, 1], [.65, .55, 1]];
const tileOf = r => r.tile;
const spinning = {}; // the live 3D pictures, by the place they are in

// Puts a dish that can be spun into a box. Leaves it alone if it is already showing the right one.
function show3d(place, recipe, picks) {
  const box = $(place).querySelector('.stage'), key = recipe.id + (picks || []).map(p => p?.id || '').join();
  if (!box || (spinning[place]?.key === key && box.contains(spinning[place].canvas))) return;
  spinning[place]?.stop?.();
  const canvas = document.createElement('canvas');
  canvas.width = 1000; canvas.height = 800; canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', `3D model of ${recipe.name}. Use the left and right arrow keys to turn it.`);
  box.textContent = '';
  box.append(canvas);
  const stop = Dishes.stage(canvas, recipe, picks, TILE[tileOf(recipe)]);
  if (stop) { const tip = document.createElement('span'); tip.className = 'spin'; tip.textContent = 'Drag to spin'; box.append(tip); }
  else box.innerHTML = `<span class="no3d" aria-hidden="true">${recipe.pic}</span>`;
  spinning[place] = { key, stop, canvas };
}
function stop3d(place) { spinning[place]?.stop?.(); delete spinning[place]; }

// A real photo, or the 3D one if the photo won't load.
const photo = (r, big, alt = '') => r.photo ? `<img src="${esc(big ? r.photo.big : r.photo.src)}" alt="${esc(alt)}" data-dish="${esc(r.id)}" ${big ? '' : 'loading="lazy"'} decoding="async" draggable="false">` : `<span class="no3d" aria-hidden="true">${r.pic}</span>`;
document.addEventListener('error', e => {
  const img = e.target;
  if (img.tagName !== 'IMG' || !img.dataset.dish) return;
  // Connections drop, so ask again a few times first.
  const tries = +(img.dataset.tries || 0);
  if (tries < 3) { img.dataset.tries = tries + 1; setTimeout(() => { if (img.isConnected) img.src = img.src; }, 1000 + tries * 2500); return; }
  const r = RECIPES.find(x => x.id === img.dataset.dish);
  if (!r) return;
  const c = document.createElement('canvas');
  if (!r.world && Dishes.thumb(c, r, match(r)?.picks, TILE[tileOf(r)])) img.replaceWith(c);
  else img.replaceWith(Object.assign(document.createElement('span'), { className: 'no3d', textContent: r.pic }));
}, true);

document.addEventListener('load', e => e.target.dataset?.dish && e.target.classList.add('in'), true);

const spell = m => m < 90 ? `${m} minutes` : `${Math.floor(m / 60)} hour${m < 120 ? '' : 's'}${m % 60 ? ` ${m % 60}` : ''}`;
const facts = (r, big) => `<div class="facts"><span class="${big ? 'big' : ''}">${r.world ? 'About ' : ''}${spell(r.mins)}${r.wait ? `, plus ${r.wait} hours' wait` : r.overnight ? ', plus overnight' : ''}</span><span class="${big ? 'big' : ''}"><span class="meter" aria-hidden="true">${[0, 1, 2, 3].map(i => `<i${i <= r.hard ? ' class="on"' : ''}></i>`).join('')}</span>${HARD[r.hard]}</span></div>`;
const heart = r => `<button class="heart" data-act="save" data-id="${esc(r.id)}" aria-pressed="${!!state.saved[r.id]}" aria-label="Save ${esc(r.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15.5 2 12 2 8.2 2 5.200 4.300 3 7 3c2 0 3.900 1.100 5 3 1.100-1.900 3-3 5-3 2.700 0 5 2.200 5 5.200 0 3.800-3 7.300-10 12.800z"/></svg></button>`;
const fill = (id, html) => { const el = $(id); if (el.dataset.html === undefined || drawn.get(id) !== html) { el.innerHTML = html; el.dataset.html = ''; drawn.set(id, html); return true; } return false; };
const drawn = new Map();
const names = ids => esc(list(ids.map(id => lower(food(id).name))));

/* ---------- the plate at the top ---------- */

let meal = Gear.byClock(); // starts on whatever people are eating around now
let deck = [], heroKey = '';
const canCook = r => Gear.fits(r, state.kit);
const reason = m => m.missing.length > 2 ? (m.recipe.tags.has('tasty') ? 'One of our tastiest' : `${m.missing.length} things to buy`) : m.missing.length ? `Only missing ${names(m.missing)}` : m.saves.length ? `Uses up your ${names(m.saves)}` : 'You have everything';
const long = name => name.length > 34 ? ' longer' : name.length > 20 ? ' long' : '';

// Which 3D food goes round the plate, going by what's in the dish.
const LOOKALIKE = [['egg', /egg/], ['tomato', /tomato|passata/], ['lemon', /lemon|lime/], ['chilli', /chill|curry/], ['garlic', /garlic/], ['onion', /onion|shallot|leek/], ['carrot', /carrot|parsnip/], ['broccoli', /broccoli|cabbage|kale|spinach/], ['mushroom', /mushroom/], ['pepper', /pepper(?!corn)/], ['cheese', /cheese|parmesan|mozz|cheddar|feta|halloumi|butter/], ['avocado', /avocado/], ['basil', /basil|herb|coriander|mint|parsley|pesto|thyme/], ['strawberry', /berr|cherr|jam/]];
function around(r) {
  const words = r.world ? r.all.map(x => x.name.toLowerCase()).filter(w => !/black pepper|ground pepper/.test(w)) : r.needs.flatMap(n => n.any.slice(0, 2)).map(i => i.replace(/_/g, ' '));
  const hit = LOOKALIKE.filter(([, re]) => words.some(w => re.test(w))).map(x => x[0]), rest = r.meals.has('dessert') ? ['strawberry', 'lemon', 'egg', 'cheese'] : ['chilli', 'garlic', 'basil', 'tomato', 'lemon', 'onion'];
  const out = [...new Set([...hit, ...rest])].slice(0, 7);
  while (out.length < 7) out.push(out[out.length % Math.max(1, hit.length || 3)]);
  return out;
}
const dishWords = m => `<p class="why">${reason(m)}</p><h2 class="${long(m.recipe.name).trim()}"><a href="#make/${esc(m.recipe.id)}">${esc(m.recipe.name)}</a></h2>${facts(m.recipe)}
  <div class="row"><button class="main go" data-act="go" data-id="make/${esc(m.recipe.id)}">Make this</button><button class="second" data-act="toss">Toss me another</button></div>`;

function drawHero(meals) {
  const word = Gear.MEALS[meal].toLowerCase();
  if ($('ask').dataset.word !== word) {
    $('ask').dataset.word = word; $('ask').setAttribute('aria-label', `What's for ${word}?`);
    $('ask').innerHTML = ["What's for", word + '?'].map((line, n) => `<span class="line l${n}" aria-hidden="true">${[...line].map(c => c === ' ' ? '<i class="gap">&nbsp;</i>' : `<i>${esc(c)}</i>`).join('')}</span>`).join('');
    [...$('ask').querySelectorAll('i')].forEach((i, n) => { i.style.animationDelay = n * .028 + 's'; });
    Scene.speak($('ask'));
  }
  fill('meal', Object.entries(Gear.MEALS).map(([k, n]) => `<button data-act="meal" data-id="${k}" aria-pressed="${meal === k}">${n}</button>`).join(''));
  const key = meals.map(m => m.recipe.id + m.missing.length + m.saves.length).join();
  if (heroKey === key) return;
  heroKey = key; deck = Scene.has() ? meals.filter(m => m.recipe.photo) : meals;
  if (!meals.length) { $('dish').innerHTML = `<h2>Nothing fits yet</h2><p>${book.ready ? 'Try another meal, or tick a few more cookers below.' : 'Getting the recipes...'}</p>`; $('plate').hidden = true; Scene.clear(); return; }
  $('plate').hidden = false;
  const show = i => { const m = deck[i]; if (!m) return; $('dish').innerHTML = `<div class="swap">${dishWords(m)}</div>`; $('plate').href = '#make/' + m.recipe.id; $('plate').setAttribute('aria-label', m.recipe.name); if (!Scene.has()) $('plate').innerHTML = photo(m.recipe, true); };
  if (!Scene.has()) return show(0);
  Scene.serve($('plate'), deck.map(m => ({ src: m.recipe.photo.big, food: around(m.recipe) })), show);
}

/* ---------- what they cook with ---------- */

function drawGear() {
  fill('gear', Object.entries(Gear.ALL).map(([k, n]) => `<button data-act="gear" data-id="${k}" data-gear="${k}" aria-pressed="${state.kit.includes(k)}"><span class="spot"></span><b>${n}</b></button>`).join(''));
  const n = RECIPES.filter(canCook).length;
  $('gear-count').innerHTML = state.kit.length ? `<b>${n}</b> recipes work with your ${esc(list(state.kit.map(k => k === 'bbq' || k === 'aga' ? Gear.ALL[k].replace('B', 'b') : lower(Gear.ALL[k]))))}. <button class="text" data-act="no-gear">Clear</button>` : "Tap everything you've got. You'll only see meals you can actually cook, with air fryer and Aga settings worked out.";
}

/* ---------- the rows of recommendations ---------- */

const GROUNDS = { tasty: 'lemon', saved: 'pink', like: 'green', air: 'sky', aga: 'orange', quick: 'green', comfort: 'orange', irish: 'green', cheap: 'lemon', veg: 'lime', world: 'sky', sweet: 'pink', chocolate: 'orange', swift: 'green', bakes: 'lemon', fruity: 'pink', eggs: 'sky', stack: 'pink', morning: 'green' };
const round = (r, copy) => `<a class="round-dish" href="#make/${esc(r.id)}" ${copy ? 'tabindex="-1" aria-hidden="true"' : ''}><span class="china">${photo(r)}</span><b>${esc(r.name)}</b><small>${r.world ? 'About ' : ''}${spell(r.mins)}</small></a>`;
const small = r => `<article class="mini"><div class="shot">${photo(r)}</div>${heart(r)}<div class="over"><h3><a href="#make/${esc(r.id)}">${esc(r.name)}</a></h3><p>${r.world ? 'About ' : ''}${spell(r.mins)}</p></div></article>`;
function drawRows(ok) {
  const rows = Picks.rows(ok, state, meal), slid = new Map([...document.querySelectorAll('#rows .reel')].map(el => [el.dataset.row, el.scrollLeft]));
  const html = rows.map(w => `<div class="zone" data-ground="${GROUNDS[w.id] || ''}"><div class="head"><div><h2>${esc(w.title)}</h2>${w.about ? `<p>${esc(w.about)}</p>` : ''}</div>
      <div class="ends">${w.see ? `<button class="second" data-act="see" data-id="${esc(JSON.stringify(w.see))}">See all</button>` : ''}${w.look === 'belt' ? '' : `<button class="round" data-act="slide" data-id="${w.id} -1" aria-label="Back along ${esc(w.title)}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="round" data-act="slide" data-id="${w.id} 1" aria-label="Along ${esc(w.title)}"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>`}</div></div>
    ${w.look === 'belt' ? `<div class="belt n${w.list.length}"><div class="track">${w.list.map(r => round(r)).join('')}${w.list.map(r => round(r, true)).join('')}</div></div>` : `<div class="reel" data-row="${w.id}">${w.list.map(small).join('')}</div>`}</div>`).join('') + (book.ready ? '' : `<div class="wide-in">${bookNote()}</div>`);
  if (!fill('rows', html)) return;
  document.querySelectorAll('#rows .reel').forEach(el => { if (slid.get(el.dataset.row)) el.scrollLeft = slid.get(el.dataset.row); });
}

function drawCook() {
  const ids = Object.keys(state.have);
  const first = ids.filter(id => usable(id) && daysLeft(id) != null && daysLeft(id) <= 3).sort((a, b) => daysLeft(a) - daysLeft(b));
  const past = ids.filter(id => daysLeft(id) < 0);
  if (only && !usable(only)) only = null;

  drawGear();
  $('shelf').hidden = !first.length && !past.length;
  fill('shelf', `${first.length ? `<h2>Use these first</h2><p>Tap one to see meals that use it.</p><div class="shelf">${first.map(id => `<button data-act="only" data-id="${esc(id)}" aria-pressed="${only === id}"><span class="pic" aria-hidden="true">${food(id).pic}</span><b>${esc(food(id).name)}</b>${whenTag(id)}</button>`).join('')}</div>` : ''}
    ${past.length ? `<p><a href="#kitchen">${past.length === 1 ? '1 thing is' : `${past.length} things are`} past the date. Check ${past.length === 1 ? 'it' : 'them'} in your kitchen.</a></p>` : ''}`);
  fill('energy', EFFORT.map((e, i) => `<button data-act="energy" data-id="${i}" aria-pressed="${state.energy === i}" title="${e.about}">${e.name}</button>`).join(''));
  $('avoid-button').textContent = state.avoid.length ? `Leaving out ${list(state.avoid.map(a => lower(AVOIDS[a])))}` : "Anything you don't eat?";

  const can = RECIPES.filter(r => r.effort <= state.energy && canCook(r)).map(match).filter(Boolean), ok = can.map(m => m.recipe), its = can.filter(m => m.recipe.meals.has(meal));
  if (!ids.length) {
    const good = its.filter(m => state.rated[m.recipe.id] !== 'no').map(m => m.recipe), top = Picks.mixed(good.filter(r => r.tags.has('tasty')), 'top');
    drawHero([...new Set([...top, ...Picks.mixed(good, 'top')])].slice(0, 8).map(match));
    fill('meals', '');
    drawRows(ok);
    return;
  }

  const all = (only ? can.filter(m => m.picks.some(p => p?.have && p.id === only)) : its).sort((a, b) => b.score - a.score || b.recipe.meals.has(meal) - a.recipe.meals.has(meal) || b.recipe.tags.has('tasty') - a.recipe.tags.has('tasty') || a.recipe.mins - b.recipe.mins);
  const worth = m => m.score * .6 - m.missing.length * 3 + (m.recipe.tags.has('tasty') ? 1 : 0) + (state.rated[m.recipe.id] === 'love' ? 2 : state.rated[m.recipe.id] === 'no' ? -9 : 0);
  drawHero(its.map(m => [worth(m), m]).sort((a, b) => b[0] - a[0] || a[1].recipe.mins - b[1].recipe.mins).slice(0, 8).map(x => x[1]));

  const now = all.filter(m => !m.missing.length), one = all.filter(m => m.missing.length === 1), two = all.filter(m => m.missing.length === 2);
  const some = (id, title, meals, n) => `<div class="group"><h2>${title}</h2><div class="cards">${(more === id ? meals : meals.slice(0, n)).map(m => card(m)).join('')}</div>${meals.length > n && more !== id ? `<div><button class="second" data-act="more" data-id="${id}">Show ${meals.length - n} more</button></div>` : ''}</div>`;
  let html = '';
  if (only) html += `<div class="row"><h2>Meals using ${esc(lower(food(only).name))}</h2><button class="small" data-act="only" data-id="${esc(only)}">Show all meals</button></div>`;
  if (now.length) html += some('now', meal === 'dessert' ? 'Sweet things you can make now' : `You can make ${now.length === 1 ? 'this' : 'these'} for ${lower(Gear.MEALS[meal])}`, now, 7);
  else html += `<div class="empty"><h2>Nothing you can make right now</h2><p>${
    only && !inRecipes(only) ? 'None of the recipes use this one, sorry.'
    : state.energy < 2 ? 'Try the next energy level up, or grab one of the things below.'
    : one.length ? 'You\'re close though. These only need one more thing.'
    : only ? 'You need a few more things for these.' : 'Add a few more basics, like pasta, eggs, bread or an onion.'}</p></div>`;
  if (one.length) html += some('one', 'One thing short', one, 6);
  if (two.length && now.length + one.length < 8) html += some('two', 'Two things short', two, 6);
  const far = only ? all.filter(m => m.missing.length > 2) : [];
  if (far.length && now.length + one.length + two.length < 8) html += some('far', 'With a few more things', far, 6);
  fill('meals', html);
  drawRows(ok);
}

/* ---------- every recipe ---------- */

const book = { ready: false, error: '' };
const START = { q: '', kind: '', meal: '', from: '', time: 0, hard: -1, sort: 'best', show: 23, any: false };
let view = { ...START };
const bookNote = () => `<div class="empty">${book.error ? `<h2>The rest of the recipes didn't load</h2><p>${esc(book.error)}</p><button class="main" data-act="get-book">Try again</button>` : '<h2>Getting hundreds more recipes...</h2><p>The first time takes a few seconds.</p>'}</div>`;

async function getBook() {
  book.error = '';
  try {
    const { meals } = await lookup('/recipes');
    RECIPES.push(...World.load(meals, RECIPES.filter(r => !r.world)).map(Picks.sort));
    book.ready = true;
    // Things typed in before their recipes had arrived now count.
    for (const id of Object.keys(state.have)) if (id.startsWith('my:')) { const hit = findFood(food(id).name); if (hit && !(hit in state.have)) { keep(hit); state.have[hit] = state.have[id]; delete state.have[id]; } }
    save();
  } catch (err) { book.error = err.message; }
  render();
}

function drawBook() {
  const f = view, words = f.q.toLowerCase().split(/[\s,]+/).map(w => w.replace(/(?<=\w{3})e?s$/, '')).filter(w => w.length > 1 && !/^(and|with|something|the|some|recipe|for)$/.test(w));
  fill('kinds', Picks.KINDS.map(([k, n]) => `<button type="button" data-act="kind" data-id="${k}" aria-pressed="${f.kind === k}">${n}</button>`).join(''));
  fill('book-meal', [['', 'Any meal'], ...Object.entries(Gear.MEALS)].map(([k, n]) => `<button type="button" data-act="book-meal" data-id="${k}" aria-pressed="${f.meal === k}">${n}</button>`).join(''));
  const places = [...new Set(RECIPES.map(r => r.from).filter(Boolean))].sort();
  if (fill('book-from', `<option value="">From anywhere</option>${places.map(p => `<option>${esc(p)}</option>`).join('')}`) || true) $('book-from').value = f.from;
  fill('book-hard', `<option value="-1">Any difficulty</option>${HARD.map((h, i) => `<option value="${i}">${h}</option>`).join('')}`);
  $('book-hard').value = f.hard; $('book-time').value = f.time; $('book-sort').value = f.sort;
  if (document.activeElement !== $('book-box')) $('book-box').value = f.q;

  let left = 0, stuck = 0;
  const found = RECIPES.filter(r => (!f.meal || r.meals.has(f.meal)) && (!f.kind || (f.kind === 'saved' ? state.saved[r.id] || state.rated[r.id] === 'love' : r.tags.has(f.kind))) && (!f.from || r.from === f.from) && (!f.time || (r.mins <= f.time && !r.wait)) && (f.hard < 0 || r.hard === f.hard) && words.every(w => r.words.includes(w))).filter(r => f.any || canCook(r) || !++stuck)
    .map(match).filter(m => m || !++left);
  const named = m => words.length && words.every(w => m.recipe.name.toLowerCase().includes(w)) ? 4 : 0;
  const order = { best: m => -named(m) - (state.rated[m.recipe.id] === 'love' ? 3 : state.rated[m.recipe.id] === 'no' ? -9 : 0) - (m.recipe.tags.has('tasty') ? 2 : 0), have: m => m.missing.length - m.score * .1, fast: m => m.recipe.mins + (m.recipe.wait || 0) * 60, easy: m => m.recipe.hard * 1000 + m.recipe.mins }[f.sort];
  const mixed = new Map(Picks.mixed(RECIPES, 'book').map((r, i) => [r, i]));
  const sorted = found.map(m => [order(m), mixed.get(m.recipe), m]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
  const filtered = f.q || f.kind || f.meal || f.from || f.time || f.hard >= 0;
  fill('book', (book.ready ? '' : bookNote()) + (sorted.length ? `<div class="group"><div class="row"><h2>${sorted.length} ${sorted.length === 1 ? 'recipe' : 'recipes'}</h2>${filtered ? '<button class="small" data-act="reset">Start again</button>' : ''}</div>
      ${left ? `<p>${left} more hidden because of what you don't eat.</p>` : ''}${stuck ? `<p>${stuck} more need something you don't cook with. <button class="text" data-act="any">Show them too</button></p>` : ''}<div class="cards">${sorted.slice(0, f.show).map(m => card(m, !Object.keys(state.have).length)).join('')}</div>
      ${sorted.length > f.show ? '<div><button class="second" data-act="more-book">Show more</button></div>' : ''}</div>`
    : f.kind === 'saved' && !f.q ? '<div class="empty"><h2>Nothing saved yet</h2><p>Tap the heart on any recipe and it turns up here.</p></div>' : `<div class="empty"><h2>Nothing like that</h2><p>Try fewer words or loosen the choices.${stuck ? ` ${stuck} need something you don't cook with.` : ''}</p><button class="main" data-act="reset">Start again</button></div>`));
  fill('book-credit', 'Most of these recipes and their photos come from <a href="https://www.themealdb.com" target="_blank" rel="noopener">TheMealDB</a>, a free collection people add to. The rest are this app\'s own, with photos from Wikimedia Commons and Flickr. The person who took each one is named on its recipe.');
}

const onList = id => state.shop.some(s => s.id === id && !s.done);

function card(m, plain) {
  const r = m.recipe, wanted = m.missing.filter(id => !onList(id)), few = m.missing.length <= 4;
  return `<article class="card"><div class="tile lean">${photo(r)}${state.kit.includes('air') && r.tags.has('air') ? '<span class="tag">Air fryer</span>' : ''}</div>${heart(r)}
    <div class="text"><h3><a href="#make/${esc(r.id)}">${esc(r.name)}</a></h3>
    ${facts(r)}
    ${m.saves.length ? `<p class="uses">Uses up your ${names(m.saves)}</p>` : ''}
    ${plain ? '' : m.missing.length ? `<p class="lacks">Needs ${few ? names(m.missing) : `${m.missing.length} more things`}${!few ? '' : wanted.length ? ` <button class="text" data-act="want" data-id="${esc(wanted.join(' '))}">Add to shopping</button>` : ' (on your list)'}</p>` : m.saves.length ? '' : '<p class="got">You have everything</p>'}</div>
  </article>`;
}

const thing = id => state.have[id]?.img ? `<img class="pic" src="${esc(state.have[id].img)}" alt="" loading="lazy">` : `<span class="pic" aria-hidden="true">${food(id).pic}</span>`;
const product = id => state.have[id]?.as && state.have[id].as !== food(id).name ? `<small>${esc(state.have[id].as)}</small>` : '';

function drawKitchen() {
  const ids = Object.keys(state.have).sort((a, b) => (daysLeft(a) ?? 1e6) - (daysLeft(b) ?? 1e6) || food(a).name.localeCompare(food(b).name));
  const past = ids.filter(id => daysLeft(id) < 0);
  const good = ids.filter(id => !past.includes(id));

  $('have').innerHTML =
    (past.length ? `<div class="warn"><h2>Past the date</h2><p>Recipes leave these out until you've checked them.</p><ul class="list">${past.map(id => `<li>
      ${thing(id)}
      <span class="name">${esc(food(id).name)}${product(id)}${food(id).risky ? '<br><span class="hint">Don\'t eat this after its use-by date, even if it looks fine.</span>' : ''}</span>
      ${food(id).risky ? '' : `<button class="small" data-act="fine" data-id="${esc(id)}">Still good</button>`}
      <button class="small" data-act="date" data-id="${esc(id)}">Fix date</button>
      <button class="small" data-act="gone" data-id="${esc(id)}">Thrown away</button></li>`).join('')}</ul></div>` : '') +
    (good.length ? `<div class="group"><h2>What you've got</h2><p>The dates are guesses. Tap a date to put in the real one.</p><ul class="list">${good.map(id => `<li>
      ${thing(id)}
      <span class="name">${esc(food(id).name)}${product(id)}</span>
      <button class="when date ${when(id).cls}" data-act="date" data-id="${esc(id)}" aria-label="${esc(food(id).name)}, ${when(id).text}. Change date">${when(id).text}</button>
      <button class="small" data-act="gone" data-id="${esc(id)}" aria-label="${esc(food(id).name)} is all gone">All gone</button></li>`).join('')}</ul></div>
      <div><button class="main" data-act="go" data-id="cook">See what I can cook</button></div>` : '');

  $('picker').innerHTML = Object.entries(PLACES).map(([place, title]) => `<div><h2>${title}</h2><div class="chips">${
    Object.values(FOODS).filter(f => f.place === place).map(f =>
      `<button data-act="toggle" data-id="${f.id}" aria-pressed="${f.id in state.have}"><span aria-hidden="true">${f.pic}</span> ${f.name}</button>`).join('')}</div></div>`).join('');
}

/* ---------- shops ---------- */

const products = new Map(); // everything looked up so far, by barcode
let search = { shop: '', q: '', busy: false, error: '', items: null, note: '' };

async function lookup(path) {
  if (typeof Online !== 'undefined') return Online(path); // the phone version has no server
  let r;
  try { r = await fetch(path); } catch { throw new Error('Use It Up has stopped running. Double-click "Start Use It Up" to start it again.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Something went wrong. Try again.');
  return j;
}
const countsAs = p => p.code in state.codes ? state.codes[p.code] : foodFor(p) || findFood(p.name || '');

function productCard(p) {
  const id = countsAs(p), at = shopsOf(p), mine = id && state.have[id]?.as === p.name;
  return `<article class="product">
    ${p.img ? `<img class="shot" src="${esc(p.img)}" alt="" loading="lazy">` : `<span class="shot" aria-hidden="true">${id ? food(id).pic : '🛒'}</span>`}
    <h3>${esc(p.name)}</h3>
    <p class="meta">${esc([p.brand && p.brand[0].toUpperCase() + p.brand.slice(1), p.size].filter(Boolean).join(', '))}</p>
    <p class="at">${at.map(k => `<span>${esc(SHOP_NAMES[k])}</span>`).join('')}</p>
    <div class="as"><select data-counts="${esc(p.code)}" aria-label="What ${esc(p.name)} counts as in recipes"><option>${id ? `Counts as ${esc(lower(food(id).name))}` : 'Not in any recipes'}</option></select>
    ${mine && inRecipes(id) ? `<button class="second" data-act="cook-with" data-id="${id}">See meals</button>` : `<button class="main" data-act="add-product" data-id="${esc(p.code)}">${mine ? 'Got it' : 'Add'}</button>`}</div>
  </article>`;
}

function drawFind() {
  $('shops').innerHTML = [['', 'All shops'], ...Object.entries(SHOP_NAMES)].map(([k, n]) => `<button type="button" data-act="shop" data-id="${k}" aria-pressed="${search.shop === k}">${esc(n)}</button>`).join('');
  const basic = search.q && guessFood(search.q);
  $('found').innerHTML = (basic ? `<div class="row">${basic in state.have && inRecipes(basic) ? `<button class="second" data-act="cook-with" data-id="${basic}">See what you can make with ${esc(lower(food(basic).name))}</button>` : `<button class="second" data-act="basic" data-id="${basic}">Just add ${esc(lower(food(basic).name))}, any brand</button>`}</div>` : '')
    + (search.busy ? '<div class="empty"><h2>Looking...</h2></div>'
    : search.error ? `<div class="empty"><h2>That didn't work</h2><p>${esc(search.error)}</p></div>`
    : search.items?.length ? `<div class="group"><h2>${esc(search.note)}</h2><div class="products">${search.items.map(productCard).join('')}</div></div>`
    : search.items ? `<div class="empty"><h2>No luck with that one</h2><p>${search.shop ? `Nothing in the database is marked as ${esc(SHOP_NAMES[search.shop])} for this. Lots of products don't say which shop they're from, so try All shops.` : 'Try fewer words, or scan the barcode.'}</p>${search.shop ? '<button class="main" data-act="shop" data-id="">Search all shops</button>' : ''}</div>` : '');
}

let searchNo = 0;
async function runSearch() {
  if (!search.q) { drawFind(); return; }
  const no = ++searchNo, { q, shop } = search;
  search = { ...search, busy: true, error: '', items: null };
  drawFind();
  try {
    const r = await lookup(`/find?q=${encodeURIComponent(q)}&shop=${shop}`);
    if (no !== searchNo) return;
    const want = guessFood(q);
    r.items.forEach(p => products.set(p.code, p));
    // The plain version of what they asked for goes first, then other things recipes can use.
    const rank = p => { const id = countsAs(p); return id && id === want ? 0 : id ? 1 : 2; };
    if (!r.close) r.items.sort((a, b) => rank(a) - rank(b));
    search = { ...search, busy: false, items: r.items, note: r.close ? 'No exact match, but these are close' : r.wider ? 'Not listed in Ireland, but found elsewhere' : shop ? `From ${SHOP_NAMES[shop]}` : 'Sold in Ireland' };
  } catch (err) {
    if (no !== searchNo) return;
    search = { ...search, busy: false, error: err.message };
  }
  if (route().page === 'find') drawFind();
}

function addProduct(code) {
  const p = products.get(code);
  if (!p) return;
  const undo = kitchenSnapshot();
  const id = countsAs(p) || customFood(p.name);
  if (!id) return;
  put(id, p);
  save(); render();
  if ($('scan-result')) drawScanned(p, true);
  const f = food(id);
  toast(inRecipes(id) ? `Added ${lower(f.name)}.${f.risky ? ' Check the date on the packet.' : ''}` : `Added ${p.name}. No recipes use it yet.`, 'Undo', undo);
}

let camOff = null;
const say = text => { if ($('cam-say')) $('cam-say').textContent = text; };
function drawScanned(p, added) {
  $('scan-result').innerHTML = added ? `<p><b>${esc(p.name)}</b> is in your kitchen. Scan the next one, or cook with it.</p>${inRecipes(countsAs(p)) ? `<p><button class="small" data-act="cook-with" data-id="${countsAs(p)}">See what you can make</button></p>` : ''}` : productCard(p);
}
let scanNo = 0;
async function scanned(code) {
  const no = ++scanNo;
  $('finder')?.classList.add('got');
  setTimeout(() => $('finder')?.classList.remove('got'), 700);
  say('Got it. Looking it up...');
  try {
    const p = await lookup('/product/' + code);
    if (no !== scanNo || !$('scan-result')) return;
    if (p.missing || !p.name) {
      say('Ready for the next one');
      $('scan-result').innerHTML = `<p>Barcode ${esc(code)} isn't in the database. What is it?</p><form id="unknown" data-code="${esc(code)}" class="add"><div class="add-row"><input type="text" id="unknown-name" aria-label="What is it?" placeholder="cheddar cheese" autocomplete="off"><button class="main" type="submit">Add</button></div></form>`;
      return;
    }
    products.set(p.code, p);
    drawScanned(p);
    say('Ready for the next one');
  } catch (err) { if (no === scanNo && $('scan-result')) { say('Ready'); $('scan-result').innerHTML = `<p>${esc(err.message)}</p>`; } }
}
async function scanBox() {
  openBox(`<h2 id="box-title">Scan a barcode</h2>
    <div class="finder" id="finder"><video id="cam" muted playsinline></video><div class="aim"></div><p class="say" id="cam-say">Turning the camera on...</p></div>
    <div id="scan-result"><p class="hint">Hold it about a hand's length from the camera, with the lines inside the box. The picture never leaves this PC.</p></div>
    <div class="row"><label class="file second">Use a photo<input type="file" id="scan-photo" accept="image/*"></label><button class="small" data-act="type-code">Type the number</button><button class="small" data-act="close">Done</button></div>`);
  const view = $('cam');
  try {
    const off = await Scan.camera(view, code => { if ($('box').open && view.isConnected) scanned(code); });
    if (!$('box').open || !view.isConnected) { off(); return; }
    camOff = off;
    say('Point it at a barcode');
  } catch (err) {
    if (!view.isConnected) return;
    $('finder').classList.add('off');
    say(err.name === 'NotAllowedError' ? 'The camera is blocked. Allow it from the icon in the address bar, or use a photo.' : err.name === 'NotFoundError' || err.message === 'none' ? 'No camera found. Use a photo or type the number.' : 'The camera is busy in another app. Close that app, or use a photo.');
  }
}

function drawShop() {
  const done = state.shop.filter(s => s.done).length;
  $('shop-list').innerHTML = !state.shop.length
    ? '<div class="empty"><h2>Nothing to buy</h2><p>When a meal is missing something, you can add it here with one tap.</p></div>'
    : `<ul class="list">${state.shop.map((s, i) => `<li><label class="tick"><input type="checkbox" data-act="bought" data-id="${i}" ${s.done ? 'checked' : ''}><span>${esc(food(s.id)?.name || s.id)}</span></label>
        <button class="small" data-act="unwant" data-id="${i}" aria-label="Remove ${esc(food(s.id)?.name || '')}">Remove</button></li>`).join('')}</ul>
      <div class="row">${done ? `<button class="main" data-act="unpack">Put ${done === 1 ? 'the ticked thing' : `${done} ticked things`} in my kitchen</button>` : '<p class="hint">Tick things as you buy them, then put them straight in your kitchen.</p>'}
      <button class="second" data-act="copy">Copy list</button></div>`;
}

const FRACTIONS = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
const PLURAL = new Set(['tin', 'slice', 'clove', 'handful', 'nest', 'fillet', 'rasher', 'portion']);
function amount(n, unit) {
  if (unit === 'g' || unit === 'ml') return `${Math.round(n / 5) * 5} ${unit}`;
  const q = Math.max(0.25, Math.round(n * 4) / 4);
  const whole = Math.floor(q);
  const text = (whole || '') + (FRACTIONS[q - whole] || '');
  return !unit ? text : `${text} ${q > 1 && PLURAL.has(unit) ? unit + 's' : unit}`;
}

/* how to do it on their own cooker */
let how = '';
const SAID = { oven: 'In the oven', air: 'In the air fryer', aga: 'On the Aga', slow: 'In the slow cooker' };
function cookerBox(r) {
  const every = Gear.plans(r), common = every.filter(p => p.id === 'oven' || p.id === 'air');
  // Until they've said what they own, an Aga or slow cooker is only offered next to something more usual.
  const mine = state.kit.length ? every.filter(p => state.kit.includes(p.id)) : common.length ? [...common, ...every.filter(p => !common.includes(p))] : [];
  const lacks = state.kit.length ? Gear.needs(r).filter(j => !j.some(g => state.kit.includes(g))) : [];
  const note = lacks.length ? `<p class="lack">You'd need ${esc(list(lacks.map(j => j.map(g => g === 'aga' ? 'an Aga' : /^[ao]/.test(g) ? `an ${lower(Gear.ALL[g])}` : `a ${lower(Gear.ALL[g])}`).slice(0, 2).join(' or '))))} for this one.</p>` : '';
  if (!mine.length) return note && `<div class="plan">${note}</div>`;
  const now = mine.find(p => p.id === how) || ['air', 'aga', 'oven', 'slow'].map(k => state.kit.length ? mine.find(p => p.id === k) : null).find(Boolean) || mine[0];
  return `<div class="plan">${note}<div class="seg" role="group" aria-label="Cooker">${mine.map(p => `<button data-act="how" data-id="${p.id}" aria-pressed="${p === now}">${SAID[p.id]}</button>`).join('')}</div>
    <p class="dial">${now.big.map(b => `<b>${esc(b)}</b>`).join('')}</p>${now.notes.map(n => `<p>${esc(n)}</p>`).join('')}</div>`;
}

let spun = ''; // the recipe being shown in 3D instead of its photo
const credit = r => !r.photo ? '' : r.world
  ? `Recipe and photo from <a href="${esc(r.photo.page)}" target="_blank" rel="noopener noreferrer">TheMealDB</a>.${r.source ? ` <a href="${esc(r.source)}" target="_blank" rel="noopener noreferrer">See the original recipe</a>.` : ''}${r.video ? ` <a href="${esc(r.video)}" target="_blank" rel="noopener noreferrer">Watch it being made</a>.` : ''}`
  : `${r.photo.near ? 'The photo shows a similar dish. ' : ''}Photo: <a href="${esc(r.photo.page)}" target="_blank" rel="noopener noreferrer">${esc(r.photo.by || 'unknown')}</a>${r.photo.licence ? `, ${r.photo.terms ? `<a href="${esc(r.photo.terms)}" target="_blank" rel="noopener noreferrer">${esc(r.photo.licence)}</a>` : esc(r.photo.licence)}` : ''}.`;

// What to put beside each ingredient: have it, need it, or it doesn't matter much.
function needLine(state, text, sub) {
  return `<li class="${{ have: '', skip: 'skip', no: 'no' }[state]}"><span class="mark" role="img" aria-label="${{ have: 'You have this', skip: 'Optional', no: 'You need this' }[state]}">${{ have: '✓', skip: '·', no: '✕' }[state]}</span><span>${esc(text)}</span>${sub ? `<span class="sub">${esc(sub)}</span>` : ''}</li>`;
}

function drawRecipe(r) {
  const m = r && match(r), back = `<button class="plain" data-act="back">Back to ${cameFrom === 'recipes' ? 'recipes' : 'meals'}</button>`;
  if (!m) {
    stop3d('recipe-top'); drawn.delete('recipe-top'); $('recipe-top').innerHTML = '';
    fill('recipe-body', r ? `<div class="empty"><h1>${esc(r.name)}</h1><p>This one has something you've said you don't eat.</p><button class="main" data-act="back">Go back</button></div>` : bookNote());
    return;
  }
  const times = r.whole || r.world ? 1 : state.serves;
  const picks = m.picks.filter(Boolean);
  const contains = (r.has || [...new Set(picks.flatMap(p => traits(p.id)))]).map(a => lower(AVOIDS[a]));
  const wanted = m.missing.filter(id => !onList(id));
  const frozen = picks.filter(p => p.have && state.have[p.id]?.frozen).map(p => lower(food(p.id).name));

  const in3d = spun === r.id && !r.world;
  if (fill('recipe-top', `${back}<div class="hero one"><div class="words"><h1 class="${long(r.name).trim()}">${esc(r.name)}</h1>${facts(r, true)}${r.from ? `<p class="lead">From ${esc(r.from)}</p>` : ''}
      <div class="row"><button class="second" data-act="save" data-id="${esc(r.id)}" aria-pressed="${!!state.saved[r.id]}">${state.saved[r.id] ? 'Saved' : 'Save it'}</button>${r.world || !r.photo || !Dishes.LOOKS[r.id] ? '' : `<button class="second" data-act="spin">${in3d ? 'Show the photo' : 'Spin it in 3D'}</button>`}</div></div>
      ${in3d || !r.photo ? `<div class="stage c${tileOf(r)}"></div>` : `<div class="poster lean">${photo(r, true, r.name)}</div>`}</div>`)) stop3d('recipe-top');
  if (in3d || !r.photo) show3d('recipe-top', r, m.picks);
  const lines = r.world
    ? r.all.map(x => needLine(x.pantry || (x.id && usable(x.id)) ? 'have' : x.little ? 'skip' : 'no', x.name + (x.amount ? `, ${x.amount}` : ''), x.little ? 'for flavour' : ''))
    : picks.map(p => {
      const swaps = p.swaps.filter(id => id !== p.id).map(id => lower(food(id).name));
      return needLine(p.have ? 'have' : p.need.extra ? 'skip' : 'no', `${food(p.id).name}, ${amount(p.need.amount * times, p.need.unit)}`, [p.need.extra ? 'nice to have' : '', !p.have && swaps.length ? `or ${swaps.slice(0, 4).join(', ')}` : ''].filter(Boolean).join(', '));
    });
  fill('recipe-body', `${cookerBox(r)}
    <div class="two">
      <div class="panel">
        <h2>What you need</h2>
        ${r.world ? '<p class="hint">These amounts make the whole recipe.</p>' : r.whole ? `<p class="hint">Makes ${r.whole}.</p>` : `<div class="serves"><button data-act="serves" data-id="-1" aria-label="Fewer people" ${times <= 1 ? 'disabled' : ''}>−</button><span>For ${times} ${times === 1 ? 'person' : 'people'}</span><button data-act="serves" data-id="1" aria-label="More people" ${times >= 8 ? 'disabled' : ''}>+</button></div>`}
        <ul class="needs">${lines.join('')}</ul>
        ${frozen.length ? `<p><b>Defrost first:</b> your ${esc(list(frozen))}. Overnight in the fridge is safest for meat and fish.</p>` : ''}
        ${wanted.length ? `<button class="second" data-act="want" data-id="${esc(wanted.join(' '))}">Add ${wanted.length === 1 ? esc(lower(food(wanted[0]).name)) : `${wanted.length} missing things`} to shopping</button>` : m.missing.length ? '<p class="hint">The missing things are on your shopping list.</p>' : ''}
        <p class="hint">${contains.length ? `${r.world ? 'Looks like it contains' : 'Usually contains'} ${list(contains)}. ` : ''}${r.world ? 'That\'s worked out from the words in the recipe, so it can miss things. ' : ''}If you have an allergy, check every packet.</p>
      </div>
      <div class="panel">
        <h2>How to make it</h2>
        ${r.world ? '<p class="hint">The time and difficulty are worked out from the steps, so give yourself some room.</p>' : ''}
        <ol class="steps">${r.steps.map((s, i) => {
          if (/^\d+ servings?\.?$/i.test(s.trim())) return '';
          const mins = s.match(/\s*\[(\d+)\]/);
          const text = degrees(s).replace(/\s*\[\d+\]/, '').replace(/\{(\d)\}/g, (_, n) => lower(food((m.picks[n] || { id: r.needs[n].any[0] }).id).name));
          return `<li><button class="step" data-act="cross" data-id="${i}" aria-pressed="${crossed.has(i)}"><span>${esc(text)}</span></button>
            ${mins ? `<button class="small" data-act="timer" data-id="${i}" data-mins="${mins[1]}">Start ${mins[1]} minute timer</button>` : ''}</li>`;
        }).join('')}</ol>
        <div><button class="main" data-act="made">I made this</button></div>
      </div>
    </div>
    <p class="credit">${credit(r)}</p>`);
}

/* ---------- pop-ups ---------- */

let toastTimer;
function toast(text, label, action) {
  clearTimeout(toastTimer);
  const t = $('toast');
  t.textContent = '';
  const span = document.createElement('span');
  span.textContent = text;
  t.append(span);
  if (label) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.onclick = () => { t.textContent = ''; action(); };
    t.append(b);
  }
  toastTimer = setTimeout(() => { t.textContent = ''; }, label ? 8000 : 5000);
}

function openBox(html) {
  tidyBox();
  if ($('box').open) $('box').close();
  $('box').innerHTML = `<div class="box">${html}</div>`;
  $('box').showModal();
}

function dateBox(id) {
  const f = food(id);
  const h = state.have[id];
  const d = daysLeft(id);
  openBox(`<h2 id="box-title">When does your ${esc(lower(f.name))} need using?</h2>
    ${f.risky ? '<p>Use the date on the packet for this one.</p>' : ''}
    <div class="row">${[[0, 'Today'], [1, 'Tomorrow'], [3, '3 days'], [7, 'A week']].map(([n, t]) => `<button class="small" data-act="set-date" data-id="${esc(id)}" data-days="${n}">${t}</button>`).join('')}
    ${f.risky ? '' : `<button class="small" data-act="set-date" data-id="${esc(id)}" data-days="">Keeps for ages</button>`}
    ${FREEZES.has(id) && !(d < 0) && !h.frozen ? `<button class="small" data-act="freeze" data-id="${esc(id)}">I froze it</button>` : ''}</div>
    <label class="group"><b>Or pick the date</b><input type="date" id="date-pick" data-id="${esc(id)}" value="${h.use == null ? '' : asDate(h.use)}"></label>
    <div class="row"><button class="main" data-act="save-date" data-id="${esc(id)}">Save date</button><button class="second" data-act="close">Cancel</button></div>`);
}

function avoidBox() {
  openBox(`<h2 id="box-title">What don't you eat?</h2><p>Meals that need these won't show up.</p>
    <div class="ticks">${Object.entries(AVOIDS).map(([id, name]) => `<label class="tick"><input type="checkbox" value="${id}" ${state.avoid.includes(id) ? 'checked' : ''}><b>${name}</b></label>`).join('')}</div>
    <p class="hint">This goes by what's usually in each food, so it can't promise a meal is safe for an allergy. Always check the packets.</p>
    <div class="row"><button class="main" data-act="save-avoid">Save</button><button class="second" data-act="close">Cancel</button></div>`);
}

const RATE = [['love', 'Loved it'], ['ok', 'It was fine'], ['no', 'Not for me']];
function madeBox(r) {
  const used = match(r).picks.filter(p => p?.have);
  openBox(`<h2 id="box-title">How was it?</h2>
    <div class="rate" role="group" aria-label="Rating">${RATE.map(([k, n]) => `<button class="small" data-act="rate" data-id="${k}" aria-pressed="${state.rated[r.id] === k}">${n}</button>`).join('')}</div>
    ${used.length ? `<h3>Did you finish any of these?</h3><p>Ticked things come out of your kitchen.</p>
    <div class="ticks">${used.map(p => { const f = food(p.id); return `<label class="tick"><input type="checkbox" value="${esc(p.id)}" ${f.days && f.days <= 7 ? 'checked' : ''}><b>${esc(f.name)}</b></label>`; }).join('')}</div>` : ''}
    <div class="row"><button class="main" data-act="save-made">Done</button><button class="second" data-act="close">Cancel</button></div>`);
}

const ticked = () => [...$('box').querySelectorAll('input[type="checkbox"]:checked')].map(i => i.value);

/* ---------- timers ---------- */

let sound;
function beep() {
  try {
    sound ||= new AudioContext();
    sound.resume();
    for (let i = 0; i < 6; i++) {
      const o = sound.createOscillator(), g = sound.createGain();
      const t = sound.currentTime + i * 0.35;
      o.frequency.value = i % 2 ? 660 : 880;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(sound.destination);
      o.start(t); o.stop(t + 0.32);
    }
  } catch { /* no sound, but the timer still turns red */ }
}
function drawTimers() {
  const now = Date.now();
  let rang = false;
  for (const t of state.timers) if (!t.rang && t.end <= now) { t.rang = rang = true; }
  if (rang) { save(); beep(); }
  const html = state.timers.map(t => {
    const s = Math.max(0, Math.ceil((t.end - now) / 1000));
    return { id: t.id, rang: t.rang, time: t.rang ? 'Done' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, name: t.name };
  });
  const box = $('timers');
  if (box.children.length !== html.length || [...box.children].some((c, i) => c.dataset.key !== `${html[i].id}${!!html[i].rang}`)) {
    box.innerHTML = html.map(t => `<div class="timer ${t.rang ? 'done' : ''}" data-key="${t.id}${!!t.rang}" ${t.rang ? 'role="alert"' : ''}><b></b><span>${esc(t.name)}</span><button data-act="stop-timer" data-id="${t.id}">${t.rang ? 'OK' : 'Stop'}</button></div>`).join('');
  }
  html.forEach((t, i) => { box.children[i].firstChild.textContent = t.time; });
}
setInterval(drawTimers, 500);

/* ---------- what the buttons do ---------- */

function want(ids) {
  const undo = kitchenSnapshot();
  for (const id of ids) if (!onList(id)) { keep(id); state.shop.push({ id, done: false }); }
  save(); render();
  toast(`Added ${lower(list(ids.map(id => food(id).name)))} to your shopping list.`, 'Undo', undo);
}

const acts = {
  scan: scanBox,
  shop: id => { search.shop = id; runSearch(); },
  'cook-with': id => { if ($('box').open) $('box').close(); only = id; more = ''; if (route().page === 'cook') render(); else location.hash = 'cook'; setTimeout(() => $('meals').scrollIntoView({ block: 'start' }), 60); },
  basic: id => { const undo = kitchenSnapshot(); put(id); save(); render(); toast(`Added ${lower(food(id).name)}.${food(id).risky ? ' Check the date on the packet.' : ''}`, 'Undo', undo); },
  'add-product': addProduct,
  'type-code': () => { $('scan-result').innerHTML = '<form id="code-form" class="add"><div class="add-row"><input type="text" id="code-box" inputmode="numeric" aria-label="Barcode number" placeholder="5011059001509" autocomplete="off"><button class="main" type="submit">Look up</button></div></form>'; $('code-box').focus(); },
  go: id => { location.hash = id; },
  back: () => { location.hash = cameFrom; },
  toss: () => { if (Scene.has()) Scene.toss(); else { const i = deck.findIndex(m => $('plate').href.endsWith('#make/' + m.recipe.id)), m = deck[(i + 1) % deck.length]; $('dish').innerHTML = dishWords(m); $('plate').href = '#make/' + m.recipe.id; $('plate').innerHTML = photo(m.recipe, true); } },
  meal: id => { meal = id; more = ''; only = null; render(); },
  'book-meal': id => { view = { ...view, meal: id, show: 23 }; render(); },
  any: () => { view = { ...view, any: true }; render(); },
  gear: id => { state.kit = state.kit.includes(id) ? state.kit.filter(k => k !== id) : [...state.kit, id]; more = ''; save(); Scene.jump(id); render(); },
  'no-gear': () => { state.kit = []; save(); render(); },
  how: id => { how = id; render(); },
  calm: () => Scene.setCalm(!Scene.calm),
  slide: id => { const [row, by] = id.split(' '), el = document.querySelector(`.reel[data-row="${row}"]`); el?.scrollBy({ left: by * el.clientWidth * .8, behavior: 'smooth' }); },
  see: id => { view = { ...START, ...JSON.parse(id) }; scrolls.recipes = 0; location.hash = 'recipes'; },
  kind: id => { view = { ...view, kind: id, show: 23 }; render(); },
  reset: () => { view = { ...START }; $('book-box').value = ''; render(); },
  'more-book': () => { view.show += 24; render(); },
  'get-book': () => { book.error = ''; render(); getBook(); },
  surprise: () => { const ok = RECIPES.filter(r => r.effort <= state.energy && canCook(r) && r.meals.has(meal) && state.rated[r.id] !== 'no' && r.id !== route().recipe?.id && match(r)), best = ok.filter(r => r.tags.has('tasty')), from = best.length > 3 && Math.random() < .6 ? best : ok; if (from.length) location.hash = 'make/' + from[Math.floor(Math.random() * from.length)].id; else toast('Nothing fits what you eat and cook with right now.'); },
  save: id => {
    if (state.saved[id]) delete state.saved[id]; else state.saved[id] = Date.now();
    save();
    toast(state.saved[id] ? 'Saved to your favourites.' : 'Taken out of your favourites.');
    if (route().page === 'recipe' || (route().page === 'recipes' && view.kind === 'saved')) render();
    else document.querySelectorAll('.heart').forEach(b => { if (b.dataset.id === id) b.setAttribute('aria-pressed', !!state.saved[id]); });
  },
  spin: () => { const id = route().recipe.id; spun = spun === id ? '' : id; render(); },
  rate: (id, b) => { document.querySelectorAll('[data-act="rate"]').forEach(x => x.setAttribute('aria-pressed', x === b)); },
  only: id => { only = only === id ? null : id; more = ''; render(); },
  more: id => { more = id; render(); },
  energy: id => { state.energy = +id; more = ''; save(); render(); },
  avoid: avoidBox,
  close: () => $('box').close(),
  want: id => want(id.split(' ')),
  toggle: id => {
    const undo = kitchenSnapshot();
    const f = food(id);
    if (id in state.have) { delete state.have[id]; save(); render(); toast(`Took ${lower(f.name)} out.`, 'Undo', undo); return; }
    put(id); save(); render();
    if (f.days) toast(f.risky ? `Added ${lower(f.name)}. Check the date on the packet.` : `Added ${lower(f.name)}, good for about ${f.days} days.`, 'Set date', () => { if (id in state.have) dateBox(id); });
    else toast(`Added ${lower(f.name)}.`);
  },
  gone: id => { const undo = kitchenSnapshot(); const name = food(id).name; delete state.have[id]; save(); render(); toast(`Took ${lower(name)} out.`, 'Undo', undo); },
  fine: id => { state.have[id].use = today() + 2; save(); render(); toast(`OK, use the ${lower(food(id).name)} in the next 2 days.`); },
  date: dateBox,
  'set-date': (id, b) => { state.have[id] = { ...state.have[id], frozen: false, use: b.dataset.days === '' ? null : today() + +b.dataset.days }; $('box').close(); save(); render(); },
  freeze: id => { state.have[id] = { ...state.have[id], use: null, frozen: true }; $('box').close(); save(); render(); },
  'save-date': id => {
    const v = $('date-pick').value;
    if (v) { state.have[id] = { ...state.have[id], frozen: false, use: Date.parse(v + 'T00:00:00Z') / 864e5 }; save(); render(); }
    $('box').close();
  },
  'save-avoid': () => { state.avoid = ticked(); $('box').close(); save(); render(); },
  made: () => madeBox(route().recipe),
  'save-made': () => {
    const undo = kitchenSnapshot();
    const ids = ticked(), rate = document.querySelector('[data-act="rate"][aria-pressed="true"]')?.dataset.id;
    if (rate) state.rated[route().recipe.id] = rate;
    for (const id of ids) delete state.have[id];
    $('box').close(); save();
    location.hash = 'cook';
    render();
    toast((rate === 'love' ? 'Glad you loved it. More like that on the way.' : rate === 'no' ? "OK, that one won't be recommended again." : 'Enjoy!') + (ids.length ? ` Took out ${lower(list(ids.map(id => food(id).name)))}.` : ''), ids.length ? 'Undo' : '', undo);
  },
  serves: id => { state.serves = Math.min(8, Math.max(1, state.serves + +id)); save(); render(); },
  cross: id => { crossed.has(+id) ? crossed.delete(+id) : crossed.add(+id); render(); },
  timer: (id, b) => {
    try { sound ||= new AudioContext(); sound.resume(); } catch { /* no sound */ }
    state.timers.push({ id: Date.now(), name: `${route().recipe.name}, step ${+id + 1}`, end: Date.now() + b.dataset.mins * 60000 });
    save(); drawTimers();
  },
  'stop-timer': id => { state.timers = state.timers.filter(t => t.id !== +id); save(); drawTimers(); },
  bought: id => { state.shop[id].done = !state.shop[id].done; save(); render(); },
  unwant: id => { const undo = kitchenSnapshot(); state.shop.splice(+id, 1); save(); render(); toast('Removed.', 'Undo', undo); },
  unpack: () => {
    const undo = kitchenSnapshot();
    const got = state.shop.filter(s => s.done);
    got.forEach(s => put(s.id));
    state.shop = state.shop.filter(s => !s.done);
    save(); render();
    const check = got.filter(s => food(s.id).risky).map(s => lower(food(s.id).name));
    toast(check.length ? `Put away. Check the date on your ${list(check)}.` : 'All put away.', 'Undo', undo);
  },
  copy: async () => {
    const text = state.shop.filter(s => !s.done).map(s => food(s.id).name).join('\n');
    if (!text) { toast('Everything is already ticked.'); return; }
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {
      const t = document.createElement('textarea');
      t.value = text; document.body.append(t); t.select();
      ok = document.execCommand('copy'); t.remove();
    }
    toast(ok ? 'Copied. Paste it into a message to send it to your phone.' : "Couldn't copy the list.");
  }
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b) acts[b.dataset.act](b.dataset.id, b);
});

for (const [form, field] of [['add-form', 'add-box'], ['quick-form', 'quick-box']]) $(form).addEventListener('submit', e => {
  e.preventDefault();
  const words = pieces($(field).value);
  if (!words.length) return;
  const undo = kitchenSnapshot();
  const known = [], own = [];
  for (const w of words) {
    const id = guessFood(w) || customFood(w);
    if (!id) continue;
    (inRecipes(id) ? known : own).push(food(id).name);
    if (!(id in state.have)) put(id);
  }
  $(field).value = '';
  save(); render();
  if (own.length) toast(`Added. No recipes use ${lower(list(own))} yet, but it's on your list.`, 'Undo', undo);
  else if (known.length) toast(`Added ${lower(list(known))}.`, 'Undo', undo);
});

$('book-form').addEventListener('submit', e => { e.preventDefault(); view = { ...view, q: $('book-box').value.trim(), show: 23 }; render(); });
let typing;
$('book-box').addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(() => { view = { ...view, q: $('book-box').value.trim(), show: 23 }; render(); }, 250); });
for (const [id, k] of [['book-from', 'from'], ['book-time', 'time'], ['book-hard', 'hard'], ['book-sort', 'sort']]) $(id).addEventListener('change', e => { view = { ...view, [k]: ['time', 'hard'].includes(k) ? +e.target.value : e.target.value, show: 23 }; render(); });

$('find-form').addEventListener('submit', e => { e.preventDefault(); search.q = $('find-box').value.trim(); runSearch(); });

const tidyBox = () => { camOff?.(); camOff = null; scanNo++; $('box').innerHTML = ''; };
$('box').addEventListener('close', () => { if (!$('box').open) tidyBox(); }); // it may have been opened again already
$('box').addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'code-form') {
    const code = $('code-box').value.replace(/\D/g, '');
    if (code.length < 8 || code.length > 14 || !Scan.checks(code)) { say('That number isn\'t right. Check each digit.'); return; }
    scanned(code);
  } else if (e.target.id === 'unknown') {
    const name = $('unknown-name').value.trim(), id = name && (guessFood(name) || customFood(name));
    if (!id) return;
    products.set(e.target.dataset.code, { code: e.target.dataset.code, name: food(id).name, brand: '', size: '', img: '', shops: [], cats: [], has: [] });
    state.codes[e.target.dataset.code] = id;
    addProduct(e.target.dataset.code);
  }
});
$('box').addEventListener('change', async e => {
  if (e.target.id !== 'scan-photo' || !e.target.files[0]) return;
  const file = e.target.files[0];
  e.target.value = '';
  say('Reading the photo...');
  let code = null;
  try { code = await Scan.photo(file); } catch { say("That picture wouldn't open. Try a JPG or PNG."); return; }
  if (code) scanned(code); else say('No barcode found. Try a closer, sharper photo.');
});
// Fixing what a product counts as. The choices are filled in when it's opened.
const fillChoices = e => {
  const s = e.target.closest?.('select[data-counts]');
  if (!s || s.options.length > 1) return;
  const now = countsAs(products.get(s.dataset.counts));
  s.innerHTML = `<option value="" ${now ? '' : 'selected'}>Not in any recipes</option>` + Object.entries(PLACES).map(([place, title]) => `<optgroup label="${title}">${Object.values(FOODS).filter(f => f.place === place).map(f => `<option value="${f.id}" ${f.id === now ? 'selected' : ''}>Counts as ${esc(lower(f.name))}</option>`).join('')}</optgroup>`).join('');
};
document.addEventListener('pointerdown', fillChoices);
document.addEventListener('focusin', fillChoices);
document.addEventListener('change', e => { const s = e.target.closest('select[data-counts]'); if (s) { state.codes[s.dataset.counts] = s.value || null; save(); } });

$('shop-form').addEventListener('submit', e => {
  e.preventDefault();
  for (const w of pieces($('shop-box').value)) {
    const id = findFood(w) || customFood(w);
    if (id && !onList(id)) state.shop.push({ id, done: false });
  }
  $('shop-box').value = '';
  save(); render();
});

let tapped = null;
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#make/"]'); if (a) tapped = (a.closest('.card, .mini, .round-dish') || a).querySelector('.tile, .shot, .china'); }, true);

window.addEventListener('hashchange', () => {
  const { page, recipe } = route();
  if (page !== 'recipe') spun = '';
  if (page === 'cook' || page === 'recipes') cameFrom = page;
  const key = page + (recipe?.id || '');
  const moved = key !== shown;
  if (moved) { crossed = new Set(); shown = key; how = ''; }
  const go = () => { render(); window.scrollTo(0, scrolls[page] || 0); };
  // The photo you tapped grows into the one on the recipe.
  if (!moved || Scene.calm || document.hidden || !document.startViewTransition) { go(); return; }
  const from = page === 'recipe' && tapped?.isConnected ? tapped : null;
  if (from) from.style.viewTransitionName = 'dish';
  const v = document.startViewTransition(() => { if (from) from.style.viewTransitionName = ''; go(); });
  for (const p of [v.ready, v.finished, v.updateCallbackDone]) p.catch(() => {});
});
document.addEventListener('scroll', () => { for (const p in scrolls) if (route().page === p && !$(p).hidden) scrolls[p] = scrollY; }, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('box').open) render(); });

// American recipes say "425 degrees" and mean Fahrenheit, which would be a fire here.
const degrees = s => s.replace(/\b([3-5]\d\d) ?(?:degrees|°|º)(?! ?(?:[CF]\b|celsius|centigrade|fahrenheit))/gi, (_, n) => `${n}°F (about ${Math.round((n - 32) / 18) * 10}°C)`);

// Settle on a page now, so adding the first food doesn't jump away from the kitchen.
if (!location.hash) history.replaceState(null, '', '#' + route().page);
// The fonts come from Google. They're added here so a slow connection can't hold the page up.
document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,100..900&family=Onest:wght@400..900&display=swap', onload: () => document.fonts.ready.then(Scene.pills) }));
RECIPES.forEach(Picks.sort);
Scene.begin($('live'));
$('calm').textContent = Scene.calm ? 'Turn the moving on' : 'Stop the moving';
if (route().page === 'recipes') cameFrom = 'recipes';
render();
drawTimers();
getBook();

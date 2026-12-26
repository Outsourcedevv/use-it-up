// What you cook with, and when you'd eat it. Works out which cooker each recipe needs, and changes oven recipes over to an air fryer or an Aga.
'use strict';

const Gear = (() => {

const ALL = { oven: 'Oven', hob: 'Hob', air: 'Air fryer', aga: 'Aga', micro: 'Microwave', slow: 'Slow cooker', pressure: 'Pressure cooker', bbq: 'Barbecue', blend: 'Blender', toaster: 'Toaster' };

/* ---------- what a recipe needs ---------- */

const OVEN = /\b(?<!dutch |microwave )oven\b(?! ?(gloves?|mitts?|chips))|\bgas (mark )?\d|\bbake (for|in|at|until|on|the|it|them)\b|\broast (for|in|at|until|the|them)\b/i;
const HOB = /\b(stir[- ]?fry|fry|frying|fried until|saut[eé]\w*|simmer\w*|boil(?!ing (hot )?water)\w*|saucepan|skillet|wok|hob|stove\w*|griddle|sear|poach|(low|medium|high|moderate|gentle)(-\w+)? (heat|flame)|over (a |the )?heat|dutch oven|hot oil|in a (large |small |hot |big |heavy |non-stick |deep |wide )*(pan|pot))\b/i;
const GRILL = /\b(under (a |the )?(hot |medium |preheated )*(grill|broiler)|(pre)?heat (the |a |your )?(grill|broiler)|grill (for|until|the|them|on|over|each|it)|broil\w*|on (a |the )(hot |preheated )*grill|barbecue (for|until|the|on)|on the (barbecue|bbq)|charcoal|(light|heat|preheat) (the |a |your )?(barbecue|bbq))\b/i;
const BLEND = /\b(blender|food processor|blitz\w*|liquidi[sz]\w*)\b/i;
const OPEN_FIRE = ['bbq', 'oven', 'aga', 'air', 'hob'];
const COOKED = /waffle|apam|cocoy|shawarma bread|kumpir/i;
const NO_COOK = /salad|chow|salsa|slaw|cacik|smoothie|pickle|sauerkraut|b[aá]nh m[iì]|ajo blanco/i;
const MICRO_OR = /\b(or|alternatively)\b[^.]{0,60}\bmicrowave|\bmicrowave\b[^.]{0,60}\bor\b/i;

// Each one is a job, with everything that can do it.
function needs(r) {
  if (r.jobs) return r.jobs;
  const text = r.steps.join(' ').replace(/\[\d+\]/g, ''), all = `${r.name}. ${text}`, jobs = [];
  const oven = OVEN.test(text), hob = HOB.test(text);
  if (/slow cooker|crock ?pot/i.test(all)) jobs.push(['slow']);
  if (/pressure cooker|instant pot/i.test(all)) jobs.push(['pressure']);
  if (/air ?fryer/i.test(all)) jobs.push(['air']);
  else if (oven) jobs.push(airy(r) ? ['oven', 'aga', 'air'] : ['oven', 'aga']);
  if (hob && !(jobs[0]?.[0] === 'pressure')) jobs.push(['hob', 'aga']);
  if (!oven && GRILL.test(text)) jobs.push(OPEN_FIRE);
  if (/microwave/i.test(text)) { if (!MICRO_OR.test(text) || !r.world) jobs.push(['micro']); }
  if (/\btoaster\b/i.test(text)) jobs.push(['toaster', 'oven', 'aga', 'air', 'hob']);
  if (BLEND.test(text)) jobs.push(['blend']);
  if (!r.world && /\btoast (the|your|it)\b/i.test(text) && !jobs.length) jobs.push(['toaster', 'oven', 'aga', 'air', 'hob']);
  if (!jobs.length && ((r.world && COOKED.test(r.name)) || (r.world ? /\b(cook|waffle|fries|fried|steam|deep|hot|heat)/i : /\bpan\b|\bcook the pasta/i).test(text)) && !(r.world && NO_COOK.test(r.name))) jobs.push(['hob', 'aga']);
  if (!r.world && jobs[0] === OPEN_FIRE) jobs[0] = ['hob', 'aga'];
  return r.jobs = jobs;
}
const fits = (r, kit) => !kit?.length || needs(r).every(job => job.some(g => kit.includes(g)));

/* ---------- temperatures and times ---------- */

const GAS = [[140, 1], [150, 2], [165, 3], [180, 4], [190, 5], [200, 6], [220, 7], [230, 8], [240, 9]];
const gas = c => GAS.reduce((a, b) => Math.abs(b[0] - c) < Math.abs(a[0] - c) ? b : a)[1];
const sentences = r => r.steps.join(' ').replace(/\s*\[\d+\]/g, '').split(/(?<=[.!?])\s+(?=[\p{Lu}(])/u);

// The oven setting in °C for an oven without a fan.
function heat(r) {
  for (const s of sentences(r)) {
    if (!/\b(oven|bak|roast|gas|preheat|pre-heat|heat to)/i.test(s) || /\b(oil|thermometer|internal|sugar syrup|water)\b[^.]{0,40}\d{3}/i.test(s)) continue;
    const at = [...s.matchAll(/(fan(?: oven| assisted| setting)?(?: to| at)?[\s:/(]*)?(\d{3})\s*(?:-\s*(\d{3})\s*)?(?:°|º|˚|degrees?)?\s*([CF℃℉])?\b(\s*(?:\(?\s*)?fan)?/gi)].map(m => {
      const n = +m[2], F = /[f℉]/i.test(m[4] || '') || (!m[4] && n >= 275);
      return { c: F ? (n - 32) / 1.8 : n, F, fan: !!(m[1] || m[5]) };
    }).filter(x => x.c >= 90 && x.c <= 260);
    if (!at.length) { const g = s.match(/gas (?:mark )?(\d)/i); if (g) return GAS.find(x => x[1] === +g[1])?.[0] || null; continue; }
    const plain = at.filter(x => !x.fan && !x.F), any = plain.length ? plain : at.filter(x => !x.fan);
    return Math.round((any.length ? Math.max(...any.map(x => x.c)) : at[0].c + 20) / 10) * 10;
  }
  return null;
}

// The longest single stretch in the oven, in minutes.
function baking(r) {
  let inside = false, best = 0;
  for (const s of sentences(r)) {
    if (/\b(oven|bak(e|ing)|roast)\b/i.test(s) && !/^(pre-?heat|heat) (the |your |an )?oven[^,;]*$/i.test(s)) inside = true;
    else if (/\b(simmer|fry|boil|chill|rest|cool|marinat|soak|prove|rise)/i.test(s)) inside = false;
    if (!inside) continue;
    for (const m of s.matchAll(/(\d+(?:\.\d+)?|an|one|two|half an)(?:\s*(?:-|–|to)\s*(\d+))?\s*(?:more |further )?(min\w*|hours?|hrs?)\b/gi)) {
      if (/\b(rest|cool|stand|chill|marinate|soak|rise|prove)\b[^.,;]{0,25}$/i.test(s.slice(0, m.index))) continue;
      const v = { an: 1, one: 1, two: 2, 'half an': .5 }[m[1].toLowerCase()] ?? +m[1], t = (m[2] ? (v + +m[2]) / 2 : v) * (/^h/i.test(m[3]) ? 60 : 1);
      if (t >= 4) best = Math.max(best, t);
    }
  }
  return best ? Math.round(best) : null;
}

/* ---------- what suits an air fryer ---------- */

// Things that go in a basket or on a small tray. Wet dishes, big joints and most baking are left out.
const MINE = new Set(['sausage-traybake', 'salmon-traybake', 'fish-finger-wraps', 'paprika-chicken-traybake', 'stuffed-peppers', 'crispy-gnocchi-traybake', 'ten-minute-naan-pizza', 'fish-and-chips']);
const WET = /cake|bread|loaf|\bpie\b|pies|tart|lasagn|casserole|souffl|pudding|gratin|dauphin|custard|br[uû]l|moussaka|whole|turkey|\bleg\b|joint|brisket|wellington|\bham\b|stew|soup|curry|biryani|tagine|meringue|pavlova|rice|paella|baklava|enchilada|cannelloni|\bpasta|mac and|macaroni|cobbler|crumble|strata|quiche|frittata|roulade|focaccia|bun|roll|croissant|pastry|pasties|turnover|cookie|biscuit|scone|muffin|hot ?pot|stroganoff|bourguignon|shank|risotto|kapsalon|kumpir|nachos|dip\b|roast (beef|lamb|pork|goose|duck)|shoulder|gravy|pastel|pudim|flan|burek|strudel|pizza|flamiche|tourtiere|pithivier|galette/i;
const DEEP = /casserole|ovenproof|oven-proof|baking dish|cake tin|cake pan|loaf tin|loaf pan|pie (dish|plate|tin)|bundt|springform|water bath|bain|ramekin|dutch oven|lidded|cover (tightly |with (the |a )?(lid|foil|tin))|pastry|yeast|dough|\blitre|deep dish|roasting (tin|pan)[^.]{0,80}(stock|wine|water|sauce)|whole chicken/i;
const NOT = /sunday roast|sloppy|ribollita|lentil chil|boxty|escovitch|paracuca|crab|squash linguine|saffron, raisins|nicoise|flafla/i;
function airy(r) {
  if (!r.world) return MINE.has(r.id);
  if (r.air !== undefined) return r.air;
  const text = r.steps.join(' '), t = baking(r);
  return r.air = !['Dessert', 'Breakfast', 'Pasta'].includes(r.kind) && OVEN.test(text) && !WET.test(r.name) && !NOT.test(r.name) && !DEEP.test(text) && !!t && t <= 50;
}

/* ---------- how to do it on yours ---------- */

const near = (n, to) => Math.round(n / to) * to;
const span = m => m < 90 ? `${m} minutes` : `${near(m / 60, .5)} hours`;
const MEATY = /chicken|turkey|duck|pork|sausage|mince|burger|beef|lamb|meat|fish|salmon|cod|prawn/i;

// [cooker, big line, notes], only for cookers that change something about the method.
function plans(r) {
  const jobs = needs(r), out = [], text = r.steps.join(' '), c = heat(r), t = baking(r), oven = jobs.some(j => j[0] === 'oven'), hob = jobs.some(j => j[0] === 'hob');
  const meat = MEATY.test(r.name + ' ' + r.needs.flatMap(n => n.any.slice(0, 1)).join(' '));
  const safe = meat ? ['Cut into the thickest bit before you eat. Meat should reach 75°C in the middle.'] : [];
  if (oven && c) out.push({ id: 'oven', big: [`${c}°C`, `${c - 20}°C fan`, `Gas ${gas(c)}`], notes: t ? [`In the oven for about ${span(t)}. Let it heat up fully first.`] : ['Let it heat up fully first.'] });
  if (oven && ['fish-finger-wraps', 'fish-and-chips'].includes(r.id)) out.push({ id: 'air', big: ['The air fryer time on the packet'], notes: ['Most packets give one now. If yours doesn\'t, go 20°C cooler and a fifth quicker than the oven time.', 'Shake or turn them halfway.', ...safe] });
  else if (oven && airy(r)) {
    const time = t && Math.max(3, near(t * .8, t > 20 ? 5 : 1));
    out.push({ id: 'air', big: [c ? `${Math.min(200, c - 20)}°C` : 'Oven heat, less 20°C', time ? `About ${time} minutes` : 'A fifth less time'], notes: [`That's 20°C cooler and about a fifth quicker than the oven. Start checking ${time > 10 ? 'five minutes' : 'a few minutes'} early, since they all run differently.`, 'Keep it to one layer so the air gets round. Do two batches if it\'s tight, and turn or shake it halfway.', ...safe] });
  }
  if (oven || hob) {
    const big = [], notes = [];
    if (oven) {
      const k = c || 180;
      if (k >= 210) { big.push('Roasting oven'); notes.push('Use the middle or top runners. Slide the cold plain shelf in above if it browns too fast.'); }
      else if (k >= 155) { big.push('Baking oven'); notes.push('Two-oven Aga? Use the bottom of the roasting oven with the cold plain shelf two runners above it.'); }
      else { big.push('Simmering oven'); notes.push('Low and slow suits this one, so give it longer if it needs it.'); }
      if (t) notes.push(`The recipe says about ${span(t)}. Agas vary, so look in on it before then.`);
    }
    if (hob) {
      const slow = /simmer/i.test(text) && r.mins >= 60;
      big.push(slow ? 'Boiling plate, then simmering oven' : /simmer|low heat|gentl/i.test(text) ? 'Boiling plate, then simmering plate' : 'Boiling plate');
      notes.push(slow ? 'Get it bubbling on the plate, put the lid on, then finish it in the simmering oven so the plates stay hot.' : 'Fry and boil on the hot side. Move it to the simmering plate when the recipe says to turn it down.');
    }
    out.push({ id: 'aga', big, notes: [...notes, ...(oven ? safe : [])] });
  }
  // Long wet simmers do well in a slow cooker. Dried beans don't: they have to be boiled hard first.
  if (hob && !oven && r.kind !== 'Side' && r.kind !== 'Starter' && !/roti|mantu|migas|mandi|dumpling|bai sach|chuletas|katsu|bistek|dolma|pilaf/i.test(r.name) && r.mins >= 75 && /simmer/i.test(text) && !/dried (red |white |black |kidney |navy )?beans|noodle|pasta|deep[- ]?fr/i.test(text + ' ' + (r.all || []).map(x => x.name).join(' ')) && meat && !/prawn|fish|salmon|cod/i.test(r.name)) out.push({ id: 'slow', big: ['High, 4 to 6 hours', 'or low, 8 to 10 hours'], notes: ['Brown the meat in a pan first, then put it all in with about a third less liquid, because hardly any boils off.', 'Leave the lid on. Add cream, herbs and anything quick-cooking for the last half hour.', ...safe] });
  return out;
}

/* ---------- breakfast, lunch, dinner or dessert ---------- */

const MEALS = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', dessert: 'Dessert' };
const byClock = (h = new Date().getHours()) => h < 4 ? 'dinner' : h < 11 ? 'breakfast' : h < 16 ? 'lunch' : 'dinner';
const B = new Set(['microwave-scrambled-eggs-on-toast', 'microwave-porridge', 'yogurt-and-fruit-bowl', 'french-toast', 'banana-pancakes', 'irish-fry', 'avocado-toast', 'loaded-beans-on-toast', 'clear-out-omelette', 'eggs-in-tomato-sauce', 'boxty', 'air-fryer-full-breakfast']);
const LIGHT = new Set(['microwave-scrambled-eggs-on-toast', 'avocado-toast', 'loaded-beans-on-toast', 'tuna-mayo-wrap', 'lemony-chickpea-salad', 'two-minute-quesadilla', 'crispy-cheese-toastie', 'kettle-couscous-bowl', 'clear-out-omelette', 'air-fryer-cheese-toastie', 'air-fryer-halloumi-fries']);
const L = new Set([...LIGHT, 'irish-fry', 'jacket-potato-with-beans', 'chilli-bean-sweet-potato', 'microwave-egg-fried-rice', 'peanut-butter-noodles', 'red-lentil-soup', 'use-it-up-veg-soup', 'leek-and-potato-soup', 'fish-finger-wraps', 'leftover-chicken-quesadillas', 'halloumi-wraps', 'ten-minute-naan-pizza', 'eggs-in-tomato-sauce', 'tuna-sweetcorn-pasta', 'green-pesto-pasta', 'tuna-fishcakes', 'spanish-omelette', 'leftover-fried-rice', 'chicken-fajita-wraps', 'boxty', 'air-fryer-chicken-wings', 'air-fryer-crispy-chicken', 'air-fryer-loaded-wedges', 'air-fryer-jacket-potato', 'air-fryer-garlic-prawns', 'air-fryer-full-breakfast']);
const LUNCHY = /salad|soup|sandwich|wrap|toast|omelette|taco|quesadilla|falafel|burger|sloppy|hot ?dog|bagel|pita|pitta|gyro|shawarma|tortilla|empanada|pasty|pasties|quiche|frittata|hummus|baba|bruschetta|slaw|bowl|ramen|pho\b|laksa|noodle|spring roll|egg roll|summer roll|pierogi|mantu|kumpir|sardines|bolani|borek|dolma|kebab|skewer|fritter|fishcake|croquette|bao|bun(s)?$|big mac|poutine|kedgeree|congee|gazpacho|tabbouleh|shakshuka|panini|burek|samosa|arepa|chowder|broth|crostini|sushi|poke|fajita/i;
const BRUNCH = /breakfast|pancake|porridge|omelette|french toast|shakshuka|scrambled|egg(s)? benedict|granola|smoothie|bagel|kedgeree|hash\b|breakfast potatoes|congee|full english/i;
const NOT_A_MEAL = /\b(sauce|salsa|pickle|jam|dip|dressing|raita|slaw|chutney|cacik|jajek|tzatziki|puree|purée|purée|sauerkraut)\b/i;

function meals(r) {
  const out = new Set();
  if (!r.world) {
    if (['banana-bread', 'apple-crumble', 'air-fryer-cinnamon-doughnut-bites'].includes(r.id)) { out.add('dessert'); return out; }
    if (B.has(r.id)) out.add('breakfast');
    if (L.has(r.id)) out.add('lunch');
    if (!LIGHT.has(r.id) && !['microwave-porridge', 'yogurt-and-fruit-bowl', 'french-toast', 'banana-pancakes', 'irish-fry', 'boxty', 'air-fryer-full-breakfast'].includes(r.id)) out.add('dinner');
    return out;
  }
  if (r.kind === 'Dessert') { out.add('dessert'); if (/pancake|french toast/i.test(r.name)) out.add('breakfast'); return out; }
  if (r.kind === 'Breakfast' || BRUNCH.test(r.name)) out.add('breakfast');
  const side = r.kind === 'Side' || r.kind === 'Starter' || r.kind === 'Breakfast';
  if (NOT_A_MEAL.test(r.name) && side) return out;
  if (LUNCHY.test(r.name) && (r.mins <= 90 || side) && !/wedding|roast/i.test(r.name)) out.add('lunch');
  if (!side) out.add('dinner');
  return out;
}

return { ALL, MEALS, needs, fits, plans, meals, byClock, airy, heat, baking, gas };
})();

if (typeof module !== 'undefined') module.exports = { Gear };

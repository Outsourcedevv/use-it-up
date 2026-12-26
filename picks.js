// Sorts every recipe into groups, and decides what to recommend.
'use strict';

const Picks = (() => {

// Nobody has rated these yet, so "tastiest" starts as a hand-picked list. Your own ratings then shape what shows up.
const TASTY = `pad thai; katsu chicken curry; beef bourguignon; lasagne; thai green curry; chicken karaage; lamb rogan josh; spaghetti alla carbonara; massaman beef curry; beef rendang; paella;
  chicken enchilada casserole; beef wellington; moussaka; general tsos chicken; drunken noodles (pad kee mao); tandoori chicken; chicken shawarma with homemade garlic herb yoghurt sauce; honey teriyaki salmon; beef pho;
  laksa king prawn noodles; bbq pork sloppy joes; barbecue pork buns; smoky chicken skewers; jerk chicken with rice & peas; big mac; kung pao chicken; cajun spiced fish tacos; falafel pita sandwich with tahini sauce;
  panang chicken curry (kaeng panang gai); ramen noodles with boiled egg; lamb biryani; chicken fajita mac and cheese; kentucky fried chicken; beef lo mein; prawn stir-fry; chicken alfredo primavera; lamb tagine;
  crock pot chicken baked tacos; thai prawn curry; chinese orange chicken; japanese katsudon; beef stroganoff; honey balsamic chicken with crispy broccoli & potatoes; chilli prawn linguine; kofta burgers; poutine;
  sticky toffee pudding ultimate; cinnamon buns; chocolate raspberry brownies; new york cheesecake; key lime pie; churros; portuguese custard tarts; salted caramel cheescake; baklava with spiced nuts, ricotta & chocolate; banana pancakes; tarte tatin; krispy kreme donut; chocolate gateau; eton mess; apple pie; bakewell tart; white chocolate creme brulee; rocky road fudge;
  chicken fajita wraps; mac and cheese; garlic butter prawns; spaghetti bolognese; halloumi wraps; eggs in tomato sauce; crispy cheese toastie; loaded frozen pizza; fish and chips; cottage pie; irish fry; toad in the hole; french toast; air fryer chicken wings; air fryer crispy chicken; air fryer halloumi fries; air fryer loaded wedges; air fryer cinnamon doughnut bites`.split(';');
const COMFORT = /\b(pies?|stews?|hot ?pot|mac and cheese|macaroni|roast|lasagn[ea]|casserole|bolognese|chill?i with|chilli|mash|champ|toad in|coddle|colcannon|stroganoff|goulash|meatloaf|risotto|carbonara|ramen|chicken curry|jacket potato|hash|meatballs|bourguignon|soup|gnocchi)\b/i;
const SWEET = new Set(['banana-bread', 'apple-crumble', 'air-fryer-cinnamon-doughnut-bites']), MORNING = new Set(['microwave-scrambled-eggs-on-toast', 'microwave-porridge', 'yogurt-and-fruit-bowl', 'french-toast', 'banana-pancakes', 'irish-fry', 'avocado-toast', 'air-fryer-full-breakfast']);
const IRISH = new Set(['irish-fry', 'colcannon', 'boxty', 'irish-stew', 'dublin-coddle']);
const PRICEY = /^(salmon|prawns|beef|lamb|halloumi|white_fish|w:(steak|duck|lamb|pistachio|red-wine|white-wine|.*(lobster|crab|squid|oyster|mussel|clam|scallop|veal|saffron|sherry|brandy)).*)$/;

const KINDS = [['', 'Everything'], ['saved', 'Saved'], ['tasty', 'Tastiest'], ['quick', 'Quick'], ['cheap', 'Cheap'], ['comfort', 'Comfort food'], ['chicken', 'Chicken'], ['beef', 'Beef'], ['pork', 'Pork'], ['lamb', 'Lamb'], ['fish', 'Fish'], ['pasta', 'Pasta and noodles'], ['veg', 'No meat'], ['air', 'Air fryer'], ['sides', 'Sides and starters']];
const FROM = { Beef: 'beef', Chicken: 'chicken', Pork: 'pork', Lamb: 'lamb', Seafood: 'fish', Dessert: 'sweet', Breakfast: 'morning', Side: 'sides', Starter: 'sides', Pasta: 'pasta' };

const key = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const tasty = new Set(TASTY.map(key));
const main = r => r.needs.filter(n => !n.extra).map(n => n.any[0]);

function sort(r) {
  const t = r.tags = new Set(), has = main(r);
  if (r.world) { if (FROM[r.kind]) t.add(FROM[r.kind]); }
  else {
    if (IRISH.has(r.id)) r.from = 'Ireland';
    if (SWEET.has(r.id)) t.add('sweet');
    if (MORNING.has(r.id)) t.add('morning');
    for (const [k, ids] of [['chicken', ['chicken', 'cooked_chicken']], ['beef', ['mince', 'beef']], ['pork', ['sausage', 'bacon', 'chorizo', 'ham']], ['lamb', ['lamb']], ['fish', ['tuna', 'salmon', 'prawns', 'white_fish', 'fish_fingers']]]) if (has.some(i => ids.includes(i))) t.add(k);
  }
  const all = r.has || r.needs.filter(n => !n.extra).flatMap(n => FOODS[n.any[0]]?.has || []), dinner = !['sweet', 'morning', 'sides'].some(k => t.has(k));
  if (has.some(i => ['pasta', 'noodles', 'w:rice-noodle', 'w:lasagne-sheet'].includes(i))) t.add('pasta');
  if (dinner && !all.some(a => ['meat', 'fish', 'shellfish'].includes(a))) t.add('veg');
  if (dinner && r.mins <= 25 && !r.wait) t.add('quick');
  if (dinner && has.length <= 5 && !has.some(i => PRICEY.test(i)) && !t.has('fish')) t.add('cheap');
  if (dinner && COMFORT.test(r.name)) t.add('comfort');
  if (tasty.has(key(r.name))) t.add('tasty');
  r.meals = Gear.meals(r);
  if (Gear.needs(r).some(j => j.includes('air') && j.length < 4) || (Gear.airy(r) && !r.world)) t.add('air');
  if (dinner) t.add('dinner');
  r.words = [r.name, r.from, r.kind, ...(r.all || []).map(x => `${x.raw} ${x.name}`), ...r.needs.flatMap(n => n.any.map(i => (FOODS[i] || MORE[i])?.name || ''))].join(' ').toLowerCase();
  let h = 0; for (const c of r.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  r.tile = h % 5;
  return r;
}

// The same order all day, and a different one tomorrow.
const day = Math.floor(Date.now() / 864e5);
const mixed = (list, salt) => { const w = s => { let h = 2166136261; for (const c of s + salt + day) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; }; return list.map(r => [w(r.id), r]).sort((a, b) => a[0] - b[0]).map(x => x[1]); };

const DULL = new Set(['onion', 'garlic', 'egg', 'flour', 'butter', 'sugar', 'milk', 'stock', 'lemon', 'tomato', 'carrot', 'potato', 'rice', 'herbs', 'paprika', 'tinned_tomatoes', 'w:ginger', 'w:chilly', 'w:lime', 'tomato_puree']);
function alike(a, b) {
  const mine = new Set(main(a).filter(i => !DULL.has(i)));
  return (a.from && a.from === b.from ? 2 : 0) + ['chicken', 'beef', 'pork', 'lamb', 'fish', 'pasta', 'veg', 'sweet', 'morning'].filter(k => a.tags.has(k) && b.tags.has(k)).length * 2 + main(b).filter(i => mine.has(i)).length;
}

// Rows of things to try. ok is every recipe they can eat, cook and have the energy for, and meal is what they're after.
function rows(ok, { saved, rated, kit }, meal) {
  const good = ok.filter(r => rated[r.id] !== 'no'), its = good.filter(r => r.meals.has(meal)), out = [], used = new Set(), many = Gear.MEALS[meal].toLowerCase() + (meal === 'lunch' ? 'es' : 's');
  const row = (id, title, about, list, see, look) => {
    const fresh = list.filter(r => !used.has(r.id)), pick = (fresh.length >= 5 ? fresh : list).slice(0, 12);
    if (pick.length < (id === 'saved' ? 1 : 4)) return;
    if (id !== 'saved') pick.forEach(r => used.add(r.id));
    out.push({ id, title, about, list: pick, see, look });
  };
  const tag = k => its.filter(r => r.tags.has(k)), best = (a, b) => b.tags.has('tasty') - a.tags.has('tasty');
  row('tasty', `Tastiest ${many}`, "The ones we'd make first. Rate what you cook and this learns what you like.", mixed(tag('tasty'), 'tasty'), { kind: 'tasty', meal }, 'belt');
  const loved = good.filter(r => rated[r.id] === 'love' || saved[r.id]).sort((a, b) => (rated[b.id] === 'love') - (rated[a.id] === 'love') || (saved[b.id] || 0) - (saved[a.id] || 0));
  row('saved', 'Your favourites', 'The ones you saved or loved.', loved, { kind: 'saved' });
  if (loved.length) {
    const seed = loved[day % Math.min(3, loved.length)];
    row('like', `Because you like ${seed.name}`, '', good.filter(r => r !== seed && !loved.includes(r) && r.tags.has('sweet') === seed.tags.has('sweet')).map(r => [alike(seed, r) + (r.tags.has('tasty') ? 1 : 0), r]).filter(x => x[0] >= 3).sort((a, b) => b[0] - a[0]).map(x => x[1]));
  }
  const got = k => kit?.includes(k), homely = r => r.tags.has('tasty') * 2 + (!r.world || /Ireland|United|Italy|France/.test(r.from));
  if (got('air') || !kit?.length) row('air', got('air') ? 'In your air fryer' : 'Got an air fryer?', 'With the temperature and time worked out for you.', mixed(tag('air'), 'air').sort((a, b) => /air fryer/i.test(b.name) - /air fryer/i.test(a.name) || best(a, b)), { kind: 'air', meal });
  if (got('aga')) row('aga', 'Slow days with the Aga', 'Things that sit happily in the simmering oven.', mixed(its.filter(r => r.mins >= 75 && Gear.needs(r).some(j => j[0] === 'hob')), 'aga').sort((a, b) => b.tags.has('comfort') - a.tags.has('comfort') || best(a, b)));
  if (meal === 'dessert') {
    row('chocolate', 'Chocolate, mostly', '', mixed(its.filter(r => /choc|brownie|brigadeiro|mars bar|rocky/i.test(r.name)), 'chocolate').sort(best));
    row('swift', 'Sweet and quick', 'Half an hour or less.', mixed(its.filter(r => r.mins <= 30 && !r.wait && !r.overnight), 'swift').sort(best));
    row('bakes', 'Cakes and bakes', '', mixed(its.filter(r => /cake|bun|tart|pie|loaf|bread|crumble|cookie|biscuit|scone|muffin|donut|doughnut/i.test(r.name)), 'bakes').sort(best));
    row('fruity', 'Fruity ones', '', mixed(its.filter(r => /apple|berr|lemon|lime|orange|banana|peach|pear|cherry|mango|apricot|rhubarb|pineapple|plum|fig|passion/i.test(r.name)), 'fruity').sort(best));
  } else if (meal === 'breakfast') {
    row('eggs', 'Eggs, one way or another', '', mixed(its.filter(r => r.needs.some(n => !n.extra && n.any[0] === 'egg') && !/pancake|torrijas|toast|poffer/i.test(r.name)), 'eggs').sort(best));
    row('stack', 'Pancakes and sweet things', '', mixed(its.filter(r => /pancake|crepe|torrijas|french toast|nalesniki|poffer|porridge|fruit|pastries|mandazi|grits/i.test(r.name)), 'stack').sort(best));
    row('morning', 'More for the morning', '', mixed(its, 'morning'), { meal });
  } else {
    row('quick', 'On the table fast', 'About 25 minutes or less.', mixed(tag('quick'), 'quick').sort(best), { kind: 'quick', meal });
    row('comfort', 'Comfort food', 'For a cold, wet evening.', mixed(tag('comfort'), 'comfort').sort((a, b) => homely(b) - homely(a)), { kind: 'comfort', meal });
    row('irish', 'Irish favourites', '', mixed(its.filter(r => r.from === 'Ireland'), 'irish'), { from: 'Ireland' });
    row('cheap', 'Easy on the wallet', 'Short lists and everyday ingredients.', mixed(tag('cheap'), 'cheap'), { kind: 'cheap', meal });
    row('veg', 'No meat', '', mixed(tag('veg'), 'veg'), { kind: 'veg', meal });
    const places = new Set();
    row('world', 'Around the world', 'One from each place. New ones every day.', mixed(its.filter(r => r.from), 'world').filter(r => !['Ireland', 'United Kingdom'].includes(r.from) && !places.has(r.from) && places.add(r.from)), { meal });
  }
  if (meal === 'lunch' || meal === 'dinner') row('sweet', 'And for after', '', mixed(good.filter(r => r.meals.has('dessert')), 'sweet').sort(best), { meal: 'dessert' });
  return out;
}

return { KINDS, TASTY, key, sort, rows, mixed, alike };
})();

if (typeof module !== 'undefined') module.exports = { Picks };

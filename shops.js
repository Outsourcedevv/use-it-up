// Works out what a shop product counts as in the kitchen, so "Avonmore Whole Super Milk" is just milk.
'use strict';

const SHOP_NAMES = {
  tesco: 'Tesco', dunnes: 'Dunnes Stores', supervalu: 'SuperValu', lidl: 'Lidl', aldi: 'Aldi', centra: 'Centra',
  spar: 'Spar', ms: 'M&S', mace: 'Mace', londis: 'Londis', iceland: 'Iceland'
};
const SHOP_MATCH = [
  ['tesco', /tesco/i], ['dunnes', /dunnes/i], ['supervalu', /super\s*-?valu/i], ['lidl', /lidl/i], ['aldi', /aldi/i], ['centra', /^centra/i],
  ['spar', /^(euro)?spar\b/i], ['ms', /marks|^m\s*[&-]\s*s$/i], ['mace', /^mace/i], ['londis', /londis/i], ['iceland', /^iceland/i]
];
const shopsOf = p => [...new Set([...p.shops, p.brand].map(s => SHOP_MATCH.find(([, re]) => re.test(s))?.[0]).filter(Boolean))];

// Ready-made things that only mention an ingredient. "Cheese and onion crisps" is not cheese.
const NOT_IT = /\b(crisps?|popcorn|chocolate|choc|biscuits?|cookies?|digestives?|crackers?|rice cakes?|cakes?|cereals?|granola|muesli|bars?|sweets|ice cream|juice|drink|smoothie|shakes?|squash|cola|tea|soup|sandwich(es)?|sauces?|relish|chutney|ketchup|gravy|seasoning|flavou?r(ed)?|dips?|dressing|spread|sushi|lasagne|pies?|pasties|rolls?|ready meal|meal|kiev|nuggets|goujons|burgers?|stuffing|pate|p[âa]t[ée]|jelly|jam|marmalade|baby food|dog|cat|vitamins?|protein|salad|curry|korma|tikka|masala|shawarma|risotto|pudding rice|rice pudding|custard|dessert|mousse|cheesecake|waffles?|croquettes|wedges|hash browns?|stir fry|bake|kit|topped|garlic bread|bread ?sticks|breadcrumbs|croutons|sausage rolls?|noodle pot|pot noodle|seeds?|coated|breaded|battered|vinegar|oil|extract|essence|syrup)\b/i;
// ...except these, which look like that but really are the food.
const REALLY = [
  [/garlic bread|tortilla chips|cheese (and|&|n) onion|\bbuttermilk\b/i, null], [/\bnaans?\b/i, 'naan'],
  [/\b(black|white) pudding\b/i, 'black_pudding'], [/\bpeanut butter\b/i, 'peanut_butter'], [/\bsoy sauce\b/i, 'soy_sauce'], [/\bcurry powder\b/i, 'curry_powder'],
  [/\bpizza sauce\b/i, 'tomato_puree'], [/\bburger mince\b/i, 'mince'], [/\b(bread|sliced pan|batch loaf|soda bread|bagels?|ciabatta|baguette|sourdough|toastie loaf)\b(?!.*\b(sticks?|crumbs|sauce|pudding|garlic))/i, 'bread'],
  [/\bcoconut milk\b/i, 'coconut_milk'], [/\bstock (cubes?|pots?)\b/i, 'stock'], [/\bbeanz\b/i, 'baked_beans'], [/\b(tortilla|wraps?)\b(?!.*\b(chips|crisps)\b)/i, 'wrap'], [/\bfrozen (mixed )?berries\b/i, 'frozen_berries'],
  [/\b(oven|frozen|steak cut|straight cut|crinkle cut|chunky) (chips|fries)\b/i, 'chips'], [/\bpasseta|passata\b/i, 'tomato_puree'], [/\b(chicken) (breasts?|fillets?|thighs?|drumsticks?|legs?|wings?|mini fillets?)\b(?!.*\b(breaded|battered|coated|southern|kiev|goujons|nuggets|wafer|sliced|cooked|roast))/i, 'chicken'], [/\b(cooked|roast|sliced|wafer thin) chicken\b/i, 'cooked_chicken'], [/\bwhole chicken\b/i, 'chicken'],
  [/\b(spreadable|dairygold|kerrygold|butter spread)\b/i, 'butter'], [/\bmayo(nnaise)?\b/i, 'mayo'], [/\bpesto\b/i, 'pesto'], [/\bbaby potato(es)?\b/i, 'potato']
];
// The database's own labels. The most exact label comes last in its lists, so these are read backwards.
const LABELS = {
  milks: 'milk', 'whole-milks': 'milk', 'semi-skimmed-milks': 'milk', 'skimmed-milks': 'milk', butters: 'butter', 'salted-butters': 'butter', yogurts: 'yogurt', 'greek-style-yogurts': 'yogurt', 'plain-yogurts': 'yogurt', 'natural-yogurts': 'yogurt',
  cheddar: 'cheese', cheddars: 'cheese', 'cheddar-cheese': 'cheese', 'grated-cheese': 'cheese', cheeses: 'cheese', feta: 'feta', fetas: 'feta', mozzarella: 'mozzarella', halloumi: 'halloumi', 'cream-cheeses': 'soft_cheese', creams: 'cream',
  eggs: 'egg', 'chicken-eggs': 'egg', 'free-range-chicken-eggs': 'egg', breads: 'bread', 'sliced-breads': 'bread', 'white-breads': 'bread', 'wholemeal-breads': 'bread', 'wheat-breads': 'bread', 'flour-tortillas': 'wrap', tortillas: 'wrap', naans: 'naan', 'naan-breads': 'naan',
  pastas: 'pasta', spaghetti: 'pasta', 'dry-pastas': 'pasta', 'durum-wheat-pasta': 'pasta', 'egg-pastas': 'pasta', gnocchi: 'gnocchi', noodles: 'noodles', rices: 'rice', couscous: 'couscous', 'rolled-oats': 'oats', 'oat-flakes': 'oats', flours: 'flour', 'wheat-flours': 'flour', sugars: 'sugar', honeys: 'honey',
  'baked-beans-in-tomato-sauce': 'baked_beans', chickpeas: 'chickpeas', 'canned-chickpeas': 'chickpeas', 'red-kidney-beans': 'kidney_beans', 'red-lentils': 'lentils', 'canned-tomatoes': 'tinned_tomatoes', 'peeled-tomatoes': 'tinned_tomatoes', 'tomato-pastes': 'tomato_puree', 'canned-tunas': 'tuna', tunas: 'tuna', 'coconut-milks': 'coconut_milk',
  'soy-sauces': 'soy_sauce', 'peanut-butters': 'peanut_butter', mayonnaises: 'mayo', mustards: 'mustard', pestos: 'pesto', 'curry-powders': 'curry_powder',
  'chicken-breasts': 'chicken', 'chicken-thighs': 'chicken', 'whole-chickens': 'chicken', 'ground-beef': 'mince', 'ground-meats': 'mince', bacon: 'bacon', bacons: 'bacon', rashers: 'bacon', sausages: 'sausage', hams: 'ham', chorizo: 'chorizo', salmons: 'salmon', 'salmon-fillets': 'salmon', 'fish-fingers': 'fish_fingers', prawns: 'prawns', tofu: 'tofu', pizzas: 'pizza', 'frozen-pizzas': 'pizza',
  'frozen-peas': 'peas', 'sweet-corn': 'sweetcorn', 'canned-sweet-corn': 'sweetcorn', potatoes: 'potato', carrots: 'carrot', bananas: 'banana', apples: 'apple', onions: 'onion', tomatoes: 'tomato', mushrooms: 'mushroom', strawberries: 'berries', blueberries: 'berries'
};

// Every name a food goes by, longest first, so "sweet potato" wins over "potato".
const ALIASES = Object.values(FOODS).flatMap(f => [f.name.toLowerCase(), ...f.other].filter(n => !['pudding', 'spread', 'loaf', 'soy', 'corn', 'salad', 'other', 'toast', 'red onion'].includes(n)).map(n => [n, f.id]))
  .concat([['penne', 'pasta'], ['fusilli', 'pasta'], ['tagliatelle', 'pasta'], ['linguine', 'pasta'], ['basmati', 'rice'], ['sirloin', 'beef'], ['mature cheddar', 'cheese'], ['red cheddar', 'cheese']])
  .sort((a, b) => b[0].length - a[0].length)
  .map(([n, id]) => [new RegExp(`(^|[^\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(e?s)?(?=$|[^\\p{L}])`, 'iu'), id, n]);

function foodFor(p) {
  const name = p.name;
  for (const [re, id] of REALLY) if (re.test(name)) return id;
  if (NOT_IT.test(name)) return /\bpizza\b/i.test(name) && !/sauce|base|kit|crisps/i.test(name) ? 'pizza' : null;
  const cats = p.cats.map(c => c.replace(/^\w\w:/, ''));
  if (cats.some(c => /crisps|chocolates|biscuits|sweet-snacks|beverages$|sodas|desserts|meals|soups|sandwiches|pet-food/.test(c) && c !== 'plant-based-foods-and-beverages')) return cats.includes('pizzas') ? 'pizza' : null;
  // The last food mentioned is usually the real one: "banana yogurt" is yogurt.
  let best = null;
  for (const [re, id, n] of ALIASES) {
    const at = name.search(re);
    if (at >= 0 && (!best || (at + n.length > best.end && !(at < best.end)))) best = { id, end: at + n.length };
  }
  if (best) return best.id;
  for (const c of [...cats].reverse()) if (LABELS[c]) return LABELS[c];
  return null;
}

// Allergens printed for this exact product, in this app's words.
const ALLERGENS = { gluten: 'gluten', milk: 'milk', eggs: 'egg', fish: 'fish', crustaceans: 'shellfish', molluscs: 'shellfish', nuts: 'nuts', peanuts: 'peanuts', soybeans: 'soya' };
const allergensOf = p => [...new Set(p.has.map(a => ALLERGENS[a.replace(/^\w\w:/, '')]).filter(Boolean))];

if (typeof module !== 'undefined') module.exports = { foodFor, shopsOf, allergensOf, SHOP_NAMES };

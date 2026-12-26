// Turns recipes from TheMealDB into the same kind of recipe as the ones in food.js.
// They come with real photos, but no cooking time, difficulty or allergens, so those are worked out here.
'use strict';

const MORE = {}; // foods that only turn up in these recipes, like aubergine or fish sauce

const World = (() => {

/* ---------- allergens ---------- */

// Deliberately careful: when a word could mean the food has it, it counts. Checked against ingredients, title and method.
const HAS = {
  milk: [/\b(milk|butter|buttery|buttermilk|cheeses?|cream|creme|crème|yogh?urts?|ghee|mozz?arella|parmesan|parmigiano|feta|ricotta|mascarpone|gruy[eè]re|brie|gouda|cheddar|pecorino|emmental(er)?|manchego|monterey|colby|stilton|paneer|quark|fromage|custard|dulce|malai|chocolates?|mars bar|oreo|queso|bryndza\w*|v[aä]sterbotten\w*|caramel|toffee|halloumi|naan|brioche|pesto|kunafa|knafeh|labneh|puff pastry|shortcrust( pastry)?|burger buns?|english muffins?|nutella|fudge|béchamel|bechamel|white sauce|tzatziki|goats?['’]? ?cheese|croissants?|shortbread|digestive|biscuits?|panquehue|curds?|whey|condensed|evaporated|rouille)\b/gi,
    /\b(coconut|almond|soya?|oat|rice|vegan|vegetable|cashew|peanut|nut|cocoa|cacao|shea|apple|plant)[ -]+(milk|millk|butter|cream|yogh?urt|cheese)|butter ?(beans?|nut\b|lettuce)|cream of tartar|coconut (milk|cream)|cream(ed)? coconut|cocoa butter/gi],
  egg: [/\b(eggs?|yolks?|mayonnaise|mayo|meringues?|custard|a[iï]oli|lasagne sheets|ice cream|wonton|egg noodles|brioche|marzipan|hollandaise|marshmallows?|quindim|tempura|nougat\w*|rouille|sponge|ladyfingers|pancakes?|waffles?|noodles?|challah|fresh pasta)\b/gi, /\begg[ -]?plants?\b|\b(flax|vegan)[ -]eggs?|rice (stick )?noodles?|flat rice noodles?|(udon|glass|vermicelli rice|brown rice) noodles?/gi],
  gluten: [/\b(flour|farine|sevai+ya|mixed grain|rice krispies|english mustard|barbe[cq]ue sauce|bbq sauce|sesame sauce|vinaigrette dressing|bread(ed|crumbs?)?|baguettes?|ciabatta|toast|pasta|spaghetti|macaroni|penne|linguine|fettucc?ine|farfalle|rigatoni|paccheri|lasagne?a?|cannelloni|vermicelli|noodles?|couscous|semolina|bulgu?r|barley|rye|wheat|pastry|filo|phyllo|biscuits?|cookies?|crackers?|cakes?|sponge|soy sauce|soya sauce|worcestershire|beers?|stout|ale|lager|sausages?|kielbasa|kabanos|pudding|oats?|oatmeal|stock|bouillon|tortillas?|pitt?as?|buns?|rolls?|naan|freekeh|pretzels?|suet|malt|oyster sauce|hoisin|teriyaki|gochujang|doubanjiang|chill?i bean paste|wonton|udon|ramen|khus khus|gravy|mincemeat|falafel|speculaas|grape ?nut|spice mix|seasoning|crumbs?|dumplings?|oreo|mars bar|digestive|english muffins?|croissants?|brioche|tempura|egg roll|crostini|croutons?|batter|farro|spelt|seitan|sourdough|flatbreads?|taco shells?|custard powder|knafeh|kunafa|baking powder|yeast extract|fish fingers)\b/gi,
    /\b(rice|corn|maize|almond|chickpea|gram|buckwheat|cassava|tapioca|coconut|potato|gluten[- ]free|plantain|sticky rice|glutinous rice) (flour|starch|noodles?|bread|tortillas?|rolls?|cakes?|vermicelli)|corn ?flour|rice (stick |paper )\w+|rice vermicelli|vermicelli rice noodles?|flat rice noodles?|brown rice noodles?|(glass|cellophane) noodles?|cornbread|cornmeal|corn tortillas?|bread ?fruit|sweet ?breads?|roll(ed|ing)? (out|up|the|into|it|pin)|to roll|(jelly|swiss|cinnamon) roll tin|cake tin|loaf tin|meal/gi],
  fish: [/\b(chill?i jam|fish\w*|saltfish|codfish\w*|salmon|cod|tuna|haddock|anchov\w+|sardines?|mackerel|trout|hake|sea ?bass|snapper|barramundi|monkfish|herrings?|pilchards?|worcestershire|prahok|sea ?food|eel|tilapia|bream|plaice|sole|dashi|bonito|caviar|roe|kipper\w*|squid ink|caesar|nuoc ch\w+|nam pla|swai|catfish|mahi)\b/gi, /\bfish (slice|kettle)\b/gi],
  shellfish: [/\b(chill?i jam|prawns?|shrimps?|crabs?|crabmeat|crab meay|lobsters?|clams?|mussels?|oysters?|squids?|calamar\w*|conchs?|scallops?|octopus|cuttlefish|sea ?food|crayfish|langoustines?|cockles|shellfish|shrimp paste|curry paste|xo sauce|snails?|escargots?)\b/gi, /\boyster mushrooms?\b|(madras|tikka|korma) curry paste/gi],
  nuts: [/\b(vegetable mill?k|nuts?|almonds?|walnuts?|cashews?|pistachios?|ha[sz]el?nuts?|ha[sz]lenuts?|pecans?|macadamias?|brazil nuts?|pine nuts?|nougat\w*|marzipan|frangipan\w*|praline|pesto|nutella|turkish delight|baklava|amaretto|christmas (pudding|cake)|satay|romesco|dukkah|mincemeat|kunafa|mars bar)\b/gi, /\b(coconuts?|nutmegs?|butternut|water ?chestnuts?|chestnuts?|dough ?nuts?|ground ?nuts?|pea ?nuts?|grape nuts?)\b/gi],
  peanuts: [/\b(pea ?nuts?|ground ?nuts?|satay|sate+|monkey nuts|chinese sesame sauce)\b/gi, null],
  soya: [/\b(vegetable mill?k|barbe[cq]ue sauce|bbq sauce|sesame sauce|soy|soya|soybeans?|tofu|tempeh|miso|edamame|hoisin|teriyaki|gochujang|doubanjiang|black bean sauce|fermented black beans|chill?i bean paste|bean paste|oyster sauce|tamari|worcestershire|chocolates?|margarine|shortening|vegan butter|vegetable stock|stock cubes?|bouillon|kecap|ponzu|duck sauce|plum sauce)\b/gi, null],
  meat: [/\b(chuck|beef|pork|lamb|mutton|goat|chicken|turkey|duck|goose|veal|bacon|ham|chorizo|chistorra|sausages?|mince|minced meat|meats?|meatballs?|lard|lardons?|suet|pancetta|prosciutto|serrano|kielbasa|morcilla|jam[oó]n|gelatin\w*|oxtails?|livers?|kidneys?|trotters?|hocks?|knuckle|steaks?|brisket|ribs?|venison|rabbit|kabanos|black pudding|christmas pudding|mincemeat|frogs?['’]?s? legs?|shanks?|marshmallows?|pepperoni|salami|p[aâ]t[eé]|gravy|bouillon|marrow|tripe|pigs?|doner|bone broth|dripping|corned|bouquet of bones|jelly crystals|hot ?dogs?|foie)\b/gi,
    /\bkidney beans?|goats?['’]? ?(cheese|curd|milk)|coconut meat|crab meat|vegan \w+|vegetarian (sausages?|mince|stock|suet)|vegetable (stock|suet|gravy|bouillon)|(squash|coconut|avocado|date|aubergine|eggplant)( flesh| meat)|steak tomatoes|duck sauce|beef(steak)? tomatoes|meat ?less|hamburger bun|ribs? (from|of) (the )?(celery|kale|cabbage)|celery ribs?|jelly jar/gi]
};
const tagsIn = text => Object.keys(HAS).filter(k => { const [yes, no] = HAS[k], t = no ? text.replace(no, ' ') : text; yes.lastIndex = 0; return yes.test(t); });

/* ---------- ingredients ---------- */

// Already in every kitchen, so never listed as missing.
const PANTRY = /^((kosher|sea|coarse|table|fine|rock|flaky|pinch( of)?) )*salt$|^(freshly )?(ground |whole )?(black |white )?pepper(corns)?$|^((cold|warm|hot|boiling|boiled|iced|lukewarm|tap) )*water$|^ice( cubes)?$|^((extra )?(virgin )?(olive|vegetable|sunflower|canola|rapeseed|corn|cooking|neutral|light|frying|high heat cooking) )*oil$/i;

// What each ingredient counts as in the kitchen. The first line that fits wins.
const COUNTS = [
  [/bread ?crumbs|panko/, 'bread'], [/bread ?fruit/, null], [/egg ?plants?|aubergine/, '+Aubergine|🍆|fresh|6'],
  [/^(free[- ]range )?eggs?\b(?!.*(noodle|roll))|egg (yolk|white|wash)|egg yolks/, 'egg'],
  [/(coconut|almond|soya?|oat) (milk|cream)|unsweetened coconut/, x => /coconut/.test(x) ? 'coconut_milk' : null],
  [/(condensed|evaporated) milk/, '+Condensed milk|🥫|cupboard|0'], [/buttermilk|sour milk/, null], [/milk chocolate|chocolate|cocoa|cacao/, x => /cocoa(?! butter)|cacao/.test(x) ? '+Cocoa powder|🍫|cupboard|0' : '+Chocolate|🍫|cupboard|0'],
  [/\bmilk$/, 'milk'], [/peanut butter/, 'peanut_butter'], [/butter ?beans?|(white|cannellini|haricot|navy|great northern|lima) beans?/, 'butter_beans'], [/butternut|squash|pumpkin/, '+Squash or pumpkin|🎃|fresh|14'], [/vegan butter/, null], [/butter\b/, 'butter'],
  [/cream cheese/, 'soft_cheese'], [/cr[eè]me fra[iî]che|sour(ed)? cream|quark/, '+Sour cream|🥣|fridge|10'], [/ice cream/, '+Ice cream|🍨|freezer|0'], [/cream of tartar/, '~Cream of tartar'], [/(double|heavy|whipping|single|clotted|whipped)? ?cream$/, 'cream'],
  [/yogh?urt/, 'yogurt'], [/mozz?arella/, 'mozzarella'], [/^(cubed )?feta/, 'feta'], [/parmesan|parmigiano|pecorino/, '+Parmesan|🧀|fridge|60'], [/ricotta|mascarpone|cottage cheese/, '+Ricotta or mascarpone|🧀|fridge|7'], [/cheddar|gruy|gouda|emment|monterey|colby|swiss cheese|^cheese$|mexican cheese/, 'cheese'],
  [/tomato(es)? (pur[eé]e|paste)|passata/, 'tomato_puree'], [/(tinned|canned|chopped|diced|crushed|plum) tomato/, 'tinned_tomatoes'], [/tomato (sauce|ketchup)|^ketchup/, '+Ketchup or tomato sauce|🍅|cupboard|0'], [/sun-?dried/, null], [/tomato/, 'tomato'],
  [/spring onions?|scallions?|green onions?/, 'spring_onion'], [/onion (salt|powder)|ground onion/, '~Onion powder'], [/[cs]hallots?|onions?/, 'onion'], [/garlic (powder|granules|salt)/, '~Garlic powder'], [/garlic sauce|wild garlic|pickled garlic/, null], [/garlic/, 'garlic'],
  [/sweet potato/, 'sweet_potato'], [/potato starch/, '+Cornflour|🌽|cupboard|0'], [/potato/, 'potato'], [/carrot/, 'carrot'],
  [/(red|cayenne|sichuan|szechuan|kampot|habanero|banana|scotch) pepper(corns)?( flakes| paste| sauce)?$|pepper(corns| flakes| paste| sauce)$/, x => /^red pepper$/.test(x) ? 'pepper' : '~'], [/^(red|green|yellow|romano|mixed|bell|orange|sweet red|roasted) peppers?$/, 'pepper'], [/peppadew|padr[oó]n/, null],
  [/mushroom|shiitake/, x => /wood ear|dried/.test(x) ? null : 'mushroom'], [/^((purple )?sprouting )?broccoli$|^purple sprouting/, 'broccoli'], [/spinach/, 'spinach'], [/courgette|zucchini/, 'courgette'], [/sauerkraut/, '+Sauerkraut|🥬|fridge|30'], [/(white|red|green|savoy|napa|hispi|chinese)? ?.*cabbage/, 'cabbage'],
  [/cucumber/, 'cucumber'], [/lettuce|rocket/, 'lettuce'], [/^leeks?$/, 'leek'], [/celery salt/, '~Celery salt'], [/^celery/, 'celery'], [/parsnip/, 'parsnip'], [/^kale/, 'kale'], [/avocado/, 'avocado'], [/lemon ?grass/, '~Lemongrass'],
  [/(lemon|lime|orange) zest/, '~'], [/^(unwaxed )?lemons?( juice)?$/, 'lemon'], [/^(unwaxed )?limes?( juice)?$/, '+Lime|🍋|fresh|21'], [/banana leaves|cocoy/, null], [/bananas?$/, 'banana'], [/cider vinegar/, '~Cider vinegar'], [/apples?$/, 'apple'], [/frozen mixed berries/, 'frozen_berries'], [/^(strawberries|blueberries|raspberries|blackberries)$/, 'berries'],
  [/ground beef|minced beef|beef mince|lean minced|minced steak/, 'mince'], [/(lamb|pork|turkey) mince|(minced|ground) (lamb|pork|turkey)/, x => /lamb/.test(x) ? '+Lamb mince|🥩|fridge|2!' : '+Pork or turkey mince|🥩|fridge|2!'], [/(chicken|beef|vegetable|fish|lamb|shrimp|seafood) (stock|bouillon)|stock cube|bouillon|^(hot )?beef stock/, 'stock'],
  [/corned beef|salt beef/, '+Corned beef|🥩|cupboard|0'], [/steak|flank|beef fillet|tenderloin/, '+Steak|🥩|fridge|2!'], [/beef (gravy|tomato)/, null], [/beef|oxtail|chuck roast/, 'beef'], [/chicken liver/, null], [/chicken/, 'chicken'], [/lamb kidney/, null], [/lamb/, 'lamb'], [/black pudding|morcilla/, 'black_pudding'], [/chorizo/, 'chorizo'], [/sausage|kielbasa|kabanos/, 'sausage'], [/bacon|pancetta|lardon/, 'bacon'], [/turkey ham|\bham\b|prosciutto|serrano|jam[oó]n/, 'ham'], [/pork/, '+Pork|🥩|fridge|2!'], [/duck (legs|breast)/, '+Duck|🦆|fridge|2!'],
  [/smoked salmon|salmon/, 'salmon'], [/salt cod|codfish bulljaw/, null], [/^(cod|haddock|smoked haddock|hake|white fish|fish fillet|sea bass|monkfish|barramundi)/, 'white_fish'], [/prawn|shrimp/, x => /dried|paste|stock/.test(x) ? null : 'prawns'], [/^tuna/, 'tuna'], [/tofu/, 'tofu'],
  [/^(frozen |garden )?peas$|petits? pois/, 'peas'], [/stir-fry vegetables|^(raw )?vegetables$/, 'frozen_veg'], [/^fries$/, 'chips'],
  [/sherry vinegar/, '~Vinegar'], [/^(white |whole ?grain |crusty |stale )?bread$|baguette|ciabatta|cuban bread|bread rolls|^toast$/, 'bread'], [/naan|pit(t)?a bread/, x => /naan/.test(x) ? 'naan' : '+Pitta bread|🫓|cupboard|5'], [/^(flour )?tortillas?$/, 'wrap'],
  [/^(plain |all[- ]purpose |white |wheat )?flour$/, 'flour'], [/self-raising flour/, '+Self-raising flour|🌾|cupboard|0'], [/bread flour|strong .*flour/, '+Bread flour|🌾|cupboard|0'], [/corn ?flour|corn ?starch|^starch$/, '+Cornflour|🌽|cupboard|0'], [/baking powder/, 'baking_powder'], [/bicarbonate|baking soda/, '+Bread soda|🥄|cupboard|0'], [/yeast/, '+Yeast|🥄|cupboard|0'],
  [/rice (noodle|stick|vermicelli)|rice noodles/, '+Rice noodles|🍜|cupboard|0'], [/noodle/, 'noodles'], [/rice (vinegar|wine)/, '~Rice vinegar'], [/rice (flour|paper|krispies)/, null], [/\brice$/, 'rice'], [/spaghetti|macaroni|pasta|linguine|fettuccine|penne|farfalle|rigatoni/, 'pasta'], [/couscous/, 'couscous'], [/^(rolled |porridge |ground )?oats$|oatmeal/, 'oats'],
  [/chick ?peas(?! flour)|garbanzo/, 'chickpeas'], [/kidney beans?/, 'kidney_beans'], [/baked beans/, 'baked_beans'], [/lentils/, 'lentils'], [/sweetcorn|corn on the cob|creamed corn/, 'sweetcorn'],
  [/(icing|powdered) sugar/, '+Icing sugar|🍚|cupboard|0'], [/sugar syrup|caramelized sugar/, null], [/sugar/, x => /snap/.test(x) ? null : 'sugar'], [/honey/, 'honey'], [/soy sauce/, 'soy_sauce'], [/curry powder/, 'curry_powder'], [/chill?i powder/, 'chilli_powder'], [/chill?i sauce|hot ?sauce|sriracha|tabasco|tobasco/, '+Chilli sauce|🌶️|cupboard|0'], [/chill?i jam|chill?i bean/, null], [/paprika/, 'paprika'], [/oregano|mixed herbs|italian seasoning/, 'herbs'], [/pesto/, 'pesto'], [/mayonnaise/, 'mayo'], [/mustard(?! seed)/, 'mustard'],
  [/chill?i|chillies|jalape/, '+Chillies|🌶️|fresh|10'], [/^(fresh )?(root )?ginger( paste)?$/, '+Ginger|🫚|fresh|21'], [/fish sauce/, '+Fish sauce|🐟|cupboard|0'], [/(white|dry white|cooking) wine$/, '+White wine|🍷|cupboard|0'], [/red wine$/, '+Red wine|🍷|cupboard|0'], [/walnuts?$|almonds?$|cashews?( nuts)?$|pistachios?$|pecan( nuts)?$|ha[zs]el?nuts$|hazlenuts/, x => `+${x.replace(/ground |flaked |shelled |unsalted |roasted /g, '').replace(/^./, c => c.toUpperCase()).replace('Hazlenuts', 'Hazelnuts')}|🌰|cupboard|0`], [/peanuts?$/, '+Peanuts|🥜|cupboard|0'],
  [/green beans|runner beans|long beans/, '+Green beans|🫛|fresh|5'], [/bean ?sprouts/, '+Bean sprouts|🌱|fresh|2'], [/orange( juice)?$/, '+Orange|🍊|fresh|14'], [/puff pastry/, '+Puff pastry|🥐|fridge|7'], [/shortcrust/, '+Shortcrust pastry|🥧|fridge|7'], [/fennel( bulb)?$/, '+Fennel|🥬|fresh|7'], [/raisins|sultanas|currants$/, '+Raisins|🍇|cupboard|0'], [/coconut/, x => /oil/.test(x) ? null : '+Desiccated coconut|🥥|cupboard|0'], [/golden syrup|treacle|molasses|maple/, '+Syrup or treacle|🍯|cupboard|0']
];
// Flavourings: nice to have, but no reason to say you can't make the meal.
const LITTLE = /^(fresh(ly)? |dried |ground |chopped |hot |sweet |smoky |smoked |jamaican |chinese )*(parsley|coriander( leaves| seeds?)?|cilantro( leaves)?|thyme|mint|basil( leaves)?|dill|rosemary|sage|chives?|chopped chive|tarragon( leaves)?|marjoram|bay lea(f|ves)|cumin( seeds?)?|cinnamon( sticks?)?|nutmeg|allspice( berries)?|cardamom|cardomom|cloves?|turmeric( powder)?|saffron|star anise|fenugreek|sumac|ginger|mixed spice|garam masala|caraway seeds?|fennel seeds?|poppy seeds|sesame seeds?|sesame seed oil|mustard seeds|juniper berries|vanilla( extract| sugar| pod| powder| bean paste)?|almond (extract|essence)|.*food colou?ring|.*vinegar|worcestershire sauce|capers|harissa spice|(chinese )?five spice( powder)?|onion salt|celery salt|lime leaves|(makrut|kaffir) lime leaves|galangal|bouquet garni|seasoning|all-purpose seasoning|.*zest|orange blossom water|rose water|gingerbread spice|ras el hanout|kabse spice|jerk|cajun|sazon.*|fajita seasoning|peppercorns|pul biber|lemongrass( stalks)?|truffle oil|dried leaves of summer savoury|summer savoury|red pepper flakes)$/i;

const GUESS = [ // where unusual things live and how long they keep
  [/beef|pork|lamb|meat|chicken|turkey|duck|goat|veal|liver|kidney|trotters|legs|shank/, '🥩', 'fridge', 2, true], [/fish|sardine|mackerel|trout|herring|snapper|squid|mussel|clam|oyster|crab|lobster|conch|seafood|anchov|pilchard/, '🐟', 'fridge', 1, true],
  [/cheese|stilton|brie|paneer|queso|cream|custard/, '🧀', 'fridge', 14], [/paste|sauce|oil|dried|flour|starch|powder|jam|syrup|vinegar|sherry|brandy|rum|beer|cider|stout|sake|mirin|essence|water|biscuits|cookies|seeds|beans|olives|pretzels|marnier/, '🥫', 'cupboard', 0], [/mango|peach|pear|apricot|fig|cherr|plum|pineapple|papaya|pomegranate|grapefruit|rhubarb|longan|passion/, '🍑', 'fresh', 6], [/./, '🥬', 'fresh', 7]
];

const nice = s => { const t = s.replace(/\bcilantro\b/i, 'coriander').replace(/\bscallions?\b/i, 'spring onions').replace(/\begg ?plants?\b/i, 'aubergine').replace(/\bzucchini\b/i, 'courgette').replace(/\bchallots\b/i, 'shallots').replace(/\ball[- ]purpose flour\b/i, 'plain flour').replace(/\bcornstarch\b/i, 'cornflour').replace(/\bhotsauce\b/i, 'hot sauce').replace(/\btomatos\b/i, 'tomatoes').replace(/\b(heavy|whipping) cream\b/i, 'double cream').replace(/\bcardomom\b/i, 'cardamom').replace(/\bmillk\b/i, 'milk').replace(/\bcrab meay\b/i, 'crab meat').replace(/\bhazlenuts\b/i, 'hazelnuts').replace(/\s+/g, ' ').trim(); return t && t[0].toUpperCase() + t.slice(1).toLowerCase(); };
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const singular = s => s.toLowerCase().replace(/(ies)$/, 'y').replace(/([^s])s$/, '$1');

function addFood(name, pic, place, days, risky, raw) {
  const id = 'w:' + slug(singular(name));
  MORE[id] ||= { id, name, pic, place, days: days || null, risky: !!risky, other: [], has: tagsIn(name) };
  for (const n of [raw, singular(raw), singular(name)]) if (!MORE[id].other.includes(n)) MORE[id].other.push(n);
  return id;
}
const known = new Map();
function ingredient(raw) {
  const key = raw.toLowerCase().trim();
  if (known.has(key)) return known.get(key);
  const x = key.replace(/\(.*?\)/g, '').replace(/,.*$/, '').replace(/\s+/g, ' ').trim();
  let out;
  if (PANTRY.test(x)) out = { pantry: true };
  else if (LITTLE.test(x)) out = { little: true };
  else {
    const hit = COUNTS.find(([re]) => re.test(x));
    let to = hit ? (typeof hit[1] === 'function' ? hit[1](x) : hit[1]) : null;
    if (to?.[0] === '~') out = { little: true };
    else if (to?.[0] === '+') { const [n, pic, place, keep] = to.slice(1).split('|'); out = { id: addFood(n, pic, place, parseInt(keep, 10), keep.endsWith('!'), x) }; }
    else if (to) out = { id: to };
    else { const g = GUESS.find(([re]) => re.test(x)); out = { id: addFood(nice(x), g[1], g[2], g[3], g[4], x) }; }
  }
  out.name = nice(raw);
  known.set(key, out);
  return out;
}

/* ---------- method, time and difficulty ---------- */

const NUM = '(\\d+(?:[.,]\\d+)?|½|¼|¾|half an?|an?|one|two|three|four|five|ten|fifteen|twenty|thirty|forty)(?:\\s*(½|¼|¾|1/2))?';
const TIME = new RegExp(`${NUM}(?:\\s*(?:-|–|to|or)\\s*(\\d+(?:[.,]\\d+)?))?\\s*(?:more |full |further |extra )?(minutes?|mins?|hours?|hrs?)\\b`, 'gi');
const VALUE = { '½': .5, '¼': .25, '¾': .75, '1/2': .5, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, ten: 10, fifteen: 15, twenty: 20, thirty: 30, forty: 40, 'half a': .5, 'half an': .5 };
const num = s => VALUE[s.toLowerCase()] ?? parseFloat(s.replace(',', '.'));
function times(text) { // every length of time mentioned, in minutes: [shortest, longest]
  return [...text.matchAll(TIME)].map(m => { const k = /^h/i.test(m[4]) ? 60 : 1, a = num(m[1]) + (m[2] ? VALUE[m[2]] : 0), b = m[3] ? num(m[3]) : a; return [a * k, Math.max(a, b) * k]; }).filter(([a, b]) => a > 0 && b <= 1440);
}

function steps(text) {
  let lines = text.replace(/\r/g, '').replace(/[{}[\]]/g, '').replace(/\u00a0/g, ' ').split('\n').map(s => s.trim()).filter(Boolean)
    .filter(s => !/^(step|stage)?\s*\d+\s*[:.)]?$/i.test(s) && !/^(instructions?|directions?|method|preparation|steps?|recipe|enjoy!?|https?:.*)[:.!]?$/i.test(s))
    .map(s => s.replace(/^((step|stage)\s*\d+\s*[:.)-]?|\d+\s*[.):-](?!\d)|[-•*▢◦‣]|\d+\.\s)\s*/i, '').trim()).filter(s => /\p{L}{2}/u.test(s) && !/^(pro )?tips?\b.{0,3}$|^(cooking|serving|prep\w*|notes?|serves? \d+|to serve|assembly|garnish|for the [\p{L} ]{3,25}|[\p{Lu} &]{4,30})\s*:?$/iu.test(s.replace(/^[\p{Lu} &]{4,30}$/u, 'NOTES')));
  const out = [];
  for (const line of lines) {
    if (line.length <= 330) { out.push(line); continue; }
    let part = ''; // long blocks are cut at the ends of sentences
    for (const s of line.split(/(?<=[.!?])\s+(?=[\p{Lu}"“(])/u)) { if (part && part.length + s.length > 230) { out.push(part); part = ''; } part += (part ? ' ' : '') + s; }
    if (part) out.push(part);
  }
  return out.map(s => { const t = times(s).filter(([a]) => a >= 1 && a <= 180); return t.length ? `${s} [${Math.round(t[0][0])}]` : s; });
}

const FIDDLY = /\b(knead|pro(ve|of|ving)|yeast|deep[- ]fr|caramel(?!is)|souffl|fold in|temper|laminat|blind bake|pipe|piping|thermometer|roll out|double boiler|bain|sterili|filo|phyllo|wrap each|seal the)/gi;
const HEAT = /\b(oven|bake|baking|roast|fry|fried|boil|simmer|grill|heat|saut|cook|steam|barbecue|bbq|griddle|poach|toast|brown)\w*/i;
function effortOf(text, count, words) {
  const every = times(text), waits = every.filter(([, b]) => b >= 240), all = every.filter(([, b]) => b < 240), cooking = all.reduce((n, [, b]) => n + b, 0), prep = 5 + count * 1.3;
  let mins = cooking ? cooking + prep : prep + (HEAT.test(text) ? 25 : 5);
  mins = mins < 60 ? Math.max(5, Math.round(mins / 5) * 5) : Math.round(mins / 15) * 15;
  const fiddly = new Set((text.match(FIDDLY) || []).map(s => s.toLowerCase())).size;
  const pts = (count > 7) + (count > 11) + (count > 15) + (words > 130) + (words > 280) + (words > 420) + (mins > 75) + Math.min(2, fiddly);
  const hard = pts <= 1 ? 0 : pts <= 3 ? 1 : pts <= 5 ? 2 : 3;
  const effort = !HEAT.test(text) && hard < 2 ? 0 : hard <= 1 && mins <= 40 ? 1 : 2;
  return { mins, hard, effort, wait: waits.length ? Math.round(Math.max(...waits.map(w => w[0])) / 60) : 0, overnight: /\bovernight\b|\bnext day\b/i.test(text) };
}

/* ---------- the whole lot ---------- */

const PICS = { Beef: '🥩', Chicken: '🍗', Dessert: '🍰', Lamb: '🍖', Pork: '🥓', Pasta: '🍝', Seafood: '🐟', Side: '🥗', Starter: '🥣', Vegan: '🥦', Vegetarian: '🥕', Breakfast: '🍳', Goat: '🍖' };
const LINK = /^https?:\/\//i;
const title = s => { let t = s.replace(/\s*\(?\brecipe\b\)?/i, '').replace(/\s+/g, ' ').trim(); if (/^[A-Z\s]{8,}/.test(t)) t = t.toLowerCase().replace(/(^|[\s(])\p{L}/gu, c => c.toUpperCase()); return t[0].toUpperCase() + t.slice(1); };
const same = s => s.toLowerCase().replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');

function make(m) {
  const method = steps(m.strInstructions || ''), text = method.join(' ');
  const list = [];
  for (let i = 1; i <= 20; i++) {
    const n = (m['strIngredient' + i] || '').trim(), q = (m['strMeasure' + i] || '').replace(/\s+/g, ' ').trim();
    if (n) list.push({ ...ingredient(n), raw: n, amount: /^(null|n\/a|-)$/i.test(q) ? '' : q });
  }
  const needs = [], byId = new Map();
  for (const x of list) {
    if (x.pantry) continue;
    if (x.id && byId.has(x.id)) { byId.get(x.id).lines.push(x); continue; }
    const need = { extra: !x.id, any: x.id ? [x.id] : [], lines: [x] };
    if (x.id) byId.set(x.id, need);
    needs.push(need);
  }
  if (list.length < 3 || text.length < 70 || !needs.some(n => n.any.length)) return null; // half-finished ones
  const words = text.split(/\s+/).length, e = effortOf(text, list.length, words);
  return {
    id: 'w' + m.idMeal, name: title(m.strMeal), pic: PICS[m.strCategory] || '🍽️', world: true, ...e, whole: '',
    kind: m.strCategory, from: m.strCountry || '', needs: needs.filter(n => n.any.length), all: list, steps: method,
    has: tagsIn([m.strMeal, ...list.map(x => x.raw), text].join(' . ')),
    photo: { src: m.strMealThumb + '/large', big: m.strMealThumb + '/medium', by: 'TheMealDB', page: `https://www.themealdb.com/meal/${m.idMeal}` },
    source: LINK.test(m.strSource || '') ? m.strSource : '', video: /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+$/.test(m.strYoutube || '') ? m.strYoutube : ''
  };
}

function load(meals, mine) {
  const seen = new Set(mine.map(r => same(r.name))), out = [];
  for (const m of meals) {
    const r = make(m);
    if (!r || seen.has(same(r.name))) continue;
    seen.add(same(r.name));
    out.push(r);
  }
  return out;
}

return { load, make, tagsIn, ingredient, times, steps };
})();

if (typeof module !== 'undefined') module.exports = { World, MORE };

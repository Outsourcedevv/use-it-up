// Foods and recipes for Use It Up.
//
// FOODS: id | name | picture | where it lives | days it keeps (0 = ages) | other names | contains
// Add "!" after the days for food that isn't safe to eat past its date.

const FOODS = Object.fromEntries(`
onion|Onion|🧅|fresh|21|onions,red onion|
garlic|Garlic|🧄|fresh|30|garlic cloves|
potato|Potatoes|🥔|fresh|21|potato,spud,spuds|
sweet_potato|Sweet potato|🍠|fresh|14|sweet potatoes|
carrot|Carrots|🥕|fresh|14|carrot|
pepper|Bell pepper|🫑|fresh|7|pepper,peppers,red pepper,green pepper,bell peppers|
tomato|Tomatoes|🍅|fresh|6|tomato,cherry tomatoes|
mushroom|Mushrooms|🍄|fresh|5|mushroom|
broccoli|Broccoli|🥦|fresh|5||
spinach|Spinach|🥬|fresh|4||
courgette|Courgette|🥒|fresh|7|zucchini,courgettes|
cabbage|Cabbage|🥬|fresh|14||
cucumber|Cucumber|🥒|fresh|6||
lettuce|Lettuce|🥗|fresh|5|salad,salad leaves|
leek|Leeks|🥬|fresh|10|leek|
celery|Celery|🥬|fresh|12||
parsnip|Parsnips|🥕|fresh|14|parsnip|
kale|Kale|🥬|fresh|5|curly kale|
spring_onion|Spring onions|🌱|fresh|6|spring onion,scallions,green onions|
avocado|Avocado|🥑|fresh|3|avocados|
lemon|Lemon|🍋|fresh|21|lemons|
banana|Bananas|🍌|fresh|5|banana|
apple|Apples|🍎|fresh|21|apple|
berries|Berries|🍓|fresh|3|strawberries,blueberries,raspberries|
egg|Eggs|🥚|fridge|21|egg|egg
milk|Milk|🥛|fridge|6||milk
butter|Butter|🧈|fridge|30|spread,margarine|milk
cheese|Cheese|🧀|fridge|21|cheddar,grated cheese|milk
feta|Feta|🧀|fridge|14|feta cheese|milk
soft_cheese|Soft cheese|🧀|fridge|10|cream cheese,philadelphia|milk
mozzarella|Mozzarella|🧀|fridge|7||milk
halloumi|Halloumi|🧀|fridge|30||milk
yogurt|Yogurt|🥣|fridge|10|yoghurt,greek yogurt|milk
cream|Cream|🥛|fridge|5|double cream|milk
chicken|Chicken|🍗|fridge|2!|chicken breast,chicken thighs,raw chicken|meat
mince|Minced beef|🥩|fridge|2!|mince,ground beef,beef mince,steak mince|meat
beef|Stewing beef|🥩|fridge|2!|diced beef,beef pieces,stewing steak|meat
lamb|Lamb|🥩|fridge|2!|diced lamb,lamb pieces,lamb chops|meat
black_pudding|Black pudding|⚫|fridge|7!|pudding|meat,gluten
chorizo|Chorizo|🌶️|fridge|14!||meat
sausage|Sausages|🌭|fridge|3!|sausage,sausages,pork sausages|meat,gluten
bacon|Bacon or rashers|🥓|fridge|7!|bacon,rashers,rasher,streaky bacon,back bacon|meat
ham|Ham|🍖|fridge|4!|sliced ham|meat
salmon|Salmon|🐟|fridge|1!|salmon fillet,salmon fillets|fish
white_fish|White fish|🐟|fridge|1!|cod,haddock,hake,cod fillets,haddock fillets,hake fillets|fish
tofu|Tofu|⬜|fridge|5!||soya
cooked_rice|Leftover rice|🍚|fridge|1!|cooked rice|
cooked_chicken|Leftover chicken|🍗|fridge|2!|cooked chicken,roast chicken|meat
peas|Frozen peas|🫛|freezer|0|peas|
frozen_veg|Frozen mixed veg|🥕|freezer|0|frozen vegetables,mixed veg,frozen veg|
frozen_berries|Frozen berries|🫐|freezer|0||
prawns|Frozen prawns|🦐|freezer|0|prawns,shrimp|shellfish
fish_fingers|Fish fingers|🐟|freezer|0|fish sticks|fish,gluten
chips|Oven chips|🍟|freezer|0|chips,frozen chips|
pizza|Frozen pizza|🍕|freezer|0|pizza|gluten,milk
bread|Bread|🍞|cupboard|4|toast,loaf|gluten
wrap|Wraps|🌯|cupboard|10|wrap,tortillas,tortilla|gluten
naan|Naan|🫓|cupboard|5|naan bread,flatbread|gluten,milk
gnocchi|Gnocchi|🥔|cupboard|0||gluten
pasta|Pasta|🍝|cupboard|0|spaghetti,penne,macaroni|gluten
rice|Rice|🍚|cupboard|0|uncooked rice|
noodles|Noodles|🍜|cupboard|0|egg noodles,ramen|gluten,egg
couscous|Couscous|🥣|cupboard|0||gluten
oats|Oats|🥣|cupboard|0|porridge oats,oatmeal|gluten
flour|Plain flour|🌾|cupboard|0|flour|gluten
baking_powder|Baking powder|🥄|cupboard|0||
sugar|Sugar|🍚|cupboard|0||
tinned_tomatoes|Tinned tomatoes|🥫|cupboard|0|chopped tomatoes,canned tomatoes|
baked_beans|Baked beans|🫘|cupboard|0|beans|
chickpeas|Chickpeas|🫘|cupboard|0|garbanzo beans|
butter_beans|Butter beans|🫘|cupboard|0|white beans,cannellini beans,haricot beans|
tomato_puree|Tomato purée|🍅|cupboard|0|tomato puree,tomato paste,pizza sauce,passata|
kidney_beans|Kidney beans|🫘|cupboard|0||
lentils|Red lentils|🫘|cupboard|0|lentils|
sweetcorn|Sweetcorn|🌽|cupboard|0|corn,tinned sweetcorn|
tuna|Tinned tuna|🐟|cupboard|0|tuna|fish
coconut_milk|Coconut milk|🥥|cupboard|0||
stock|Stock cubes|🧊|cupboard|0|stock,stock cube,bouillon|gluten
soy_sauce|Soy sauce|🍶|cupboard|0|soy|soya,gluten
curry_powder|Curry powder|🌶️|cupboard|0||
chilli_powder|Chilli powder|🌶️|cupboard|0|chili powder,chilli|
paprika|Paprika|🌶️|cupboard|0|smoked paprika|
herbs|Dried herbs|🌿|cupboard|0|oregano,mixed herbs,herbs|
pesto|Pesto|🌿|cupboard|0||milk,nuts
peanut_butter|Peanut butter|🥜|cupboard|0||peanuts
mayo|Mayonnaise|🥚|cupboard|0|mayo|egg
mustard|Mustard|🟡|cupboard|0||
honey|Honey|🍯|cupboard|0||
`.trim().split('\n').map(line => {
  const [id, name, pic, place, keeps, other, has] = line.split('|');
  return [id, {
    id, name, pic, place,
    days: parseInt(keeps, 10) || null,
    risky: keeps.endsWith('!'),
    other: other ? other.split(',') : [],
    has: has ? has.split(',') : []
  }];
}));

const PLACES = { fresh: 'Fruit and veg', fridge: 'Fridge', freezer: 'Freezer', cupboard: 'Cupboard' };

const AVOIDS = {
  meat: 'Meat', fish: 'Fish', shellfish: 'Shellfish', milk: 'Milk', egg: 'Eggs',
  gluten: 'Gluten', nuts: 'Nuts', peanuts: 'Peanuts', soya: 'Soya'
};

// Recipes. Amounts are for one person, or for the whole thing when "whole" is set.
//   "a/b:1"  either one works      "?a:1"  nice to have
//   {0}      the first ingredient (whichever one is being used)
//   [10]     puts a 10 minute timer on that step
// effort: 0 = microwave, kettle or toaster, 1 = easy cooking, 2 = proper cooking

const RECIPES = [];
function R(name, pic, effort, mins, needs, steps, whole) {
  RECIPES.push({
    id: name.toLowerCase().replace(/[^a-z]+/g, '-'), name, pic, effort, mins, whole: whole || '',
    needs: needs.split(',').map(part => {
      const m = part.trim().match(/^(\?)?([a-z_/]+):([\d.]+) ?([a-z]*)$/);
      if (!m) throw new Error(`${name}: can't read "${part}"`);
      return { extra: !!m[1], any: m[2].split('/'), amount: +m[3], unit: m[4] };
    }),
    steps
  });
}

/* ---------- 0: microwave, kettle or toaster ---------- */

R('Microwave scrambled eggs on toast', '🍳', 0, 5, 'egg:2, bread:2 slice, ?butter:1 tsp, ?cheese:20 g', [
  'Crack the eggs into a big mug or bowl. Add a pinch of salt and pepper and beat with a fork.',
  'Put the bread in the toaster.',
  'Microwave the eggs for 30 seconds, then stir. Keep going in 20 second bursts, stirring each time, until they are just set with no runny bits.',
  'Butter the toast if you have butter, then pile the eggs on top. Add cheese if using.'
]);
R('Loaded beans on toast', '🫘', 0, 6, 'baked_beans:0.5 tin, bread:2 slice, ?cheese:30 g, ?paprika:0.5 tsp', [
  'Tip the beans into a bowl, stir in the paprika if using, and cover loosely. Microwave for 2 minutes, stirring halfway, until steaming hot.',
  'Toast the bread.',
  'Pour the beans over the toast and top with cheese if using.'
]);
R('Jacket potato with beans', '🥔', 0, 15, 'potato:1 large, baked_beans:0.5 tin, ?cheese:30 g, ?butter:1 tsp', [
  'Wash the potatoes and stab each one all over with a fork so they don\'t burst.',
  'Microwave for 5 minutes, turn over, then do another 3 to 5 minutes until a knife slides in easily. More than one potato takes longer.',
  'Leave the potatoes to stand for 2 minutes. They keep cooking inside. [2]',
  'Microwave the beans in a covered bowl for 2 minutes until steaming hot.',
  'Cut the potatoes open and add the beans. Finish with butter and cheese if using.'
]);
R('Chilli bean sweet potato', '🍠', 0, 15, 'sweet_potato:1 large, kidney_beans:0.5 tin, chilli_powder:0.5 tsp, ?cheese:30 g, ?yogurt:1 tbsp', [
  'Wash the sweet potatoes and stab them all over with a fork.',
  'Microwave for 4 minutes, turn over, then do another 3 to 4 minutes until soft all the way through. More than one takes longer.',
  'Drain and rinse the beans. Put them in a bowl with the chilli powder and a splash of water, and microwave for 90 seconds until hot.',
  'Split the sweet potatoes and fill with the beans. Top with cheese and yogurt if using.'
]);
R('Tuna mayo wrap', '🌯', 0, 5, 'tuna:0.5 tin, mayo:1 tbsp, wrap:1, ?sweetcorn:2 tbsp, ?lettuce:1 handful, ?cucumber:0.25', [
  'Drain the tuna. Mix it with the mayo and some pepper, plus the sweetcorn if using.',
  'Spread it down the middle of the wrap and add any salad you have.',
  'Fold in the ends, roll it up tight and cut it in half.'
]);
R('Lemony chickpea salad', '🥗', 0, 8, 'chickpeas:0.5 tin, tomato/pepper:1, cucumber:0.25, lemon:0.25, ?feta:40 g, ?herbs:0.5 tsp', [
  'Drain and rinse the chickpeas and put them in a bowl.',
  'Chop the {1} and cucumber into small chunks and add them.',
  'Squeeze over the lemon, add a glug of oil, salt, pepper and the herbs if using, then mix.',
  'Crumble the feta on top if using.'
]);
R('Kettle couscous bowl', '🥣', 0, 10, 'couscous:60 g, stock:0.5, tomato/pepper/cucumber/spring_onion:1, ?chickpeas:0.25 tin, ?feta:30 g, ?lemon:0.25', [
  'Put the couscous in a bowl. Dissolve the stock cube in boiling water, using about 1.5 times as much water as couscous, and pour it over.',
  'Cover with a plate and leave for 5 minutes. [5]',
  'Fluff it up with a fork and a little oil.',
  'Chop the {2} and stir it in. Add the chickpeas, feta and a squeeze of lemon if using.'
]);
R('Two minute quesadilla', '🌮', 0, 4, 'wrap:1, cheese:40 g, ?ham:1 slice, ?sweetcorn:2 tbsp, ?spring_onion:1', [
  'Put the wrap on a plate and scatter cheese over one half. Add any extras you have.',
  'Fold it over and microwave for 45 to 60 seconds, until the cheese has melted.',
  'Leave it for a minute because the cheese will be very hot, then cut into wedges.'
]);
R('Avocado toast', '🥑', 0, 5, 'avocado:0.5, bread:2 slice, ?lemon:0.25, ?tomato:1, ?feta:20 g', [
  'Toast the bread.',
  'Mash the avocado with a fork, some salt and pepper, and a squeeze of lemon if using.',
  'Spread it on the toast and add sliced tomato or feta if using.'
]);
R('Microwave egg fried rice', '🍚', 0, 6, 'cooked_rice:200 g, egg:1, peas:40 g, soy_sauce:1 tbsp, ?spring_onion:1', [
  'Put the rice and peas in a big bowl with a splash of water. Cover and microwave for 2 to 3 minutes, stirring halfway, until steaming hot all the way through.',
  'Beat the egg, stir it into the hot rice, and microwave for 1 more minute.',
  'Stir well. If any egg still looks wet, give it another 30 seconds.',
  'Add the soy sauce, and the spring onion if using. Eat it all now, because rice shouldn\'t be reheated twice.'
]);
R('Peanut butter noodles', '🍜', 0, 8, 'noodles:1 nest, peanut_butter:1 tbsp, soy_sauce:1 tbsp, ?honey:1 tsp, ?cucumber:0.25, ?spring_onion:1', [
  'Put the noodles in a big bowl, cover with boiling water and put a plate on top. Leave for as long as the packet says, usually 4 to 5 minutes. Test one before draining. [5]',
  'Mix the peanut butter, soy sauce and 2 tablespoons of hot water until smooth. Add the honey if using.',
  'Drain the noodles, tip them into the sauce and toss.',
  'Top with cucumber and spring onion if using.'
]);
R('Microwave porridge', '🥣', 0, 5, 'oats:50 g, milk:300 ml, ?banana:1, ?honey:1 tsp, ?berries/frozen_berries:1 handful', [
  'Put the oats and milk in a big bowl. It bubbles up, so leave plenty of room.',
  'Microwave for 2 minutes, stir, then do 1 more minute.',
  'Let it sit for a minute to thicken, then add any toppings you have.'
]);
R('Yogurt and fruit bowl', '🍓', 0, 3, 'yogurt:150 g, berries/banana/apple:1 portion, ?oats:2 tbsp, ?honey:1 tsp', [
  'Spoon the yogurt into a bowl.',
  'Wash or peel the {1}, chop if needed, and pile it on.',
  'Finish with oats and honey if using.'
]);

/* ---------- 1: easy cooking ---------- */

R('Crispy cheese toastie', '🥪', 1, 10, 'bread:2 slice, cheese:50 g, butter:2 tsp, ?ham:1 slice, ?mustard:1 tsp, ?tomato:0.5', [
  'Butter the outsides of the bread. Put the cheese and any extras in the middle.',
  'Put it in a cold frying pan, turn the heat to medium-low and cook for 3 to 4 minutes until golden. [4]',
  'Flip and cook the other side for another 3 minutes, pressing down gently. [3]'
]);
R('Clear-out omelette', '🍳', 1, 10, 'egg:3, mushroom/spinach/pepper/tomato/courgette:1 handful, ?cheese:30 g, ?ham:1 slice', [
  'Chop the {1}, and the ham if using. Fry in a little oil on medium heat until soft, about 4 minutes. [4]',
  'Beat the eggs with salt and pepper and pour them in. Pull the edges into the middle as they set.',
  'When it is no longer runny, add the cheese if using, fold it in half and slide it onto a plate.'
]);
R('Garlic tomato pasta', '🍝', 1, 20, 'pasta:100 g, tinned_tomatoes:0.5 tin, garlic:1 clove, ?herbs:1 tsp, ?cheese:30 g', [
  'Boil a big pan of salted water and cook the pasta for as long as the packet says.',
  'Slice the garlic. Fry it gently in oil for 1 minute without letting it brown.',
  'Add the tomatoes and the herbs if using. Let it bubble for 10 minutes until thick. [10]',
  'Drain the pasta, saving a splash of the water. Mix everything together and add cheese if using.'
]);
R('Green pesto pasta', '🌿', 1, 15, 'pasta:100 g, pesto:2 tbsp, spinach/broccoli/courgette/peas:1 handful, ?cheese:20 g', [
  'Boil a big pan of salted water and start the pasta.',
  'Chop the {2} if it needs it. Drop it in with the pasta: 4 minutes before the end for hard veg, or 1 minute for spinach.',
  'Save a splash of the water and drain.',
  'Stir in the pesto and a little of the water. Top with cheese if using.'
]);
R('Tuna sweetcorn pasta', '🐟', 1, 15, 'pasta:100 g, tuna:0.5 tin, sweetcorn:0.25 tin, soft_cheese/mayo:2 tbsp, ?peas:1 handful', [
  'Cook the pasta in salted water for as long as the packet says. Add the peas for the last 2 minutes if using.',
  'Drain the tuna and sweetcorn.',
  'Drain the pasta and put it back in the pan with the heat off. Stir in the {3}, tuna, sweetcorn and plenty of pepper.'
]);
R('Creamy bacon and mushroom pasta', '🥓', 1, 20, 'pasta:100 g, bacon:2 rasher, mushroom:75 g, soft_cheese/cream:3 tbsp, ?garlic:1 clove', [
  'Cook the pasta in salted water for as long as the packet says.',
  'Chop the bacon and fry until it is cooked through and crisping up, about 5 minutes. [5]',
  'Slice the mushrooms and add them, with chopped garlic if using. Cook for 5 minutes until golden. [5]',
  'Turn the heat down and stir in the {3} with a splash of pasta water. Mix in the drained pasta.'
]);
R('Garlic butter prawns', '🦐', 1, 15, 'prawns:100 g, garlic:2 clove, butter:1 tbsp, pasta/noodles:100 g, ?lemon:0.25, ?chilli_powder:0.25 tsp', [
  'Defrost the prawns the way the packet says and pat them dry.',
  'Cook the {3} for as long as the packet says.',
  'Melt the butter on medium heat. Add chopped garlic, and the chilli if using, for 30 seconds.',
  'Add the prawns and cook for 3 to 4 minutes. Raw ones must turn pink all over, and cooked ones must be piping hot. [4]',
  'Toss with the drained {3} and squeeze over the lemon if using.'
]);
R('Leftover fried rice', '🍚', 1, 12, 'cooked_rice:200 g, egg:1, soy_sauce:1 tbsp, carrot/peas/pepper/frozen_veg/cabbage:1 handful, ?garlic:1 clove, ?spring_onion:1', [
  'Chop any big bits of the {3}, and the garlic if using.',
  'Get a little oil hot in a big frying pan. Fry the veg for 3 to 4 minutes. [4]',
  'Push the veg to one side, crack in the egg and scramble it until set.',
  'Add the rice and break up any lumps. Fry for 4 to 5 minutes until it is steaming hot all the way through. [5]',
  'Stir in the soy sauce, and the spring onion if using. Don\'t save leftovers from this one.'
]);
R('Clear-out noodle stir fry', '🥢', 1, 15, 'noodles:1 nest, soy_sauce:1.5 tbsp, pepper/carrot/cabbage/broccoli/mushroom/courgette/frozen_veg:2 handful, garlic:1 clove, ?egg:1, ?honey:1 tsp, ?tofu:100 g', [
  'Cook the noodles the way the packet says, then drain.',
  'Slice the {2} thinly and chop the garlic. If using tofu, cut it into cubes and fry it in oil until golden, then set aside.',
  'Fry the veg in hot oil for 4 to 5 minutes, then add the garlic for 1 minute. [5]',
  'If using egg, push the veg aside and scramble it in the pan until set.',
  'Add the noodles, soy sauce, and the honey if using. Toss for a minute until hot.'
]);
R('Eggs in tomato sauce', '🍅', 1, 25, 'egg:2, tinned_tomatoes:0.5 tin, onion:0.5, paprika:1 tsp, ?pepper:0.5, ?feta:30 g, ?bread:2 slice', [
  'Slice the onion, and the pepper if using. Fry in oil for 8 minutes until soft. [8]',
  'Stir in the paprika, then the tomatoes and some salt. Bubble for 5 minutes until thick. [5]',
  'Make dips in the sauce and crack an egg into each. Put a lid on and cook on low for 6 to 8 minutes, until the whites are set. [7]',
  'Add feta if using, and mop it up with bread if you have it.'
]);
R('Easy chickpea curry', '🍛', 1, 25, 'chickpeas:0.5 tin, coconut_milk/tinned_tomatoes:0.5 tin, onion:0.5, curry_powder:1 tbsp, ?spinach:1 handful, ?garlic:1 clove, ?rice:75 g', [
  'If you want rice, start it now and cook it the way the packet says.',
  'Chop the onion, and the garlic if using. Fry in oil for 6 minutes until soft. [6]',
  'Stir in the curry powder for 1 minute.',
  'Add the drained chickpeas and the {1}. Simmer for 10 minutes. [10]',
  'Stir in the spinach until it wilts, if using. Taste and add salt.'
]);
R('Red lentil soup', '🍲', 1, 30, 'lentils:60 g, onion:0.5, carrot:1, stock:0.5, ?curry_powder:1 tsp, ?bread:1 slice', [
  'Chop the onion and carrots small. Fry in oil for 5 minutes. [5]',
  'Rinse the lentils and add them, with the curry powder if using.',
  'Add the stock cube and about 400 ml of boiling water per person. Simmer for 20 minutes, stirring now and then, until the lentils fall apart. [20]',
  'Mash or blend it if you like it smooth. Add more water if it\'s too thick.'
]);
R('Use-it-up veg soup', '🥣', 1, 35, 'onion:0.5, potato:1, carrot/broccoli/courgette/spinach/cabbage/sweet_potato/tomato:2 handful, stock:0.5, ?cream:1 tbsp, ?bread:1 slice', [
  'Chop the onion, potatoes and {2}. Nothing has to be neat.',
  'Fry the onion in oil for 5 minutes until soft. [5]',
  'Add the potatoes, the {2} and the stock cube. Pour in boiling water until everything is just covered.',
  'Simmer for 20 minutes until all the veg is soft. [20]',
  'Mash or blend. Stir in the cream if using, then add salt and pepper.'
]);
R('Sausage traybake', '🌭', 1, 50, 'sausage:2, potato:2, onion:0.5, pepper/carrot/courgette/sweet_potato/tomato:1, ?herbs:1 tsp, ?mustard:1 tsp', [
  'Heat the oven to 200°C (180°C fan, 400°F).',
  'Cut the potatoes into small chunks and the onion and {3} into bigger ones. Toss in oil, salt and the herbs if using, and spread out on a tray.',
  'Lay the sausages on top and roast for 20 minutes. [20]',
  'Turn everything over and roast for another 15 to 20 minutes, until the sausages are cooked with no pink inside. [18]',
  'Serve with mustard if using.'
]);
R('Salmon traybake', '🐟', 1, 40, 'salmon:1 fillet, potato:2, broccoli/courgette/pepper/tomato:1 handful, lemon:0.25, ?herbs:0.5 tsp', [
  'Heat the oven to 200°C (180°C fan, 400°F).',
  'Cut the potatoes into small chunks, toss in oil and salt, and roast for 20 minutes. [20]',
  'Chop the {2}, add it to the tray, and lay the salmon on top. Add lemon juice, pepper, and herbs if using.',
  'Roast for 12 to 15 minutes, until the salmon flakes easily all the way through. [14]'
]);
R('Fish finger wraps', '🌯', 1, 18, 'fish_fingers:3, wrap:1, mayo:1 tbsp, ?lettuce/cabbage:1 handful, ?cucumber:0.25', [
  'Cook the fish fingers in the oven or grill for as long as the packet says, turning once.',
  'Shred any salad you have.',
  'Spread the mayo on the wraps, add the salad and fish fingers, and roll up.'
]);
R('Leftover chicken quesadillas', '🌮', 1, 12, 'cooked_chicken:80 g, wrap:1, cheese:40 g, ?pepper:0.25, ?sweetcorn:2 tbsp, ?chilli_powder:0.25 tsp', [
  'Shred the chicken. Slice the pepper thinly if using.',
  'Put the cheese, chicken and any extras on half of each wrap, then fold over.',
  'Cook in a dry frying pan on medium for 3 minutes each side, until crisp and the chicken is steaming hot. [3]',
  'Cut into wedges.'
]);
R('French toast', '🍞', 1, 10, 'bread:2 slice, egg:1, milk:50 ml, butter:2 tsp, ?honey:1 tsp, ?berries/banana/frozen_berries:1 handful', [
  'Beat the eggs and milk in a wide dish. Soak the bread for about 20 seconds each side.',
  'Melt the butter in a frying pan on medium heat.',
  'Fry the bread for 2 to 3 minutes each side until golden and set. [3]',
  'Top with honey and fruit if using.'
]);
R('Banana pancakes', '🥞', 1, 10, 'banana:1, egg:2, ?oats:2 tbsp, ?honey:1 tsp, ?berries/frozen_berries:1 handful', [
  'Mash the bananas well, then beat in the eggs. Stir in the oats if using, as they help it hold together.',
  'Heat a little oil in a frying pan on medium-low. Add small spoonfuls of the mix.',
  'Cook for about 2 minutes until the edges set, then flip gently and cook for 1 more minute. [2]',
  'Top with honey and berries if using.'
]);

/* ---------- 2: proper cooking ---------- */

R('Spaghetti bolognese', '🍝', 2, 50, 'mince:125 g, pasta:100 g, tinned_tomatoes:0.5 tin, onion:0.5, garlic:1 clove, ?carrot:0.5, ?stock:0.5, ?cheese:20 g', [
  'Chop the onion and garlic, and the carrot if using, as small as you can.',
  'Fry the onion and carrot in oil for 8 minutes until soft, then add the garlic for 1 minute. [8]',
  'Turn up the heat, add the mince and break it up. Cook until browned with no pink left.',
  'Add the tomatoes, and the stock cube if using. Simmer on low for 25 minutes, adding a splash of water if it dries out. [25]',
  'Cook the pasta near the end. Mix it into the sauce and top with cheese if using.'
]);
R('Chilli with rice', '🌶️', 2, 50, 'mince:125 g, kidney_beans:0.5 tin, tinned_tomatoes:0.5 tin, onion:0.5, chilli_powder:1 tsp, rice:75 g, ?pepper:0.5, ?garlic:1 clove, ?cheese:20 g', [
  'Chop the onion, and the pepper and garlic if using. Fry in oil for 8 minutes until soft. [8]',
  'Add the mince and cook until browned with no pink left. Stir in the chilli powder for 1 minute.',
  'Add the tomatoes and drained beans. Simmer for 25 minutes. [25]',
  'Start the rice about 15 minutes before the end, following the packet.',
  'Taste, add salt, and top with cheese if using.'
]);
R('Chicken curry', '🍛', 2, 40, 'chicken:150 g, onion:0.5, garlic:1 clove, curry_powder:1 tbsp, coconut_milk/tinned_tomatoes:0.5 tin, rice:75 g, ?spinach/pepper/peas:1 handful', [
  'Chop the onion and garlic. Cut the chicken into bite-size pieces, then wash your hands, knife and board.',
  'Fry the onion in oil for 8 minutes until golden, then add the garlic and curry powder for 1 minute. [8]',
  'Add the chicken and cook for 5 minutes until sealed on all sides. [5]',
  'Pour in the {4}. Simmer for 15 minutes, until the chicken has no pink in the middle and the juices run clear. [15]',
  'Cook the rice while it simmers. Add any extra veg for the last 5 minutes.'
]);
R('Paprika chicken traybake', '🍗', 2, 55, 'chicken:180 g, potato:2, paprika:1 tsp, carrot/pepper/onion/courgette/sweet_potato/broccoli:1, ?garlic:2 clove, ?lemon:0.25', [
  'Heat the oven to 200°C (180°C fan, 400°F).',
  'Cut the potatoes into small chunks. Toss with oil and half the paprika, spread on a tray and roast for 15 minutes. [15]',
  'Chop the {3}. Rub the chicken with oil, salt and the rest of the paprika, then wash your hands.',
  'Add the veg, chicken, and whole garlic cloves if using. Roast for 25 to 35 minutes. [30]',
  'Cut into the thickest bit of chicken. It is done when there is no pink and the juices run clear. Squeeze over lemon if using.'
]);
R('Cottage pie', '🥧', 2, 75, 'mince:125 g, potato:3, onion:0.5, carrot:1, stock:0.5, butter:1 tbsp, ?milk:30 ml, ?peas:1 handful, ?cheese:20 g', [
  'Chop the onion and carrots small. Fry in oil for 8 minutes. [8]',
  'Add the mince and brown it until no pink is left. Add the stock cube and enough boiling water to just cover. Simmer for 20 minutes until thick. Stir in the peas if using. [20]',
  'Meanwhile, peel and chop the potatoes and boil for 15 minutes until soft. [15]',
  'Heat the oven to 200°C (180°C fan, 400°F). Drain the potatoes and mash with the butter, and milk if using.',
  'Put the meat in an oven dish and the mash on top. Rough it up with a fork, and add cheese if using.',
  'Bake for 25 minutes until golden and bubbling. [25]'
]);
R('Meatballs in tomato sauce', '🧆', 2, 45, 'mince:125 g, bread:0.5 slice, onion:0.5, tinned_tomatoes:0.5 tin, pasta:100 g, ?garlic:1 clove, ?herbs:1 tsp, ?cheese:20 g', [
  'Tear the bread into crumbs. Chop the onion as finely as you can.',
  'Mix the mince, crumbs, half the onion, salt and pepper with your hands. Roll into walnut-size balls, then wash your hands.',
  'Brown the meatballs in oil for about 6 minutes, turning them. Set them aside. [6]',
  'Fry the rest of the onion for 5 minutes, with the garlic and herbs if using. Add the tomatoes. [5]',
  'Put the meatballs back in and simmer for 15 minutes, until there is no pink in the middle. [15]',
  'Cook the pasta while they simmer, then serve together with cheese if using.'
]);
R('Toad in the hole', '🌭', 2, 50, 'sausage:3, flour:50 g, egg:1, milk:75 ml, ?onion:0.5, ?mustard:1 tsp', [
  'Heat the oven to 220°C (200°C fan, 425°F). Put the sausages in a metal tin with 2 tablespoons of oil and cook for 15 minutes. [15]',
  'Whisk the flour, eggs and a pinch of salt, then slowly whisk in the milk until smooth. Add mustard if using.',
  'Take the tin out carefully, as the oil will be very hot. Scatter in sliced onion if using, then pour the batter around the sausages.',
  'Bake for 25 to 30 minutes until puffed up and brown. Don\'t open the door before 25 minutes or it will sink. [27]',
  'Check that the sausages have no pink inside.'
]);
R('Tuna fishcakes', '🐟', 2, 45, 'tuna:0.5 tin, potato:2, egg:0.5, bread:1 slice, ?spring_onion:1, ?lemon:0.25, ?mayo:1 tbsp', [
  'Peel and chop the potatoes. Boil for 15 minutes until soft, drain well and mash. [15]',
  'Drain the tuna and mix it into the mash with salt, pepper, and spring onion if using. Shape into flat patties.',
  'Beat the egg in one bowl and crumble the bread into another. Dip each patty in egg, then crumbs.',
  'Fry in oil on medium for 4 to 5 minutes each side, until golden and hot in the middle. [5]',
  'Serve with lemon and mayo if using.'
]);
R('Spanish omelette', '🥚', 2, 40, 'egg:3, potato:2, onion:0.5, ?pepper:0.5', [
  'Peel the potatoes and slice them thinly. Slice the onion, and the pepper if using.',
  'Cook them gently in plenty of oil on low for 15 to 20 minutes, turning often, until the potatoes are soft. [18]',
  'Beat the eggs with salt in a big bowl. Stir in the drained potatoes and onion.',
  'Pour it all back into the pan and cook on low for 8 minutes until mostly set. [8]',
  'Finish under the grill for 3 to 4 minutes until set all the way through. Keep the pan handle out of the heat. [4]'
]);
R('Mac and cheese', '🧀', 2, 45, 'pasta:100 g, cheese:75 g, milk:200 ml, butter:1 tbsp, flour:1 tbsp, ?mustard:0.5 tsp, ?broccoli/peas:1 handful, ?bacon:1 rasher', [
  'Heat the oven to 200°C (180°C fan, 400°F). Cook the pasta for 2 minutes less than the packet says, with the veg in for the last 3 minutes if using.',
  'If using bacon, chop it and fry until cooked and crisp.',
  'Melt the butter in a pan, stir in the flour and cook for 1 minute. Add the milk a splash at a time, stirring, until smooth.',
  'Bubble gently for 3 minutes until thick. Take off the heat and stir in most of the cheese, and the mustard if using. [3]',
  'Mix with the drained pasta and any extras, tip into an oven dish and top with the rest of the cheese.',
  'Bake for 20 minutes until golden. [20]'
]);
R('Sweet potato and chickpea curry', '🍠', 2, 40, 'sweet_potato:1, chickpeas:0.5 tin, coconut_milk:0.5 tin, onion:0.5, curry_powder:1 tbsp, ?garlic:1 clove, ?spinach:1 handful, ?rice:75 g', [
  'Peel the sweet potatoes and cut them into small chunks. Chop the onion, and the garlic if using.',
  'Fry the onion in oil for 6 minutes. Add the garlic and curry powder for 1 minute. [6]',
  'Add the sweet potato, drained chickpeas, coconut milk and a splash of water. Simmer for 20 minutes until the sweet potato is soft. [20]',
  'Cook the rice while it simmers, if you want it.',
  'Stir in the spinach until it wilts, if using, and add salt.'
]);
R('Stuffed peppers', '🫑', 2, 45, 'pepper:1, couscous:40 g, stock:0.25, cheese/feta:30 g, ?tomato:1, ?chickpeas:0.25 tin, ?herbs:0.5 tsp', [
  'Heat the oven to 200°C (180°C fan, 400°F). Halve the peppers, scoop out the seeds, rub with oil and roast for 15 minutes. [15]',
  'Put the couscous in a bowl with the stock cube. Add about 1.5 times as much boiling water as couscous, cover, and leave for 5 minutes. [5]',
  'Fluff the couscous and stir in half the {3}, plus any extras, chopped small.',
  'Fill the peppers, top with the rest of the {3}, and bake for 15 to 20 minutes until golden. [18]'
]);
R('Banana bread', '🍌', 2, 75, 'banana:3, flour:225 g, butter:100 g, sugar:120 g, egg:2, baking_powder:2 tsp', [
  'Heat the oven to 180°C (160°C fan, 350°F). Line or grease a loaf tin.',
  'Melt the butter and let it cool for a few minutes. Mash the bananas. The browner they are, the better.',
  'Mix the bananas, butter, sugar and eggs. Stir in the flour and baking powder until just combined.',
  'Pour into the tin and bake for 50 to 60 minutes. [55]',
  'Poke a knife into the middle. If it comes out clean, it is done. If not, give it 5 more minutes. Cool before slicing.'
], 'one loaf');
R('Apple crumble', '🍎', 2, 55, 'apple:5, flour:150 g, butter:85 g, sugar:100 g, ?oats:40 g, ?berries/frozen_berries:2 handful, ?cream:100 ml', [
  'Heat the oven to 190°C (170°C fan, 375°F). Peel and chop the apples and put them in an oven dish with 2 tablespoons of the sugar. Add berries if using.',
  'Rub the cold butter into the flour with your fingertips until it looks like breadcrumbs.',
  'Stir in the rest of the sugar, and the oats if using. Scatter over the fruit.',
  'Bake for 35 to 40 minutes until golden and bubbling at the edges. [38]',
  'Leave for 10 minutes before eating, as the fruit gets very hot. Serve with cream if using. [10]'
], 'enough for 4');

/* ---------- Irish ones and a few extras ---------- */

R('Irish fry', '🍳', 1, 25, 'egg:1, sausage:2, bacon:2 rasher, ?black_pudding:2 slice, ?tomato:1, ?mushroom:3, ?baked_beans:0.25 tin, ?bread:1 slice', [
  'Heat the oven to its lowest setting to keep things warm. Put the sausages in a big frying pan on medium-low heat for 12 minutes, turning them often. [12]',
  'Add the rashers, and the black pudding if using. Cook for 3 to 4 minutes each side. Move everything that is done to the oven. Check the sausages have no pink inside. [4]',
  'Fry halved tomatoes and mushrooms in the same pan if using, for about 4 minutes.',
  'Warm the beans and make toast if you are having them.',
  'Fry the eggs in a little oil until the whites are set, spooning hot oil over the tops. Plate it all up.'
]);
R('Colcannon', '🥔', 2, 35, 'potato:3, cabbage/kale:2 handful, butter:1 tbsp, milk:40 ml, ?spring_onion:2, ?bacon:2 rasher', [
  'Peel and chop the potatoes. Boil in salted water for 15 to 18 minutes until soft. [16]',
  'Shred the {1}. Boil or steam it for 4 to 5 minutes until tender, then drain it really well. [5]',
  'If using rashers, fry until cooked through and crisp, then chop.',
  'Warm the milk with most of the butter, and sliced spring onions if using.',
  'Drain the potatoes and mash with the hot milk. Stir in the {1}, and the bacon if using. Make a dip in the top for the rest of the butter.'
]);
R('Boxty', '🥞', 2, 40, 'potato:2, flour:50 g, milk:60 ml, butter:1 tbsp, ?egg:0.5, ?spring_onion:1, ?bacon:2 rasher', [
  'Peel the potatoes. Boil half of them for 15 minutes until soft, then mash. [15]',
  'Grate the raw half onto a clean tea towel and squeeze out as much water as you can.',
  'Mix the mash, grated potato, flour and some salt. Stir in the milk, and the egg if using, to make a thick batter.',
  'Melt some butter in a frying pan on medium-low. Spoon in the batter to make thick pancakes.',
  'Cook for 5 minutes each side, until deep golden and cooked through. Top with butter, spring onion or fried rashers. [5]'
]);
R('Irish stew', '🍲', 2, 130, 'lamb/beef:150 g, potato:3, carrot:1, onion:0.5, stock:0.5, ?celery/parsnip/leek:1, ?herbs:0.5 tsp', [
  'Cut the {0} into chunks if it isn\'t already. Brown it in a big pot with a little oil, then wash your hands and board.',
  'Chop the onion and carrots into big pieces, and any other veg. Add to the pot for 5 minutes. [5]',
  'Add the stock cube, herbs if using, and enough boiling water to cover. Put the lid on and simmer very gently for 1 hour. [60]',
  'Peel the potatoes, cut into big chunks and add them. Simmer for another 40 minutes. [40]',
  'It is ready when the meat falls apart and the potatoes are soft. Add salt and plenty of pepper.'
]);
R('Dublin coddle', '🥘', 2, 80, 'sausage:2, bacon:2 rasher, potato:3, onion:0.5, stock:0.5, ?carrot:1, ?bread:1 slice', [
  'Brown the sausages in a big pot for about 8 minutes. Add the chopped rashers for the last few minutes. [8]',
  'Slice the onion and add it for 3 minutes. Peel the potatoes and cut into thick slices. Chop the carrots if using.',
  'Layer it all in the pot. Add the stock cube and enough boiling water to come about halfway up.',
  'Put the lid on and simmer gently for 50 minutes, until the potatoes are soft and the sausages have no pink inside. [50]',
  'Add lots of pepper, and have bread with it if you like.'
]);
R('Leek and potato soup', '🥣', 1, 35, 'leek:1, potato:2, stock:0.5, butter:1 tbsp, ?cream:1 tbsp, ?bread:1 slice', [
  'Cut the leeks into rings and wash them well, because mud hides between the layers. Peel and chop the potatoes.',
  'Melt the butter in a pot and cook the leeks gently for 8 minutes. [8]',
  'Add the potatoes, the stock cube and enough boiling water to cover. Simmer for 18 minutes until soft. [18]',
  'Mash or blend. Stir in the cream if using, and add salt and pepper.'
]);
R('Halloumi wraps', '🌯', 1, 12, 'halloumi:80 g, wrap:1, pepper/tomato/cucumber/courgette:0.5, yogurt/mayo:1 tbsp, ?lettuce/spinach:1 handful, ?lemon:0.25', [
  'Slice the halloumi. Slice the {2}. If it is peppers or courgette, fry it in a little oil for 5 minutes first. [5]',
  'Fry the halloumi in a dry pan for 2 minutes each side until golden. [2]',
  'Spread the {3} on the wraps, then add the {2}, the halloumi and any leaves. Squeeze over lemon if using and roll up.'
]);
R('Crispy gnocchi traybake', '🥔', 1, 30, 'gnocchi:150 g, tomato/pepper/courgette:2, mozzarella/feta/halloumi:60 g, ?pesto:1 tbsp, ?herbs:0.5 tsp', [
  'Heat the oven to 200°C (180°C fan, 400°F).',
  'Chop the {1}. Toss with the gnocchi, oil, salt, and the herbs if using. There is no need to boil the gnocchi.',
  'Roast for 20 minutes, shaking the tray halfway. [20]',
  'Tear or cut up the {2}, scatter it on top and roast for 5 more minutes. Spoon over the pesto if using. [5]'
]);
R('Loaded frozen pizza', '🍕', 1, 18, 'pizza:0.5, pepper/mushroom/onion/tomato/spinach:1 handful, ?ham/chorizo/cooked_chicken/bacon:1 handful, ?cheese:30 g', [
  'Heat the oven to what the pizza box says.',
  'Slice the {1} thinly and scatter it over the frozen pizza. Add any meat, already cooked, and extra cheese if using.',
  'Bake for as long as the box says, plus 2 or 3 minutes for the toppings.',
  'Check the middle is bubbling hot before you slice it.'
]);
R('Ten minute naan pizza', '🫓', 1, 12, 'naan/wrap:1, tomato_puree:2 tbsp, mozzarella/cheese:50 g, ?pepper/mushroom/tomato/ham/chorizo:1 handful, ?herbs:0.5 tsp', [
  'Heat the oven to 200°C (180°C fan, 400°F), or turn on the grill.',
  'Spread the tomato purée on the {0}. If it is very thick, mix it with a splash of water first.',
  'Add the {2} and any toppings, sliced thin. Sprinkle on herbs if using.',
  'Cook for 6 to 8 minutes until the cheese bubbles and the edges are crisp. [7]'
]);
R('Chorizo and bean stew', '🥘', 1, 25, 'chorizo:60 g, butter_beans/chickpeas/kidney_beans:0.5 tin, tinned_tomatoes:0.5 tin, onion:0.5, ?garlic:1 clove, ?bread:1 slice, ?spinach/kale:1 handful', [
  'Slice the chorizo and fry it on medium until the red oil runs out, about 4 minutes. [4]',
  'Add the chopped onion, and garlic if using. Cook for 6 minutes in the chorizo oil. [6]',
  'Add the tomatoes and the drained {1}. Simmer for 12 minutes until thick. [12]',
  'Stir in any greens until they wilt. Have it with bread if you like.'
]);
R('Fish and chips', '🐟', 1, 35, 'white_fish:1 fillet, chips:150 g, peas:80 g, ?lemon:0.25, ?flour:1 tbsp, ?mayo:1 tbsp', [
  'Put the chips in the oven for as long as the packet says.',
  'Pat the fish dry. Season it and dust with flour if using, which makes it crisper.',
  'About 10 minutes before the chips are done, fry the fish in hot oil for 3 to 4 minutes each side. It is ready when it flakes easily all the way through. [4]',
  'Boil the peas for 3 minutes. [3]',
  'Serve with lemon and mayo if using.'
]);
R('Creamy chicken pasta', '🍗', 1, 25, 'pasta:100 g, chicken:120 g, soft_cheese/cream:3 tbsp, spinach/peas/mushroom/broccoli:1 handful, ?garlic:1 clove, ?cheese:20 g', [
  'Cut the chicken into bite-size pieces. Wash your hands, knife and board after.',
  'Cook the pasta in salted water for as long as the packet says. Save a cup of the water before draining.',
  'Fry the chicken in oil on medium-high for 8 to 10 minutes, turning, until golden with no pink inside. [9]',
  'Chop the {3} if it is in big bits, and the garlic if using. Add them and cook for 4 minutes. [4]',
  'Turn the heat down. Stir in the {2} and a splash of pasta water, then mix in the pasta and top with cheese if using.'
]);
R('Chicken fajita wraps', '🌯', 1, 25, 'chicken:120 g, wrap:2, pepper:1, onion:0.5, ?paprika/chilli_powder:1 tsp, ?cheese:30 g, ?avocado/yogurt:2 tbsp', [
  'Slice the chicken, pepper and onion into strips. Do the chicken last, then wash your hands, knife and board.',
  'Fry the chicken in hot oil for 6 minutes, with the {4} if using. [6]',
  'Add the pepper and onion and cook for 6 more minutes, until soft at the edges and the chicken has no pink inside. [6]',
  'Warm the wraps for 20 seconds in the microwave.',
  'Fill them, add the extras you have, and roll them up.'
]);
R('Chicken and veg stir fry', '🍜', 1, 20, 'chicken:120 g, soy_sauce:1.5 tbsp, pepper/carrot/broccoli/cabbage/mushroom/courgette/frozen_veg:2 handful, noodles/rice/cooked_rice:1 portion, ?garlic:1 clove, ?honey:1 tsp, ?spring_onion:1', [
  'Get the {3} going first, the way the packet says. Leftover rice only needs heating until it is steaming hot.',
  'Slice the veg thinly, then the chicken. Wash your hands, knife and board after.',
  'Fry the chicken in hot oil for 6 to 7 minutes until golden with no pink inside. [6]',
  'Add the {2}, and chopped garlic if using. Keep it all moving for 4 minutes. [4]',
  'Stir in the soy sauce, and honey if using, and have it with the {3}.'
]);

/* ---------- for the air fryer ---------- */

R('Air fryer chicken wings', '🍗', 1, 35, 'chicken:350 g, ?baking_powder:1 tsp, ?paprika:1 tsp, ?honey:1 tbsp, ?soy_sauce:1 tbsp, ?garlic:1 clove', [
  'Get wings or drumsticks for this one. Pat them really dry with kitchen paper, because dry skin goes crisp. Wash your hands after.',
  'Toss them in a little oil, salt and pepper, with the baking powder and paprika if using.',
  'Heat the air fryer to 200°C. Lay them in one layer and cook for 12 minutes. [12]',
  'Turn them over and cook for 12 more minutes, or longer for drumsticks, until crisp with no pink at the bone. [12]',
  'Warm the honey, soy sauce and chopped garlic together if using, then toss the hot wings through it.'
]);
R('Air fryer honey soy salmon', '🐟', 1, 20, 'salmon:1 fillet, soy_sauce:1 tbsp, honey:2 tsp, broccoli/pepper/courgette:1 handful, ?garlic:1 clove, ?rice/noodles:1 portion', [
  'Mix the soy sauce and honey, with chopped garlic if using. Brush it all over the salmon.',
  'Start the {5} if you are having it, the way the packet says.',
  'Cut the {3} small and toss it in a little oil. Put it in the air fryer at 190°C for 4 minutes. [4]',
  'Push the veg to the edges, put the salmon in the middle, skin side down, and cook for 8 minutes. It is done when it flakes easily. [8]',
  'Spoon over whatever sauce is left in the basket.'
]);
R('Air fryer loaded wedges', '🍟', 1, 35, 'potato:2, cheese:40 g, ?paprika:1 tsp, ?bacon/chorizo:40 g, ?spring_onion:1, ?yogurt/mayo:2 tbsp', [
  'Cut the potatoes into wedges, skin on. Rinse them, then dry them well in a clean tea towel.',
  'Toss in a little oil and salt, with the paprika if using.',
  'Cook in the air fryer at 200°C for 22 minutes, shaking every 7 minutes, until golden. [22]',
  'Scatter over the cheese, and the {3} cut up small if using. Cook for 4 more minutes until it is bubbling and any meat is cooked through. [4]',
  'Top with spring onion and a spoon of {5} if using.'
]);
R('Air fryer halloumi fries', '🧀', 0, 15, 'halloumi:120 g, flour:2 tbsp, ?paprika:1 tsp, ?honey:1 tsp, ?yogurt:2 tbsp', [
  'Cut the halloumi into chunky fingers and pat them dry.',
  'Mix the flour with the paprika if using. Roll the fingers in it, then brush or spray with a little oil.',
  'Cook in the air fryer at 200°C for 9 minutes, turning once, until golden all over. [9]',
  'Eat them hot, with honey drizzled over and yogurt for dipping if using.'
]);
R('Air fryer crispy chicken', '🍗', 1, 25, 'chicken:150 g, egg:1, bread:1 slice, flour:1 tbsp, ?paprika:1 tsp, ?mayo:1 tbsp, ?lettuce:1 handful', [
  'Put the chicken between two sheets of baking paper and bash it with a rolling pin until it is as thick as your finger.',
  'Crumble or grate the bread into crumbs. Mix in salt, pepper, and the paprika if using.',
  'Coat the chicken in flour, then beaten egg, then the crumbs. Press them on well. Wash your hands.',
  'Brush or spray with oil. Cook in the air fryer at 200°C for 12 minutes, turning halfway. [12]',
  'Cut into the thickest part to check there is no pink. Have it in a sandwich or with salad.'
]);
R('Air fryer cheese toastie', '🥪', 0, 10, 'bread:2 slice, cheese:50 g, butter/mayo:2 tsp, ?ham:1 slice, ?tomato:0.5, ?mustard:1 tsp', [
  'Spread the {2} on one side of each slice. That side goes on the outside.',
  'Fill with the cheese and anything else you are using. Pin it with a cocktail stick so the bread does not blow off.',
  'Cook in the air fryer at 190°C for 4 minutes. [4]',
  'Turn it over and cook for 3 more minutes until golden and melted. Take the stick out. [3]'
]);
R('Air fryer jacket potato', '🥔', 0, 50, 'potato:1, cheese/baked_beans/tuna:1 handful, ?butter:1 tsp, ?spring_onion:1', [
  'Stab the potato all over with a fork. Rub it with oil and salt.',
  'Cook in the air fryer at 200°C for 25 minutes. [25]',
  'Turn it over and cook for 20 more minutes, until a knife slides right in. Big ones need longer. [20]',
  'Split it open, fluff up the inside with butter if using, and pile on the {1}. Heat beans until bubbling first.'
]);
R('Air fryer garlic prawns', '🦐', 1, 15, 'prawns:120 g, garlic:2 clove, butter:1 tbsp, ?lemon:0.5, ?chilli_powder:0.25 tsp, ?bread:2 slice', [
  'Defrost the prawns in cold water for 10 minutes, then pat them dry. [10]',
  'Melt the butter. Stir in the chopped garlic, and chilli if using, then toss the prawns in it.',
  'Put them in a small dish that fits your air fryer. Cook at 200°C for 6 minutes, stirring once. Raw ones should be pink all the way through. [6]',
  'Squeeze over lemon and mop it up with bread if using.'
]);
R('Air fryer meatballs', '🧆', 1, 25, 'mince:125 g, onion:0.25, bread:0.5 slice, ?egg:0.5, ?herbs:1 tsp, ?wrap/pasta:1 portion, ?yogurt/tinned_tomatoes:3 tbsp', [
  'Grate the onion and crumble the bread. Mix them into the mince with salt, pepper, and the egg and herbs if using.',
  'Roll into balls the size of a walnut. Wash your hands after.',
  'Cook in the air fryer at 190°C for 11 minutes, shaking halfway. [11]',
  'Cut one open to check there is no pink left. Have them with the {5} and {6} if using.'
]);
R('Air fryer sausages and peppers', '🌭', 1, 25, 'sausage:2, pepper:1, onion:0.5, ?bread/wrap:2 slice, ?mustard:1 tsp', [
  'Cut the pepper and onion into chunks and toss them in a little oil and salt.',
  'Put the sausages in the air fryer with the veg around them. Cook at 180°C for 8 minutes. [8]',
  'Shake it, turn the sausages, and cook for 7 more minutes until browned with no pink in the middle. [7]',
  'Pile it into bread with mustard if using.'
]);
R('Air fryer crispy tofu', '⬜', 1, 30, 'tofu:140 g, soy_sauce:1.5 tbsp, flour:1 tbsp, broccoli/pepper/courgette:1 handful, ?honey:1 tsp, ?rice/noodles:1 portion', [
  'Press the tofu between kitchen paper for 5 minutes, then cut it into cubes. [5]',
  'Toss in 1 tablespoon of the soy sauce, then the flour, then a little oil.',
  'Cook in the air fryer at 200°C for 10 minutes, shaking halfway. [10]',
  'Add the {3}, cut small and tossed in oil. Cook for 6 more minutes. [6]',
  'Mix the rest of the soy sauce with the honey if using and pour it over. Have it with the {5} if you like.'
]);
R('Air fryer full breakfast', '🍳', 1, 25, 'sausage:2, bacon:2 rasher, egg:1, tomato/mushroom:1, ?bread:1 slice, ?baked_beans:0.5 tin', [
  'Put the sausages in the air fryer at 190°C for 8 minutes. [8]',
  'Turn them, then add the rashers and the {3}, cut in half. Cook for 6 more minutes. [6]',
  'Crack the egg into a small oiled ovenproof dish. Put it in with everything else for 5 minutes, or until it is set how you like it. [5]',
  'Check the sausages have no pink inside. Have it with toast and hot beans if using.'
]);
R('Air fryer cinnamon doughnut bites', '🍩', 1, 25, 'flour:120 g, yogurt:120 g, baking_powder:1.5 tsp, sugar:3 tbsp, butter:1 tbsp', [
  'Mix the flour, baking powder and 1 tablespoon of the sugar. Stir in the yogurt until it makes a soft dough.',
  'Tip it onto a floured counter and roll into balls the size of a walnut.',
  'Brush them with a little of the butter, melted. Cook in the air fryer at 180°C for 8 minutes until golden. [8]',
  'Brush with the rest of the butter and roll them in the rest of the sugar, with a pinch of cinnamon if you have it.'
], 'about 12 bites');

// How hard each one is, 1 to 4.
const HARD = ['Dead easy', 'Easy', 'Medium', 'Tricky'];
const TRICKY = new Set(['cottage-pie', 'toad-in-the-hole', 'tuna-fishcakes', 'spanish-omelette', 'mac-and-cheese', 'boxty', 'meatballs-in-tomato-sauce']);
for (const r of RECIPES) r.hard = r.effort + (TRICKY.has(r.id) ? 1 : 0);

if (typeof module !== 'undefined') module.exports = { HARD, FOODS, RECIPES, PLACES, AVOIDS };

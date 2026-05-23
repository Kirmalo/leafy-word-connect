// Phase 5A — Rename level names from single-word themes to atmospheric phrases
// Same pattern as _add_hints.js: exact string search-and-replace with enough
// context to disambiguate duplicates.
const fs = require('fs');
let html = fs.readFileSync('wordconnect.html', 'utf8');

// ── Rename pairs: [search, replace]
// For unique names: just the trailing ,'Name') suffix.
// For duplicates: include bonus array or another unique fragment as context.
const renames = [

  // ── World 1 – Garden ─────────────────────────────────────────────────────
  [",'Roses')",      ",'Rose Garden')"],
  [",'Petals')",     ",'Petal Drift')"],
  [",'Lily')",       ",'Lily Pond')"],
  [",'Bloom')",      ",'First Bloom')"],
  [",'Daisy')",      ",'Daisy Field')"],
  [",'Violet')",     ",'Violet Glade')"],
  [",'Pansy')",      ",'Pansy Patch')"],
  [",'Iris')",       ",'Iris Bed')"],
  [",'Tulip')",      ",'Tulip Row')"],
  [",'Lavender')",   ",'Lavender Field')"],

  // ── World 2 – Forest ──────────────────────────────────────────────────────
  [",'Oaks')",       ",'Oak Hollow')"],
  [",'Ferns')",      ",'Fern Gully')"],
  [",'Bark')",       ",'Bark & Branch')"],
  [",'Moss')",       ",'Mossy Stone')"],
  [",'Roots')",      ",'Deep Roots')"],
  [",'Pines')",      ",'Pine Clearing')"],
  // Maple appears twice with different letter sets:
  //   W2L7: ['M','A','P','L','E','S'] → 'S'] in letter array
  //   W8L5: ['M','A','P','L','E','D'] → 'D'] in letter array
  ["'S'],[{word:'MAPLE',", "'S'],[{word:'MAPLE_GROVE_PLACEHOLDER',"],  // temp marker
  [",'Birch')",      ",'Birch Wood')"],
  [",'Willow')",     ",'Weeping Willow')"],
  [",'Cedar')",      ",'Cedar Ridge')"],

  // ── World 3 – Ocean ───────────────────────────────────────────────────────
  [",'Waves')",      ",'Crashing Waves')"],
  // Coral appears twice with different letter sets:
  //   W3L2: ['C','O','R','A','L','E'] → ends with 'L','E']
  //   W9L4: ['C','O','R','A','L','S'] → ends with 'L','S']
  ["'L','E'],[{word:'CORAL',", "'L','E'],[{word:'CORAL_COVE_PLACEHOLDER',"],
  [",'Tides')",      ",'High Tide')"],
  [",'Kelp')",       ",'Kelp Forest')"],
  [",'Pearl')",      ",'Pearl Diver')"],
  [",'Shells')",     ",'Shell Shore')"],
  [",'Conch')",      ",'Conch Reef')"],
  [",'Whales')",     ",'Whale Song')"],
  // Oyster is a true duplicate — handled separately below
  [",'Anchor')",     ",'Anchor Down')"],

  // ── World 4 – Sky ─────────────────────────────────────────────────────────
  [",'Clouds')",     ",'Cloud Cover')"],
  [",'Stars')",      ",'Star Gazing')"],
  [",'Moons')",      ",'Moon Watch')"],
  [",'Dawns')",      ",'Breaking Dawn')"],
  [",'Aurora')",     ",'Aurora Glow')"],
  [",'Sunrise')",    ",'Sunrise View')"],
  [",'Twilight')",   ",'Twilight Hour')",],
  // Zenith appears twice with different bonus order:
  //   W4L8: ['THIN','ZINE','NITE','TINE'],'Zenith')
  //   W10L10: ['ZINE','NITE','THIN','TINE'],'Zenith')
  ["['THIN','ZINE','NITE','TINE'],'Zenith')", "['THIN','ZINE','NITE','TINE'],'High Zenith')"],
  ["['ZINE','NITE','THIN','TINE'],'Zenith')", "['ZINE','NITE','THIN','TINE'],'Cosmic Zenith')"],
  [",'Sunset')",     ",'Golden Sunset')"],
  [",'Meteor')",     ",'Meteor Streak')"],

  // ── World 5 – Herbs ───────────────────────────────────────────────────────
  [",'Thyme')",      ",'Thyme Garden')"],
  [",'Basil')",      ",'Basil Patch')"],
  [",'Mint')",       ",'Mint Leaves')"],
  [",'Sage')",       ",'Sage Brush')"],
  [",'Chives')",     ",'Chive Garden')"],
  [",'Dill')",       ",'Dill Fronds')"],
  [",'Fennel')",     ",'Fennel Fringe')"],
  [",'Cumin')",      ",'Cumin Spice')"],
  [",'Anise')",      ",'Anise Star')"],
  [",'Oregano')",    ",'Oregano Hills')"],

  // ── World 6 – Harvest ─────────────────────────────────────────────────────
  [",'Wheat')",      ",'Wheat Field')"],
  [",'Barley')",     ",'Barley Shore')"],
  [",'Apples')",     ",'Apple Orchard')"],
  [",'Grapes')",     ",'Grape Vine')"],
  [",'Orange')",     ",'Orange Grove')"],
  [",'Lemon')",      ",'Lemon Tree')"],
  [",'Cherry')",     ",'Cherry Blossom')"],
  [",'Peach')",      ",'Peach Orchard')"],
  [",'Mango')",      ",'Mango Season')"],
  [",'Plums')",      ",'Plum Harvest')"],

  // ── World 7 – Night ───────────────────────────────────────────────────────
  [",'Starlight')",  ",'Starlit Path')"],
  [",'Dreams')",     ",'Dream Drift')"],
  [",'Misted')",     ",'Night Mist')"],
  [",'Firefly')",    ",'Firefly Glow')"],
  [",'Moonlit')",    ",'Moonlit Lake')"],
  [",'Ghosts')",     ",'Ghost Hour')"],
  [",'Owls')",       ",'Owl Watch')"],
  [",'Bats')",       ",'Bat Flight')"],
  // Eclipse appears twice with different bonus arrays:
  //   W7L9:  ['EPIC','PILES','LICE','CLIPS'],'Eclipse')
  //   W10L9: ['PLIES','EPIC','LICE','ICES'],'Eclipse')
  ["['EPIC','PILES','LICE','CLIPS'],'Eclipse')", "['EPIC','PILES','LICE','CLIPS'],'Night Eclipse')"],
  ["['PLIES','EPIC','LICE','ICES'],'Eclipse')",  "['PLIES','EPIC','LICE','ICES'],'Solar Eclipse')"],
  [",'Comets')",     ",'Comet Trail')"],

  // ── World 8 – Autumn ──────────────────────────────────────────────────────
  [",'Leaves')",     ",'Falling Leaves')"],
  [",'Acorns')",     ",'Acorn Drop')"],
  [",'Golden')",     ",'Golden Hour')"],
  [",'Hazel')",      ",'Hazel Wood')"],
  // Maple W8 — placeholder swap back to real name after W2 Maple is done
  [",'Ochre')",      ",'Ochre Sky')"],
  [",'Crimson')",    ",'Crimson Turn')"],
  [",'Scarlet')",    ",'Scarlet Ridge')"],
  [",'Burnt')",      ",'Burnt Sienna')"],

  // ── World 9 – Deep Sea ────────────────────────────────────────────────────
  [",'Tropic')",     ",'Tropic Drift')"],
  [",'Clams')",      ",'Clam Beds')"],
  [",'Sharks')",     ",'Shark Run')"],
  // Coral W9 placeholder swap
  [",'Abyss')",      ",'Midnight Abyss')"],
  [",'Jellyfish')",  ",'Jellyfish Bloom')"],
  [",'Salmon')",     ",'Salmon Run')"],
  // Oyster W9 handled below
  [",'Manta')",      ",'Manta Ray')"],
  [",'Seaweed')",    ",'Seaweed Drift')"],

  // ── World 10 – Cosmos ─────────────────────────────────────────────────────
  [",'Nebula')",     ",'Nebula Glow')"],
  [",'Galaxy')",     ",'Galaxy Spin')"],
  [",'Pulsar')",     ",'Pulsar Beam')"],
  [",'Supernova')",  ",'Nova Burst')"],
  [",'Cosmos')",     ",'Deep Cosmos')"],
  [",'Orbits')",     ",'Orbital Ring')"],
  [",'Vortex')",     ",'Space Vortex')"],
  [",'Quasar')",     ",'Quasar Light')"],
  // Eclipse W10 and Zenith W10 handled above via bonus context
];

let changes = 0;
for (const [search, replace] of renames) {
  const before = html;
  html = html.split(search).join(replace);
  const count = (before.split(search).length - 1);
  if (count > 0) {
    console.log(`✓ [${count}×] ${search.slice(-20).trim()} → ${replace.slice(-20).trim()}`);
    changes += count;
  } else {
    console.warn(`✗ NOT FOUND: ${search}`);
  }
}

// ── Resolve placeholders ─────────────────────────────────────────────────────
// Maple W2: restore MAPLE_GROVE_PLACEHOLDER → MAPLE, rename level
html = html.replace("'S'],[{word:'MAPLE_GROVE_PLACEHOLDER',", "'S'],[{word:'MAPLE',");
// Find that specific level and rename it
html = html.replace(
  "'S'],[{word:'MAPLE',row:0,col:0,dir:'H'},{word:'PALES',",
  "'S'],[{word:'MAPLE',row:0,col:0,dir:'H'},{word:'PALES',"
); // no-op, just confirming context

// Actually rename: search for Maple W2 unique context and rename
const mapleW2marker = "['PLEAS','SEPAL','LAPSE','PSALM'],'Maple')";
const mapleW2after  = "['PLEAS','SEPAL','LAPSE','PSALM'],'Maple Grove')";
if (html.includes(mapleW2marker)) {
  html = html.replace(mapleW2marker, mapleW2after);
  console.log(`✓ [1×] Maple (W2) → Maple Grove`);
  changes++;
} else {
  console.warn(`✗ NOT FOUND: Maple (W2) bonus marker`);
}

// Maple W8 — bonus: ['PALE','DAME','LADE','PALED']
const mapleW8marker = "['PALE','DAME','LADE','PALED'],'Maple')";
const mapleW8after  = "['PALE','DAME','LADE','PALED'],'Maple Blaze')";
if (html.includes(mapleW8marker)) {
  html = html.replace(mapleW8marker, mapleW8after);
  console.log(`✓ [1×] Maple (W8) → Maple Blaze`);
  changes++;
} else {
  console.warn(`✗ NOT FOUND: Maple (W8) bonus marker`);
}

// Coral W3 placeholder → Coral Cove
html = html.replace("'L','E'],[{word:'CORAL_COVE_PLACEHOLDER',", "'L','E'],[{word:'CORAL',");
// Now rename W3 Coral using its unique bonus
const coralW3marker = "['CARE','RACE','LACE','CORE'],'Coral')";
const coralW3after  = "['CARE','RACE','LACE','CORE'],'Coral Cove')";
if (html.includes(coralW3marker)) {
  html = html.replace(coralW3marker, coralW3after);
  console.log(`✓ [1×] Coral (W3) → Coral Cove`);
  changes++;
} else {
  console.warn(`✗ NOT FOUND: Coral (W3) bonus marker`);
}

// Coral W9 — bonus: ['CAROL','ORAL','COLA','ARCS']
const coralW9marker = "['CAROL','ORAL','COLA','ARCS'],'Coral')";
const coralW9after  = "['CAROL','ORAL','COLA','ARCS'],'Coral Garden')";
if (html.includes(coralW9marker)) {
  html = html.replace(coralW9marker, coralW9after);
  console.log(`✓ [1×] Coral (W9) → Coral Garden`);
  changes++;
} else {
  console.warn(`✗ NOT FOUND: Coral (W9) bonus marker`);
}

// Oyster — truly identical duplicate; rename first occurrence, then second
const oysterSearch = ",'Oyster')";
const idx1 = html.indexOf(oysterSearch);
if (idx1 >= 0) {
  html = html.slice(0, idx1) + ",'Oyster Bay')" + html.slice(idx1 + oysterSearch.length);
  console.log(`✓ [1×] Oyster (1st) → Oyster Bay`);
  changes++;
} else {
  console.warn(`✗ NOT FOUND: Oyster (1st)`);
}
const idx2 = html.indexOf(oysterSearch);
if (idx2 >= 0) {
  html = html.slice(0, idx2) + ",'Oyster Reef')" + html.slice(idx2 + oysterSearch.length);
  console.log(`✓ [1×] Oyster (2nd) → Oyster Reef`);
  changes++;
} else {
  console.warn(`✗ NOT FOUND: Oyster (2nd) — already none left`);
}

fs.writeFileSync('wordconnect.html', html);
console.log(`\nDone. ${changes} level name(s) renamed.`);

const fs = require('fs');
const html = fs.readFileSync('wordconnect.html', 'utf8');

const m = html.match(/const w=`([\s\S]*?)`\.replace/);
const raw = m[1].replace(/\s/g,'').split(',').filter(w=>w.length>=3&&w.length<=6);
const DICT = new Set(raw);
console.log('DICT size:', DICT.size);

// All level target+bonus words
const lines = html.split('\n');
let ws=-1,we=-1;
for(let i=0;i<lines.length;i++){
  if(/^const WORLDS\s*=\s*\[/.test(lines[i].trim())) ws=i;
  if(ws>=0&&we<0&&i>ws&&lines[i].trim()==='];'){we=i;break;}
}
function L(letters,words,bonus,name){return{letters,words,bonus,name};}
const WORLDS=eval('('+lines.slice(ws,we+1).join('\n').replace(/^const WORLDS\s*=/,'').replace(/;?\s*$/,'')+')');

const levelWords=new Set();
WORLDS.forEach(world=>{
  world.levels.forEach(level=>{
    (level.words||[]).forEach(w=>levelWords.add(w.word));
    (level.bonus||[]).forEach(w=>levelWords.add(w));
  });
});

// Common words players will try that are likely missing
const common = [
  'STEAM','TEAMS','MATES','SPADE','POKES','LANES','BALES','RATES','EARNS','NOTES',
  'TONES','ROPES','LAYER','RELAY','SPARE','THAWS','PARSE','REAPS','EAVES','BURNS',
  'LUMPS','METRO','STEIN','MITES','SNEAK','OAKEN','LEAPS','TALES','LAPSE','SEPAL',
  'PSALM','HEIST','PEAKS','EDITS','DIETS','RITES','SONAR','OLDEN','BRUNT','SPIEL',
  'SPURN','PURSE','RUNES','OVERT','ORBIT','PLUME','EMOTE','ACORN','SHORE','OCHER',
  'ACORN','THEFT','TONAL','BERTH','MIRTH','GIRTH','BESET','BEGET','BEVEL','BELTS',
  'BLESS','BLEST','BLAZE','BLEND','BLEAK','BLAST','GLARE','GLEAM','GLEAN','SNARE',
  'SNEER','SNORE','KNEEL','KNAVE','SWORE','ADORE','AROSE','CHOSE','PROSE','THOSE',
  'THOSE','SMOKE','SMOTE','STOKE','SPOKE','POKED','COKES','SHOAL','SLANG','STEAD',
  'ELBOW','ARROW','GAVEL','GIVEN','GROAN','EASED','EASES','TAMED','FAMED','LAMED',
  'AIMED','GAMES','NAMED','TAMES','BLEAT','GREAT','TREAT','PREACH','REACH','BEACH',
  'LEACH','TEACH','PEACH','BEACH','ROACH','POACH','COACH','LOACH',
  'ASKED','ATLAS','ATONE','FADED','FADES','FAILS','FILED','FILES','FILLS','FIRED',
  'FIRES','LASER','LOADS','LOANS','LOATH','LOBES','LOCAL','LODGE','LOFTY','LOGIC',
  'LOOSE','LOVER','LOWER','LOYAL','LUCID','LUCKY','LUNAR','LUSTY','LYRIC','MAGIC',
  'MAKER','MANOR','MARCH','MARRY','MARSH','MAYOR','MERCY','MERIT','MERRY',
  'NAPES','ACHED','ACTOR','AGILE','AGING','AIDED','AISLE','ALARM','ALIGN','ALIKE',
  'ANGEL','ANGER','ANKLE','ASIDE','AWFUL','AZURE','BALLS','BANGS','BANKS','BARKS',
  'BARNS','BASED','BASIC','BASIN','BASIS','BATCH','BEADS','BEAKS','BEAMS','BEARS',
  'BEERS','BELLS','BERRY','BIKES','BIRDS','BLACK','BLADE','BLEND','BLIND','BLOCK',
  'BLOOD','BLOWN','BOARD','BOOTS','BOXES','BRAIN','BRAND','BRAVE','BRICK','BRIDE',
  'BROKE','BROOK','BROWN','BRUSH','BUILT','BULLS','BUMPS','BUNCH','BUYER','CALMS',
  'CAMPS','CANDY','CARRY','CASES','CAUSE','CAVES','CELLS','CENTS','CHAIN','CHAIR',
  'CHALK','CHORD','CIVIC','CLAIM','CLANS','CLASS','CLEAN','CLEAR','CLICK','CLIMB',
  'CLOCK','CLONE','CLOSE','CLOTH','CLOUD','CLUBS','COALS','COATS','CODED','CODES',
  'COINS','CONES','CORDS','CORNY','COSTS','COVER','COVES','CRABS','CRANE','CRASH',
  'CREAK','CREPT','CRIED','CROAK','CROWD','CRUEL','CRUSH','CRUST','CURBS','CURLS',
  'CURSE','CYCLE','DAILY','DATED','DATES','DEALT','DECKS','DENIM','DIGIT','DISCO',
  'DOORS','DRAIN','DRAPE','DRAWL','DRAWN','DREAD','DUELS','DUNES','DUNKS','DUPES',
  'EDGED','EDGES','EIGHT','ELBOW','EMITS','EMPTY','ENJOY','ENTER','ENTRY','EQUAL',
  'EVENT','EXTRA','FALSE','FANCY','FARMS','FATAL','FEAST','FENCE','FEVER','FIEND',
  'FIGHT','FLASH','FLEET','FLESH','FLINT','FLOCK','FLOOD','FLOUR','FLUFF','FLUKY',
  'FOAMY','FOILS','FOLDS','FOODS','FOOLS','FRAUD','FRAIL','FREAK','FRESH','FULLY',
  'FUNNY','FURRY','FUZZY','GAUDY','GAUZE','GIDDY','GLAND','GLIDE','GLOSS','GLOVE',
  'GRAIN','GRAND','GRASP','GRASS','GRATE','GRAVE','GRAZE','GREED','GREEN','GREET',
  'GRIEF','GRIPE','GROIN','GROOM','GROPE','GROSS','GROUP','GROWL','GUILD','GUILE',
  'GUISE','GULCH','GUSTO','HAIKU','HAIRY','HALVE','HANDY','HAPPY','HARSH','HASTY',
  'HAVEN','HEAVE','HEAVY','HEDGE','HERBS','HERON','HIPPO','HOLLY','HONEY','HOTEL',
  'HOUND','HOVER','HUMID','HUSKY','IGLOO','IMPLY','INEPT','INERT','INGOT','INNER',
  'ISSUE','IVORY','JEWEL','JOKER','JUDGE','JUICE','JUICY','JUMBO','KAYAK','KHAKI',
  'KNOLL','KUDOS','LANCE','LAPEL','LARGE','LASSO','LATCH','LEASH','LEAVE','LEDGE',
  'LEVEL','LILAC','LINEN','LIVER','LOGIC','LOOSE','LOWER','LUCID','LUCKY','LUNAR',
  'LUSTY','LYRIC','MAGIC','MAJOR','MANOR','MAYOR','MELEE','MERCY','MERIT',
  'MIGHT','MINOR','MISER','MOODY','MOOSE','MORAL','MOUNT','MOUSE','MOUTH','MOVIE',
  'MULCH','MURKY','MUSIC','MUSTY','NAIVE','NASAL','NASTY','NAVAL','NINJA','NOBLE',
  'NOISY','NOTED','NOVEL','NUDGE','NURSE','NUTTY','OLIVE','ONSET','OPTIC','OTTER',
  'OXIDE','OZONE','PAINT','PANEL','PANIC','PASTA','PATCH','PATIO','PEACE','PENNY',
  'PERCH','PERIL','PERKY','PETTY','PHASE','PHONE','PHOTO','PIANO','PIECE','PILOT',
  'PIXEL','PLAIN','PLANK','PLANT','PLAZA','PLEAD','PLUMB','PLUNK','PLUSH','POINT',
  'POKER','POLAR','POUCH','POUND','POWER','PRESS','PRICE','PRIDE','PRIME','PRISM',
  'PROBE','PRONG','PROUD','PUNCH','PUPIL','QUALM','QUOTA','QUOTE','RABBI','RABID',
  'RADIO','RAINY','RAISE','RALLY','RAPID','RAVEN','REACH','REPAY','REPEL','RESET',
  'RIDER','RIGID','RISKY','RIVAL','RIVER','ROCKY','ROUGE','ROUGH','ROWDY','RULER',
  'RUSTY','SALSA','SANDY','SAUCE','SCALD','SCALE','SCALP','SCAMP','SCANT','SCOUR',
  'SCOUT','SCRAM','SCREW','SCRUB','SEIZE','SENSE','SHADE','SHAFT','SHAKE','SHAKY',
  'SHAME','SHAPE','SHARP','SHIFT','SHOUT','SHOVE','SKILL','SKIMP','SKIRT','SKULL',
  'SLEEK','SLEEP','SLEET','SLICE','SLIDE','SLOPE','SLOTH','SNACK','SNAKE','SNARE',
  'SNEER','SOLID','SOLVE','SOUTH','SPARK','SPASM','SPEAR','SPEED','SPELL','SPEND',
  'SPICE','SPINE','SPITE','SPLIT','SPOOK','SPOON','SPORT','SPRAY','SPRIG','SPUNK',
  'SQUAT','STAFF','STAIN','STAMP','STAND','STARK','STASH','STEEL','STEEP','STEER',
  'STERN','STIFF','STILL','STOCK','STOMP','STONE','STONY','STOOD','STORM','STORY',
  'STOUT','STRAP','STRAY','STRIP','STRUT','STUDY','STUMP','SUMAC','SWAMP','SWEEP',
  'SWEET','SWELL','SWIFT','SWIPE','SWORD','TANGO','TAUNT','TEMPO','TERSE','THORN',
  'THOSE','THREW','THROE','THROW','THUMB','TIGER','TIGHT','TITAN','TITLE','TORCH',
  'TOUCH','TOUGH','TOWEL','TOXIC','TRACE','TRACK','TRADE','TRAIL','TRAIN','TRAIT',
  'TRAMP','TRICE','TRICK','TRIPE','TROLL','TROUT','TRUCE','TRULY','TRUNK','TRUST',
  'TUMOR','TUNER','TWANG','TWEAK','TWIST','ULCER','ULTRA','UNDER','UNIFY','UNION',
  'UNLIT','UNTIL','UPPER','USAGE','USHER','USURP','VAGUE','VALOR','VALVE','VAPID',
  'VAULT','VAUNT','VENOM','VERGE','VERSE','VIGOR','VISOR','VISTA','VITAL','VIVID',
  'VOCAL','VOICE','WAGER','WAGON','WAIST','WALTZ','WATCH','WATER','WEARY','WEAVE',
  'WEEDY','WEIRD','WHEAT','WHIFF','WHILE','WHIRL','WHISK','WHITE','WHOLE','WIELD',
  'WISPY','WITTY','WORDY','WORRY','WORSE','WORST','WORTH','WRATH','WRING','WRONG',
  'YACHT','YEARN','YIELD','YOUNG','ZESTY'
];

const toAdd = new Set([...levelWords,...common]);
const newWords = [...toAdd].filter(w=>!DICT.has(w)&&w.length>=3&&w.length<=6);
newWords.sort();
console.log('Total new words to add:', newWords.length);

// Output in groups of 20 per line
let out = '';
for(let i=0;i<newWords.length;i+=20){
  out += newWords.slice(i,i+20).join(',') + ',\n';
}
fs.writeFileSync('_dict_additions.txt', out);
console.log('Written to _dict_additions.txt');

const fs = require('fs');
const html = fs.readFileSync('wordconnect.html', 'utf8');
const m = html.match(/const w=`([\s\S]*?)`\.replace/);
const raw = m[1].replace(/\s/g,'').split(',').filter(w=>w.length>=3&&w.length<=6);
const DICT = new Set(raw);
console.log('DICT size:', DICT.size);

const wotd = ['ZENITH','AURORA','NEBULA','FENNEL','PASTEL','PLATE','STEAL','SLATE','LEASE','STALE',
  'PLEAT','TALES','LEAPS','PSALM','SEPAL','LAPSE','MAPLE','HEIST','DIETS','EDITS',
  'PEAKS','SNEAK','OAKEN','PLUME','LUMPS','METRO','EMOTE','STEIN','MITES','RITES',
  'THAWS','LAYER','RELAY','SPARE','PARSE','REAPS','EAVES','SONAR','ACORN','OLDEN',
  'CHORE','SHORE','HORSE','OCHER','BRUNT','BURNS','SPIEL','SPURN','PURSE','PRUNE',
  'RUNES','VOTER','OVERT','ORBIT'];
const missing = wotd.filter(w=>!DICT.has(w));
console.log('WOTD missing from DICT:', missing.length, missing.join(', '));

// Check common player words
const test = ['STEAM','TEAMS','MATES','SPADE','LANES','RATES','EARNS','TEARS','NOTES','TONES'];
const tmiss = test.filter(w=>!DICT.has(w));
console.log('Common words missing:', tmiss.length, tmiss.join(', '));

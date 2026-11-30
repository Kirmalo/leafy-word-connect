const fs = require('fs');
const path = require('path');

fs.mkdirSync(path.join(__dirname, '..', 'www'), { recursive: true });
// --release switches the game to the real AdMob ad units (see AD_RELEASE in wordconnect.html)
const release = process.argv.includes('--release');
let html = fs.readFileSync(path.join(__dirname, '..', 'wordconnect.html'), 'utf8');
if (release) {
  const flag = 'const AD_RELEASE=false;';
  if (!html.includes(flag)) { console.error('AD_RELEASE flag not found in wordconnect.html'); process.exit(1); }
  html = html.replace(flag, 'const AD_RELEASE=true;');
}
fs.writeFileSync(path.join(__dirname, '..', 'www', 'index.html'), html);
console.log('Built www/index.html' + (release ? ' (release: real ad units)' : ' (debug: test ad units)'));

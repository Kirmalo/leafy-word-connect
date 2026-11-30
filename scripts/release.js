// Build a signed release bundle (AAB) for Google Play.
//   Needs: KEYSTORE_PATH, KEYSTORE_PASS, KEY_ALIAS, KEY_PASS in the environment (see PLAY_STORE_PREP.md)
//   Uses JDK 21 (Capacitor 8 / AGP 8.13). JAVA_HOME wins; otherwise common install folders are tried.
// Usage: npm run release            → android/app/build/outputs/bundle/release/app-release.aab
//        npm run release -- --apk   → also builds app-release.apk for sideload testing
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const missing = ['KEYSTORE_PATH', 'KEYSTORE_PASS', 'KEY_ALIAS', 'KEY_PASS'].filter(k => !process.env[k]);
if (missing.length) {
  console.error('Missing environment variables: ' + missing.join(', ') + '\nSee PLAY_STORE_PREP.md, Step 3.');
  process.exit(1);
}
if (!fs.existsSync(process.env.KEYSTORE_PATH)) {
  console.error('KEYSTORE_PATH does not exist: ' + process.env.KEYSTORE_PATH);
  process.exit(1);
}

// Release must use the real AdMob app ID (debug keeps Google's test app; see android/app/build.gradle)
const gradle = fs.readFileSync(path.join(root, 'android/app/build.gradle'), 'utf8');
if (!/release \{[^}]*admobAppId: "ca-app-pub-(?!3940256099942544)/.test(gradle)) {
  console.error('Release build is not set to the real AdMob app ID (android/app/build.gradle).');
  process.exit(1);
}

const env = { ...process.env };
if (!env.JAVA_HOME) {
  const pf = process.env.ProgramFiles || 'C:\Program Files';
  const candidates = ['Eclipse Adoptium', 'Microsoft', 'Java', 'Zulu']
    .map(d => path.join(pf, d))
    .filter(fs.existsSync)
    .flatMap(d => fs.readdirSync(d).filter(n => /^jdk-?21/.test(n)).map(n => path.join(d, n)));
  if (candidates.length) env.JAVA_HOME = candidates[0];
}
console.log('JAVA_HOME = ' + (env.JAVA_HOME || '(not set — using java on PATH)'));

const run = (cmd, cwd = root) => execSync(cmd, { cwd, env, stdio: 'inherit' });
run('node scripts/build.js --release');
run('npx cap sync android');
const gradlew = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
const tasks = process.argv.includes('--apk') ? 'bundleRelease assembleRelease' : 'bundleRelease';
run(`${gradlew} ${tasks}`, path.join(root, 'android'));
console.log('\n✅ Release bundle: android/app/build/outputs/bundle/release/app-release.aab');

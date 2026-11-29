// Regenerate every app icon + splash from the SVGs in assets/source/.
// Usage: npm run icons   (then npm run sync)
// 1. SVG → assets/*.png (sources for @capacitor/assets) + Play Store 512px icon
// 2. @capacitor/assets writes all Android densities
// 3. Fix-ups: adaptive icon XML without the generator's extra inset (our art already sits in the
//    66% safe zone), and legacy (pre-Android 8) icons cropped to match the adaptive look.
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const root = path.join(__dirname, '..');
process.chdir(root);

(async () => {
  const fg = await sharp('assets/source/icon-foreground.svg').png().toBuffer();
  const bg = await sharp('assets/source/icon-background.svg').png().toBuffer();
  await sharp(fg).toFile('assets/icon-foreground.png');
  await sharp(bg).toFile('assets/icon-background.png');
  await sharp(bg).composite([{ input: fg }]).png().toFile('assets/icon-only.png');
  await sharp('assets/icon-only.png').resize(512, 512).png().toFile('assets/play-store-icon-512.png');
  const splashBg = await sharp('assets/source/splash-background.svg').png().toBuffer();
  const splashFg = await sharp('assets/icon-foreground.png').resize(1100, 1100).png().toBuffer();
  for (const f of ['assets/splash.png', 'assets/splash-dark.png'])
    await sharp(splashBg).composite([{ input: splashFg, gravity: 'center' }]).png().toFile(f);

  // The generator also reformats AndroidManifest.xml; keep ours untouched.
  const manifestPath = 'android/app/src/main/AndroidManifest.xml';
  const manifest = fs.readFileSync(manifestPath);
  execSync("npx capacitor-assets generate --android --iconBackgroundColor #0e2a14 --iconBackgroundColorDark #0e2a14 " +
           "--splashBackgroundColor #060d18 --splashBackgroundColorDark #060d18", { stdio: 'inherit' });
  fs.writeFileSync(manifestPath, manifest);

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <!-- Artwork is drawn on the full 108dp layer with content inside the 66% safe zone: no inset -->
    <background android:drawable="@mipmap/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
    <monochrome android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;
  for (const f of ['ic_launcher', 'ic_launcher_round'])
    fs.writeFileSync(`android/app/src/main/res/mipmap-anydpi-v26/${f}.xml`, xml);

  // Legacy icons: central 2/3 of the full icon, rounded square + circle
  const src = await sharp('assets/icon-only.png').extract({ left: 170, top: 170, width: 684, height: 684 }).png().toBuffer();
  const sizes = { ldpi: 36, mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
  for (const [d, px] of Object.entries(sizes)) {
    const dir = `android/app/src/main/res/mipmap-${d}/`;
    if (!fs.existsSync(dir)) continue;
    const sq = Buffer.from(`<svg width="${px}" height="${px}"><rect width="${px}" height="${px}" rx="${Math.round(px * 0.08)}" fill="#fff"/></svg>`);
    const ci = Buffer.from(`<svg width="${px}" height="${px}"><circle cx="${px / 2}" cy="${px / 2}" r="${px / 2}" fill="#fff"/></svg>`);
    const base = await sharp(src).resize(px, px).png().toBuffer();
    await sharp(base).composite([{ input: sq, blend: 'dest-in' }]).png().toFile(dir + 'ic_launcher.png');
    await sharp(base).composite([{ input: ci, blend: 'dest-in' }]).png().toFile(dir + 'ic_launcher_round.png');
  }
  console.log('✅ Icons and splash regenerated. Play Store icon: assets/play-store-icon-512.png');
})();

// Status-bar notification icon (white silhouette, vein cut out) for daily reminders
(async () => {
  const sizes = { mdpi: 24, hdpi: 36, xhdpi: 48, xxhdpi: 72, xxxhdpi: 96 };
  const svg = fs.readFileSync(path.join(root, 'assets/source/notification-icon.svg'), 'utf8');
  for (const [d, px] of Object.entries(sizes)) {
    const dir = path.join(root, `android/app/src/main/res/drawable-${d}`);
    fs.mkdirSync(dir, { recursive: true });
    const raw = await sharp(Buffer.from(svg)).resize(px, px).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    // keep only white pixels opaque (the black vein becomes transparent)
    const { data, info } = raw;
    for (let i = 0; i < data.length; i += 4) {
      const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
      data[i] = data[i + 1] = data[i + 2] = 255;
      data[i + 3] = Math.round(data[i + 3] * (lum / 255));
    }
    await sharp(data, { raw: info }).png().toFile(path.join(dir, 'ic_stat_leaf.png'));
  }
  console.log('✅ Notification icon: drawable-*/ic_stat_leaf.png');
})();

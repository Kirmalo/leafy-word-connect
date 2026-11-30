# Play Store Release Checklist — Leafy Word Connect

## Step 1 — AdMob: Get Real Ad Unit IDs

1. Go to [https://apps.admob.com](https://apps.admob.com)
2. **Apps → Add App** → Android → "Leafy Word Connect"
3. Copy the **App ID** (format: `ca-app-pub-XXXXXXXXXXXXXXXX~NNNNNNNNNN`)
4. **Create ad units** (three needed):
   - **Banner** → type: Banner → copy ID
   - **Interstitial** → type: Interstitial → copy ID
   - **Rewarded** → type: Rewarded → copy ID

### Replace test IDs in three places:

**`android/app/src/main/AndroidManifest.xml`** — the `com.google.android.gms.ads.APPLICATION_ID` meta-data value (this is the one the Android SDK actually reads).


**`wordconnect.html`** — find `const AD_UNITS = {` and replace:
```javascript
const AD_UNITS = {
  banner:       'ca-app-pub-XXXXXXXXXXXXXXXX/NNNNNNNNNN',  // ← your banner unit ID
  interstitial: 'ca-app-pub-XXXXXXXXXXXXXXXX/NNNNNNNNNN',  // ← your interstitial unit ID
  rewarded:     'ca-app-pub-XXXXXXXXXXXXXXXX/NNNNNNNNNN',  // ← your rewarded unit ID
};
```

**`capacitor.config.json`** — replace app ID:
```json
"AdMob": {
  "appIdAndroid": "ca-app-pub-XXXXXXXXXXXXXXXX~NNNNNNNNNN"
}
```

---

## Step 2 — Generate a Release Keystore (one time only)

Run this once from any terminal. **Save the keystore file and passwords somewhere safe — losing them means you can never update your app.**

```bash
keytool -genkey -v \
  -keystore leafy-release.jks \
  -alias leafy-key \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

You'll be prompted for:
- Keystore password (make it strong, save it)
- Your name, organization, city, country
- Key password (can be same as keystore password)

**Store `leafy-release.jks` outside this repo** — never commit it to git.

---

## Step 3 — Build the Signed Release Bundle

Needs **JDK 21** (Capacitor 8). The script finds an installed JDK 21 if `JAVA_HOME` isn't set.

```powershell
$env:KEYSTORE_PATH = "C:path	oleafy-release.jks"
$env:KEYSTORE_PASS = "your-keystore-password"
$env:KEY_ALIAS     = "leafy-key"
$env:KEY_PASS      = "your-key-password"
npm run release
```

Output: `android/app/build/outputs/bundle/release/app-release.aab` (upload this to Play).
Add `-- --apk` to also build `app-release.apk` for installing on your own phone.
The script warns if test ad IDs are still in place.

---

## Step 4 — Play Store Listing

Go to [https://play.google.com/console](https://play.google.com/console) → Create App

### Required assets:
| Asset | Size | Notes |
|-------|------|-------|
| App icon | 512×512 px PNG | Ready: `assets/play-store-icon-512.png` (regenerate with `npm run icons`) |
| Feature graphic | 1024×500 px PNG/JPG | Shown at top of listing |
| Phone screenshots | Min 2, max 8 | Min 1080×1920, max 3840×2160 |
| Short description | Max 80 chars | |
| Full description | Max 4000 chars | |

### Suggested short description:
> Relax and find hidden words in beautiful themed puzzles. 10 worlds, daily challenges, and more.

### Suggested full description:
```
Leafy Word Connect is a relaxing word puzzle game set across 10 beautifully themed worlds — from blooming gardens to the deep cosmos.

🌸 100+ handcrafted levels across Garden, Forest, Ocean, Sky, Herbs, Harvest, Night, Autumn, Deep Sea, and Cosmos worlds
📖 Word of the Day — a new featured word every day with progressive hints
⚡ Blitz Mode — race the clock to find as many words as possible
🧘 Zen Mode — no time pressure, just pure word finding
🌿 Garden Builder — grow a custom garden with coins you earn
🏆 40+ achievements to collect
📚 Encyclopedia — discover meanings of every word you find
🌟 Daily puzzles with streak bonuses

Find words by connecting letters on the wheel. Discover bonus words beyond the puzzle for extra coins. Use hints when you're stuck.

New levels and seasonal events added regularly!
```

### Privacy Policy URL:
Already live (GitHub Pages serves this repo from `master`):
`https://christopherpettus.com/leafy-word-connect/privacy-policy.html` — the in-app Settings link uses this URL.

---

## Step 5 — Content Rating

In Play Console → Content Rating → fill out questionnaire:
- Violence: None
- Sexual content: None
- Language: None
- Controlled substances: None
- Gambling: No
→ Expected rating: **Everyone (E)**

---

## Step 6 — Final Pre-Launch Checks

- [ ] Real AdMob IDs in `wordconnect.html` (`AD_UNITS`), `AndroidManifest.xml` and `capacitor.config.json`
- [ ] `npm run build && npm run sync` run after ID swap
- [ ] Release AAB built with keystore signing
- [x] Privacy policy hosted and URL confirmed live
- [ ] All Play Console fields filled (description, screenshots, content rating)
- [ ] Review `versionCode` in `android/app/build.gradle` (currently `1`)
- [ ] Test on a physical device with the release APK before submitting

---

## Quick version bump (for future updates)

Edit `android/app/build.gradle`:
```gradle
versionCode 2          // increment by 1 each release
versionName "1.1"      // human-readable
```

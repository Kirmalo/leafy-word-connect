# Leafy Word Connect — Fix Checklist
**Created:** 2026-05-23  
**Status legend:** `[ ]` open · `[x]` done · `[-]` deferred

---

## 🔴 GROUP 1 — Broken / Unwinnable Levels (fix first)

These must be fixed before any testing. Run `validateAllLevels()` in the browser console after each batch to verify.

- [x] **S10** `wordconnect.html:1352` — Harvest/**Orange**: `OAKEN`→`ANGER` as target (ANGER promoted from bonus); `ANGER`→`ROAN` in bonus.
- [x] **S11** `wordconnect.html:1321` — Ocean/**Anchor**: removed `HORA` from bonus (it's a target); replaced with `CHAR`.
- [x] **S12** `wordconnect.html:1388` — Deep Sea/**Abyss**: removed `BYES` from bonus (it's a target); replaced with `EASY`.
- [x] **S13** `wordconnect.html:1392` — Deep Sea/**Manta**: removed `ANTS` from bonus (it's a target); replaced with `MATS`.
- [x] **S14** `wordconnect.html:1368` — Night/**Eclipse**: bonus `PRICE`→`EPIC`, `SNIPE`→`LICE`.
- [x] **S15** `wordconnect.html:1404` — Cosmos/**Eclipse**: **target** `PRICE`→`CLIPS` (unformable target, S-tier); bonus `SNIPE`→`EPIC`, `CRISP`→`LICE`, `CLIES`→`ICES`.

---

## 🔴 GROUP 2 — Invalid Bonus Words (level data pass)

All of these are either non-words or unformable from the wheel. Replace each with a valid word.

**Galaxy** `[G,A,L,A,X,Y]`
- [x] **S-NEW** `1397` — **Target `AXLE` needs E; wheel has no E — UNWINNABLE.** Replaced target with `ALGA` (A,L,G,A). *(Discovered during Group 2 pass)*
- [x] **A18/A19** `1397` — All 4 bonus invalid (`GALY` not a word; `GALL`,`ALLY`,`LAXLY` need 2 L's) → `GAL,LAY,LAG,GAY`

**Orbits** `[O,R,B,I,T,S]`
- [x] **A20** `1401` — `TIBS`→`RIBS`, `BORT`→`BITS`

**Quasar** `[Q,U,A,S,A,R]`
- [x] **A21/A22** `1403` — All 4 bonus invalid (`QUAS` not a word; `RUSA`/`AURA` are targets; `SURA` specialized) → `QUA,AURAS,URSA,ARS`

**Cosmos/Eclipse** `[E,C,L,I,P,S]` *(covered in S15 above)*

**Fennel** `[F,E,N,N,E,L]`
- [x] **A24** `1342` — `NEEL`→`EEL`, `FELE`→`FEN`, `LENE`→`NEE`; kept `FLEE`

**Night/Owls** `[O,W,L,S,H,E]`
- [x] **A25** `1366` — `LOWES`→`HOLE`, `SHEWL`→`HOSE`

**Night/Bats** `[B,A,T,S,N,E]`
- [x] **A26** `1367` — `BEANT`→`BEAN`

**Walnut** `[W,A,L,N,U,T]`
- [x] **A27** `1377` — `NAUL`→`TUNA`; `WANT`→`AUNT` (`WANT` is a target — target-in-bonus bug)

**Deep Sea/Salmon** `[S,A,L,M,O,N]`
- [x] **A28/A29** `1390` — `LEMON`(needs E),`ALONE`(needs E),`NOMAS`(not a word) → `LOAM,ALMS,LOAN`; kept `MOANS`

**Deep Sea/Jellyfish** `[J,E,L,L,Y,F]`
- [x] **A30/A31** `1389` — `ELLY`→`ELF`, `YELLS`(needs S)→`FLY`

**Ocean/Shells** `[S,H,E,L,L,S]`
- [x] **A32/A33** `1317` — All 4 bonus invalid (`HEELS`/`HEELS` need 2 E's or W or Y) → `SELL,HELL,LESS,ELLS`

**Cosmos/Zenith** `[Z,E,N,I,T,H]`
- [x] **A34** `1405` — `HENT`→`THIN`, `THEIN`→`TINE`

---

## 🟡 GROUP 3 — Achievement & Scoring Bugs

- [ ] **B8** `wordconnect.html:~1192` — Achievement `wl4` ("Find a 9-letter word", req:9) is **permanently impossible** — max wheel is 6 letters. Change req to 6 (or rename to "Six Letters" / "Find a 6-letter word").
- [ ] **B9** `wordconnect.html:1328` — Sky/**Aurora** has only 2 bonus words (`OUR`,`OAR`). Three-star requires 4+ bonus words → impossible. Add ≥2 more bonus words.
- [ ] **B10** `wordconnect.html:1400` — Cosmos/**Cosmos** has only 2 bonus words (`COOS`,`COSS`). Same problem. Add ≥2 more bonus words.
- [ ] **B11** `wordconnect.html:~3462` — **Flash Challenge** marks itself complete on banner click and never awards the promised 500🪙. Add actual score-check in `showBlitzResult` and coin grant when the flash window is active and score ≥300.
- [ ] **B12** `wordconnect.html:2352` — **Daily puzzle** uses `Math.min(WORLDS.length,6)` — limits selection to Worlds 1–6 forever. Change to `WORLDS.length` (or player's highest unlocked world).
- [ ] **B13** `wordconnect.html:~1224` — **World mastery achievements** only exist for Worlds 1–3. Add `wm4`–`wm10` for Sky, Herbs, Harvest, Night, Autumn, Deep Sea, Cosmos.

---

## 🟡 GROUP 4 — Trust / Polish Issues

- [x] **C9** `wordconnect.html:~3472` — **Fake tournament leaderboard** replaced with honest local personal-best stats widget (weekly blitz, best blitz, levels/perfect counts). MOCK_LB on leaderboard screen also replaced with a personal records list. Fake names removed.
- [x] **C10** `wordconnect.html:~2697` — **Profile name**: added `PD.playerName` to DEF defaults; first-launch name prompt modal added; profile display uses `PD.playerName||'Word Explorer'`.
- [x] **C11** `wordconnect.html:~1501` — **Garden toolbar**: placed items now get `.plant-chip.planted` CSS class (opacity 0.5, green border); display "✓ In garden"; clicking a placed chip shows feedback toast instead of allowing re-selection.
- [x] **C12** `wordconnect.html:~1439` — **Encyclopedia**: expanded DEFINITIONS from 24 to ~95 entries covering all 100 level theme words across all 10 worlds.
- [x] **C13** `wordconnect.html:~2264` — **Win screen**: `win-sub` now shows `X/Y bonus words → ⭐⭐⭐` (explicit star logic); speed bonus pill now shows `+N🪙` amount to distinguish it as a separate coin reward.

---

## 🔵 GROUP 5 — Major Feature Gap

- [x] **D1** `wordconnect.html:1447` — **Dictionary expanded** from ~250 words to ~3,400 unique common English words (3–6 letters). Stored as a compact IIFE that parses a template-literal CSV string at startup, filtered to valid 3–6 char entries before constructing the Set. Words validated uppercase at lookup (matches wheel letter casing).

---

## 🔴 GROUP 6 — Play Store Release Blockers (2026-11-29)

- [x] **R1** Capacitor 6 → **8.6** and `@capacitor-community/admob` 5.3 (built for Capacitor 5) → **8.5**. Android project moved to the Capacitor 8 template: compileSdk/targetSdk **36**, minSdk 24, AGP 8.13, Gradle 8.14.3. Build with **JDK 21**.
- [x] **R2** **UMP consent** — `initAdMob()` now calls `requestConsentInfo()` and `showConsentForm()` before any ad request, and only loads ads when `canRequestAds`. Settings → Data has an "Ad Privacy Options" button (shown only when UMP requires it).
- [x] **R3** Removed the web **AdSense** `adsbygoogle.js` script (not allowed inside an app; also failed offline).
- [x] **R4** The native **banner is hidden on the game screen** and placed above the bottom nav (adaptive size, margin 52dp); `body.has-banner` reserves space. The empty "Advertisement" placeholder bar is hidden.
- [x] **R5** **Rewarded ads** go through one helper, `showRewardedAd()`: prepare → show → reward only on the `onRewardedVideoAdReward` event. Before, the coin ad listened for a misspelled event, so it never paid; the hint ad never loaded an ad and paid even when it was closed early. Browser builds no longer give free rewards.
- [x] **R6** Interstitials are preloaded and shown via `showInterstitialAd()`. None appear in a player's first 6 levels.
- [x] **R7** **Blocked words** — `BLOCKED_WORDS` (slurs, sexual and crude terms) is filtered out of DICT and the bonus lists. Level bonus words TIT (Twilight Hour) → removed, DONG (Golden Hour) → LONG.
- [x] **R8** **Save corruption** — `save()` also writes `lwc_master_v1_bak`. `load()` falls back to the backup; an unreadable save is kept under `lwc_master_v1_corrupt` instead of being overwritten. Nested defaults (`settings`, `garden`, `powerups`) are backfilled on old saves.
- [x] **R9** **Reveal** charged 3× its price (2× when used from inventory) and could make coins negative; it now charges the listed 50 once.
- [ ] **R10** Still to do by hand: real AdMob IDs, release keystore, enable GitHub Pages for `privacy-policy.html` (the Settings link points to `kirmalo.github.io/leafy-word-connect/privacy-policy.html`), then test consent and ads on a real device.

---

## 🟠 GROUP 7 — First-Week Player Issues (2026-11-29)

- [x] **P1** `isWord()` accepts regular inflections of DICT words: -S/-ES/-IES plurals and -ED/-D/-IED/doubled-consonant past tenses (CATS, PETALS, BOXES, BERRIES, CARED, TRIED, HOPPED). It rejects FLYS-style forms, -ED on 3-letter bases (CATED), and anything blocked. Also added MOST, SEA, TACO, NEWS, ENDS, USES, MANGO(S), TIED, LIARS to DICT.
- [x] **P2** App lifecycle: on `visibilitychange`/`pagehide` the game pauses (shows Resume; stops the Blitz timer and wheel animation), the garden animation stops, and audio is suspended and resumed. The stuck-hint timer and ambient leaves don't run while hidden.
- [x] **P3** `hiDPI()` sizes canvases at `devicePixelRatio` (capped at 3×): all `draw*` button/tile functions, the wheel, crossword, word bubble, toasts, theme chips and scene background. The garden canvas is unchanged (its hit-testing reads the backing size).
- [x] **P4** Back button (via `@capacitor/app` backButton listener — without it Android closed the app on any press): on the home screen the first press shows "Press back again to exit" and the second exits the app. Every other screen still goes back. The review prompt closes on back.
- [x] **P5** `touchcancel`, window blur and app hide drop a half-finished swipe without submitting it.
- [x] **P6** Economy:
  - Replays of a cleared campaign level pay 20% coins and 50% XP. The speed bonus pays only on a first clear or a star improvement.
  - Login bonus is a 7-day cycle that resets after a missed day; the strip, label and payout all read `loginChain()`.
  - Daily achievements count only `YYYY-MM-DD` keys (`countDailyPuzzles()`).
  - The flash challenge's "pending" state is kept in memory only; stale saved `pending` keys are removed on load.

---

## 🟢 GROUP 8 — Difficulty, Ads, Polish, Release Tooling (2026-11-29)

- [x] **N1** Difficulty curve:
  - Worlds 1–4 keep 6-letter wheels and 3 targets.
  - Herbs has 4 targets, and Harvest and Night have 5 (still 6-letter wheels).
  - Autumn, Deep Sea and Cosmos use **7-letter wheels**: 5 targets in Autumn, 6 in Deep Sea and Cosmos.
  - Every grid stays connected and at most 10×9 cells.
  - Obscure bonus words were replaced in all worlds, and every WOTD entry except SOLAR (below) can be found in its world.
  - DICT now allows 7-letter words, and 58 words were added.
  - Known leftovers: Aurora (2 bonus words) and Twilight Hour (3) can't get more without changing world 4 targets. The WOTD SOLAR still can't be made from any Sky wheel (it was already broken).
- [x] **N2** Rewarded ads:
  - Watch an ad to double the level's coins on the win screen (once per win).
  - Watch an ad for a free Streak Shield in the shop.
  - Daily cap of 10 rewarded ads (`REWARDED_DAILY_CAP`).
- [x] **N3** Interstitial pacing: shown on the Next/Back tap (never over the win screen), with at least 90 s between full-screen ads (`INTERSTITIAL_MIN_GAP_MS`).
- [x] **N4** Real-money items (coin packs, Remove Ads) are hidden while `IAP_ENABLED=false`; `buyIAP` is still a stub until Play Billing is added.
- [x] **N5** Polish:
  - `@capacitor/haptics` installed, so the existing `haptic()` calls now buzz on Android.
  - Cinzel and Nunito are embedded (OFL), so fonts work offline; the source woff2 files are in `fonts/`.
  - Safe-area insets on screens, overlays and toasts (`viewport-fit=cover`), and zoom is no longer blocked.
  - `prefers-reduced-motion` is honoured.
  - Shuffle uses Fisher–Yates.
- [x] **N6** Release tooling: `npm run release` builds the signed AAB (checks the keystore env vars, finds JDK 21, warns about test ad IDs). `versionName` is set to 1.0.0. The privacy link points at the live GitHub Pages URL.

- [x] **N7** `npm run test:ads` runs 13 scenarios: the real ad code from `wordconnect.html` against a fake AdMob plugin.
  - **Rewards:** paid only on the SDK's Rewarded event (coins, hints, shield, double coins); nothing for a closed-early, failed-to-load or failed-to-show ad; listeners cleaned up after every ad.
  - **Limits:** daily cap with reset the next day, and the 90 s interstitial gap.
  - **Consent and banner:** consent gating, the privacy options button, banner hide/resume.
  - A mutation check (bringing back the old misspelled reward event) makes 6 of the 13 tests fail.
- [x] **N9** "Reward granted" popup (`rewardGranted()`): after any rewarded ad pays out (coins, hints, shield, double coins) a card shows what was credited, with sound, haptic and particles. It closes with Collect, a tap outside, Back, or after 4 s. It never shows for a failed or closed-early ad (covered by `npm run test:ads`).
- [x] **N8** App logo: a gold letter wheel spelling LEAF around a green leaf, on a deep-forest background. The sources are SVGs in `assets/source/`; `npm run icons` regenerates the adaptive, legacy and round icons, the splash screens (light and dark) and `assets/play-store-icon-512.png`.
---

## ✅ Already Done (reference)

All items from the first review (S1–S9, A1–A17, B1–B7, C1–C8) were resolved on 2026-05-23.  
See memory file `review-fix-tier-list.md` for details.

---

## How to Verify

```
# After any level data change, open wordconnect.html in a browser and run:
validateAllLevels()

# Should print: ✅ All levels valid!
# Any errors will show file/level/word details above the summary line.
```

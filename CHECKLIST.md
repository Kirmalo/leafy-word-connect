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

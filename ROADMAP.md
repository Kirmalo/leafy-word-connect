# Leafy Word Connect — Improvement Roadmap

Saved 2026-11-29. Status: `[ ]` open · `[~]` in progress · `[x]` done. Items 1–11 are done (branch `features-roadmap`, see notes below).

## Content & gameplay
1. [x] **Smarter hints:** light the next unrevealed letter instead of a random first letter; cheap "letter" hint vs. pricier "word" reveal.
2. [x] **"Not in our list" message:** for rejected words, with a Report button; reported words collected so the dictionary can grow.
3. [x] **Endless mode:** a dictionary-driven level generator for content after level 100.
4. [x] **Real seasonal events:** 2-week events with themed words, a progress bar and an exclusive garden reward.
5. [x] **More daily content:** weekly challenge level; streak milestone rewards (7 / 30 / 100 days); a daily puzzle that scales with unlocked worlds.
6. [x] **New achievements** for the 7-letter worlds (find a 7-letter word, clear the 7-letter worlds).
7. [x] **Content leftovers:** Word of the Day SOLAR can't be made in Sky; Aurora and Twilight Hour have too few bonus words.

## Retention
8. [x] **Garden that does something:** plants grow as you play; rare words unlock rare plants; a full garden pays a daily bonus.
9. [x] **Stats screen:** words found, longest streak, fastest level, progress per world.
10. [x] **Daily reminder notifications** (opt-in) for streaks and Word of the Day.
11. [x] **Music:** ambient music, with separate music and sound-effect volume.

## Monetization
12. [ ] **Google Play Billing** for Remove Ads and coin packs (buttons already exist behind `IAP_ENABLED`).
13. [ ] **Rewarded "continue"** in Blitz: +15 s for an ad, once per run.

## Accessibility
14. [ ] **Colour-blind-safe tiles and a large-letter mode.**
15. [ ] **Screen-reader labels** on canvas buttons (TalkBack).

## Reliability & release
16. [ ] **Crash/error reporting** (Firebase Crashlytics or Sentry).
17. [ ] **Backup & restore:** save export/import code; later Google Play Games cloud save and achievements.
18. [ ] **CI on GitHub:** run the level validator, save test and `npm run test:ads` on every push.
19. [ ] **Split the 5,000-line file** into modules with a build step that still outputs one file.
20. [ ] **Localization:** Spanish/French/German (each needs its own dictionary and levels).

Suggested order after 1–11: 18 → 16 → 12 → 13, then 14/15, 17, 19, 20.

## Notes on 1–11 (as built)
- **Hints:** a hint lights the next letter that isn't already showing, starting with the word nearest completion. 🔮 Reveal still shows a whole word.
- **Word reports:** a rejected 4+ letter word shows "isn't in our word list · Report". Reports stay on the device; share them from Settings → Help → Share reported words.
- **Endless (♾️ home tile):** the generator starts at 6-letter wheels with 3 words, adds a word every 5 puzzles, and switches to 7-letter wheels from puzzle 15. Generated puzzles never touch campaign progress.
- **Weekly (🏆 home tile):** one seeded 7-letter, 6-word puzzle per week; the first clear pays 500 coins.
- **Events:** six 2-week events rotate (Spring Bloom, Ocean Week, Harvest Festival, Starlight Nights, Forest Trail, Winter Frost). The home banner shows a progress bar: 150 points, where every word is 1 and a theme word is 5. The reward is 300 coins plus an event-exclusive garden plant.
- **Daily:**
  - streak milestones pay 250 / 1,000 / 3,000 coins at 7 / 30 / 100 days
  - the daily puzzle draws from unlocked worlds, 60% of the time from the newest two
- **Achievements:** Seven Letters, Big Wheel (clear all 30 seven-letter levels), Endless Explorer and Infinite Wordsmith.
- **Content:**
  - Sky's Aurora Glow → Starry Sky and Twilight Hour → Sunset Hour, so every level now has at least 4 bonus words
  - the Word of the Day AURORA → STARRY
  - SOLAR is now tagged to Deep Sea, where it can be made
- **Garden:**
  - plants grow through 4 stages, one stage per 25 words found after planting (plants from older saves count as grown)
  - with 3 or more grown plants, a daily harvest pays 10 coins per grown plant
  - three rare plants unlock by play: Golden Rose (a 7-letter word), Moonflower (5 Words of the Day), Crystal Fern (100 bonus words)
- **Stats screen:** replaces the leaderboard, with word and play stats and per-world progress bars.
- **Reminders:** opt-in in Settings, one notification at 7 pm (tomorrow if you already played today). It uses inexact scheduling; `SCHEDULE_EXACT_ALARM` is removed from the manifest, since Play restricts it.
- **Music:** generative ambient music (no audio files), with a Music toggle and separate music and effects volume sliders. It pauses with the app.

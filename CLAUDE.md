# Leafy Word Connect

A Wordscapes-style mobile word puzzle game built as a single, self-contained HTML file. Features 100+ levels across 10 themed worlds, daily puzzles, blitz mode, zen mode, an interactive garden builder, achievements, an encyclopedia, weekly tournaments, and seasonal events. The entire game—HTML, CSS, and JavaScript—is bundled into one file for simple deployment to Android via Capacitor 8 with AdMob ad integration.

## Tech Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Runtime | Node.js | 18+ | Build tooling only; game is pure client-side JavaScript |
| Bundling | Single HTML file | Custom | All HTML/CSS/JS concatenated into one file for deployment |
| Rendering | HTML5 Canvas | Native | All UI components (buttons, tiles, cards, animations) drawn procedurally on canvas |
| Storage | LocalStorage | Browser API | Persistent game state (progress, coins, achievements, garden) |
| Styling | CSS3 (vanilla, no preprocessor) | Native | Grid, flexbox, custom properties (CSS variables), animations, gradients |
| Mobile Wrapper | Capacitor | 8.x (Android API 36, JDK 21) | Android app packaging and native integration |
| Monetization | AdMob | Community plugin | Banner and interstitial ads |
| Build | Node.js script | Custom | Copies `wordconnect.html` to `www/index.html` for Capacitor |

## Quick Start

```bash
# Prerequisites
- Node.js 18+ and npm
- (Android only) Android Studio and Android SDK for device deployment

# Installation
git clone [repo]
cd word_connect
npm install

# Development — Open in browser
# Simply open wordconnect.html in any modern browser
# Or serve locally: npx http-server

# Build for web deployment
npm run build
# Output: www/index.html (exact copy of wordconnect.html for Capacitor)

# Sync to Capacitor and open Android Studio
npm run sync
npm run android
# This will open the Android project in Android Studio for testing on emulator or device
```

## Project Structure

```
word_connect/
├── wordconnect.html                  # Main game application (3767 lines)
│                                     # Single file containing all HTML, CSS, JavaScript
├── package.json                      # Dependencies: @capacitor/core, @capacitor/android, AdMob
├── capacitor.config.json             # Android app config (appId, webDir, AdMob settings)
├── scripts/
│   └── build.js                      # Copy wordconnect.html → www/index.html
├── www/                              # Generated folder (created by build)
│   └── index.html                    # Built output (copy of wordconnect.html)
├── android/                          # Generated Capacitor Android project
│   ├── app/
│   │   ├── src/main/res/             # Android resources (icons, splash screens, layouts)
│   │   └── src/main/assets/public/   # Web assets symlink
│   ├── build.gradle                  # Gradle build config
│   └── [other Android files]
└── .gitignore                        # Ignores node_modules, www/, .gradle, etc.
```

## Architecture Overview

**Leafy Word Connect** is a **single-file, canvas-rendered game**. All logic, rendering, and state management is contained in `wordconnect.html`. The architecture can be understood in three layers:

### 1. **State Management (Player Data)**
```javascript
// Global player data object, persisted to localStorage
const PD = {
  xp, level, coins,                  // Player progression
  achievements: {...},                // Achievement tracking
  unlockedWorlds: [...]              // Level progression
  garden: { plots: [], spent: ... }, // Garden builder state
  wordOfTheDay: '...',               // Daily puzzle word
  loginStreak: 0,                    // Daily login bonus
  // ... plus 20+ other properties
}

// Game session state (cleared each level)
const G = {
  worldIdx, levelIdx,                // Current level
  mode: 'game' | 'blitz' | 'zen',    // Game mode
  letterWheel: [...],                // Current wheel letters
  foundWords: [],                    // Words found this round
  blitzScore: 0,                     // Blitz mode score
  // ... session-specific data
}
```

### 2. **Canvas Rendering Engine**
The entire UI is drawn on canvas, not DOM elements. Every button, tile, card, and UI element uses procedural drawing:

```javascript
// Drawing functions follow pattern: draw[ComponentName](canvas, width, height)
drawGoldBtn(canvas, 280, 52)         // Gold button with gradient + shine
drawGem(canvas, colorA, colorB)      // Stat display gem
drawActionTile(canvas, colorA, colorB) // Home screen action tile
drawLetterWheel(canvas, ...)         // Main game wheel
drawSceneBackground()                // Animated background stars
drawHomeHero(canvas)                 // Home screen hero animation
// ... 30+ more drawing functions
```

All interactive buttons wrap canvas elements with click handlers. This approach provides pixel-perfect control over appearance and is optimized for mobile.

### 3. **Screen Navigation System**
Screens are HTML divs that toggle visibility:

```javascript
// Screens (mutually exclusive)
#screen-home
#screen-map          // World and level select
#screen-game         // Main gameplay
#screen-garden       // Garden builder
#screen-achievements // Achievement gallery
#screen-encyclopedia // Word encyclopedia
#screen-shop         // Coin purchases
#screen-leaderboard  // Seasonal leaderboard
#screen-blitz        // Blitz mode
#screen-zen          // Zen mode

// Navigation function
navTo(screenId)      // Shows one screen, hides others, triggers init
navBack()            // Uses history stack to navigate backward
```

### Key Game Modes

| Mode | Purpose | Scoring | Features |
|------|---------|---------|----------|
| Campaign | Main progression through 100 levels across 10 worlds | Stars earned per level | Storyline, daily tasks, seasonal quests |
| Blitz | Time-attack mode, find as many words as possible in 60 seconds | Coins per word + combo multiplier | Leaderboard, weekly reset |
| Zen | Relaxed, unlimited time, no penalty for invalid words | N/A | Achievements only |
| Daily | One unique puzzle per day | Bonus coins for streak | Login streak tracking |

### Persistence Strategy

- **LocalStorage** stores all player data: `localStorage.setItem('LWCD', JSON.stringify(PD))`
- Auto-saves on every significant action (word found, level complete, coin earn)
- On app load, restores from localStorage; creates default PD if first-time player
- No cloud sync; all data local to device only

## Development Guidelines

### Code Organization

The single HTML file is organized in major sections marked with ASCII headers:

```javascript
// ═══════════════════════════════════════════════════════════════
//  SECTION NAME (major module)
// ═══════════════════════════════════════════════════════════════

// Then subsections:
// ─────────────────────────────
//  Subsection
// ─────────────────────────────
```

**Major sections (in file order):**
1. **CSS** (lines 1-1000) — All styling, custom properties, animations
2. **Global Constants** — LEVELS, WORDS, ACHIEVEMENTS, GARDEN_ITEMS, etc.
3. **Player Data & Game State** — PD, G, initialization
4. **Canvas Rendering Engine** — draw* functions (300+ lines)
5. **Game Logic** — validateWord, findWords, checkAchievements, etc.
6. **Audio & Effects** — playSound, spawnParticles, toast system
7. **Navigation** — navTo, navBack, screen management
8. **Screen-Specific Logic** — Home, Map, Game, Garden, etc.
9. **Initialization** — Graphics init, event listeners, boot sequence

### Code Naming Conventions

| Type | Convention | Example | Usage |
|------|-----------|---------|-------|
| **Functions** | camelCase, descriptive verb prefix | `validateWord()`, `drawGoldBtn()`, `startLevel()` | All named functions |
| **Variables** | camelCase | `playerXP`, `wheelLetters`, `isActive` | Local & global state |
| **Constants** | SCREAMING_SNAKE_CASE | `EMOJIS`, `MAX_LEVEL`, `FONT_SIZE` | Non-changing config |
| **Objects** | PascalCase for types, camelCase for instances | `PD` (player data), `G` (game session) | Global state holders |
| **Classes** | (Not used; vanilla JS only) | — | N/A |
| **CSS Classes** | kebab-case | `profile-card`, `garden-toolbar`, `action-tile` | HTML markup & styling |
| **Canvas drawing** | Pattern: `draw[ComponentName]` | `drawGem()`, `drawWorldCard()` | All canvas rendering functions |
| **Event handlers** | Pattern: `on[EventType][Target]` | `onGardenClick()`, `onLetterSelected()` | Click/touch handlers |
| **Booleans** | Prefix with `is`, `has`, `should` | `isActive`, `hasUnlocked`, `shouldShow` | State queries |

### Patterns & Standards

**1. Drawing Canvas Components**
```javascript
function drawGoldBtn(canvas, w, h) {
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  // Create gradients, draw shapes, add shine effects
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#f5d07a');
  g.addColorStop(1, '#8a6010');
  ctx.fillStyle = g;
  // ... draw
}
```

**2. Event Handling on Canvas**
```javascript
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  // Perform hit detection, trigger action
});
```

**3. State Persistence**
```javascript
function save() {
  localStorage.setItem('LWCD', JSON.stringify(PD));
}

function load() {
  const stored = localStorage.getItem('LWCD');
  if (stored) Object.assign(PD, JSON.parse(stored));
}
```

**4. Toast Notifications**
```javascript
toast('✨ +100 XP!', 'gold', 2200);  // (message, type, duration)
// Types: 'gold' (yellow), 'green' (success), '' (default)
```

### CSS Custom Properties (Theme Variables)

The entire color scheme uses CSS variables defined at `:root`. Update here to rebrand:

```css
:root {
  --gold: #e8b84b;
  --green: #2a7a3a;
  --navy: #060d18;
  --cream: #f5eed8;
  --gold-dark: #8a6010;
  --green-dark: #0e2a14;
  --text-bright: #e8f4e8;
  --text-mid: #7a9a7a;
  --shadow-gold: 0 8px 32px rgba(232,184,75,0.4);
  /* ... plus rounded corner and shadow presets */
}
```

## Features & Systems

### Game Progression
- **100 Levels** across **10 Worlds** (each world = 10 levels)
- **Star System**: 1 star (found all words), 2 stars (used fewer hints), 3 stars (speed bonus)
- **Level Unlock**: Previous world must be 75% complete to unlock next
- **Difficulty Scaling**: Later worlds have larger wheels, rarer words, more complex hints

### Daily Puzzle
- One unique puzzle **per calendar day**
- **7-day login streak** bonus: +50 coins on day 1, +100 on day 7, etc.
- Bonus resets if player misses a day
- Rendered with canvas background animation

### Blitz Mode
- **60-second time limit**
- Find as many words as possible from a random wheel
- **Combo multiplier**: Find consecutive words within 3 seconds = 1.2x–2.0x multiplier
- **Leaderboard**: Top 100 weekly scores, resets every Sunday
- No star system; only raw coins + combo bonus

### Garden Builder
- Decorative feature: players can "plant" cosmetic items
- **40+ plantable items**: plants, flowers, statues, garden gnomes, etc.
- **Rarity tiers**: Common (50 coins), Uncommon (150), Rare (400), Epic (1000)
- Grid-based plotting on canvas; randomized placement
- Tracked achievements: plant 10, plant 50, collect rare items

### Achievements (40+ total)
Categories:
- **Progress**: Unlock worlds, complete levels, reach XP milestones
- **Challenges**: 10-word streak, perfect level, blitz leaderboard
- **Collection**: Find rare words, discover word patterns
- **Seasonal**: Seasonal event completions, tournament wins

### Word of the Day
- **Highlighted word** in encyclopedia, daily notification
- Word changes at midnight UTC
- Completion tracked; bonus coins if found in campaign mode

### Seasonal Events
- **Rotating event every 2 weeks**: Spring Hunt (find flower-related words), Harvest Festival, Winter Festival, etc.
- Event-specific cosmetics and bonus coin multipliers
- Progress bar toward event reward

### Weekly Tournament
- **Blitz mode leaderboard** with real-time rankings
- Top 3 players win rare cosmetics + coin bonus
- Resets every Sunday at 00:00 UTC

### AdMob Integration
- **Banner ads**: Bottom of screen during menu navigation
- **Interstitial ads**: After completing levels (optional trigger)
- Test ad IDs configured; swap for real IDs before production release

## Platform-Native Production Patterns

Before implementing production behavior, identify the runtime, hosting platform, database, queue, storage, auth, payment, analytics, and email systems involved.

For changes touching abuse protection, rate limits, background work, scheduled jobs, queues, caching, shared state, secrets, file/object storage, database connectivity, webhooks, payments, auth/session flows, email sending, analytics events, or externally visible side effects:

1. Prefer managed/platform-native primitives over in-process memory, local timers, singleton clients, ad hoc counters, or frontend-only controls.
2. Wire platform capabilities through the repository's infrastructure/config layer, runtime environment, and typed app/context boundary.
3. Place guards before expensive or externally visible side effects such as payment APIs, auth mutations, email sends, analytics events, storage writes, or database mutations.
4. Preserve privacy and anti-enumeration behavior in auth, recovery, invite, checkout, and email flows.
5. Decide and document the failure stance: fail open, fail closed, retry, or degrade gracefully.
6. Check concurrency, retries, serverless/edge isolates, transaction boundaries, and multi-instance behavior before choosing a storage or coordination pattern.
7. Keep the change consistent with the repo's existing deployment/runtime setup rather than introducing a parallel mechanism.

### Mobile & Device Considerations

**Safe Area Insets** (notch/rounded corners on iOS/Android):
```css
padding-bottom: env(safe-area-inset-bottom, 0);
```

**Touch Events & Tap Delay**:
- Disable tap-highlight: `touch-action: manipulation`
- Audio unlocks on first user interaction (iOS): `document.addEventListener('touchstart', () => getAudio(), {once: true})`
- Active state feedback using `:active` pseudo-class and `transform: scale()`

**Hardware Back Button (Android)**:
```javascript
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' || (e.key === 'Backspace' && e.target === document.body)) {
    e.preventDefault();
    handleBackPress(); // Navigate back or exit
  }
});
```

**Fullscreen Gameplay**:
- App runs at fixed 480px width (mobile standard), centered on larger devices
- Max-width container prevents awkward desktop layouts
- Overflow hidden prevents scroll except on content areas

### LocalStorage as Persistence Layer

Player data persists on-device only. No cloud sync.
- **Initialization**: On first launch, `PD` uses default values; subsequent launches restore from `localStorage`
- **Save pattern**: Call `save()` after every significant state change (word found, level complete, etc.)
- **Data structure**: Single `LWCD` key storing entire `PD` object as JSON
- **Backup strategy**: No built-in backup; advise users to maintain device backup

### AdMob Revenue Optimization

- **Banner placement**: Fixed-bottom, persistent in menu (not gameplay, to avoid distraction)
- **Interstitial triggers**: After level completion (optional); tune frequency to avoid ad fatigue
- **Rewarded video**: Not currently used; consider for premium currency or extra hints
- **Test environment**: App currently uses test ad unit IDs; **must replace with real IDs and obtain approval before production release**

## Key Constants & Data Structures

### LEVELS
```javascript
const LEVELS = [
  { world: 0, letters: 6, words: ['ROSE', 'SORE', 'EROS', ...], theme: 'Spring Garden', minWord: 3 },
  // ... 100 levels total (10 worlds × 10 levels)
];
```

### WORDS
```javascript
// Global word list used for validation and hints
const WORDS = ['ABANDON', 'ABILITY', 'ABLE', ...]; // 5000+ valid words
```

### ACHIEVEMENTS
```javascript
const ACHIEVEMENTS = {
  'first_word': { name: 'Word Finder', desc: 'Find your first word', points: 10 },
  'streak_10': { name: '10-Word Streak', desc: 'Find 10 consecutive words', points: 50 },
  // ... 40+ achievements
};
```

### GARDEN_ITEMS
```javascript
const GARDEN_ITEMS = [
  { id: 'rose', icon: '🌹', name: 'Rose', cost: 50, rare: false, color: '#ff1493' },
  { id: 'orchid', icon: '🪻', name: 'Orchid', cost: 400, rare: true, color: '#c75fe8' },
  // ... 40+ plantable items
];
```

## Testing & Debugging

### Browser Console
```javascript
// In browser console, inspect/modify state
console.log(PD);                    // View all player data
PD.coins += 1000;                   // Debug: add coins
save();                             // Persist changes
localStorage.clear();               // Reset game (destructive!)
```

### Performance Monitoring
- Canvas rendering is GPU-accelerated; expect smooth 60 FPS on modern devices
- Watch for layout thrashing (repeated `offsetWidth` reads); cache when possible
- Audio context lazy-loads on first user interaction to comply with browser policy

### Common Issues
- **Android back button not working?** Check that `popstate` and `keydown` listeners are attached after page load
- **Ads not showing?** Verify AdMob plugin is initialized and test IDs are enabled
- **Save state lost?** Check localStorage quota; some browsers limit to 5–10 MB
- **Garden not rendering?** Ensure `gardenCanvas` is properly sized to `offsetWidth`

## Available Commands

```bash
npm run build      # Copy wordconnect.html → www/index.html (required before sync)
npm run sync       # Build + sync to Capacitor (updates Android asset bundle)
npm run android    # Sync + open Android Studio for device testing/debugging
```

**Manual workflow:**
```bash
# After changing wordconnect.html, always rebuild:
npm run build

# Then sync to Android project:
npm run sync

# Then open in Android Studio for testing:
npx cap open android
```

## Environment Variables

None required for development. For production AdMob, configure in `capacitor.config.json`:

```json
{
  "plugins": {
    "AdMob": {
      "appIdAndroid": "ca-app-pub-xxxxxxxxxxxxxxxx~xxxxxxxxxx",
      "appIdIOS": "ca-app-pub-xxxxxxxxxxxxxxxx~xxxxxxxxxx"
    }
  }
}
```

## Additional Resources

- **Capacitor Docs**: https://capacitorjs.com/ (mobile integration)
- **Google AdMob**: https://admob.google.com/ (monetization setup)
- **Canvas API**: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API (rendering reference)
- **Wordscapes**: Reference game for gameplay mechanics


## Skill Usage Guide

When working on tasks involving these technologies, invoke the corresponding skill:

| Skill | Invoke When |
|-------|-------------|
| capacitor | Packages and deploys the game as an Android app with native plugin integration |
| admob | Integrates AdMob banner and interstitial ads for mobile monetization |
| css3 | Applies theming, animations, and layout with CSS custom properties and vanilla CSS3 |
| javascript | Implements game logic, state management, and canvas rendering in vanilla JavaScript |
| gradle | Builds Android APK, manages dependencies, and configures Gradle compilation |
| canvas | Renders game UI, animations, and interactive components on HTML5 Canvas |
| frontend-design | Themes game UI with CSS variables, animations, and canvas-based visual design |

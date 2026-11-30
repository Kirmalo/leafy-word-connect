// Ad reward tests — runs the real AdMob code from wordconnect.html against a fake AdMob plugin.
// Usage: npm run test:ads
//
// Each scenario drives the fake plugin the way the real SDK behaves (events + promises), then
// checks what the player ends up with. A reward must be granted only when the SDK fires the
// Rewarded event, and never for a closed-early, failed or capped ad.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'wordconnect.html'), 'utf8');
function slice(startMarker, endMarker) {
  const a = html.indexOf(startMarker);
  const b = html.indexOf(endMarker, a);
  if (a < 0 || b < 0) throw new Error('Could not find ' + startMarker);
  return html.slice(a, b);
}
// The ad module (AD_UNITS → just before the LEADERBOARD section) and the hint-ad handler
const adModule = slice('const AD_RELEASE=false;', '// ═══════════════════════════════════════════════════════════════\n//  LEADERBOARD');
const hintFn = slice('async function watchAdForHints(){', '\n// ─── INTERACTION');

// ── Fake AdMob plugin ────────────────────────────────────────────────────────
// behaviour: 'reward'      → user watches to the end: Rewarded event, show() resolves, Dismissed
//            'close-early' → user closes the ad: Dismissed only, show() never resolves
//            'load-fail'   → prepareRewardVideoAd rejects
//            'show-fail'   → FailedToShow event
function makeAdMob(opts = {}) {
  const listeners = {};
  const calls = { initialize: 0, showBanner: 0, hideBanner: 0, resumeBanner: 0, prepareInterstitial: 0, showInterstitial: 0, prepareReward: 0, showReward: 0, consentForm: 0 };
  const fire = (name, data) => (listeners[name] || []).slice().forEach(fn => fn(data));
  const plugin = {
    behaviour: opts.behaviour || 'reward',
    calls,
    listenerCount: () => Object.values(listeners).reduce((n, l) => n + l.length, 0),
    async initialize() { calls.initialize++; },
    async requestConsentInfo() {
      return opts.consent || { status: 'OBTAINED', canRequestAds: true, isConsentFormAvailable: true, privacyOptionsRequirementStatus: 'NOT_REQUIRED' };
    },
    async showConsentForm() { calls.consentForm++; return opts.consentAfterForm || { status: 'OBTAINED', canRequestAds: true, privacyOptionsRequirementStatus: 'REQUIRED' }; },
    async showPrivacyOptionsForm() {},
    async showBanner() { calls.showBanner++; },
    async hideBanner() { calls.hideBanner++; },
    async resumeBanner() { calls.resumeBanner++; },
    async prepareInterstitial() { calls.prepareInterstitial++; },
    async showInterstitial() { calls.showInterstitial++; },
    async addListener(name, fn) {
      (listeners[name] = listeners[name] || []).push(fn);
      return { remove() { listeners[name] = listeners[name].filter(f => f !== fn); } };
    },
    async prepareRewardVideoAd() {
      calls.prepareReward++;
      if (plugin.behaviour === 'load-fail') throw new Error('No fill');
      return { adUnitId: 'test' };
    },
    showRewardVideoAd() {
      calls.showReward++;
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (plugin.behaviour === 'reward') {
            fire('onRewardedVideoAdReward', { type: 'coins', amount: 1 });
            resolve({ type: 'coins', amount: 1 });
            fire('onRewardedVideoAdDismissed');
          } else if (plugin.behaviour === 'close-early') {
            fire('onRewardedVideoAdDismissed'); // no reward event, promise never resolves
          } else if (plugin.behaviour === 'show-fail') {
            fire('onRewardedVideoAdFailedToShow', { code: 1 });
            reject(new Error('Failed to show'));
          }
        }, 5);
      });
    },
  };
  return plugin;
}

// ── Sandbox with the minimum game globals the ad code touches ────────────────
function makeGame(adOpts) {
  const AdMob = makeAdMob(adOpts);
  const toasts = [];
  const popups = []; // reward-granted popups shown to the player
  const elements = {
    'settings-privacy-options': { style: { display: 'none' } },
    'screen-game': { classList: { contains: () => false } },
    'screen-shop': { classList: { contains: () => false } },
  };
  const ctx = {
    console: { log() {}, warn() {} },
    setTimeout, clearTimeout, Date, Promise, JSON, Math,
    window: { Capacitor: { isNativePlatform: () => true, Plugins: { AdMob } } },
    document: { getElementById: id => elements[id] || null, body: { classList: { add() {}, remove() {} } } },
    PD: { coins: 100, powerups: { hint: 0 }, streakShield: 0, settings: { noAds: false } },
    toast: msg => toasts.push(msg),
    rewardGranted: (icon, amount, detail) => popups.push(amount),
    save() {}, renderPuTray() {}, renderShop() {}, haptic() {},
    todayStr: () => ctx.__today || '2026-11-29',
    addCoins(n) { ctx.PD.coins += n; },
  };
  vm.createContext(ctx);
  vm.runInContext(adModule + '\n' + hintFn + `
    ;this.api={initAdMob,showRewardedAd,watchAdForCoins,watchAdForHints,watchAdForShield,
      showInterstitialAd,prepareInterstitialAd,showBannerAd,hideBannerAd,
      AD_STATE,REWARDED_DAILY_CAP,INTERSTITIAL_MIN_GAP_MS,
      setInterstitialReady:v=>{interstitialReady=v;}};`, ctx);
  return { ctx, api: ctx.api, AdMob, toasts, popups };
}

// ── Scenarios ────────────────────────────────────────────────────────────────
const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('Coins ad watched to the end → +50 coins', async () => {
  const g = makeGame(); await g.api.initAdMob();
  await g.api.watchAdForCoins();
  assert.strictEqual(g.ctx.PD.coins, 150);
  assert.deepStrictEqual(g.popups, ['+50 coins'], 'shows the "Reward granted" popup');
});

test('Coins ad closed early → no coins', async () => {
  const g = makeGame({ behaviour: 'close-early' }); await g.api.initAdMob();
  await g.api.watchAdForCoins();
  assert.strictEqual(g.ctx.PD.coins, 100);
  assert.strictEqual(g.popups.length, 0, 'no "Reward granted" popup');
});

test('Ad fails to load → no coins, "not available" message', async () => {
  const g = makeGame({ behaviour: 'load-fail' }); await g.api.initAdMob();
  await g.api.watchAdForCoins();
  assert.strictEqual(g.ctx.PD.coins, 100);
  assert.ok(g.toasts.some(t => /not available/i.test(t)));
});

test('Ad fails to show → no coins', async () => {
  const g = makeGame({ behaviour: 'show-fail' }); await g.api.initAdMob();
  await g.api.watchAdForCoins();
  assert.strictEqual(g.ctx.PD.coins, 100);
});

test('Hints ad watched → +3 hints; closed early → nothing', async () => {
  const g = makeGame(); await g.api.initAdMob();
  await g.api.watchAdForHints();
  assert.strictEqual(g.ctx.PD.powerups.hint, 3);
  g.AdMob.behaviour = 'close-early';
  await g.api.watchAdForHints();
  assert.strictEqual(g.ctx.PD.powerups.hint, 3);
  assert.deepStrictEqual(g.popups, ['+3 Hints']);
});

test('Streak shield ad watched → +1 shield', async () => {
  const g = makeGame(); await g.api.initAdMob();
  await g.api.watchAdForShield();
  assert.strictEqual(g.ctx.PD.streakShield, 1);
  assert.deepStrictEqual(g.popups, ['+1 Streak Shield']);
});

test('Double-coins helper (win screen) returns true only when rewarded', async () => {
  const g = makeGame(); await g.api.initAdMob();
  assert.strictEqual(await g.api.showRewardedAd(), true);
  g.AdMob.behaviour = 'close-early';
  assert.strictEqual(await g.api.showRewardedAd(), false);
});

test('Listeners are cleaned up after every ad (no duplicate rewards later)', async () => {
  const g = makeGame(); await g.api.initAdMob();
  await g.api.watchAdForCoins();
  g.AdMob.behaviour = 'close-early';
  await g.api.watchAdForCoins();
  assert.strictEqual(g.AdMob.listenerCount(), 0);
  assert.strictEqual(g.ctx.PD.coins, 150);
});

test('Failed ads never show the "Reward granted" popup', async () => {
  for (const behaviour of ['close-early', 'load-fail', 'show-fail']) {
    const g = makeGame({ behaviour }); await g.api.initAdMob();
    await g.api.watchAdForCoins(); await g.api.watchAdForHints(); await g.api.watchAdForShield();
    assert.strictEqual(g.popups.length, 0, behaviour);
  }
});

test('Daily cap: rewards stop after the cap, reset the next day', async () => {
  const g = makeGame(); await g.api.initAdMob();
  const cap = g.api.REWARDED_DAILY_CAP;
  for (let i = 0; i < cap + 2; i++) await g.api.watchAdForCoins();
  assert.strictEqual(g.ctx.PD.coins, 100 + cap * 50);
  assert.ok(g.toasts.some(t => /used up/i.test(t)));
  g.ctx.__today = '2026-11-30';
  await g.api.watchAdForCoins();
  assert.strictEqual(g.ctx.PD.coins, 100 + (cap + 1) * 50);
});

test('No consent → no ads requested, no reward', async () => {
  const g = makeGame({ consent: { status: 'REQUIRED', canRequestAds: false, isConsentFormAvailable: true, privacyOptionsRequirementStatus: 'REQUIRED' },
                       consentAfterForm: { status: 'REQUIRED', canRequestAds: false, privacyOptionsRequirementStatus: 'REQUIRED' } });
  await g.api.initAdMob();
  assert.strictEqual(g.AdMob.calls.consentForm, 1, 'consent form shown');
  assert.strictEqual(g.AdMob.calls.showBanner, 0, 'no banner without consent');
  await g.api.watchAdForCoins();
  assert.strictEqual(g.AdMob.calls.prepareReward, 0);
  assert.strictEqual(g.ctx.PD.coins, 100);
});

test('Consent given via form → banner shown, privacy options button visible', async () => {
  const g = makeGame({ consent: { status: 'REQUIRED', canRequestAds: false, isConsentFormAvailable: true, privacyOptionsRequirementStatus: 'REQUIRED' } });
  await g.api.initAdMob();
  assert.strictEqual(g.AdMob.calls.showBanner, 1);
  assert.strictEqual(g.ctx.document.getElementById('settings-privacy-options').style.display, '');
});

test('Interstitial: none within 90 s of another full-screen ad', async () => {
  const g = makeGame(); await g.api.initAdMob();
  g.api.setInterstitialReady(true);
  g.api.AD_STATE.lastFullscreenAd = Date.now() - 30 * 1000;
  await g.api.showInterstitialAd();
  assert.strictEqual(g.AdMob.calls.showInterstitial, 0);
  g.api.AD_STATE.lastFullscreenAd = Date.now() - g.api.INTERSTITIAL_MIN_GAP_MS - 1;
  await g.api.showInterstitialAd();
  assert.strictEqual(g.AdMob.calls.showInterstitial, 1);
});

test('Banner hides for gameplay and comes back after', async () => {
  const g = makeGame(); await g.api.initAdMob();
  await g.api.hideBannerAd();
  await g.api.showBannerAd();
  assert.strictEqual(g.AdMob.calls.hideBanner, 1);
  assert.strictEqual(g.AdMob.calls.resumeBanner, 1);
});

(async () => {
  let failed = 0;
  for (const t of tests) {
    try { await t.fn(); console.log('  ✅ ' + t.name); }
    catch (e) { failed++; console.log('  ❌ ' + t.name + '\n     ' + e.message); }
  }
  console.log(`\n${tests.length - failed}/${tests.length} ad tests passed`);
  process.exit(failed ? 1 : 0);
})();

// Christmas / winter animations that cross the screens every few minutes
// (public/festive.js draws them). This decides when. They play only in
// Pre-Encounter and Live: never in Preshow, and not on the Midweek dashboard.
// Every screen gets the same turn number, so they all play together.
const DEFAULTS = { enabled: true, everyMinutes: 3, from: '12-01', to: '12-31' }; // month-day, both included
const SCENES = 12; // how many public/festive.js has
const TEST_MS = 30e3;
const PRESHOW_GUARD_MS = 60e3; // nothing starts or runs in the last minute before preshow

function inSeason(f, dateKey) {
  const md = String(dateKey || '').slice(5);
  return f.from <= f.to ? md >= f.from && md <= f.to : md >= f.from || md <= f.to; // may cross New Year
}

function inPreshow(snap, mode) {
  // isPreshow matters too: a dashboard without a Preshow layout shows Live then.
  if (mode === 'preshow' || snap.isPreshow) return true;
  const p = snap.preshow;
  return !!p && (p.state !== 'waiting' || p.startMs - snap.now <= PRESHOW_GUARD_MS);
}

// What to tell a screen: { turn, scene, into } or null (nothing; stop if playing).
function festiveFor(settings, test, snap, mode, midweek, realNow = Date.now()) {
  if (inPreshow(snap, mode)) return null;
  // "Play one now" in Settings also works midweek and out of season.
  if (test && realNow - test.at < TEST_MS) return { turn: 'test-' + test.at, scene: test.scene, into: realNow - test.at };
  const f = { ...DEFAULTS, ...(settings || {}) };
  if (!f.enabled || midweek || !['pre', 'live'].includes(mode) || !inSeason(f, snap.date && snap.date.key)) return null;
  const every = Math.max(1, Number(f.everyMinutes) || 3) * 60e3;
  const turn = Math.floor(snap.now / every);
  return { turn, scene: turn % SCENES, into: snap.now - turn * every };
}

function clean(v) {
  const md = (x, d) => (/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x) ? x : d);
  const b = v || {};
  return {
    enabled: b.enabled !== false,
    everyMinutes: Math.max(1, Math.min(60, Number(b.everyMinutes) || DEFAULTS.everyMinutes)),
    from: md(b.from, DEFAULTS.from),
    to: md(b.to, DEFAULTS.to),
  };
}

module.exports = { DEFAULTS, SCENES, festiveFor, clean };

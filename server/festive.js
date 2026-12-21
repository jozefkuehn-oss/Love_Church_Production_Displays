// Christmas / winter animations that cross the screens every few minutes
// (public/festive.js draws them). This decides when. They play only in
// Pre-Encounter and Live: never in Preshow, and not on the Midweek dashboard.
// Every screen gets the same turn number, so they all play together.
const DEFAULTS = { enabled: true, everyMinutes: 3, from: '12-01', to: '12-31' }; // month-day, both included
// Same order as the scenes in public/festive.js, then public/festive-more.js.
const NAMES = [
  'Snow', 'Santa’s sleigh', 'Fireplace', 'The star', 'Three kings', 'The manger', 'Hot cocoa', 'Elves', 'Reindeer', 'Snowballs', 'Lights', 'Train',
  'Angels and shepherds', 'Road to Bethlehem', 'Bethlehem at night', 'Advent candles', 'Snowman', 'Penguins', 'Gingerbread men', 'Ice skaters', 'Christmas tree', 'Ornaments', 'Presents', 'Frost', 'Gingerbread house', 'Cookies and milk',
  'Camera elf', 'Sound board elf', 'Reindeer crew', 'Elf director', 'Clapperboard', 'Moving lights', 'Elf hanging a light', 'Gaff tape', 'Snowman on comms',
  'Angel choir', 'Drummer boy', 'Snowman band', 'Handbells', 'Music notes', 'Trumpets', 'Piano elf', 'Studio mic',
];
const SCENES = NAMES.length;

// Shuffled so each Encounter gets a different mix. Every scene plays once
// before any repeats, and every screen works out the same order.
let deck = { round: null, order: [] };
function sceneFor(turn) {
  const round = Math.floor(turn / SCENES);
  if (deck.round !== round) {
    let seed = round >>> 0;
    const rand = () => {
      seed = (seed + 0x6d2b79f5) >>> 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const order = NAMES.map((n, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    deck = { round, order };
  }
  return deck.order[turn % SCENES];
}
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
  return { turn, scene: sceneFor(turn), into: snap.now - turn * every };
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

module.exports = { DEFAULTS, NAMES, SCENES, festiveFor, clean };

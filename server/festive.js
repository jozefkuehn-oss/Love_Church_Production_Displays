// Christmas / winter animations that cross the screens every few minutes
// (public/festive.js draws them). This decides when. They play only in
// Pre-Encounter and Live: never in Preshow, and not on the Midweek dashboard.
// Every screen gets the same turn number, so they all play together.
const DEFAULTS = { enabled: true, everyMinutes: 3, from: '12-01', to: '12-31', sillyInLive: true }; // month-day, both included
// Same order as the scenes in public/festive.js, festive-more.js, then festive-extra.js.
const NAMES = [
  'Snow', 'Santa’s sleigh', 'Fireplace', 'The star', 'Three kings', 'The manger', 'Hot cocoa', 'Elves', 'Reindeer', 'Snowballs', 'Lights', 'Train',
  'Angels and shepherds', 'Road to Bethlehem', 'Bethlehem at night', 'Advent candles', 'Snowman', 'Penguins', 'Gingerbread men', 'Ice skaters', 'Christmas tree', 'Ornaments', 'Presents', 'Frost', 'Gingerbread house', 'Cookies and milk',
  'Camera elf', 'Sound board elf', 'Reindeer crew', 'Elf director', 'Clapperboard', 'Moving lights', 'Elf hanging a light', 'Gaff tape', 'Snowman on comms',
  'Angel choir', 'Drummer boy', 'Snowman band', 'Handbells', 'Music notes', 'Trumpets', 'Piano elf', 'Studio mic',
  'Cue the snow', 'Headset telephone', 'Shepherds running', 'Joy to the world', 'Names of Jesus',
];
const CALM = NAMES.length; // the first ones play in Pre-Encounter and Live
// Silly ones (public/festive-silly.js): they play in Live too unless sillyInLive is off.
const SILLY = [
  'Elf toot', 'Reindeer candy canes', 'Snowman sneeze', 'Santa stuck in the chimney', 'Tangled reindeer', 'Penguin pileup', 'Gingerbread man on the run', 'Cat vs. Christmas tree',
  'Yeti photobomb', 'Llama in a Santa hat', 'Cable trip', 'Asleep at the board', 'Reindeer eats the gaff tape', 'Runaway camera', 'Snowman under stage lights', 'Coffee elf',
];
// Elves with the faces of the people serving at that Encounter
// (public/festive-team.js). Same rule as the silly ones.
const TEAM = ['Team: worship elves', 'Team: broadcast elves', 'Team: production elves', 'Team: host sleigh', 'Team: elf parade', 'Team: elf sled ride', 'Team: elf choir', 'Team: toy workshop', 'Team: snowball fight', 'Team: ice skating', 'Team: train ride', 'Team: tree trimming', 'Team: stockings', 'Team: snow globes', 'Team: pop-up presents', 'Team: dance party',
  'Team: Santa’s list', 'Team: rock paper scissors', 'Team: gingerbread', 'Team: nutcrackers', 'Team: reindeer', 'Team: advent calendar', 'Team: human tree', 'Team: elf of the night', 'Team: multiview takeover'];
NAMES.push(...SILLY, ...TEAM);
const SCENES = NAMES.length;

const FIRST_TEAM = CALM + SILLY.length;
const TEAM_ALL = TEAM.map((n, i) => FIRST_TEAM + i);
const TEAM_ROLES = 4; // worship, broadcast, production, host sleigh: same faces all night, so once a night
const TEAM_MIXED = TEAM_ALL.slice(TEAM_ROLES); // pick different people every time, so they may repeat

const shuffled = (list) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const range = (n) => Array.from({ length: n }, (x, i) => i);

// The night's plan. From call time on, the team elves go first until every one
// of them has played once. After that: two of the others, then a team elf one
// that mixes faces, and so on. `store` is kept in db.json by date, so a restart
// doesn't start the night over.
//   done:  team elves a screen has confirmed playing (see played())
//   picks: which scene each recent turn got, so all screens show the same one
//   bags:  shuffled scenes still to come; nothing repeats until its bag is empty
function nightFor(store, date) {
  if (!store[date]) {
    for (const k of Object.keys(store).sort().slice(0, -2)) delete store[k]; // keep a few days
    store[date] = { done: [], picks: {}, bags: {}, since: 0, call: null };
  }
  return store[date];
}
function draw(night, bag, list) {
  if (!(night.bags[bag] || []).length) night.bags[bag] = shuffled(list);
  return night.bags[bag].shift();
}
function pick(night, turn, kind, teamTurn) {
  const calmOnly = kind === 'c';
  const key = kind + turn;
  if (key in night.picks) return night.picks[key];
  const left = teamTurn ? TEAM_ALL.filter((n) => !night.done.includes(n)) : [];
  let scene;
  if (calmOnly) scene = draw(night, 'calm', range(CALM));
  else if (left.length) {
    // One that was held back (a message was up) goes to the back of the line.
    const tries = (night.tries = night.tries || {});
    scene = left.sort((a, b) => (tries[a] || 0) - (tries[b] || 0) || a - b)[0];
    tries[scene] = (tries[scene] || 0) + 1;
  } else if (teamTurn && night.since >= 2) {
    scene = draw(night, 'mixed', TEAM_MIXED);
    night.since = 0;
  } else {
    scene = draw(night, 'others', range(FIRST_TEAM));
    night.since += 1;
  }
  night.picks[key] = scene;
  const keys = Object.keys(night.picks);
  if (keys.length > 8) delete night.picks[keys[0]];
  return scene;
}
// A screen says it showed this turn's scene (public/display.js). -> true if that's news
function played(store, date, turn, scene) {
  const night = store && store[date];
  if (!night || !TEAM_ALL.includes(scene) || night.picks['a' + turn] !== scene || night.done.includes(scene)) return false;
  night.done.push(scene);
  return true;
}
// Team elves start at the day's first call time, or earlier if that's what it
// takes to fit all of them in before the first preshow.
function teamTime(night, snap, every, callMs) {
  if (callMs && (!night.call || callMs < night.call)) night.call = callMs; // PCO drops call times once they pass
  if (night.done.length) return true;
  const end = (snap.preshow && snap.preshow.startMs) || (snap.nextEncounter && snap.nextEncounter.startMs) || 0;
  const latest = end ? end - TEAM_STOP_MS - (TEAM_ALL.length + 2) * every : 0;
  const from = Math.min(night.call || Infinity, latest || Infinity);
  return from === Infinity || snap.now >= from;
}
const TEAM_MS = 24e3; // how long a team elf scene runs (public/festive-team.js)
const TEAM_STOP_MS = 5 * 60e3; // team elves pause 5 min before the start (6:25 for 6:30), then can play again in Live
const TEST_MS = 60e3;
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
// night: { store, callMs, save } from server/index.js.
function festiveFor(settings, test, snap, mode, midweek, night, realNow = Date.now()) {
  if (inPreshow(snap, mode)) return null;
  // "Play one now" in Settings also works midweek and out of season.
  if (test && realNow - test.at < TEST_MS) return { turn: 'test-' + test.at, scene: test.scene, into: realNow - test.at };
  const f = { ...DEFAULTS, ...(settings || {}) };
  if (!f.enabled || midweek || !['pre', 'live'].includes(mode) || !inSeason(f, snap.date && snap.date.key)) return null;
  const every = Math.max(1, Number(f.everyMinutes) || 3) * 60e3;
  const turn = Math.floor(snap.now / every);
  const n = nightFor(night.store, snap.date.key);
  // a = everything (Pre-Encounter, and Live unless Settings says otherwise), c = Live without silly or team
  const kind = mode === 'pre' || f.sillyInLive ? 'a' : 'c';
  const fresh = !(kind + turn in n.picks);
  const start = snap.nextEncounter && snap.nextEncounter.startMs;
  const teamTurn =
    kind === 'a' &&
    !!snap.people &&
    Object.values(snap.people).some((g) => g && g.length) &&
    teamTime(n, snap, every, night.callMs) &&
    // Before an Encounter, the whole scene has to fit before the stop.
    (mode === 'live' || !start || start - (turn * every + TEAM_MS) >= TEAM_STOP_MS);
  const scene = pick(n, turn, kind, teamTurn);
  if (fresh && night.save) night.save();
  return { turn, scene, into: snap.now - turn * every };
}

function clean(v) {
  const md = (x, d) => (/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x) ? x : d);
  const b = v || {};
  return {
    enabled: b.enabled !== false,
    everyMinutes: Math.max(1, Math.min(60, Number(b.everyMinutes) || DEFAULTS.everyMinutes)),
    from: md(b.from, DEFAULTS.from),
    to: md(b.to, DEFAULTS.to),
    sillyInLive: b.sillyInLive !== false,
  };
}

module.exports = { DEFAULTS, NAMES, CALM, SCENES, FIRST_TEAM, TEAM_ALL, TEAM_ROLES, TEAM_MIXED, festiveFor, played, clean };

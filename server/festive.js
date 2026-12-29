// Animations that cross the screens every few minutes (public/festive*.js draw
// them): the Christmas ones in season, the year-round ones the rest of the year,
// and special events up to their day. This decides when. They play only in
// Pre-Encounter and Live: never in Preshow, and not on the Midweek dashboard.
// Every screen gets the same turn number, so they all play together.
const DEFAULTS = { enabled: true, everyMinutes: 3, from: '12-01', to: '12-31', sillyInLive: true, yearRound: true, quirkyInLive: false }; // from/to: the Christmas season, month-day, both included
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
const YEAR_FIRST = NAMES.length;
// All year outside the Christmas season, in the order of public/festive-year.js.
// kind: brand (Mission Mentality + Love Church), creative (departments), quirky, or
// team (shows the faces of the people serving).
const YEAR = [
  ['Arrow launch', 'brand'], ['Paper airplane', 'brand'], ['Globe', 'brand'], ['Arrows make L©', 'brand'], ['Mission Mentality', 'brand'], ['Sent?', 'brand'], ['Team rides the arrow', 'team'], ['Boarding passes', 'team'],
  ['There’s More To Life', 'brand'], ['Experience God’s Best', 'brand'], ['Worship · Word · Witness', 'brand'], ['5S Life', 'brand'], ['Thank you for serving', 'team'], ['We Get To', 'brand'], ['You Belong', 'brand'], ['Heart of faces', 'team'], ['ESSENTIALS', 'brand'], ['The Gameplan is Simple', 'brand'], ['Love God, Love people', 'brand'], ['Prayer', 'brand'], ['Lost sheep', 'brand'],
  ['Worship team', 'team'], ['Broadcast crew', 'team'], ['Production crew', 'team'], ['Content team', 'team'], ['#TALLY', 'creative'], ['Soundcheck', 'creative'], ['Runaway spotlight', 'creative'], ['The typo', 'creative'], ['Photo wall', 'team'], ['Stopwatch', 'creative'], ['Stage build', 'creative'], ['Rolling credits', 'team'],
  ['Runaway camera cart', 'quirky'], ['Tangled cable', 'quirky'], ['Coffee cup', 'quirky'], ['Sheep in the shot', 'quirky'],
];
// Special events. Each scene has its date drawn on it, so a new date needs new art.
// They play from `from` through `until` (the event's day) and never after it.
// All the ones that are on play back to back, soonest first. secs = how long its scene
// runs (same as in public/festive-year.js).
// day: the date it has its own Encounter or event night; then it leads the rotation.
const EVENTS = [
  { name: 'Prayer & Fasting, Jan 5–7', from: '2027-01-01', until: '2027-01-07', scenes: ['Prayer & Fasting'], secs: 15 },
  { name: 'Sending Sunday, Jan 10', from: '2027-01-01', until: '2027-01-10', day: '2027-01-10', scenes: ['Sending Sunday'], secs: 14 },
  { name: 'Radiant, Jan 14', from: '2027-01-01', until: '2027-01-14', day: '2027-01-14', scenes: ['Radiant'], secs: 14 },
  { name: 'Baptism Sunday, Jan 17', from: '2027-01-01', until: '2027-01-17', day: '2027-01-17', scenes: ['Baptism Sunday'], secs: 14 },
  { name: 'Leader Appreciation, Jan 21', from: '2027-01-01', until: '2027-01-21', day: '2027-01-21', scenes: ['Leader Appreciation'], secs: 26, faces: true },
  { name: 'REV Rally, Jan 6', from: '2027-01-01', until: '2027-01-06', day: '2027-01-06', scenes: ['REV sneakers', 'REV RALLY letters', 'REV confetti'], secs: 15 },
];
const yearOf = (kind) => YEAR.map((y, i) => (y[1] === kind ? YEAR_FIRST + i : -1)).filter((i) => i >= 0);
NAMES.push(...YEAR.map((y) => y[0]));
for (const e of EVENTS) {
  e.ids = e.scenes.map((n, i) => NAMES.length + i);
  NAMES.push(...e.scenes);
}
const SCENES = NAMES.length;
// An event's scenes are off before it opens and for good once its day is over.
const eventOn = (e, dateKey) => dateKey >= e.from && dateKey <= e.until;
const isOver = (scene, dateKey) => EVENTS.some((e) => e.ids.includes(scene) && dateKey > e.until);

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
// The event scenes for one turn, back to back: today's event first (all its scenes),
// then the others, soonest first, one scene each. What doesn't fit in `room` (ms) goes
// first next time. facesUntil: when a scene with faces has to be done (ms into the turn).
function eventRun(night, dateKey, todayOnly, room, facesUntil) {
  const on = EVENTS.filter((e) => eventOn(e, dateKey)).sort((a, b) => (a.until < b.until ? -1 : 1));
  const today = on.filter((e) => e.day === dateKey);
  const skipped = night.evSkipped || [];
  const rest = todayOnly ? [] : on.filter((e) => e.day !== dateKey).sort((a, b) => skipped.includes(b.name) - skipped.includes(a.name));
  const want = [...today.flatMap((e) => e.ids.map((id) => [e, id])), ...rest.map((e) => [e, null])];
  const run = [];
  const left = [];
  let at = 0;
  for (const [e, id] of want) {
    const end = at + e.secs * 1000;
    if (end > room || (e.faces && end > facesUntil)) {
      left.push(e.name);
      continue;
    }
    run.push({ scene: id == null ? draw(night, 'ev:' + e.name, e.ids) : id, at });
    at = end + EVENT_GAP_MS;
  }
  if (!todayOnly) night.evSkipped = left;
  return run;
}
const EVENT_GAP_MS = 1000; // screens hear from the Mac once a second, so the next one starts right after

// The year-round set: a turn each for the team, the brand, the special events (back to
// back) and a fun one. On an event's own day, events get every other turn.
// -> a scene number, or for events a list of { scene, at } (ms into the turn)
function pickYear(night, turn, live, dateKey, faces, room, facesUntil) {
  const key = (live ? 'l' : 'y') + turn;
  if (key in night.picks) return night.picks[key];
  const today = EVENTS.some((e) => eventOn(e, dateKey) && e.day === dateKey);
  const slots = today ? ['event', 'team', 'today', 'fun'] : ['team', 'brand', 'event', 'creative', 'fun'];
  const slot = slots[(night.step = (night.step || 0) + 1) % slots.length];
  let out;
  if (slot === 'event' || slot === 'today') {
    out = eventRun(night, dateKey, slot === 'today', room, facesUntil);
    if (!out.length) out = null;
  }
  if (out == null) {
    if (slot === 'team' && faces) out = draw(night, 'yTeam', yearOf('team'));
    else if (slot === 'creative') out = draw(night, 'yCreative', yearOf('creative'));
    else if (slot === 'fun' && !live) out = draw(night, 'yQuirky', yearOf('quirky'));
    else out = draw(night, 'yBrand', yearOf('brand'));
  }
  night.picks[key] = out;
  const keys = Object.keys(night.picks);
  if (keys.length > 8) delete night.picks[keys[0]];
  return out;
}
const TEAM_MS = 26e3; // the longest a scene with faces runs (24 s for the elves, up to 26 s in festive-year.js)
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
  if (!f.enabled || midweek || !['pre', 'live'].includes(mode) ) return null;
  const dateKey = (snap.date && snap.date.key) || '';
  const christmas = inSeason(f, dateKey);
  if (!christmas && !f.yearRound) return null;
  const every = Math.max(1, Number(f.everyMinutes) || 3) * 60e3;
  const turn = Math.floor(snap.now / every);
  const n = nightFor(night.store, dateKey);
  // a = everything (Pre-Encounter, and Live unless Settings says otherwise), c = Live without silly or team
  const kind = mode === 'pre' || f.sillyInLive ? 'a' : 'c';
  const fresh = !(kind + turn in n.picks);
  const start = snap.nextEncounter && snap.nextEncounter.startMs;
  const faces =
    !!snap.people &&
    Object.values(snap.people).some((g) => g && g.length) &&
    // Before an Encounter, the whole scene has to fit before the stop.
    (mode === 'live' || !start || start - (turn * every + TEAM_MS) >= TEAM_STOP_MS);
  if (!christmas) {
    const before = n.step;
    const t0 = turn * every;
    // Events stop short of the next turn and of the last minute before preshow.
    const pre = mode === 'pre' && snap.preshow && snap.preshow.startMs ? snap.preshow.startMs - PRESHOW_GUARD_MS - t0 : Infinity;
    const facesUntil = mode === 'live' || !start ? Infinity : start - TEAM_STOP_MS - t0;
    const s = pickYear(n, turn, mode === 'live' && !f.quirkyInLive, dateKey, faces, Math.min(every, pre), facesUntil);
    if (n.step !== before && night.save) night.save();
    const into = snap.now - t0;
    if (!Array.isArray(s)) return { turn, scene: s, into };
    let k = 0;
    while (k + 1 < s.length && into >= s[k + 1].at) k++;
    return { turn: turn + '.' + k, scene: s[k].scene, into: into - s[k].at };
  }
  const teamTurn = kind === 'a' && faces && teamTime(n, snap, every, night.callMs);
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
    yearRound: b.yearRound !== false,
    quirkyInLive: b.quirkyInLive === true,
  };
}

// Buttons for Settings, in groups. Events that are over are left out.
function groups(dateKey) {
  const list = (from, n) => range(n).map((i) => ({ id: from + i, name: NAMES[from + i] }));
  const year = (title, a, b) => ({ title, items: list(YEAR_FIRST + a, b - a) });
  return [
    ...EVENTS.filter((e) => dateKey <= e.until).sort((x, y) => (x.until < y.until ? -1 : 1)).map((e) => ({ title: e.name, items: e.ids.map((id) => ({ id, name: NAMES[id] })) })),
    year('Mission Mentality', 0, 8), year('Love Church', 8, 21), year('Creative departments', 21, 33), year('Quirky', 33, YEAR.length),
    { title: 'Christmas', items: list(0, YEAR_FIRST) },
  ];
}

module.exports = { YEAR, YEAR_FIRST, EVENTS, isOver, groups, DEFAULTS, NAMES, CALM, SCENES, FIRST_TEAM, TEAM_ALL, TEAM_ROLES, TEAM_MIXED, festiveFor, played, clean };

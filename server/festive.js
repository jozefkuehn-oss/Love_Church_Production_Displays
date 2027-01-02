// Animations that cross the screens every few minutes (public/festive*.js draw
// them): the Christmas ones in season, the year-round ones the rest of the year,
// and special events up to their day. This decides when. They play only in
// Pre-Encounter and Live: never in Preshow, and on the Midweek dashboard only when switched on.
// Every screen gets the same turn number, so they all play together.
// off: kinds switched off on the Animations page (see CATS). Christmas has no dates to set: it's December, always.
const DEFAULTS = { enabled: true, everyMinutes: 3, sillyInLive: true, quirkyInLive: false, eventMinutes: 10, off: [], midweek: false };
const CATS = ['events', 'mission', 'love', 'creative', 'team', 'quirky', 'month', 'christmas'];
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
// They play from EVENT_WEEKS before the event (its `starts` if it runs several days, else
// `until`) through `until` (the event's day) and never after it.
// All the ones that are on play back to back, every eventMinutes, ending as preshow starts. secs = how long its scene
// runs (same as quick() in public/festive-year.js).
// day: the date it has its own Encounter or event night; then it leads the rotation.
const EVENTS = [
  { name: 'Prayer & Fasting, Jan 5–7', starts: '2027-01-05', until: '2027-01-07', scenes: ['Prayer & Fasting'], secs: 10 },
  { name: 'Sending Sunday, Jan 10', until: '2027-01-10', day: '2027-01-10', scenes: ['Sending Sunday'], secs: 10 },
  { name: 'Radiant, Jan 14', until: '2027-01-14', day: '2027-01-14', scenes: ['Radiant'], secs: 10 },
  { name: 'Baptism Sunday, Jan 17', until: '2027-01-17', day: '2027-01-17', scenes: ['Baptism Sunday'], secs: 10 },
  { name: 'Leader Appreciation, Jan 21', until: '2027-01-21', day: '2027-01-21', scenes: ['Leader Appreciation'], secs: 18, faces: true },
  { name: 'REV Rally, Jan 6', until: '2027-01-06', day: '2027-01-06', scenes: ['REV sneakers', 'REV RALLY letters', 'REV confetti'], secs: 10 },
];
// The second set, in the order of public/festive-year2.js.
const YEAR2 = [
  ['Passport', 'brand'], ['City lights', 'brand'], ['Doors open', 'brand'], ['One lights many', 'brand'], ['City, Crowd, Church, Core', 'brand'], ['Empty chair', 'brand'],
  ['Shot list', 'creative'], ['Rack focus', 'creative'], ['Fader skyline', 'creative'], ['Beams make the L', 'creative'], ['Slide shuffle', 'creative'], ['Chord chart', 'creative'], ['Photo develops', 'team'], ['Phone reel', 'team'], ['Run of show', 'creative'], ['Paint rollers', 'creative'],
  ['Starting lineup', 'team'], ['Trading cards', 'team'], ['Mission control', 'team'], ['Arrivals board', 'team'], ['Puzzle', 'team'],
  ['Sheep calls the show', 'quirky'], ['Runaway gaff roll', 'quirky'], ['Tiny forklift', 'quirky'], ['Droopy mic stand', 'quirky'], ['Haze machine', 'quirky'],
];
// Each month adds a theme on top of the rest: in that month every fifth turn is one of its own.
// A month without scenes yet simply plays the year-round ones. December is the Christmas season.
const MONTHS = {
  '01': { theme: 'Sent', scenes: [] }, // the Mission Mentality scenes
  '02': { theme: 'Love People', scenes: ['Love notes', 'Candy hearts', 'Paper hearts', 'Team valentines', 'Heart balloon', 'Heartbeat'] },
};
// March to November, in the order of public/festive-year3.js.
const MONTHS_MORE = {
  '03': { theme: 'He Is Risen', scenes: ['Sunrise', 'Stone rolled away', 'Three crosses', 'Lilies', 'Hosanna', 'Friday, Saturday, Sunday'] },
  '04': { theme: 'New Life', scenes: ['Seed to flower', 'April showers', 'Wildflowers', 'Butterfly', 'Rainbow', 'Planted here'] },
  '05': { theme: 'Surrounded', scenes: ['Porch lights', 'Saved you a seat', 'Circle of faces', 'String lights', 'Group chat', 'Triple-braided cord'] },
  '06': { theme: 'Strength', scenes: ['Workshop', 'Campfire', 'To the summit', 'Stronger together', 'Rooted', 'Iron sharpens iron'] },
  '07': { theme: 'On the Road', scenes: ['Road trip', 'Postcards', 'Fireworks', '5S highway exits', 'Map route', 'Road cases'] },
  '08': { theme: 'Get in the Game', scenes: ['Playbook', 'Stadium lights', 'Locker room', 'It’s good', 'Back to school', 'The wave'] },
  '09': { theme: 'Self-Fed', scenes: ['Open Bible', 'S.O.A.P. notebook', 'Morning coffee', '66 books', 'Highlighter', 'Team mugs'] },
  '10': { theme: 'Harvest', scenes: ['Wheat field', 'Falling leaves', 'Pumpkin patch', 'Pumpkin stack', 'Hayride', 'Apple basket'] },
  '11': { theme: 'Grateful', scenes: ['Long table', 'Thank-you notes', 'Thankful jar', 'Turkey on comms', 'Give thanks', 'Pie to share'] },
};
// More events (dates: Planning Center and Creative's SZN 27.1 folders). `event`: more scenes for one above.
const EVENTS2 = [
  { event: 'Radiant, Jan 14', scenes: ['Radiant flowers'] },
  { event: 'Baptism Sunday, Jan 17', scenes: ['Baptism ripples'] },
  { name: 'REV Rally, Feb 10', until: '2027-02-10', day: '2027-02-10', scenes: ['REV graffiti wall', 'REV scoreboard', 'REV skateboard drop'], secs: 10 },
  { name: 'Relationship Sunday, Feb 14', until: '2027-02-14', day: '2027-02-14', scenes: ['Relationship Sunday'], secs: 10 },
  { name: 'VALOR Night, Feb 18', until: '2027-02-18', day: '2027-02-18', scenes: ['VALOR shield wall', 'VALOR forged'], secs: 10 },
  { name: 'Communion Sunday, Feb 21', until: '2027-02-21', day: '2027-02-21', scenes: ['Communion Sunday'], secs: 10 },
  { name: 'All-In Leadership Night, Feb 25', until: '2027-02-25', day: '2027-02-25', scenes: ['All-In Leadership Night'], secs: 10 },
  { name: 'Annual Report Sunday, Feb 28', until: '2027-02-28', day: '2027-02-28', scenes: ['Annual Report Sunday'], secs: 10 },
  { name: 'Heart & Soul, Mar 26', until: '2027-03-26', day: '2027-03-26', scenes: ['Heart & Soul vinyl'], secs: 10 },
];
// After February, in the order of public/festive-year3.js. Dates: Creative's SZN 27.1 folders (Dec 2026); not in
// Planning Center yet, so check them there before they start. Holidays (from the calendar) only play the week before.
const EVENTS3 = [
  { name: 'REV Baptism Night, Mar 10', until: '2027-03-10', day: '2027-03-10', scenes: ['REV Baptism Night pool', 'REV old life, new life'], secs: 10 },
  { name: 'Baby Dedication Sunday, Mar 14', until: '2027-03-14', day: '2027-03-14', scenes: ['Baby Dedication Sunday'], secs: 10 },
  { name: 'Palm Sunday, Mar 21', until: '2027-03-21', day: '2027-03-21', scenes: ['Palm Sunday'], secs: 10 },
  { name: 'Easter Team Rally, Mar 25', until: '2027-03-25', day: '2027-03-25', scenes: ['Easter Team Rally'], secs: 10 },
  { name: 'Easter Sunday, Mar 28', until: '2027-03-28', day: '2027-03-28', scenes: ['Easter sunrise', 'Easter stone rolled away', 'Easter lilies'], secs: 10 },
  { name: 'REV Rally, Apr 7', until: '2027-04-07', day: '2027-04-07', scenes: ['REV scoreboard, April', 'REV skateboard drop, April'], secs: 10 },
  { name: 'Next Steps Sunday, Apr 11', until: '2027-04-11', day: '2027-04-11', scenes: ['Next Steps Sunday'], secs: 10 },
  { name: 'Next Gen Sunday, Apr 18', until: '2027-04-18', day: '2027-04-18', scenes: ['Next Gen Sunday'], secs: 10 },
  { name: 'All-In Leadership Night, Apr 22', until: '2027-04-22', day: '2027-04-22', scenes: ['All-In Leadership Night, April'], secs: 10 },
  { name: 'Mother’s Day, May 9', until: '2027-05-09', day: '2027-05-09', scenes: ['Mother’s Day'], secs: 10, weeks: 1 },
  { name: 'Father’s Day, Jun 20', until: '2027-06-20', day: '2027-06-20', scenes: ['Father’s Day'], secs: 10, weeks: 1 },
  { name: 'Fourth of July', until: '2027-07-04', day: '2027-07-04', scenes: ['Fourth of July'], secs: 10, weeks: 1 },
  { name: 'Thanksgiving, Nov 25', until: '2027-11-25', day: '2027-11-25', scenes: ['Thanksgiving'], secs: 10, weeks: 1 },
];
const EVENT_WEEKS = 6; // Jozef, Dec 29, 2026
for (const e of EVENTS) setFrom(e);
function setFrom(e) {
  e.from = new Date(Date.parse((e.starts || e.until) + 'T12:00:00Z') - (e.weeks || EVENT_WEEKS) * 7 * 86400e3).toISOString().slice(0, 10);
}
const KIND = {}; // scene number -> kind
const idOf = (list) => list.map((n) => NAMES.push(n) - 1);
idOf(YEAR.map((y) => y[0])).forEach((id, i) => (KIND[id] = YEAR[i][1]));
for (const e of EVENTS) e.ids = idOf(e.scenes);
const YEAR2_FIRST = NAMES.length;
idOf(YEAR2.map((y) => y[0])).forEach((id, i) => (KIND[id] = YEAR2[i][1]));
for (const k of Object.keys(MONTHS).sort()) MONTHS[k].ids = idOf(MONTHS[k].scenes);
for (const e of EVENTS2) {
  const ids = idOf(e.scenes);
  if (!e.event) { EVENTS.push({ ...e, ids }); setFrom(EVENTS[EVENTS.length - 1]); }
  else EVENTS.find((x) => x.name === e.event).ids.push(...ids);
}
for (const k of Object.keys(MONTHS_MORE).sort()) MONTHS[k] = { ...MONTHS_MORE[k], ids: idOf(MONTHS_MORE[k].scenes) };
for (const e of EVENTS3) { EVENTS.push({ ...e, ids: idOf(e.scenes) }); setFrom(EVENTS[EVENTS.length - 1]); }
const yearOf = (kind) => Object.keys(KIND).filter((id) => KIND[id] === kind).map(Number);
const monthOf = (dateKey) => (MONTHS[String(dateKey).slice(5, 7)] || { ids: [] }).ids;
const SCENES = NAMES.length;
const MISSION = 8; // the first scenes of YEAR are Mission Mentality, the other brand ones Love Church
// An event's scenes are off before it opens and for good once its day is over.
const eventOn = (e, dateKey) => dateKey >= e.from && dateKey <= e.until;
const isOver = (scene, dateKey) => EVENTS.some((e) => e.ids.includes(scene) && dateKey > e.until);
// A month's own scenes only exist in that month: not in the rotation and not under Play one now.
const wrongMonth = (scene, dateKey) => (scene < YEAR_FIRST && String(dateKey).slice(5, 7) !== '12') || Object.keys(MONTHS).some((k) => MONTHS[k].ids.includes(scene) && k !== String(dateKey).slice(5, 7));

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
// Event announcements have their own clock: all the upcoming events play back to back,
// soonest first, timed so the last one ENDS just as preshow starts, and every
// `eventMinutes` counted back from there. One scene each, always (Jozef, Dec 29, 2026),
// also on the event's own day; an event with several takes turns from run to run.
const EVENT_GAP_MS = 0; // no pause: the next one slides in as the last one slides out (Jozef, Dec 29, 2026)
const EVENT_END_MS = 1000; // the last one is off the screen this long before preshow
const runLength = (list) => list.reduce((ms, e) => ms + e.secs * 1000 + EVENT_GAP_MS, -EVENT_GAP_MS);
// The run that ends at `endMs`: [{ scene, from, to }] in clock time. It's settled when it
// starts and kept, so every screen plays the same one. If the screens only get there late
// (Live began in the middle of it), the furthest events are left out and it still ends on time.
function eventRun(night, endMs, everyMs, now, dateKey) {
  const key = 'e' + endMs;
  const list = EVENTS.filter((x) => eventOn(x, dateKey))
    .sort((a, b) => (a.until < b.until ? -1 : 1))
    .map((e) => ({ secs: e.secs, e }));
  const stop = endMs - EVENT_END_MS;
  while (list.length && runLength(list) > everyMs - EVENT_END_MS) list.pop();
  if (key in night.picks) return { run: night.picks[key], from: night.picks[key].length ? night.picks[key][0].from : stop };
  if (now < stop - runLength(list)) return { run: null, from: stop - runLength(list) }; // not yet
  while (list.length && now - (stop - runLength(list)) > 1000) list.pop();
  let at = stop - runLength(list);
  const run = list.map((x) => {
    const from = at;
    at += x.secs * 1000 + EVENT_GAP_MS;
    return { scene: draw(night, 'ev:' + x.e.name, x.e.ids), from, to: from + x.secs * 1000 };
  });
  remember(night, key, run);
  return { run, from: run.length ? run[0].from : stop, fresh: true };
}
function remember(night, key, value) {
  night.picks[key] = value;
  const keys = Object.keys(night.picks);
  if (keys.length > 8) delete night.picks[keys[0]];
}

// The year-round set between events: a turn each for the team, the brand, a creative
// department, a quirky one and, if this month has its own scenes, the month's theme.
function pickYear(night, turn, live, faces, month, off = []) {
  const key = (live ? 'l' : 'y') + turn;
  if (key in night.picks) return night.picks[key];
  const on = (c) => !off.includes(c);
  const bags = {
    yTeam: on('team') && faces ? yearOf('team') : [],
    yBrand: yearOf('brand').filter((id) => on(catOf(id))),
    yCreative: on('creative') ? yearOf('creative') : [],
    yQuirky: on('quirky') && !live ? yearOf('quirky') : [],
    yMonth: on('month') ? month : [],
  };
  const slots = ['yTeam', 'yBrand', 'yCreative', 'yQuirky', ...(bags.yMonth.length ? ['yMonth'] : [])];
  let slot = slots[(night.step = (night.step || 0) + 1) % slots.length];
  // Nothing of that kind right now: one of the others instead.
  if (!bags[slot].length) slot = ['yBrand', 'yCreative', 'yMonth', 'yTeam', 'yQuirky'].find((k) => bags[k].length);
  if (!slot) return null;
  // A kind just switched off leaves the bag too.
  night.bags[slot] = (night.bags[slot] || []).filter((id) => bags[slot].includes(id));
  const scene = draw(night, slot, bags[slot]);
  remember(night, key, scene);
  return scene;
}
const TEAM_MS = 26e3; // the longest a scene with faces runs (24 s for the elves, up to 26 s in festive-year.js)
const TEAM_STOP_MS = 5 * 60e3; // team elves pause 5 min before the start (6:25 for 6:30), then can play again in Live
const TEST_MS = 60e3;
const PRESHOW_GUARD_MS = 60e3; // only the event run may use the last minute before preshow

// Christmas is December by the calendar, and nothing can stretch it: not a saved date, and not a rehearsal
// on a December day (Jan 2, 2027: they were still playing). `today` is the real date, when known.
const isDecember = (dateKey) => String(dateKey || '').slice(5, 7) === '12';
const inSeason = (dateKey, today) => isDecember(dateKey) && isDecember(today || dateKey);

// Jozef's hard rule: NO animation in Preshow, ever. Only Pre-Encounter and Live. The screens
// check it again themselves (public/festive.js).
function isPreshowNow(snap, mode) {
  // isPreshow matters too: a dashboard without a Preshow layout shows Live then.
  if (mode === 'preshow' || snap.isPreshow) return true;
  const p = snap.preshow;
  return !!p && p.state !== 'waiting';
}
// Everything but the event run also stays off for the last minute before preshow.
function nearPreshow(snap, mode) {
  return mode === 'pre' && Number.isFinite(snap.nextPreshowMs) && snap.nextPreshowMs - snap.now <= PRESHOW_GUARD_MS;
}

// What to tell a screen: { turn, scene, into } or null (nothing; stop if playing).
// night: { store, callMs, save } from server/index.js.
function festiveFor(settings, test, snap, mode, midweek, night, realNow = Date.now()) {
  if (isPreshowNow(snap, mode)) return null;
  // "Play one now" in Settings also works midweek and out of season.
  if (test && realNow - test.at < TEST_MS) return { turn: 'test-' + test.at, scene: test.scene, into: realNow - test.at };
  const f = { ...DEFAULTS, ...(settings || {}) };
  if (!f.enabled || (midweek && f.midweek !== true) || !['pre', 'live'].includes(mode)) return null;
  const dateKey = (snap.date && snap.date.key) || '';
  // On the Midweek dashboard (a switch, off unless Jozef turns it on) everything may play, like before an Encounter.
  if (midweek) mode = 'pre';
  const off = Array.isArray(f.off) ? f.off : [];
  const christmas = inSeason(dateKey, night.today) && !off.includes('christmas');
  const every = Math.max(1, Number(f.everyMinutes) || 3) * 60e3;
  const turn = Math.floor(snap.now / every);
  const n = nightFor(night.store, dateKey);
  // a = everything (Pre-Encounter, and Live unless Settings says otherwise), c = Live without silly or team
  const kind = mode === 'pre' || f.sillyInLive ? 'a' : 'c';
  const fresh = !(kind + turn in n.picks);
  const start = snap.nextEncounter && snap.nextEncounter.startMs;
  const faces =
    !!snap.people &&
    // Midweek the faces are the next team up, never last Sunday's.
    !(midweek && snap.plan && snap.plan.date < dateKey) &&
    Object.values(snap.people).some((g) => g && g.length) &&
    // Before an Encounter, the whole scene has to fit before the stop.
    (mode === 'live' || !start || start - (turn * every + TEAM_MS) >= TEAM_STOP_MS);
  const t0 = turn * every;
  // Events first: they own the screens while their run lasts, in any season.
  if (!off.includes('events') && EVENTS.some((e) => eventOn(e, dateKey))) {
    const ev = Math.max(1, Number(f.eventMinutes) || 10) * 60e3;
    if (Number.isFinite(snap.nextPreshowMs)) n.evAnchor = snap.nextPreshowMs; // after the last preshow, keep the same rhythm
    const anchor = n.evAnchor || 0;
    const end = anchor - Math.floor((anchor - snap.now) / ev) * ev; // the next end time, now or later
    const next = eventRun(n, end, ev, snap.now, dateKey);
    if (next.fresh && night.save) night.save();
    const now = (next.run || []).filter((x) => snap.now >= x.from).pop();
    if (now) return { turn: 'e' + end + '.' + next.run.indexOf(now), scene: now.scene, into: snap.now - now.from };
    // Other animations keep clear: none that would still be on when the run starts, and
    // none whose turn came up during a run.
    if (t0 + TEAM_MS + EVENT_GAP_MS > next.from) return null;
    const before = n.picks['e' + (end - ev)];
    if (before && before.length && t0 >= before[0].from && t0 < before[before.length - 1].to) return null;
  }
  if (nearPreshow(snap, mode)) return null;
  if (!christmas) {
    const before = n.step;
    const s = pickYear(n, turn, mode === 'live' && !f.quirkyInLive, faces, monthOf(dateKey), off);
    if (n.step !== before && night.save) night.save();
    return s == null ? null : { turn, scene: s, into: snap.now - t0 };
  }
  const teamTurn = kind === 'a' && faces && teamTime(n, snap, every, night.callMs);
  const scene = pick(n, turn, kind, teamTurn);
  if (fresh && night.save) night.save();
  return { turn, scene, into: snap.now - turn * every };
}

function clean(v) {
  const b = v || {};
  return {
    enabled: b.enabled !== false,
    everyMinutes: Math.max(1, Math.min(60, Number(b.everyMinutes) || DEFAULTS.everyMinutes)),
    sillyInLive: b.sillyInLive !== false,
    quirkyInLive: b.quirkyInLive === true,
    eventMinutes: Math.max(3, Math.min(60, Number(b.eventMinutes) || DEFAULTS.eventMinutes)),
    midweek: b.midweek === true,
    off: CATS.filter((c) => Array.isArray(b.off) && b.off.includes(c)),
  };
}

// About how long a scene is on the screen (the screens know exactly; faces run longer).
function lastsMs(id) {
  const e = EVENTS.find((x) => x.ids.includes(id));
  return e ? e.secs * 1000 : TEAM_ALL.includes(id) || KIND[id] === 'team' ? TEAM_MS : 16e3;
}
const catOf = (id) => (KIND[id] !== 'brand' ? KIND[id] : id < YEAR_FIRST + MISSION ? 'mission' : 'love');
// For the Animations page: every animation that can play now, by kind. Events that are over, the other months
// and Christmas outside December are left out (all: previews only).
function groups(dateKey, all) {
  const list = (from, n) => range(n).map((i) => ({ id: from + i, name: NAMES[from + i] }));
  // Listed under the switch that controls it: one with the team's faces is always under Team faces.
  const kinds = () => [['mission', 'Mission Mentality'], ['love', 'Love Church'], ['creative', 'Creative departments'], ['team', 'Team faces'], ['quirky', 'Quirky']]
    .map(([cat, title]) => ({ cat, title, items: Object.keys(KIND).map(Number).filter((id) => catOf(id) === cat).map((id) => ({ id, name: NAMES[id] })) }));
  const month = (k) => `${new Date(2027, k - 1, 1).toLocaleString('en-US', { month: 'long' })}: ${MONTHS[k].theme}`;
  return [
    ...EVENTS.filter((e) => dateKey <= e.until).sort((x, y) => (x.until < y.until ? -1 : 1)).map((e) => ({ cat: 'events', title: e.name, from: e.from, until: e.until, on: eventOn(e, dateKey), items: e.ids.map((id) => ({ id, name: NAMES[id] })) })),
...kinds(),
    ...Object.keys(MONTHS).filter((k) => MONTHS[k].ids.length && (all || k === dateKey.slice(5, 7))).sort().map((k) => ({ cat: 'month', title: month(k), items: MONTHS[k].ids.map((id) => ({ id, name: NAMES[id] })) })),
    ...(all || isDecember(dateKey) ? [{ cat: 'christmas', title: 'Christmas', items: list(0, YEAR_FIRST) }] : []),
  ];
}
// The next month with its own animations: { month: 'February', theme: 'Love People' }
function nextTheme(dateKey) {
  const m = Number(String(dateKey).slice(5, 7));
  for (let i = 1; i <= 12; i++) {
    const k = ((m - 1 + i) % 12) + 1, t = MONTHS[String(k).padStart(2, '0')];
    if (t && t.ids.length) return { month: new Date(2027, k - 1, 1).toLocaleString('en-US', { month: 'long' }), theme: t.theme };
  }
  return null;
}
// "Love People", or '' for a month without its own animations.
const monthTheme = (dateKey) => { const m = MONTHS[String(dateKey).slice(5, 7)]; return m && m.ids.length ? m.theme : ''; };

module.exports = { wrongMonth, MONTHS, YEAR2, YEAR, YEAR_FIRST, EVENTS, isOver, groups, DEFAULTS, NAMES, CALM, SCENES, FIRST_TEAM, TEAM_ALL, TEAM_ROLES, TEAM_MIXED, festiveFor, played, clean, lastsMs, nextTheme, monthTheme, isDecember, TEST_MS, runMs: (dateKey) => runLength(EVENTS.filter((e) => eventOn(e, dateKey))) };

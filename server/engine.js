// The live state engine. Every second it works out where we are in the day
// (which Encounter, which plan item, how long is left, whether we'll make the
// stream end) and builds one snapshot that every display renders.
const path = require('path');
const fs = require('fs');
const { parts, zoned } = require('./time');
const { fetchPlan, fetchHosts, fetchTeamRosters, fetchWeek, fetchUpcoming, todaysEvent } = require('./sources/pco');
const { dayRows, attention, presetsOf } = require('./schedule');
const { DEFAULT_EVENT_TYPES } = require('./defaults');
const { cache: photoCache } = require('./sources/photocache');
const ghPhotos = require('./sources/ghphotos');
const ghSongs = require('./sources/ghsongs');
const { syncPhotos } = require('./sources/slack');
const { makeProPresenter } = require('./sources/propresenter');
const { makeWireless } = require('./sources/wireless');
const { makeShure } = require('./sources/shure');
const { parseMicNotes } = require('./micnotes');
const sample = require('./seed/sample');
const photos = require('./photos');

const SEED_PHOTO_DIR = path.join(__dirname, 'seed', 'photos');

// ---------- text helpers ----------

// "[Shortened] Wild Rushing Wind (Live)" -> "wild rushing wind"
function songKey(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const timeToken = (h, m) => `${+h}:${m || '00'}`;

// Item titles carry per-Encounter variations:
//   "Host [Jordan | MJ | Jordan]"  -> the name for this Encounter (by order)
//   "Message | 10A + 11:45A"       -> only in the 10:00 and 11:45 Encounters
function resolveTitle(title, encLabel, encIndex) {
  let t = String(title);
  let include = true;
  const pipe = t.match(/\s\|\s*([0-9:apm +&,]+)$/i);
  if (pipe) {
    const toks = [...pipe[1].matchAll(/(\d{1,2})(?::(\d{2}))?\s*a/gi)].map((m) => timeToken(m[1], m[2]));
    if (toks.length) {
      include = toks.includes(encLabel);
      t = t.slice(0, pipe.index).trim();
    }
  }
  t = t.replace(/\[([^\]]*\|[^\]]*)\]/g, (_, inner) => {
    const opts = inner.split('|').map((s) => s.trim());
    return `[${opts[Math.min(encIndex, opts.length - 1)]}]`;
  });
  return { title: t, include };
}

// The Encounters an item's title names, however it's written: "Message Details
// [10 + 11:45]", "8:30A Message [Kap]", "11:45a Message Notes [Clyde]". Only
// times that are this day's Encounters count. None named means all of them.
function encountersIn(title, labels) {
  const found = [...String(title || '').matchAll(/(?<![\d:.])(\d{1,2})(?::(\d{2}))?(?![\d:.])/g)].map((m) => timeToken(m[1], m[2]));
  return (labels || []).filter((l) => found.includes(l));
}
// "[Kap]" or "[PT]" in a title: who is teaching, without the times.
const teacherIn = (title) => [...String(title || '').matchAll(/\[([^\]]*)\]/g)].map((m) => m[1]).filter((t) => !/\d|encounter/i.test(t)).join(' ').trim().toLowerCase();

const hmToMin = (hm) => {
  const [h, m] = String(hm).split(':').map(Number);
  return h * 60 + (m || 0);
};

const POSITION_ORDER = [
  'Worship Leader', 'MD', 'Music Director', 'Frontline', 'Vocals', 'Keys', 'Piano', 'Drums',
  'Bass Guitar', 'Acoustic Guitar', 'Rhythm Electric Guitar', 'Lead Electric Guitar', 'Electric Guitar',
];
// Face-card order and labels follow Planning Center's teams.
const PRODUCTION_ORDER = [
  'FOH Audio Engineer', 'Monitor Engineer', 'Broadcast Audio', 'ProPresenter Operator',
  'Broadcast ProPresenter Operator', 'Lighting Director', 'Lighting Operator',
];
const SERVICE_ORDER = ['Service Producer', 'Stage Manager', 'Floor Manager'];
const BROADCAST_ORDER = [
  'Cam 1', 'Cam 2', 'Cam 3', 'Cam 4', 'Cam 5', 'Cam 6', 'Cam 7',
  'Video Director', 'Technical Director', 'Broadcast Producer',
];
const COMMS_ORDER = ['Encounter Host', 'Online Host', 'Online Co-Host', 'Bible Teacher', 'TIP Host'];

// Handhelds, the teaching mic and belt packs: the mics that move between people.
const SPOKEN_MICS = ['HH-1', 'HH-2', 'TEACH', 'BP-1', 'BP-2'];

// Who stays to record an unstreamed Encounter (the 11:45), by PCO position.
const RECORD_CREW = ['Cam 1', 'Cam 2', 'Cam 3', 'Broadcast ProPresenter Operator', 'Broadcast Audio', 'Broadcast Producer'];
// Dashboards that skip Preshow (Pre-Encounter straight to Live) for a recording.
const RECORD_SKIP_PRESHOW = ['broadcast', 'broadcast-audio'];

const DEFAULT_PRESHOW_POINTS = '• Welcome\n• 1, 2, 5\n• Take A Next Step!\n• Pitch to :30 Countdown';

const SHORT = {
  'Worship Leader': 'WORSHIP LEADER', MD: 'MD', 'Bass Guitar': 'BASS', 'Acoustic Guitar': 'AG', Frontline: 'FRONTLINE',
  Keys: 'KEYS', Drums: 'DRUMS', 'Rhythm Electric Guitar': 'RHYTHM EG', 'Lead Electric Guitar': 'LEAD EG',
  'Video Director': 'TECHNICAL DIRECTOR', 'Broadcast Producer': 'BROADCAST PRODUCER',
  'FOH Audio Engineer': 'FOH AUDIO', 'Broadcast Audio': 'BROADCAST AUDIO', 'ProPresenter Operator': 'FOH PROP',
  'Broadcast ProPresenter Operator': 'BROADCAST PROP', 'Lighting Operator': 'LIGHTING',
  'Encounter Host': 'ENCOUNTER HOST', 'Online Host': 'ONLINE HOST', 'Online Co-Host': 'ONLINE CO-HOST',
};
const short = (p) => (SHORT[p] || p).toUpperCase();

function initials(name) {
  const p = String(name).replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean);
  if (!p.length) return '?';
  return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}

// ---------- engine ----------

function makeEngine({ config, db, clock, log }) {
  let plan = null;
  let planSource = 'none';
  let planError = '';
  let planFetchedAt = 0;
  let slackPhotos = {};
  let slackError = '';
  let slackSyncedAt = 0;
  const aud = makeProPresenter('auditorium');
  const bc = makeProPresenter('broadcast');
  const wireless = makeWireless();
  const shure = makeShure();
  let lastWirelessRows = [];
  let lastHandhelds = [];
  const receiverHosts = () => ((cfg().wireless || {}).receivers || []).filter((r) => r && r.host && r.enabled !== false).map((r) => r.host);
  const tracking = { encLabel: null, index: null, startedAt: null };
  let anchor = null; // last ProPresenter match { enc, index, at }
  const propChange = { name: '', at: 0 }; // when the auditorium presentation last changed

  const cfg = () => config.data;
  const d = () => db.data;

  // ---- data loading ----
  function loadSample() {
    plan = structuredClone(sample.plan);
    planSource = 'sample';
    planError = '';
    clock.setDemo(sample.date);
    // Seed song bank + wireless assignments the first time.
    for (const [k, v] of Object.entries(sample.songs)) if (!d().songs[k]) d().songs[k] = v;
    if (!d().wireless) d().wireless = structuredClone(sample.wireless);
    else if (Object.values(d().wireless).some((a) => a && sample.oldWirelessMics.includes(a.mic)) && Object.values(d().wireless).every((a) => !a || !a.mic || a.mic === 'WIRED' || sample.oldWirelessMics.includes(a.mic))) {
      d().wireless = structuredClone(sample.wireless);
    }
    db.save();
  }

  async function refreshPlan() {
    if (cfg().sampleMode) return loadSample();
    const p = cfg().pco;
    if (!p.appId || !p.secret) {
      planError = 'Planning Center is not connected yet (Settings).';
      if (!plan) loadSample();
      return;
    }
    try {
      const today = parts(clock.now(), cfg().timezone).dateKey;
      // An event night (REV, All-In, VALOR, Radiant…) runs its own plan today.
      const ev = await todaysEvent(p, today, cfg().timezone, p.eventServiceTypes || DEFAULT_EVENT_TYPES).catch(() => null);
      const next = await fetchPlan(p, today, cfg().timezone, ev ? ev.id : undefined);
      if (ev) next.event = { name: ev.name.replace(/\s*\|.*$/, '').trim() };
      if (ev && (!plan || plan.serviceTypeId !== ev.id)) log(`Today is ${ev.name}: running its plan.`);
      plan = next;
      planSource = 'planningcenter';
      planError = '';
      planFetchedAt = Date.now();
      if (!d().wireless) {
        d().wireless = structuredClone(sample.wireless);
        db.save();
      }
    } catch (e) {
      planError = e.message;
      log('Planning Center refresh failed: ' + e.message);
      if (!plan) loadSample();
    }
  }

  // Usual Encounter / Online hosts from Planning Center (refreshed with photos).
  let hosts = [];
  let teamRosters = { teams: {}, positions: {}, photos: {} }; // everyone assigned in PCO, by team and position
  let pcoPhotos = {}; // name -> local copy of their Planning Center photo
  let weekEvents = []; // this week's plans / events for the midweek screen
  let upcoming = []; // events in Planning Center, next 60 days (Schedule page)
  let ghSlackPhotos = {}; // name -> Slack photo refreshed weekly via GitHub (newer than the starter)
  async function refreshHosts() {
    const p = cfg().pco;
    if (cfg().sampleMode || !p.appId || !p.secret) return;
    try {
      hosts = await fetchHosts(p);
    } catch (e) {
      log('Planning Center hosts list failed: ' + e.message);
    }
    try {
      teamRosters = await fetchTeamRosters({ ...p, serviceTypeId: (plan && plan.serviceTypeId) || p.serviceTypeId });
      const { photos: got, changed } = await photoCache('pco', Object.entries(teamRosters.photos || {}).map(([name, url]) => ({ name, url })));
      pcoPhotos = got;
      if (changed) log(`Planning Center photos: ${changed} new or changed`);
    } catch (e) {
      log('Planning Center team rosters failed: ' + e.message);
    }
  }

  async function refreshWeek() {
    const p = cfg().pco;
    if (cfg().sampleMode || !p.appId || !p.secret) return;
    try {
      weekEvents = await fetchWeek(p);
    } catch (e) {
      log('This week’s events failed: ' + e.message);
    }
    try {
      upcoming = await fetchUpcoming(p, cfg().timezone, p.eventServiceTypes || DEFAULT_EVENT_TYPES);
    } catch (e) {
      log('Upcoming events failed: ' + e.message);
    }
  }

  // Weekly Slack refresh (scheduled task → GitHub → here). Checked hourly.
  async function refreshGhPhotos() {
    try {
      const { photos: got, changed } = await ghPhotos.sync();
      ghSlackPhotos = got;
      if (changed) log(`Slack photos from the weekly refresh: ${changed} new or changed`);
    } catch (e) {
      log('Weekly Slack photo check failed: ' + e.message);
    }
  }

  // Song bank from the song repository (GitHub), hourly.
  let songsKept = [];
  async function refreshGhSongs() {
    if (cfg().sampleMode) return;
    try {
      const r = await ghSongs.sync(db);
      songsKept = r.kept;
      if (r.added.length || r.updated.length) log(`Song bank: added ${r.added.length} (${r.added.join(', ')}), updated ${r.updated.length} (${r.updated.join(', ')})`);
    } catch (e) {
      log('Song bank check failed: ' + e.message);
    }
  }

  async function refreshPhotos() {
    refreshGhPhotos();
    refreshGhSongs();
    const token = cfg().slack.botToken;
    if (!token || !plan) return;
    try {
      // Everyone on this week's plan plus everyone on the teams in PCO, so
      // subs have their photos too.
      const names = [...new Set([...plan.people.map((p) => p.name), ...Object.values(teamRosters.teams || {}).flat()])];
      const { photos: got, changed } = await syncPhotos(token, names, d().nameMap || {});
      slackPhotos = { ...slackPhotos, ...got };
      if (changed) log(`Slack photos: ${changed} new or changed`);
      slackSyncedAt = Date.now();
      slackError = '';
    } catch (e) {
      slackError = e.message;
      log('Slack photo sync failed: ' + e.message);
    }
  }

  function startLoops() {
    // Hosts + team rosters (and their PCO photos) first, so the Slack sync
    // also covers everyone on the teams.
    refreshPlan().then(refreshHosts).then(refreshPhotos).then(refreshWeek);
    setInterval(() => refreshHosts().then(refreshWeek), 3600e3);
    setInterval(() => refreshPlan(), Math.max(1, cfg().pco.refreshMinutes || 5) * 60e3);
    setInterval(() => refreshPhotos(), 3600e3); // hourly: only changed photos download
    aud.start(() => cfg().propresenter.auditorium, cfg().propresenter.pollMs || 1000);
    bc.start(() => cfg().propresenter.broadcast, (cfg().propresenter.pollMs || 1000) * 2);
    shure.configure(receiverHosts());
  }

  function restartWireless() {
    shure.configure(receiverHosts());
  }

  function restartProPresenter() {
    aud.start(() => cfg().propresenter.auditorium, cfg().propresenter.pollMs || 1000);
    bc.start(() => cfg().propresenter.broadcast, (cfg().propresenter.pollMs || 1000) * 2);
  }

  // ---- schedule ----
  function encountersFor(dateKey) {
    const today = plan && plan.date === dateKey ? plan : null;
    return dayRows({ schedule: d().schedule, date: dateKey, times: today && today.times, typeId: today && today.serviceTypeId, isEvent: !!(today && today.event) });
  }

  // The days ahead as the screens will run them: the next Sunday, every event
  // in Planning Center, and dates only the Schedule knows. `sch` = a draft from
  // the Schedule page (not saved yet), else the saved schedule.
  function daysAhead(sch, now) {
    const s = sch || d().schedule;
    const tz = cfg().timezone;
    const at = now || clock.now();
    const today = parts(at, tz).dateKey;
    const tomorrow = parts(at + 86400e3, tz).dateKey;
    const by = new Map();
    for (const u of upcoming) by.set(u.date, { date: u.date, name: u.name, typeId: u.typeId, times: u.times, isEvent: true });
    if (plan && plan.date) by.set(plan.date, { ...(by.get(plan.date) || {}), date: plan.date, name: plan.event ? plan.event.name : 'Sunday Encounters', typeId: plan.serviceTypeId, times: plan.times, isEvent: !!plan.event, plan });
    for (const [date, o] of Object.entries(s.overrides || {})) {
      if (!by.has(date)) by.set(date, { date, name: String(o.name || 'Special event').replace(/\bagape\b/gi, 'Radiant'), typeId: o.typeId || '', times: null, isEvent: true });
      by.get(date).override = !!(o.encounters && o.encounters.length);
    }
    return [...by.values()]
      .filter((x) => x.date >= today)
      .sort((x, y) => (x.date < y.date ? -1 : 1))
      .map((x) => {
        const rows = dayRows({ schedule: s, date: x.date, times: x.times, typeId: x.typeId, isEvent: x.isEvent });
        const labels = rows.map((r) => r.label);
        const noon = zoned(x.date, '12:00', tz);
        return {
          ...x, rows, soon: x.date === today || x.date === tomorrow,
          when: x.date === today ? 'Today' : new Date(noon).toLocaleDateString('en-US', { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric' }),
          notes: (l) => String(messageNotes([], l, labels).text || ''),
        };
      });
  }
  // What still needs a person, for the next 7 days. Worked out every 5 seconds.
  let attCache = { at: 0, list: [] };
  function needsAttention(sch, now) {
    if (cfg().sampleMode) return [];
    if (!sch && Math.abs(now - attCache.at) < 5000) return attCache.list;
    const last = parts(now + 7 * 86400e3, cfg().timezone).dateKey;
    const got = attention({ days: daysAhead(sch, now).filter((x) => x.date <= last), songs: d().songs, songKey, hidden: d().attentionHidden, off: (sch || d().schedule || {}).attentionOff, pcoError: planError });
    if (!sch) attCache = { at: now, list: got };
    return got;
  }
  function scheduleOverview(sch) {
    const now = clock.now();
    return {
      today: parts(now, cfg().timezone).dateKey,
      presets: presetsOf(sch || d().schedule),
      days: daysAhead(sch, now).map(({ plan: _p, notes: _n, soon: _s, ...x }) => x),
      attention: needsAttention(sch || d().schedule, now),
      connected: !!plan && planSource === 'planningcenter' && !planError,
    };
  }
  const fmtHM = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const plus = (hm, n) => fmtHM(hmToMin(hm) + n);

  // Message notes: what was typed on the Live page for this Sunday wins;
  // otherwise the "Details" of the plan's Message item in Planning Center
  // (the one for this Encounter if it has notes, else any Message item that does).
  // The Message notes page adds a last line for us, "Slide IDs (...): MN-7KQ2F4:3
  // MN-B8XW2C:5": the slide labeled MN-7KQ2F4 goes with line 3 of the notes. It
  // never shows on the screens. FOH's slides are pictures with no text, so this
  // is how the notes follow them, whatever else is added to the deck.
  function readSlideIds(text) {
    const m = /^[ \t]*Slide IDs\b[^\n]*?:[ \t]*((?:MN-[0-9A-Z]{6}:\d+[ \t]*)+)$/im.exec(text);
    if (!m) return { text, slides: null };
    const slides = {};
    for (const p of m[1].trim().split(/\s+/)) { const [id, line] = p.split(':'); slides[id.toUpperCase()] = Number(line); }
    return { text: (text.slice(0, m.index) + text.slice(m.index + m[0].length)).trim(), slides };
  }
  // With different teachers in one morning, each Encounter gets its own: the item
  // that names its time wins, then one that names no time. Another teacher's notes
  // are never shown in their place.
  function messageNotes(encItems, enc, labels) {
    const manual = d().messageNotes;
    if (manual && plan && manual.date === plan.date && String(manual.text || '').trim()) return { text: manual.text, source: 'manual', title: '' };
    // "Message Details" and "8:30 + 10a Message Notes" both count, and come before anything else with "message" in its name.
    const rank = (it) => (/^\s*message\b|\bmessage (notes|details)\b/i.test(it.title) ? 0 : 1);
    const named = ((plan && plan.items) || []).filter((it) => it.type !== 'header' && /\bmessage\b/i.test(it.title || '')).sort((a, b) => rank(a) - rank(b));
    const all = named.filter((it) => it.details), none = { text: '', source: '', title: '' };
    if (!all.length) return none;
    const forEnc = (it) => encountersIn(it.title, labels);
    if (enc && named.some((it) => forEnc(it).length)) {
      const own = named.filter((it) => forEnc(it).includes(enc)), open = all.filter((it) => !forEnc(it).length);
      let it = own.find((x) => x.details) || open[0];
      // This Encounter's item is empty: only borrow notes marked with the same teacher's name.
      if (!it) { const who = own.length ? teacherIn(own[0].title) : ''; it = who ? all.find((x) => teacherIn(x.title) === who) : null; }
      return it ? { ...readSlideIds(it.details), source: 'pco', title: it.title } : none;
    }
    const ids = new Set((encItems || []).map((x) => x.id));
    const pick = all.find((it) => ids.has(it.id)) || all[0];
    return { ...readSlideIds(pick.details), source: 'pco', title: pick.title };
  }

  // ---- people ----
  function photoFor(name) {
    const o = (d().people || {})[name] || {};
    // Order: a photo uploaded in Admin → People; then their Slack photo (the
    // starter photos are Slack photos, refreshed weekly through GitHub); then
    // their Planning Center photo (updated hourly) for anyone without one.
    // "Use their Planning Center photo" in Admin → People puts PCO first.
    const seed = photos.seedPhoto(name);
    const pcoPerson = plan && plan.people.find((pp) => pp.name === name && pp.photo);
    const pcoRemote = pcoPerson && !/initials|no_photo|default|blank/i.test(pcoPerson.photo) ? pcoPerson.photo : '';
    const slack = ghSlackPhotos[name] || slackPhotos[name] || seed;
    let src = o.photo || (o.usePco && pcoPhotos[name]) || slack || pcoPhotos[name] || pcoRemote || '';
    if (o.hidePhoto) src = '';
    return { photo: src, focusX: o.focusX ?? 50, focusY: o.focusY ?? 15, zoom: o.zoom ?? 1, face: photos.faceFor(src) };
  }

  // Subs: someone didn't show, so a producer put someone else in their spot
  // for today (Live page). Keyed by team | position | scheduled name.
  const subKey = (p) => `${p.team}|${p.position}|${p.name}`;
  // A sub can be for the whole day or for one Encounter; an Encounter's own
  // sub wins over the all-day one.
  function rosterToday(encLabel) {
    if (!plan) return [];
    const S = d().subs && d().subs.date === plan.date ? d().subs : {};
    const sb = { ...(S.byKey || {}), ...((S.byEnc || {})[encLabel] || {}) };
    return plan.people.map((p) => (sb[subKey(p)] ? { ...p, name: sb[subKey(p)], subFor: p.name, status: 'confirmed' } : p));
  }

  function buildPeople(encLabel) {
    if (!plan) return {};
    const roster = rosterToday(encLabel);
    const byName = new Map();
    for (const p of roster) {
      const cur = byName.get(p.name) || { name: p.name, positions: [], teams: new Set(), status: p.status, subFor: p.subFor };
      cur.positions.push(p.position);
      cur.teams.add(p.team);
      if (p.status !== 'confirmed') cur.status = p.status;
      byName.set(p.name, cur);
    }
    const card = (person, role, position) => ({
      name: person.name,
      role,
      position,
      initials: initials(person.name),
      pending: person.status !== 'confirmed',
      subFor: person.subFor || '',
      ...photoFor(person.name),
    });
    const rank = (order, pos) => {
      const i = order.findIndex((o) => pos.startsWith(o));
      return i < 0 ? 99 : i;
    };

    // Worship team: one card per person, positions merged (MD + Bass -> MD · BASS)
    const stage = [];
    let frontN = 0;
    for (const person of byName.values()) {
      const wp = roster.filter((p) => p.name === person.name && /worship/i.test(p.team)).map((p) => p.position);
      if (!wp.length) continue;
      const sorted = [...wp].sort((a, b) => rank(POSITION_ORDER, a) - rank(POSITION_ORDER, b));
      let primary = sorted[0];
      let role;
      if (primary === 'Worship Leader') role = 'WORSHIP LEADER';
      else if (primary === 'MD' && wp.includes('Bass Guitar')) role = 'MD · BASS';
      else if (primary === 'Frontline' && wp.includes('Acoustic Guitar')) role = 'FRONTLINE · AG';
      else role = short(primary);
      stage.push({ ...card(person, role, primary), sortKey: rank(POSITION_ORDER, primary) });
    }
    stage.sort((a, b) => a.sortKey - b.sortKey);
    // Frontline numbering for wireless assignments (Frontline#1, #2...)
    stage.forEach((s) => {
      if (s.position === 'Frontline') s.slot = `Frontline#${++frontN}`;
    });

    const fromTeam = (re, order) =>
      roster
        .filter((p) => re.test(p.team))
        .sort((a, b) => rank(order, a.position) - rank(order, b.position))
        .map((p) => card(byName.get(p.name), short(p.position), p.position));

    const communicators = fromTeam(/communicator/i, COMMS_ORDER);

    const broadcast = roster
      .filter((p) => /broadcast/i.test(p.team))
      .sort((a, b) => rank(BROADCAST_ORDER, a.position) - rank(BROADCAST_ORDER, b.position))
      .map((p) => card(byName.get(p.name), short(p.position), p.position));

    // Production team (audio, ProPresenter, lighting) and service management
    // (service producers, stage manager, floor manager), straight from PCO teams.
    const production = fromTeam(/production/i, PRODUCTION_ORDER);
    const service = fromTeam(/service management|service producer|stage management/i, SERVICE_ORDER);

    // The Content team's video and photo people (not the photo booth, design, blog or social
    // jobs). Only the animations use this (public/festive-team.js, festive-year.js).
    const content = roster
      .filter((p) => /content/i.test(p.team) && /photo|video|film|reel|b-?roll/i.test(p.position || '') && !/booth/i.test(p.position))
      .map((p) => card(byName.get(p.name), short(p.position), p.position));

    const leaderRoles = cfg().leaderRoles || [];
    const leadership = roster
      .filter((p) => leaderRoles.includes(p.position))
      .sort((a, b) => leaderRoles.indexOf(a.position) - leaderRoles.indexOf(b.position))
      .map((p) => ({ ...card(byName.get(p.name), short(p.position), p.position), help: (d().helpText || {})[p.position] || '' }));

    const dedupe = (list) => {
      const seen = new Set();
      return list.filter((c) => {
        const k = c.name + '|' + c.role;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    };
    return {
      stage,
      communicators: dedupe(communicators),
      broadcast: dedupe(broadcast),
      production: dedupe(production),
      service: dedupe(service),
      content: dedupe(content),
      leadership: dedupe(leadership),
    };
  }

  // ---- wireless ----
  let notesCache = { key: null, out: {} };
  function notesMics(people) {
    if (!plan || !plan.notes) return {};
    const list = [...(people.stage || []), ...(people.communicators || [])];
    const nameMap = d().nameMap || {};
    const key = plan.notes + '|' + list.map((c) => c.name).join(',');
    if (notesCache.key !== key) {
      // A sub answers to the name of the person they replaced (full name, and
      // first name when nobody else on the list shares it).
      const firsts = list.map((c) => String(c.subFor || c.name).split(' ')[0].toLowerCase());
      const subAliases = (c) => (c.subFor ? [c.subFor, firsts.filter((f) => f === c.subFor.split(' ')[0].toLowerCase()).length === 1 ? c.subFor.split(' ')[0] : ''] : []);
      const ppl = [...new Map(list.map((c) => [c.name, { name: c.name, aliases: [nameMap[c.name], ...subAliases(c)].filter(Boolean) }])).values()];
      notesCache = { key, out: parseMicNotes(plan.notes, ppl) };
    }
    return notesCache.out;
  }

  function buildWireless(people) {
    const assign = d().wireless || {};
    // This Sunday's picks (Wireless tab) override the standing assignments,
    // but only for the plan they were made for.
    const wk = d().wirelessWeek && plan && d().wirelessWeek.date === plan.date ? d().wirelessWeek.byName || {} : {};
    // Assignments written in the plan's notes come next; standard ones last.
    const nm = notesMics(people);
    const rows = [];
    // standard = false: no standing assignment (spoken-word mics are set each
    // week by producers / the Floor Manager, or written in the plan notes).
    const add = (c, key, standard = true) => {
      const std = standard ? assign[key] || assign[c.position] || {} : {};
      const n = nm[c.name] || {};
      const a = { mic: n.mic || std.mic || '', iem: n.iem || std.iem || '' };
      const w = wk[c.name] || {};
      // 'N/A' = this person has no mic / IEM this week.
      const pick = (v, dflt) => (v === 'N/A' ? '' : v != null && v !== '' ? v : dflt);
      const mic = pick(w.mic, a.mic);
      const iem = pick(w.iem, a.iem);
      rows.push({ name: c.name, role: c.role, position: c.position, photo: c.photo, focusX: c.focusX, focusY: c.focusY, zoom: c.zoom, initials: c.initials, mic, iem, defMic: a.mic, defIem: a.iem, fromNotes: { mic: !!n.mic, iem: !!n.iem } });
    };
    (people.stage || []).forEach((c) => add(c, c.slot || c.position));
    const n = {};
    (people.communicators || [])
      .filter((c) => ['Bible Teacher', 'Encounter Host'].includes(c.position))
      .forEach((c) => {
        n[c.position] = (n[c.position] || 0) + 1;
        add(c, c.position, false);
      });
    // Handhelds (HH-1, HH-2) move around during the day — preshow, host
    // moment… The Floor Manager says who has each one right now, and that
    // wins over everything else for that channel.
    const hh = d().wirelessWeek && plan && d().wirelessWeek.date === plan.date ? d().wirelessWeek.handhelds || {} : {};
    const nrm = (x) => String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const everyone = Object.values(people).flat();
    for (const [ch, h] of Object.entries(hh)) {
      if (!h || !h.name) continue;
      for (const r of rows) if (r.name !== h.name && nrm(r.mic) === nrm(ch)) r.mic = '';
      let r = rows.find((x) => x.name === h.name);
      if (!r) {
        const c = everyone.find((x) => x && x.name === h.name) || { name: h.name, initials: initials(h.name), ...photoFor(h.name) };
        r = { name: c.name, role: (h.moment || c.role || '').toUpperCase(), position: c.position || '', photo: c.photo, focusX: c.focusX, focusY: c.focusY, zoom: c.zoom, initials: c.initials, mic: '', iem: '', defMic: '', defIem: '', fromNotes: {} };
        rows.push(r);
      }
      r.mic = ch;
      r.handheld = h.moment || '';
    }
    // Real receivers win. Mics come from the Shure receivers by channel name.
    // IEMs are one-way radio (the belt packs can't report back), so in live
    // mode they show the assignment only, with no battery or RF.
    // In sample mode, keep the demo numbers until a receiver actually answers.
    const real = receiverHosts().length > 0 && (!cfg().sampleMode || shure.status().some((r) => r.connected));
    let mic, iem;
    if (real) {
      const ch = shure.channels();
      mic = (name) => {
        if (!name || name === 'WIRED') return { ch: name, battery: null, rf: null };
        const c = ch[shure.norm(name)];
        if (!c) return { ch: name, battery: null, rf: null, missing: true };
        if (!c.online) return { ch: c.name, battery: null, rf: null };
        if (!c.tx) return { ch: c.name, battery: null, rf: null, off: true };
        return { ch: c.name, battery: c.battery, minutes: c.minutes, rf: c.rf, muted: c.muted };
      };
      iem = (name) => ({ ch: name, battery: null, rf: null });
    } else if (cfg().sampleMode) {
      wireless.seed(rows.flatMap((r) => [r.mic, r.iem]).concat(SPOKEN_MICS));
      const live = wireless.tick();
      mic = iem = (name) => (name && name !== 'WIRED' && live[name] ? { ch: name, battery: live[name].battery, rf: live[name].rf } : { ch: name, battery: null, rf: null });
    } else {
      mic = iem = (name) => ({ ch: name, battery: null, rf: null });
    }
    // Spoken-word mics on their own, assigned or not, for the status box.
    lastHandhelds = SPOKEN_MICS.map((ch) => {
      const who = rows.find((x) => nrm(x.mic) === nrm(ch));
      const dev = mic(ch);
      return { ch, ...dev, name: who ? who.name : '', role: who ? who.role : '', moment: who ? who.handheld || '' : '', photo: who && who.photo, focusX: who && who.focusX, focusY: who && who.focusY, initials: who ? who.initials : '' };
    });
    lastWirelessRows = rows.map((r) => ({ name: r.name, position: r.position, role: r.role, mic: r.mic, iem: r.iem, defMic: r.defMic, defIem: r.defIem, fromNotes: r.fromNotes, handheld: r.handheld || '' }));
    return rows.map((r) => ({ ...r, mic: mic(r.mic), iem: r.iem ? iem(r.iem) : null }));
  }

  // ---- recording an unstreamed Encounter ----
  // Turned on per Sunday from the Live page; the crew can be changed there.
  function recordingOn() {
    const r = d().recording;
    return r && r.on && plan && r.date === plan.date ? r : null;
  }
  function recordCrew() {
    const r = recordingOn();
    if (!r || !plan) return [];
    return RECORD_CREW.map((pos) => {
      const today = rosterToday(r.label);
      const name = (r.crew || {})[pos] || (today.find((p) => p.position === pos) || {}).name || '';
      const pp = today.find((p) => p.name === name);
      return { position: pos, name, role: short(pos), initials: name ? initials(name) : '', pending: pp ? pp.status !== 'confirmed' : false, ...(name ? photoFor(name) : {}) };
    });
  }

  // ---- the snapshot ----
  // `at` lets the once-a-second push build the snapshot for the second that
  // is about to start, so screens change right on the second (see pushNow).
  // `leadMs` builds it that far ahead, for the Roku's video stream, which
  // reaches the TV a few seconds late. Moments the app remembers (when
  // ProPresenter changed, when an item started) always use the real time.
  function snapshot(at, leadMs) {
    const stampNow = at != null ? at : clock.now();
    const now = stampNow + (leadMs || 0);
    const tz = cfg().timezone;
    const p = parts(now, tz);
    const dateKey = p.dateKey;
    const nowMin = p.h * 60 + p.mi + p.s / 60;
    // An Encounter with no stream times in the Schedule isn't streamed: its
    // stream countdowns read "Not streamed" and Live mode lasts 75 minutes.
    const rec = recordingOn();
    // An Encounter's plan items with planned start times: "during" items run
    // from the Encounter start; "pre" items stack backwards before it.
    const hide = (cfg().hideItems || ['Washed (Remix)', 'T.I.P. Time [PA]', 'Team Huddles']).map((s) => s.toLowerCase());
    function planItems(e) {
      const out = [];
      if (!plan || !e) return out;
      for (const it of plan.items) {
        if (it.type === 'header') continue;
        if (hide.includes(String(it.title).toLowerCase())) continue;
        const r = resolveTitle(it.title, e.label, e.index);
        if (!r.include) continue;
        out.push({ id: it.id, title: r.title, type: it.type, length: it.length || 0, key: it.key, position: it.position, isSong: it.type === 'song' });
      }
      let t = e.startMs;
      for (const i of out.filter((x) => x.position !== 'pre')) {
        i.plannedStart = t;
        t += i.length * 1000;
      }
      const pre = out.filter((x) => x.position === 'pre');
      let back = e.startMs;
      for (let k = pre.length - 1; k >= 0; k--) {
        back -= pre[k].length * 1000;
        pre[k].plannedStart = back;
      }
      return out;
    }
    const encs = encountersFor(dateKey).map((e, i) => {
      let noStream = !e.streamStart && !e.streamEnd;
      // Recording this one: it gets a record window (Schedule, or 15 min
      // before start until 100 min after) and is treated like a stream.
      const recorded = !!(noStream && rec && rec.label === e.label);
      if (recorded) {
        noStream = false;
        e = { ...e, streamStart: e.recordStart || plus(e.start, -15), streamEnd: e.recordEnd || plus(e.start, 100) };
      }
      return {
        ...e,
        index: i,
        noStream,
        recorded,
        startMs: zoned(dateKey, e.start, tz),
        streamStartMs: noStream ? null : zoned(dateKey, e.streamStart || e.start, tz),
        streamEndMs: noStream ? null : zoned(dateKey, e.streamEnd || plus(e.start, 75), tz),
      };
    });

    // Recording only the message: from the last worship song before the
    // Message through the Post Host (planned times), when the plan has them.
    for (const e of encs) {
      if (!e.recorded || e.recordStart || e.recordEnd) continue;
      const its = planItems(e);
      const m = its.findIndex((x) => /^message\b/i.test(String(x.title).trim()));
      if (m < 0) continue;
      let song = -1;
      for (let k = m - 1; k >= 0; k--) if (its[k].isSong) { song = k; break; }
      const startIt = its[song >= 0 ? song : m];
      const ph = its.findIndex((x, k) => k > m && /post[\s-]*host/i.test(x.title));
      const endIt = its[ph >= 0 ? ph : m];
      if (startIt && startIt.plannedStart != null) e.streamStartMs = startIt.plannedStart;
      if (endIt && endIt.plannedStart != null) e.streamEndMs = endIt.plannedStart + (endIt.length || 0) * 1000;
    }

    // Three phases per Encounter:
    //   Pre-Encounter  until preshow (5 min before the Encounter start)
    //   Preshow        5 min before start → start
    //   Live           start → a few minutes after the stream ends (or 75 min)
    // Displays on Automatic switch their dashboard to match.
    const sched0 = d().schedule;
    const psLead = (sched0.preshowLeadMinutes ?? 5) * 60e3;
    const tail = (sched0.liveTailMinutes ?? 5) * 60e3;
    // Event nights (VALOR, REV…) have no online preshow: Pre-Service → Live.
    const isEvent = !!(plan && plan.event && plan.date === dateKey);
    // Event nights with a preshow fired by hand (Live tab): the preshow runs
    // eventPreshowSeconds (3:00) and the event starts eventPreshowGapSeconds
    // (0:30) after it ends, so firing it sets the start time. Before that, a
    // countdown started by hand (Live tab → "Start 10:00 countdown") sets the
    // start; it holds at 3:30 until the preshow is fired.
    // A preshow set for tonight on the Live tab ("Preshow at" + length) starts
    // by itself at that time and sets the preshow length for the night.
    const evPs = isEvent ? (d().eventPreshow || {})[dateKey] || null : null;
    const evLen = (evPs && evPs.seconds ? evPs.seconds : sched0.eventPreshowSeconds ?? 180) * 1000;
    const evGap = (sched0.eventPreshowGapSeconds ?? 30) * 1000;
    const hmsMs = (v) => (/^\d{2}:\d{2}(:\d{2})?$/.test(String(v || '')) ? zoned(dateKey, v.slice(0, 5), tz) + (Number(v.slice(6, 8)) || 0) * 1000 : null);
    if (isEvent) {
      // The set preshow belongs to the first start at or after it.
      const psAtMs = evPs ? hmsMs(evPs.at) : null;
      const psFor = psAtMs != null ? encs.find((x) => x.startMs >= psAtMs) : null;
      const psAll = d().preshowCtl || {};
      const scAll = d().startCtl || {};
      encs.forEach((e) => {
        const key = `${dateKey}|${e.label}`;
        const ps = psAll[key] || {};
        const sc = scAll[key];
        // "Preshow ends" in the Schedule (Special Events) runs this Encounter's
        // preshow by itself, at the Schedule's preshow length (4:30) unless a
        // length was typed for tonight on the Live tab.
        const schEnd = hmsMs(e.preshowEnd);
        e.psLen = schEnd != null && !(evPs && evPs.seconds) ? (e.preshowSeconds || (sched0.preshowSeconds ?? 270)) * 1000 : evLen;
        if (ps.startedAt) {
          e.psFired = ps.startedAt;
          e.startMs = ps.startedAt + e.psLen + evGap;
        } else if (sc && sc.startMs) {
          // Countdown running: the preshow starts by itself at 3:30 to go.
          e.countdown = true;
          e.startMs = sc.startMs;
        } else if (psFor === e) {
          // Preshow set for a time tonight: it starts then; the start stays
          // Planning Center's time.
          e.psAt = psAtMs;
        } else if (schEnd != null && schEnd <= e.startMs) {
          e.psAt = schEnd - e.psLen;
        }
        // Streamed tonight (Live tab checkbox): the stream starts with the
        // preshow (3:30 before the start) and ends at Planning Center's end time,
        // unless stream times were typed in next to the checkbox.
        const se = (d().streamedEvents || {})[dateKey];
        if (se) {
          e.noStream = false;
          e.streamStartMs = se.from ? zoned(dateKey, se.from, tz) : e.startMs - e.psLen - evGap;
          e.streamEndMs = se.to ? zoned(dateKey, se.to, tz) : e.end ? zoned(dateKey, e.end, tz) : e.startMs + 75 * 60e3;
        }
      });
    }
    encs.forEach((e) => {
      e.preshowFrom = isEvent ? e.psFired || (e.countdown ? e.startMs - e.psLen - evGap : e.psAt != null ? Math.min(e.psAt, e.startMs) : e.startMs) : !e.preshowEnd ? e.startMs /* no preshow: straight to Live */ : Math.min(e.startMs - psLead, e.preshowSeconds && hmsMs(e.preshowEnd) != null ? hmsMs(e.preshowEnd) - e.preshowSeconds * 1000 : Infinity);
      e.liveFrom = e.startMs;
      // Running long: "+5 minutes" on the Live tab keeps the screens in Live.
      e.longMs = ((d().runLong || {})[`${dateKey}|${e.label}`] || 0) * 60e3;
      e.endMs = (e.end ? zoned(dateKey, e.end, tz) : e.startMs + 75 * 60e3) + e.longMs;
      e.liveUntil = (e.streamEndMs != null ? e.streamEndMs + e.longMs : e.endMs) + tail;
    });
    // The minutes screens stay Live after an Encounter stop when the next
    // Encounter's stream (Resi's pre-roll) starts.
    encs.forEach((e, i) => {
      const next = encs[i + 1];
      if (next && next.streamStartMs != null) e.liveUntil = Math.min(e.liveUntil, Math.max(e.liveUntil - tail, next.streamStartMs));
      // Nor do they run into the next Encounter's own Preshow or Live, unless
      // someone tapped "+5 minutes".
      if (next && !e.longMs && !isEvent && next.preshowFrom > e.startMs) e.liveUntil = Math.min(e.liveUntil, next.preshowFrom - 1);
    });
    const activeEnc = encs.find((e) => now >= e.preshowFrom && now <= e.liveUntil) || null;
    const liveEnc = activeEnc && now >= activeEnc.liveFrom ? activeEnc : null;
    const preshowEnc = activeEnc && !liveEnc ? activeEnc : null;
    // The next Encounter that hasn't started (not the one running now), so
    // "next" countdowns keep working even when Encounters overlap.
    const upcoming = encs.find((e) => e !== activeEnc && e.startMs > now) || null;
    let enc = activeEnc || upcoming || encs[encs.length - 1] || null;
    const nextEnc = activeEnc ? upcoming : enc && enc.preshowFrom > now ? enc : null;

    // Items for this Encounter.
    let items = plan && enc ? planItems(enc) : [];

    // Which item is live?
    const songs = d().songs || {};
    let index = null;
    let indexSource = 'planned';
    // The auditorium playlist is built by hand each week, so presentations are
    // matched to plan items by name: first through any links set on the Live
    // page (presentation name -> plan item), then by comparing titles. When the
    // operator is on something that matches nothing (walk-in loop, a blank
    // look), the last match is carried forward on planned timing.
    const ap = aud.status;
    let unmatched = '';
    if (ap.connected && ap.presentation !== propChange.name) {
      propChange.name = ap.presentation;
      propChange.at = stampNow;
    }
    if (ap.connected && ap.presentation) {
      const links = d().presentationLinks || {};
      const linked = links[ap.presentation];
      const k = songKey(ap.presentation);
      const flat = (x) => x.replace(/\s+/g, '');
      const hiddenPres = hide.includes(String(ap.presentation).toLowerCase());
      // Score every plan item against the presentation name: an explicit link
      // or an exact title wins, then one name containing the other (spaces
      // ignored, so "PRESHOW" finds "Online Pre-Show"). Ties go to the item
      // nearest after where we already are, so a presentation reused for two
      // segments (e.g. "Host Moment") walks forward instead of jumping back.
      let hit = -1;
      if (!hiddenPres) {
        const from = anchor && anchor.enc === (enc && enc.label) ? anchor.index : 0;
        let best = { score: 0, dist: Infinity, i: -1 };
        items.forEach((it, i) => {
          const ik = songKey(it.title);
          let score = 0;
          if (linked && songKey(linked) === ik) score = 4;
          else if (ik && ik === k) score = 3;
          else if (ik && k && flat(ik) === flat(k)) score = 3;
          else if (ik && k && ik.length > 3 && (flat(ik).includes(flat(k)) || flat(k).includes(flat(ik)))) score = 1 + (it.isSong ? 0.5 : 0);
          // Generic presentations reused every week ("Video Element") match the
          // week's item of the same kind ("Video | Orange Bible Story").
          else if (ik && k && k.split(' ')[0].length > 3 && ik.split(' ')[0] === k.split(' ')[0] && !it.isSong) score = 0.5;
          if (!score) return;
          const dist = i >= from ? i - from : 1000 + (from - i);
          if (score > best.score || (score === best.score && dist < best.dist)) best = { score, dist, i };
        });
        hit = best.i;
      }
      if (hit >= 0) {
        index = hit;
        indexSource = 'propresenter';
        if (!anchor || anchor.enc !== (enc && enc.label) || anchor.index !== hit) anchor = { enc: enc && enc.label, index: hit, at: stampNow };
      } else {
        unmatched = ap.presentation;
        if (anchor && anchor.enc === (enc && enc.label) && anchor.index < items.length) {
          let k2 = anchor.index;
          let t = anchor.at + (items[k2].length || 0) * 1000;
          while (k2 < items.length - 1 && items[k2].length && now >= t) {
            k2++;
            t += (items[k2].length || 0) * 1000;
          }
          index = k2;
          indexSource = 'propresenter';
        }
      }
    }
    // A position set by hand on the Live page wins until ProPresenter moves to
    // a different presentation (or someone taps "Follow ProPresenter again").
    const live = d().live || {};
    const manualValid = live.manualIndex !== null && live.manualEnc === (enc && enc.label) && live.manualIndex < items.length;
    if (manualValid && (index === null || (live.manualSetAt || 0) >= propChange.at)) {
      index = live.manualIndex;
      indexSource = 'manual';
    }
    if (index === null && items.length) {
      index = 0;
      for (let k = 0; k < items.length; k++) if (items[k].plannedStart <= now) index = k;
      if (enc && now < items[0].plannedStart) index = 0;
    }

    // When did the live item start? Track changes; fall back to planned time.
    if (enc && (tracking.encLabel !== enc.label || tracking.index !== index)) {
      const planned = items[index] && items[index].plannedStart;
      tracking.startedAt = indexSource === 'planned' ? planned : stampNow;
      if (indexSource === 'manual' && live.manualSetAt) tracking.startedAt = live.manualSetAt;
      tracking.encLabel = enc.label;
      tracking.index = index;
    }

    let current = items[index] || null;
    let remainingMs = null;
    let driftMs = 0;
    let projectedEnd = null;
    if (current) {
      const started = tracking.startedAt || current.plannedStart;
      remainingMs = current.length ? current.length * 1000 - (now - started) : null;
      driftMs = started - current.plannedStart;
      let rest = Math.max(remainingMs || 0, 0);
      for (let k = index + 1; k < items.length; k++) if (items[k].position !== 'post') rest += items[k].length * 1000;
      projectedEnd = now + rest;
      items.forEach((it, k) => (it.status = k < index ? 'done' : k === index ? 'now' : k === index + 1 ? 'next' : ''));
    }

    const songInfo = (it) => {
      if (!it || !it.isSong) return null;
      const s = songs[songKey(it.title)] || {};
      return { title: it.title, key: it.key, length: it.length, lead: s.lead || '', feel: s.feel || '', progression: s.progression || '', notes: s.notes || '', cue: s.cue || '', inBank: !!songs[songKey(it.title)] };
    };
    const nextItem = items[index + 1] || null;
    const nextSong = items.slice(index + 1).find((i) => i.isSong) || null;

    // Full-day run of show for the huddle (two columns: first Encounter, and the rest).
    const runDay = encs.map((e) => {
      const list = [];
      if (plan) {
        for (const it of plan.items) {
          if (it.type === 'header' || hide.includes(String(it.title).toLowerCase())) continue;
          const r = resolveTitle(it.title, e.label, e.index);
          if (!r.include) continue;
          list.push({ id: it.id, title: r.title, key: it.key, isSong: it.type === 'song', varies: /\[[^\]]*\|/.test(it.title) || /\s\|\s*\d/.test(it.title) });
        }
      }
      return { label: e.label, items: list };
    });

    // Worship direction for every song in the day's plan.
    const daySongs = [];
    if (plan) {
      const seen = new Set();
      for (const it of plan.items) {
        if (it.type !== 'song' || hide.includes(String(it.title).toLowerCase())) continue;
        const k = songKey(it.title);
        if (seen.has(k)) continue;
        seen.add(k);
        const s = songs[k] || {};
        daySongs.push({ title: s.title || it.title, key: it.key, lead: s.lead || '', feel: s.feel || '', progression: s.progression || '', notes: s.notes || '', cue: s.cue || '', inBank: !!songs[k] });
      }
    }

    const people = buildPeople(enc && enc.label);
    // From the end of the 10:00 until the recording wraps, the Broadcast team
    // everywhere is just the crew staying to record.
    // Cams 1–3 and the Broadcast Producer are the Broadcast team; Broadcast
    // ProP and Broadcast Audio stay under Production, with whoever the crew
    // list says is on them.
    const recEnc = encs.find((e) => e.recorded);
    const prevEnc = recEnc && recEnc.index > 0 ? encs[recEnc.index - 1] : null;
    const crewFrom = prevEnc ? prevEnc.streamEndMs || prevEnc.liveUntil : recEnc && recEnc.preshowFrom;
    if (recEnc && now >= crewFrom && now <= recEnc.liveUntil) {
      const crew = recordCrew().filter((c) => c.name);
      const prodPos = ['Broadcast ProPresenter Operator', 'Broadcast Audio'];
      people.broadcast = crew.filter((c) => !prodPos.includes(c.position));
      const prod = (people.production || []).filter((c) => !prodPos.includes(c.position));
      const swapIn = crew.filter((c) => prodPos.includes(c.position));
      people.production = [...prod, ...swapIn].sort((x, y) => PRODUCTION_ORDER.indexOf(x.position) - PRODUCTION_ORDER.indexOf(y.position));
    }
    const wl = buildWireless(people);
    // Singers in VOX order (VOX 1 … VOX 5, from this week's mic plan), then
    // everyone else in their usual order.
    const vox = (name) => {
      const r = wl.find((x) => x.name === name);
      const m = r && r.mic && /^VOX\s*-?\s*(\d+)$/i.exec(String(r.mic.ch || '').trim());
      return m ? Number(m[1]) : 99;
    };
    if (people.stage) people.stage = people.stage.map((c, i) => ({ c, i, v: vox(c.name) })).sort((a, b) => a.v - b.v || a.i - b.i).map((x) => x.c);
    wl.sort((a, b) => vox(a.name) - vox(b.name));

    // Sample mode: simulate both ProPresenter machines so the slide, graphics
    // and section widgets can be seen before the real machines are connected.
    let sampleProP = null;
    let sampleSection = null;
    if (cfg().sampleMode && current && (!aud.status.connected || !bc.status.connected)) {
      const sn = songInfo(current);
      const secs = sn && sn.progression ? sn.progression.split(/\s*→\s*/) : [];
      const frac = current.length && remainingMs != null ? Math.min(0.999, Math.max(0, 1 - remainingMs / (current.length * 1000))) : 0;
      if (secs.length) sampleSection = Math.floor(frac * secs.length);
      const secName = secs.length ? secs[sampleSection].replace(/\s*\(.*\)/, '') : current.title;
      const nextName = secs.length && secs[sampleSection + 1] ? secs[sampleSection + 1].replace(/\s*\(.*\)/, '') : (nextItem ? nextItem.title : '');
      sampleProP = {
        auditorium: {
          enabled: true, connected: true, presentation: current.title,
          current: { text: current.isSong ? `[ ${secName} · lyric line 1 ]\n[ ${secName} · lyric line 2 ]` : current.title, notes: '' },
          next: { text: current.isSong ? `[ ${nextName} · lyric line 1 ]` : nextItem ? nextItem.title : '', notes: '' },
          timers: (() => {
            const left = Math.max(0, Math.round((remainingMs || 0) / 1000));
            const f = (t) => `00:${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
            return [{ name: 'Song', time: f(left), state: 'running' }, { name: 'Message', time: '00:35:00', state: 'stopped' }];
          })(),
          stageMessage: '',
        },
        broadcast: {
          enabled: true, connected: true, presentation: current.isSong ? 'Lyrics' : 'Lower thirds',
          current: { text: current.title }, next: { text: nextItem && /rapport|message/i.test(nextItem.title) ? 'Lower third · Todd Doxzon' : (nextItem ? nextItem.title : '') },
        },
      };
    }

    // Messages (expiry uses the real clock, not the demo clock).
    const realNow = Date.now();
    const messages = (d().messages || [])
      .filter((m) => !m.cleared && (!m.expiresAt || m.expiresAt > realNow))
      .slice(-5)
      .map((m) => ({ id: m.id, text: m.text, level: m.level, flash: !!m.flash, targets: m.targets, from: m.from, at: m.at }));

    // Preshow: a built-in 4:30 countdown (no ProPresenter needed). By default
    // it runs on the Schedule's "Preshow ends" time; a producer can also start
    // it by hand (Live tab → Start preshow). If it runs past zero it counts
    // negative and flashes red until the Encounter starts.
    const preshow = (() => {
      const sch = d().schedule;
      const ctlAll = d().preshowCtl || {};
      for (const e of encs) {
        const ctl = ctlAll[`${dateKey}|${e.label}`] || {};
        if (ctl.endedAt) continue;
        const len = isEvent ? e.psLen : (e.preshowSeconds || (sch.preshowSeconds ?? 270)) * 1000;
        let startMs, endMs;
        if (isEvent && !ctl.startedAt) {
          // Not fired yet: shown while a countdown is running, or when a
          // preshow time is set for tonight.
          if (e.psAt != null) startMs = e.psAt;
          else if (e.countdown) startMs = e.startMs - len - evGap;
          else continue;
          endMs = startMs + len;
        } else if (ctl.startedAt) {
          startMs = ctl.startedAt;
          endMs = startMs + len;
        } else {
          if (!e.preshowEnd || !/^\d{2}:\d{2}(:\d{2})?$/.test(e.preshowEnd)) continue;
          endMs = zoned(dateKey, e.preshowEnd.slice(0, 5), tz) + (Number(e.preshowEnd.slice(6, 8)) || 0) * 1000;
          startMs = endMs - len;
        }
        // Running over counts negative until the Encounter starts, then the
        // timer goes away on its own.
        const overUntil = Math.max(endMs, e.startMs);
        if (now >= overUntil) continue;
        const state = now < startMs ? 'waiting' : now < endMs ? 'running' : 'over';
        return { label: e.label, state, startMs, endMs, manual: !!ctl.startedAt, remainingMs: state === 'waiting' ? len : endMs - now };
      }
      return null;
    })();

    // Countdown targets.
    const sched = d().schedule;
    const first = encs[0];
    const targets = {
      encounterStart: enc ? enc.startMs : null,
      // Event nights: "stream ends" counts to the event's end time instead.
      streamEnd: enc ? enc.streamEndMs ?? (plan && plan.event && enc.end ? enc.endMs : null) : null,
      streamStart: enc ? enc.streamStartMs : null,
      bandToStage: enc ? enc.startMs - (sched.bandToStageMinutes || 4) * 60e3 : null,
      positions: sched.positions ? zoned(dateKey, sched.positions, tz) : null,
      firstStream: first ? first.streamStartMs : null,
      nextEncounter: (encs.find((e) => e.startMs > now) || {}).startMs || null,
      nextStart: nextEnc ? nextEnc.startMs : null,
      nextStreamStart: nextEnc ? nextEnc.streamStartMs : null,
      // Which stream countdowns are empty because that Encounter isn't streamed.
      notStreamed: [...(enc && enc.noStream ? (plan && plan.event && enc.end ? ['streamStart'] : ['streamStart', 'streamEnd']) : []), ...(nextEnc && nextEnc.noStream ? ['nextStreamStart'] : [])],
      nextBandToStage: nextEnc ? nextEnc.startMs - (sched.bandToStageMinutes || 4) * 60e3 : null,
    };

    // Display modes: Automatic follows the phases; Pre / Preshow / Live are fixed.
    const modes = {};
    for (const [id, pr] of Object.entries(d().profiles)) {
      const setting = pr.modeSetting || 'auto';
      let mode = setting === 'auto' ? (liveEnc ? 'live' : preshowEnc ? 'preshow' : 'pre') : setting;
      if (setting === 'auto' && mode === 'preshow' && preshowEnc.recorded && RECORD_SKIP_PRESHOW.includes(id)) mode = 'pre';
      if (!pr.layouts[mode]) mode = pr.layouts.live ? 'live' : Object.keys(pr.layouts)[0];
      modes[id] = mode;
    }

    // Midweek: any day but Sunday with no Encounters planned for it (no plan
    // dated today, no schedule override) and no rehearsal running. Every
    // screen then shows the shared Midweek dashboard.
    const sOver = (d().schedule.overrides || {})[dateKey];
    const midweek = cfg().midweek !== false && !clock.rehearsal() && p.weekday !== 'Sunday' && !(plan && plan.date === dateKey) && !(sOver && sOver.encounters && sOver.encounters.length);

    return {
      now,
      tz,
      midweek,
      weekEvents: weekEvents.filter((e) => (e.endMs || e.startMs + 3600e3) > now),
      announcements: d().announcements || '',
      date: { key: dateKey, weekday: p.weekday, label: new Date(now).toLocaleDateString('en-US', { timeZone: tz, weekday: 'long', month: 'short', day: 'numeric' }) },
      campus: cfg().campusLabel,
      sampleMode: !!cfg().sampleMode,
      rehearsal: clock.rehearsal() ? { time: clock.rehearsal().time, date: clock.rehearsal().dateKey } : null,
      plan: plan ? { title: plan.title, date: plan.date, source: planSource, event: plan.event ? plan.event.name : '' } : null,
      event: plan && plan.event && plan.date === dateKey ? plan.event.name : '',
      encounters: encs.map((e) => ({ label: e.label, start: e.start, streamEnd: e.streamEnd, startMs: e.startMs, streamEndMs: e.streamEndMs })),
      encounter: enc ? { label: enc.label, index: enc.index, startMs: enc.startMs, streamEndMs: enc.streamEndMs, recorded: !!enc.recorded } : null,
      recording: rec ? { label: rec.label } : null,
      isLive: !!liveEnc,
      isPreshow: !!preshowEnc,
      attention: needsAttention(null, stampNow).filter((x) => !x.hidden && !x.off),
      ranLong: liveEnc ? Math.round(liveEnc.longMs / 60e3) : 0,
      // When the next preshow begins. An event night without one: 5 minutes before the start.
      // The event announcements are timed to end right then (server/festive.js).
      nextPreshowMs: Math.min(...encs.map((e) => (e.preshowFrom < e.startMs ? e.preshowFrom : e.startMs - 5 * 60e3)).concat(preshow && preshow.state === 'waiting' ? preshow.startMs : []).filter((t) => t > now), Infinity),
      nextEncounter: nextEnc ? { label: nextEnc.label, startMs: nextEnc.startMs, streamStartMs: nextEnc.streamStartMs, recorded: !!nextEnc.recorded } : null,
      preshow,
      preshowLenSec: Math.round((isEvent ? (enc && enc.psLen) || evLen : (d().schedule.preshowSeconds ?? 270) * 1000) / 1000),
      eventStreamed: isEvent && !!(d().streamedEvents || {})[dateKey],
      eventPreshow: evPs,
      eventStreamTimes: (isEvent && (d().streamedEvents || {})[dateKey]) || null,
      eventStreamStartMs: isEvent && enc ? enc.streamStartMs : null,
      eventStreamEndMs: isEvent && enc ? enc.streamEndMs : null,
      eventCountdown: isEvent && enc ? !!enc.countdown || !!enc.psFired : false,
      // Pre-Show Teleprompter talking points (edited on the Live page).
      preshowPoints: d().preshowPoints != null ? d().preshowPoints : DEFAULT_PRESHOW_POINTS,
      messageNotes: messageNotes(items, enc && enc.label, encs.map((e) => e.label)),
      encounterStates: encs.map((e) => ({ label: e.label, state: e === liveEnc ? 'live' : e === preshowEnc ? 'preshow' : now > e.liveUntil ? 'done' : e === nextEnc ? 'next' : 'later' })),
      items: items.map(({ id, title, key, length, isSong, status, position }) => ({ id, title, key, length, isSong, status, position })),
      index,
      indexSource,
      unmatchedPresentation: unmatched,
      current: current ? { title: current.title, key: current.key, length: current.length, isSong: current.isSong } : null,
      next: nextItem ? { title: nextItem.title, key: nextItem.key, length: nextItem.length, isSong: nextItem.isSong } : null,
      itemRemainingMs: remainingMs,
      driftMs,
      projectedEnd,
      overStreamMs: projectedEnd && enc ? projectedEnd - enc.streamEndMs : null,
      songNow: songInfo(current),
      songNext: songInfo(nextSong),
      daySongs,
      runDay,
      people,
      wireless: wl,
      handhelds: lastHandhelds,
      messages,
      targets,
      modes,
      section: sampleSection,
      // A real, connected machine always wins; in sample mode a machine that
      // isn't connected is simulated.
      propresenter: {
        auditorium: aud.status.connected || !sampleProP
          ? { connected: aud.status.connected, enabled: aud.status.enabled, presentation: aud.status.presentation, current: aud.status.current, repeats: aud.status.repeats, slideId: aud.status.slideId, next: aud.status.next, timers: aud.status.timers, stageMessage: aud.status.stageMessage, thumb: thumbKeys(aud.status) }
          : sampleProP.auditorium,
        broadcast: bc.status.connected || !sampleProP
          ? { connected: bc.status.connected, enabled: bc.status.enabled, presentation: bc.status.presentation, current: bc.status.current, repeats: bc.status.repeats, slideId: bc.status.slideId, next: bc.status.next, timers: bc.status.timers, stageMessage: bc.status.stageMessage, thumb: thumbKeys(bc.status) }
          : sampleProP.broadcast,
      },
    };
  }

  // Thumbnail ids for the current and next slide (null when unknown).
  function thumbKeys(st) {
    if (!st.connected || !st.presentationUuid || st.slideIndex == null) return null;
    return { uuid: st.presentationUuid, current: st.slideIndex, next: st.slideIndex + 1 };
  }
  async function propThumbnail(source, uuid, index) {
    const m = source === 'broadcast' ? bc : aud;
    return m.thumbnail(uuid, index);
  }

  // Live tab buttons: start the preshow now, end it, or go back to the schedule.
  function preshowAction(action, label) {
    const tz = cfg().timezone;
    const now = clock.now();
    const dateKey = parts(now, tz).dateKey;
    const snap = snapshot();
    const lab = label || (snap.preshow && snap.preshow.label) || (snap.nextEncounter && snap.nextEncounter.label) || (snap.encounter && snap.encounter.label);
    if (!lab) return null;
    const all = (d().preshowCtl = d().preshowCtl || {});
    for (const k of Object.keys(all)) if (!k.startsWith(dateKey + '|')) delete all[k]; // keep today only
    let key = `${dateKey}|${lab}`;
    // Reset undoes the most recent start/end today, whichever Encounter it was.
    if (action === 'reset' && !label) {
      const recent = Object.entries(all).sort((x, y) => Math.max(y[1].startedAt || 0, y[1].endedAt || 0) - Math.max(x[1].startedAt || 0, x[1].endedAt || 0))[0];
      if (recent) key = recent[0];
    }
    if (action === 'start') all[key] = { startedAt: now };
    else if (action === 'end') all[key] = { ...(all[key] || {}), endedAt: now };
    else delete all[key];
    db.save();
    return lab;
  }

  // Event nights: start a countdown to the event by hand (Live tab), e.g. on
  // the all-team call. 'countdown' = start in N minutes; 'reset' = back to
  // Planning Center's time.
  function startAction(action, minutes) {
    const tz = cfg().timezone;
    const now = clock.now();
    const dateKey = parts(now, tz).dateKey;
    const snap = snapshot();
    const lab = (snap.encounter && snap.encounter.label) || (snap.nextEncounter && snap.nextEncounter.label);
    if (!lab || !snap.event) return null;
    const all = (d().startCtl = d().startCtl || {});
    for (const k of Object.keys(all)) if (!k.startsWith(dateKey + '|')) delete all[k];
    const key = `${dateKey}|${lab}`;
    if (action === 'countdown') all[key] = { startMs: now + Math.max(1, Math.min(120, Number(minutes) || 10)) * 60e3 };
    else delete all[key];
    db.save();
    return lab;
  }

  // Event nights: preshow at a set time tonight, with its length (Live tab).
  function setEventPreshow(at, seconds) {
    const dateKey = parts(clock.now(), cfg().timezone).dateKey;
    const ok = /^\d{2}:\d{2}(:\d{2})?$/.test(String(at || ''));
    const sec = Math.round(Number(seconds) || 0);
    d().eventPreshow = ok || sec > 0 ? { [dateKey]: { at: ok ? String(at) : '', seconds: sec > 0 && sec <= 3600 ? sec : 0 } } : {};
    db.save();
  }

  // Live tab "+5 minutes" (or back to 0) for the Encounter that is live now.
  function runLong(minutes) {
    const dateKey = parts(clock.now(), cfg().timezone).dateKey;
    const snap = snapshot();
    if (!snap.isLive || !snap.encounter) return null;
    const key = `${dateKey}|${snap.encounter.label}`;
    const was = (d().runLong || {})[key] || 0;
    const all = Object.fromEntries(Object.entries(d().runLong || {}).filter(([k]) => k.startsWith(dateKey + '|')));
    all[key] = minutes ? Math.min(120, was + minutes) : 0;
    d().runLong = all;
    db.save();
    return { label: snap.encounter.label, minutes: all[key] };
  }

  function setEventStreamed(on, from, to) {
    const dateKey = parts(clock.now(), cfg().timezone).dateKey;
    const hm = (v) => (/^\d{2}:\d{2}$/.test(String(v || '')) ? String(v) : '');
    d().streamedEvents = on ? { [dateKey]: { from: hm(from), to: hm(to) } } : {};
    db.save();
  }

  function health() {
    return {
      sampleMode: !!cfg().sampleMode,
      plan: { source: planSource, error: planError, fetchedAt: planFetchedAt, title: plan && plan.title, date: plan && plan.date },
      slack: { error: slackError, syncedAt: slackSyncedAt, photos: Object.keys(slackPhotos).length, connected: !!cfg().slack.botToken },
      propresenter: { auditorium: { ...aud.status, current: undefined, next: undefined }, broadcast: { ...bc.status, current: undefined, next: undefined } },
      wireless: { receivers: shure.status() },
    };
  }

  return { scheduleOverview, runLong, rosterToday, subKey, recordCrew, RECORD_CREW, preshowAction, startAction, setEventStreamed, setEventPreshow, propThumbnail, startLoops, refreshPlan, refreshPhotos, restartProPresenter, restartWireless, wirelessChannels: () => shure.channels(), wirelessRows: () => lastWirelessRows, getHosts: () => hosts, getTeamRosters: () => teamRosters, refreshHosts, snapshot, health, songKey, getPlan: () => plan, getSlackPhotos: () => slackPhotos, getPcoPhotos: () => pcoPhotos, getGhPhotos: () => ghSlackPhotos,
    // Earliest PCO time today (call time, rehearsal or service) from this
    // week's Encounter-like plans (worship / production / service management /
    // broadcast people scheduled): TVs turn on 30 min before it on non-Sundays.
    firstCallToday: () => {
      const tz = cfg().timezone;
      const today = parts(Date.now(), tz).dateKey;
      const t = weekEvents.filter((e) => e.crew && e.kind !== 'allday' && parts(e.startMs, tz).dateKey === today).map((e) => ({ ms: e.startMs, name: e.name }));
      t.sort((a, b) => a.ms - b.ms);
      return t[0] || null;
    } };
}

module.exports = { makeEngine, songKey, resolveTitle, encountersIn, teacherIn };

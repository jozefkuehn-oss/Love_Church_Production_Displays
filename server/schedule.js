// Works out one day's Encounters from as little setup as possible. Planning
// Center gives the start and end times; the Schedule page only holds what
// Planning Center doesn't know (Resi's stream times, preshows) and changes.
//   dayRows()   the day's Encounters, for the screens and the Schedule page
//   attention() what still needs a person, for Broadcast Top and the Schedule page

const toMin = (hm) => { const [h, m] = String(hm || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
const toHM = (m) => { const x = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
const plus = (hm, n) => toHM(toMin(hm) + n);
const usualPreshowEnd = (start) => `${plus(start, -1)}:30`; // 0:30 before the start
const nameOf = (start) => { const [h, m] = start.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')}`; };

// The regular events: Planning Center service type → what it's usually like.
// start / run (minutes) only fill in a date Planning Center doesn't have yet.
const EVENT_PRESETS = {
  380989: { name: 'REV Rally', start: '19:05', run: 82, preshow: false, streamed: false },
  1367267: { name: 'All-In Leadership Night', start: '18:30', run: 120, preshow: false, streamed: false },
  1207771: { name: 'Radiant', start: '18:30', run: 74, preshow: false, streamed: false },
  1718542: { name: 'VALOR', start: '18:30', run: 120, preshow: false, streamed: false },
  1492353: { name: 'Other special event', start: '18:30', run: 90, preshow: false, streamed: false },
};
const presetsOf = (sch) => {
  const out = {};
  for (const [id, p] of Object.entries(EVENT_PRESETS)) out[id] = { ...p, ...((sch && sch.eventPresets) || {})[id], name: p.name };
  return out;
};

// Same Encounter in Planning Center: by start, by name, or by its place in the day.
const pcoFor = (r, i, rows, times) => (times || []).find((t) => t.start === r.start) || (times || []).find((t) => t.label === r.label) || (times && times.length === rows.length ? times[i] : null);

function dayRows({ schedule, date, times, typeId, isEvent }) {
  const sch = schedule || {};
  const over = sch.overrides && sch.overrides[date] && sch.overrides[date].encounters;
  let rows;
  if (over && over.length) {
    rows = over.map((r, i) => {
      const t = pcoFor(r, i, over, times);
      const end = r.run ? plus(r.start, r.run) : t && t.end ? (t.start === r.start ? t.end : plus(r.start, toMin(t.end) - toMin(t.start))) : r.end || '';
      return { ...r, end };
    });
  } else if (isEvent) {
    if (!times || !times.length) return [];
    const p = presetsOf(sch)[typeId] || {};
    rows = times.map((t) => ({
      label: t.label, start: t.start, end: t.end || '', streamed: !!p.streamed,
      preshowEnd: p.preshow ? usualPreshowEnd(t.start) : '', ...(p.preshowSeconds ? { preshowSeconds: p.preshowSeconds } : {}),
    }));
  } else {
    const base = sch.encounters || [];
    if (!times || !times.length) return base.map((e) => ({ ...e }));
    rows = times.map((t, i) => {
      const m = base.find((e) => e.start === t.start) || base.find((e) => e.label === t.label);
      if (m) return { ...m, label: t.label, start: t.start };
      // Planning Center moved the start: keep what the Encounter in this spot
      // does (streamed or not, preshow or not) and shift its times along.
      const spot = base[i];
      if (!spot) return { label: t.label, start: t.start, preshowEnd: usualPreshowEnd(t.start), unknown: true };
      const by = toMin(t.start) - toMin(spot.start);
      const r = { ...spot, label: t.label, start: t.start, preshowEnd: spot.preshowEnd ? usualPreshowEnd(t.start) : '' };
      if (spot.streamStart || spot.streamEnd) {
        r.streamStart = plus(spot.streamStart || spot.start, by);
        r.streamEnd = plus(spot.streamEnd || plus(spot.start, 75), by);
        // Never past the next Encounter: its screens need 5 minutes to reset.
        const next = times[i + 1];
        const latest = next ? toMin(next.start) - (sch.liveTailMinutes ?? 5) : null;
        if (latest != null && toMin(r.streamEnd) > latest) r.streamEnd = toHM(latest);
        r.guessed = true;
      }
      return r;
    });
  }
  // Marked as streamed with no Resi times typed yet: Resi usually starts 10
  // minutes before and stops 5 minutes after. Used until someone types them.
  return rows.map((r) => {
    if (r.streamed && !(r.streamStart && r.streamEnd)) return { ...r, streamStart: r.streamStart || plus(r.start, -10), streamEnd: r.streamEnd || plus(r.end || plus(r.start, 75), 5), guessed: true };
    return r.est ? { ...r, guessed: true } : r; // est = an estimate nobody has checked yet
  });
}

const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
const missing = (v) => !String(v || '').trim() || /^needs?\b/i.test(String(v).trim());

// The kinds of reminder. Schedule → More settings picks which ones show on
// Broadcast Top (schedule.attentionOff); the Schedule page always lists them all.
const ATTENTION_KINDS = ['stream', 'unknown', 'preshow', 'start', 'notes', 'songs', 'pco'];

// days: [{ date, name, when, rows, times, isEvent, plan, notes(label) }], soonest
// first; `plan` only for the plan that is loaded. soon = today or tomorrow.
function attention({ days, songs, songKey, hidden, off, pcoError }) {
  const out = [];
  const add = (day, kind, text, where) => {
    const key = `${day ? day.date : ''}|${kind}`;
    out.push({ key, date: day ? day.date : '', when: day ? `${day.when} · ${day.name}` : '', text, where, hidden: !!(hidden || {})[key], off: !!(off || {})[kind.split(':')[0]] });
  };
  if (pcoError) add(null, 'pco', 'Planning Center isn’t connecting, so times may be old.', 'Settings');
  for (const day of days) {
    const g = day.rows.filter((r) => r.guessed).map((r) => r.label);
    if (g.length) add(day, 'stream:' + day.rows.filter((r) => r.guessed).map((r) => r.start).join(), `Check the Resi times for ${list(g)}. The screens are using an estimate.`, 'Schedule');
    const u = day.rows.filter((r) => r.unknown).map((r) => r.label);
    if (u.length) add(day, 'unknown:' + u.join(), `${list(u)} is new. Say whether it’s streamed.`, 'Schedule');
    const np = day.rows.filter((r) => (r.streamStart || r.streamEnd) && !r.preshowEnd).map((r) => r.label);
    if (np.length) add(day, 'preshow:' + np.join(), `${list(np)} ${np.length > 1 ? 'are' : 'is'} streamed but ${np.length > 1 ? 'have' : 'has'} no preshow.`, 'Schedule');
    if (day.override && day.times && day.times.length) {
      const a = day.rows.map((r) => r.start).join();
      const b = day.times.map((t) => t.start).join();
      if (a !== b) add(day, `start:${a}|${b}`, `Planning Center says ${list(day.times.map((t) => nameOf(t.start)))}, but the Schedule says ${list(day.rows.map((r) => nameOf(r.start)))}.`, 'Schedule');
    }
    if (!day.soon || !day.plan) continue;
    if ((day.plan.items || []).some((it) => it.type !== 'header' && /\bmessage\b/i.test(it.title || ''))) {
      const n = day.rows.filter((r) => missing(day.notes(r.label)) || /^notes in detail$/i.test(day.notes(r.label).trim())).map((r) => r.label);
      if (n.length) add(day, 'notes:' + n.join(), `Message notes are missing${n.length < day.rows.length ? ` for ${list(n)}` : ''}.`, 'Live');
    }
    const bad = [];
    for (const it of day.plan.items || []) {
      if (it.type !== 'song' || /washed \(remix\)/i.test(it.title)) continue;
      const s = (songs || {})[songKey(it.title)] || {};
      if ((missing(s.progression) || missing(s.feel)) && !bad.includes(it.title)) bad.push(it.title);
    }
    if (bad.length) add(day, 'songs:' + bad.join(), `${bad.length === 1 ? bad[0] + ' needs' : bad.length + ' songs need'} a progression or feel${bad.length > 1 ? `: ${bad.slice(0, 2).join(', ')}${bad.length > 2 ? '…' : ''}` : ''}.`, 'Songs');
  }
  return out;
}

module.exports = { dayRows, attention, ATTENTION_KINDS, presetsOf, EVENT_PRESETS, usualPreshowEnd, plus, toMin, nameOf };

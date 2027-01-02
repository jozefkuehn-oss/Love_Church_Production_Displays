/* Admin + leader page. Leaders see Messages and Live; admins also get
   Displays (layout editor), People (photos), Songs, Schedule, Wireless,
   Accounts and Settings. Built to work on a phone. */
(function () {
  const app = document.getElementById('app');
  const tabsEl = document.getElementById('tabs');
  const whoEl = document.getElementById('who');
  const S = { me: null, canSend: false, reason: '', tab: 'messages', timers: [] };

  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  async function api(path, opts = {}) {
    const res = await fetch(path, {
      method: opts.method || (opts.body ? 'POST' : 'GET'),
      headers: opts.body ? { 'Content-Type': 'application/json' } : {},
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      credentials: 'same-origin',
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && path !== '/api/login' && path !== '/api/login-role') {
      S.me = null;
      showLogin();
      throw new Error(data.error || 'Please sign in.');
    }
    if (!res.ok) throw new Error(data.error || `Something went wrong (${res.status}).`);
    return data;
  }

  let toastT;
  function toast(msg, err) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = 'toast' + (err ? ' err' : '');
    t.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => (t.hidden = true), err ? 5000 : 2200);
  }
  const fail = (e) => toast(e.message, true);

  function clearTimers() {
    S.timers.forEach(clearInterval);
    S.timers = [];
  }

  const fmtTime = (ms) => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const dur = (ms) => {
    if (ms == null) return '—';
    const neg = ms < 0;
    const t = Math.round(Math.abs(ms) / 1000);
    return `${neg ? '+' : ''}${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  };

  // ---------------- boot / sign-in ----------------
  async function boot() {
    try {
      const setup = await api('/api/setup-needed');
      if (setup.needed) return showSetup();
      const me = await api('/api/me');
      if (!me.account) return showLogin();
      S.me = me.account;
      S.canSend = me.canSend;
      S.reason = me.reason;
      const hash = location.hash.replace('#', '');
      const p = S.me.perms || [];
      const home = p.includes('handhelds') && !p.includes('wireless') ? 'handhelds' : 'messages';
      S.tab = tabsFor().some((t) => t.id === hash) ? hash : home;
      renderShell();
    } catch (e) {
      app.innerHTML = `<p class="muted">${esc(e.message)}</p>`;
    }
  }

  function showSetup() {
    tabsEl.hidden = true;
    whoEl.innerHTML = '';
    app.innerHTML = `<div class="login card"><h1>First-time setup</h1>
      <p class="muted">Create the first admin account. You’ll add other leaders after this.</p>
      <label>Your name<input id="sn" autocomplete="name" placeholder="Jozef Kuehn"></label>
      <label>Name in Planning Center (if different)<input id="spn" placeholder="Same as above"></label>
      <label>Choose a 4–8 digit PIN<input id="sp" inputmode="numeric" type="password" maxlength="8"></label>
      <button class="primary" id="sgo">Create admin account</button></div>`;
    $('#sgo').onclick = async () => {
      try {
        await api('/api/setup', { body: { name: $('#sn').value, pcoName: $('#spn').value || $('#sn').value, pin: $('#sp').value } });
        boot();
      } catch (e) {
        fail(e);
      }
    };
  }

  // Sign-in: pick the role you're serving in today, then its PIN.
  // Admins use their personal account from the link at the bottom.
  async function showLogin(mode) {
    clearTimers();
    tabsEl.hidden = true;
    whoEl.innerHTML = '';
    document.onkeydown = null;
    const store = {
      get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
      set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
    };
    if (mode === 'admin') {
      const accounts = await fetch('/api/accounts/public').then((r) => r.json());
      app.innerHTML = `<div class="login card"><div class="row sp"><h1 style="margin:0">Admin sign-in</h1><button class="small ghost" id="back">Back</button></div>
        <label>Your name<select id="la">${accounts.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></label>
        ${pinPadHtml()}<p class="dim">Forgot your PIN? Another admin can reset it.</p></div>`;
      const saved = store.get('lcd_last');
      if (saved && accounts.some((a) => a.id === saved)) $('#la').value = saved;
      $('#back').onclick = () => showLogin();
      return pinPad(async (pin) => {
        await api('/api/login', { body: { accountId: $('#la').value, pin } });
        store.set('lcd_last', $('#la').value);
        boot();
      });
    }
    const roles = await fetch('/api/roles/public').then((r) => r.json());
    const last = store.get('lcd_role');
    app.innerHTML = `<div class="login card" style="max-width:640px"><h1 style="margin:0">What are you serving as today?</h1>
      <p class="muted" style="margin:0">Pick your role, then enter the role PIN.</p>
      <div class="rolegrid">${roles
        .map(
          (r) => `<button class="rolebtn ${r.id === last ? 'last' : ''}" data-r="${esc(r.id)}" ${r.hasPin ? '' : 'disabled'}>
            <span class="rn">${esc(r.name)}</span><span class="rp">${r.hasPin ? (r.person ? 'Today: ' + esc(r.person) : '&nbsp;') : 'No PIN set yet'}</span></button>`
        )
        .join('')}</div>
      <button class="small ghost" id="adm" style="align-self:flex-start">Admin sign-in</button></div>`;
    $('#adm').onclick = () => showLogin('admin');
    $$('.rolebtn').forEach(
      (b) =>
        (b.onclick = () => {
          const r = roles.find((x) => x.id === b.dataset.r);
          app.innerHTML = `<div class="login card"><div class="row sp"><div><div class="dim">Signing in as</div><h1 style="margin:0">${esc(r.name)}</h1>${r.person ? `<div class="muted">${esc(r.person)}</div>` : ''}</div><button class="small ghost" id="back">Back</button></div>
            ${pinPadHtml()}<p class="dim">You stay signed in until midnight.</p></div>`;
          $('#back').onclick = () => showLogin();
          pinPad(async (pin) => {
            await api('/api/login-role', { body: { roleId: r.id, pin } });
            store.set('lcd_role', r.id);
            boot();
          });
        })
    );
  }

  function pinPadHtml() {
    return `<div class="pin-dots" id="pd"></div>
      <div class="pinpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '→'].map((k) => `<button data-k="${k}" class="${k === '→' ? 'primary' : ''}">${k}</button>`).join('')}</div>`;
  }
  function pinPad(submit) {
    let pin = '';
    const dots = () => ($('#pd').innerHTML = Array.from({ length: Math.max(4, pin.length) }, (_, i) => `<span class="${i < pin.length ? 'on' : ''}"></span>`).join(''));
    dots();
    const go = async () => {
      try {
        await submit(pin);
      } catch (e) {
        pin = '';
        dots();
        fail(e);
      }
    };
    $$('.pinpad button').forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.k;
          if (k === '⌫') pin = pin.slice(0, -1);
          else if (k === '→') return go();
          else if (pin.length < 8) pin += k;
          dots();
        })
    );
    document.onkeydown = (e) => {
      if (!$('#pd')) return;
      if (/^\d$/.test(e.key) && pin.length < 8) pin += e.key;
      else if (e.key === 'Backspace') pin = pin.slice(0, -1);
      else if (e.key === 'Enter') return go();
      else return;
      dots();
    };
  }

  // ---------------- shell ----------------
  function tabsFor() {
    const perms = (S.me && S.me.perms) || [];
    const t = [{ id: 'messages', name: 'Messages' }];
    if (['live', 'subs', 'recording', 'rehearsal'].some((x) => perms.includes(x))) t.push({ id: 'live', name: 'Live' });
    if (perms.includes('handhelds')) t.push({ id: 'handhelds', name: 'Speaking Mics' });
    if (S.me && S.me.role !== 'admin' && perms.includes('wireless')) t.push({ id: 'wireless', name: 'Mics' });
    if (S.me && S.me.role === 'admin')
      t.push(
        { id: 'displays', name: 'Displays' },
        { id: 'people', name: 'People' },
        { id: 'songs', name: 'Songs' },
        { id: 'schedule', name: 'Schedule' },
        { id: 'wireless', name: 'Wireless' }
      );
    if (S.me && S.me.role === 'admin') t.push({ id: 'animations', name: 'Animations' }, { id: 'perms', name: 'Permissions' });
    if (perms.includes('roles')) t.push({ id: 'accounts', name: 'Roles & PINs' });
    if (S.me && S.me.role === 'admin') t.push({ id: 'settings', name: 'Settings' });
    return t;
  }

  function renderShell() {
    document.onkeydown = null;
    whoEl.innerHTML = `<span>${esc(S.me.name)}${S.me.role === 'admin' ? ' · admin' : ''}</span><button class="small ghost" id="lo">Sign out</button>`;
    $('#lo').onclick = async () => {
      await api('/api/logout', { body: {} }).catch(() => {});
      showLogin();
    };
    tabsEl.hidden = false;
    tabsEl.innerHTML = tabsFor()
      .map((t) => `<button data-t="${t.id}" class="${t.id === S.tab ? 'on' : ''}">${t.name}</button>`)
      .join('');
    $$('button', tabsEl).forEach(
      (b) =>
        (b.onclick = () => {
          S.tab = b.dataset.t;
          location.hash = S.tab;
          renderShell();
        })
    );
    clearTimers();
    (VIEWS[S.tab] || VIEWS.messages)().catch(fail);
  }

  // ---------------- Messages ----------------
  const LEVELS = [
    { id: 'info', name: 'Info', color: 'var(--pink)' },
    { id: 'heads', name: 'Heads-up', color: 'var(--yellow)' },
    { id: 'urgent', name: 'Urgent', color: 'var(--red)' },
  ];
  const msgState = { targets: ['all'], level: 'info', seconds: null };

  async function viewMessages() {
    const data = await api('/api/messages');
    if (msgState.seconds == null) msgState.seconds = data.defaultSeconds;
    const durations = [
      [30, '30 sec'],
      [60, '1 min'],
      [120, '2 min'],
      [300, '5 min'],
      [600, '10 min'],
      [0, 'Until cleared'],
    ];
    app.innerHTML = `
      ${S.canSend ? '' : `<div class="banner">${esc(S.reason)}</div>`}
      <div class="card">
        <h2 style="margin:0">Send to the displays</h2>
        <textarea id="mt" maxlength="140" placeholder="Type a message…"></textarea>
        <div class="chips" id="qk">${data.quick.map((q) => `<button class="chip" data-q="${esc(q)}">${esc(q.trim())}</button>`).join('')}</div>
        <div><div class="dim" style="margin-bottom:6px">Show on</div>
          <div class="chips" id="tg">${[{ id: 'all', name: 'All displays' }, ...data.displays].map((d) => `<button class="chip ${msgState.targets.includes(d.id) ? 'on' : ''}" data-id="${d.id}">${esc(d.name)}</button>`).join('')}</div></div>
        <div class="seg" id="lv">${LEVELS.map((l) => `<button data-l="${l.id}" class="${l.id} ${msgState.level === l.id ? 'on' : ''}">${l.name}</button>`).join('')}</div>
        <div class="row nowrap"><label class="grow">Clear after<select id="md">${durations.map(([v, n]) => `<option value="${v}" ${v === msgState.seconds ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          <button class="primary" id="ms" style="align-self:flex-end;min-width:120px" ${S.canSend ? '' : 'disabled'}>Send</button></div>
      </div>
      <div class="row sp"><h2>On the displays now</h2><button class="small ghost" id="ca">Clear all</button></div>
      <div class="list" id="active"></div>
      <div class="row sp"><h2>Today’s log</h2>${(S.me.perms || []).includes('admin') ? '<button class="small danger" id="dm">Delete all messages</button>' : ''}</div><div class="list" id="log"></div>`;

    const mt = $('#mt');
    $$('#qk .chip').forEach(
      (b) =>
        (b.onclick = () => {
          mt.value = b.dataset.q;
          mt.focus();
          mt.setSelectionRange(mt.value.length, mt.value.length);
        })
    );
    $$('#tg .chip').forEach(
      (b) =>
        (b.onclick = () => {
          const id = b.dataset.id;
          if (id === 'all') msgState.targets = ['all'];
          else {
            msgState.targets = msgState.targets.filter((t) => t !== 'all');
            msgState.targets = msgState.targets.includes(id) ? msgState.targets.filter((t) => t !== id) : [...msgState.targets, id];
            if (!msgState.targets.length) msgState.targets = ['all'];
          }
          $$('#tg .chip').forEach((c) => c.classList.toggle('on', msgState.targets.includes(c.dataset.id)));
        })
    );
    $$('#lv button').forEach(
      (b) =>
        (b.onclick = () => {
          msgState.level = b.dataset.l;
          $$('#lv button').forEach((c) => c.classList.toggle('on', c.dataset.l === msgState.level));
        })
    );
    $('#md').onchange = (e) => (msgState.seconds = Number(e.target.value));
    $('#ms').onclick = async () => {
      try {
        await api('/api/messages', { body: { text: mt.value, level: msgState.level, targets: msgState.targets, seconds: msgState.seconds } });
        mt.value = '';
        toast('Sent');
        refresh();
      } catch (e) {
        fail(e);
      }
    };
    if ($('#dm')) $('#dm').onclick = async () => {
      if (!confirm('Delete every message (the log too) and take any still showing off the screens?')) return;
      try {
        const r = await api('/api/messages/delete-all', { body: {} });
        toast(`Deleted ${r.deleted} message${r.deleted === 1 ? '' : 's'}`);
      } catch (e) {
        fail(e);
      }
      refresh();
    };
    $('#ca').onclick = async () => {
      await api('/api/messages/clear-all', { body: {} }).catch(fail);
      refresh();
    };

    const names = Object.fromEntries([['all', 'All'], ...data.displays.map((d) => [d.id, d.name])]);
    function row(m, active) {
      const lvl = LEVELS.find((l) => l.id === m.level) || LEVELS[0];
      return `<div class="msg ${m.cleared ? 'cleared' : ''}"><span class="lvl" style="background:${lvl.color}"></span>
        <div class="grow"><div class="t">${esc(m.text)}</div><div class="m">${esc(m.from)} · ${fmtTime(m.at)} · ${m.targets.map((t) => esc(names[t] || t)).join(', ')}${m.cleared ? ' · cleared' + (m.clearedBy ? ' by ' + esc(m.clearedBy) : '') : ''}</div></div>
        ${active ? `<button class="small" data-clear="${m.id}">Clear</button>` : ''}</div>`;
    }
    async function refresh() {
      const d = await api('/api/messages').catch(() => null);
      if (!d || !$('#active')) return;
      const now = Date.now();
      const active = d.messages.filter((m) => !m.cleared && (!m.expiresAt || m.expiresAt > now));
      $('#active').innerHTML = active.length ? active.map((m) => row(m, true)).join('') : '<p class="dim">Nothing showing right now.</p>';
      $('#log').innerHTML = d.messages.length ? d.messages.map((m) => row(m, false)).join('') : '<p class="dim">No messages yet today.</p>';
      $$('[data-clear]').forEach(
        (b) =>
          (b.onclick = async () => {
            await api(`/api/messages/${b.dataset.clear}/clear`, { body: {} }).catch(fail);
            refresh();
          })
      );
    }
    refresh();
    S.timers.push(setInterval(refresh, 5000));
  }

  // ---------------- Live ----------------
  async function viewLive() {
    const my = (S.me && S.me.perms) || [];
    const has = (x) => my.includes(x);
    app.innerHTML = `<div class="card" ${has('live') ? '' : 'hidden'}><div class="row sp"><div><h2 style="margin:0" id="lh">Live</h2><div class="dim" id="ls"></div></div>
      <div class="row"><button id="lp">◀ Back</button><button class="primary" id="ln">Next ▶</button></div></div>
      <button class="ghost" id="la">Follow ProPresenter / planned timing again</button>
      <p class="dim">Tap an item if the screens are on the wrong part of the plan. A position set here holds until ProPresenter moves to a different presentation.</p></div>
      <div class="card" id="ps" style="margin-top:12px" ${has('live') ? '' : 'hidden'}></div>
      <div class="card" id="pp" style="margin-top:12px" ${has('live') ? '' : 'hidden'}><div class="row sp"><strong>Pre-/Post-Show Teleprompter points</strong><span class="dim">Shows on the Pre-/Post-Show Teleprompter</span></div>
        <textarea id="ppt" rows="5" placeholder="• Welcome"></textarea>
        <div class="row"><button class="primary" id="pps">Save points</button></div></div>
      <div class="card" id="mnc" style="margin-top:12px" ${has('live') ? '' : 'hidden'}><div class="row sp"><strong>Message notes</strong><span class="dim" id="mns"></span></div>
        <p class="dim" style="margin:4px 0">Usually these come from the Details of the Message item in Planning Center. If they’re missing (or need fixing), paste them here for this Sunday — what’s here wins. Clear it and Save to go back to Planning Center’s.</p>
        <textarea id="mnt" rows="6" placeholder="Paste the message notes here"></textarea>
        <div class="row"><button class="primary" id="mnsave">Save notes</button></div></div>
      <div class="card" id="anc" style="margin-top:12px" ${has('live') ? '' : 'hidden'}><div class="row sp"><strong>Midweek announcements</strong><span class="dim">Shows on every screen Monday–Saturday</span></div>
        <textarea id="ant" rows="4" placeholder="• Team night Thursday 7 PM"></textarea>
        <div class="row"><button class="primary" id="ansave">Save announcements</button></div></div>
      ${has('subs') ? '<div class="card" id="sbc" style="margin-top:12px"></div>' : ''}
      ${has('recording') ? '<div class="card" id="rc" style="margin-top:12px"></div>' : ''}
      ${has('rehearsal') ? '<div class="card" id="rh" style="margin-top:12px"></div>' : ''}
      <div class="card" id="pl" hidden style="margin-top:12px"></div>
      <div class="list" id="li" style="margin-top:12px"></div>`;
    const act = (a, body = {}) => api('/api/live/' + a, { body }).then(load).catch(fail);
    $('#lp').onclick = () => act('prev');
    $('#ln').onclick = () => act('next');
    $('#la').onclick = () => act('auto');
    async function load() {
      const d = await api('/api/live').catch(() => null);
      if (!d || !$('#li')) return;
      $('#lh').textContent = d.encounter ? `${d.encounter.label} Encounter` : 'No Encounter today';
      const src = { propresenter: 'Following Auditorium ProPresenter', manual: 'Set by hand', planned: 'Planned timing' }[d.indexSource];
      $('#ls').innerHTML = `<span class="status"><span class="dot ${d.indexSource === 'propresenter' ? 'ok' : d.indexSource === 'manual' ? 'warn' : ''}"></span>${src}</span> · Item remaining ${dur(d.remaining)}`;
      $('#li').innerHTML = d.items
        .map((it, i) => `<button class="item ${it.status === 'now' ? 'now' : it.status === 'done' ? 'done' : ''}" data-i="${i}"><span class="grow">${esc(it.title)}</span>${it.key ? `<span class="dim">${esc(it.key)}</span>` : ''}</button>`)
        .join('');
      $$('#li .item').forEach((b) => (b.onclick = () => act('set', { index: Number(b.dataset.i) })));
      // Preshow timer controls.
      const p = d.preshow;
      const len = d.preshowSeconds;
      const lenTxt = `${Math.floor(len / 60)}:${String(len % 60).padStart(2, '0')}`;
      const ev = d.event;
      const st = !p ? (ev ? `${ev}: no preshow yet` : 'No preshow scheduled right now')
        : p.hold ? `${p.label} preshow · STANDBY, fire when ready`
        : p.state === 'waiting' ? `${p.label} preshow · starts ${new Date(p.startMs).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })}`
        : p.state === 'running' ? `${p.label} preshow · ${dur(p.remainingMs)} left`
        : `${p.label} preshow · OVER by ${dur(-p.remainingMs).replace('+', '')}`;
      const tod = (ms) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      // Don't redraw while a stream time is being typed.
      const typing = document.activeElement && ['evsfrom', 'evsto', 'evpsat', 'evpslen'].includes(document.activeElement.id);
      const evp = d.eventPreshow || {};
      const mss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      if (!typing) $('#ps').innerHTML = `<div class="row sp"><strong>Preshow timer</strong><span class="status"><span class="dot ${p && p.state === 'over' ? 'bad' : p && p.state === 'running' ? 'ok' : ''}"></span>${esc(st)}${p && p.manual ? ' · started by hand' : ''}</span></div>
        ${d.isLive ? `<div class="row sp" style="margin-bottom:8px"><span class="dim">Running long? Keeps the screens in Live.${d.ranLong ? ` <b style="color:var(--yellow)">+${d.ranLong} minutes</b>` : ''}</span><span class="row"><button class="small" data-long="5">+5 minutes</button>${d.ranLong ? '<button class="small ghost" data-long="0">Back to normal</button>' : ''}</span></div>` : ''}
        ${ev ? `<div class="row sp" style="margin-bottom:8px"><span class="dim">${d.eventCountdown && d.startMs ? `${esc(ev)} starts ${new Date(d.startMs).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })}` : `${esc(ev)} start: Planning Center time`}</span><span class="row"><label class="row" style="gap:6px"><input type="checkbox" id="evstream" ${d.eventStreamed ? 'checked' : ''}> Streamed tonight</label>${ev ? `<label class="row" style="gap:6px">stream from <input type="time" id="evsfrom" value="${esc((d.eventStreamTimes || {}).from || '')}"></label><label class="row" style="gap:6px">to <input type="time" id="evsto" value="${esc((d.eventStreamTimes || {}).to || '')}"></label><span class="dim">${d.eventStreamed && d.eventStreamStartMs ? `${tod(d.eventStreamStartMs)}–${d.eventStreamEndMs ? tod(d.eventStreamEndMs) : '?'}` : ''}</span>` : ''}<button class="small" data-es="countdown">Start 10:00 countdown</button>${d.eventCountdown ? '<button class="small ghost" data-es="reset">Back to PCO time</button>' : ''}</span></div>` : ''}
        ${ev ? `<div class="row" style="margin-bottom:8px"><label class="row" style="gap:6px">Preshow at <input type="time" step="1" id="evpsat" value="${esc(evp.at || '')}"></label><label class="row" style="gap:6px">length <input id="evpslen" style="width:70px" placeholder="3:00" value="${evp.seconds ? mss(evp.seconds) : ''}"></label><span class="dim">${evp.at ? `starts by itself at ${esc(evp.at.length === 5 ? evp.at + ':00' : evp.at)}, ${mss(len)} long` : 'blank = Preshow ends in the Schedule, or by hand'}</span></div>` : ''}
        <div class="row"><button class="primary" data-ps="start">${ev ? `Fire preshow now (${lenTxt}, ${esc(ev)} starts 0:30 after; starts by itself at 3:30 on the countdown)` : `Start preshow now (${lenTxt})`}</button><button class="ghost" data-ps="end" ${p && p.state !== 'waiting' ? '' : 'disabled'}>End early</button>${p && p.manual ? '<button class="ghost small" data-ps="reset">Back to scheduled time</button>' : ''}</div>`;
      const sendStream = (on) => api('/api/event-streamed', { method: 'PUT', body: { on, from: $('#evsfrom') ? $('#evsfrom').value : '', to: $('#evsto') ? $('#evsto').value : '' } });
      if ($('#evstream')) $('#evstream').onchange = (e) => sendStream(e.target.checked).then(() => { toast(e.target.checked ? 'Streamed tonight' : 'Not streamed'); load(); }).catch(fail);
      const sendPs = () => {
        const m = String($('#evpslen').value || '').trim().match(/^(\d+)(?::(\d{1,2}))?$/);
        return api('/api/event-preshow', { method: 'PUT', body: { at: $('#evpsat').value, seconds: m ? Number(m[1]) * 60 + Number(m[2] || 0) : 0 } });
      };
      ['#evpsat', '#evpslen'].forEach((s) => $(s) && ($(s).onchange = () => sendPs().then(() => { toast('Preshow saved'); load(); }).catch(fail)));
      ['#evsfrom', '#evsto'].forEach((s) => $(s) && ($(s).onchange = () => sendStream(true).then(() => { toast('Streamed tonight · times saved'); load(); }).catch(fail)));
      $$('[data-long]').forEach((b) => (b.onclick = () => api('/api/run-long', { body: { minutes: Number(b.dataset.long) } }).then((r) => { toast(r.minutes ? `Running long: +${r.minutes} minutes` : 'Back to the normal end'); load(); }).catch(fail)));
      $$('[data-es]').forEach((b) => (b.onclick = () => {
        if (b.dataset.es === 'countdown' && d.eventCountdown && !confirm('Restart the countdown at 10:00?')) return;
        api('/api/event-start/' + b.dataset.es, { body: { minutes: 10 } }).then(() => { toast(b.dataset.es === 'countdown' ? 'Countdown started' : 'Back to the Planning Center time'); load(); }).catch(fail);
      }));
      $$('[data-ps]').forEach((b) => (b.onclick = () => api('/api/preshow/' + b.dataset.ps, { body: {} }).then(() => { toast(b.dataset.ps === 'start' ? 'Preshow started' : b.dataset.ps === 'end' ? 'Preshow ended' : 'Back to the schedule'); load(); }).catch(fail)));
      // ProPresenter presentation -> plan item link (the playlist is built by hand).
      const pl = $('#pl');
      const pres = d.propresenter.presentation;
      if (d.propresenter.auditorium && pres) {
        const linked = d.links[pres] || '';
        const sig = pres + '|' + linked + '|' + d.unmatched + '|' + d.items.length;
        if (pl.dataset.sig !== sig) {
          pl.dataset.sig = sig;
          pl.hidden = false;
          pl.innerHTML = `<div class="row sp"><strong>ProPresenter is on “${esc(pres)}”</strong>${d.unmatched ? '<span class="status"><span class="dot warn"></span>Not matched</span>' : '<span class="status"><span class="dot ok"></span>Matched</span>'}</div>
            <label>This presentation is…<select id="plsel"><option value="">${d.unmatched ? 'Pick the plan item' : 'Match by name (automatic)'}</option>${d.items
              .map((it) => `<option value="${esc(it.title)}" ${it.title === linked ? 'selected' : ''}>${esc(it.title)}</option>`)
              .join('')}</select></label>
            <div class="dim">Saved for future Sundays, so you only link a presentation once.</div>`;
          $('#plsel').onchange = (e) => api('/api/live-link', { body: { presentation: pres, item: e.target.value } }).then(() => { toast('Linked'); pl.dataset.sig = ''; load(); }).catch(fail);
        }
      } else pl.hidden = true;
    }
    api('/api/live').then((d) => {
      if ($('#ppt')) $('#ppt').value = d.preshowPoints || '';
      if ($('#ant')) $('#ant').value = d.announcements || '';
      if ($('#mnt')) {
        $('#mnt').value = d.messageNotesTyped || '';
        const mn = d.messageNotes || {};
        $('#mns').textContent = mn.source === 'manual' ? 'Showing: typed here' : mn.source === 'pco' ? `Showing: Planning Center (${mn.title})` : 'None yet';
      }
    }).catch(() => {});
    // Rehearsal: run the screens as if it were Sunday at a chosen time.
    async function drawRehearsal() {
      const r = await api('/api/rehearsal').catch(() => null);
      if (!r || !$('#rh')) return;
      const fmt = (k) => new Date(k + 'T12:00:00').toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
      $('#rh').innerHTML = r.active
        ? `<div class="row sp"><strong>Rehearsal running</strong><span class="status"><span class="dot warn"></span>Screens think it’s ${esc(fmt(r.date))}, started at ${esc(r.time)}</span></div>
           <p class="dim" style="margin:0">Every screen shows a yellow REHEARSAL tag. It ends by itself at ${new Date(r.until).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.</p>
           <div class="row"><button class="primary" id="rhs">End rehearsal (back to real time)</button></div>`
        : `<div class="row sp"><strong>Rehearsal</strong><span class="dim">Test midweek</span></div>
           <p class="dim" style="margin:0">Runs every screen as if it were ${esc(fmt(r.nextSunday))} at the time you pick, ticking forward from there, using the real plan, ProPresenter and receivers. Try 9:45 to see Pre-Encounter, the preshow cues, Preshow and Live.</p>
           <div class="row"><label>Start the clock at<input type="time" id="rht" value="09:45"></label><button class="primary" id="rhg">Start rehearsal</button></div>`;
      if ($('#rhg')) $('#rhg').onclick = () => api('/api/rehearsal', { body: { time: $('#rht').value } }).then(() => { toast('Rehearsal started'); drawRehearsal(); load(); }).catch(fail);
      if ($('#rhs')) $('#rhs').onclick = () => api('/api/rehearsal', { method: 'DELETE' }).then(() => { toast('Back to real time'); drawRehearsal(); load(); }).catch(fail);
    }
    drawRehearsal();
    // Recording the 11:45: on/off and who stays to record it.
    async function drawRecording() {
      const r = await api('/api/recording').catch(() => null);
      if (!r || !$('#rc') || !r.label) { if ($('#rc')) $('#rc').hidden = true; return; }
      const LABEL = { 'Broadcast ProPresenter Operator': 'Broadcast ProP', 'Broadcast Audio': 'Broadcast Audio', 'Broadcast Producer': 'Broadcast Producer' };
      $('#rc').innerHTML = `<div class="row sp"><strong>Recording the ${esc(r.label)}</strong>
          <label class="inline" style="flex:none"><input type="checkbox" id="rcon" ${r.on ? 'checked' : ''}> ${r.on ? 'On this Sunday' : 'Off'}</label></div>
        <p class="dim" style="margin:0">When on, the ${esc(r.label)} gets recording countdowns (last worship song before the Message through the Post Host), Broadcast Control and Broadcast Audio go Pre-Encounter → Live (no Preshow), and the Broadcast team on every screen becomes Cams 1–3 and the Broadcast Producer below, while Broadcast ProP and Broadcast Audio show under Production, from the moment the 10:00 stream ends. Change anyone who’s filling in.</p>
        <div class="wkrows" style="${r.on ? '' : 'opacity:.55'}">${r.crew
          .map((c, i) => `<label class="wkf">${esc(LABEL[c.position] || c.position)}<input list="rcnames" data-rc="${esc(c.position)}" value="${esc(c.name)}" placeholder="${esc(c.planName || 'Type a name')}"></label>`)
          .join('')}</div>
        <datalist id="rcnames">${r.names.map((n) => `<option value="${esc(n)}">`).join('')}</datalist>
        <div class="row"><button class="primary" id="rcsave">Save crew</button></div>`;
      $('#rcon').onchange = (e) => api('/api/recording', { method: 'PUT', body: { on: e.target.checked } }).then(() => { toast(e.target.checked ? `Recording the ${r.label}` : 'Recording off'); drawRecording(); }).catch(fail);
      $('#rcsave').onclick = () => {
        const crew = {};
        $$('[data-rc]').forEach((el) => (crew[el.dataset.rc] = el.value));
        api('/api/recording', { method: 'PUT', body: { crew } }).then(() => { toast('Crew saved'); drawRecording(); }).catch(fail);
      };
    }
    drawRecording();
    // Subs: who's actually here, for the whole day or one Encounter.
    let subScope = '';
    let subTeam = '';
    async function drawSubs(open) {
      const r = await api('/api/subs').catch(() => null);
      if (!r || !$('#sbc')) return;
      if (!subTeam && r.groups[0]) subTeam = r.groups[0].team;
      const all = r.groups.flatMap((g) => g.rows);
      const n = all.filter((x) => x.sub).length + all.reduce((k, x) => k + Object.keys(x.byEnc || {}).length, 0);
      const scopes = [['', 'All day'], ...r.encounters.map((l) => [l, l])];
      const val = (x) => (subScope ? (x.byEnc || {})[subScope] || '' : x.sub);
      const ph = (x) => (subScope ? x.sub || x.name : x.name);
      const notes = (x) => {
        const bits = [];
        if (x.sub) bits.push(`all day: ${x.sub}`);
        for (const [l, nm] of Object.entries(x.byEnc || {})) bits.push(`${l}: ${nm}`);
        return bits.length ? ` <span style="color:var(--yellow)">· ${esc(bits.join(' · '))}</span>` : '';
      };
      $('#sbc').innerHTML = `<details ${open ? 'open' : ''}><summary class="row sp" style="cursor:pointer"><strong>Subs today</strong><span class="dim">${n ? n + ' sub' + (n > 1 ? 's' : '') : 'Someone didn’t show? Put a sub in their spot'}</span></summary>
        <p class="dim">Pick <b>All day</b> or one Encounter, pick the team, type who’s filling in (suggestions are the people Planning Center has in that position first, then the rest of the team), and tap Save. Every screen uses them: face cards, mics, go-to people. An Encounter’s sub wins over an all-day one. Clear the box and Save to undo.</p>
        <div class="dim" style="margin-top:6px">When</div>
        <div class="row" style="flex-wrap:wrap;gap:6px">${scopes.map(([v, t]) => `<button class="small ${v === subScope ? 'primary' : 'ghost'}" data-scope="${esc(v)}">${esc(t)}</button>`).join('')}</div>
        <div class="dim" style="margin-top:10px">Team</div>
        <div class="row" style="flex-wrap:wrap;gap:6px">${r.groups.map((g) => {
          const k = g.rows.filter((x) => x.sub || Object.keys(x.byEnc || {}).length).length;
          return `<button class="small ${g.team === subTeam ? 'primary' : 'ghost'}" data-team="${esc(g.team)}">${esc(g.team)}${k ? ` <span style="color:var(--yellow)">· ${k}</span>` : ''}</button>`;
        }).join('')}</div>
        ${r.groups.filter((g) => g.team === subTeam).map((g) => `<h3 style="margin:14px 0 6px">${esc(g.team)}</h3>${g.rows
          .map((x) => `<div class="row nowrap" style="margin-bottom:6px;align-items:end"><label class="grow">${esc(x.position)} <span class="dim">· ${esc(x.name)}${x.status !== 'confirmed' ? ' (not confirmed)' : ''}</span>${notes(x)}
            <input list="sbn-${esc(x.key)}" data-sk="${esc(x.key)}" value="${esc(val(x))}" placeholder="${esc(ph(x))}"></label>
            <datalist id="sbn-${esc(x.key)}">${(x.names || r.names).map((nm) => `<option value="${esc(nm)}">`).join('')}</datalist>
            <button class="small ${val(x) ? '' : 'ghost'}" data-sks="${esc(x.key)}">Save</button></div>`)
          .join('')}`).join('')}
        </details>`;
      $$('[data-scope]').forEach((b) => (b.onclick = (e) => { e.preventDefault(); subScope = b.dataset.scope; drawSubs(true); }));
      $$('[data-team]').forEach((b) => (b.onclick = (e) => { e.preventDefault(); subTeam = b.dataset.team; drawSubs(true); }));
      $$('[data-sks]').forEach((b) => (b.onclick = () => {
        const inp = $(`[data-sk="${CSS.escape(b.dataset.sks)}"]`);
        api('/api/subs', { method: 'PUT', body: { key: b.dataset.sks, name: inp.value, encounter: subScope } }).then(() => { toast(inp.value ? `Sub saved${subScope ? ' for the ' + subScope : ' for all day'}` : 'Back to scheduled'); drawSubs(true); }).catch(fail);
      }));
    }
    drawSubs(false);
    if ($('#ansave')) $('#ansave').onclick = () => api('/api/announcements', { method: 'PUT', body: { text: $('#ant').value } }).then(() => toast('Announcements saved')).catch(fail);
    if ($('#mnsave')) $('#mnsave').onclick = () => api('/api/message-notes', { method: 'PUT', body: { text: $('#mnt').value } }).then(() => {
      toast($('#mnt').value.trim() ? 'Message notes saved' : 'Back to Planning Center’s notes');
      api('/api/live').then((d) => { const mn = d.messageNotes || {}; $('#mns').textContent = mn.source === 'manual' ? 'Showing: typed here' : mn.source === 'pco' ? `Showing: Planning Center (${mn.title})` : 'None yet'; });
    }).catch(fail);
    $('#pps').onclick = () => api('/api/preshow-points', { method: 'PUT', body: { text: $('#ppt').value } }).then(() => toast('Points saved')).catch(fail);
    load();
    S.timers.push(setInterval(load, 2500));
  }

  // ---------------- Displays + layout editor ----------------
  // What each widget actually shows, for the layout editor.
  const WIDGET_DESC = {
    title: 'The screen’s heading: a small kicker line (with today’s month and day), the title (use {encounter} for the Encounter time, e.g. “10:00 Encounter”), and an optional sub-line — the phase (Pre-Encounter / Preshow / Live), today’s date, or the day’s Encounter times.',
    clock: 'Time of day, always hh:mm:ss. Follows the rehearsal clock when rehearsal mode is on.',
    preshow: 'The online preshow countdown: counts down to the preshow, then runs the 4:30 preshow itself. When no preshow is coming up it can show something else instead (fallback): projected finish, the clock, item remaining, or a countdown. “Show before” sets how many minutes ahead it appears.',
    countdown: 'A countdown to one moment you pick (target): next Encounter start, next stream start, next band-to-stage call, stream end, this Encounter’s start, band to stage, stream start, positions call, first stream, or next Encounter. {next} in the label becomes that Encounter’s time.',
    encountersToday: 'A strip of today’s Encounter times, each tagged LIVE, PRESHOW, NEXT or DONE.',
    firstUp: 'The first song or item of the next Encounter, with its key and the song bank’s feel — what the band and cameras open on.',
    itemRemaining: 'Time left in the item that’s live now: its length in the Planning Center plan minus how long it’s been up (it starts when FOH ProPresenter, or a tap on the Live page, moves to it). Goes negative when the item runs over.',
    projected: 'When this Encounter is on track to end, adding up the rest of the plan from now. With a label set it instead shows how far ahead or behind plan it’s running (FOH style).',
    runOfShow: 'The run of show for the Encounter that’s live, from the Planning Center plan: done / now / next, with lengths. Follows FOH ProPresenter. Long plans scroll with the live item kept in view.',
    runOfShowDay: 'The whole day’s plan, every item for every Encounter, with the live one highlighted.',
    songNow: 'The song that’s live now: title, key and lead, plus the song bank’s feel and progression if switched on. Song bank entries are edited in Admin → Songs.',
    songNext: 'The next item in the plan (song or not), with its key and length.',
    worshipDirection: 'Worship direction for today’s songs from the song bank: feel (tempo first), progression and notes, one card per song. If they don’t all fit, the cards page through every 12 seconds.',
    keys: 'Tiles with the key of every song in the set, the live one highlighted.',
    needs: 'The next three items with when each starts and what it needs (video, mics, lyrics, walk-ups…).',
    graphics: 'What Broadcast ProPresenter has up and next — the stream graphics.',
    faces: 'Face cards for a group of people from today’s plan (photo, name, role): stage, communicators, broadcast, production, service management, leadership or a mix. Look sets the card style: fill, portrait, badge or avatar (round). Columns fixes how many across.',
    worshipMics: 'Every worship team member with their mic and in-ear (IEM), with live battery and RF where the receivers report it.',
    handhelds: 'The speaking mics — HH-1, HH-2, TEACH, BP-1, BP-2 — and who has each one. Only mics that are given out appear. Set them on the Speaking Mics page.',
    goto: 'The go-to people for this room (by default FOH Audio, Service Producer and Broadcast Producer) with photos.',
    wirelessList: 'Every wireless mic with its person and their IEM under it, plus battery and RF. Nothing is cut off; it switches to two columns when long.',
    nowNext: 'One line: what’s live now and what’s next in the run of show.',
    slide: 'The text of the slide that’s up in ProPresenter (FOH = auditorium, or broadcast), live. Pick current or next.',
    slidePreview: 'Pictures of the current and next slides from ProPresenter, as they look on screen.',
    propTimers: 'ProPresenter’s running timers and the stage message, from FOH or broadcast ProPresenter.',
    messageBar: 'Producer messages sent from the control app, plus MIC CHANGE banners. “Big” makes it a large block. Messages clear on their own (1 minute by default).',
    weekEvents: 'What’s happening in the next 7 days, by day: every Planning Center Services plan for this campus (Hallelujah Night, VALOR, Prayer, Young Adult Night…) with its service and rehearsal times, plus Planning Center Calendar events if the account can read the Calendar. Built for the Midweek screen.',
    messageNotes: 'The pastor’s message notes, for the FOH ProPresenter operator: the Details of the Message item in the Planning Center plan, or what was typed in “Message notes” on the Live page (that wins when filled in). When the slide up in ProPresenter matches a paragraph — a scripture, a point — that paragraph lights up and the notes scroll to it.',
    text: 'Fixed text you type here, the preshow talking points edited on the Live page (source: preshowPoints), or the midweek announcements edited on the Live page (source: announcements).',
    image: 'A picture from a web address (src), filling the box or fitting inside it.',
  };
  const OPT_DESC = {
    kicker: 'Small line above the title', showDate: 'Today’s month and day on the small top line (on unless unticked)', title: 'Main text ({encounter} = Encounter time)', sub: 'Line under the title', compact: 'Smaller, single-line version',
    label: 'Heading shown on the block', huge: 'Very large numbers', fallback: 'What to show when nothing is coming up', showBeforeMin: 'Minutes before the preshow to start showing it',
    target: 'Which moment to count down to', accent: 'Pink highlight', showFeel: 'Show the feel line', showProgression: 'Show the progression',
    group: 'Which people', look: 'Card style', collage: 'Edge-to-edge photos, no gaps', columns: 'Cards across (blank = automatic)', roleColor: 'Color for the role line',
    follow: 'Light up and scroll to the paragraph that matches the slide on screen (on unless unticked)',
    which: 'Current or next slide', source: 'Where the content comes from', big: 'Large message block', size: 'Text size in pixels', text: 'The words to show', src: 'Picture address', fit: 'cover fills the box, contain shows it all',
  };
  const WIDGETS = {
    title: { name: 'Title', opts: [['kicker', 'text'], ['title', 'text'], ['sub', ['', 'phase', 'date', 'encounters']], ['compact', 'bool'], ['showDate', 'bool']] },
    clock: { name: 'Time of day', opts: [['label', 'text'], ['compact', 'bool']] },
    preshow: { name: 'Preshow countdown', opts: [['label', 'text'], ['huge', 'bool'], ['compact', 'bool'], ['fallback', ['', 'projected', 'clock', 'itemRemaining', 'countdown']], ['showBeforeMin', 'number']] },
    countdown: { name: 'Countdown', opts: [['target', ['nextStart', 'nextStreamStart', 'nextBandToStage', 'streamEnd', 'encounterStart', 'bandToStage', 'streamStart', 'positions', 'firstStream', 'nextEncounter']], ['label', 'text'], ['accent', 'bool'], ['compact', 'bool'], ['huge', 'bool']] },
    encountersToday: { name: 'Today’s Encounters strip', opts: [['compact', 'bool']] },
    firstUp: { name: 'First up (next Encounter)', opts: [] },
    itemRemaining: { name: 'Item remaining', opts: [['label', 'text'], ['accent', 'bool'], ['compact', 'bool']] },
    projected: { name: 'Projected finish / running', opts: [['label', 'text'], ['compact', 'bool']] },
    runOfShow: { name: 'Run of show (live)', opts: [] },
    runOfShowDay: { name: 'Run of show (full day)', opts: [] },
    songNow: { name: 'Song now', opts: [['showFeel', 'bool'], ['showProgression', 'bool']] },
    songNext: { name: 'Next item', opts: [] },
    worshipDirection: { name: 'Worship direction', opts: [] },
    keys: { name: 'Set keys', opts: [] },
    needs: { name: 'Coming up · needs', opts: [] },
    graphics: { name: 'Broadcast graphics', opts: [] },
    faces: { name: 'Face cards', opts: [['group', ['stage', 'communicators', 'broadcast', 'production', 'service', 'production+service', 'production+service+broadcast', 'leadership', 'stage+communicators', 'leadership+stage+communicators']], ['label', 'text'], ['look', ['fill', 'portrait', 'badge', 'avatar']], ['collage', 'bool'], ['columns', 'number'], ['roleColor', 'text']] },
    worshipMics: { name: 'Worship team mics & IEMs', opts: [['columns', 'number']] },
    handhelds: { name: 'Speaking mics (HH-1, HH-2, TEACH, BP-1, BP-2)', opts: [] },
    goto: { name: 'Go-to people', opts: [] },
    wirelessList: { name: 'Wireless list', opts: [] },
    nowNext: { name: 'Now / next strip', opts: [['compact', 'bool'], ['nowOnly', 'bool']] },
    slide: { name: 'ProPresenter slide', opts: [['which', ['current', 'next']], ['source', ['auditorium', 'broadcast']]] },
    slidePreview: { name: 'ProPresenter slide preview (pictures)', opts: [['source', ['broadcast', 'auditorium']], ['label', 'text'], ['showNext', 'bool']] },
    propTimers: { name: 'ProPresenter timers + stage message', opts: [['source', ['auditorium', 'broadcast']], ['names', 'text'], ['label', 'text']] },
    messageBar: { name: 'Message bar', opts: [['idleText', 'text'], ['legend', 'bool'], ['big', 'bool'], ['hidePreshowCues', 'bool']] },
    weekEvents: { name: 'This week (events)', opts: [['label', 'text'], ['max', 'number']] },
    messageNotes: { name: 'Message notes', opts: [['label', 'text'], ['size', 'number'], ['source', ['auditorium', 'broadcast']], ['follow', 'bool']] },
    text: { name: 'Text', opts: [['label', 'text'], ['source', ['', 'preshowPoints', 'announcements']], ['text', 'text'], ['size', 'number']] },
    image: { name: 'Image', opts: [['src', 'text'], ['fit', ['cover', 'contain']]] },
  };

  // ---------------- TVs (power schedule + launching the dashboard app) ----------------
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function tvStatus(t) {
    const st = t.state || {};
    if (st.status === 'trying') return { dot: 'warn', text: st.message || 'Starting…' };
    if (st.status === 'failed') return { dot: 'bad', text: st.message || 'Didn’t work' };
    if (t.online || st.showing) return { dot: 'ok', text: 'Showing the dashboard' };
    if (st.reachable === false) return { dot: '', text: t.ip ? 'Off or not answering' : 'Needs its IP address' };
    if (st.power === 'on') return { dot: 'warn', text: 'On, not showing the dashboard' };
    if (st.power === 'standby') return { dot: '', text: 'Off (standby)' };
    return { dot: '', text: st.message || '—' };
  }
  async function drawTvs(profiles) {
    const box = $('#tvs');
    if (!box) return;
    const d = await api('/api/tvs');
    const dashOpts = (cur) =>
      `<option value="">— pick a dashboard —</option>` +
      Object.entries(profiles)
        .filter(([, p]) => !String(p.location || '').startsWith('_'))
        .map(([id, p]) => `<option value="${id}" ${id === cur ? 'selected' : ''}>${esc((p.location || 'Other') + ' — ' + p.name)}</option>`)
        .join('');
    const s = d.schedule;
    box.innerHTML = `<div class="card"><div class="row sp"><strong>Schedule</strong><label class="inline"><input type="checkbox" id="tvs-en" ${s.enabled ? 'checked' : ''}> On</label></div>
        <div class="grid2"><label>Turn on at<input type="time" id="tvs-on" value="${esc(s.on)}"></label><label>Turn off at<input type="time" id="tvs-off" value="${esc(s.off)}"></label></div>
        <div class="chips">${DAYS.map((x) => `<button class="chip ${s.days.includes(x) ? 'on' : ''}" data-day="${x}">${x.slice(0, 3)}</button>`).join('')}</div>
        <label class="inline"><input type="checkbox" id="tvs-mid" ${s.midweek !== false ? 'checked' : ''}> Other days: when an Encounter-like plan is on that day (worship, production, service management or broadcast people scheduled in Planning Center: VALOR, REV…), turn on 30 minutes before its first call time</label>
        <div class="grid2"><label>…and turn off at<input type="time" id="tvs-midoff" value="${esc(s.midweekOff || '23:00')}"></label></div>
        <div class="row"><button class="primary small" id="tvs-all-on">Launch all now</button><button class="small" id="tvs-all-off">Turn all off</button></div></div>
      ${d.found
        .map((f) => `<div class="card"><div class="row sp"><strong>New TV found</strong><span class="dim">${esc(f.model || f.platform)}</span></div>
          <div class="dim">The dashboard app opened on a TV that isn’t set up yet: IP ${esc(f.ip)}${f.mac ? ', MAC ' + esc(f.mac) : ''}.</div>
          <div class="row"><button class="small primary" data-claim="${esc(f.ip)}" data-mac="${esc(f.mac)}" data-plat="${esc(f.platform)}">Add this TV</button></div></div>`)
        .join('')}
      <div class="list">${d.tvs
        .map((t) => {
          const st = tvStatus(t);
          return `<div class="card" data-tv="${esc(t.id)}"><div class="row sp"><div><strong style="font-size:17px">${esc(t.name)}</strong><div class="dim">${esc(d.platforms[t.platform] || t.platform)}${t.state && t.state.model ? ' · ' + esc(t.state.model) : ''}</div></div>
            <span class="status"><span class="dot ${st.dot}" data-tvdot></span><span data-tvtext>${esc(st.text)}</span></span></div>
            <div class="grid2"><label>Dashboard<select data-tvdash="${esc(t.id)}">${dashOpts(t.profile)}</select></label>
              <label>IP address<input data-tvf="ip" value="${esc(t.ip)}" placeholder="192.168.10.x" inputmode="decimal"></label>
              ${t.platform === 'roku' ? '' : `<label>MAC address${t.platform === 'samsung' ? ' (for turning on)' : ''}<input data-tvf="mac" value="${esc(t.mac)}" placeholder="learned from the TV if blank"></label>`}
              ${t.platform === 'firetv' ? `<label>Fully Kiosk password<input data-tvf="password" type="password" placeholder="${t.hasPassword ? 'saved · type to change' : 'Remote Administration password'}"></label>` : ''}</div>
            ${t.platform === 'roku' && t.stream ? `<div class="dim" data-tvstream>Stream: ${t.stream.running ? (t.stream.ready ? 'running' : 'starting…') : 'stopped'}${t.stream.error ? ' · ' + esc(t.stream.error) : ''}</div>` : ''}
            <div class="row"><button class="small primary" data-tva="launch">Launch now</button><button class="small" data-tva="off">Turn off</button><button class="small ghost" data-tva="check">Check</button>
              ${t.platform === 'samsung' ? `<button class="small ghost" data-tva="pair">${t.paired ? 'Paired ✓' : 'Pair'}</button>` : ''}
              <label class="inline" style="margin-left:auto"><input type="checkbox" data-tvf="enabled" ${t.enabled ? 'checked' : ''}> On the schedule</label>
              <button class="small ghost" data-tvrm>Remove</button></div></div>`;
        })
        .join('')}</div>
      <div class="row"><button class="small" id="tvs-add">Add a TV</button><span class="dim">TVs reach this Mac at ${esc(d.server)}</span></div>`;

    const putSched = async (body) => {
      try {
        await api('/api/tv-schedule', { method: 'PUT', body });
        toast('Schedule saved');
      } catch (e) {
        fail(e);
        drawTvs(profiles);
      }
    };
    $('#tvs-en').onchange = (e) => putSched({ enabled: e.target.checked });
    $('#tvs-on').onchange = (e) => putSched({ on: e.target.value });
    $('#tvs-off').onchange = (e) => putSched({ off: e.target.value });
    $('#tvs-mid').onchange = (e) => putSched({ midweek: e.target.checked });
    $('#tvs-midoff').onchange = (e) => putSched({ midweekOff: e.target.value });
    $$('[data-day]', box).forEach(
      (b) =>
        (b.onclick = () => {
          b.classList.toggle('on');
          putSched({ days: $$('[data-day].on', box).map((x) => x.dataset.day) });
        })
    );
    $('#tvs-all-on').onclick = async () => {
      await api('/api/tvs-all/launch', { body: {} }).catch(fail);
      toast('Turning the TVs on…');
    };
    $('#tvs-all-off').onclick = async () => {
      if (!confirm('Turn off every dashboard TV now, even ones being used for something else?')) return;
      await api('/api/tvs-all/off', { body: {} }).catch(fail);
      toast('Turning the TVs off…');
    };
    $$('[data-tvdash]', box).forEach(
      (sel) =>
        (sel.onchange = async () => {
          if (!sel.value) return;
          await api('/api/devices/' + encodeURIComponent(sel.dataset.tvdash), { method: 'PUT', body: { profile: sel.value } }).catch(fail);
          toast('Dashboard changed');
        })
    );
    $$('[data-tv]', box).forEach((card) => {
      const id = card.dataset.tv;
      $$('[data-tvf]', card).forEach(
        (inp) =>
          (inp.onchange = async () => {
            const v = inp.type === 'checkbox' ? inp.checked : inp.value.trim();
            try {
              await api('/api/tvs/' + encodeURIComponent(id), { method: 'PUT', body: { [inp.dataset.tvf]: v } });
              toast('Saved');
              if (inp.dataset.tvf === 'password') inp.value = '';
            } catch (e) {
              fail(e);
            }
          })
      );
      $$('[data-tva]', card).forEach(
        (b) =>
          (b.onclick = async () => {
            const a = b.dataset.tva;
            if (a === 'pair') toast('Look at the TV and press Allow with its remote…');
            b.disabled = true;
            try {
              await api(`/api/tvs/${encodeURIComponent(id)}/${a}`, { body: {} });
              toast({ launch: 'Launching…', off: 'Turned off', check: 'Checked', pair: 'Paired' }[a]);
            } catch (e) {
              fail(e);
            }
            b.disabled = false;
            refreshTvs();
          })
      );
      const rm = $('[data-tvrm]', card);
      rm.onclick = async () => {
        if (!confirm('Remove this TV from the schedule? Its screen stays in the Screens list.')) return;
        await api('/api/tvs/' + encodeURIComponent(id), { method: 'DELETE' }).catch(fail);
        drawTvs(profiles);
      };
    });
    const addTv = async (pre = {}) => {
      const name = prompt('Name for this TV (for example “Green Room”)');
      if (!name) return;
      let platform = pre.platform;
      if (!platform) {
        const p = prompt('What kind of TV? Type samsung, roku or firetv', 'samsung');
        if (!p) return;
        platform = p.trim().toLowerCase().replace(/\s+/g, '');
      }
      try {
        await api('/api/tvs', { body: { name, platform, ip: pre.ip || '', mac: pre.mac || '' } });
        toast('TV added: now pick its dashboard');
      } catch (e) {
        fail(e);
      }
      drawTvs(profiles);
    };
    $('#tvs-add').onclick = () => addTv();
    $$('[data-claim]', box).forEach((b) => (b.onclick = () => addTv({ ip: b.dataset.claim, mac: b.dataset.mac, platform: b.dataset.plat })));

    // Live status, without redrawing the inputs.
    async function refreshTvs() {
      if (!document.body.contains(box)) return;
      let r;
      try {
        r = await api('/api/tvs');
      } catch (e) {
        return;
      }
      for (const t of r.tvs) {
        const card = $(`[data-tv="${CSS.escape(t.id)}"]`, box);
        if (!card) continue;
        const st = tvStatus(t);
        $('[data-tvdot]', card).className = 'dot ' + st.dot;
        $('[data-tvtext]', card).textContent = st.text;
        const sEl = $('[data-tvstream]', card);
        if (sEl && t.stream) sEl.textContent = `Stream: ${t.stream.running ? (t.stream.ready ? 'running' : 'starting…') : 'stopped'}${t.stream.error ? ' · ' + t.stream.error : ''}`;
        const pb = $('[data-tva="pair"]', card);
        if (pb) pb.textContent = t.paired ? 'Paired ✓' : 'Pair';
      }
    }
    clearInterval(drawTvs.timer);
    drawTvs.timer = setInterval(refreshTvs, 4000);
    S.timers.push(drawTvs.timer);
  }

  async function viewDisplays() {
    const [profiles, devices] = await Promise.all([api('/api/profiles'), api('/api/devices').catch(() => [])]);
    const modeSel = (id, p) => `<label>Shows<select data-mode="${id}">
        <option value="auto" ${p.modeSetting === 'auto' ? 'selected' : ''}>Automatic (Pre → Preshow → Live)</option>
        <option value="pre" ${p.modeSetting === 'pre' ? 'selected' : ''}>Pre-Encounter only</option>
        <option value="preshow" ${p.modeSetting === 'preshow' ? 'selected' : ''}>Preshow only</option>
        <option value="live" ${p.modeSetting === 'live' ? 'selected' : ''}>Live only</option></select></label>`;
    const ago = (t) => {
      if (!t) return 'never';
      const m = Math.round((Date.now() - t) / 60000);
      return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago';
    };
    app.innerHTML = `<div class="row sp"><h1>Displays</h1><div class="row"><button class="primary" id="mb">Mock builder</button><button id="np">New dashboard</button></div></div>
      <p class="muted">Every room has three dashboards: <b>Pre-Encounter</b> (until preshow), <b>Preshow</b> (5 minutes before each Encounter) and <b>Live</b> (from the Encounter start until shortly after its stream ends). On Automatic, rooms switch by themselves (timing is on the Schedule tab).</p>
      <div class="card"><div class="row sp"><strong>All rooms at once</strong></div>
        <div class="row"><button class="small" data-all="auto">Automatic</button><button class="small" data-all="pre">All Pre-Encounter</button><button class="small" data-all="preshow">All Preshow</button><button class="small" data-all="live">All Live</button></div></div>
      <h2>TVs</h2>
      <p class="muted">Turns the dashboard TVs on and opens the dashboard on each one, then turns them off again. Anyone can press <b>Back</b> on a TV’s remote to leave the dashboard and use the TV for something else; at the off time, TVs being used for something else are left alone.</p>
      <div id="tvs"><div class="card dim">Loading…</div></div>
      <h2>Screens</h2>
      <p class="muted">Every TV or output that opens <b>${location.origin}/display</b> asks which room it’s in and shows up here. Move a screen to a different room from here and it switches within a second.</p>
      <div class="list">${
        devices.length
          ? devices
              .map(
                (d) => `<div class="card"><div class="row sp"><input class="dn" data-dn="${esc(d.id)}" value="${esc(d.name)}" aria-label="Screen name" style="max-width:240px">
              <span class="status"><span class="dot ${d.online ? 'ok' : ''}"></span>${d.online ? 'Online' + (d.delayMs != null ? ` · <span title="Time from the Mac sending an update to this screen showing it (average of the last 10; worst ${(d.delayMaxMs / 1000).toFixed(2)} s)" style="${d.delayMs > 1500 ? 'color:#e5484d;font-weight:700' : ''}">delay ${(d.delayMs / 1000).toFixed(2)} s</span>` : '') : 'Offline · seen ' + ago(d.lastSeen)}</span></div>
              <div class="grid2"><label>Dashboard<select data-dev="${esc(d.id)}">${Object.entries(profiles)
                .filter(([, p]) => !String(p.location || '').startsWith('_'))
                .map(([id, p]) => `<option value="${id}" ${id === d.profile ? 'selected' : ''}>${esc((p.location || 'Other') + ' — ' + p.name)}</option>`)
                .join('')}</select></label><div class="dim" style="align-self:end">${esc(d.address || '')}</div></div>
              <div class="grid2"><label title="Keeps sticks and TVs from going to Ambient, a screen saver or sleep. Strong is what keeps the Vega Fire TV Sticks awake. Samsungs skip it unless you pick one here.">Keep awake<select data-ka="${esc(d.id)}">${[
                ['1', 'Normal (tiny hidden video)'],
                ['2', 'Strong (full-screen; Vega sticks)'],
                ['0', 'Off'],
              ]
                .map(([v, t]) => `<option value="${v}" ${(d.keepAwakeMode || '') === v ? 'selected' : ''}>${t}</option>`)
                .join('')}${d.keepAwakeMode ? '' : '<option value="" selected>Screen’s own setting</option>'}</select></label>
              <div class="dim" style="align-self:end">${d.online && d.keepAwake ? 'Now: ' + esc(d.keepAwake) : d.online ? '' : 'Applies when the screen is back online'}</div></div>
              <div class="row"><button class="small ghost" data-forget="${esc(d.id)}">Forget this screen</button></div></div>`
              )
              .join('')
          : '<div class="card dim">No screens have connected yet.</div>'
      }</div>
      <h2>Dashboards</h2>
      <div class="cards">${Object.entries(profiles)
        .filter(([, p]) => !String(p.location || '').startsWith('_'))
        .map(
          ([id, p]) => `<div class="card"><div class="row sp"><div><div class="dim">${esc(p.location || 'Other')}</div><strong style="font-size:18px">${esc(p.name)}</strong></div><a href="/display/${id}?preview=1" target="_blank">Open ↗</a></div>
        <label>Location<input data-loc="${id}" value="${esc(p.location || '')}" list="locl"></label>
        ${modeSel(id, p)}
        <div class="row"><button class="small" data-edit="${id}" data-l="pre">Edit Pre-Encounter</button><button class="small" data-edit="${id}" data-l="preshow">Edit Preshow</button><button class="small" data-edit="${id}" data-l="live">Edit Live</button></div></div>`
        )
        .join('')}</div>
      <datalist id="locl">${[...new Set(Object.values(profiles).map((p) => p.location).filter(Boolean))].map((l) => `<option value="${esc(l)}">`).join('')}</datalist>`;
    $$('[data-loc]').forEach(
      (i) =>
        (i.onchange = async () => {
          await api('/api/profiles/' + i.dataset.loc, { method: 'PUT', body: { location: i.value } }).catch(fail);
          toast('Location saved');
        })
    );
    $$('[data-mode]').forEach(
      (s) =>
        (s.onchange = async () => {
          await api('/api/profiles/' + s.dataset.mode, { method: 'PUT', body: { modeSetting: s.value } }).catch(fail);
          toast('Saved');
        })
    );
    $$('[data-all]').forEach(
      (b) =>
        (b.onclick = async () => {
          await api('/api/profiles-mode', { body: { modeSetting: b.dataset.all } }).catch(fail);
          toast('All rooms updated');
          viewDisplays();
        })
    );
    $$('[data-dev]').forEach(
      (s) =>
        (s.onchange = async () => {
          await api('/api/devices/' + s.dataset.dev, { method: 'PUT', body: { profile: s.value } }).catch(fail);
          toast('Screen moved');
        })
    );
    $$('[data-ka]').forEach(
      (s) =>
        (s.onchange = async () => {
          if (!s.value) return;
          await api('/api/devices/' + s.dataset.ka, { method: 'PUT', body: { keepAwakeMode: s.value } }).catch(fail);
          toast('Keep awake updated');
          setTimeout(viewDisplays, 1500);
        })
    );
    $$('[data-dn]').forEach(
      (i) =>
        (i.onchange = async () => {
          await api('/api/devices/' + i.dataset.dn, { method: 'PUT', body: { name: i.value } }).catch(fail);
          toast('Renamed');
        })
    );
    $$('[data-forget]').forEach(
      (b) =>
        (b.onclick = async () => {
          if (!confirm('Forget this screen? If it is still on, it will ask for its room again next time it starts.')) return;
          await api('/api/devices/' + b.dataset.forget, { method: 'DELETE' }).catch(fail);
          viewDisplays();
        })
    );
    $$('[data-edit]').forEach((b) => (b.onclick = () => editLayout(b.dataset.edit, b.dataset.l, profiles)));
    drawTvs(profiles).catch(fail);
    $('#mb').onclick = () => mockBuilder(profiles);
    $('#np').onclick = async () => {
      const name = prompt('Name for the new dashboard (for example “FOH · Lighting”)');
      if (!name) return;
      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'display';
      const copy = prompt('Start from which room? (' + Object.keys(profiles).join(', ') + ') — leave empty for blank', 'greenroom');
      const base = profiles[copy] ? structuredClone(profiles[copy]) : { modeSetting: 'auto', style: {}, layouts: { pre: { widgets: [] }, preshow: { widgets: [] }, live: { widgets: [] } } };
      const loc = prompt('Which location is it in? (' + [...new Set(Object.values(profiles).map((p) => p.location))].join(', ') + ')', base.location || '');
      await api('/api/profiles/' + id, { method: 'PUT', body: { ...base, name, location: loc || base.location || 'Other' } }).catch(fail);
      viewDisplays();
    };
  }

  // ---------------- Mock builder ----------------
  // Tick the blocks you want; the app lays them out on the 24 × 12 grid and
  // shows it live. Save it to any dashboard + phase, then fine-tune by
  // dragging in the normal editor.
  const MOCK_BLOCKS = [
    // [n, key, label, type, opts, kind]  kind: tile | strip | col | body | bar
    [1, 'clock', 'Time of day', 'clock', { seconds: true }, 'tile'],
    [2, 'cd-start', 'Countdown · Encounter starts in', 'countdown', { target: 'encounterStart', label: 'ENCOUNTER STARTS IN' }, 'tile'],
    [2, 'cd-next', 'Countdown · next Encounter starts in', 'countdown', { target: 'nextStart', label: '{next} STARTS IN' }, 'tile'],
    [2, 'cd-streamend', 'Countdown · stream ends in', 'countdown', { target: 'streamEnd', label: 'STREAM ENDS IN', accent: true }, 'tile'],
    [2, 'cd-streamstart', 'Countdown · stream starts in', 'countdown', { target: 'nextStreamStart', label: 'STREAM STARTS IN' }, 'tile'],
    [2, 'cd-band', 'Countdown · band to stage', 'countdown', { target: 'nextBandToStage', label: 'BAND TO STAGE IN' }, 'tile'],
    [3, 'preshow', 'Preshow countdown', 'preshow', {}, 'tile'],
    [4, 'item', 'Item remaining', 'itemRemaining', {}, 'tile'],
    [5, 'projected', 'Projected finish', 'projected', {}, 'tile'],
    [5, 'running', 'Encounter running (ahead / behind)', 'projected', { label: 'ENCOUNTER RUNNING' }, 'tile'],
    [24, 'title', 'Title (location · Encounter · phase)', 'title', { title: '{encounter} Encounter', sub: 'phase' }, 'tile'],
    [6, 'encounters', "Today's Encounters strip", 'encountersToday', { compact: true }, 'strip'],
    [9, 'nownext', 'Now / next strip', 'nowNext', {}, 'strip'],
    [7, 'ros', 'Run of show (live)', 'runOfShow', {}, 'col'],
    [8, 'rosday', 'Run of show (full day)', 'runOfShowDay', {}, 'col'],
    [10, 'songnow', 'Song now', 'songNow', { showFeel: true, showProgression: true }, 'body'],
    [11, 'next', 'Next item', 'songNext', {}, 'body'],
    [12, 'firstup', 'First up', 'firstUp', {}, 'body'],
    [13, 'keys', 'Set keys', 'keys', {}, 'body'],
    [14, 'needs', 'Coming up · needs', 'needs', {}, 'body'],
    [15, 'direction', 'Worship direction', 'worshipDirection', {}, 'body'],
    [16, 'faces-stage', 'Face cards · stage', 'faces', { group: 'stage', label: 'ON STAGE' }, 'body'],
    [16, 'faces-comm', 'Face cards · communicators', 'faces', { group: 'communicators', label: 'COMMUNICATORS' }, 'body'],
    [16, 'faces-bc', 'Face cards · broadcast team', 'faces', { group: 'broadcast', label: 'BROADCAST TEAM' }, 'body'],
    [16, 'faces-prod', 'Face cards · production team (audio, ProP, lighting)', 'faces', { group: 'production', label: 'PRODUCTION TEAM' }, 'body'],
    [16, 'faces-svc', 'Face cards · service management (producers, SM, FM)', 'faces', { group: 'service', label: 'SERVICE MANAGEMENT' }, 'body'],
    [16, 'faces-lead', 'Face cards · leadership', 'faces', { group: 'leadership', label: 'LEADERSHIP' }, 'body'],
    [16, 'faces-all', 'Face cards · everyone (collage)', 'faces', { group: 'leadership+stage+communicators', collage: true }, 'body'],
    [17, 'mics', 'Worship team mics & IEMs', 'worshipMics', {}, 'body'],
    [18, 'goto', 'Go-to people', 'goto', {}, 'col'],
    [19, 'wireless', 'Wireless list', 'wirelessList', {}, 'col'],
    [20, 'slide', 'ProPresenter slide (text) · current', 'slide', { which: 'current', source: 'auditorium' }, 'body'],
    [20, 'slidenext', 'ProPresenter slide (text) · next', 'slide', { which: 'next', source: 'auditorium' }, 'body'],
    [21, 'preview-bc', 'Slide preview · Broadcast', 'slidePreview', { source: 'broadcast' }, 'body'],
    [21, 'preview-aud', 'Slide preview · Auditorium', 'slidePreview', { source: 'auditorium', label: 'AUDITORIUM SCREENS' }, 'body'],
    [22, 'proptimers', 'ProPresenter timers + stage message', 'propTimers', { source: 'auditorium' }, 'body'],
    [23, 'graphics', 'Broadcast graphics (text)', 'graphics', {}, 'body'],
    [26, 'text', 'Text', 'text', { label: 'NOTES', text: 'Type here…', size: 32 }, 'body'],
    [27, 'image', 'Image', 'image', {}, 'body'],
    [25, 'msg', 'Message bar', 'messageBar', {}, 'bar'],
    [25, 'msgbig', 'Message bar (big)', 'messageBar', { big: true }, 'bar'],
  ];
  // Preferred height (rows) of body blocks, and width (columns) of side columns.
  const BODY_H = { songNow: 4, songNext: 2, firstUp: 3, keys: 2, needs: 4, worshipDirection: 8, faces: 5, worshipMics: 7, slide: 5, slidePreview: 3, propTimers: 4, graphics: 2, text: 3, image: 4 };
  const COL_W = { runOfShow: 6, runOfShowDay: 6, goto: 7, wirelessList: 7 };

  function autoLayout(keys, optsFor = {}) {
    const pick = MOCK_BLOCKS.filter((b) => keys.includes(b[1])).sort((a, b) => (b[3] === 'title') - (a[3] === 'title'));
    const of = (k) => pick.filter((b) => b[5] === k);
    const widgets = [];
    const add = (b, x, y, w, h) => widgets.push({ id: b[1], type: b[3], x, y, w: Math.max(1, w), h: Math.max(1, h), opts: structuredClone(optsFor[b[1]] || b[4]) });
    let top = 0;
    let bottom = 12;
    // Top row: tiles share 24 columns, 2 rows tall.
    const tiles = of('tile');
    if (tiles.length) {
      const base = Math.floor(24 / tiles.length);
      let x = 0;
      tiles.forEach((b, i) => {
        const w = i === tiles.length - 1 ? 24 - x : base;
        add(b, x, 0, w, 2);
        x += w;
      });
      top = 2;
    }
    // Strips: one row each, full width.
    for (const b of of('strip')) add(b, 0, top++, 24, 1);
    // Message bar at the bottom.
    const bar = of('bar')[0];
    if (bar) {
      const h = bar[4].big ? 2 : 1;
      bottom -= h;
      add(bar, 0, bottom, 24, h);
    }
    const H = bottom - top;
    if (H <= 0) return { widgets };
    // Side columns: run of show on the left, people/wireless on the right.
    const cols = of('col');
    const left = cols.filter((b) => /runOfShow/.test(b[3]));
    const right = cols.filter((b) => !/runOfShow/.test(b[3]));
    const body = of('body');
    const stretch = body.length ? 1 : 24 / Math.max(1, cols.reduce((n, b) => n + COL_W[b[3]], 0));
    let xl = 0;
    for (const b of left) {
      const w = Math.round(COL_W[b[3]] * stretch);
      add(b, xl, top, w, H);
      xl += w;
    }
    let xr = 24;
    for (const b of right) {
      const w = Math.round(COL_W[b[3]] * stretch);
      xr -= w;
      add(b, xr, top, w, H);
    }
    if (!body.length) return { widgets };
    // Middle: stack body blocks; split into two columns if they don't fit.
    const midW = xr - xl;
    const want = body.reduce((n, b) => n + (BODY_H[b[3]] || 3), 0);
    const ncol = want > H * 1.35 && midW >= 12 ? 2 : 1;
    const groups = [[]];
    if (ncol === 2) {
      let acc = 0;
      for (const b of body) {
        if (acc >= want / 2 && groups.length < 2) groups.push([]);
        groups[groups.length - 1].push(b);
        acc += BODY_H[b[3]] || 3;
      }
    } else groups[0] = body;
    const cw = Math.floor(midW / groups.length);
    groups.forEach((g, gi) => {
      const x = xl + gi * cw;
      const w = gi === groups.length - 1 ? xr - x : cw;
      const sum = g.reduce((n, b) => n + (BODY_H[b[3]] || 3), 0);
      let y = top;
      g.forEach((b, i) => {
        const h = i === g.length - 1 ? bottom - y : Math.max(1, Math.round(((BODY_H[b[3]] || 3) * H) / sum));
        add(b, x, y, w, h);
        y += h;
      });
    });
    return { widgets };
  }

  async function mockBuilder(profiles) {
    clearTimers();
    const real = Object.entries(profiles).filter(([, p]) => !String(p.location || '').startsWith('_'));
    const st = { keys: ['clock', 'item', 'cd-streamend', 'ros', 'songnow', 'msg'], phase: 'live', target: real[0][0], opts: {} };
    app.innerHTML = `<div class="row sp"><div><h1 style="margin-bottom:0">Mock builder</h1><div class="dim">Tick blocks — the dashboard builds itself. Numbers match the block pictures.</div></div>
        <button class="ghost" id="mbk">Back</button></div>
      <div class="editor" style="margin-top:12px"><div>
          <div class="row" style="margin-bottom:8px"><label class="grow">Phase to preview<select id="mph"><option value="pre">Pre-Encounter</option><option value="preshow">Preshow</option><option value="live" selected>Live</option></select></label>
            <label class="grow">Start from<select id="mfrom"><option value="">— blank —</option>${real.map(([id, p]) => `<option value="${id}">${esc(p.location || '')} — ${esc(p.name)}</option>`).join('')}</select></label></div>
          <iframe class="preview" id="mpv" src="about:blank"></iframe>
          <div class="card" style="margin-top:12px"><h3 style="margin:0">Save this layout</h3>
            <div class="row"><label class="grow">Dashboard<select id="mto">${real.map(([id, p]) => `<option value="${id}">${esc(p.location || '')} — ${esc(p.name)}</option>`).join('')}</select></label>
            <label>Phase<select id="mtp"><option value="pre">Pre-Encounter</option><option value="preshow">Preshow</option><option value="live" selected>Live</option></select></label></div>
            <div class="row"><button class="primary" id="msv">Save to dashboard</button><button id="med">Save + fine-tune (drag & resize)</button></div></div>
        </div>
        <div class="card" id="mlist" style="max-height:80vh;overflow:auto"></div></div>`;
    function list() {
      $('#mlist').innerHTML = MOCK_BLOCKS.map(
        (b) => `<label class="inline" style="font-size:14px"><input type="checkbox" data-k="${b[1]}" ${st.keys.includes(b[1]) ? 'checked' : ''}> <b style="color:var(--pink-text);min-width:28px">#${b[0]}</b> ${esc(b[2])}</label>`
      ).join('');
      $$('#mlist [data-k]').forEach(
        (c) =>
          (c.onchange = () => {
            st.keys = c.checked ? [...st.keys, c.dataset.k] : st.keys.filter((k) => k !== c.dataset.k);
            // Keep list order = the order blocks were ticked (tiles left→right).
            push();
          })
      );
    }
    let t;
    function push() {
      clearTimeout(t);
      t = setTimeout(async () => {
        const lay = autoLayout(st.keys, st.opts);
        await api('/api/profiles/mock', { method: 'PUT', body: { name: 'Mock', location: '_Mock', modeSetting: st.phase, style: {}, layouts: { pre: lay, preshow: lay, live: lay } } }).catch(fail);
        const f = $('#mpv');
        if (f && !/\/display\/mock/.test(f.src)) f.src = '/display/mock?preview=1';
      }, 250);
    }
    $('#mph').onchange = (e) => {
      st.phase = e.target.value;
      $('#mtp').value = st.phase;
      push();
    };
    $('#mfrom').onchange = (e) => {
      const p = profiles[e.target.value];
      if (!p) return;
      const lay = p.layouts[st.phase] || p.layouts.live;
      // Map that dashboard's blocks back to the checklist (closest match).
      st.keys = [];
      st.opts = {};
      for (const w of lay.widgets) {
        const m = MOCK_BLOCKS.find((b) => b[3] === w.type && JSON.stringify(Object.entries(b[4]).filter(([k]) => ['target', 'group', 'which', 'source', 'big'].includes(k))) === JSON.stringify(Object.entries(w.opts || {}).filter(([k]) => ['target', 'group', 'which', 'source', 'big'].includes(k)))) || MOCK_BLOCKS.find((b) => b[3] === w.type);
        if (m && !st.keys.includes(m[1])) {
          st.keys.push(m[1]);
          st.opts[m[1]] = structuredClone(w.opts || {}); // keep its labels, room name, etc.
        }
      }
      $('#mto').value = e.target.value;
      list();
      push();
    };
    const save = async (thenEdit) => {
      const id = $('#mto').value;
      const phase = $('#mtp').value;
      const fresh = await api('/api/profiles');
      const prof = fresh[id];
      const layouts = { ...prof.layouts, [phase]: autoLayout(st.keys, st.opts) };
      try {
        await api('/api/profiles/' + id, { method: 'PUT', body: { layouts } });
        toast(`Saved to ${prof.name} · ${{ pre: 'Pre-Encounter', preshow: 'Preshow', live: 'Live' }[phase]}`);
        if (thenEdit) editLayout(id, phase, await api('/api/profiles'));
      } catch (e) {
        fail(e);
      }
    };
    $('#msv').onclick = () => save(false);
    $('#med').onclick = () => save(true);
    $('#mbk').onclick = () => viewDisplays();
    list();
    push();
  }

  function editLayout(id, which, profiles) {
    const prof = structuredClone(profiles[id]);
    const layout = prof.layouts[which];
    let sel = null;
    app.innerHTML = `<div class="row sp"><div><h1 style="margin-bottom:0">${esc(prof.name)}</h1><div class="dim">${{ pre: 'Pre-Encounter screen', preshow: 'Preshow screen', live: 'Live screen' }[which] || which} · drag to move, drag the corner to resize</div></div>
      <div class="row"><button class="ghost" id="eb">Back</button><button class="primary" id="es">Save</button></div></div>
      <div class="row" style="margin:12px 0">
        <label class="grow">Display name<input id="en" value="${esc(prof.name)}"></label>
        <label class="inline"><input type="checkbox" id="ec" ${prof.style.collage ? 'checked' : ''}> Edge-to-edge collage</label>
        <label class="inline"><input type="checkbox" id="ek" ${prof.style.black ? 'checked' : ''}> Pure black</label>
        <label class="inline"><input type="checkbox" id="ecp" ${prof.style.compact ? 'checked' : ''}> Compact screen (1920×720, 8 rows)</label>
      </div>
      <div class="editor"><div><div class="canvas" id="cv"><div class="gridline" id="gl"></div></div>
        <h3>Preview</h3><iframe class="preview" id="pv" src="/display/${id}?preview=1" style="${prof.style.compact ? 'aspect-ratio:1920/720' : ''}"></iframe></div>
        <div class="card" id="side"></div></div>`;
    const cv = $('#cv');
    const gl = $('#gl');
    // Compact bar screens (1920x720) have 8 rows instead of 12.
    let ROWS = prof.style.compact ? 8 : 12;
    const setShape = () => {
      ROWS = prof.style.compact ? 8 : 12;
      cv.style.aspectRatio = prof.style.compact ? '1920 / 720' : '';
    };
    setShape();
    function cell() {
      const r = cv.getBoundingClientRect();
      return { w: r.width / 24, h: r.height / ROWS, r };
    }
    function draw() {
      const c = cell();
      gl.style.backgroundSize = `${c.w}px ${c.h}px`;
      $$('.wbox', cv).forEach((e) => e.remove());
      layout.widgets.forEach((w) => {
        const el = document.createElement('div');
        el.className = 'wbox' + (sel === w.id ? ' sel' : '');
        el.dataset.id = w.id;
        el.style.left = w.x * c.w + 2 + 'px';
        el.style.top = w.y * c.h + 2 + 'px';
        el.style.width = w.w * c.w - 4 + 'px';
        el.style.height = w.h * c.h - 4 + 'px';
        el.innerHTML = `${esc((WIDGETS[w.type] || {}).name || w.type)}<small>${esc(w.opts.label || w.opts.group || w.opts.target || w.opts.title || '')}</small><span class="h"></span>`;
        cv.appendChild(el);
      });
      side();
    }
    function side() {
      const s = $('#side');
      const w = layout.widgets.find((x) => x.id === sel);
      const add = `<label>Add a widget<select id="aw"><option value="">Choose…</option>${Object.entries(WIDGETS).map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('')}</select></label>`;
      if (!w) {
        s.innerHTML = `<h3 style="margin:0">Widgets</h3><p class="dim">Tap a box to change it.</p>${add}
          <details style="margin-top:10px"><summary class="dim" style="cursor:pointer">What each widget shows</summary>${Object.entries(WIDGETS).map(([k, v]) => `<p style="margin:8px 0"><b>${esc(v.name)}</b><br><span class="dim">${esc(WIDGET_DESC[k] || '')}</span></p>`).join('')}</details>`;
      } else {
        const spec = WIDGETS[w.type] || { opts: [] };
        s.innerHTML = `<h3 style="margin:0">${esc(spec.name || w.type)}</h3>
          <p class="dim" style="margin:4px 0 8px">${esc(WIDGET_DESC[w.type] || '')}</p>
          ${spec.opts
            .map(([k, t]) => {
              const v = w.opts[k];
              const hint = OPT_DESC[k] ? ` <span class="dim" style="font-weight:400">· ${esc(OPT_DESC[k])}</span>` : '';
              // showDate / follow are on unless switched off.
              const on = ['showDate', 'follow'].includes(k) ? v !== false : !!v;
              if (t === 'bool') return `<label class="inline"><input type="checkbox" data-o="${k}" ${on ? 'checked' : ''}> ${k}${hint}</label>`;
              if (Array.isArray(t)) return `<label>${k}${hint}<select data-o="${k}">${t.map((x) => `<option ${x === (v || '') ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
              return `<label>${k}${hint}<input data-o="${k}" ${t === 'number' ? 'type="number"' : ''} value="${esc(v ?? '')}"></label>`;
            })
            .join('')}
          <div class="dim">Position ${w.x},${w.y} · size ${w.w}×${w.h}</div>
          <div class="row"><button class="small" id="dup">Duplicate</button><button class="small danger" id="del">Remove</button></div><hr style="border-color:#2c2c30;width:100%">${add}`;
        $$('[data-o]', s).forEach(
          (inp) =>
            (inp.oninput = inp.onchange = () => {
              const k = inp.dataset.o;
              const t = (spec.opts.find((o) => o[0] === k) || [])[1];
              let v = inp.type === 'checkbox' ? inp.checked : inp.value;
              if (t === 'number') v = v === '' ? undefined : Number(v);
              if (v === '' || v === undefined) delete w.opts[k];
              else w.opts[k] = v;
              draw();
            })
        );
        $('#del').onclick = () => {
          layout.widgets = layout.widgets.filter((x) => x !== w);
          sel = null;
          draw();
        };
        $('#dup').onclick = () => {
          const c = structuredClone(w);
          c.id = 'w' + Math.random().toString(36).slice(2, 7);
          c.x = Math.min(24 - c.w, c.x + 1);
          c.y = Math.min(ROWS - c.h, c.y + 1);
          layout.widgets.push(c);
          sel = c.id;
          draw();
        };
      }
      $('#aw', s).onchange = (e) => {
        const t = e.target.value;
        if (!t) return;
        const nw = { id: 'w' + Math.random().toString(36).slice(2, 7), type: t, x: 0, y: 0, w: 6, h: 3, opts: {} };
        layout.widgets.push(nw);
        sel = nw.id;
        draw();
      };
    }
    let drag = null;
    cv.onpointerdown = (e) => {
      const box = e.target.closest('.wbox');
      if (!box) {
        sel = null;
        return draw();
      }
      const w = layout.widgets.find((x) => x.id === box.dataset.id);
      sel = w.id;
      drag = { w, mode: e.target.classList.contains('h') ? 'size' : 'move', sx: e.clientX, sy: e.clientY, o: { ...w } };
      cv.setPointerCapture(e.pointerId);
      draw();
    };
    cv.onpointermove = (e) => {
      if (!drag) return;
      const c = cell();
      const dx = Math.round((e.clientX - drag.sx) / c.w);
      const dy = Math.round((e.clientY - drag.sy) / c.h);
      const w = drag.w;
      if (drag.mode === 'move') {
        w.x = Math.max(0, Math.min(24 - w.w, drag.o.x + dx));
        w.y = Math.max(0, Math.min(ROWS - w.h, drag.o.y + dy));
      } else {
        w.w = Math.max(1, Math.min(24 - w.x, drag.o.w + dx));
        w.h = Math.max(1, Math.min(ROWS - w.y, drag.o.h + dy));
      }
      draw();
    };
    cv.onpointerup = () => (drag = null);
    window.onresize = draw;
    $('#ecp').onchange = () => {
      prof.style = { ...prof.style, compact: $('#ecp').checked };
      setShape();
      // Keep every block inside the shorter grid.
      layout.widgets.forEach((w) => {
        w.h = Math.min(w.h, ROWS);
        w.y = Math.min(w.y, ROWS - w.h);
      });
      $('#pv').style.aspectRatio = prof.style.compact ? '1920/720' : '';
      draw();
    };
    $('#eb').onclick = () => {
      window.onresize = null;
      viewDisplays();
    };
    $('#es').onclick = async () => {
      prof.name = $('#en').value || prof.name;
      prof.style = { ...prof.style, collage: $('#ec').checked, black: $('#ek').checked, compact: $('#ecp').checked };
      try {
        await api('/api/profiles/' + id, { method: 'PUT', body: { name: prof.name, style: prof.style, layouts: prof.layouts } });
        profiles[id] = structuredClone(prof);
        toast('Saved — screens update now');
        $('#pv').src = $('#pv').src;
      } catch (e) {
        fail(e);
      }
    };
    requestAnimationFrame(draw);
  }

  // ---------------- People / photos ----------------
  // A grid of faces. Tap anyone to open the photo editor: upload a new photo,
  // drag to move it, pinch / scroll / slider to zoom, and see how it lands on
  // a big card, a wide collage tile and the small FOH circle.
  async function viewPeople() {
    S.peopleScope = S.peopleScope || 'plan';
    let data;
    try {
      data = await api('/api/people' + (S.peopleScope === 'all' ? '?all=1' : ''));
    } catch (e) {
      return fail(e);
    }
    const { people, helpText } = data;
    app.innerHTML = `<h1>People &amp; photos</h1>
      <p class="muted">Tap a face to upload a new photo or adjust how it’s framed. Slack photos are refreshed every week; anyone without one uses their Planning Center photo (checked hourly). An uploaded photo here always wins. Anyone without a usable photo shows their initials.</p>
      <div class="row" style="margin-bottom:12px">
        <div class="seg" style="min-width:280px"><button class="small ${S.peopleScope === 'plan' ? 'on info' : ''}" data-sc="plan">On today’s plan</button><button class="small ${S.peopleScope === 'all' ? 'on info' : ''}" data-sc="all">Everyone</button></div>
        <input id="pf" class="grow" placeholder="Search names…" style="min-width:180px">
      </div>
      <div class="row" style="margin-bottom:12px"><span class="dim" id="pcount"></span>
        <label class="inline"><input type="checkbox" id="pnone"> Only people showing initials</label></div>
      <div class="pgrid" id="pl"></div>
      <div class="card" style="margin-top:16px"><h3 style="margin:0">Add someone</h3>
        <p class="dim" style="margin:0">For anyone not on the list yet. Use their full name exactly as it appears in Planning Center so the photo matches.</p>
        <div class="row nowrap"><input id="pan" placeholder="First Last"><button class="primary" id="pab">Add</button></div></div>
      <h2>What to go to each leader for</h2><p class="dim">Shown on the Greenroom go-to cards.</p>
      <div class="card" id="ht">${Object.entries(helpText)
        .map(([k, v]) => `<label>${esc(k)}<input data-h="${esc(k)}" value="${esc(v)}"></label>`)
        .join('')}<button class="primary" id="hs">Save</button></div>`;

    // Same order as the screens: upload, (PCO if chosen), Slack (incl. starter), Planning Center.
    const src = (p) => (p.override.hidePhoto ? '' : p.override.photo || (p.override.usePco && p.pcoPhoto) || p.slackPhoto || p.seedPhoto || p.pcoPhoto || '');
    const initials = (name) => {
      const w = name.split(/\s+/).filter((x) => /[A-Za-z]/.test(x[0] || ''));
      return ((w[0] || '')[0] || '') + (w.length > 1 ? w[w.length - 1][0] : '');
    };
    const fromLabel = (p) => {
      const o = p.override;
      return o.hidePhoto ? 'Initials (photo hidden)' : o.photo ? 'Uploaded photo' : o.usePco && p.pcoPhoto ? 'Planning Center photo (chosen)' : p.slackPhoto || p.seedPhoto ? 'Slack photo (refreshed weekly)' : p.pcoPhoto ? 'Planning Center photo (no Slack photo)' : 'Initials — no photo';
    };
    const imgStyle = (o) => {
      const fx = o.focusX ?? 50, fy = o.focusY ?? 15, z = o.zoom ?? 1;
      return `object-position:${fx}% ${fy}%;transform:scale(${z});transform-origin:${fx}% ${fy}%`;
    };
    const face = (p) => {
      const s = src(p);
      return s ? `<img src="${esc(s)}" alt="" style="${imgStyle(p.override)}">` : `<span>${esc(initials(p.name))}</span>`;
    };

    function draw() {
      const f = $('#pf').value.toLowerCase();
      const onlyNone = $('#pnone').checked;
      const list = people.filter((p) => p.name.toLowerCase().includes(f) && (!onlyNone || !src(p)));
      $('#pcount').textContent = `${list.length} ${list.length === 1 ? 'person' : 'people'} · ${people.filter((p) => !src(p)).length} showing initials`;
      $('#pl').innerHTML = list
        .map(
          (p) => `<button class="pcard" data-n="${esc(p.name)}"><span class="pframe">${face(p)}</span>
            <span class="pn">${esc(p.name)}</span><span class="ps">${esc(p.positions.join(', ') || fromLabel(p))}</span></button>`
        )
        .join('');
      $$('#pl .pcard').forEach((b) => (b.onclick = () => editor(people.find((x) => x.name === b.dataset.n))));
    }

    function editor(p) {
      const o = p.override;
      const dlg = document.createElement('div');
      dlg.className = 'modal';
      dlg.innerHTML = `<div class="mbox" role="dialog" aria-label="Photo for ${esc(p.name)}">
        <div class="row sp"><div><h2 style="margin:0">${esc(p.name)}</h2><div class="dim" data-from></div></div><button class="small ghost" data-x>Done</button></div>
        <div class="ed">
          <div class="edmain"><div class="pframe big" data-stage></div>
            <div class="dim" style="text-align:center">Drag to move · scroll or pinch to zoom</div></div>
          <div class="edside">
            <label>Zoom<input type="range" min="1" max="3" step="0.02" data-z></label>
            <div class="dim">How it looks on the screens</div>
            <div class="prevs"><div class="pframe wide" data-pv></div><div class="pframe circle" data-pv></div></div>
            <div class="row">
              <label class="btn small primary" style="display:inline-flex;align-items:center;min-height:34px;padding:6px 12px;color:#fff;font-size:14px;flex-direction:row">Upload new photo<input type="file" accept="image/*" data-up hidden></label>
              <button class="small" data-reset>Reset framing</button>
            </div>
            <div class="row"><button class="small ghost" data-rm hidden>Remove upload</button>
              <label class="inline"><input type="checkbox" data-hide> Use initials instead</label></div>
            ${p.pcoPhoto ? '<label class="inline"><input type="checkbox" data-usepco> Use their Planning Center photo instead of Slack</label>' : ''}
            <label>Slack name (if different)<input data-slack placeholder="${esc(p.name)}"></label>
          </div>
        </div></div>`;
      document.body.appendChild(dlg);
      document.body.style.overflow = 'hidden';
      const stage = $('[data-stage]', dlg);
      const zoomEl = $('[data-z]', dlg);
      const st = { fx: o.focusX ?? 50, fy: o.focusY ?? 15, z: o.zoom ?? 1 };
      $('[data-hide]', dlg).checked = !!o.hidePhoto;
      if ($('[data-usepco]', dlg)) $('[data-usepco]', dlg).checked = !!o.usePco;
      $('[data-slack]', dlg).value = p.slackName || '';

      let saveT;
      const save = (extra = {}) => {
        clearTimeout(saveT);
        saveT = setTimeout(async () => {
          const body = { focusX: Math.round(st.fx * 10) / 10, focusY: Math.round(st.fy * 10) / 10, zoom: st.z, hidePhoto: $('[data-hide]', dlg).checked, usePco: $('[data-usepco]', dlg) ? $('[data-usepco]', dlg).checked : !!o.usePco, slackName: $('[data-slack]', dlg).value.trim(), ...extra };
          try {
            await api('/api/people/' + encodeURIComponent(p.name), { method: 'PUT', body });
            Object.assign(o, { focusX: body.focusX, focusY: body.focusY, zoom: body.zoom, hidePhoto: body.hidePhoto, usePco: body.usePco });
            p.slackName = body.slackName;
          } catch (e) {
            fail(e);
          }
        }, 250);
      };
      function paint() {
        const s = src(p);
        $('[data-from]', dlg).textContent = fromLabel(p) + (p.positions.length ? ' · ' + p.positions.join(', ') : '');
        $('[data-rm]', dlg).hidden = !o.photo;
        zoomEl.value = st.z;
        const style = imgStyle({ focusX: st.fx, focusY: st.fy, zoom: st.z });
        const inner = s ? `<img src="${esc(s)}" alt="" draggable="false" style="${style}">` : `<span>${esc(initials(p.name))}</span>`;
        stage.innerHTML = inner + (s ? '<i class="thirds"></i>' : '');
        $$('[data-pv]', dlg).forEach((el) => (el.innerHTML = inner));
      }
      function restyle() {
        const style = imgStyle({ focusX: st.fx, focusY: st.fy, zoom: st.z });
        $$('img', dlg).forEach((i) => i.setAttribute('style', style));
        zoomEl.value = st.z;
      }
      paint();

      // Drag to move. How far the focus point moves per pixel depends on how
      // much of the photo is hidden (cover overflow + zoom).
      const pointers = new Map();
      let last = null, pinch0 = null;
      const slack = () => {
        const img = $('img', stage);
        const r = stage.getBoundingClientRect();
        if (!img || !img.naturalWidth) return { x: 1, y: 1, w: r.width, h: r.height };
        const cover = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight);
        const ox = (img.naturalWidth * cover - r.width) / r.width, oy = (img.naturalHeight * cover - r.height) / r.height;
        return { x: Math.max(ox + (st.z - 1), 0.25), y: Math.max(oy + (st.z - 1), 0.25), w: r.width, h: r.height };
      };
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      stage.onpointerdown = (e) => {
        stage.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        last = { x: e.clientX, y: e.clientY };
        if (pointers.size === 2) {
          const [a, b] = [...pointers.values()];
          pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), z: st.z };
        }
      };
      stage.onpointermove = (e) => {
        if (!pointers.has(e.pointerId)) return;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2 && pinch0) {
          const [a, b] = [...pointers.values()];
          st.z = clamp(pinch0.z * (Math.hypot(a.x - b.x, a.y - b.y) / pinch0.d), 1, 3);
        } else if (pointers.size === 1 && last) {
          const k = slack();
          st.fx = clamp(st.fx - ((e.clientX - last.x) / (k.w * k.x)) * 100, 0, 100);
          st.fy = clamp(st.fy - ((e.clientY - last.y) / (k.h * k.y)) * 100, 0, 100);
          last = { x: e.clientX, y: e.clientY };
        }
        restyle();
      };
      stage.onpointerup = stage.onpointercancel = (e) => {
        pointers.delete(e.pointerId);
        if (pointers.size < 2) pinch0 = null;
        const rest = [...pointers.values()][0];
        last = rest ? { ...rest } : null;
        save();
      };
      stage.onwheel = (e) => {
        e.preventDefault();
        st.z = clamp(st.z * (e.deltaY < 0 ? 1.06 : 1 / 1.06), 1, 3);
        restyle();
        save();
      };
      zoomEl.oninput = () => {
        st.z = Number(zoomEl.value);
        restyle();
        save();
      };
      $('[data-reset]', dlg).onclick = () => {
        Object.assign(st, { fx: 50, fy: 15, z: 1 });
        restyle();
        save();
      };
      $('[data-hide]', dlg).onchange = () => {
        o.hidePhoto = $('[data-hide]', dlg).checked;
        paint();
        save();
      };
      if ($('[data-usepco]', dlg)) $('[data-usepco]', dlg).onchange = () => {
        o.usePco = $('[data-usepco]', dlg).checked;
        paint();
        save();
      };
      $('[data-slack]', dlg).oninput = () => save();
      $('[data-up]', dlg).onchange = async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        try {
          const dataUrl = await shrink(f, 1600);
          const r = await api('/api/people/' + encodeURIComponent(p.name) + '/photo', { body: { dataUrl } });
          Object.assign(o, { photo: r.photo, hidePhoto: false, focusX: 50, focusY: 15, zoom: 1 });
          Object.assign(st, { fx: 50, fy: 15, z: 1 });
          $('[data-hide]', dlg).checked = false;
          paint();
          toast('Photo uploaded — drag and zoom to frame it');
        } catch (err) {
          fail(err);
        }
      };
      $('[data-rm]', dlg).onclick = async () => {
        try {
          await api('/api/people/' + encodeURIComponent(p.name) + '/photo', { method: 'DELETE' });
          delete o.photo;
          paint();
          toast('Upload removed');
        } catch (err) {
          fail(err);
        }
      };
      const close = () => {
        clearTimeout(saveT);
        save();
        document.removeEventListener('keydown', onKey);
        dlg.remove();
        document.body.style.overflow = '';
        draw();
      };
      const onKey = (e) => e.key === 'Escape' && close();
      document.addEventListener('keydown', onKey);
      $('[data-x]', dlg).onclick = close;
      dlg.onclick = (e) => e.target === dlg && close();
    }

    $('#pf').oninput = draw;
    $('#pnone').onchange = draw;
    $$('[data-sc]').forEach(
      (b) =>
        (b.onclick = () => {
          S.peopleScope = b.dataset.sc;
          viewPeople();
        })
    );
    $('#pab').onclick = async () => {
      const name = $('#pan').value.trim();
      if (!name) return;
      try {
        await api('/api/people', { body: { name } });
        S.peopleScope = 'all';
        await viewPeople();
        toast('Added ' + name);
        $('#pf').value = name;
        $('#pf').dispatchEvent(new Event('input'));
      } catch (e) {
        fail(e);
      }
    };
    $('#hs').onclick = async () => {
      const body = {};
      $$('[data-h]').forEach((i) => (body[i.dataset.h] = i.value));
      await api('/api/helptext', { method: 'PUT', body }).then(() => toast('Saved')).catch(fail);
    };
    draw();
  }

  function shrink(file, max) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = () => reject(new Error('That file isn’t an image I can read.'));
      img.src = URL.createObjectURL(file);
    });
  }

  // ---------------- Songs ----------------
  async function viewSongs() {
    const songs = await api('/api/songs');
    app.innerHTML = `<div class="row sp"><h1>Song bank</h1><button class="primary" id="sn">Add song</button></div>
      <p class="muted">Feel, progression and notes for each song. The displays match songs in the plan by title, ignoring tags like [Tag] or [Shortened]. Start every Feel with the tempo.</p>
      <input id="sf" placeholder="Search songs…" style="margin-bottom:12px"><div class="list" id="sl"></div><div id="se"></div>`;
    function list(f = '') {
      $('#sl').innerHTML = Object.entries(songs)
        .filter(([k, v]) => (v.title || k).toLowerCase().includes(f.toLowerCase()))
        .sort((a, b) => (a[1].title || a[0]).localeCompare(b[1].title || b[0]))
        .map(([k, v]) => `<button class="item" data-k="${esc(k)}"><span class="grow"><strong>${esc(v.title || k)}</strong><br><span class="dim">${esc((v.feel || 'No Feel yet').slice(0, 90))}</span></span></button>`)
        .join('');
      $$('#sl .item').forEach((b) => (b.onclick = () => edit(b.dataset.k)));
    }
    function edit(k) {
      const v = songs[k] || { title: '', lead: '', feel: '', progression: '', notes: '', cue: '' };
      $('#se').innerHTML = `<div class="card" style="margin-top:14px"><h2 style="margin:0">${k ? 'Edit song' : 'New song'}</h2>
        <label>Title<input id="e_title" value="${esc(v.title)}"></label>
        <label>Lead<input id="e_lead" value="${esc(v.lead)}"></label>
        <label>Feel (start with tempo)<textarea id="e_feel">${esc(v.feel)}</textarea></label>
        <label>Progression (sections separated by →)<textarea id="e_progression">${esc(v.progression)}</textarea></label>
        <label>Notes<textarea id="e_notes" style="min-height:60px">${esc(v.notes)}</textarea></label>
        <label>Camera cue (shows on the Broadcast huddle)<input id="e_cue" value="${esc(v.cue)}"></label>
        <div class="row"><button class="primary" id="e_s">Save</button>${k ? '<button class="danger" id="e_d">Delete</button>' : ''}<button class="ghost" id="e_c">Close</button></div></div>`;
      $('#se').scrollIntoView({ behavior: 'smooth' });
      $('#e_c').onclick = () => ($('#se').innerHTML = '');
      $('#e_s').onclick = async () => {
        const body = Object.fromEntries(['title', 'lead', 'feel', 'progression', 'notes', 'cue'].map((f) => [f, $('#e_' + f).value]));
        if (!body.title) return toast('Give the song a title.', true);
        try {
          const r = await api('/api/songs/' + encodeURIComponent(k || body.title), { method: 'PUT', body });
          if (k && r.key !== k) delete songs[k];
          songs[r.key] = body;
          toast('Saved');
          list($('#sf').value);
          $('#se').innerHTML = '';
        } catch (e) {
          fail(e);
        }
      };
      if (k)
        $('#e_d').onclick = async () => {
          if (!confirm('Delete this song from the bank?')) return;
          await api('/api/songs/' + encodeURIComponent(k), { method: 'DELETE' }).catch(fail);
          delete songs[k];
          list($('#sf').value);
          $('#se').innerHTML = '';
        };
    }
    $('#sf').oninput = (e) => list(e.target.value);
    $('#sn').onclick = () => edit('');
    list();
  }

  // ---------------- Schedule ----------------
  // Schedule: Planning Center fills in what it knows. This page is only for what
  // it doesn't: Resi's times, preshows and one-off changes. The server works out
  // how each day will run (server/schedule.js), also for changes not saved yet.
  async function viewSchedule() {
    let s, o;
    try {
      s = await api('/api/schedule');
      o = await api('/api/schedule/overview');
    } catch (e) {
      return fail(e);
    }
    s.overrides = s.overrides || {};
    s.eventPresets = s.eventPresets || {};
    const ui = { tab: 'sun', open: null, ev: null, pick: Object.keys(o.presets)[0], date: '', dirty: false };
    const P2 = (n) => String(n).padStart(2, '0');
    const sec = (h) => { const [a, b, c] = String(h).split(':').map(Number); return a * 3600 + (b || 0) * 60 + (c || 0); };
    const hms = (x) => { x = ((x % 86400) + 86400) % 86400; return `${P2(Math.floor(x / 3600))}:${P2(Math.floor(x / 60) % 60)}:${P2(x % 60)}`; };
    const tod = (h) => { const [a, b, c] = hms(typeof h === 'number' ? h : sec(h)).split(':').map(Number); return `${a % 12 || 12}:${P2(b)}:${P2(c)} ${a < 12 ? 'AM' : 'PM'}`; };
    const day = (d) => new Date(d + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const mss = (x) => `${Math.floor(x / 60)}:${P2(x % 60)}`;
    const readMss = (v) => { const m = /^(\d{1,3})(?::([0-5]?\d))?$/.exec(String(v).trim()); return m ? Number(m[1]) * 60 + Number(m[2] || 0) : null; };
    const usual = (start) => hms(sec(start) - 30);
    const std = () => s.preshowSeconds ?? 270;
    const lenOf = (e) => e.preshowSeconds || std();
    const copy = (x) => JSON.parse(JSON.stringify(x));
    // A row as the page edits it (the server's extras stay out of what's saved).
    const clean = (r) => ({ label: r.label, start: r.start, streamStart: r.streamStart || '', streamEnd: r.streamEnd || '', ...(r.guessed ? { est: true } : {}), preshowEnd: r.preshowEnd || '', ...(r.streamed || r.streamStart || r.streamEnd ? { streamed: true } : {}), ...(r.preshowSeconds ? { preshowSeconds: r.preshowSeconds } : {}), ...(r.run ? { run: r.run } : {}) });
    const dayOf = (date) => o.days.find((x) => x.date === date);
    const saved = (date) => s.overrides[date] && s.overrides[date].encounters && s.overrides[date].encounters.length;
    // Rows for a key: 's' = standard Sunday, 'e:<date>' = one event, made its own on the first change.
    const listFor = (key, make) => {
      if (key === 's') return s.encounters;
      const date = key.slice(2);
      const x = dayOf(date) || { rows: [] };
      if (saved(date)) return s.overrides[date].encounters;
      const rows = x.rows.map(clean);
      if (make) s.overrides[date] = { name: x.name || '', typeId: x.typeId || '', encounters: rows };
      return rows;
    };
    let turn = 0;
    async function changed() {
      ui.dirty = true;
      draw();
      const mine = ++turn;
      try {
        const got = await api('/api/schedule/overview', { method: 'POST', body: s });
        if (mine !== turn) return;
        o = got;
        const a = document.activeElement;
        if (!(a && app.contains(a) && /^(INPUT|SELECT)$/.test(a.tagName))) draw();
        else { const n = $('#s_next'); if (n) { n.innerHTML = nextUp(); wireNext(); } }
      } catch (e) {
        fail(e);
      }
    }
    const nextUp = () => {
      const x = o.days.find((q) => q.rows.length);
      const att = o.attention;
      const cell = (k, v) => `<span class="t"><span class="k">${k}</span>${v}</span>`;
      return `${x ? `<div class="row sp"><strong>Next up: ${esc(x.when)} · ${esc(x.name)}</strong>${att.filter((q) => !q.hidden).length ? '' : '<span class="sc-ok">Nothing needed</span>'}</div>
        <p class="dim" style="margin:4px 0 10px">What the screens will do. ${x.times && !x.override ? 'Start times come from Planning Center.' : x.override ? 'You changed this date.' : 'Not in Planning Center yet.'}</p>
        ${x.rows.map((r) => `<div class="nx"><b>${esc(r.label)}</b>${cell('Stream', r.streamStart ? `${tod(r.streamStart)}<br>to ${tod(r.streamEnd)}${r.guessed ? '<br><span class="sc-warn">estimate</span>' : ''}` : '<span class="sc-off">Not streamed</span>')}${cell('Preshow', r.preshowEnd ? `${tod(sec(r.preshowEnd) - lenOf(r))}<br>to ${tod(r.preshowEnd)}` : '<span class="sc-off">None</span>')}${cell('Live', tod(r.start))}</div>`).join('')}` : '<p class="dim" style="margin:0">Waiting for Planning Center.</p>'}
        ${att.map((q) => `<div class="sc-note ${q.hidden ? 'hid' : ''}"><span>${q.when ? `<b>${esc(q.when)}</b><br>` : ''}${esc(q.text)}${q.off && !q.hidden ? '<br><span class="dim">Not shown on Broadcast Top</span>' : ''}</span><button class="small ghost" data-hide="${esc(q.key)}" data-on="${q.hidden ? '' : 1}">${q.hidden ? 'Show again' : 'Ignore'}</button></div>`).join('')}`;
    };
    function wireNext() {
      $$('[data-hide]').forEach((b) => (b.onclick = async () => {
        try {
          await api('/api/attention', { method: 'PUT', body: { key: b.dataset.hide, hide: !!b.dataset.on } });
          o = await api('/api/schedule/overview', { method: 'POST', body: s });
          draw();
        } catch (e) { fail(e); }
      }));
    }
    function enc(e, key, i, shown) {
      const k = key + '|' + i;
      const isOpen = ui.open === k;
      const r = shown || e;
      const on = !!(e.streamed || e.streamStart || e.streamEnd);
      const auto = e.preshowEnd && hms(sec(e.preshowEnd)) === usual(e.start);
      const stream = !on ? '<span class="v sc-off">Not streamed</span>' : r.streamStart && r.streamEnd ? `<span class="v">${tod(r.streamStart)}<br>to ${tod(r.streamEnd)}${r.guessed ? '<br><span class="sc-warn">estimate</span>' : ''}</span>` : '<span class="v sc-warn">Needs times</span>';
      const pre = e.preshowEnd ? `<span class="v">${tod(sec(e.preshowEnd) - lenOf(e))}<br>to ${tod(e.preshowEnd)}</span>` : '<span class="v sc-off">No preshow</span>';
      const f = (n) => `data-k="${esc(k)}" data-f="${n}"`;
      const runMin = e.run || (r.end ? (sec(r.end) - sec(r.start) + 86400) % 86400 / 60 : 0);
      return `<div class="sc-enc"><button class="sum" data-open="${esc(k)}"><span class="nm">${esc(e.label)}</span><span><span class="k">Stream</span>${stream}</span><span><span class="k">Preshow</span>${pre}</span><span class="ed">${isOpen ? 'Close' : 'Edit'}</span></button>${isOpen ? `<div class="edit">
        <div class="line"><b>Encounter</b><label>Name<input ${f('label')} value="${esc(e.label)}"></label><label>Starts<input type="time" ${f('start')} value="${esc(e.start)}"></label>${key === 's' ? '' : `<label>Run time (h:mm)<input ${f('run')} value="${runMin ? mss(runMin) : ''}" placeholder="1:15"></label>${runMin ? `<span>Ends ${tod(sec(e.start) + runMin * 60)}<br><span class="dim">${e.run ? 'set here' : 'from Planning Center'}</span></span>` : ''}`}</div>
        <div class="line"><b>Streamed</b><input type="checkbox" class="sw" aria-label="Streamed" ${f('on')} ${on ? 'checked' : ''}>${on ? `<label>Resi starts<input type="time" ${f('streamStart')} value="${esc(r.streamStart || '')}"></label><label>Resi ends<input type="time" ${f('streamEnd')} value="${esc(r.streamEnd || '')}"></label>${r.guessed ? `<button class="small" data-right="${esc(k)}">These are right</button>` : ''}` : '<span class="dim">Stream timers stay off.</span>'}</div>
        <div class="line"><b>Preshow</b><input type="checkbox" class="sw" aria-label="Preshow" ${f('pre')} ${e.preshowEnd ? 'checked' : ''}>${e.preshowEnd ? `<label class="len">Length (m:ss)<input ${f('len')} value="${mss(lenOf(e))}"></label><label>Ends<span class="hms"><input type="time" ${f('peT')} value="${esc(e.preshowEnd.slice(0, 5))}"><select ${f('peS')} aria-label="Preshow ends, seconds">${Array.from({ length: 60 }, (_, n) => `<option value="${P2(n)}" ${P2(n) === (e.preshowEnd.slice(6, 8) || '00') ? 'selected' : ''}>:${P2(n)}</option>`).join('')}</select></span></label><span>${tod(sec(e.preshowEnd) - lenOf(e))} to ${tod(e.preshowEnd)}<br><span class="dim">${auto ? '0:30 before the start' : 'end time set by hand'}</span></span>` : '<span class="dim">Goes straight from Pre-Encounter to Live.</span>'}</div>
        <div class="line"><button class="small danger" data-del="${esc(k)}">Remove Encounter</button></div></div>` : ''}</div>`;
    }
    const sunday = () => {
      const x = o.days.find((q) => !q.isEvent && q.times);
      const moved = x && x.times.some((t) => !s.encounters.some((e) => e.start === t.start));
      return `${moved ? `<div class="sc-note"><span><b>Planning Center has new Sunday times: ${esc(x.times.map((t) => t.label).join(', '))}</b><br>The screens already follow them. Make them your standard Sunday, then check the Resi times.</span><button class="small primary" id="s_use">Use these</button></div>` : ''}
        ${s.encounters.map((e, i) => enc(e, 's', i, e.est ? { ...e, guessed: true } : e)).join('')}<button class="small" data-add="s">Add Encounter</button>`;
    };
    const events = () => {
      const days = o.days.filter((x) => x.isEvent || x.override);
      const p = o.presets[ui.pick];
      const past = Object.keys(s.overrides).filter((d) => d < o.today).sort().reverse();
      return `<div class="card" style="gap:8px"><h3 style="margin:0">Set up an event</h3><p class="dim" style="margin:0">Events in Planning Center are already listed below. Use this for one that isn’t.</p>
          <div class="line" style="align-items:flex-end"><label style="flex:2;max-width:300px">Event<select id="s_pk">${Object.entries(o.presets).sort((a, b) => /^Other/.test(a[1].name) - /^Other/.test(b[1].name)).map(([id, q]) => `<option value="${id}" ${id === ui.pick ? 'selected' : ''}>${esc(q.name)}</option>`).join('')}</select></label><label style="min-width:170px">Date<input type="date" id="s_od" value="${esc(ui.date)}"></label><button class="primary" id="s_oa">Set up</button></div>
          <p class="dim" style="margin:0">Usual: starts ${tod(p.start)}, runs ${mss(p.run)}, ${p.streamed ? 'streamed' : 'not streamed'}, ${p.preshow ? `${mss(p.preshowSeconds || std())} preshow` : 'no preshow'}</p></div>
        <h2>Coming up</h2>${days.map((x) => {
          const key = 'e:' + x.date;
          const isOpen = ui.ev === x.date;
          const rows = listFor(key);
          return `<div class="card sc-ev"><div class="row sp"><div><strong style="font-size:18px">${esc(x.name)}</strong><br><span class="dim">${day(x.date)} · ${x.rows.map((r) => tod(r.start)).join(', ')} · ${saved(x.date) ? '<span class="sc-warn">changed for this date</span>' : 'usual setup'}</span></div><button class="small" data-ev="${x.date}">${isOpen ? 'Close' : 'Edit'}</button></div>
            ${isOpen ? `<div>${rows.map((e, i) => enc(e, key, i, x.rows[i])).join('')}<div class="line"><button class="small" data-add="${key}">Add Encounter</button>${saved(x.date) ? `<button class="small ghost" data-back="${x.date}">${x.times ? 'Back to usual setup' : 'Remove this event'}</button>${x.typeId && o.presets[x.typeId] && !/^Other/.test(o.presets[x.typeId].name) ? `<button class="small ghost" data-keep="${x.date}">Always do this for ${esc(o.presets[x.typeId].name)}</button>` : ''}` : ''}</div></div>` : ''}</div>`;
        }).join('') || '<p class="dim">Nothing in the next 60 days.</p>'}
        ${past.length ? `<details><summary>Past dates (${past.length})</summary>${past.map((d) => `<div class="row sp" style="padding:10px 0;border-top:1px solid var(--line)"><span>${day(d)} · ${s.overrides[d].name ? esc(s.overrides[d].name) + ' · ' : ''}${s.overrides[d].encounters.map((e) => esc(e.label)).join(', ')}</span><button class="small danger" data-back="${d}">Remove</button></div>`).join('')}</details>` : ''}`;
    };
    // What the yellow message on Broadcast Top may show (server/schedule.js ATTENTION_KINDS).
    const KINDS = [
      ['stream', 'Resi times to check', 'The screens are using an estimate'],
      ['start', 'Start times that don’t match', 'Planning Center and the Schedule disagree'],
      ['unknown', 'A new Encounter', 'The app doesn’t know if it’s streamed'],
      ['preshow', 'Streamed without a preshow', ''],
      ['notes', 'Message notes missing', 'The day before and the day of'],
      ['songs', 'Songs missing a progression or feel', 'The day before and the day of'],
      ['pco', 'Planning Center not connecting', 'Times may be old'],
    ];
    const more = () => `<div class="card"><h3 style="margin:0">“Needs you” on Broadcast Top</h3><p class="dim" style="margin:0">Pick what the yellow message can show. Anything turned off is still listed at the top of this page.</p>${KINDS.map(([k, t, d]) => `<label class="sc-kind"><input type="checkbox" class="sw" data-kind="${k}" ${(s.attentionOff || {})[k] ? '' : 'checked'}><span>${t}${d ? `<br><span class="dim">${d}</span>` : ''}</span></label>`).join('')}</div>
      <div class="card" style="margin-top:12px"><h3 style="margin:0">Preshow</h3><div class="grid2"><label>Usual length (m:ss)<input data-g="preshowSeconds" value="${mss(std())}"></label><label>Sunday screens go to Preshow (minutes before the start)<input type="number" min="0" max="60" data-g="preshowLeadMinutes" value="${esc(s.preshowLeadMinutes ?? 5)}"></label></div></div>
      <div class="card" style="margin-top:12px"><h3 style="margin:0">Team</h3><div class="grid2"><label>Positions (huddle countdown)<input type="time" data-g="positions" value="${esc(s.positions || '')}"></label><label>Band to stage (minutes before the start)<input type="number" min="0" data-g="bandToStageMinutes" value="${esc(s.bandToStageMinutes ?? 4)}"></label></div></div>
      <div class="card" style="margin-top:12px"><h3 style="margin:0">After the Encounter</h3><div class="grid2"><label>Back to Pre-Encounter (minutes after it ends)<input type="number" min="0" max="60" data-g="liveTailMinutes" value="${esc(s.liveTailMinutes ?? 5)}"></label></div></div>`;
    function draw() {
      app.innerHTML = `<div class="row sp"><h1>Schedule</h1><button class="primary" id="s_save" ${ui.dirty ? '' : 'disabled'}>${ui.dirty ? 'Save schedule' : 'Saved'}</button></div>
        <div class="card sc-next" id="s_next">${nextUp()}</div>
        <div class="sc-seg">${[['sun', 'Standard Sunday'], ['ev', 'Special Events'], ['more', 'More settings']].map(([k, t]) => `<button class="${ui.tab === k ? 'on' : ''}" data-tab2="${k}">${t}</button>`).join('')}</div>
        ${ui.tab === 'sun' ? sunday() : ui.tab === 'ev' ? events() : more()}`;
      wireNext();
      $$('[data-tab2]').forEach((b) => (b.onclick = () => { ui.tab = b.dataset.tab2; ui.open = null; draw(); }));
      $$('[data-open]').forEach((b) => (b.onclick = () => { ui.open = ui.open === b.dataset.open ? null : b.dataset.open; draw(); }));
      $$('[data-ev]').forEach((b) => (b.onclick = () => { ui.ev = ui.ev === b.dataset.ev ? null : b.dataset.ev; ui.open = ui.ev ? `e:${ui.ev}|0` : null; draw(); }));
      const at = (k) => { const n = k.lastIndexOf('|'); return [listFor(k.slice(0, n), true), Number(k.slice(n + 1))]; };
      $$('[data-f]').forEach((el) => (el.onchange = () => {
        const [l, i] = at(el.dataset.k);
        const e = l[i];
        const v = el.type === 'checkbox' ? el.checked : el.value;
        const f = el.dataset.f;
        if (f === 'label') e.label = v.trim() || e.label;
        else if (f === 'start') {
          if (!v) return draw();
          const wasUsual = e.preshowEnd && hms(sec(e.preshowEnd)) === usual(e.start);
          const wasName = /^\d{1,2}:\d{2}$/.test(e.label) && sec(e.label) % 43200 === sec(e.start) % 43200;
          if (e.est) for (const g of ['streamStart', 'streamEnd']) if (e[g]) e[g] = hms(sec(e[g]) + sec(v) - sec(e.start)).slice(0, 5);
          e.start = v;
          if (wasUsual) e.preshowEnd = usual(v);
          if (wasName) e.label = `${Number(v.slice(0, 2)) % 12 || 12}:${v.slice(3, 5)}`;
        } else if (f === 'run') {
          const m = readMss(v);
          if (m) e.run = m; else delete e.run;
        } else if (f === 'on') {
          if (v) e.streamed = true;
          else { delete e.streamed; delete e.est; e.streamStart = e.streamEnd = ''; }
        } else if (f === 'streamStart' || f === 'streamEnd') {
          // The other time keeps showing its estimate until it's typed or confirmed.
          for (const g of ['streamStart', 'streamEnd']) { const box = el.closest('.line').querySelector(`[data-f="${g}"]`); e[g] = box ? box.value : e[g]; }
          e.streamed = true;
          if (e.streamStart && e.streamEnd) delete e.est;
        }
        else if (f === 'pre') { if (v) e.preshowEnd = usual(e.start); else { e.preshowEnd = ''; delete e.preshowSeconds; } }
        else if (f === 'len') {
          const n = readMss(v);
          if (n >= 10 && n <= 3600) { if (n === std()) delete e.preshowSeconds; else e.preshowSeconds = n; } else toast('Type a length like 4:30.', true);
        } else if (f === 'peT') { if (v) e.preshowEnd = `${v.slice(0, 5)}:${e.preshowEnd.slice(6, 8) || '00'}`; }
        else if (f === 'peS') e.preshowEnd = `${e.preshowEnd.slice(0, 5)}:${v}`;
        changed();
      }));
      $$('[data-right]').forEach((b) => (b.onclick = () => { const [l, i] = at(b.dataset.right); const line = b.closest('.line'); l[i].streamStart = line.querySelector('[data-f="streamStart"]').value; l[i].streamEnd = line.querySelector('[data-f="streamEnd"]').value; delete l[i].est; changed(); }));
      $$('[data-g]').forEach((el) => (el.onchange = () => {
        const g = el.dataset.g;
        if (g === 'preshowSeconds') { const n = readMss(el.value); if (n) s[g] = Math.max(30, Math.min(1800, n)); }
        else if (g === 'positions') s[g] = el.value;
        else s[g] = Math.max(0, Math.min(60, Number(el.value) || 0));
        changed();
      }));
      $$('[data-kind]').forEach((el) => (el.onchange = () => { s.attentionOff = { ...(s.attentionOff || {}) }; if (el.checked) delete s.attentionOff[el.dataset.kind]; else s.attentionOff[el.dataset.kind] = true; changed(); }));
      $$('[data-del]').forEach((b) => (b.onclick = () => { const [l, i] = at(b.dataset.del); if (l.length < 2) return toast('Keep at least one Encounter.', true); l.splice(i, 1); ui.open = null; changed(); }));
      $$('[data-add]').forEach((b) => (b.onclick = () => { const l = listFor(b.dataset.add, true); l.push({ label: '12:00', start: '12:00', streamStart: '', streamEnd: '', preshowEnd: '' }); ui.open = `${b.dataset.add}|${l.length - 1}`; changed(); }));
      $$('[data-back]').forEach((b) => (b.onclick = () => { delete s.overrides[b.dataset.back]; ui.open = null; changed(); }));
      $$('[data-keep]').forEach((b) => (b.onclick = () => {
        const x = dayOf(b.dataset.keep);
        const e = listFor('e:' + x.date)[0];
        const r = x.rows[0] || {};
        const was = o.presets[x.typeId];
        s.eventPresets[x.typeId] = { start: e.start, run: e.run || (r.end ? (sec(r.end) - sec(r.start) + 86400) % 86400 / 60 : was.run), preshow: !!e.preshowEnd, streamed: !!(e.streamed || e.streamStart), ...(e.preshowSeconds ? { preshowSeconds: e.preshowSeconds } : {}) };
        toast('Saved as usual once you press Save schedule');
        changed();
      }));
      if ($('#s_use')) $('#s_use').onclick = () => {
        s.encounters = o.days.find((q) => !q.isEvent && q.times).rows.map(clean);
        ui.open = 's|0';
        changed();
      };
      if ($('#s_pk')) {
        $('#s_pk').onchange = (e) => { ui.pick = e.target.value; draw(); };
        $('#s_od').onchange = (e) => (ui.date = e.target.value);
        $('#s_oa').onclick = () => {
          if (!ui.date) return toast('Pick a date first.', true);
          if (ui.date < o.today) return toast('That date has passed.', true);
          const x = dayOf(ui.date);
          if (!(x && x.rows.length)) {
            const p = o.presets[ui.pick];
            s.overrides[ui.date] = { name: /^Other/.test(p.name) ? 'Special event' : p.name, typeId: ui.pick, encounters: [{ label: `${Number(p.start.slice(0, 2)) % 12 || 12}:${p.start.slice(3, 5)}`, start: p.start, run: p.run, streamStart: '', streamEnd: '', preshowEnd: p.preshow ? usual(p.start) : '', ...(p.streamed ? { streamed: true } : {}), ...(p.preshow && p.preshowSeconds ? { preshowSeconds: p.preshowSeconds } : {}) }] };
          } else toast('That date is already set up. Opening it.');
          ui.ev = ui.date;
          ui.open = `e:${ui.date}|0`;
          x && x.rows.length ? draw() : changed();
        };
      }
      $('#s_save').onclick = async () => {
        try {
          await api('/api/schedule', { method: 'PUT', body: s });
          ui.dirty = false;
          o = await api('/api/schedule/overview');
          toast('Schedule saved');
          draw();
        } catch (e) { fail(e); }
      };
    }
    draw();
  }

  // ---------------- Wireless ----------------
  async function viewWireless() {
    // FOH (role sign-in) gets This Sunday plus live receiver status; admins also
    // manage receivers and the standard assignments.
    const admin = S.me.role === 'admin';
    const [w, live, week] = await Promise.all([admin ? api('/api/wireless') : {}, api('/api/wireless-live'), api('/api/wireless-week')]);
    const MICS = ['VOX 1', 'VOX 2', 'VOX 3', 'VOX 4', 'VOX 5', 'HH-1', 'HH-2', 'TEACH', 'BP-1', 'BP-2'];
    const picks = Object.fromEntries(week.rows.map((r) => [r.name, { mic: r.pickMic, iem: r.pickIem }]));
    const rows = Object.entries(w).map(([k, v]) => ({ k, mic: v.mic || '', iem: v.iem || '' }));
    const recv = live.receivers.length ? live.receivers.map((r) => ({ ...r })) : [{ label: '', host: '', enabled: true }];
    app.innerHTML = `<h1>${admin ? 'Wireless' : 'Mics'}</h1>
      <div class="card"><h2 style="margin:0">This Sunday${week.date ? ` · ${esc(week.date)}` : ''}</h2>
        <p class="dim" style="margin:0">Who has which mic on this plan. If the plan’s notes in Planning Center list mic assignments, they’re filled in automatically (<em>Plan notes</em>); otherwise each person starts on their usual (<em>Standard</em>) mic. Change anyone here. Picks reset when the next plan loads.</p>
        <div id="wk" class="wklist"></div>
        <div class="row"><button class="primary" id="wks">Save this Sunday</button><span class="dim" id="wkw"></span></div></div>
      <div class="card" style="margin-top:14px"><h2 style="margin:0">${admin ? 'Mic receivers' : 'Live from the receivers'}</h2>
        ${admin ? `<p class="dim" style="margin:0">Shure Axient Digital (AD4D, AD4Q). Enter each receiver’s IP address (on the receiver: Menu → Network). Battery, runtime and RF come straight from the receivers. IEM packs are one-way radio, so they show their assignment only.</p>
        <div id="rcv"></div>
        <div class="row"><button class="small" id="ra">Add receiver</button><button class="primary" id="rs">Save receivers</button></div>` : ''}
        <div id="rst"></div></div>
      ${admin ? `<h2>Standard assignments</h2>
      <p class="muted">The usual mic and IEM for each Planning Center position — the starting point for every Sunday. Type the mic exactly as the receiver channel is named (like <code>VOX 4</code> or <code>HH-1</code>); spaces, dashes and capitals don’t matter. For positions with more than one person, number them: <code>Frontline#1</code>, <code>Frontline#2</code>… in worship-team order. Use <code>WIRED</code> for wired mics. Speaking mics (HH-1, HH-2, TEACH, BP-1, BP-2) have no standard: they come from the plan notes or are set each week above or on the Speaking Mics page.</p>
      <div class="card"><div style="overflow-x:auto"><table id="wt"></table></div><div class="row"><button class="small" id="wa">Add row</button><button class="primary" id="ws">Save assignments</button></div></div>` : ''}
      <datalist id="chl"></datalist>`;

    function drawRecv() {
      $('#rcv').innerHTML = recv
        .map(
          (r, i) => `<div class="row nowrap" style="margin-bottom:8px"><input data-r="${i}" data-f="label" value="${esc(r.label)}" placeholder="AD4Q #1" style="max-width:160px">
            <input data-r="${i}" data-f="host" value="${esc(r.host)}" placeholder="192.168.10.60" inputmode="decimal">
            <label class="inline" style="flex:none"><input type="checkbox" data-r="${i}" data-f="enabled" ${r.enabled !== false ? 'checked' : ''}> On</label>
            <button class="small danger" data-rd="${i}">✕</button></div>`
        )
        .join('');
      $$('#rcv [data-f]').forEach((el) => (el.oninput = () => (recv[el.dataset.r][el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value.trim())));
      $$('#rcv [data-rd]').forEach((b) => (b.onclick = () => (recv.splice(b.dataset.rd, 1), drawRecv())));
    }
    function drawLive(l) {
      const st = (ok, txt) => `<span class="status"><span class="dot ${ok ? 'ok' : 'bad'}"></span>${esc(txt)}</span>`;
      const recvHtml = l.status
        .map((r) => `<div>${st(r.connected, (r.connected ? 'Connected' : r.error || 'Connecting…') + ' · ' + r.host)}${r.channels.length ? ` <span class="dim">— ${esc(r.channels.join(', '))}</span>` : ''}</div>`)
        .join('');
      const chans = l.channels.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
      const table = chans.length
        ? `<div style="overflow-x:auto"><table><tr><th>Channel</th><th>Transmitter</th><th>Battery</th><th>RF</th><th>Freq</th></tr>${chans
            .map(
              (c) => `<tr><td><strong>${esc(c.name)}</strong></td><td>${c.tx ? esc(c.txModel) : '<span class="dim">Off</span>'}${c.muted ? ' · muted' : ''}</td>
              <td>${c.battery == null ? '—' : c.battery + '%'}${c.minutes != null ? ` · ${Math.floor(c.minutes / 60)}h ${c.minutes % 60}m` : ''}</td>
              <td>${!c.online ? '—' : c.rf ? st(true, 'Good' + (c.quality != null ? ` (${c.quality}/5)` : '')) : c.tx ? st(false, 'Drop') : '—'}</td><td class="dim">${esc(c.freq)}</td></tr>`
            )
            .join('')}</table></div>`
        : '';
      $('#rst').innerHTML = recvHtml + table;
      $('#chl').innerHTML = chans.map((c) => `<option value="${esc(c.name)}">`).join('') + '<option value="WIRED">';
    }
    function drawWeek() {
      const names = new Set([...MICS, ...live.channels.map((c) => c.name)].filter((m) => m !== 'WIRED'));
      const eff = (r) => picks[r.name].mic || r.defMic;
      const counts = {};
      week.rows.forEach((r) => { const m = eff(r); if (m && m !== 'WIRED' && m !== 'N/A') counts[m.toUpperCase().replace(/[^A-Z0-9]/g, '')] = (counts[m.toUpperCase().replace(/[^A-Z0-9]/g, '')] || 0) + 1; });
      const dup = (m) => m && m !== 'WIRED' && m !== 'N/A' && counts[m.toUpperCase().replace(/[^A-Z0-9]/g, '')] > 1;
      $('#wk').innerHTML = week.rows.length
        ? week.rows
            .map(
              (r, i) => `<div class="wkrow"><div class="wkn"><strong>${esc(r.name)}</strong><span class="dim">${esc(r.role || r.position || '')}</span></div>
              <label class="wkf">Mic<select data-w="${i}" data-f="mic" style="${dup(eff(r)) ? 'outline:2px solid var(--yellow)' : ''}"><option value="">${r.fromNotes && r.fromNotes.mic ? 'Plan notes' : 'Standard'}${r.defMic ? ' (' + esc(r.defMic) + ')' : ''}</option>${[...names]
                .map((m) => `<option ${picks[r.name].mic === m ? 'selected' : ''}>${esc(m)}</option>`)
                .join('')}<option value="WIRED" ${picks[r.name].mic === 'WIRED' ? 'selected' : ''}>MD / Wired</option><option value="N/A" ${picks[r.name].mic === 'N/A' ? 'selected' : ''}>N/A — no mic</option></select></label>
              <label class="wkf">IEM<input data-w="${i}" data-f="iem" value="${esc(picks[r.name].iem)}" placeholder="${esc(r.defIem || '—')}"></label></div>`
            )
            .join('')
        : '<div class="dim">Nobody on this plan uses wireless yet.</div>';
      const d = Object.keys(counts).filter((k) => counts[k] > 1);
      $('#wkw').textContent = d.length ? 'Heads up: the same mic is picked twice (highlighted).' : '';
      $$('#wk [data-w]').forEach((el) => (el.oninput = el.onchange = () => {
        picks[week.rows[el.dataset.w].name][el.dataset.f] = el.value.trim();
        if (el.tagName === 'SELECT') drawWeek();
      }));
    }
    $('#wks').onclick = async () => {
      try {
        await api('/api/wireless-week', { method: 'PUT', body: { byName: picks } });
        toast('Saved — the screens update now');
      } catch (e) {
        fail(e);
      }
    };
    function drawRows() {
      $('#wt').innerHTML = `<tr><th>Position</th><th>Mic</th><th>IEM</th><th></th></tr>${rows
        .map(
          (r, i) => `<tr><td><input data-i="${i}" data-f="k" value="${esc(r.k)}"></td><td><input data-i="${i}" data-f="mic" value="${esc(r.mic)}" list="chl"></td><td><input data-i="${i}" data-f="iem" value="${esc(r.iem)}"></td><td><button class="small danger" data-d="${i}">✕</button></td></tr>`
        )
        .join('')}`;
      $$('#wt [data-f]').forEach((i) => (i.oninput = () => (rows[i.dataset.i][i.dataset.f] = i.value)));
      $$('#wt [data-d]').forEach((b) => (b.onclick = () => (rows.splice(b.dataset.d, 1), drawRows())));
    }
    if (admin) {
      $('#ra').onclick = () => (recv.push({ label: '', host: '', enabled: true }), drawRecv());
      $('#rs').onclick = async () => {
        try {
          await api('/api/wireless-receivers', { method: 'PUT', body: { receivers: recv.filter((r) => r.host) } });
          toast('Saved — connecting to receivers');
        } catch (e) {
          fail(e);
        }
      };
      $('#wa').onclick = () => (rows.push({ k: '', mic: '', iem: '' }), drawRows());
      $('#ws').onclick = async () => {
        const body = {};
        rows.filter((r) => r.k).forEach((r) => (body[r.k] = { mic: r.mic, ...(r.iem ? { iem: r.iem } : {}) }));
        await api('/api/wireless', { method: 'PUT', body }).then(() => toast('Saved')).catch(fail);
      };
    }
    drawWeek();
    if (admin) {
      drawRecv();
      drawRows();
    }
    drawLive(live);
    S.timers.push(setInterval(() => api('/api/wireless-live').then(drawLive).catch(() => {}), 3000));
  }

  // ---------------- Handhelds ----------------
  // Floor Manager / FOH: who has each speaking mic (HH-1, HH-2, TEACH, BP-1, BP-2). Pick from the list (today's
  // communicators + usual hosts, A–Z by first name) or search everyone; a
  // search with no match is used as typed. Save pushes a flashing alert to
  // every screen except the Dock.
  async function viewHandhelds() {
    let data = await api('/api/handhelds');
    const pending = {}; // ch → name chosen but not saved yet
    const fmtMin = (m) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
    function status(l) {
      if (!l) return '';
      if (!l.online) return '<span class="dim">Receiver offline</span>';
      if (!l.tx) return '<span class="dim">Mic off</span>';
      return `<span class="status"><span class="dot ${l.rf === false ? 'bad' : 'ok'}"></span>${l.battery != null ? l.battery + '%' : ''}${l.minutes != null ? ' · ' + fmtMin(l.minutes) : ''}</span>`;
    }
    function draw() {
      const groups = [['Handhelds', (h) => /^HH/.test(h.ch)], ['Teaching & belt packs', (h) => !/^HH/.test(h.ch)]];
      app.innerHTML = `<h1>Speaking Mics</h1>${groups.map(([title, test]) => `<h2>${title}</h2>
        <div class="hhgrid">${data.handhelds.filter(test)
          .map((h) => {
            const pick = pending[h.ch];
            return `<div class="card hh" data-ch="${h.ch}">
              <div class="row sp"><div class="hhch">${h.ch}</div>${status(h.live)}</div>
              <div class="hhwho">${h.name ? esc(h.name) : '<span class="dim">Nobody</span>'}</div>
              <select data-p aria-label="Choose who has ${h.ch}"><option value="">Choose a person…</option>${data.quick.map((n) => `<option ${pick === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
              <input data-q placeholder="…or search everyone" autocomplete="off" autocapitalize="words" value="${pick && !data.quick.includes(pick) ? esc(pick) : ''}">
              <div class="hhres" data-res></div>
              <button class="primary hhsave" data-save ${pick && pick !== h.name ? '' : 'disabled'}>${pick && pick !== h.name ? `Save: ${esc(h.ch)} → ${esc(pick)}` : 'Save'}</button>
              ${h.set ? '<button class="small ghost" data-clear style="align-self:flex-start">Clear</button>' : ''}
            </div>`;
          })
          .join('')}</div>`).join('')}`;
      $$('.hh').forEach((card) => {
        const ch = card.dataset.ch;
        const choose = (n) => {
          pending[ch] = n;
          draw();
        };
        $('[data-p]', card).onchange = (e) => e.target.value && choose(e.target.value);
        const q = $('[data-q]', card);
        const res = $('[data-res]', card);
        q.oninput = () => {
          const t = q.value.trim().toLowerCase();
          if (!t) return (res.innerHTML = '');
          const hits = data.everyone.filter((n) => n.toLowerCase().split(/\s+/).some((w) => w.startsWith(t)) || n.toLowerCase().startsWith(t)).slice(0, 6);
          res.innerHTML = hits.length
            ? hits.map((n) => `<button class="item" data-pick="${esc(n)}">${esc(n)}</button>`).join('')
            : `<button class="item" data-pick="${esc(q.value.trim())}">Use “${esc(q.value.trim())}”</button>`;
          $$('[data-pick]', res).forEach((b) => (b.onclick = () => choose(b.dataset.pick)));
        };
        q.onkeydown = (e) => {
          if (e.key !== 'Enter') return;
          const first = $('[data-pick]', res);
          if (first) choose(first.dataset.pick);
          else if (q.value.trim()) choose(q.value.trim());
        };
        const save = async (name) => {
          try {
            await api('/api/handhelds/' + ch, { method: 'PUT', body: { name } });
            toast(name ? `${ch} → ${name} · sent to the screens` : `${ch} cleared`);
            delete pending[ch];
            data = await api('/api/handhelds');
            draw();
          } catch (e) {
            fail(e);
          }
        };
        $('[data-save]', card).onclick = () => pending[ch] && save(pending[ch]);
        const c = $('[data-clear]', card);
        if (c) c.onclick = () => save('');
      });
    }
    draw();
    S.timers.push(
      setInterval(async () => {
        if (Object.keys(pending).length) return;
        if (document.activeElement && document.activeElement.closest && document.activeElement.closest('.hh')) return;
        try {
          data = await api('/api/handhelds');
          draw();
        } catch (e) {}
      }, 5000)
    );
  }

  // ---------------- Accounts ----------------
  // ---------------- Permissions (any admin) ----------------
  const PERM_LABELS = { messages: 'Send messages', live: 'Live control', subs: 'Subs', recording: 'Recording the 11:45', wireless: 'Mics & IEMs', handhelds: 'Speaking mics', rehearsal: 'Rehearsal', admin: 'Everything (director / admin)', roles: 'Manage Roles & PINs and admins' };
  const PERM_DESC = {
    messages: 'Send messages to the screens',
    live: 'Move the run of show, start/end the preshow timer, edit teleprompter points',
    subs: 'Put a sub in someone’s spot (all day or one Encounter)',
    recording: 'Turn on Recording the 11:45 and set its crew',
    wireless: 'Assign every mic and IEM for this Sunday (Mics page)',
    handhelds: 'Say who has HH-1, HH-2, TEACH, BP-1, BP-2',
    rehearsal: 'Run the screens as if it were Sunday, to test midweek',
    admin: 'Everything above, plus Displays, People, Songs, Schedule, Wireless setup, Permissions and Settings',
    roles: 'Manage Roles & PINs and admin accounts',
  };
  async function viewPerms() {
    const d = await api('/api/role-perms');
    const roles = d.roles.map((r) => ({ ...r, perms: [...r.perms] }));
    function draw() {
      app.innerHTML = `<h1>Permissions</h1>
        <p class="muted">What each role can do when someone signs in with it. Tick or untick, then <b>Save</b>. A role with <em>Everything</em> can do all of it except Roles &amp; PINs. Personal admin accounts can always do everything, and the overall administrator’s account can’t be changed or removed by anyone else. This page only changes the shared roles.${d.canRoles ? '' : ' Only the Technical Director (or the overall administrator) can change who manages Roles &amp; PINs, or change the Technical Director’s role.'}</p>
        <div class="card" style="overflow-x:auto"><table class="pm"><thead><tr><th style="text-align:left">Permission</th>${roles.map((r) => `<th>${esc(r.name)}</th>`).join('')}</tr></thead><tbody>${d.perms
          .map((p) => `<tr><td><b>${esc(PERM_LABELS[p] || p)}</b><div class="dim" style="font-size:13px">${esc(PERM_DESC[p] || '')}</div></td>${roles
            .map((r, i) => {
              const locked = !d.canRoles && (p === 'roles' || r.perms.includes('roles') && d.roles[i].perms.includes('roles'));
              const implied = r.perms.includes('admin') && p !== 'admin' && p !== 'roles' && !r.perms.includes(p);
              if (implied) return '<td style="text-align:center"><span class="dim" title="Included with Everything">✓</span></td>';
              return `<td style="text-align:center"><input type="checkbox" data-ri="${i}" data-p="${p}" ${r.perms.includes(p) ? 'checked' : ''} ${locked ? 'disabled' : ''} aria-label="${esc(r.name + ': ' + (PERM_LABELS[p] || p))}"></td>`;
            })
            .join('')}</tr>`)
          .join('')}</tbody></table></div>
        <div class="row" style="margin-top:12px"><button class="primary" id="pmsave">Save</button></div>`;
      $$('[data-ri]').forEach((el) => (el.onchange = () => {
        const r = roles[el.dataset.ri];
        r.perms = el.checked ? [...new Set([...r.perms, el.dataset.p])] : r.perms.filter((x) => x !== el.dataset.p);
        draw();
      }));
      $('#pmsave').onclick = () => api('/api/role-perms', { method: 'PUT', body: { perms: Object.fromEntries(roles.map((r) => [r.id, r.perms])) } }).then(() => toast('Permissions saved')).catch(fail);
    }
    draw();
  }

  async function viewAccounts() {
    const [{ roles, perms }, accounts] = await Promise.all([api('/api/roles'), api('/api/accounts')]);
    const PERM_NAMES = { messages: 'Send messages', live: 'Live control', subs: 'Subs', recording: 'Recording the 11:45', wireless: 'Mics & IEMs', handhelds: 'Speaking mics', rehearsal: 'Rehearsal', admin: 'Everything (director / admin)', roles: 'Manage Roles & PINs and admins' };
    const PERM_HELP = {
      messages: 'Send messages to the screens',
      live: 'Move the run of show, start/end the preshow timer, edit teleprompter points',
      subs: 'Put a sub in someone’s spot (all day or one Encounter)',
      recording: 'Turn on Recording the 11:45 and set its crew',
      wireless: 'Assign every mic and IEM for this Sunday (Mics page)',
      handhelds: 'Say who has HH-1, HH-2, TEACH, BP-1, BP-2',
      rehearsal: 'Run the screens as if it were Sunday, to test midweek',
      admin: 'Everything above, plus Displays, People, Songs, Schedule, Wireless setup and Settings',
      roles: 'Manage Roles & PINs and admin accounts',
    };
    const list = roles.map((r) => ({ ...r, positionsText: r.positions.join(', '), pin: '' }));
    app.innerHTML = `<h1>Roles &amp; PINs</h1>
      <p class="muted">Leaders sign in by picking the role they’re serving in that day and entering the role’s PIN. Share each PIN only with the people who serve in that role. Sign-ins end at midnight. If Planning Center has exactly one person in that role, their name shows on messages they send.</p>
      <p class="muted">The <b>Permissions</b> tab shows every role side by side with what it can do.</p>
      <h2>Roles</h2>
      <div class="list" id="rl"></div>
      <div class="row" style="margin-top:12px"><button class="small" id="radd">Add role</button><button class="primary" id="rsave">Save roles</button></div>
      <h2>Admins</h2>
      <p class="muted">Admins have their own name and PIN and can change everything. They sign in from <em>Admin sign-in</em> at the bottom of the sign-in screen. The overall administrator’s account can only be changed by them and can’t be removed.</p>
      <div class="list">${accounts
        .map(
          (a) => `<div class="msg"><div class="grow"><div class="t">${esc(a.name)}${a.owner ? ' <span class="dim">· overall administrator</span>' : a.role !== 'admin' ? ' <span class="dim">· older leader account</span>' : ''}</div><div class="m">Planning Center name: ${esc(a.pcoName)}</div></div>
        ${a.owner && a.id !== S.me.id ? '' : `<button class="small" data-pin="${a.id}">New PIN</button>`}${a.role !== 'admin' ? `<button class="small" data-role="${a.id}" data-r="admin">Make admin</button>` : ''}${a.owner ? '' : `<button class="small danger" data-del="${a.id}">Remove</button>`}</div>`
        )
        .join('')}</div>
      <div class="card" style="margin-top:16px"><h2 style="margin:0">Add an admin</h2>
        <div class="grid2"><label>Name<input id="a_n"></label><label>Name in Planning Center<input id="a_p" placeholder="Same as name"></label>
        <label>Starting PIN (4–8 digits)<input id="a_pin" inputmode="numeric"></label></div>
        <button class="primary" id="a_go">Add admin</button></div>`;
    const drawMatrix = () => {};
    function drawRoles() {
      drawMatrix();
      $('#rl').innerHTML = list
        .map(
          (r, i) => `<div class="card" style="gap:10px">
            <div class="grid2"><label>Role name<input data-i="${i}" data-f="name" value="${esc(r.name)}"></label>
              <label>${r.hasPin ? 'Change PIN (leave blank to keep)' : 'Set PIN (4–8 digits)'}<input data-i="${i}" data-f="pin" type="password" inputmode="numeric" maxlength="8" placeholder="${r.hasPin ? '••••' : 'No PIN yet'}" autocomplete="new-password"></label></div>
            <label>Planning Center positions that count as this role<input data-i="${i}" data-f="positionsText" value="${esc(r.positionsText)}" placeholder="FOH Audio Engineer"></label>
            <div class="row">${perms.map((p) => `<label class="inline"><input type="checkbox" data-i="${i}" data-p="${p}" ${r.perms.includes(p) ? 'checked' : ''}> ${PERM_NAMES[p] || p}</label>`).join('')}
              <span class="grow"></span>${r.person ? `<span class="dim">Today: ${esc(r.person)}</span>` : ''}<button class="small danger" data-rd="${i}">Remove</button></div></div>`
        )
        .join('');
      $$('#rl [data-f]').forEach((el) => (el.oninput = () => { list[el.dataset.i][el.dataset.f] = el.value; if (el.dataset.f === 'name') drawMatrix(); }));
      $$('#rl [data-p]').forEach(
        (el) =>
          (el.onchange = () => {
            const r = list[el.dataset.i];
            r.perms = el.checked ? [...new Set([...r.perms, el.dataset.p])] : r.perms.filter((x) => x !== el.dataset.p);
            drawMatrix();
          })
      );
      $$('#rl [data-rd]').forEach(
        (b) =>
          (b.onclick = () => {
            if (!confirm(`Remove the ${list[b.dataset.rd].name || 'new'} role? Anyone signed in with it is signed out when you save.`)) return;
            list.splice(b.dataset.rd, 1);
            drawRoles();
          })
      );
    }
    drawRoles();
    $('#radd').onclick = () => {
      list.push({ id: '', name: '', positionsText: '', perms: ['messages'], hasPin: false, pin: '' });
      drawRoles();
    };
    $('#rsave').onclick = async () => {
      try {
        await api('/api/roles', {
          method: 'PUT',
          body: { roles: list.map((r) => ({ id: r.id, name: r.name, positions: r.positionsText.split(',').map((x) => x.trim()).filter(Boolean), perms: r.perms, pin: r.pin || undefined })) },
        });
        toast('Roles saved');
        viewAccounts();
      } catch (e) {
        fail(e);
      }
    };
    $('#a_go').onclick = async () => {
      try {
        await api('/api/accounts', { body: { name: $('#a_n').value, pcoName: $('#a_p').value || $('#a_n').value, role: 'admin', pin: $('#a_pin').value } });
        toast('Admin added');
        viewAccounts();
      } catch (e) {
        fail(e);
      }
    };
    $$('[data-pin]').forEach(
      (b) =>
        (b.onclick = async () => {
          const pin = prompt('New 4–8 digit PIN');
          if (!pin) return;
          await api('/api/accounts/' + b.dataset.pin, { method: 'PUT', body: { pin } }).then(() => toast('PIN changed')).catch(fail);
        })
    );
    $$('[data-role]').forEach((b) => (b.onclick = () => api('/api/accounts/' + b.dataset.role, { method: 'PUT', body: { role: b.dataset.r } }).then(viewAccounts).catch(fail)));
    $$('[data-del]').forEach(
      (b) =>
        (b.onclick = async () => {
          if (!confirm('Remove this account?')) return;
          await api('/api/accounts/' + b.dataset.del, { method: 'DELETE' }).then(viewAccounts).catch(fail);
        })
    );
  }

  // ---------------- Settings ----------------
  // Version + Update button (Admin → Settings).
  async function drawUpdates() {
    const box = $('#upd');
    if (!box) return;
    const v = await api('/api/version').catch((e) => ({ error: e.message }));
    const short = (x) => (x ? String(x).slice(0, 7) : 'unknown');
    const when = (d) => (d ? new Date(d).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
    box.innerHTML = `<div class="row sp"><h2 style="margin:0">Updates</h2>${v.updateAvailable ? '<span class="status"><span class="dot warn"></span>Update available</span>' : v.latest ? '<span class="status"><span class="dot ok"></span>Up to date</span>' : ''}</div>
      <div>Running: <b>${esc(short(v.current && v.current.sha))}</b>${v.current && v.current.updatedAt ? ` <span class="dim">· updated ${esc(when(v.current.updatedAt))}</span>` : ''}</div>
      ${v.latest ? `<div>Newest: <b>${esc(short(v.latest.sha))}</b> <span class="dim">· ${esc(when(v.latest.date))} · ${esc(v.latest.message)}</span></div>` : ''}
      ${v.error ? `<div class="dim">${esc(v.error)}</div>` : ''}
      <p class="dim" style="margin:0">Updating keeps all your settings, PINs, photos and dashboard changes (they’re in the data folder, and a backup is made first). ${v.managed ? 'The app restarts itself; screens reconnect in a few seconds.' : 'This Mac runs the app from the Start Displays window, so it will stop: double-click <b>Start Displays</b> again afterwards.'} Don’t update during an Encounter.</p>
      <div class="row"><button class="${v.updateAvailable ? 'primary' : ''}" id="updgo">Update now</button><button class="small ghost" id="updchk">Check again</button></div>
      ${v.lastLog ? `<details><summary class="dim">Last update log</summary><pre style="white-space:pre-wrap;font-size:12px">${esc(v.lastLog)}</pre></details>` : ''}`;
    $('#updchk').onclick = drawUpdates;
    $('#updgo').onclick = async () => {
      if (!confirm('Update the display app now? Screens blink for a few seconds while it restarts.')) return;
      try {
        const r = await api('/api/update', { body: {} });
        toast(r.managed ? 'Updating… this page reconnects in about a minute' : 'Updating… then double-click Start Displays on the Mac');
        box.querySelector('#updgo').disabled = true;
        setTimeout(() => location.reload(), 60000);
      } catch (e) {
        fail(e);
      }
    };
  }

  async function viewSettings() {
    const [c, h, quick] = await Promise.all([api('/api/config'), api('/api/health'), api('/api/quick')]);
    setTimeout(drawUpdates, 0);
    const st = (ok, txt, warn) => `<span class="status"><span class="dot ${ok ? 'ok' : warn ? 'warn' : 'bad'}"></span>${esc(txt)}</span>`;
    const pp = (x) => (!x.enabled ? st(false, 'Not set up', true) : x.connected ? st(true, 'Connected' + (x.presentation ? ' · ' + x.presentation : '')) : st(false, x.error || 'Not reachable'));
    app.innerHTML = `<h1>Settings</h1>
      <div class="card" id="upd"><div class="row sp"><h2 style="margin:0">Updates</h2><span class="dim">Checking…</span></div></div>
      <div class="card"><div class="row sp"><h2 style="margin:0">Status</h2><button class="small" id="rf">Refresh now</button></div>
        <div>Mode: ${c.sampleMode ? st(false, 'Sample mode (built-in data)', true) : st(true, 'Live')}</div>
        <div>Planning Center: ${h.plan.source === 'planningcenter' ? st(true, 'Connected · ' + (h.plan.title || '') + ' ' + (h.plan.date || '')) : st(false, h.plan.error || 'Using sample plan', !h.plan.error)}</div>
        <div>Slack photos: ${h.slack.connected ? (h.slack.error ? st(false, h.slack.error) : st(true, h.slack.photos + ' photos synced')) : st(false, 'Not connected', true)}</div>
        <div>Auditorium ProPresenter: ${pp(h.propresenter.auditorium)}</div>
        <div>Broadcast ProPresenter: ${pp(h.propresenter.broadcast)}</div></div>

      <div class="card" style="margin-top:14px"><h2 style="margin:0">General</h2>
        <label class="inline"><input type="checkbox" id="c_midweek" ${c.midweek !== false ? 'checked' : ''}> Midweek screen — Monday–Saturday (no Encounter that day, no rehearsal) every TV shows the shared <b>Midweek</b> dashboard: this week’s events, time and date, announcements and messages. Edit it in Displays.</label>
        <label class="inline"><input type="checkbox" id="c_sample" ${c.sampleMode ? 'checked' : ''}> Sample mode — run on built-in data and a demo clock (turn off once Planning Center is connected)</label>
        <div class="grid2"><label>Demo clock starts at (sample mode)<input type="time" id="c_demo" value="${esc(c.demoStart)}"></label>
        <label>Campus label<input id="c_campus" value="${esc(c.campusLabel)}"></label>
        <label>Time zone<input id="c_tz" value="${esc(c.timezone)}"></label>
        <label>Messages clear after (seconds, default)<input type="number" id="c_msgsec" value="${esc(c.messageDefaultSeconds)}"></label>
        <label>Roku picture runs ahead by (seconds) — the Roku TV (Broadcast Top) plays a video that arrives a few seconds late, so its clocks and countdowns are drawn this far ahead. If it still runs behind your watch, raise this; if ahead, lower it.<input type="number" min="0" max="30" step="0.5" id="c_lead" value="${esc(c.streamLeadSeconds ?? 5)}"></label></div></div>

      <div class="card" style="margin-top:14px"><h2 style="margin:0">Planning Center</h2>
        <p class="dim">A Planning Center admin creates a Personal Access Token at api.planningcenteronline.com (Developers → Personal Access Tokens) and enters the Client ID (Application ID) and Secret here. The Secret starts with pco_pat_. Read-only.</p>
        <div class="grid2"><label>Client ID (Application ID)<input id="c_pid" value="${esc(c.pco.appId)}" autocomplete="off"></label>
        <label>Secret<input id="c_psec" type="password" value="${esc(c.pco.secret)}" autocomplete="off"></label>
        <label>Service type ID<input id="c_pst" value="${esc(c.pco.serviceTypeId)}"></label>
        <label>Event nights — service type IDs that run like a service (not streamed)<input id="c_pev" value="${esc((c.pco.eventServiceTypes || ['380989', '1367267', '1718542', '1207771', '1492353']).join(', '))}"></label>
        <div class="dim" style="margin-top:-4px">REV Rally 380989 · All-In Leadership Night 1367267 · VALOR 1718542 · Radiant 1207771 · Special Events 1492353 (shows the plan’s title, e.g. Heart &amp; Soul Worship Night). On a day one of these has a plan, every screen runs that plan (its people, run of show and times) instead of Sunday’s.</div>
        <label>Refresh every (minutes)<input type="number" id="c_prf" value="${esc(c.pco.refreshMinutes)}"></label></div></div>

      <div class="card" style="margin-top:14px"><h2 style="margin:0">Slack photos</h2>
        <p class="dim">Bot User OAuth Token (starts with xoxb-) from a Slack app with the <code>users:read</code> scope.</p>
        <label>Bot token<input id="c_slack" type="password" value="${esc(c.slack.botToken)}" autocomplete="off"></label></div>

      <div class="card" style="margin-top:14px"><h2 style="margin:0">ProPresenter</h2>
        <p class="dim">In ProPresenter: Settings → Network → turn on Network, then copy the IP address and port here.</p>
        ${['auditorium', 'broadcast']
          .map(
            (m) => `<div class="grid2"><label class="inline"><input type="checkbox" id="c_${m}_on" ${c.propresenter[m].enabled ? 'checked' : ''}> ${m === 'auditorium' ? 'Auditorium machine (tracks where we are)' : 'Broadcast machine (graphics status)'}</label>
          <label>IP address<input id="c_${m}_host" value="${esc(c.propresenter[m].host)}" placeholder="192.168.1.50"></label>
          <label>Port<input type="number" id="c_${m}_port" value="${esc(c.propresenter[m].port)}"></label></div>`
          )
          .join('')}</div>

      <div class="card" style="margin-top:14px"><h2 style="margin:0">Leaders &amp; messages</h2>
        <label class="inline"><input type="checkbox" id="c_only" ${c.onlyScheduledLeaders ? 'checked' : ''}> Leaders can send only on days they’re scheduled in a leadership role</label>
        <label>Leadership roles (one Planning Center position per line)<textarea id="c_roles">${esc((c.leaderRoles || []).join('\n'))}</textarea></label>
        <label>Quick message buttons (one per line)<textarea id="c_quick">${esc(quick.join('\n'))}</textarea></label>
        <label>Plan items to hide from run-of-show displays (one per line)<textarea id="c_hide">${esc((c.hideItems || ['Washed (Remix)', 'T.I.P. Time [PA]', 'Team Huddles']).join('\n'))}</textarea></label></div>

      <div style="margin-top:18px"><button class="primary" id="c_save">Save settings</button></div>`;

    $('#rf').onclick = async () => {
      toast('Refreshing…');
      await api('/api/refresh', { body: {} }).catch(fail);
      viewSettings();
    };
    $('#c_save').onclick = async () => {
      const lines = (id) => $(id).value.split('\n').map((s) => s.trim()).filter(Boolean);
      const body = {
        sampleMode: $('#c_sample').checked,
        midweek: $('#c_midweek').checked,
        demoStart: $('#c_demo').value,
        campusLabel: $('#c_campus').value,
        timezone: $('#c_tz').value,
        messageDefaultSeconds: Number($('#c_msgsec').value) || 60,
        streamLeadSeconds: Math.max(0, Math.min(30, Number($('#c_lead').value) || 0)),
        pco: { appId: $('#c_pid').value.trim(), secret: $('#c_psec').value.trim(), serviceTypeId: $('#c_pst').value.trim(), refreshMinutes: Number($('#c_prf').value) || 5, eventServiceTypes: $('#c_pev').value.split(/[^0-9]+/).filter(Boolean) },
        slack: { ...c.slack, botToken: $('#c_slack').value.trim() },
        propresenter: {
          ...c.propresenter,
          auditorium: { enabled: $('#c_auditorium_on').checked, host: $('#c_auditorium_host').value.trim(), port: Number($('#c_auditorium_port').value) || 50001 },
          broadcast: { enabled: $('#c_broadcast_on').checked, host: $('#c_broadcast_host').value.trim(), port: Number($('#c_broadcast_port').value) || 50001 },
        },
        onlyScheduledLeaders: $('#c_only').checked,
        leaderRoles: lines('#c_roles'),
        hideItems: lines('#c_hide'),
      };
      try {
        await api('/api/config', { method: 'PUT', body });
        await api('/api/quick', { method: 'PUT', body: { quick: lines('#c_quick') } });
        toast('Settings saved');
        setTimeout(viewSettings, 1500);
      } catch (e) {
        fail(e);
      }
    };
  }

  // ---------------- Animations (admins) ----------------
  // What's on the screens now, what may play, how often, and every animation to watch here or send to the screens.
  async function viewAnimations() {
    let d = await api('/api/festive');
    let s = d.settings;
    let pick = null; // the animation in the little screen
    let cat = 'love';
    let ready = false;
    const by = (c) => d.groups.filter((g) => g.cat === c);
    const count = (c) => by(c).reduce((n, g) => n + g.items.length, 0);
    const on = (c) => !s.off.includes(c);
    const day = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    const clock = (ms) => new Date(ms).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const airing = by('events').filter((g) => g.on);
    const CAT = { love: 'Love Church', mission: 'Mission Mentality', team: 'Team faces', creative: 'Creative departments', quirky: 'Quirky', month: 'Monthly theme', events: 'Events', christmas: 'Christmas' };
    const sw = (id, v, label) => `<label class="sw" aria-label="${esc(label)}"><input type="checkbox" id="${id}" ${v ? 'checked' : ''}><span></span></label>`;
    // Jozef's order (Jan 2, 2027): the everyday ones on top, months and events below.
    const ROWS = [
      ['love', 'Who we are and what we say.'],
      ['mission', 'This year’s theme. Plays all year.'],
      ['team', 'The people serving today, with their photos.'],
      ['creative', 'Broadcast, audio, lighting, worship and the rest of Creative.'],
      ['quirky', 'The sheep, the forklift, the haze machine…'],
      ['month', `${d.theme ? `This month: ${d.theme}. ` : ''}${d.nextTheme ? `Next: ${d.nextTheme.theme}, starting ${d.nextTheme.month} 1.` : ''}`],
      ['events', `${airing.length} coming up. They play one after another, ending right as Preshow starts.`],
      ...(d.december ? [['christmas', 'December only. The regular ones take over on January 1.']] : []),
    ];
    const pills = (name, list, v, unit) => `<div class="chips">${[...new Set([...list, v])].sort((a, b) => a - b).map((n) => `<button class="chip ${n === v ? 'on' : ''}" data-${name}="${n}">${n} ${unit}</button>`).join('')}</div>`;

    app.innerHTML = `<h1>Animations</h1>
      <div class="card fx-now" id="fx_now"></div>
      <div class="fx-cols">
        <div class="card"><h2 style="margin:0">What plays</h2>
          <p class="dim" style="margin:0">Before and during an Encounter. Never in Preshow.</p>
          <div>${ROWS.map(([id, text]) => `${id === 'month' ? '<h3 class="fx-h">Months and events</h3>' : ''}<div class="fx-row"><div class="grow"><b>${esc(CAT[id])}</b><div class="dim">${esc(text)}</div></div>${sw('fx_' + id, on(id), CAT[id])}</div>${id === 'quirky' ? `<div class="fx-row sub" data-sub="quirky"><div class="grow">Also during the Encounter<div class="dim">Off: only before it starts.</div></div>${sw('fx_ql', s.quirkyInLive, 'Quirky ones during the Encounter')}</div>` : ''}${id === 'christmas' ? `<div class="fx-row sub" data-sub="christmas"><div class="grow">Silly ones and team elves during the Encounter</div>${sw('fx_sl', s.sillyInLive, 'Silly Christmas ones during the Encounter')}</div>` : ''}`).join('')}</div>
          <div class="fx-row" style="border-top:1px solid var(--line)"><div class="grow"><b>On days without an Encounter</b><div class="dim">Play on the Midweek dashboard too. Off: the screens rest until the next Encounter.</div></div>${sw('fx_mid', s.midweek, 'On days without an Encounter')}</div>
          ${d.december ? '' : '<p class="dim" style="margin:0">Christmas comes back by itself on December 1.</p>'}</div>
        <div class="card"><h2 style="margin:0">How often</h2>
          <div><b>One animation every</b>${pills('every', [1, 2, 3, 5, 10], s.everyMinutes, 'min')}</div>
          <div><b>Event announcements every</b>${pills('ev', [5, 10, 15, 20], s.eventMinutes, 'min')}</div>
          <h2 style="margin:8px 0 0">Coming up</h2>
          ${airing.length ? `<ol class="fx-list">${airing.map((g) => `<li>${esc(g.title)}</li>`).join('')}</ol><p class="dim" style="margin:0">This is the order they play in. Each one leaves the day after it happens, and the next joins 6 weeks before its date.</p>` : '<p class="dim" style="margin:0">No events in the next 6 weeks.</p>'}</div>
      </div>
      <div class="card" style="margin-top:14px"><h2 style="margin:0">Watch and play</h2>
        <p class="dim" style="margin:0">Tap one to watch it here. Nothing goes to the screens until you press <b>Play on all screens</b>.</p>
        <div class="fx-watch"><div class="fx-screen"><iframe id="fx_if" src="/fx-preview" title="Animation preview"></iframe><div id="fx_ph">Tap an animation below</div></div>
          <div class="row sp"><b id="fx_name">Nothing picked yet</b><div class="row"><button class="small ghost" id="fx_again" disabled>Watch again</button><button class="primary" id="fx_play" disabled>Play on all screens</button></div></div></div>
        <div class="chips" id="fx_cats">${Object.keys(CAT).filter((c) => by(c).length).map((c) => `<button class="chip" data-cat="${c}">${esc(CAT[c])} <span class="n">${count(c)}</span></button>`).join('')}</div>
        <div id="fx_items"></div></div>`;

    const frame = $('#fx_if');
    const watch = () => {
      if (!pick) return;
      $('#fx_ph').hidden = true;
      $('#fx_name').textContent = pick.name;
      $('#fx_play').disabled = $('#fx_again').disabled = false;
      if (ready) frame.contentWindow.postMessage({ fx: pick.id, people: d.people }, location.origin);
    };
    const onMsg = (e) => {
      if (!frame.isConnected) return window.removeEventListener('message', onMsg);
      if (e.source !== frame.contentWindow || !e.data || !e.data.fxReady) return;
      ready = true;
      watch();
    };
    window.addEventListener('message', onMsg);
    $('#fx_again').onclick = watch;
    $('#fx_play').onclick = () => pick && api('/api/festive/test', { body: { scene: pick.id } }).then(() => { toast(`“${pick.name}” is playing on the screens`); tick(); }).catch(fail);

    const drawItems = () => {
      $$('[data-cat]').forEach((b) => b.classList.toggle('on', b.dataset.cat === cat));
      const btn = (x) => `<button class="fx-item ${pick && pick.id === x.id ? 'on' : ''}" data-fx="${x.id}"><span>▶</span>${esc(x.name)}</button>`;
      const block = (g) => `${cat === 'events' ? `<h3>${esc(g.title)} <span class="dim">${g.on ? 'playing now through ' + day(g.until) : 'starts ' + day(g.from)}</span></h3>` : ''}<div class="fx-grid">${g.items.map(btn).join('')}</div>`;
      const now = by(cat).filter((g) => cat !== 'events' || g.on), later = by(cat).filter((g) => !now.includes(g));
      $('#fx_items').innerHTML = now.map(block).join('') + (later.length ? `<details ${now.length ? '' : 'open'}><summary>Later this year (${later.length} events)</summary>${later.map(block).join('')}</details>` : '');
      $$('[data-fx]').forEach((b) => (b.onclick = () => {
        pick = d.groups.flatMap((g) => g.items).find((x) => x.id === Number(b.dataset.fx));
        $$('[data-fx]').forEach((x) => x.classList.toggle('on', x === b));
        watch();
        // Under the tabs, which stay put at the top.
        const top = $('.fx-watch').getBoundingClientRect().top - tabsEl.getBoundingClientRect().bottom - 10;
        if (top < 0) window.scrollBy({ top, behavior: 'smooth' });
      }));
    };
    $$('[data-cat]').forEach((b) => (b.onclick = () => { cat = b.dataset.cat; drawItems(); }));
    drawItems();

    // Everything here saves as soon as it changes.
    const save = (body, msg) => api('/api/festive', { method: 'PUT', body }).then((r) => { s = r; toast(msg); subs(); tick(); }).catch((e) => { fail(e); viewAnimations(); });
    const subs = () => $$('[data-sub]').forEach((x) => (x.hidden = !on(x.dataset.sub)));
    ROWS.forEach(([id]) => ($('#fx_' + id).onchange = (e) => save({ off: e.target.checked ? s.off.filter((c) => c !== id) : [...s.off, id] }, `${CAT[id]} ${e.target.checked ? 'on' : 'off'}`)));
    $('#fx_mid').onchange = (e) => save({ midweek: e.target.checked }, e.target.checked ? 'Playing on days without an Encounter too' : 'Resting on days without an Encounter');
    $('#fx_ql').onchange = (e) => save({ quirkyInLive: e.target.checked }, 'Saved');
    if ($('#fx_sl')) $('#fx_sl').onchange = (e) => save({ sillyInLive: e.target.checked }, 'Saved');
    const choose = (name, key) => $$(`[data-${name}]`).forEach((b) => (b.onclick = () => { $$(`[data-${name}]`).forEach((x) => x.classList.toggle('on', x === b)); save({ [key]: Number(b.dataset[name]) }, `Every ${b.dataset[name]} min`); }));
    choose('every', 'everyMinutes');
    choose('ev', 'eventMinutes');
    subs();

    const drawNow = (t) => {
      const next = t.run ? ` Next event run: <b>${clock(t.run)}</b>.` : '';
      const W = {
        playing: ['ok', 'On the screens', `<b>${esc(t.name || '')}</b>${next}`],
        waiting: ['ok', 'On', `${t.name ? `Last one: <b>${esc(t.name)}</b>.` : 'Waiting for the next one.'}${next}`],
        preshow: ['warn', 'Paused for Preshow', 'Nothing plays until Preshow is over.'],
        midweek: ['warn', 'Resting until the next Encounter', 'No Encounter today, so the screens are on the Midweek dashboard. To have animations there too, turn on “On days without an Encounter” below.'],
        stopped: ['warn', 'Stopped', `They start again by themselves at <b>${clock(t.until || t.now)}</b>.`],
        off: ['bad', 'All animations are off', 'Nothing plays by itself. Flip the switch to turn them back on.'],
      }[t.state];
      const box = $('#fx_now');
      if (!box || !W) return;
      const html = `<div class="row nowrap sp"><div class="row nowrap grow"><span class="dot ${W[0]}"></span><div class="grow"><div class="t">${W[1]}${t.rehearsal ? ' <span class="dim">(rehearsal)</span>' : ''}</div><div class="muted">${W[2]}</div></div></div>${t.state === 'playing' ? '<button class="danger" id="fx_stop">Stop</button>' : ''}${sw('fx_on', s.enabled, 'All animations')}</div>`;
      if (box.dataset.h === html) return;
      box.dataset.h = html;
      box.innerHTML = html;
      if ($('#fx_stop')) $('#fx_stop').onclick = () => api('/api/festive/stop', { body: {} }).then((r) => { toast('Stopped for 2 minutes'); drawNow(r); }).catch(fail);
      $('#fx_on').onchange = (e) => save({ enabled: e.target.checked }, e.target.checked ? 'Animations on' : 'All animations off');
    };
    const tick = () => api('/api/festive/status').then(drawNow).catch(() => {});
    drawNow(d.status);
    S.timers.push(setInterval(tick, 2000));
  }

  const VIEWS = {
    messages: viewMessages,
    live: viewLive,
    displays: viewDisplays,
    people: viewPeople,
    songs: viewSongs,
    schedule: viewSchedule,
    wireless: viewWireless,
    handhelds: viewHandhelds,
    perms: viewPerms,
    accounts: viewAccounts,
    settings: viewSettings,
    animations: viewAnimations,
  };

  boot();
})();

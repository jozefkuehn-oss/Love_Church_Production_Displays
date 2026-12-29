/* Team elves: cartoon elves with the photo faces of the people serving at this
   Encounter, doing their own roles. Same order as TEAM in server/festive.js.
   Anyone without a photo gets a drawn elf face. */
(function () {
  var F = window.LCDFestive, k = F.kit, m = F.more, snow = k.snow, at = k.at, deer = k.deer, gift = k.gift, rnd = k.rnd;
  var anim = m.anim, rect = m.rect, dot = m.dot, line = m.line, shape = m.shape, each = m.each;
  var RED = '#c8322b', GREEN = '#1f8a4c', PINK = '#F0238D', CREAM = '#EEE4D3', GOLD = '#ffd97a', BLUE = '#6fc3ff', INK = '#26332b', WOOD = '#8a5a33', DARK = '#5e3b1f', SKIN = '#f0c3a0', BLACK = '#1d1d22', GREY = '#33333a';
  var OUTFITS = [[GREEN, RED], [RED, GREEN], ['#2f6fae', RED], [PINK, GREEN], [GREEN, PINK], [RED, '#2f6fae']];
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function is(p, re) { return re.test((p.position || '') + ' ' + (p.role || '')); }

  // Everyone in these groups once, in order.
  function people(snap, groups, keep) {
    var out = [], seen = {}, all = (snap && snap.people) || {};
    // Setup-only spots (ProPresenter Build, Visual Design) wait until the end, so
    // someone who also serves in a live role shows up doing that one.
    [false, true].forEach(function (setup) {
      groups.forEach(function (g) { (all[g] || []).forEach(function (p) { if (p && p.name && !seen[p.name] && /build|design/i.test(p.position || '') === setup && (!keep || keep(p, g))) { seen[p.name] = 1; out.push(p); } }); });
    });
    return out;
  }
  function orExtras(list, roles) { return list.length ? list : roles.map(function (r) { return { name: '', role: r, position: r }; }); }
  // Seeded by the turn, so every screen picks the same people at the same moment.
  var seed = 1;
  function random() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function startAt(turn) { var s = String(turn), h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483647; seed = h || 1; for (i = 0; i < 5; i++) random(); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ---- one elf, feet at (0, 0), about 200 tall ----
  var DEFS = '<defs><clipPath id="fxHead"><ellipse rx="30" ry="36"/></clipPath></defs>';
  function face(p) {
    var inside;
    if (p.photo) {
      var f = p.face || [50, 38, 50];
      var w = 5070 / f[2]; // face height fills about 70% of the head
      inside = '<ellipse rx="30" ry="36" fill="#b98f74"/><g clip-path="url(#fxHead)"><image xlink:href="' + esc(p.photo) + '" href="' + esc(p.photo) + '" x="' + (-f[0] / 100 * w).toFixed(1) + '" y="' + (-f[1] / 75 * w + 3).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (w * 4 / 3).toFixed(1) + '" preserveAspectRatio="xMidYMid slice"/></g><ellipse rx="30" ry="36" fill="none" stroke="#d9a583" stroke-width="2"/>';
    } else {
      inside = '<ellipse rx="30" ry="33" fill="' + SKIN + '"/>' + dot(-10, -4, 3.4, '#1c120a') + dot(10, -4, 3.4, '#1c120a') + dot(-17, 8, 5, '#e59a86') + dot(17, 8, 5, '#e59a86') + line('M-8 12Q0 20 8 12', '#7a3b2b', 3);
    }
    return inside;
  }
  var PLAIN = null; // set while festive-year.js draws the crew without elf outfits: draws the head
  function head(p, hat) {
    if (PLAIN) return PLAIN(p);
    return shape('M-26-8L-52-20L-28 12Z', '#e0a883') + shape('M26-8L52-20L28 12Z', '#e0a883') + face(p) +
      shape('M-32-24C-26-64 6-86 46-66C36-66 32-46 32-24Z', hat) + dot(47, -64, 6.5, GOLD) + line('M-30-25Q0-33 30-25', '#fff', 11);
  }
  function label(p) {
    if (!p.name) return '';
    var n = p.name.split(' '), first = n.shift(), last = n.join(' ');
    var w = Math.max(first.length, last.length) * 7 + 12;
    return rect(-w / 2, 4, w, last ? 30 : 17, 'rgba(14,14,15,.82)', 5) + '<g fill="#fff" text-anchor="middle" font-family="Inter Tight, Arial, sans-serif" font-weight="700" font-size="12"><text y="16">' + esc(first) + '</text><text y="29">' + esc(last) + '</text></g>';
  }
  // o: arms (in front), back (behind), front (in front of everything), walk, move (class)
  function elf(p, i, o) {
    o = o || {};
    var c = OUTFITS[i % OUTFITS.length];
    if (PLAIN) {
      var leg = function (x) { return line('M' + x + '-30V-10', '#46608f', 16) + shape('M' + (x - 10) + '-13H' + (x + 8) + 'Q' + (x + 18) + '-11 ' + (x + 18) + ' 0H' + (x - 10) + 'Z', '#fff'); };
      return anim(o.move || 'fx-bop', (o.back || '') + leg(-12) + leg(12) + shape('M-27-28V-70Q-26-86 0-86Q26-86 27-70V-28Z', c[0]) + at(0, -114, head(p)) + (o.headset ? at(0, -114, line('M-32-6C-34-50 34-50 32-6', '#111', 5) + rect(-40, -12, 13, 24, '#111', 6) + rect(27, -12, 13, 24, '#111', 6) + line('M-32 12Q-26 33-8 31', '#111', 3.5) + dot(-7, 31, 4, '#111')) : '') + (o.front || ''), (-i * 0.27).toFixed(2)) + label(p);
    }
    var foot = function (s, late) {
      var l = line('M0 0V24', '#fff', 11) + line('M0 2v4M0 11v4M0 20v4', RED, 11, ' style="stroke-linecap:butt"') + '<g transform="scale(' + (o.walk ? 1 : s) + ' 1)">' + shape('M-7 22H8Q22 22 22 10Q30 30 14 33H-7Z', c[1]) + dot(22, 10, 3.5, GOLD) + '</g>';
      return at(s * 11, -33, o.walk ? '<g class="fx-leg' + (late ? ' late' : '') + '">' + l + '</g>' : l);
    };
    return anim(o.move || 'fx-bop', (o.back || '') + foot(-1, true) + foot(1) + shape('M-22-80Q0-90 22-80L33-26L22-33L11-24L0-33L-11-24L-22-33L-33-26Z', c[0]) + line('M-29-49H29', INK, 7) + rect(-6, -54, 12, 11, GOLD, 1) + shape('M-20-80L-10-68L0-80L10-68L20-80Q0-90-20-80Z', c[1]) + at(0, -114, head(p, c[1])) + (o.headset ? at(0, -114, line('M-30-6Q-33-22-24-34', '#111', 5) + rect(-38, -10, 13, 24, '#111', 6) + line('M-31 12Q-26 30-9 27', '#111', 3.5) + dot(-8, 27, 4, '#111')) : '') + (o.front || ''), (-i * 0.27).toFixed(2)) + label(p);
  }
  function sleeve(i, d) { return line(d, OUTFITS[i % OUTFITS.length][0], 12); }
  function mitt(x, y) { return dot(x, y, 8, '#fff'); }
  function swing(cls, x, y, body, late) { return at(x, y, anim(cls, body, late)); }

  // ---- what each role is doing: { w: width it needs, o: options } ----
  function handheld(i, up) {
    return { w: 104, o: { front: sleeve(i, 'M-24-72Q-44-58-22-70') + '<g transform="translate(-20 -78) rotate(28)">' + rect(-4, 0, 8, 24, BLACK, 3) + dot(0, -2, 7.5, '#8d9099') + '</g>' + mitt(-24, -66) + (up ? swing('fx-praise', 24, -72, sleeve(i, 'M0 0L26-40') + mitt(27, -43), -i * 0.4) : swing('fx-praise', 24, -72, sleeve(i, 'M0 0L30 10') + mitt(32, 11), -i * 0.4)) } };
  }
  function guitar(i, kind) {
    var body = kind === 'AG' ? '<ellipse cx="-12" rx="25" ry="22" fill="#d9822b"/><ellipse cx="14" rx="18" ry="16" fill="#d9822b"/>' + dot(4, 0, 7, DARK)
      : shape(kind === 'BASS' ? 'M-34-14Q-20-24-4-14Q8-10 24-20Q22-8 26 0Q22 10 26 20Q8 12-4 16Q-22 24-34 14Q-40 0-34-14Z' : 'M-32-12Q-22-24-6-14Q6-10 18-24Q20-8 26 0Q20 10 14 20Q4 12-8 16Q-24 22-32 12Z', kind === 'BASS' ? '#2f6fae' : kind === 'EG2' ? '#EEE4D3' : RED) + rect(-14, -8, 6, 16, BLACK, 2) + rect(0, -8, 6, 16, BLACK, 2);
    var neck = kind === 'BASS' ? 92 : 74;
    return { w: 140, o: { headset: false, front: line('M-20-78L16-36', INK, 5) + '<g transform="translate(-4 -48) rotate(-20)">' + rect(18, -5, neck, 10, DARK, 2) + rect(16 + neck, -8, 18, 16, BLACK, 3) + body + line('M-22 0H' + (neck + 14), '#fff', 1.4) + '</g>' + sleeve(i, 'M24-74Q50-72 60-72') + mitt(62, -72) + swing('fx-strum', -26, -72, sleeve(i, 'M0 0Q-8 14 12 24') + mitt(14, 25), -i * 0.2) } };
  }
  function keys(i) {
    return { w: 170, o: { front: swing('fx-play', -24, -72, sleeve(i, 'M0 0L-10 12') + mitt(-12, 13), 0) + swing('fx-play', 24, -72, sleeve(i, 'M0 0L10 12') + mitt(12, 13), -0.25) + rect(-72, -58, 144, 20, BLACK, 4) + each(14, function (n) { return rect(-67 + n * 9.7, -57, 8.4, 12, '#fff', 1); }) + each(10, function (n) { return rect(-60 + n * 12.6, -57, 5, 7, BLACK); }) + line('M-50-38L44 0M50-38L-44 0', '#55555c', 6) } };
  }
  function drums(i) {
    return { w: 210, o: { front: swing('fx-stick', -26, -74, sleeve(i, 'M0 0L-14 6') + mitt(-16, 7) + line('M-16 7L-44 14', CREAM, 4.5), 0) + swing('fx-stick', 26, -74, sleeve(i, 'M0 0L14 6') + mitt(16, 7) + line('M16 7L44 14', CREAM, 4.5), -0.28) + dot(0, -30, 32, RED) + dot(0, -30, 26, '#fff') + at(0, -30, line('M0-16V16M-14-8L14 8M-14 8L14-8', RED, 4)) + rect(-70, -56, 36, 24, RED, 3) + rect(34, -56, 36, 24, RED, 3) + rect(-70, -57, 36, 5, '#fff', 2) + rect(34, -57, 36, 5, '#fff', 2) + line('M-52-32V0M52-32V0M-84-90V0M84-90V0', '#8d9099', 4) + anim('fx-ripplet', '<ellipse cx="-84" cy="-90" rx="26" ry="4.5" fill="' + GOLD + '"/><ellipse cx="84" cy="-90" rx="26" ry="4.5" fill="' + GOLD + '"/>') } };
  }
  function strings(i) {
    return { w: 116, o: { front: '<g transform="translate(18 -76) rotate(-18)"><ellipse rx="19" ry="11" fill="#a8562a"/>' + rect(16, -3, 34, 6, DARK, 2) + '</g>' + sleeve(i, 'M24-72Q48-66 60-88') + mitt(60, -90) + swing('fx-strum', -24, -72, sleeve(i, 'M0 0L14-10') + mitt(16, -11) + line('M10-6L58-30', CREAM, 3), 0) } };
  }
  function bandRole(p, i, n) {
    if (is(p, /drum|perc|cajon/i)) return drums(i);
    if (is(p, /key|piano|synth|organ/i)) return keys(i);
    if (is(p, /bass/i)) return guitar(i, 'BASS');
    if (is(p, /violin|viola|cello|string/i)) return strings(i);
    if (is(p, /electric|\bEG\b/i)) return guitar(i, is(p, /rhythm/i) ? 'EG2' : 'EG');
    if (is(p, /acoustic|\bAG\b/i)) return guitar(i, 'AG');
    if (is(p, /\bMD\b|music director/i)) return keys(i);
    return handheld(i, n % 2 === 0 || is(p, /leader/i));
  }

  function clipboard(i) { return sleeve(i, 'M-24-72Q-40-52-22-46') + '<g transform="translate(-16 -44) rotate(-10)">' + rect(-14, -20, 28, 36, WOOD, 3) + rect(-11, -15, 22, 28, '#fff', 1) + line('M-7-8H7M-7-2H7M-7 4H3', '#8d9099', 2) + '</g>' + mitt(-24, -40); }
  function desk(top, front) { return shape('M-58-50H58L64-32H-64Z', '#45454f') + (top || '') + rect(-64, -33, 128, 33, GREY, 3) + (front || ''); }
  function reach(i) { return swing('fx-play', -24, -70, sleeve(i, 'M0 0L-8 18') + mitt(-9, 20), 0) + swing('fx-play', 24, -70, sleeve(i, 'M0 0L8 18') + mitt(9, 20), -0.25); }
  function cameraOp(p, i) {
    var num = ((p.role || '') + ' ' + (p.position || '')).match(/cam\w*\s*(\d+)/i);
    return { w: 156, o: { headset: true, front: line('M66-66L42 0M66-66L90 0M66-66V0', '#55555c', 6) + sleeve(i, 'M22-72Q36-62 44-70') + mitt(45, -71) + '<g transform="translate(70 -88)">' + anim('fx-pan', m.camera(false) + (num ? '<text x="-7" y="6" text-anchor="middle" font-family="Inter Tight, Arial, sans-serif" font-weight="800" font-size="19" fill="#fff">' + num[1] + '</text>' : ''), (-i * 0.6).toFixed(1)) + '</g>' } };
  }
  function crewRole(p, i) {
    var o;
    if (is(p, /cam(era)?\s*\d|camera|handheld|jib|slider/i)) return cameraOp(p, i);
    if (is(p, /video director|technical director|\bTD\b|switch/i)) o = { back: rect(-66, -196, 132, 84, '#111', 6) + each(6, function (n) { return rect(-60 + (n % 3) * 41, -190 + Math.floor(n / 3) * 38, 37, 33, ['#7d3550', '#2f5f92', '#2c7a4c'][n % 3], 2) + anim('fx-take', '<rect x="' + (-60 + (n % 3) * 41) + '" y="' + (-190 + Math.floor(n / 3) * 38) + '" width="37" height="33" fill="none" stroke="' + PINK + '" stroke-width="4"/>', n * 1.2); }), front: desk(each(12, function (n) { return rect(-48 + (n % 6) * 16, -47 + Math.floor(n / 6) * 7, 12, 5, n === 2 ? '#ff453a' : n === 8 ? '#30d158' : '#8b8b96', 1); })) + reach(i), headset: true };
    else if (is(p, /audio|foh a|sound|monitor/i)) o = { front: desk(each(9, function (n) { return at(-48 + n * 12, -42, anim('fx-tfade', rect(-3.5, -4, 7, 8, n % 3 ? CREAM : PINK, 1.5), -n * 0.4)); }), each(10, function (n) { return at(-45 + n * 10, -6, anim('fx-meter', rect(-3, -20, 6, 20, n % 4 === 3 ? GOLD : '#30d158'), -n * 0.23)); })) + reach(i), headset: true };
    else if (is(p, /prop|pro ?presenter|lyric|graphic|slide/i)) o = { front: desk('', rect(-30, -30, 60, 27, '#111', 3) + '<text x="0" y="-12" text-anchor="middle" font-family="Inter Tight, Arial, sans-serif" font-weight="800" font-size="13" fill="#fff">' + (PLAIN ? 'NEXT' : 'JOY!') + '</text>') + rect(-24, -46, 48, 8, '#8b8b96', 2) + reach(i), headset: true };
    else if (is(p, /light/i)) o = { back: '<g class="fx-tbeam">' + shape('M-6-60L-86-230H-26Z', PINK, ' opacity=".35"') + shape('M6-60L26-230H86Z', BLUE, ' opacity=".35"') + '</g>', front: desk(each(10, function (n) { return dot(-45 + n * 10, -42, 3.6, [PINK, GOLD, BLUE, '#30d158'][n % 4]); }), each(4, function (n) { return anim('fx-glow', rect(-46 + n * 24, -24, 20, 14, [RED, GREEN, '#2f6fae', PINK][n], 2), -n * 0.4); })) + reach(i), headset: true };
    if (o) return { w: 146, o: o };
    if (is(p, /producer|director|stage manager|floor manager|manager/i)) return { w: 112, o: { headset: true, front: clipboard(i) + swing('fx-praise', 24, -72, sleeve(i, 'M0 0L32-22') + mitt(34, -24), -i * 0.5) } };
    if (PLAIN) return { w: 112, o: { headset: true, front: clipboard(i) + sleeve(i, 'M24-72L36-46') + mitt(37, -42) } };
    return { w: 112, o: { headset: true, front: sleeve(i, 'M-24-72Q-30-50-14-46M24-72Q30-50 14-46') + '<g transform="translate(-20 -66) scale(.5)">' + gift(0, 80, 60, PINK, '#fff') + '</g>' + mitt(-20, -22) + mitt(20, -22) } };
  }

  // A row of people on a platform, sized to fit the screen.
  function row(list, role, behind, flakes) {
    var x = 0, body = '';
    list.forEach(function (p, i) { var r = role(p, i, list.length); body += at(x + r.w / 2, -30, elf(p, i, r.o)); x += r.w + 6; });
    var scale = Math.min(PLAIN ? 0.105 : 0.088, 96 / (x + 20)); // vw per unit
    var W = 100 / scale, H = 290, pad = (W - x) / 2;
    return '<div class="fx-rise" style="left:0;width:100vw;height:' + (H * scale).toFixed(2) + 'vw"><svg viewBox="' + (-pad).toFixed(0) + ' -' + (H - 36) + ' ' + W.toFixed(0) + ' ' + H + '">' + DEFS + behind(x, pad) +
      '<rect x="' + (-pad).toFixed(0) + '" y="-32" width="' + W.toFixed(0) + '" height="70" fill="#232329"/><rect x="' + (-pad).toFixed(0) + '" y="-32" width="' + W.toFixed(0) + '" height="4" fill="' + (PLAIN ? '#db4b3e' : GOLD) + '"/>' + body + '</svg></div>' + (PLAIN ? '' : snow(flakes || 14));
  }
  function lights(x, pad) {
    var cols = [PINK, BLUE, GOLD, '#30d158', PINK, BLUE], n = 6;
    return each(n, function (i) { return at(-pad * 0.6 + (x + pad * 1.2) * (i / (n - 1)), -32, anim('fx-sweep2', shape('M-6 0L-64-230H64L6 0Z', cols[i], ' opacity=".22"'), -i * 0.8) + rect(-13, -12, 26, 14, BLACK, 4)); });
  }

  function worship(snap) {
    var all = orExtras(people(snap, ['stage']), ['Worship Leader', 'Frontline', 'Keys', 'Bass', 'Drums', 'Lead Electric Guitar']).slice(0, 14);
    var isBand = function (p) { return is(p, /drum|perc|cajon|key|piano|synth|organ|bass|violin|viola|cello|string|electric|\bEG\b|\bMD\b|music director/i) || (is(p, /acoustic/i) && !is(p, /leader|frontline|vocal/i)); };
    var lead = all.filter(function (p) { return !isBand(p) && is(p, /leader/i); }), sing = all.filter(function (p) { return !isBand(p) && !is(p, /leader/i); }), band = all.filter(isBand);
    // Band on both sides, singers in the middle, worship leader in the centre.
    var L = [], R = [], A = [], B = [];
    band.forEach(function (p, i) { (i % 2 ? R : L).push(p); });
    sing.forEach(function (p, i) { (i % 2 ? B : A).push(p); });
    var order = L.concat(A, lead, B, R);
    return row(order, bandRole, lights, 16);
  }
  function isBroadcast(p, g) { return g === 'broadcast' || is(p, /broadcast/i); }
  function broadcast(snap) { return row(orExtras(people(snap, ['broadcast', 'production'], isBroadcast), ['Cam 1', 'Cam 2', 'Video Director', 'Broadcast Producer', 'Broadcast Audio']).slice(0, 13), crewRole, function () { return ''; }); }
  function production(snap) { return row(orExtras(people(snap, ['production', 'service'], function (p, g) { return !isBroadcast(p, g); }), ['FOH Audio Engineer', 'ProPresenter Operator', 'Lighting Operator', 'Service Producer', 'Stage Manager']).slice(0, 13), crewRole, function () { return ''; }); }

  // Things that travel all the way across. w = width in vw.
  function travel(cls, w, vbW, vbY, vbH, body, bottom) {
    return '<div class="fx-far" style="left:' + (-w - 2) + 'vw;width:' + w.toFixed(1) + 'vw;height:' + (w * vbH / vbW).toFixed(2) + 'vw;bottom:' + (bottom || 0) + ';--far:' + (w + 104).toFixed(1) + 'vw"><div class="' + cls + '" style="height:100%"><svg viewBox="0 ' + vbY + ' ' + vbW + ' ' + vbH + '">' + DEFS + body + '</svg></div></div>';
  }
  function sleigh(snap) {
    var list = orExtras(people(snap, ['communicators']), ['Encounter Host', 'Bible Teacher', 'Online Host']).slice(0, 10), n = list.length;
    var S = n * 92 + 50, W = S + 420;
    var riders = list.map(function (p, i) {
      var f = is(p, /teach|speak|preach|pastor|message/i) ? sleeve(i, 'M-24-72Q-34-52-12-54M24-72Q34-52 12-54') + rect(-19, -72, 38, 26, DARK, 3) + rect(-2, -68, 4, 17, GOLD) + rect(-7, -64, 14, 4, GOLD) + mitt(-20, -56) + mitt(20, -56) : handheld(i, i % 2 === 0).o.front;
      return at(62 + i * 92, 18, elf(p, i, { front: f }).replace(label(p), ''));
    }).join('');
    var names = list.map(function (p, i) { return at(62 + i * 92, -18, label(p)); }).join('');
    var team = each(2, function (i) { return at(S + 70 + i * 165, -64 - i * 8, deer(GOLD)); });
    return travel('fx-bob', Math.min(88, W * 0.1), W, -210, 270, line('M' + (S + 20) + ' -20C' + (S + 100) + ' 10 ' + (S + 220) + ' 10 ' + (W - 60) + ' -30', GOLD, 4) + team + riders + shape('M4-40C0 10 20 28 60 28H' + (S - 30) + 'C' + (S + 14) + ' 28 ' + (S + 30) + ' 2 ' + (S + 22) + '-34Q' + (S - 10) + '-14 ' + (S - 40) + '-24H40Q22-24 4-40Z', RED) + line('M4-40C0 10 20 28 60 28H' + (S - 30) + 'C' + (S + 14) + ' 28 ' + (S + 30) + ' 2 ' + (S + 22) + '-34', GOLD, 6) + line('M60 28V44M' + (S - 40) + ' 28V44M24 46H' + (S - 4) + 'Q' + (S + 34) + ' 46 ' + (S + 30) + ' 26', GOLD, 7) + names, '24vh') + snow(18);
  }
  function parade(snap) {
    var list = shuffle(orExtras(people(snap, ['stage', 'communicators', 'broadcast', 'production', 'service', 'content']), ['', '', '', '', '', ''])).slice(0, 16);
    var props = [
      function (i) { return swing('fx-praise', 24, -72, sleeve(i, 'M0 0L24-34') + line('M26-20V-78Q26-96 40-96Q54-96 54-82', '#fff', 10) + line('M26-20V-78Q26-96 40-96Q54-96 54-82', RED, 10, ' stroke-dasharray="8 9" style="stroke-linecap:butt"') + mitt(25, -36), 0) + sleeve(i, 'M-24-72L-40-50') + mitt(-41, -48); },
      function (i) { return sleeve(i, 'M-24-72Q-30-50-16-46M24-72Q30-50 16-46') + '<g transform="translate(-22 -88) scale(.55)">' + gift(0, 80, 66, [PINK, BLUE, GOLD][i % 3], '#fff') + '</g>' + mitt(-22, -36) + mitt(22, -36); },
      function (i) { return swing('fx-praise', -24, -72, sleeve(i, 'M0 0L-24-36') + mitt(-25, -38), 0) + swing('fx-praise', 24, -72, sleeve(i, 'M0 0L24-36') + mitt(25, -38), -0.4); },
      function (i) { return sleeve(i, 'M-24-72L-40-52') + mitt(-41, -50) + swing('fx-ring', 24, -72, sleeve(i, 'M0 0L20-14') + '<g transform="translate(22 -28)">' + shape('M-9-6H9L16 18H-16Z', GOLD) + dot(0, 20, 4, DARK) + '</g>' + mitt(22, -20), 0); },
    ];
    var W = list.length * 112 + 20;
    return travel('', W * 0.092, W, -216, 254, list.map(function (p, i) { return at(66 + i * 112, 0, elf(p, i, { walk: true, move: 'fx-hop', front: props[i % 4](i) })); }).join('')) + snow(16);
  }
  function sled(snap) {
    var list = shuffle(orExtras(people(snap, ['stage', 'communicators', 'broadcast', 'production', 'service', 'content']), ['', '', '', ''])).slice(0, 6), n = list.length, S = n * 84 + 40, W = S + 90;
    var riders = list.map(function (p, i) { return at(60 + i * 84, 14, elf(p, i, { front: swing('fx-praise', -24, -72, sleeve(i, 'M0 0L-18-40') + mitt(-19, -43), -i * 0.2) + swing('fx-praise', 24, -72, sleeve(i, 'M0 0L18-40') + mitt(19, -43), -i * 0.3) }).replace(label(p), '')); }).join('');
    var spray = each(10, function (i) { return anim('fx-puff', dot(20 + (i % 3) * 14, 26 - (i % 4) * 5, 7 + (i % 3) * 3, '#fff'), i * 0.2); });
    return travel('fx-slide', W * 0.115, W, -210, 250, riders + shape('M6-22H' + (S + 10) + 'Q' + (S + 60) + '-22 ' + (S + 52) + '-62Q' + (S + 44) + '-78 ' + (S + 30) + '-66Q' + (S + 40) + '-44 ' + (S + 6) + '-42H6Z', WOOD) + rect(6, -20, S, 30, WOOD, 4) + line('M14-4H' + S, DARK, 3) + line('M20 18H' + (S + 20) + 'Q' + (S + 60) + ' 16 ' + (S + 66) + '-10', '#c9ccd3', 7) + list.map(function (p, i) { return at(60 + i * 84, -24, label(p)); }).join('') + spray) + snow(34);
  }

  // ---- more scenes with whoever is serving (a random mix each time) ----
  var ALL = ['stage', 'communicators', 'broadcast', 'production', 'service', 'content'];
  function mix(snap, n) { return shuffle(orExtras(people(snap, ALL), ['', '', '', '', '', ''])).slice(0, n); }
  function bare(p, i, o) { return elf(p, i, o).replace(label(p), ''); }
  // A drawing w units wide, resting on the bottom of the screen: up units above its floor, down below.
  function panel(w, up, down, max, body, flakes) {
    var scale = Math.min(max, 96 / w), W = 100 / scale, pad = (W - w) / 2;
    return '<div class="fx-rise" style="left:0;width:100vw;height:' + ((up + down) * scale).toFixed(2) + 'vw"><svg viewBox="' + (-pad).toFixed(0) + ' ' + -up + ' ' + W.toFixed(0) + ' ' + (up + down) + '">' + DEFS + (typeof body === 'function' ? body(pad, W) : body) + '</svg></div>' + snow(flakes == null ? 14 : flakes);
  }
  function floor(pad, W, c, h) { return '<rect x="' + (-pad).toFixed(0) + '" y="-2" width="' + W.toFixed(0) + '" height="' + (h || 60) + '" fill="' + c + '"/>'; }
  function armsUp(i, spread) { var x = spread || 20; return swing('fx-praise', -24, -72, sleeve(i, 'M0 0L-' + x + '-38') + mitt(-x - 1, -41), -i * 0.2) + swing('fx-praise', 24, -72, sleeve(i, 'M0 0L' + x + '-38') + mitt(x + 1, -41), -i * 0.33); }
  function noteArt(x, y, late, c) { return at(x, y, anim('fx-note', '<ellipse rx="10" ry="7.5" fill="' + c + '" transform="rotate(-18)"/>' + line('M9-3V-40', c, 4) + shape('M7-42Q12-28 26-24Q24-14 20-10Q22-22 7-28Z', c), late)); }

  function choir(snap) {
    var list = mix(snap, 16), back = Math.floor(list.length / 2), front = list.length - back;
    var one = function (p, i) { return elf(p, i, { front: sleeve(i, 'M-24-72Q-34-54-16-50M24-72Q34-54 16-50') + shape('M-22-66L0-58L22-66V-42L0-34L-22-42Z', i % 2 ? RED : GREEN) + line('M0-58V-36', '#fff', 2.5) + mitt(-22, -50) + mitt(22, -50) }); };
    var w = front * 112;
    return panel(w, 420, 40, 0.07, function (pad, W) {
      return rect(-20, -140, w + 40, 140, '#5a2230', 4) + rect(-20, -140, w + 40, 5, GOLD) + list.slice(0, back).map(function (p, i) { return at((w - back * 112) / 2 + 56 + i * 112, -140, one(p, i).replace(label(p), '') + at(0, -236, label(p))); }).join('') +
        floor(pad, W, '#3b1720') + rect(-pad, -2, W, 5, GOLD) + list.slice(back).map(function (p, i) { return at(56 + i * 112, 0, one(p, i + 1)); }).join('') +
        each(6, function (i) { return noteArt(w * (0.08 + i * 0.165), -372 + (i % 2) * 14, (i * 0.6).toFixed(1), [PINK, GOLD, BLUE][i % 3]); });
    }, 10);
  }
  function workshop(snap) {
    var list = mix(snap, 9), w = list.length * 134;
    var tools = [
      function (i) { return swing('fx-stick', 24, -72, sleeve(i, 'M0 0L22-16') + line('M23-18L36-44', WOOD, 5) + '<g transform="translate(36 -46) rotate(25)">' + rect(-14, -7, 28, 13, '#8d9099', 3) + '</g>' + mitt(23, -17), 0) + sleeve(i, 'M-24-72L-34-54') + mitt(-35, -52); },
      function (i) { return swing('fx-play', 24, -72, sleeve(i, 'M0 0L22 2') + line('M22 2L44-14', WOOD, 5) + line('M42-13L50-19', PINK, 9) + mitt(23, 1), 0) + sleeve(i, 'M-24-72L-34-54') + mitt(-35, -52); },
      function (i) { return swing('fx-play', -24, -72, sleeve(i, 'M0 0L-10 16') + mitt(-11, 18), 0) + swing('fx-play', 24, -72, sleeve(i, 'M0 0L10 16') + mitt(11, 18), -0.25); },
    ];
    var toys = [
      '<g transform="translate(-26 -76) scale(.62)">' + gift(0, 84, 66, PINK, '#fff') + '</g>',
      dot(0, -20, 20, RED) + line('M-19-22Q0-10 19-22', '#fff', 6) + dot(-7, -28, 4, '#fff'),
      rect(-24, -28, 48, 18, GREEN, 4) + rect(-2, -42, 22, 16, GREEN, 3) + rect(3, -38, 12, 9, '#cfe6f5', 1) + dot(-13, -8, 8, BLACK) + dot(13, -8, 8, BLACK),
      dot(0, -17, 16, '#b8713a') + dot(0, -38, 12, '#b8713a') + dot(-10, -48, 5, '#b8713a') + dot(10, -48, 5, '#b8713a') + dot(-4, -40, 2, '#1c120a') + dot(4, -40, 2, '#1c120a') + dot(0, -35, 3, '#1c120a') + shape('M0-27l-9-5v10zM0-27l9-5v10z', RED),
    ];
    return panel(w, 236, 78, 0.082, function (pad, W) {
      var n = Math.ceil(W / 134) + 3;
      return list.map(function (p, i) { return at(67 + i * 134, 0, bare(p, i, { front: tools[i % 3](i) })); }).join('') + rect(-pad, -46, W, 12, '#55555c') + '<g class="fx-belt">' + each(n + 4, function (i) { return at(-pad - 268 + i * 134, -46, toys[i % 4]); }) + '</g>' + rect(-pad, -34, W, 112, '#7a2a24') + rect(-pad, -34, W, 7, '#c9ccd3') +
        each(n * 2, function (i) { return at(-pad + i * 67, -10, anim('fx-wheel', dot(0, 0, 11, '#c9ccd3') + line('M0-8V8M-8 0H8', '#55555c', 3))); }) + list.map(function (p, i) { return at(67 + i * 134, 14, label(p)); }).join('');
    }, 10);
  }
  function snowballFight(snap) {
    var list = mix(snap, 8), half = Math.ceil(list.length / 2), gap = 300, w = list.length * 116 + gap;
    var x = function (i) { return i < half ? 58 + i * 116 : gap + 58 + i * 116; };
    var fort = function (a, b) { return each(Math.ceil((b - a) / 46), function (i) { return rect(a + i * 46, -24, 43, 24, i % 2 ? '#dfe9f3' : '#f4f8fc', 7); }) + each(Math.ceil((b - a) / 46) - 1, function (i) { return rect(a + 23 + i * 46, -46, 43, 24, i % 2 ? '#f4f8fc' : '#dfe9f3', 7); }); };
    var thrower = function (p, i) {
      var dir = i < half ? 1 : -1;
      return bare(p, i, { front: '<g transform="scale(' + dir + ' 1)">' + swing('fx-throw', 24, -74, sleeve(i, 'M0 0L18-32') + mitt(19, -35) + dot(21, -46, 9, '#fff'), (-i * 0.37).toFixed(2)) + sleeve(i, 'M-24-72L-38-54') + mitt(-39, -52) + '</g>' });
    };
    // Balls arc over the gap and burst on the other side's fort.
    var balls = each(20, function (i) { var left = i % 2 === 0, from = left ? 116 + (i % 4) * 58 : w - 116 - (i % 4) * 58, to = left ? w / 2 + gap / 2 + 24 + (i % 3) * 70 : w / 2 - gap / 2 - 24 - (i % 3) * 70, late = (2 + i * 0.98).toFixed(2); return at(from, -112, '<g class="fx-lobx" style="--dx:' + (to - from).toFixed(0) + 'px;animation-delay:' + late + 's"><g class="fx-loby" style="animation-delay:' + late + 's">' + dot(0, 0, 12, '#fff') + '</g></g>') + at(to, -44, anim('fx-poofs', each(9, function (n) { var a = n / 9 * Math.PI * 2; return dot((Math.cos(a) * 24).toFixed(0), (Math.sin(a) * 16).toFixed(0), 6, '#fff'); }), (+late + 1.05).toFixed(2))); });
    return panel(w, 300, 46, 0.08, function (pad, W) { return list.map(function (p, i) { return at(x(i), -14, thrower(p, i)); }).join('') + fort(0, half * 116) + fort(half * 116 + gap, w) + '<rect x="' + (-pad) + '" y="-4" width="' + W + '" height="60" fill="#f4f8fc"/>' + list.map(function (p, i) { return at(x(i), 2, label(p)); }).join('') + balls; }, 30);
  }
  function skate(snap) {
    var list = mix(snap, 7), W = list.length * 150 + 40;
    return travel('', W * 0.088, W, -222, 262, '<ellipse cx="' + W / 2 + '" cy="6" rx="' + W / 2 + '" ry="9" fill="#bfe3ff" opacity=".55"/>' + list.map(function (p, i) {
      var c = [PINK, GOLD, BLUE, RED][i % 4];
      return at(85 + i * 150, -6 - (i % 2) * 5, elf(p, i, { move: 'fx-glide', back: line('M-14-82Q-48-86-70-70', c, 11), front: line('M-18 6H8M4 6H30', '#dfe9f3', 5) + line('M-20-80Q0-70 20-80', c, 11) + (i % 3 === 2 ? armsUp(i) : swing('fx-praise', -24, -72, sleeve(i, 'M0 0L-36-6') + mitt(-38, -7), -i * 0.3) + swing('fx-praise', 24, -72, sleeve(i, 'M0 0L36-6') + mitt(38, -7), -i * 0.2)) }));
    }).join('')) + snow(22);
  }
  function trainRide(snap) {
    var list = mix(snap, 8), cars = Math.ceil(list.length / 2), C = 226, S = cars * C, W = S + 300;
    var wheel = function (x, r) { return at(x, 14 - r, anim('fx-wheel', dot(0, 0, r, BLACK) + '<circle r="' + (r - 3) + '" fill="none" stroke="' + CREAM + '" stroke-width="4"/>' + line('M0-' + (r - 5) + 'V' + (r - 5) + 'M-' + (r - 5) + ' 0H' + (r - 5), CREAM, 3.5))); };
    var body = each(cars, function (n) {
      var x = n * C + 10, pair = list.slice(n * 2, n * 2 + 2);
      return line('M' + (x + 196) + ' -18H' + (x + 232), CREAM, 7) + pair.map(function (p, i) { return at(x + 54 + i * 96, -30, bare(p, n * 2 + i, { front: armsUp(n * 2 + i, 12) })); }).join('') + rect(x, -88, 204, 84, [GREEN, RED, '#2f6fae', PINK][n % 4], 9) + rect(x, -88, 204, 9, '#fff', 4) + pair.map(function (p, i) { return at(x + 54 + i * 96, -78, label(p)); }).join('') + wheel(x + 44, 21) + wheel(x + 160, 21);
    });
    var E = S + 16;
    body += each(5, function (i) { return anim('fx-puff', dot(E + 200, -168, 17, '#fff'), i * 0.45); }) + rect(E, -148, 104, 140, RED, 8) + rect(E + 20, -128, 64, 50, '#ffe9b0', 6) + rect(E - 10, -160, 124, 16, '#fff', 7) + rect(E + 96, -94, 146, 84, GREEN, 20) + shape('M' + (E + 188) + '-92V-132H' + (E + 180) + 'V-150H' + (E + 222) + 'V-132H' + (E + 214) + 'V-92Z', INK) + dot(E + 244, -62, 12, '#ffe9b0') + shape('M' + (E + 240) + '-22h20l24 36h-46z', CREAM) + dot(E + 206, -48, 20, '#27a05b') + dot(E + 206, -48, 10, RED) + wheel(E + 46, 32) + wheel(E + 134, 23) + wheel(E + 200, 23);
    return travel('', Math.min(120, W * 0.092), W, -240, 258, body) + snow(16);
  }
  function trimming(snap) {
    var list = mix(snap, 7), top = list.length > 4 ? list.pop() : null, half = Math.ceil(list.length / 2), T = 290, w = list.length * 116 + T, cx = half * 116 + T / 2;
    var cols = [PINK, GOLD, BLUE, RED, '#fff'];
    var tree = rect(-16, -34, 32, 34, '#7a4a2b') + shape('M0-316L52-226H32L78-148H54L100-76H72L118-30H-118L-72-76H-100L-54-148H-78L-32-226H-52Z', GREEN) + line('M-38-208Q8-184 42-222M-62-130Q6-96 66-142M-86-56Q4-22 92-68', GOLD, 5, ' stroke-dasharray="1 10"') +
      [[0, -240], [-26, -186], [24, -176], [-48, -116], [2, -128], [50, -108], [-74, -48], [-26, -60], [26, -44], [76, -52]].map(function (b, i) { return at(b[0], b[1], anim('fx-in', dot(0, 0, 11, cols[i % 5]) + dot(-3, -4, 3, '#fff'), (1.8 + i * 0.75).toFixed(2))); }).join('');
    var star = shape('M0-24L6-8L24-7L10 4L15 21L0 12L-15 21L-10 4L-24-7L-6-8Z', GOLD);
    return panel(w, 380, 44, 0.074, function (pad, W) {
      return floor(pad, W, '#2a2a31') + at(cx, 0, tree) + (top ? at(cx + 84, 0, line('M-34 0L-20-206M34 0L20-206M-31-40H31M-28-84H28M-25-128H25M-22-172H22', '#d9a441', 8)) + at(cx + 84, -178, bare(top, 5, { front: swing('fx-praise', -24, -72, sleeve(5, 'M0 0L-42-54') + mitt(-44, -56), 0) + sleeve(5, 'M24-72L36-54') + mitt(37, -52) })) + at(cx + 84, -178, label(top)) : '') + at(cx, -330, anim('fx-glow', '<circle r="42" fill="' + GOLD + '" opacity=".3"/>')) + at(cx, -330, star) +
        list.map(function (p, i) { var L = i < half, s = L ? 1 : -1; return at(L ? 58 + i * 116 : T + 58 + i * 116, 0, elf(p, i, { front: '<g transform="scale(' + s + ' 1)">' + swing('fx-praise', 24, -72, sleeve(i, 'M0 0L28-26') + mitt(30, -28) + line('M30-20V-12', GOLD, 2.5) + dot(30, 0, 11, cols[i % 5]) + dot(27, -4, 3, '#fff'), -i * 0.4) + sleeve(i, 'M-24-72L-36-52') + mitt(-37, -50) + '</g>' })); }).join('');
    }, 12);
  }
  function stockings(snap) {
    var list = mix(snap, 9), w = list.length * 124, cols = [RED, GREEN, PINK, '#2f6fae'];
    return panel(w, 306, 20, 0.082, function (pad, W) {
      return rect(-pad, -176, W, 26, WOOD, 3) + rect(-pad, -153, W, 6, DARK) + each(Math.ceil(W / 26), function (i) { return dot(-pad + i * 26, -178 + (i % 2) * 6, 15, i % 2 ? GREEN : '#27a05b'); }) + each(Math.ceil(W / 78), function (i) { return at(-pad + 13 + i * 78, -174, anim('fx-glow', dot(0, 0, 6, [GOLD, RED, BLUE][i % 3]), -i * 0.3)); }) +
        list.map(function (p, i) {
          var c = cols[i % 4];
          return at(58 + i * 124, 0, anim('fx-sway', '<g class="fx-peekup" style="animation-delay:' + (0.9 + i * 0.35).toFixed(2) + 's">' + at(0, -180, head(p, cols[(i + 1) % 4])) + '</g>' + shape('M-36-130H36V-58Q74-52 72-20Q68 8 28 6Q-36 6-36-44Z', c) + shape('M72-20Q68 8 28 6Q40-24 72-20Z', '#fff') + rect(-42, -142, 84, 26, '#fff', 9) + mitt(-24, -142) + mitt(24, -142), (-i * 0.4).toFixed(1)) + at(0, -108, label(p)));
        }).join('');
    }, 12);
  }
  function globes(snap) {
    var list = mix(snap, 7), w = list.length * 196;
    return panel(w, 196, 14, 0.072, list.map(function (p, i) {
      var flakes = each(12, function (n) { return anim('fx-globe', dot(-56 + (n * 37) % 112, -130 + (n * 23) % 40, 3 + (n % 3), '#fff'), (-n * 0.31).toFixed(2)); });
      return at(98 + i * 196, 0, anim('fx-shake', '<circle cy="-104" r="82" fill="#1c3557"/><clipPath id="fxG' + i + '"><circle cy="-104" r="80"/></clipPath><g clip-path="url(#fxG' + i + ')"><ellipse cy="-22" rx="96" ry="26" fill="#fff"/>' + shape('M-52-34l-20-44h12l-14-30h44l-14 30h12z', GREEN) + shape('M56-34l-16-36h10l-12-24h36l-12 24h10z', '#176b3a') + '<g transform="translate(4 -38) scale(.62)">' + bare(p, i, { front: armsUp(i) }) + '</g>' + flakes + '</g><circle cy="-104" r="81" fill="none" stroke="#cfe6f5" stroke-width="4"/>' + line('M-58-138Q-48-166-22-174', '#fff', 7, ' opacity=".6"') + shape('M-62-36H62L76 6H-76Z', [RED, GREEN, '#2f6fae', PINK][i % 4]) + rect(-80, 0, 160, 10, GOLD, 4) + at(0, -34, label(p)), (i * 0.35).toFixed(2)));
    }).join(''), 12);
  }
  function popUp(snap) {
    var list = shuffle(mix(snap, 8)), w = list.length * 146, cols = [[RED, GOLD], [GREEN, '#fff'], [PINK, '#fff'], ['#2f6fae', GOLD]];
    return panel(w, 296, 30, 0.082, function (pad, W) {
      return floor(pad, W, '#2a2a31') + list.map(function (p, i) {
        var c = cols[i % 4], t = 1.4 + ((i * 5) % 8) * 0.7;
        return at(73 + i * 146, 0, at(0, -50, anim('fx-popup', bare(p, i + 1, { front: armsUp(i + 1) }), t.toFixed(2))) + at(0, -96, anim('fx-poofs', each(12, function (n) { var a = n / 12 * Math.PI * 2; return dot((Math.cos(a) * 62).toFixed(0), (Math.sin(a) * 46).toFixed(0), 5, [GOLD, PINK, BLUE, '#fff'][n % 4]); }), t.toFixed(2))) + rect(-54, -88, 108, 88, c[0], 4) + rect(-8, -88, 16, 88, c[1]) + at(-60, -88, anim('fx-lidoff', rect(0, -18, 120, 20, c[0], 4) + rect(0, -18, 120, 20, 'rgba(0,0,0,.15)', 4) + rect(52, -18, 16, 20, c[1]) + line('M60-18c-26-26-34 0 0 0c34 0 26-26 0 0', c[1], 6), t.toFixed(2))) + at(0, -46, anim('fx-swap', label(p), (t + 0.3).toFixed(2))));
      }).join('');
    }, 12);
  }
  function dance(snap) {
    var list = mix(snap, 11), w = list.length * 122, cols = [PINK, BLUE, GOLD, '#30d158', RED];
    var moves = [function (i) { return armsUp(i, 26); }, function (i) { return swing('fx-praise', 24, -72, sleeve(i, 'M0 0L34-30') + mitt(36, -32), 0) + sleeve(i, 'M-24-72Q-46-58-28-46') + mitt(-27, -45); }, function (i) { return swing('fx-play', -24, -72, sleeve(i, 'M0 0L-30 6') + mitt(-32, 6), 0) + swing('fx-play', 24, -72, sleeve(i, 'M0 0L30-14') + mitt(32, -15), -0.25); }];
    return panel(w, 330, 40, 0.08, function (pad, W) {
      return each(6, function (i) { return at(w / 2, -300, '<g transform="rotate(' + (-62 + i * 25) + ')">' + anim('fx-sweep2', shape('M0 0L-34 340H34Z', cols[i % 5], ' opacity=".2"'), -i * 0.5) + '</g>'); }) + line('M' + w / 2 + ' -330V-318', '#8d9099', 3) + dot(w / 2, -296, 26, '#c9ccd3') + each(12, function (i) { return at(w / 2 - 16 + (i % 4) * 11, -310 + Math.floor(i / 4) * 13, anim('fx-glow', rect(-4, -4, 8, 8, i % 2 ? '#fff' : cols[i % 5], 1), -i * 0.27)); }) +
        each(Math.ceil(W / 61), function (i) { return anim('fx-glow', rect(-pad + i * 61, -2, 59, 44, cols[(i * 3) % 5], 3), (-i * 0.37).toFixed(2)); }) + list.map(function (p, i) { return at(61 + i * 122, 0, elf(p, i, { move: 'fx-dance', front: moves[i % 3](i) })); }).join('') + each(6, function (i) { return noteArt(w * (0.06 + i * 0.17), -232, (i * 0.55).toFixed(1), cols[i % 5]); });
    }, 8);
  }

  function show(body, from, to) { var b = to == null ? body : anim('fx-out', body, to); return from ? anim('fx-swap', b, from) : b; }
  function text(x, y, size, c, s, more) { return '<text x="' + x + '" y="' + y + '" font-family="Inter Tight, Arial, sans-serif" font-weight="800" font-size="' + size + '" fill="' + c + '"' + (more || ' text-anchor="middle"') + '>' + esc(s) + '</text>'; }
  function confetti(n, w, h, from) { var cols = [PINK, GOLD, BLUE, '#30d158', '#fff', RED]; return each(n, function (i) { return at((random() * w).toFixed(0), -h, anim('fx-confetti', rect(-5, -3, 10, 6, cols[i % 6], 1), (from + random() * 6).toFixed(2))); }); }

  function santaList(snap) {
    var list = shuffle(orExtras(people(snap, ALL), ['', '', '', '', '', ''])), cols = list.length > 20 ? 3 : 2, rows = Math.ceil(list.length / cols), CW = 206, W = cols * CW + 60, H = rows * 33 + 110;
    var santa = shape('M-62 0C-70-76-44-112 0-114C44-112 70-76 62 0Z', RED) + line('M-60-34H60', BLACK, 13) + rect(-12, -43, 24, 18, GOLD, 3) + dot(0, -142, 32, SKIN) + shape('M-34-144C-42-80-16-66 0-66C16-66 42-80 34-144C24-122-24-122-34-144Z', '#fff') + line('M-15-128Q0-138 15-128', '#fff', 10) + dot(0, -136, 7, '#e59a86') + dot(-11, -148, 3.5, '#1c120a') + dot(11, -148, 3.5, '#1c120a') + shape('M-32-158C-28-206 34-214 50-166Q28-180 32-158Z', RED) + dot(52, -162, 10, '#fff') + line('M-32-158H32', '#fff', 14) + line('M46-92Q72-74 52-54', RED, 20) + dot(50, -52, 11, '#fff') + '<g transform="translate(-50 -88)">' + anim('fx-play', line('M0 0Q-30 6-46-14', RED, 20) + dot(-48, -16, 11, '#fff') + line('M-52-18L-76-52', '#fff', 5) + shape('M-76-52L-94-92Q-66-84-70-52Z', '#fff'), 0) + '</g>';
    return panel(W + 170, H + 40, 14, 0.066, '<g class="fx-unroll">' + rect(0, -H, W, H, '#f4e8cf') + rect(10, -H, W - 20, H, '#fbf3e0') + text(W / 2, -H + 58, 40, RED, 'Santa’s Nice List') + list.map(function (p, i) {
      var x = 34 + Math.floor(i / rows) * CW, y = -H + 98 + (i % rows) * 33;
      return at(x, y, line('M0-8H16V8H0Z', DARK, 2.5) + anim('fx-in', line('M2-2L8 6L22-14', GREEN, 5), (2.6 + i * 0.42).toFixed(2)) + '<g transform="translate(40 0) scale(.38)">' + face(p) + '</g>' + text(58, 5, 15, '#33241a', p.name || 'Elf', ' text-anchor="start"'));
    }).join('') + '</g>' + rect(-14, -H - 14, W + 28, 24, DARK, 12) + rect(-14, -10, W + 28, 22, DARK, 11) + at(W + 88, 0, santa), 12);
  }

  function hand(kind, c) {
    var L = '#b9794f';
    var base = line('M-46 0H-14', c, 22) + rect(-24, -14, 10, 28, '#fff', 4);
    if (kind === 'rock') return base + rect(-14, -17, 38, 34, SKIN, 13) + line('M0-8H20M0 1H21M2 10H19', L, 2);
    if (kind === 'paper') return base + rect(-14, -16, 28, 32, SKIN, 9) + line('M8-12H42M10-4H48M10 4H47M8 12H40', SKIN, 8) + line('M-4-14L10-28', SKIN, 9);
    return base + rect(-14, -15, 30, 30, SKIN, 11) + line('M10-6L46-19M10 2L47 12', SKIN, 9) + line('M4 9H14', L, 2);
  }
  function rps(snap) {
    var list = mix(snap, 4), kinds = ['rock', 'paper', 'scissors'];
    while (list.length < 4) list.push({ name: '', role: '' });
    var round = function (a, b, t, n) {
      var k = Math.floor(random() * 3), win = kinds[k], lose = kinds[(k + 2) % 3], leftWins = n === 0; // paper beats rock, scissors beat paper, rock beats scissors
      var side = function (p, i, flip, wins) {
        var c = OUTFITS[i][0], s = flip ? -1 : 1;
        return at(flip ? 520 : 100, 0, '<g transform="scale(1.45)">' + elf(p, i, { front: line('M' + 24 * s + '-72Q' + 40 * s + '-60 ' + 52 * s + '-60', c, 12) + (wins ? show(armsWin(-s, c), t + 5.4) : '') }) + '</g>') +
          at(flip ? 408 : 212, -88, '<g transform="scale(' + s * 1.25 + ' 1.25)">' + show('<g class="fx-shoot">' + hand('rock', c) + '</g>', t + 1.2, t + 4.6) + show(hand(wins ? win : lose, c), t + 4.6) + '</g>') +
          (wins ? at(flip ? 545 : 75, -334, anim('fx-in', dot(0, 0, 25, '#d79a55') + dot(-9, -8, 4, '#4a2814') + dot(8, -4, 4, '#4a2814') + dot(-3, 9, 4, '#4a2814') + dot(12, 10, 3, '#4a2814'), (t + 5.8).toFixed(1))) : '');
      };
      return side(a, n, false, leftWins) + side(b, n + 2, true, !leftWins) + ['ROCK', 'PAPER', 'SCISSORS', 'SHOOT!'].map(function (w, q) { return show(text(310, -334, 34, q === 3 ? PINK : '#fff', w), t + 1.2 + q * 0.85, t + (q === 3 ? 5.4 : 2.05 + q * 0.85)); }).join('') + show(text(310, -334, 30, GOLD, 'Winner gets the cookie!'), t + 5.4);
    };
    return panel(620, 376, 66, 0.07, function (pad, W) { return '<rect x="130" y="-368" width="360" height="50" rx="12" fill="rgba(14,14,15,.8)"/>' + floor(pad, W, '#2a2a31', 70) + show(round(list[0], list[1], 0, 0), 0, 11.6) + show(round(list[2], list[3], 11.6, 1), 11.6); }, 10);
  }
  function armsWin(s, c) { return line('M' + 24 * s + '-72L' + 44 * s + '-108', c, 12) + mitt(45 * s, -111); }

  function gingerTeam(snap) {
    var list = mix(snap, 12), n = Math.ceil(list.length / 2), B = '#b8713a', cols = [PINK, GREEN, RED, BLUE, GOLD], W = n * 128 + 60;
    return panel(W, 372, 20, 0.074, rect(0, -356, W, 356, '#aeb4bd', 18) + rect(12, -344, W - 24, 332, '#8b929c', 12) + rect(-26, -210, 30, 70, '#aeb4bd', 10) + rect(W - 4, -210, 30, 70, '#aeb4bd', 10) + list.map(function (p, i) {
      var c = cols[i % 5];
      return at(94 + (i % n) * 128, i < n ? -196 : -34, anim('fx-in', '<g class="fx-bop" style="animation-delay:-' + (i * 0.3).toFixed(1) + 's">' + line('M0-62L-40-76M0-62L40-76', B, 25) + line('M-12-28L-20-6M12-28L20-6', B, 25) + rect(-24, -78, 48, 60, B, 19) + '<ellipse cy="-102" rx="38" ry="40" fill="' + B + '"/><g transform="translate(0 -101) scale(.92)">' + face(p) + '</g>' + line('M-30-128Q-24-138-16-131Q-8-142 0-133Q8-142 16-131Q24-138 30-128', '#fff', 5) + line('M-49-84l8 13M49-84l-8 13M-31-8l13 5M31-8l-13 5', '#fff', 4) + shape('M0-60l-12-7v14zM0-60l12-7v14z', c) + '</g>' + at(0, -46, label(p)), (0.9 + i * 0.35).toFixed(2)));
    }).join(''), 10);
  }

  function nutcrackers(snap) {
    var list = mix(snap, 12), W = list.length * 118 + 30, coats = [RED, '#2f6fae', GREEN];
    return travel('', W * 0.09, W, -236, 274, list.map(function (p, i) {
      var c = coats[i % 3];
      var l = function (x, late) { return at(x, -52, '<g class="fx-leg' + (late ? ' late' : '') + '">' + rect(-9, 0, 18, 32, '#fff') + rect(-10, 24, 24, 26, BLACK, 4) + '</g>'); };
      return at(72 + i * 118, 0, anim('fx-hop', l(-12, true) + l(12) + rect(-28, -112, 56, 66, c, 8) + line('M-24-108L24-54M24-108L-24-54', '#fff', 6) + rect(-28, -62, 56, 9, BLACK) + rect(-7, -64, 14, 13, GOLD, 2) + line('M-28-104L-42-66', c, 13) + mitt(-43, -62) + line('M28-104L42-74', c, 13) + line('M43-34V-128Q43-144 55-144Q67-144 67-132', '#fff', 8) + line('M43-34V-128Q43-144 55-144Q67-144 67-132', RED, 8, ' stroke-dasharray="7 8" style="stroke-linecap:butt"') + mitt(43, -72) + rect(-42, -116, 22, 11, GOLD, 5) + rect(20, -116, 22, 11, GOLD, 5) +
        at(0, -146, face(p) + rect(-31, -80, 62, 56, BLACK, 13) + line('M-31-26H31', GOLD, 7) + shape('M0-62L4-52L15-51L7-44L9-33L0-39L-9-33L-7-44L-15-51L-4-52Z', GOLD) + dot(0, -84, 9, RED)), i % 2 ? 0 : -0.55) + label(p));
    }).join('')) + snow(18);
  }

  function deerTeam(snap) {
    var list = mix(snap, 7), D = 172, S = 300, W = S + list.length * D + 30, c = '#a8703f', d = '#87552d', hoof = '#3a2616';
    var leg = function (x, col, late) { return at(x, -40, '<g class="fx-leg' + (late ? ' late' : '') + '">' + line('M0 0V34', col, 8) + line('M0 32v4', hoof, 9) + '</g>'); };
    return travel('fx-bob', Math.min(120, W * 0.088), W, -190, 236, line('M' + (S - 40) + '-54H' + (W - 70), GOLD, 4) + list.map(function (p, i) {
      return at(S + 70 + i * D, 0, anim('fx-hop', leg(-32, d, 1) + leg(24, d, 0) + '<ellipse cx="-50" cy="-66" rx="9" ry="6" fill="#fff"/><ellipse cy="-54" rx="50" ry="23" fill="' + c + '"/><ellipse cy="-40" rx="32" ry="8" fill="#d9b48a"/>' + shape('M22-60L36-104L66-96L46-44Z', c) + leg(-42, c, 0) + leg(34, c, 1) + line('M30-72L56-62', RED, 9) + dot(44, -58, 6, GOLD) + at(54, -118, line('M-16-28C-20-46-34-50-34-66M-24-46L-42-44M16-28C20-46 34-50 34-66M24-46L42-44', '#ecd6ad', 6) + '<ellipse cx="-36" cy="-14" rx="15" ry="7" fill="' + d + '" transform="rotate(20 -36 -14)"/><ellipse cx="36" cy="-14" rx="15" ry="7" fill="' + d + '" transform="rotate(-20 36 -14)"/><ellipse rx="33" ry="39" fill="' + c + '"/>' + face(p)), (-i * 0.19).toFixed(2)) + at(-6, -6, label(p)));
    }).join('') + '<g transform="translate(20 0)">' + '<g transform="translate(36 -186) scale(1)">' + gift(0, 60, 54, PINK, '#fff') + gift(66, 66, 70, BLUE, '#fff') + gift(136, 52, 46, GOLD, RED) + '</g>' + shape('M0-84C-4-24 24-10 66-10H196C234-10 246-34 240-70Q216-54 190-60H44Q18-60 0-84Z', RED) + line('M0-84C-4-24 24-10 66-10H196C234-10 246-34 240-70M60-10V10M190-10V10M20 12H224Q250 10 244-12', GOLD, 7) + '</g>', '20vh') + snow(20);
  }

  function calendar(snap) {
    var list = mix(snap, 12), n = Math.ceil(list.length / 2), W = n * 122 + 40, cols = [RED, GREEN, '#8a2620', '#176b3a'], days = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]).slice(0, list.length);
    days[list.length - 1] = 24;
    var order = shuffle(list.map(function (p, i) { return i; }));
    return panel(W, 402, 6, 0.074, shape('M-14-300L' + W / 2 + '-394L' + (W + 14) + '-300Z', '#fff') + shape('M10-300L' + W / 2 + '-380L' + (W - 10) + '-300Z', '#7a2a24') + text(W / 2, -316, 26, GOLD, 'DECEMBER') + rect(0, -302, W, 302, '#7a2a24', 6) + list.map(function (p, i) {
      var x = 24 + (i % n) * 122, y = i < n ? -290 : -146, t = (2 + order[i] * 1.35).toFixed(2);
      return at(x, y, rect(0, 0, 114, 134, '#1b1210', 4) + '<g transform="translate(57 56)">' + anim('fx-in', '<circle r="50" fill="' + GOLD + '" opacity=".25"/>' + head(p, cols[(i + 1) % 2]), t) + '</g>' + at(57, 94, label(p)) + '<g class="fx-door" style="animation-delay:' + t + 's">' + rect(0, 0, 114, 134, cols[i % 4], 4) + line('M8 8H106V126H8Z', GOLD, 2.5) + text(57, 84, 46, '#fff', days[i]) + dot(100, 70, 4.5, GOLD) + '</g>');
    }).join(''), 14);
  }

  function humanTree(snap) {
    var list = mix(snap, 10), rows = list.length >= 10 ? [4, 3, 2, 1] : list.length >= 6 ? [3, 2, 1] : [2, 1], body = '', q = 0, cols = [PINK, GOLD, BLUE, RED, '#30d158'];
    rows.forEach(function (n, r) {
      for (var i = 0; i < n; i++, q++) { var x = 240 + (i - (n - 1) / 2) * 116, y = -r * 136; body += at(x, y, anim('fx-drop2', bare(list[q], q % 2 ? 0 : 1, { front: armsUp(q, 16) }) + at(0, -62, label(list[q])), (0.8 + q * 0.5).toFixed(1))); }
    });
    var top = -(rows.length - 1) * 136 - 238;
    var bulbs = each(18, function (i) { var s = i % 2 ? 1 : -1, f = (i + 1) / 19; return at(240 + s * (28 + f * 235), top + 60 + f * (-top - 40), anim('fx-glow', dot(0, 0, 8, cols[i % 5]), -i * 0.25)); });
    return panel(480, -top + 40, 16, 0.058, body + show(bulbs, 6.5) + at(240, top, anim('fx-in', '<circle r="46" fill="' + GOLD + '" opacity=".3"/>' + shape('M0-34L9-11L34-10L14 6L21 30L0 16L-21 30L-14 6L-34-10L-9-11Z', GOLD), 6.2)), 18);
  }

  function elfOfNight(snap) {
    var p = mix(snap, 1)[0], hour = 20;
    try { hour = +new Date(snap.now).toLocaleString('en-US', { timeZone: snap.tz || 'America/Chicago', hour: 'numeric', hour12: false }); } catch (e) {}
    return panel(820, 400, 16, 0.076, shape('M150-400L10 0H370L230-400Z', GOLD, ' opacity=".22"') + '<ellipse cx="190" cy="0" rx="180" ry="14" fill="' + GOLD + '" opacity=".5"/>' + rect(385, -300, 435, 210, 'rgba(14,14,15,.88)', 16) + text(412, -252, 25, PINK, hour >= 16 ? 'ELF OF THE NIGHT' : 'ELF OF THE DAY', ' text-anchor="start"') + text(412, -200, (p.name || '').length > 16 ? 37 : 45, '#fff', p.name || 'You!', ' text-anchor="start"') + text(412, -165, 21, GOLD, p.role || '', ' text-anchor="start"') + text(412, -118, 25, '#fff', 'Thank you for serving!', ' text-anchor="start"') + at(190, 0, anim('fx-in', '<g transform="scale(1.62)">' + bare(p, 1, { front: armsUp(1, 24) }) + '</g>', 1.6)) + confetti(46, 820, 410, 2), 8);
  }

  function multiview(snap) {
    var list = mix(snap, 12), C = 4, rows = Math.ceil(list.length / C), W = C * 176 + 24, H = rows * 122 + 20, bg = ['#7d3550', '#2f5f92', '#2c7a4c', '#6b4a86'];
    // Cuts like a switcher: one box on program (red), one on preview (green), and
    // at every cut the preview box goes to program and a new one is previewed.
    var cut = 2.2, tally = list.map(function () { return ''; }), order = [];
    while (order.length < 13) { var next = shuffle(list.map(function (p, i) { return i; })); if (list.length > 1 && order.length && next[0] === order[order.length - 1]) next.push(next.shift()); order = order.concat(next); }
    var box = function (c, from, to) { return show('<rect x="-1" y="-1" width="166" height="117" rx="5" fill="none" stroke="' + c + '" stroke-width="7"/>', from, to); };
    for (var q = 0; q < 12; q++) {
      var a = q ? 1 + q * cut : 0, b = q < 11 ? 1 + (q + 1) * cut : null;
      tally[order[q]] += box('#ff2d20', a, b);
      if (list.length > 1) tally[order[q + 1]] += box('#22c55e', a, b);
    }
    return panel(W, H + 40, 8, 0.072, line('M' + W * 0.3 + ' 0V-40M' + W * 0.7 + ' 0V-40', '#55555c', 14) + rect(0, -H - 30, W, H, '#0b0b0d', 10) + '<clipPath id="fxMon"><rect width="164" height="96" rx="4"/></clipPath>' + list.map(function (p, i) {
      return at(18 + (i % C) * 176, -H - 18 + Math.floor(i / C) * 122, '<g clip-path="url(#fxMon)">' + rect(0, 0, 164, 96, bg[(i + Math.floor(i / C)) % 4]) + at(82, 178, bare(p, i, { headset: i % 3 === 0, front: i % 2 ? armsUp(i, 26) : '' })) + '</g>' + rect(0, 97, 164, 18, '#1d1d22', 3) + text(82, 111, 13, '#fff', p.name || 'Elf') + tally[i]);
    }).join(''), 10);
  }

  // Content team: photographers with a flash, video people with a camera on a gimbal.
  function contentRole(p, i) {
    if (/video|film|reel|roll/i.test(p.position || '')) return { w: 150, o: { front: sleeve(i, 'M-24-72Q-10-52 30-58M24-72L44-60') + line('M46-88V-44', '#55555c', 7) + rect(40, -58, 13, 28, BLACK, 5) + '<g transform="translate(50 -102) scale(.8)">' + anim('fx-pan', m.camera(true), (-i * 0.6).toFixed(1)) + '</g>' + mitt(38, -56) + mitt(47, -46) } };
    var flash = anim('fx-flash', shape('M0-40Q4-4 40 0Q4 4 0 40Q-4 4-40 0Q-4-4 0-40Z', '#fff'), (i * 0.9 % 3).toFixed(1));
    return { w: 128, o: { front: sleeve(i, 'M-24-72Q-34-58-22-52M24-72Q34-58 22-52') + rect(-25, -68, 50, 33, BLACK, 6) + rect(-9, -75, 18, 9, BLACK, 2) + '<circle cy="-51" r="13" fill="#55555f" stroke="#c9ccd3" stroke-width="3"/>' + dot(0, -51, 6, '#2f5f92') + mitt(-26, -50) + mitt(26, -50) + at(0, -76, flash) } };
  }
  function content(snap) { return row(orExtras(people(snap, ['content']), ['Photographer', 'Video', 'Photographer']).slice(0, 13), contentRole, function () { return ''; }); }

  F.team = { people: people, mix: mix, face: function (p) { return DEFS + face(p); }, esc: esc, startAt: startAt,
    // The crew at their real posts in everyday clothes. which: worship, broadcast, production or content.
    crewRow: function (which, snap, drawHead) {
      var keep = OUTFITS;
      PLAIN = drawHead; OUTFITS = [['#3a3a44'], ['#335d8d'], ['#db4b3e'], ['#4a4a55'], ['#417e55'], ['#e97654']];
      try { return { worship: worship, broadcast: broadcast, production: production, content: content }[which](snap); } finally { PLAIN = null; OUTFITS = keep; }
    } }; // for festive-year.js

  [worship, broadcast, production, sleigh, parade, sled, choir, workshop, snowballFight, skate, trainRide, trimming, stockings, globes, popUp, dance,
    santaList, rps, gingerTeam, nutcrackers, deerTeam, calendar, humanTree, elfOfNight, multiview].forEach(function (s) {
    var fn = function (snap, turn) { startAt(turn); return s(snap); };
    fn.ms = 24000;
    F.scenes.push(fn);
  });
})();

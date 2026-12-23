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
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ---- one elf, feet at (0, 0), about 200 tall ----
  var DEFS = '<defs><clipPath id="fxHead"><ellipse rx="30" ry="36"/></clipPath></defs>';
  function head(p, hat) {
    var inside;
    if (p.photo) {
      var f = p.face || [50, 38, 50];
      var w = 5070 / f[2]; // face height fills about 70% of the head
      inside = '<ellipse rx="30" ry="36" fill="#b98f74"/><g clip-path="url(#fxHead)"><image xlink:href="' + esc(p.photo) + '" href="' + esc(p.photo) + '" x="' + (-f[0] / 100 * w).toFixed(1) + '" y="' + (-f[1] / 75 * w + 3).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (w * 4 / 3).toFixed(1) + '" preserveAspectRatio="xMidYMid slice"/></g><ellipse rx="30" ry="36" fill="none" stroke="#d9a583" stroke-width="2"/>';
    } else {
      inside = '<ellipse rx="30" ry="33" fill="' + SKIN + '"/>' + dot(-10, -4, 3.4, '#1c120a') + dot(10, -4, 3.4, '#1c120a') + dot(-17, 8, 5, '#e59a86') + dot(17, 8, 5, '#e59a86') + line('M-8 12Q0 20 8 12', '#7a3b2b', 3);
    }
    return shape('M-26-8L-52-20L-28 12Z', '#e0a883') + shape('M26-8L52-20L28 12Z', '#e0a883') + inside +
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
    else if (is(p, /prop|pro ?presenter|lyric|graphic|slide/i)) o = { front: desk('', rect(-30, -30, 60, 27, '#111', 3) + '<text x="0" y="-12" text-anchor="middle" font-family="Inter Tight, Arial, sans-serif" font-weight="800" font-size="13" fill="#fff">JOY!</text>') + rect(-24, -46, 48, 8, '#8b8b96', 2) + reach(i), headset: true };
    else if (is(p, /light/i)) o = { back: '<g class="fx-tbeam">' + shape('M-6-60L-86-230H-26Z', PINK, ' opacity=".35"') + shape('M6-60L26-230H86Z', BLUE, ' opacity=".35"') + '</g>', front: desk(each(10, function (n) { return dot(-45 + n * 10, -42, 3.6, [PINK, GOLD, BLUE, '#30d158'][n % 4]); }), each(4, function (n) { return anim('fx-glow', rect(-46 + n * 24, -24, 20, 14, [RED, GREEN, '#2f6fae', PINK][n], 2), -n * 0.4); })) + reach(i), headset: true };
    if (o) return { w: 146, o: o };
    if (is(p, /producer|director|stage manager|floor manager|manager/i)) return { w: 112, o: { headset: true, front: clipboard(i) + swing('fx-praise', 24, -72, sleeve(i, 'M0 0L32-22') + mitt(34, -24), -i * 0.5) } };
    return { w: 112, o: { headset: true, front: sleeve(i, 'M-24-72Q-30-50-14-46M24-72Q30-50 14-46') + '<g transform="translate(-20 -66) scale(.5)">' + gift(0, 80, 60, PINK, '#fff') + '</g>' + mitt(-20, -22) + mitt(20, -22) } };
  }

  // A row of people on a platform, sized to fit the screen.
  function row(list, role, behind, flakes) {
    var x = 0, body = '';
    list.forEach(function (p, i) { var r = role(p, i, list.length); body += at(x + r.w / 2, -30, elf(p, i, r.o)); x += r.w + 6; });
    var scale = Math.min(0.088, 96 / (x + 20)); // vw per unit
    var W = 100 / scale, H = 290, pad = (W - x) / 2;
    return '<div class="fx-rise" style="left:0;width:100vw;height:' + (H * scale).toFixed(2) + 'vw"><svg viewBox="' + (-pad).toFixed(0) + ' -' + (H - 36) + ' ' + W.toFixed(0) + ' ' + H + '">' + DEFS + behind(x, pad) +
      '<rect x="' + (-pad).toFixed(0) + '" y="-32" width="' + W.toFixed(0) + '" height="70" fill="#232329"/><rect x="' + (-pad).toFixed(0) + '" y="-32" width="' + W.toFixed(0) + '" height="4" fill="' + GOLD + '"/>' + body + '</svg></div>' + snow(flakes || 14);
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
    var list = shuffle(orExtras(people(snap, ['stage', 'communicators', 'broadcast', 'production', 'service']), ['', '', '', '', '', ''])).slice(0, 16);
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
    var list = shuffle(orExtras(people(snap, ['stage', 'communicators', 'broadcast', 'production', 'service']), ['', '', '', ''])).slice(0, 6), n = list.length, S = n * 84 + 40, W = S + 90;
    var riders = list.map(function (p, i) { return at(60 + i * 84, 14, elf(p, i, { front: swing('fx-praise', -24, -72, sleeve(i, 'M0 0L-18-40') + mitt(-19, -43), -i * 0.2) + swing('fx-praise', 24, -72, sleeve(i, 'M0 0L18-40') + mitt(19, -43), -i * 0.3) }).replace(label(p), '')); }).join('');
    var spray = each(10, function (i) { return anim('fx-puff', dot(20 + (i % 3) * 14, 26 - (i % 4) * 5, 7 + (i % 3) * 3, '#fff'), i * 0.2); });
    return travel('fx-slide', W * 0.115, W, -210, 250, riders + shape('M6-22H' + (S + 10) + 'Q' + (S + 60) + '-22 ' + (S + 52) + '-62Q' + (S + 44) + '-78 ' + (S + 30) + '-66Q' + (S + 40) + '-44 ' + (S + 6) + '-42H6Z', WOOD) + rect(6, -20, S, 30, WOOD, 4) + line('M14-4H' + S, DARK, 3) + line('M20 18H' + (S + 20) + 'Q' + (S + 60) + ' 16 ' + (S + 66) + '-10', '#c9ccd3', 7) + list.map(function (p, i) { return at(60 + i * 84, -24, label(p)); }).join('') + spray) + snow(34);
  }

  [worship, broadcast, production, sleigh, parade, sled].forEach(function (s) { F.scenes.push(s); });
})();

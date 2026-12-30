/* Year-round animations: Mission Mentality (2027 theme), Love Church, creative
   departments and quirky, all year, plus REV Rally. Drawn in 1920-wide units, resting on the bottom of the
   screen, so the clocks along the top stay readable. */
(function () {
  var F = window.LCDFestive, k = F.kit, m = F.more, T = F.team, A = window.LCDArt, at = k.at, rnd = k.rnd;
  var rect = m.rect, dot = m.dot, line = m.line, shape = m.shape, each = m.each;
  // SZN 27.1 palette, from Creative's brand guide: change these when the season's look changes.
  var SGREEN = '#417e55', SBLUE = '#335d8d', SPINK = '#e49296', PAPER = '#f3f2f1';
  var LIME = '#e97654', LIME2 = '#db4b3e', INK = '#181818', CREAM = '#efe7d8', PINK = '#db4b3e', GOLD = '#ffd97a', BLUE = '#2f7fd6', RED = '#e0402f', GREEN = '#27a05b', ORANGE = '#ff8a1f', WHITE = '#fff', BLACK = '#1d1d22', GREY = '#8d9099', SUN = '#f6c21c', RED2 = '#db4b3e';
  var LEN = 15; // seconds, set per scene

  // ---- helpers ----
  function an(name, dur, late, body, ease) { return '<g style="animation:' + name + ' ' + dur + 's ' + (ease || 'ease-out') + ' ' + (late || 0) + 's both">' + body + '</g>'; }
  function loop(name, dur, late, body) { return '<g style="animation:' + name + ' ' + dur + 's ease-in-out ' + (late || 0) + 's infinite alternate">' + body + '</g>'; }
  function show(body, from, to) { var b = to == null ? body : an('fxout', 0.1, to, body, 'linear'); return from ? an('fxswap', 0.1, from, b, 'linear') : b; }
  function pop(x, y, late, body) { return at(x, y, an('fyPop', 0.55, late, body)); }
  // Lettering: finished phrases from festive-art.js, so every TV shows the same type.
  function word(font, s, track) { return A.words[font + '|' + s + '|' + (track || 0)] || [s.length * 500, '']; }
  function adv(font, c) { return word(font, c)[0]; }
  function wide(font, s, size, track) { return word(font, s, track)[0] * size / 1000; }
  function type(font, s, size, x, y, c, track) { return '<path transform="translate(' + x.toFixed(1) + ' ' + y + ') scale(' + size / 1000 + ')" fill="' + c + '" d="' + word(font, s, track)[1] + '"/>'; }
  // Rests on the bottom, h units tall; slides up at the start and down at the end.
  function stage(h, body, still) { return '<div class="fy-stage" style="height:' + (h / 19.2).toFixed(2) + 'vw;' + (still ? '' : 'animation:fyBand ' + (LEN - 0.4) + 's ease-in-out both') + '"><svg viewBox="0 0 1920 ' + h + '">' + body + '</svg></div>'; }
  // The up-and-out arrow, 100 x 100, corner at top right.
  function arrow(size, c, more) { return '<path transform="scale(' + size / 100 + ')" d="M24 0H100V76H76V41L17 100L0 83L59 24H24Z" fill="' + c + '"' + (more || '') + '/>'; }
  function edge(w) { return ' stroke="' + INK + '" stroke-width="' + w + '" stroke-linejoin="round"'; }
  function across(w, h, vbW, body, secs) { return '<div style="position:absolute;bottom:0;left:-' + (w + 2) + 'vw;width:' + w + 'vw;height:' + h + 'vw;--go:' + (w + 106) + 'vw;animation:fyGo ' + secs + 's linear .2s both"><svg viewBox="0 0 ' + vbW + ' ' + (vbW * h / w).toFixed(0) + '">' + body + '</svg></div>'; }
  function txt(x, y, size, c, s, anchor, max) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" font-family="Inter Tight, Arial, sans-serif" font-weight="800" font-size="' + size + '" fill="' + c + '"' + (max && String(s).length * size * 0.56 > max ? ' textLength="' + max + '" lengthAdjust="spacingAndGlyphs"' : '') + '>' + T.esc(s) + '</text>'; }
  function swing(x, y, late, body, dur) { return at(x, y, '<g class="fx-praise" style="animation-delay:' + late.toFixed(2) + 's' + (dur ? ';animation-duration:' + dur + 's' : '') + '">' + body + '</g>'); }
  function hop(body, dur, late) { return '<g class="fx-hop" style="animation-duration:' + dur + 's;animation-delay:' + (late || 0).toFixed(2) + 's">' + body + '</g>'; }

  // ---- people: feet at (0, 0), about 190 tall, white cartoon gloves ----
  var SHIRTS = ['#3a3a44', PINK, '#2f6fae', '#3a3a44', '#1f8a4c', '#6b4a86'], SKINS = ['#f0c3a0', '#8a5a3a', '#d9a066', '#5f3b26', '#e8b48e', '#b9794f'], HAIRS = ['#3a2417', '#17110d', '#a5662f', '#1c1512', '#d6a24a', '#4a2d1b'], DENIM = '#46608f';
  function drawn(i, mood) {
    var eyes = mood === 'sleepy' ? line('M-16-2Q-10 4-4-2M4-2Q10 4 16-2', INK, 3.5) + '<ellipse cy="17" rx="7" ry="8" fill="#5a2a22"/>'
      : mood === 'wide' ? dot(-11, -4, 9, WHITE) + dot(11, -4, 9, WHITE) + dot(-11, -4, 4, INK) + dot(11, -4, 4, INK) + shape('M-13 12H13Q10 27 0 27Q-10 27-13 12Z', '#5a2a22')
      : mood === 'yikes' ? dot(-11, -4, 8, WHITE) + dot(11, -4, 8, WHITE) + dot(-9, -4, 3.5, INK) + dot(13, -4, 3.5, INK) + '<ellipse cy="18" rx="8" ry="7" fill="#5a2a22"/>'
      : dot(-11, -3, 4, INK) + dot(11, -3, 4, INK) + line('M-10 12Q0 22 10 12', '#5a2a22', 4);
    var h = HAIRS[i % 6], long = i % 3 === 1;
    return (long ? shape('M-36 30C-50-56 50-56 36 30Z', h) : '') + '<ellipse rx="30" ry="34" fill="' + SKINS[i % 6] + '"/>' + shape('M-32-6C-36-50 36-50 32-6Q22-24 0-22Q-22-24-32-6Z', h) + eyes;
  }
  // Someone without a photo gets their initials, not a made-up face.
  function face(p, i, mood) {
    if (p && p.photo) return T.face(p);
    if (!p || !p.name) return drawn(i, mood);
    var b = p.name.split(' '), t = b[0].charAt(0) + (b.length > 1 ? b[b.length - 1].charAt(0) : '');
    return '<ellipse rx="30" ry="36" fill="' + ['#2f6fae', '#1f8a4c', '#6b4a86', '#b3541e'][p.name.length % 4] + '"/>' + txt(0, 9, 26, WHITE, t);
  }
  function headset() { return line('M-33-4C-35-54 35-54 33-4', BLACK, 7) + rect(-42, -14, 15, 28, BLACK, 7) + rect(27, -14, 15, 28, BLACK, 7) + line('M-34 12Q-28 36-8 33', BLACK, 4) + dot(-7, 33, 5, BLACK); }
  function glove(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="#fff" stroke="' + INK + '" stroke-width="2"/>'; }
  function sleeve(d, c) { return line(d, c, 15); }
  function shoe(x) { return shape('M' + (x - 11) + '-14H' + (x + 9) + 'Q' + (x + 20) + '-12 ' + (x + 20) + ' 0H' + (x - 11) + 'Z', WHITE) + rect(x - 11, -4, 31, 5, PINK, 2); }
  // o: mood, headset, up (both arms up), arms (own arms), walk, shirt
  function person(p, i, o) {
    o = o || {};
    var c = o.shirt || SHIRTS[i % 6];
    var leg = function (x, late) { var l = line('M0 0V42', DENIM, 17) + at(0, 54, shoe(0)); return at(x, -54, o.walk ? '<g class="fx-leg' + (late ? ' late' : '') + '">' + l + '</g>' : l); };
    var arms = o.arms != null ? o.arms : o.up ? each(2, function (n) { var s = n ? 1 : -1; return swing(s * 25, -98, -i * 0.23 - n * 0.4, sleeve('M0 0L' + s * 22 + '-36', c) + glove(s * 24, -42)); })
      : sleeve('M-26-98L-38-64M26-98L38-64', c) + glove(-39, -58) + glove(39, -58);
    return leg(-12) + leg(12, true) + shape('M-28-52V-98Q-28-112 0-112Q28-112 28-98V-52Z', c) + line('M-9-106V-90M9-106V-90', 'rgba(255,255,255,.75)', 2.5) + arms + at(0, -142, face(p, i, o.mood) + (o.headset ? headset() : ''));
  }
  function job(p) { return String(p.position || p.role || '').replace(/\s*\|\s*/g, ' · '); } // PCO writes "Video | B-Roll"
  function isCrew(p) { return !p.name || /cam|director|producer|audio|prop|light|stage manager|foh|broadcast|photo/i.test((p.position || '') + ' ' + (p.role || '')); }

  // ================= Mission Mentality, all year (2027 theme) =================
  function launch() {
    var trail = [[0, 44, LIME], [46, 16, LIME2], [-46, 16, LIME2]].map(function (t) { return '<g transform="translate(250 840) rotate(-45) translate(0 ' + t[0] + ')">' + an('fyFadeOut', 1.6, 4.1, an('fyGrow', 0.8, 2.85, rect(0, -t[1] / 2, 1500, t[1], t[2], t[1] / 2), 'ease-in'), 'linear') + '</g>'; }).join('');
    var smoke = each(12, function (i) { return at(150 + (i % 4) * 26, 990 - (i % 3) * 18, '<g style="animation:fxpoofs 1.6s ease-out ' + (2.6 + i * 0.05).toFixed(2) + 's both">' + dot((i % 5 - 3) * 34, (i % 3) * 14, 30 + (i % 3) * 14, i % 2 ? '#e9e4da' : WHITE) + '</g>'); });
    var body = at(130, 720, an('fyLaunch', 1, 2.7, an('fyPop', 0.6, 0.2, '<g class="fx-rattle">' + arrow(250, LIME, edge(5)) + '</g>'), 'ease-in'));
    var w = wide('awe', 'On Mission', 310, -28), x = (1920 - w - 260) / 2;
    return stage(1080, trail + smoke + body, true) + '<div class="fy-stage" style="height:15.63vw;animation:fyBand 9.8s ease-in-out 4.6s both"><svg viewBox="0 0 1920 300">' + rect(0, 0, 1920, 300, INK) + rect(0, 0, 1920, 8, LIME) + type('awe', 'On Mission', 310, x, 262, LIME, -28) + at(x + w + 48, 54, an('fyLand', 0.7, 6, arrow(208, LIME))) + '</svg></div>';
  }

  // Moves a drawing along points (vw across, vw up from the bottom), turning as it goes.
  function follow(id, pts, secs, late, body, size) {
    var n = 60, out = '', trail = '', last = null, turn = 0;
    var P = function (t) {
      var f = Math.min(0.9999, Math.max(0, t)) * (pts.length - 1), i = Math.floor(f), u = f - i, g = function (j) { return pts[Math.max(0, Math.min(pts.length - 1, j))]; };
      return [0, 1].map(function (d) { var a = g(i - 1)[d], b = g(i)[d], c = g(i + 1)[d], e = g(i + 2)[d]; return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - e) * u * u + (3 * b - a - 3 * c + e) * u * u * u); });
    };
    for (var s = 0; s <= n; s++) {
      var a = P(s / n), b = P(s / n + 0.004), z = P(s / n - 0.004), deg = Math.atan2(-(b[1] - z[1]), b[0] - z[0]) * 180 / Math.PI + turn;
      if (last != null) { while (deg - last > 180) { deg -= 360; turn -= 360; } while (deg - last < -180) { deg += 360; turn += 360; } }
      last = deg;
      out += (s / n * 100).toFixed(2) + '%{transform:translate(' + a[0].toFixed(2) + 'vw,' + (-a[1]).toFixed(2) + 'vw) rotate(' + deg.toFixed(1) + 'deg)}';
      if (s > 1) trail += '<i style="position:absolute;left:' + (a[0] - 0.35).toFixed(2) + 'vw;bottom:' + (a[1] - 0.35).toFixed(2) + 'vw;width:.7vw;height:.7vw;border-radius:50%;background:' + LIME + ';opacity:0;animation:fyBlip 3s linear ' + (late + s / n * secs + 0.15).toFixed(2) + 's both"></i>';
    }
    return '<style>@keyframes ' + id + '{' + out + '}</style>' + trail + '<div style="position:absolute;left:-' + size / 2 + 'vw;bottom:-' + size / 2 + 'vw;width:' + size + 'vw;height:' + size + 'vw;opacity:0;animation:' + id + ' ' + secs + 's linear ' + late + 's both,fxswap .1s linear ' + late + 's both"><svg viewBox="-60 -60 120 120">' + body + '</svg></div>';
  }
  function plane() { return shape('M58 0L-54-40L-30-2Z', '#f6b7a1') + shape('M58 0L-30-2L-40 32Z', LIME2) + shape('M58 0L-46 6L-30-2Z', '#ee9377') + line('M58 0L-54-40L-30-2L-40 32ZM58 0L-30-2', INK, 2.5); }
  // Where this screen shows the time of day: [across, up, half width, half height] in vw.
  function clockSpot() {
    var e = document.querySelector('.stat .ampm'), r, v = window.innerWidth / 100, h = window.innerHeight / v;
    while (e && !/(^| )stat( |$)/.test(e.className)) e = e.parentNode;
    r = e && e.getBoundingClientRect();
    if (!r || !r.width) return [25.8, h - 5.6, 9.5, 5]; // about where Broadcast Control has it
    return [(r.left + r.width / 2) / v, h - (r.top + r.height / 2) / v, Math.min(16, r.width / v / 2 + 2), Math.min(9, r.height / v / 2 + 1)];
  }
  function paperPlane() {
    var c = clockSpot(), x = c[0], y = c[1], a = c[2], b = c[3];
    var lap = [[x + a, y - b * 0.6], [x + a * 0.9, y + b * 0.6], [x, y + b * 0.85], [x - a * 0.9, y + b * 0.5], [x - a, y - b * 0.6], [x, y - b * 1.15]];
    var path = [[50, 9], [60, 12], [68, 20], [58, 28], [x + a + 9, y - b * 1.3]].concat(lap, lap, [[x + 18, 26], [66, 15], [84, 22], [108, 40]]);
    var fold = at(960, 172, an('fyPop', 0.6, 0.2, show('<g transform="translate(-100 -100)">' + arrow(200, LIME, edge(4)) + '</g>', 0, 1.7) +
      show(shape('M-70-70H100V100Z', LIME) + shape('M-70-70L10-10L100 100Z', LIME2) + line('M-70-70H100V100Z', INK, 6), 1.7, 2.2) +
      show(shape('M-60-50L110-90L30 80Z', '#f6b7a1') + shape('M110-90L30 80L10 0Z', LIME2) + line('M-60-50L110-90L30 80Z', INK, 6), 2.2, 2.7) + show('<g transform="scale(1.45)">' + plane() + '</g>', 2.7, 3.2)));
    return stage(360, fold, true) + follow('fyFly', path, 11, 3.2, plane(), 9);
  }

  function globe() {
    var R = 400, O = -237;
    var ends = [[-880, -330], [-740, -90], [-560, -430], [-240, -480], [250, -480], [570, -430], [750, -90], [880, -330]];
    var arcs = ends.map(function (e, i) {
      var mx = e[0] * 0.45, my = Math.min(e[1], O) - 80, late = 5.4 + i * 0.35, deg = Math.atan2(e[1] - my, e[0] - mx) * 180 / Math.PI;
      return '<path d="M0 ' + O + 'Q' + mx + ' ' + my + ' ' + e[0] + ' ' + e[1] + '" fill="none" stroke="' + LIME + '" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="100" style="animation:fyDraw .9s ease-in-out ' + late + 's both"/>' +
        at(e[0], e[1], '<g transform="rotate(' + (deg + 45).toFixed(0) + ')">' + an('fyPop', 0.4, late + 0.75, '<g transform="translate(-52 -8)">' + arrow(60, LIME, edge(6)) + '</g>') + '</g>');
    }).join('');
    var rows = [-346, -200, 0].map(function (y) { var r = Math.sqrt(R * R - y * y).toFixed(0); return 'M-' + r + ' ' + y + 'H' + r; }).join('');
    var grid = line(rows, WHITE, 1.5, ' opacity=".3"') + each(3, function (i) { return '<ellipse rx="' + [130, 270, 360][i] + '" ry="400" fill="none" stroke="#fff" stroke-width="1.5" opacity=".3"/>'; });
    return stage(520, '<defs><clipPath id="fyBall"><circle r="' + R + '"/></clipPath></defs>' + at(960, 500,
      dot(0, 0, R + 16, INK) + '<g clip-path="url(#fyBall)">' + dot(0, 0, R, '#1f3a58') +
      show('<g style="animation:fySpin 4.2s cubic-bezier(.2,.5,.3,1) both">' + each(3, function (i) { return '<path transform="translate(' + i * 1600 + ' 0)" d="' + A.map + '" fill="' + SGREEN + '"/>'; }) + '</g>', 0, 4.6) +
      an('fyIn', 0.5, 4.1, dot(0, 0, R, '#1f3a58') + shape(A.land, SGREEN)) + grid + '</g><circle r="' + R + '" fill="none" stroke="' + LIME + '" stroke-width="7"/>' + arcs +
      at(0, O, an('fyPop', 0.5, 4.6, '<circle r="26" fill="none" stroke="#fff" stroke-width="6" style="animation:fyPing 1.6s ease-out infinite"/>' + dot(0, 0, 17, INK) + dot(0, 0, 11, WHITE)) + an('fyPop', 0.5, 4.9, rect(-104, 34, 208, 62, INK, 10) + type('sans', 'OMAHA', 58, -wide('sans', 'OMAHA', 58) / 2, 86, WHITE)))));
  }

  // Creative's official marks, w wide, centred on (0, 0). Never redraw these: use the files.
  function logo(name, w, c) { var l = A.logos[name]; return '<g transform="scale(' + w / l[0] + ') translate(' + -l[0] / 2 + ' ' + -l[1] / 2 + ')">' + (l[2].charAt(0) === '<' ? l[2] : '<path fill-rule="evenodd" fill="' + c + '" d="' + l[2] + '"/>') + '</g>'; }
  // The two arrows of the official "L" logo file: the up arrow is the taller one.
  var L_UP = 'M233.27 100.13L158.02 2.59L82.4 100.18L124.17 91.01V358.73H191.64V90.98Z', L_OVER = 'M417.6 420.38L322.26 342.97L331.22 385.73H124.25V454.79H331.25L322.32 497.41Z';
  // The arrows make the L, then the (c) rolls in and bumps it.
  function lcMark() {
    var k = 0.86, put = function (d) { return '<g transform="scale(' + k + ')">' + shape(d, CREAM) + '</g>'; }, x = 560, y = 32;
    return stage(490, rect(0, 0, 1920, 490, INK) + '<clipPath id="fyUpC"><rect x="560" y="0" width="300" height="' + (y + 359 * k) + '"/></clipPath><clipPath id="fyOverC"><rect x="' + (x + 124 * k) + '" y="0" width="400" height="490"/></clipPath>' +
      '<g style="animation:fyBump .5s ease-out 6.05s both"><g clip-path="url(#fyUpC)">' + at(x, y, an('fyShootUp', 0.6, 1.2, put(L_UP), 'cubic-bezier(.2,.8,.3,1.15)')) + '</g><g clip-path="url(#fyOverC)">' + at(x, y, an('fyShootOver', 0.6, 2.8, put(L_OVER), 'cubic-bezier(.2,.8,.3,1.15)')) + '</g></g>' + at(1125, 268, an('fyRollC', 2, 4.4, logo('c', 366, CREAM), 'cubic-bezier(.3,.5,.5,1)')));
  }

  function badge(c, k) { return logo('omaha', 236 * (k || 1), c); }
  function missionMentality() {
    return stage(400, rect(0, 0, 1920, 400, INK) + words([awe('Mission', CREAM, 240), awe('Mentality', CREAM, 240)], 860, 240, 40, function (g, i) { return an('fyUp', 0.8, 1 + i * 0.5, g); }) + at(1690, 62, an('fyLand', 0.7, 3, loop('fyNudge', 0.8, 0, arrow(150, LIME)))) + at(960, 344, an('fyIn', 0.8, 3.8, badge(CREAM, 0.6))) + at(840, 344, an('fyIn', 0.8, 4.1, logo('lc', 62, CREAM))) + at(1052, 358, an('fyIn', 0.8, 4.1, type('sans', '27', 42, 0, 0, CREAM))));
  }

  function howSent() {
    var out = '', late = 1, s = 176;
    [['How are you', 156], ['going to be', 292]].forEach(function (r) { var x = 80; r[0].split(' ').forEach(function (w) { out += at(x, r[1], an('fyUp', 0.35, late, type('awe', w, s, 0, 0, WHITE, -14))); x += wide('awe', w, s, -14) + 34; late += 0.55; }); });
    var x0 = 80 + wide('awe', 'How are you', s, -14) + 90, sw = wide('awe', 'Sent?', 250, -20);
    return stage(340, rect(0, 0, 1920, 340, INK) + rect(0, 0, 1920, 8, LIME) + out + at(x0, 0, an('fySlam', 0.5, 4.7, rect(0, 8, 1920 - x0, 332, LIME)) + an('fyPop', 0.5, 5.1, type('awe', 'Sent?', 250, 44, 262, INK, -20)) + at(44 + sw + 26, 86, an('fyLand', 0.6, 5.9, loop('fyNudge', 0.7, 0, arrow(Math.min(170, 1920 - x0 - sw - 100), INK))))));
  }

  function ride(snap) {
    var list = T.mix(snap, 14), n = list.length, G = 124, S = n * G + 60, W = S + 290;
    var riders = list.map(function (p, i) { return at(90 + i * G, 262, hop(person(p, i, { up: i % 3 !== 1, headset: isCrew(p) }), 0.55, -i * 0.17)); }).join('');
    var names = list.map(function (p, i) { if (!p.name) return ''; var b = p.name.split(' '), f = b.shift(); return txt(90 + i * G, 291, 21, INK, f, 'middle', 114) + txt(90 + i * G, 315, 21, INK, b.join(' '), 'middle', 114); }).join('');
    var speed = each(5, function (i) { return line('M' + (-190 - i % 3 * 60) + ' ' + (170 + i * 38) + 'h' + (110 + i % 2 * 50), LIME, 8, ' opacity=".8"'); });
    return across(W * 0.066, 398 * 0.066, W, '<g class="fx-slide">' + speed + riders + shape('M0 260H' + S + 'V190L' + (S + 250) + ' 293L' + S + ' 392V328H0L36 294Z', LIME, edge(6)) + names + '</g>', LEN - 0.8);
  }

  function pass(p, i) {
    var pos = job(p) || 'Team', n = p.name || 'You', tag = '#7d7466';
    return rect(0, 0, 560, 270, CREAM, 18) + shape('M18 0H542Q560 0 560 18V58H0V18Q0 0 18 0Z', LIME) + type('sans', 'BOARDING PASS', 34, 22, 43, INK) + at(500, 14, arrow(32, INK)) +
      '<g transform="translate(92 164) scale(2)">' + face(p, i) + '</g>' +
      txt(186, 92, 15, tag, 'NAME', 'start') + txt(186, 124, 31, INK, n, 'start', 250) + txt(186, 154, 15, tag, 'POSITION', 'start') + txt(186, 182, 24, INK, pos, 'start', 250) + txt(186, 212, 15, tag, 'FROM', 'start') + txt(186, 242, 25, INK, 'OMAHA', 'start') + txt(320, 212, 15, tag, 'TO', 'start') +
      line('M458 68V262', '#b9ad98', 4, ' stroke-dasharray="1 12"') + each(15, function (b) { return rect(482, 78 + b * 11.6, 56, [8, 4, 6, 3, 7][(b + i) % 5], INK); });
  }
  // People in groups that hold still long enough to read: a whole group glides in, stays, and makes way for the next.
  // Only one or two things move at a time, which keeps it smooth on the TVs too.
  function pages(list, per, most, draw) {
    var n = Math.max(1, Math.min(most, Math.ceil(list.length / per))), each1 = (LEN - 1) / n, ease = 'cubic-bezier(.45,0,.2,1)';
    var slide = function (from, to, late, body) { return '<g style="--a:' + from + 'px;--b:' + to + 'px;animation:fySlide 1.1s ' + ease + ' ' + late.toFixed(2) + 's both">' + body + '</g>'; };
    var out = '';
    for (var g = 0; g < n; g++) {
      var t = 0.4 + g * each1, body = draw(list.slice(g * per, (g + 1) * per), g * per);
      out += show(slide(1960, 0, t, g < n - 1 ? slide(0, -1960, t + each1, body) : body), g ? t : 0, g < n - 1 ? t + each1 + 1.2 : null);
    }
    return out;
  }
  // Its own keyframes, like mv() in festive-year2.js, but on a <div>: a whole pass or plane is one picture the graphics
  // chip moves, which stays smooth where moving parts inside one big drawing would not. px = 1/1920 of the screen's width.
  var nMove = 0;
  function vw(px) { return (px / 19.2).toFixed(3) + 'vw'; }
  function move(css, secs, late, body, ease) { var id = 'fw' + (++nMove); return '<style>@keyframes ' + id + '{' + css.replace(/(-?[\d.]+)px/g, function (x, n) { return vw(n); }) + '}</style><div style="position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0;will-change:transform;animation:' + id + ' ' + secs + 's ' + (ease || 'ease-in-out') + ' ' + late.toFixed(2) + 's both">' + body + '</div>'; }
  function between(from, to, body) { return '<div style="position:absolute;left:0;top:0;animation:fxout .05s linear ' + to.toFixed(2) + 's both"><div style="animation:fxswap .05s linear ' + from.toFixed(2) + 's both">' + body + '</div></div>'; }
  // A drawing w x h (its own units), centered on the spot, `s` times life size.
  function sheet(x0, y0, w, h, s, body) { return '<div style="position:absolute;left:' + vw(x0 * s) + ';top:' + vw(y0 * s) + ';width:' + vw(w * s) + ';height:' + vw(h * s) + '"><svg viewBox="' + x0 + ' ' + y0 + ' ' + w + ' ' + h + '" style="display:block;width:100%;height:100%">' + body + '</svg></div>'; }
  // Tossed in like cards, stamped SENT, held still to read, then each one folds into a paper airplane and takes off.
  function passes(snap) {
    var s = 1.03, W = 640, H = 306, list = T.mix(snap, 18), n = Math.max(1, Math.min(3, Math.ceil(list.length / 6))), turn = (LEN - 1.2) / n, out = '';
    var TILT = [-4, 3, -2.5, 3.5, -3, 4], FROM = [[-1500, 500, -200], [300, 900, 160], [1500, 400, 220], [-1400, 700, 180], [-200, 900, -170], [1500, 600, -210]];
    var stampArt = '<g transform="rotate(-9)"><rect x="-68" y="-25" width="136" height="50" rx="7" fill="none" stroke="' + PINK + '" stroke-width="6"/>' + type('sans', 'SENT', 40, -wide('sans', 'SENT', 40, 40) / 2, 14, PINK, 40) + '</g>';
    var plane = shape('M150-150L-110-40L-30 6Z', WHITE) + shape('M150-150L-30 6L4 86Z', '#d9dde6') + shape('M150-150L-30 6L-24 62L-4 26Z', '#aab1c0') + shape('M150-150L-110-40L-100-28L-38 4Z', LIME);
    var trail = line('M-60 60L-190 190M-10 90L-110 190M-100 10L-200 110', 'rgba(255,255,255,.65)', 8, ' stroke-dasharray="34 22"');
    for (var g = 0; g < n; g++) {
      var six = list.slice(g * 6, g * 6 + 6), rows = six.length > 3 ? 2 : 1, t0 = 0.2 + g * turn, go = t0 + turn - 1.5;
      out += six.map(function (p, i) {
        var row = Math.floor(i / 3), inRow = Math.min(3, six.length - row * 3), cx = (1920 - inRow * W) / 2 + (i % 3 + 0.5) * W, cy = 14 + (row + 2 - rows + 0.5) * H, f = FROM[i], late = t0 + i * 0.16, off = go + (i * 5 % 6) * 0.13, tilt = TILT[(i + g) % 6];
        var card = sheet(-300, -150, 600, 320, s, at(-280, -135, pass(p, g * 6 + i) + at(388, 238, an('fyStampIn', 0.3, t0 + 1.75 + i * 0.17, stampArt, 'ease-in'))));
        var tossed = move('0%{transform:translate(' + f[0] + 'px,' + f[1] + 'px) rotate(' + f[2] + 'deg) scale(1.25)}72%{transform:translate(0,-10px) rotate(' + tilt * 1.8 + 'deg) scale(1.05)}88%{transform:translate(0,4px) rotate(' + tilt * 0.7 + 'deg) scale(.985)}100%{transform:translate(0,0) rotate(' + tilt + 'deg) scale(1)}', 0.85, late, card, 'ease-out');
        // The thump of its own stamp, then the fold.
        var thump = move('0%,100%{transform:scale(1)}40%{transform:translateY(7px) scale(.97)}', 0.26, t0 + 1.93 + i * 0.17, tossed);
        var fold = between(late, off + 0.36, move('0%{transform:scale(1)}30%{transform:scale(1.05,1)}100%{transform:scale(.24,.1) rotate(-45deg)}', 0.36, off, thump, 'ease-in'));
        var fly = between(off + 0.32, off + 1.5, move('0%{transform:translate(0,0) scale(.7) rotate(14deg)}22%{transform:translate(-46px,40px) scale(1.05) rotate(8deg)}100%{transform:translate(' + (2100 - cx * 0.4).toFixed(0) + 'px,' + (-1250 - row * 120) + 'px) scale(.8) rotate(-6deg)}', 1.15, off + 0.32, sheet(-220, -170, 400, 390, 1, an('fyIn', 0.25, off + 0.6, trail) + plane), 'ease-in'));
        return '<div style="position:absolute;left:' + vw(cx) + ';top:' + vw(cy) + '">' + fold + fly + '</div>';
      }).join('');
    }
    return '<div class="fy-stage" style="height:' + vw(2 * H + 28) + '">' + out + '</div>';
  }

  // ================= Love Church, all year =================
  function moreToLife() {
    return stage(330, rect(0, 0, 1920, 330, SGREEN) + words([awe('There’s', CREAM, 218), awe('More', CREAM, 218), awe('To', CREAM, 218), awe('Life.', CREAM, 218)], 860, 232, 34, function (g, i) { return an(i === 3 ? 'fyUp' : 'fySnap', i === 3 ? 0.9 : 0.4, [1, 1.4, 1.8, 2.6][i], g); }) + at(1726, 60, an('fyLand', 0.7, 3.8, loop('fyNudge', 0.8, 0, arrow(130, CREAM)))));
  }

  function www() {
    var icons = [
      each(7, function (i) { var h = [34, 58, 82, 96, 70, 88, 44][i]; return at(-72 + i * 24, 0, loop('fyBar', 0.5 + (i % 3) * 0.12, -i * 0.21, rect(-7, -h / 2, 14, h, WHITE, 7))); }),
      shape('M0-34Q-40-58-88-44V46Q-40 32 0 56Q40 32 88 46V-44Q40-58 0-34Z', INK) + line('M0-32V52', CREAM, 5) + line('M-70-22Q-42-28-18-14M-70 2Q-42-4-18 10M70-22Q42-28 18-14M70 2Q42-4 18 10', CREAM, 6),
      shape('M-80-58H80Q92-58 92-46V26Q92 38 80 38H-14L-50 70V38H-80Q-92 38-92 26V-46Q-92-58-80-58Z', PINK) + at(-32, -42, loop('fyNudge', 0.7, 0, arrow(62, WHITE)))];
    return stage(330, [['Worship', SGREEN, CREAM], ['Word', CREAM, INK], ['Witness', SBLUE, CREAM]].map(function (w, i) { return at(i * 640, 0, an('fyRise', 0.5, 0.7 + i * 1.3, rect(0, 0, 641, 345, w[1]) + at(320, 106, an('fyPop', 0.5, 1.1 + i * 1.3, icons[i])) + type('awe', w[0], 158, 320 - wide('awe', w[0], 158, -20) / 2, 286, w[2], -20))); }).join(''));
  }

  function fiveS() {
    var x0 = 200, x1 = x0 + wide('awe', 'S', 370) + 6, step = 2.45;
    var pips = each(5, function (i) { return at(1800, 70 + i * 52, '<circle r="13" fill="none" stroke="' + CREAM + '" stroke-width="4" opacity=".5"/>' + an('fyPop', 0.4, 1.3 + i * step, dot(0, 0, 15, PINK))); });
    var words = ['urrendered', 'urrounded', 'pirit-Led', 'elf-Fed', 'ent'].map(function (w, i) {
      var b = an('fyRollIn', 0.4, 1.2 + i * step, type('awe', w, 262, x1, 292, CREAM, -20) + (i === 4 ? at(x1 + wide('awe', w, 262, -20) + 60, 120, an('fyLand', 0.6, 1.9 + i * step, arrow(172, PINK))) : ''));
      return i < 4 ? an('fyRollOut', 0.35, 1.15 + (i + 1) * step, b, 'ease-in') : b;
    }).join('');
    return stage(350, rect(0, 0, 1920, 350, INK) + rect(0, 0, 1920, 6, PINK) + '<clipPath id="fyRoll"><rect y="6" width="1760" height="344"/></clipPath>' + at(x0, 292, an('fyPop', 0.5, 0.8, type('awe', 'S', 370, 0, 0, PINK))) + '<g clip-path="url(#fyRoll)">' + words + '</g>' + pips);
  }

  function thanks(snap) {
    var list = T.mix(snap, 54), n = list.length, rows = n > 26 ? 3 : n > 10 ? 2 : 1, per = Math.ceil(n / rows), cw = Math.min(230, 1840 / per), H = 136 + rows * 168, ring = [PINK, CREAM, LIME, SBLUE, GOLD];
    var tw = wide('awe', 'Thank you for', 112, -20), iw = wide('awe', 'serving', 112), x = (1920 - tw - iw - 26) / 2;
    return stage(H, rect(0, 0, 1920, H, 'rgba(14,14,16,.95)') + rect(0, 0, 1920, 6, PINK) + at(x, 96, an('fySnap', 0.4, 0.9, type('awe', 'Thank you for', 112, 0, 0, CREAM, -20))) + at(x + tw + 26, 96, an('fyUp', 0.7, 1.4, type('awe', 'serving', 112, 0, 0, LIME))) +
      list.map(function (p, i) {
        var r = Math.floor(i / per), inRow = Math.min(per, n - r * per), b = (p.name || 'You').split(' '), f = b.shift();
        return pop(960 + (i % per - (inRow - 1) / 2) * cw, 190 + r * 168, 2.2 + i * Math.min(0.3, 9 / n), '<g transform="scale(1.25)"><ellipse rx="34" ry="40" fill="' + ring[i % 5] + '"/>' + face(p, i) + '</g>' + txt(0, 74, 21, WHITE, f, 'middle', cw - 8) + txt(0, 97, 21, WHITE, b.join(' '), 'middle', cw - 8));
      }).join(''));
  }

  // Words in a row; each word is [font, text, colour, size, tracking]. fn wraps word i.
  function words(list, cx, y, gap, fn) {
    var w = list.map(function (p) { return wide(p[0], p[1], p[3], p[4] || 0); }), x = cx - (w.reduce(function (a, b) { return a + b; }, 0) + gap * (list.length - 1)) / 2;
    return list.map(function (p, i) { var g = at(x, y, fn(type(p[0], p[1], p[3], 0, 0, p[2], p[4] || 0), i)); x += w[i] + gap; return g; }).join('');
  }
  function sans(s, c, size) { return ['sans', s, c, size, -30]; }
  function ital(s, c, size) { return ['awe', s, c, size * 1.08, -20]; }
  function awe(s, c, size) { return ['awe', s, c, size, -20]; }
  function mover(name, secs, w, vb, body, late) { var v = vb.split(' '); return '<div style="position:absolute;left:0;bottom:0;width:' + w + 'vw;height:' + (w * v[3] / v[2]).toFixed(2) + 'vw;animation:' + name + ' ' + secs + 's linear ' + (late || 0) + 's both"><svg viewBox="' + vb + '">' + body + '</svg></div>'; }

  function getTo() {
    var a = words([awe('We', INK, 170), awe('Don’t', INK, 170), awe('Have', INK, 170), awe('To,', INK, 170)], 960, 226, 44, function (g, i) { return an('fySnap', 0.4, 0.9 + i * 0.3, g); }) + at(150, 170, an('fyGrow', 0.5, 3.4, rect(0, -13, 1620, 26, PINK, 13), 'ease-in'));
    var b = words([awe('We', INK, 230), ital('Get', PINK, 250), awe('To', INK, 230)], 960, 252, 60, function (g, i) { return an('fyPop', 0.55, 5.2 + i * 0.4, loop('fyLift', 0.5, i * 0.17, g)); });
    return stage(340, rect(0, 0, 1920, 340, CREAM) + '<clipPath id="fyGet"><rect width="1920" height="340"/></clipPath><g clip-path="url(#fyGet)">' + an('fyRollOut', 0.4, 4.7, a, 'ease-in') + '</g>' + b);
  }

  function belong() {
    var guest = function (i) { return hop(person({}, i, { walk: true, up: i % 2 === 0 }), 0.3, -i * 0.1); };
    var door = shape('M1330 420V96Q1330 40 1386 40H1574Q1630 40 1630 96V420Z', PINK) + rect(1352, 66, 256, 354, '#fff3cf', 34) + shape('M1352 420L1180 470H1780L1608 420Z', '#fff3cf', ' opacity=".22"') + shape('M1352 80L1262 56V446L1352 420Z', '#8a5a33') + shape('M1608 80L1698 56V446L1608 420Z', '#8a5a33') + dot(1282, 256, 7, GOLD) + dot(1678, 256, 7, GOLD);
    return stage(440, rect(0, 0, 1920, 440, INK) + rect(0, 420, 1920, 30, '#2a2a31') + at(80, 180, an('fySnap', 0.4, 1, type('awe', 'You', 176, 0, 0, CREAM, -20)) + at(wide('awe', 'You', 176, -20) + 40, 0, an('fyUp', 0.8, 1.5, type('awe', 'Belong', 176, 0, 0, LIME, -20)))) + at(80, 330, an('fySnap', 0.4, 2.7, type('awe', 'Before You Believe', 138, 0, 0, CREAM, -20))) + door +
      each(5, function (i) { return at(1480, 412, '<g style="animation:fyEnter 3.6s linear ' + (2 + i * 1.75) + 's both"><g transform="scale(1.3)">' + guest(i + 1) + '</g></g>'); }) + at(1770, 424, '<g transform="scale(1.35)">' + person({}, 0, { shirt: PINK, arms: sleeve('M-26-98L-38-64', PINK) + glove(-39, -58) + swing(25, -98, 0, sleeve('M0 0L22-36', PINK) + glove(24, -42), 0.4) }) + '</g>'));
  }

  // Everyone serving, together in the shape of a heart.
  function heart(snap) {
    var list = T.mix(snap, 60), s = 110, spots, inside = function (x, y, g) { x = Math.abs(x); var u = x - 125, v = y + 110; return u * u + v * v < (152 - g) * (152 - g) || (y > -110 && x < 0.872 * (262 - y) - g * 1.33); }; // g: gap to the edge
    do { spots = []; for (var r = -8; r <= 8; r++) for (var c = -8; c <= 8; c++) { var x = c * s * 0.86 + (r % 2 ? s * 0.43 : 0), y = r * s * 0.9 - 6; if (inside(x, y, s * 0.42)) spots.push([x, y]); } s -= 2; } while (spots.length < list.length && s > 40);
    s += 2;
    spots.sort(function (a, b) { return a[0] * a[0] + a[1] * a[1] - b[0] * b[0] - b[1] * b[1]; });
    var faces = spots.map(function (q, i) { return pop(q[0], q[1], 1.2 + i * Math.min(0.28, 9 / spots.length), i < list.length ? '<g transform="scale(' + (s / 84).toFixed(3) + ')"><ellipse rx="34" ry="40" fill="' + CREAM + '"/>' + face(list[i], i) + '</g>' : dot(0, 0, s * 0.2, '#ff9fd0')); }).join('');
    var t = [['What We Are Part Of', 'fySnap', 1], ['Is Bigger Than', 'fySnap', 4.5], ['The Part We Play', 'fySnap', 8]];
    return stage(600, rect(0, 0, 1920, 600, 'rgba(18,18,20,.97)') + rect(0, 0, 1920, 6, PINK) + t.map(function (l, i) { return at(90, 236 + i * 130, an(l[1], 0.4, l[2], type('awe', l[0], 132, 0, 0, i === 1 ? LIME : CREAM, -20))); }).join('') + at(1520, 318, '<g style="animation:fyBeat 1.2s ease-in-out 11s infinite">' + an('fyPop', 0.7, 0.8, shape('M0 262L-238-11A150 150 0 1 1 0-193A150 150 0 1 1 238-11Z', PINK)) + faces + '</g>'));
  }

  // ESSENTIALS: four rising steps; someone climbs each one as it lands.
  // Self-Fed: a Bible opens, then the weekly rhythm.
  function gameplan() {
    var steps = ['Study It', 'Discuss It', 'Hear It', 'Apply It'], text = each(7, function (i) { return line('M34 ' + (-150 + i * 34) + 'H' + (i === 3 ? 130 : 178), '#b9ad98', 6); });
    var half = function (flip) { return '<g transform="scale(' + flip + ' 1)"><g style="animation:fyGrow .9s ease-out 1.1s both">' + shape('M0-190Q100-226 226-196V130Q100 100 0 140Z', '#4a2f20') + shape('M0-182Q100-214 212-188V112Q100 86 0 126Z', '#fbf7ec') + text + '</g></g>'; };
    var x = 640, w = 1200;
    return stage(420, rect(0, 0, 1920, 420, SGREEN) + at(330, 232, an('fyUp', 0.6, 0.6, '<g transform="scale(1.02)">' + half(-1) + half(1) + line('M0-184V136', '#d8cbb3', 5) + shape('M-10-190H14V176L2 160L-10 176Z', LIME) + '</g>')) +
      at(x, 172, an('fyUp', 0.7, 1.6, type('awe', 'The Gameplan', 138, 0, 0, CREAM, -20))) + at(x + wide('awe', 'The Gameplan', 138, -20) + 34, 172, an('fyUp', 0.7, 2.1, type('awe', 'is Simple.', 138, 0, 0, '#f6b7a1', -20))) +
      steps.map(function (s, i) { return at(x + i * w / 4, 250, an('fyPop', 0.5, 3.8 + i * 1.7, rect(0, 0, w / 4 - 18, 96, CREAM) + type('sans', s, 54, (w / 4 - 18 - wide('sans', s, 54, -30)) / 2, 66, INK, -30))); }).join(''));
  }

  function essentials() {
    var steps = [['Connect', SBLUE, PAPER], ['Grow', SGREEN, PAPER], ['Serve', LIME, INK], ['Lead', PINK, PAPER]], X = 620, W = 325, T = [350, 290, 230, 170], H = 480;
    var blocks = steps.map(function (q, i) {
      var late = 1.6 + i * 2.2;
      return an('fyStep4', 0.5, late, rect(X + i * W, T[i], W + 1, H - T[i] + 40, q[1]) + type('awe', String(i + 1), 66, X + i * W + 24, T[i] + 66, q[2]) + type('awe', q[0], 78, X + i * W + 24 + wide('awe', String(i + 1), 66) + 16, T[i] + 66, q[2], -20));
    }).join('');
    return stage(H, rect(0, 0, 1920, H, CREAM) + at(70, 190, an('fyUp', 0.7, 0.8, type('awe', 'ESSENTIALS', 116, 0, 0, INK, -10))) + at(74, 258, an('fyIn', 0.8, 1.3, type('rom', 'Your First Step', 46, 0, 0, INK, -30))) + at(74, 312, an('fyIn', 0.8, 1.3, type('rom', 'Towards Purpose.', 46, 0, 0, INK, -30))) + blocks +
      '<g style="animation:fyClimb 13s linear 1.6s both"><g transform="scale(.82)">' + show(person({}, 1, { shirt: PINK, walk: true }), 0, 9.4) + show(hop(person({}, 1, { shirt: PINK, up: true }), 0.4), 9.4) + '</g></g>' + at(1790, 26, an('fyLand', 0.7, 9.6, arrow(100, INK))));
  }

  function loveLove() {
    var half = function (x, bg, a, b, c, d, late, name) { return at(x, 0, an(name, 0.5, late, rect(0, 0, 961, 340, bg)) + words([awe(a, c, 128), awe(b, c, 128)], 480, 150, 34, function (g, i) { return an('fyUp', 0.4, late + 0.4 + i * 0.3, g); }) + words([ital(d[0], d[1], 118)], 480, 272, 0, function (g) { return an('fyUp', 0.8, late + 1.3, g); })); };
    return stage(340, half(0, CREAM, 'Love', 'God', INK, ['supremely.', PINK], 0.7, 'fyRise') + half(960, SGREEN, 'Love', 'people', WHITE, ['supernaturally.', CREAM], 3.6, 'fyRise'));
  }

  function prayer() {
    var glow = '<defs><radialGradient id="fyGlow" cy="1" r="1"><stop offset="0" stop-color="#ffd97a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd97a" stop-opacity="0"/></radialGradient></defs>';
    return stage(360, glow + rect(0, 0, 1920, 360, INK) + an('fyIn', 3, 3.6, rect(0, 0, 1920, 360, 'url(#fyGlow)')) + each(16, function (i) { return at(70 + i * 119, 350, '<g style="animation:fyRiseUp ' + (5 + i % 4) + 's linear ' + (3.6 + (i * 7 % 10) * 0.35).toFixed(2) + 's infinite both">' + dot(0, 0, 4 + i % 3 * 2, GOLD) + '</g>'); }) +
      words([awe('Prayer', CREAM, 104), awe('Isn’t', CREAM, 104), awe('Our', CREAM, 104), awe('Last', CREAM, 104), awe('Resort,', CREAM, 104)], 960, 140, 28, function (g, i) { return an('fyIn', 0.9, 1 + i * 0.12, g); }) + words([awe('It’s', CREAM, 122), awe('Our', CREAM, 122), ital('First Response', GOLD, 128)], 960, 290, 34, function (g, i) { return an('fyIn', 1.2, 3.8 + i * 0.4, g); }));
  }

  // One sheep is missing: the shepherd goes, finds it and brings it home.
  function reach() {
    var hill = shape('M0 330Q420 270 900 326T1920 300V460H0Z', '#24523a') + shape('M0 372Q600 336 1200 378T1920 360V460H0Z', '#2f6b46');
    var lamb = function (d) { return '<g class="fx-hover" style="animation-delay:-' + d + 's">' + m.sheep(0, 0, 2) + '</g>'; };
    var shep = function (more) { return hop('<g transform="scale(1.7)">' + m.robed('#8a5a33', '#d8c39a', '#b9794f', line('M34 0V-104Q34-122 48-122Q60-122 58-108', '#5e3b1f', 6) + line('M10-66L32-60', '#8a5a33', 11) + dot(34, -60, 6, '#b9794f') + (more || '')) + '</g>', 0.5); };
    var walk = '<g style="animation:fySeek 14s linear both">' + show(shep(), 0, 6.6) + show('<g transform="scale(-1 1)">' + shep() + '</g>', 6.6) + show(at(-118, 6, '<g transform="scale(-1 1)">' + m.sheep(0, 0, 2) + '</g>'), 7.2) + '</g>';
    return stage(460, rect(0, 0, 1920, 200, 'rgba(18,18,20,.96)') + rect(0, 0, 1920, 6, PINK) + rect(0, 199, 1920, 270, '#16233a') + show(words([awe('Reach', CREAM, 122), awe('the', CREAM, 122), ital('Lost.', PINK, 128)], 960, 146, 34, function (g, i) { return an('fySnap', 0.4, 1 + i * 0.25, g); }), 0, 7.2) + show(words([awe('Disciple', CREAM, 122), awe('the', CREAM, 122), ital('Found.', PINK, 128)], 960, 146, 34, function (g, i) { return an('fySnap', 0.4, 7.3 + i * 0.25, g); }), 7.2) + hill +
      [[120, 396, 0], [250, 412, 0.7], [360, 392, 1.1], [190, 440, 1.5]].map(function (p) { return at(p[0], p[1], lamb(p[2])); }).join('') + show(at(1700, 404, '<g transform="scale(-1 1)">' + lamb(0.3) + '</g>'), 0, 7.2) + at(0, 420, walk));
  }

  // ================= Creative departments, all year =================
  function crewScene(which) { return function (snap) { return T.crewRow(which, snap, function (p) { return '<g transform="scale(.98)">' + face(p, (p.role || p.name || '').length) + '</g>'; }); }; }

  function tally() {
    var w = ['Teachable', 'Authentic', 'Listening', 'Limber', 'Yielded Effort'];
    return stage(430, rect(0, 0, 1920, 430, INK) + rect(0, 0, 1920, 6, RED) + w.map(function (s, i) {
      var late = 1.4 + i * 2, L = s.charAt(0), z = Math.min(50, 340 / wide('sans', s, 1, -20));
      return at(192 + i * 384, 0, rect(-46, 34, 92, 30, '#3a1512', 8) + an('fyIn', 0.12, late, '<ellipse cy="50" rx="140" ry="40" fill="#ff3b2f" opacity=".22"/>' + rect(-46, 34, 92, 30, '#ff3b2f', 8)) + type('sans', L, 280, -wide('sans', L, 280) / 2, 304, '#3c3c45') + an('fyIn', 0.12, late, type('sans', L, 280, -wide('sans', L, 280) / 2, 304, WHITE)) + an('fyUp', 0.4, late + 0.25, type('sans', s, z, -wide('sans', s, z, -20) / 2, 376, '#ff6a5f', -20)));
    }).join(''));
  }

  function soundcheck() {
    var n = 12, board = each(n, function (i) { return at(760 + i * 92, 0, rect(-36, 60, 72, 350, '#26262c', 10) + each(9, function (q) { return '<g style="animation:fyBlink .' + (5 + (i * 3 + q) % 4) + 's steps(1) -' + ((i * 5 + q * 2) % 7) * 0.1 + 's infinite">' + rect(14, 330 - q * 27, 14, 20, q > 7 ? RED : q > 5 ? SUN : GREEN, 3) + '</g>'; }) + rect(-14, 90, 8, 270, '#0d0d0f', 4) + '<g style="animation:fyFader ' + (1.1 + (i % 4) * 0.35) + 's ease-in-out -' + i * 0.4 + 's infinite alternate">' + rect(-28, 300, 36, 40, i % 3 ? CREAM : PINK, 6) + line('M-24 320H4', INK, 4) + '</g>'); });
    var mic = '<g class="fx-hop" style="animation-duration:.42s">' + line('M-16-60V-14M16-60V-14', '#c9ccd3', 9) + shoe(-16) + shoe(16) + shape('M-30-190H30L20-56H-20Z', '#55555f', edge(6)) + '<circle cy="-226" r="58" fill="#c9ccd3" stroke="' + INK + '" stroke-width="6"/>' + line('M-50-246H50M-56-224H56M-50-202H50M-28-272V-180M0-280V-172M28-272V-180', '#8d9099', 3.5) + '<rect x="-46" y="-252" width="92" height="52" rx="26" fill="#c9ccd3"/>' + dot(-20, -234, 11, WHITE) + dot(20, -234, 11, WHITE) + dot(-17, -233, 5, INK) + dot(23, -233, 5, INK) + '<g class="fx-chew"><ellipse cy="-206" rx="13" ry="9" fill="#5a2a22"/></g>' + swing(-26, -150, 0, line('M0 0L-34-26', '#c9ccd3', 9) + glove(-38, -30), 0.42) + swing(26, -150, -0.2, line('M0 0L34-26', '#c9ccd3', 9) + glove(38, -30), 0.42) + '</g>';
    var say = function (s, a, b) { var w = wide('sans', s, 72, -20); return show(at(330, 130, an('fyPop', 0.35, a, shape('M0-70H' + (w + 60) + 'V40H40L-14 84L6 40H0Z', WHITE, edge(6)) + type('sans', s, 72, 30, 12, INK, -20))), a, b); };
    return stage(420, rect(690, 34, 1140, 400, '#3a3a44', 22) + board + at(210, 412, '<g transform="scale(1.25)">' + mic + '</g>') + say('Check.', 1.2, 4) + say('Check.', 4.2, 6.6) + say('One.', 6.8, 8.6) + say('Two!', 8.8, 13.8));
  }

  function spotlight() {
    var beam = '<defs><linearGradient id="fyBeam" x2="0" y2="1"><stop offset="0" stop-color="#fff3cf" stop-opacity=".75"/><stop offset="1" stop-color="#fff3cf" stop-opacity=".3"/></linearGradient></defs>' + shape('M150-60L30 560H270Z', 'url(#fyBeam)') + '<ellipse cx="150" cy="560" rx="122" ry="17" fill="#fff3cf" opacity=".85"/>';
    var lamp = rect(110, -40, 80, 70, '#55555f', 12) + rect(122, 22, 56, 20, '#fff3cf', 6);
    var host = function (o) { return '<g transform="scale(1.35)">' + person({}, 1, o) + '</g>'; };
    var mic1 = sleeve('M-26-98L-38-64M26-98L40-122L18-128', PINK) + glove(-39, -58) + rect(8, -134, 9, 26, BLACK, 3) + dot(12, -136, 8, GREY) + glove(18, -118);
    return stage(60, rect(0, 24, 1920, 50, '#2a2a31') + rect(0, 24, 1920, 5, PINK)) + mover('fyBeamGo', 14.4, 15.6, '0 0 300 580', beam + at(0, 0, lamp)) + '<div style="position:absolute;left:0;bottom:1vw;width:11vw;height:15vw;animation:fyHost 14.4s linear both"><svg viewBox="-106 -286 212 289">' + show(hop(host({ walk: true, shirt: PINK, arms: mic1 }), 0.3), 0, 11.2) + show(host({ shirt: PINK, up: true, mood: 'wide' }), 11.2) + at(0, -190, an('fyFadeOut', 0.7, 12.2, show(line('M-96 0H-72M96 0H72M-70-70L-54-54M70-70L54-54M0-98V-76', GOLD, 9), 11.2), 'linear')) + '</svg></div>';
  }

  function typo() {
    var z = 104, W = function (s) { return wide('sans', s, z, -20); }, all = W('CHRUCH'), x0 = 990 - all / 2, c = { C: 1, H: 1, R: 1, U: 1 }, a = W('CH') - 2, r = adv('sans', 'R') * z / 1000 - 2, u = adv('sans', 'U') * z / 1000 - 2;
    var fixed = type('sans', 'CH', z, x0, 300, WHITE, -20) + at(x0 + a, 300, '<g style="--d:' + u.toFixed(1) + 'px;animation:fySwapUp 1s ease-in-out 7.4s both">' + type('sans', 'R', z, 0, 0, WHITE) + '</g>') + at(x0 + a + r, 300, '<g style="--d:' + (-r).toFixed(1) + 'px;animation:fySwapDown 1s ease-in-out 7.4s both">' + type('sans', 'U', z, 0, 0, WHITE) + '</g>') + type('sans', 'CH', z, x0 + a + r + u, 300, WHITE, -20);
    var screen = rect(560, 20, 860, 340, '#2a2a31', 16) + rect(576, 36, 828, 308, PINK, 8) + type('sans', 'WELCOME TO LOVE', 70, 990 - wide('sans', 'WELCOME TO LOVE', 70, -20) / 2, 150, WHITE, -20) + fixed + line('M700 360L660 430M1280 360L1320 430', '#2a2a31', 14);
    var ring = at(x0 + a + (r + u) / 2, 264, show(an('fyPop', 0.4, 3.4, '<ellipse rx="84" ry="66" fill="none" stroke="' + SUN + '" stroke-width="10"/>'), 3.4, 7.3));
    var op = function (mood, up) { return at(300, 430, '<g transform="scale(1.55)">' + person({}, 5, { headset: true, shirt: '#2f6fae', mood: mood, up: up, arms: up ? null : sleeve('M-26-98L-40-74L-14-66M26-98L40-74L14-66', '#2f6fae') + glove(-12, -64) + glove(12, -64) }) + rect(-70, -62, 140, 70, '#55555f', 6) + rect(-34, -106, 68, 46, '#c9ccd3', 5) + (up ? '' : '') + '</g>'); };
    return stage(430, screen + ring + show(op(), 0, 3.6) + show(op('yikes'), 3.6, 8.5) + show(op('wide', true), 8.5) + each(6, function (i) { return at(470 + i * 14, 120 - i % 3 * 20, ''); }) + [[610, 80], [1370, 90], [620, 310], [1360, 300]].map(function (p, i) { return pop(p[0], p[1], 8.6 + i * 0.15, shape('M0-44Q5-5 44 0Q5 5 0 44Q-5 5-44 0Q-5-5 0-44', SUN)); }).join(''));
  }

  function photoWall(snap) {
    var list = T.mix(snap, 24), turns = Math.max(1, Math.min(4, Math.ceil(list.length / 6)));
    var photo = function (p, i) { var b = (p.name || 'You').split(' '), f = b.shift(); return '<g transform="scale(1.32)"><g style="animation:fySwing ' + (2.2 + i % 3 * 0.3) + 's ease-in-out -' + (i % 5) * 0.4 + 's infinite alternate">' + rect(-98, 8, 196, 252, '#fbfaf5', 5) + rect(-84, 22, 168, 156, [PINK, '#2f6fae', LIME, SUN, '#6b4a86'][i % 5], 3) + at(0, 102, '<g transform="scale(1.75)">' + face(p, i) + '</g>') + txt(0, 209, 25, INK, f, 'middle', 180) + txt(0, 238, 25, INK, b.join(' '), 'middle', 180) + rect(-8, -14, 16, 38, '#c98f52', 3) + '</g></g>'; };
    // Three on each side of the photographer.
    var strip = pages(list, 6, 4, function (six, first) { return six.map(function (p, i) { return at([690, 1230, 415, 1505, 140, 1780][i], [58, 58, 54, 54, 48, 48][i], photo(p, first + i)); }).join(''); });
    var snapper = at(960, 560, '<g transform="scale(1.35)">' + person({}, 3, { shirt: PINK, arms: sleeve('M-26-98L-46-116L-20-134M26-98L46-116L20-134', PINK) }) + rect(-32, -160, 64, 40, BLACK, 7) + rect(-12, -168, 24, 10, BLACK, 3) + '<circle cy="-140" r="16" fill="#55555f" stroke="#c9ccd3" stroke-width="4"/>' + dot(0, -140, 8, '#2f5f92') + glove(-32, -136) + glove(32, -136) + '</g>');
    var flash = [0, 1, 2, 3].slice(0, turns).map(function (g) { var t = 1.7 + g * (LEN - 1) / turns; return at(960, 330, '<g style="animation:fxpoofs .5s ease-out ' + t + 's both">' + shape('M0-150Q14-14 150 0Q14 14 0 150Q-14 14-150 0Q-14-14 0-150', WHITE) + '</g>'); }).join('');
    return stage(560, line('M-20 44Q960 74 1940 44', '#d8c39a', 5) + strip + snapper + flash);
  }

  function stopwatch() {
    var items = ['TIP Time', 'Worship', 'Host', 'Message', 'Post Host'];
    var watch = '<g class="fx-hop" style="animation-duration:.36s">' + [-26, 26].map(function (x, i) { return at(x, -52, '<g class="fx-leg' + (i ? ' late' : '') + '">' + line('M0 0V38', '#c9ccd3', 10) + at(0, 52, shoe(0)) + '</g>'); }).join('') + rect(-14, -272, 28, 30, '#c9ccd3', 5) + rect(-26, -288, 52, 20, PINK, 8) + '<circle cy="-146" r="98" fill="#c9ccd3" stroke="' + INK + '" stroke-width="7"/>' + dot(0, -146, 80, WHITE) + each(12, function (i) { return '<g transform="translate(0 -146) rotate(' + i * 30 + ')">' + line('M0-74V-62', INK, 5) + '</g>'; }) + at(0, -146, '<g style="animation:fxwheel 3s linear infinite">' + shape('M0 0L0-62L16-54Z', PINK, ' opacity=".35"') + line('M0 0V-58', PINK, 7) + '</g>') + dot(-26, -160, 9, INK) + dot(26, -160, 9, INK) + line('M-26-124Q0-98 26-124', INK, 7) + line('M-88-150C-92-270 92-270 88-150', BLACK, 9) + rect(-110, -172, 24, 48, BLACK, 10) + rect(86, -172, 24, 48, BLACK, 10) + swing(-94, -120, 0, line('M0 0L-34 24', '#c9ccd3', 10) + glove(-38, 28), 0.36) + swing(94, -120, -0.2, line('M0 0L36-30', '#c9ccd3', 10) + glove(40, -34), 0.36) + '</g>';
    var y = function (i) { return 118 + i * 62; };
    var sheet = rect(720, 20, 800, 440, '#8a5a33', 16) + rect(744, 44, 752, 420, '#fbfaf5', 6) + rect(1040, 4, 160, 46, '#c9ccd3', 8) + items.map(function (s, i) { return at(800, y(i), '<rect x="0" y="-36" width="42" height="42" rx="7" fill="none" stroke="' + INK + '" stroke-width="5"/>' + type('sans', s, 50, 72, 0, INK, -20) + '<path d="M6-18L20-2L52-46" fill="none" stroke="' + GREEN + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" style="animation:fyDraw .35s ease-out ' + (2.2 + i * 1.8) + 's both"/>'); }).join('');
    return stage(440, sheet + at(420, 426, '<g transform="scale(1.3)">' + watch + '</g>') + at(1330, 250, an('fyPop', 0.5, 11, '<g transform="rotate(-10)">' + '<rect x="-170" y="-66" width="340" height="126" rx="16" fill="#fbfaf5" stroke="' + PINK + '" stroke-width="10"/>' + type('sans', 'ON TIME', 74, -wide('sans', 'ON TIME', 74, -10) / 2, 24, PINK, -10) + '</g>')));
  }

  // The stage crew puts up the word LOVE, a different way for each letter.
  function build() {
    var z = 380, base = 412, L = function (s, c) { return type('sans', s, z, -wide('sans', s, z) / 2, 0, c || CREAM); }, X = [480, 770, 1090, 1380];
    var hand = function (i, x, mood, arms) { return at(x, base, '<g transform="scale(1.2)">' + hop(person({}, i, { shirt: ['#3a3a44', PINK, '#2f6fae', '#1f8a4c'][i % 4], mood: mood, up: !arms, arms: arms, headset: true }), 0.45, -i * 0.2) + '</g>'); };
    var hw = wide('sans', 'E', z), ew = X[3] - hw / 2;
    return stage(440, rect(0, 408, 1920, 40, '#8a5a33') + rect(0, 408, 1920, 6, '#c98f52') +
      at(X[0] - 100, base, an('fyTiltUp', 1.6, 1, at(100, 0, L('L')), 'ease-in-out')) + at(X[1], base, an('fyRollO', 2.4, 3, at(0, -z * 0.363, at(0, z * 0.363, L('O'))), 'ease-out')) +
      at(X[2], base, an('fyLower', 2.4, 5.6, show(line('M-90-270V-1200M90-270V-1200', GREY, 5), 0, 8.4) + L('V'), 'ease-in-out')) +
      at(X[3], base, an('fyIn', 0.3, 7.6, '<g fill="none" stroke="' + CREAM + '" stroke-width="9">' + L('E', 'none') + '</g>')) + '<clipPath id="fyPaint"><rect x="' + ew + '" y="100" width="' + hw + '" height="330" style="animation:fyPaint 2.6s linear 8.4s both"/></clipPath>' + '<g clip-path="url(#fyPaint)">' + at(X[3], base, L('E', PINK)) + '</g>' +
      show(at(ew, 0, '<g style="animation:fyRoller 2.6s linear 8.4s both">' + line('M' + (hw / 2) + ' 0V-46H' + (hw + 40) + 'V20', '#c9ccd3', 8) + rect(0, -14, hw, 34, PINK, 14) + '</g>'), 8.3, 11.1) +
      hand(1, 240, null, sleeve('M-26-98L-44-70M26-98L58-108', PINK) + glove(-45, -64) + glove(64, -110)) + hand(3, 1640, null, sleeve('M26-98L40-66M-26-98L-60-116', '#1f8a4c') + glove(41, -60) + glove(-66, -119)) + show(hand(2, 1790, 'wide'), 0) + show(hand(0, 110, 'wide'), 0) +
      [[330, 70, PINK], [930, 60, GOLD], [1530, 74, LIME]].map(function (p, i) { return pop(p[0], p[1], 11.4 + i * 0.2, loop('fxkick', 0.7, 0, shape('M0-44Q5-5 44 0Q5 5 0 44Q-5 5-44 0Q-5-5 0-44', p[2]))); }).join(''));
  }

  function credits(snap) {
    var y = 0, seen = {}, out = '', groups = [['Worship', 'stage'], ['Communicators', 'communicators'], ['Broadcast', 'broadcast'], ['Production', 'production'], ['Service Management', 'service'], ['Content', 'content']];
    groups.forEach(function (g) {
      var l = T.people(snap, [g[1]]).filter(function (p) { return !seen[p.name] && (seen[p.name] = 1); });
      if (!l.length) return;
      out += type('awe', g[0], 84, 960 - wide('awe', g[0], 84) / 2, y + 60, PINK); y += 112;
      l.forEach(function (p) { out += txt(930, y, 36, '#b9b9c2', job(p), 'end', 780) + txt(990, y, 40, WHITE, p.name, 'start', 780); y += 60; });
      y += 46;
    });
    if (!out) { out = type('sans', 'Thank you!', 120, 960 - wide('sans', 'Thank you!', 120, -30) / 2, 120, WHITE, -30); y = 160; }
    return stage(560, rect(0, 0, 1920, 560, 'rgba(8,8,10,.97)') + '<clipPath id="fyCred"><rect y="136" width="1920" height="424"/></clipPath><g clip-path="url(#fyCred)"><g style="--a:570px;--b:' + (90 - y) + 'px;animation:fyScroll ' + (LEN - 2.4) + 's linear 1s both">' + out + '</g></g>' + rect(0, 0, 1920, 134, '#08080a') + rect(0, 0, 1920, 6, PINK) + words([sans('Today’s', CREAM, 84), ital('Crew', PINK, 90)], 960, 102, 28, function (g, i) { return an('fyUp', 0.4, 0.8 + i * 0.3, g); }));
  }

  // ================= Quirky, all year =================
  function runaway() {
    var cart = '<g class="fx-rattle">' + line('M-70-26H80', '#55555c', 14) + line('M0-30L-34-128M0-30L34-128M0-30V-128', '#6f6f78', 9) + '<g transform="translate(4 -156) scale(1.7)">' + m.camera(false) + '</g>' + [-56, 66].map(function (x) { return at(x, -15, '<g class="fx-wheel" style="animation-duration:.4s">' + dot(0, 0, 15, BLACK) + line('M0-10V10M-10 0H10', GREY, 4) + '<circle r="15" fill="none" stroke="' + GREY + '" stroke-width="3"/></g>'); }).join('') + '</g>';
    var run = function (o) { return '<g class="fx-sprint">' + hop(person({}, 2, o), 0.17) + '</g>'; };
    var puffs = each(5, function (i) { return '<g style="animation:fyDust .7s ease-out ' + (i * 0.14).toFixed(2) + 's infinite">' + dot(-10 + i * 5, -10, 13, '#cfcfd6') + '</g>'; });
    var sweat = each(3, function (i) { return shape('M' + (-52 - i * 13) + '-' + (176 - i * 20) + 'l-15 5l13 7z', '#6fc3ff'); });
    var box = function (inner, name, secs, late) { return '<div style="position:absolute;left:0;bottom:0;width:38vw;height:16.6vw;opacity:0;animation:' + name + ' ' + secs + 's linear ' + late + 's both"><svg viewBox="0 0 640 280">' + inner + '</svg></div>'; };
    return box(at(500, 262, cart) + at(400, 262, puffs) + at(200, 262, sweat + run({ walk: true, mood: 'yikes', headset: true, shirt: PINK, arms: sleeve('M-26-98L-50-120M26-98L62-112', PINK) + glove(-54, -126) + glove(70, -114) })), 'fyRunR', 5.4, 0.4) +
      box(at(150, 262, cart) + at(50, 262, puffs) + at(470, 262, sweat + run({ walk: true, mood: 'yikes', headset: true, shirt: PINK, up: true })), 'fyRunL', 6, 7.2);
  }

  function cable() {
    var ORG = '#ffb866', SHIRT = '#2f6fae';
    // Loops of different sizes thrown at odd angles, with ends sticking out.
    var knot = function (r, n) { return each(n + 5, function (i) { var q = (i * 7919 % 97) / 97, w = (i * 5381 % 89) / 89, x = (q - 0.5) * r * 1.05, y = (w - 0.5) * r * 0.95, a = r * (0.38 + 0.42 * w), b = r * (0.26 + 0.34 * q), d = 'M' + -a + ' 0C' + -a + ' ' + -b * 1.6 + ' ' + a + ' ' + -b * 1.2 + ' ' + a + ' ' + b * 0.2 + 'S' + -a * 0.2 + ' ' + b * 1.7 + ' ' + -a * 0.5 + ' ' + b * 0.4 + (i % 4 ? 'S' + -a * 0.2 + ' ' + -b + ' ' + a * 0.5 + ' ' + -b * 0.3 : 'S' + -a * 1.2 + ' ' + -b + ' ' + -a * 1.5 + ' ' + b * 0.8); return '<g transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ') rotate(' + i * 67 + ')">' + line(d, INK, 17) + line(d, i % 2 ? ORG : ORANGE, 11) + '</g>'; }); };
    var plug = function (x, y, a) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')">' + line('M-6 32V54M6 32V54', '#c9ccd3', 6) + rect(-15, 0, 30, 36, '#55555f', 6) + '</g>'; };
    var coil = function (n, x, y) { return at(x, y, each(n, function (i) { var e = '<ellipse cx="' + i * 6 + '" cy="' + i * 3 + '" rx="40" ry="48" fill="none" stroke="'; return e + INK + '" stroke-width="13"/>' + e + (i % 2 ? ORG : ORANGE) + '" stroke-width="8"/>'; })); };
    var hold = function (n) { return person({}, 0, { headset: true, shirt: SHIRT, arms: '' }) + coil(n, 40, -44) + sleeve('M-26-98L-40-72L6-76M26-98L60-104', SHIRT) + glove(12, -78) + glove(66, -100); };
    var tangled = function (r, n, late) { return an('fyPop', 0.4, late, '<g class="fx-shake">' + line('M-14-40V-12M14-40V-12', DENIM, 17) + shoe(-16) + shoe(12) + at(0, -r - 52, knot(r, n) + glove(-r - 6, -30) + glove(r + 8, 14) + '<ellipse rx="44" ry="25" fill="' + INK + '"/><g class="fx-peek">' + dot(-17, 0, 15, WHITE) + dot(17, 0, 15, WHITE) + dot(-14, 2, 7, INK) + dot(20, 2, 7, INK) + '</g>') + plug(r * 0.9, -r * 0.6, -30) + '</g>'); };
    var puff = function (t) { return each(9, function (i) { return at((Math.cos(i * 0.7) * 80).toFixed(0), (-110 + Math.sin(i * 0.7) * 80).toFixed(0), '<g style="animation:fxpoofs .8s ease-out ' + t + 's both">' + dot(0, 0, 38, i % 2 ? WHITE : '#dcdce2') + '</g>'); }); };
    var tail = 'M-760-4C-600-26-500 14-340-8S-160 6-60-8Q10-14 36 2', loose = show(line(tail, INK, 17) + line(tail, ORANGE, 11), 0, 5);
    return stage(420, at(960, 400, '<g transform="scale(1.4)">' + loose + each(5, function (i) { return show(hold(i + 1), i ? 0.6 + i * 0.75 : 0, i < 4 ? 0.6 + (i + 1) * 0.75 : 5); }) + show(tangled(82, 9, 5), 5, 8.7) + puff(4.85) +
      show(hop(person({}, 0, { headset: true, shirt: SHIRT, mood: 'wide', arms: '' }) + coil(5, 78, -176) + sleeve('M-26-98L-50-132M26-98L58-124', SHIRT) + glove(-52, -138) + glove(60, -132), 0.4), 8.7, 11) + puff(8.55) + show(tangled(104, 13, 11), 11) + puff(10.85) + '</g>'));
  }

  function coffee() {
    var cup = shape('M-46-150H46L36-34H-36Z', WHITE, edge(5)) + shape('M-43-116H43L38-66H-38Z', PINK) + rect(-53, -166, 106, 20, '#55555f', 6) + rect(-42, -178, 84, 14, '#55555f', 6) + dot(-13, -100, 9, WHITE) + dot(13, -100, 9, WHITE) + dot(-10, -100, 4.5, INK) + dot(16, -100, 4.5, INK) + shape('M-12-86H16Q14-72 2-72Q-10-72-12-86Z', INK) +
      each(3, function (i) { return '<path class="fx-steam" style="animation-delay:-' + i * 0.9 + 's" d="M' + (-22 + i * 22) + '-184q-11-12 0-24t0-24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'; });
    var legs = [-16, 16].map(function (x, i) { return at(x, -36, '<g class="fx-leg' + (i ? ' late' : '') + '">' + line('M0 0V24', '#c9ccd3', 8) + shape('M-8 22H8Q22 24 22 36H-8Z', RED, edge(3)) + '</g>'); }).join('');
    var arms = [-1, 1].map(function (s, i) { return swing(s * 42, -96, -i * 0.2, line('M0 0L' + s * 30 + '-30', '#c9ccd3', 8) + glove(s * 33, -35), 0.35); }).join('');
    var z = each(3, function (i) { return at(44 + i * 26, -176 - i * 22, loop('fxsing', 0.8, -i * 0.3, type('sans', i ? 'z' : 'Z', 46 + i * 10, 0, 0, '#9fd3ff'))); });
    var slow = '<g class="fy-drowsy">' + person({}, 4, { walk: true, mood: 'sleepy', shirt: '#6b4a86', headset: true }) + z + '</g>';
    var rays = ''; for (var i = 0; i < 8; i++) { var c = Math.cos(i * Math.PI / 4), s = Math.sin(i * Math.PI / 4); rays += 'M' + (c * 60).toFixed(0) + ' ' + (s * 60).toFixed(0) + 'L' + (c * 84).toFixed(0) + ' ' + (s * 84).toFixed(0); }
    var awake = hop(person({}, 4, { walk: true, mood: 'wide', shirt: '#6b4a86', headset: true, up: true }), 0.2) + at(0, -142, an('fyFadeOut', 0.5, 9.6, line(rays, GOLD, 7), 'linear'));
    var mover = function (name, body) { return '<div style="position:absolute;left:0;bottom:0;width:14vw;height:16vw;animation:' + name + ' 14.4s linear both"><svg viewBox="-110 -250 220 252">' + body + '</svg></div>'; };
    return mover('fySleepy', show(slow, 0, 8.3) + show(awake, 8.3)) + mover('fyCup', '<g class="fx-sprint">' + hop(legs + arms + cup, 0.19) + '</g>');
  }

  function sheepShot() {
    var DARK = '#4a372a';
    var wool = each(12, function (i) { var a = i * Math.PI / 6; return dot((Math.cos(a) * 62).toFixed(0), (-84 + Math.sin(a) * 38).toFixed(0), 28, i % 2 ? WHITE : '#f3efe6'); }) + '<ellipse cy="-84" rx="70" ry="44" fill="#fff"/>';
    var legs = function (walk) { return [-44, -20, 22, 46].map(function (x, i) { var l = line('M0 0V46', DARK, 13); return at(x, -50, walk ? '<g class="fx-leg' + (i % 2 ? ' late' : '') + '" style="animation-duration:.4s">' + l + '</g>' : l); }).join(''); };
    var side = at(96, -118, '<ellipse cx="8" rx="34" ry="24" transform="rotate(18)" fill="' + DARK + '"/><ellipse cx="-24" cy="-8" rx="19" ry="8" fill="' + DARK + '" transform="rotate(-24 -24 -8)"/>' + dot(12, -6, 7, WHITE) + dot(14, -6, 3.5, INK) + dot(-14, -24, 15, WHITE) + dot(4, -26, 13, WHITE));
    var front = at(74, -122, '<ellipse cx="-44" cy="-6" rx="22" ry="10" fill="' + DARK + '" transform="rotate(-14 -44 -6)"/><ellipse cx="44" cy="-6" rx="22" ry="10" fill="' + DARK + '" transform="rotate(14 44 -6)"/><ellipse rx="33" ry="42" fill="' + DARK + '"/><g class="fx-peek">' + dot(-13, -6, 10, WHITE) + dot(13, -6, 10, WHITE) + dot(-13, -4, 4.5, INK) + dot(13, -4, 4.5, INK) + '</g><g class="fx-chew"><ellipse cy="22" rx="17" ry="10" fill="#8a6a50"/>' + line('M-8 23Q0 28 8 23', INK, 3) + '</g>' + dot(-18, -40, 15, WHITE) + dot(2, -46, 17, WHITE) + dot(21, -39, 14, WHITE));
    var bubble = at(-125, -240, an('fyPop', 0.4, 6.9, shape('M0-54H140Q160-54 160-34V26Q160 46 140 46H130L142 78L96 46H0Q-20 46-20 26V-34Q-20-54 0-54Z', WHITE, edge(5)) + type('sans', 'Baa.', 70, 0, 20, INK, -20)));
    var walk = legs(true) + hop(wool + side, 0.4), a = 520, b = 1400, t = 30, h = 425, L = 74;
    var d = 'M' + a + ' ' + (t + L) + 'V' + t + 'H' + (a + L) + 'M' + (b - L) + ' ' + t + 'H' + b + 'V' + (t + L) + 'M' + a + ' ' + (h - L) + 'V' + h + 'H' + (a + L) + 'M' + (b - L) + ' ' + h + 'H' + b + 'V' + (h - L);
    return stage(450, line(d, INK, 15) + line(d, WHITE, 8)) + '<div style="position:absolute;left:0;bottom:1.8vw;width:20vw;height:20vw;animation:fySheep 14.4s linear both"><svg viewBox="-160 -300 320 320">' + show(walk, 0, 5.6) + show(legs() + wool + front, 5.6, 9.8) + show(walk, 9.8) + show(bubble, 0, 9.4) + '</svg></div>';
  }

  // The official badge (kept still, upright and one colour, as the brand sheet asks) with the season's paper blocks.
  function godsBest() {
    return stage(440, rect(0, 0, 1920, 440, CREAM) + [[1430, 70, -9, SBLUE, 1.2], [1540, 120, 5, SGREEN, 1.6], [1670, 160, -5, LIME, 2]].map(function (b) { return at(b[0], b[1], an('fyBlock', 0.7, b[4], '<g transform="rotate(' + b[2] + ')">' + rect(0, 0, 190, 260, b[3]) + '</g>')); }).join('') +
      at(270, 222, an('fyIn', 0.9, 0.8, logo('badge', 330, INK))) + at(530, 206, an('fyUp', 0.7, 2, type('awe', 'Experience God’s Best', 110, 0, 0, INK, -20))) + at(530, 320, an('fyUp', 0.7, 2.6, type('awe', 'For Your Life', 110, 0, 0, INK, -20))));
  }

  // ================= January events, in Creative's looks =================
  function prayerFasting() {
    var flame = '<g class="fx-flame">' + shape('M0 0C-20-6-17-34 0-62C17-34 20-6 0 0Z', '#f3a24a') + shape('M0-3C-9-7-8-22 0-36C8-22 9-7 0-3Z', '#fff1c9') + '</g>';
    return stage(400, '<defs><radialGradient id="fyWarm"><stop offset="0" stop-color="#e97654" stop-opacity=".55"/><stop offset="1" stop-color="#e97654" stop-opacity="0"/></radialGradient></defs>' + rect(0, 0, 1920, 400, '#0b0a09') + '<clipPath id="fyPF"><rect width="1920" height="400"/></clipPath><g clip-path="url(#fyPF)">' + each(3, function (i) { return at(1400 + i * 160, 210 - i % 2 * 40, an('fyIn', 2, 2.4 + i * 1.6, '<g class="fx-glow"><circle r="250" fill="url(#fyWarm)"/></g>')); }) + '</g>' +
      each(3, function (i) { return at(1400 + i * 160, 400, rect(-32, -170 + i % 2 * -40, 64, 180 + i % 2 * 40, '#e9e0cf', 6) + line('M0 ' + (-170 - i % 2 * 40) + 'v-14', '#3a2a1c', 5) + at(0, -182 - i % 2 * 40, an('fyIn', 1.2, 2.4 + i * 1.6, flame, 'ease-in'))); }) +
      at(110, 178, an('fyIn', 1.5, 1, type('awe', '3 Days of Prayer', 150, 0, 0, PAPER, -20))) + at(110, 306, an('fyIn', 1.5, 1.8, type('awe', '& Fasting', 150, 0, 0, PAPER, -20))) + at(790, 306, an('fyIn', 1.5, 3, type('rom', 'January 5-7', 56, 0, 0, PAPER, -30))));
  }

  function sending() {
    var a = each(16, function (i) { return '<g style="animation:fySendOff ' + (3.2 + i % 4 * 0.5) + 's ease-in ' + (3.2 + i * 0.6).toFixed(1) + 's both">' + at(180 + (i * 577) % 1560, 380, arrow(54 + i % 3 * 26, [CREAM, LIME, SPINK][i % 3])) + '</g>'; });
    return stage(360, rect(0, 0, 1920, 360, SBLUE) + '<clipPath id="fySS"><rect width="1920" height="360"/></clipPath><g clip-path="url(#fySS)" opacity=".55">' + a + '</g>' + words([awe('Sending', PAPER, 268), awe('Sunday', PAPER, 268)], 960, 232, 60, function (g, i) { return an('fyUp', 0.7, 1 + i * 0.4, g); }) + at(300, 304, an('fyIn', 0.8, 2.4, badge(PAPER, 0.62))) + at(1790 - wide('rom', 'Sunday, January 10', 62, -30), 326, an('fyIn', 0.8, 2.8, type('rom', 'Sunday, January 10', 62, 0, 0, PAPER, -30))));
  }

  function radiant() {
    var RR = '#c93030';
    var rays = each(18, function (i) { return '<g transform="rotate(' + i * 20 + ')"><g style="animation:fyRay 2.4s ease-in-out ' + (i % 6 * 0.3).toFixed(1) + 's infinite alternate">' + shape('M-9-150L0-1500L9-150Z', PAPER) + '</g></g>'; });
    return stage(400, rect(0, 0, 1920, 400, RR) + '<clipPath id="fyRd"><rect width="1920" height="400"/></clipPath><g clip-path="url(#fyRd)">' + at(1660, 190, an('fyIn', 1.6, 2.6, '<g opacity=".22"><g style="animation:fxwheel 40s linear infinite">' + rays + '</g></g>')) + '</g>' + at(690, 170, an('fyUp', 1.2, 1.1, logo('radiant', 1090))) + at(150, 364, an('fyIn', 0.9, 3.6, type('fig', 'Thursday, January 14', 60, 0, 0, PAPER, -10))) + at(1660, 190, an('fyPop', 0.6, 2.8, logo('radiantMark', 190))));
  }

  function baptism() {
    var wave = function (y, c, d, o) { var p = 'M-400 ' + y; for (var x = -400; x < 2400; x += 200) p += 'q50-22 100 0t100 0'; return '<g style="animation:fyWave ' + d + 's linear infinite">' + shape(p + 'V480H-400Z', c, ' opacity="' + o + '"') + '</g>'; };
    var title = words([awe('Raised', PAPER, 240), awe('to', PAPER, 240), awe('Life', PAPER, 240)], 960, 286, 44, function (g) { return g; });
    return stage(430, rect(0, 0, 1920, 430, '#305090') + at(960, 78, an('fyIn', 1, 0.9, type('rom', 'Baptism Sunday · January 17', 58, -wide('rom', 'Baptism Sunday · January 17', 58, -30) / 2, 0, PAPER, -30))) + '<clipPath id="fyBp"><rect width="1920" height="430"/></clipPath><g clip-path="url(#fyBp)"><g style="animation:fyRaise 3.4s ease-out 2.4s both">' + title + '</g>' + wave(322, '#5f86c4', 9, 0.75) + wave(352, '#456db0', 6.5, 0.9) + wave(388, '#243f75', 5, 1) + each(12, function (i) { return at(560 + (i * 173) % 800, 340, '<g style="animation:fyDrip 1.8s ease-out ' + (3 + i % 6 * 0.22).toFixed(2) + 's both">' + dot(0, 0, 5 + i % 3 * 3, '#cfe0f7') + '</g>'); }) + '</g>');
  }

  function leaders(snap) {
    var cols = [SBLUE, SGREEN, LIME, SPINK];
    var card = function (p, i) { var b = (p.name || 'You').split(' '), f = b.shift(), c = i % 4 === 3 ? INK : PAPER; return '<g transform="rotate(' + [-3, 2, -2, 3][i % 4] + ')">' + rect(-138, 0, 276, 330, cols[i % 4]) + at(0, 124, '<g transform="scale(2.4)">' + face(p, i) + '</g>') + txt(0, 256, 38, c, f, 'middle', 252) + txt(0, 300, 38, c, b.join(' '), 'middle', 252) + '</g>'; };
    return stage(560, rect(0, 0, 1920, 560, CREAM) + at(80, 152, an('fyUp', 0.6, 0.9, type('awe', 'Thank You, Leaders', 152, 0, 0, INK, -20))) + at(1330, 88, an('fyIn', 0.8, 1.8, type('rom', 'All-In Leadership Night', 42, 0, 0, INK, -30))) + at(1330, 142, an('fyIn', 0.8, 2, type('rom', 'Thursday, January 21', 42, 0, 0, INK, -30))) +
      pages(T.mix(snap, 18), 6, 3, function (six, first) { return six.map(function (p, i) { return at(960 + (i - (six.length - 1) / 2) * 312, 204, card(p, first + i)); }).join(''); }));
  }

  // ================= REV Rally =================
  // REV scenes sit on a bar with the event's date.
  function revDate(art, day) {
    var a = 'REV Rally', b = day || 'Wednesday, January 6', w = wide('rev', a, 66) + wide('rev', b, 66) + 60, x = (1920 - w) / 2;
    return '<div style="position:absolute;left:0;right:0;top:0;bottom:4.9vw">' + art + '</div>' + stage(98, rect(0, 0, 1920, 98, INK) + rect(0, 0, 1920, 7, RED) + type('rev', a, 66, x, 74, SUN) + type('rev', b, 66, x + wide('rev', a, 66) + 60, 74, '#fbf2df'));
  }
  // REV's own characters, cut from their Good News Shoes artwork (public/festive-img).
  function img(name, w, h, x, y) { var u = (window.LCDArt.img || {})[name] || '/static/festive-img/' + name + '.png'; return '<image xlink:href="' + u + '" href="' + u + '" x="' + (x || 0) + '" y="' + (y || 0) + '" width="' + w + '" height="' + h + '"/>'; }
  function shoeGuy(h) { return img('shoe', h * 450 / 430, h, -h * 225 / 430, -h); }
  function earthGuy(h) { return img('earth', h * 438 / 430, h, -h * 219 / 430, -h); }
  function strut(body, late) { return '<g style="animation:fyStrut .46s ease-in-out ' + (late || 0) + 's infinite alternate">' + body + '</g>'; }
  function sneakers() {
    return across(92, 25, 1600, [earthGuy, shoeGuy, earthGuy, shoeGuy].map(function (g, i) {
      return at(210 + i * 400, 424, strut(i % 2 ? '<g transform="scale(-1 1)">' + g(380) + '</g>' : g(380), -i * 0.23)) + each(2, function (n) { return at(80 + i * 400, 414, '<g style="animation:fyDust .76s ease-out ' + (i * 0.19 + n * 0.38).toFixed(2) + 's infinite">' + dot(0, 0, 18, '#f4ead6') + '</g>'); });
    }).join(''), 14.2);
  }
  function revLetters() {
    var s = 'REV RALLY', tr = 40, size = Math.min(370, 1660000 / wide('rev', s, 1000, tr)), x = (1920 - wide('rev', s, size, tr)) / 2, n = 0, out = '';
    for (var i = 0; i < s.length; i++) {
      var cw = adv('rev', s[i]) * size / 1000;
      if (s[i] !== ' ') {
        var g = function (dx, w, c) { return '<g stroke="' + c + '" stroke-width="' + w + '" stroke-linejoin="round">' + type('rev', s[i], size, -cw / 2 + dx, -dx, c) + '</g>'; };
        out += at(x + cw / 2, 350, '<g style="animation:fyDrop .9s ease-in ' + (0.5 + n * 0.28).toFixed(2) + 's both"><g style="animation:fyJelly 2.4s ease-in-out ' + (3.6 + n * 0.12).toFixed(2) + 's 4">' + g(-20, 40, INK) + g(-10, 40, INK) + g(0, 40, INK) + g(0, 0, '#fbf2df') + '</g></g>');
        n++;
      }
      x += cw + tr * size / 1000;
    }
    var stars = [[62, 90, RED], [1858, 90, BLUE], [62, 330, SUN], [1858, 330, GREEN]].map(function (a, i) { return pop(a[0], a[1], 3.3 + i * 0.25, loop('fxkick', 0.8, -i * 0.3, shape('M0-50L14-17L50-15L22 8L32 44L0 23L-32 44L-22 8L-50-15L-14-17Z', a[2], edge(9)))); }).join('');
    return '<div style="position:absolute;left:0;bottom:0;width:100vw;animation:fyLeave .6s ease-in 14s both">' + stage(400, stars + out, true) + '</div>';
  }
  function confetti() {
    var cols = [RED, BLUE, SUN, GREEN, PINK, '#fbf2df'], out = '', v = window.innerHeight / window.innerWidth * 100, times = [0.9, 5, 9];
    times.forEach(function (t) {
      for (var i = 0; i < 56; i++) {
        var L = i % 2 === 0, d = rnd(3.8, 5.2), px = rnd(6, 54) * (L ? 1 : -1), c = cols[i % 6], kind = Math.floor(i / 2) % 4, size = rnd(1.8, 3);
        var art = kind === 0 ? rect(-34, -18, 68, 36, c, 4) : kind === 1 ? dot(0, 0, 24, c) : kind === 2 ? line('M-40 12L-20-12L0 12L20-12L40 12', c, 15) : shape('M0-46L13-15L46-14L20 7L29 40L0 21L-29 40L-20 7L-46-14L-13-15Z', c);
        out += '<i style="position:absolute;' + (L ? 'left:9vw' : 'left:89vw') + ';bottom:11vw;width:' + size.toFixed(1) + 'vw;height:' + size.toFixed(1) + 'vw;--x:' + px.toFixed(1) + 'vw;--x2:' + (px * 1.22).toFixed(1) + 'vw;--y:' + (-rnd(v * 0.3, v * 0.88)).toFixed(1) + 'vw;--r:' + rnd(-900, 900).toFixed(0) + 'deg;animation:fyConf ' + d.toFixed(1) + 's linear ' + (t + rnd(0, 0.25)).toFixed(2) + 's both"><svg viewBox="-50 -50 100 100">' + art + '</svg></i>';
      }
    });
    var cannon = function (x, f) { return at(x, 300, '<g transform="scale(' + f + ' 1) rotate(28)">' + times.reduce(function (b, t) { return an('fyKick', 0.5, t - 0.08, b); }, shape('M-34 0L-62-190H62L34 0Z', RED, edge(9)) + shape('M-43-62L-52-122H52L43-62Z', SUN) + '<ellipse cy="-190" rx="62" ry="17" fill="' + INK + '"/>') + '</g>'); };
    // The outline of the official hand, filled from its own outer edge so nothing is redrawn.
    var edge1 = A.logos.revHand[2].split('M').slice(1).map(function (d) { return '<path d="M' + d + '" fill="#fbf2df" stroke="#fbf2df" stroke-width="44" stroke-linejoin="round"/>'; }).join('');
    var hand = at(960, 150, an('fyUp', 0.7, 1.4, loop('fyLift', 0.45, 2.2, '<g transform="scale(.46) translate(-960 -527)">' + edge1 + '</g><g transform="translate(0 6)">' + logo('revHand', 883.2, INK) + '</g>')));
    return out + stage(300, hand + cannon(95, 1) + cannon(1825, -1));
  }

  // [scene, seconds, uses the team]
  function add(list) {
    list.forEach(function (d) {
      var fn = function (snap, turn) {
        LEN = d[1]; if (d[2]) T.startAt(turn);
        var html = d[0](snap || {});
        return d[3] ? html.replace(/animation(-duration|-delay)?:[^;"}]+/g, function (a) { return a.replace(/(-?\d*\.?\d+)s\b/g, function (x, n) { return (n * d[3] / d[1]).toFixed(3) + 's'; }); }) : html;
      };
      fn.ms = (d[3] || d[1]) * 1000;
      F.scenes.push(fn);
    });
  }
  // Event announcements run back to back, so they play quicker than they were drawn (Jozef, Dec 29, 2026):
  // 10 seconds each, 18 with faces. Same seconds as EVENTS in server/festive.js.
  function quick(list) { return list.map(function (d) { return [d[0], d[1], d[2], d[1] > 20 ? 18 : 10]; }); }
  // For festive-year2.js.
  F.year = { an: an, loop: loop, show: show, pop: pop, word: word, adv: adv, wide: wide, type: type, stage: stage, arrow: arrow, edge: edge, across: across, txt: txt, swing: swing, hop: hop, drawn: drawn, face: face, headset: headset, glove: glove, sleeve: sleeve, shoe: shoe, person: person, job: job, isCrew: isCrew, logo: logo, badge: badge, words: words, awe: awe, sans: sans, mover: mover, revDate: revDate, img: img, shoeGuy: shoeGuy, earthGuy: earthGuy, strut: strut, L_UP: L_UP, L_OVER: L_OVER, add: add, quick: quick };
  // Same order as YEAR and EVENTS in server/festive.js, which decide when each one plays.
  add([[launch, 15], [paperPlane, 15], [globe, 15], [lcMark, 14], [missionMentality, 13], [howSent, 14], [ride, 22, 1], [passes, 26, 1], [moreToLife, 13], [godsBest, 14], [www, 14], [fiveS, 16], [thanks, 24, 1], [getTo, 13], [belong, 15], [heart, 22, 1], [essentials, 16], [gameplan, 16], [loveLove, 13], [prayer, 14], [reach, 15],
    [crewScene('worship'), 24, 1], [crewScene('broadcast'), 24, 1], [crewScene('production'), 24, 1], [crewScene('content'), 24, 1], [tally, 16], [soundcheck, 15], [spotlight, 15], [typo, 15], [photoWall, 24, 1], [stopwatch, 15], [build, 16], [credits, 26, 1],
    [runaway, 14], [cable, 15], [coffee, 15], [sheepShot, 15]].concat(quick([[prayerFasting, 15], [sending, 14], [radiant, 14], [baptism, 14], [leaders, 26, 1], [function () { return revDate(sneakers()); }, 15], [function () { return revDate(revLetters()); }, 15], [function () { return revDate(confetti()); }, 15]])));
})();

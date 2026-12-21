/* The silly Christmas scenes. Same order as SILLY in server/festive.js, after
   the scenes in festive.js and festive-more.js. Pre-Encounter only, unless
   Settings says they may play in Live. */
(function () {
  var F = window.LCDFestive, k = F.kit, RED = '#c8322b', PINK = '#F0238D', rnd = k.rnd;
  var line = function (d, c, w, m) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (m || '') + '/>'; };
  var hook = 'M0 34V-14Q0-34 16-34Q32-34 32-16';
  var cane = '<svg viewBox="-12 -46 56 92">' + line(hook, '#fff', 14) + '<path d="' + hook + '" fill="none" stroke="' + RED + '" stroke-width="14" stroke-dasharray="9 10"/></svg>';
  function elfToot() {
    var G = '#1f8a4c', SKIN = '#f0c3a0';
    var hand = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="7.5" fill="' + SKIN + '"/>'; };
    var cheeks = '<circle cx="45" cy="57" r="6.5" fill="#ff7f8f"/><circle cx="67" cy="56" r="5.5" fill="#ff7f8f"/>';
    // Legs, then everything above them, so he can bend at the hips.
    var parts = function (front, still) { var h = k.elfBase(G, RED, front, still), i = h.indexOf('<path d="M26 74Q'); return [h.slice(0, i), h.slice(i)]; };
    var walk = parts(line('M36 84Q50 104 66 98', G, 12) + hand(68, 97)).join('');
    // Standing up, playing innocent: eyes off to the side, whistling, hands together in front. Only the tunic gives him away.
    var t = parts(cheeks + '<circle cx="50" cy="48" r="6.5" fill="#fff"/><circle cx="64" cy="48" r="6" fill="#fff"/><circle cx="53" cy="45.5" r="3.2" fill="#1c120a"/><circle cx="67" cy="45.5" r="3.2" fill="#1c120a"/>' + '<circle cx="57" cy="62" r="6" fill="' + SKIN + '"/><path d="M50 60h14v7h-14z" fill="' + SKIN + '"/><ellipse cx="59" cy="63" rx="3" ry="3.6" fill="#7a3b2b"/>' + line('M34 84Q42 100 58 98M62 84Q70 94 62 98', G, 11) + hand(60, 99), true);
    var toot = t[0] + '<g class="fx-rump"><path d="M27 88Q8 94 11 112Q16 122 32 116Z" fill="' + G + '"/></g>' + t[1];
    // Upright: a wink, a grin with his tongue out, and a shrug.
    var c = parts(cheeks + '<circle cx="50" cy="48" r="5" fill="' + SKIN + '"/>' + line('M45 49Q50 43 55 49', '#1c120a', 3) + '<circle cx="62" cy="47" r="3.8" fill="#1c120a"/><circle cx="63.5" cy="45.5" r="1.3" fill="#fff"/>' + '<path d="M46 58Q56 62 67 57Q64 71 55 70Q48 69 46 58Z" fill="#7a3b2b"/><path d="M53 65Q58 61 62 65Q63 75 57 75Q52 74 53 65Z" fill="#ff7f8f"/>' +
      line('M30 82Q10 88 4 72', G, 12) + hand(3, 69) + line('M64 82Q84 88 90 72', G, 12) + hand(91, 69), true).join('');
    var run = parts(line('M34 84Q18 92 14 104', G, 12) + hand(13, 105) + line('M60 84Q78 90 86 78', G, 12) + hand(88, 76)).join('');
    var pose = function (n, b) { return '<div class="p' + n + '"><svg viewBox="-10 -20 110 180">' + b + '</svg></div>'; };
    var dust = '';
    // Everything leaves his backside in one tight jet, then fans out and scatters.
    var spot = function (min, late) {
      var d = min + (47 - min) * Math.pow(Math.random(), 0.75), a = rnd(-0.1, 0.95), x = -d * Math.cos(a), y = -d * Math.sin(a), n = rnd(3, 8);
      return 'left:' + x.toFixed(1) + 'vw;top:' + y.toFixed(1) + 'vw;--x:' + (-x).toFixed(1) + 'vw;--y:' + (-y).toFixed(1) + 'vw;--nx:' + (-x - n).toFixed(1) + 'vw;--ny:' + (-y + rnd(-0.16, 0.08) * n).toFixed(1) + 'vw;--dx:' + (x * 0.2 + rnd(-3, 3)).toFixed(1) + 'vw;--dy:' + (y * 0.2 + rnd(-3, 2)).toFixed(1) + 'vw;--r:' + rnd(-260, 260).toFixed(0) + 'deg;animation-delay:' + late.toFixed(2) + 's';
    };
    for (var i = 0; i < 100; i++) {
      var s = i % 4 ? rnd(0.3, 1.1) : rnd(1.2, 2), col = [RED, '#fff', PINK, '#fff', '#ff9bb0'][i % 5];
      dust += '<i style="width:' + s.toFixed(1) + 'vw;height:' + s.toFixed(1) + 'vw;background:' + col + ';' + spot(3, 4 + (i / 100) * 1.7) + '"></i>';
    }
    for (i = 0; i < 16; i++) dust += '<b style="' + spot(9, 4.05 + i * 0.1) + '"><span style="transform:rotate(' + i * 47 + 'deg)">' + cane + '</span></b>';
    for (i = 0; i < 9; i++) dust += '<u style="background:' + ['#fff', '#ffc2d0', '#ff9bb0'][i % 3] + ';--py:' + rnd(-2.2, 1).toFixed(1) + 'vw;animation-delay:' + (3.95 + i * 0.19).toFixed(2) + 's"></u>';
    return '<div class="fx-dust">' + dust + '</div><div class="fx-tooter">' + pose(1, walk) + pose(2, toot) + pose(3, c) + pose(4, run) + '</div>' + k.snow(12);
  }
  function deerDrop() {
    var out = '', speed = 122 / 13;
    for (var i = 0; i < 7; i++) {
      var x = 10 + i * 12.5, t = (x + 15.2) / speed;
      out += '<b class="fx-plunk" style="left:' + x + 'vw;animation-delay:' + t.toFixed(2) + 's"><span style="transform:rotate(' + [78, -70, 96, 60, -84, 82, -62][i] + 'deg)">' + cane + '</span></b>';
    }
    return out + '<div class="fx-dropper"><svg viewBox="-6 -34 146 150">' + k.deer(PINK) + '</svg></div>' + k.snow(14);
  }
  F.scenes.push(elfToot, deerDrop);
})();
(function () {
  var F = window.LCDFestive, k = F.kit, m = F.more, snow = k.snow, at = k.at, leg = k.leg, deer = k.deer, gift = k.gift, elf = k.elfBase, cross = k.cross;
  var anim = m.anim, rect = m.rect, dot = m.dot, line = m.line, shape = m.shape, each = m.each;
  var RED = '#c8322b', GREEN = '#1f8a4c', PINK = '#F0238D', CREAM = '#EEE4D3', GOLD = '#ffd97a', BLUE = '#6fc3ff', INK = '#26332b', WOOD = '#8a5a33', DARK = '#5e3b1f', SKIN = '#f0c3a0', EYE = '#1c120a';

  // ---- helpers ----
  function stage(body, flakes) { return '<div class="fx-rise" style="left:0;width:100vw;height:44vw">' + body + '</div>' + snow(flakes || 10); }
  // One drawing on the stage: left/bottom/width in vw, vb = its viewBox.
  function act(left, bottom, w, vb, svg, cls, css) {
    var v = vb.split(' ');
    return '<div class="' + (cls || '') + '" style="position:absolute;left:' + left + 'vw;bottom:' + bottom + 'vw;width:' + w + 'vw;height:' + (w * v[3] / v[2]).toFixed(2) + 'vw;' + (css || '') + '"><svg viewBox="' + vb + '">' + svg + '</svg></div>';
  }
  // Visible only between two times (seconds). Works inside an SVG.
  function show(body, from, to) { var b = to == null ? body : anim('fx-out', body, to); return from ? anim('fx-swap', b, from) : b; }
  function hand(x, y, c) { return dot(x, y, 7.5, c || SKIN); }
  function wide(x, y, r) { return dot(x, y, r, '#fff') + dot(x, y, r * 0.38, EYE); }
  var noEyes = dot(50, 48, 5, SKIN) + dot(62, 48, 5, SKIN);
  var shut = noEyes + line('M45 47Q50 53 55 47M58 47Q62 53 67 47', EYE, 2.8);
  var shock = wide(48, 46, 9) + wide(66, 46, 8.5) + dot(57, 62, 6, SKIN) + '<ellipse cx="58" cy="64" rx="4.5" ry="6" fill="#7a3b2b"/>';
  var stars = each(4, function (i) { return anim('fx-orbit', shape('M0-9L2.6-2.6L9 0L2.6 2.6L0 9L-2.6 2.6L-9 0L-2.6-2.6Z', GOLD), -i * 0.4); });
  function burst(n, r, c) { return each(n, function (i) { var a = (i / n) * Math.PI * 2, q = r * (0.6 + (i % 3) * 0.2); return dot((Math.cos(a) * q).toFixed(0), (Math.sin(a) * q).toFixed(0), 4 + (i % 3) * 2, c); }); }
  function snowBody(scarf, head, hat) {
    return dot(0, -42, 45, '#fff') + dot(0, -108, 33, '#fff') + dot(4, -98, 3.6, INK) + dot(5, -114, 3.6, INK) + dot(5, -60, 3.6, INK) + line('M-32-112L-66-92M-52-101l-14 4', WOOD, 6) + line('M32-112L64-96M50-104l14-6', WOOD, 6) + at(0, -152, dot(0, 0, 25, '#fff') + head) + at(0, -130, m.scarfArt(scarf)) + (hat === false ? '' : at(0, -170, m.hatArt()));
  }

  // ---- slapstick ----
  function sneeze() {
    var calm = dot(-4, -6, 3.2, INK) + dot(12, -6, 3.2, INK) + line('M-6 12q10 8 18 1', INK, 3);
    var build = line('M-9-5q5-5 9 0M7-5q5-5 9 0', INK, 3) + '<ellipse cx="4" cy="13" rx="5" ry="6" fill="' + INK + '"/>';
    var choo = line('M-9-10L-1-6L-9-2M17-10L9-6L17-2', INK, 3) + '<ellipse cx="5" cy="13" rx="9" ry="7" fill="' + INK + '"/>';
    var gone = wide(-5, -7, 6.5) + wide(12, -7, 6.5) + '<ellipse cx="4" cy="14" rx="4" ry="5" fill="' + INK + '"/>' + dot(4, 1, 2.5, '#c9d6e2');
    var body = snowBody(RED, show(calm, 0, 2.2) + show(build, 2.2, 4.4) + show(choo, 4.4, 5.2) + show(gone, 5.2, 11.2) + show(calm, 11.2));
    return stage(act(25, 0, 15, '-70 -215 150 220', anim('fx-achoo', body), 'fx-waddle') +
      act(34, 13, 13, '-60 -60 120 120', burst(22, 56, '#fff'), 'fx-spray') +
      act(32.4, 15, 3.4, '0 -8 34 16', shape('M0-6L34 0L0 7Z', '#ff8a1f'), 'fx-nose'));
  }
  function chimney() {
    var bricks = rect(-74, 0, 148, 190, '#5f2419') + each(8, function (r) { return each(5, function (i) { var x = -72 + i * 38 - (r % 2) * 19, a = Math.max(-72, x), b = Math.min(72, x + 34); return b > a ? rect(a, 4 + r * 23, b - a, 19, ['#a8442f', '#93392a', '#b34f37'][(r + i) % 3], 2) : ''; }); });
    var boot = function (x, late) { return at(x, 6, '<g class="fx-kick" style="animation-delay:' + late + 's">' + line('M0 0V-52', RED, 24) + line('M-10-46H10', '#fff', 10) + shape('M-14-50H14V-82H34Q38-100 18-102H-14Z', '#1d1d22') + '</g>'); };
    var santa = shape('M-52 90C-56 20-36-12 0-14C36-12 56 20 52 90Z', RED) + line('M-40 20L-66-26M40 20L66-26', RED, 22) + dot(-68, -32, 12, '#fff') + dot(68, -32, 12, '#fff') + dot(0, -40, 28, SKIN) + shape('M-30-42C-38 14-14 26 0 26C14 26 38 14 30-42C20-22-20-22-30-42Z', '#fff') + line('M-13-26Q0-34 13-26', '#fff', 9) + dot(0, -34, 6, '#e59a86') + dot(-10, -44, 3.2, EYE) + dot(10, -44, 3.2, EYE) + shape('M-9-18Q0-8 9-18Z', '#7a3b2b') + shape('M-28-54C-24-96 30-104 44-62Q24-74 28-54Z', RED) + dot(46, -58, 9, '#fff') + line('M-28-54H28', '#fff', 13);
    return stage(act(38, 0, 24, '-130 -150 260 340', show('<g transform="translate(0 0)">' + anim('fx-suck', boot(-22, 0) + boot(22, -0.17), 6.2) + '</g>', 0, 7.2) + '<g>' + show(anim('fx-jackbox', santa, 7.4), 7.4) + '</g>' + at(0, -30, anim('fx-poofs', burst(18, 95, '#fff'), 7.4)) + at(0, 20, bricks) + rect(-90, 0, 180, 26, '#7d3324', 4) + shape('M-96 4Q-90-14-62-10Q-46-20-22-10Q4-20 26-10Q50-20 68-10Q92-14 96 4Q92 16 76 10Q64 22 50 10Q30 18 14 10Q-6 22-24 10Q-44 18-60 10Q-84 20-96 4Z', '#fff')), 24);
  }
  function tangled() {
    var cols = [PINK, GOLD, '#30d158', BLUE, '#ff5a4f'];
    var wire = 'M-150 96Q-110 116-74 98T0 92Q18 84 24 44L38 80L52 42L66 82L80 44L88 66Q106 66 110 44Q92 20 84 0Q100-24 118-6';
    var pts = [[-146, 97], [-112, 106], [-74, 98], [-38, 90], [0, 92], [24, 46], [38, 78], [52, 44], [66, 80], [80, 46], [104, 60], [88, 14], [100, -14], [118, -6]];
    return cross('-170 -34 330 152', 14.5, anim('fx-hop', deer() + line(wire, '#2f6b46', 3.5) + pts.map(function (p, i) { var c = cols[i % 5]; return at(p[0], p[1], anim('fx-bulb', dot(0, 6, 12, c).replace('/>', ' opacity=".3"/>') + shape('M0 15C-7 11-6 0 0 0S7 11 0 15Z', c), -i * 0.35)); }).join('')) + line('M106 19L118 21', '#87552d', 4)) + snow(14);
  }
  function penguin(scarf) {
    return shape('M10 44L-14 32L-8 50L-16 60L12 58Z', '#ff9d2e') + shape('M6 46C10 14 70 10 112 26C130 34 128 62 108 66C70 76 14 76 6 46Z', '#2c3040') + shape('M20 56C40 44 90 44 112 56C104 70 40 76 20 56Z', '#fff') + dot(122, 36, 23, '#2c3040') + '<ellipse cx="130" cy="42" rx="14" ry="12" fill="#fff"/>' + shape('M142 36L160 42L141 48Z', '#ff9d2e') + dot(128, 48, 3.5, '#ff9bb0') + line('M102 24Q112 44 104 62', scarf, 11) + line('M102 28L78 14', scarf, 10) + shape('M56 40Q40 18 22 14Q30 40 50 50Z', '#454b60');
  }
  function pileup() {
    var ends = [[44, 0.2, 0, PINK, 1.4], [40, 5.6, 14, GREEN, 3.1], [47, 10.2, -16, BLUE, 4.8], [42.5, 15.4, 8, RED, 6.5]];
    return stage(ends.map(function (e, i) {
      var eyes = show(dot(131, 34, 3.2, '#111'), 0, e[4] + 1) + show(line('M126 30l9 8M135 30l-9 8', '#111', 3), e[4] + 1);
      return act(e[0], e[1], 15, '-20 0 185 80', penguin(e[3]) + eyes, 'fx-pile', '--r:' + e[2] + 'deg;--y:' + (e[1] - 0.2) + 'vw;animation-delay:' + e[4] + 's');
    }).join('') + act(47, 21.5, 11, '-70 -26 140 52', show(stars, 8), '') + '<div style="position:absolute;left:0;right:0;bottom:0;height:.5vw;background:#cfe6f5;opacity:.7"></div>');
  }
  function chase() {
    var glass = '<g class="fx-hop">' + leg(26, 118, 34, '#e8f4fc', 7, 0, RED) + leg(50, 118, 34, '#e8f4fc', 7, 1, RED) + shape('M0 0H78L70 120H8Z', '#cfe6f5').replace('/>', ' opacity=".35"/>') + shape('M3 30H75L69 116H9Z', '#fff') + line('M-2-2L8 120H70L80-2', '#e8f4fc', 5) + line('M52 26L66-34', RED, 8) + line('M22 48L38 56M64 48L50 56', INK, 5) + dot(34, 64, 5, INK) + dot(54, 64, 5, INK) + line('M32 86Q44 76 56 86', INK, 4.5) + line('M74 60L112 40M74 76L112 84', '#e8f4fc', 7) + dot(114, 39, 7, '#fff') + dot(114, 85, 7, '#fff') + '</g>';
    var man = '<mask id="fxBite"><rect x="-40" y="-40" width="200" height="220" fill="#fff"/><g fill="#000"><circle cx="20" cy="2" r="12"/><circle cx="36" cy="-6" r="11"/><circle cx="8" cy="14" r="9"/></g></mask><g mask="url(#fxBite)">' + m.gingerMan(PINK, true) + '</g>' + wide(41, 20, 7) + wide(58, 20, 7) + dot(47, 34, 9, '#b8713a') + '<ellipse cx="48" cy="35" rx="5.5" ry="6.5" fill="#4a2814"/>';
    return cross('0 -44 430 200', 15, at(20, -2, glass) + at(310, 24, '<g class="fx-hop">' + man + '</g>') + each(8, function (i) { return anim('fx-puff', dot(290 - (i % 3) * 10, 40 + (i % 4) * 16, 3.5, '#b8713a'), i * 0.28); })).replace('fx-cross', 'fx-cross fx-quick') + snow(12);
  }
  function catTree() {
    var C = '#e08a3c', D = '#b9682a';
    var balls = [[0, -210, PINK], [-26, -160, GOLD], [24, -150, BLUE], [-44, -96, RED], [6, -100, '#fff'], [46, -90, PINK], [-60, -44, BLUE], [-14, -40, GOLD], [36, -36, RED]];
    var tree = rect(-12, -26, 24, 26, '#7a4a2b') + shape('M0-280L46-200H28L68-126H46L90-22H-90L-46-126H-68L-28-200H-46Z', GREEN) + line('M-34-186Q6-164 36-196M-56-114Q8-84 58-124', GOLD, 5) + balls.map(function (b) { return dot(b[0], b[1], 9, b[2]); }).join('') + shape('M0-306L7-287L27-286L11-273L17-254L0-265L-17-254L-11-273L-27-286L-7-287Z', GOLD);
    var cat = '<g class="fx-tail">' + line('M-34-14C-70-10-78-44-64-62', C, 14) + '</g>' + shape('M-40 0C-46-60-24-92 4-92C34-92 42-50 38 0Z', C) + shape('M-14 0C-16-34-4-56 8-56C20-56 26-30 24 0Z', CREAM) + line('M-34-40l16 4M-36-24l16 2', D, 5) + '<ellipse cx="-10" cy="-3" rx="15" ry="8" fill="' + CREAM + '"/>' +
      shape('M-22-120L-26-154L0-138L24-154L28-118Z', C) + '<ellipse cx="2" cy="-112" rx="33" ry="28" fill="' + C + '"/>' + line('M-4-138v12M6-138v12', D, 5) + '<ellipse cx="4" cy="-101" rx="14" ry="10" fill="' + CREAM + '"/>' + shape('M0-107H9L4.5-101Z', '#ff9bb0') + line('M4.5-101Q0-95-4-98M4.5-101Q9-95 13-98', INK, 2.2) + line('M-12-103l-24-5M-12-99l-24 3M20-103l24-5M20-99l24 3', '#fff', 1.6);
    var look = function (dx) { return '<ellipse cx="-9" cy="-116" rx="7.5" ry="8" fill="#d8f07a"/><ellipse cx="17" cy="-116" rx="7.5" ry="8" fill="#d8f07a"/><ellipse cx="' + (-9 + dx) + '" cy="-116" rx="3" ry="6.5" fill="#111"/><ellipse cx="' + (17 + dx) + '" cy="-116" rx="3" ry="6.5" fill="#111"/>'; };
    return stage(act(52, 0, 22, '-120 -310 240 312', tree, 'fx-timber') +
      act(32.5, 0, 17, '-100 -160 190 164', cat + show(look(4), 0, 3.1) + show(look(0), 3.1, 4) + show(look(4), 4, 7.2) + show(look(0), 7.2) + '<g transform="translate(26 -58)">' + anim('fx-paw', line('M0 0L52-6', C, 15) + dot(56, -6, 9, CREAM)) + '</g>') +
      act(52.5, 5.9, 2.2, '-12 -14 24 26', dot(0, 0, 11, RED) + rect(-4, -14, 8, 5, GOLD), 'fx-roller'), 12);
  }
  function yeti() {
    var fur = 'M-120 330L-128 250L-150 256L-140 200L-162 196L-138 140L-156 128L-122 84L-134 62L-94 34L-92 8L-54 4L-40-22L-8-10L16-30L38-6L72-12L82 18L118 28L120 60L152 82L140 118L168 144L150 180L174 214L152 240L170 280L150 330Z';
    var Y = '#eef4fa', S = '#7fb2d9';
    var face = '<ellipse cx="0" cy="98" rx="66" ry="56" fill="' + S + '"/>' + wide(-24, 84, 17) + wide(24, 84, 17) + '<ellipse cx="0" cy="106" rx="9" ry="6" fill="#33536e"/>' + shape('M-34 118Q0 150 34 118Q30 152 0 152Q-30 152-34 118Z', '#33536e') + shape('M-20 124L-14 138L-8 127ZM20 124L14 138L8 127Z', '#fff') + line('M-46 58L-14 62M46 58L14 62', Y, 10);
    var body = shape(fur, Y) + line('M-60 210l-8 24M-20 220l-6 26M26 216l-4 26M70 206l-4 26', '#c9d9e8', 6) + face + at(6, 10, '<g transform="rotate(8)">' + shape('M-52-2C-46-66 40-84 78-20Q50-40 50 0Z', RED) + dot(80, -14, 15, '#fff') + line('M-54 0H50', '#fff', 21) + '</g>');
    return '<div class="fx-yeti">' + '<svg viewBox="-260 -80 440 410">' + '<g transform="translate(-104 210)"><g class="fx-wave">' + line('M0 0L-66-78', Y, 52) + '<ellipse cx="-80" cy="-98" rx="30" ry="32" fill="' + S + '"/>' + line('M-98-122l-8-20M-80-130v-22M-62-124l8-20M-54-100l22-10', S, 15) + '</g></g>' + body + '</svg></div>' + snow(30);
  }
  function llama() {
    var L = '#f3e6cf', D = '#d9c3a0';
    var legs = function (c) { return leg(-52, -58, 54, D, 13, 1, DARK) + leg(38, -58, 54, D, 13, 0, DARK) + leg(-34, -58, 54, c, 13, 0, DARK) + leg(56, -58, 54, c, 13, 1, DARK); };
    var body = '<g fill="' + L + '">' + each(7, function (i) { return '<circle cx="' + (-52 + i * 18) + '" cy="' + (-86 + (i % 2) * 7) + '" r="28"/>'; }) + '<circle cx="-78" cy="-96" r="13"/>' + each(6, function (i) { return '<circle cx="' + (62 + (i % 2) * 6) + '" cy="' + (-100 - i * 19) + '" r="20"/>'; }) + '</g>' + rect(-30, -122, 56, 42, PINK, 6) + line('M-30-108H26M-30-94H26', GOLD, 5) + line('M44-116Q66-106 88-120', RED, 12);
    var hat = '<g transform="rotate(-6)">' + shape('M-26-24C-22-66 34-74 46-30Q28-42 26-24Z', RED) + dot(48, -26, 9, '#fff') + line('M-26-24H26', '#fff', 13) + '</g>';
    var ears = shape('M-20-20L-30-48L-8-30ZM20-20L30-48L8-30Z', D);
    var side = at(70, -214, ears + '<ellipse cx="6" cy="0" rx="27" ry="23" fill="' + L + '"/><ellipse cx="32" cy="8" rx="18" ry="12" fill="' + D + '"/>' + dot(12, -6, 4, EYE) + line('M36 14h12', DARK, 3) + dot(46, 3, 2, DARK) + hat);
    var front = at(66, -214, ears + '<ellipse rx="28" ry="26" fill="' + L + '"/>' + wide(-13, -6, 7) + wide(13, -6, 7) + shape('M-21-13H-5V-7H-21ZM5-13H21V-7H5Z', L) + '<g class="fx-chew"><ellipse cy="14" rx="17" ry="12" fill="' + D + '"/>' + dot(-5, 9, 2, DARK) + dot(5, 9, 2, DARK) + line('M-9 18Q0 22 9 17', DARK, 3) + line('M9 17l18 8', '#7fb84a', 3) + '</g>' + hat);
    return '<div class="fx-llama"><svg viewBox="-110 -290 250 296">' + show(legs(L), 0, 4.2) + '<g class="fx-still">' + show(legs(L), 4.2, 10.4) + '</g>' + show(legs(L), 10.4) + body + show(side, 0, 4.4) + show(front, 4.4, 10.2) + show(side, 10.2) + '</svg></div>' + snow(12);
  }

  // ---- production humor ----
  function cableTrip() {
    var carry = elf(GREEN, RED, line('M36 84Q56 104 88 104', GREEN, 12) + hand(90, 104));
    var down = elf(GREEN, RED, noEyes + line('M45 44l9 9M54 44l-9 9M58 44l9 9M67 44l-9 9', EYE, 2.8) + line('M50 82L62 52', GREEN, 12) + hand(63, 48), true);
    var gifts = [[56.2, 4.2, 6.4, 5, RED, GOLD, 20, 24, 95], [56.6, 9.2, 5.6, 4.4, BLUE, '#fff', 12, 14.5, -190], [57, 13.6, 4.8, 4, PINK, '#fff', 26, 33, 200], [57.4, 17.6, 4, 3.4, GREEN, '#fff', 8, 7, 180]];
    return stage('<svg style="position:absolute;left:0;bottom:0;width:100vw;height:6vw" viewBox="0 0 1000 60">' + line('M0 52C200 44 360 56 520 50Q548 20 580 50C700 58 860 44 1000 52', '#4a4a55', 7) + '<g transform="rotate(-8 470 50)">' + rect(446, 42, 40, 16, '#c9ccd3', 2) + '</g></svg>' +
      act(48, 0.4, 11.6, '-10 -20 116 180', show(carry, 0, 4.6) + show(down, 4.6), 'fx-tripper') +
      gifts.map(function (g) { return act(g[0], g[1], g[2], '-4 ' + (126 - g[3] / g[2] * 80 - 20) + ' 88 ' + (g[3] / g[2] * 80 + 22), gift(0, 80, g[3] / g[2] * 80, g[4], g[5]), 'fx-gift', '--mx:' + g[6] + 'vw;--ex:' + g[7] + 'vw;--ey:' + (g[1] - 0.6) + 'vw;--r:' + g[8] + 'deg'); }).join('') + act(64, 10, 8, '-70 -26 140 52', show(stars, 5.4, 11.5)), 8);
  }
  function board(from, to) {
    var strips = each(9, function (i) { return line('M' + (152 + i * 22) + ' 150V214', '#111', 5) + '<g transform="translate(' + (152 + i * 22) + ' 182)">' + show(at(0, 0, rect(-8, -22, 16, 12, RED, 3)), 0, to) + show(at(0, 0, rect(-8, 4 + (i % 3) * 5, 16, 12, i % 3 ? CREAM : PINK, 3)), to) + '</g>'; });
    var bars = function (c, s) { return each(12, function (i) { return '<g transform="translate(' + (262 + i * 7) + ' 108)">' + (s ? rect(0, -8 - (i % 3) * 5, 5, 8 + (i % 3) * 5, c) : '<g class="fx-meter" style="animation-duration:.13s;animation-delay:-' + (i * 0.05) + 's">' + rect(0, -42, 5, 42, i % 2 ? '#ff453a' : c) + '</g>') + '</g>'; }); };
    return rect(252, 60, 100, 56, '#1d1d22', 6) + show(bars(GOLD), 0, to) + show(bars('#30d158', true), to) + line('M302 116v10', '#1d1d22', 10) + shape('M136 122H362L372 226H126Z', '#3d3d46') + strips + rect(118, 224, 262, 14, '#1d1d22', 4) + rect(140, 238, 16, 32, '#1d1d22') + rect(340, 238, 16, 32, '#1d1d22');
  }
  function asleep() {
    var wake = 8.4;
    var sleep = elf(RED, GREEN, shut + '<circle class="fx-bubble" cx="72" cy="58" r="8" fill="#cfe6f5" opacity=".8"/>', true), i = sleep.indexOf('<path d="M26 74Q');
    var up = elf(RED, GREEN, shock + line('M30 82L8 50M64 82L92 46', RED, 12) + hand(7, 46) + hand(94, 42), true);
    var z = each(3, function (n) { return at(168 + n * 14, 84 - n * 8, anim('fx-note', '<text font-family="Arial, sans-serif" font-weight="800" font-size="' + (22 + n * 7) + '" fill="#fff">Z</text>', n * 0.9)); });
    return k.rise('0 -60 390 330', 25, 21.15, board(0, wake) + at(26, 42, show(sleep.slice(0, i) + '<g transform="rotate(48 46 112)"><g class="fx-snore">' + sleep.slice(i) + '</g></g>' + line('M74 100L104 92', RED, 12) + hand(106, 92), 0, wake), 1.2) + show(z, 0, wake) + at(26, 42, show(anim('fx-jolt', up, wake), wake), 1.2) + show(line('M150 14V-16', GOLD, 9) + dot(150, 30, 5.5, GOLD), wake, 11), 37.5) + snow(10);
  }
  function tapeEater() {
    var strand = each(4, function (i) { var x = [24, 34, 74, 82][i]; return shape('M' + (x - 6) + ' 0h12v26h-12z', '#8b8b96'); });
    var chew = '<g class="fx-chew">' + '<circle cx="133" cy="44" r="15" fill="#8b8b96"/><circle cx="133" cy="44" r="7" fill="#0e0e0f"/>' + '</g>';
    return stage(rect0(20, 0, 60, 0.9, '#8b8b96') + act(37, 1.3, 19, '-6 -34 158 150', '<g class="fx-still">' + show(deer(GREEN), 0, 11) + '</g>' + show(deer(GREEN), 11) + show(chew, 0, 4.6) + show(line('M126 36Q140 60 128 84', '#8b8b96', 9), 4.6) + show(at(108, 20, wide(3, 0, 7)), 5, 11), 'fx-strain') +
      act(37, 0.4, 19, '-6 0 158 26', strand, 'fx-strands') + act(37, 3, 19, '-6 -34 158 150', show(line('M24 110Q-10 96-30 112T-90 104', '#8b8b96', 12), 11), 'fx-strain'), 12);
  }
  function rect0(l, b, w, h, c) { return '<div style="position:absolute;left:' + l + 'vw;bottom:' + b + 'vw;width:' + w + 'vw;height:' + h + 'vw;background:' + c + ';border-radius:.2vw"></div>'; }
  function runaway() {
    var cam = '<g class="fx-rattle">' + rect(-8, 0, 16, 78, '#55555c', 4) + rect(-15, 40, 30, 44, '#33333a', 6) + shape('M-46 104L-14 80H14L46 104Z', '#33333a') + '<g transform="translate(0 -14) scale(1.35)">' + m.camera(true) + '</g></g>' + [-36, 36].map(function (x) { return at(x, 112, anim('fx-wheel', dot(0, 0, 12, '#1d1d22') + line('M0-8V8M-8 0H8', CREAM, 3))); }).join('') + line('M-46 96Q-90 80-130 108T-190 116', '#4a4a55', 6);
    var run = function (front) { return elf(PINK, GREEN, m.ELF_COMMS + front); };
    var grab = run(line('M40 80L92 66M56 84L98 84', PINK, 12) + hand(96, 65) + hand(102, 84) + dot(57, 62, 6, SKIN) + '<ellipse cx="58" cy="62" rx="5" ry="5" fill="#7a3b2b"/>');
    var flee = run(shock + line('M34 84Q14 92 10 78M60 84Q84 92 88 78', PINK, 12) + hand(9, 74) + hand(90, 74));
    return '<div class="fx-away">' + act(14, 0, 24, '-190 -70 260 196', cam) + act(0, 0, 10.4, '-10 -20 116 180', '<g class="fx-sprint">' + grab + '</g>') + '</div>' +
      '<div class="fx-back">' + act(14, 0, 10.4, '-10 -20 116 180', '<g class="fx-sprint">' + flee + '</g>') + act(-14, 0, 24, '-190 -70 260 196', cam) + '</div>' + snow(12);
  }
  function melting() {
    var face = show(dot(-4, -6, 3.2, INK) + dot(12, -6, 3.2, INK) + line('M-6 12q10 8 18 1', INK, 3), 0, 4) + show(wide(-6, -6, 6) + wide(12, -6, 6) + line('M-6 15q9-7 18 0', INK, 3), 4) + shape('M4 0L34 6L4 9Z', '#ff8a1f');
    var hat = m.hatArt(), set = m.headset();
    return stage(act(44, 0, 24, '-150 -330 300 340', anim('fx-heat', shape('M-20-268L-110 0H110L20-268Z', GOLD).replace('/>', ' opacity=".3"/>')) + rect(-34, -330, 68, 14, '#8d9099', 3) + rect(-24, -318, 48, 52, '#33333a', 9) + '<ellipse cy="-266" rx="24" ry="7" fill="' + GOLD + '"/>' +
      '<g class="fx-puddle"><ellipse cy="0" rx="112" ry="13" fill="#cfe6f5"/></g>' + anim('fx-melt', snowBody(PINK, face, false)) + each(5, function (i) { return at([-30, 26, -14, 34, 6][i], [-140, -128, -80, -70, -150][i], anim('fx-sweat', shape('M0-9Q8 3 0 7Q-8 3 0-9Z', '#8fd0f5'), 2.4 + i * 0.5)); }) +
      '<g transform="translate(0 -170)">' + anim('fx-sink', hat) + '</g><g transform="translate(0 -152)">' + anim('fx-sink2', set) + '</g>' + show(at(-8, -14, anim('fx-peek', wide(-12, 0, 7) + wide(12, 0, 7))), 11)), 6);
  }
  function coffee() {
    var mug = function (x, y) { return at(x, y, rect(-11, -12, 22, 24, '#fff', 4) + line('M11-5q10 5 0 11', '#fff', 4) + dot(0, 0, 5, PINK) + anim('fx-steam', line('M-4-18q-5-6 0-11M5-18q-5-6 0-11', '#fff', 3))); };
    var hold = elf(RED, GREEN, line('M36 84Q56 104 72 92', RED, 12) + mug(82, 84) + hand(74, 91), true);
    var sip = elf(RED, GREEN, shut + line('M36 84Q62 96 72 72', RED, 12) + mug(78, 60) + hand(74, 71), true);
    var buzz = elf(RED, GREEN, wide(46, 44, 14) + wide(71, 44, 13) + line('M46 63L51 67L56 63L61 67L66 63', '#7a3b2b', 3.5) + line('M34 84L14 70M60 84L82 70', RED, 12) + hand(12, 68) + hand(84, 68), true);
    var zoom = elf(RED, GREEN, wide(46, 44, 14) + wide(71, 44, 13) + shape('M46 60Q57 78 69 60Z', '#7a3b2b') + line('M40 80L92 60M36 84L8 96', RED, 12) + hand(95, 59) + hand(6, 97));
    var dizzy = elf(RED, GREEN, dot(50, 47, 9, '#fff') + dot(67, 47, 9, '#fff') + line('M50 47m0 0a3 3 0 0 1 3 3a6 6 0 0 1-9-3a7 7 0 0 1 8-6M67 47m0 0a3 3 0 0 1 3 3a6 6 0 0 1-9-3a7 7 0 0 1 8-6', EYE, 2) + line('M50 63q6-4 13 1', '#7a3b2b', 3) + line('M34 84Q24 104 28 116M62 84Q74 104 68 116', RED, 12) + hand(28, 118) + hand(68, 118), true);
    var trail = each(1, function () { return line('M-120 40H-30M-150 78H-24M-110 112H-34', '#fff', 6).replace('/>', ' opacity=".55"/>'); });
    return stage(act(44, 0, 12, '-10 -20 116 180', show(hold, 0, 2.4) + show(sip, 2.4, 4) + show('<g class="fx-buzz">' + buzz + '</g>', 4, 5.8) + show('<g class="fx-sprint">' + zoom + '</g>' + trail, 5.8, 11) + show('<g class="fx-woozy">' + dizzy + '</g>' + at(46, -8, stars), 11), 'fx-zoom'), 10);
  }

  [sneeze, chimney, tangled, pileup, chase, catTree, yeti, llama, cableTrip, asleep, tapeEater, runaway, melting, coffee].forEach(function (s) { F.scenes.push(s); });
})();

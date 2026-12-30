/* The second year-round set: Love Church, creative departments, team faces, quirky,
   February's theme (Love People) and more dated events. Same order as YEAR2, MONTHS and
   EVENTS2 in server/festive.js. Uses the helpers of festive-year.js. */
(function () {
  var F = window.LCDFestive, Y = F.year, k = F.kit, m = F.more, T = F.team, at = k.at;
  var rect = m.rect, dot = m.dot, line = m.line, shape = m.shape, each = m.each;
  var an = Y.an, loop = Y.loop, show = Y.show, pop = Y.pop, wide = Y.wide, type = Y.type, stage = Y.stage, arrow = Y.arrow, edge = Y.edge, across = Y.across, txt = Y.txt, swing = Y.swing, hop = Y.hop, face = Y.face, glove = Y.glove, sleeve = Y.sleeve, person = Y.person, logo = Y.logo, words = Y.words, awe = Y.awe;
  var GREEN = '#417e55', BLUE = '#335d8d', PINK = '#e49296', PAPER = '#f3f2f1', CORAL = '#e97654', RED = '#db4b3e', INK = '#181818', CREAM = '#efe7d8', GOLD = '#ffd97a', WHITE = '#fff', GREY = '#8d9099', STEEL = '#c9ccd3', DARKG = '#2a2a31', BLACK = '#1d1d22';
  var FIVE = [BLUE, GREEN, CORAL, PINK, RED], n0 = 0;

  // ---- helpers ----
  // Its own keyframes: css like '0%{transform:..}100%{..}'
  function mv(css, secs, late, body, ease, times) { var id = 'fz' + (++n0); return '<style>@keyframes ' + id + '{' + css + '}</style><g style="animation:' + id + ' ' + secs + 's ' + (ease || 'ease-in-out') + ' ' + (late || 0) + 's ' + (times || 1) + ' both">' + body + '</g>'; }
  function mid(font, s, size, cx, y, c, track) { return type(font, s, size, cx - wide(font, s, size, track) / 2, y, c, track); }
  function fit(font, s, size, max, track) { return Math.min(size, size * max / wide(font, s, size, track)); }
  function clip(id, body, x, y, w, h) { return '<clipPath id="' + id + '"><rect x="' + (x || 0) + '" y="' + (y || 0) + '" width="' + (w || 1920) + '" height="' + h + '"/></clipPath><g clip-path="url(#' + id + ')">' + body + '</g>'; }
  function two(p) { var b = String(p.name || 'You').split(' '), f = b.shift(); return [f, b.join(' ')]; }
  function names(p, y, size, c, max) { var b = two(p); return txt(0, y, size, c, b[0], 'middle', max) + txt(0, y + size * 1.08, size, c, b[1], 'middle', max); }
  function heartArt(s, c, more) { return '<path transform="scale(' + s / 100 + ')" d="M0 42C-70-6-48-52-22-50C-8-49 0-36 0-28C0-36 8-49 22-50C48-52 70-6 0 42Z" fill="' + c + '"' + (more || '') + '/>'; }
  function star(s, c, more) { return '<path transform="scale(' + s / 50 + ')" d="M0-50L14-17L50-15L22 8L32 44L0 23L-32 44L-22 8L-50-15L-14-17Z" fill="' + c + '"' + (more || '') + '/>'; }
  function burst(x, y, t, n, r, cols) { return each(n, function (i) { var a = i * 6.283 / n + (i % 3) * 0.2, q = r * (0.6 + (i * 37 % 50) / 100); return at(x, y, mv('0%{opacity:0;transform:translate(0,0) scale(.3)}8%{opacity:1}100%{opacity:0;transform:translate(' + (Math.cos(a) * q).toFixed(0) + 'px,' + (Math.sin(a) * q * 0.8 + 60).toFixed(0) + 'px) rotate(' + (i * 97 % 720) + 'deg)}', 2, t + i % 4 * 0.05, i % 3 ? rect(-9, -5, 18, 10, cols[i % cols.length], 2) : dot(0, 0, 8, cols[i % cols.length]), 'ease-out')); }); }
  function say(x, y, s, a, b, size, right) { var z = size || 60, w = wide('sans', s, z, -20) + 50; return show(at(x, y, an('fyPop', 0.35, a, '<g transform="scale(' + (right ? -1 : 1) + ' 1)">' + shape('M0-' + z + 'H' + w + 'V' + z * 0.55 + 'H44L-10 ' + (z * 0.55 + 42) + 'L10 ' + z * 0.55 + 'H0Z', WHITE, edge(6)) + '</g>' + type('sans', s, z, right ? 25 - w : 25, z * 0.16, INK, -20))), a, b); }

  // ================= Love Church =================
  // The 5S Life as passport stamps: a closed cover, the photo page, then two page turns.
  function passport() {
    var W = 384, H = 540, NAVY = '#14284b', GILT = '#dcb765', R = 24;
    var leaf = function (d, c, more) { return shape(d < 0 ? 'M0 0H-' + (W - R) + 'Q-' + W + ' 0-' + W + ' ' + R + 'V' + (H - R) + 'Q-' + W + ' ' + H + '-' + (W - R) + ' ' + H + 'H0Z' : 'M0 0H' + (W - R) + 'Q' + W + ' 0 ' + W + ' ' + R + 'V' + (H - R) + 'Q' + W + ' ' + H + ' ' + (W - R) + ' ' + H + 'H0Z', c, more); };
    // Security printing: fine crossing waves around a faint seal.
    var waves = function (c, y0, amp) { var d = ''; for (var y = y0; y < H - 50; y += 17) d += 'M18 ' + y + 'q29 ' + -amp + ' 58 0t58 0t58 0t58 0t58 0t58 0'; return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="1.6"/>'; };
    var paper = waves('#e7b9b4', 62, 20) + waves('#a9c3dc', 66, -20) + at(W / 2, H / 2, '<g opacity=".08">' + logo('omaha', 300, NAVY) + '</g>');
    var visa = function (d, n) { return leaf(d, '#f7f0e4') + at(d < 0 ? -W : 0, 0, paper + mid('sans', 'VISAS', 25, W / 2, 40, NAVY, 60) + type('sans', String(n), 24, d < 0 ? 24 : W - 24 - wide('sans', String(n), 24), H - 20, NAVY)) + shape(d < 0 ? 'M0 0H-34V' + H + 'H0Z' : 'M0 0H34V' + H + 'H0Z', 'rgba(60,40,20,.09)'); };
    // Photo page: portrait, details and the two machine-readable lines.
    var field = function (l, v, x, y) { return txt(x, y, 15, '#5b6a86', l, 'start') + txt(x, y + 26, 22, INK, v, 'start', 150); };
    var chev = function (t) { while (t.length < 30) t += '<'; return t; };
    var idPage = leaf(-1, '#eaf0f3') + at(-W, 0, paper + mid('sans', 'PASSPORT', 30, W / 2, 46, NAVY, 40) + rect(24, 72, 152, 196, '#c9d9e6', 6) + clip('fyPpF', '<g transform="translate(100 366) scale(1.42)">' + person({}, 1, { shirt: RED }) + '</g>', 24, 72, 152, 196) +
      field('TYPE', 'P', 194, 92) + field('NAME', 'LOVE CHURCH', 194, 150) + field('PLACE OF ISSUE', 'OMAHA', 194, 208) + field('DESTINATION', 'SENT', 24, 300) + field('YEAR', '2027', 194, 300) + at(300, 350, '<g opacity=".8">' + logo('omaha', 112, RED) + '</g>') +
      rect(0, 412, W, 92, WHITE) + [chev('P<OMALOVE<<CHURCH'), chev('LC27<5S<LIFE<<SENT')].map(function (t, i) { return '<text x="16" y="' + (450 + i * 36) + '" font-family="Courier New, Courier, monospace" font-weight="700" font-size="21" fill="' + INK + '" textLength="' + (W - 32) + '" lengthAdjust="spacing">' + T.esc(t) + '</text>'; }).join('')) + shape('M0 0H-34V' + H + 'H0Z', 'rgba(60,40,20,.09)');
    var cover = leaf(1, NAVY) + shape('M0 0H20V' + H + 'H0Z', '#0e1d38') + at(W / 2 + 8, 0, mid('sans', 'LOVE CHURCH', 42, 0, 86, GILT, 60) + at(0, 254, logo('badge', 236, GILT)) + mid('sans', 'PASSPORT', 50, 0, 440, GILT, 90) + '<rect x="-27" y="468" width="54" height="34" rx="5" fill="none" stroke="' + GILT + '" stroke-width="4"/>' + line('M-27 485H-11M11 485H27', GILT, 4) + '<circle cy="485" r="10" fill="none" stroke="' + GILT + '" stroke-width="4"/>');
    // Ink stamps, each its own shape, like different borders.
    var ring = function (d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linejoin="round"/>'; };
    var box = function (w, h, r) { return 'M' + (r - w) + ' ' + -h + 'H' + (w - r) + 'L' + w + ' ' + (r - h) + 'V' + (h - r) + 'L' + (w - r) + ' ' + h + 'H' + (r - w) + 'L' + -w + ' ' + (h - r) + 'V' + (r - h) + 'Z'; };
    var oval = function (x, y) { return 'M' + -x + ' 0A' + x + ' ' + y + ' 0 1 1 ' + x + ' 0A' + x + ' ' + y + ' 0 1 1 ' + -x + ' 0Z'; };
    var hexa = function (x, y) { return 'M' + -x + ' 0L' + -x * 0.62 + ' ' + -y + 'H' + x * 0.62 + 'L' + x + ' 0L' + x * 0.62 + ' ' + y + 'H' + -x * 0.62 + 'Z'; };
    var stamp = function (s, c, x, y, r, t, kind) {
      var o = { box: [box(160, 82, 0), box(148, 70, 0), 270], oval: [oval(168, 104), oval(153, 90), 262], hex: [hexa(174, 100), hexa(156, 86), 246], tab: [box(160, 86, 26), box(147, 73, 21), 266], round: [oval(150, 150), oval(133, 133), 214] }[kind], big = kind === 'round';
      return at(x, y, '<g opacity=".88"><g transform="rotate(' + r + ')">' + an('fyStampIn', 0.4, t, ring(o[0], c, 8) + ring(o[1], c, 3) + mid('awe', s, fit('awe', s, big ? 104 : 72, o[2], -10), 0, big ? 28 : 26, c, -10) + mid('sans', big ? 'OMAHA' : 'ARRIVED', 20, 0, big ? -78 : -46, c, 60) + (big ? at(-24, 46, arrow(48, c)) : '') + mid('sans', big ? '2027' : 'OMAHA 2027', 21, 0, big ? 118 : 58, c, 40), 'ease-in') + '</g></g>');
    };
    // A sheet turning over the spine: its right side folds away, then its left side lands.
    var away = function (t, body) { return show(mv('to{transform:scaleX(0)}', 0.35, t, body, 'ease-in'), 0, t + 0.35); }, over = function (t, body) { return show(mv('from{transform:scaleX(0)}', 0.35, t + 0.35, body, 'ease-out'), t + 0.35); };
    var back = function (d) { return at(0, 0, '<g transform="translate(0 -9)">' + leaf(d, NAVY).replace('<path ', '<path transform="scale(1.03 1.0335)" ') + '</g>'); };
    var stitch = line('M0 14V' + (H - 14), '#b9a88a', 3, ' stroke-dasharray="14 12"');
    var book = back(1) + over(2, back(-1)) + visa(1, 5) + stamp('Sent', RED, 194, 268, 9, 11.6, 'round') +
      away(8.9, visa(1, 3) + stamp('Spirit-Led', '#b8502f', 192, 330, -9, 7.4, 'hex')) +
      away(5.4, visa(1, 1) + stamp('Surrendered', BLUE, 190, 250, -10, 3.7, 'box')) +
      over(2, idPage) + over(5.4, visa(-1, 2) + stamp('Surrounded', GREEN, -194, 200, 8, 6.4, 'oval')) + over(8.9, visa(-1, 4) + stamp('Self-Fed', '#7b4f8c', -194, 330, -7, 10, 'tab')) +
      an('fyIn', 0.1, 2.7, stitch, 'linear') + away(2, '<g transform="translate(0 -9) scale(1.03 1.0335)">' + cover + '</g>');
    // Closed, it sits in the middle; it slides over as it opens.
    return stage(600, rect(0, 0, 1920, 600, CORAL) + at(90, 262, an('fyUp', 0.7, 0.8, type('awe', 'The 5S', 196, 0, 0, PAPER, -20))) + at(90, 446, an('fyUp', 0.7, 1.1, type('awe', 'Life', 196, 0, 0, PAPER, -20))) + at(1320, 30, mv('from{transform:translateX(' + -W / 2 + 'px)}to{transform:translateX(0)}', 0.7, 2, an('fyPop', 0.6, 0.6, book))));
  }

  // Downtown Omaha at night from the Council Bluffs side of the river, left to right: Mutual of Omaha
  // (kept small and dim on purpose: Jozef doesn't want it as the focus), World-Herald building, WoodmenLife,
  // Union Pacific Center, First National Bank Tower, AT&T building, the arena, Bob Kerrey bridge.
  // Union Pacific's windows light up into the official L© logo.
  function cityLights() {
    var G = 520, WARM = '#ffd98a', COOL = '#cfe4ff';
    // Lit windows: a grid in a box, `on` of every 10 lit, in two groups (one of them twinkles).
    var win = function (x, y, w, h, cw, ch, gw, gh, on, c, late, seed) {
      var A = '', B = '', n = seed * 31;
      for (var yy = y; yy + ch <= y + h; yy += ch + gh) for (var xx = x; xx + cw <= x + w; xx += cw + gw) { n = (n * 73 + 41) % 1009; if (n % 10 < on) { var d = 'M' + xx.toFixed(1) + ' ' + yy.toFixed(1) + 'h' + cw + 'v' + ch + 'h-' + cw + 'z'; if (n % 3) A += d; else B += d; } }
      return an('fyIn', 0.9, late, shape(A, c)) + an('fyIn', 0.9, late + 0.8, '<g style="animation:fyBlink 5s ease-in-out -' + seed % 5 + 's infinite">' + shape(B, c) + '</g>');
    };
    var ups = function (list, y0, y1, c, w, late) { return an('fyIn', 1.2, late, line(list.map(function (x) { return 'M' + x + ' ' + y0 + 'V' + y1; }).join(''), c, w, ' style="stroke-linecap:butt"')); };
    var back = [[0, 90, 96], [84, 70, 130], [236, 90, 110], [560, 84, 128], [1348, 60, 120], [1440, 74, 96]].map(function (q, i) { return rect(q[0], G - q[2], q[1], q[2], '#18223d') + win(q[0] + 8, G - q[2] + 10, q[1] - 14, q[2] - 14, 7, 8, 8, 9, 3, WARM, 0.8 + i * 0.15, i + 3); }).join('');
    var mutual = shape('M150 ' + G + 'V300Q152 236 162 212H224Q234 236 236 300V' + G + 'Z', '#1b2846') + line('M178 214V' + G + 'M208 214V' + G, '#24345a', 3) + win(158, 240, 72, 270, 6, 5, 8, 11, 1, '#8fa9d0', 1.6, 7);
    var herald = shape('M284 ' + G + 'V372L330 344H508L552 372V' + G + 'Z', '#3a3530') + [382, 404, 426, 448, 470, 492].map(function (y) { return rect(296, y, 244, 9, '#1d1a18'); }).join('') + win(300, 383, 238, 118, 15, 7, 5, 15, 5, WARM, 1.2, 11);
    var woodmen = rect(612, 180, 112, G - 180, '#4b4a4d') + ups([624, 635, 646, 657, 668, 679, 690, 701, 712], 226, G, '#e9e2d0', 4.5, 1.4) + rect(612, 180, 112, 40, '#26262b') + rect(626, 168, 84, 12, '#26262b') + win(619, 236, 100, 280, 5, 6, 6, 11, 3, WARM, 1.9, 5);
    var first = shape('M1204 ' + G + 'V208H1216V150H1228V96H1240V72H1302V96H1314V150H1326V208H1338V' + G + 'Z', '#3b3a42') + shape('M1204 208H1216V' + G + 'H1204ZM1326 208H1338V' + G + 'H1326Z', '#2c2b33') + ups([1222, 1234, 1246, 1258, 1271, 1284, 1296, 1308, 1320], 214, G, '#e8c98a', 3.5, 1.8) + ups([1234, 1246, 1258, 1271, 1284, 1296, 1308], 154, 214, '#f6dda0', 4, 2.1) + ups([1246, 1258, 1271, 1284, 1296], 80, 154, '#fff0c4', 6, 2.4) + an('fyIn', 0.8, 2.6, rect(1240, 70, 62, 7, '#fff6dc') + rect(1228, 150, 12, 5, '#fff0c4') + rect(1302, 150, 12, 5, '#fff0c4')) + win(1218, 222, 106, 290, 6, 7, 6, 9, 4, WARM, 2.2, 13);
    var att = rect(1378, 300, 92, G - 300, '#33302f') + rect(1392, 284, 64, 16, '#33302f') + line('M1410 284V246M1424 284V214M1438 284V250M1402 262H1446M1404 246H1444', '#6a6a72', 4) + an('fyIn', 0.3, 2.4, '<g style="animation:fyBlink 1.6s steps(1) infinite">' + dot(1424, 212, 5, '#ff4a3a') + '</g>') + win(1386, 312, 80, 200, 9, 9, 8, 11, 4, WARM, 1.7, 17);
    var arena = shape('M1330 ' + G + 'V452Q1480 396 1660 418L1668 ' + G + 'Z', '#2b3650') + line('M1330 452Q1480 396 1660 418', '#5f7fb5', 5) + an('fyIn', 1, 2.6, rect(1362, 474, 286, 34, '#3f6ea8') + each(12, function (i) { return rect(1366 + i * 24, 474, 17, 34, COOL); }));
    // Union Pacific Center: a wide glass front; its lit windows make the logo.
    var ux = 762, uy = 262, uw = 404, uh = G - uy, cell = 15, lw = 346, lh = lw * 0.663, x0 = ux + (uw - lw) / 2, y0 = uy + 16, groups = [], dim = '';
    for (var r = 0; r * cell < lh; r++) for (var c = 0; c * cell < lw; c++) { var g = (c * 7 + r * 13 + (c * r) % 5) % 30, d = 'M' + (x0 + c * cell + 1.2).toFixed(1) + ' ' + (y0 + r * cell + 1.2).toFixed(1) + 'h12.6v12.6h-12.6z'; groups[g] = (groups[g] || '') + d; dim += d; }
    var lit = groups.map(function (d2, i) { return an('fyIn', 0.25, 3.6 + i * 0.21, shape(d2, '#ffe9a8')); }).join('');
    var logoLit = '<g clip-path="url(#fyLc)">' + rect(x0, y0, lw, lh, '#3f4a4c') + lit + '</g>';
    var up = rect(ux + 60, uy - 20, uw - 120, 22, '#1f4a55') + rect(ux, uy, uw, uh, '#1c5663') + rect(ux, uy, uw, 5, '#4f97a5') + shape(dim, '#17444f') + logoLit;
    // The bridge: two lit masts with fans of cables over an S-shaped deck.
    var mast = function (x, y, h, late) { var cab = ''; for (var i = 1; i < 10; i++) cab += 'M' + x + ' ' + (y - h + 4) + 'L' + (x - i * 13) + ' ' + (y + 2) + 'M' + x + ' ' + (y - h + 4) + 'L' + (x + i * 13) + ' ' + (y + 2); return an('fyIn', 1.4, late, line(cab, '#dbe9ff', 1.6, ' opacity=".8"')) + line('M' + x + ' ' + (y + 40) + 'V' + (y - h), '#8a93a8', 9) + an('fyIn', 0.8, late, line('M' + x + ' ' + (y + 30) + 'V' + (y - h), WHITE, 6)); };
    var bridge = line('M1580 500C1650 516 1660 498 1722 496S1830 506 1940 486', '#5b647c', 11) + an('fyIn', 1, 3.2, line('M1580 496C1650 512 1660 494 1722 492S1830 502 1940 482', '#7fb8ff', 4)) + mast(1706, 497, 176, 2.8) + mast(1846, 496, 186, 3.1);
    var town = back + mutual + herald + woodmen + att + first + up + arena;
    // Water: soft streaks under each lit building, and the logo upside down in it.
    var streaks = [[668, '#e9e2d0', 60, 2], [1271, '#ffe2a0', 92, 2.6], [420, WARM, 40, 1.8], [1424, WARM, 34, 2.4], [1505, COOL, 44, 2.8], [1706, WHITE, 74, 3], [1846, WHITE, 78, 3.2], [193, '#8fa9d0', 26, 2]].map(function (q, n) { return an('fyIn', 1.4, q[3], '<g opacity=".5" style="animation:fyNudge ' + (1.6 + n % 3 * 0.4) + 's ease-in-out infinite alternate">' + each(7, function (i) { return line('M' + (q[0] - 26 + i % 2 * 9 + i * 1.5) + ' ' + (G + 14 + i * 12) + 'h' + (52 - i * 3 - i % 2 * 12), q[1], 3.5, ' opacity="' + (0.9 - i * 0.11).toFixed(2) + '"'); }) + '</g>'); }).join('');
    var mirror = clip('fyRv', an('fyIn', 2.5, 9.6, '<g opacity=".3"><g transform="translate(0 ' + (G + (y0 + lh) * 0.42 + 6).toFixed(1) + ') scale(1 -.42)">' + '<path transform="translate(' + x0 + ' ' + y0 + ') scale(' + lw / 1000 + ')" d="' + window.LCDArt.logos.lc[2] + '" fill="#ffe9a8" fill-rule="evenodd"/></g></g>'), 0, G + 6, 1920, 100);
    var stars = each(34, function (i) { return dot((i * 397) % 1920, 16 + (i * 53) % 150, 1.6 + i % 2, WHITE); });
    return stage(620, '<defs><linearGradient id="fyNight" x2="0" y2="1"><stop offset="0" stop-color="#0b1226"/><stop offset=".6" stop-color="#1c2a55"/><stop offset="1" stop-color="#55416f"/></linearGradient><linearGradient id="fyRiver" x2="0" y2="1"><stop offset="0" stop-color="#1a2443"/><stop offset="1" stop-color="#0a1020"/></linearGradient><radialGradient id="fyUpGlow"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".42"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient><clipPath id="fyLc"><path transform="translate(' + x0 + ' ' + y0 + ') scale(' + lw / 1000 + ')" clip-rule="evenodd" d="' + window.LCDArt.logos.lc[2] + '"/></clipPath></defs>' + rect(0, 0, 1920, G, 'url(#fyNight)') + stars + town + an('fyIn', 2, 9.6, '<ellipse cx="' + (ux + uw / 2) + '" cy="' + (uy + uh / 2) + '" rx="340" ry="210" fill="url(#fyUpGlow)"/>', 'linear') +
      rect(0, G, 1920, 100, 'url(#fyRiver)') + streaks + mirror + each(46, function (i) { return '<ellipse cx="' + (i * 43 - 10) + '" cy="' + (G - 2) + '" rx="' + (24 + i % 3 * 7) + '" ry="' + (9 + i % 4 * 4) + '" fill="#0d1a1c"/>'; }) + rect(0, G, 1920, 8, '#0a1214') + bridge);
  }

  // Love Church Elkhorn South, from photos of the front: charcoal and silver metal panels with the pink
  // sign over the doors, the dark brick wing with tall windows on the left, the black canopy on the right.
  function doorsOpen() {
    var G = 596, SIGN = '#ee2a7b', CHAR = '#3f454d', SILV = '#aeb5bd', BRICK = '#2b2d32', GLASS = '#22303c', WARM = '#ffe6ad';
    var panel = function (x, w, c) { return rect(x, 226, w, G - 226, c) + each(Math.floor(w / 9), function (i) { return line('M' + (x + 5 + i * 9) + ' 228V' + G, 'rgba(0,0,0,.17)', 2); }); };
    // Sanctuary volume and the concrete corner with the pink L, behind.
    var behind = rect(250, 196, 1240, 200, '#8b9197') + each(12, function (i) { return line('M' + (330 + i * 100) + ' 196V396', '#7a8086', 3); }) + rect(250, 190, 1240, 9, BRICK) + rect(-10, 236, 330, G - 236, '#9a9fa4') + line('M110 236V' + G + 'M215 236V' + G, '#868b91', 3) + rect(-10, 230, 330, 9, BRICK) +
      '<g transform="translate(72 284) scale(.27)">' + shape(Y.L_UP, SIGN) + shape(Y.L_OVER, SIGN) + '</g>';
    var bricks = ''; for (var r = 0; r < 13; r++) bricks += 'M300 ' + (358 + r * 18) + 'H640';
    var wing = rect(300, 340, 340, G - 340, BRICK) + line(bricks, '#383b41', 2) + rect(294, 332, 352, 11, '#17181b') + each(4, function (i) { return at(322 + i * 80, 392, rect(0, 0, 54, 176, '#0f1114') + rect(4, 4, 46, 168, GLASS) + rect(4, 4, 46, 168, WARM).replace('/>', ' opacity=".34"/>') + line('M27 4V172M4 60H50M4 116H50', '#0f1114', 4) + rect(-6, -10, 66, 8, '#17181b')); });
    var front = panel(640, 90, CHAR) + panel(730, 34, SILV) + panel(764, 392, CHAR) + panel(1156, 34, SILV) + panel(1190, 90, CHAR) + panel(1280, 34, SILV) + panel(1314, 90, CHAR) + rect(634, 216, 776, 12, '#17181b');
    var sign = at(960, 306, logo('loveChurch', 300, SIGN));
    // Glass doors, with the lobby's ring lights behind them.
    var lobby = rect(800, 404, 320, G - 404, WARM) + rect(800, 404, 320, 46, '#4a4038') + [[852, 440, 30], [934, 428, 22], [1010, 444, 34], [1080, 430, 20]].map(function (q) { return '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="' + q[2] + '" ry="' + q[2] * 0.3 + '" fill="none" stroke="#fff" stroke-width="6"/>'; }).join('') + shape('M800 ' + G + 'L870 560H1050L1120 ' + G + 'Z', '#f3d48c');
    var leaf = function (x, flip) { var q = rect(0, 0, 76, 146, '#0f1114') + rect(7, 7, 62, 126, 'rgba(150,190,215,.62)') + line('M16 60L52 18M26 90L62 44', 'rgba(255,255,255,.5)', 4) + line('M66 58V96', STEEL, 6); return at(x, 450, '<g transform="scale(' + flip + ' 1)"><g style="--x:.14;animation:fyOpenX 1.2s ease-in-out 1.8s both">' + q + '</g></g>'); };
    var doors = lobby + clip('fyDo2', '', 0, 0, 1920, G) + leaf(806, 1) + leaf(960, -1) + leaf(960, 1) + leaf(1114, -1) + line('M800 404H1120V' + G + 'M800 404V' + G + 'M800 450H1120M960 404V' + G, '#0f1114', 9) + rect(786, 388, 348, 14, '#17181b');
    var canopy = rect(1240, 372, 700, 30, '#121316') + rect(1240, 366, 700, 8, '#2c2e33') + line('M1250 402V414H1930', '#2c2e33', 5) + [1290, 1470, 1650, 1830].map(function (x) { return rect(x, 402, 17, G - 402, '#17181b') + rect(x - 9, G - 34, 35, 34, '#8b9197'); }).join('') + each(6, function (i) { return '<ellipse cx="' + (1300 + i * 110) + '" cy="406" rx="13" ry="4" fill="' + WARM + '"/>'; });
    var tree = function (x, s2) { return at(x, G, '<g transform="scale(' + s2 + ')">' + line('M0 0V-66', '#5b4633', 6) + '<ellipse cy="-96" rx="30" ry="44" fill="#5f9c6c"/><ellipse cx="-8" cy="-106" rx="16" ry="26" fill="#79b485"/></g>'); };
    var ground = rect(0, G - 3, 1920, 50, '#d7d3c8') + rect(0, G - 3, 700, 14, '#5f9c6c') + rect(1230, G - 3, 700, 14, '#5f9c6c') + shape('M806 ' + G + 'H1114L1230 640H690Z', '#f6dfa4');
    var out = each(20, function (i) { var a = (i * 47 % 170 - 85) * Math.PI / 180, x = Math.sin(a) * 1250, y = i % 2 ? 60 + Math.cos(a) * 90 : -(40 + Math.cos(a) * 190); return at(960, 520, mv('0%{opacity:0;transform:translate(0,0) scale(.15)}12%,84%{opacity:1}100%{opacity:0;transform:translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px) scale(1.5)}', 2.6, 2.8 + i * 0.46, '<g transform="rotate(' + (Math.atan2(y, x) * 57.3 + 45).toFixed(0) + ')">' + at(-45, -45, arrow(90, [SIGN, CREAM, CORAL, GOLD][i % 4])) + '</g>', 'ease-in')); });
    var T = ['Out Of The Seats', 'And Into The Streets'], z = 124;
    return stage(640, '<defs><linearGradient id="fySky" x2="0" y2="1"><stop offset="0" stop-color="#2d5f93"/><stop offset="1" stop-color="#8fbbe0"/></linearGradient></defs>' + rect(0, 0, 1920, 640, 'url(#fySky)') + behind + wing + front + sign + doors + canopy + tree(700, 0.9) + tree(1200, 0.8) + tree(1560, 1) + ground + clip('fyDo3', out, 0, 0, 1920, 640) +
      at(60, 134, an('fySnap', 0.4, 3.4, type('awe', T[0], z, 0, 0, PAPER, -20))) + at(1860 - wide('awe', T[1], z, -20), 134, an('fySnap', 0.4, 6, type('awe', T[1], z, 0, 0, PAPER, -20))));
  }

  function oneLights() {
    var flame = '<g class="fx-flame">' + shape('M0 0C-20-6-17-34 0-62C17-34 20-6 0 0Z', '#f3a24a') + shape('M0-3C-9-7-8-22 0-36C8-22 9-7 0-3Z', '#fff1c9') + '</g>';
    var row = each(15, function (i) { var d = Math.abs(i - 7), late = 1 + d * 1.05, x = 960 + (i - 7) * 122, h = 104 + (i * 5 % 4) * 12; return at(x, 480, an('fyIn', 1.6, late, '<circle cy="' + (-h - 40) + '" r="170" fill="url(#fyWarm2)"/>') + rect(-19, -h, 38, h + 10, '#e9e0cf', 5) + line('M0-' + h + 'v-11', '#3a2a1c', 5) + at(0, -h - 9, an('fyPop', 0.5, late, flame))); });
    return stage(480, '<defs><radialGradient id="fyWarm2"><stop offset="0" stop-color="#e97654" stop-opacity=".5"/><stop offset="1" stop-color="#e97654" stop-opacity="0"/></radialGradient></defs>' + rect(0, 0, 1920, 480, '#0d0b0a') + an('fyIn', 7, 2, rect(0, 0, 1920, 480, '#5a2416'), 'linear').replace('<g ', '<g opacity=".6" ') + clip('fyOl', row, 0, 0, 1920, 480) + words([awe('We Make Disciples', PAPER, 128)], 960, 124, 0, function (g) { return an('fyUp', 0.8, 1.6, g); }) + words([awe('Who Make Disciples', PAPER, 128)], 960, 256, 0, function (g) { return an('fyUp', 0.8, 5.2, g); }));
  }

  function rings() {
    var R = [['City', 262, BLUE], ['Crowd', 200, GREEN], ['Church', 138, CORAL], ['Core', 76, CREAM]];
    var c = R.map(function (r, i) { var z = 40; return an('fyPop', 0.6, 0.9 + i * 1.1, dot(0, 0, r[1], r[2]) + (i < 3 ? mid('sans', r[0], z, 0, -r[1] + 48, PAPER, -10) : mid('sans', r[0], z, 0, 14, INK, -10))); }).join('');
    var ripple = [0, 1, 2].map(function (i) { return mv('0%{opacity:0;transform:scale(.25)}15%{opacity:.9}100%{opacity:0;transform:scale(1.5)}', 1.8, 6 + i * 2.7, '<circle r="250" fill="none" stroke="' + GOLD + '" stroke-width="16"/>', 'ease-out'); }).join('');
    var L = [['The Core builds the Church,', 6], ['the Church impacts the Crowd,', 8.7], ['the Crowd reaches the City.', 11.4]];
    return stage(560, rect(0, 0, 1920, 560, INK) + clip('fyRi', at(1560, 282, c + ripple), 0, 0, 1920, 560) + L.map(function (l, i) { return at(80, 196 + i * 120, an('fyUp', 0.6, l[1], type('awe', l[0], 96, 0, 0, i === 1 ? '#f6b7a1' : CREAM, -20))); }).join(''));
  }

  function chairArt(c) { return rect(-52, -150, 104, 92, c, 12) + rect(-58, -72, 116, 26, c, 8) + line('M-46-46V0M46-46V0', '#55555f', 9); }
  function sitter(i, mood) { return chairArt(BLUE) + at(0, -10, person({}, i, { mood: mood })); }
  function emptyChair() {
    var X = function (i) { return 190 + i * 192; };
    var row = each(9, function (i) { return i === 4 ? '' : at(X(i), 480, '<g transform="scale(1.06)">' + (i % 3 === 1 ? hop(sitter(i, 0), 1.4, -i * 0.3) : sitter(i, 0)) + '</g>'); });
    var guest = function (o) { return '<g transform="scale(1.06)">' + person({}, 2, o) + '</g>'; };
    return stage(490, rect(0, 0, 1920, 490, INK) + show(shape('M930-40L830 480H1086L990-40Z', '#fff3cf', ' opacity=".2"'), 1.6) + rect(0, 478, 1920, 14, '#2f2f38') + row + at(X(4), 480, '<g transform="scale(1.06)">' + chairArt(CORAL) + '</g>') +
      mid('awe', 'Who’s Your One?', 178, 960, 168, CREAM, -20).replace(/^/, '<g style="animation:fyUp .8s ease-out 3s both">') + '</g>' +
      show(at(X(4), 480, mv('from{transform:translateX(1100px)}to{transform:translateX(0)}', 4, 6.4, hop(guest({ walk: true }), 0.3), 'linear')), 6.4, 10.4) + show(at(X(4), 470, hop(guest({ up: true, mood: 'wide' }), 0.5)), 10.4) + burst(X(4), 260, 10.5, 16, 260, FIVE));
  }

  // ================= Creative departments =================
  function shotList() {
    var S = [['Wide', 0.62, 0, 0], ['Medium', 1.5, 0, 60], ['Tight', 3.4, 0, 300], ['Hands', 2.6, 0, 420], ['Slow Push', 1, 0, 20]], step = 2.3, t0 = 1.6;
    // Medium, tight and hands are drawn for their own framing, not just zoomed in.
    var beams = each(5, function (q) { return shape('M' + (90 + q * 120) + '-20L' + (40 + q * 120) + ' 380H' + (150 + q * 120) + 'Z', '#cfa6ff', ' opacity=".16"'); });
    var sing = sleeve('M-26-98L-40-66', RED) + glove(-41, -60) + sleeve('M26-98L48-80L30-88', RED), micUp = '<g transform="translate(12 -116) rotate(-32)">' + rect(-4.5, 4, 9, 32, BLACK, 3) + dot(0, 0, 9, GREY) + line('M-7-3H7M-7 3H7M0-8V8', '#6f6f78', 1.2) + '</g>' + glove(29, -90);
    var keys = rect(0, 170, 660, 210, '#26262c') + rect(0, 158, 660, 16, '#3a3a44') + each(11, function (q) { return rect(3 + q * 60, 190, 55, 200, '#f7f4ec', 5); }) + each(10, function (q) { return q % 7 === 2 || q % 7 === 6 ? '' : rect(44 + q * 60, 186, 34, 108, BLACK, 4); });
    var hand = function (x, flip, d) { return at(x, 60, '<g transform="scale(' + flip + ' 1)"><g class="fx-play" style="animation-duration:' + d + 's">' + line('M-170-90L-52 40', RED, 96) + '<g fill="#fff" stroke="' + INK + '" stroke-width="7" stroke-linejoin="round">' + each(4, function (f) { return '<rect x="' + (-46 + f * 33) + '" y="' + (62 + [10, 0, 2, 14][f]) + '" width="30" height="' + [92, 108, 104, 84][f] + '" rx="15"/>'; }) + '<rect x="-60" y="4" width="152" height="96" rx="44"/><rect x="78" y="52" width="70" height="32" rx="16" transform="rotate(34 78 52)"/></g>' + line('M-22 28V66M12 24V64M46 28V66', '#cfcfd6', 5) + '</g></g>'); };
    var stagePic = function (i) {
      if (i === 1) return beams + at(330, 520, '<g transform="scale(2.4)">' + hop(person({}, 1, { shirt: RED, arms: sing }) + micUp, 1.1) + '</g>');
      if (i === 2) return beams + at(318, 716, '<g transform="scale(3.85)">' + hop(person({}, 1, { shirt: RED, arms: sleeve('M-26-98L-40-66', RED) + sleeve('M26-98L48-80L30-88', RED) }) + micUp, 1.6) + '</g>');
      if (i === 3) return beams + keys + hand(190, 1, 0.5) + hand(476, -1, 0.42);
      return '<g transform="translate(330 330) scale(' + S[i][1] + ') translate(0 ' + S[i][3] / S[i][1] + ')">' + rect(-900, 0, 1800, 300, '#6b4a86') + each(5, function (q) { return shape('M' + (-400 + q * 200) + '-460L' + (-470 + q * 200) + ' 0H' + (-330 + q * 200) + 'Z', '#cfa6ff', ' opacity=".22"'); }) + at(-190, 0, person({}, 3, { up: true })) + at(190, 0, person({}, 4, { up: true })) + person({}, 1, { shirt: RED, arms: sing }) + micUp + '</g>';
    };
    var vf = rect(-14, -14, 688, 408, BLACK, 18) + rect(0, 0, 660, 380, '#2b1d3d') + clip('fySh', S.map(function (s, i) { var b = stagePic(i); return show(i === 4 ? '<g style="transform-origin:330px 250px">' + mv('from{transform:translate(0,0) scale(1)}to{transform:translate(-330px,-190px) scale(2)}', 3.4, t0 + i * step, b, 'linear') + '</g>' : b, i ? t0 + i * step : 0, i < 4 ? t0 + (i + 1) * step : null); }).join(''), 0, 0, 660, 380) + line('M24 70V24H70M590 24H636V70M24 310V356H70M590 356H636V310', WHITE, 5) + rect(30, 316, 108, 44, 'rgba(14,14,16,.72)', 8) + '<g style="animation:fyBlink 1s steps(1) infinite">' + dot(50, 338, 10, RED) + '</g>' + type('sans', 'REC', 30, 68, 349, WHITE);
    var list = rect(0, 0, 720, 440, '#fbfaf5', 8) + rect(250, -22, 220, 48, STEEL, 10) + S.map(function (s, i) { var y = 104 + i * 74; return '<rect x="44" y="' + (y - 42) + '" width="46" height="46" rx="8" fill="none" stroke="' + INK + '" stroke-width="5"/>' + type('sans', s[0], 60, 124, y, INK, -20) + '<path d="M50 ' + (y - 22) + 'l16 18l38-52" fill="none" stroke="' + GREEN + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" style="animation:fyDraw .35s ease-out ' + (t0 + (i + 1) * step - 0.5) + 's both"/>'; }).join('');
    return stage(480, rect(0, 0, 1920, 480, BLUE) + at(150, 40, list) + at(1060, 52, vf));
  }

  // Out of focus = the same letters stacked in see-through outlines (cheap for old TVs).
  function rackFocus() {
    var soft = function (body, w) { return [w, w * 0.66, w * 0.36].map(function (q) { return '<g stroke-width="' + q + '" stroke="currentColor" stroke-linejoin="round" opacity=".28">' + body + '</g>'; }).join(''); };
    var t = mid('awe', 'Mission Mentality', 214, 1080, 262, 'currentColor', -20), who = '<g transform="translate(270 640) scale(3.1)">' + person({}, 5, { headset: true, shirt: BLUE }) + '</g>', bok = each(11, function (i) { return dot((i * 331) % 1920, 40 + (i * 97) % 320, 34 + i % 4 * 14, [CORAL, GOLD, PINK, BLUE][i % 4]); });
    var cam = line('M40 80V30H100M1820 30H1880V80M40 360V410H100M1820 410H1880V360', WHITE, 7) + show(rect(180, 96, 200, 200, 'none') + line('M170 150V90H230M330 90H390V150M170 250V310H230M330 310H390V250', '#7dff9a', 6), 1.2, 4.6) + show(line('M' + 480 + ' 130V80H540M1640 80H1700V130M480 280V330H540M1640 330H1700V280', '#7dff9a', 6), 5.4);
    return stage(440, rect(0, 0, 1920, 440, INK) + clip('fyRf', '<g opacity=".2">' + bok + '</g>' + an('fyFadeOut', 1.3, 4.2, '<g style="color:#f3f2f1">' + soft(t, 54) + '</g>', 'linear') + an('fyIn', 1, 4.8, '<g style="color:#f3f2f1">' + t + '</g>', 'linear') + an('fyFadeOut', 1.2, 4.2, who, 'linear') + an('fyIn', 1.2, 4.2, '<g opacity=".34"><g transform="translate(-10 -6)">' + who + '</g></g><g opacity=".34"><g transform="translate(12 4)">' + who + '</g></g><g opacity=".34"><g transform="translate(0 12)">' + who + '</g></g>', 'linear') + cam, 0, 0, 1920, 440) + at(1180, 384, an('fyIn', 0.8, 7, Y.badge(PAPER, 0.42))));
  }

  // Every fader is a real downtown building, all to the same scale (0.58 units per foot; heights from
  // Wikipedia's list of tallest buildings in Omaha), in roughly the order seen from Heartland of America Park.
  function faderSky() {
    var G = 470, S = 0.58, WARM = '#ffd98a';
    var win = function (x, y, w, h, cw, ch, gw, gh, on, c, seed) { var d = '', n = seed * 31; for (var yy = y; yy + ch <= y + h; yy += ch + gh) for (var xx = x; xx + cw <= x + w; xx += cw + gw) { n = (n * 73 + 41) % 1009; if (n % 10 < on) d += 'M' + xx.toFixed(1) + ' ' + yy.toFixed(1) + 'h' + cw + 'v' + ch + 'h-' + cw + 'z'; } return shape(d, c); };
    var ribs = function (x, w, n, y, y1, c, sw) { return line(each(n, function (i) { return 'M' + (x + w * i / (n - 1)).toFixed(1) + ' ' + y + 'V' + y1; }), c, sw, ' style="stroke-linecap:butt"'); };
    // [name, feet, width, building (top at 0, ground at h), lights, roof extras (after the caps go)]
    var B = [
      ['Mutual of Omaha', 677, 88, function (w, h) { return shape('M0 ' + h + 'V' + h * 0.3 + 'Q2 ' + h * 0.08 + ' 12 0H76Q86 ' + h * 0.08 + ' 88 ' + h * 0.3 + 'V' + h + 'Z', '#22315a') + line('M30 2V' + h + 'M58 2V' + h, '#2f4274', 3); }, function (w, h) { return win(10, 26, 70, h - 34, 6, 5, 8, 12, 2, '#8fa9d0', 7); }],
      ['The Duo', 213, 116, function (w, h) { return rect(0, 0, 50, h, '#6f665c') + rect(66, 8, 50, h - 8, '#645b52'); }, function (w, h) { return win(6, 10, 42, h - 16, 8, 6, 7, 7, 5, WARM, 3) + win(72, 18, 42, h - 24, 8, 6, 7, 7, 5, WARM, 9); }],
      ['Landmark Center', 255, 112, function (w, h) { return shape('M0 ' + h + 'V20L14 4L28 20L42 4L56 20L70 4L84 20L98 4L112 20V' + h + 'Z', '#2f5f8c') + line('M28 20V' + h + 'M56 20V' + h + 'M84 20V' + h, '#264d73', 3); }, function (w, h) { return win(5, 28, 104, h - 34, 9, 6, 5, 6, 5, '#cfe4ff', 5); }],
      ['World-Herald', 250, 168, function (w, h) { return shape('M0 ' + h + 'V26L28 0H140L168 26V' + h + 'Z', '#5a5046') + each(8, function (i) { return rect(8, 40 + i * 13, 152, 6, '#2b2621'); }); }, function (w, h) { return win(10, 40, 150, h - 46, 13, 5, 4, 8, 5, WARM, 11); }],
      ['', 478, 84, function (w, h) { return rect(0, 10, w, h - 10, '#55534f') + rect(0, 10, w, 30, '#26262b') + rect(10, 0, w - 20, 10, '#26262b'); }, function (w, h) { return ribs(6, w - 12, 9, 42, h, '#ece4d1', 3.6); }],
      ['Union Pacific', 317, 214, function (w, h) { return rect(40, 0, w - 80, 16, '#1f4a55') + rect(0, 14, w, h - 14, '#1c5663') + rect(0, 14, w, 4, '#4f97a5') + line('M54 18V' + h + 'M107 18V' + h + 'M160 18V' + h, '#17444f', 4); }, function (w, h) { return win(6, 24, w - 10, h - 30, 11, 6, 4, 5, 6, '#ffe9a8', 13); }],
      ['FNB Center', 295, 92, function (w, h) { return rect(0, 0, w, h, '#4a4d55') + rect(0, 0, w, 10, '#2c2e34'); }, function (w, h) { return win(6, 16, w - 10, h - 22, 7, 6, 5, 5, 5, WARM, 19); }],
      ['FNB Tower', 634, 108, function (w, h) { return shape('M0 ' + h + 'V' + h * 0.3 + 'H10V' + h * 0.17 + 'H20V' + h * 0.055 + 'H31V0H77V' + h * 0.055 + 'H88V' + h * 0.17 + 'H98V' + h * 0.3 + 'H108V' + h + 'Z', '#403f48'); }, function (w, h) { return ribs(8, 92, 9, h * 0.31, h, '#e8c98a', 3) + ribs(17, 74, 8, h * 0.18, h * 0.3, '#f6dda0', 3.4) + ribs(33, 42, 6, h * 0.02, h * 0.17, '#fff0c4', 4.6) + rect(31, 0, 46, 5, '#fff6dc') + win(6, h * 0.33, 98, h * 0.64, 5, 6, 5.5, 9, 3, WARM, 23); }],
      ['Orpheum', 220, 66, function (w, h) { return rect(0, 6, w, h - 6, '#7a4a38') + rect(-4, 0, w + 8, 8, '#a8795e'); }, function (w, h) { return win(6, 16, w - 10, h - 22, 7, 8, 6, 7, 5, WARM, 29); }],
      ['AT&T', 334, 84, function (w, h) { return rect(0, 34, w, h - 34, '#4d443c') + rect(12, 16, w - 24, 20, '#4d443c') + rect(22, 0, w - 44, 18, '#3c352f'); }, function (w, h) { return win(7, 44, w - 12, h - 50, 8, 8, 7, 8, 5, WARM, 17); }, function (w) { return line('M30 0V-34M42 0V-62M54 0V-30M24-18H60M28-30H56', '#8a8a92', 3.4) + '<g style="animation:fyBlink 1.6s steps(1) infinite">' + dot(42, -64, 4.5, '#ff4a3a') + '</g>'; }],
      ['Arena', 120, 236, function (w, h) { return shape('M0 ' + h + 'V38Q110-14 226 6L236 ' + h + 'Z', '#33456d') + line('M0 38Q110-14 226 6', '#5f7fb5', 5); }, function (w, h) { return each(9, function (i) { return rect(14 + i * 23, h - 28, 17, 26, '#cfe4ff'); }); }]
    ];
    var gap = 25, tot = B.reduce(function (n, q) { return n + q[2]; }, 0) + gap * (B.length - 1) + 230, x = (1920 - tot) / 2, off = 8.2;
    var strips = '', order = [7, 2, 9, 4, 0, 6, 10, 3, 8, 1, 5];
    B.forEach(function (q, i) {
      var w = q[2], h = q[1] * S, late = 1.2 + order.indexOf(i) * 0.42, rise = function (body) { return mv('from{transform:translateY(' + (h - 6).toFixed(0) + 'px)}78%{transform:translateY(-9px)}to{transform:translateY(0)}', 1.1, late, body, 'ease-out'); };
      strips += at(x, 0, an('fyFadeOut', 1, off, rect(w / 2 - 5, 50, 10, G - 54, '#08080a', 4) + each(10, function (n) { return line('M' + (w / 2 - 34) + ' ' + (62 + n * 42) + 'h20M' + (w / 2 + 14) + ' ' + (62 + n * 42) + 'h20', '#4a4a55', 3); }), 'linear') + '<clipPath id="fyFk' + i + '"><rect x="-8" y="-20" width="' + (w + 16) + '" height="' + (G + 20) + '"/></clipPath><g clip-path="url(#fyFk' + i + ')">' + rise(at(0, G - h, q[3](w, h) + an('fyIn', 0.9, off + 0.5 + i % 4 * 0.35, q[4](w, h)) + (q[5] ? an('fyIn', 0.6, off + 0.4, q[5](w)) : ''))) + '</g>' +
        an('fyFadeOut', 0.7, off, rise(at(0, G - h, rect(w / 2 - 46, -10, 92, 34, i % 3 ? CREAM : CORAL, 8) + line('M' + (w / 2 - 38) + ' 7H' + (w / 2 + 38), INK, 4))), 'linear'));
      x += w + gap;
    });
    // The Bob Kerrey bridge closes the scene, over the river.
    var mast = function (mx, h, late) { var cab = ''; for (var i = 1; i < 9; i++) cab += 'M' + mx + ' ' + (G - h + 4) + 'L' + (mx - i * 11) + ' ' + (G - 26) + 'M' + mx + ' ' + (G - h + 4) + 'L' + (mx + i * 11) + ' ' + (G - 26); return an('fyIn', 1, late, line(cab, '#dbe9ff', 1.6, ' opacity=".8"') + line('M' + mx + ' ' + (G + 20) + 'V' + (G - h), WHITE, 6)); };
    var bridge = an('fyIn', 1, off + 1, line('M' + (x - 14) + ' ' + (G - 22) + 'Q' + (x + 110) + ' ' + (G - 34) + ' 1930 ' + (G - 22), '#7fb8ff', 5)) + mast(x + 62, 122, off + 1.2) + mast(x + 170, 122, off + 1.5);
    var night = an('fyIn', 1.6, off, '<g>' + rect(0, 6, 1920, G - 6, 'url(#fyFn)') + each(30, function (i) { return dot((i * 397) % 1920, 18 + (i * 53) % 130, 1.6 + i % 2, WHITE); }) + '</g>', 'linear');
    var river = an('fyIn', 1.4, off + 0.3, rect(0, G, 1920, 60, '#101a33') + B.map(function (q, i) { return each(4, function (n) { return line('M' + (180 + i * 150 + n % 2 * 10) + ' ' + (G + 12 + n * 11) + 'h' + (58 - n * 9), i % 3 ? WARM : '#cfe4ff', 3, ' opacity="' + (0.6 - n * 0.12).toFixed(2) + '"'); }); }).join(''), 'linear');
    return stage(530, '<defs><linearGradient id="fyFn" x2="0" y2="1"><stop offset="0" stop-color="#0b1226"/><stop offset=".6" stop-color="#1c2a55"/><stop offset="1" stop-color="#55416f"/></linearGradient></defs>' + rect(0, 0, 1920, 530, '#1b1b20') + rect(0, 0, 1920, 6, CORAL) + night + strips + river + bridge);
  }

  function beamsL() {
    var beam = function (c) { return shape('M-10 0L-70-900H70L10 0Z', c, ' opacity=".5"'); };
    var lamp = shape('M-34-44H34L24 14H-24Z', '#3a3a44') + '<ellipse cy="-44" rx="34" ry="9" fill="#fff3cf"/>' + rect(-44, 14, 88, 26, '#26262c', 8);
    var B = [[180, '-30deg', '38deg', '16deg', CORAL], [560, '34deg', '-26deg', '0deg', '#fff3cf'], [1360, '-34deg', '26deg', '-8deg', PINK], [1740, '30deg', '-38deg', '-20deg', '#6fa5e0']];
    var sweep = B.map(function (b) { return at(b[0], 480, mv('0%{transform:rotate(' + b[1] + ')}22%{transform:rotate(' + b[2] + ')}44%{transform:rotate(' + b[1] + ')}62%,100%{transform:rotate(' + b[3] + ')}', 8, 0.6, beam(b[4]))); }).join('');
    var kk = 0.92, put = function (d) { return '<g transform="scale(' + kk + ')">' + shape(d, '#fff3cf') + '</g>'; };
    var x = 541, y = 14; // the L and the © together are centred on the screen
    return stage(520, rect(0, 0, 1920, 520, '#0d0d12') + clip('fyBl', an('fyFadeOut', 1, 9.4, sweep, 'linear') + '<g style="animation:fyBump .5s ease-out 7.7s both">' + clip('fyBu', at(x, y, an('fyShootUp', 0.6, 6, put(Y.L_UP))), x, 0, 400, y + 359 * kk) + clip('fyBo', at(x, y, an('fyShootOver', 0.6, 7.2, put(Y.L_OVER))), x + 124 * kk, 0, 500, 520) + '</g>' + at(1151, 270, an('fyPop', 0.6, 8.6, logo('c', 330, '#fff3cf'))), 0, 0, 1920, 520) + rect(0, 506, 1920, 14, '#26262c') + B.map(function (b) { return at(b[0], 480, lamp); }).join(''));
  }

  function slideShuffle() {
    var N = ['Welcome', 'Worship', 'Host', 'Message', 'Next Steps'], C = [CORAL, GREEN, BLUE, INK, RED], from = [3, 0, 4, 1, 2], W = 344;
    var card = function (i) { return rect(-160, -100, 320, 200, C[i], 12) + '<rect x="-160" y="-100" width="320" height="200" rx="12" fill="none" stroke="' + PAPER + '" stroke-width="8"/>' + mid('awe', N[i], fit('awe', N[i], 80, 270, -20), 0, 26, PAPER, -20) + at(104, -84, arrow(36, PAPER)); };
    var X = function (i) { return (i - 2) * W; };
    var cards = N.map(function (s, i) { var a = X(from[i]), b = X(i), j = X((i + 3) % 5); return at(960, 190, mv('0%,10%{transform:translate(0,0) rotate(' + (i * 5 - 10) + 'deg)}22%,32%{transform:translate(' + a + 'px,0) rotate(0)}38%{transform:translate(' + (a + j) / 2 + 'px,' + (i % 2 ? -46 : 46) + 'px) rotate(' + (i % 2 ? 8 : -8) + 'deg)}44%,50%{transform:translate(' + j + 'px,0) rotate(0)}58%{transform:translate(' + (j + b) / 2 + 'px,' + (i % 2 ? 46 : -46) + 'px) rotate(' + (i % 2 ? -8 : 8) + 'deg)}66%,100%{transform:translate(' + b + 'px,0) rotate(0)}', 13.6, 0.6, card(i))); }).join('');
    var nums = N.map(function (s, i) { return at(960 + X(i), 366, an('fyPop', 0.4, 10 + i * 0.3, dot(0, -16, 32, GREEN) + line('M-14-16L-4-5L16-28', WHITE, 8))); }).join('');
    return stage(420, rect(0, 0, 1920, 420, '#26262c') + rect(0, 0, 1920, 6, CORAL) + clip('fySl', cards, 0, 6, 1920, 414) + nums);
  }

  function chordChart() {
    var R = [['Verse', ['1', '4', '6m', '5']], ['Chorus', ['4', '1', '5', '6m']], ['Bridge', ['6m', '4', '1', '5']]], out = '', t = 2, path = '';
    R.forEach(function (r, i) {
      var y = 150 + i * 118;
      out += at(330, y, an('fyIn', 0.3, t, type('awe', r[0], 78, 0, 0, BLUE, -20))); path += P(t, 420, y); t += 0.5;
      r[1].forEach(function (n, q) { var x = 740 + q * 205; out += line('M' + (x - 56) + ' ' + (y - 74) + 'V' + (y + 16), '#b9b2a2', 5) + at(x, y, an('fyPop', 0.3, t, type('sans', n, 98, 0, 0, INK, -10))); path += P(t, x + 40, y); t += 0.72; });
      out += line('M1504 ' + (y - 74) + 'V' + (y + 16), '#b9b2a2', 5);
      t += 0.3;
    });
    function P(when, x, y) { return ((when / 13.6) * 100).toFixed(2) + '%{transform:translate(' + x + 'px,' + y + 'px)}'; }
    var pencil = '<g transform="rotate(28)">' + shape('M0 0L-16-44H16Z', '#f0c89a') + shape('M0 0L-6-16H6Z', INK) + rect(-16, -200, 32, 158, GOLD) + rect(-16, -222, 32, 24, STEEL) + rect(-16, -248, 32, 30, PINK, 6) + '</g>';
    return stage(470, rect(0, 0, 1920, 470, GREEN) + rect(270, 30, 1290, 460, '#fbfaf5', 6) + each(4, function (i) { return line('M300 ' + (172 + i * 118) + 'H1530', '#d9e3ee', 3); }) + out + mv('0%{transform:translate(1700px,120px)}' + path + '94%,100%{transform:translate(1750px,300px)}', 13.6, 0, pencil, 'linear') + at(80, 330, loop('fyLift', 0.6, 0, m.note ? '' : '<ellipse rx="34" ry="25" fill="' + CREAM + '" transform="rotate(-18)"/>' + line('M31-10V-140', CREAM, 10) + shape('M26-144Q44-96 90-84Q82-48 68-34Q74-76 26-96Z', CREAM))));
  }

  function photoDevelops(snap) {
    var list = T.mix(snap, 14), n = list.length, per = Math.ceil(n / 2);
    var pic = rect(0, 0, 1240, 440, '#6f8fae') + rect(0, 330, 1240, 110, '#4d6b52') + list.map(function (p, i) { var r = i < per ? 0 : 1, c = r ? n - per : per; return at(620 + ((r ? i - per : i) - (c - 1) / 2) * Math.min(165, 1140 / c), r ? 470 : 372, '<g transform="scale(1.32)">' + person(p, i, { up: i % 4 === 1 }) + '</g>'); }).join('');
    var dark = an('fyFadeOut', 6, 7, an('fyFadeOut', 5, 2.4, rect(0, 0, 1240, 440, '#1a0f12'), 'linear') + '<g opacity=".72">' + rect(0, 0, 1240, 440, '#5a1f1a') + '</g>', 'linear');
    return stage(600, rect(0, 0, 1920, 600, '#2a0b0a') + an('fyFadeOut', 5, 8, rect(0, 0, 1920, 600, '#5a1210'), 'linear') + line('M-20 26Q960 60 1940 26', '#d8c39a', 5) + at(960, 44, '<g style="animation:fySwing 2.6s ease-in-out infinite alternate"><g transform="scale(.995)">' + rect(-660, 8, 1320, 540, '#fbfaf5', 6) + rect(-420, -18, 22, 56, '#c98f52', 3) + rect(398, -18, 22, 56, '#c98f52', 3) + at(-620, 38, clip('fyPd', pic + dark, 0, 0, 1240, 440)) + '</g></g>'));
  }

  function phoneReel(snap) {
    var W = 300, H = 650, list = T.mix(snap, 9), n = list.length, css = '', secs = 21, bg = [CORAL, BLUE, GREEN, PINK, RED]; // a phone's 19.5 : 9
    list.forEach(function (p, i) { css += (i / n * 100).toFixed(1) + '%,' + ((i + 0.8) / n * 100).toFixed(1) + '%{transform:translateY(' + -i * H + 'px)}'; });
    css += '100%{transform:translateY(' + -(n - 1) * H + 'px)}';
    var icons = at(W - 32, 372, heartArt(42, WHITE) + at(0, 62, '<rect x="-18" y="-16" width="36" height="28" rx="9" fill="#fff"/>' + shape('M-8 10L-12 22L4 11Z', WHITE)) + at(-15, 106, arrow(30, WHITE)));
    var reel = list.map(function (p, i) { return at(0, i * H, rect(0, 0, W, H, bg[i % 5]) + at(W / 2, 236, '<g transform="scale(2.75)"><ellipse rx="34" ry="40" fill="' + PAPER + '"/>' + face(p, i) + '</g>') + rect(0, H - 196, W, 196, 'rgba(14,14,16,.34)') + at(24, H - 142, txt(0, 0, 36, WHITE, two(p)[0], 'start', 210) + txt(0, 39, 36, WHITE, two(p)[1], 'start', 210) + txt(0, 74, 21, WHITE, Y.job(p) || 'Team', 'start', 246)) + icons); }).join('');
    var phone = rect(-15, 128, 6, 44, '#2a2a30', 3) + rect(-15, 190, 6, 74, '#2a2a30', 3) + rect(W + 9, 170, 6, 96, '#2a2a30', 3) + rect(-12, -12, W + 24, H + 24, '#55555f', 56) + rect(-8, -8, W + 16, H + 16, BLACK, 52) +
      '<clipPath id="fyPh"><rect width="' + W + '" height="' + H + '" rx="44"/></clipPath><g clip-path="url(#fyPh)"><g>' + mv(css, secs, 1.4, reel) + '</g></g>' + rect(W / 2 - 44, 14, 88, 25, BLACK, 13) + rect(W / 2 - 50, H - 16, 100, 5, WHITE, 3);
    var hearts = each(26, function (i) { return at(1210 + (i * 61) % 320, 640, mv('0%{opacity:0;transform:translate(0,0) scale(.4)}15%{opacity:1}100%{opacity:0;transform:translate(' + (i % 2 ? 40 : -40) + 'px,-540px) scale(1.2)}', 2.8, 1.6 + i * 0.74, heartArt(70 + i % 3 * 24, [RED, PINK, CORAL][i % 3]), 'ease-out')); });
    return stage(690, rect(0, 0, 1920, 690, INK) + rect(0, 0, 1920, 6, PINK) + at(110, 310, an('fySnap', 0.4, 0.9, type('awe', 'Today’s', 180, 0, 0, CREAM, -20))) + at(110, 490, an('fySnap', 0.4, 1.3, type('awe', 'Team', 180, 0, 0, '#f6b7a1', -20))) + at(810, 22, an('fyPop', 0.5, 0.5, phone)) + hearts);
  }

  function runOfShow() {
    var items = [['Worship', 0], ['Host', 1], ['Message', 2]], t0 = 2, digits = each(11, function (i) { var d = 10 - i; return show(mid('sans', d === 10 ? '0:10' : '0:0' + d, 300, 0, 0, d < 4 ? '#ff6a5f' : WHITE, -10), i ? t0 + i : 0, i < 10 ? t0 + i + 1 : null); });
    var bar = '<g style="animation:fyGrow 10s linear ' + t0 + 's reverse both">' + rect(0, 0, 740, 24, CORAL, 12) + '</g>';
    return stage(430, rect(0, 0, 1920, 430, '#1b1b20') + rect(0, 0, 1920, 6, CORAL) + items.map(function (r, i) { var y = 54 + i * 116; return rect(80, y, 860, 98, i === 1 ? '#3a3a44' : '#26262c', 12) + (i === 0 ? an('fyFadeOut', 0.3, t0 + 10, rect(80, y, 860, 98, GREEN, 12), 'linear') : i === 1 ? an('fyIn', 0.3, t0 + 10, rect(80, y, 860, 98, GREEN, 12), 'linear') : '') + type('sans', r[0], 62, 124, y + 70, WHITE, -20) + (i === 0 ? show(line('M860 ' + (y + 50) + 'l18 20l36-46', WHITE, 12), t0 + 10) : ''); }).join('') + at(1430, 270, digits) + at(1060, 330, bar) + at(1430, 392, show(mid('sans', 'Go, Host.', 58, 0, 6, GOLD, -20), t0 + 10)));
  }

  function rollers() {
    var cols = [BLUE, GREEN, CORAL, PINK, RED], h = 84;
    var rows = cols.map(function (c, i) { var y = 6 + i * h, L = i % 2 === 0, late = 0.9 + i * 1.7; return at(L ? 0 : 1920, y, '<g transform="scale(' + (L ? 1 : -1) + ' 1)">' + an('fyGrow', 1.8, late, rect(0, 0, 1920, h + 1, c), 'linear') + mv('from{transform:translateX(-160px)}to{transform:translateX(2200px)}', 2.2, late - 0.15, rect(-26, 2, 52, h - 4, c, 20) + rect(-26, 2, 52, h - 4, 'rgba(255,255,255,.25)', 20) + line('M0-2V-10H-60V' + h / 2 + 'H-110', STEEL, 9) + rect(-214, h / 2 - 13, 110, 26, INK, 12), 'linear') + '</g>'); }).join('');
    return stage(430, rect(0, 0, 1920, 430, CREAM) + clip('fyRl', rows, 0, 0, 1920, 430) + mid('awe', 'SZN 27.1', 330, 960, 328, PAPER, -20).replace(/^/, '<g style="animation:fyUp .8s ease-out 10.2s both">') + '</g>');
  }

  // ================= Team faces =================
  function lineup(snap) {
    var list = T.mix(snap, 11), n = list.length, step = 22 / n, bg = [BLUE, RED, GREEN, CORAL];
    var rays = each(9, function (i) { return '<g transform="rotate(' + (-60 + i * 15) + ')">' + shape('M-8 0L-46-900H46L8 0Z', WHITE, ' opacity=".09"') + '</g>'; });
    var players = list.map(function (p, i) {
      var a = 1.6 + i * step, b = two(p), z = Math.min(150, 1000 / Math.max(b[0].length, b[1].length, 1) / 0.6), late = a.toFixed(2);
      return show(rect(0, 0, 1920, 520, bg[i % 4]) + at(500, 560, rays) + mv('from{transform:translateX(-900px)}to{transform:translateX(0)}', 0.35, a, at(470, 270, '<g transform="scale(5.4)"><ellipse rx="34" ry="40" fill="' + PAPER + '"/>' + face(p, i) + '</g>'), 'ease-out') +
        mv('from{transform:translateX(1300px)}to{transform:translateX(0)}', 0.4, a, txt(800, 210, z, PAPER, b[0].toUpperCase(), 'start', 1060) + txt(800, 210 + z * 1.02, z, PAPER, b[1].toUpperCase(), 'start', 1060) + rect(800, 402, 1060, 74, INK) + txt(826, 456, 50, GOLD, Y.job(p) || 'Team', 'start', 1000), 'ease-out'), late, i < n - 1 ? (a + step).toFixed(2) : null);
    }).join('');
    return stage(520, rect(0, 0, 1920, 520, INK) + clip('fyLu', show(mid('awe', 'Your Starting Lineup', 200, 960, 320, CREAM, -20), 0, 1.6) + players, 0, 0, 1920, 520));
  }

  function tradingCards(snap) {
    var list = T.mix(snap, 21), per = 7, pages = Math.ceil(list.length / per), hold = 20.4 / pages;
    var back = rect(-122, -200, 244, 400, BLUE, 16) + '<rect x="-108" y="-186" width="216" height="372" rx="10" fill="none" stroke="' + PAPER + '" stroke-width="5"/>' + logo('lc', 130, PAPER);
    var front = function (p, i) { var c = FIVE[i % 5]; return rect(-122, -200, 244, 400, PAPER, 16) + rect(-108, -186, 216, 250, c, 8) + at(0, -64, '<g transform="scale(2.7)">' + face(p, i) + '</g>') + names(p, 98, 32, INK, 212) + rect(-108, 148, 216, 38, INK, 6) + txt(0, 175, 22, GOLD, Y.job(p) || 'Team', 'middle', 204); };
    var out = '';
    for (var g = 0; g < pages; g++) {
      var set = list.slice(g * per, g * per + per), t = 2.2 + g * hold;
      out += show(set.map(function (p, i) { var x = 960 + (i - (set.length - 1) / 2) * 264, f = t + 0.7 + i * 0.3; return at(960, 270, mv('from{transform:translate(0,60px) scale(.3)}to{transform:translate(' + (x - 960) + 'px,0) scale(1)}', 0.6, t, show(mv('to{transform:scaleX(0)}', 0.2, f, back, 'ease-in'), 0, f + 0.2) + show(mv('from{transform:scaleX(0)}', 0.25, f + 0.2, front(p, g * per + i), 'ease-out'), f + 0.2), 'ease-out')); }).join(''), t, g < pages - 1 ? t + hold : null);
    }
    var pack = function (top) { return '<g transform="translate(960 270)">' + (top ? shape('M-140-210H140V-150L110-140L80-154L50-138L20-154L-10-138L-40-154L-70-138L-100-154L-140-142Z', CORAL) : shape('M-140-142L-100-154L-70-138L-40-154L-10-138L20-154L50-138L80-154L110-140L140-150V210H-140Z', RED) + logo('badge', 200, PAPER)) + '</g>'; };
    return stage(540, rect(0, 0, 1920, 540, '#1f3a58') + rect(0, 0, 1920, 6, GOLD) + show(an('fyIn', 0.3, 0.5, pack(false) + mv('0%{transform:translate(0,0)}100%{transform:translate(700px,-400px) rotate(50deg)}', 0.6, 1.6, pack(true), 'ease-in')), 0, 2.2) + clip('fyTc', out, 0, 6, 1920, 534));
  }

  function missionControl(snap) {
    var list = T.mix(snap, 14), n = list.length, per = Math.ceil(n / 2), step = 13.5 / n;
    var desks = list.map(function (p, i) {
      var r = i < per ? 0 : 1, c = r ? n - per : per, w = Math.min(196, 1360 / c), x = 720 + ((r ? i - per : i) - (c - 1) / 2) * w, y = r ? 566 : 330, t = 2 + i * step;
      return at(x, y, at(0, -126, '<g transform="scale(1.45)">' + face(p, i) + Y.headset() + '</g>') + rect(-w / 2 + 6, -66, w - 12, 66, '#33333d', 8) + txt(0, -42, 19, WHITE, two(p).join(' '), 'middle', w - 22) + txt(0, -14, 19, GOLD, Y.job(p) || 'Team', 'middle', w - 22) + at(w / 2 - 34, -206, rect(-30, -22, 60, 40, '#4a1f1a', 8) + an('fyStampIn', 0.25, t, rect(-30, -22, 60, 40, '#2fbf63', 8) + mid('sans', 'GO', 32, 0, 10, WHITE))));
    }).join('');
    var pad = rect(1450, 30, 420, 540, '#0d1a33', 12) + clip('fyPad', each(14, function (i) { return dot(1470 + (i * 131) % 380, 50 + (i * 67) % 400, 3, WHITE); }) + rect(1450, 520, 420, 50, '#3a3a44') + mv('0%{transform:translateY(0)}12%{transform:translateY(8px)}100%{transform:translateY(-760px)}', 3.4, 19.4, show(each(5, function (i) { return at(1660 + (i - 2) * 18, 516, loop('fyBar', 0.2, -i * 0.07, shape('M-16 0Q0 120 16 0Z', i % 2 ? GOLD : CORAL))); }), 19.2) + at(1660, 330, '<g transform="rotate(-45)">' + at(-120, -120, arrow(240, CORAL, edge(3))) + '</g>'), 'ease-in'), 1450, 30, 420, 540) + ['3', '2', '1'].map(function (d, i) { return show(mid('sans', d, 170, 1540, 200, GOLD), 16.1 + i, 17.1 + i); }).join('');
    return stage(600, rect(0, 0, 1920, 600, '#1b1b20') + rect(0, 0, 1920, 6, CORAL) + mid('sans', 'MISSION CONTROL', 64, 720, 76, CREAM, 0) + desks + pad + show(at(1660, 330, an('fyPop', 0.5, 21.6, mid('awe', 'Sent!', 150, 0, 30, PAPER, -20))), 21.6));
  }

  // A split-flap board. Rows change over one after another; every cell riffles through a few wrong
  // letters before it settles, and each person's status flips to ARRIVED in its own time.
  function arrivals(snap) {
    var list = T.mix(snap, 24), per = 8, pages = Math.ceil(list.length / per), hold = 22.4 / pages, AZ = 'ABCDEFGHIKLMNOPRSTUVWY', n = 7;
    var scramble = function (len) { var o = ''; for (var i = 0; i < len; i++) { n = (n * 73 + 41) % 1009; o += AZ.charAt(n % AZ.length); } return o; };
    var late = [3, 0, 5, 1, 6, 2, 7, 4]; // the order people "arrive" in
    // frames: [[drawing, from second], ...]; each one drops in like a flap and stays until the next.
    var cell = function (x, y, w, frames) {
      return at(x, y, rect(0, -24, w, 49, '#26262c', 5) + frames.map(function (f, i) { return show(an('fyFlipIn', 0.1, f[1], f[0], 'linear'), f[1], i < frames.length - 1 ? frames[i + 1][1] : null); }).join('') + line('M0 0H' + w, '#0c0c0e', 2.5));
    };
    var riffle = function (out, t, s2, size, c, max) { size = Math.min(size, max / (s2.length * 0.7)); for (var k = 0; k < 2; k++) out.push([txt(18, size * 0.41, size, '#8a8a92', scramble(Math.max(4, s2.length - k)), 'start', max), t + k * 0.14]); out.push([txt(18, size * 0.41, size, c, s2, 'start'), t + 0.28]); };
    var rows = '';
    for (var r = 0; r < per; r++) {
      var y = 152 + r * 57, face1 = [], name = [], pos = [], stat = [];
      for (var g = 0; g < pages; g++) {
        var p = list[g * per + r], i = g * per + r, t = 1.1 + g * hold + r * 0.2;
        if (!p) { face1.push(['', t]); name.push(['', t]); pos.push(['', t + 0.1]); stat.push(['', t + 0.2]); continue; }
        face1.push([at(30, 0, '<g transform="scale(.6)">' + face(p, i) + '</g>'), t]);
        riffle(name, t, two(p).join(' ').trim().toUpperCase() || 'YOU', 36, GOLD, 570);
        riffle(pos, t + 0.12, (Y.job(p) || 'Team').toUpperCase(), 34, PAPER, 660);
        riffle(stat, t + 0.24, 'ON THE WAY', 32, '#ff9f5a', 300);
        var done = 1.1 + g * hold + 2.5 + late[r] * Math.min(0.42, (hold - 4.4) / 8);
        stat.push([txt(18, 13, 32, '#8a8a92', scramble(8), 'start', 300), done]); stat.push([txt(18, 13, 32, '#8a8a92', scramble(7), 'start', 300), done + 0.13]);
        stat.push([rect(0, -24, 340, 49, '#1d5c38', 5) + txt(18, 13, 32, '#b9f5cb', 'ARRIVED', 'start', 300) + line('M286 0l11 12l22-25', '#b9f5cb', 6), done + 0.26]);
      }
      rows += cell(70, y, 60, face1) + cell(140, y, 610, name) + cell(760, y, 700, pos) + cell(1470, y, 340, stat);
    }
    return stage(620, rect(0, 0, 1920, 620, '#111114') + rect(0, 0, 1920, 92, GOLD) + at(80, 14, arrow(62, INK)) + type('sans', 'ARRIVALS', 76, 172, 73, INK, 10) + type('sans', 'LOVE CHURCH', 50, 1850 - wide('sans', 'LOVE CHURCH', 50), 64, INK) + rows);
  }

  // A real jigsaw: every knob fits the socket beside it. The loose pieces lie on the table on both
  // sides, slide in one by one, and the finished picture turns into the L© with its seams still showing.
  function puzzle(snap) {
    var C = 7, R = 3, S = 166, N = C * R, list = T.mix(snap, N), x0 = 960 - C * S / 2, y0 = 34, seam = [], q, r, c;
    // One edge, `out` = 1 knob, -1 socket, 0 straight. (dx, dy) along it, (nx, ny) pointing out of the piece.
    var edgeOf = function (x, y, dx, dy, nx, ny, out) {
      var P = function (u, v) { return (x + dx * u * S + nx * v * out * S).toFixed(1) + ' ' + (y + dy * u * S + ny * v * out * S).toFixed(1); };
      if (!out) return 'L' + P(1, 0);
      return [[0.2, 0.01, 0.43, -0.05, 0.405, 0.05], [0.395, 0.09, 0.335, 0.1, 0.335, 0.165], [0.335, 0.225, 0.4, 0.262, 0.5, 0.262], [0.6, 0.262, 0.665, 0.225, 0.665, 0.165], [0.665, 0.1, 0.605, 0.09, 0.595, 0.05], [0.57, -0.05, 0.8, 0.01, 1, 0]].map(function (k2) { return 'C' + P(k2[0], k2[1]) + ' ' + P(k2[2], k2[3]) + ' ' + P(k2[4], k2[5]); }).join('');
    };
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) seam.push((r * 5 + c * 3 + (r * c) % 2) % 2 ? 1 : -1); // side seams knob either way
    var path = function (col, row) {
      return 'M0 0' + edgeOf(0, 0, 1, 0, 0, -1, row ? -1 : 0) + edgeOf(S, 0, 0, 1, 1, 0, col < C - 1 ? seam[row * C + col] : 0) + edgeOf(S, S, -1, 0, 0, 1, row < R - 1 ? 1 : 0) + edgeOf(0, S, 0, -1, -1, 0, col ? -seam[row * C + col - 1] : 0) + 'Z';
    };
    // The person's photo printed across the whole piece, face in the middle.
    var print = function (p, i, col) {
      if (!p) return rect(-60, -60, S + 120, S + 120, col) + at(S / 2, S / 2 + 8, heartArt(96, 'rgba(255,255,255,.75)'));
      var tag = rect(0, S - 31, S, 31, 'rgba(14,14,16,.72)') + txt(S / 2, S - 9, 19, WHITE, p.name || 'You', 'middle', S - 16);
      if (!p.photo) { var b2 = two(p); return rect(-60, -60, S + 120, S + 120, col) + txt(S / 2, S / 2 + 26, 54, WHITE, b2[0].charAt(0) + b2[1].charAt(0), 'middle') + tag; }
      var f = p.face || [50, 38, 50], half = S / 2 + S * 0.27, cy = S * 0.57, u = T.esc(p.photo);
      var w = Math.min(560, Math.max(half / (f[0] / 100), half / (1 - f[0] / 100), (cy + 4) / (f[1] / 75), (S * 1.27 - cy) / (4 / 3 - f[1] / 75), 6400 / f[2]));
      return rect(-60, -60, S + 120, S + 120, col) + '<image xlink:href="' + u + '" href="' + u + '" x="' + (S / 2 - f[0] / 100 * w).toFixed(1) + '" y="' + (cy - f[1] / 75 * w).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (w * 4 / 3).toFixed(1) + '" preserveAspectRatio="xMidYMid slice"/>' + tag;
    };
    var order = [], seen = {}; for (q = 0; q < N; q++) { var v = (q * 8 + 3) % N; while (seen[v]) v = (v + 1) % N; seen[v] = 1; order.push(v); }
    var defs = '', table = '', seams = '';
    // Last to arrive is drawn last, so a moving piece passes over the ones already down.
    order.forEach(function (i, pos) {
      var col = i % C, row = Math.floor(i / C), px = x0 + col * S, py = y0 + row * S, d = path(col, row), left = pos % 2 === 0, k3 = Math.floor(pos / 2);
      var sx = (left ? 34 : 1920 - 34 - S) + (left ? 1 : -1) * (k3 * 67 % 150) - px, sy = 26 + (k3 * 149) % 350 - py, rot = (pos * 67) % 130 - 65;
      var t = pos < N - 1 ? 1.5 + pos * 0.56 : 1.5 + (N - 1) * 0.56 + 0.9; // the last one makes you wait
      defs += '<clipPath id="fyJg' + i + '"><path d="' + d + '"/></clipPath>';
      seams += at(px, py, '<path d="' + d + '" fill="none" stroke="#0b0b0d" stroke-width="2.4" opacity=".75"/>');
      var spin = function (g) { return '<g transform="translate(' + S / 2 + ' ' + S / 2 + ')">' + g + '</g>'; };
      table += at(px, py, mv('0%{transform:translate(' + sx + 'px,' + sy + 'px)}70%{transform:translate(0,-12px)}88%{transform:translate(0,3px)}100%{transform:translate(0,0)}', 0.75, t, spin(mv('0%{transform:rotate(' + rot + 'deg) scale(.94)}55%{transform:rotate(' + (rot / 6).toFixed(0) + 'deg) scale(1.08)}85%,100%{transform:rotate(0) scale(1)}', 0.75, t, at(-S / 2, -S / 2,
        an('fyFadeOut', 0.15, t + 0.68, '<path transform="translate(7 9)" d="' + d + '" fill="#000" opacity=".3"/>', 'linear') + '<g clip-path="url(#fyJg' + i + ')">' + print(list[i], i, FIVE[(col + row * 2) % 5]) + '</g><path d="' + d + '" fill="none" stroke="#fff" stroke-width="3" opacity=".55" transform="translate(1.2 1.4)"/><path d="' + d + '" fill="none" stroke="#1b1b1f" stroke-width="2.4"/>'))), 'ease-out'));
    });
    var done = 1.5 + (N - 1) * 0.56 + 1.9;
    return stage(570, '<defs>' + defs + '</defs>' + rect(0, 0, 1920, 570, '#b98a5a') + each(7, function (i) { return line('M0 ' + (40 + i * 82) + 'Q480 ' + (24 + i * 82) + ' 960 ' + (42 + i * 82) + 'T1920 ' + (36 + i * 82), '#a87a4b', 4, ' opacity=".6"'); }) + clip('fyJw', rect(x0 - 12, y0 - 12, C * S + 24, R * S + 24, '#94683d', 6) + table, 0, 0, 1920, 570) +
      an('fyIn', 0.9, done, '<g>' + rect(x0, y0, C * S, R * S, CORAL) + at(960, y0 + R * S / 2, logo('lc', 660, PAPER)) + seams + '</g>', 'linear') + burst(960, 280, done + 0.6, 26, 900, FIVE));
  }

  // ================= Quirky =================
  function sheepDirector() {
    var D = '#4a372a', wool = each(12, function (i) { var a = i * Math.PI / 6; return dot((Math.cos(a) * 66).toFixed(0), (-90 + Math.sin(a) * 56).toFixed(0), 32, i % 2 ? WHITE : '#f3efe6'); }) + '<ellipse cy="-90" rx="72" ry="58" fill="#fff"/>';
    var head = at(0, -186, '<ellipse cx="-44" cy="-6" rx="22" ry="10" fill="' + D + '" transform="rotate(-14 -44 -6)"/><ellipse cx="44" cy="-6" rx="22" ry="10" fill="' + D + '" transform="rotate(14 44 -6)"/><ellipse rx="34" ry="43" fill="' + D + '"/>' + dot(-13, -6, 10, WHITE) + dot(13, -6, 10, WHITE) + dot(-11, -5, 4.5, INK) + dot(15, -5, 4.5, INK) + '<g class="fx-chew"><ellipse cy="22" rx="17" ry="10" fill="#8a6a50"/>' + line('M-8 23Q0 28 8 23', INK, 3) + '</g>' + dot(-18, -40, 15, WHITE) + dot(2, -46, 17, WHITE) + dot(21, -39, 14, WHITE) + line('M-40-6C-44-74 44-74 40-6', INK, 8) + rect(-52, -18, 18, 34, INK, 8) + rect(34, -18, 18, 34, INK, 8) + line('M-42 14Q-36 46-12 42', INK, 5) + dot(-10, 42, 6, INK));
    var sheepAt = function (x, y, s) { return at(x, y, m.sheep(0, 0, s)); };
    var pics = [sheepAt(90, 128, 2.2), sheepAt(60, 120, 1.2) + sheepAt(130, 126, 1.2), sheepAt(70, 190, 4), sheepAt(50, 122, 1) + sheepAt(95, 112, 1) + sheepAt(140, 122, 1)];
    var mon = pics.map(function (p, i) { return at(1010 + i % 2 * 226, 34 + Math.floor(i / 2) * 176, rect(-8, -8, 212, 162, BLACK, 8) + clip('fySd' + i, rect(0, 0, 196, 146, ['#7fb2d8', '#8fbf9a', '#e0b07a', '#b79ad0'][i]) + rect(0, 112, 196, 40, '#5d8a5a') + p, 0, 0, 196, 146)) ; }).join('');
    var box = function (i, a, b) { return show('<rect x="' + (1006 + i % 2 * 226) + '" y="' + (30 + Math.floor(i / 2) * 176) + '" width="204" height="154" rx="6" fill="none" stroke="#ff3b2f" stroke-width="10"/>', a, b); };
    return stage(440, rect(960, 0, 520, 380, '#26262c', 16) + mon + box(0, 0, 5.4) + box(1, 5.4, 8.4) + box(2, 8.4, 11.2) + box(3, 11.2) + at(660, 400, '<g transform="scale(1.35)">' + hop(wool + head, 0.8) + '</g>') + rect(470, 330, 980, 110, '#45454f', 14) + rect(470, 330, 980, 16, '#6a6a76', 8) + each(8, function (i) { return rect(900 + i * 62, 364, 44, 32, i === 2 ? RED : i === 5 ? GREEN : '#26262c', 6); }) + show(at(842, 330, line('M-90-60L20 40', D, 22) + dot(22, 44, 13, INK)), 0) +
      say(410, 100, 'Stand by.', 1.4, 3.6, 62, true) + say(410, 100, 'Ready two…', 3.8, 5.4, 62, true) + say(410, 100, 'Take two!', 5.5, 8.2, 62, true) + say(410, 100, 'Beautiful.', 8.5, 11, 62, true) + say(410, 100, 'Baa.', 11.3, null, 62, true));
  }

  function gaffRoll() {
    var S = '#3d3d46', y = 372, things = [[330, at(0, 0, '<g transform="scale(.8)">' + shape('M-46-150H46L36 0H-36Z', WHITE, edge(5)) + shape('M-43-108H43L38-52H-38Z', CORAL) + '</g>')], [640, line('M-90 0Q-60-60-20-20T60-14T120 0', '#ff8a1f', 14)], [930, shape('M-54 0L-14-130H14L54 0Z', '#ff8a1f', edge(5)) + shape('M-34-62L-24-94H24L34-62Z', WHITE) + rect(-70, -10, 140, 14, '#ff8a1f', 4)], [1250, '<g transform="scale(.95)">' + person({}, 2, { mood: 'yikes', headset: true }) + '</g>'], [1580, rect(-70, -78, 140, 78, '#26262c', 8) + each(4, function (i) { return dot(-45 + i * 30, -40, 9, i % 2 ? GREEN : RED); })]];
    var secs = 11, t0 = 1.2, roll = '<circle r="78" fill="' + S + '"/><circle r="46" fill="#c98f52"/><circle r="38" fill="#1b1b20"/>' + line('M0-78V-50M55-55L36-36', '#5a5a66', 5);
    return stage(400, rect(0, y, 1920, 30, '#55555f') + things.map(function (t) { return at(t[0], y, t[1]); }).join('') + an('fyGrow', secs, t0, rect(0, y - 6, 1920, 22, S), 'linear') + things.map(function (t, i) { return at(t[0], y - 46, an('fyStampIn', 0.3, t0 + secs * (t[0] + 60) / 1920, '<g transform="rotate(' + (i % 2 ? 7 : -7) + ')">' + rect(-100, -17, 200, 34, S) + line('M-100-17l8 8l-8 8l8 8l-8 8M100-17l-8 8l8 8l-8 8l8 8', '#2b2b33', 4) + '</g>')); }).join('') + at(0, y - 84, mv('from{transform:translateX(0)}to{transform:translateX(1920px)}', secs, t0, mv('to{transform:rotate(' + 1920 / (6.283 * 78) * 360 + 'deg)}', secs, t0, roll + at(0, 0, ''), 'linear') + dot(-20, -96, 0, INK), 'linear')) + show(at(960, 130, an('fyPop', 0.5, 12.4, mid('sans', 'Fixed it.', 130, 0, 0, WHITE, -20).replace('fill="' + WHITE + '"', 'fill="' + WHITE + '" stroke="' + INK + '" stroke-width="120" stroke-linejoin="round" paint-order="stroke"'))), 12.4));
  }

  function forklift() {
    var driver = at(-10, -96, '<g transform="scale(.8)">' + shape('M-28 40V0Q-28-14 0-14Q28-14 28 0V40Z', RED) + at(0, -46, Y.drawn(4, 0)) + shape('M-34-58Q-30-92 0-92Q30-92 34-58Z', GOLD) + rect(-42, -62, 84, 9, GOLD, 4) + '</g>');
    var wheel = function (x) { return at(x, -24, '<g class="fx-wheel" style="animation-duration:.7s">' + dot(0, 0, 25, BLACK) + dot(0, 0, 11, STEEL) + line('M0-20V20', '#55555f', 4) + '</g>'); };
    var truck = rect(-78, -88, 150, 66, '#f6c21c', 12) + driver + line('M-66-84V-196H52L66-84', INK, 8) + line('M90-10V-178', '#55555f', 13) + wheel(-46) + wheel(44) + '<g style="animation:fyBlink .5s steps(1) infinite">' + dot(-8, -206, 11, '#ff8a1f') + '</g>';
    var bat = rect(0, -34, 128, 46, '#26262c', 8) + rect(86, -34, 42, 46, '#c98f52', 8) + rect(128, -22, 12, 22, STEEL, 3) + mid('sans', 'AA', 34, 44, 1, WHITE);
    var fork = function (b) { return '<g>' + line('M96-24V8H236', '#55555f', 10) + (b ? at(102, -4, bat) : '') + '</g>'; }, pack = rect(-90, -230, 180, 230, '#26262c', 16) + rect(-70, -210, 140, 64, '#9fd3b0', 6) + line('M44-230V-330', STEEL, 9);
    var low = '<g style="animation:fyBlink .7s steps(1) infinite">' + rect(-56, -194, 30, 32, RED, 3) + '</g>', full = each(4, function (i) { return rect(-56 + i * 29, -194, 24, 32, GREEN, 3); });
    var mic = person({}, 0, { headset: true, shirt: GREEN });
    return stage(430, rect(0, 400, 1920, 30, '#55555f') + at(1500, 402, pack + show(low, 0, 8.6) + show(full, 8.6) + rect(-70, -120, 140, 62, '#111', 6)) +
      show(at(1356, 372, bat), 7.6, 8.6) + at(0, 402, mv('0%{transform:translateX(-300px)}52%,66%{transform:translateX(1250px)}100%{transform:translateX(-340px)}', 13.4, 0.6, '<g transform="scale(1)">' + truck + mv('0%{transform:translateY(-70px)}40%,100%{transform:translateY(0)}', 2.4, 5.6, show(fork(true), 0, 7.6) + show(fork(false), 7.6)) + '</g>', 'linear')) + at(1760, 402, '<g transform="scale(1.25)">' + show(person({}, 0, { headset: true, shirt: GREEN }), 0, 8.8) + show(hop(person({}, 0, { headset: true, shirt: GREEN, up: true, mood: 'wide' }), 0.4), 8.8) + '</g>') + say(1010, 90, 'Beep. Beep. Beep.', 9.8, 13.4, 58));
  }

  function micStand() {
    var X = 980, boom = function (a) { return a + '{transform:rotate('; };
    var arm = line('M0 0H330', STEEL, 13) + line('M-70 0H0', STEEL, 20) + at(330, 0, '<g transform="rotate(14)">' + rect(0, -11, 74, 22, '#4a4a55', 6) + dot(88, 0, 24, GREY) + line('M72-18V18M88-24V24M104-18V18', '#6f6f78', 3) + '</g>');
    var droop = mv(boom('0%') + '-26deg)}' + boom('10%') + '-26deg)}' + boom('30%') + '44deg)}' + boom('41%') + '44deg)}' + boom('45%') + '-34deg)}' + boom('62%') + '-26deg)}' + boom('80%') + '44deg)}' + boom('90%') + '44deg)}' + boom('93%') + '-28deg)}' + boom('100%') + '-26deg)}', 14, 0.6, arm);
    var who = function (o) { return '<g transform="scale(1.35)">' + person({}, 5, o) + '</g>'; }, W = { walk: true, headset: true, shirt: BLUE }, U = { up: true, headset: true, shirt: BLUE };
    return stage(520, rect(0, 494, 1920, 26, '#55555f') + line('M' + X + ' 200V490M' + (X - 80) + ' 494L' + X + ' 440L' + (X + 80) + ' 494', STEEL, 13) + dot(X, 200, 20, GREY) + at(X, 200, droop) +
      show(at(0, 494, mv('from{transform:translateX(2060px)}to{transform:translateX(1210px)}', 1.7, 4.6, '<g transform="scale(-1 1)">' + hop(who(W), 0.18) + '</g>', 'linear')), 4.6, 6.3) + show(at(1210, 494, who(U)), 6.3, 7.8) + show(at(0, 494, mv('from{transform:translateX(1210px)}to{transform:translateX(1560px)}', 1.6, 7.8, hop(who(W), 0.3), 'linear')), 7.8, 9.4) + show(at(1560, 494, who({ headset: true, shirt: BLUE })), 9.4, 12.4) + show(at(0, 494, mv('from{transform:translateX(1560px)}to{transform:translateX(1210px)}', 1.1, 12.4, '<g transform="scale(-1 1)">' + hop(who(W), 0.18) + '</g>', 'linear')), 12.4, 13.5) + show(at(1210, 494, who(U)), 13.5) + say(1500, 120, 'Nailed it.', 9.5, 11.8, 54, true));
  }

  function haze() {
    var puff = function (x, y, r, t, s) { return at(x, y, mv('0%{opacity:0;transform:scale(.1)}30%{opacity:.9}100%{opacity:.85;transform:scale(1)}', s || 4, t, dot(0, 0, r, '#e3e3ea') + dot(r * 0.6, -r * 0.3, r * 0.7, WHITE) + dot(-r * 0.6, -r * 0.2, r * 0.66, '#d6d6de'), 'ease-out')); };
    var small = each(7, function (i) { return at(560, 380, mv('0%{opacity:0;transform:translate(0,0) scale(.3)}25%{opacity:.9}100%{opacity:0;transform:translate(' + (200 + i * 40) + 'px,' + (-50 - i % 3 * 30) + 'px) scale(1.6)}', 2.2, 1 + i * 0.6, dot(0, 0, 36, '#e3e3ea'), 'ease-out')); });
    var big = each(22, function (i) { return puff((i * 389) % 1960, 500 - (i % 4) * 88, 120 + i % 3 * 34, 5.6 + i * 0.22, 3); });
    var unit = rect(330, 360, 220, 118, '#26262c', 14) + rect(536, 392, 34, 44, '#55555f', 6) + mid('sans', 'HAZE', 60, 436, 438, CORAL, 10) + rect(352, 478, 30, 16, INK) + rect(498, 478, 30, 16, INK);
    var guy = function (o) { return '<g transform="translate(1180 494) scale(1.35)">' + person({}, 0, o) + '</g>'; };
    var thumb = '<g transform="scale(1.7)">' + line('M0 60V0', '#3a3a44', 22) + rect(-19, -40, 38, 42, WHITE, 12) + rect(-17, -70, 16, 42, WHITE, 8) + line('M4-28H18M4-16H18', INK, 3) + '</g>';
    return stage(540, rect(0, 494, 1920, 46, '#55555f') + show(guy({ headset: true }), 0, 5) + show(guy({ headset: true, up: true, mood: 'yikes' }), 5) + '<g class="fx-rattle">' + unit + '</g>' + small + big + say(1290, 110, 'Little more…', 2, 4.4, 60) + say(1290, 110, 'Too much!', 5, 7.6, 60) + at(1180, 330, mv('0%{transform:translateY(300px)}100%{transform:translateY(0)}', 0.6, 11, thumb, 'ease-out')));
  }

  // ================= February: Love People =================
  function loveNotes() {
    var N = [['You Belong.', CORAL], ['So Glad', PINK, 'You’re Here'], ['Praying', BLUE, 'For You'], ['Thank You', GREEN, 'For Serving']];
    var env = N.map(function (n, i) { var x = 250 + i * 473, t = 2.6 + i * 2.2; return at(x, 470, an('fyPop', 0.5, 0.9 + i * 0.25, rect(-190, -190, 380, 230, n[1], 10) + mv('0%{transform:scaleY(1)}100%{transform:scaleY(-1)}', 0.5, t, at(0, 0, ''), 'ease-in') + clip('fyLn' + i, mv('from{transform:translateY(190px)}to{transform:translateY(0)}', 0.8, t + 0.3, rect(-164, -340, 328, 330, '#fbfaf5', 4) + (n[2] ? mid('awe', n[0], 62, 0, -262, INK, -20) + mid('awe', n[2], fit('awe', n[2], 62, 296, -20), 0, -194, INK, -20) : mid('awe', n[0], 62, 0, -232, INK, -20)), 'ease-out'), -190, -360, 380, 400) + shape('M-190-190L0-50L190-190V40H-190Z', n[1]) + line('M-190-190L0-50L190-190', 'rgba(0,0,0,.22)', 5) + an('fyFadeOut', 0.2, t + 0.2, shape('M-190-190L0-40L190-190Z', n[1], ' stroke="rgba(0,0,0,.25)" stroke-width="5"') + at(0, -80, heartArt(70, PAPER)), 'linear'))); }).join('');
    return stage(510, rect(0, 70, 1920, 440, CREAM) + env);
  }

  function candyHearts() {
    var S = [['BE KIND', '#f6b7c1'], ['PRAY', '#bfe3c9'], ['STAND BY', '#f8dfa0'], ['SERVE', '#c4d7f2'], ['ON AIR', '#f6b7c1'], ['LOVED', '#e3cdf2'], ['CUE ME', '#bfe3c9'], ['BE SENT', '#f8dfa0'], ['AMEN', '#f6c5a8'], ['TAKE 2', '#c4d7f2']];
    return stage(470, S.map(function (s, i) { var x = 115 + (i % 10) * 188, y = i % 2 ? 150 : 330, late = 0.6 + (i * 3 % 10) * 0.32; return at(x, y, mv('0%{transform:translateY(-1100px) rotate(-60deg)}62%{transform:translateY(0) rotate(' + (i % 2 ? 9 : -9) + 'deg)}76%{transform:translateY(-34px) rotate(' + (i % 2 ? 2 : -2) + 'deg)}100%{transform:translateY(0) rotate(' + (i % 2 ? 7 : -7) + 'deg)}', 1, late, loop('fyLift', 0.7, 4 - i * 0.2, heartArt(228, 'rgba(0,0,0,.25)').replace('scale(', 'translate(7 9) scale(') + heartArt(228, s[1], ' stroke="#fff" stroke-width="3"') + mid('sans', s[0], fit('sans', s[0], 48, 150, 0), 0, -8, '#c23b52', 0)), 'ease-in')); }).join(''));
  }

  function paperHearts() {
    var cols = [RED, PINK, CORAL, PAPER, GOLD];
    var strings = each(13, function (i) { var x = 60 + i * 150, L = [150, 250, 100, 60][i % 4]; return at(x, 0, mv('from{transform:translateY(-420px)}to{transform:translateY(0)}', 1.1, 0.4 + (i * 5 % 13) * 0.12, '<g style="animation:fySwing ' + (1.8 + i % 3 * 0.3) + 's ease-in-out -' + i * 0.3 + 's infinite alternate">' + line('M0-20V' + L, CREAM, 3) + at(0, L * 0.45, heartArt(52, cols[(i + 2) % 5])) + at(0, L + 22, heartArt(86, cols[i % 5])) + '</g>', 'ease-out')); });
    return stage(560, rect(0, 0, 1920, 560, '#8f2f38') + clip('fyPhx', strings, 0, 0, 1920, 380) + words([awe('We love each other', PAPER, 110)], 960, 420, 0, function (g) { return an('fyUp', 0.8, 2.4, g); }) + words([awe('because he loved us first.', PAPER, 82)], 960, 510, 0, function (g) { return an('fyUp', 0.8, 3.4, g); }) + at(1520, 508, an('fyIn', 0.8, 4.6, type('rom', '1 John 4:19 (NLT)', 36, 0, 0, PAPER, -10))));
  }

  function valentines(snap) {
    var list = T.mix(snap, 30), n = list.length, step = 20 / n;
    var box = rect(-170, -330, 340, 330, RED, 24) + shape('M-170-306Q-170-420 0-420Q170-420 170-306Z', RED) + rect(-110, -300, 220, 22, INK, 10) + at(0, -160, heartArt(190, PAPER)) + rect(168, -370, 14, 110, GOLD) + rect(168, -370, 66, 44, GOLD, 4);
    var card = function (p, i) { return rect(-150, -106, 300, 212, '#fbfaf5', 8) + '<rect x="-138" y="-94" width="276" height="188" rx="6" fill="none" stroke="' + [RED, PINK, CORAL][i % 3] + '" stroke-width="7" stroke-dasharray="18 12"/>' + at(-74, 0, '<g transform="scale(1.5)">' + face(p, i) + '</g>') + at(58, -10, txt(0, -26, 24, '#a08d7a', 'TO', 'middle') + names(p, 10, 29, INK, 148)) + at(116, -66, heartArt(34, RED)); };
    var fly = list.map(function (p, i) { return at(0, 0, mv('0%{transform:translate(2100px,' + (150 + i % 2 * 190) + 'px) rotate(' + (i % 2 ? 6 : -6) + 'deg)}84%{opacity:1;transform:translate(560px,' + (160 + i % 2 * 150) + 'px) rotate(0) scale(1)}100%{opacity:0;transform:translate(300px,150px) rotate(-14deg) scale(.24)}', 7.2, 0.7 + i * (15.6 / n), card(p, i), 'linear')); }).join('');
    return stage(480, rect(0, 0, 1920, 480, PINK) + fly + show(at(1180, 290, an('fyPop', 0.6, 21.6, mid('awe', 'Love People.', 230, 0, 0, PAPER, -20))), 21.6) + at(290, 470, '<g class="fx-hop" style="animation-duration:' + Math.max(0.5, step).toFixed(2) + 's">' + box + '</g>'));
  }

  function balloon() {
    var b = heartArt(300, RED) + '<path transform="scale(3)" d="M0 42C-26-6-18-44-4-46M0 42C26-6 18-44 4-46" fill="none" stroke="' + PAPER + '" stroke-width="3" opacity=".6"/>' + line('M-34 108L-44 190M34 108L44 190', '#8a5a33', 5);
    var ride = at(0, 0, b + at(-24, 262, '<g transform="scale(.72)">' + person({}, 1, { up: true }) + '</g>') + at(26, 262, '<g transform="scale(.72)">' + person({}, 2, { up: true }) + '</g>') + rect(-58, 190, 116, 78, '#a8703c', 10) + line('M-58 212H58M-58 238H58', '#8a5a33', 5));
    var cl = function (x, y, s, d) { return at(x, y, '<g style="animation:fyNudge ' + d + 's ease-in-out infinite alternate"><g transform="scale(' + s + ')" fill="#fff" opacity=".92"><circle cx="-60" r="46"/><circle cy="-26" r="62"/><circle cx="66" cy="-4" r="50"/><rect x="-104" y="0" width="216" height="46" rx="23"/></g></g>'); };
    return stage(270, cl(200, 100, 1, 3) + cl(620, 116, 0.8, 4) + cl(1120, 104, 1.1, 3.4) + cl(1640, 114, 0.9, 2.8)) + '<div style="position:absolute;left:0;bottom:9vw;width:24vw;height:32vw;animation:fyFloat 14.4s linear both"><svg viewBox="-230 -200 460 520">' + loop('fySwing', 2.2, 0, ride) + '</svg></div>' + stage(160, rect(0, 0, 1920, 160, RED) + words([awe('Love People Supernaturally', PAPER, 124)], 960, 116, 0, function (g) { return an('fyUp', 0.8, 2.4, g); }));
  }

  function heartbeat() {
    var d = 'M-20 240H250L290 180L330 300L372 90L420 380L462 240H640', h = 'C640 240 700 240 720 262C760 306 830 350 880 400C930 350 1040 290 1040 196C1040 120 960 100 920 130C898 146 884 170 880 186C876 170 862 146 840 130C800 100 720 120 720 196C720 226 740 244 760 240', e = 'H1250L1290 180L1330 300L1372 90L1420 380L1462 240H1940';
    var grid = each(16, function (i) { return line('M' + i * 128 + ' 0V460', '#1f3a2a', 2); }) + each(6, function (i) { return line('M0 ' + (40 + i * 80) + 'H1920', '#1f3a2a', 2); });
    var path = d + h + e, tr = function (w, c, o) { return '<path d="' + path + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" opacity="' + o + '" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" style="animation:fyDraw 5.5s linear 1s both"/>'; };
    return stage(460, rect(0, 0, 1920, 460, '#0d1712') + grid + tr(24, RED, 0.3) + tr(10, '#ff6a5f', 1) + at(880, 250, '<g style="animation:fyBeat 1.2s ease-in-out 7s infinite">' + an('fyIn', 0.8, 6.4, heartArt(230, RED)) + '</g>') + at(60, 420, an('fyUp', 0.7, 7, type('awe', 'Love God.', 112, 0, 0, PAPER, -20))) + at(1860 - wide('awe', 'Love People.', 112, -20), 420, an('fyUp', 0.7, 8.2, type('awe', 'Love People.', 112, 0, 0, PAPER, -20))));
  }

  // ================= Events =================
  function flower(c, c2, s) { return '<g transform="scale(' + s + ')">' + each(8, function (i) { return '<g transform="rotate(' + i * 45 + ')"><ellipse cy="-46" rx="21" ry="38" fill="' + (i % 2 ? c : c2) + '"/></g>'; }) + dot(0, 0, 20, GOLD) + '</g>'; }
  function radiantFlowers() {
    var spots = [[60, 60, 1.2], [180, 340, 1.5], [400, 400, 1], [90, 210, 0.8], [330, 40, 0.9], [620, 24, 0.8], [660, 404, 0.9], [1860, 60, 1.2], [1740, 344, 1.5], [1520, 402, 1], [1830, 210, 0.8], [1590, 36, 0.9], [1300, 22, 0.8], [1260, 406, 0.9], [960, 14, 0.7], [960, 414, 0.8]];
    var bloom = spots.map(function (p, i) { return at(p[0], p[1], mv('0%{transform:scale(0) rotate(-120deg)}80%{transform:scale(1.1) rotate(8deg)}100%{transform:scale(1) rotate(0)}', 1.4, 0.8 + (i * 5 % 16) * 0.2, '<g style="animation:fySwing ' + (2 + i % 3 * 0.4) + 's ease-in-out infinite alternate">' + flower([PAPER, PINK, '#f6b7a1'][i % 3], ['#ffe4dc', '#f2b9bb', '#ffd3c2'][i % 3], p[2]) + '</g>', 'ease-out')); }).join('');
    return stage(430, rect(0, 0, 1920, 430, '#c93030') + clip('fyRf2', bloom, 0, 0, 1920, 430) + at(960, 186, an('fyUp', 1, 2.6, logo('radiant', 780))) + at(960, 334, an('fyIn', 0.9, 3.8, mid('fig', 'Thursday, January 14', 72, 0, 0, PAPER, -10))));
  }

  function baptismRipples() {
    var rip = function (x, y, t, s) { return each(3, function (i) { return at(x, y, mv('0%{opacity:0;transform:scale(.05)}12%{opacity:.8}100%{opacity:0;transform:scale(1)}', 4.6, t + i * 0.7, '<ellipse rx="' + 900 * s + '" ry="' + 210 * s + '" fill="none" stroke="#cfe0f7" stroke-width="' + 7 + '"/>', 'ease-out')); }); };
    return stage(440, '<defs><linearGradient id="fyWat" x2="0" y2="1"><stop offset="0" stop-color="#456db0"/><stop offset="1" stop-color="#22386a"/></linearGradient></defs>' + rect(0, 0, 1920, 440, 'url(#fyWat)') + clip('fyBr', mv('0%{opacity:1;transform:translate(960px,-60px)}96%{opacity:1}100%{opacity:0;transform:translate(960px,220px)}', 0.7, 0.8, shape('M0-44C30 0 26 26 0 26C-26 26-30 0 0-44Z', '#cfe0f7'), 'ease-in') + rip(960, 230, 1.5, 1) + rip(420, 330, 5, 0.5) + rip(1520, 130, 7, 0.5) + rip(960, 230, 9, 1), 0, 0, 1920, 440) + words([awe('Baptism Sunday', PAPER, 210)], 960, 240, 0, function (g) { return an('fyIn', 1.6, 2, g); }) + at(960, 348, an('fyIn', 1.4, 3.4, mid('rom', 'January 17', 84, 0, 0, PAPER, -30))));
  }

  // REV: their own crown, hand and characters (SZN brand files).
  var REVD = 'Wednesday, February 10', RR = '#c8443c', RY = '#e2ce2b', RP = '#5b3f66';
  function brick() { return rect(0, 0, 1920, 560, '#8c3a30') + each(9, function (r) { return line('M0 ' + (r + 1) * 62 + 'H1920', '#6d2b23', 6) + each(14, function (c) { return line('M' + (c * 146 + (r % 2) * 73) + ' ' + r * 62 + 'v62', '#6d2b23', 6); }); }); }
  function graffiti() {
    var spray = function (id, body, x, y, w, h, t, s) { var c = ''; for (var i = 0; i < 6; i++) c += '<rect x="' + x + '" y="' + (y + i * h / 6) + '" width="' + w + '" height="' + (h / 6 + 1) + '" style="animation:fyGrow ' + s / 6 + 's linear ' + (t + i * s / 6).toFixed(2) + 's both;transform-origin:' + x + 'px 0"/>'; return '<clipPath id="' + id + '">' + c + '</clipPath><g clip-path="url(#' + id + ')">' + body + '</g>'; };
    var can = '<g transform="rotate(-18)">' + rect(-34, 0, 68, 150, RY, 10) + rect(-34, 44, 68, 60, INK) + rect(-24, -20, 48, 24, STEEL, 6) + rect(-12, -40, 24, 22, WHITE, 4) + '</g><g class="fx-shake">' + each(3, function (i) { return dot(-52 - i * 26, -36 + i % 2 * 14, 13 + i * 5, 'rgba(255,255,255,.4)'); }) + '</g>';
    var path = '0%{transform:translate(2000px,300px)}8%{transform:translate(480px,60px)}12%{transform:translate(120px,130px)}16%{transform:translate(480px,220px)}20%{transform:translate(120px,320px)}26%{transform:translate(480px,430px)}30%{transform:translate(720px,90px)}38%{transform:translate(1280px,170px)}44%{transform:translate(720px,260px)}52%{transform:translate(1280px,400px)}56%{transform:translate(1800px,70px)}64%{transform:translate(1440px,200px)}72%{transform:translate(1800px,420px)}82%,100%{transform:translate(2150px,300px)}';
    var L = 'REV', z = 360, w = wide('rev', L, z);
    return Y.revDate(stage(560, brick() + spray('fyG1', at(280, 270, logo('revCrown', 600, RY)), 0, 0, 560, 560, 1.3, 2.4) + spray('fyG2', '<g stroke="' + INK + '" stroke-width="54" stroke-linejoin="round">' + type('rev', L, z, 960 - w / 2 - 8, 392, INK) + '</g>' + type('rev', L, z, 960 - w / 2, 384, '#fbf2df'), 490, 0, 940, 560, 4, 2.8) + spray('fyG3', at(1640, 268, logo('revTag', 500, WHITE)), 1360, 0, 560, 560, 7.6, 2.4) + mv(path, 12, 0.8, can, 'linear'), true), REVD);
  }
  function scoreboard() {
    var led = function (s, size, x, y, c) { return mid('sans', s, size, x, y, c || '#ffcf3f', 20); };
    var clock = each(6, function (i) { return show(led('0:0' + (5 - i), 190, 960, 356, i > 2 ? '#ff5a4a' : '#ffcf3f'), i ? 2 + i : 0, i < 5 ? 3 + i : 8.2); });
    var bulbs = each(22, function (i) { return '<g style="animation:fyBlink .6s steps(1) -' + i % 2 * 0.3 + 's infinite">' + dot(292 + i * 63.6, 34, 11, RY) + '</g>'; });
    var board = rect(240, 0, 1440, 490, RY, 34) + rect(254, 14, 1412, 462, RP, 24) + rect(270, 58, 1380, 400, '#17171c', 14) + bulbs + led('REV RALLY', 116, 960, 168, PAPER) + at(0, 0, clock) + show(at(450, 330, led('HOME', 58, 0, 0, PAPER)) + at(1470, 330, led('REV', 58, 0, 0, PAPER)), 0, 8.2) + show(at(960, 356, an('fyPop', 0.4, 8.2, led('LET’S GO', 180, 0, 0, RY))), 8.2);
    return Y.revDate(stage(490, '<g>' + mv('0%,100%{transform:translate(0,0)}20%{transform:translate(-14px,6px)}40%{transform:translate(12px,-6px)}60%{transform:translate(-9px,4px)}80%{transform:translate(6px,-3px)}', 0.5, 8, board, 'linear') + '</g>' + show(at(175, 488, Y.strut(Y.shoeGuy(300))) + at(1745, 488, Y.strut(Y.earthGuy(300), -0.23)), 8.2)) + '<div class="fy-stage" style="height:25vw"><svg viewBox="0 0 1920 480">' + burst(260, 250, 8.2, 24, 700, [RY, RR, WHITE, '#3f9b4e']) + burst(1660, 250, 8.4, 24, 700, [RY, RR, WHITE, '#2f7fd6']) + '</svg></div>', REVD);
  }
  function skateboard() {
    var wheel = function (x) { return at(x, 24, '<g class="fx-wheel" style="animation-duration:.35s">' + dot(0, 0, 22, RY) + dot(0, 0, 8, INK) + line('M0-16V16', INK, 4) + '</g>'); };
    var board = shape('M-190-26Q-176 0-150 0H150Q176 0 190-26L200-14Q180 16 150 16H-150Q-180 16-200-14Z', RP, edge(6)) + wheel(-110) + wheel(110);
    var rider = '<g transform="translate(0 -46)">' + at(0, 0, board) + '</g>' + at(0, -40, Y.shoeGuy(330));
    var path = '0%{transform:translate(-300px,110px)}14%{transform:translate(240px,110px)}15%{transform:translate(260px,110px) rotate(20deg)}26%{transform:translate(560px,470px) rotate(26deg)}30%{transform:translate(700px,520px) rotate(0)}52%{transform:translate(1220px,520px) rotate(0)}58%{transform:translate(1400px,440px) rotate(-36deg)}66%{transform:translate(1560px,120px) rotate(-52deg)}74%{transform:translate(1500px,60px) rotate(-240deg)}84%{transform:translate(1330px,440px) rotate(-328deg)}87%{transform:translate(1180px,520px) rotate(-360deg)}93%{transform:translate(640px,500px) rotate(-345deg)}97%{transform:translate(420px,250px) rotate(-318deg)}100%{transform:translate(190px,110px) rotate(-360deg)}';
    var ramp = shape('M0 130H300Q360 420 620 530H1200Q1560 510 1640 130H1920V560H0Z', '#d9a066') + shape('M0 118H308L312 142H0ZM1628 118H1920V142H1632Z', RP) + each(12, function (i) { return line('M' + (90 + i * 160) + ' 556V' + (i < 2 || i > 9 ? 150 : 540), '#c28a4f', 4); });
    return Y.revDate(stage(720, '<g transform="translate(0 160)">' + rect(300, 118, 1340, 450, RR) + ramp + mv(path, 11, 0.8, rider, 'linear') + at(1770, 122, Y.strut('<g transform="scale(-1 1)">' + Y.earthGuy(270) + '</g>')) + '</g>' + mid('rev', 'REV RALLY', 190, 960, 420, '#fbf2df', 20).replace(/^/, '<g stroke="' + INK + '" stroke-width="0" style="animation:fyPop .6s ease-out 10.6s both"><g stroke="' + INK + '" stroke-width="26" stroke-linejoin="round" transform="translate(-6 6)">' + mid('rev', 'REV RALLY', 190, 960, 420, INK, 20) + '</g>') + '</g>'), REVD);
  }

  function relationship() {
    return stage(440, rect(0, 0, 1920, 440, '#e2574b') + [[1500, 230, 6, BLUE, 0.8], [1450, 226, -4, PAPER, 1.2]].map(function (b) { return at(b[0], b[1], an('fyBlock', 0.7, b[4], '<g transform="rotate(' + b[2] + ')">' + rect(-190, -170, 380, 340, b[3]) + '</g>')); }).join('') +
      at(1450, 226, mv('0%{opacity:0;transform:translate(-150px,0)}100%{opacity:1;transform:translate(-44px,0)}', 0.9, 2.6, heartArt(190, RED), 'ease-out') + mv('0%{opacity:0;transform:translate(150px,0)}100%{opacity:1;transform:translate(48px,14px)}', 0.9, 2.6, heartArt(190, '#f28b7a'), 'ease-out') + mv('0%{opacity:0;transform:scale(.6)}30%{opacity:.8}100%{opacity:0;transform:scale(1.9)}', 1.6, 3.5, heartArt(230, 'none', ' stroke="' + RED + '" stroke-width="5"'), 'ease-out', 5)) +
      at(80, 178, an('fyUp', 0.7, 1, type('awe', 'Relationship', 180, 0, 0, PAPER, -20))) + at(80, 330, an('fyUp', 0.7, 1.4, type('awe', 'Sunday', 180, 0, 0, PAPER, -20))) + at(690, 326, an('fyIn', 0.8, 2.4, type('rom', 'Sunday, February 14', 54, 0, 0, PAPER, -30))) + at(1790, 40, an('fyLand', 0.7, 2.8, arrow(80, PAPER))));
  }

  // VALOR's own mark and lettering (26.3 screens), in their black and army green.
  var VG = '#6b7a59', VD = 'Thursday, February 18';
  function vbar(y) { return rect(0, y, 1920, 92, VG) + at(0, y, mid('sans', 'VALOR Night  ·  ' + VD, 56, 960, 66, PAPER, -10)); }
  function shieldWall() {
    var sh = function (i) { return shape('M-128-190Q0-226 128-190V40Q120 150 0 206Q-120 150-128 40Z', i % 2 ? '#3d443a' : '#4a5245', ' stroke="#20231e" stroke-width="10"') + shape('M-100-164Q0-192 100-164V34Q94 122 0 170Q-94 122-100 34Z', 'none', ' stroke="#8c9683" stroke-width="6"') + Y.img('valorV', 128, 100, -64, -62) + [[-92, -158], [92, -158], [0, 158]].map(function (p) { return dot(p[0], p[1], 8, '#aab39f'); }).join(''); };
    var order = [4, 3, 5, 2, 6, 1, 7, 0, 8];
    var row = each(9, function (i) { var t = 0.9 + order.indexOf(i) * 0.42; return at(960 + (i - 4) * 224, 250, mv('0%{transform:translateY(560px)}78%{transform:translateY(-22px)}100%{transform:translateY(0)}', 0.5, t, sh(i), 'ease-out')); });
    return stage(560, rect(0, 0, 1920, 560, '#141513') + clip('fyVs', '<g>' + mv('0%,100%{transform:translate(0,0)}25%{transform:translate(0,14px)}60%{transform:translate(0,-6px)}', 0.35, 5, row, 'linear') + '</g>', 0, 0, 1920, 480) + an('fyIn', 0.8, 5.8, '<g opacity=".78">' + rect(0, 0, 1920, 468, '#141513') + '</g>', 'linear') + at(960, 236, an('fyStampIn', 0.45, 6.4, Y.img('valorWord', 1160, 175, -580, -88), 'ease-in')) + vbar(468));
  }
  function forged() {
    var hits = [1.8, 3.2, 4.6, 6], W = 1000, H = 151, x = 960 - W / 2, y = 176;
    var spark = hits.map(function (t, h) { return each(16, function (i) { var a = -3.04 + i * 0.193; return at(560 + h * 270, 270, mv('0%{opacity:0;transform:translate(0,0)}6%{opacity:1}100%{opacity:0;transform:translate(' + (Math.cos(a) * (180 + i * 29 % 170)).toFixed(0) + 'px,' + (Math.sin(a) * (150 + i * 41 % 150)).toFixed(0) + 'px)}', 0.8, t, line('M0 0L' + (Math.cos(a) * 22).toFixed(0) + ' ' + (Math.sin(a) * 22).toFixed(0), i % 2 ? GOLD : '#ff8a1f', 6), 'ease-out')); }); }).join('');
    var css = '0%{transform:translate(560px,250px) rotate(38deg)}'; hits.forEach(function (t, h) { var p = t / 7 * 100; css += (p - 4).toFixed(1) + '%{transform:translate(' + (560 + h * 270) + 'px,250px) rotate(46deg)}' + p.toFixed(1) + '%{transform:translate(' + (560 + h * 270) + 'px,250px) rotate(-8deg)}'; }); css += '100%{transform:translate(2300px,200px) rotate(40deg)}';
    var hammer = line('M30-20L300-150', '#8a5a33', 26) + '<g transform="rotate(-26)">' + rect(-46, -78, 92, 100, '#8d9099', 10) + rect(-46, -78, 92, 22, STEEL, 10) + '</g>';
    var glow = hits.map(function (t, h) { return an('fyIn', 0.2, t, '<g opacity=".28">' + rect(x + h * 250 - 10, y - 14, 270, H + 28, '#ff6a1f', 30) + '</g>', 'linear'); }).join('');
    var parts = hits.map(function (t, h) { return clip('fyFg' + h, an('fyIn', 0.1, t, Y.img('valorWord', W, H, x, y), 'linear'), x + h * 250, y - 6, 251, H + 12); }).join('');
    return stage(560, rect(0, 0, 1920, 560, '#141513') + rect(330, 344, 1260, 54, '#3a3f38', 8) + shape('M560 398H1360L1290 468H630Z', '#2b2f29') + an('fyFadeOut', 3, 8, glow, 'linear') + parts + clip('fyFo', spark + show(mv(css, 7, 0, hammer, 'linear'), 0, 7), 0, 0, 1920, 468) + vbar(468));
  }

  function communion() {
    var cup = shape('M-62-150H62Q58-52 0-40Q-58-52-62-150Z', '#d8c39a') + '<ellipse cy="-150" rx="62" ry="14" fill="#7a2330"/>' + rect(-8, -44, 16, 56, '#c4ab7c') + '<ellipse cy="14" rx="48" ry="12" fill="#c4ab7c"/>';
    var bread = shape('M-120 10Q-128-66-50-74Q60-92 116-54Q142-10 116 10Z', '#c98f52') + line('M-66-58L-44-24M-14-70L6-32M42-70L58-34', '#e9c28d', 9);
    return stage(440, rect(0, 0, 1920, 440, BLUE) + [[1390, 224, -3, GREEN, 0.8], [1580, 210, 3, '#e2574b', 1.2]].map(function (b) { return at(b[0], b[1], an('fyBlock', 0.8, b[4], '<g transform="rotate(' + b[2] + ')">' + rect(-140, -180, 280, 360, b[3]) + '</g>')); }).join('') + at(1590, 330, an('fyIn', 1.6, 2.4, '<g transform="scale(1.25)">' + cup + '</g>')) + at(1370, 334, an('fyIn', 1.6, 3.2, bread)) +
      at(80, 178, an('fyUp', 0.9, 1, type('awe', 'Communion', 190, 0, 0, PAPER, -20))) + at(80, 336, an('fyUp', 0.9, 1.5, type('awe', 'Sunday', 190, 0, 0, PAPER, -20))) + at(690, 330, an('fyIn', 1, 2.6, type('rom', 'Sunday, February 21', 54, 0, 0, PAPER, -30))));
  }

  function allIn(date) {
    var a = each(12, function (i) { var q = i / 12 * 6.283 + 0.26, x = Math.cos(q) * 1150, y = Math.sin(q) * 420; return at(960, 176, mv('0%{opacity:0;transform:translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px)}20%{opacity:1}100%{opacity:0;transform:translate(' + (x * 0.1).toFixed(0) + 'px,' + (y * 0.1).toFixed(0) + 'px)}', 1.7, 0.8 + i % 4 * 0.35, '<g transform="rotate(' + (q * 57.3 + 180 + 45).toFixed(0) + ')">' + at(-45, -45, arrow(100, [CORAL, PINK, GOLD, PAPER][i % 4])) + '</g>', 'ease-in')); });
    return stage(430, rect(0, 0, 1920, 430, INK) + rect(0, 0, 1920, 6, CORAL) + clip('fyAi', a, 0, 6, 1920, 424) + at(960, 220, an('fyStampIn', 0.45, 3, mid('awe', 'All-In', 260, 0, 0, CORAL, -20), 'ease-in')) + at(960, 326, an('fyUp', 0.7, 3.8, mid('awe', 'Leadership Night', 110, 0, 0, CREAM, -20))) + at(960, 396, an('fyIn', 0.8, 4.8, mid('rom', typeof date === 'string' ? date : 'Thursday, February 25', 54, 0, 0, CREAM, -30))));
  }

  function annualReport() {
    var fr = function (x, y, r, c, t, body) { return at(x, y, an('fyBlock', 0.7, t, '<g transform="rotate(' + r + ')">' + rect(-150, -160, 300, 320, c) + rect(-138, -148, 276, 296, '#fbfaf5') + body + '</g>')); };
    var bars = [60, 104, 150, 212].map(function (h, i) { return at(-96 + i * 64, 116, mv('from{transform:scaleY(0)}to{transform:scaleY(1)}', 0.7, 3 + i * 0.4, rect(-22, -h, 44, h, FIVE[i]), 'ease-out')); }).join('');
    var crowd = [[-74, 124, 1], [0, 134, 2], [74, 124, 3]].map(function (p) { return at(p[0], p[1], '<g transform="scale(.92)">' + hop(person({}, p[2], { up: true }), 0.7, -p[2] * 0.2) + '</g>'); }).join('');
    return stage(440, rect(0, 0, 1920, 440, '#f7f3e8') + fr(1180, 214, -5, BLUE, 0.8, bars) + fr(1470, 206, 4, CORAL, 1.2, crowd) + fr(1750, 224, -3, GREEN, 1.6, at(0, 30, an('fyPop', 0.6, 4.2, heartArt(210, RED)))) + at(80, 180, an('fyUp', 0.7, 1, type('awe', 'Annual', 200, 0, 0, INK, -20))) + at(80, 344, an('fyUp', 0.7, 1.4, type('awe', 'Report', 200, 0, 0, INK, -20))) + at(80, 412, an('fyIn', 0.8, 2.4, type('rom', 'Sunday, February 28', 54, 0, 0, INK, -30))) + at(690, 60, an('fyLand', 0.7, 2.8, arrow(90, CORAL))));
  }

  function vinyl() {
    var R = 262, disc = dot(0, 0, R, '#111113') + [240, 218, 196, 174, 152].map(function (r) { return '<circle r="' + r + '" fill="none" stroke="#2b2b30" stroke-width="3"/>'; }).join('') + shape('M0 0L-60-250A258 258 0 0 1 40-254Z', WHITE, ' opacity=".08"') + shape('M0 0L60 250A258 258 0 0 1-40 254Z', WHITE, ' opacity=".08"') + dot(0, 0, 120, CORAL) + mid('awe', 'Heart & Soul', 38, 0, -52, PAPER, -10) + mid('sans', 'March 26', 34, 0, 72, PAPER, -10) + dot(0, 0, 10, '#111113');
    var armA = dot(0, 0, 34, STEEL) + line('M0 0L-30 190L-96 300', STEEL, 13) + '<g transform="translate(-96 300) rotate(32)">' + rect(-18, -6, 36, 60, INK, 6) + '</g>';
    var notes = each(9, function (i) { return at(930 + (i * 97) % 380, 190, mv('0%{opacity:0;transform:translate(0,60px)}20%{opacity:1}100%{opacity:0;transform:translate(' + (i % 2 ? 60 : -30) + 'px,-190px)}', 3, 4 + i * 1.1, '<ellipse rx="19" ry="14" fill="' + [CORAL, GOLD, PINK][i % 3] + '" transform="rotate(-18)"/>' + line('M17-6V-76', [CORAL, GOLD, PINK][i % 3], 6), 'ease-out')); });
    return stage(560, rect(0, 0, 1920, 560, '#24424c') + rect(90, 20, 760, 560, '#7a4a28', 22) + rect(110, 38, 720, 560, '#8f5a33', 14) + at(400, 300, '<g style="animation:fxwheel 5s linear infinite">' + disc + '</g>') + at(742, 110, mv('0%,12%{transform:rotate(-24deg)}26%,100%{transform:rotate(6deg)}', 14, 0.6, armA)) + notes + at(940, 284, an('fyUp', 0.8, 2.6, type('awe', 'Heart & Soul', 170, 0, 0, PAPER, -20))) + at(944, 384, an('fyIn', 0.9, 3.6, type('awe', 'Good Friday Worship Night', 78, 0, 0, '#f6b7a1', -20))) + at(944, 470, an('fyIn', 0.9, 4.4, type('rom', 'Friday, March 26', 62, 0, 0, PAPER, -30))));
  }

  // For festive-year3.js. revOn: a REV scene with another date.
  Y.more2 = { mv: mv, mid: mid, fit: fit, clip: clip, names: names, heartArt: heartArt, star: star, burst: burst, flower: flower, say: say, allIn: allIn, scoreboard: scoreboard, skateboard: skateboard,
    revOn: function (date, scene) { var was = REVD, h; REVD = date; h = scene(); REVD = was; return h; } };

  // Same order as YEAR2, then February, then EVENTS2 in server/festive.js. [scene, seconds, uses the team]
  Y.add([[passport, 16], [cityLights, 15], [doorsOpen, 14], [oneLights, 15], [rings, 16], [emptyChair, 15],
    [shotList, 16], [rackFocus, 13], [faderSky, 15], [beamsL, 14], [slideShuffle, 15], [chordChart, 15], [photoDevelops, 22, 1], [phoneReel, 24, 1], [runOfShow, 15], [rollers, 15],
    [lineup, 25, 1], [tradingCards, 24, 1], [missionControl, 24, 1], [arrivals, 25, 1], [puzzle, 21, 1],
    [sheepDirector, 15], [gaffRoll, 15], [forklift, 15], [micStand, 16], [haze, 15],
    [loveNotes, 15], [candyHearts, 13], [paperHearts, 15], [valentines, 25, 1], [balloon, 15], [heartbeat, 14]].concat(Y.quick([[radiantFlowers, 14], [baptismRipples, 14], [graffiti, 15], [scoreboard, 15], [skateboard, 15], [relationship, 14], [shieldWall, 15], [forged, 15], [communion, 14], [allIn, 14], [annualReport, 14], [vinyl, 15]])));
})();

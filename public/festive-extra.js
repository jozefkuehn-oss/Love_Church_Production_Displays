/* Five more Christmas scenes without team faces. Listed in server/festive.js
   right after the ones in festive-more.js. */
(function () {
  var F = window.LCDFestive, k = F.kit, m = F.more, snow = k.snow, at = k.at, elf = k.elfBase, cross = k.cross, rise = k.rise, bigStar = k.bigStar, rnd = k.rnd;
  var anim = m.anim, rect = m.rect, dot = m.dot, line = m.line, shape = m.shape, each = m.each;
  var RED = '#c8322b', GREEN = '#1f8a4c', PINK = '#F0238D', GOLD = '#ffd97a', BLUE = '#6fc3ff', WOOD = '#8a5a33', SKIN = '#f0c3a0', EYE = '#1c120a';
  function show(body, from, to) { var b = to == null ? body : anim('fx-out', body, to); return from ? anim('fx-swap', b, from) : b; }
  function hand(x, y) { return dot(x, y, 7, SKIN); }
  function text(x, y, size, c, s, more) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Inter Tight, Arial, sans-serif" font-weight="800" font-size="' + size + '" fill="' + c + '"' + (more || '') + '>' + s + '</text>'; }

  function cueSnow() {
    var wait = elf(PINK, GREEN, m.ELF_COMMS + line('M36 84Q56 104 66 98', PINK, 12) + hand(68, 97) + line('M62 82Q80 66 78 52', PINK, 12) + hand(78, 48), true);
    var go = elf(PINK, GREEN, m.ELF_COMMS + '<g transform="translate(58 82)">' + anim('fx-throwcue', line('M0 0L46-34', PINK, 12) + hand(49, -37) + line('M52-39L64-48', SKIN, 5), 3.4) + '</g>' + line('M36 84L18 104', PINK, 12) + hand(16, 106) + '<ellipse cx="57" cy="62" rx="6" ry="5" fill="#7a3b2b"/>', true);
    var fall = '';
    for (var i = 0; i < 90; i++) { var s = rnd(0.5, 2.6), t = rnd(3.2, 5); fall += '<i class="fx-flake" style="left:' + rnd(-24, 98).toFixed(1) + 'vw;width:' + s.toFixed(1) + 'vw;height:' + s.toFixed(1) + 'vw;opacity:' + rnd(0.6, 1).toFixed(2) + ';animation-duration:' + t.toFixed(1) + 's;animation-delay:' + rnd(3.9, 9.4).toFixed(1) + 's"><b class="fx-dot"></b></i>'; }
    return '<div class="fx-bank"></div>' + rise('-30 -60 200 240', 16, 19.2, show(wait, 0, 3.4) + show(go, 3.4), 10) + fall;
  }

  function telephone() {
    var W = 1000, words = ['Cue the snow!', 'Chew the snow?', 'Shoe the crow?', 'Moo, hello?'], fits = [[GREEN, RED], [RED, GREEN], [PINK, GREEN], ['#2f6fae', RED]];
    var elves = words.map(function (w, i) {
      var t = 1.2 + i * 2;
      return at(30 + i * 200, 24, elf(fits[i][0], fits[i][1], m.ELF_COMMS + line('M36 84Q56 104 66 98', fits[i][0], 12) + hand(68, 97), true)) + at(82 + i * 200, -34, anim('fx-in', rect(-84, -40, 168, 44, '#fff', 14) + shape('M-12 2L-22 20L8 2Z', '#fff') + text(0, -11, 21, i ? '#33241a' : RED, w), t.toFixed(1)));
    }).join('');
    var spots = '<ellipse cx="-30" cy="-74" rx="20" ry="14" fill="#33302e"/><ellipse cx="22" cy="-58" rx="16" ry="12" fill="#33302e"/>';
    var cow = [-46, -26, 24, 44].map(function (x, i) { return k.leg(x, -44, 40, i % 2 ? '#fff' : '#dcd8d2', 13, i % 2, '#33302e'); }).join('') + line('M-60-78Q-82-64-76-34', '#fff', 6) + dot(-76, -30, 7, '#33302e') + rect(-62, -96, 124, 58, '#fff', 26) + spots + '<ellipse cx="10" cy="-38" rx="14" ry="8" fill="#ffb3c4"/>' +
      at(72, -104, shape('M-30-8L-54-16L-34 6ZM30-8L54-16L34 6Z', '#33302e') + rect(-30, -28, 60, 62, '#fff', 24) + shape('M-30-10Q-28-28-8-28L-10 4Q-26 8-30-10Z', '#33302e') + '<ellipse cy="24" rx="27" ry="17" fill="#ffb3c4"/>' + dot(-9, 22, 3.5, '#b0586e') + dot(9, 22, 3.5, '#b0586e') + dot(-13, -4, 4, EYE) + dot(13, -4, 4, EYE) + shape('M-26-26C-22-64 30-72 44-34Q26-44 26-26Z', RED) + dot(46, -30, 8, '#fff') + line('M-26-26H26', '#fff', 11));
    return rise('-20 -90 ' + (W + 40) + ' 290', 60, 16.7, elves, 6) + '<div class="fx-cow"><svg viewBox="-90 -190 220 196">' + cow + '</svg></div>' + '<div class="fx-moo">MOO</div>' + snow(10);
  }

  function shepherdsRun() {
    var staff = line('M34 2V-104Q34-124 48-120Q56-114 50-104', WOOD, 5);
    var man = function (x, robe, veil, skin, late) { return at(x, 0, '<g class="fx-hop" style="animation-delay:' + late + 's"><g transform="rotate(9)">' + k.leg(-8, -18, 18, skin, 9, 0, WOOD) + k.leg(10, -18, 18, skin, 9, 1, WOOD) + '<g transform="translate(0 -14)">' + m.robed(robe, veil, skin, staff + dot(34, -56, 6, skin) + line('M8-62Q22-54 32-56', robe, 11)) + '</g></g></g>'); };
    var sheep = function (x, s, late) { return at(x, 0, '<g class="fx-hop" style="animation-delay:' + late + 's">' + m.sheep(0, 0, s) + '</g>'); };
    return cross('0 -190 760 204', 14.5, '<path d="M0 6H760" stroke="#1b4030" stroke-width="12" stroke-linecap="round"/>' + sheep(40, 0.9, -0.1) + sheep(130, 1.05, -0.35) + man(230, '#6e4a2c', '#EEE4D3', '#b98058', 0) + sheep(315, 0.85, -0.2) + man(400, '#3f5d7d', RED, '#8a5a3a', -0.3) + man(500, '#7a5232', GOLD, '#c58f64', -0.15) + bigStar(680, -116, 0.95)).replace('fx-cross', 'fx-cross fx-run') + snow(8);
  }

  function joyWorld() {
    // Simple land shapes on a globe, with lights coming on across it.
    var land = shape('M-96-58Q-74-92-40-88Q-22-76-38-58Q-30-40-52-30Q-58-12-74-20Q-100-32-96-58Z', '#2c7a4c') + shape('M-52-4Q-26-8-20 18Q-26 50-42 74Q-58 54-60 28Z', '#2c7a4c') + shape('M4-84Q42-100 78-70Q104-44 92-22Q70-24 60-8Q44-16 34-30Q14-26 8-44Q-4-62 4-84Z', '#2c7a4c') + shape('M6-22Q36-26 48-2Q50 22 34 52Q20 62 14 36Q-4 14 6-22Z', '#2c7a4c') + shape('M66 34Q90 26 92 44Q80 62 64 54Z', '#2c7a4c');
    var spots = [[-78, -50], [-60, -66], [-46, -48], [-68, -34], [-42, 14], [-46, 40], [-34, 26], [18, -66], [36, -52], [54, -74], [70, -48], [82, -32], [52, -32], [20, -8], [32, 14], [22, 34], [40, -4], [78, 44], [-86, -62], [30, -78]];
    return rise('-230 -170 460 340', 27, 19.95, '<g opacity=".25"><circle class="fx-glow" r="150" fill="' + GOLD + '"/></g><circle r="122" fill="#17406b"/><g class="fx-drift">' + land + spots.map(function (p, i) { return at(p[0], p[1], anim('fx-in', '<circle r="11" fill="' + GOLD + '" opacity=".3"/>' + dot(0, 0, 4.5, '#fff3cf'), (1.8 + i * 0.36).toFixed(2))); }).join('') + '</g><circle r="122" fill="none" stroke="#9cc9ee" stroke-width="4" opacity=".7"/>' + rect(-216, 100, 432, 58, 'rgba(14,14,15,.86)', 14) + text(0, 141, 40, '#fff', 'JOY TO THE WORLD'), 36.5) + snow(14);
  }

  // Isaiah 9:6 (NLT): "...And he will be called: Wonderful Counselor, Mighty God, Everlasting Father, Prince of Peace."
  function namesOfJesus() {
    var serif = ' style="font-family:\'Apple Garamond\',\'EB Garamond\',Georgia,serif;font-weight:600"';
    var names = ['Wonderful Counselor', 'Mighty God', 'Everlasting Father', 'Prince of Peace'];
    return rise('0 -150 1200 380', 64, 20.27, rect(0, 0, 1200, 226, 'rgba(14,14,15,.9)', 24) + bigStar(600, -62, 1) + text(600, 52, 27, GOLD, 'And he will be called:', serif) + names.map(function (n, i) { return at(600, 138, show(anim('fx-in', text(0, 0, 90, '#fff', n, serif), 1.4 + i * 3), 0, i < 3 ? 4.3 + i * 3 : null)); }).join('') + text(600, 200, 24, '#d8d3c6', 'Isaiah 9:6 NLT', serif), 18) + snow(8);
  }

  [cueSnow, telephone, shepherdsRun, joyWorld, namesOfJesus].forEach(function (s) { F.scenes.push(s); });
})();

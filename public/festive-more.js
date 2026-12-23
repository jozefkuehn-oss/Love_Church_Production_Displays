/* More Christmas scenes for public/festive.js: the rest of the story, winter
   fun, and scenes for the production and worship teams. Added in the same
   order as NAMES in server/festive.js. */
(function () {
  var F = window.LCDFestive;
  var k = F.kit;
  var snow = k.snow, cross = k.cross, rise = k.rise, at = k.at, leg = k.leg, deer = k.deer, gift = k.gift, bigStar = k.bigStar, elfBase = k.elfBase, rnd = k.rnd;
  var RED = '#c8322b', GREEN = '#1f8a4c', PINK = '#F0238D', CREAM = '#EEE4D3', GOLD = '#ffd97a', BLUE = '#6fc3ff', INK = '#26332b', WOOD = '#8a5a33', DARK = '#5e3b1f', SKIN = '#f0c3a0';

  // ---- small helpers ----
  function anim(cls, body, late) { return '<g class="' + cls + '"' + (late != null ? ' style="animation-delay:' + late + 's"' : '') + '>' + body + '</g>'; }
  function rect(x, y, w, h, c, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + c + '"/>'; }
  function dot(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'; }
  function line(d, c, w, more) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (more || '') + '/>'; }
  function shape(d, c, more) { return '<path d="' + d + '" fill="' + c + '"' + (more || '') + '/>'; }
  function each(n, fn) { var out = ''; for (var i = 0; i < n; i++) out += fn(i); return out; }
  // Pops in at (x, y) after a wait.
  function pop(x, y, body, late, scale) { return at(x, y, anim('fx-in', body, late), scale); }
  // Drops into place after a wait.
  function drop(body, late) { return anim('fx-plop', body, late); }
  function noteArt(c) { return '<ellipse rx="10" ry="7.5" fill="' + c + '" transform="rotate(-18)"/>' + line('M9-3V-40', c, 4) + shape('M7-42Q12-28 26-24Q24-14 20-10Q22-22 7-28Z', c); }
  function notes(list) { return list.map(function (n, i) { return at(n[0], n[1], anim('fx-note', noteArt([PINK, GOLD, BLUE, '#fff', '#30d158'][i % 5]), (i * 0.7).toFixed(1)), n[2] || 1); }).join(''); }

  // A robed person standing with feet at (0, 0), about 112 tall, facing right.
  function robed(robe, veil, skin, front) {
    return shape('M-26 0C-28-50-20-78 0-80C20-78 28-50 26 0Z', robe) + dot(3, -94, 16, skin) + shape('M-20-70C-24-112-6-116 3-116C20-116 24-102 19-100C6-103 0-88-3-70Z', veil) + dot(11, -95, 2.3, '#1c120a') + line('M8-86q4 3 8 0', '#4a2d1b', 2.2) + (front || '');
  }
  function sheep(x, y, s) {
    return at(x, y, line('M-14-14v14M12-14v14', '#33241a', 5) + '<g fill="#fff">' + '<circle cx="-14" cy="-26" r="13"/><circle cy="-33" r="14"/><circle cx="14" cy="-26" r="13"/><circle cy="-20" r="14"/></g><ellipse cx="27" cy="-30" rx="9" ry="8" fill="#33241a"/>' + dot(30, -32, 1.8, '#fff'), s);
  }
  // An angel with its hem at (0, 0), about 130 tall.
  function angel(robe, hair, skin, front, late) {
    return at(0, -76, anim('fx-wing', shape('M-8 0C-40-46-78-40-82-8C-70 4-66 20-50 24C-34 34-16 24-8 14Z', '#fff', ' opacity=".9"') + shape('M8 0C40-46 78-40 82-8C70 4 66 20 50 24C34 34 16 24 8 14Z', '#fff', ' opacity=".9"'), late)) +
      shape('M-32 0C-26-54-18-84 0-86C18-84 26-54 32 0Q16 8 0 0Q-16 8-32 0Z', robe) + shape('M-17-92C-20-124 20-124 17-92Z', hair) + dot(0, -100, 15, skin) + shape('M-16-102C-14-122 14-122 16-102C6-112-6-112-16-102Z', hair) +
      line('M-8-101q3-3 6 0M3-101q3-3 6 0', '#4a2d1b', 2) + at(0, -92, anim('fx-sing', '<ellipse rx="3.6" ry="4.5" fill="#7a3b2b"/>', late)) + '<ellipse cx="0" cy="-124" rx="15" ry="4.5" fill="none" stroke="' + GOLD + '" stroke-width="3.5"/>' + (front || '');
  }
  // A snowman standing at (0, 0), about 200 tall. parts() is used when he's built piece by piece.
  function hatArt() { return rect(-20, -34, 40, 34, INK, 3) + rect(-20, -10, 40, 8, RED) + rect(-32, -4, 64, 8, INK, 4); }
  function snowFace() { return dot(0, 0, 25, '#fff') + dot(-4, -6, 3.2, INK) + dot(12, -6, 3.2, INK) + shape('M4 0L34 6L4 9Z', '#ff8a1f') + line('M-6 12q10 8 18 1', INK, 3); }
  function scarfArt(c) { return line('M-22-4Q0 8 24-4', c, 11) + line('M-14 0L-22 30', c, 11); }
  function snowman(scarf, front, noHat) {
    return dot(0, -42, 45, '#fff') + dot(0, -108, 33, '#fff') + dot(4, -98, 3.6, INK) + dot(5, -114, 3.6, INK) + dot(5, -60, 3.6, INK) + at(0, -152, snowFace()) + at(0, -130, scarfArt(scarf)) + (noHat ? '' : at(0, -170, hatArt())) + (front || '');
  }
  function headset() { return line('M-22-6C-22-36 22-36 22-6', INK, 6) + '<rect x="-30" y="-12" width="14" height="24" rx="6" fill="' + INK + '"/>' + line('M-22 10Q-14 24 8 18', INK, 3.5) + dot(9, 18, 4, INK); }
  // A headset sized for the elves' heads (head centre 46, 50).
  var ELF_COMMS = line('M25 42L30 34', '#111', 5) + '<circle cx="28" cy="50" r="10" fill="#111"/><circle cx="28" cy="50" r="5" fill="#55555c"/>' + line('M30 60Q46 76 66 67', '#111', 3.5) + dot(68, 65, 4, '#111');
  function arm(d, c, hx, hy) { return line(d, c, 12) + dot(hx, hy, 7, SKIN); }
  function camera(tally) {
    return rect(-34, -20, 54, 38, '#33333a', 5) + rect(20, -12, 22, 22, '#1d1d22', 3) + shape('M42-14L54-20V18L42 12Z', '#1d1d22') + rect(-26, -34, 34, 9, '#1d1d22', 4) + rect(-44, -16, 12, 18, '#1d1d22', 2) + rect(-42, -14, 8, 13, BLUE) + dot(-20, -2, 5, '#55555c') + (tally ? '<circle class="fx-glow" cx="13" cy="-25" r="4" fill="#ff453a"/>' : '');
  }

  // ---- the Christmas story ----
  function shepherds() {
    var staff = line('M34 2V-104Q34-124 48-120Q56-114 50-104', WOOD, 5) + dot(34, -56, 6, '#b98058') + line('M8-62Q22-54 32-56', '#6e4a2c', 11);
    return rise('0 -120 660 330', 37, 18.5,
      '<ellipse cx="330" cy="240" rx="360" ry="92" fill="#1b4030"/>' + line('M10 192Q330 100 650 192', '#fff', 5, ' opacity=".8"') +
      at(118, 186, robed('#6e4a2c', CREAM, '#b98058', staff)) + at(196, 172, robed('#3f5d7d', RED, '#8a5a3a', staff), 0.92) + sheep(286, 178, 1) + sheep(374, 180, 0.85) + sheep(474, 188, 1.05) + sheep(580, 204, 0.9) +
      [[330, 62, 0.8, 1.6], [446, 34, 1, 0.9], [566, 66, 0.8, 2.3]].map(function (a) { return pop(a[0], a[1], '<circle cy="-66" r="92" fill="#ffe9b0" opacity=".22"/>' + anim('fx-hover', angel(a[2] === 1 ? '#fff6dc' : '#dcecff', '#6b4427', a[2] === 1 ? '#c58f64' : '#8a5a3a', line('M-14-62Q-26-80-34-98M14-62Q26-80 34-98', '#fff6dc', 9), a[3]), -a[3]), a[3], a[2]); }).join(''), 31.5) + snow(6);
  }
  function donkey() {
    var c = '#8d8a88', d = '#6c6967';
    return leg(34, 72, 38, d, 7.5, 1, '#33302e') + leg(82, 72, 38, d, 7.5, 0, '#33302e') + line('M20 56Q4 62 6 86', d, 4) + dot(6, 88, 5, '#33302e') + '<ellipse cx="57" cy="62" rx="40" ry="21" fill="' + c + '"/>' + shape('M76 68L96 24L116 34L96 76Z', c) + shape('M98 26L88-12Q100-8 108 20Z', d) + shape('M106 22L104-14Q116-6 116 22Z', c) + line('M88 34L78 56', '#33302e', 6) +
      '<ellipse cx="116" cy="32" rx="21" ry="12" fill="' + c + '" transform="rotate(22 116 32)"/><ellipse cx="131" cy="40" rx="8" ry="8" fill="#d8d3cd"/>' + dot(116, 27, 3, '#1c120a') + leg(24, 72, 38, c, 8, 0, '#33302e') + leg(74, 72, 38, c, 8, 1, '#33302e');
  }
  function journey() {
    return cross('0 -70 560 212', 14.5, at(60, 28, donkey() + rect(36, 38, 46, 34, RED, 5) + line('M38 66H80', GOLD, 4) + at(56, 62, robed('#2f6fae', '#9cc9ee', '#b98058', line('M8-58Q26-46 34-44', '#2f6fae', 11) + dot(36, -44, 5, '#b98058')), 0.86)) + line('M190 64Q230 84 262 76', DARK, 3) +
      at(286, 138, anim('fx-sway', robed('#7a5232', '#c9a06a', '#8a5a3a', line('M10-62Q28-52 40-60', '#7a5232', 11) + line('M44 0V-118', WOOD, 5) + dot(43, -61, 6, '#8a5a3a') + line('M-8-60Q-18-58-24-60', '#6a4628', 10)))) + bigStar(480, 10, 0.95)) + snow(10);
  }
  function bethlehem() {
    var tops = [70, 104, 58, 126, 84, 60, 112, 78, 138, 66, 96, 54, 118, 88, 62, 108, 74, 128, 58, 92];
    var town = '', lit = '';
    tops.forEach(function (h, i) {
      var x = i * 96, y = 200 - h, shade = ['#1d2b52', '#243562', '#182444'][i % 3];
      town += rect(x, y, 98, h, shade) + (i % 4 === 1 ? '<circle cx="' + (x + 49) + '" cy="' + y + '" r="30" fill="' + shade + '"/>' : i % 3 === 0 ? rect(x, y - 10, 18, 12, shade) + rect(x + 40, y - 10, 18, 12, shade) + rect(x + 80, y - 10, 18, 12, shade) : '');
      lit += '<path class="fx-glow" style="animation-delay:' + (-0.37 * i).toFixed(2) + 's" d="M' + (x + 20 + (i % 2) * 34) + ' ' + (y + 38) + 'v-12q8-12 16 0v12z" fill="' + GOLD + '"/>';
    });
    return '<div class="fx-spread">' + each(26, function (i) { return '<i class="fx-spark" style="left:' + rnd(3, 96).toFixed(1) + 'vw;top:' + rnd(-20, -2).toFixed(1) + 'vw;width:1vw;height:1vw;animation:none"><svg viewBox="-50 -50 100 100"><g class="fx-glow" style="animation-delay:-' + (i * 0.3).toFixed(1) + 's"><path fill="#ffe9b0" d="M0-50Q5-5 50 0Q5 5 0 50Q-5 5-50 0Q-5-5 0-50Z"/></g></svg></i>'; }) + '</div>' +
      rise('0 -150 1920 350', 100, 18.23, '<path d="M960-110L1060 200H860Z" fill="' + GOLD + '" opacity=".22"/>' + town + lit + line('M0 199H1920', '#fff', 6, ' opacity=".7"') + bigStar(960, -90, 0.8), 0);
  }
  function advent() {
    var purple = '#7d4bb5';
    var c = [[60, 118, purple, 1.6], [160, 104, purple, 3.2], [300, 104, '#ff8fc4', 4.8], [400, 118, purple, 6.4], [230, 150, '#fff', 8.2]];
    var order = [1, 2, 4, 0, 3];
    var candles = order.map(function (n) {
      var x = c[n][0], h = c[n][1];
      return rect(x - 15, 210 - h, 30, h, c[n][2], 4) + line('M' + x + ' ' + (210 - h) + 'v-9', INK, 3) + pop(x, 202 - h, '<circle cy="-16" r="' + (n === 4 ? 46 : 32) + '" fill="' + GOLD + '" opacity=".28"/>' + anim('fx-flame', shape('M0 0C-13-6-8-20 0-36C8-20 13-6 0 0Z', '#ff9d2e') + shape('M0-2C-6-6-4-12 0-20C4-12 6-6 0-2Z', '#fff3cf')), c[n][3]);
    }).join('');
    var wreath = each(34, function (i) { var a = (i / 34) * Math.PI * 2; return '<ellipse cx="' + (230 + Math.cos(a) * 200).toFixed(0) + '" cy="' + (214 + Math.sin(a) * 28).toFixed(0) + '" rx="24" ry="13" fill="' + [GREEN, '#27a05b', '#176b3a'][i % 3] + '" transform="rotate(' + (i * 47) % 180 + ' ' + (230 + Math.cos(a) * 200).toFixed(0) + ' ' + (214 + Math.sin(a) * 28).toFixed(0) + ')"/>'; });
    var berries = each(12, function (i) { var a = (i / 12) * Math.PI * 2 + 0.2; return dot((230 + Math.cos(a) * 200).toFixed(0), (218 + Math.sin(a) * 30).toFixed(0), 6, RED); });
    return rise('0 -10 460 268', 26, 15.2, candles + wreath + berries, 37) + snow(8);
  }

  // ---- winter fun ----
  function buildSnowman() {
    return rise('0 -20 300 290', 19, 18.4,
      '<ellipse cx="150" cy="258" rx="140" ry="14" fill="#dfe9f3"/>' + drop(dot(150, 206, 50, '#fff'), 1.2) + drop(dot(150, 134, 37, '#fff') + dot(154, 122, 4, INK) + dot(155, 140, 4, INK) + dot(155, 190, 4, INK) + dot(155, 210, 4, INK), 2.2) + drop(at(150, 84, dot(0, 0, 27, '#fff')), 3.2) +
      pop(150, 84, snowFace(), 4.2) + pop(150, 108, scarfArt(PINK), 4.9) + pop(116, 134, line('M0 0L-46-22M-32-15L-40-36M-32-15L-52-8', WOOD, 6), 5.4) +
      drop('<g transform="translate(150 66)">' + anim('fx-tip', hatArt() + line('M34 62L62 34L34-2', WOOD, 6), 7.6) + '</g>', 6.2), 41) + snow(24);
  }
  function penguins() {
    var one = function (scarf, i) {
      return at(20 + i * 175, 30 + (i % 2) * 6, anim('fx-sway', shape('M10 44L-14 32L-8 50L-16 60L12 58Z', '#ff9d2e') + shape('M6 46C10 14 70 10 112 26C130 34 128 62 108 66C70 76 14 76 6 46Z', '#23262e') + shape('M20 56C40 44 90 44 112 56C104 70 40 76 20 56Z', '#fff') + dot(122, 36, 23, '#23262e') + '<ellipse cx="130" cy="42" rx="14" ry="12" fill="#fff"/>' + dot(131, 34, 3.2, '#111') + shape('M142 36L160 42L141 48Z', '#ff9d2e') + dot(128, 47, 3.5, '#ff9bb0') + line('M102 24Q112 44 104 62', scarf, 11) + line('M102 28L78 14', scarf, 10) + shape('M56 40Q40 18 22 14Q30 40 50 50Z', '#3a3f4b'), -i * 0.6));
    };
    return cross('0 0 720 120', 9.2, '<path d="M0 108H720" stroke="#dfe9f3" stroke-width="7" stroke-linecap="round" opacity=".7"/>' + [PINK, GREEN, RED, BLUE].map(one).join('') + each(9, function (i) { return anim('fx-puff', dot(16 + (i % 4) * 172, 100, 6 + (i % 3) * 2, '#fff'), i * 0.25); })) + snow(16);
  }
  function gingerMan(c, limbs) {
    var B = '#b8713a';
    return (limbs ? leg(36, 88, 34, B, 22, 1, B) + leg(56, 88, 34, B, 22, 0, B) : '') + line('M46 62L12 46M46 62L82 44', B, 21) + rect(26, 46, 40, 54, B, 17) + dot(46, 24, 26, B) + line('M4 41l7 12M88 40l-7 11', '#fff', 4) + line('M30 6Q46-4 62 6', '#fff', 4) + dot(40, 20, 3.3, '#fff') + dot(56, 20, 3.3, '#fff') + line('M38 31q10 9 19 0', '#fff', 3.5) + shape('M46 50l-13-7v14zM46 50l13-7v14z', c) + dot(46, 66, 4.5, c) + dot(46, 82, 4.5, c);
  }
  function gingerbreadMen() {
    return cross('0 -22 640 160', 11, [PINK, GREEN, RED, BLUE, GOLD].map(function (c, i) { return at(10 + i * 126, 4, anim('fx-hop', gingerMan(c, true), i * -0.19)); }).join('')) + snow(14);
  }
  function skaters() {
    var one = function (x, coat, hat, skin, late) {
      return at(x, 0, anim('fx-glide', line('M44 112L4 100', '#33405e', 13) + line('M-12 92L4 112', '#dfe9f3', 5) + line('M52 108L58 148', '#33405e', 14) + line('M40 158H80', '#dfe9f3', 5) + rect(48, 144, 24, 11, '#fff', 4) + shape('M30 118C28 80 44 62 64 62C82 64 84 92 74 122Z', coat) + line('M64 78L104 88', coat, 12) + dot(108, 89, 7, hat) + line('M54 78L20 64', coat, 12) + dot(16, 62, 7, hat) + dot(72, 42, 19, skin) + shape('M52 38C52 14 92 14 92 36Z', hat) + line('M52 38L92 36', '#fff', 8) + dot(70, 16, 7, '#fff') + dot(82, 44, 2.6, '#1c120a') + line('M76 52q5 3 9 0', '#7a3b2b', 2.4) + line('M56 62Q68 70 82 60', hat, 10) + line('M56 64Q32 58 18 40', hat, 9), late));
    };
    return cross('0 0 660 178', 12, '<ellipse cx="330" cy="166" rx="326" ry="9" fill="#bfe3ff" opacity=".55"/>' + one(40, RED, GREEN, SKIN, 0) + one(250, '#2f6fae', PINK, '#8a5a3a', -0.8) + one(460, GREEN, RED, '#c58f64', -1.6)) + snow(20);
  }
  function trimTree() {
    var cols = [PINK, GOLD, BLUE, RED, '#fff'];
    var spots = [[150, 110], [186, 124], [128, 160], [170, 176], [212, 172], [104, 222], [146, 236], [194, 226], [236, 230], [86, 292], [130, 304], [176, 292], [220, 306], [256, 290]];
    return rise('0 0 340 366', 19, 20.5, rect(150, 316, 40, 40, '#7a4a2b', 4) + rect(132, 342, 76, 22, RED, 5) +
      shape('M170 34L226 118H204L250 190H224L286 266H258L312 328H28L82 266H54L116 190H90L136 118H114Z', GREEN) + shape('M170 34L226 118H204L250 190H224L286 266H258L312 328H200Z', '#176b3a', ' opacity=".45"') +
      [['M126 138Q176 168 218 128', 1.2], ['M98 206Q172 246 244 194', 1.9], ['M66 280Q170 328 280 268', 2.6]].map(function (g) { return pop(0, 0, line(g[0], GOLD, 6, ' stroke-dasharray="1 11"'), g[1]); }).join('') +
      spots.map(function (p, i) { return pop(p[0], p[1], '<circle r="17" fill="' + cols[i % 5] + '" opacity=".22"/>' + anim('fx-glow', dot(0, 0, 9, cols[i % 5]) + dot(-3, -3, 2.5, '#fff'), -i * 0.3), (3.2 + i * 0.28).toFixed(2)); }).join('') +
      pop(170, 32, '<circle r="46" fill="' + GOLD + '" opacity=".28"/>' + shape('M0-30L8-10L30-8L13 6L19 28L0 16L-19 28L-13 6L-30-8L-8-10Z', GOLD), 7.6), 40.5) + snow(12);
  }
  function ornaments() {
    var cols = [RED, GOLD, GREEN, PINK, BLUE, CREAM, RED];
    return cols.map(function (c, i) {
      var len = [30, 42, 27, 46, 33, 40, 28][i];
      var trim = c === CREAM || c === GOLD ? RED : '#fff';
      return '<div class="fx-hang" style="left:' + (5 + i * 14) + 'vw;height:' + len + 'vh;animation-delay:' + (i * 0.22).toFixed(2) + 's"><div class="fx-swing" style="animation-delay:' + (-i * 0.5).toFixed(1) + 's"><span></span><svg viewBox="-50 -66 100 116">' + rect(-10, -62, 20, 15, GOLD, 3) + dot(0, 0, 47, c) + (i % 3 === 0 ? line('M-44-10L-22 8L0-10L22 8L44-10', trim, 6) : i % 3 === 1 ? line('M0-26V26M-23-13L23 13M-23 13L23-13', trim, 6) : line('M-44-12H44M-45 12H45', trim, 6)) + '<ellipse cx="-18" cy="-22" rx="8" ry="13" fill="#fff" opacity=".45" transform="rotate(35 -18 -22)"/></svg></div></div>';
    }).join('') + snow(10);
  }
  function presents() {
    var g = function (x, base, w, h, a, b) { return at(0, base - 126, gift(x, w, h, a, b)); };
    var burst = each(16, function (i) { var a = -Math.PI * (0.12 + (0.76 * i) / 15), r = 70 + (i % 3) * 32; return '<g transform="translate(' + (Math.cos(a) * r).toFixed(0) + ' ' + (Math.sin(a) * r).toFixed(0) + ') rotate(' + i * 40 + ')">' + (i % 2 ? rect(-6, -3, 13, 7, [PINK, GOLD, BLUE][i % 3], 2) : shape('M0-10L3-3L10 0L3 3L0 10L-3 3L-10 0L-3-3Z', [GOLD, '#fff', '#30d158'][i % 3])) + '</g>'; });
    return rise('0 -60 400 330', 22, 18.1, '<ellipse cx="200" cy="262" rx="196" ry="10" fill="#dfe9f3" opacity=".8"/>' + drop(g(24, 262, 150, 84, RED, GOLD), 1.2) + drop(g(196, 262, 170, 96, GREEN, '#fff'), 1.9) + drop(g(60, 158, 92, 62, BLUE, '#fff'), 2.7) +
      drop(rect(212, 82, 130, 84, PINK, 4) + rect(268, 82, 18, 84, '#fff'), 3.5) + pop(277, 80, '<circle cy="-14" r="70" fill="' + GOLD + '" opacity=".3"/>' + burst, 6.2) +
      drop('<g transform="translate(206 84)">' + anim('fx-lid', rect(0, -22, 142, 24, '#c9156f', 4) + rect(62, -22, 18, 24, '#fff') + line('M71-22c-28-28-36 0 0 0c36 0 28-28 0 0', '#fff', 7), 6) + '</g>', 4.3), 39) + snow(10);
  }
  function frost() {
    // One fern: a stem with shrinking side branches.
    var fern = function (len, angle) {
      var d = 'M0 0H' + len;
      for (var i = 1; i < 11; i++) { var x = (len * i) / 11, b = (len * 0.3 * (1 - i / 12)); d += 'M' + x.toFixed(0) + ' 0l' + (b * 0.75).toFixed(0) + ' ' + (-b).toFixed(0) + 'M' + x.toFixed(0) + ' 0l' + (b * 0.75).toFixed(0) + ' ' + b.toFixed(0); }
      return '<path d="' + d + '" transform="rotate(' + angle + ')"/>';
    };
    var corner = [[330, 6], [250, 26], [340, 45], [250, 64], [330, 84]].map(function (f) { return fern(f[0], f[1]); }).join('');
    return ['', 'scaleX(-1)', 'scaleY(-1)', 'scale(-1,-1)'].map(function (t, i) {
      return '<div class="fx-corner" style="' + (i % 2 ? 'right:0;' : 'left:0;') + (i > 1 ? 'bottom:0;' : 'top:0;') + '-webkit-transform:' + (t || 'none') + ';transform:' + (t || 'none') + '"><div class="fx-frost" style="animation-delay:' + (i * 0.35) + 's"><svg viewBox="0 0 360 360"><g fill="none" stroke="#e4f3ff" stroke-width="3.2" stroke-linecap="round" opacity=".8">' + corner + '</g></svg></div></div>';
    }).join('') + '<div class="fx-chill"></div>' + snow(18);
  }
  function gingerHouse() {
    var B = '#b8713a', D = '#8f5427';
    var candy = [PINK, GREEN, GOLD, BLUE, RED];
    var icing = function (d) { return line(d, '#fff', 9); };
    return rise('0 -20 440 320', 25, 18.2, '<ellipse cx="220" cy="286" rx="216" ry="12" fill="#fff"/>' +
      drop(rect(90, 144, 260, 140, B, 4) + rect(90, 144, 260, 140, D, 4).replace('/>', ' opacity=".12"/>'), 1.1) + drop(shape('M90 146L220 40L350 146Z', B), 2) +
      drop(rect(286, 40, 34, 66, D, 3) + line('M284 40H322', '#fff', 10), 2.8) + drop(line('M66 160L220 34L374 160', D, 24) + icing('M62 152L220 22L378 152'), 3.5) +
      pop(220, 284, shape('M-28 0V-58Q0-92 28-58V0Z', D) + icing('M-28-2V-58Q0-92 28-58V-2').replace('width="9"', 'width="5"') + dot(16, -30, 4, GOLD), 4.4) +
      [[132, 206], [308, 206]].map(function (p, i) { return pop(p[0], p[1], rect(-22, -22, 44, 44, GOLD, 4) + line('M0-22V22M-22 0H22M-22-22H22V22H-22Z', '#fff', 5), 5 + i * 0.4); }).join('') + pop(220, 116, dot(0, 0, 18, GOLD) + '<circle r="18" fill="none" stroke="#fff" stroke-width="5"/>', 5.8) +
      each(9, function (i) { var t = i / 8, x = 74 + t * 292, y = 146 - (1 - Math.abs(t - 0.5) * 2) * 122; return pop(x.toFixed(0), y.toFixed(0), dot(0, 0, 10, candy[i % 5]) + dot(-3, -3, 3, '#fff'), (6.2 + i * 0.2).toFixed(1)); }) +
      [40, 400].map(function (x, i) { return pop(x, 284, line('M0 0V-62', '#fff', 7) + dot(0, -76, 24, i ? GREEN : RED) + line('M0-76m-14 0a14 14 0 1 1 14 14a8 8 0 1 1 0-16', '#fff', 5), 8.2 + i * 0.3); }).join('') + at(84, 238, at(0, 0, pop(0, 46, '<g transform="translate(-34 -56) scale(.46)">' + gingerMan(PINK) + rect(30, 92, 13, 30, B, 6) + rect(50, 92, 13, 30, B, 6) + '</g>', 8.8))), 37.5) + snow(12);
  }
  function cookiesMilk() {
    var chips = function (l) { return l.map(function (p) { return dot(p[0], p[1], 6, '#4a2814'); }).join(''); };
    var cookie = dot(0, 0, 44, '#d79a55') + chips([[-20, -14], [6, -24], [24, 0], [-6, 6], [-24, 18], [10, 26]]);
    var bitten = shape('M12-42A44 44 0 1 0 43 10Q30 14 28 0Q14 2 16-14Q4-22 12-42Z', '#d79a55') + chips([[-20, -14], [-6, 6], [-24, 18], [10, 26]]);
    return rise('0 -20 460 280', 25, 15.2, '<ellipse cx="170" cy="240" rx="166" ry="16" fill="#fff"/><ellipse cx="170" cy="236" rx="120" ry="9" fill="#d9dfe6"/>' + at(98, 192, cookie) + at(242, 192, cookie) +
      '<g transform="translate(170 126)">' + anim('fx-out', cookie, 5) + anim('fx-swap', bitten, 5) + '</g>' + each(5, function (i) { return anim('fx-crumb', dot(196 + i * 9, 104 + (i % 2) * 8, 4, '#d79a55'), 5 + i * 0.07); }) +
      '<g transform="translate(396 232)">' + shape('M-44-170H44L36 0H-36Z', '#cfe6f5', ' opacity=".35"') + anim('fx-drink', shape('M-41-140H41L35-4H-35Z', '#fff'), 6.5) + line('M-46-172L-37 2H37L46-172', '#e8f4fc', 5) + '<ellipse cx="0" cy="-171" rx="46" ry="8" fill="none" stroke="#e8f4fc" stroke-width="4"/><g transform="rotate(12)">' + line('M6-14V-216', '#fff', 11) + line('M6-14V-216', RED, 11, ' stroke-dasharray="12 14" style="stroke-linecap:butt"') + '</g></g>' + rect(352, 232, 90, 9, WOOD, 4), 38) + snow(12);
  }

  // ---- production and broadcast ----
  function cameraElf() {
    return rise('0 -20 330 290', 20, 17.6, '<ellipse cx="170" cy="264" rx="160" ry="8" fill="#fff" opacity=".85"/>' + at(20, 72, elfBase(GREEN, RED, ELF_COMMS + arm('M40 82Q70 88 104 62', GREEN, 108, 60), true), 1.15) +
      line('M206 146L168 258M206 146L246 258M206 146V252', '#3a3a42', 9) + dot(206, 146, 12, '#55555c') + '<g transform="translate(206 112)">' + anim('fx-pan', line('M-34 14L-74 28', '#55555c', 7) + '<g transform="scale(1.35)">' + camera(true) + '</g>') + '</g>', 40) + snow(14);
  }
  function soundElf() {
    var strips = each(9, function (i) { return line('M' + (152 + i * 22) + ' 150V214', '#111', 5) + '<g transform="translate(' + (152 + i * 22) + ' ' + (182) + ')">' + anim('fx-fader', rect(-8, -6, 16, 12, i % 3 ? CREAM : PINK, 3), -i * 0.45) + '</g>' + dot(152 + i * 22, 134, 5, ['#30d158', GOLD, BLUE][i % 3]); });
    var meters = each(12, function (i) { return '<g transform="translate(' + (262 + i * 7) + ' 108)">' + anim('fx-meter', rect(0, -38, 5, 38, i % 4 === 3 ? GOLD : '#30d158'), -i * 0.23) + '</g>'; });
    return rise('0 -50 380 320', 23, 19.4, at(30, 40, elfBase(RED, GREEN, arm('M44 82Q86 100 124 112', RED, 130, 114) + line('M26 42L29 34', '#111', 7) + rect(17, 38, 21, 28, '#111', 8), true), 1.2) +
      rect(252, 60, 100, 56, '#1d1d22', 6) + meters + line('M302 116v10', '#1d1d22', 10) + shape('M136 122H362L372 226H126Z', '#33333a') + strips + rect(118, 224, 262, 14, '#1d1d22', 4) + rect(140, 238, 16, 32, '#1d1d22') + rect(340, 238, 16, 32, '#1d1d22') + notes([[210, 70, 0.9], [176, 96, 0.7]]), 38.5) + snow(12);
  }
  function reindeerCrew() {
    var comms = '<g transform="translate(103 20) scale(.62)">' + headset() + '</g>';
    var coil = '<g fill="none" stroke="#111" stroke-width="5"><circle cx="54" cy="52" r="24"/><circle cx="54" cy="52" r="17"/><circle cx="54" cy="52" r="10"/></g>' + line('M42 30l24 44', PINK, 4);
    return cross('0 -44 660 190', 13, line('M0 138C60 126 90 142 130 132S190 96 190 96', '#111', 7) + line('M0 138C60 126 90 142 130 132S190 96 190 96', '#55555c', 2) +
      at(150, 26, anim('fx-hop', deer(GREEN) + comms + coil, 0)) + line('M226 82C290 150 350 130 420 74', '#111', 6) + at(390, 26, anim('fx-hop', deer(PINK) + comms + '<g transform="translate(58 24)">' + line('M-18 26V8M14 26V8', '#1d1d22', 6) + '<g transform="scale(1.05)">' + camera(true) + '</g></g>', -0.25))) + snow(14);
  }
  function directorElf() {
    var tiny = [shape('M0 24L14 4L28 24Z', GREEN), dot(14, 13, 8, '#fff'), shape('M14 2L17 11L26 12L18 17L21 25L14 20L7 25L10 17L2 12L11 11Z', GOLD), rect(6, 9, 18, 15, RED, 2) + rect(13, 9, 4, 15, '#fff'), dot(14, 14, 9, PINK) + rect(12, 2, 4, 4, GOLD), line('M14 4V24M5 9L23 19M5 19L23 9', '#fff', 3)];
    var wall = each(6, function (i) { return '<g transform="translate(' + (166 + (i % 3) * 66) + ' ' + (18 + Math.floor(i / 3) * 48) + ')">' + rect(0, 0, 60, 42, ['#1b3557', '#3c2352', '#14402a'][i % 3], 2) + '<g transform="translate(16 7)">' + tiny[i] + '</g>' + '<g class="fx-take" style="animation-delay:' + i * 1.2 + 's"><rect x="1" y="1" width="58" height="40" rx="2" fill="none" stroke="' + PINK + '" stroke-width="5"/></g></g>'; });
    return rise('0 -30 400 300', 25, 18.75, rect(154, 6, 216, 110, '#111', 8) + wall + rect(250, 116, 24, 34, '#1d1d22') + at(20, 44, elfBase(PINK, GREEN, ELF_COMMS + '<g transform="translate(40 82)">' + anim('fx-point', arm('M0 0L62-26', PINK, 66, -28)) + '</g>', true), 1.15) +
      shape('M128 178H384L394 236H118Z', '#33333a') + each(16, function (i) { return rect(146 + (i % 8) * 28, 190 + Math.floor(i / 8) * 20, 20, 13, i === 3 ? PINK : i === 11 ? '#30d158' : '#6a6a72', 3); }) + rect(110, 234, 292, 12, '#1d1d22', 4) + rect(140, 246, 16, 24, '#1d1d22') + rect(356, 246, 16, 24, '#1d1d22'), 37.5) + snow(10);
  }
  function clapper() {
    var stripes = function () { return each(5, function (i) { return shape('M' + (14 + i * 54) + ' 0h26l-14 30h-26z', '#fff'); }); };
    return rise('0 -80 340 330', 21, 20.4, pop(170, 60, each(14, function (i) { var a = (i / 14) * Math.PI * 2, r = 118 + (i % 2) * 42; return '<g transform="translate(' + (Math.cos(a) * r).toFixed(0) + ' ' + (Math.sin(a) * r * 0.8).toFixed(0) + ') scale(' + (i % 2 ? 0.34 : 0.22) + ')">' + line('M0-46V46M-40-23L40 23M-40 23L40-23', '#fff', 10) + '</g>'; }), 3.1) +
      rect(24, 92, 292, 150, INK, 8) + rect(24, 62, 292, 30, '#111', 4) + '<g transform="translate(26 62)">' + stripes() + '</g><g transform="translate(26 60)">' + anim('fx-clap', rect(-2, -30, 292, 30, '#111', 4) + '<g transform="translate(0 -30)">' + stripes() + '</g>', 1.2) + '</g>' + dot(34, 62, 9, GOLD) +
      '<g fill="#fff" font-family="Inter Tight, Arial, sans-serif" font-weight="800"><text x="44" y="134" font-size="27">CHRISTMAS</text><text x="44" y="212" font-size="42">12</text><text x="136" y="212" font-size="42" fill="' + GOLD + '">25</text></g>' + line('M44 148H296M112 162V226M206 162V226', '#fff', 3, ' opacity=".5"') + '<g fill="#fff" opacity=".65" font-family="Inter Tight, Arial, sans-serif" font-weight="700" font-size="13"><text x="44" y="172">SCENE</text><text x="136" y="172">TAKE</text></g>' + at(256, 194, bigStar(0, 0, 0.42)), 39.5) + snow(16);
  }
  function movingLights() {
    var cols = ['255,69,58', '48,209,88', '255,255,255', '48,209,88', '255,69,58'];
    return '<div class="fx-truss"><svg viewBox="0 0 1920 40" preserveAspectRatio="none">' + line('M0 5H1920M0 33H1920', '#8d9099', 6) + line(each(32, function (i) { return (i ? 'L' : 'M') + i * 62 + ' ' + (i % 2 ? 5 : 33); }), '#6c6f78', 4) + '</svg>' + cols.map(function (c, i) {
      return '<div class="fx-mover" style="left:' + (8 + i * 21) + 'vw"><div class="fx-sweep" style="animation-delay:' + (-i * 0.9).toFixed(1) + 's"><b style="background:linear-gradient(rgba(' + c + ',.5),rgba(' + c + ',0))"></b><svg viewBox="-40 -14 80 90">' + rect(-30, -8, 60, 14, '#1d1d22', 4) + line('M-26 4V40M26 4V40', '#33333a', 8) + rect(-19, 12, 38, 48, '#33333a', 12) + '<ellipse cy="60" rx="17" ry="6" fill="rgb(' + c + ')"/></svg></div></div>';
    }).join('') + '</div>' + snow(20);
  }
  function ladderElf() {
    return rise('0 -60 340 400', 19, 22.4, pop(262, 54, shape('M-16 10L-70 270H96L22 10Z', GOLD, ' opacity=".3"'), 5) + line('M0-36H340', '#8d9099', 12) + line('M96 326L128 104M196 326L164 104M104 270H188M110 226H182M117 182H175M123 138H169', '#d9a441', 9) +
      at(92, -28, elfBase(GREEN, PINK, arm('M54 80L128 38', GREEN, 134, 34), true), 0.92) +
      '<g transform="translate(262 -30)">' + anim('fx-hangin', line('M0 0V18', '#1d1d22', 9) + rect(-12, -12, 24, 16, '#1d1d22', 4) + line('M-24 24H24M-24 24V46M24 24V46', '#33333a', 7) + shape('M-20 30H20L28 82H-28Z', '#33333a') + '<ellipse cy="82" rx="27" ry="8" fill="' + GOLD + '"/>' + shape('M-28 82L-40 100M28 82L40 100', '#111') + line('M-28 82L-42 98M28 82L42 98', '#111', 6), 2.4) + '</g>' + rect(76, 324, 140, 8, '#fff', 4), 40.5) + snow(14);
  }
  function gaffTape() {
    return '<div class="fx-tape"><div><b></b></div></div><div class="fx-roll"><svg viewBox="-60 -60 120 120">' + anim('fx-wheel', dot(0, 0, 56, '#fff') + each(8, function (i) { return '<path transform="rotate(' + i * 45 + ')" d="M0 0L-10-55A56 56 0 0 1 12-55Z" fill="' + RED + '"/>'; }) + dot(0, 0, 31, '#d9b48a') + dot(0, 0, 25, '#0e0e0f') + line('M-28 0h5M28 0h-5', DARK, 4)) + '</svg></div>' + snow(16);
  }
  function commsSnowman() {
    return rise('0 -10 320 290', 20, 18.1, '<ellipse cx="140" cy="270" rx="134" ry="10" fill="#dfe9f3"/>' + at(140, 268, snowman(GREEN, at(0, -156, headset()) + rect(-40, -66, 24, 34, INK, 4) + dot(-33, -58, 3, '#30d158') + line('M-30-66Q-44-110-26-148', INK, 3) + line('M-32-112L-72-86', WOOD, 6), true), 1.12) +
      pop(178, 148, line('M0 0L56-20', WOOD, 7) + '<g transform="translate(76 -34)">' + rect(-22, -8, 42, 36, RED, 13) + line('M-10-4V-28', RED, 16) + rect(-26, 6, 12, 26, '#fff', 4) + line('M4 4h16M4 14h16', '#9c211b', 3) + '</g>', 2.2), 41) + snow(22);
  }

  // ---- worship and music ----
  function choir() {
    var book = shape('M-22-58L0-50L22-58V-38L0-30L-22-38Z', RED) + line('M0-50V-30', '#fff', 2.5);
    return rise('0 -80 640 300', 36, 16.9, notes([[90, 40], [230, 10], [380, 30], [540, 14], [300, 44, 0.8], [470, 50, 0.8]]) +
      [[90, '#fff6dc', '#3a2616', '#8a5a3a'], [244, '#dcecff', '#c98a3c', SKIN], [398, '#ffe3f1', '#6b4427', '#c58f64'], [552, '#e2f5e6', '#1c120a', '#5f3d28']].map(function (a, i) { return at(a[0], 196, anim('fx-hover', angel(a[1], a[2], a[3], book, -i * 0.3), -i * 0.8), 1.08); }).join('') +
      '<g fill="#fff" opacity=".95">' + each(15, function (i) { return '<ellipse cx="' + (22 + i * 43) + '" cy="' + (204 + (i % 2) * 8) + '" rx="42" ry="21"/>'; }) + '</g>', 32) + snow(8);
  }
  function drummerBoy() {
    var stick = function (x, late) { return '<g transform="translate(' + x + ' 82)">' + anim('fx-stick', line('M0 0L30 14', CREAM, 5) + dot(31, 14, 4, CREAM), late) + '</g>'; };
    return cross('0 -30 460 196', 14, at(110, 0, leg(34, 112, 38, '#33405e', 13, 1, DARK) + leg(54, 112, 38, '#33405e', 13, 0, DARK) + shape('M18 122C18 76 30 64 46 64C62 64 72 78 70 122Z', '#a8442f') + line('M30 68L66 108', GOLD, 5) + dot(46, 42, 21, '#b98058') + shape('M24 40C22 14 72 12 70 38Q46 28 24 40Z', '#2a1a10') + line('M25 34Q46 24 69 33', RED, 6) + dot(54, 42, 2.8, '#1c120a') + dot(65, 42, 2.4, '#1c120a') + line('M54 52q6 4 10 0', '#4a2d1b', 2.5) +
      rect(58, 92, 58, 40, RED, 5) + '<ellipse cx="87" cy="92" rx="29" ry="8" fill="#fff"/>' + line('M60 98L74 128L87 98L100 128L114 98', GOLD, 4) + line('M58 132H116', GOLD, 5) + line('M38 82L62 84', '#a8442f', 12) + stick(64, 0) + stick(76, -0.28)) + notes([[262, 60], [310, 30, 0.8], [350, 76, 0.7]]) + bigStar(400, 20, 0.7)) + snow(14);
  }
  function snowBand() {
    var guitar = '<g transform="translate(8 -84) rotate(-24)">' + rect(20, -5, 78, 10, DARK, 3) + rect(94, -9, 20, 18, INK, 3) + '<ellipse cx="-14" cy="0" rx="24" ry="22" fill="#d9822b"/><ellipse cx="14" cy="0" rx="18" ry="17" fill="#d9822b"/>' + dot(6, 0, 8, DARK) + line('M-22 0H96', CREAM, 1.5) + '</g><g transform="translate(-22 -112)">' + anim('fx-strum', line('M0 0L22 34', WOOD, 6)) + '</g>' + line('M26-116L62-108', WOOD, 6);
    var keysB = rect(-66, -92, 132, 22, INK, 4) + each(12, function (i) { return rect(-60 + i * 10, -90, 8.5, 14, '#fff', 1); }) + each(9, function (i) { return rect(-53 + i * 12, -90, 5, 8, INK); }) + line('M-50-70L44 0M50-70L-44 0', '#55555c', 6) + '<g transform="translate(-28 -120)">' + anim('fx-stick', line('M0 0L-2 26', WOOD, 6), 0) + '</g><g transform="translate(28 -120)">' + anim('fx-stick', line('M0 0L2 26', WOOD, 6), -0.28) + '</g>';
    var kit = dot(0, -36, 38, RED) + dot(0, -36, 30, '#fff') + at(0, -36, line('M0-18V18M-16-9L16 9M-16 9L16-9', RED, 5)) + rect(-66, -72, 36, 22, RED, 3) + rect(30, -72, 36, 22, RED, 3) + line('M-48-50V0M48-50V0M-78-112V0M78-112V0', '#8d9099', 4) + '<ellipse cx="-78" cy="-112" rx="28" ry="5" fill="' + GOLD + '"/><ellipse cx="78" cy="-112" rx="28" ry="5" fill="' + GOLD + '"/><g transform="translate(-26 -114)">' + anim('fx-stick', line('M0 0L-20 34', CREAM, 5), 0) + '</g><g transform="translate(26 -114)">' + anim('fx-stick', line('M0 0L20 34', CREAM, 5), -0.28) + '</g>';
    return rise('0 -70 660 330', 37, 18.5, '<ellipse cx="330" cy="246" rx="326" ry="12" fill="#dfe9f3"/>' + at(100, 242, anim('fx-sway', snowman(PINK, guitar), 0)) + at(326, 242, anim('fx-sway', snowman(BLUE, kit), -0.8)) + at(560, 242, anim('fx-sway', snowman(GREEN, keysB), -1.6)) + notes([[210, 20], [440, 24], [214, 70, 0.8], [452, 80, 0.8]]), 31.5) + snow(16);
  }
  function handbells() {
    var bell = function (c) { return rect(-7, -46, 14, 34, DARK, 6) + rect(-15, -48, 30, 22, c, 10) + shape('M-13-12H13C16 12 20 28 34 46H-34C-20 28-16 12-13-12Z', GOLD) + '<ellipse cy="46" rx="34" ry="8" fill="#c99a34"/>' + dot(0, 50, 7, DARK) + shape('M-7 0C-9 16-14 28-20 38H-12C-7 26-4 14-2 0Z', '#fff', ' opacity=".5"'); };
    return rise('0 -90 520 230', 31, 13.7, [[70, RED], [196, GREEN], [324, PINK], [450, BLUE]].map(function (b, i) { return at(b[0], 40, anim('fx-ring', bell(b[1]), -i * 0.5), 1.15); }).join('') + rect(0, 118, 520, 24, GREEN, 6) + line('M4 120H516', '#fff', 6, ' stroke-dasharray="2 14"') + notes([[126, -10], [260, -24], [388, -10], [40, -30, 0.8], [486, -30, 0.8]]), 34.5) + snow(12);
  }
  function musicNotes() {
    var cols = [RED, GREEN, GOLD, PINK, BLUE];
    return each(26, function (i) {
      var size = rnd(2.4, 4.6), dur = rnd(6.5, 9), c = cols[i % 5];
      var ball = function (x, y) { return dot(x, y, 15, c) + rect(x - 4, y - 19, 8, 6, CREAM, 2) + '<ellipse cx="' + (x - 5) + '" cy="' + (y - 5) + '" rx="3" ry="5" fill="#fff" opacity=".6"/>'; };
      var art = i % 3 === 0 ? line('M14 30V-34L54-44V20', CREAM, 6) + line('M14-30L54-40', CREAM, 12) + ball(0, 32) + ball(40, 22) : line('M24 26V-42', CREAM, 6) + shape('M22-46Q30-26 48-20Q46-6 40 0Q42-18 22-26Z', CREAM) + ball(10, 28);
      return '<i class="fx-flake fx-gentle" style="left:' + rnd(-14, 96).toFixed(1) + 'vw;width:' + size.toFixed(1) + 'vw;height:' + size.toFixed(1) + 'vw;animation-duration:' + dur.toFixed(1) + 's;animation-delay:' + rnd(0, 14.5 - dur).toFixed(1) + 's"><svg viewBox="-20 -50 80 100">' + art + '</svg></i>';
    }) + snow(10);
  }
  function trumpets() {
    var horn = function (c, late) {
      return anim('fx-toot', '<g transform="rotate(-24)">' + rect(0, -5, 186, 10, GOLD, 4) + shape('M176-6Q206-8 222-30V30Q206 8 176 6Z', GOLD) + '<ellipse cx="222" cy="0" rx="7" ry="30" fill="#c99a34"/>' + rect(-10, -7, 14, 14, '#c99a34', 3) + line('M44 0V8M128 0V8', DARK, 4) + shape('M40 8H132V92L86 74L40 92Z', c) + line('M44 14H128', GOLD, 4) + shape('M62 58V32L74 44L86 26L98 44L110 32V58Z', GOLD) + '</g>', late);
    };
    return rise('0 -90 700 364', 38, 19.76, '<g opacity=".25"><circle class="fx-glow" cx="350" cy="0" r="92" fill="' + GOLD + '"/></g>' + at(350, 6, anim('fx-hover', shape('M-58 34L-68-34L-32-4L0-52L32-4L68-34L58 34Z', GOLD) + rect(-60, 32, 120, 18, '#c99a34', 5) + dot(-68, -38, 7, PINK) + dot(0, -57, 8, PINK) + dot(68, -38, 7, PINK) + dot(0, 41, 6, RED) + dot(-34, 41, 5, BLUE) + dot(34, 41, 5, BLUE))) +
      at(20, 100, horn(RED, 0)) + at(60, 176, horn('#6b3fa0', -0.4)) + '<g transform="translate(680 100) scale(-1 1)">' + horn(RED, -0.2) + '</g><g transform="translate(640 176) scale(-1 1)">' + horn('#6b3fa0', -0.6) + '</g>', 30) + snow(10);
  }
  function pianoElf() {
    var candle = function (x) { return rect(x - 7, -28, 14, 34, CREAM, 2) + at(x, -30, '<circle cy="-14" r="24" fill="' + GOLD + '" opacity=".25"/>' + anim('fx-flame', shape('M0 0C-10-5-6-16 0-28C6-16 10-5 0 0Z', '#ff9d2e'))); };
    return rise('0 -80 400 350', 24, 21, rect(196, 6, 190, 22, DARK, 5) + candle(226) + candle(290) + candle(354) + rect(206, 26, 172, 236, WOOD, 5) + rect(222, 44, 140, 62, DARK, 4) + rect(260, 38, 62, 46, CREAM, 3) + line('M268 50H314M268 60H314M268 70H314', INK, 2) + rect(146, 122, 78, 14, DARK, 3) + rect(148, 116, 74, 9, '#fff', 2) + each(6, function (i) { return rect(154 + i * 12, 115, 5, 6, INK); }) + rect(156, 134, 12, 126, DARK, 3) +
      at(30, 34, elfBase(GREEN, RED, '<g transform="translate(40 84)">' + anim('fx-play', arm('M0 0Q40 14 78-8', GREEN, 82, -10), 0) + '</g><g transform="translate(46 86)">' + anim('fx-play', arm('M0 0Q48 18 92-8', '#176b3a', 96, -10), -0.25) + '</g>', true), 1.05) + rect(40, 158, 76, 14, RED, 5) + line('M50 172V260M106 172V260', DARK, 9) + rect(20, 260, 372, 8, '#fff', 4) + notes([[170, 60], [128, 20, 0.8], [194, 10, 0.7]]), 38) + snow(12);
  }
  function studioMic() {
    return rise('0 -80 300 370', 18, 22.2, anim('fx-ripple', '<circle cx="150" cy="96" r="118" fill="none" stroke="' + PINK + '" stroke-width="5"/>', 0) + anim('fx-ripple', '<circle cx="150" cy="96" r="118" fill="none" stroke="' + GOLD + '" stroke-width="5"/>', -1.1) +
      line('M150 214V276', '#55555c', 12) + '<ellipse cx="150" cy="280" rx="62" ry="11" fill="#33333a"/>' + '<ellipse cx="150" cy="150" rx="78" ry="17" fill="none" stroke="#33333a" stroke-width="9"/><ellipse cx="150" cy="186" rx="70" ry="15" fill="none" stroke="#33333a" stroke-width="9"/>' + line('M74 146L112 176M226 146L188 176M80 190L112 150M220 190L188 150', RED, 4) +
      rect(108, 104, 84, 110, '#c9ccd3', 12) + rect(108, 26, 84, 92, '#8d9099', 38) + line('M112 50H188M110 66H190M110 82H190M110 98H190M126 32V112M142 27V112M158 27V112M174 32V112', '#5c5f68', 2.5) + rect(104, 112, 92, 9, GOLD, 3) + dot(150, 192, 8, GOLD) +
      line('M106 134Q150 158 194 134', GREEN, 19) + line('M176 144L188 206', GREEN, 18) + line('M178 154l14-3M182 172l14-3M185 190l14-3', '#fff', 4) + shape('M104 34C112-26 160-52 206-24C230-10 232 14 226 30C212 6 200-2 196 34Z', RED) + dot(226, 34, 14, '#fff') + line('M106 34H194', '#fff', 20), 41) + snow(12);
  }

  F.more = { anim: anim, rect: rect, dot: dot, line: line, shape: shape, each: each, gingerMan: gingerMan, hatArt: hatArt, scarfArt: scarfArt, headset: headset, camera: camera, ELF_COMMS: ELF_COMMS, robed: robed, sheep: sheep }; // for the other festive files
  [shepherds, journey, bethlehem, advent, buildSnowman, penguins, gingerbreadMen, skaters, trimTree, ornaments, presents, frost, gingerHouse, cookiesMilk,
    cameraElf, soundElf, reindeerCrew, directorElf, clapper, movingLights, ladderElf, gaffTape, commsSnowman,
    choir, drummerBoy, snowBand, handbells, musicNotes, trumpets, pianoElf, studioMic].forEach(function (s) { F.scenes.push(s); });
})();

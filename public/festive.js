/* Christmas / winter animations over the dashboards. The server says when
   (server/festive.js); this draws them. They only move with CSS transforms and
   opacity, which old TV browsers handle best, and the layer is removed when a
   scene ends. A producer message, mic change or preshow warning in this
   screen's message bar holds a scene back, or ends one that's playing. */
window.LCDFestive = (function () {
  var LENGTH = 15000;
  var START_WITHIN = 30000; // a held-back scene can still start this late
  var layer = null;
  var endTimer = null;
  var seenTimer = null;
  var onPlayed = null;
  var played = null;
  var scene = null;
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  var arms = [0, 60, 120].map(function (a) {
    return '<g transform="rotate(' + a + ')"><path d="M0-46V46M0-28l-12-12M0-28l12-12M0 28l-12 12M0 28l12 12"/></g>';
  }).join('');
  var FLAKE = '<svg viewBox="-50 -50 100 100"><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round">' + arms + '</g></svg>';

  function snow(n) {
    var out = '';
    for (var i = 0; i < n; i++) {
      var dot = i % 3 === 0;
      var size = dot ? rnd(0.5, 0.9) : rnd(1.2, 3);
      var dur = rnd(6, 9);
      out += '<i class="fx-flake" style="left:' + rnd(-24, 98).toFixed(1) + 'vw;width:' + size.toFixed(2) + 'vw;height:' + size.toFixed(2) + 'vw;opacity:' + rnd(0.55, 0.95).toFixed(2) +
        ';animation-duration:' + dur.toFixed(1) + 's;animation-delay:' + rnd(0, 14.5 - dur).toFixed(1) + 's">' + (dot ? '<b class="fx-dot"></b>' : FLAKE) + '</i>';
    }
    return out;
  }

  function star() {
    var out = '';
    for (var i = 0; i < 22; i++) {
      var x = rnd(3, 97);
      // Each small star lights up just after the big one has passed it.
      out += '<i class="fx-spark" style="left:' + x.toFixed(1) + 'vw;top:' + rnd(4, 44).toFixed(1) + 'vh;animation-delay:' + (1 + (x / 100) * 8).toFixed(2) + 's"><svg viewBox="-50 -50 100 100"><path fill="#ffe9b0" d="M0-50Q5-5 50 0Q5 5 0 50Q-5 5-50 0Q-5-5 0-50Z"/></svg></i>';
    }
    return out + '<div class="fx-star"><div class="fx-arc"><svg viewBox="0 0 900 300"><defs><linearGradient id="fxT" x1="0" x2="1"><stop offset="0" stop-color="#ffd97a" stop-opacity="0"/><stop offset="1" stop-color="#fff3cf" stop-opacity=".9"/></linearGradient><radialGradient id="fxG"><stop offset="0" stop-color="#fff6dc" stop-opacity=".9"/><stop offset=".35" stop-color="#ffd97a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd97a" stop-opacity="0"/></radialGradient></defs>' +
      '<path d="M0 150L750 132V168Z" fill="url(#fxT)"/><path d="M200 185L750 146V160Z" fill="url(#fxT)" opacity=".6"/><circle cx="750" cy="150" r="140" fill="url(#fxG)"/><path fill="#fff" d="M750 20Q757 143 850 150Q757 157 750 290Q743 157 650 150Q743 143 750 20Z"/><path fill="#fff6dc" d="M750 105Q753 147 795 150Q753 153 750 195Q747 153 705 150Q747 147 750 105Z" transform="rotate(45 750 150)"/></svg></div></div>';
  }

  function lights() {
    var colors = ['#ff4fa8', '#ffd97a', '#30d158', '#6fc3ff', '#ff5a4f'];
    var wire = 'M0 8';
    var bulbs = '';
    var n = 0;
    for (var s = 0; s < 8; s++) {
      wire += 'Q' + (s * 240 + 120) + ' 74 ' + (s + 1) * 240 + ' 8';
      for (var k = 0; k < 4; k++) {
        var t = (k + 0.5) / 4;
        var x = s * 240 + t * 240;
        var y = 8 * (1 - t) * (1 - t) + 2 * 74 * t * (1 - t) + 8 * t * t;
        var c = colors[n % colors.length];
        bulbs += '<g transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ')"><rect x="-5" y="-2" width="10" height="9" rx="2" fill="#26332b"/><path d="M0 34C-13 26-11 7 0 7S13 26 0 34Z" fill="' + c + '" opacity=".35"/>' +
          '<g class="fx-bulb" style="animation-delay:' + (1.2 + n * 0.09).toFixed(2) + 's"><circle cy="19" r="25" fill="' + c + '" opacity=".28"/><path d="M0 34C-13 26-11 7 0 7S13 26 0 34Z" fill="' + c + '"/><ellipse cx="-3" cy="16" rx="2.5" ry="5" fill="#fff" opacity=".7"/></g></g>';
        n++;
      }
    }
    return '<div class="fx-lights"><svg viewBox="0 0 1920 110"><path d="' + wire + '" fill="none" stroke="#2f6b46" stroke-width="5"/>' + bulbs + '</svg></div>' + snow(16);
  }

  function wheel(x, r) {
    return '<g transform="translate(' + x + ' ' + (186 - r) + ')"><g class="fx-wheel"><circle r="' + r + '" fill="#151515" stroke="#EEE4D3" stroke-width="5"/><path d="M0-' + (r - 4) + 'V' + (r - 4) + 'M-' + (r - 4) + ' 0H' + (r - 4) + '" stroke="#EEE4D3" stroke-width="4"/></g></g>';
  }
  function gift(x, w, h, box, bow) {
    var y = 126 - h;
    var m = x + w / 2;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + box + '"/><rect x="' + (m - 5) + '" y="' + y + '" width="10" height="' + h + '" fill="' + bow + '"/><path d="M' + m + ' ' + y + 'c-24-24-30 0 0 0c30 0 24-24 0 0" fill="none" stroke="' + bow + '" stroke-width="7" stroke-linejoin="round"/>';
  }
  function tree(x) {
    return '<path d="M' + (x - 7) + ' 126v-16h14v16z" fill="#7a4a2b"/><path d="M' + x + ' 14l30 40h-14l24 32h-12l20 28h-96l20-28h-12l24-32h-14z" fill="#1f8a4c"/><path d="M' + x + ' 2l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#ffd97a"/><g fill="#ff4fa8"><circle cx="' + (x - 8) + '" cy="58" r="5"/><circle cx="' + (x + 20) + '" cy="100" r="5"/></g><g fill="#fff"><circle cx="' + (x + 11) + '" cy="76" r="5"/><circle cx="' + (x - 22) + '" cy="100" r="5"/></g>';
  }
  function car(x, color, load) {
    return load + '<path d="M' + (x - 26) + ' 150h34" stroke="#EEE4D3" stroke-width="7"/><rect x="' + x + '" y="122" width="190" height="42" rx="8" fill="' + color + '"/><path d="M' + (x + 4) + ' 124q12 12 24 2t24 2t24-2t24 2t24-2t24 2t38-2v-6h-182z" fill="#fff"/>' + wheel(x + 42, 21) + wheel(x + 148, 21);
  }
  function train() {
    var puffs = '';
    for (var i = 0; i < 5; i++) puffs += '<circle class="fx-puff" cx="842" cy="24" r="15" fill="#fff" style="animation-delay:' + i * 0.45 + 's"/>';
    return '<div class="fx-train"><svg viewBox="0 -70 960 260">' +
      car(10, '#1f8a4c', gift(28, 62, 52, '#EEE4D3', '#F0238D') + gift(102, 78, 72, '#c8322b', '#ffd97a')) +
      car(226, '#c8322b', tree(276) + tree(368)) +
      car(442, '#1f8a4c', gift(460, 78, 60, '#F0238D', '#fff') + gift(552, 60, 80, '#6fc3ff', '#fff')) +
      '<path d="M632 150h40" stroke="#EEE4D3" stroke-width="7"/>' + puffs +
      '<rect x="664" y="46" width="96" height="116" rx="8" fill="#F0238D"/><rect x="682" y="64" width="60" height="42" rx="6" fill="#ffe9b0"/><path d="M652 48q0-14 14-14h92q14 0 14 14z" fill="#fff"/>' +
      '<rect x="752" y="88" width="136" height="74" rx="18" fill="#c8322b"/><path d="M830 90V52h-8V36h40v16h-8v38z" fill="#26332b"/><rect x="788" y="76" width="22" height="16" rx="8" fill="#ffd97a"/><circle cx="890" cy="112" r="11" fill="#ffe9b0"/><path d="M886 150h22l22 36h-44z" fill="#EEE4D3"/>' +
      '<circle cx="860" cy="126" r="19" fill="#1f8a4c"/><circle cx="860" cy="126" r="9" fill="#c8322b"/>' +
      wheel(706, 30) + wheel(786, 22) + wheel(846, 22) + '</svg></div>' + snow(14);
  }

  // ---- shared pieces ----
  // Something that travels left to right. h = height in vw; low = resting on the bottom edge.
  function cross(vb, h, body, top) {
    return '<div class="fx-cross' + (top ? ' fx-fly' : '') + '" style="height:' + h + 'vw;' + (top ? 'top:' + top : 'bottom:0') + '"><div class="' + (top ? 'fx-bob' : '') + '" style="height:100%"><svg viewBox="' + vb + '" preserveAspectRatio="xMaxYMax meet">' + body + '</svg></div></div>';
  }
  // Something that rises from the bottom edge, stays a while and sinks again.
  function rise(vb, w, h, body, left) {
    return '<div class="fx-rise" style="left:' + left + 'vw;width:' + w + 'vw;height:' + h + 'vw"><svg viewBox="' + vb + '">' + body + '</svg></div>';
  }
  function at(x, y, body, k) { return '<g transform="translate(' + x + ' ' + y + ')' + (k ? ' scale(' + k + ')' : '') + '">' + body + '</g>'; }
  function leg(x, y, len, color, w, late, foot) {
    return at(x, y, '<g class="fx-leg' + (late ? ' late' : '') + '"><path d="M0 0V' + len + '" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round"/><path d="M0 ' + (len - 4) + 'v5" stroke="' + foot + '" stroke-width="' + (w + 1) + '" stroke-linecap="round"/></g>');
  }
  function bigStar(x, y, k) {
    return at(x, y, '<circle r="70" fill="#ffd97a" opacity=".16"/><circle r="38" fill="#ffd97a" opacity=".28"/><g class="fx-glow"><path fill="#fff6dc" d="M0-62Q5-5 44 0Q5 5 0 78Q-5 5-44 0Q-5-5 0-62Z"/></g>', k);
  }

  function deer(scarf) {
    var c = '#a8703f', d = '#87552d';
    return leg(34, 72, 38, d, 7, 1, '#3a2616') + leg(82, 72, 38, d, 7, 0, '#3a2616') +
      '<ellipse cx="18" cy="52" rx="9" ry="6" fill="#fff" transform="rotate(-35 18 52)"/><ellipse cx="57" cy="62" rx="39" ry="19" fill="' + c + '"/><path d="M76 66L93 22L112 32L94 72Z" fill="' + c + '"/><ellipse cx="60" cy="74" rx="25" ry="6" fill="#d9b48a"/>' +
      '<path d="M99 14C97 2 88-4 85-16M95 0L81-3M106 13C108 2 115-4 116-15M110 0L122-3" fill="none" stroke="#ecd6ad" stroke-width="4.5" stroke-linecap="round"/><ellipse cx="92" cy="17" rx="10" ry="5" fill="' + d + '" transform="rotate(25 92 17)"/>' +
      '<ellipse cx="111" cy="25" rx="19" ry="11" fill="' + c + '" transform="rotate(14 111 25)"/><ellipse cx="124" cy="30" rx="8" ry="7" fill="#d9b48a"/><circle cx="129" cy="27" r="4.5" fill="#2a1a10"/><circle cx="111" cy="20" r="3" fill="#1c120a"/>' +
      (scarf ? '<path d="M84 46L104 54L100 64L80 56Z" fill="' + scarf + '"/><path d="M84 54l-12 20 11 4 10-20z" fill="' + scarf + '"/>' : '') +
      leg(24, 70, 40, c, 7.5, 0, '#3a2616') + leg(74, 72, 38, c, 7.5, 1, '#3a2616');
  }
  function reindeer() {
    var out = '';
    ['#F0238D', '#1f8a4c', '#c8322b', '#6fc3ff'].forEach(function (c, i) { out += at(10 + i * 160, 26, '<g class="fx-hop" style="animation-delay:' + i * -0.17 + 's">' + deer(c) + '</g>'); });
    return cross('0 0 650 142', 10.5, out) + snow(18);
  }

  function sleigh() {
    var gold = '#ffd97a';
    var team = '';
    for (var i = 0; i < 3; i++) team += at(300 + i * 150, 40 - i * 7, deer(gold));
    var dust = '';
    for (i = 0; i < 9; i++) dust += '<circle class="fx-puff" cx="' + (28 + (i % 3) * 14) + '" cy="' + (150 + (i % 4) * 9) + '" r="' + (3 + (i % 3) * 2) + '" fill="#ffe9b0" style="animation-delay:' + (i * 0.25).toFixed(2) + 's"/>';
    return cross('0 0 760 210', 13, dust + '<path d="M232 118C330 84 520 100 700 78M240 134C360 118 540 120 690 92" fill="none" stroke="' + gold + '" stroke-width="3"/>' + team +
      '<path d="M44 104C16 40 60 26 92 34C128 22 132 74 122 108Z" fill="#8a5a33"/><path d="M74 36q12 9 30-1" fill="none" stroke="' + gold + '" stroke-width="6"/>' + at(52, -32, gift(0, 34, 34, '#F0238D', '#fff')) +
      // Santa
      '<path d="M128 126C122 74 142 60 164 60C190 60 204 82 202 126Z" fill="#c8322b"/><path d="M168 82Q206 86 232 104" fill="none" stroke="#c8322b" stroke-width="20" stroke-linecap="round"/><circle cx="236" cy="107" r="9" fill="#fff"/><circle cx="168" cy="42" r="21" fill="#f0c3a0"/><path d="M147 42C142 82 164 90 174 88C194 84 194 58 190 46C182 58 158 58 147 42Z" fill="#fff"/><path d="M168 52q10-6 20 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="188" cy="44" r="5" fill="#e59a86"/><circle cx="178" cy="37" r="2.8" fill="#1c120a"/><path d="M146 32C150 6 172-2 190 30Z" fill="#c8322b"/><path d="M156 14Q138 6 128 24" fill="none" stroke="#c8322b" stroke-width="12" stroke-linecap="round"/><circle cx="126" cy="29" r="8" fill="#fff"/><path d="M146 32L192 30" stroke="#fff" stroke-width="11" stroke-linecap="round"/>' +
      // sleigh
      '<path d="M22 78C18 142 44 168 92 168H204C242 168 262 146 258 106C242 126 224 122 206 122H96C66 122 54 106 50 78Z" fill="#c8322b"/><path d="M22 78C18 142 44 168 92 168H204C242 168 262 146 258 106" fill="none" stroke="' + gold + '" stroke-width="6" stroke-linecap="round"/><path d="M84 168V190M196 168V190M46 192H238C268 192 274 168 258 162" fill="none" stroke="' + gold + '" stroke-width="7" stroke-linecap="round"/>', '24vh') + snow(16);
  }

  function elfBase(color, hat, front, still) {
    return ['', 1].map(function (late, n) {
      return at(38 + n * 16, 112, '<g class="' + (still ? '' : 'fx-leg') + (late ? ' late' : '') + '"><path d="M0 0V34" stroke="#fff" stroke-width="10"/><path d="M0 4v5M0 14v5M0 24v5" stroke="#c8322b" stroke-width="10"/><path d="M-6 33H8Q22 34 20 22Q28 42 12 44H-6Z" fill="' + hat + '"/><circle cx="21" cy="21" r="4" fill="#ffd97a"/></g>');
    }).join('') +
      '<path d="M26 74Q46 62 66 74L74 118L64 112L56 120L46 112L36 120L28 112L18 118Z" fill="' + color + '"/><path d="M23 98H69" stroke="#26332b" stroke-width="7"/><rect x="41" y="93" width="11" height="10" fill="#ffd97a"/>' +
      '<path d="M24 46L4 36L22 58Z" fill="#e0a883"/><circle cx="46" cy="50" r="24" fill="#f0c3a0"/><path d="M68 46L86 34L70 58Z" fill="#f0c3a0"/><circle cx="50" cy="48" r="3" fill="#1c120a"/><circle cx="62" cy="48" r="3" fill="#1c120a"/><circle cx="46" cy="57" r="4.5" fill="#e59a86"/><circle cx="66" cy="56" r="4" fill="#e59a86"/><path d="M51 60q6 6 11 0" fill="none" stroke="#7a3b2b" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M22 40Q30 8 12-4Q58-10 70 40Z" fill="' + hat + '"/><circle cx="11" cy="-3" r="6" fill="#ffd97a"/><path d="M21 40H71" stroke="#fff" stroke-width="10" stroke-linecap="round"/>' + front;
  }
  function elf(color, hat, box, bow, i) {
    return '<g class="fx-hop" style="animation-delay:' + i * -0.21 + 's">' + elfBase(color, hat,
      '<g transform="translate(66 -14) scale(.9)">' + gift(0, 50, 44, box, bow) + '</g><path d="M34 82Q54 104 84 96" fill="none" stroke="' + color + '" stroke-width="12" stroke-linecap="round"/><circle cx="86" cy="95" r="7" fill="#f0c3a0"/>') + '</g>';
  }
  function elves() {
    return cross('0 -20 660 180', 12, at(10, 0, elf('#1f8a4c', '#c8322b', '#6fc3ff', '#fff', 0)) + at(175, 0, elf('#c8322b', '#1f8a4c', '#EEE4D3', '#F0238D', 1)) + at(340, 0, elf('#1f8a4c', '#F0238D', '#c8322b', '#ffd97a', 2)) + at(505, 0, elf('#F0238D', '#1f8a4c', '#1f8a4c', '#fff', 3))) + snow(14);
  }

  function camel(robe, trim, giftArt, late, skin) {
    var c = '#cfa36a', d = '#a97f4a';
    return '<g class="fx-sway" style="animation-delay:' + late + 's">' + leg(46, 116, 58, d, 9, 1, '#6b4c28') + leg(112, 116, 58, d, 9, 0, '#6b4c28') +
      '<path d="M22 104C18 84 40 80 54 78C62 50 96 50 104 78C126 80 136 90 134 108C130 134 34 136 22 104Z" fill="' + c + '"/><path d="M22 96Q8 108 14 126" stroke="' + d + '" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M126 104C152 108 150 72 158 50" fill="none" stroke="' + c + '" stroke-width="18" stroke-linecap="round"/><ellipse cx="172" cy="44" rx="21" ry="11" fill="' + c + '" transform="rotate(10 172 44)"/><path d="M154 34l-3-13 11 9z" fill="' + d + '"/><circle cx="172" cy="40" r="3" fill="#1c120a"/><path d="M182 52q6 1 9-3" stroke="' + d + '" stroke-width="3" fill="none"/>' +
      '<path d="M50 80Q80 66 108 80L114 112H44Z" fill="' + trim + '"/><path d="M45 107H113" stroke="#ffd97a" stroke-width="5" stroke-dasharray="7 5"/>' + leg(38, 116, 58, c, 9.5, 0, '#6b4c28') + leg(120, 116, 58, c, 9.5, 1, '#6b4c28') +
      // king
      '<path d="M54 90C50 40 66 26 82 26C100 26 108 48 104 92Z" fill="' + robe + '"/><path d="M56 88C40 84 40 50 66 32Z" fill="' + trim + '"/><path d="M84 46Q104 60 122 56" fill="none" stroke="' + robe + '" stroke-width="14" stroke-linecap="round"/>' + at(128, 42, giftArt) + '<circle cx="124" cy="57" r="6" fill="' + skin + '"/><circle cx="83" cy="12" r="16" fill="' + skin + '"/><path d="M70 14C70 36 88 38 98 20C90 24 80 22 70 14Z" fill="#33241a"/><circle cx="91" cy="10" r="2.4" fill="#1c120a"/><path d="M67 3L64-20L75-9L83-24L91-9L102-20L99 3Z" fill="#ffd97a"/><circle cx="83" cy="-5" r="3.5" fill="' + trim + '"/></g>';
  }
  function kings() {
    var chest = '<rect x="-11" y="-8" width="24" height="17" rx="3" fill="#ffd97a"/><path d="M-11-1H13" stroke="#8a5a33" stroke-width="3"/>';
    var jar = '<path d="M-6-14H8L6-8Q14 0 6 9H-4Q-12 0-4-8Z" fill="#6fc3ff"/>';
    var bowl = '<path d="M-12-6H14Q12 9 1 9Q-10 9-12-6Z" fill="#F0238D"/><path d="M-2-10q-5-7 1-12q5-5 1-10" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>';
    return cross('0 -60 860 242', 15.5, at(6, 0, camel('#6b3fa0', '#c8322b', jar, 0, '#8a5a3a')) + at(226, 0, camel('#1c7c86', '#6b3fa0', bowl, -0.5, '#c58f64')) + at(446, 0, camel('#b3262e', '#1c5d8a', chest, -1, '#5f3d28')) + bigStar(780, 14, 0.9)) + snow(8);
  }

  function manger() {
    var wood = '#8a5a33', dark = '#5e3b1f';
    function parent(x, robe, veil, flip) {
      return '<g transform="translate(' + x + ' 0) scale(' + (flip ? -1 : 1) + ' 1)"><path d="M-34 262C-40 196-20 168 4 166C30 168 38 200 40 262Z" fill="' + robe + '"/><circle cx="8" cy="146" r="20" fill="#b98058"/><path d="M-16 176C-26 128-6 116 10 118C30 120 30 132 22 134C6 130 0 146 4 174Z" fill="' + veil + '"/><path d="M8 196Q34 200 46 214" stroke="' + robe + '" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="48" cy="216" r="7" fill="#b98058"/><path d="M12 148q4 3 8 0" stroke="#4a2d1b" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>';
    }
    function sheep(x) { return at(x, 236, '<path d="M-14 12v14M12 12v14" stroke="#33241a" stroke-width="5"/><g fill="#fff"><circle cx="-14" r="13"/><circle cx="0" cy="-7" r="14"/><circle cx="14" r="13"/><circle cx="0" cy="6" r="14"/></g><ellipse cx="27" cy="-4" rx="9" ry="8" fill="#33241a"/><circle cx="30" cy="-6" r="1.8" fill="#fff"/>'); }
    return rise('0 -50 480 316', 25, 16.5,
      '<path d="M60 262V104H420V262Z" fill="#2b1c11"/><path d="M240 60L330 262H150Z" fill="#ffd97a" opacity=".2"/><path d="M66 262V96M414 262V96" stroke="' + dark + '" stroke-width="16"/><path d="M28 116L240 34L452 116" fill="none" stroke="' + wood + '" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 104H420" stroke="' + dark + '" stroke-width="9"/><path d="M34 106L240 26L446 106" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>' +
      parent(150, '#2f6fae', '#9cc9ee') + parent(334, '#7a5232', '#c9a06a', true) +
      '<circle class="fx-glow" cx="240" cy="206" r="46" fill="#ffe9b0" opacity=".4"/><path d="M194 208q8-16 18-6q8-14 18-4q10-12 20-2q10-10 18 4q12-8 18 8z" fill="#e8c05a"/><path d="M206 208C208 190 252 190 274 208Z" fill="#fff"/><circle cx="216" cy="198" r="11" fill="#c58f64"/><path d="M204 197q12-17 24-3" stroke="#fff" stroke-width="5" fill="none"/><path d="M188 208H292L278 238H202Z" fill="' + wood + '"/><path d="M194 222H286" stroke="' + dark + '" stroke-width="3"/><path d="M206 234L190 262M274 234L290 262M206 262L226 238M274 262L254 238" stroke="' + dark + '" stroke-width="8" stroke-linecap="round"/>' +
      sheep(94) + sheep(378) + '<path d="M20 264H460" stroke="#fff" stroke-width="12" stroke-linecap="round"/>' + bigStar(240, 16, 0.85), 37.5) + snow(8);
  }

  function fireplace() {
    var bricks = '';
    for (var r = 0; r < 9; r++) for (var i = -1; i < 9; i++) {
      var x = 40 + i * 44 + (r % 2) * 22, x2 = Math.min(x + 40, 400), x1 = Math.max(x, 40);
      if (x2 > x1) bricks += '<rect x="' + x1 + '" y="' + (72 + r * 22) + '" width="' + (x2 - x1) + '" height="18" rx="2" fill="' + ['#a8442f', '#93392a', '#b34f37'][(r + i + 3) % 3] + '"/>';
    }
    var socks = [['#c8322b', '#fff'], ['#1f8a4c', '#fff'], ['#F0238D', '#fff'], ['#EEE4D3', '#c8322b']].map(function (c, i) {
      return at(76 + i * 88, 62, '<g class="fx-sway" style="animation-delay:' + i * -0.4 + 's"><path d="M-13 10H15V46Q36 48 34 62Q32 72 12 70Q-13 70-13 50Z" fill="' + c[0] + '"/><path d="M34 62Q32 72 12 70Q18 58 34 62Z" fill="' + c[1] + '"/><rect x="-18" y="2" width="38" height="14" rx="5" fill="' + c[1] + '"/></g>');
    }).join('');
    var flame = function (x, k, c, late) { return at(x, 266, '<g class="fx-flame" style="animation-delay:' + late + 's"><path d="M0 0C-34-4-28-44-8-60C-8-46 0-44 4-86C28-60 38-10 0 0Z" fill="' + c + '"/></g>', k); };
    var garland = '';
    for (i = 0; i < 21; i++) garland += '<circle cx="' + (36 + i * 18.4) + '" cy="' + (38 + (i % 2) * 5) + '" r="11" fill="' + (i % 2 ? '#1f8a4c' : '#27a05b') + '"/>';
    for (i = 0; i < 7; i++) garland += '<circle cx="' + (52 + i * 56) + '" cy="42" r="6" fill="' + ['#ffd97a', '#c8322b'][i % 2] + '"/>';
    var candle = function (x, h) { return '<rect x="' + (x - 7) + '" y="' + (28 - h) + '" width="14" height="' + h + '" fill="#EEE4D3"/>' + at(x, 28 - h, '<g class="fx-flame"><path d="M0 0C-9-4-5-14 0-24C5-14 9-4 0 0Z" fill="#ffd97a"/></g>'); };
    return rise('0 -50 440 326', 27, 20, candle(70, 34) + candle(98, 22) + candle(370, 34) + candle(342, 22) +
      '<path d="M220-34l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffd97a"/><rect x="36" y="66" width="368" height="206" fill="#5f2419"/>' + bricks + '<path d="M118 272V190Q118 140 220 140Q322 140 322 190V272Z" fill="#170d09"/><ellipse class="fx-glow" cx="220" cy="252" rx="92" ry="60" fill="#ff8a1f" opacity=".35"/>' +
      flame(180, 0.85, '#ff6a1f', 0) + flame(258, 0.9, '#ff6a1f', -0.3) + flame(220, 1.2, '#ff8a1f', -0.15) + flame(220, 0.7, '#ffd97a', -0.4) + flame(190, 0.45, '#ffd97a', -0.2) +
      '<path d="M160 262L282 252M158 252L284 264" stroke="#5e3b1f" stroke-width="15" stroke-linecap="round"/><rect x="14" y="46" width="412" height="22" rx="5" fill="#8a5a33"/><path d="M14 66H426" stroke="#5e3b1f" stroke-width="5"/>' + garland + socks + '<rect x="22" y="266" width="396" height="12" rx="3" fill="#7d7a76"/>', 70) + snow(12);
  }

  function cocoa() {
    var steam = [120, 160, 200].map(function (x, i) { return '<path class="fx-steam" style="animation-delay:' + i * -0.9 + 's" d="M' + x + ' 34q-16-18 0-34t0-34" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>'; }).join('');
    var mallow = function (x, y, tilt, late) { return '<g class="fx-plop" style="animation-delay:' + late + 's"><g transform="translate(' + x + ' ' + y + ') rotate(' + tilt + ')"><rect x="-17" y="-14" width="34" height="27" rx="8" fill="#fff"/><path d="M-17-5Q0 2 17-5" stroke="#e6dccb" stroke-width="3" fill="none"/></g></g>'; };
    return rise('0 -50 420 310', 22, 16.2, steam +
      '<path d="M250 102C330 88 330 196 242 188" fill="none" stroke="#c8322b" stroke-width="24"/>' +
      '<path d="M284 226L306 74Q314 38 340 50Q360 60 350 84" fill="none" stroke="#fff" stroke-width="19" stroke-linecap="round"/><path d="M284 226L306 74Q314 38 340 50Q360 60 350 84" fill="none" stroke="#c8322b" stroke-width="19" stroke-dasharray="13 15"/>' +
      '<path d="M62 70H258L244 226Q242 240 226 240H94Q78 240 76 226Z" fill="#c8322b"/><ellipse cx="160" cy="70" rx="98" ry="25" fill="#EEE4D3"/><ellipse cx="160" cy="72" rx="86" ry="19" fill="#5b3018"/>' +
      mallow(118, 64, -12, 1.4) + mallow(196, 66, 14, 2) + mallow(158, 56, 4, 2.6) + mallow(140, 78, 20, 3.2) + mallow(180, 80, -9, 3.8) +
      '<g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round">' + at(160, 156, '<path d="M0-38V38M-33-19L33 19M-33 19L33-19M-10-32L0-22L10-32M-10 32L0 22L10 32"/>') + '</g><path d="M72 186L78 218M248 186L242 218" stroke="#fff" stroke-width="5" opacity=".5"/>' +
      '<circle cx="366" cy="220" r="34" fill="#d79a55"/><g fill="#4a2814"><circle cx="354" cy="208" r="6"/><circle cx="376" cy="212" r="6"/><circle cx="362" cy="230" r="6"/><circle cx="382" cy="232" r="4"/></g><ellipse cx="212" cy="250" rx="204" ry="14" fill="#EEE4D3"/>', 39) + snow(12);
  }

  function snowballs() {
    var out = '';
    // Kept below the clock and countdown tiles along the top.
    [[16, 44], [66, 36], [40, 62], [84, 60], [27, 74], [55, 46], [74, 74]].forEach(function (p, i) {
      var late = 0.6 + i * 1.5;
      var size = rnd(7, 10).toFixed(1);
      var from = i % 2 ? 'r' : 'l';
      out += '<div class="fx-hit" style="left:' + p[0] + 'vw;top:' + p[1] + 'vh;width:' + size + 'vw;height:' + size + 'vw"><i class="fx-ball ' + from + '" style="animation-delay:' + late + 's"></i><div class="fx-splat" style="animation-delay:' + (late + 0.65).toFixed(2) + 's"><svg viewBox="-60 -60 120 120" style="transform:rotate(' + rnd(0, 360).toFixed(0) + 'deg)"><g fill="#fff"><path d="M0-34C14-52 26-40 24-26C44-34 52-16 36-4C54 6 44 26 26 20C28 42 8 46 0 30C-12 48-30 40-24 22C-44 26-54 8-36-2C-52-16-38-34-24-24C-26-42-10-50 0-34Z"/><circle cx="46" cy="-38" r="6"/><circle cx="-50" cy="-34" r="5"/><circle cx="50" cy="36" r="5"/><circle cx="-40" cy="44" r="7"/><circle cx="4" cy="-56" r="4"/></g><circle cx="4" cy="2" r="17" fill="#dfe9f3"/></svg></div></div>';
    });
    return out + snow(14);
  }

  // Same order as NAMES in server/festive.js. public/festive-more.js adds the rest.
  var SCENES = [function () { return snow(44); }, sleigh, fireplace, star, kings, manger, cocoa, elves, reindeer, snowballs, lights, train];

  function stop() {
    if (!layer) return;
    var old = layer;
    layer = null;
    clearTimeout(endTimer);
    clearTimeout(seenTimer); // cut short: doesn't count as played
    old.style.opacity = '0';
    setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 400);
  }
  function play(n, snap, turn) {
    stop();
    layer = document.createElement('div');
    layer.id = 'festive';
    var fn = SCENES[n % SCENES.length];
    if (fn.ms) layer.className = 'fx-long'; // the team elves stay up longer
    layer.innerHTML = fn(snap, turn);
    document.body.appendChild(layer);
    endTimer = setTimeout(stop, fn.ms || LENGTH);
  }
  // Sits an event announcement on top of a message bar along the bottom, so both show.
  function lift() {
    var bar = document.querySelector('.mb'), r = bar && bar.getBoundingClientRect(), up = r && r.height ? window.innerHeight - r.top : 0;
    layer.style.bottom = (up > 0 && up < window.innerHeight * 0.3 ? up + 4 : 0) + 'px';
  }
  // Called after every snapshot is drawn. mode: this screen's (pre, preshow or live).
  function update(f, snap, mode) {
    // Hard rule: never in Preshow, whatever the server says. Gone at once, no fade.
    if (mode === 'preshow' || (snap && snap.isPreshow)) {
      var old = layer;
      stop();
      if (old && old.parentNode) old.parentNode.removeChild(old);
      return;
    }
    // Event announcements (turn "e…") run right up to preshow, so the "1 minute to
    // preshow" warnings don't stop them; a producer message or mic change still does.
    var event = !!f && String(f.turn).charAt(0) === 'e';
    if (!f || document.querySelector(event ? '.mb:not(.idle):not(.pscue)' : '.mb:not(.idle)')) return stop();
    if (layer && f.turn !== played) stop(); // the next one's turn, or one still playing when Live starts
    if (event && layer) lift();
    if (f.turn === played || f.into > START_WITHIN) return;
    played = f.turn;
    scene = f.scene;
    play(f.scene, snap, f.turn);
    if (event) lift();
    if (onPlayed && snap && snap.date) seenTimer = setTimeout(function () { onPlayed({ date: snap.date.key, turn: f.turn, scene: f.scene }); }, 12000);
  }
  var kit = { rnd: rnd, snow: snow, cross: cross, rise: rise, at: at, leg: leg, deer: deer, gift: gift, bigStar: bigStar, elfBase: elfBase };
  return { onPlayed: function (fn) { onPlayed = fn; }, update: update, scenes: SCENES, kit: kit };
})();

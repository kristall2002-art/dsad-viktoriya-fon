/* Живой фон: рисует слой .bgx в первом экране (.hero) и в блоке «Приходите в гости» (.cta).
   Вариант задаёт body[data-bg]: "nebo" (облака, солнце, бабочки, луг с цветами) или "zvezdy" (звёзды, искорки, пятна цвета, волны).
   Без картинок, без библиотек; бабочки летают, только пока блок на экране. */
(function () {
  'use strict';
  var d = document, kind = d.body.getAttribute('data-bg');
  if (!kind) return;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var C = { violet: '#b388eb', pink: '#ffc8dd', blue: '#8ecae6', peach: '#ffd6a5', green: '#cdeac0', rose: '#ffafcc', sun: '#ffd27a' };
  var PAL = [C.violet, C.pink, C.blue, C.peach, C.rose];
  function svg(cls, vb, html, style, par) {
    var s = d.createElementNS(NS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true');
    if (par) s.setAttribute('preserveAspectRatio', par);
    s.innerHTML = html; if (style) s.setAttribute('style', style); return s;
  }
  function layer(sec) { var b = d.createElement('div'); b.className = 'bgx'; b.setAttribute('aria-hidden', 'true'); sec.insertBefore(b, sec.firstChild); return b; }
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var narrow = matchMedia('(max-width:700px)').matches;
  // точки по краям, чтобы не лезть под текст в середине
  function edgeX() { return narrow ? (Math.random() < .5 ? rnd(0, 6) : rnd(92, 98)) : (Math.random() < .5 ? rnd(2, 22) : rnd(76, 96)); }
  function bandY(big) { return narrow ? (Math.random() < .4 ? rnd(2, 9) : rnd(72, 86)) : rnd(4, big ? 80 : 82); }

  /* ---------------- НЕБО ---------------- */
  function cloud(w, t, dur, delay, op) {
    return svg('cloud', '0 0 220 110',
      '<g fill="#fff"><ellipse cx="70" cy="70" rx="58" ry="32"/><ellipse cx="118" cy="52" rx="48" ry="40"/><ellipse cx="160" cy="74" rx="46" ry="28"/><rect x="40" y="70" width="150" height="30" rx="15"/></g>' +
      '<g fill="#e7eefb" opacity=".6"><ellipse cx="120" cy="96" rx="78" ry="9"/></g>',
      '--w:' + w + 'px;--t:' + t + '%;--d:' + dur + 's;--dl:-' + delay + 's;--o:' + op);
  }
  function sun() {
    var rays = '';
    for (var i = 0; i < 12; i++) rays += '<rect x="96" y="6" width="8" height="26" rx="4" transform="rotate(' + (i * 30) + ' 100 100)"/>';
    return svg('sun', '0 0 200 200',
      '<g class="rays" fill="' + C.sun + '">' + rays + '</g>' +
      '<g class="disc"><circle cx="100" cy="100" r="56" fill="#ffd98f"/><circle cx="100" cy="100" r="56" fill="none" stroke="#ffc46b" stroke-width="5"/>' +
      '<ellipse class="eye" cx="82" cy="94" rx="5.5" ry="7" fill="#6b4a2b"/><ellipse class="eye" cx="118" cy="94" rx="5.5" ry="7" fill="#6b4a2b"/>' +
      '<circle cx="72" cy="112" r="8" fill="#ffb3a7" opacity=".7"/><circle cx="128" cy="112" r="8" fill="#ffb3a7" opacity=".7"/>' +
      '<path d="M84 116 q16 14 32 0" fill="none" stroke="#6b4a2b" stroke-width="5" stroke-linecap="round"/></g>');
  }
  function butterfly(c1, c2, size) {
    return svg('bfly', '0 0 44 34',
      '<g class="wl"><ellipse cx="13" cy="11" rx="10" ry="9" fill="' + c1 + '"/><ellipse cx="14" cy="24" rx="7" ry="6.5" fill="' + c2 + '"/><circle cx="12" cy="10" r="3" fill="#fff" opacity=".7"/></g>' +
      '<g class="wr"><ellipse cx="31" cy="11" rx="10" ry="9" fill="' + c1 + '"/><ellipse cx="30" cy="24" rx="7" ry="6.5" fill="' + c2 + '"/><circle cx="32" cy="10" r="3" fill="#fff" opacity=".7"/></g>' +
      '<rect x="20.5" y="7" width="3" height="21" rx="1.5" fill="#5b4377"/><path d="M21 7 q-3 -5 -6 -6 M23 7 q3 -5 6 -6" stroke="#5b4377" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
      '--s:' + size + 'px');
  }
  function meadow() {
    var g = '<path d="M0 46 Q120 20 250 40 T500 36 T750 42 T1000 34 V100 H0Z" fill="#cdeac0"/><path d="M0 70 Q180 50 360 66 T720 62 T1000 60 V100 H0Z" fill="#b6dfa6"/>';
    for (var i = 0; i < 16; i++) {
      var x = 30 + i * 62 + rnd(-14, 14), y = 58 + rnd(-8, 12), h = rnd(18, 30), c = PAL[i % PAL.length], r = rnd(5, 7);
      var petals = '';
      for (var k = 0; k < 5; k++) { var a = k * 72 * Math.PI / 180; petals += '<circle cx="' + (x + Math.cos(a) * r).toFixed(1) + '" cy="' + (y - h + Math.sin(a) * r).toFixed(1) + '" r="' + (r * .78).toFixed(1) + '" fill="' + c + '"/>'; }
      g += '<g class="fl" style="--d:' + rnd(2.8, 4.6).toFixed(1) + 's;--dl:-' + rnd(0, 3).toFixed(1) + 's"><path d="M' + x + ' ' + y + ' q-3 ' + (-h / 2) + ' 0 ' + (-h) + '" stroke="#7bbf6a" stroke-width="2.4" fill="none"/>' +
        petals + '<circle cx="' + x + '" cy="' + (y - h) + '" r="' + (r * .55).toFixed(1) + '" fill="#ffd27a"/></g>';
    }
    return svg('meadow', '0 0 1000 100', g, '', 'xMidYMax slice');
  }
  function flyAll(sec, flies) {
    var on = true, t0 = performance.now(), W = 0, H = 0;
    function size() { W = sec.clientWidth; H = sec.clientHeight; }
    size(); addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) requestAnimationFrame(tick); }).observe(sec);
    var last = flies.map(function () { return { x: 0 }; });
    function tick(now) {
      if (!on) return;
      var t = (now - t0) / 1000;
      flies.forEach(function (f, i) {
        var x = W * (f.cx + f.ax * Math.sin(t * f.w1 + f.p) + .05 * Math.sin(t * f.w1 * 2.7)),
            y = H * (f.cy + f.ay * Math.sin(t * f.w2 + f.p * 1.7)) + 6 * Math.sin(t * 7 + i);
        var dir = x >= last[i].x ? 1 : -1; last[i].x = x;
        f.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scaleX(' + dir + ') rotate(' + (8 * Math.sin(t * 3 + i)).toFixed(1) + 'deg)';
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  function nebo(sec, big) {
    var L = layer(sec);
    if (big) L.appendChild(sun());
    var n = big ? 5 : 3;
    for (var i = 0; i < n; i++) L.appendChild(cloud(Math.round(rnd(140, 260)), Math.round(rnd(4, big ? 52 : 60)), Math.round(rnd(55, 95)), Math.round(rnd(0, 90)), rnd(.75, .98).toFixed(2)));
    if (big) L.appendChild(meadow());
    if (reduced) return;
    var flies = [], cols = [[C.violet, C.pink], [C.blue, C.peach], [C.rose, C.violet]];
    for (var k = 0; k < (big ? 3 : 2); k++) {
      var el = butterfly(cols[k][0], cols[k][1], Math.round(rnd(28, 40))); L.appendChild(el);
      flies.push(narrow
        ? { el: el, cx: .5, cy: k === 1 ? .06 : .86, ax: .42, ay: .03, w1: rnd(.12, .2), w2: rnd(.5, .8), p: rnd(0, 6) }
        : { el: el, cx: k % 2 ? .78 : .2, cy: big ? .45 + k * .08 : .5, ax: rnd(.12, .2), ay: rnd(.18, .28), w1: rnd(.18, .3), w2: rnd(.35, .6), p: rnd(0, 6) });
    }
    flyAll(sec, flies);
  }

  /* ---------------- ЗВЁЗДОЧКИ ---------------- */
  function star(c, s, x, y, dur, delay) {
    // рисованная звезда: пять лучей, скруглённая обводка
    return svg('star', '0 0 40 40', '<path d="M20 3.5 L24.6 14.2 L36.2 15.3 L27.4 23 L30 34.4 L20 28.4 L10 34.4 L12.6 23 L3.8 15.3 L15.4 14.2 Z" fill="' + c + '" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><circle cx="16" cy="15" r="2.4" fill="#fff" opacity=".8"/>',
      '--s:' + s + 'px;--x:' + x + '%;--y:' + y + '%;--d:' + dur + 's;--dl:-' + delay + 's');
  }
  function spark(c, s, x, y, dur, delay) {
    return svg('spark', '0 0 20 20', '<path d="M10 0 Q11.5 8.5 20 10 Q11.5 11.5 10 20 Q8.5 11.5 0 10 Q8.5 8.5 10 0Z" fill="' + c + '"/>',
      '--s:' + s + 'px;--x:' + x + '%;--y:' + y + '%;--d:' + dur + 's;--dl:-' + delay + 's');
  }
  function waves() {
    function wpath(base, amp, period) {
      var p = 'M0 ' + base;
      for (var x = 0; x < 2000; x += period) p += ' q' + period / 4 + ' ' + (-amp) + ' ' + period / 2 + ' 0 t' + period / 2 + ' 0';
      return p + ' V120 H0Z';
    }
    return svg('waves', '0 0 2000 120',
      '<path class="w" style="--d:22s" d="' + wpath(46, 22, 500) + '" fill="' + C.blue + '" opacity=".35"/>' +
      '<path class="w" style="--d:15s" d="' + wpath(66, 18, 400) + '" fill="' + C.pink + '" opacity=".5"/>' +
      '<path class="w" style="--d:10s" d="' + wpath(86, 14, 250) + '" fill="' + C.violet + '" opacity=".45"/>', '', 'none');
  }
  function zvezdy(sec, big) {
    var L = layer(sec);
    [[C.violet, '-8vw', '-14vw', '18s'], [C.pink, '58vw', '-10vw', '22s'], [C.blue, '22vw', '16vh', '26s']].forEach(function (b, i) {
      var e = d.createElement('i'); e.className = 'blob';
      e.style.cssText = '--c:' + b[0] + ';--x:' + b[1] + ';--y:' + b[2] + ';--d:' + b[3] + ';--dl:-' + (i * 5) + 's;--sz:' + (big ? 52 : 40) + 'vw';
      L.appendChild(e);
    });
    var n = big ? 13 : 7;
    for (var i = 0; i < n; i++) {
      var y = bandY(big), x = (y < 12 || y > 70) ? rnd(3, 96) : edgeX();
      L.appendChild(star(PAL[i % PAL.length], Math.round(rnd(16, 38) * (narrow ? .7 : 1)), x.toFixed(1), y.toFixed(1), rnd(2.4, 4.4).toFixed(1), rnd(0, 4).toFixed(1)));
    }
    for (var k = 0; k < (big ? 12 : 6); k++) {
      var yy = bandY(big), xx = (yy < 12 || yy > 70) ? rnd(3, 96) : edgeX();
      L.appendChild(spark(k % 2 ? '#ffd27a' : '#fff', Math.round(rnd(9, 18)), xx.toFixed(1), yy.toFixed(1), rnd(1.8, 3.2).toFixed(1), rnd(0, 3).toFixed(1)));
    }
    L.appendChild(waves());
    if (big && !reduced) {
      var s = d.createElement('i'); s.className = 'shoot'; s.style.cssText = '--y:10%;--dl:1.5s'; L.appendChild(s);
      var s2 = d.createElement('i'); s2.className = 'shoot'; s2.style.cssText = '--y:26%;--dl:6s'; L.appendChild(s2);
    }
  }

  var make = kind === 'nebo' ? nebo : zvezdy;
  Array.prototype.forEach.call(d.querySelectorAll('.hero'), function (s) { make(s, true); });
  Array.prototype.forEach.call(d.querySelectorAll('.cta'), function (s) { make(s, false); });
})();

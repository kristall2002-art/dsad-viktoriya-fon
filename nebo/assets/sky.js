/* Набор живых анимаций «Неба» для сайта детсада: window.SKY.<имя>(контейнер, параметры).
   Контейнер — любой блок; ему ставится .sky-box и размеры --bw/--bh для пролётов.
   Бабочки, пчёлка и самолётик двигаются из js и только пока контейнер на экране. Без библиотек. */
(function () {
  'use strict';
  var d = document, NS = 'http://www.w3.org/2000/svg';
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var C = { violet: '#b388eb', pink: '#ffc8dd', blue: '#8ecae6', peach: '#ffd6a5', green: '#cdeac0', rose: '#ffafcc', sun: '#ffd27a', leaf: '#9fd38c' };
  var PAL = [C.violet, C.pink, C.blue, C.peach, C.rose];
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  function svg(cls, vb, html, style, par) {
    var s = d.createElementNS(NS, 'svg'); s.setAttribute('viewBox', vb); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true');
    if (par) s.setAttribute('preserveAspectRatio', par);
    s.innerHTML = html; if (style) s.setAttribute('style', style); return s;
  }
  function el(tag, cls, style) { var e = d.createElement(tag); e.className = cls; if (style) e.style.cssText = style; e.setAttribute('aria-hidden', 'true'); return e; }
  function prep(box) {
    box.classList.add('sky-box');
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    if (!box._skySized) {
      box._skySized = true;
      var set = function () { box.style.setProperty('--bw', box.clientWidth + 'px'); box.style.setProperty('--bh', box.clientHeight + 'px'); };
      set(); addEventListener('resize', set);
    }
    return box;
  }
  // один цикл кадров на контейнер; стоит, пока контейнер не виден
  function loop(box, fn) {
    if (reduced) { fn(0, 0, box.clientWidth, box.clientHeight); return; }
    var on = true, last = performance.now(), t = 0, W = box.clientWidth, H = box.clientHeight;
    addEventListener('resize', function () { W = box.clientWidth; H = box.clientHeight; });
    function tick(now) {
      if (!on) return;
      var dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      fn(dt, t, W, H); requestAnimationFrame(tick);
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } on = v;
    }).observe(box);
    requestAnimationFrame(tick);
  }
  var angDiff = function (a, b) { var x = (a - b) % (2 * Math.PI); if (x > Math.PI) x -= 2 * Math.PI; if (x < -Math.PI) x += 2 * Math.PI; return x; };

  var SKY = {};

  /* 1. бабочки: каждая сама по себе — блуждает, меняет скорость, планирует, зависает, отворачивает от краёв */
  SKY.butterflies = function (box, n, o) {
    prep(box); o = o || {};
    var cols = [[C.violet, C.pink], [C.blue, C.peach], [C.rose, C.violet], [C.peach, C.rose], [C.pink, C.blue], ['#c9b6f2', C.peach]];
    var list = [];
    for (var i = 0; i < n; i++) {
      var c = cols[i % cols.length], sz = Math.round(rnd(o.min || 24, o.max || 38));
      var e = svg('sk-bfly', '0 0 44 34',
        '<g class="wl"><ellipse cx="13" cy="11" rx="10" ry="9" fill="' + c[0] + '"/><ellipse cx="14" cy="24" rx="7" ry="6.5" fill="' + c[1] + '"/><circle cx="12" cy="10" r="3" fill="#fff" opacity=".7"/><circle cx="14" cy="24" r="2" fill="#fff" opacity=".55"/></g>' +
        '<g class="wr"><ellipse cx="31" cy="11" rx="10" ry="9" fill="' + c[0] + '"/><ellipse cx="30" cy="24" rx="7" ry="6.5" fill="' + c[1] + '"/><circle cx="32" cy="10" r="3" fill="#fff" opacity=".7"/><circle cx="30" cy="24" r="2" fill="#fff" opacity=".55"/></g>' +
        '<rect x="20.5" y="7" width="3" height="21" rx="1.5" fill="#5b4377"/><path d="M21 7 q-3 -5 -6 -6 M23 7 q3 -5 6 -6" stroke="#5b4377" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
        'width:' + sz + 'px');
      box.appendChild(e);
      list.push({ e: e, wl: e.querySelector('.wl'), wr: e.querySelector('.wr'), sz: sz, x: -1, y: -1, th: rnd(0, 6.28), om: 0,
        s: rnd(30, 60), st: rnd(30, 65), ph: rnd(0, 6), mode: 'fly', mt: rnd(1, 4), bob: rnd(0, 6) });
    }
    var zone = o.zone || [0, 0, 1, 1];   // где летать: доли ширины и высоты [x0,y0,x1,y1]
    loop(box, function (dt, t, W, H) {
      var x0 = zone[0] * W, y0 = zone[1] * H, x1 = zone[2] * W, y1 = zone[3] * H, m = 36;
      list.forEach(function (b) {
        if (b.x < 0) { b.x = rnd(x0 + m, x1 - m); b.y = rnd(y0 + m, y1 - m); }
        b.mt -= dt;
        if (b.mt <= 0) {
          var r = Math.random();
          if (b.mode === 'fly' && r < .3) { b.mode = 'glide'; b.mt = rnd(.5, 1.3); }
          else if (b.mode === 'fly' && r < .42) { b.mode = 'hover'; b.mt = rnd(.7, 1.6); }
          else { b.mode = 'fly'; b.mt = rnd(1.4, 4); b.st = rnd(28, 75); if (Math.random() < .3) b.om += rnd(-2.5, 2.5); }
        }
        var ts = b.mode === 'hover' ? 7 : b.mode === 'glide' ? b.st * .85 : b.st;
        b.s += (ts - b.s) * Math.min(1, dt * 2.2);
        b.om += (Math.random() - .5) * 7 * dt; b.om *= Math.pow(.35, dt); b.om = Math.max(-2.4, Math.min(2.4, b.om));
        if (b.x < x0 + m || b.x > x1 - m || b.y < y0 + m || b.y > y1 - m) b.om += angDiff(Math.atan2((y0 + y1) / 2 - b.y, (x0 + x1) / 2 - b.x), b.th) * 3.2 * dt;
        b.th += b.om * dt;
        b.x += Math.cos(b.th) * b.s * dt; b.y += Math.sin(b.th) * b.s * dt;
        var rate = b.mode === 'glide' ? 1.2 : b.mode === 'hover' ? 9 : 5 + b.s / 14;
        b.ph += dt * rate * 6.283;
        var w = b.mode === 'glide' ? .85 + .1 * Math.cos(b.ph) : .28 + .72 * Math.abs(Math.cos(b.ph));
        var by = Math.sin(t * 7 + b.bob) * (b.mode === 'glide' ? 1 : 3);
        b.e.style.transform = 'translate(' + (b.x - b.sz / 2).toFixed(1) + 'px,' + (b.y - b.sz / 2 + by).toFixed(1) + 'px) rotate(' + ((b.th * 180 / Math.PI) + 90).toFixed(1) + 'deg)';
        b.wl.style.transform = b.wr.style.transform = 'scaleX(' + w.toFixed(3) + ')';
      });
    });
  };

  /* 2. облака */
  SKY.clouds = function (box, n, o) {
    prep(box); o = o || {};
    for (var i = 0; i < n; i++) box.appendChild(svg('sk-cloud', '0 0 220 110',
      '<g fill="#fff"><ellipse cx="70" cy="70" rx="58" ry="32"/><ellipse cx="118" cy="52" rx="48" ry="40"/><ellipse cx="160" cy="74" rx="46" ry="28"/><rect x="40" y="70" width="150" height="30" rx="15"/></g><ellipse cx="120" cy="96" rx="78" ry="9" fill="#e7eefb" opacity=".6"/>',
      '--w:' + Math.round(rnd(o.min || 120, o.max || 240)) + 'px;--t:' + Math.round(rnd(o.top0 || 2, o.top1 || 50)) + '%;--d:' + Math.round(rnd(45, 90)) + 's;--dl:-' + Math.round(rnd(0, 90)) + 's;--o:' + rnd(.75, .98).toFixed(2)));
  };

  /* 3. солнышко */
  SKY.sun = function (box, o) {
    prep(box); o = o || {}; var rays = '';
    for (var i = 0; i < 12; i++) rays += '<rect x="96" y="6" width="8" height="26" rx="4" transform="rotate(' + (i * 30) + ' 100 100)"/>';
    var s = svg('sk-sun', '0 0 200 200', '<g class="rays" fill="' + C.sun + '">' + rays + '</g><g class="disc"><circle cx="100" cy="100" r="56" fill="#ffd98f"/><circle cx="100" cy="100" r="56" fill="none" stroke="#ffc46b" stroke-width="5"/>' +
      '<ellipse class="eye" cx="82" cy="94" rx="5.5" ry="7" fill="#6b4a2b"/><ellipse class="eye" cx="118" cy="94" rx="5.5" ry="7" fill="#6b4a2b"/><circle cx="72" cy="112" r="8" fill="#ffb3a7" opacity=".7"/><circle cx="128" cy="112" r="8" fill="#ffb3a7" opacity=".7"/>' +
      '<path d="M84 116 q16 14 32 0" fill="none" stroke="#6b4a2b" stroke-width="5" stroke-linecap="round"/></g>', o.style || '');
    box.appendChild(s); return s;
  };

  /* 4. луг с качающимися цветами */
  SKY.meadow = function (box, o) {
    prep(box); o = o || {};
    var g = '<path d="M0 46 Q120 20 250 40 T500 36 T750 42 T1000 34 V100 H0Z" fill="#cdeac0"/><path d="M0 70 Q180 50 360 66 T720 62 T1000 60 V100 H0Z" fill="#b6dfa6"/>';
    for (var i = 0; i < 16; i++) {
      var x = 30 + i * 62 + rnd(-14, 14), y = 58 + rnd(-8, 12), h = rnd(18, 30), c = PAL[i % PAL.length], r = rnd(5, 7), petals = '';
      for (var k = 0; k < 5; k++) { var a = k * 1.2566; petals += '<circle cx="' + (x + Math.cos(a) * r).toFixed(1) + '" cy="' + (y - h + Math.sin(a) * r).toFixed(1) + '" r="' + (r * .78).toFixed(1) + '" fill="' + c + '"/>'; }
      g += '<g class="sk-fl" style="--d:' + rnd(2.8, 4.6).toFixed(1) + 's;--dl:-' + rnd(0, 3).toFixed(1) + 's"><path d="M' + x + ' ' + y + ' q-3 ' + (-h / 2) + ' 0 ' + (-h) + '" stroke="#7bbf6a" stroke-width="2.4" fill="none"/>' + petals + '<circle cx="' + x + '" cy="' + (y - h) + '" r="' + (r * .55).toFixed(1) + '" fill="#ffd27a"/></g>';
    }
    box.appendChild(svg('sk-meadow', '0 0 1000 100', g, o.style || '', 'xMidYMax slice'));
  };

  /* 5. птички стайкой */
  SKY.birds = function (box, n, o) {
    prep(box); o = o || {};
    var base = rnd(0, 20);
    for (var i = 0; i < n; i++) box.appendChild(svg('sk-bird', '0 0 40 20',
      '<path class="b" d="M2 12 Q11 2 20 12 Q29 2 38 12" fill="none" stroke="#6d5a8f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
      '--t:' + Math.round((o.top || 18) + rnd(-8, 10)) + '%;--w:' + Math.round(rnd(22, 34)) + 'px;--d:' + (o.dur || 18) + 's;--dl:-' + (base + i * rnd(.5, 1.1)).toFixed(1) + 's'));
  };

  /* 6. мыльные пузыри */
  SKY.bubbles = function (box, n) {
    prep(box);
    for (var i = 0; i < n; i++) { var b = el('span', 'sk-bub', '--x:' + rnd(3, 93).toFixed(1) + '%;--s:' + Math.round(rnd(16, 46)) + 'px;--d:' + rnd(7, 13).toFixed(1) + 's;--dl:-' + rnd(0, 12).toFixed(1) + 's'); b.appendChild(d.createElement('i')); box.appendChild(b); }
  };

  /* 7. божья коровка ползёт по низу и иногда раскрывает крылышки */
  SKY.ladybug = function (box) {
    prep(box);
    box.appendChild(svg('sk-lady', '0 0 40 46',
      '<g class="body"><g stroke="#3b2a3f" stroke-width="2" stroke-linecap="round"><path d="M8 20 l-6 -3 M8 27 l-7 0 M9 34 l-6 4 M32 20 l6 -3 M32 27 l7 0 M31 34 l6 4"/></g>' +
      '<circle cx="20" cy="9" r="7" fill="#3b2a3f"/><circle cx="17" cy="7" r="1.6" fill="#fff"/><circle cx="23" cy="7" r="1.6" fill="#fff"/>' +
      '<path class="wing l" d="M20 13 C8 13 6 26 8 34 C11 42 20 44 20 44Z" fill="#ff6b6b"/><path class="wing r" style="--wo:-24deg" d="M20 13 C32 13 34 26 32 34 C29 42 20 44 20 44Z" fill="#ff6b6b"/>' +
      '<g fill="#3b2a3f"><circle cx="13" cy="22" r="2.6"/><circle cx="12" cy="32" r="2.2"/><circle cx="27" cy="22" r="2.6"/><circle cx="28" cy="32" r="2.2"/><circle cx="20" cy="17" r="2"/></g>' +
      '<path d="M20 13 V44" stroke="#3b2a3f" stroke-width="1.6"/><circle cx="15" cy="18" r="2" fill="#fff" opacity=".6"/></g>'));
  };

  /* 8. пушинки одуванчика */
  SKY.seeds = function (box, n) {
    prep(box);
    for (var i = 0; i < n; i++) {
      var rays = ''; for (var k = -3; k <= 3; k++) rays += '<path d="M12 12 l' + (k * 3.2).toFixed(1) + ' -9" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>';
      box.appendChild(svg('sk-seed', '0 0 24 34', '<g>' + rays + '<path d="M12 12 V30" stroke="#d9cfe8" stroke-width="1.2"/><ellipse cx="12" cy="31" rx="1.6" ry="2.6" fill="#b9a68f"/></g>',
        '--x:' + rnd(0, 80).toFixed(1) + '%;--s:' + Math.round(rnd(16, 26)) + 'px;--d:' + rnd(11, 18).toFixed(1) + 's;--dl:-' + rnd(0, 16).toFixed(1) + 's;--dx:' + Math.round(rnd(60, 220)) + 'px;filter:drop-shadow(0 0 1px rgba(120,100,150,.5))'));
    }
  };

  /* 9. лепестки и листики */
  SKY.leaves = function (box, n, o) {
    prep(box); o = o || {};
    var cols = o.petals ? [C.pink, C.rose, '#ffe0ec'] : [C.leaf, '#b8e0a0', C.peach];
    for (var i = 0; i < n; i++) box.appendChild(svg('sk-leaf', '0 0 20 20',
      o.petals ? '<path d="M10 1 C16 5 16 13 10 19 C4 13 4 5 10 1Z" fill="' + pick(cols) + '"/>' : '<path d="M3 17 C3 7 9 2 18 2 C18 11 13 17 3 17Z M3 17 L12 8" fill="' + pick(cols) + '" stroke="#7bbf6a" stroke-width="1"/>',
      '--x:' + rnd(0, 96).toFixed(1) + '%;--s:' + Math.round(rnd(12, 22)) + 'px;--d:' + rnd(9, 15).toFixed(1) + 's;--dl:-' + rnd(0, 14).toFixed(1) + 's'));
  };

  /* 10. воздушный змей */
  SKY.kite = function (box, o) {
    prep(box); o = o || {};
    box.appendChild(svg('sk-kite', '0 0 100 170',
      '<g class="k"><path d="M50 4 L82 46 L50 92 L18 46Z" fill="' + C.violet + '"/><path d="M50 4 L82 46 L50 46Z" fill="' + C.pink + '"/><path d="M50 46 L18 46 L50 92Z" fill="' + C.blue + '"/><path d="M50 4 V92 M18 46 H82" stroke="#fff" stroke-width="2" opacity=".8"/>' +
      '<path class="tail" d="M50 92 q-14 18 0 34 q14 18 -2 36" fill="none" stroke="#7a6a92" stroke-width="1.6"/>' +
      '<path class="bow" style="animation-delay:0s" d="M42 104 l8 4 l-8 4z M58 104 l-8 4 l8 4z" fill="' + C.peach + '"/><path class="bow" style="animation-delay:-.3s" d="M42 122 l8 4 l-8 4z M58 122 l-8 4 l8 4z" fill="' + C.rose + '"/>' +
      '<path class="bow" style="animation-delay:-.6s" d="M42 140 l8 4 l-8 4z M58 140 l-8 4 l8 4z" fill="' + C.blue + '"/><path class="bow" style="animation-delay:-.9s" d="M42 156 l8 4 l-8 4z M58 156 l-8 4 l8 4z" fill="' + C.violet + '"/></g>',
      o.style || ''));
  };

  /* 11. радуга рисуется */
  SKY.rainbow = function (box, o) {
    prep(box); o = o || {}; var p = '', cs = [C.violet, C.peach, C.pink, C.blue];
    cs.forEach(function (c, i) { var r = 140 - i * 20; p += '<path pathLength="1" d="M' + (160 - r) + ' 160 A' + r + ' ' + r + ' 0 0 1 ' + (160 + r) + ' 160" stroke="' + c + '" stroke-width="18" fill="none" stroke-linecap="round"/>'; });
    box.appendChild(svg('sk-rainbow', '0 0 320 170', p, o.style || ''));
  };

  /* 12. пчёлка летает восьмёркой */
  SKY.bee = function (box) {
    prep(box);
    var e = svg('sk-bee', '0 0 40 30', '<g class="wg" opacity=".8"><ellipse cx="15" cy="7" rx="7" ry="6" fill="#e9f6ff" stroke="#9cc9e6"/><ellipse cx="25" cy="7" rx="7" ry="6" fill="#e9f6ff" stroke="#9cc9e6"/></g>' +
      '<ellipse cx="20" cy="18" rx="13" ry="9" fill="#ffd34d"/><path d="M15 10 v16 M22 9.5 v17" stroke="#3b2a3f" stroke-width="3.4"/><circle cx="31" cy="16" r="1.8" fill="#3b2a3f"/><path d="M6 18 l-4 0" stroke="#3b2a3f" stroke-width="2" stroke-linecap="round"/>');
    box.appendChild(e); var px = 0;
    loop(box, function (dt, t, W, H) {
      var x = W * (.5 + .34 * Math.sin(t * .8)) + 10 * Math.sin(t * 5.3), y = H * (.45 + .22 * Math.sin(t * 1.6)) + 6 * Math.sin(t * 7.1);
      var dir = x >= px ? 1 : -1; px = x;
      e.style.transform = 'translate(' + (x - 15).toFixed(1) + 'px,' + (y - 11).toFixed(1) + 'px) scaleX(' + dir + ')';
    });
  };

  /* 13. бумажный самолётик с петлёй */
  SKY.plane = function (box) {
    prep(box);
    var e = svg('sk-plane', '0 0 50 30', '<path d="M2 14 L48 2 L20 18Z" fill="#fff" stroke="#9b8bb8" stroke-width="1.5" stroke-linejoin="round"/><path d="M20 18 L48 2 L26 28Z" fill="#efe6ff" stroke="#9b8bb8" stroke-width="1.5" stroke-linejoin="round"/>');
    box.appendChild(e); var T = 9, pv = null;
    loop(box, function (dt, t, W, H) {
      var u = (t % T) / T, x = -60 + u * (W + 120), y = H * .42 + Math.sin(u * Math.PI * 3) * H * .12;
      if (u > .42 && u < .58) { var v = (u - .42) / .16, R = Math.min(H * .22, 60); x -= Math.sin(v * 6.283) * R * 1.1 - v * 0; y -= (1 - Math.cos(v * 6.283)) * R; }
      var a = pv ? Math.atan2(y - pv[1], x - pv[0]) * 180 / Math.PI : 0; pv = [x, y];
      e.style.transform = 'translate(' + (x - 23).toFixed(1) + 'px,' + (y - 14).toFixed(1) + 'px) rotate(' + a.toFixed(1) + 'deg)';
    });
  };

  /* 14. снежинки (зимний вариант) */
  SKY.snow = function (box, n) {
    prep(box);
    for (var i = 0; i < n; i++) box.appendChild(svg('sk-snow', '0 0 20 20',
      '<g stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M10 1v18M2.2 5.5l15.6 9M2.2 14.5l15.6-9"/><path d="M10 4l-2-2M10 4l2-2M10 16l-2 2M10 16l2 2" stroke-width="1.3"/></g>',
      '--x:' + rnd(0, 96).toFixed(1) + '%;--s:' + Math.round(rnd(9, 20)) + 'px;--d:' + rnd(8, 14).toFixed(1) + 's;--dl:-' + rnd(0, 13).toFixed(1) + 's;filter:drop-shadow(0 0 2px rgba(120,140,190,.55))'));
  };

  /* 15. искорки-звёздочки */
  SKY.stars = function (box, n, o) {
    prep(box); o = o || {};
    for (var i = 0; i < n; i++) {
      var star = Math.random() < .55;
      box.appendChild(svg('sk-star', star ? '0 0 40 40' : '0 0 20 20',
        star ? '<path d="M20 3.5 L24.6 14.2 L36.2 15.3 L27.4 23 L30 34.4 L20 28.4 L10 34.4 L12.6 23 L3.8 15.3 L15.4 14.2 Z" fill="' + pick(PAL) + '" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>'
             : '<path d="M10 0 Q11.5 8.5 20 10 Q11.5 11.5 10 20 Q8.5 11.5 0 10 Q8.5 8.5 10 0Z" fill="' + (i % 2 ? '#ffd27a' : '#fff') + '"/>',
        '--x:' + rnd(3, 94).toFixed(1) + '%;--y:' + rnd(4, 86).toFixed(1) + '%;--s:' + Math.round(star ? rnd(14, 30) : rnd(9, 16)) + 'px;--d:' + rnd(2.2, 4.2).toFixed(1) + 's;--dl:-' + rnd(0, 4).toFixed(1) + 's'));
    }
  };

  /* 21. волна-разделитель */
  SKY.waves = function (box, o) {
    prep(box); o = o || {};
    function wp(base, amp, per) { var p = 'M0 ' + base; for (var x = 0; x < 2000; x += per) p += ' q' + per / 4 + ' ' + (-amp) + ' ' + per / 2 + ' 0 t' + per / 2 + ' 0'; return p + ' V120 H0Z'; }
    box.appendChild(svg('sk-waves', '0 0 2000 120',
      '<path class="w" style="--d:22s" d="' + wp(50, 20, 500) + '" fill="' + C.green + '" opacity=".8"/><path class="w" style="--d:15s" d="' + wp(70, 16, 400) + '" fill="#b6dfa6" opacity=".85"/><path class="w" style="--d:10s" d="' + wp(88, 12, 250) + '" fill="' + (o.fill || '#fbf7ff') + '"/>',
      o.style || '', 'none'));
  };

  /* 24. фигурки по краям */
  SKY.shapes = function (box, n, o) {
    prep(box); o = o || {};
    var forms = ['<circle cx="10" cy="10" r="8"/>', '<path d="M10 2 L18 17 H2Z" stroke-linejoin="round"/>', '<rect x="3" y="3" width="14" height="14" rx="4"/>',
      '<path d="M10 2 l2.4 5.6 6 .5 -4.6 4 1.4 6 -5.2-3.2 -5.2 3.2 1.4-6 -4.6-4 6-.5z"/>', '<path d="M3 13 q3.5 -8 7 0 q3.5 8 7 0" fill="none" stroke-width="3" stroke-linecap="round"/>'];
    for (var i = 0; i < n; i++) {
      var c = pick(PAL), f = forms[i % forms.length], left = o.edges === false ? rnd(2, 95) : (Math.random() < .5 ? rnd(0.5, 7) : rnd(93, 98.5));
      box.appendChild(svg('sk-shape', '0 0 20 20', f.replace('/>', ' fill="' + (f.indexOf('fill="none"') > 0 ? 'none' : c) + '" stroke="' + c + '"/>'),
        '--x:' + left.toFixed(1) + '%;--y:' + rnd(2, 96).toFixed(1) + '%;--s:' + Math.round(rnd(12, 24)) + 'px;--d:' + rnd(7, 12).toFixed(1) + 's;--dl:-' + rnd(0, 10).toFixed(1) + 's'));
    }
  };

  window.SKY = SKY;
})();

/* Живой фон «Небо»: слой .bgx в первом экране (.hero) и в блоке «Приходите в гости» (.cta) — облака, солнце, бабочки, луг с цветами.
   Без картинок и библиотек. На телефоне фигур меньше; вне экрана и при «уменьшить движение» всё стоит. */
(function () {
  'use strict';
  var d = document;
  if (d.body.getAttribute('data-bg') !== 'nebo' || !window.matchMedia) return;
  var mq = matchMedia('(prefers-reduced-motion:reduce)'), narrow = matchMedia('(max-width:700px)').matches;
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
  // слой стоит, пока его не видно; при «уменьшить движение» — неподвижная картинка
  function loop(box, fn) {
    var on = false, vis = true, last = 0, t = 0, W = 0, H = 0;
    function size() { W = box.clientWidth; H = box.clientHeight; }
    function tick(now) {
      if (!vis || mq.matches) { on = false; return; }
      var dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      fn(dt, t, W, H); requestAnimationFrame(tick);
    }
    function start() { if (on || !vis || mq.matches) return; on = true; last = performance.now(); requestAnimationFrame(tick); }
    size(); addEventListener('resize', size); fn(0, 0, W, H);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      vis = es[es.length - 1].isIntersecting; box.classList.toggle('off', !vis); start();
    }).observe(box);
    if (mq.addEventListener) mq.addEventListener('change', start);
    start();
  }
  var angDiff = function (a, b) { var x = (a - b) % (2 * Math.PI); if (x > Math.PI) x -= 2 * Math.PI; if (x < -Math.PI) x += 2 * Math.PI; return x; };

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
  function meadow() {
    var g = '<path d="M0 46 Q120 20 250 40 T500 36 T750 42 T1000 34 V100 H0Z" fill="#cdeac0"/><path d="M0 70 Q180 50 360 66 T720 62 T1000 60 V100 H0Z" fill="#b6dfa6"/>';
    for (var i = narrow ? 2 : 0; i < (narrow ? 14 : 16); i++) {
      var x = 30 + i * 62 + rnd(-14, 14), y = 58 + rnd(-8, 12), h = rnd(18, 30), c = PAL[i % PAL.length], r = rnd(5, 7);
      var petals = '';
      for (var k = 0; k < 5; k++) { var a = k * 72 * Math.PI / 180; petals += '<circle cx="' + (x + Math.cos(a) * r).toFixed(1) + '" cy="' + (y - h + Math.sin(a) * r).toFixed(1) + '" r="' + (r * .78).toFixed(1) + '" fill="' + c + '"/>'; }
      g += '<g class="fl" style="--d:' + rnd(2.8, 4.6).toFixed(1) + 's;--dl:-' + rnd(0, 3).toFixed(1) + 's"><path d="M' + x + ' ' + y + ' q-3 ' + (-h / 2) + ' 0 ' + (-h) + '" stroke="#7bbf6a" stroke-width="2.4" fill="none"/>' +
        petals + '<circle cx="' + x + '" cy="' + (y - h) + '" r="' + (r * .55).toFixed(1) + '" fill="#ffd27a"/></g>';
    }
    return svg('meadow', '0 0 1000 100', g, '', 'xMidYMax slice');
  }
  /* 1. бабочки: каждая сама по себе — блуждает, меняет скорость, планирует, зависает, отворачивает от краёв */
  function butterflies(box, n, o) {
    o = o || {};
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
  }

  function nebo(sec, big) {
    var L = layer(sec);
    if (big) L.appendChild(sun());
    var n = big ? (narrow ? 3 : 5) : (narrow ? 2 : 3);
    for (var i = 0; i < n; i++) L.appendChild(cloud(Math.round(narrow ? rnd(100, 170) : rnd(140, 260)), Math.round(rnd(4, big ? 52 : 60)), Math.round(rnd(55, 95)), Math.round(rnd(0, 90)), rnd(.75, .98).toFixed(2)));
    if (big) L.appendChild(meadow());
    butterflies(L, big ? (narrow ? 3 : 5) : (narrow ? 2 : 3), narrow ? { min: 22, max: 30 } : {});
  }
  Array.prototype.forEach.call(d.querySelectorAll('.hero'), function (s) { nebo(s, true); });
  Array.prototype.forEach.call(d.querySelectorAll('.cta'), function (s) { nebo(s, false); });
})();

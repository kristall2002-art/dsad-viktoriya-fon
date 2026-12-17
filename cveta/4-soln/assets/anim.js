/* Анимации сайта детсада: появление блоков, пятно света на карточках, буквы названия,
   живые иллюстрации. Приёмы — с сайтов автошкол, только под обычную прокрутку (IntersectionObserver).
   Без библиотек и внешних запросов. */
(function () {
  'use strict';
  var d = document, h = d.documentElement;
  h.classList.add('js');
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };

  /* ---------- 1. появление блоков ---------- */
  var RV = 'main .sec:not(.px-stage) .eyebrow, main .sec:not(.px-stage) h1, main .sec:not(.px-stage) h2, main .sec:not(.px-stage) .lead,' +
           'main .sec:not(.px-stage) p.muted, .card, .svlink, .aimg, .acc, .ctaw .btns, .info li, .mapwrap, .svnav, .day li, .alt .btn';
  var els = $$(RV).filter(function (el) { return !el.closest('.rv') || el.classList.contains('card'); });
  var groups = new Map();
  els.forEach(function (el) {
    if (el.closest('.card') && el !== el.closest('.card') && !el.matches('.info li')) return;   // внутри карточки — вместе с карточкой
    var p = el.parentElement, n = groups.get(p) || 0; groups.set(p, n + 1);
    el.classList.add('rv'); el.style.setProperty('--i', Math.min(n, 7));
  });
  if (reduced || !('IntersectionObserver' in window)) {
    $$('.rv').forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.rv').forEach(function (el) { io.observe(el); });
  }

  /* ---------- 2. карточки: пятно света за курсором и касание ---------- */
  $$('.card, .svlink, .acc').forEach(function (el) { el.classList.add('glow'); });
  $$('.svlink, .acc, .pbox').forEach(function (el) { el.style.setProperty('--tap', '1.025'); el.style.setProperty('--hov', '1.02'); });
  function place(el, cx, cy) {
    var r = el.getBoundingClientRect(); if (!r.width) return;
    el.style.setProperty('--x', ((cx - r.left) / r.width * 100).toFixed(1) + '%');
    el.style.setProperty('--y', ((cy - r.top) / r.height * 100).toFixed(1) + '%');
  }
  var hot = null, raf = 0, ev = null;
  d.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return; ev = e;
    if (!raf) raf = requestAnimationFrame(function () {
      raf = 0; var el = ev.target.closest ? ev.target.closest('.glow') : null;
      if (hot && hot !== el) hot.classList.remove('lit');
      if (el) { el.classList.add('lit'); place(el, ev.clientX, ev.clientY); }
      hot = el;
    });
  }, { passive: true });
  d.addEventListener('pointerout', function (e) { if (!e.relatedTarget && hot) { hot.classList.remove('lit'); hot = null; } });
  d.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    var el = e.target.closest ? e.target.closest('.glow') : null; if (!el) return;
    place(el, e.clientX, e.clientY);
    el.classList.remove('tap'); void el.offsetWidth; el.classList.add('tap');
    clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('tap'); }, 700);
  }, { passive: true });
  var first = d.querySelector('.btns .btn:not(.ghost)'); if (first) first.classList.add('breathe');

  /* ---------- 3. буквы названия влетают по одной ---------- */
  $$('.hw').forEach(function (word) {
    var text = (word.textContent || '').trim();
    var can = Element.prototype.animate && window.CSS && CSS.supports && CSS.supports('translate', '1px 1px') && CSS.supports('rotate', '1deg');
    if (!text || reduced || !can) { word.classList.add('in'); return; }
    var mobile = matchMedia('(max-width:768px)').matches, rnd = function (a, b) { return a + Math.random() * (b - a); };
    var longest = Math.max.apply(null, text.split(/\s+/).map(function (w) { return w.length; }));
    if (longest > 13) { word.classList.add('in'); return; }   // очень длинное слово должно переноситься — без полёта букв
    var html0 = word.innerHTML;
    var go = function () {
      word.setAttribute('aria-label', text); word.textContent = '';
      var chars = [];
      text.split(/\s+/).forEach(function (w, k) {               // слова не рвутся посередине
        if (k) word.appendChild(d.createTextNode(' '));
        var wd = d.createElement('span'); wd.className = 'wd'; wd.setAttribute('aria-hidden', 'true'); word.appendChild(wd);
        Array.prototype.forEach.call(w, function (c) { var s = d.createElement('span'); s.className = 'ch'; s.textContent = c; wd.appendChild(s); chars.push(s); });
      });
      word.classList.add('in');
      var sx = mobile ? 140 : 240, sy = mobile ? 100 : 150, base = +(word.getAttribute('data-delay') || 250), step = Math.min(90, 1100 / chars.length);
      chars.forEach(function (el, i) {
        var delay = base + i * step;
        el.animate([
          { translate: rnd(-sx, sx) + 'px ' + rnd(-sy, sy) + 'px', rotate: rnd(-70, 70) + 'deg', opacity: 0 },
          { translate: '0px 0px', rotate: '0deg', opacity: 1 }
        ], { duration: 1000, delay: delay, easing: 'cubic-bezier(.19,1,.22,1)', fill: 'backwards' });
        el.animate([{ scale: 2.4 }, { scale: 1 }], { duration: 820, delay: delay, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' });
      });
      setTimeout(function () { word.innerHTML = html0; word.removeAttribute('aria-label'); }, base + chars.length * step + 1100);   // дальше — обычный текст
    };
    var fr = (d.fonts && d.fonts.ready) ? d.fonts.ready : Promise.resolve();
    Promise.race([fr, new Promise(function (r) { setTimeout(r, 1200); })]).then(function () { requestAnimationFrame(go); });
  });

  /* ---------- 5. живые иллюстрации: помечаем части SVG ---------- */
  $$('.sec:not(.px-stage) .ill svg').forEach(function (svg) {
    var clouds = 0, trees = 0, wins = 0;
    Array.prototype.forEach.call(svg.children, function (g) {
      if (g.tagName !== 'g') return;
      var kids = g.children, f = g.getAttribute('fill') || '';
      if (f === '#fff' && kids.length && kids[0].tagName === 'ellipse') { g.classList.add('a-cloud'); if (clouds++) g.classList.add('b'); return; }
      if (kids.length > 6 && kids[0].tagName === 'circle' && kids[1].tagName === 'rect') { g.classList.add('a-sun'); return; }
      if (kids.length === 4 && kids[0].tagName === 'rect' && kids[1].tagName === 'circle') { g.classList.add('a-tree'); if (trees++) g.classList.add('b'); return; }
      if (kids.length > 3 && kids[0].tagName === 'rect' && g.querySelector('ellipse[transform]')) { g.classList.add('a-flower'); return; }
      $$('rect[fill="#fff7d6"]', g).forEach(function (w) { w.classList.add('a-win'); if (wins++ % 2) w.classList.add('b'); });
    });
  });

})();

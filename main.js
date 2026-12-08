/* ustreal: общий скрипт. Часы, меню, появление блоков, копирование ника, загрузчик и 3D-фигура на главной. */
(function () {
  'use strict';
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* Время по Питеру (МСК) */
  var fmt = null;
  try { fmt = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit', hour12: false }); } catch (e) {}
  function tick() {
    var t = fmt ? fmt.format(new Date()) : '--:--';
    var els = document.querySelectorAll('[data-clock]');
    for (var i = 0; i < els.length; i++) els[i].textContent = t;
  }
  tick(); setInterval(tick, 15000);

  /* Меню на телефоне */
  var mb = document.getElementById('menuBtn'), nav = document.getElementById('nav');
  if (mb && nav) {
    mb.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      mb.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
  }

  /* Блоки вылетают снизу при прокрутке. Без JS всё видно сразу. */
  var AUTO = '.hero > div > *, .page-head > *, .band > .mono, .band > h2, .band > p, .band > .more, .about .txt > *, .stat, .facts > div, .points li, .case-grid > div, .case-shot, .pn a, .contact > *, footer .wrap > *';
  [].forEach.call(document.querySelectorAll(AUTO), function (el) { el.classList.add('rv'); });
  var rv = document.querySelectorAll('.rv');
  [].forEach.call(rv, function (el) {
    var k = 0, s = el.previousElementSibling;
    while (s) { if (s.classList.contains('rv')) k++; s = s.previousElementSibling; }
    el.style.transitionDelay = Math.min(k * 0.09, 0.45) + 's';
  });
  function showRv(el) {
    el.classList.add('in');
    setTimeout(function () { el.classList.remove('rv', 'in'); el.style.transitionDelay = ''; }, 1500);
  }
  if (rv.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      [].forEach.call(rv, function (el) { el.classList.add('in'); });
    } else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { showRv(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      [].forEach.call(rv, function (el) { io.observe(el); });
    }
  }

  /* Копирование ника */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-copy]') : null;
    if (!btn) return;
    var txt = btn.getAttribute('data-copy'), old = btn.textContent;
    function done() { btn.textContent = 'Скопировано'; setTimeout(function () { btn.textContent = old; }, 1800); }
    function fallback() {
      try {
        var t = document.createElement('textarea'); t.value = txt; t.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); done();
      } catch (err) {}
    }
    try { navigator.clipboard.writeText(txt).then(done, fallback); } catch (err) { fallback(); }
  });

  /* ---------- Фон: неоновый многогранник, крутится и плывёт при прокрутке ---------- */
  (function bgGem() {
    var cv = document.createElement('canvas');
    cv.className = 'bg-gem'; cv.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(cv, document.body.firstChild);
    var ctx = cv.getContext ? cv.getContext('2d') : null;
    if (!ctx) { cv.remove(); return; }
    var small = window.innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) < 4;
    var dpr = Math.min(window.devicePixelRatio || 1, small ? 1 : 1.5), w = 0, h = 0, p = (1 + Math.sqrt(5)) / 2, i, j;
    var IV = [[-1,p,0],[1,p,0],[-1,-p,0],[1,-p,0],[0,-1,p],[0,1,p],[0,-1,-p],[0,1,-p],[p,0,-1],[p,0,1],[-p,0,-1],[-p,0,1]], IE = [];
    var OV = [[1.3,0,0],[-1.3,0,0],[0,1.3,0],[0,-1.3,0],[0,0,1.3],[0,0,-1.3]], OE = [];
    for (i = 0; i < 12; i++) for (j = i + 1; j < 12; j++) if (Math.abs(Math.hypot(IV[i][0]-IV[j][0], IV[i][1]-IV[j][1], IV[i][2]-IV[j][2]) - 2) < 1e-6) IE.push([i, j]);
    for (i = 0; i < 6; i++) for (j = i + 1; j < 6; j++) if (OV[i][0]+OV[j][0] !== 0 || OV[i][1]+OV[j][1] !== 0 || OV[i][2]+OV[j][2] !== 0) OE.push([i, j]);
    function fit(force) {
      var nw = window.innerWidth, nh = window.innerHeight;
      if (!force && nw === w && Math.abs(nh - h) < 150) return;
      w = nw; h = nh; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    function rot(v, ax, ay, az) {
      var x = v[0], y = v[1], z = v[2], c, s, t;
      c = Math.cos(ay); s = Math.sin(ay); t = x * c + z * s; z = -x * s + z * c; x = t;
      c = Math.cos(ax); s = Math.sin(ax); t = y * c - z * s; z = y * s + z * c; y = t;
      c = Math.cos(az); s = Math.sin(az); t = x * c - y * s; y = x * s + y * c; x = t;
      return [x, y, z];
    }
    function pj(v, cx, cy, s) { var k = 6 / (6 - v[2]); return { x: cx + v[0] * k * s, y: cy + v[1] * k * s, z: v[2] }; }
    function ln(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    function neon(x1, y1, x2, y2, a, lw, col) {
      ctx.strokeStyle = col;
      if (!small) { ctx.lineWidth = lw * 5; ctx.globalAlpha = a * 0.14; ln(x1, y1, x2, y2); }
      ctx.lineWidth = lw; ctx.globalAlpha = a * 0.8; ln(x1, y1, x2, y2);
    }
    function wire(V, E, ax, ay, az, cx, cy, s, col, lw, dots) {
      var P = V.map(function (v) { return pj(rot(v, ax, ay, az), cx, cy, s); });
      E.forEach(function (e) { var a = P[e[0]], b = P[e[1]]; neon(a.x, a.y, b.x, b.y, 0.3 + 0.7 * ((a.z + b.z) / 2 + 2.2) / 4.4, lw, col); });
      if (dots) P.forEach(function (q) { ctx.fillStyle = '#ffd9d6'; ctx.globalAlpha = 0.3 + 0.5 * (q.z + 2) / 4; ctx.beginPath(); ctx.arc(q.x, q.y, 2, 0, 6.2832); ctx.fill(); });
    }
    function ring(r, ax, ay, az, cx, cy, s, col) {
      var pts = [], n = 56, k, a;
      for (k = 0; k <= n; k++) { a = k / n * 6.2832; pts.push(pj(rot([Math.cos(a) * r, 0, Math.sin(a) * r], ax, ay, az), cx, cy, s)); }
      for (k = 1; k <= n; k++) neon(pts[k-1].x, pts[k-1].y, pts[k].x, pts[k].y, 0.2 + 0.8 * ((pts[k].z + r) / (2 * r)), 1.2, col);
    }
    function frame(t, s) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, w, h);
      var ax = 0.45 + s * 0.0012 + t * 0.00011, ay = s * 0.0017 + t * 0.00018, az = 0.2 + Math.sin(s * 0.0008) * 0.3;
      var cx = w * 0.5 + Math.cos(s * 0.0009) * w * 0.16, cy = h * 0.48 + Math.sin(s * 0.0011) * h * 0.12;
      var sc = Math.min(w, h) * (small ? 0.16 : 0.14) * (1 + 0.1 * Math.sin(s * 0.0007));
      var gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.55);
      gr.addColorStop(0, 'rgba(150,0,16,.26)'); gr.addColorStop(1, 'rgba(5,0,0,0)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      ring(2.75, ax * 0.6 + 1.1, ay * 0.5, az, cx, cy, sc, '#ff3b3b');
      ring(2.75, -ay * 0.4, ax * 0.8, 0.8, cx, cy, sc, '#ff6a4d');
      wire(IV, IE, ax, ay, az, cx, cy, sc, '#ff2a3a', 1.3, true);
      wire(OV, OE, -ax * 1.3, -ay * 1.6, 0.4, cx, cy, sc, '#ff7a5c', 1, false);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    fit(true);
    var cur = window.scrollY || 0, tgt = cur, last = 0;
    window.addEventListener('resize', function () { fit(false); if (reduce) frame(0, cur); });
    if (reduce) { frame(0, cur); return; }
    window.addEventListener('scroll', function () { tgt = window.scrollY; }, { passive: true });
    (function loop(t) {
      requestAnimationFrame(loop);
      if (document.hidden || (small && t - last < 33)) return;
      var ld = document.querySelector('.loader');
      if (ld && !ld.hidden && !ld.classList.contains('done')) return;
      last = t; cur += (tgt - cur) * 0.09; frame(t, cur);
    })(0);
  })();

  /* Liquid glass: блик за курсором и преломление (десктопный Chromium) */
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    var el = e.target.closest ? e.target.closest('.card,.wcard,.pn a,.btn,.steps li') : null;
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
  (function refract() {
    var ua = navigator.userAgent, rt = false;
    try { rt = matchMedia('(prefers-reduced-transparency: reduce)').matches; } catch (e) {}
    if (!/Chrome\//.test(ua) || /Mobi|Android|Firefox/.test(ua) || reduce || rt) return;
    document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lgd" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="22" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
    document.documentElement.classList.add('lg-refract');
  })();

  /* Каждая работа на всю страницу: счётчик и стрелки */
  [].forEach.call(document.querySelectorAll('.wgrid'), function (g) {
    var cs = [].slice.call(g.querySelectorAll('.wcard')), n = cs.length;
    if (n < 2) return;
    g.classList.add('wfull');
    var nav = document.createElement('div'); nav.className = 'wnav'; nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', 'Переключение работ');
    nav.innerHTML = '<button class="btn" type="button" aria-label="Предыдущая работа">\u2190</button><span class="mono" aria-live="polite"><b>01</b> / ' + ('0' + n).slice(-2) + '</span><button class="btn" type="button" aria-label="Следующая работа">\u2192</button>';
    document.body.appendChild(nav);
    var bs = nav.querySelectorAll('button'), ct = nav.querySelector('b'), cur = 0, ratio = cs.map(function () { return 0; });
    function jump(i) { i = Math.max(0, Math.min(n - 1, i)); cs[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
    bs[0].addEventListener('click', function () { jump(cur - 1); });
    bs[1].addEventListener('click', function () { jump(cur + 1); });
    bs[0].disabled = true;
    if (!('IntersectionObserver' in window)) return;
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { ratio[cs.indexOf(e.target)] = e.isIntersecting ? e.intersectionRatio : 0; });
      var m = 0, k = 0; ratio.forEach(function (r, i) { if (r > m) { m = r; k = i; } });
      nav.classList.toggle('show', m > 0.3);
      if (m > 0.3) { cur = k; ct.textContent = ('0' + (k + 1)).slice(-2); }
      bs[0].disabled = cur === 0; bs[1].disabled = cur === n - 1;
    }, { threshold: [0, 0.15, 0.3, 0.5, 0.7, 1] });
    cs.forEach(function (c) { io2.observe(c); });
  });

  function goThanks() {
    if (document.getElementById('pg-spasibo')) location.hash = 'spasibo'; else location.href = 'spasibo.html';
  }
  var PRIV = 'https://telegra.ph/Politika-konfidencialnosti-12-07-89', TERMS = 'https://telegra.ph/Polzovatelskoe-soglashenie-12-07-64', CONS = 'consent.html';
  /* Форма заявки: уходит на /api/lead (функция Vercel) и приходит в Telegram */
  [].forEach.call(document.querySelectorAll('[data-lead]'), function (h) {
    h.innerHTML = '<form class="lead-form">' +
      '<div class="lf-row"><label><span class="mono">Имя</span><input name="name" autocomplete="name" required maxlength="80"></label>' +
      '<label><span class="mono">Telegram или телефон</span><input name="contact" autocomplete="off" required maxlength="80" placeholder="@ник или +7"></label></div>' +
      '<label><span class="mono">Что нужно</span><select name="kind"><option>Лендинг</option><option>Сайт с заявками</option><option>Сайт с 3D</option><option>Пока не знаю</option></select></label>' +
      '<label><span class="mono">Коротко о проекте</span><textarea name="message" rows="4" maxlength="1000" placeholder="Чем занимается бизнес, что должен уметь сайт"></textarea></label>' +
      '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<label class="lf-consent"><input type="checkbox" name="consent" required><span>Я согласен с <a href="' + PRIV + '" target="_blank" rel="noopener">Политикой конфиденциальности</a> и <a href="' + TERMS + '" target="_blank" rel="noopener">Пользовательским соглашением</a> и даю <a href="' + CONS + '" target="_blank" rel="noopener">согласие на обработку персональных данных</a>.</span></label>' +
      '<button class="btn primary" type="submit">Отправить заявку</button>' +
      '<p class="lf-note mono">Вопросы и поддержка: <a href="https://t.me/ustreal" target="_blank" rel="noopener">@ustreal</a></p>' +
      '<p class="lf-msg" role="status" aria-live="polite"></p></form>';
    h.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, el = f.elements, msg = f.querySelector('.lf-msg'), btn = f.querySelector('button');
      var d = { name: el.name.value.trim(), contact: el.contact.value.trim(), kind: el.kind.value, message: el.message.value.trim(), website: el.website.value, consent: el.consent.checked };
      msg.className = 'lf-msg';
      if (document.documentElement.hasAttribute('data-demo')) { goThanks(); return; }
      btn.disabled = true; btn.textContent = 'Отправляю…';
      fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (r.ok && j.ok) { f.reset(); goThanks(); } else { throw 0; } }); })
        .catch(function () { msg.innerHTML = 'Не получилось отправить. Напишите напрямую: <a href="https://t.me/ustreal" target="_blank" rel="noopener">@ustreal</a>'; msg.classList.add('err'); })
        .then(function () { btn.disabled = false; btn.textContent = 'Отправить заявку'; });
    });
  });

  /* Калькулятор стоимости */
  [].forEach.call(document.querySelectorAll('[data-calc]'), function (h) {
    var T = [['Лендинг', 15000, 3, 'одна страница, форма заявки'], ['Сайт с заявками', 30000, 5, 'несколько страниц, запись, корзина или бронь'], ['Сайт с 3D', 50000, 7, 'всё из предыдущего и 3D-сцены']];
    var O = [['Ещё 3 страницы', 2000, 1], ['Оплата онлайн', 3000, 1], ['Telegram-бот для заявок', 4000, 2], ['Панель управления', 5000, 2], ['Запись, корзина или бронь', 5500, 2, [0]], ['3D-сцены и модели', 6000, 2, [0, 1]]];
    var money = function (n) { return n.toLocaleString('ru-RU') + ' ₽'; };
    h.innerHTML = '<div class="calc-h mono">1. Формат</div><div class="calc-types">' +
      T.map(function (t, i) { return '<label class="copt"><span><b>' + t[0] + '</b><small>' + t[3] + '</small></span><input type="radio" name="ct' + Math.random().toString(36).slice(2, 7) + '" value="' + i + '"' + (i === 1 ? ' checked' : '') + '></label>'; }).join('') +
      '</div><div class="calc-h mono">2. Что добавить</div><div class="calc-opts">' +
      O.map(function (o, i) { return '<label class="copt"><span><b>' + o[0] + '</b></span><small>+' + money(o[1]) + '</small><input type="checkbox" value="' + i + '"></label>'; }).join('') +
      '</div><div class="calc-out"><span class="mono">Примерно</span><div class="calc-sum"></div><div class="calc-days"></div>' +
      '<p class="lf-note mono">Ориентир, не оферта. Точную цену и срок назову после разговора.</p>' +
      '<button class="btn primary" type="button">Обсудить этот расчёт</button></div>';
    var radios = h.querySelectorAll('.calc-types input'), boxes = h.querySelectorAll('.calc-opts input'), sum = h.querySelector('.calc-sum'), days = h.querySelector('.calc-days');
    var rname = radios[0].name; [].forEach.call(radios, function (r) { r.name = rname; });
    var state = {};
    function calc() {
      var t = +h.querySelector('.calc-types input:checked').value, p = T[t][1], d = T[t][2], list = [];
      [].forEach.call(boxes, function (b, i) {
        var o = O[i], ok = !o[3] || o[3].indexOf(t) > -1;
        b.disabled = !ok; if (!ok) b.checked = false;
        if (b.checked) { p += o[1]; d += o[2]; list.push(o[0]); }
      });
      var ds = d + '–' + (d + 2) + ' дней';
      sum.textContent = 'от ' + money(p); days.textContent = 'Срок: ' + ds;
      state = { t: T[t][0], list: list, text: 'от ' + money(p) + ', ' + ds };
    }
    h.addEventListener('change', calc); calc();
    h.querySelector('.calc-out .btn').addEventListener('click', function () {
      var f = (h.closest('.pg') || document).querySelector('[data-lead] form'); if (!f) return;
      f.elements.kind.value = state.t;
      f.elements.message.value = 'Расчёт с сайта: ' + state.t + (state.list.length ? ' + ' + state.list.join(', ') : '') + '. Примерно ' + state.text + '. ';
      f.parentNode.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      try { f.elements.message.focus({ preventScroll: true }); } catch (e) {}
    });
  });

  /* ---------- Только на главной ---------- */
  var isHome = document.body.getAttribute('data-page') === 'home';

  /* 3D-многогранник в первом экране */
  var gemCanvas = document.getElementById('gem');
  if (gemCanvas && gemCanvas.getContext) {
    var gctx = gemCanvas.getContext('2d'), g = (1 + Math.sqrt(5)) / 2;
    var V = [[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]], E = [];
    for (var i = 0; i < 12; i++) for (var j = i + 1; j < 12; j++) {
      var d = Math.hypot(V[i][0]-V[j][0], V[i][1]-V[j][1], V[i][2]-V[j][2]);
      if (Math.abs(d - 2) < 1e-6) E.push([i, j]);
    }
    var gsize = 0, gdpr = Math.min(window.devicePixelRatio || 1, 2);
    var accent = (getComputedStyle(document.documentElement).getPropertyValue('--accent') || '#ff3b3b').trim();
    var gfit = function () {
      gsize = gemCanvas.clientWidth || 300;
      gemCanvas.width = gsize * gdpr; gemCanvas.height = gsize * gdpr;
      gctx.setTransform(gdpr, 0, 0, gdpr, 0, 0);
    };
    var gdraw = function (t) {
      gctx.clearRect(0, 0, gsize, gsize);
      var ay = t * 0.00022, ax = 0.55 + Math.sin(t * 0.00013) * 0.25;
      var cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      var P = V.map(function (v) {
        var x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy, y = v[1];
        var y2 = y * cx - z * sx, z2 = y * sx + z * cx, k = 6 / (6 - z2), s = gsize * 0.17;
        return { x: gsize / 2 + x * k * s, y: gsize / 2 + y2 * k * s, z: z2 };
      });
      gctx.lineWidth = 1; gctx.strokeStyle = accent; gctx.fillStyle = accent;
      E.forEach(function (e) {
        var p = P[e[0]], q = P[e[1]], depth = (p.z + q.z) / 2;
        gctx.globalAlpha = 0.18 + 0.6 * (depth + 2) / 4;
        gctx.beginPath(); gctx.moveTo(p.x, p.y); gctx.lineTo(q.x, q.y); gctx.stroke();
      });
      P.forEach(function (p) {
        gctx.globalAlpha = 0.35 + 0.65 * (p.z + 2) / 4;
        gctx.beginPath(); gctx.arc(p.x, p.y, 2.2, 0, 6.2832); gctx.fill();
      });
      gctx.globalAlpha = 1;
    };
    gfit(); gdraw(2600);
    window.addEventListener('resize', function () { gfit(); gdraw(2600); });
    if (!reduce) (function loop(t) { gdraw(t); requestAnimationFrame(loop); })(0);
  }

  /* Неоновый загрузочный экран: один раз за визит, только на главной */
  if (isHome && !reduce) {
    var seen = false;
    try { seen = sessionStorage.getItem('ustreal-loaded') === '1'; } catch (e) {}
    if (!seen) runLoader();
  }

  function runLoader() {
    var loader = document.createElement('div');
    loader.className = 'loader';
    loader.setAttribute('role', 'status');
    loader.setAttribute('aria-label', 'Загрузка');
    loader.innerHTML =
      '<canvas></canvas><div class="ld-center">' +
      '<div class="ld-name">ustreal</div>' +
      '<div class="ld-num"><b>0</b><span>%</span></div>' +
      '<div class="ld-bar"><i></i></div>' +
      '<div class="ld-label mono">Загрузка</div></div>';
    document.body.appendChild(loader);
    var lc = loader.querySelector('canvas'), num = loader.querySelector('.ld-num b'), bar = loader.querySelector('.ld-bar i');
    var lctx = lc.getContext ? lc.getContext('2d') : null;
    function finish() {
      try { sessionStorage.setItem('ustreal-loaded', '1'); } catch (e) {}
      loader.classList.add('done');
      setTimeout(function () { loader.hidden = true; }, 750);
    }
    if (!lctx) { finish(); return; }

    var lw = 0, lh = 0, ldpr = Math.min(window.devicePixelRatio || 1, 2), phi = (1 + Math.sqrt(5)) / 2, qa, qb;
    var IV = [[-1,phi,0],[1,phi,0],[-1,-phi,0],[1,-phi,0],[0,-1,phi],[0,1,phi],[0,-1,-phi],[0,1,-phi],[phi,0,-1],[phi,0,1],[-phi,0,-1],[-phi,0,1]], IE = [];
    var OV = [[1.3,0,0],[-1.3,0,0],[0,1.3,0],[0,-1.3,0],[0,0,1.3],[0,0,-1.3]], OE = [];
    for (qa = 0; qa < 12; qa++) for (qb = qa + 1; qb < 12; qb++) {
      var dd = Math.hypot(IV[qa][0]-IV[qb][0], IV[qa][1]-IV[qb][1], IV[qa][2]-IV[qb][2]);
      if (Math.abs(dd - 2) < 1e-6) IE.push([qa, qb]);
    }
    for (qa = 0; qa < 6; qa++) for (qb = qa + 1; qb < 6; qb++) {
      if (OV[qa][0] + OV[qb][0] !== 0 || OV[qa][1] + OV[qb][1] !== 0 || OV[qa][2] + OV[qb][2] !== 0) OE.push([qa, qb]);
    }
    function lfit() {
      lw = lc.clientWidth || window.innerWidth; lh = lc.clientHeight || window.innerHeight;
      lc.width = lw * ldpr; lc.height = lh * ldpr;
    }
    function rot(v, ax, ay, az) {
      var x = v[0], y = v[1], z = v[2], c, s, t;
      c = Math.cos(ay); s = Math.sin(ay); t = x * c + z * s; z = -x * s + z * c; x = t;
      c = Math.cos(ax); s = Math.sin(ax); t = y * c - z * s; z = y * s + z * c; y = t;
      c = Math.cos(az); s = Math.sin(az); t = x * c - y * s; y = x * s + y * c; x = t;
      return [x, y, z];
    }
    function pj(v, cx, cy, s) { var k = 6 / (6 - v[2]); return { x: cx + v[0] * k * s, y: cy + v[1] * k * s, z: v[2] }; }
    function line(x1, y1, x2, y2) { lctx.beginPath(); lctx.moveTo(x1, y1); lctx.lineTo(x2, y2); lctx.stroke(); }
    function neon(x1, y1, x2, y2, a, w, col) {
      lctx.strokeStyle = col;
      lctx.lineWidth = w * 5; lctx.globalAlpha = a * 0.16; line(x1, y1, x2, y2);
      lctx.lineWidth = w; lctx.globalAlpha = a; line(x1, y1, x2, y2);
    }
    function wire(V, E, ax, ay, az, cx, cy, s, col, w, dots) {
      var P = V.map(function (v) { return pj(rot(v, ax, ay, az), cx, cy, s); });
      E.forEach(function (e) {
        var p = P[e[0]], q = P[e[1]];
        neon(p.x, p.y, q.x, q.y, 0.3 + 0.7 * ((p.z + q.z) / 2 + 2.2) / 4.4, w, col);
      });
      if (dots) P.forEach(function (p) {
        lctx.fillStyle = '#ffd9d6'; lctx.globalAlpha = 0.35 + 0.65 * (p.z + 2) / 4;
        lctx.beginPath(); lctx.arc(p.x, p.y, 2, 0, 6.2832); lctx.fill();
      });
    }
    function ring(r, ax, ay, az, cx, cy, s, col) {
      var pts = [], n = 56, k, a;
      for (k = 0; k <= n; k++) { a = k / n * 6.2832; pts.push(pj(rot([Math.cos(a) * r, 0, Math.sin(a) * r], ax, ay, az), cx, cy, s)); }
      for (k = 1; k <= n; k++) {
        var alpha = 0.2 + 0.8 * ((pts[k].z + r) / (2 * r));
        neon(pts[k-1].x, pts[k-1].y, pts[k].x, pts[k].y, alpha, 1.2, col);
      }
    }
    function lframe(t, prog) {
      lctx.setTransform(ldpr, 0, 0, ldpr, 0, 0);
      lctx.globalCompositeOperation = 'source-over'; lctx.globalAlpha = 1;
      lctx.clearRect(0, 0, lw, lh);
      var cx = lw / 2, hy = lh * 0.64, cyy = lh * 0.34;
      var gr = lctx.createRadialGradient(cx, cyy, 0, cx, cyy, Math.max(lw, lh) * 0.6);
      gr.addColorStop(0, 'rgba(150,0,16,.4)'); gr.addColorStop(1, 'rgba(5,0,0,0)');
      lctx.fillStyle = gr; lctx.fillRect(0, 0, lw, lh);
      lctx.globalCompositeOperation = 'lighter';
      var k, j, sp = lw * 0.11, off = (t * 0.00035) % 1;
      for (k = -14; k <= 14; k++) neon(cx + k * sp * 0.09, hy, cx + k * sp, lh, (1 - Math.abs(k) / 16) * 0.55, 1, '#ff1f2d');
      for (j = 0; j < 9; j++) { var z = (j + off) / 9, y = hy + (lh - hy) * Math.pow(z, 2.4); neon(0, y, lw, y, 0.1 + 0.5 * z, 1, '#ff1f2d'); }
      neon(0, hy, lw, hy, 0.75, 1.2, '#ff3b3b');
      var ax = t * 0.0005 + 0.5, ay = t * 0.0009, sc = Math.min(lw, lh * 0.7) * 0.13 * (0.9 + 0.1 * prog);
      ring(2.75, ax * 0.6 + 1.1, ay * 0.5, 0, cx, cyy, sc, '#ff3b3b');
      ring(2.75, -ay * 0.4, ax * 0.8, 0.8, cx, cyy, sc, '#ff6a4d');
      wire(IV, IE, ax, ay, 0, cx, cyy, sc, '#ff2a3a', 1.3, true);
      wire(OV, OE, -ax * 1.3, -ay * 1.6, 0.4, cx, cyy, sc, '#ff7a5c', 1, false);
      lctx.globalAlpha = 1; lctx.globalCompositeOperation = 'source-over';
    }
    lfit(); window.addEventListener('resize', lfit);
    var start = performance.now(), dur = 2400;
    (function step(now) {
      var e = Math.min(1, (now - start) / dur);
      var p = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
      num.textContent = Math.round(p * 100);
      bar.style.transform = 'scaleX(' + p + ')';
      lframe(now, p);
      if (e < 1) requestAnimationFrame(step); else finish();
    })(start);
  }
})();

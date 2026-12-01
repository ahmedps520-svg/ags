/* ==========================================================
   AGS — interactions (no dependencies)
   ========================================================== */
(function () {
  'use strict';

  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var isRTL = function () { return root.dir === 'rtl'; };
  var vh = innerHeight, vw = innerWidth;
  var rand = Math.random;

  /* ---------- 1. LANGUAGE ---------- */
  var TITLES = {
    ar: 'شركة AGS للمقاولات | القوى العاملة والمقاولات وتقنية المعلومات والاتصالات والإعاشة — جدة',
    en: 'AGS Contracting Company | Workforce, Contracting, IT, Telecom & Catering — Jeddah'
  };
  var DESC = {
    ar: $('meta[name="description"]').getAttribute('content'),
    en: 'AGS Group, Jeddah: workforce services, contracting, IT, telecom, catering, overseas recruitment, garden works, electrical & HVAC, equipment rental and social media marketing. Al Bisma Tower 1, Prince Majid Road.'
  };
  var textNodes = $$('[data-en]');
  textNodes.forEach(function (el) { if (!el.hasAttribute('data-ar')) el.setAttribute('data-ar', el.innerHTML); });
  var attrNodes = [];
  $$('*').forEach(function (el) {
    for (var i = 0; i < el.attributes.length; i++) {
      var n = el.attributes[i].name;
      if (n.indexOf('data-en-') === 0) {
        var attr = n.slice(8);
        attrNodes.push([el, attr]);
        if (!el.hasAttribute('data-ar-' + attr)) el.setAttribute('data-ar-' + attr, el.getAttribute(attr) || '');
      }
    }
  });
  var langHooks = [];
  function applyLang(lang, persist) {
    var ar = lang === 'ar';
    root.lang = ar ? 'ar' : 'en';
    root.dir = ar ? 'rtl' : 'ltr';
    textNodes.forEach(function (el) { el.innerHTML = el.getAttribute(ar ? 'data-ar' : 'data-en'); });
    attrNodes.forEach(function (p) { p[0].setAttribute(p[1], p[0].getAttribute((ar ? 'data-ar-' : 'data-en-') + p[1])); });
    doc.title = TITLES[lang];
    $('meta[name="description"]').setAttribute('content', DESC[lang]);
    if (persist) { try { localStorage.setItem('ags-lang', lang); } catch (e) {} }
    langHooks.forEach(function (f) { f(); });
  }
  $('#langBtn').addEventListener('click', function () { applyLang(root.lang === 'ar' ? 'en' : 'ar', true); });

  /* ---------- 2. WORD SPLITTING (by word only — Arabic letters must stay joined) ---------- */
  function wrapWords(el, cls, masked) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/), frag = doc.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(p)); return; }
            var w = doc.createElement('span'); w.className = cls;
            if (masked) { var s = doc.createElement('span'); s.textContent = p; s.style.setProperty('--i', i); w.appendChild(s); }
            else { w.textContent = p; }
            i++; frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') { walk(n); }
      });
    })(el);
    return i;
  }
  var splits = $$('.split');
  function splitAll() { splits.forEach(function (el) { wrapWords(el, 'w', true); }); }
  splitAll();
  langHooks.push(splitAll);

  /* ---------- 3. TILE REVEAL GRIDS ---------- */
  $$('.tile-reveal').forEach(function (fig) {
    var cols = 7, rows = 8, g = doc.createElement('div');
    g.className = 'tr-grid';
    g.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)';
    g.style.gridTemplateRows = 'repeat(' + rows + ',1fr)';
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var t = doc.createElement('i');
      // diagonal sweep from the bottom-start corner with jitter — reads like the logo's trail
      var d = ((rows - r) / rows) * 0.45 + (c / cols) * 0.35 + rand() * 0.28;
      t.style.setProperty('--d', d.toFixed(3) + 's');
      g.appendChild(t);
    }
    fig.appendChild(g);
  });

  /* ---------- 4. REVEAL ON SCROLL ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
      if (e.target.hasAttribute('data-count')) countUp(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.01 });
  var heroItems = $$('.hero .rv, .hero .split');
  function observeAll() {
    $$('.rv, .split, .tile-reveal, [data-count]').forEach(function (el) {
      if (heroItems.indexOf(el) === -1) io.observe(el);
    });
  }

  /* ---------- 5. COUNTERS ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (reduced || !target) { el.textContent = target; return; }
    var t0 = performance.now(), dur = 1400;
    el.textContent = '0';
    (function step(now) {
      var p = Math.min((now - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- 6. VEIL + HERO ENTRANCE ---------- */
  var veil = $('#veil'), hero = $('.hero');
  var seen = false;
  try { seen = sessionStorage.getItem('ags-veil') === '1'; } catch (e) {}
  function startHero() {
    hero.classList.add('is-ready');
    heroItems.forEach(function (el) { el.classList.add('in'); });
    observeAll();
  }
  if (!veil || reduced || seen) {
    if (veil) veil.remove();
    startHero();
  } else {
    requestAnimationFrame(function () { veil.classList.add('on'); });
    var lifted = false;
    var lift = function () {
      if (lifted) return; lifted = true;
      try { sessionStorage.setItem('ags-veil', '1'); } catch (e) {}
      veil.classList.add('gone');
      setTimeout(startHero, 280);
      setTimeout(function () { veil.remove(); }, 1200);
    };
    var minShow = new Promise(function (r) { setTimeout(r, 1250); });
    var loaded = new Promise(function (r) { if (doc.readyState === 'complete') r(); else addEventListener('load', r); });
    Promise.all([minShow, loaded]).then(lift);
    setTimeout(lift, 3200); // failsafe on slow networks
  }

  /* ---------- 7. NAV ---------- */
  var nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
  var lastY = scrollY, menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    root.classList.toggle('lock', open);
    $$('a', menu).forEach(function (a) { a.tabIndex = open ? 0 : -1; });
    if (open) { nav.classList.remove('is-hidden'); setTimeout(function () { var f = $('a', menu); if (f) f.focus(); }, 300); }
  }
  burger.addEventListener('click', function () { setMenu(!menuOpen); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); } });

  var sections = $$('main section[id]');
  var navAnchors = $$('.nav__links a');
  function navOnScroll(y) {
    nav.classList.toggle('is-solid', y > 40);
    if (!menuOpen) nav.classList.toggle('is-hidden', y > lastY && y > vh * 0.9);
    lastY = y;
    var cur = '';
    sections.forEach(function (s) { if (s.getBoundingClientRect().top < vh * 0.4) cur = s.id; });
    navAnchors.forEach(function (a) { a.classList.toggle('is-cur', a.getAttribute('href') === '#' + cur); });
  }

  /* ---------- 8. HERO TILE FIELD (canvas) ---------- */
  var cv = $('#tiles'), ctx = cv && cv.getContext('2d');
  var tiles = [], cw = 0, ch = 0, dpr = 1, ptr = { x: -9999, y: -9999 }, heroVisible = true, scrollNow = 0;
  function makeTiles() {
    if (!ctx) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    cw = hero.clientWidth; ch = hero.clientHeight;
    cv.width = cw * dpr; cv.height = ch * dpr;
    var count = Math.round(Math.min(90, Math.max(26, (cw * ch) / 19000)));
    tiles = [];
    for (var i = 0; i < count; i++) {
      var z = Math.pow(rand(), 1.6);                   // depth 0..1, mostly far
      tiles.push({
        x: rand() * cw, y: rand() * ch, z: z,
        s: 4 + z * 30 + (rand() < 0.08 ? 22 : 0),      // a few big ones, like the logo
        v: 0.06 + z * 0.42,
        a: 0.1 + z * 0.62,
        o: 0, oy: 0, glow: rand() < 0.22
      });
    }
    drawTiles(true);
  }
  function drawTiles(force) {
    if (!ctx || (!heroVisible && !force)) return;
    var dir = isRTL() ? -1 : 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i];
      if (!reduced) {
        t.x += t.v * dir;
        if (t.x > cw + 40) t.x = -40; else if (t.x < -40) t.x = cw + 40;
      }
      var py = t.y - (reduced ? 0 : scrollNow) * (0.12 + t.z * 0.55);
      py = ((py % (ch + 80)) + ch + 80) % (ch + 80) - 40;
      // pointer: nearby tiles brighten and drift away
      var dx = t.x - ptr.x, dy = py - ptr.y, d2 = dx * dx + dy * dy, R = 170;
      var push = 0;
      if (d2 < R * R) { var d = Math.sqrt(d2) || 1; push = (1 - d / R); t.o += ((dx / d) * push * 26 - t.o) * 0.12; t.oy += ((dy / d) * push * 26 - t.oy) * 0.12; }
      else { t.o *= 0.94; t.oy *= 0.94; }
      var a = Math.min(1, t.a + push * 0.6);
      ctx.fillStyle = t.glow ? 'rgba(79,169,232,' + a + ')' : 'rgba(30,130,199,' + a + ')';
      ctx.save();
      ctx.translate(t.x + t.o, py + t.oy);
      ctx.transform(1, 0, -0.07 * dir, 1, 0, 0);         // the logo's tiles lean slightly
      ctx.fillRect(-t.s / 2, -t.s / 2, t.s, t.s);
      ctx.restore();
    }
  }
  if (ctx) {
    makeTiles();
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; }).observe(hero);
    if (finePointer) {
      hero.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; });
      hero.addEventListener('pointerleave', function () { ptr.x = ptr.y = -9999; });
    }
    if (!reduced) {
      (function loop() { if (!doc.hidden) drawTiles(); requestAnimationFrame(loop); })();
    }
    langHooks.push(function () { drawTiles(true); });
  }

  /* ---------- 9. PARALLAX ---------- */
  var pars = $$('[data-par]').map(function (el) { return { el: el, k: parseFloat(el.getAttribute('data-par')), fade: el.hasAttribute('data-fade') }; });
  function parallax() {
    if (reduced) return;
    pars.forEach(function (p) {
      var r = p.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var off;
      if (p.el.closest('.hero')) {
        off = scrollNow * p.k;
        if (p.fade) p.el.style.opacity = Math.max(0, 1 - scrollNow / (vh * 0.75)).toFixed(3);
      } else {
        off = ((r.top + r.height / 2) - vh / 2) * p.k;
      }
      p.el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
    });
  }

  /* ---------- 10. SERVICES: stage + sheet ---------- */
  var list = $('#svcList'), rows = $$('.svc__row', list);
  var stage = $('#stage'), stageImg = $('#stageImg'), stageTiles = $('#stageTiles'), stageNo = $('#stageNo'), stagePts = $('#stagePts');
  var active = -1, shown = -1, swapping = false;
  var desktop = function () { return matchMedia('(min-width: 1024px)').matches; };
  (function buildStageTiles() {
    for (var i = 0; i < 72; i++) { var t = doc.createElement('i'); t.style.setProperty('--d', (rand() * 0.2).toFixed(3) + 's'); stageTiles.appendChild(t); }
  })();
  function fillStage(i) {
    var row = rows[i];
    stageNo.textContent = String(i + 1).padStart(2, '0');
    stagePts.innerHTML = '';
    $$('.svc__pts li', row).forEach(function (li, k) {
      var n = doc.createElement('li'); n.innerHTML = li.innerHTML; n.style.setProperty('--k', k); stagePts.appendChild(n);
    });
  }
  function setActive(i, instant) {
    if (i < 0 || i === active) return;
    active = i;
    rows.forEach(function (r, k) { r.classList.toggle('is-active', k === i); });
    if (desktop()) showStage(instant);
  }
  // tiles cover the frame, the image swaps underneath, tiles dissolve; catches up if the user moved on meanwhile
  function showStage(instant) {
    if (shown === active) return;
    var i = active, src = rows[i].getAttribute('data-img');
    if (instant || reduced || shown < 0) { stageImg.src = src; fillStage(i); shown = i; return; }
    if (swapping) return;
    swapping = true;
    stageTiles.classList.add('cover');
    var img = new Image(); img.src = src;
    setTimeout(function () {
      var done = function () {
        img.onload = img.onerror = null;
        stageImg.src = src; fillStage(i); shown = i;
        requestAnimationFrame(function () {
          stageTiles.classList.remove('cover');
          setTimeout(function () { swapping = false; if (shown !== active) showStage(); }, 320);
        });
      };
      if (img.complete) done(); else img.onload = img.onerror = done;
    }, 300);
  }
  rows.forEach(function (row, i) {
    var btn = $('.svc__btn', row);
    if (finePointer) btn.addEventListener('mouseenter', function () { setActive(i); });
    btn.addEventListener('focus', function () { setActive(i); });
  });
  stage.addEventListener('click', function () { if (active > -1) openSvc(rows[active].getAttribute('data-svc')); });
  setActive(0, true);
  function svcOnScroll() {
    if (!desktop() || finePointer && list.matches(':hover')) return;
    var best = -1, bestD = Infinity, c = vh * 0.45;
    rows.forEach(function (r, i) {
      var b = r.getBoundingClientRect(); var d = Math.abs(b.top + b.height / 2 - c);
      if (d < bestD) { bestD = d; best = i; }
    });
    var lb = list.getBoundingClientRect();
    if (lb.top < vh * 0.6 && lb.bottom > vh * 0.3) setActive(best);
  }
  // warm the stage images once the page is idle
  addEventListener('load', function () {
    if (!desktop()) return;
    setTimeout(function () { rows.forEach(function (r) { var im = new Image(); im.src = r.getAttribute('data-img'); }); }, 1500);
  });
  langHooks.push(function () { if (active > -1 && desktop()) fillStage(active); });

  // sheet (native <dialog>: focus trap + Esc for free)
  var sheet = $('#sheet'), sheetBody = $('#sheetBody'), arts = $$('.sv', sheet);
  var slugs = arts.map(function (a) { return a.getAttribute('data-svc'); });
  var cur = -1, closing = false, lastFocus = null;
  function showArticle(i) {
    cur = (i + arts.length) % arts.length;
    arts.forEach(function (a, k) { a.hidden = k !== cur; a.classList.remove('enter'); });
    var a = arts[cur];
    void a.offsetWidth; a.classList.add('enter');
    sheet.setAttribute('aria-labelledby', 'svt-' + slugs[cur]);
    $('#svPos').textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(arts.length).padStart(2, '0');
    sheet.scrollTop = 0;
  }
  function openSvc(slug, fromHistory) {
    var i = slugs.indexOf(slug); if (i < 0) return;
    showArticle(i);
    if (!sheet.open) {
      lastFocus = doc.activeElement;
      sheet.showModal();
      root.classList.add('lock');
      requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('is-open'); }); });
      $('#sheetClose').focus({ preventScroll: true });
    }
    if (!fromHistory) {
      if (history.state && history.state.svc) history.replaceState({ svc: slug }, '', '#svc-' + slug);
      else history.pushState({ svc: slug }, '', '#svc-' + slug);
    }
  }
  function closeSvc(fromHistory) {
    if (!sheet.open || closing) return;
    closing = true;
    sheet.classList.remove('is-open');
    var finish = function () {
      sheet.close(); closing = false; root.classList.remove('lock');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    if (reduced) finish(); else setTimeout(finish, 700);
    if (!fromHistory) {
      if (history.state && history.state.svc) { ignorePop = true; history.back(); }
      else history.replaceState(null, '', location.pathname + location.search);
    }
  }
  var ignorePop = false;
  addEventListener('popstate', function (e) {
    if (ignorePop) { ignorePop = false; return; }
    if (e.state && e.state.svc) openSvc(e.state.svc, true); else closeSvc(true);
  });
  sheet.addEventListener('cancel', function (e) { e.preventDefault(); closeSvc(); });
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSvc(); });  // backdrop
  $('#sheetClose').addEventListener('click', function () { closeSvc(); });
  $('#svPrev').addEventListener('click', function () { showArticle(cur - 1); history.replaceState({ svc: slugs[cur] }, '', '#svc-' + slugs[cur]); });
  $('#svNext').addEventListener('click', function () { showArticle(cur + 1); history.replaceState({ svc: slugs[cur] }, '', '#svc-' + slugs[cur]); });
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openSvc(b.getAttribute('data-open')); }); });
  // "Request this service" → close sheet, preselect in form, go to contact
  var svcSelect = $('#svcSelect');
  $$('[data-pick]', sheet).forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      svcSelect.value = a.getAttribute('data-pick');
      closeSvc();
      setTimeout(function () { $('#contact').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }, reduced ? 0 : 450);
      setTimeout(function () { var f = $('#form input[name="name"]'); if (f) f.focus({ preventScroll: true }); }, 1300);
    });
  });
  var m = /^#svc-([a-z]+)$/.exec(location.hash);
  if (m) { history.replaceState(null, '', location.pathname + location.search); setTimeout(function () { openSvc(m[1]); }, 400); }

  /* ---------- 11. COMMITMENTS — pinned horizontal scroll ---------- */
  var commit = $('#commitment'), track = $('#commitTrack'), bar = $('#commitBar');
  var pinOn = false, pinDist = 0;
  function layoutPin() {
    pinOn = !reduced && matchMedia('(min-width: 900px)').matches;
    if (!pinOn) { commit.style.height = ''; track.style.transform = ''; return; }
    pinDist = Math.max(0, track.scrollWidth - track.parentNode.clientWidth);
    commit.style.height = (vh + pinDist) + 'px';
  }
  function pinOnScroll() {
    if (!pinOn) return;
    var r = commit.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, -r.top / (r.height - vh || 1)));
    track.style.transform = 'translate3d(' + (p * pinDist * (isRTL() ? 1 : -1)).toFixed(1) + 'px,0,0)';
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }
  langHooks.push(function () { layoutPin(); pinOnScroll(); });

  /* ---------- 12. FOUNDERS QUOTE — words light up with scroll ---------- */
  var quote = $('#quote'), qWords = [];
  function splitQuote() { wrapWords(quote, 'qw', false); qWords = $$('.qw', quote); }
  splitQuote();
  langHooks.push(function () { splitQuote(); quoteOnScroll(); });
  function quoteOnScroll() {
    if (reduced) { qWords.forEach(function (w) { w.classList.add('lit'); }); return; }
    var r = quote.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    var n = Math.round(p * qWords.length);
    for (var i = 0; i < qWords.length; i++) qWords[i].classList.toggle('lit', i < n);
  }

  /* ---------- 13. TILT (group cards) + MAGNETIC BUTTONS ---------- */
  if (finePointer && !reduced) {
    $$('.co').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 7).toFixed(2) + 'deg) translateZ(0)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
    $$('.mag').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- 14. CONTACT FORM → email draft ---------- */
  var form = $('#form'), note = $('#formNote');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    $$('input, select, textarea', form).forEach(function (f) {
      var bad = !f.checkValidity(); f.closest('.fld').classList.toggle('bad', bad);
      if (bad && ok) { f.focus(); ok = false; }
    });
    if (!ok) {
      note.textContent = root.lang === 'ar' ? 'يُرجى تعبئة الحقول المطلوبة: الاسم والبريد والخدمة والرسالة.' : 'Please fill in the required fields: name, email, service and message.';
      return;
    }
    var d = new FormData(form), sel = svcSelect.options[svcSelect.selectedIndex].text;
    var subject = 'AGS — ' + sel + ' — ' + d.get('name');
    var body = [
      (root.lang === 'ar' ? 'الاسم: ' : 'Name: ') + d.get('name'),
      (root.lang === 'ar' ? 'البريد: ' : 'Email: ') + d.get('email'),
      (root.lang === 'ar' ? 'الجوال: ' : 'Phone: ') + (d.get('phone') || '—'),
      (root.lang === 'ar' ? 'الخدمة: ' : 'Service: ') + sel,
      '', d.get('msg')
    ].join('\n');
    location.href = 'mailto:Info@agssaudi.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    note.textContent = root.lang === 'ar' ? 'فُتح تطبيق البريد برسالتك. إن لم يُفتح، راسلنا مباشرة على info@agssaudi.com' : 'Your email app should now be open with the message. If not, write to info@agssaudi.com';
  });
  $$('input, select, textarea', form).forEach(function (f) { f.addEventListener('input', function () { f.closest('.fld').classList.remove('bad'); }); });

  /* ---------- 15. MAP (load when near) ---------- */
  var mapFrame = $('.map iframe');
  new IntersectionObserver(function (e, o) {
    if (e[0].isIntersecting) { mapFrame.src = mapFrame.getAttribute('data-src'); o.disconnect(); }
  }, { rootMargin: '600px 0px' }).observe(mapFrame);

  /* ---------- 16. DOCK + YEAR ---------- */
  var dock = $('#dock'), contact = $('#contact');
  function dockOnScroll() {
    var cr = contact.getBoundingClientRect();
    dock.classList.toggle('is-on', scrollNow > vh * 0.8 && !(cr.top < vh && cr.bottom > 0));
  }
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- SCROLL / RESIZE LOOP ---------- */
  var ticking = false;
  function frame() {
    ticking = false;
    scrollNow = scrollY;
    navOnScroll(scrollNow);
    parallax();
    svcOnScroll();
    pinOnScroll();
    quoteOnScroll();
    dockOnScroll();
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  var rz;
  addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(function () {
      if (innerWidth === vw && Math.abs(innerHeight - vh) < 120) { vh = innerHeight; return; } // mobile URL-bar jitter
      vw = innerWidth; vh = innerHeight;
      makeTiles(); layoutPin();
      if (desktop() && active > -1) { shown = -1; showStage(true); }
      frame();
    }, 150);
  });
  langHooks.push(frame);

  /* ---------- BOOT ---------- */
  if (root.lang === 'en') applyLang('en', false);
  layoutPin();
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { layoutPin(); frame(); });
  addEventListener('load', function () { layoutPin(); frame(); });
  frame();
})();

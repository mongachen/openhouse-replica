/* Open House · shell wiring: house tabs, dock, language, time of day, booklet */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var HOUSES = window.HOUSES, cur = null, curIdx = 0;
  var lang = (localStorage.getItem('oh-lang')) || ((navigator.language || 'en').indexOf('zh') === 0 ? 'zh' : 'en');
  if (lang !== 'zh' && lang !== 'en') lang = 'en';

  function t(key) { return window.I18N[lang][key] != null ? window.I18N[lang][key] : window.I18N.en[key]; }
  function L(o, f) { return (lang === 'zh' && o.zh && o.zh[f] != null) ? o.zh[f] : o[f]; }

  Plate.init({
    gl: $('gl'), svg: $('leaders'), labels: $('labels'), hots: $('hots'),
    card: $('card'), mCut: $('mCut'), mArch: $('mArch'), zPct: $('zPct'),
    avoid: document.querySelectorAll('.titlebox, .rightcol, .dock')
  });

  /* ---------- static chrome ---------- */
  function renderChrome() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.dataset.t); });
    document.querySelectorAll('#langseg button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false'); });
    document.title = lang === 'zh' ? 'Open House — 五栋小屋的立体书' : 'Open House — Five More Houses';
  }

  /* ---------- house tabs ---------- */
  HOUSES.forEach(function (d, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'nav-' + d.id; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { select(i, true); });
    $('housenav').appendChild(b);
    var dot = document.createElement('i');
    dot.id = 'dot-' + d.id;
    $('bookDots').appendChild(dot);
  });
  function renderTabs() {
    HOUSES.forEach(function (d) {
      var b = $('nav-' + d.id);
      b.innerHTML = '<b>' + d.no + '</b>' + L(d, 'nav');
      b.setAttribute('aria-pressed', d === cur ? 'true' : 'false');
      $('dot-' + d.id).className = d === cur ? 'on' : '';
    });
    var act = $('nav-' + cur.id), rail = $('housenav');
    rail.scrollLeft = Math.max(0, act.offsetLeft - (rail.clientWidth - act.offsetWidth) / 2);
  }

  /* ---------- per-house rendering ---------- */
  function renderText() {
    $('hNo').textContent = t('no').replace('{n}', cur.no);
    $('hTitle').textContent = L(cur, 'title');
    $('hPlace').textContent = L(cur, 'place');
    $('hIntro').textContent = L(cur, 'intro');
    document.documentElement.style.setProperty('--accent', cur.cover || cur.colors[0].css);
    renderTabs();
    var prev = HOUSES[(curIdx + HOUSES.length - 1) % HOUSES.length], next = HOUSES[(curIdx + 1) % HOUSES.length];
    $('prevHouse').textContent = '‹ ' + prev.no + ' · ' + L(prev, 'title');
    $('nextHouse').textContent = next.no + ' · ' + L(next, 'title') + ' ›';
    var pp = HOUSES[curIdx - 1], pn = HOUSES[curIdx + 1];
    $('pagePrev').style.visibility = pp ? 'visible' : 'hidden';
    $('pageNext').style.visibility = pn ? 'visible' : 'hidden';
    if (pp) $('pagePrev').querySelector('.nm').textContent = pp.no + ' · ' + L(pp, 'title');
    if (pn) $('pageNext').querySelector('.nm').textContent = pn.no + ' · ' + L(pn, 'title');
  }
  function renderLabels() {
    var inst = Plate.inst;
    (inst.arch || []).forEach(function (a) {
      if (!a._el) return;
      a._el.querySelector('b').textContent = L(a, 'label');
      a._el.querySelector('span').textContent = L(a, 'sub');
      a._w = 0;
    });
  }
  function renderChips() {
    var inst = Plate.inst, wrap = $('dailyBtns');
    wrap.innerHTML = '';
    (inst.toggles || []).forEach(function (tg) {
      var b = document.createElement('button');
      b.type = 'button'; b.id = 'chip-' + tg.id;
      b.setAttribute('aria-pressed', inst.state[tg.id] ? 'true' : 'false');
      b.textContent = L(tg, inst.state[tg.id] ? 'offLabel' : 'label');
      b.addEventListener('click', function () { Plate.toggle(tg.id); });
      wrap.appendChild(b);
      if (tg._el) {
        var tip = document.createElement('span');
        tip.className = 'tip'; tip.textContent = L(tg, 'label');
        tg._el.appendChild(tip);
      }
    });
  }
  function renderSwatches() {
    var wrap = $('swatches'); wrap.innerHTML = '';
    cur.colors.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.title = L(c, 'name'); b.style.background = c.css;
      b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      b.setAttribute('aria-label', L(c, 'name'));
      b.addEventListener('click', function () {
        wrap.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        (Plate.inst.facadeMats || []).forEach(function (m) { m.color.setHex(c.val); });
      });
      wrap.appendChild(b);
    });
  }

  function select(i, pushHash) {
    curIdx = (i + HOUSES.length) % HOUSES.length;
    cur = HOUSES[curIdx];
    cur.locale = lang;
    $('mCut').setAttribute('aria-pressed', 'false');
    $('mArch').setAttribute('aria-pressed', 'false');
    Plate.load(cur);
    renderText(); renderChips(); renderSwatches(); renderLabels();
    if (pushHash) { try { history.replaceState(null, '', '#' + cur.id); } catch (e) {} }
  }

  /* ---------- engine callbacks ---------- */
  Plate.onToggle = function (id, on, tg) {
    var b = $('chip-' + id);
    if (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = L(tg, on ? 'offLabel' : 'label'); }
    if (tg._el) { var tip = tg._el.querySelector('.tip'); if (tip) tip.textContent = L(tg, on ? 'offLabel' : 'label'); }
    if (Plate.book.active) Plate.refreshBookPages();
  };
  Plate.onCard = function (tg, show) {
    if (!show) return;
    $('cardTitle').textContent = L(tg, 'cardT');
    $('cardText').textContent = L(tg, 'cardText');
  };
  Plate.onMode = function () { renderLabels(); };

  /* ---------- language ---------- */
  function setLang(l) {
    lang = l; try { localStorage.setItem('oh-lang', l); } catch (e) {}
    renderChrome();
    if (cur) { cur.locale = lang; renderText(); renderChips(); renderLabels(); renderSwatches(); if (Plate.book.active) Plate.refreshBookPages(); }
  }
  document.querySelectorAll('#langseg button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.lang); });
  });

  /* ---------- time of day ---------- */
  document.querySelectorAll('#timeseg button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('#timeseg button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      Plate.setTime(b.dataset.time);
    });
  });

  /* ---------- modes / views ---------- */
  $('mCut').addEventListener('click', function () { Plate.setMode('cut'); });
  $('mArch').addEventListener('click', function () { Plate.setMode('arch'); });
  $('cardClose').addEventListener('click', function () { Plate.hideCard(); });
  $('vFront').addEventListener('click', function () { Plate.frontView(); syncTurn(); });
  $('vTop').addEventListener('click', function () { Plate.setView(0.62, 1.36, 1); syncTurn(); });
  $('vTurn').addEventListener('click', function () {
    var on = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', on ? 'true' : 'false');
    Plate.setTurn(on);
  });
  function syncTurn() { $('vTurn').setAttribute('aria-pressed', 'false'); Plate.setTurn(false); }
  $('zIn').addEventListener('click', function () {
    if (Plate.book.active) { Plate.book.dist = Math.max(15, Plate.book.dist / 1.2); $('zPct').textContent = Math.round(25 / Plate.book.dist * 100) + '%'; }
    else Plate.setZoom(Plate.state.zoomG * 1.25);
  });
  $('zOut').addEventListener('click', function () {
    if (Plate.book.active) { Plate.book.dist = Math.min(42, Plate.book.dist * 1.2); $('zPct').textContent = Math.round(25 / Plate.book.dist * 100) + '%'; }
    else Plate.setZoom(Plate.state.zoomG / 1.25);
  });
  $('prevHouse').addEventListener('click', function () { select(curIdx - 1, true); });
  $('nextHouse').addEventListener('click', function () { select(curIdx + 1, true); });

  /* ---------- booklet ---------- */
  function inBook() { return Plate.book.active; }
  function syncBookBtn() {
    var BK = Plate.book, btn = $('bookBtn');
    if (!BK.active) return;
    var key = BK.state === 'shut' ? (BK.busy ? 'bookOpening' : 'bookOpen')
      : BK.state === 'print' ? (BK.busy ? 'bookRaising' : 'bookRaise')
        : (BK.busy ? 'bookFolding' : 'bookFold');
    btn.textContent = t(key); btn.disabled = BK.busy;
    $('bookClose').style.visibility = BK.state === 'shut' ? 'hidden' : 'visible';
  }
  setInterval(syncBookBtn, 200);
  $('vPopup').addEventListener('click', function () {
    if (inBook()) return;
    Plate.enterBook();
    $('vPopup').setAttribute('aria-current', 'true');
    $('vPlate').removeAttribute('aria-current');
    syncBookBtn();
  });
  $('vPlate').addEventListener('click', function () {
    if (!inBook()) return;
    Plate.exitBook();
    $('vPlate').setAttribute('aria-current', 'true');
    $('vPopup').removeAttribute('aria-current');
    Plate.setZoom(Plate.state.zoomG);
  });
  $('bookBtn').addEventListener('click', function () {
    var st = Plate.book.state;
    if (st === 'shut') Plate.bookOpen();
    else if (st === 'print') Plate.bookRaise();
    else { if (Plate.state.mode === 'normal') Plate.setMode('arch'); Plate.bookFold(); }
    syncBookBtn();
  });
  $('bookClose').addEventListener('click', function () { Plate.bookShut(); syncBookBtn(); });

  function afterBookFree(fn) {
    var iv = setInterval(function () { if (!Plate.book.busy) { clearInterval(iv); fn(); } }, 100);
  }
  function turnPage(dir) {
    if (!inBook() || Plate.book.busy) return;
    var target = curIdx + dir;
    if (target < 0 || target >= HOUSES.length) return;
    var wasLive = Plate.book.state === 'live', keepMode = Plate.state.mode;
    var doTurn = function () {
      Plate.bookTurn(dir, function () {
        select(target, true);
        if (keepMode !== 'normal' && Plate.book.state !== 'shut') Plate.setMode(keepMode);
      });
      if (wasLive) afterBookFree(function () { Plate.bookRaise(); syncBookBtn(); });
    };
    if (wasLive) Plate.bookFold(doTurn, true);
    else doTurn();
    syncBookBtn();
  }
  $('pagePrev').addEventListener('click', function () { turnPage(-1); });
  $('pageNext').addEventListener('click', function () { turnPage(1); });

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (k === 'ArrowRight') { if (inBook()) turnPage(1); else select(curIdx + 1, true); }
    else if (k === 'ArrowLeft') { if (inBook()) turnPage(-1); else select(curIdx - 1, true); }
    else if (k === 'Escape') Plate.hideCard();
    else if (k === 'c' || k === 'C') Plate.setMode('cut');
    else if (k === 'a' || k === 'A') Plate.setMode('arch');
    else if (k === 't' || k === 'T') $('vTurn').click();
    else if (k >= '1' && k <= '5' && !inBook()) select(parseInt(k, 10) - 1, true);
    else if (k === 'n' || k === 'N') {
      var order = ['day', 'dusk', 'night'], nx = order[(order.indexOf(Plate.state.time) + 1) % 3];
      document.querySelector('#timeseg button[data-time="' + nx + '"]').click();
    }
  });

  /* ---------- first-run hint ---------- */
  var hint = $('hint');
  setTimeout(function () { hint.classList.add('gone'); }, 7000);
  window.addEventListener('pointerdown', function () { hint.classList.add('gone'); }, { once: true });

  /* ---------- boot ---------- */
  renderChrome();
  var start = 0, hash = (location.hash || '').replace('#', '');
  HOUSES.forEach(function (d, i) { if (d.id === hash) start = i; });
  select(start, false);
  Plate.setTime('day');
})();

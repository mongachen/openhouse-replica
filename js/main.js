/* Open House — shell wiring: nav, daily-life buttons, swatches, modes, booklet */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var HOUSES = window.HOUSES, cur = null, curInst = null, curIdx = 0;

  Plate.init({
    gl: $('gl'), svg: $('leaders'), labels: $('labels'),
    card: $('card'), cardTitle: $('cardTitle'), cardText: $('cardText'),
    mCut: $('mCut'), mArch: $('mArch'), zPct: $('zPct'),
    dailyWrap: $('panel')
  });

  /* nav pills + cover dots */
  HOUSES.forEach(function (d, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = d.nav; b.id = 'nav-' + d.id;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { select(i, true); });
    $('housenav').appendChild(b);
    var dot = document.createElement('i');
    dot.id = 'dot-' + d.id;
    $('bookDots').appendChild(dot);
  });

  function select(i, pushHash) {
    curIdx = (i + HOUSES.length) % HOUSES.length;
    cur = HOUSES[curIdx];
    HOUSES.forEach(function (d) {
      $('nav-' + d.id).setAttribute('aria-pressed', d === cur ? 'true' : 'false');
      $('dot-' + d.id).className = d === cur ? 'on' : '';
    });
    $('hNo').textContent = 'No. ' + cur.no + ' / FIVE MORE HOUSES';
    $('hTitle').textContent = cur.title;
    $('hPlace').textContent = cur.place;
    $('hIntro').textContent = cur.intro;
    $('mCut').setAttribute('aria-pressed', 'false');
    $('mArch').setAttribute('aria-pressed', 'false');
    curInst = Plate.load(cur);
    buildDaily(); buildSwatches(); buildTurnLinks(); buildPageLinks();
    if (pushHash) { try { history.replaceState(null, '', '#' + cur.id); } catch (e) {} }
  }

  function makeToggleBtn(t) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = t.label; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? (t.offLabel || t.label) : t.label;
      t.apply(curInst, on);
      if (on) Plate.showCard(t.cardT, t.cardText, t.anchor, t.id);
      else if (Plate.toggleCard(t.id)) Plate.hideCard();
    });
    return b;
  }
  function buildDaily() {
    var dw = $('dailyBtns'), hw = $('houseBtns');
    dw.innerHTML = ''; hw.innerHTML = '';
    (curInst.toggles || []).forEach(function (t) {
      (t.grp === 'house' ? hw : dw).appendChild(makeToggleBtn(t));
    });
  }

  function buildSwatches() {
    var wrap = $('swatches'); wrap.innerHTML = '';
    cur.colors.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.title = c.name; b.style.background = c.css;
      b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      b.setAttribute('aria-label', c.name);
      b.addEventListener('click', function () {
        wrap.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        (curInst.facadeMats || []).forEach(function (m) { m.color.setHex(c.val); });
      });
      wrap.appendChild(b);
    });
  }

  function buildTurnLinks() {
    var prev = HOUSES[(curIdx + HOUSES.length - 1) % HOUSES.length];
    var next = HOUSES[(curIdx + 1) % HOUSES.length];
    $('prevHouse').textContent = '‹ No. ' + prev.no + ' · ' + prev.title;
    $('nextHouse').textContent = 'No. ' + next.no + ' · ' + next.title + ' ›';
  }
  function buildPageLinks() {
    var prev = HOUSES[curIdx - 1], next = HOUSES[curIdx + 1];
    $('pagePrev').style.visibility = prev ? 'visible' : 'hidden';
    $('pageNext').style.visibility = next ? 'visible' : 'hidden';
    if (prev) $('pagePrev').querySelector('.nm').textContent = 'No. ' + prev.no + ' · ' + prev.title;
    if (next) $('pageNext').querySelector('.nm').textContent = 'No. ' + next.no + ' · ' + next.title;
  }
  $('prevHouse').addEventListener('click', function () { select(curIdx - 1, true); });
  $('nextHouse').addEventListener('click', function () { select(curIdx + 1, true); });

  /* modes + card */
  $('mCut').addEventListener('click', function () { Plate.setMode('cut'); });
  $('mArch').addEventListener('click', function () { Plate.setMode('arch'); });
  $('cardClose').addEventListener('click', function () { Plate.hideCard(); });

  /* view + zoom + wobble */
  $('vFront').addEventListener('click', function () { Plate.frontView(); });
  $('vTurn').addEventListener('click', function () {
    var on = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', on ? 'true' : 'false');
    Plate.setTurn(on);
  });
  $('zIn').addEventListener('click', function () {
    if (Plate.book.active) { Plate.book.dist = Math.max(13, Plate.book.dist / 1.2); $('zPct').textContent = Math.round(24 / Plate.book.dist * 100) + '%'; }
    else Plate.setZoom(Plate.state.zoomG * 1.25);
  });
  $('zOut').addEventListener('click', function () {
    if (Plate.book.active) { Plate.book.dist = Math.min(40, Plate.book.dist * 1.2); $('zPct').textContent = Math.round(24 / Plate.book.dist * 100) + '%'; }
    else Plate.setZoom(Plate.state.zoomG / 1.25);
  });
  $('wob').addEventListener('input', function () {
    var v = parseFloat(this.value);
    $('wobVal').textContent = v.toFixed(1);
    Plate.setWobble(v);
  });

  /* ---------------- booklet ---------------- */
  function inBook() { return Plate.book.active; }
  function syncBookBtn() {
    var BK = Plate.book, btn = $('bookBtn');
    if (!BK.active) return;
    if (BK.state === 'shut') { btn.textContent = BK.busy ? 'Opening...' : 'Open the booklet'; btn.disabled = BK.busy; }
    else if (BK.state === 'print') { btn.textContent = BK.busy ? 'Raising the house...' : 'Raise the house'; btn.disabled = BK.busy; }
    else { btn.textContent = BK.busy ? 'Folding...' : 'Fold it back into the page'; btn.disabled = BK.busy; }
    $('bookClose').style.visibility = BK.state === 'shut' ? 'hidden' : 'visible';
  }
  setInterval(syncBookBtn, 250);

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
    else if (st === 'live') {
      if (Plate.state.mode === 'normal') Plate.setMode('arch'); // the printed page is the taken-apart plate
      Plate.bookFold();
    }
    syncBookBtn();
  });
  $('bookClose').addEventListener('click', function () { Plate.bookShut(); syncBookBtn(); });

  function afterBookFree(fn) {
    var iv = setInterval(function () {
      if (!Plate.book.busy) { clearInterval(iv); fn(); }
    }, 120);
  }
  function turnPage(dir) {
    if (!inBook() || Plate.book.busy) return;
    var target = curIdx + dir;
    if (target < 0 || target >= HOUSES.length) return;
    var wasLive = Plate.book.state === 'live';
    var keepMode = Plate.state.mode;
    var doTurn = function () {
      Plate.bookTurn(dir, function () {
        select(target, true);
        if (keepMode !== 'normal' && Plate.book.state !== 'shut') Plate.setMode(keepMode);
      });
      if (wasLive) afterBookFree(function () { Plate.bookRaise(); syncBookBtn(); });
    };
    /* one click does the whole trip: fold (mode untouched) -> turn -> raise again */
    if (wasLive) Plate.bookFold(doTurn, true);
    else doTurn();
    syncBookBtn();
  }
  $('pagePrev').addEventListener('click', function () { turnPage(-1); });
  $('pageNext').addEventListener('click', function () { turnPage(1); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { if (inBook()) turnPage(1); else select(curIdx + 1, true); }
    if (e.key === 'ArrowLeft') { if (inBook()) turnPage(-1); else select(curIdx - 1, true); }
  });

  var start = 0;
  var hash = (location.hash || '').replace('#', '');
  HOUSES.forEach(function (d, i) { if (d.id === hash) start = i; });
  select(start, false);
})();

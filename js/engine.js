/* Open House · engine (v3)
   Maquette renderer: PBR + soft sun shadows + studio backdrop, three times of day,
   real clipping-plane cut-away, staged exploded view with leader labels, on-model
   hotspots, and the pop-up booklet scene. */
window.HOUSES = window.HOUSES || [];
(function () {
  'use strict';
  var T = window.THREE;

  var els = null, renderer, scene, camO, camP, houseRoot, inst = null, def = null;
  var sun, hemi, fill, envMap, sunTarget;
  var cutPlane = new T.Plane(new T.Vector3(0, 0, -1), 100);
  var updaters = [];

  var S = {
    yawG: 0.62, pitchG: 0.72, yaw: 0.62, pitch: 0.72, zoomG: 1, zoom: 1,
    turn: false, mode: 'normal', cutT: 0, archT: 0, fit: 1.18,
    time: 'day', cardId: null, cardAnchor: null, dragging: false, hoverId: null
  };

  /* ---------------- times of day ---------------- */
  var TOD = {
    day: { sun: 0xfff1dc, sunI: 2.3, dir: [-7, 9, 4], sky: 0xe6eff8, gnd: 0xc9b99c, hemiI: 0.48, env: 0.68, exp: 0.9, bg0: 0xf7f4ed, bg1: 0xe4dfd2, glow: 0 },
    dusk: { sun: 0xff9c58, sunI: 2.5, dir: [-8, 3.2, 5], sky: 0xf2c7a6, gnd: 0x6d584e, hemiI: 0.5, env: 0.6, exp: 1.04, bg0: 0xf6e2d0, bg1: 0xd5b3a0, glow: 0.55 },
    night: { sun: 0x86a8ff, sunI: 0.85, dir: [-5, 9, -4], sky: 0x33456e, gnd: 0x16151c, hemiI: 0.55, env: 0.16, exp: 1.15, bg0: 0x27304a, bg1: 0x12141c, glow: 1 }
  };
  var tod = { sun: new T.Color(), sky: new T.Color(), gnd: new T.Color(), bg0: new T.Color(), bg1: new T.Color(), dir: new T.Vector3(6, 10, 7), sunI: 3, hemiI: 0.7, env: 0.9, exp: 1, glow: 0 };
  var todGoal = TOD.day;
  function lerp(a, b, k) { return a + (b - a) * k; }
  function stepTime(dt) {
    var k = Math.min(1, dt * 3.2), g = todGoal;
    tod.sun.lerp(new T.Color(g.sun), k); tod.sky.lerp(new T.Color(g.sky), k); tod.gnd.lerp(new T.Color(g.gnd), k);
    tod.bg0.lerp(new T.Color(g.bg0), k); tod.bg1.lerp(new T.Color(g.bg1), k);
    tod.dir.lerp(new T.Vector3(g.dir[0], g.dir[1], g.dir[2]), k).normalize();
    tod.sunI = lerp(tod.sunI, g.sunI, k); tod.hemiI = lerp(tod.hemiI, g.hemiI, k);
    tod.env = lerp(tod.env, g.env, k); tod.exp = lerp(tod.exp, g.exp, k); tod.glow = lerp(tod.glow, g.glow, k);
    sun.color.copy(tod.sun); sun.intensity = tod.sunI;
    hemi.color.copy(tod.sky); hemi.groundColor.copy(tod.gnd); hemi.intensity = tod.hemiI;
    fill.intensity = 0.35 + tod.glow * 0.1;
    renderer.toneMappingExposure = tod.exp;
    var mats = inst && inst.H ? inst.H.allMats : [];
    for (var i = 0; i < mats.length; i++) mats[i].envMapIntensity = mats[i].userData.baseEnv * tod.env;
    if (S.glowEls) S.glowEls.style.opacity = tod.glow;
    els.gl.style.background = 'radial-gradient(120% 90% at 50% 42%, #' + tod.bg0.getHexString() + ' 0%, #' + tod.bg1.getHexString() + ' 100%)';
    /* sun follows the house so the shadow frustum always covers it */
    var cy = inst ? inst.frame.cy : 2, sz = inst ? inst.frame.size : 10;
    sunTarget.position.set(0, cy * 0.6, 0);
    sun.position.copy(sunTarget.position).addScaledVector(tod.dir, 30);
    var sc = sun.shadow.camera, e = sz * 0.82;
    if (Math.abs(sc.right - e) > 0.01) { sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 1; sc.far = 70; sc.updateProjectionMatrix(); }
  }

  /* ---------------- tweens ---------------- */
  var tweens = [];
  function tween(dur, set, done, ease) {
    var tw = { t: 0, dur: dur, set: set, done: done, ease: ease || easeIO };
    tweens.push(tw); return tw;
  }
  function easeIO(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function stepTweens(dt) {
    for (var i = tweens.length - 1; i >= 0; i--) {
      var tw = tweens[i]; tw.t += dt;
      var k = Math.min(1, tw.t / tw.dur);
      tw.set(tw.ease(k));
      if (k >= 1) { tweens.splice(i, 1); if (tw.done) tw.done(); }
    }
  }

  /* ---------------- environment ---------------- */
  function buildEnv() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 256;
    var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#dfe9f4'); g.addColorStop(0.45, '#f6f1e6'); g.addColorStop(0.52, '#efe7d8'); g.addColorStop(1, '#b9ab92');
    x.fillStyle = g; x.fillRect(0, 0, 512, 256);
    /* two soft boxes give the maquette its studio highlights */
    [[140, 60, 90, 'rgba(255,255,255,0.95)'], [380, 78, 60, 'rgba(255,246,228,0.8)']].forEach(function (b) {
      var rg = x.createRadialGradient(b[0], b[1], 2, b[0], b[1], b[2]);
      rg.addColorStop(0, b[3]); rg.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = rg; x.fillRect(0, 0, 512, 256);
    });
    var t = new T.CanvasTexture(c);
    t.mapping = T.EquirectangularReflectionMapping; t.encoding = T.sRGBEncoding;
    var pm = new T.PMREMGenerator(renderer);
    envMap = pm.fromEquirectangular(t).texture;
    scene.environment = envMap;
    t.dispose(); pm.dispose();
  }

  /* ---------------- scene ---------------- */
  function init(elsIn) {
    els = elsIn;
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
    els.gl.appendChild(renderer.domElement);
    scene = new T.Scene();
    camO = new T.OrthographicCamera(-1, 1, 1, -1, -100, 200);
    camP = new T.PerspectiveCamera(30, 1, 0.1, 300);
    buildEnv();
    hemi = new T.HemisphereLight(0xffffff, 0xffffff, 0.7); scene.add(hemi);
    sun = new T.DirectionalLight(0xffffff, 3); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
    scene.add(sun); sunTarget = new T.Object3D(); scene.add(sunTarget); sun.target = sunTarget;
    fill = new T.DirectionalLight(0xdbe6ff, 0.4); fill.position.set(-8, 6, -7); scene.add(fill);
    houseRoot = new T.Group(); scene.add(houseRoot);
    buildBook();
    resize();
    window.addEventListener('resize', resize);
    bindPointer();
    stepTime(1);
    requestAnimationFrame(loop);
  }
  function resize() {
    if (!renderer) return;
    var w = els.gl.clientWidth || 2, h = els.gl.clientHeight || 2;
    renderer.setSize(w, h);
    camP.aspect = w / h; camP.updateProjectionMatrix();
    els.svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    if (inst) (inst.arch || []).forEach(function (a) { a._w = 0; });
  }
  function frameCam() {
    var w = els.gl.clientWidth || 2, h = els.gl.clientHeight || 2, a = w / h;
    var size = inst ? inst.frame.size : 10, cy = inst ? inst.frame.cy : 2.2;
    var halfH = (size * S.fit / 2) / S.zoom, halfW = halfH * a;
    var minW = size * 0.62 * (S.fit / 1.18) / S.zoom;
    if (halfW < minW) { halfW = minW; halfH = halfW / a; }
    camO.left = -halfW; camO.right = halfW; camO.top = halfH; camO.bottom = -halfH;
    camO.updateProjectionMatrix();
    var cyaw = Math.cos(S.yaw), syaw = Math.sin(S.yaw), cp = Math.cos(S.pitch), sp = Math.sin(S.pitch);
    var dir = new T.Vector3(syaw * cp, sp, cyaw * cp);
    camO.position.copy(dir.multiplyScalar(60));
    camO.up.set(-syaw * sp, cp, -cyaw * sp);
    camO.lookAt(0, cy, 0);
  }
  /* The booklet camera frames the whole spread inside the area the page chrome leaves
     free, so nothing is ever cropped or hidden behind the tabs. */
  var _bkT = new T.Vector3(), _bkDir = new T.Vector3(), _bkR = new T.Vector3(), _bkU = new T.Vector3();
  var _bkPts = [];
  function bookSafeRect() {
    var W = els.gl.clientWidth || 2, H = els.gl.clientHeight || 2;
    var glr = els.gl.getBoundingClientRect();
    var l = W * 0.03, r = W * 0.97, t = H * 0.03, b = H * 0.97;
    function edge(sel, fn) {
      var n = document.querySelector(sel); if (!n) return;
      var q = n.getBoundingClientRect(); if (q.width < 4 || q.height < 4) return;
      fn(q.left - glr.left, q.top - glr.top, q.right - glr.left, q.bottom - glr.top);
    }
    edge('header', function (a, c, bb, d) { t = Math.max(t, d); });
    edge('.bookbar', function (a, c, bb, d) { b = Math.min(b, c); });
    edge('.rightcol', function (a, c, bb, d) { r = Math.min(r, a); });
    edge('#pageNext', function (a, c, bb, d) { r = Math.min(r, a); });
    edge('#pagePrev', function (a, c, bb, d) { l = Math.max(l, bb); });
    var pad = Math.min(W, H) * 0.03;
    l += pad; r -= pad; t += pad; b -= pad;
    if (r - l < W * 0.34) { l = W * 0.06; r = W * 0.94; }
    if (b - t < H * 0.34) { t = H * 0.06; b = H * 0.94; }
    return { x0: 2 * l / W - 1, x1: 2 * r / W - 1, y0: 1 - 2 * b / H, y1: 1 - 2 * t / H };
  }
  function bookCam() {
    var cyaw = Math.cos(BK.yaw), syaw = Math.sin(BK.yaw), cp = Math.cos(BK.pitch), sp = Math.sin(BK.pitch);
    _bkDir.set(syaw * cp, sp, cyaw * cp);
    _bkR.set(cyaw, 0, -syaw);
    _bkU.set(-syaw * sp, cp, -cyaw * sp);
    var HW = PAGE_W + 0.34, HD = PAGE_D + 0.34, pts = _bkPts, k;
    pts.length = 0;
    var x0 = -HW * BK.cover, z0 = -HD / 2, z1 = HD / 2;
    pts.push(x0, 0, z0, HW, 0, z0, x0, 0, z1, HW, 0, z1, x0, 0.4, z0, HW, 0.4, z0, x0, 0.4, z1, HW, 0.4, z1);
    if (inst) {
      var bs = BK.scale, hs = (inst.foot || inst.frame.size) * bs * 0.5;
      var hy = (inst.frame.cy * 2 * bs + 0.1) * (1 - 0.94 * BK.flat) * BK.cover;
      var hx = PAGE_W / 2 + 0.2, hz = 0.3;
      pts.push(hx - hs, hy, hz - hs, hx + hs, hy, hz - hs, hx - hs, hy, hz + hs, hx + hs, hy, hz + hs);
    }
    var sr = bookSafeRect(), th = Math.tan(camP.fov * Math.PI / 360), ta = th * camP.aspect;
    var lo = 4, hi = 170, i, dep, rr, uu, sMin, sMax, vMin, vMax;
    for (i = 0; i < 24; i++) {
      var mid = (lo + hi) / 2;
      sMin = vMin = -1e9; sMax = vMax = 1e9;
      for (k = 0; k < pts.length; k += 3) {
        dep = mid - (pts[k] * _bkDir.x + pts[k + 1] * _bkDir.y + pts[k + 2] * _bkDir.z);
        rr = pts[k] * _bkR.x + pts[k + 1] * _bkR.y + pts[k + 2] * _bkR.z;
        uu = pts[k] * _bkU.x + pts[k + 1] * _bkU.y + pts[k + 2] * _bkU.z;
        sMin = Math.max(sMin, rr - sr.x1 * ta * dep); sMax = Math.min(sMax, rr - sr.x0 * ta * dep);
        vMin = Math.max(vMin, uu - sr.y1 * th * dep); vMax = Math.min(vMax, uu - sr.y0 * th * dep);
      }
      if (sMin <= sMax && vMin <= vMax) hi = mid; else lo = mid;
    }
    sMin = vMin = -1e9; sMax = vMax = 1e9;
    for (k = 0; k < pts.length; k += 3) {
      dep = hi - (pts[k] * _bkDir.x + pts[k + 1] * _bkDir.y + pts[k + 2] * _bkDir.z);
      rr = pts[k] * _bkR.x + pts[k + 1] * _bkR.y + pts[k + 2] * _bkR.z;
      uu = pts[k] * _bkU.x + pts[k + 1] * _bkU.y + pts[k + 2] * _bkU.z;
      sMin = Math.max(sMin, rr - sr.x1 * ta * dep); sMax = Math.min(sMax, rr - sr.x0 * ta * dep);
      vMin = Math.max(vMin, uu - sr.y1 * th * dep); vMax = Math.min(vMax, uu - sr.y0 * th * dep);
    }
    _bkT.set(0, 0, 0).addScaledVector(_bkR, (sMin + sMax) / 2).addScaledVector(_bkU, (vMin + vMax) / 2);
    camP.position.copy(_bkT).addScaledVector(_bkDir, hi * BK.dolly);
    camP.up.set(0, 1, 0);
    camP.lookAt(_bkT);
  }

  /* ---------------- loading ---------------- */
  function disposeDeep(o) {
    o.traverse(function (n) {
      if (n.geometry) n.geometry.dispose();
      if (n.material) (Array.isArray(n.material) ? n.material : [n.material]).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
    });
  }
  function load(d) {
    if (inst) { houseRoot.remove(inst.group); disposeDeep(inst.group); }
    def = d;
    var H = window.Kit.create();
    inst = d.build(H);
    inst.H = H; inst.def = d;
    inst.shellMats = H.shellMats;
    inst.state = {};
    inst.shellMats.forEach(function (m) { m.clippingPlanes = [cutPlane]; m.clipShadows = true; m.needsUpdate = true; });
    BK.scale = Math.max(0.5, Math.min(0.86, 6.9 / inst.frame.size));
    houseRoot.add(inst.group);
    S.mode = 'normal'; S.cutT = 0; S.archT = 0; S.cardId = null; S.cardAnchor = null;
    els.card.classList.remove('show'); els.labels.innerHTML = ''; els.hots.innerHTML = ''; els.svg.innerHTML = '';
    (inst.arch || []).forEach(function (a, i) {
      var div = document.createElement('div');
      div.className = 'alabel'; div.style.display = 'none';
      div.innerHTML = '<b></b><span></span>';
      els.labels.appendChild(div); a._el = div; a._i = i;
      a._line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      a._line.setAttribute('class', 'leader');
      els.svg.appendChild(a._line);
      a._dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      a._dot.setAttribute('class', 'leaderdot'); a._dot.setAttribute('r', '3');
      els.svg.appendChild(a._dot);
    });
    (inst.toggles || []).forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'hot'; b.dataset.id = t.id;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function (e) { e.stopPropagation(); toggle(t.id); });
      b.addEventListener('pointerenter', function () { S.hoverId = t.id; });
      b.addEventListener('pointerleave', function () { if (S.hoverId === t.id) S.hoverId = null; });
      els.hots.appendChild(b); t._el = b;
      inst.state[t.id] = false;
    });
    updaters = [];
    inst.group.traverse(function (o) { if (o.userData && o.userData.update) updaters.push(o.userData.update); });
    if (inst.base) inst.base.visible = !BK.active;
    S.yaw = S.yawG - 0.9; S.pitch = S.pitchG + 0.22;
    if (inst.onLoad) inst.onLoad();
    if (BK.active) refreshBookPages();
    if (Plate.onLoad) Plate.onLoad(inst, d);
    return inst;
  }

  /* ---------------- toggles / card ---------------- */
  function findToggle(id) {
    var ts = (inst && inst.toggles) || [], i;
    for (i = 0; i < ts.length; i++) if (ts[i].id === id) return ts[i];
    return null;
  }
  function setToggle(id, on, silent) {
    var t = findToggle(id); if (!t || inst.state[id] === on) return;
    inst.state[id] = on;
    t.apply(inst, on);
    if (t._el) t._el.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) showCard(t); else if (S.cardId === id) hideCard();
    if (!silent && Plate.onToggle) Plate.onToggle(id, on, t);
  }
  function toggle(id) { if (!inst) return; setToggle(id, !inst.state[id]); }
  function showCard(t) {
    S.cardId = t.id; S.cardAnchor = t.anchor;
    els.card.classList.add('show');
    if (Plate.onCard) Plate.onCard(t, true);
  }
  function hideCard() {
    if (S.cardId && inst && inst.state[S.cardId] === true && S.cardId !== '_') { /* keep the toggle on, just close the note */ }
    S.cardId = null; S.cardAnchor = null;
    els.card.classList.remove('show');
    if (Plate.onCard) Plate.onCard(null, false);
  }
  function setMode(m) {
    S.mode = (S.mode === m) ? 'normal' : m;
    if (els.mCut) els.mCut.setAttribute('aria-pressed', S.mode === 'cut' ? 'true' : 'false');
    if (els.mArch) els.mArch.setAttribute('aria-pressed', S.mode === 'arch' ? 'true' : 'false');
    if (S.mode !== 'normal') hideCard();
    document.body.setAttribute('data-mode', S.mode);
    if (BK.active) refreshBookPages();
    if (Plate.onMode) Plate.onMode(S.mode);
  }
  function setTime(t) {
    if (!TOD[t]) return;
    S.time = t; todGoal = TOD[t];
    document.body.setAttribute('data-time', t);
    /* lamps come on by themselves at dusk and go out at day */
    (inst.toggles || []).forEach(function (tg) {
      if (tg.light) setToggle(tg.id, t !== 'day', true);
    });
    if (Plate.onTime) Plate.onTime(t);
  }

  /* ---------------- projection ---------------- */
  var _v = new T.Vector3();
  function project(obj, cam) {
    obj.getWorldPosition(_v); _v.project(cam);
    var w = els.gl.clientWidth || 2, h = els.gl.clientHeight || 2;
    return { x: (_v.x * 0.5 + 0.5) * w, y: (-_v.y * 0.5 + 0.5) * h, behind: _v.z > 1 };
  }

  /* ---------------- pointer ---------------- */
  function bindPointer() {
    var el = renderer.domElement, lx = 0, ly = 0;
    el.addEventListener('pointerdown', function (e) {
      S.dragging = true; lx = e.clientX; ly = e.clientY; el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', function (e) {
      if (!S.dragging) return;
      var dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      if (BK.active) { BK.yaw -= dx * 0.005; BK.pitch = Math.max(0.35, Math.min(1.35, BK.pitch + dy * 0.004)); }
      else { S.yawG -= dx * 0.0055; S.pitchG = Math.max(0.2, Math.min(1.38, S.pitchG + dy * 0.0042)); }
    });
    function up() { S.dragging = false; }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', function (e) {
      e.preventDefault();
      if (BK.active) { BK.dist = Math.max(15, Math.min(42, BK.dist * (e.deltaY > 0 ? 1.09 : 0.92))); if (els.zPct) els.zPct.textContent = Math.round(25 / BK.dist * 100) + '%'; }
      else setZoom(S.zoomG * (e.deltaY > 0 ? 0.9 : 1.11));
    }, { passive: false });
  }
  function setZoom(z) {
    S.zoomG = Math.max(0.6, Math.min(2.4, z));
    if (els.zPct) els.zPct.textContent = Math.round(S.zoomG * 100) + '%';
  }
  function setView(yaw, pitch, zoom) {
    S.yawG = yaw; S.pitchG = pitch; S.turn = false;
    if (zoom) setZoom(zoom);
  }
  function frontView() {
    if (BK.active) { BK.yaw = -0.5; BK.pitch = 0.9; BK.dist = 25; return; }
    S.yawG = 0; S.pitchG = 0.55; S.turn = false;
  }
  function setTurn(on) { S.turn = on; }

  /* ================= pop-up booklet ================= */
  var BK = { active: false, state: 'off', cover: 0, flat: 1, busy: false, yaw: -0.48, pitch: 0.98, dolly: 1, scale: 0.6 };
  var BK_YAW0 = -0.48;
  var bookG = null, coverHinge = null, coverMesh = null, leafHinge = null, leafMesh = null;
  var rightPrint = null, leftPrint = null, leftBlockG = null, tabsG = null, foldMesh = null;
  var popupG = null, popupCard = null, popupBlob = null;
  var PAGE_W = 8.4, PAGE_D = 11.2, COVER_T = 0.14;
  var leafGeoBase = null;

  function pageTex(w, h, draw) {
    var t = window.Kit.canvasTex(w, h, draw);
    t.anisotropy = 8; return t;
  }
  var SERIF = '"Iowan Old Style","Palatino Linotype",Palatino,"Songti SC","Noto Serif CJK SC",Georgia,serif';
  var SANS = '"Helvetica Neue",Helvetica,"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",Arial,sans-serif';
  var MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';

  function drawCover(d) {
    var L = d.locale || 'en';
    return pageTex(768, 1024, function (c, w, h) {
      c.fillStyle = d.cover || d.colors[0].css; c.fillRect(0, 0, w, h);
      /* cloth weave */
      for (var i = 0; i < 2400; i++) { c.fillStyle = 'rgba(' + (Math.random() > 0.5 ? '255,255,255' : '0,0,0') + ',0.035)'; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.strokeRect(34, 34, w - 68, h - 68);
      c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; c.strokeRect(46, 46, w - 92, h - 92);
      c.fillStyle = 'rgba(255,255,255,.92)'; c.textAlign = 'center';
      c.font = '600 20px ' + MONO; c.fillText('OPEN HOUSE', w / 2, 118);
      c.font = '400 17px ' + MONO; c.fillText('A POP-UP BOOKLET', w / 2, 146);
      /* big number */
      c.font = '700 150px ' + SERIF; c.fillText(d.no, w / 2, 300);
      c.font = '700 46px ' + SERIF;
      var title = (L === 'zh' ? d.zh.title : d.title);
      var lines = wrapLines(c, title, w - 180);
      lines.forEach(function (ln, k) { c.fillText(ln, w / 2, 380 + k * 54); });
      c.font = '400 20px ' + MONO;
      c.fillText(L === 'zh' ? d.zh.place : d.place, w / 2, 380 + lines.length * 54 + 8);
      /* skyline of the five houses */
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.lineJoin = 'round';
      var y0 = 760;
      c.beginPath(); c.moveTo(90, y0);
      [[90, 700], [130, 700], [130, 662], [170, 628], [210, 662], [210, 700], [262, 700], [262, 676], [346, 676], [346, 700], [392, 700], [392, 640], [432, 640], [432, 700], [486, 700], [486, 668], [526, 632], [566, 668], [566, 700], [620, 700], [620, 652], [676, 652], [676, 700], [700, 700]]
        .forEach(function (p) { c.lineTo(p[0], p[1]); });
      c.lineTo(700, y0); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(296, 676, 18, 24);
      /* paper tabs */
      function tab(x, col, t1, t2) {
        c.fillStyle = col; c.fillRect(x, h - 118, 250, 74);
        c.fillStyle = '#231e16'; c.textAlign = 'left';
        c.font = '700 22px ' + SANS; c.fillText(t1, x + 18, h - 78);
        c.font = '400 15px ' + SANS; c.fillText(t2, x + 18, h - 54);
        c.textAlign = 'center';
      }
      tab(64, '#cfe6d6', L === 'zh' ? '剖切' : 'Cut-out', L === 'zh' ? '看进屋里' : 'see inside the house');
      tab(454, '#f5d3a6', L === 'zh' ? '构造' : 'Architecture', L === 'zh' ? '怎么盖起来的' : 'how it is built');
    });
  }
  function wrapLines(c, text, maxW) {
    /* wrap for latin words and CJK characters alike */
    var tokens = text.match(/[\u4e00-\u9fff]|[^\s\u4e00-\u9fff]+|\s+/g) || [text], lines = [], line = '';
    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i], test = line + tk;
      if (c.measureText(test).width > maxW && line.trim()) { lines.push(line.trim()); line = tk.trim() ? tk : ''; }
      else line = test;
    }
    if (line.trim()) lines.push(line.trim());
    return lines;
  }
  function drawLeftPage(d) {
    var L = d.locale || 'en', zh = L === 'zh';
    return pageTex(768, 1024, function (c, w, h) {
      c.translate(w, h); c.rotate(Math.PI);          /* rides the cover's inner face, which flips */
      c.fillStyle = '#f7f2e4'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#8b8172'; c.font = '400 17px ' + MONO; c.textAlign = 'left';
      c.fillText(zh ? '世界上的房子' : 'HOUSES AROUND THE WORLD', 64, 86);
      c.fillStyle = '#231e16'; c.font = '700 120px ' + SERIF; c.fillText(d.no, 60, 214);
      c.font = '700 44px ' + SERIF;
      var y = 290;
      wrapLines(c, zh ? d.zh.title : d.title, w - 128).forEach(function (ln) { c.fillText(ln, 64, y); y += 52; });
      c.fillStyle = '#8b8172'; c.font = '400 19px ' + MONO; c.fillText(zh ? d.zh.place : d.place, 64, y - 8); y += 34;
      c.fillStyle = '#231e16'; c.font = '400 21px ' + SANS;
      y = para(c, zh ? d.zh.intro : d.intro, 64, y, w - 128, 31) + 26;
      c.font = '700 18px ' + MONO; c.fillStyle = '#8b8172';
      c.fillText(zh ? '可以做的事' : 'THINGS TO DO', 64, y); y += 34;
      var daily = [], house = [];
      (inst && inst.toggles || []).forEach(function (t) { (t.grp === 'house' ? house : daily).push(zh ? t.zh.label : t.label); });
      c.font = '700 15px ' + MONO; c.fillStyle = '#8b8172';
      c.fillText(zh ? '日常' : 'DAILY LIFE', 64, y); c.fillText(zh ? '房子本身' : 'THE HOUSE', 380, y); y += 30;
      c.fillStyle = '#231e16'; c.font = '400 19px ' + SANS;
      var rows = Math.max(daily.length, house.length);
      for (var i = 0; i < rows; i++) {
        if (daily[i]) c.fillText('·  ' + daily[i], 64, y);
        if (house[i]) c.fillText('·  ' + house[i], 380, y);
        y += 28;
      }
      c.fillStyle = '#8b8172'; c.font = 'italic 400 19px ' + SERIF;
      c.fillText(zh ? '把房子从纸面上立起来，' : 'Raise the house off the page,', 64, h - 104);
      c.fillText(zh ? '再点纸上的圆点，让它活起来。' : 'then tap a dot to set it going.', 64, h - 76);
    });
  }
  function para(c, text, x0, y0, maxW, lh) {
    var lines = wrapLines(c, text, maxW);
    lines.forEach(function (ln) { c.fillText(ln, x0, y0); y0 += lh; });
    return y0;
  }
  function drawRightPage(d) {
    var L = d.locale || 'en', zh = L === 'zh';
    return pageTex(768, 1024, function (c, w, h) {
      c.fillStyle = '#f7f2e4'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#8b8172'; c.font = '600 17px ' + MONO; c.textAlign = 'left';
      c.fillText(S.mode === 'cut' ? (zh ? '剖切 · 看进屋里' : 'CUT-OUT · SEE INSIDE') : (zh ? '构造 · 怎么盖起来的' : 'HOW IT IS BUILT'), 64, 86);
      c.textAlign = 'right'; c.fillText('No. ' + d.no, w - 64, 86);
      /* faint plate frame + registration marks, like a printed plate */
      c.strokeStyle = 'rgba(35,30,22,.16)'; c.lineWidth = 1.5; c.strokeRect(64, 130, w - 128, h - 290);
      c.strokeStyle = 'rgba(35,30,22,.35)'; c.lineWidth = 1;
      [[64, 130], [w - 64, 130], [64, h - 160], [w - 64, h - 160]].forEach(function (p) {
        c.beginPath(); c.moveTo(p[0] - 10, p[1]); c.lineTo(p[0] + 10, p[1]); c.moveTo(p[0], p[1] - 10); c.lineTo(p[0], p[1] + 10); c.stroke();
      });
      c.textAlign = 'left'; c.fillStyle = '#231e16'; c.font = 'italic 400 20px ' + SERIF;
      var cut = S.mode === 'cut';
      c.fillText(zh ? '图 ' + d.no + ' —— ' + d.zh.title + (cut ? '，剖开来看。' : '，拆开来看。') : 'Fig. ' + d.no + ' — ' + d.title + (cut ? ', cut open.' : ', taken apart.'), 64, h - 76);
    });
  }
  function buildBook() {
    bookG = new T.Group(); scene.add(bookG);
    var K = window.Kit;
    /* table: a big plank top, drawn at 1024 so the grain still reads under the book */
    var wood = K.maps({
      key: 'booktable', size: 1024, seed: 29, strength: 1.4,
      draw: function (c, s, r) {
        var n = 5, bw = s / n, b, i;
        for (b = 0; b < n; b++) {
          c.fillStyle = 'hsl(' + (27 + r() * 7) + ',' + (30 + r() * 12) + '%,' + (46 + r() * 9) + '%)';
          c.fillRect(b * bw, 0, bw, s);
          for (i = 0; i < 90; i++) {
            c.strokeStyle = 'rgba(48,28,12,' + (0.04 + r() * 0.1) + ')'; c.lineWidth = 1 + r() * 1.6;
            var x = b * bw + r() * bw, y = r() * s, len = 90 + r() * 260;
            c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 4 - r() * 8, y + len * 0.35, x + 4 - r() * 8, y + len * 0.7, x + 2 - r() * 5, y + len); c.stroke();
          }
          for (i = 0; i < 3; i++) {
            var kx = b * bw + bw * (0.2 + r() * 0.6), ky = r() * s;
            c.strokeStyle = 'rgba(40,22,10,.2)'; c.lineWidth = 1.4;
            c.beginPath(); c.ellipse(kx, ky, 7 + r() * 6, 12 + r() * 10, 0, 0, Math.PI * 2); c.stroke();
          }
          c.fillStyle = 'rgba(20,12,6,.6)'; c.fillRect(b * bw, 0, 2, s);
        }
      },
      height: function (c, s, r) {
        var n = 5, bw = s / n, b, i;
        c.fillStyle = '#a0a0a0'; c.fillRect(0, 0, s, s);
        for (b = 0; b < n; b++) {
          for (i = 0; i < 70; i++) {
            c.strokeStyle = 'rgba(0,0,0,' + (0.05 + r() * 0.12) + ')'; c.lineWidth = 1 + r() * 1.6;
            var x = b * bw + r() * bw, y = r() * s, len = 90 + r() * 260;
            c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3 - r() * 6, y + len); c.stroke();
          }
          c.fillStyle = '#202020'; c.fillRect(b * bw, 0, 3, s);
        }
      }
    });
    var tm = new T.MeshStandardMaterial({ map: wood.map, normalMap: wood.normalMap, roughnessMap: wood.roughnessMap, color: 0xc9ab84, roughness: 0.72 });
    K.setRepeat(tm, 7, 7);
    [wood.map, wood.normalMap, wood.roughnessMap].forEach(function (t) { t.anisotropy = 8; });
    var table = new T.Mesh(new T.CircleGeometry(70, 48), tm);
    table.rotation.x = -Math.PI / 2; table.rotation.z = 0.4; table.position.y = -0.32; table.receiveShadow = true;
    bookG.add(table);
    var edge = K.maps({
      key: 'pageedge', size: 128, seed: 3, strength: 1.2,
      draw: function (c, s) { c.fillStyle = '#efe8d6'; c.fillRect(0, 0, s, s); c.fillStyle = 'rgba(60,48,34,.22)'; for (var i = 0; i < s; i += 4) c.fillRect(0, i, s, 1); },
      height: function (c, s) { c.fillStyle = '#808080'; c.fillRect(0, 0, s, s); c.fillStyle = '#404040'; for (var i = 0; i < s; i += 4) c.fillRect(0, i, s, 1); }
    });
    var edgeMat = new T.MeshStandardMaterial({ map: edge.map, normalMap: edge.normalMap, roughness: 0.9 });
    function pageBlock(x) {
      var g = new T.Group();
      var block = new T.Mesh(new T.BoxGeometry(PAGE_W, 0.2, PAGE_D), [edgeMat, edgeMat, new T.MeshStandardMaterial({ color: 0xf7f2e4, roughness: 0.9 }), edgeMat, edgeMat, edgeMat]);
      block.position.set(x, -0.1, 0); block.castShadow = true; block.receiveShadow = true; g.add(block);
      bookG.add(g); return g;
    }
    leftBlockG = pageBlock(-PAGE_W / 2);
    pageBlock(PAGE_W / 2);
    rightPrint = new T.Mesh(new T.PlaneGeometry(PAGE_W - 0.1, PAGE_D - 0.1), new T.MeshStandardMaterial({ roughness: 0.92 }));
    rightPrint.geometry.rotateX(-Math.PI / 2);
    rightPrint.position.set(PAGE_W / 2, 0.004, 0); rightPrint.receiveShadow = true; bookG.add(rightPrint);
    /* gutter shadow */
    var foldTex = K.canvasTex(64, 8, function (c, w, h) {
      var gr = c.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, 'rgba(35,30,22,0)'); gr.addColorStop(0.5, 'rgba(35,30,22,0.2)'); gr.addColorStop(1, 'rgba(35,30,22,0)');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
    });
    foldMesh = new T.Mesh(new T.PlaneGeometry(1.5, PAGE_D), new T.MeshBasicMaterial({ map: foldTex, transparent: true, depthWrite: false }));
    foldMesh.rotation.x = -Math.PI / 2; foldMesh.position.set(0, 0.012, 0); bookG.add(foldMesh);
    /* index tabs */
    tabsG = new T.Group(); bookG.add(tabsG);
    [[2.6, 0x9ed3b2], [6.0, 0xf0b56c]].forEach(function (tb) {
      var tab = new T.Mesh(new T.BoxGeometry(1.7, 0.06, 0.7), new T.MeshStandardMaterial({ color: tb[1], roughness: 0.9 }));
      tab.position.set(tb[0], -0.1, PAGE_D / 2 + 0.3); tab.castShadow = true; tab.receiveShadow = true; tabsG.add(tab);
    });
    /* boards */
    var boardMat = function () { return new T.MeshStandardMaterial({ color: 0x555555, roughness: 0.85 }); };
    var back = new T.Mesh(new T.BoxGeometry(PAGE_W + 0.34, COVER_T, PAGE_D + 0.34), boardMat());
    back.position.set((PAGE_W + 0.34) / 2, -0.2 - COVER_T / 2 + 0.02, 0); back.castShadow = true; back.receiveShadow = true; bookG.add(back);
    coverHinge = new T.Group(); coverHinge.position.set(0, 0.02, 0); bookG.add(coverHinge);
    coverMesh = new T.Mesh(new T.BoxGeometry(PAGE_W + 0.34, COVER_T, PAGE_D + 0.34), [boardMat(), boardMat(), boardMat(), boardMat(), boardMat(), boardMat()]);
    coverMesh.position.set((PAGE_W + 0.34) / 2, 0.07, 0);
    coverMesh.castShadow = true; coverMesh.receiveShadow = true;
    coverHinge.add(coverMesh);
    leftPrint = new T.Mesh(new T.PlaneGeometry(PAGE_W - 0.1, PAGE_D - 0.1), new T.MeshStandardMaterial({ roughness: 0.92 }));
    leftPrint.geometry.rotateX(Math.PI / 2);
    leftPrint.position.set((PAGE_W + 0.34) / 2, -0.004, 0);
    coverHinge.add(leftPrint);
    /* turning leaf, bent while it turns */
    leafGeoBase = new T.PlaneGeometry(PAGE_W, PAGE_D, 14, 1);
    leafGeoBase.rotateX(-Math.PI / 2); leafGeoBase.translate(PAGE_W / 2, 0, 0);
    leafMesh = new T.Mesh(leafGeoBase.clone(), [
      new T.MeshStandardMaterial({ roughness: 0.92, side: T.FrontSide }),
      new T.MeshStandardMaterial({ roughness: 0.92, side: T.BackSide })
    ]);
    leafMesh.castShadow = true;
    leafHinge = new T.Group(); leafHinge.position.set(0, 0.03, 0); leafHinge.visible = false; bookG.add(leafHinge);
    leafHinge.add(leafMesh);
    /* pencil */
    var pen = new T.Group(); pen.position.set(12.4, -0.14, 4.2); pen.rotation.y = -0.5; bookG.add(pen);
    var pb = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 5.6, 6), new T.MeshStandardMaterial({ color: 0xe0a21a, roughness: 0.5 }));
    pb.rotation.z = Math.PI / 2; pb.castShadow = true; pen.add(pb);
    var tip = new T.Mesh(new T.ConeGeometry(0.19, 0.85, 12), new T.MeshStandardMaterial({ color: 0xe9d0a0, roughness: 0.7 }));
    tip.rotation.z = -Math.PI / 2; tip.position.x = 3.22; tip.castShadow = true; pen.add(tip);
    var lead = new T.Mesh(new T.ConeGeometry(0.07, 0.32, 8), new T.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.4 }));
    lead.rotation.z = -Math.PI / 2; lead.position.x = 3.72; pen.add(lead);
    var fer = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.4, 12), new T.MeshStandardMaterial({ color: 0xb9bdc2, roughness: 0.3, metalness: 0.8 }));
    fer.rotation.z = Math.PI / 2; fer.position.x = -2.95; pen.add(fer);
    var era = new T.Mesh(new T.BoxGeometry(0.6, 0.32, 0.32), new T.MeshStandardMaterial({ color: 0xe58aa0, roughness: 0.8 }));
    era.position.x = -3.4; era.castShadow = true; pen.add(era);
    /* the card the pop-up stands on, with a soft contact shadow under the house */
    popupG = new T.Group(); popupG.position.set(PAGE_W / 2 + 0.2, 0.008, 0.3); bookG.add(popupG);
    popupCard = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ color: 0xefe6cf, roughness: 0.95 }));
    popupCard.rotation.x = -Math.PI / 2; popupCard.receiveShadow = true; popupG.add(popupCard);
    var blobTex = K.canvasTex(256, 256, function (c, w, h) {
      var g = c.createRadialGradient(w / 2, h / 2, w * 0.08, w / 2, h / 2, w * 0.5);
      g.addColorStop(0, 'rgba(35,30,22,0.3)'); g.addColorStop(0.55, 'rgba(35,30,22,0.12)'); g.addColorStop(1, 'rgba(35,30,22,0)');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    });
    popupBlob = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
    popupBlob.rotation.x = -Math.PI / 2; popupBlob.position.y = 0.004; popupG.add(popupBlob);
    bookG.visible = false;
  }
  function refreshBookPages() {
    if (!bookG || !def) return;
    var coverTex = drawCover(def), leftTex = drawLeftPage(def), rightTex = drawRightPage(def);
    coverMesh.material[2].map = coverTex; coverMesh.material[2].color.set(0xffffff); coverMesh.material[2].needsUpdate = true;
    var sideCol = new T.Color(def.cover || def.colors[0].css);
    [0, 1, 3, 4, 5].forEach(function (i) { coverMesh.material[i].color.copy(sideCol); });
    leftPrint.material.map = leftTex; leftPrint.material.needsUpdate = true;
    rightPrint.material.map = rightTex; rightPrint.material.needsUpdate = true;
    leafMesh.material[0].map = rightTex; leafMesh.material[0].needsUpdate = true;
    leafMesh.material[1].map = leftTex; leafMesh.material[1].needsUpdate = true;
  }
  function bendLeaf(k) {
    /* k: 0 flat, 1 mid-turn. The free edge lifts and trails behind the spine. */
    var pos = leafMesh.geometry.attributes.position, base = leafGeoBase.attributes.position;
    var b = Math.sin(Math.PI * k);
    for (var i = 0; i < pos.count; i++) {
      var x = base.getX(i), u = x / PAGE_W;
      pos.setXYZ(i, x * (1 - b * 0.1 * u), b * 1.5 * u * u, base.getZ(i));
    }
    pos.needsUpdate = true; leafMesh.geometry.computeVertexNormals();
  }
  function setBookState(st) {
    BK.state = st;
    document.body.classList.toggle('book-shut', st === 'shut');
    document.body.classList.toggle('book-print', st === 'print');
    document.body.classList.toggle('book-live', st === 'live');
  }
  function enterBook() {
    BK.active = true; BK.state = 'shut'; BK.cover = 0; BK.flat = 1; BK.busy = false;
    bookG.visible = true; houseRoot.visible = false;
    if (inst && inst.base) inst.base.visible = false;
    refreshBookPages();
    BK.yaw = -0.48; BK.pitch = 0.98;
    BK.dolly = 1.32;
    tween(1.3, function (k) { BK.dolly = 1.32 - 0.32 * k; });
    document.body.classList.add('inbook', 'book-shut');
  }
  function exitBook() {
    BK.active = false; BK.state = 'off';
    bookG.visible = false; houseRoot.visible = true;
    if (inst && inst.base) inst.base.visible = true;
    tweens = tweens.filter(function (t) { return !t.book; });
    document.body.classList.remove('inbook', 'book-shut', 'book-print', 'book-live');
    bendLeaf(0);
  }
  function bookOpen() {
    if (BK.busy || BK.state !== 'shut') return;
    BK.busy = true;
    var c0 = BK.cover;
    var tw = tween(1.5, function (k) {
      BK.cover = c0 + (1 - c0) * k;
      houseRoot.visible = BK.cover > 0.35;
    }, function () {
      BK.busy = false; setBookState('print'); refreshBookPages(); bookRaise();
    }); tw.book = true;
  }
  function bookRaise() {
    if (BK.busy || BK.state !== 'print') return;
    BK.busy = true;
    var f0 = BK.flat, p0 = BK.pitch, d0 = BK.dolly;
    var tw = tween(2.4, function (k) {
      BK.flat = f0 * (1 - k);
      BK.pitch = p0 + (0.82 - p0) * k;
      BK.dolly = d0 + (0.95 - d0) * k;
    }, function () { BK.busy = false; setBookState('live'); });
    tw.book = true;
  }
  function bookFold(cb, fast) {
    if (BK.busy || BK.state !== 'live') return;
    BK.busy = true;
    var f0 = BK.flat;
    var tw = tween(fast ? 0.9 : 1.7, function (k) { BK.flat = f0 + (1 - f0) * k; }, function () {
      BK.busy = false; setBookState('print'); if (cb) cb();
    });
    tw.book = true;
  }
  function bookShut() {
    if (BK.busy || BK.state === 'shut') return;
    hideCard();
    var closeCover = function () {
      BK.busy = true;
      var c0 = BK.cover;
      var tw = tween(1.25, function (k) { BK.cover = c0 * (1 - k); }, function () {
        BK.busy = false; setBookState('shut'); houseRoot.visible = false;
      });
      tw.book = true;
    };
    if (BK.state === 'live') {
      BK.busy = true;
      var f0 = BK.flat;
      var tw2 = tween(1.1, function (k) { BK.flat = f0 + (1 - f0) * k; }, function () {
        BK.busy = false; setBookState('print'); closeCover();
      });
      tw2.book = true;
    } else closeCover();
  }
  function bookTurn(dir, midCb) {
    if (BK.busy || BK.state === 'shut' || BK.state === 'off') return;
    BK.busy = true;
    leafHinge.visible = true;
    var from = dir > 0 ? 0 : Math.PI, to = dir > 0 ? Math.PI : 0;
    leafHinge.rotation.z = from;
    var flipped = false;
    var tw = tween(1.1, function (k) {
      leafHinge.rotation.z = from + (to - from) * k;
      bendLeaf(k);
      if (k >= 0.5 && !flipped) { flipped = true; if (midCb) midCb(); refreshBookPages(); }
    }, function () {
      leafHinge.visible = false; leafHinge.rotation.z = 0; bendLeaf(0); BK.busy = false;
    });
    tw.book = true;
  }

  /* ---------------- main loop ---------------- */
  var last = 0, time = 0;
  function loop(ts) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016); last = ts; time += dt;
    stepTweens(dt);
    stepTime(dt);
    if (!inst) return;
    var cam = BK.active ? camP : camO;
    if (S.turn && !S.dragging) { if (BK.active) BK.yaw -= dt * 0.22; else S.yawG -= dt * 0.22; }
    S.yaw += (S.yawG - S.yaw) * Math.min(1, dt * 7);
    S.pitch += (S.pitchG - S.pitch) * Math.min(1, dt * 7);
    S.zoom += (S.zoomG - S.zoom) * Math.min(1, dt * 8);
    var fitGoal = S.mode === 'arch' ? 1.55 : 1.18;
    S.fit += (fitGoal - S.fit) * Math.min(1, dt * 4);
    var cutGoal = S.mode === 'cut' ? 1 : 0, archGoal = S.mode === 'arch' ? 1 : 0;
    S.cutT += (cutGoal - S.cutT) * Math.min(1, dt * 4.5);
    S.archT += (archGoal - S.archT) * Math.min(1, dt * 4.5);
    if (Math.abs(cutGoal - S.cutT) < 0.002) S.cutT = cutGoal;
    if (Math.abs(archGoal - S.archT) < 0.002) S.archT = archGoal;
    var cf = S.cutT, af = S.archT;
    if (BK.active && BK.state === 'print') { cf = 0; }
    /* exploded view: staged so the eye can follow the order of assembly */
    (inst.arch || []).forEach(function (a, i) {
      var n = (inst.arch || []).length, st = n > 1 ? i / (n - 1) * 0.35 : 0;
      var k = Math.max(0, Math.min(1, (af - st) / (1 - 0.35))) ;
      k = k * k * (3 - 2 * k);
      a.obj.position.set(
        a.obj.userData.home.x + a.dir[0] * k,
        a.obj.userData.home.y + a.dir[1] * k,
        a.obj.userData.home.z + a.dir[2] * k);
    });
    if (inst.interior) inst.interior.visible = true;
    for (var u = 0; u < updaters.length; u++) updaters[u](time, dt);
    if (inst.tick) inst.tick(dt, time);
    /* house placement */
    if (BK.active) {
      var bs = BK.scale;
      houseRoot.position.set(PAGE_W / 2 + 0.2, 0.02, 0.3);
      houseRoot.scale.set(bs, bs * (1 - 0.94 * BK.flat), bs);
      /* the pop-up is glued to the page, so it turns to face the spread's default camera */
      houseRoot.rotation.y = BK_YAW0 - inst.group.rotation.y;
      coverHinge.rotation.z = Math.PI * BK.cover;
      var spread = BK.cover > 0.45;
      if (leftBlockG) leftBlockG.visible = spread;
      if (tabsG) tabsG.visible = spread;
      if (foldMesh) foldMesh.visible = spread;
      if (popupG) {
        var fs = (inst.card || inst.foot || inst.frame.size) * bs;
        popupG.visible = BK.cover > 0.35;
        popupCard.scale.set(fs * 1.1, fs * 1.1, 1);
        popupBlob.scale.set(fs * 1.0, fs * 1.0, 1);
        popupBlob.material.opacity = 1 - 0.55 * BK.flat;
      }
      bookCam();
    } else {
      houseRoot.position.set(0, 0, 0);
      houseRoot.scale.set(1, 1, 1);
      houseRoot.rotation.y = 0;
      frameCam();
    }
    houseRoot.updateMatrixWorld(true);
    cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    /* cut-away plane, expressed in the house's own frame */
    var cp = inst.cut || { n: [0, 0, -1], from: 9, to: 0 };
    var cLocal = new T.Plane(new T.Vector3(cp.n[0], cp.n[1], cp.n[2]).normalize(), cf > 0 ? lerp(cp.from, cp.to, easeIO(cf)) : 1e6);
    cutPlane.copy(cLocal).applyMatrix4(inst.group.matrixWorld);
    /* labels: parked in two columns clear of the model, with leaders back to the part */
    var labelsOn = houseRoot.visible && S.mode === 'arch' && af > 0.5 && (!BK.active || BK.cover > 0.6);
    var placed = [];
    if (labelsOn) {
      var vw = els.gl.clientWidth || 2, vh = els.gl.clientHeight || 2;
      var glr = els.gl.getBoundingClientRect(), avoid = [];
      (els.avoid || []).forEach(function (n) {
        var r = n.getBoundingClientRect();
        if (r.width > 4 && r.height > 4) avoid.push({ l: r.left - glr.left, r: r.right - glr.left, t: r.top - glr.top, b: r.bottom - glr.top });
      });
      var cc = new T.Vector3(0, inst.frame.cy, 0).applyMatrix4(inst.group.matrixWorld);
      var rgt = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
      var cA = cc.clone().project(cam), cB = cc.clone().addScaledVector(rgt, inst.frame.size * 0.66).project(cam);
      var cx = (cA.x * 0.5 + 0.5) * vw, halfW = Math.abs((cB.x - cA.x) * 0.5 * vw);
      (inst.arch || []).forEach(function (a) {
        if (!a._el) return;
        var p1 = project(a.anchor, cam);
        if (p1.behind) { a._el.style.display = 'none'; a._line.style.opacity = 0; a._dot.style.opacity = 0; return; }
        var side = p1.x >= cx ? 1 : -1;
        if (!a._w) { a._el.style.display = 'block'; a._w = a._el.offsetWidth || 180; }
        placed.push({ a: a, x1: p1.x, y1: p1.y, x: cx + side * (halfW + 26), y: p1.y, side: side, w: a._w });
      });
      /* on a phone there is no room beside the model, so the labels become a compact
         two-column list pinned to the screen edges, shared out evenly top to bottom */
      var compact = vw < 620, step = compact ? 32 : 48;
      if (compact) {
        placed.sort(function (p, q) { return p.y - q.y; });
        placed.forEach(function (p, i) { p.side = i % 2 ? 1 : -1; });
      }
      [1, -1].forEach(function (sd) {
        var col = placed.filter(function (p) { return p.side === sd; }).sort(function (p, q) { return p.y - q.y; });
        col.forEach(function (p) {
          if (compact) p.x = sd > 0 ? vw - p.w - 8 : p.w + 8;
          else p.x = Math.max(sd > 0 ? 12 : p.w + 12, Math.min(vw - (sd > 0 ? p.w + 12 : 12), p.x));
          var l = sd > 0 ? p.x : p.x - p.w;
          p.minY = 84; p.maxY = vh - 40;
          avoid.forEach(function (q) {
            if (l + p.w < q.l - 6 || l > q.r + 6) return;
            if (q.b < vh * 0.5) p.minY = Math.max(p.minY, q.b + 26); else p.maxY = Math.min(p.maxY, q.t - 26);
          });
        });
        for (var i = 0; i < col.length; i++) {
          col[i].y = Math.max(col[i].y, col[i].minY, i ? col[i - 1].y + step : -1e9);
        }
        for (var j = col.length - 1; j >= 0; j--) {
          col[j].y = Math.min(col[j].y, col[j].maxY);
          if (j > 0) col[j - 1].y = Math.min(col[j - 1].y, col[j].y - step);
        }
      });
    }
    placed.forEach(function (p) {
      var a = p.a, el = a._el;
      el.style.display = 'block';
      el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
      el.classList.toggle('right', p.side < 0);
      var ex = p.x - p.side * 8;
      a._line.setAttribute('d', 'M' + p.x1.toFixed(1) + ' ' + p.y1.toFixed(1) + ' L' + (ex - p.side * 22).toFixed(1) + ' ' + p.y.toFixed(1) + ' L' + ex.toFixed(1) + ' ' + p.y.toFixed(1));
      a._line.style.opacity = 1;
      a._dot.setAttribute('cx', p.x1.toFixed(1)); a._dot.setAttribute('cy', p.y1.toFixed(1)); a._dot.style.opacity = 1;
    });
    if (!labelsOn) {
      (inst.arch || []).forEach(function (a) {
        if (!a._el) return;
        a._el.style.display = 'none'; a._line.style.opacity = 0; a._dot.style.opacity = 0;
      });
    }
    /* hotspots */
    var hotsOn = houseRoot.visible && S.mode !== 'arch' && (!BK.active || (BK.state === 'live'));
    var av = new T.Vector3();
    (inst.toggles || []).forEach(function (t) {
      if (!t._el) return;
      var vis = hotsOn;
      for (var o = t.anchor; o && vis; o = o.parent) if (!o.visible) vis = false;
      if (vis && S.cutT > 0.4) { t.anchor.getWorldPosition(av); if (cutPlane.distanceToPoint(av) < 0) vis = false; }
      if (!vis) { t._el.style.display = 'none'; return; }
      var p = project(t.anchor, cam);
      if (p.behind) { t._el.style.display = 'none'; return; }
      t._el.style.display = 'block';
      t._el.style.left = p.x + 'px'; t._el.style.top = p.y + 'px';
    });
    /* info card leader */
    var cardLine = els.svg.querySelector('.cardline');
    if (S.cardAnchor && houseRoot.visible && els.card.classList.contains('show')) {
      if (!cardLine) {
        cardLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        cardLine.setAttribute('class', 'cardline');
        els.svg.appendChild(cardLine);
      }
      var pc = project(S.cardAnchor, cam);
      var r = els.card.getBoundingClientRect(), gr = els.gl.getBoundingClientRect();
      var tx = r.left - gr.left + 4, ty = r.top - gr.top + r.height / 2;
      cardLine.setAttribute('d', 'M' + pc.x.toFixed(1) + ' ' + pc.y.toFixed(1) + ' L' + (tx - 22).toFixed(1) + ' ' + ty.toFixed(1) + ' L' + tx.toFixed(1) + ' ' + ty.toFixed(1));
      cardLine.style.opacity = pc.behind ? 0 : 1;
    } else if (cardLine) cardLine.remove();
    renderer.render(scene, cam);
  }

  var Plate = window.Plate = {
    init: init, load: load, setMode: setMode, setTime: setTime, setZoom: setZoom, setView: setView,
    frontView: frontView, setTurn: setTurn, toggle: toggle, setToggle: setToggle, hideCard: hideCard,
    state: S, book: BK, enterBook: enterBook, exitBook: exitBook, bookOpen: bookOpen,
    bookRaise: bookRaise, bookFold: bookFold, bookShut: bookShut, bookTurn: bookTurn,
    refreshBookPages: refreshBookPages,
    onLoad: null, onToggle: null, onCard: null, onMode: null, onTime: null,
    get inst() { return inst; }
  };
})();

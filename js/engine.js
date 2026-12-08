/* Open House · Plate engine (v2) — isometric plate view + pop-up booklet scene.
   Shared by all houses. A house definition registers itself in window.HOUSES;
   build(H) returns an instance: { group, frame:{size, cy}, facadeMats,
   cutParts, interior, arch:[{obj,dir,label,sub,anchor,lo}], toggles, tick }. */
window.HOUSES = window.HOUSES || [];
(function () {
  'use strict';
  var T = window.THREE;
  var INK = 0x231e16;

  /* ---------------- canvas texture helpers ---------------- */
  function canvasTex(w, h, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  function wrapText(x, text, x0, y0, maxW, lh) {
    var words = text.split(' '), line = '', y = y0;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (x.measureText(test).width > maxW && line) { x.fillText(line, x0, y); line = words[i]; y += lh; }
      else line = test;
    }
    if (line) x.fillText(line, x0, y);
    return y + lh;
  }

  /* ---------------- model helpers (H) ---------------- */
  function mat(color, o) {
    o = o || {};
    return new T.MeshLambertMaterial({ color: color, map: o.map || null, transparent: !!o.transparent, opacity: o.opacity != null ? o.opacity : 1, side: o.side || T.FrontSide, emissive: 0x000000 });
  }
  function edges(mesh, ang) {
    var e = new T.LineSegments(new T.EdgesGeometry(mesh.geometry, ang || 25),
      new T.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.55 }));
    e.userData.isEdge = true; mesh.add(e); return e;
  }
  function finish(parent, m, o) {
    o = o || {};
    if (o.edge !== false) edges(m, o.edgeAngle);
    if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
    m.userData.home = m.position.clone();
    if (parent) parent.add(m);
    return m;
  }
  function box(p, w, h, d, color, x, y, z, o) {
    o = o || {};
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), o.mat || mat(color, o));
    m.position.set(x, y + h / 2, z);
    return finish(p, m, o);
  }
  function cyl(p, rt, rb, h, seg, color, x, y, z, o) {
    o = o || {};
    var mm = o.mat || mat(color, o);
    if (o.side) mm.side = o.side;
    var m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg, 1, !!o.openEnded,
      o.thetaStart || 0, o.thetaLength != null ? o.thetaLength : Math.PI * 2), mm);
    m.position.set(x, y + h / 2, z);
    return finish(p, m, o);
  }
  function cylSeg(p, r, h, seg, t0, tl, color, x, y, z, o) {
    o = o || {};
    var mm = o.mat || mat(color, o); mm.side = T.DoubleSide;
    var m = new T.Mesh(new T.CylinderGeometry(r, r, h, seg, 1, true, t0, tl), mm);
    m.position.set(x, y + h / 2, z);
    return finish(p, m, o);
  }
  function cone(p, r, h, seg, color, x, y, z, o) {
    o = o || {};
    var m = new T.Mesh(new T.ConeGeometry(r, h, seg), o.mat || mat(color, o));
    m.position.set(x, y + h / 2, z);
    return finish(p, m, o);
  }
  function sphere(p, r, color, x, y, z, o) {
    o = o || {};
    var m = new T.Mesh(new T.SphereGeometry(r, 14, 10), o.mat || mat(color, o));
    m.scale.set(o.sx || 1, o.sy || 1, o.sz || 1);
    m.position.set(x, y, z);
    return finish(p, m, o);
  }
  function plane(p, w, d, color, x, y, z, o) {
    o = o || {};
    var m = new T.Mesh(new T.PlaneGeometry(w, d), o.mat || mat(color, o));
    m.rotation.x = -Math.PI / 2;
    if (o.rz) m.rotation.z = o.rz;
    m.position.set(x, y, z);
    m.userData.home = m.position.clone();
    if (p) p.add(m);
    return m;
  }
  function disc(p, r, color, x, y, z, o) {
    o = o || {};
    var m = new T.Mesh(new T.CircleGeometry(r, 36), o.mat || mat(color, o));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z);
    m.userData.home = m.position.clone();
    if (p) p.add(m);
    return m;
  }
  function gable(p, w, h, d, color, x, y, z, o) {
    o = o || {};
    var s = new T.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
    var geo = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
    geo.translate(0, 0, -d / 2);
    var m = new T.Mesh(geo, o.mat || mat(color, o));
    m.position.set(x, y, z);
    return finish(p, m, o);
  }
  function archWall(p, w, h, d, color, aw, ah, x, y, z, o) {
    o = o || {};
    var s = new T.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
    var hole = new T.Path(), r = aw / 2;
    hole.moveTo(-r, 0); hole.lineTo(-r, ah - r);
    hole.absarc(0, ah - r, r, Math.PI, 0, true);
    hole.lineTo(r, 0); hole.closePath();
    s.holes.push(hole);
    var geo = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
    geo.translate(0, 0, -d / 2);
    var m = new T.Mesh(geo, o.mat || mat(color, o));
    m.position.set(x, y, z);
    return finish(p, m, o);
  }
  function group(p, x, y, z) {
    var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0);
    g.userData.home = g.position.clone();
    if (p) p.add(g);
    return g;
  }
  function anchor(parent, x, y, z) { var g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; }
  function shadow(p, w, d, x, z) {
    var t = canvasTex(128, 128, function (c) {
      var gr = c.createRadialGradient(64, 64, 8, 64, 64, 62);
      gr.addColorStop(0, 'rgba(35,30,22,0.30)'); gr.addColorStop(1, 'rgba(35,30,22,0)');
      c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
    });
    var m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.03, z); p.add(m); return m;
  }
  function tileTex(base, line, n) {
    return canvasTex(128, 128, function (c) {
      c.fillStyle = base; c.fillRect(0, 0, 128, 128);
      c.strokeStyle = line; c.lineWidth = 2;
      var s = 128 / (n || 4);
      for (var i = 0; i <= (n || 4); i++) {
        c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, 128); c.stroke();
        c.beginPath(); c.moveTo(0, i * s); c.lineTo(128, i * s); c.stroke();
      }
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(64, 0); c.lineTo(128, 64); c.lineTo(64, 128); c.lineTo(0, 64); c.closePath(); c.stroke();
    });
  }
  function grassTex() {
    return canvasTex(128, 128, function (c) {
      c.fillStyle = '#7d9c58'; c.fillRect(0, 0, 128, 128);
      c.strokeStyle = 'rgba(52,84,34,.5)'; c.lineWidth = 1.4;
      for (var i = 0; i < 130; i++) {
        var x = Math.random() * 128, y = Math.random() * 128;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + (Math.random() * 4 - 2), y - 4 - Math.random() * 3); c.stroke();
      }
      c.fillStyle = 'rgba(255,255,255,.16)';
      for (var j = 0; j < 26; j++) c.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    });
  }
  function brickTex() {
    return canvasTex(128, 128, function (c) {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, 128, 128);
      c.fillStyle = 'rgba(35,30,22,.10)';
      for (var y = 0; y < 8; y++) for (var x = 0; x < 4; x++) c.fillRect(x * 32 + (y % 2) * 16 - 16, y * 16, 30, 2);
    });
  }
  function latticeTex() {
    return canvasTex(128, 128, function (c) {
      c.fillStyle = '#e6dcc4'; c.fillRect(0, 0, 128, 128);
      c.strokeStyle = 'rgba(146,58,38,.55)'; c.lineWidth = 2;
      for (var i = -128; i < 256; i += 16) {
        c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 128, 128); c.stroke();
        c.beginPath(); c.moveTo(i + 128, 0); c.lineTo(i, 128); c.stroke();
      }
      c.fillStyle = 'rgba(146,58,38,.8)'; c.fillRect(0, 52, 128, 10); c.fillRect(0, 118, 128, 10);
      c.fillStyle = 'rgba(230,220,196,.9)';
      for (var k = 8; k < 128; k += 16) c.fillRect(k, 55, 5, 4);
    });
  }
  function carpetTex() {
    return canvasTex(128, 128, function (c) {
      c.fillStyle = '#a33327'; c.fillRect(0, 0, 128, 128);
      c.fillStyle = '#d98a2e';
      for (var i = 0; i < 128; i += 16) c.fillRect(i, 0, 3, 128);
      c.strokeStyle = '#f0e0b8'; c.lineWidth = 3; c.strokeRect(6, 6, 116, 116);
      c.fillStyle = '#f0e0b8'; c.fillRect(54, 54, 20, 20);
    });
  }
  function smoke(p, x, y, z, scale) {
    var grp = group(p, x, y, z), puffs = [];
    var tex = canvasTex(64, 64, function (c) {
      var gr = c.createRadialGradient(32, 32, 4, 32, 32, 30);
      gr.addColorStop(0, 'rgba(240,238,232,0.85)'); gr.addColorStop(1, 'rgba(240,238,232,0)');
      c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
    });
    for (var i = 0; i < 7; i++) {
      var sm = new T.SpriteMaterial({ map: tex, transparent: true, opacity: 0.55, depthWrite: false });
      var sp = new T.Sprite(sm); sp.userData.ph = i / 7; grp.add(sp); puffs.push(sp);
    }
    return {
      group: grp,
      update: function (dt) {
        if (!grp.visible) return;
        for (var i = 0; i < puffs.length; i++) {
          var s = puffs[i]; s.userData.ph += dt * 0.22;
          if (s.userData.ph > 1) s.userData.ph -= 1;
          var ph = s.userData.ph;
          s.position.set(Math.sin(ph * 5 + i) * 0.16 * scale, ph * 1.9 * scale, Math.cos(ph * 4 + i) * 0.1 * scale);
          var sc = (0.35 + ph * 1.05) * scale; s.scale.set(sc, sc, 1);
          s.material.opacity = 0.55 * Math.sin(Math.PI * Math.min(1, ph * 1.15));
        }
      }
    };
  }
  var H = {
    THREE: T, mat: mat, box: box, cyl: cyl, cylSeg: cylSeg, cone: cone, sphere: sphere,
    plane: plane, disc: disc, gable: gable, archWall: archWall, group: group, anchor: anchor,
    shadow: shadow, tileTex: tileTex, grassTex: grassTex, brickTex: brickTex,
    latticeTex: latticeTex, carpetTex: carpetTex, smoke: smoke, canvasTex: canvasTex
  };

  /* ---------------- engine state ---------------- */
  var els = null, renderer, scene, camO, camP, houseRoot, inst = null, def = null;
  var S = {
    yawG: 0.65, pitchG: 0.92, yaw: 0.65, pitch: 0.92, zoomG: 1, zoom: 1,
    turn: false, mode: 'normal', cutT: 0, archT: 0, wobble: 2.4, fit: 1.15,
    cardId: null, cardAnchor: null, dragging: false
  };
  var tweens = [];
  function tween(dur, set, done, ease) {
    var tw = { t: 0, dur: dur, set: set, done: done, ease: ease || easeIO };
    tweens.push(tw);
    return tw;
  }
  function easeIO(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function stepTweens(dt) {
    for (var i = tweens.length - 1; i >= 0; i--) {
      var tw = tweens[i]; tw.t += dt;
      var k = Math.min(1, tw.t / tw.dur);
      tw.set(tw.ease(k));
      if (k >= 1) { tweens.splice(i, 1); if (tw.done) tw.done(); }
    }
  }

  /* ---------------- booklet scene ---------------- */
  var BK = { active: false, state: 'off', cover: 0, flat: 1, busy: false, yaw: -0.55, pitch: 1.02, dist: 26, scale: 0.6 };
  var bookG = null, coverHinge = null, coverMesh = null, leafHinge = null, leafMesh = null;
  var rightPrint = null, leftPrint = null, leftBlockG = null, tabsG = null, foldMesh = null;
  var PAGE_W = 7.5, PAGE_D = 10.6;

  function basicMat(tex) { return new T.MeshBasicMaterial({ map: tex || null }); }
  function drawCover(d) {
    return canvasTex(512, 724, function (c, w, h) {
      c.fillStyle = d.cover || d.colors[0].css; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.strokeRect(18, 18, w - 36, h - 36);
      c.fillStyle = '#f6f1e4'; c.textAlign = 'center';
      c.font = '700 25px ui-monospace, Menlo, monospace';
      c.fillText('A POP-UP BOOKLET', w / 2, 92);
      c.font = '400 21px ui-monospace, Menlo, monospace';
      c.fillText('Houses around', w / 2, 168);
      c.fillText('the World', w / 2, 200);
      c.font = '700 34px ui-monospace, Menlo, monospace';
      wrapText(c, 'No. ' + d.no + ' · ' + d.title, w / 2 - 210, 268, 420, 44);
      /* white line skyline of little houses */
      c.strokeStyle = 'rgba(246,241,228,.95)'; c.lineWidth = 3; c.beginPath();
      var y0 = 520;
      c.moveTo(50, y0);
      var pts = [[50, 470], [85, 470], [85, 440], [118, 412], [151, 440], [151, 470], [196, 470], [196, 452], [262, 452], [262, 470], [300, 470], [300, 428], [330, 428], [330, 470], [372, 470], [372, 446], [404, 418], [436, 446], [436, 470], [462, 470]];
      pts.forEach(function (p) { c.lineTo(p[0], p[1]); });
      c.lineTo(462, y0); c.closePath(); c.stroke();
      c.fillRect(232, 452, 16, 18);
      /* paper tabs at the bottom edge */
      function tab(x, col, t1, t2) {
        c.fillStyle = col; c.fillRect(x, h - 74, 190, 56);
        c.fillStyle = '#231e16'; c.textAlign = 'left';
        c.font = '700 19px ui-monospace, Menlo, monospace'; c.fillText(t1, x + 14, h - 44);
        c.font = '400 14px ui-monospace, Menlo, monospace'; c.fillText(t2, x + 14, h - 24);
        c.textAlign = 'center';
      }
      tab(28, '#bfe3cf', 'Cut-out', 'see inside the house');
      tab(294, '#f6cf9f', 'Architecture', 'how it is built');
    });
  }
  var TOG = {};
  function drawLeftPage(d) {
    return canvasTex(512, 724, function (c, w, h) {
      /* drawn rotated 180°: this texture rides the cover's underside and
         lands face-up after the spine flip, which rotates it back */
      c.translate(w, h); c.rotate(Math.PI);
      c.fillStyle = '#f7f2e3'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#857d6e'; c.font = '400 15px ui-monospace, Menlo, monospace'; c.textAlign = 'left';
      c.fillText('HOUSES AROUND THE WORLD', 44, 58);
      c.fillStyle = '#231e16'; c.font = '700 92px ui-monospace, Menlo, monospace';
      c.fillText(d.no, 40, 168);
      c.font = '700 33px ui-monospace, Menlo, monospace';
      var y = wrapText(c, d.title, 44, 226, 424, 42);
      c.fillStyle = '#857d6e'; c.font = '400 19px ui-monospace, Menlo, monospace';
      c.fillText(d.place, 44, y + 6);
      c.fillStyle = '#231e16'; c.font = '400 17.5px ui-monospace, Menlo, monospace';
      y = wrapText(c, d.intro, 44, y + 48, 424, 26);
      y += 26;
      c.font = '700 17px ui-monospace, Menlo, monospace'; c.fillText('THINGS TO DO', 44, y); y += 32;
      c.font = '400 16.5px ui-monospace, Menlo, monospace';
      var daily = [], house = [];
      var tg = (TOG[d.id] || []);
      tg.forEach(function (t) { (t.grp === 'house' ? house : daily).push(t.label); });
      c.fillStyle = '#857d6e'; c.font = '700 14px ui-monospace, Menlo, monospace';
      c.fillText('DAILY LIFE', 44, y); c.fillText('THE HOUSE', 268, y); y += 26;
      c.fillStyle = '#231e16'; c.font = '400 16px ui-monospace, Menlo, monospace';
      var rows = Math.max(daily.length, house.length);
      for (var i = 0; i < rows; i++) {
        if (daily[i]) c.fillText('· ' + daily[i], 44, y);
        if (house[i]) c.fillText('· ' + house[i], 268, y);
        y += 25;
      }
      c.fillStyle = '#857d6e'; c.font = 'italic 400 16px ui-monospace, Menlo, monospace';
      c.fillText('Raise the house off the page,', 44, h - 84);
      c.fillText('then tap a line to set it going.', 44, h - 60);
    });
  }
  function drawRightPage(d) {
    return canvasTex(512, 724, function (c, w, h) {
      c.fillStyle = '#f7f2e3'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#857d6e'; c.font = '700 16px ui-monospace, Menlo, monospace'; c.textAlign = 'left';
      c.fillText(S.mode === 'cut' ? 'CUT-OUT · SEE INSIDE' : 'HOW IT IS BUILT', 44, 58);
      c.textAlign = 'right';
      c.fillText('No. ' + d.no, w - 44, 58);
      c.textAlign = 'left'; c.fillStyle = '#231e16'; c.font = 'italic 400 17px ui-monospace, Menlo, monospace';
      c.fillText('Fig. ' + d.no + ' — ' + d.title + ', taken apart.', 44, h - 44);
    });
  }
  function buildBook() {
    bookG = new T.Group(); scene.add(bookG);
    /* table */
    var woodTex = canvasTex(512, 512, function (c, w, h) {
      c.fillStyle = '#9a764e'; c.fillRect(0, 0, w, h);
      for (var i = 0; i < 7; i++) {
        c.fillStyle = i % 2 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.045)';
        c.fillRect(0, i * (h / 7), w, h / 7);
        c.fillStyle = 'rgba(60,38,18,.5)'; c.fillRect(0, i * (h / 7), w, 2);
      }
      c.strokeStyle = 'rgba(70,45,20,.16)'; c.lineWidth = 1;
      for (var j = 0; j < 60; j++) {
        c.beginPath(); var yy = Math.random() * h;
        c.moveTo(0, yy); c.bezierCurveTo(w * .3, yy + 4, w * .7, yy - 4, w, yy); c.stroke();
      }
    });
    woodTex.wrapS = woodTex.wrapT = T.RepeatWrapping; woodTex.repeat.set(3, 3);
    var table = new T.Mesh(new T.CircleGeometry(70, 40), new T.MeshLambertMaterial({ map: woodTex, color: 0xb08b5e }));
    table.rotation.x = -Math.PI / 2; table.rotation.z = 0.5; table.position.y = -0.95; bookG.add(table);
    /* page blocks + stacks */
    function pageBlock(x, topTex) {
      var g = new T.Group();
      var stack = new T.Mesh(new T.BoxGeometry(PAGE_W + 0.24, 0.12, PAGE_D + 0.24),
        new T.MeshLambertMaterial({ color: 0xd9d0ba }));
      stack.position.set(x, -0.2, 0); g.add(stack);
      var mats = [0xe9e2cf, 0xe9e2cf, 0xf7f2e3, 0xe9e2cf, 0xe9e2cf, 0xe9e2cf].map(function (col, i) {
        return i === 2 && topTex ? new T.MeshBasicMaterial({ map: topTex }) : new T.MeshLambertMaterial({ color: col });
      });
      var block = new T.Mesh(new T.BoxGeometry(PAGE_W, 0.14, PAGE_D), mats);
      block.position.set(x, -0.07, 0); g.add(block);
      bookG.add(g);
      return g;
    }
    leftBlockG = pageBlock(-PAGE_W / 2, null);
    pageBlock(PAGE_W / 2, null);
    /* printed plate on the right page (plane: known texture orientation) */
    rightPrint = new T.Mesh(new T.PlaneGeometry(PAGE_W - 0.15, PAGE_D - 0.15),
      new T.MeshBasicMaterial({}));
    rightPrint.geometry.rotateX(-Math.PI / 2);
    rightPrint.position.set(PAGE_W / 2, 0.006, 0); bookG.add(rightPrint);
    /* fold shadow */
    var foldTex = canvasTex(64, 8, function (c, w, h) {
      var gr = c.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, 'rgba(35,30,22,0)'); gr.addColorStop(0.5, 'rgba(35,30,22,0.20)'); gr.addColorStop(1, 'rgba(35,30,22,0)');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
    });
    foldMesh = new T.Mesh(new T.PlaneGeometry(1.6, PAGE_D), new T.MeshBasicMaterial({ map: foldTex, transparent: true, depthWrite: false }));
    foldMesh.rotation.x = -Math.PI / 2; foldMesh.position.set(0, 0.015, 0); bookG.add(foldMesh);
    /* paper tabs under the bottom edge */
    tabsG = new T.Group(); bookG.add(tabsG);
    [[2.1, 0xbfe3cf], [5.3, 0xf6cf9f]].forEach(function (tb) {
      var tab = new T.Mesh(new T.BoxGeometry(2.7, 0.05, 1.0), new T.MeshLambertMaterial({ color: tb[1] }));
      tab.position.set(tb[0], -0.12, PAGE_D / 2 + 0.42); tabsG.add(tab);
      var e = new T.LineSegments(new T.EdgesGeometry(tab.geometry, 25), new T.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.4 }));
      tab.add(e);
    });
    /* cover on a spine hinge */
    coverHinge = new T.Group(); coverHinge.position.set(0, 0.1, 0); bookG.add(coverHinge);
    coverMesh = new T.Mesh(new T.BoxGeometry(PAGE_W + 0.3, 0.1, PAGE_D + 0.3),
      [0x888888, 0x888888, 0xffffff, 0xf7f2e3, 0x888888, 0x888888].map(function (col) {
        return new T.MeshLambertMaterial({ color: col });
      }));
    coverMesh.position.set((PAGE_W + 0.3) / 2, 0.02, 0);
    coverHinge.add(coverMesh);
    /* the text page rides the cover's underside; it faces down while shut
       and lands face-up (rotated back to readable) when the cover opens */
    leftPrint = new T.Mesh(new T.PlaneGeometry(PAGE_W - 0.25, PAGE_D - 0.25),
      new T.MeshBasicMaterial({}));
    leftPrint.geometry.rotateX(Math.PI / 2);
    leftPrint.position.set((PAGE_W + 0.3) / 2, -0.045, 0);
    coverHinge.add(leftPrint);
    var ce = new T.LineSegments(new T.EdgesGeometry(coverMesh.geometry, 25), new T.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.5 }));
    coverMesh.add(ce);
    /* turning leaf */
    leafHinge = new T.Group(); leafHinge.position.set(0, 0.14, 0); leafHinge.visible = false; bookG.add(leafHinge);
    leafMesh = new T.Mesh(new T.PlaneGeometry(PAGE_W, PAGE_D), new T.MeshBasicMaterial({ side: T.DoubleSide }));
    leafMesh.geometry.rotateX(-Math.PI / 2);
    leafMesh.position.set(PAGE_W / 2, 0, 0);
    leafHinge.add(leafMesh);
    /* pencil */
    var pen = new T.Group(); pen.position.set(11.6, -0.78, 4.6); pen.rotation.y = -0.55; bookG.add(pen);
    var pb = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 5.4, 6), new T.MeshLambertMaterial({ color: 0xe8a812 }));
    pb.rotation.z = Math.PI / 2; pen.add(pb);
    var tip = new T.Mesh(new T.ConeGeometry(0.17, 0.8, 10), new T.MeshLambertMaterial({ color: 0xe8cf9e }));
    tip.rotation.z = -Math.PI / 2; tip.position.x = 3.1; pen.add(tip);
    var lead = new T.Mesh(new T.ConeGeometry(0.06, 0.3, 8), new T.MeshLambertMaterial({ color: 0x333333 }));
    lead.rotation.z = -Math.PI / 2; lead.position.x = 3.6; pen.add(lead);
    var fer = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 0.35, 10), new T.MeshLambertMaterial({ color: 0xb9bdc2 }));
    fer.rotation.z = Math.PI / 2; fer.position.x = -2.85; pen.add(fer);
    var era = new T.Mesh(new T.BoxGeometry(0.55, 0.3, 0.3), new T.MeshLambertMaterial({ color: 0xe58aa0 }));
    era.position.x = -3.25; pen.add(era);
    bookG.visible = false;
  }
  function refreshBookPages() {
    if (!bookG || !def) return;
    var coverTex = drawCover(def), leftTex = drawLeftPage(def), rightTex = drawRightPage(def);
    coverMesh.material[2].map = coverTex; coverMesh.material[2].needsUpdate = true;
    coverMesh.material[2].color = new T.Color(0xffffff);
    var sideCol = new T.Color(def.cover || def.colors[0].css);
    [0, 1, 3, 4, 5].forEach(function (i) { coverMesh.material[i].color = sideCol; });
    leftPrint.material.map = leftTex; leftPrint.material.needsUpdate = true;
    rightPrint.material.map = rightTex; rightPrint.material.needsUpdate = true;
    leafMesh.material.map = rightTex; leafMesh.material.needsUpdate = true;
  }

  /* ---------------- wobble ---------------- */
  function applyWobble(root, amt) {
    root.traverse(function (o) {
      if (o.userData.isEdge) {
        var pos = o.geometry.attributes.position;
        if (!o.userData.base) {
          o.userData.base = pos.array.slice();
          var seed = new Float32Array(pos.count);
          for (var i = 0; i < pos.count; i++) seed[i] = Math.random() * Math.PI * 2;
          o.userData.seed = seed;
        }
        var base = o.userData.base, seed = o.userData.seed, amp = amt * 0.011;
        for (var j = 0; j < pos.count; j++) {
          pos.array[j * 3] = base[j * 3] + Math.sin(seed[j] * 3.1) * amp;
          pos.array[j * 3 + 1] = base[j * 3 + 1] + Math.cos(seed[j] * 2.3) * amp;
          pos.array[j * 3 + 2] = base[j * 3 + 2] + Math.sin(seed[j] * 4.7 + 1) * amp;
        }
        pos.needsUpdate = true;
      }
    });
  }
  function setWobble(v) { S.wobble = v; if (inst) applyWobble(inst.group, v); }

  /* ---------------- scene setup ---------------- */
  function init(elsIn) {
    els = elsIn;
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    els.gl.appendChild(renderer.domElement);
    scene = new T.Scene();
    camO = new T.OrthographicCamera(-1, 1, 1, -1, -100, 200);
    camP = new T.PerspectiveCamera(33, 1, 0.1, 300);
    scene.add(new T.AmbientLight(0xfff4e0, 0.95));
    var sun = new T.DirectionalLight(0xffffff, 0.55); sun.position.set(6, 12, 7); scene.add(sun);
    var fill = new T.DirectionalLight(0xdfe8ff, 0.22); fill.position.set(-8, 5, -6); scene.add(fill);
    houseRoot = new T.Group(); scene.add(houseRoot);
    buildBook();
    resize();
    window.addEventListener('resize', resize);
    bindPointer();
    requestAnimationFrame(loop);
  }
  function resize() {
    if (!renderer) return;
    var w = els.gl.clientWidth || 2, h = els.gl.clientHeight || 2;
    renderer.setSize(w, h);
    camP.aspect = w / h; camP.updateProjectionMatrix();
    els.svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  }
  function frameCam() {
    var w = els.gl.clientWidth || 2, h = els.gl.clientHeight || 2, a = w / h;
    var size = inst ? inst.frame.size : 10, cy = inst ? inst.frame.cy : 2.2;
    var halfH = (size * S.fit / 2) / S.zoom, halfW = halfH * a;
    camO.left = -halfW; camO.right = halfW; camO.top = halfH; camO.bottom = -halfH;
    camO.updateProjectionMatrix();
    var cyaw = Math.cos(S.yaw), syaw = Math.sin(S.yaw);
    var cp = Math.cos(S.pitch), sp = Math.sin(S.pitch);
    var dir = new T.Vector3(syaw * cp, sp, cyaw * cp);
    camO.position.copy(dir.multiplyScalar(60));
    camO.up.set(-syaw * sp, cp, -cyaw * sp);
    camO.lookAt(0, cy, 0);
  }
  function bookCam() {
    var cyaw = Math.cos(BK.yaw), syaw = Math.sin(BK.yaw);
    var cp = Math.cos(BK.pitch), sp = Math.sin(BK.pitch);
    var dir = new T.Vector3(syaw * cp, sp, cyaw * cp);
    var tgt = new T.Vector3(0.7, 0, 0.4);
    camP.position.copy(tgt).add(dir.multiplyScalar(BK.dist));
    camP.up.set(0, 1, 0);
    camP.lookAt(tgt);
  }

  /* ---------------- loading houses ---------------- */
  function disposeDeep(o) {
    o.traverse(function (n) {
      if (n.geometry) n.geometry.dispose();
      if (n.material) (Array.isArray(n.material) ? n.material : [n.material]).forEach(function (m) {
        if (m.map) m.map.dispose(); m.dispose();
      });
    });
  }
  function load(d) {
    if (inst) { houseRoot.remove(inst.group); disposeDeep(inst.group); }
    def = d;
    inst = d.build(H);
    TOG[d.id] = inst.toggles || [];
    BK.scale = Math.max(0.48, Math.min(0.72, 6.6 / inst.frame.size));
    houseRoot.add(inst.group);
    S.mode = 'normal'; S.cutT = 0; S.archT = 0; S.cardId = null; S.cardAnchor = null;
    els.card.classList.remove('show'); els.labels.innerHTML = '';
    els.svg.innerHTML = ''; // stale leader lines from the previous house must not linger
    (inst.arch || []).forEach(function (a) {
      var div = document.createElement('div');
      div.className = 'alabel'; div.style.display = 'none';
      div.innerHTML = '<b></b><span></span>';
      div.querySelector('b').textContent = a.label;
      div.querySelector('span').textContent = a.sub;
      els.labels.appendChild(div); a._el = div;
      a._line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      a._line.setAttribute('stroke', '#231e16'); a._line.setAttribute('stroke-width', '1.2');
      a._line.setAttribute('stroke-dasharray', '4 3'); a._line.setAttribute('opacity', '0.75');
      els.svg.appendChild(a._line);
    });
    applyWobble(inst.group, S.wobble);
    S.yaw = S.yawG - 1.1; S.pitch = S.pitchG + 0.25;
    if (inst.onLoad) inst.onLoad();
    if (BK.active) refreshBookPages();
    return inst;
  }

  /* ---------------- modes / card ---------------- */
  function setMode(m) {
    S.mode = (S.mode === m) ? 'normal' : m;
    els.mCut.setAttribute('aria-pressed', S.mode === 'cut' ? 'true' : 'false');
    els.mArch.setAttribute('aria-pressed', S.mode === 'arch' ? 'true' : 'false');
    if (S.mode !== 'arch') hideCard();
    if (BK.active && BK.state === 'print') refreshBookPages();
    if (els.dailyWrap) els.dailyWrap.style.visibility = S.mode === 'arch' ? 'hidden' : 'visible';
  }
  function showCard(title, text, anchorObj, id) {
    els.cardTitle.textContent = title; els.cardText.textContent = text;
    els.card.classList.add('show');
    S.cardAnchor = anchorObj; S.cardId = id || null;
  }
  function hideCard() { els.card.classList.remove('show'); S.cardAnchor = null; S.cardId = null; }
  function toggleCard(id) { return S.cardId === id; }

  /* ---------------- book control ---------------- */
  function enterBook() {
    BK.active = true; BK.state = 'shut'; BK.cover = 0; BK.flat = 1; BK.busy = false;
    bookG.visible = true;
    houseRoot.visible = false;
    refreshBookPages();
    BK.yaw = -0.55; BK.pitch = 1.02;
    var d0 = 31; BK.dist = d0;
    tween(1.4, function (k) { BK.dist = d0 + (24 - d0) * k; });
    document.body.classList.add('inbook', 'book-shut');
  }
  function exitBook() {
    BK.active = false; BK.state = 'off';
    bookG.visible = false; houseRoot.visible = true;
    tweens = tweens.filter(function (t) { return !t.book; });
    document.body.classList.remove('inbook', 'book-shut', 'book-print', 'book-live');
  }
  function setBookState(st) {
    BK.state = st;
    document.body.classList.toggle('book-shut', st === 'shut');
    document.body.classList.toggle('book-print', st === 'print');
    document.body.classList.toggle('book-live', st === 'live');
  }
  function bookOpen() {
    if (BK.busy || BK.state !== 'shut') return;
    BK.busy = true;
    var c0 = BK.cover;
    var tw = tween(1.5, function (k) {
      BK.cover = c0 + (1 - c0) * k;
      houseRoot.visible = BK.cover > 0.3;
    }, function () {
      BK.busy = false; setBookState('print');
      refreshBookPages();
      bookRaise(); // opening the book raises the house off the page, like a real pop-up
    }); tw.book = true;
  }
  function bookRaise() {
    if (BK.busy || BK.state !== 'print') return;
    BK.busy = true;
    var f0 = BK.flat, p0 = BK.pitch, d0 = BK.dist;
    var tw = tween(2.6, function (k) {
      BK.flat = f0 * (1 - k);
      BK.pitch = p0 + (0.78 - p0) * k;
      BK.dist = d0 + (21.5 - d0) * k;
    }, function () { BK.busy = false; setBookState('live'); });
    tw.book = true;
  }
  function bookFold(cb, fast) {
    if (BK.busy || BK.state !== 'live') return;
    BK.busy = true;
    var f0 = BK.flat;
    var tw = tween(fast ? 1.0 : 1.8, function (k) { BK.flat = f0 + (1 - f0) * k; }, function () {
      BK.busy = false; setBookState('print');
      if (cb) cb();
    });
    tw.book = true;
  }
  function bookShut() {
    if (BK.busy || BK.state === 'shut') return;
    hideCard(); // a closed book is a clean book: no cards, no labels
    var closeCover = function () {
      BK.busy = true;
      var c0 = BK.cover;
      var tw = tween(1.3, function (k) { BK.cover = c0 * (1 - k); }, function () {
        BK.busy = false; setBookState('shut'); houseRoot.visible = false;
      });
      tw.book = true;
    };
    if (BK.state === 'live') {
      BK.busy = true;
      var f0 = BK.flat;
      var tw2 = tween(1.2, function (k) { BK.flat = f0 + (1 - f0) * k; }, function () {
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
    var tw = tween(1.05, function (k) {
      leafHinge.rotation.z = from + (to - from) * k;
      if (k >= 0.5 && !flipped) {
        flipped = true;
        if (midCb) midCb();
        refreshBookPages();
      }
    }, function () {
      leafHinge.visible = false; leafHinge.rotation.z = 0; BK.busy = false;
    });
    tw.book = true;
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
      if (BK.active) {
        BK.yaw -= dx * 0.005; BK.pitch = Math.max(0.3, Math.min(1.35, BK.pitch + dy * 0.004));
      } else {
        S.yawG -= dx * 0.0055;
        S.pitchG = Math.max(0.18, Math.min(1.35, S.pitchG + dy * 0.0042));
      }
    });
    function up() { S.dragging = false; }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', function (e) {
      e.preventDefault();
      if (BK.active) {
        BK.dist = Math.max(13, Math.min(40, BK.dist * (e.deltaY > 0 ? 1.09 : 0.92)));
        els.zPct.textContent = Math.round(24 / BK.dist * 100) + '%';
      } else {
        setZoom(S.zoomG * (e.deltaY > 0 ? 0.9 : 1.11));
      }
    }, { passive: false });
  }
  function setZoom(z) {
    S.zoomG = Math.max(0.55, Math.min(2.25, z));
    els.zPct.textContent = Math.round(S.zoomG * 100) + '%';
  }
  function frontView() {
    if (BK.active) { BK.yaw = -0.55; BK.pitch = 0.85; BK.dist = 22; return; }
    S.yawG = 0; S.pitchG = 0.62; S.turn = false;
  }
  function setTurn(on) { S.turn = on; }

  /* ---------------- projection helpers ---------------- */
  var _v = null;
  function project(obj, cam) {
    if (!_v) _v = new T.Vector3();
    obj.getWorldPosition(_v); _v.project(cam);
    var w = els.gl.clientWidth || 2, h = els.gl.clientHeight || 2;
    return { x: (_v.x * 0.5 + 0.5) * w, y: (-_v.y * 0.5 + 0.5) * h, behind: _v.z > 1 };
  }
  function svgLine(line, x1, y1, x2, y2, show) {
    if (!show) { line.setAttribute('opacity', '0'); return; }
    line.setAttribute('opacity', '0.75');
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', x2); line.setAttribute('y2', y2);
  }

  /* ---------------- main loop ---------------- */
  var last = 0;
  function loop(ts) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016); last = ts;
    stepTweens(dt);
    if (!inst) return;
    var cam = BK.active ? camP : camO;
    /* orbit easing */
    if (S.turn && !S.dragging) { if (BK.active) BK.yaw -= dt * 0.25; else S.yawG -= dt * 0.25; }
    S.yaw += (S.yawG - S.yaw) * Math.min(1, dt * 7);
    S.pitch += (S.pitchG - S.pitch) * Math.min(1, dt * 7);
    S.zoom += (S.zoomG - S.zoom) * Math.min(1, dt * 8);
    var fitGoal = S.mode === 'arch' ? 1.5 : 1.15; // exploded view pulls back so nothing is clipped
    S.fit += (fitGoal - S.fit) * Math.min(1, dt * 4);
    /* mode easing */
    var cutGoal = S.mode === 'cut' ? 1 : 0, archGoal = S.mode === 'arch' ? 1 : 0;
    S.cutT += (cutGoal - S.cutT) * Math.min(1, dt * 5);
    S.archT += (archGoal - S.archT) * Math.min(1, dt * 5);
    if (Math.abs(cutGoal - S.cutT) < 0.002) S.cutT = cutGoal;
    if (Math.abs(archGoal - S.archT) < 0.002) S.archT = archGoal;
    /* effective factors (book print overrides) */
    var cf = S.cutT, af = S.archT;
    if (BK.active && BK.state === 'print') {
      if (S.mode === 'arch') af = Math.max(af, BK.flat * 0.92);
      if (S.mode === 'cut') cf = Math.max(cf, BK.flat * 0.85);
    }
    if (BK.active && BK.state !== 'shut' && BK.flat > 0.02 && BK.state !== 'print') {
      af = Math.max(af, BK.flat * 0.92 * (S.mode === 'arch' ? 1 : 0));
      if (S.mode === 'cut') cf = Math.max(cf, BK.flat * 0.85);
    }
    (inst.cutParts || []).forEach(function (p) {
      var o = p.userData.cutOff || { x: 0, y: 2.4, z: 0 };
      p.position.set(p.userData.home.x + o.x * cf, p.userData.home.y + o.y * cf, p.userData.home.z + o.z * cf);
    });
    (inst.arch || []).forEach(function (a) {
      /* most cut parts are also arch parts: combine both offsets, otherwise
         this pass (running second) would reset the cut displacement to home */
      var co = a.obj.userData.cutOff;
      a.obj.position.set(
        a.obj.userData.home.x + a.dir[0] * af + (co ? co.x * cf : 0),
        a.obj.userData.home.y + a.dir[1] * af + (co ? co.y * cf : 0),
        a.obj.userData.home.z + a.dir[2] * af + (co ? co.z * cf : 0));
    });
    if (inst.interior) inst.interior.visible = cf > 0.03 || af > 0.03;
    if (inst.tick) inst.tick(dt);
    /* house placement */
    if (BK.active) {
      var bs = BK.scale;
      houseRoot.position.set(3.85, 0.12, 0.2);
      houseRoot.scale.set(bs, bs * (1 - 0.93 * BK.flat), bs);
      coverHinge.rotation.z = Math.PI * BK.cover;
      var spread = BK.cover > 0.45;
      if (leftBlockG) leftBlockG.visible = spread;
      if (tabsG) tabsG.visible = spread;
      if (foldMesh) foldMesh.visible = spread;
      bookCam();
    } else {
      houseRoot.position.set(0, 0, 0);
      houseRoot.scale.set(1, 1, 1);
      frameCam();
    }
    houseRoot.updateMatrixWorld(true);
    /* labels */
    var labelsOn = houseRoot.visible && S.mode === 'arch' && af > 0.45 &&
      (!BK.active || BK.cover > 0.6);
    (inst.arch || []).forEach(function (a) {
      if (!a._el) return;
      if (!labelsOn) { a._el.style.display = 'none'; svgLine(a._line, 0, 0, 0, 0, false); return; }
      var p1 = project(a.anchor, cam), p2 = project(a.obj, cam);
      if (p1.behind) { a._el.style.display = 'none'; svgLine(a._line, 0, 0, 0, 0, false); return; }
      var lx = p1.x + (a.lo ? a.lo[0] : 90), ly = p1.y + (a.lo ? a.lo[1] : -30);
      a._el.style.display = 'block';
      a._el.style.left = lx + 'px'; a._el.style.top = ly + 'px';
      svgLine(a._line, p1.x, p1.y, lx, ly, true);
    });
    /* info card leader */
    var cardLine = els.svg.querySelector('.cardline');
    if (S.cardAnchor && houseRoot.visible && els.card.classList.contains('show')) {
      if (!cardLine) {
        cardLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        cardLine.setAttribute('class', 'cardline');
        cardLine.setAttribute('stroke', '#231e16'); cardLine.setAttribute('stroke-width', '1.2');
        cardLine.setAttribute('stroke-dasharray', '4 3');
        els.svg.appendChild(cardLine);
      }
      var pc = project(S.cardAnchor, cam);
      var r = els.card.getBoundingClientRect(), gr = els.gl.getBoundingClientRect();
      svgLine(cardLine, pc.x, pc.y, r.left - gr.left + 6, r.top - gr.top + r.height / 2, !pc.behind);
    } else if (cardLine) {
      cardLine.remove();
    }
    renderer.render(scene, cam);
  }

  window.Plate = {
    H: H,
    init: init, load: load, setMode: setMode, showCard: showCard, hideCard: hideCard,
    toggleCard: toggleCard, setZoom: setZoom, frontView: frontView, setTurn: setTurn,
    setWobble: setWobble, state: S,
    book: BK, enterBook: enterBook, exitBook: exitBook, bookOpen: bookOpen,
    bookRaise: bookRaise, bookFold: bookFold, bookShut: bookShut, bookTurn: bookTurn,
    setBookScale: function (s) { BK.scale = s; },
    refreshBookPages: refreshBookPages,
    _testPages: function (d, toggles) {
      TOG[d.id] = toggles || [];
      return [drawCover(d), drawLeftPage(d), drawRightPage(d)].map(function (t) { return t.image.width + 'x' + t.image.height; });
    }
  };
})();

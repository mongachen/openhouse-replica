/* House 4: Marrakech riad */
window.HOUSES = window.HOUSES || [];
window.HOUSES.push({
  id: 'riad', no: '4', nav: 'Riad', title: 'Marrakech riad',
  place: 'THE MEDINA · MARRAKECH · MOROCCO', cover: '#7a4a63',
  zh: {
    nav: '马拉喀什里亚德', title: '马拉喀什里亚德', place: '摩洛哥 · 马拉喀什 · 老城',
    intro: '马拉喀什老城里的一座里亚德：从巷子里看，它几乎什么都不给你——一堵素土墙，一扇矮门。进了门，房子把背留给街道，把一切都朝向内院：橘子树、瓷砖和水声，安静得像屏住的一口气。'
  },
  intro: 'A riad in the Marrakech medina: from the alley you see almost nothing — a plain earth wall and one low door. Inside, the house turns its back on the street and opens everything onto a courtyard of orange trees, tilework and water, private as a held breath.',
  colors: [
    { name: 'tadelakt sand', zh: { name: '塔德拉克沙色' }, css: '#c8a37e', val: 0xc8a37e },
    { name: 'terracotta', zh: { name: '陶土红' }, css: '#b06a44', val: 0xb06a44 },
    { name: 'rose', zh: { name: '玫瑰粉' }, css: '#d9a08a', val: 0xd9a08a },
    { name: 'olive', zh: { name: '橄榄绿' }, css: '#9a9a6d', val: 0x9a9a6d },
    { name: 'chalk', zh: { name: '白垩白' }, css: '#ece2cd', val: 0xece2cd }
  ],
  build: function (H) {
    var T = H.THREE, g = H.group(null, 0, 0, 0); g.rotation.y = 0.6;

    /* ---------- base board ---------- */
    var base = H.group(g, 0, 0, 0);
    var groundM = H.mat(0xd8c8a6, { maps: H.TX.cobble({ n: 7, rows: 7, tint: 'rg', joint: '#b0a084' }), rough: 0.94 });
    H.setRepeat(groundM, 4, 4);
    var rimM = H.mat(0x7a6a56, { rough: 0.8 });
    H.cyl(base, 4.62, 4.62, 0.42, 72, 0, 0, -0.42, 0, { mat: [rimM, groundM, rimM] });
    H.contact(base, 7.2, 7.2, 0.15, 0.15, { y: 0.012, a: 0.36 });
    /* the alley in front of the door */
    var alleyM = H.mat(0xbfae90, { maps: H.TX.cobble({ n: 5, rows: 5, tint: 'ra', joint: '#8d8068' }), rough: 0.95 });
    H.setRepeat(alleyM, 2, 1.5);
    H.box(base, 2.2, 0.03, 1.3, 0, 0, 0, 3.75, { mat: alleyM });
    var stepM = H.mat(0xa69a86, { maps: H.TX.stone({ tint: 'rs' }), rough: 0.9 });
    H.setRepeat(stepM, 1, 0.4);
    H.box(base, 1.36, 0.12, 0.46, 0, 0, 0, 3.23, { mat: stepM });

    /* ---------- dimensions ---------- */
    var O = 3.0, WT = 0.36, WH = 4.3, C = 1.4, AT = 0.24, FL = 2.3, RT = 0.22, FLT = 0.16;

    /* ---------- materials ---------- */
    var wallMat = H.shellMat(0xcf9a72, { maps: H.TX.plaster({ base: '#ffffff', tint: 'rw' }), rough: 0.9, normalScale: 0.22 });
    H.setRepeat(wallMat, 2.4, 2.4);
    var arcMat = H.shellMat(0xf0e7d3, { maps: H.TX.plaster({ base: '#ffffff', tint: 'ra' }), rough: 0.92, normalScale: 0.3 });
    H.setRepeat(arcMat, 2.4, 2.4);
    var roofMat = H.shellMat(0xffffff, { maps: H.TX.tile({ n: 4, rows: 4, tint: 'rt', base: '#c98a5e', joint: '#8f5f42' }), rough: 0.92 });
    H.setRepeat(roofMat, 0.9, 0.9);
    var floorMat = H.shellMat(0xd8c4a4, { maps: H.TX.plaster({ base: '#ffffff', tint: 'rf' }), rough: 0.95 });
    H.setRepeat(floorMat, 2.4, 2.4);
    var zelS = H.shellMat(0xffffff, { maps: H.TX.zellige({ tint: 'zs' }), rough: 0.5 });
    H.setRepeat(zelS, 1, 0.4);
    var woodS = H.shellMat(0x7a4f2c, { maps: H.TX.wood({ boards: 4, tint: 'wd' }), rough: 0.78 });
    H.setRepeat(woodS, 1, 1);
    var brassS = H.shellMat(0xb88a2e, { rough: 0.42, metal: 0.7 });
    var darkS = H.shellMat(0x2a2118, { rough: 0.9 });
    var copeM = H.shellMat(0xffffff, { rough: 0.42 });
    var bandM = H.shellMat(0xdcc8a6, { rough: 0.9 });
    var plinthM = H.shellMat(0x8d725c, { rough: 0.93 });
    var lantM = H.shellMat(0x8a6a1f, { rough: 0.5, metal: 0.6, emissive: 0xffb45e, emissiveIntensity: 0 });
    var capM = H.mat(0x6e5a49, { rough: 0.95 });

    /* ---------- local geometry helpers (all UVs in world units) ---------- */
    function panel(p, w, h, d, x, y, z, o) {           /* upright slab standing on y */
      var s = new T.Shape();
      s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
      var geo = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
      geo.translate(0, 0, -d / 2);
      return H.mesh(p, geo, o.mat, x, y, z, o);
    }
    function hsWall(p, w, h, d, r, jw, yc, x, y, z, o) {   /* wall with a horseshoe-arch opening */
      var s = new T.Shape();
      s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
      var sq = Math.sqrt(r * r - jw * jw), beta = Math.atan2(sq, jw), hole = new T.Path();
      hole.moveTo(-jw, 0); hole.lineTo(-jw, yc - sq);
      hole.absarc(0, yc, r, Math.PI + beta, -beta, true);
      hole.lineTo(jw, 0); hole.closePath();
      s.holes.push(hole);
      var geo = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 16 });
      geo.translate(0, 0, -d / 2);
      return H.mesh(p, geo, o.mat, x, y, z, o);
    }
    function slabGeo(w, d, t, hw, hd) {                 /* horizontal slab, optional rectangular hole */
      var s = new T.Shape();
      s.moveTo(-w / 2, -d / 2); s.lineTo(w / 2, -d / 2); s.lineTo(w / 2, d / 2); s.lineTo(-w / 2, d / 2); s.closePath();
      if (hw) {
        var h = new T.Path();
        h.moveTo(-hw / 2, -hd / 2); h.lineTo(-hw / 2, hd / 2); h.lineTo(hw / 2, hd / 2); h.lineTo(hw / 2, -hd / 2); h.closePath();
        s.holes.push(h);
      }
      var geo = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      return geo;
    }
    function cap(parent, w, h, x, y) {                   /* section poché, hidden inside the wall until the cut passes */
      return H.mesh(parent, new T.PlaneGeometry(w, h), capM, x, y + h / 2, 0.09, { cast: false, receive: false });
    }
    function lantern(p, x, y, z, s) {                     /* origin = the hanging point */
      var l = H.group(p, x, y, z); l.scale.setScalar(s || 1);
      H.cyl(l, 0.008, 0.008, 0.22, 4, 0, 0, -0.22, 0, { mat: darkS });
      H.lathe(l, [[0, 0], [0.05, 0.02], [0.09, 0.1], [0.09, 0.2], [0.05, 0.28], [0.02, 0.32], [0, 0.33]], 8, 0, 0, -0.55, 0, { mat: lantM });
      return l;
    }

    /* ---------- shell: outer walls ---------- */
    var shellG = H.group(g, 0, 0, 0);
    panel(shellG, O * 2, WH, WT, 0, 0, -O + WT / 2, { mat: wallMat });
    panel(shellG, WT, WH, O * 2 - WT * 2, -O + WT / 2, 0, 0, { mat: wallMat });
    panel(shellG, WT, WH, O * 2 - WT * 2, O - WT / 2, 0, 0, { mat: wallMat });
    cap(shellG, WT, WH, -O + WT / 2, 0); cap(shellG, WT, WH, O - WT / 2, 0);
    /* a plinth course and a cornice band, so the blank walls read as built masonry rather than a crate */
    [-O - 0.03, O + 0.03].forEach(function (x) {
      H.box(shellG, 0.06, 0.46, O * 2 + 0.12, 0, x, 0, 0, { mat: plinthM });
      H.box(shellG, 0.05, 0.13, O * 2 + 0.1, 0, x, 4.0, 0, { mat: bandM });
    });
    H.box(shellG, O * 2 + 0.12, 0.46, 0.06, 0, 0, 0, -O - 0.03, { mat: plinthM });
    H.box(shellG, O * 2 + 0.1, 0.13, 0.05, 0, 0, 4.0, -O - 0.025, { mat: bandM });
    H.box(shellG, O * 2 + 0.1, 0.13, 0.05, 0, 0, 4.0, O + 0.025, { mat: bandM });
    /* the few high ventilation slits an earthen wall is allowed */
    [-1, 1].forEach(function (sx) {
      [-1.6, 0, 1.6].forEach(function (sz) {
        H.box(shellG, 0.04, 0.42, 0.13, 0, sx * (O + 0.005), 3.2, sz, { mat: darkS });
      });
    });

    /* ---------- shell: the plain street wall, its horseshoe door and two lattice windows ---------- */
    var frontG = H.group(g, 0, 0, O - WT / 2);
    hsWall(frontG, O * 2, WH, WT, 0.62, 0.52, 1.5, 0, 0, 0, { mat: wallMat });
    H.box(frontG, 1.32, 0.44, 0.1, 0, 0, 1.87, 0, { mat: zelS });
    var doorPivot = H.group(frontG, -0.47, 0, 0);
    H.box(doorPivot, 1.0, 1.85, 0.09, 0, 0.47, 0.02, 0, { mat: woodS });
    H.box(doorPivot, 1.0, 0.09, 0.11, 0, 0.47, 0.02, 0, { mat: brassS });
    H.box(doorPivot, 1.0, 0.09, 0.11, 0, 0.47, 1.72, 0, { mat: brassS });
    var studs = [];
    for (var si = 0; si < 4; si++) for (var sj = 0; sj < 3; sj++) studs.push({ p: [0.16 + si * 0.23, 0.42 + sj * 0.5, 0.05] });
    H.inst(doorPivot, new T.SphereGeometry(0.034, 8, 6), brassS, studs, { cast: false });
    var knocker = new T.Mesh(new T.TorusGeometry(0.07, 0.016, 8, 16), brassS);
    knocker.position.set(0.84, 0.98, 0.06); doorPivot.add(knocker);
    [-1.75, 1.75].forEach(function (wx) {
      H.box(frontG, 0.74, 0.8, 0.07, 0, wx, 2.42, 0.2, { mat: woodS });
      H.box(frontG, 0.6, 0.66, 0.03, 0, wx, 2.49, 0.225, { mat: darkS });
      var bars = [];
      for (var bi = 0; bi < 5; bi++) {
        bars.push({ p: [wx - 0.24 + bi * 0.12, 2.82, 0.25] });
        bars.push({ p: [wx, 2.57 + bi * 0.12, 0.25], r: [0, 0, Math.PI / 2] });
      }
      H.inst(frontG, new T.BoxGeometry(0.028, 0.66, 0.028), woodS, bars, { cast: false });
    });
    /* a lantern hangs over the street door */
    H.box(frontG, 0.05, 0.05, 0.4, 0, 1.55, 2.9, 0.34, { mat: darkS });
    lantern(frontG, 1.55, 2.9, 0.44, 1.15);

    /* ---------- shell: the arcade that rings the courtyard ---------- */
    var arcG = H.group(g, 0, 0, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) {
      panel(arcG, AT, WH, AT, p[0] * (C + AT / 2), 0, p[1] * (C + AT / 2), { mat: arcMat });
    });
    function arcadeSide(ry, x, z) {
      var s = H.group(arcG, x, 0, z); s.rotation.y = ry;
      panel(s, 0.2, WH, AT, 0, 0, 0, { mat: arcMat });                    /* central pier, full height */
      [-0.75, 0.75].forEach(function (cx) {
        hsWall(s, 1.3, FL, AT, 0.5, 0.42, 1.25, cx, 0, 0, { mat: arcMat });
        hsWall(s, 1.3, WH - FL, AT, 0.42, 0.34, 1.0, cx, FL, 0, { mat: arcMat });
        H.box(s, 0.84, 0.42, 0.08, 0, cx, FL + 0.02, 0, { mat: zelS });   /* balustrade */
        lantern(s, cx, 1.75, 0, 1);
      });
      /* zellige on the piers, a frieze under the first-floor cornice */
      H.box(s, 0.5, 1.0, 0.03, 0, 0, 0.04, AT / 2 + 0.015, { mat: zelS });
      [-1.28, 1.28].forEach(function (px) { H.box(s, 0.24, 1.0, 0.03, 0, px, 0.04, AT / 2 + 0.015, { mat: zelS }); });
      H.box(s, C * 2, 0.2, 0.03, 0, 0, FL - 0.24, AT / 2 + 0.015, { mat: zelS });
      return s;
    }
    arcadeSide(0, 0, -(C + AT / 2));
    arcadeSide(Math.PI, 0, C + AT / 2);
    arcadeSide(Math.PI / 2, -(C + AT / 2), 0);
    arcadeSide(-Math.PI / 2, C + AT / 2, 0);
    /* upper floor of the room ring */
    H.mesh(arcG, slabGeo((O - WT) * 2, (O - WT) * 2, FLT, (C + AT) * 2, (C + AT) * 2), floorMat, 0, FL, 0);
    /* a wire of lanterns across the court */
    H.cyl(arcG, 0.01, 0.01, C * 2, 5, 0, 0, 3.95 - C, -0.35, { rz: Math.PI / 2, mat: darkS });
    [-0.7, 0, 0.7].forEach(function (lx) { lantern(arcG, lx, 3.94, -0.35, 1.3); });
    cap(arcG, AT, WH, -(C + AT / 2), 0); cap(arcG, AT, WH, C + AT / 2, 0);
    cap(arcG, (O - WT) - (C + AT), FLT, -((O - WT) + (C + AT)) / 2, FL);
    cap(arcG, (O - WT) - (C + AT), FLT, ((O - WT) + (C + AT)) / 2, FL);

    /* ---------- shell: flat roof terrace, parapets, green tile coping, pergola ---------- */
    var roofG = H.group(g, 0, WH, 0);
    H.mesh(roofG, slabGeo(O * 2, O * 2, RT, C * 2, C * 2), [roofMat, wallMat], 0, 0, 0);
    panel(roofG, O * 2, 0.5, 0.2, 0, RT, -O + 0.1, { mat: wallMat });
    panel(roofG, O * 2, 0.5, 0.2, 0, RT, O - 0.1, { mat: wallMat });
    panel(roofG, 0.2, 0.5, O * 2 - 0.4, -O + 0.1, RT, 0, { mat: wallMat });
    panel(roofG, 0.2, 0.5, O * 2 - 0.4, O - 0.1, RT, 0, { mat: wallMat });
    panel(roofG, C * 2 + 0.28, 0.34, 0.14, 0, RT, -C - 0.07, { mat: wallMat });
    panel(roofG, C * 2 + 0.28, 0.34, 0.14, 0, RT, C + 0.07, { mat: wallMat });
    panel(roofG, 0.14, 0.34, C * 2, -C - 0.07, RT, 0, { mat: wallMat });
    panel(roofG, 0.14, 0.34, C * 2, C + 0.07, RT, 0, { mat: wallMat });
    var cope = [], cr = H.rnd(77);
    function copeRun(x0, z0, x1, z1) {
      var len = Math.sqrt((x1 - x0) * (x1 - x0) + (z1 - z0) * (z1 - z0)), n = Math.round(len / 0.19);
      var ry = Math.atan2(-(z1 - z0), x1 - x0);
      for (var i = 0; i < n; i++) {
        var k = (i + 0.5) / n, v = cr();
        cope.push({ p: [x0 + (x1 - x0) * k, RT + 0.535, z0 + (z1 - z0) * k], r: [0, ry, 0], c: v > 0.3 ? 0x2f6f5a : (v > 0.1 ? 0x3f8068 : 0x275a4e) });
      }
    }
    copeRun(-3.0, -2.9, 3.0, -2.9); copeRun(-3.0, 2.9, 3.0, 2.9);
    copeRun(-2.9, -2.9, -2.9, 2.9); copeRun(2.9, -2.9, 2.9, 2.9);
    H.inst(roofG, new T.BoxGeometry(0.17, 0.07, 0.3), copeM, cope);
    var perg = H.group(roofG, -1.5, RT, -2.2);
    [[-0.95, -0.55], [0.95, -0.55], [-0.95, 0.55], [0.95, 0.55]].forEach(function (p) {
      H.cyl(perg, 0.05, 0.06, 1.2, 8, 0, p[0], 0, p[1], { mat: woodS });
    });
    for (var pi = -2; pi <= 2; pi++) H.box(perg, 2.3, 0.06, 0.09, 0, 0, 1.2, pi * 0.3, { mat: woodS });
    /* potted plants and a bench, so the terrace is not an empty ring */
    var tLeafM = H.shellMat(0x5d8a46, { rough: 0.9 });
    [[2.15, -2.2, 41], [-2.25, 2.15, 42], [2.2, 2.1, 43]].forEach(function (p) {
      H.lathe(roofG, [[0, 0], [0.17, 0], [0.22, 0.07], [0.25, 0.26], [0.22, 0.29], [0.2, 0.26], [0, 0.26]], 14, 0, p[0], RT, p[1], { mat: plinthM });
      H.blob(roofG, 0.27, 0, p[0], RT + 0.5, p[1], { mat: tLeafM, sy: 0.9, seed: p[2], detail: 2 });
    });
    H.box(roofG, 0.34, 0.06, 1.3, 0, 2.25, RT + 0.3, 0, { mat: woodS });
    H.box(roofG, 0.06, 0.3, 0.06, 0, 2.25, RT, -0.52, { mat: woodS });
    H.box(roofG, 0.06, 0.3, 0.06, 0, 2.25, RT, 0.52, { mat: woodS });
    cap(roofG, O - C, RT, -(O + C) / 2, 0); cap(roofG, O - C, RT, (O + C) / 2, 0);
    cap(roofG, 0.2, 0.5, -O + 0.1, RT); cap(roofG, 0.2, 0.5, O - 0.1, RT);
    cap(roofG, 0.14, 0.34, -C - 0.07, RT); cap(roofG, 0.14, 0.34, C + 0.07, RT);

    /* ---------- interior: floors ---------- */
    var inner = H.group(g, 0, 0, 0);
    var roomM = H.mat(0xffffff, { maps: H.TX.tile({ n: 6, rows: 6, tint: 'rf' }), rough: 0.85 });
    H.setRepeat(roomM, 4, 4);
    H.plane(inner, (O - WT) * 2, (O - WT) * 2, 0, 0, 0.02, 0, { mat: roomM });
    var zelF = H.mat(0xffffff, { maps: H.TX.zellige({ tint: 'zf' }), rough: 0.5 });
    H.setRepeat(zelF, 3, 3);
    H.plane(inner, C * 2, C * 2, 0, 0, 0.04, 0, { mat: zelF });

    /* ---------- interior: the fountain ---------- */
    var fount = H.group(inner, 0, 0.04, 0);
    var basM = H.mat(0xffffff, { maps: H.TX.zellige({ tint: 'zb', base: '#2f6f6a' }), rough: 0.45 });
    H.setRepeat(basM, 8, 1.2);
    H.lathe(fount, [[0, 0], [0.62, 0], [0.67, 0.05], [0.6, 0.1], [0.58, 0.4], [0.66, 0.44], [0.66, 0.5], [0.54, 0.5], [0.52, 0.42], [0.5, 0.16], [0, 0.16]], 28, 0, 0, 0, 0, { mat: basM });
    var wm = H.TX.water();
    var waterM = H.mat(0x3d6f78, { maps: wm, rough: 0.08, metal: 0.05, envI: 1.4, transparent: true, opacity: 0.9, normalScale: 0.6 });
    H.setRepeat(waterM, 2, 2);
    var water = H.disc(fount, 0.52, 0, 0, 0.4, 0, { mat: waterM });
    water.receiveShadow = true;
    water.userData.update = function (t) { wm.normalMap.offset.set(t * 0.012, t * 0.02); wm.map.offset.set(t * 0.006, t * 0.01); };
    var stoneM = H.mat(0xe4dac4, { rough: 0.6 });
    H.lathe(fount, [[0, 0.16], [0.16, 0.16], [0.12, 0.22], [0.08, 0.3], [0.08, 0.52], [0.24, 0.58], [0.27, 0.64], [0.24, 0.66], [0.1, 0.6], [0.05, 0.7], [0.05, 0.78], [0, 0.8]], 20, 0, 0, 0, 0, { mat: stoneM });
    var jetM = H.mat(0xd6efe9, { rough: 0.1, transparent: true, opacity: 0.7 });
    var jet = H.cone(fount, 0.06, 0.42, 10, 0, 0, 0.8, 0, { mat: jetM }); jet.visible = false;
    var ripples = [];
    [0.2, 0.36].forEach(function (r) {
      var ring = new T.Mesh(new T.RingGeometry(r, r + 0.035, 28), H.mat(0xe8f6f2, { transparent: true, opacity: 0.6, side: T.DoubleSide, rough: 0.2 }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.41; ring.visible = false; fount.add(ring); ripples.push(ring);
    });

    /* ---------- interior: orange trees and potted plants ---------- */
    var treesG = H.group(inner, 0, 0, 0);
    var fruitMat = H.mat(0x7fae4e, { rough: 0.55 });
    var potM = H.mat(0xb06a44, { maps: H.TX.plaster({ base: '#ffffff', tint: 'rp' }), rough: 0.85 });
    H.setRepeat(potM, 2, 1);
    var soilM = H.mat(0x4a3626, { rough: 1 });
    var leafM = H.mat(0x5d8a46, { rough: 0.9 });
    function planter(p, x, z, s, y) {
      var pot = H.group(p, x, y == null ? 0.04 : y, z); pot.scale.setScalar(s || 1);
      H.lathe(pot, [[0, 0], [0.2, 0], [0.26, 0.08], [0.3, 0.3], [0.27, 0.34], [0.24, 0.34], [0.22, 0.3], [0, 0.3]], 16, 0, 0, 0, 0, { mat: potM });
      H.disc(pot, 0.22, 0, 0, 0.305, 0, { mat: soilM });
      return pot;
    }
    [[-0.92, -0.92, 31], [0.92, 0.92, 47]].forEach(function (p) {
      planter(treesG, p[0], p[1]);
      H.tree(treesG, p[0], p[1], { h: 1.75, r: 0.5, leaf: 0x4f7d3a, leaf2: 0x6f9a48, trunk: 0x6b4a2a, trunkR: 0.07, lean: 0.03, n: 8, seed: p[2], fruit: 0x7fae4e, fruitN: 9, fruitMat: fruitMat });
    });
    [[-0.92, 0.92], [0.92, -0.92]].forEach(function (p, i) {
      var pl = planter(inner, p[0], p[1], 0.8);
      H.blob(pl, 0.3, 0, 0, 0.55, 0, { mat: leafM, sy: 0.85, seed: 60 + i, detail: 2 });
      H.blob(pl, 0.2, 0, 0.12, 0.78, 0.06, { mat: leafM, sy: 0.9, seed: 70 + i, detail: 2 });
    });

    /* ---------- interior: carpets ---------- */
    var carpets = H.group(inner, 0, 0, 0); carpets.visible = false;
    var rugA = H.mat(0xffffff, { maps: H.TX.rug({ tint: 'r1' }), rough: 0.95 });
    var rugB = H.mat(0xffffff, { maps: H.TX.rug({ tint: 'r2', base: '#2f5d63', a: '#e2b24a', b: '#9c3327' }), rough: 0.95 });
    H.plane(carpets, 0.85, 2.2, 0, -0.95, 0.06, 0, { mat: rugA });
    H.plane(carpets, 0.85, 2.2, 0, 0.95, 0.065, 0, { mat: rugB });
    H.plane(carpets, 1.7, 0.8, 0, 0.95, 0.06, -2.14, { mat: rugA });
    H.plane(carpets, 0.8, 1.7, 0, -2.14, 0.06, -0.5, { mat: rugB });

    /* ---------- interior: furniture ---------- */
    var woodM = H.mat(0x7a4f2c, { maps: H.TX.wood({ boards: 4, tint: 'wi' }), rough: 0.78 });
    H.setRepeat(woodM, 1, 1);
    var brassM = H.mat(0xb88a2e, { rough: 0.35, metal: 0.75 });
    var clothA = H.mat(0xffffff, { maps: H.TX.felt({ tint: 'fa', base: '#9c3b2e' }), rough: 0.95 });
    var clothB = H.mat(0xffffff, { maps: H.TX.felt({ tint: 'fb', base: '#2f6f6a' }), rough: 0.95 });
    var clothC = H.mat(0xffffff, { maps: H.TX.felt({ tint: 'fc', base: '#e2b24a' }), rough: 0.95 });
    var creamM = H.mat(0xffffff, { maps: H.TX.felt({ tint: 'fd', base: '#f1e8d6' }), rough: 0.95 });
    /* back salon: a divan under the arcade, a low table, poufs */
    var salon = H.group(inner, -0.7, 0.02, -2.16);
    H.box(salon, 2.5, 0.3, 0.68, 0, 0, 0, 0, { mat: clothA });
    H.box(salon, 2.5, 0.46, 0.14, 0, 0, 0.3, -0.33, { mat: clothA });
    [[-0.95, clothB], [-0.32, clothC], [0.32, clothC], [0.95, clothB]].forEach(function (c) {
      H.box(salon, 0.5, 0.14, 0.5, 0, c[0], 0.3, 0.04, { mat: c[1] });
      H.box(salon, 0.46, 0.3, 0.12, 0, c[0], 0.44, -0.22, { mat: c[1], rx: -0.2 });
    });
    H.cyl(salon, 0.28, 0.28, 0.04, 16, 0, 1.75, 0.26, 0.1, { mat: woodM });
    H.cyl(salon, 0.05, 0.07, 0.26, 8, 0, 1.75, 0, 0.1, { mat: woodM });
    H.cyl(salon, 0.19, 0.19, 0.22, 12, 0, 2.3, 0, 0.22, { mat: clothC });
    H.cyl(salon, 0.19, 0.19, 0.22, 12, 0, 2.2, 0, -0.26, { mat: clothB });
    /* upstairs: a bed in the back room, a divan in the left wing */
    var bedG = H.group(inner, -0.9, FL + FLT, -2.14);
    H.box(bedG, 1.8, 0.24, 0.8, 0, 0, 0, 0, { mat: woodM });
    H.box(bedG, 1.72, 0.14, 0.74, 0, 0, 0.24, 0, { mat: creamM });
    H.box(bedG, 0.55, 0.16, 0.7, 0, -0.6, 0.38, 0, { mat: clothA });
    H.box(bedG, 0.1, 0.62, 0.8, 0, -0.95, 0, 0, { mat: woodM });
    H.box(inner, 0.7, 0.3, 1.5, 0, -2.2, FL + FLT, -1.2, { mat: clothB });
    H.box(inner, 0.5, 0.14, 0.5, 0, -2.2, FL + FLT + 0.3, -1.5, { mat: clothC });
    /* ground floor wings: a chest on the left, a tea table on the right */
    H.box(inner, 0.42, 0.36, 0.9, 0, -2.38, 0.02, -0.6, { mat: woodM });
    H.box(inner, 0.4, 0.12, 0.4, 0, -2.36, 0.38, -0.75, { mat: clothB });
    H.cyl(inner, 0.26, 0.26, 0.04, 16, 0, 2.14, 0.4, 0.6, { mat: woodM });
    H.cyl(inner, 0.05, 0.08, 0.38, 8, 0, 2.14, 0.02, 0.6, { mat: woodM });
    H.lathe(inner, [[0, 0], [0.05, 0], [0.08, 0.04], [0.07, 0.1], [0.04, 0.13], [0.05, 0.15], [0, 0.16]], 12, 0, 2.14, 0.44, 0.6, { mat: brassM });

    /* ---------- roof terrace: mint tea ---------- */
    var teaG = H.group(roofG, 1.6, RT, -2.2); teaG.visible = false;
    var glassM = H.mat(0xcfe4dc, { rough: 0.1, transparent: true, opacity: 0.7 });
    H.plane(teaG, 1.5, 1.1, 0, 0, 0.02, 0, { mat: rugB });
    H.lathe(teaG, [[0, 0], [0.2, 0], [0.22, 0.03], [0.06, 0.06], [0.05, 0.24], [0.3, 0.28], [0.32, 0.32], [0.3, 0.34], [0, 0.34]], 20, 0, 0, 0.02, 0, { mat: brassM });
    H.lathe(teaG, [[0, 0], [0.06, 0], [0.1, 0.05], [0.09, 0.13], [0.05, 0.17], [0.04, 0.2], [0.06, 0.22], [0, 0.24]], 14, 0, 0.02, 0.36, 0, { mat: brassM });
    H.cyl(teaG, 0.016, 0.03, 0.16, 6, 0, 0.11, 0.42, 0, { rz: -0.7, mat: brassM });
    [[0.2, 0.12], [-0.2, 0.1], [0.12, -0.2], [-0.14, -0.18]].forEach(function (p) {
      H.cyl(teaG, 0.03, 0.022, 0.08, 8, 0, p[0], 0.36, p[1], { mat: glassM });
    });
    [[-0.6, 0.1, clothA], [0.6, 0.05, clothB], [0.05, 0.55, clothC]].forEach(function (c) {
      H.box(teaG, 0.42, 0.12, 0.42, 0, c[0], 0.02, c[1], { mat: c[2] });
    });

    /* ---------- outside life ---------- */
    [[-1.05, 3.42], [1.05, 3.42]].forEach(function (p, i) {
      var pl = planter(base, p[0], p[1], 0.75, 0);
      H.blob(pl, 0.3, 0, 0, 0.52, 0, { mat: leafM, sy: 0.85, seed: 80 + i, detail: 2 });
      H.blob(pl, 0.2, 0, -0.1, 0.74, 0.05, { mat: leafM, sy: 0.9, seed: 90 + i, detail: 2 });
    });
    var alleyG = H.group(base, 0, 0.03, 0), courtG = H.group(inner, 0, 0.04, 0);
    H.figure(alleyG, 0.95, 4.2, { ry: 2.9 });
    H.figure(courtG, 0.55, 0.8, { ry: 3.7 });
    var birds = H.birds(g, { n: 4, r: 4.4, y: 5.6, s: 0.6 });
    var lampA = H.lamp(inner, 0, 3.3, -0.35, { color: 0xffb866, intensity: 2.6, dist: 8 });
    var lampB = H.lamp(inner, 0, 1.5, -2.1, { color: 0xffb866, intensity: 1.5, dist: 5 });
    var lampC = H.lamp(g, 1.55, 2.4, 3.3, { color: 0xffb866, intensity: 1.4, dist: 5 });
    lampA.userData.on = 0; lampB.userData.on = 0; lampC.userData.on = 0;   /* dark until the lanterns are lit */

    var refs = { doorPivot: doorPivot, jet: jet, ripples: ripples, fruitMat: fruitMat, lantM: lantM, carpets: carpets, teaG: teaG, lamps: [lampA, lampB, lampC], t: 0 };
    return {
      group: g, frame: { size: 10.6, cy: 2.5 }, base: base,
      facadeMats: [wallMat],
      cut: { n: [0, 0, -1], from: 3.4, to: 0.1 },
      interior: inner,
      arch: [
        { obj: roofG, dir: [0, 3.4, 0], label: 'ROOF TERRACE', sub: 'a second courtyard above the medina', zh: { label: '屋顶露台', sub: '老城之上的第二个院子' }, anchor: H.anchor(roofG, -0.55, 0.9, -1.65) },
        { obj: frontG, dir: [0, 0, 3.4], label: 'THE PLAIN WALL', sub: 'nothing shown to the street', zh: { label: '素土墙', sub: '对街道什么也不露' }, anchor: H.anchor(frontG, -2.2, 3.4, 0.2) },
        { obj: shellG, dir: [0, 0, -3.2], label: 'TADELAKT WALLS', sub: 'earth and lime, polished by hand', zh: { label: '塔德拉克灰泥墙', sub: '泥土加石灰，手工打磨' }, anchor: H.anchor(shellG, -1.2, 3.2, -2.82) },
        { obj: arcG, dir: [0, 1.6, 0], label: 'ARCHED GALLERY', sub: 'rooms open only onto the court', zh: { label: '拱廊', sub: '房间只朝内院开' }, anchor: H.anchor(arcG, -1.38, 3.2, 0) },
        { obj: fount, dir: [0, 0.9, 0], label: 'THE FOUNTAIN', sub: 'the sound of the house', zh: { label: '喷泉', sub: '这座房子的声音' }, anchor: H.anchor(fount, 0.45, 0.5, 0.45) },
        { obj: treesG, dir: [-2.6, 0.4, 0], label: 'ORANGE TREES', sub: 'shade, scent and fruit', zh: { label: '橘子树', sub: '遮阴、芬芳和果实' }, anchor: H.anchor(treesG, -0.92, 2.3, -0.92) }
      ],
      toggles: [
        {
          id: 'fountain', label: 'Turn on the fountain', offLabel: 'Turn off the fountain',
          zh: { label: '打开喷泉', offLabel: '关掉喷泉', cardT: '院子里的水声', cardText: '喷泉是这座房子的音乐，也是它的空调：落下的水让内院的空气凉下来，还盖住了巷子里的嘈杂。院子里总比外面的巷子低上几度。' },
          cardT: 'WATER IN THE COURT',
          cardText: 'The fountain is the house’s music and its air-conditioning in one: falling water cools the courtyard air and covers the street noise, so the court feels degrees cooler than the alley outside.',
          anchor: H.anchor(fount, 0, 1.0, 0),
          apply: function (inst, on) { refs.jet.visible = on; refs.ripples.forEach(function (r) { r.visible = on; }); }
        },
        {
          id: 'oranges', label: 'Ripen the oranges', offLabel: 'Back to green fruit',
          zh: { label: '让橘子熟透', offLabel: '回到青果', cardT: '苦橙', cardText: '内院的橘子树一树三用：给拱廊遮阴，春天满院花香，冬天结出做果酱和沙拉的果子。没有树的里亚德，只是一口井。' },
          cardT: 'BITTER ORANGES',
          cardText: 'Courtyard orange trees earn their keep three ways: shade for the gallery, blossom scent in spring, and fruit for marmalade and salads through the winter. A riad without its trees is just a well.',
          anchor: H.anchor(treesG, -0.92, 1.6, -0.92),
          apply: function (inst, on) { refs.fruitMat.color.setHex(on ? 0xe8862a : 0x7fae4e); }
        },
        {
          id: 'lanterns', light: true, label: 'Light the lanterns', offLabel: 'Blow out the lanterns',
          zh: { label: '点亮灯笼', offLabel: '吹灭灯笼', cardT: '黄昏的灯笼', cardText: '镂空的金属灯笼把光打成花纹，铺在瓷砖上——这是内院的第二层装饰，天一黑就点上。正午还是蓝绿色的泽利吉，到了晚上就变成蕾丝和影子。' },
          cardT: 'LANTERNS AT DUSK',
          cardText: 'Pierced-metal lanterns throw patterned light across the tiles — the courtyard’s second decoration, switched on at dusk. The zellige that was blue-green at noon turns to lace and shadow.',
          anchor: H.anchor(inner, 0, 3.5, -0.35),
          apply: function (inst, on) {
            refs.lantM.emissiveIntensity = on ? 1.8 : 0;
            refs.lamps[0].userData.on = on ? 2.6 : 0; refs.lamps[1].userData.on = on ? 1.5 : 0; refs.lamps[2].userData.on = on ? 1.4 : 0;
          }
        },
        {
          id: 'carpets', label: 'Roll out the carpets', offLabel: 'Roll up the carpets',
          zh: { label: '铺开地毯', offLabel: '卷起地毯', cardT: '待客的地毯', cardText: '逢年过节，瓷砖地面被地毯盖住，内院就成了全屋最大的一间：四十个人的晚饭、一场婚礼、整条街的邻居都坐在露天下。' },
          cardT: 'CARPETS FOR GUESTS',
          cardText: 'On feast days the tiled floor disappears under carpets and the courtyard becomes the largest room of the house — dinner for forty, a wedding, a whole neighbourhood under the open sky.',
          anchor: H.anchor(inner, -0.95, 0.2, -0.6),
          apply: function (inst, on) { refs.carpets.visible = on; }
        },
        {
          id: 'door', grp: 'house', label: 'Open the door', offLabel: 'Close the door',
          zh: { label: '开门', offLabel: '关门', cardT: '一扇矮门', cardText: '街门又矮又重，是雪松木做的，常常是整面街墙上唯一的开口。门后是一条拐弯的过道：就算门开着，路上的人也别想看见院里。' },
          cardT: 'ONE LOW DOOR',
          cardText: 'The street door is low, heavy cedar, and often the only opening in the whole street wall. Behind it a bent entrance passage guards the courtyard: even with the door open, no passer-by can see in.',
          anchor: H.anchor(frontG, 0, 1.6, 0.2),
          apply: function (inst, on) { refs.doorPivot.userData.target = on ? 1.6 : 0; }
        },
        {
          id: 'tea', label: 'Tea on the terrace', offLabel: 'Clear the terrace',
          zh: { label: '露台上的茶', offLabel: '收拾露台', cardT: '上楼喝薄荷茶', cardText: '屋顶露台是女主人的院子，也是傍晚的客厅：薄荷茶从高处冲下，四周是老城的屋顶，天气清朗时还能望见阿特拉斯山。' },
          cardT: 'MINT TEA, UPSTAIRS',
          cardText: 'The roof terrace is the women’s courtyard and the evening salon: mint tea poured from a height, the medina’s rooftops all around, and the Atlas mountains on the horizon when the air is clear.',
          anchor: H.anchor(roofG, 1.6, 0.7, -2.2),
          apply: function (inst, on) { refs.teaG.visible = on; }
        }
      ],
      tick: function (dt, t) {
        var dp = refs.doorPivot, tg = dp.userData.target || 0;
        dp.rotation.y += (tg - dp.rotation.y) * Math.min(1, dt * 6);
        refs.ripples.forEach(function (r, i) {
          if (!r.visible) return;
          var k = (t * 0.5 + i * 0.5) % 1, s = 1 + k * 0.9;
          r.scale.set(s, s, 1); r.material.opacity = 0.6 * (1 - k);
        });
        if (refs.jet.visible) refs.jet.scale.y = 1 + Math.sin(t * 9) * 0.06;
        for (var i = 0; i < refs.lamps.length; i++) {
          var l = refs.lamps[i];
          l.intensity = l.userData.on * (1 + Math.sin(t * 6 + i * 2.1) * 0.05 + Math.sin(t * 17 + i) * 0.03);
        }
        birds.userData.update(t);
      }
    };
  }
});

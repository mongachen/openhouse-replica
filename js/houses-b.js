/* House 3: Amsterdam canal house */
window.HOUSES = window.HOUSES || [];

/* ================= No.3 — THE CANAL HOUSE ================= */
window.HOUSES.push({
  id: 'canal', no: '3', nav: 'Canal house', title: 'Amsterdam canal house',
  place: 'HERENGRACHT · AMSTERDAM · NETHERLANDS', cover: '#37503e',
  zh: {
    nav: '阿姆斯特丹运河屋', title: '阿姆斯特丹运河屋', place: '荷兰 · 阿姆斯特丹 · 赫伦格拉赫特',
    intro: '赫伦格拉赫特运河边的一栋窄房子：四层砖楼挤在一块比巴士还窄的地上，因为当年的房产税是按临街宽度收的。它故意向前倾斜——山墙顶上的吊梁要让家具从下面一排排窗户外面荡上去。'
  },
  intro: 'A canal house on the Herengracht: four storeys of brick squeezed onto a plot barely wider than a bus, because land tax was charged by the width of the frontage. It leans forward on purpose — the hoisting beam at the top needs the load to swing clear of the windows below.',
  colors: [
    { name: 'brick', zh: { name: '砖红' }, css: '#8a4a38', val: 0x8a4a38 },
    { name: 'tar black', zh: { name: '柏油黑' }, css: '#33302c', val: 0x33302c },
    { name: 'ochre', zh: { name: '赭黄' }, css: '#c08a3e', val: 0xc08a3e },
    { name: 'cream', zh: { name: '奶油白' }, css: '#e5d9bd', val: 0xe5d9bd },
    { name: 'slate blue', zh: { name: '石板蓝' }, css: '#5d7183', val: 0x5d7183 }
  ],
  build: function (H) {
    var T = H.THREE, g = H.group(null, 0, 0, -0.6); g.rotation.y = 0.6;
    var W = 4.4, D = 5.0, WH = 7.5, ZC = -0.4, ZF = 2.1;   /* footprint: x ±2.2, z −2.9 … 2.1 */

    /* ---------- base board: quay, canal wall, water ---------- */
    var base = H.group(g, 0, 0, 0);
    var quayM = H.mat(0x9a8f7e, { maps: H.TX.cobble({ n: 8, rows: 8 }), rough: 0.93 });
    H.setRepeat(quayM, 6, 4);
    var rimM = H.mat(0x6f675a, { rough: 0.82 });
    H.box(base, 10.4, 0.9, 7.4, 0, 0, -0.9, -0.2, { mat: [rimM, rimM, quayM, rimM, rimM, rimM] });
    var bedM = H.mat(0x2c3a3a, { rough: 0.9 });
    H.box(base, 10.4, 0.3, 2.0, 0, 0, -0.9, 4.5, { mat: [rimM, rimM, bedM, rimM, rimM, rimM] });
    var stoneM = H.mat(0xcfc6b2, { rough: 0.85 });
    H.box(base, 10.4, 0.14, 0.36, 0, 0, -0.1, 3.4, { mat: stoneM });
    var water = H.water(base, 10.3, 1.9, 0, -0.42, 4.5, { rx: 4, ry: 1, opacity: 0.93 });
    H.contact(base, 7.4, 7, 0, -0.2, { y: 0.012, a: 0.3 });

    /* ---------- the leaning house ---------- */
    var lean = H.group(g, 0, 0, 0); lean.rotation.x = 0.026;

    /* shell: back wall and two side walls, so the cut shows a real section */
    var bodyG = H.group(lean, 0, 0, 0);
    var wallM = H.shellMat(0xf2e2d6, { maps: H.TX.brick(), rough: 0.92, normalScale: 0.8 });
    H.setRepeat(wallM, 2.2, 3.6);
    var wallIn = H.shellMat(0xe6dcc8, { maps: H.TX.plaster({ base: '#ffffff' }), rough: 0.95 });
    H.setRepeat(wallIn, 2, 3);
    H.box(bodyG, W, WH, 0.3, 0, 0, 0, -2.75, { mat: wallM });
    H.box(bodyG, 0.3, WH, 4.7, 0, -2.05, 0, -0.55, { mat: wallM });
    H.box(bodyG, 0.3, WH, 4.7, 0, 2.05, 0, -0.55, { mat: wallM });
    H.box(bodyG, W - 0.6, WH, 0.02, 0, 0, 0, -2.59, { mat: wallIn });     /* plastered inner faces */
    H.box(bodyG, 0.02, WH, 4.4, 0, -1.89, 0, -0.55, { mat: wallIn });
    H.box(bodyG, 0.02, WH, 4.4, 0, 1.89, 0, -0.55, { mat: wallIn });

    /* roof: a prism whose caps are the gable ends, ridge running front to back.
       The side-wall UVs of an extruded prism run up the slope in u and along the ridge in v,
       so the slate courses are drawn as bands of constant u. */
    var roofG = H.group(lean, 0, WH, 0);
    var slateTex = H.maps({
      key: 'canalSlate', size: 256, seed: 31, strength: 3.4,
      draw: function (c, s, r) {
        c.fillStyle = '#586069'; c.fillRect(0, 0, s, s);
        for (var i = 0; i < 900; i++) {
          c.fillStyle = 'rgba(' + (r() > 0.5 ? '255,255,255' : '18,22,28') + ',' + (0.03 + r() * 0.07) + ')';
          c.fillRect(r() * s, r() * s, 1 + r() * 3, 2 + r() * 9);
        }
        c.fillStyle = 'rgba(16,20,26,.38)'; c.fillRect(0, 0, 11, s);
        c.fillStyle = 'rgba(255,255,255,.20)'; c.fillRect(s - 5, 0, 5, s);
      },
      height: function (c, s, r) {
        c.fillStyle = '#9a9a9a'; c.fillRect(0, 0, s, s);
        for (var i = 0; i < 500; i++) { c.fillStyle = 'rgba(0,0,0,' + (r() * 0.16) + ')'; c.fillRect(r() * s, r() * s, 2 + r() * 4, 3 + r() * 10); }
        var g = c.createLinearGradient(0, 0, 15, 0);
        g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(0, 0, 15, s);
      },
      rough: function (c, s, r) {
        c.fillStyle = '#d4d4d4'; c.fillRect(0, 0, s, s);
        for (var i = 0; i < 300; i++) { c.fillStyle = 'rgba(255,255,255,' + (r() * 0.3) + ')'; c.fillRect(r() * s, r() * s, 8, 8); }
      }
    });
    var slateM = H.shellMat(0xffffff, { maps: slateTex, rough: 0.74, normalScale: 1.6 });
    H.setRepeat(slateM, 3.4, 2.6);
    H.gable(roofG, W, 2.0, 4.7, 0, 0, 0, -0.55, { mat: [wallM, slateM] });
    H.box(roofG, 0.22, 0.14, 4.86, 0, 0, 1.94, -0.55, { mat: H.shellMat(0x3b4249, { rough: 0.7 }) });   /* ridge cap */
    H.box(roofG, 0.5, 1.5, 0.5, 0, 1.25, 0.6, -1.7, { mat: wallM });
    H.box(roofG, 0.62, 0.1, 0.62, 0, 1.25, 2.1, -1.7, { mat: stoneM });

    /* facade: brick front, stone bands, tall sash windows, door, stepped gable */
    var facG = H.group(lean, 0, 0, 0);
    var facM = H.shellMat(0xfbeee4, { maps: H.TX.brick(), rough: 0.9, normalScale: 0.9 });
    H.setRepeat(facM, 2.2, 3.6);
    var trimM = H.shellMat(0xe8e0cc, { rough: 0.8 });
    var glassM = H.glassMat(0x33475a, { shell: true });
    var frameM = H.shellMat(0xf1ead8, { rough: 0.7 });
    H.box(facG, W, WH, 0.3, 0, 0, 0, 1.95, { mat: facM });
    [2.15, 3.95, 5.75].forEach(function (by) { H.box(facG, W + 0.06, 0.14, 0.36, 0, 0, by, 1.95, { mat: trimM }); });

    var winPivots = [], BAYS = [-1.4, 0, 1.4];
    var FLOORS = [[0.72, 1.2], [2.42, 1.4], [4.22, 1.4], [6.02, 1.25]];
    FLOORS.forEach(function (fl, fi) {
      BAYS.forEach(function (x, bi) {
        if (fi === 0 && bi === 2) return;                       /* the door takes this bay */
        var y = fl[0], h = fl[1];
        H.box(facG, 1.04, h + 0.14, 0.06, 0, x, y - 0.07, 2.12, { mat: trimM });
        H.box(facG, 1.1, 0.07, 0.18, 0, x, y - 0.1, 2.16, { mat: trimM });
        if (fi === 1 || fi === 2) {                             /* these two floors swing open */
          var piv = H.group(facG, x - 0.45, y, 2.16);
          H.box(piv, 0.9, h, 0.04, 0, 0.45, 0, 0, { mat: glassM });
          H.box(piv, 0.05, h, 0.05, 0, 0.45, 0, 0.02, { mat: frameM });
          H.box(piv, 0.9, 0.05, 0.05, 0, 0.45, h * 0.52, 0.02, { mat: frameM });
          winPivots.push(piv);
        } else {
          H.box(facG, 0.9, h, 0.04, 0, x, y, 2.16, { mat: glassM });
          H.box(facG, 0.05, h, 0.05, 0, x, y, 2.18, { mat: frameM });
          H.box(facG, 0.9, 0.05, 0.05, 0, x, y + h * 0.52, 2.18, { mat: frameM });
        }
        if (fi === 3) H.box(facG, 0.72, 0.4, 0.03, 0, x, y + h * 0.56, 2.2, { mat: H.shellMat(0xf3ead2, { rough: 0.9 }) });
      });
    });

    /* door: surround, fanlight, leaf on a pivot, stoop */
    var doorM = H.shellMat(0x2f4a3a, { rough: 0.6 });
    H.box(facG, 1.14, 1.76, 0.08, 0, 1.4, 0.28, 2.12, { mat: trimM });
    H.box(facG, 0.84, 0.26, 0.04, 0, 1.4, 1.72, 2.16, { mat: glassM });
    var doorPivot = H.group(facG, 0.98, 0.28, 2.16);
    H.box(doorPivot, 0.84, 1.4, 0.06, 0, 0.42, 0, 0, { mat: doorM });
    H.box(doorPivot, 0.6, 0.5, 0.02, 0, 0.42, 0.72, 0.035, { mat: H.shellMat(0x27402f, { rough: 0.6 }) });
    H.sphere(doorPivot, 0.04, 0, 0.74, 0.7, 0.05, { mat: H.shellMat(0xd9a441, { rough: 0.35, metal: 0.7 }), seg: 8, rings: 6 });
    H.box(g, 1.7, 0.14, 0.6, 0, 1.4, 0, 2.5, { mat: stoneM });
    H.box(g, 1.46, 0.14, 0.38, 0, 1.4, 0.14, 2.4, { mat: stoneM });

    /* geranium boxes under the ground-floor windows, house number */
    [-1.4, 0].forEach(function (fx) {
      H.box(facG, 0.86, 0.16, 0.2, 0, fx, 0.48, 2.22, { mat: H.shellMat(0x7a4a28, { rough: 0.9 }) });
      [-0.26, 0, 0.26].forEach(function (dx) { H.blob(facG, 0.1, 0xc25e7a, fx + dx, 0.7, 2.22, { mat: H.shellMat(0xc25e7a, { rough: 0.9 }), seed: 9 + dx * 10, detail: 1 }); });
    });
    H.box(facG, 0.26, 0.2, 0.03, 0, 0.62, 2.3, 2.13, { mat: H.shellMat(0x2b3a4a, { rough: 0.5 }) });

    /* stepped gable with stone caps, finial and the hoisting beam */
    var gableG = H.group(lean, 0, WH, 0);
    [[3.4, 0.75], [2.4, 0.75], [1.4, 0.75], [0.6, 0.7]].forEach(function (st, i) {
      var y = i === 0 ? 0 : i === 1 ? 0.75 : i === 2 ? 1.5 : 2.25;
      H.box(gableG, st[0], st[1], 0.3, 0, 0, y, 1.95, { mat: facM });
      H.box(gableG, st[0] + 0.14, 0.08, 0.38, 0, 0, y + st[1], 1.95, { mat: trimM });
    });
    H.sphere(gableG, 0.15, 0, 0, 3.16, 1.95, { mat: trimM });
    var beam = H.box(gableG, 0.16, 0.16, 1.3, 0, 0, 2.55, 2.6, { mat: H.shellMat(0x4c4238, { rough: 0.8 }) });
    H.box(gableG, 0.06, 0.5, 0.06, 0, 0, 2.3, 2.3, { mat: H.shellMat(0x4c4238, { rough: 0.8 }), rx: 0.5 });

    /* ---------- interior: four floors, front room on the first ---------- */
    var inner = H.group(lean, 0, 0, ZC);
    var floorM = H.mat(0xa08154, { maps: H.TX.wood({ boards: 6, tint: 'canal' }), rough: 0.8 });
    H.setRepeat(floorM, 2, 2);
    /* boards run along the facade, so a floor seen from above never reads as a wall */
    [floorM.map, floorM.normalMap, floorM.roughnessMap].forEach(function (t) { t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; });
    [2.15, 3.95, 5.75].forEach(function (fy) { H.box(inner, W - 0.4, 0.14, D - 0.4, 0, 0, fy, 0, { mat: floorM }); });
    /* stair flights along the right wall */
    [[0, 2.15], [2.15, 3.95], [3.95, 5.75]].forEach(function (lv) {
      var rise = lv[1] - lv[0];
      H.box(inner, 1.7, 0.07, 0.7, 0x8a6844, 1.0, lv[0] + rise * 0.5 - 0.03, 1.55, { rz: Math.atan2(rise, 1.5) });
      H.box(inner, 1.7, 0.05, 0.05, 0x6b4a2a, 1.0, lv[0] + rise * 0.5 + 0.5, 1.22, { rz: Math.atan2(rise, 1.5) });
    });
    /* ground floor: kitchen */
    H.box(inner, 1.5, 0.07, 0.9, 0x8a5a28, -0.9, 0.72, 0.4);
    [[-1.5, 0.4], [-0.3, 0.4], [-0.9, 1.0], [-0.9, -0.2]].forEach(function (p) {
      H.box(inner, 0.07, 0.72, 0.07, 0x6b4a2a, p[0] - 0.3, 0, p[1] - 0.3);
      H.box(inner, 0.07, 0.72, 0.07, 0x6b4a2a, p[0] + 0.3, 0, p[1] - 0.3);
      H.box(inner, 0.07, 0.72, 0.07, 0x6b4a2a, p[0] - 0.3, 0, p[1] + 0.3);
      H.box(inner, 0.07, 0.72, 0.07, 0x6b4a2a, p[0] + 0.3, 0, p[1] + 0.3);
    });
    H.box(inner, 0.9, 1.5, 0.45, 0x4a6fa5, -1.5, 0, -1.7);           /* dresser */
    H.cyl(inner, 0.32, 0.36, 0.85, 14, 0x2b2b2b, 1.3, 0, -1.6);       /* stove */
    H.cyl(inner, 0.1, 0.1, 1.5, 8, 0x2b2b2b, 1.3, 0.85, -1.6);
    H.box(inner, 0.5, 0.4, 0.4, 0xc8572b, -0.9, 0.79, 0.4);           /* pot on the table */
    /* first floor: the front room */
    H.box(inner, 2.6, 0.03, 1.7, 0, -0.6, 2.3, 0.5, { mat: H.mat(0x9c4a56, { maps: H.TX.rug(), rough: 0.95 }) });
    H.box(inner, 1.5, 0.42, 0.7, 0x4a6fa5, -0.9, 2.3, -1.5);          /* sofa */
    H.box(inner, 1.5, 0.55, 0.16, 0x3d5f8f, -0.9, 2.72, -1.82);
    H.box(inner, 0.16, 0.3, 0.7, 0x3d5f8f, -1.62, 2.72, -1.5);
    H.box(inner, 0.16, 0.3, 0.7, 0x3d5f8f, -0.18, 2.72, -1.5);
    H.cyl(inner, 0.38, 0.38, 0.05, 18, 0x6b3f22, -0.6, 2.6, 0.4);     /* round table */
    H.cyl(inner, 0.06, 0.1, 0.3, 10, 0x6b3f22, -0.6, 2.3, 0.4);
    H.box(inner, 0.5, 1.7, 0.3, 0x7a4a28, 1.4, 2.3, -1.7);            /* cabinet */
    H.box(inner, 0.8, 0.55, 0.04, 0x2f5d63, -1.0, 3.05, -2.2);        /* paintings */
    H.box(inner, 0.6, 0.45, 0.04, 0xc08a3e, 0.1, 3.1, -2.2);
    /* second floor: bedroom */
    H.box(inner, 1.6, 0.3, 1.1, 0x7a4a28, -1.0, 4.1, -1.5);
    H.box(inner, 1.56, 0.14, 1.06, 0xe8e0cc, -1.0, 4.4, -1.5);
    H.box(inner, 1.6, 0.5, 0.1, 0x6b3f22, -1.0, 4.4, -2.02);
    H.box(inner, 0.8, 1.6, 0.4, 0x8a5a28, 1.35, 4.1, -1.8);           /* wardrobe */
    H.box(inner, 0.5, 0.45, 0.4, 0x9c4a56, 0.4, 4.1, 0.6);            /* chest */
    /* third floor: warehouse attic */
    [[-1.4, 0, -1.5, 0.7], [-0.6, 0, -1.7, 0.55], [-1.3, 0.7, -1.5, 0.5], [0.2, 0, -1.6, 0.6]].forEach(function (c) {
      H.box(inner, c[3], c[3], c[3], 0x8a6844, c[0], 5.9 + c[1], c[2]);
    });
    H.cyl(inner, 0.26, 0.26, 0.7, 12, 0x6b4a2a, 1.2, 5.9, -1.6);      /* barrel */
    H.cyl(inner, 0.26, 0.26, 0.7, 12, 0x6b4a2a, 0.6, 5.9, -1.8);

    /* ---------- quay dressing ---------- */
    var lampM = H.mat(0xf3ead2, { rough: 0.5, emissive: 0xffb45e, emissiveIntensity: 0 });
    var lampL = H.lamp(g, -4.2, 2.7, 3.0, { color: 0xffb866, intensity: 2.4, dist: 8 });
    var lampL2 = H.lamp(lean, 0, 3.2, 1.2, { color: 0xffb866, intensity: 2.2, dist: 7 });
    H.cyl(g, 0.06, 0.09, 2.6, 8, 0x2b2b2b, -4.2, 0, 3.0);
    H.sphere(g, 0.17, 0, -4.2, 2.72, 3.0, { mat: lampM });
    H.cyl(g, 0.13, 0.13, 0.06, 10, 0x2b2b2b, -4.2, 2.86, 3.0);
    [-3.6, 0.2, 4.0].forEach(function (bx) { H.cyl(g, 0.1, 0.12, 0.5, 8, 0x2b2b2b, bx, 0, 3.1); });
    H.box(g, 0.7, 0.7, 0.7, 0x8a6844, 3.6, 0, 2.6);
    H.box(g, 0.55, 0.55, 0.55, 0x9a7a52, 3.65, 0.7, 2.55);
    H.box(g, 0.6, 0.45, 0.5, 0x7a4a28, 4.3, 0, 2.7);
    /* a bicycle against the facade */
    var bike = H.group(g, -2.5, 0, 2.6); bike.rotation.y = 0.25;
    var bikeM = H.mat(0x2b2b2b, { rough: 0.5 }), frameM2 = H.mat(0x37503e, { rough: 0.45, metal: 0.3 });
    [-0.55, 0.55].forEach(function (px) {
      H.mesh(bike, new T.TorusGeometry(0.34, 0.026, 8, 22), bikeM, px, 0.34, 0, { rx: 0 });
      H.cyl(bike, 0.045, 0.045, 0.07, 8, 0, px, 0.305, 0, { rx: Math.PI / 2, mat: H.mat(0x8a8a8a, { rough: 0.4, metal: 0.6 }) });
      [0, 1.05, 2.1].forEach(function (a) { H.box(bike, 0.64, 0.016, 0.016, 0, px, 0.332, 0, { rz: a, mat: H.mat(0xb9bdc2, { rough: 0.4, metal: 0.6 }) }); });
    });
    H.box(bike, 0.92, 0.045, 0.045, 0, -0.48, 0.6, 0, { mat: frameM2 });
    H.box(bike, 0.78, 0.045, 0.045, 0, 0.08, 0.32, 0, { rz: 0.72, mat: frameM2 });
    H.box(bike, 0.5, 0.045, 0.045, 0, -0.28, 0.36, 0, { rz: 0.5, mat: frameM2 });
    H.box(bike, 0.62, 0.04, 0.04, 0, -0.32, 0.3, 0, { rz: -0.35, mat: frameM2 });
    H.box(bike, 0.55, 0.04, 0.04, 0, 0.42, 0.34, 0, { rz: -0.62, mat: frameM2 });
    H.box(bike, 0.3, 0.05, 0.1, 0, -0.42, 0.68, 0, { mat: H.mat(0x4a3220, { rough: 0.8 }) });
    H.box(bike, 0.05, 0.16, 0.05, 0, 0.5, 0.62, 0, { mat: bikeM });
    H.box(bike, 0.05, 0.04, 0.42, 0, 0.5, 0.72, 0, { mat: bikeM });
    /* moored rowboat */
    var rowboat = H.group(g, 3.0, -0.5, 4.3); rowboat.rotation.y = 0.12;
    H.box(rowboat, 2.4, 0.32, 0.8, 0, 0, 0, 0, { mat: H.mat(0x37503e, { rough: 0.7 }) });
    H.box(rowboat, 2.0, 0.06, 0.6, 0, 0, 0.32, 0, { mat: H.mat(0xe5d9bd, { rough: 0.85 }) });
    H.cyl(rowboat, 0.05, 0.05, 0.5, 8, 0, -0.7, 0.32, 0.2, { rz: Math.PI / 2, mat: H.mat(0x8a6844, { rough: 0.8 }) });

    /* ---------- toggles ---------- */
    var hoist = H.group(lean, 0, 0, 0);
    var rope = H.cyl(hoist, 0.022, 0.022, 5.6, 6, 0, 0, 3.5, 3.05, { mat: H.mat(0xd8cdb2, { rough: 0.9 }) });
    var sofa = H.group(hoist, 0, 0.3, 3.05);
    H.box(sofa, 1.5, 0.5, 0.6, 0, 0, 0, 0, { mat: H.mat(0x9c4a56, { rough: 0.85 }) });
    H.box(sofa, 1.5, 0.55, 0.16, 0, 0, 0.5, -0.24, { mat: H.mat(0x8a3f4c, { rough: 0.85 }) });
    H.box(sofa, 0.16, 0.3, 0.6, 0, -0.68, 0.5, 0, { mat: H.mat(0x8a3f4c, { rough: 0.85 }) });
    H.box(sofa, 0.16, 0.3, 0.6, 0, 0.68, 0.5, 0, { mat: H.mat(0x8a3f4c, { rough: 0.85 }) });
    hoist.visible = false;

    var boat = H.group(g, -12, -0.44, 4.6); boat.visible = false;
    H.box(boat, 3.4, 0.42, 1.1, 0, -1.7, 0, 0, { mat: H.mat(0x5d3a26, { rough: 0.8 }) });
    H.box(boat, 1.7, 0.5, 0.9, 0, -0.9, 0.42, 0, { mat: H.mat(0xe5d9bd, { rough: 0.85 }) });
    H.box(boat, 0.5, 0.3, 0.5, 0, 0.5, 0.42, 0, { mat: H.mat(0x9c4a56, { rough: 0.85 }) });

    var market = H.group(g, -3.9, 0, 2.3); market.visible = false;
    H.box(market, 2.2, 0.8, 0.9, 0, 0, 0, 0, { mat: H.mat(0x8a6844, { rough: 0.85 }) });
    H.box(market, 2.4, 0.06, 1.1, 0, 0, 0.8, 0, { mat: H.mat(0x6b4a2a, { rough: 0.8 }) });
    [[-1.05, 0.95], [1.05, 0.95]].forEach(function (p) { H.cyl(market, 0.035, 0.035, 1.5, 6, 0, p[0], 0.8, 0.4, { mat: H.mat(0x6b4a2a, { rough: 0.8 }) }); });
    var awn = H.box(market, 2.5, 0.04, 1.3, 0, 0, 2.2, 0.15, { mat: H.mat(0xc8572b, { rough: 0.85 }), rx: 0.28 });
    for (var ai = 0; ai < 5; ai++) H.box(market, 0.26, 0.045, 1.3, 0, -1.0 + ai * 0.5, 2.205, 0.15, { mat: H.mat(0xf3ead2, { rough: 0.85 }), rx: 0.28 });
    [[-0.8, 0xc25e7a], [-0.25, 0xe2b24a], [0.3, 0xc8572b], [0.85, 0xf3ead2]].forEach(function (f, i) {
      H.cyl(market, 0.16, 0.12, 0.22, 10, 0, f[0], 0.86, 0, { mat: H.mat(0x7a4a28, { rough: 0.9 }) });
      H.blob(market, 0.2, 0, f[0], 1.18, 0, { mat: H.mat(f[1], { rough: 0.9 }), seed: 20 + i, detail: 1 });
    });
    H.box(market, 0.6, 0.6, 0.6, 0, 1.6, 0, 0.3, { mat: H.mat(0x9a7a52, { rough: 0.85 }) });

    var refs = { hoist: hoist, sofa: sofa, boat: boat, market: market, winPivots: winPivots, doorPivot: doorPivot,
      glassM: glassM, lampM: lampM, lampL: lampL, lampL2: lampL2, hoistOn: false, t: 0 };

    return {
      group: g, frame: { size: 14.4, cy: 3.9 }, foot: 5.2, card: 10.4, base: base,
      cut: { n: [0, 0, -1], from: 4.6, to: 0.9 },
      interior: inner,
      arch: [
        { obj: facG, dir: [0, 0, 3.2], label: 'THE FACADE', sub: 'taxed by its width — so it grew tall', zh: { label: '临街立面', sub: '按面宽征税，所以只能往高里长' }, anchor: H.anchor(facG, 1.5, 4.6, 2.3) },
        { obj: gableG, dir: [0, 2.6, 0.8], label: 'STEPPED GABLE', sub: 'hides the roof from the street', zh: { label: '阶梯山墙', sub: '把屋顶藏在街上看不见的地方' }, anchor: H.anchor(gableG, 1.0, 1.4, 2.2) },
        { obj: beam, dir: [0, 1.2, 1.8], label: 'HOISTING BEAM', sub: 'furniture goes up the outside', zh: { label: '吊梁', sub: '大件家具从屋外吊上去' }, anchor: H.anchor(beam, 0, 0.1, 0.5) },
        { obj: roofG, dir: [0, 3.0, -1.4], label: 'STEEP ROOF', sub: 'attic for warehouse goods', zh: { label: '陡屋顶', sub: '阁楼里堆着货' }, anchor: H.anchor(roofG, 1.3, 1.0, -0.6) },
        { obj: bodyG, dir: [0, 0, -3.0], label: 'THE BACK WALL', sub: 'front house, back house, courtyard between', zh: { label: '后墙', sub: '前屋、后屋，中间隔着天井' }, anchor: H.anchor(bodyG, -1.6, 1.2, -2.9) },
        { obj: inner, dir: [0, 0, 1.0], label: 'THE FRONT ROOM', sub: 'the best light, the best room', zh: { label: '临街前厅', sub: '最好的光，最好的房间' }, anchor: H.anchor(inner, 0.4, 3.0, 1.2) }
      ],
      toggles: [
        {
          id: 'hoist', label: 'Hoist the sofa', offLabel: 'Lower the sofa',
          zh: { label: '吊起沙发', offLabel: '把沙发放下来', cardT: '从屋外吊上去', cardText: '屋里的楼梯陡得像梯子，所以大件——钢琴、沙发、成袋的香料——都走外墙的吊梁。前倾不是毛病，是为了让吊着的货荡过下面一排排窗户。' },
          cardT: 'UP THE OUTSIDE',
          cardText: 'Stairs inside are near-vertical ladders, so everything big — pianos, sofas, sacks of spice — travels up the facade on the hoisting beam. The forward lean is not a flaw; it is the crane clearance.',
          anchor: H.anchor(hoist, 0, 6.4, 3.05),
          apply: function (inst, on) { refs.hoistOn = on; refs.hoist.visible = true; }
        },
        {
          id: 'boat', label: 'A boat passes', offLabel: 'The canal rests',
          zh: { label: '有船经过', offLabel: '运河静下来', cardT: '运河', cardText: '三百年里，这条运河才是真正的街道：货由驳船送到水门，临街的大房间则看着整个贸易世界的船来船往。' },
          cardT: 'THE CANAL',
          cardText: 'For three centuries the canal was the street that mattered: goods arrived by barge at the water door, and the grand front room looked out on the traffic of the whole trading world.',
          anchor: H.anchor(boat, 0, 1.0, 0),
          apply: function (inst, on) { refs.boat.visible = on; if (on) refs.boat.position.x = -12; }
        },
        {
          id: 'windows', grp: 'house', label: 'Open the windows', offLabel: 'Close the windows',
          zh: { label: '推开窗户', offLabel: '关上窗户', cardT: '高高的推拉窗', cardText: '玻璃越便宜，窗就开得越大，直到立面上玻璃比砖还多——既是财力的展示，也给家里接待客人的前厅灌进一屋子的光。' },
          cardT: 'TALL SASH WINDOWS',
          cardText: 'Windows grew as glass grew cheaper, until the facade was more glass than brick — a display of wealth, and a flood of light for the front room where the family received its guests.',
          anchor: H.anchor(facG, 0, 3.2, 2.4),
          apply: function (inst, on) { refs.winPivots.forEach(function (p) { p.userData.target = on ? -1.6 : 0; }); }
        },
        {
          id: 'door', grp: 'house', label: 'Open the door', offLabel: 'Close the door',
          zh: { label: '开门', offLabel: '关门', cardT: '临水的大门', cardText: '大门开在运河一侧，门前两级台阶正好高出水面：涨潮时船能直接靠到门口，货物一步就搬进屋。' },
          cardT: 'THE WATER DOOR',
          cardText: 'The front door faces the water, and its two steps sit just above the tide line: at high water a boat can come right up to the threshold and cargo is carried straight inside.',
          anchor: H.anchor(doorPivot, 0.42, 0.9, 0.1),
          apply: function (inst, on) { refs.doorPivot.userData.target = on ? -1.7 : 0; }
        },
        {
          id: 'market', label: 'Market day', offLabel: 'Pack the stall away',
          zh: { label: '集市日', offLabel: '收摊', cardT: '运河边的集市', cardText: '直到今天，运河边上的桥头和街角仍有露天摊位：鲜花、奶酪、鲱鱼。摊主把货从船上卸下来，一上午就摆在岸上。' },
          cardT: 'MARKET ON THE QUAY',
          cardText: 'Even now the bridges and corners along the canals keep open stalls: flowers, cheese, herring. The goods come off the boats in the morning and sit on the quay until they are gone.',
          anchor: H.anchor(market, 0, 1.6, 0.2),
          apply: function (inst, on) { refs.market.visible = on; }
        },
        {
          id: 'lamps', light: true, label: 'Light the lamps', offLabel: 'Blow out the lamps',
          zh: { label: '点灯', offLabel: '吹灯', cardT: '运河的傍晚', cardText: '天一黑，高窗一扇一扇亮起来，在运河的水面上再照一遍。阿姆斯特丹人习惯不拉窗帘——亮着灯的房间本身就是晚上的戏台。' },
          cardT: 'EVENING ON THE CANAL',
          cardText: 'At dusk the tall windows light up one by one and double themselves in the canal water. Amsterdammers traditionally leave the curtains open — the lit room itself is the evening’s theatre.',
          anchor: H.anchor(facG, -1.4, 6.6, 2.4),
          apply: function (inst, on) {
            refs.glassM.emissive.setHex(on ? 0xc07f2a : 0x000000); refs.glassM.emissiveIntensity = on ? 1.4 : 0;
            refs.lampM.emissiveIntensity = on ? 1.6 : 0;
            refs.lampL.userData.on = on ? 2.4 : 0; refs.lampL2.userData.on = on ? 2.2 : 0;
          }
        }
      ],
      tick: function (dt, t) {
        refs.t += dt;
        if (refs.hoist.visible) {
          var target = refs.hoistOn ? 3.4 : 0.3;
          refs.sofa.position.y += (target - refs.sofa.position.y) * Math.min(1, dt * 1.6);
          refs.sofa.rotation.z = Math.sin(refs.t * 1.4) * 0.045;
          rope.scale.y = Math.max(0.05, (9.0 - refs.sofa.position.y - 0.9) / 5.6);
          rope.position.y = refs.sofa.position.y + 0.9 + rope.scale.y * 2.8;
          if (!refs.hoistOn && refs.sofa.position.y < 0.4) refs.hoist.visible = false;
        }
        if (refs.boat.visible) {
          refs.boat.position.x += dt * 1.5;
          refs.boat.position.y = -0.44 + Math.sin(refs.t * 2) * 0.025;
          if (refs.boat.position.x > 12) refs.boat.position.x = -12;
        }
        refs.winPivots.forEach(function (p) {
          var tg = p.userData.target || 0;
          p.rotation.y += (tg - p.rotation.y) * Math.min(1, dt * 6);
        });
        var d = refs.doorPivot, dtg = d.userData.target || 0;
        d.rotation.y += (dtg - d.rotation.y) * Math.min(1, dt * 6);
        refs.lampL.intensity = refs.lampL.userData.on * (1 + Math.sin(t * 5) * 0.05);
        refs.lampL2.intensity = refs.lampL2.userData.on;
      }
    };
  }
});

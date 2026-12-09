/* Houses 1–2: Italian trullo · Mongolian ger */
window.HOUSES = window.HOUSES || [];

/* ================= No.1 — THE TRULLO ================= */
window.HOUSES.push({
  id: 'trullo', no: '1', nav: 'Trullo', title: 'Italian trullo',
  place: 'ALBEROBELLO · PUGLIA · ITALY', cover: '#5d7a86',
  zh: {
    nav: '阿尔贝罗贝洛石屋', title: '意大利石屋', place: '意大利 · 普利亚 · 阿尔贝罗贝洛',
    intro: '阿尔贝罗贝洛的一栋石屋：一间圆形屋子，干砌的石灰岩墙每年重新刷白，屋顶是一圈圈不用一滴灰浆垒起来的薄石板。圆锥顶挡住盛夏的烈日，也把冬夜的炉火留在屋里。抬头看屋顶上刷白的符号——既是屋主的签名，也是求平安的护符。'
  },
  intro: 'A trullo in Alberobello: one round room of dry-laid limestone, whitewashed every year, under a cone of thin stone slabs laid without a drop of mortar. The cone keeps the summer heat out and the winter fire in. Look for the whitewashed symbol on the roof — part signature, part good-luck charm.',
  colors: [
    { name: 'limewash', zh: { name: '石灰白' }, css: '#f3eee1', val: 0xf3eee1 },
    { name: 'rose', zh: { name: '蔷薇粉' }, css: '#e9b7a3', val: 0xe9b7a3 },
    { name: 'sage', zh: { name: '鼠尾草绿' }, css: '#b7c4a4', val: 0xb7c4a4 },
    { name: 'sky', zh: { name: '天青' }, css: '#a9c5d6', val: 0xa9c5d6 },
    { name: 'sand', zh: { name: '沙黄' }, css: '#e5d1a2', val: 0xe5d1a2 }
  ],
  build: function (H) {
    var T = H.THREE, g = H.group(null, 0, 0, 0); g.rotation.y = 0.6;
    var rnd = H.rnd(101);

    /* ---------- base board ---------- */
    var base = H.group(g, 0, 0, 0);
    var cob = H.TX.cobble({ n: 7, rows: 7 });
    var groundM = H.mat(0xcfc6b4, { maps: cob, rough: 0.92 });
    H.setRepeat(groundM, 3, 3);
    var rimM = H.mat(0x7d7566, { rough: 0.8 });
    H.cyl(base, 4.95, 4.95, 0.42, 72, 0, 0, -0.42, 0, { mat: [rimM, groundM, rimM] });
    H.contact(base, 7.4, 7.4, 0.25, 0.25, { y: 0.012, a: 0.34 });

    /* ---------- wall: a real ring with thickness, so the cut shows a section ---------- */
    var wallG = H.group(g, 0, 0, 0);
    var wallMat = H.shellMat(0xece6d8, { maps: H.TX.plaster({ base: '#ffffff' }), rough: 0.94, normalScale: 0.55 });
    H.setRepeat(wallMat, 5, 1.3);
    var wallIn = H.shellMat(0xe9e2d2, { maps: H.TX.plaster({ base: '#ffffff' }), rough: 0.95, side: T.BackSide });
    H.setRepeat(wallIn, 5, 1.3);
    var GAP = 0.2, R1 = 2.56, R0 = 2.26, WH = 2.3;
    H.cyl(wallG, R1, R1, WH, 60, 0, 0, 0, 0, { mat: wallMat, openEnded: true, thetaStart: GAP, thetaLength: Math.PI * 2 - GAP * 2 });
    H.cyl(wallG, R0, R0, WH, 60, 0, 0, 0, 0, { mat: wallIn, openEnded: true, thetaStart: GAP, thetaLength: Math.PI * 2 - GAP * 2 });
    var ring = H.mesh(wallG, new T.RingGeometry(R0, R1 + 0.12, 60), wallMat, 0, WH, 0);
    ring.rotation.x = -Math.PI / 2;
    H.cyl(wallG, R1 + 0.1, R1 + 0.1, 0.16, 60, 0, WH - 0.16, 0, { mat: wallMat, openEnded: true });

    /* ---------- roof: a core cone dressed in courses of individual slabs ---------- */
    var roofG = H.group(g, 0, 2.42, 0);
    var RC = 2.98, HC = 2.36, slope = Math.atan2(HC, RC), seg = Math.sqrt(RC * RC + HC * HC) / 15;
    var coreM = H.shellMat(0x8b8375, { rough: 0.95 });
    H.cone(roofG, RC - 0.06, HC, 48, 0, 0, 0, 0, { mat: coreM });
    var slabM = H.shellMat(0xffffff, { maps: H.TX.slab(), rough: 0.93, normalScale: 0.9 });
    var items = [], rr = H.rnd(7);
    for (var i = 0; i < 15; i++) {
      var t = (i + 0.5) / 15, r = RC * (1 - t), y = HC * t;
      var n = Math.max(6, Math.round(2 * Math.PI * r / 0.52));
      for (var k = 0; k < n; k++) {
        var phi = (k + (i % 2) * 0.5) / n * Math.PI * 2 + (rr() - 0.5) * 0.03;
        var v = 0.72 + rr() * 0.4;
        items.push({
          p: [Math.sin(phi) * r, y, Math.cos(phi) * r],
          r: [slope + (rr() - 0.5) * 0.05, phi, (rr() - 0.5) * 0.06],
          s: [2 * Math.PI * r / n * 1.1, 0.9 + rr() * 0.3, seg * 1.32],
          c: new T.Color(v * 0.5, v * 0.48, v * 0.44).getHex()
        });
      }
    }
    var slabGeo = new T.BoxGeometry(1, 0.075, 1);
    H.inst(roofG, slabGeo, slabM, items);
    /* whitewashed symbol on the cone */
    var sym = H.group(roofG, 0, HC * 0.36, RC * 0.64 + 0.07); sym.rotation.x = slope - Math.PI / 2;
    var paint = H.shellMat(0xf0ece0, { rough: 0.9 });
    H.box(sym, 0.075, 0.7, 0.03, 0, 0, -0.36, 0.02, { mat: paint, edge: false });
    H.box(sym, 0.46, 0.075, 0.03, 0, 0, 0.14, 0.02, { mat: paint, edge: false });
    var sun = H.mesh(sym, new T.RingGeometry(0.14, 0.2, 28), paint, 0, 0.14, 0.02);
    sun.castShadow = false;
    /* pinnacle + chimney */
    var pin = H.lathe(roofG, [[0, 0], [0.24, 0], [0.26, 0.1], [0.17, 0.18], [0.2, 0.3], [0.12, 0.4], [0.16, 0.5], [0.05, 0.66], [0, 0.7]], 20, 0x9a9284, 0, HC - 0.06, 0, { mat: H.shellMat(0xa39a8b, { rough: 0.9 }) });
    H.cyl(roofG, 0.14, 0.17, 0.6, 10, 0x8b8375, 1.2, 1.5, 0.55, { mat: coreM });
    H.cyl(roofG, 0.2, 0.2, 0.06, 10, 0x8b8375, 1.2, 2.1, 0.55, { mat: coreM });
    var smk = H.smoke(roofG, 1.2, 2.2, 0.55, 0.85); smk.group.visible = false;

    /* ---------- door, window, step ---------- */
    var stoneM = H.shellMat(0x9a9284, { rough: 0.92 });
    var woodM = H.mat(0x6e4f30, { maps: H.TX.wood({ boards: 4 }), rough: 0.8 });
    var doorWood = H.shellMat(0x6e4f30, { maps: H.TX.wood({ boards: 4 }), rough: 0.8 });
    var ironM = H.shellMat(0x2f2a24, { rough: 0.5, metal: 0.6 });
    var doorG = H.group(g, 0, 0, 2.48);
    H.box(doorG, 0.16, 1.56, 0.34, 0, -0.56, 0, 0, { mat: stoneM });
    H.box(doorG, 0.16, 1.56, 0.34, 0, 0.56, 0, 0, { mat: stoneM });
    H.box(doorG, 1.3, 0.2, 0.38, 0, 0, 1.56, 0, { mat: stoneM });
    var doorPivot = H.group(doorG, -0.46, 0, 0);
    var door = H.box(doorPivot, 0.92, 1.5, 0.08, 0, 0.46, 0.06, 0, { mat: doorWood });
    H.box(doorPivot, 0.92, 0.06, 0.1, 0x2f2a24, 0.46, 0.3, 0.06, { mat: ironM });
    H.box(doorPivot, 0.92, 0.06, 0.1, 0x2f2a24, 0.46, 1.1, 0.06, { mat: ironM });
    var ringH = new T.Mesh(new T.TorusGeometry(0.07, 0.016, 8, 16), ironM);
    ringH.position.set(0.8, 0.78, 0.07); doorPivot.add(ringH);
    H.box(g, 1.4, 0.16, 0.7, 0, 0, 0, 2.9, { mat: stoneM });

    var winMat = H.glassMat(0x2b3842, { shell: true });
    var WT = 0.78, wx = Math.sin(WT) * (R1 - 0.02), wz = Math.cos(WT) * (R1 - 0.02);
    var win = H.group(g, wx, 1.12, wz); win.rotation.y = WT;
    H.box(win, 0.78, 0.9, 0.14, 0, 0, 0, 0.02, { mat: stoneM });
    H.box(win, 0.5, 0.62, 0.16, 0, 0, 0.06, 0.02, { mat: winMat });
    H.box(win, 0.04, 0.62, 0.17, 0, 0, 0.06, 0.02, { mat: stoneM });
    H.box(win, 0.5, 0.04, 0.17, 0, 0, 0.36, 0.02, { mat: stoneM });
    H.box(win, 0.86, 0.07, 0.24, 0, 0, -0.47, 0.06, { mat: stoneM });
    var shutM = H.shellMat(0x4f6474, { rough: 0.8 });
    H.box(win, 0.25, 0.64, 0.04, 0, -0.4, 0, 0.08, { mat: shutM, ry: 0.28 });
    H.box(win, 0.25, 0.64, 0.04, 0, 0.4, 0, 0.08, { mat: shutM, ry: -0.28 });

    /* ---------- outside life ---------- */
    var wash = H.group(g, -3.5, 0, 1.5); wash.rotation.y = 0.35; wash.visible = false;
    H.cyl(wash, 0.045, 0.055, 2.3, 8, 0x6e4f30, 0, 0, 0);
    H.cyl(wash, 0.045, 0.055, 2.3, 8, 0x6e4f30, 2.2, 0, 0);
    H.cyl(wash, 0.012, 0.012, 2.2, 5, 0xd8cdb2, 1.1, 2.22, 0, { rz: Math.PI / 2, mat: H.mat(0xd8cdb2, { rough: 0.9 }) });
    var cloths = [];
    [[0.35, 0xd96f4e, 0.6, 0.74], [1.05, 0x7fa3c0, 0.52, 0.62], [1.72, 0xe8cf6a, 0.46, 0.56]].forEach(function (c, i) {
      var cloth = H.group(wash, c[0], 2.2, 0);
      H.box(cloth, c[2], c[3], 0.03, c[1], 0, -c[3], 0, { mat: H.mat(c[1], { rough: 0.95, side: T.DoubleSide }) });
      cloth.userData.ph = i * 1.3; cloths.push(cloth);
    });
    wash.userData.update = function (t) { cloths.forEach(function (c) { c.rotation.x = Math.sin(t * 1.4 + c.userData.ph) * 0.16 + 0.05; }); };

    var vines = H.group(g, 2.4, 0, 1.3); vines.visible = false;
    H.cyl(vines, 0.05, 0.08, 2.2, 6, 0x5d4630, 0, 0, 0, { rz: 0.12 });
    var leafM = H.mat(0x5f8f4e, { rough: 0.9 });
    [[0.2, 1.5, 0.1], [-0.28, 1.85, 0.12], [0.34, 2.05, 0.05], [-0.12, 1.15, 0.14], [0.18, 0.8, 0.1], [0.05, 2.35, 0]].forEach(function (p, i) {
      H.blob(vines, 0.32, 0, p[0], p[1], p[2], { mat: leafM, sy: 0.72, seed: 20 + i, detail: 1 });
    });
    [[0.1, 1.3], [-0.2, 1.6], [0.25, 1.9]].forEach(function (p) { H.sphere(vines, 0.08, 0x5b3a6e, p[0], p[1], 0.3, { seg: 8, rings: 6 }); });

    H.tree(g, -3.9, 1.2, { h: 2.5, r: 1.0, leaf: 0x7d8f66, leaf2: 0x93a37a, trunk: 0x6b4a30, n: 9, seed: 12, lean: 0.14 });
    [[-1.6, 3.3], [1.95, 3.05], [2.75, 1.95]].forEach(function (p, i) {
      H.cyl(g, 0.2, 0.15, 0.34, 12, 0xb06a44, p[0], 0, p[1]);
      H.blob(g, 0.2, 0xc25e7a, p[0], 0.46, p[1], { seed: 40 + i, detail: 2, jitter: 0.3 });
    });
    var bench = H.group(g, -2.2, 0, 3.1); bench.rotation.y = 0.5;
    H.box(bench, 1.3, 0.07, 0.36, 0x6e4f30, 0, 0.42, 0, { mat: woodM });
    H.box(bench, 0.08, 0.42, 0.3, 0, -0.55, 0, 0, { mat: woodM });
    H.box(bench, 0.08, 0.42, 0.3, 0, 0.55, 0, 0, { mat: woodM });
    H.figure(g, 1.4, 3.6, { ry: 2.6 });
    H.figure(g, -0.9, 3.9, { ry: 0.4, child: true, s: 1 });
    var birds = H.birds(g, { n: 5, r: 4.4, y: 5.0, s: 0.62 });

    /* ---------- interior ---------- */
    var inner = H.group(g, 0, 0, 0);
    H.disc(inner, R0, 0xb9a888, 0, 0.03, 0, { mat: H.mat(0xb9a888, { maps: H.TX.cobble({ n: 8, rows: 8, joint: '#8c7f68' }), rough: 0.9 }) });
    H.plane(inner, 1.7, 1.2, 0, 0.2, 0.05, 0.75, { mat: H.mat(0xffffff, { maps: H.TX.rug(), rough: 0.95 }) });
    var fp = H.group(inner, 0, 0, -1.95);
    var fpM = H.mat(0xa39a8b, { maps: H.TX.stone(), rough: 0.9 });
    H.archWall(fp, 1.6, 1.7, 0.4, 0, 0.86, 1.15, 0, 0, 0, { mat: fpM });
    H.box(fp, 1.8, 0.1, 0.5, 0x8a7a66, 0, 1.7, 0.04, { mat: H.mat(0x8a7a66, { rough: 0.8 }) });
    var fireM = H.mat(0x2a1c14, { emissive: 0xff6a1e, emissiveIntensity: 0, rough: 0.9 });
    H.box(fp, 0.78, 0.5, 0.12, 0, -0.39, 0.1, 0.12, { mat: fireM });
    H.box(fp, 0.9, 0.08, 0.44, 0x6e4f30, 0, 0, 0, { mat: woodM });
    var fireL = H.lamp(fp, 0, 0.5, 0.45, { color: 0xff7a2e, intensity: 3.2, dist: 6, flicker: 0.35 });
    var bed = H.group(inner, 1.5, 0, -0.85); bed.rotation.y = -0.55;
    H.box(bed, 1.75, 0.3, 0.9, 0, -0.87, 0.1, 0, { mat: woodM });
    H.box(bed, 1.68, 0.16, 0.84, 0xf1ead8, -0.84, 0.4, 0, { mat: H.mat(0xf1ead8, { rough: 0.95 }) });
    H.box(bed, 0.5, 0.14, 0.7, 0xd96f4e, -1.5, 0.5, 0, { mat: H.mat(0xd96f4e, { rough: 0.95 }) });
    H.box(bed, 0.16, 0.7, 0.9, 0, -1.87, 0.1, 0, { mat: woodM });
    var tbl = H.group(inner, -0.95, 0, 0.75);
    H.cyl(tbl, 0.55, 0.55, 0.06, 20, 0, 0, 0.72, 0, { mat: woodM });
    H.cyl(tbl, 0.08, 0.1, 0.72, 10, 0, 0, 0, 0, { mat: woodM });
    H.cyl(tbl, 0.26, 0.3, 0.05, 12, 0, 0, 0, 0, { mat: woodM });
    [-0.95, 0.95].forEach(function (dx) {
      H.box(tbl, 0.42, 0.06, 0.42, 0, dx - 0.21, 0.44, 0.1, { mat: woodM });
      H.box(tbl, 0.06, 0.44, 0.4, 0, dx - 0.21 + (dx < 0 ? -0.18 : 0.18), 0, 0.1, { mat: woodM });
    });
    H.cyl(inner, 0.012, 0.012, 0.8, 5, 0x3a342c, 0, 2.0, 0, { mat: H.mat(0x3a342c, { rough: 0.6 }) });
    var lampM = H.mat(0x8a6a1f, { rough: 0.5, metal: 0.6, emissive: 0xffb866, emissiveIntensity: 0 });
    H.cone(inner, 0.2, 0.24, 12, 0, 0, 1.78, 0, { mat: lampM });
    var lampL = H.lamp(inner, 0, 1.7, 0, { color: 0xffb866, intensity: 2.6, dist: 6 });
    var shelf = H.group(inner, -1.75, 1.15, -0.7); shelf.rotation.y = 1.05;
    H.box(shelf, 1.2, 0.06, 0.26, 0, 0, 0, 0, { mat: woodM });
    [[-0.4, 0xc9a227], [0, 0x2e7f7a], [0.38, 0xb06a44]].forEach(function (p, i) {
      H.lathe(shelf, [[0, 0], [0.09, 0], [0.13, 0.12], [0.07, 0.24], [0.09, 0.28], [0, 0.28]], 14, p[1], p[0], 0.06, 0, { mat: H.mat(p[1], { rough: 0.6 }) });
    });
    H.cyl(inner, 0.5, 0.5, 0.07, 18, 0, -1.0, 0.62, -0.2, { mat: woodM });
    H.cyl(inner, 0.09, 0.12, 0.62, 10, 0, -1.0, 0, -0.2, { mat: woodM });
    H.cyl(inner, 0.17, 0.2, 0.52, 12, 0xa8573a, -1.75, 0, 0.55);
    H.cyl(inner, 0.13, 0.17, 0.4, 12, 0x7fa3c0, -1.5, 0, 1.15);

    var refs = { doorPivot: doorPivot, smk: smk, wash: wash, vines: vines, winMat: winMat, fireM: fireM, fireL: fireL, lampM: lampM, lampL: lampL };
    return {
      group: g, frame: { size: 10.6, cy: 2.4 }, base: base,
      facadeMats: [wallMat],
      cut: { n: [0, 0, -1], from: 3.4, to: 0.1 },
      interior: inner,
      arch: [
        { obj: roofG, dir: [0, 3.2, 0], label: 'THE CONE', sub: 'thin stone slabs, no mortar', zh: { label: '圆锥屋顶', sub: '薄石板干砌，不用灰浆' }, anchor: H.anchor(roofG, 1.7, 1.2, 1.0) },
        { obj: pin, dir: [0, 1.0, 0], label: 'PINNACLE', sub: 'caps the cone', zh: { label: '屋顶尖顶', sub: '压住最上面一圈石板' }, anchor: H.anchor(pin, 0, 0.4, 0) },
        { obj: wallG, dir: [0, 0, -4.2], label: 'DRY STONE WALL', sub: 'limestone, laid dry', zh: { label: '干砌石墙', sub: '石灰岩，一块压一块' }, anchor: H.anchor(wallG, -1.9, 1.4, -1.7) },
        { obj: doorG, dir: [0, 0, 2.7], label: 'LOW DOORWAY', sub: 'mind your head', zh: { label: '低矮的门', sub: '进门要低头' }, anchor: H.anchor(doorG, 0, 1.2, 0.3) },
        { obj: fp, dir: [0, 1.1, 0], label: 'HEARTH', sub: 'the only heating', zh: { label: '壁炉', sub: '屋里唯一的取暖' }, anchor: H.anchor(fp, 0, 1.5, 0) },
        { obj: bed, dir: [3.0, 0.3, -0.8], label: 'ALCOVE BED', sub: 'sleeps in the wall', zh: { label: '壁龛床', sub: '嵌在墙里的床' }, anchor: H.anchor(bed, -0.8, 0.7, 0) }
      ],
      toggles: [
        {
          id: 'door', grp: 'house', light: false,
          label: 'Open the door', offLabel: 'Close the door',
          zh: { label: '开门', offLabel: '关门', cardT: '低矮的门', cardText: '石屋的门又矮又窄：少开一面墙，上面的圆锥顶就更稳；小门洞也能把正午的热气挡在外面。进门低头，是回家的一部分。' },
          cardT: 'THE LOW DOORWAY',
          cardText: 'Trullo doors are low and narrow: less wall cut away means a stronger cone above, and a small opening keeps the midday heat out. Ducking to enter is simply part of arriving home.',
          anchor: H.anchor(doorG, 0, 1.3, 0.3),
          apply: function (inst, on) { refs.doorPivot.userData.target = on ? -1.85 : 0; }
        },
        {
          id: 'smoke', label: 'Light the fire', offLabel: 'Let it die down',
          zh: { label: '生火', offLabel: '让火熄了', cardT: '烟囱里的炊烟', cardText: '烧的是修剪下来的橄榄枝和杏仁壳。只有一间屋的家里，炉子既是灶、也是暖气、还是夜里的灯——一天的日子都围着它转。' },
          cardT: 'CHIMNEY SMOKE',
          cardText: 'The fire burns olive prunings and almond shells. In a one-room house the hearth is cooker, heater and evening lamp at once — the whole day is organised around it.',
          anchor: H.anchor(roofG, 1.2, 2.4, 0.55),
          apply: function (inst, on) { refs.smk.group.visible = on; refs.fireM.emissiveIntensity = on ? 1.4 : 0; refs.fireL.userData.on = on ? 3.2 : 0; }
        },
        {
          id: 'wash', label: 'Hang the washing', offLabel: 'Take in the washing',
          zh: { label: '晾衣服', offLabel: '收衣服', cardT: '洗衣日', cardText: '没有院子的人家，把衣服晾在巷子里的两根杆子之间。阿尔贝罗贝洛的白色小巷，整个上午都横着衬衫、床单和桌布，在普利亚的太阳下慢慢变干。' },
          cardT: 'WASH DAY',
          cardText: 'With no garden to spare, washing goes on a line between poles in the lane. In Alberobello the white lanes are crossed all morning by shirts, sheets and tablecloths drying in the Puglian sun.',
          anchor: H.anchor(wash, 1.1, 2.3, 0),
          apply: function (inst, on) { refs.wash.visible = on; }
        },
        {
          id: 'lamp', light: true, label: 'Light the lamp', offLabel: 'Blow out the lamp',
          zh: { label: '点灯', offLabel: '吹灯', cardT: '一扇小窗', cardText: '墙厚，窗小：正午的石屋里又暗又凉，这正是它的用意。到了傍晚，窗里那一点灯光就是整条街的信号——有人在家。' },
          cardT: 'ONE SMALL WINDOW',
          cardText: 'Thick walls and one small window: the trullo stays dim and cool at noon, which is the point. By evening a lamp in the window is the whole street’s signal that someone is home.',
          anchor: H.anchor(g, wx, 1.5, wz + 0.1),
          apply: function (inst, on) { refs.winMat.emissive.setHex(on ? 0xffb45e : 0x000000); refs.winMat.emissiveIntensity = on ? 1.6 : 0; refs.lampM.emissiveIntensity = on ? 1.5 : 0; refs.lampL.userData.on = on ? 2.6 : 0; }
        },
        {
          id: 'vines', label: 'Grow the vines', offLabel: 'Cut back the vines',
          zh: { label: '种葡萄藤', offLabel: '把藤剪了', cardT: '一架遮阴的藤', cardText: '沿着向阳的墙爬上来的葡萄藤，八月给阴凉，九月给葡萄。很多石屋都养着一架——巷子里最老的住户，有些比屋顶的年纪还大。' },
          cardT: 'A VINE FOR SHADE',
          cardText: 'A grape vine trained up the sunny wall gives shade in August and grapes in September. Many trulli keep one — the oldest residents of the lane, some of them, older than the roof.',
          anchor: H.anchor(vines, 0, 2.2, 0.2),
          apply: function (inst, on) { refs.vines.visible = on; }
        }
      ],
      tick: function (dt, t) {
        var dp = refs.doorPivot, tg = dp.userData.target || 0;
        dp.rotation.y += (tg - dp.rotation.y) * Math.min(1, dt * 6);
        refs.smk.update(dt);
        var fl = 1 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.06;
        refs.fireL.intensity = refs.fireL.userData.on * fl;
        refs.lampL.intensity = refs.lampL.userData.on * (1 + Math.sin(t * 5) * 0.05);
        birds.userData.update(t);
      }
    };
  }
});

/* ================= No.2 — THE GER ================= */
window.HOUSES.push({
  id: 'ger', no: '2', nav: 'Ger', title: 'Mongolian ger',
  place: 'ARKHANGAI · MONGOLIA', cover: '#a8583a',
  zh: {
    nav: '蒙古包', title: '蒙古包', place: '蒙古 · 后杭爱',
    intro: '草原上的一顶毡包：木骨架撑起一圈围壁和一把伞骨，羊毛毡一层层裹上去，风绳一拉就住了人。整顶帐篷没有一颗钉子，却能在半天里拆下来装上牛车，跟着牧群搬去下一片草场。顶上的天窗是屋里的眼睛——白天放光，夜里放烟。'
  },
  intro: 'A ger on the open steppe: a timber skeleton of lattice wall and roof poles, wrapped in layers of sheep-wool felt and held down by ropes. There is not a single nail in it, yet it can be taken down in half a day, loaded on a cart and moved with the herd to the next pasture. The crown at the top is the house’s eye — light by day, smoke by night.',
  colors: [
    { name: 'felt white', zh: { name: '毡白' }, css: '#f2ece0', val: 0xf2ece0 },
    { name: 'sky blue', zh: { name: '天蓝' }, css: '#8fb0c8', val: 0x8fb0c8 },
    { name: 'ochre', zh: { name: '赭黄' }, css: '#dcae52', val: 0xdcae52 },
    { name: 'rose', zh: { name: '玫瑰红' }, css: '#c97a68', val: 0xc97a68 },
    { name: 'sage', zh: { name: '草绿' }, css: '#a9b88c', val: 0xa9b88c }
  ],
  build: function (H) {
    var T = H.THREE, g = H.group(null, 0, 0, 0); g.rotation.y = 0.5;
    var rnd = H.rnd(211);

    /* ---------- base board: steppe ---------- */
    var base = H.group(g, 0, 0, 0);
    var groundM = H.mat(0x9aa76c, { maps: H.TX.grass({ base: '#93a868' }), rough: 0.95 });
    H.setRepeat(groundM, 3, 3);
    var rimM = H.mat(0x6b6450, { rough: 0.8 });
    H.cyl(base, 4.95, 4.95, 0.42, 72, 0, 0, -0.42, 0, { mat: [rimM, groundM, rimM] });
    H.contact(base, 7.6, 7.6, 0, 0, { y: 0.012, a: 0.32 });
    var tf = [], tr = H.rnd(19);
    for (var q = 0; q < 90; q++) {
      var a0 = tr() * Math.PI * 2, d0 = 3.2 + tr() * 1.5;
      tf.push({ p: [Math.sin(a0) * d0, 0, Math.cos(a0) * d0], r: [0, tr() * 6, 0], s: 0.7 + tr() * 0.8 });
    }
    H.tufts(base, tf, { color: 0x76894a });

    /* ---------- wall: felt over a lattice ---------- */
    var R = 2.7, WH = 1.5, HC = 1.2, GAP = 0.19;
    var wallG = H.group(g, 0, 0, 0);
    var feltM = H.shellMat(0xf2ece0, { maps: H.TX.felt(), rough: 0.96, normalScale: 0.5 });
    H.setRepeat(feltM, 6, 1.5);
    var feltIn = H.shellMat(0xe8e0cf, { maps: H.TX.felt(), rough: 0.96, side: T.BackSide });
    H.setRepeat(feltIn, 6, 1.5);
    H.cyl(wallG, R, R, WH, 60, 0, 0, 0, 0, { mat: feltM, openEnded: true, thetaStart: GAP, thetaLength: Math.PI * 2 - GAP * 2 });
    H.cyl(wallG, R - 0.1, R - 0.1, WH, 60, 0, 0, 0, 0, { mat: feltIn, openEnded: true, thetaStart: GAP, thetaLength: Math.PI * 2 - GAP * 2 });
    var bandM = H.shellMat(0x8a3b2a, { rough: 0.9 });
    var ropeM = H.shellMat(0x5b4630, { rough: 0.9 });
    H.cyl(wallG, R + 0.014, R + 0.014, 0.2, 60, 0, 0, 0.72, 0, { mat: bandM, openEnded: true, thetaStart: GAP, thetaLength: Math.PI * 2 - GAP * 2 });
    [0.22, 0.62, 1.18, 1.4].forEach(function (y) {
      H.cyl(wallG, R + 0.02, R + 0.02, 0.035, 60, 0, 0, y, 0, { mat: ropeM, openEnded: true, thetaStart: GAP, thetaLength: Math.PI * 2 - GAP * 2 });
    });
    /* khana lattice — the folding wooden wall behind the felt */
    var latM = H.shellMat(0xb9773f, { rough: 0.8 });
    var bars = [], NB = 46;
    for (var b = 0; b < NB; b++) {
      var ph = (b + 0.5) / NB * Math.PI * 2;
      if (ph < GAP + 0.05 || ph > Math.PI * 2 - GAP - 0.05) continue;
      var bx = Math.sin(ph) * (R - 0.16), bz = Math.cos(ph) * (R - 0.16);
      bars.push({ p: [bx, WH / 2, bz], r: [0, ph, 0.42], s: [1, 1, 1] });
      bars.push({ p: [bx, WH / 2, bz], r: [0, ph, -0.42], s: [1, 1, 1] });
    }
    H.inst(wallG, new T.BoxGeometry(0.035, WH * 1.14, 0.035), latM, bars, { cast: false });

    /* ---------- roof: felt cone over a wheel of poles ---------- */
    var roofG = H.group(g, 0, WH, 0);
    var roofM = H.shellMat(0xf2ece0, { maps: H.TX.felt(), rough: 0.96, normalScale: 0.5, side: T.DoubleSide });
    H.setRepeat(roofM, 6, 2);
    H.lathe(roofG, [[R + 0.26, 0], [0.46, HC], [0.46, HC - 0.09], [R + 0.26, -0.09], [R + 0.26, 0]], 56, 0, 0, 0, 0, { mat: roofM });
    H.cyl(roofG, R + 0.28, R + 0.28, 0.1, 60, 0, 0, -0.08, 0, { mat: bandM, openEnded: true });
    var poleM = H.shellMat(0xb9773f, { rough: 0.8 });
    var NP = 40, dr = 0.44 - (R - 0.08), dy = HC - 0.06, PL = Math.sqrt(dr * dr + dy * dy), pa = Math.atan2(-dr, dy);
    var poles = [];
    for (var k = 0; k < NP; k++) {
      var pp = k / NP * Math.PI * 2, rm = (R - 0.08 + 0.44) / 2;
      poles.push({ p: [Math.sin(pp) * rm, (HC - 0.06) / 2, Math.cos(pp) * rm], r: [0, pp - Math.PI / 2, pa], s: [1, PL, 1] });
    }
    H.inst(roofG, new T.CylinderGeometry(0.022, 0.026, 1, 6), poleM, poles, { cast: false });

    /* the roof flap that lifts off the crown */
    var flapG = H.group(roofG, 0, HC + 0.03, 0);
    var flapM = H.shellMat(0xd9c79e, { maps: H.TX.felt(), rough: 0.96, side: T.DoubleSide });
    H.setRepeat(flapM, 2, 2);
    H.mesh(flapG, new T.LatheGeometry([[0.5, -0.004], [1.75, -0.604], [1.75, -0.639], [0.5, -0.039], [0.5, -0.004]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 18, Math.PI / 2 - 0.5, 1.0), flapM, 0, 0, 0);
    var flapH = H.mesh(flapG, new T.BoxGeometry(0.04, 0.04, 0.46), ropeM, 1.55, -0.5, 0);

    /* toono — the crown ring, the house's eye */
    var crownG = H.group(roofG, 0, HC, 0);
    var crownM = H.shellMat(0xb8492a, { rough: 0.7 });
    var goldM = H.shellMat(0xd9a441, { rough: 0.5, metal: 0.3 });
    var cr = new T.Mesh(new T.TorusGeometry(0.46, 0.055, 10, 28), crownM);
    cr.rotation.x = Math.PI / 2; cr.castShadow = true; crownG.add(cr);
    var cr2 = new T.Mesh(new T.TorusGeometry(0.52, 0.022, 8, 28), goldM);
    cr2.rotation.x = Math.PI / 2; cr2.position.y = 0.03; crownG.add(cr2);
    for (var s = 0; s < 4; s++) {
      H.box(crownG, 0.88, 0.04, 0.05, 0, 0, 0.02, 0, { mat: crownM, ry: s * Math.PI / 4 });
    }
    var smk = H.smoke(roofG, 0, HC + 0.35, 0, 0.95); smk.group.visible = false;

    /* ---------- door ---------- */
    var woodM = H.mat(0x8a5f38, { maps: H.TX.wood({ boards: 5 }), rough: 0.8 });
    var doorPaint = H.shellMat(0xc8572b, { maps: H.TX.wood({ boards: 3 }), rough: 0.75 });
    var doorTrim = H.shellMat(0x8a2f22, { rough: 0.8 });
    var doorG = H.group(g, 0, 0, R + 0.02);
    H.box(doorG, 0.11, 1.32, 0.18, 0, -0.52, 0, 0, { mat: doorTrim });
    H.box(doorG, 0.11, 1.32, 0.18, 0, 0.52, 0, 0, { mat: doorTrim });
    H.box(doorG, 1.24, 0.18, 0.1, 0, 0, 1.32, 0, { mat: bandM });
    var doorPivot = H.group(doorG, -0.46, 0, 0);
    var door = H.box(doorPivot, 0.92, 1.3, 0.07, 0, 0.46, 0.03, 0, { mat: doorPaint });
    H.box(doorPivot, 0.92, 0.07, 0.09, 0, 0.46, 0.26, 0.03, { mat: doorTrim });
    H.box(doorPivot, 0.92, 0.07, 0.09, 0, 0.46, 1.0, 0.03, { mat: doorTrim });
    H.box(doorPivot, 0.34, 0.34, 0.09, 0xe2b24a, 0.46, 0.48, 0.03, { mat: H.shellMat(0xe2b24a, { rough: 0.7 }), rz: Math.PI / 4 });
    H.box(doorPivot, 0.12, 0.12, 0.1, 0x2f5d63, 0.46, 0.59, 0.03, { mat: H.shellMat(0x2f5d63, { rough: 0.7 }), rz: Math.PI / 4 });
    var knob = new T.Mesh(new T.SphereGeometry(0.045, 10, 8), H.shellMat(0xd9a441, { rough: 0.4, metal: 0.6 }));
    knob.position.set(0.82, 0.66, 0.07); doorPivot.add(knob);

    /* ---------- outside life ---------- */
    function sheep(p, x, z, ry, sc) {
      var sg = H.group(p, x, 0, z); sg.rotation.y = ry; sg.scale.setScalar(sc || 1);
      var wool = H.mat(0xe9e3d4, { maps: H.TX.felt({ base: '#e9e3d4' }), rough: 0.96 });
      var dark = H.mat(0x3a342c, { rough: 0.8 });
      H.blob(sg, 0.3, 0, 0, 0.38, 0, { mat: wool, sy: 0.82, sz: 1.35, seed: 3, detail: 2, jitter: 0.18 });
      H.sphere(sg, 0.12, 0, 0, 0.5, 0.42, { mat: dark, seg: 10, rings: 8 });
      [[-0.13, -0.2], [0.13, -0.2], [-0.13, 0.2], [0.13, 0.2]].forEach(function (w) { H.cyl(sg, 0.03, 0.03, 0.24, 6, 0, w[0], 0, w[1], { mat: dark }); });
      return sg;
    }
    var herd = H.group(g, 0, 0, 0); herd.visible = false;
    sheep(herd, -3.5, 2.0, 0.8, 1.0); sheep(herd, -4.0, 0.9, 2.2, 0.9); sheep(herd, -3.1, 3.0, -0.6, 0.85);
    sheep(herd, 3.6, 2.3, -1.2, 0.95); sheep(herd, 4.1, 1.2, 0.4, 0.8);

    var cart = H.group(g, 3.3, 0, -1.2); cart.rotation.y = 0.9;
    H.box(cart, 1.5, 0.07, 0.82, 0, 0, 0.56, 0, { mat: woodM });
    H.box(cart, 1.5, 0.28, 0.05, 0, 0, 0.63, 0.4, { mat: woodM });
    H.box(cart, 1.5, 0.28, 0.05, 0, 0, 0.63, -0.4, { mat: woodM });
    H.box(cart, 0.05, 0.28, 0.82, 0, -0.75, 0.63, 0, { mat: woodM });
    [-0.2, 0.2].forEach(function (dz) { H.box(cart, 1.5, 0.06, 0.06, 0, 1.45, 0.52, dz, { mat: woodM, rz: -0.16 }); });
    [-0.5, 0.5].forEach(function (dx) {
      var wh = H.mesh(cart, new T.TorusGeometry(0.36, 0.045, 8, 20), woodM, dx, 0.4, 0);
      wh.rotation.y = Math.PI / 2;
      for (var w = 0; w < 4; w++) H.box(wh, 0.7, 0.035, 0.035, 0, 0, -0.0175, 0, { mat: woodM, rz: w * Math.PI / 4 });
    });
    [[-2.4, 3.3], [2.2, 3.5], [-3.6, -1.6]].forEach(function (p, i) {
      H.lathe(g, [[0, 0], [0.16, 0], [0.2, 0.12], [0.18, 0.34], [0.1, 0.42], [0.12, 0.48], [0, 0.48]], 14, 0x9aa3a8, p[0], 0, p[1],
        { mat: H.mat(0x9aa3a8, { rough: 0.35, metal: 0.7 }) });
      if (i === 0) H.cyl(g, 0.05, 0.05, 1.3, 6, 0x5b4630, p[0] + 0.7, 0, p[1] - 0.2);
    });
    H.figure(g, 1.2, 3.7, { ry: 2.7 });
    H.figure(g, -1.0, 3.9, { ry: 0.3, child: true, s: 1 });
    var birds = H.birds(g, { n: 5, r: 4.4, y: 4.6, s: 0.6 });

    /* ---------- interior ---------- */
    var inner = H.group(g, 0, 0, 0);
    var floorM = H.mat(0x9a7b55, { maps: H.TX.wood({ boards: 9 }), rough: 0.85 });
    H.setRepeat(floorM, 2, 2);
    H.disc(inner, R - 0.12, 0x9a7b55, 0, 0.03, 0, { mat: floorM });
    H.plane(inner, 2.2, 1.5, 0, 0.05, 0.5, 0.9, { mat: H.mat(0xffffff, { maps: H.TX.rug({ base: '#8a2f22', a: '#e2b24a', b: '#2f5d63' }), rough: 0.95 }) });

    var stove = H.group(inner, 0, 0, -0.7);
    var ironM = H.mat(0x2f2a26, { rough: 0.55, metal: 0.5 });
    H.cyl(stove, 0.3, 0.32, 0.52, 18, 0, 0, 0.12, 0, { mat: ironM });
    H.cyl(stove, 0.34, 0.34, 0.05, 18, 0, 0, 0.62, 0, { mat: ironM });
    H.cyl(stove, 0.06, 0.06, WH + HC - 0.9, 10, 0, 0, 0.66, 0, { mat: ironM });
    for (var lg = 0; lg < 3; lg++) H.cyl(stove, 0.03, 0.03, 0.14, 6, 0, Math.sin(lg * 2.1) * 0.22, 0, Math.cos(lg * 2.1) * 0.22, { mat: ironM });
    var fireM = H.mat(0x1c1410, { emissive: 0xff6a1e, emissiveIntensity: 0, rough: 0.9 });
    H.box(stove, 0.26, 0.2, 0.05, 0, 0, 0.24, 0.31, { mat: fireM });
    var fireL = H.lamp(stove, 0, 0.36, 0.6, { color: 0xff7a2e, intensity: 3.0, dist: 6, flicker: 0.35 });

    var tbl = H.group(inner, 0, 0, 0.55);
    var paintM = H.mat(0xc8572b, { rough: 0.7 });
    H.box(tbl, 1.2, 0.06, 0.72, 0, 0, 0.3, 0, { mat: paintM });
    [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]].forEach(function (p) { H.box(tbl, 0.07, 0.3, 0.07, 0, p[0], 0, p[1], { mat: paintM }); });
    H.lathe(tbl, [[0, 0], [0.1, 0], [0.14, 0.08], [0.09, 0.2], [0.11, 0.24], [0, 0.24]], 14, 0x2f5d63, 0.25, 0.36, 0.05, { mat: H.mat(0x2f5d63, { rough: 0.6 }) });
    H.cyl(tbl, 0.06, 0.05, 0.1, 10, 0xe2b24a, -0.25, 0.36, 0.08, { mat: H.mat(0xe2b24a, { rough: 0.5 }) });
    [-0.9, 0.9].forEach(function (dx) {
      H.box(inner, 0.42, 0.05, 0.42, 0, dx, 0.22, 0.55, { mat: paintM });
      [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]].forEach(function (p) { H.box(inner, 0.05, 0.22, 0.05, 0, dx + p[0], 0, 0.55 + p[1], { mat: paintM }); });
    });

    var chest = H.group(inner, -1.9, 0, -0.75); chest.rotation.y = 1.1;
    var chestM = H.mat(0xc8572b, { rough: 0.7 });
    H.box(chest, 1.1, 0.5, 0.5, 0, 0, 0.06, 0, { mat: chestM });
    H.box(chest, 1.16, 0.07, 0.56, 0, 0, 0.56, 0, { mat: H.mat(0xe2b24a, { rough: 0.6 }) });
    H.box(chest, 1.14, 0.06, 0.54, 0, 0, 0.3, 0, { mat: H.mat(0x2f5d63, { rough: 0.7 }) });

    var bedM = H.mat(0x8a2f22, { maps: H.TX.felt({ base: '#8a2f22' }), rough: 0.95 });
    var bedW = H.mat(0xf1ead8, { maps: H.TX.felt({ base: '#f1ead8' }), rough: 0.95 });
    [[1.75, -0.95, -0.75], [1.2, -1.85, -1.3]].forEach(function (p) {
      var bd = H.group(inner, p[0], 0, p[1]); bd.rotation.y = p[2];
      H.box(bd, 1.8, 0.2, 0.85, 0, 0, 0.06, 0, { mat: woodM });
      H.box(bd, 1.74, 0.12, 0.8, 0, 0, 0.26, 0, { mat: bedW });
      H.box(bd, 1.1, 0.06, 0.82, 0, -0.3, 0.38, 0, { mat: bedM });
      H.box(bd, 0.36, 0.14, 0.6, 0, 0.68, 0.38, 0, { mat: bedW });
    });

    var HA = -2.9, HR = 2.45;
    var hang = H.group(inner, Math.sin(HA) * HR, 0.52, Math.cos(HA) * HR); hang.rotation.y = HA;
    H.box(hang, 1.2, 0.66, 0.03, 0, 0, 0.05, 0, { mat: H.mat(0x2f5d63, { maps: H.TX.felt({ base: '#2f5d63' }), rough: 0.95, side: T.DoubleSide }) });
    H.box(hang, 1.2, 0.1, 0.04, 0, 0, 0.6, 0, { mat: H.mat(0xe2b24a, { rough: 0.9, side: T.DoubleSide }) });
    H.box(hang, 1.2, 0.1, 0.04, 0, 0, 0, 0, { mat: H.mat(0xc8572b, { rough: 0.9, side: T.DoubleSide }) });

    H.cyl(inner, 0.012, 0.012, 0.5, 5, 0, 0, WH + HC - 0.5, 0.1, { mat: H.mat(0x3a342c, { rough: 0.6 }) });
    var lampM = H.mat(0x8a6a1f, { rough: 0.5, metal: 0.6, emissive: 0xffb866, emissiveIntensity: 0 });
    H.lathe(inner, [[0.05, 0.24], [0.16, 0.12], [0.2, 0], [0.18, 0]], 14, 0, 0, WH + HC - 0.74, 0.1, { mat: lampM });
    var lampL = H.lamp(inner, 0, WH + HC - 0.82, 0.1, { color: 0xffb866, intensity: 2.8, dist: 7 });
    H.lathe(inner, [[0, 0], [0.2, 0], [0.28, 0.16], [0.22, 0.36], [0.26, 0.42], [0, 0.42]], 16, 0x3a342c, 0.9, 0.03, 1.75, { mat: H.mat(0x3a342c, { rough: 0.6, metal: 0.3 }) });

    var refs = { doorPivot: doorPivot, smk: smk, herd: herd, flapG: flapG, fireM: fireM, fireL: fireL, lampM: lampM, lampL: lampL, crownM: crownM };
    return {
      group: g, frame: { size: 10.6, cy: 1.7 }, base: base,
      facadeMats: [feltM],
      cut: { n: [0, 0, -1], from: 3.4, to: 0.1 },
      interior: inner,
      arch: [
        { obj: roofG, dir: [0, 3.0, 0], label: 'THE ROOF FELT', sub: 'wool, laid in layers', zh: { label: '顶毡', sub: '羊毛毡，一层层铺' }, anchor: H.anchor(roofG, 1.5, 0.5, 1.2) },
        { obj: crownG, dir: [0, 1.1, 0], label: 'THE TOONO', sub: 'the crown, and the eye', zh: { label: '天窗', sub: '顶上的圈，屋子的眼' }, anchor: H.anchor(crownG, 0, 0.06, 0) },
        { obj: wallG, dir: [0, 0, -4.0], label: 'KHANA LATTICE', sub: 'folds flat for the cart', zh: { label: '围壁哈那', sub: '能折起来装车' }, anchor: H.anchor(wallG, 2.5, 0.9, 1.0) },
        { obj: doorG, dir: [0, 0, 2.1], label: 'PAINTED DOOR', sub: 'the only fixed thing', zh: { label: '彩绘木门', sub: '整顶包里唯一不拆的' }, anchor: H.anchor(doorG, 0, 0.9, 0.3) },
        { obj: stove, dir: [0, 1.0, 0], label: 'THE STOVE', sub: 'heat, cooking, all of it', zh: { label: '铁炉子', sub: '取暖、做饭都靠它' }, anchor: H.anchor(stove, 0, 0.7, 0) },
        { obj: chest, dir: [-2.6, 0.3, 0.8], label: 'PAINTED CHEST', sub: 'everything the family owns', zh: { label: '彩绘木箱', sub: '全家的家当都在里面' }, anchor: H.anchor(chest, 0, 0.5, 0) }
      ],
      toggles: [
        {
          id: 'door', grp: 'house', light: false,
          label: 'Open the door', offLabel: 'Close the door',
          zh: { label: '开门', offLabel: '关门', cardT: '彩绘的门', cardText: '门是整顶包里唯一不折叠的部分：木头做成，漆成橙红，画上吉祥的纹样。它朝着东南开——迎着太阳升起的地方，也迎着客人来的方向。' },
          cardT: 'THE PAINTED DOOR',
          cardText: 'The door is the one part of a ger that never folds: a wooden leaf, painted orange-red and patterned for luck. It faces south-east, towards the sunrise and towards whoever is riding in to visit.',
          anchor: H.anchor(doorG, 0, 1.3, 0.3),
          apply: function (inst, on) { refs.doorPivot.userData.target = on ? -1.9 : 0; }
        },
        {
          id: 'smoke', label: 'Light the stove', offLabel: 'Let it die down',
          zh: { label: '生火', offLabel: '让火熄了', cardT: '炉子与天窗', cardText: '铁炉子立在屋子正中，烟囱从顶上的天窗伸出去。蒙古包没有烟道，全靠天窗放烟——所以晴天里，毡包顶上总有一缕白烟。' },
          cardT: 'STOVE AND CROWN',
          cardText: 'The iron stove stands in the middle of the room and its pipe goes straight up through the crown. A ger has no chimney to speak of, so the smoke leaves by the same opening that lets the daylight in.',
          anchor: H.anchor(roofG, 0, HC + 0.3, 0),
          apply: function (inst, on) { refs.smk.group.visible = on; refs.fireM.emissiveIntensity = on ? 1.5 : 0; refs.fireL.userData.on = on ? 3.0 : 0; }
        },
        {
          id: 'flap', label: 'Lift the roof flap', offLabel: 'Pull the flap down',
          zh: { label: '掀顶毡', offLabel: '盖回顶毡', cardT: '掀开一块毡', cardText: '顶毡是活动的：热了掀开一条缝，让风进来、让烟出去；冷了再盖严。牧人从这块毡的缝隙里看天色，决定今天搬家还是再住一天。' },
          cardT: 'THE ROOF FLAP',
          cardText: 'The roof felt is adjustable: pull a corner back in the heat to let the wind in and the smoke out, then cover it tight again at night. It is through this gap that a herder reads the sky and decides whether to move on.',
          anchor: H.anchor(flapG, 1.2, -0.34, 0),
          apply: function (inst, on) { refs.flapG.userData.target = on ? 0.85 : 0; }
        },
        {
          id: 'lamp', light: true, label: 'Light the lamp', offLabel: 'Blow out the lamp',
          zh: { label: '点灯', offLabel: '吹灯', cardT: '天黑以后', cardText: '毡壁挡风，却挡不住光。夜里点灯，整顶包从里面透出一圈暖黄，草原上很远就能看见——那是家里还有人的意思。' },
          cardT: 'AFTER DARK',
          cardText: 'Felt stops the wind but not the light. With the lamp lit the whole ger glows warm from inside, visible from far across the steppe — which is exactly how you find your way home.',
          anchor: H.anchor(inner, 0, WH + HC - 0.5, 0.1),
          apply: function (inst, on) { refs.lampM.emissiveIntensity = on ? 1.6 : 0; refs.lampL.userData.on = on ? 2.8 : 0; }
        },
        {
          id: 'herd', label: 'Bring the herd in', offLabel: 'Let them graze',
          zh: { label: '羊群回来', offLabel: '让羊去吃草', cardT: '傍晚的羊群', cardText: '羊是草原上的硬通货：一家的羊群有多大，日子就有多宽裕。傍晚把羊赶回毡包周围，清点完数目，这一天才算结束。' },
          cardT: 'THE HERD AT DUSK',
          cardText: 'Sheep are the currency of the steppe: the size of a family’s flock is the size of its life. At dusk they are brought in close around the ger and counted, and only then is the day done.',
          anchor: H.anchor(herd, -3.6, 0.9, 2.0),
          apply: function (inst, on) { refs.herd.visible = on; }
        }
      ],
      tick: function (dt, t) {
        var dp = refs.doorPivot, tg = dp.userData.target || 0;
        dp.rotation.y += (tg - dp.rotation.y) * Math.min(1, dt * 6);
        var fg = refs.flapG, ft = fg.userData.target || 0;
        fg.rotation.z += (ft - fg.rotation.z) * Math.min(1, dt * 3.5);
        refs.smk.update(dt);
        var fl = 1 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.06;
        refs.fireL.intensity = refs.fireL.userData.on * fl;
        refs.lampL.intensity = refs.lampL.userData.on * (1 + Math.sin(t * 5) * 0.05);
        birds.userData.update(t);
      }
    };
  }
});

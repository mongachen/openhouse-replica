/* House 5: Icelandic turf house */
window.HOUSES = window.HOUSES || [];
window.HOUSES.push({
  id: 'turf', no: '5', nav: 'Turf house', title: 'Icelandic turf house',
  place: 'SKÓGAR · ICELAND', cover: '#4f6152',
  zh: {
    nav: '冰岛草顶屋', title: '冰岛草顶屋', place: '冰岛 · 斯科加尔',
    intro: '冰岛南部的一座草顶屋：墙是干砌的石头，厚得能挡住北大西洋的风；屋顶铺着活的草，只有朝向院子的山墙才用木头——那是唯一能和天气讲道理的地方。在几乎没有树、风却刮个不停的岛上，草就是最便宜的保温层。'
  },
  intro: 'A turf house in the south of Iceland: stone walls a metre thick, a roof of living grass, and timber only where the weather can be argued with — the gable end that faces the farmyard. Turf was the insulation of a country with almost no trees and all the wind in the world.',
  colors: [
    { name: 'rust red', zh: { name: '铁锈红' }, css: '#a03d2d', val: 0xa03d2d },
    { name: 'tar black', zh: { name: '焦油黑' }, css: '#2e2a26', val: 0x2e2a26 },
    { name: 'white', zh: { name: '雪白' }, css: '#ece7da', val: 0xece7da },
    { name: 'ochre', zh: { name: '赭黄' }, css: '#c9962e', val: 0xc9962e },
    { name: 'fjord blue', zh: { name: '峡湾蓝' }, css: '#3f6186', val: 0x3f6186 }
  ],
  build: function (H) {
    var T = H.THREE, g = H.group(null, 0, 0, 0); g.rotation.y = 0.6;
    var rnd = H.rnd(505);

    /* a polygon in the x–y plane extruded along z — keeps world-space UVs, so the
       section through the walls and the turf reads as one continuous material */
    function prism(p, pts, z0, z1, material) {
      var s = new T.Shape(), i;
      for (i = 0; i < pts.length; i++) { if (i) s.lineTo(pts[i][0], pts[i][1]); else s.moveTo(pts[i][0], pts[i][1]); }
      s.closePath();
      var geo = new T.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false });
      geo.translate(0, 0, z0);
      return H.mesh(p, geo, material, 0, 0, 0);
    }
    /* the cut-away plane comes to rest at z = 0.1; a wafer of every solid it crosses sits just
       behind it, hidden inside the solid until the house is opened — then the wall and the turf
       read as a filled section instead of a hollow shell */
    var CUTZ = 0.08;
    function section(p, pts, material) { return prism(p, pts, CUTZ - 0.02, CUTZ, material); }
    /* roof geometry: the main ridge runs along z, the low annex roof beside it */
    var RY = 2.602, SL = 0.62, TURF = 0.52, TH = Math.atan(SL);
    function roofY(x) { return RY - SL * Math.abs(x); }                       /* underside of the turf */
    var AX = 3.075, AW = 0.675;
    function aY(x) { return 0.95 + SL * (AW - Math.abs(x - AX)); }           /* annex roof underside */

    /* ---------- base board: a lava field with a mossy home field ---------- */
    var base = H.group(g, 0, 0, 0);
    var lavaM = H.mat(0x74787c, { maps: H.TX.cobble({ n: 7, rows: 7 }), rough: 0.94 });
    H.setRepeat(lavaM, 4, 4);
    var rimM = H.mat(0x3b3f42, { rough: 0.82 });
    H.cyl(base, 4.95, 4.95, 0.42, 72, 0, 0, -0.42, 0, { mat: [rimM, lavaM, rimM] });
    H.contact(base, 8.8, 8.8, 0.6, -0.2, { y: 0.012, a: 0.36 });
    var fieldM = H.mat(0xd0d8b4, { maps: H.TX.grass({ base: '#7f9a52' }), rough: 0.95 });
    H.setRepeat(fieldM, 3, 3);
    H.disc(base, 2.05, 0, 0.2, 0.006, 2.75, { mat: fieldM, seg: 56 });
    var rockM = H.mat(0x4a4d50, { rough: 0.95 });
    [[-3.2, 3.0, 0.42], [-4.3, -0.5, 0.55], [4.3, -1.2, 0.45], [-2.4, 3.9, 0.34],
     [1.2, 4.35, 0.3], [-3.0, -3.1, 0.6], [2.9, -3.2, 0.5], [4.4, 1.1, 0.3], [0.6, -4.3, 0.4]].forEach(function (p, i) {
      H.blob(base, p[2], 0, p[0], p[2] * 0.35, p[1], { mat: rockM, seed: 60 + i, detail: 1, sy: 0.6, jitter: 0.3 });
    });

    /* ---------- materials ---------- */
    var stoneM = H.shellMat(0x9a958a, { maps: H.TX.stone(), rough: 0.93, side: T.DoubleSide });
    H.setRepeat(stoneM, 0.55, 0.55);
    var wallTurfM = H.shellMat(0xd6d4c0, { maps: H.TX.grass(), rough: 0.96, side: T.DoubleSide });
    var roofTurfM = H.shellMat(0xffffff, { maps: H.TX.grass({ base: '#5c7a3b' }), rough: 0.96, side: T.DoubleSide });
    var sodM = H.shellMat(0xffffff, { maps: H.TX.grass(), rough: 0.96 });
    H.setRepeat(roofTurfM, 1.3, 1.3);
    var roofBoardM = H.shellMat(0x7d6146, { maps: H.TX.wood({ boards: 6 }), rough: 0.88 });
    H.setRepeat(roofBoardM, 1, 1);
    var facadeMat = H.shellMat(0xa03d2d, { maps: H.TX.plaster({ base: '#ffffff' }), rough: 0.84 });
    var boardMat = H.shellMat(0xa03d2d, { maps: H.TX.plaster({ base: '#ffffff' }), rough: 0.84 });
    H.setRepeat(facadeMat, 1.6, 1.6);
    var trimM = H.shellMat(0xc3baa6, { rough: 0.85 });
    var darkWoodM = H.shellMat(0x4a3626, { maps: H.TX.wood({ boards: 4, base: '#c' }), rough: 0.82 });
    H.setRepeat(darkWoodM, 1, 1);
    var ironM = H.shellMat(0x2b2824, { rough: 0.5, metal: 0.55 });
    var voidM = H.shellMat(0x1b1714, { rough: 0.95 });
    /* section faces: plain materials (never clipped) that share the stone and grass maps */
    var stoneCutM = H.mat(0xb0aa9c, { maps: H.TX.stone(), rough: 0.93 });
    var turfCutM = H.mat(0x9c8462, { maps: H.TX.grass(), rough: 0.95 });
    var boardCutM = H.mat(0x86694c, { rough: 0.9 });

    /* ---------- main walls: stone footing, turf above, sloping up to the roof ---------- */
    var wallG = H.group(g, 0, 0, 0);
    var ZB = -3.0, ZF = 2.35, XI = 1.5, XO = 2.1;
    [-1, 1].forEach(function (sx) {
      var plinth = [[sx * XI, 0], [sx * (XO + 0.1), 0], [sx * (XO + 0.1), 0.48], [sx * XI, 0.48]];
      var sodWall = [[sx * XI, 0.48], [sx * XO, 0.48], [sx * XO, roofY(XO) - 0.15], [sx * XI, roofY(XI) - 0.15]];
      prism(wallG, plinth, ZB, ZF, stoneM); section(wallG, plinth, stoneCutM);
      prism(wallG, sodWall, ZB, ZF, wallTurfM); section(wallG, sodWall, turfCutM);
    });
    prism(wallG, [[-1.56, 0], [1.56, 0], [1.56, 0.48], [-1.56, 0.48]], ZB - 0.02, -2.38, stoneM);
    prism(wallG, [[-1.56, 0.48], [1.56, 0.48], [1.56, roofY(1.56) - 0.15], [0, RY - 0.15], [-1.56, roofY(1.56) - 0.15]], ZB - 0.02, -2.4, wallTurfM);

    /* turf laid in herringbone courses on the outside of the walls */
    var sodGeo = new T.BoxGeometry(1, 1, 1), sods = [];
    function herring(arr, face, c, a0, a1, y0, y1, n) {
      var rows = Math.max(2, Math.round((y1 - y0) / 0.2)), cols = Math.max(2, Math.round((a1 - a0) / 0.28)), r, k;
      for (r = 0; r < rows; r++) for (k = 0; k < cols; k++) {
        var v = 0.7 + rnd() * 0.42, ang = ((r + k) % 2 ? 1 : -1) * 0.55;
        var y = y0 + (r + 0.5) * (y1 - y0) / rows, u = a0 + (k + 0.5) * (a1 - a0) / cols;
        var col = new T.Color(0.5 * v, 0.62 * v, 0.33 * v).getHex();
        if (face === 'x') arr.push({ p: [c + n * 0.035, y, u], r: [ang, 0, 0], s: [0.09, 0.17, 0.29], c: col });
        else arr.push({ p: [u, y, c + n * 0.035], r: [0, 0, ang], s: [0.29, 0.17, 0.09], c: col });
      }
    }
    herring(sods, 'x', -XO, ZB + 0.05, ZF - 0.05, 0.54, 1.1, -1);
    herring(sods, 'x', XO, 1.05, ZF - 0.05, 0.54, 1.1, 1);
    herring(sods, 'x', XO, ZB + 0.05, -1.95, 0.54, 1.1, 1);
    herring(sods, 'z', ZB - 0.02, -1.45, 1.45, 0.54, 1.1, -1);
    H.inst(wallG, sodGeo, sodM, sods);

    /* ---------- the turf roof: birch boards on rafters, a slab of living turf on top ---------- */
    var roofG = H.group(g, 0, 0, 0);
    var ZE0 = -3.15, ZE1 = 2.55;
    var turfPts = [[-2.4, roofY(2.4)], [-2.4, roofY(2.4) + TURF], [0, RY + TURF], [2.4, roofY(2.4) + TURF], [2.4, roofY(2.4)], [0, RY]];
    var boardPts = [[-2.4, roofY(2.4) - 0.05], [-2.4, roofY(2.4)], [0, RY], [2.4, roofY(2.4)], [2.4, roofY(2.4) - 0.05], [0, RY - 0.05]];
    prism(roofG, turfPts, ZE0, ZE1, roofTurfM); section(roofG, turfPts, turfCutM);
    prism(roofG, boardPts, ZE0, ZE1, roofBoardM); section(roofG, boardPts, boardCutM);
    var rafterGeo = new T.BoxGeometry(1, 0.09, 0.09), rafters = [];
    for (var rz = -2.85; rz <= 2.45; rz += 0.6) {
      [-1, 1].forEach(function (sx) {
        var v = 0.78 + rnd() * 0.36;
        rafters.push({ p: [sx * 1.2, roofY(1.2) - 0.095, rz], r: [0, 0, -sx * TH], s: [2.8, 1, 1], c: new T.Color(v, v, v).getHex() });
      });
    }
    H.inst(roofG, rafterGeo, roofBoardM, rafters);
    /* chimney, ridge turf and grass tufts */
    H.box(roofG, 0.36, 1.0, 0.36, 0, 0.95, 2.3, -1.9, { mat: stoneM });
    H.box(roofG, 0.46, 0.08, 0.46, 0, 0.95, 3.3, -1.9, { mat: stoneM });
    var tuftGeo = new T.ConeGeometry(0.05, 0.26, 4); tuftGeo.translate(0, 0.13, 0);
    var tuftM = H.shellMat(0x5f8140, { rough: 0.9 }), roofTufts = [], ti;
    for (ti = 0; ti < 300; ti++) {
      var tx = (rnd() * 2 - 1) * 2.3, tz = ZE0 + 0.1 + rnd() * (ZE1 - ZE0 - 0.2), tv = 0.7 + rnd() * 0.6;
      roofTufts.push({
        p: [tx, RY + TURF - SL * Math.abs(tx) - 0.03, tz], r: [0, rnd() * 3, 0],
        s: [0.7 + rnd() * 0.8, 0.6 + rnd() * 1.1, 0.7 + rnd() * 0.8], c: new T.Color(0.3 * tv, 0.44 * tv, 0.2 * tv).getHex()
      });
    }
    H.inst(roofG, tuftGeo, tuftM, roofTufts, { cast: false });
    var smk = H.smoke(roofG, 0.95, 3.45, -1.9, 0.85); smk.group.visible = false;

    /* ---------- the timber gable: the only part of the house that argues with the weather ---------- */
    var gableG = H.group(g, 0, 0, 0);
    prism(gableG, [[-2.1, 0], [2.1, 0], [2.1, roofY(2.1) - 0.07], [0, RY - 0.07], [-2.1, roofY(2.1) - 0.07]], ZF, ZF + 0.12, facadeMat);
    var boardGeo = new T.BoxGeometry(1, 1, 0.045);
    function boards(parent, x0, x1, topFn, zc) {
      var items = [], n = Math.max(2, Math.round((x1 - x0) / 0.2)), w = (x1 - x0) / n, i;
      for (i = 0; i < n; i++) {
        var x = x0 + (i + 0.5) * w, h = topFn(x) - 0.03, v = 0.86 + rnd() * 0.2;
        items.push({ p: [x, h / 2, zc], s: [w * 0.93, h, 1], c: new T.Color(v, v, v * 0.97).getHex() });
      }
      return H.inst(parent, boardGeo, boardMat, items);
    }
    boards(gableG, -2.08, 2.08, function (x) { return roofY(x) - 0.05; }, ZF + 0.14);
    [-1, 1].forEach(function (sx) {
      H.box(gableG, 2.9, 0.2, 0.14, 0, sx * 1.2, RY + TURF - SL * 1.2 - 0.16, ZE1 + 0.03, { mat: trimM, rz: -sx * TH });
    });
    /* door: dark opening, timber frame, a plank leaf on iron bands */
    var doorX = -0.6;
    H.box(gableG, 0.9, 1.5, 0.02, 0, doorX, 0.05, ZF + 0.17, { mat: voidM });
    H.box(gableG, 0.14, 1.62, 0.15, 0, doorX - 0.52, 0, ZF + 0.18, { mat: darkWoodM });
    H.box(gableG, 0.14, 1.62, 0.15, 0, doorX + 0.52, 0, ZF + 0.18, { mat: darkWoodM });
    H.box(gableG, 1.3, 0.16, 0.17, 0, doorX, 1.6, ZF + 0.18, { mat: darkWoodM });
    var doorPivot = H.group(gableG, doorX - 0.45, 0, ZF + 0.22);
    H.box(doorPivot, 0.86, 1.38, 0.07, 0, 0.43, 0.14, 0, { mat: darkWoodM });
    H.box(doorPivot, 0.86, 0.06, 0.09, 0, 0.43, 0.3, 0, { mat: ironM });
    H.box(doorPivot, 0.86, 0.06, 0.09, 0, 0.43, 1.16, 0, { mat: ironM });
    var ringH = new T.Mesh(new T.TorusGeometry(0.07, 0.016, 8, 16), ironM);
    ringH.position.set(0.76, 0.78, 0.09); doorPivot.add(ringH);
    H.box(g, 1.4, 0.12, 0.55, 0, doorX, 0, ZF + 0.5, { mat: stoneM });
    /* windows: small, white-framed, deep in the boards */
    var winMat = H.glassMat(0x2b3842, { shell: true });
    function windowAt(x, y, w, h) {
      H.box(gableG, w + 0.16, h + 0.16, 0.1, 0, x, y - 0.08, ZF + 0.16, { mat: trimM });
      H.box(gableG, w, h, 0.12, 0, x, y, ZF + 0.16, { mat: winMat });
      H.box(gableG, 0.04, h, 0.03, 0, x, y, ZF + 0.225, { mat: trimM });
      H.box(gableG, w, 0.04, 0.03, 0, x, y + h / 2 - 0.02, ZF + 0.225, { mat: trimM });
    }
    windowAt(0.75, 0.6, 0.46, 0.62);
    windowAt(1.55, 0.6, 0.46, 0.62);
    windowAt(0, 1.55, 0.34, 0.4);

    /* ---------- the low annex: a second turf roof in the row, the farm's storehouse ---------- */
    var annexG = H.group(g, 0, 0, 0), annexRoofG = H.group(g, 0, 0, 0);
    var AZ0 = -1.9, AZ1 = 0.9;
    var aWall = [[3.2, 0], [3.65, 0], [3.65, aY(3.65) - 0.15], [3.2, aY(3.2) - 0.15]];
    var aPlinth = [[3.15, 0], [3.72, 0], [3.72, 0.4], [3.15, 0.4]];
    prism(annexG, aWall, AZ0, AZ1 + 0.1, wallTurfM); section(annexG, aWall, turfCutM);
    prism(annexG, aPlinth, AZ0, AZ1 + 0.1, stoneM); section(annexG, aPlinth, stoneCutM);
    var annexEnd = [[2.11, 0], [3.19, 0], [3.19, aY(3.19) - 0.15], [AX, aY(AX) - 0.15], [2.4, aY(2.4) - 0.15], [2.4, 1.05], [2.11, 1.05]];
    prism(annexG, annexEnd, AZ0, AZ0 + 0.5, wallTurfM);
    prism(annexG, annexEnd, AZ1, AZ1 + 0.1, facadeMat);
    boards(annexG, 2.12, 3.18, function (x) { return x < 2.4 ? 1.05 : aY(x) - 0.05; }, AZ1 + 0.12);
    H.box(annexG, 0.5, 0.92, 0.05, 0, 2.72, 0.02, AZ1 + 0.14, { mat: darkWoodM });
    H.box(annexG, 0.5, 0.05, 0.06, 0, 2.72, 0.62, AZ1 + 0.145, { mat: ironM });
    var annexSods = [];
    herring(annexSods, 'x', 3.65, AZ0 + 0.05, AZ1 + 0.05, 0.46, 0.78, 1);
    H.inst(annexG, sodGeo, sodM, annexSods);
    var AR0 = AZ0 - 0.1, AR1 = AZ1 + 0.16;
    var aTurf = [[2.4, aY(2.4)], [2.4, aY(2.4) + 0.36], [AX, aY(AX) + 0.36], [3.75, aY(3.75) + 0.36], [3.75, aY(3.75)], [AX, aY(AX)]];
    var aBoard = [[2.4, aY(2.4) - 0.05], [2.4, aY(2.4)], [AX, aY(AX)], [3.75, aY(3.75)], [3.75, aY(3.75) - 0.05], [AX, aY(AX) - 0.05]];
    prism(annexRoofG, aTurf, AR0, AR1, roofTurfM); section(annexRoofG, aTurf, turfCutM);
    prism(annexRoofG, aBoard, AR0, AR1, roofBoardM); section(annexRoofG, aBoard, boardCutM);
    var aRafters = [];
    [-1, 1].forEach(function (sx) {
      var cx = AX + sx * AW / 2;
      for (var z = AR0 + 0.25; z <= AR1 - 0.2; z += 0.62) {
        var v = 0.8 + rnd() * 0.3;
        aRafters.push({ p: [cx, aY(cx) - 0.095, z], r: [0, 0, -sx * TH], s: [0.78, 1, 1], c: new T.Color(v, v, v).getHex() });
      }
    });
    H.inst(annexRoofG, rafterGeo, roofBoardM, aRafters);
    var aTufts = [];
    for (ti = 0; ti < 26; ti++) {
      var ax = 2.46 + rnd() * 1.24, az = AR0 + 0.1 + rnd() * (AR1 - AR0 - 0.2), av = 0.8 + rnd() * 0.5;
      aTufts.push({
        p: [ax, aY(ax) + 0.33, az], r: [0, rnd() * 3, 0],
        s: [0.8 + rnd() * 0.7, 0.7 + rnd() * 0.9, 0.8 + rnd() * 0.7], c: new T.Color(0.36 * av, 0.5 * av, 0.25 * av).getHex()
      });
    }
    H.inst(annexRoofG, tuftGeo, tuftM, aTufts, { cast: false });

    /* ---------- interior: the back room is what the cut-away opens onto ---------- */
    var inner = H.group(g, 0, 0, 0);
    var floorM = H.mat(0x9c7b52, { maps: H.TX.wood({ boards: 6, base: '#b' }), rough: 0.9 });
    H.setRepeat(floorM, 2, 3.4);
    H.plane(inner, 3.0, 5.35, 0, 0, 0.03, -0.325, { mat: floorM });
    var earthM = H.mat(0x7b7266, { maps: H.TX.cobble({ n: 5, rows: 5, base: '#6a6258' }), rough: 0.95 });
    H.setRepeat(earthM, 1.5, 1.5);
    H.plane(annexG, 1.1, 2.3, 0, 2.65, 0.03, -0.25, { mat: earthM });
    var woodM = H.mat(0x8a6a48, { maps: H.TX.wood({ boards: 6, base: '#a' }), rough: 0.85 });
    H.setRepeat(woodM, 2, 2);
    var feltM = H.mat(0xf1ead9, { maps: H.TX.felt(), rough: 0.95 });
    var blanketM = H.mat(0x3f6186, { maps: H.TX.felt(), rough: 0.95 });
    var matM = H.mat(0x9c3327, { maps: H.TX.felt(), rough: 0.95 });
    var rugM = H.mat(0xffffff, { maps: H.TX.rug({ base: '#3f6186', a: '#e2b24a', b: '#9c3327' }), rough: 0.95 });
    H.plane(inner, 1.5, 1.05, 0, -0.05, 0.05, -0.85, { mat: rugM });
    H.plane(inner, 0.9, 0.6, 0, doorX, 0.05, 1.7, { mat: matM });

    var bed = H.group(inner, -1.02, 0, -1.36);
    H.box(bed, 0.86, 0.3, 1.9, 0, 0, 0.03, 0, { mat: woodM });
    H.box(bed, 0.8, 0.14, 1.84, 0, 0, 0.33, 0, { mat: feltM });
    H.box(bed, 0.82, 0.1, 1.2, 0, 0, 0.42, 0.3, { mat: blanketM });
    H.box(bed, 0.5, 0.12, 0.34, 0, 0, 0.47, -0.7, { mat: feltM });
    H.box(bed, 0.86, 0.72, 0.08, 0, 0, 0.03, -0.95, { mat: woodM });
    H.box(inner, 0.7, 0.34, 0.4, 0, -1.02, 0.03, -0.12, { mat: woodM });
    H.box(inner, 0.72, 0.05, 0.42, 0, -1.02, 0.37, -0.12, { mat: woodM });

    var stove = H.group(inner, 0.95, 0, -1.95);
    var stoveM = H.mat(0x2e2a26, { rough: 0.55, metal: 0.5 });
    H.cyl(stove, 0.3, 0.34, 0.8, 14, 0, 0, 0, 0, { mat: stoveM });
    H.cyl(stove, 0.36, 0.36, 0.06, 14, 0, 0, 0.8, 0, { mat: stoveM });
    H.cyl(stove, 0.08, 0.08, 1.06, 10, 0, 0, 0.86, 0, { mat: stoveM });
    H.box(stove, 0.26, 0.24, 0.06, 0, 0, 0.3, 0.31, { mat: stoveM });
    var fireM = H.mat(0x2a1c14, { emissive: 0xff6a1e, emissiveIntensity: 0, rough: 0.9 });
    H.box(stove, 0.2, 0.18, 0.05, 0, 0, 0.33, 0.33, { mat: fireM });
    var fireL = H.lamp(stove, 0, 0.45, 0.6, { color: 0xff7a2e, intensity: 2.8, dist: 5 });
    fireL.userData.on = 0;
    H.box(inner, 0.5, 0.3, 0.42, 0, 1.15, 0.03, -1.15, { mat: woodM });

    var tbl = H.group(inner, 0.05, 0, -0.8);
    H.box(tbl, 1.0, 0.07, 0.62, 0, 0, 0.68, 0, { mat: woodM });
    [[-0.42, -0.24], [0.42, -0.24], [-0.42, 0.24], [0.42, 0.24]].forEach(function (p) {
      H.box(tbl, 0.07, 0.68, 0.07, 0, p[0], 0, p[1], { mat: woodM });
    });
    H.lathe(tbl, [[0, 0], [0.1, 0], [0.16, 0.07], [0.15, 0.09], [0, 0.03]], 14, 0xb06a44, 0.2, 0.75, 0.05, { mat: H.mat(0xb06a44, { rough: 0.6 }) });
    [[-0.32, -0.25], [0.62, -1.35]].forEach(function (p) {
      H.cyl(inner, 0.19, 0.19, 0.06, 12, 0, p[0], 0.42, p[1], { mat: woodM });
      H.cyl(inner, 0.05, 0.07, 0.42, 8, 0, p[0], 0, p[1], { mat: woodM });
    });
    var shelf = H.group(inner, 0.1, 1.12, -2.28);
    H.box(shelf, 1.1, 0.06, 0.24, 0, 0, 0, 0, { mat: woodM });
    [[-0.38, 0xc9a227], [0, 0x2e7f7a], [0.36, 0xb06a44]].forEach(function (p) {
      H.lathe(shelf, [[0, 0], [0.08, 0], [0.12, 0.11], [0.06, 0.22], [0.08, 0.26], [0, 0.26]], 14, p[1], p[0], 0.06, 0, { mat: H.mat(p[1], { rough: 0.6 }) });
    });
    var lampM = H.mat(0x8a6a1f, { rough: 0.5, metal: 0.6, emissive: 0xffb866, emissiveIntensity: 0 });
    H.cyl(inner, 0.012, 0.012, 0.6, 5, 0, -0.1, 1.9, -0.8, { mat: H.mat(0x3a342c, { rough: 0.6 }) });
    H.cone(inner, 0.2, 0.22, 12, 0, -0.1, 1.68, -0.8, { mat: lampM });
    var lampL = H.lamp(inner, -0.1, 1.6, -0.8, { color: 0xffb866, intensity: 2.4, dist: 6 });
    lampL.userData.on = 0;
    H.lathe(inner, [[0, 0], [0.13, 0], [0.17, 0.3], [0.15, 0.3], [0.12, 0.03], [0, 0.03]], 14, 0, -1.25, 0.03, 1.45, { mat: woodM });
    /* the annex: barrels, sacks and a heap of hay */
    var yardWood = H.mat(0x6b4a30, { maps: H.TX.wood({ boards: 8, base: '#d' }), rough: 0.82 });
    H.setRepeat(yardWood, 1, 1);
    [[2.5, -1.1], [2.95, -1.15]].forEach(function (p) {
      H.cyl(annexG, 0.22, 0.2, 0.6, 12, 0, p[0], 0.03, p[1], { mat: yardWood });
    });
    var sackM = H.mat(0xd8cfae, { maps: H.TX.felt(), rough: 0.95 });
    H.sphere(annexG, 0.3, 0, 2.8, 0.2, -0.55, { mat: sackM, sy: 0.6, sz: 0.8, seg: 12, rings: 8 });
    H.sphere(annexG, 0.26, 0, 2.55, 0.17, -0.15, { mat: sackM, sy: 0.6, sz: 0.8, seg: 12, rings: 8 });
    H.blob(annexG, 0.36, 0xc9a84a, 2.8, 0.14, 0.45, { mat: H.mat(0xc9a84a, { rough: 0.95 }), seed: 21, detail: 1, sy: 0.55, jitter: 0.3 });

    /* ---------- the yard ---------- */
    var pathM = H.mat(0x8f8a80, { rough: 0.92 });
    [[-0.62, 3.45, 0.3], [-0.4, 4.2, 0.27], [-1.05, 4.55, 0.25]].forEach(function (p) {
      H.cyl(g, p[2] * 0.9, p[2], 0.06, 9, 0, p[0], 0.01, p[1], { mat: pathM });
    });
    var logM = H.mat(0x8a6844, { rough: 0.9 });
    [[-2.55, 0.13], [-2.81, 0.13], [-2.68, 0.355], [-2.55, 0.58], [-2.81, 0.58]].forEach(function (p) {
      H.cyl(g, 0.13, 0.13, 0.95, 8, 0, p[0], p[1] - 0.475, -0.3, { rx: Math.PI / 2, mat: logM });
    });
    [[-2.62, 2.0], [-2.55, 2.56]].forEach(function (p) {
      H.cyl(g, 0.26, 0.22, 0.66, 12, 0, p[0], 0, p[1], { mat: yardWood });
    });
    var bench = H.group(g, 0.95, 0, 2.74);
    H.box(bench, 1.1, 0.07, 0.34, 0, 0, 0.4, 0, { mat: yardWood });
    H.box(bench, 0.08, 0.4, 0.3, 0, -0.45, 0, 0, { mat: yardWood });
    H.box(bench, 0.08, 0.4, 0.3, 0, 0.45, 0, 0, { mat: yardWood });
    H.figure(g, 0.35, 3.55, { ry: 2.6 });
    H.figure(g, -1.05, 3.95, { ry: 0.4, child: true, s: 1 });
    var birds = H.birds(g, { n: 5, r: 4.2, y: 4.4, s: 0.6 });
    var gTufts = [], gi = 0;
    while (gTufts.length < 46 && gi < 500) {
      gi++;
      var gx = (rnd() * 2 - 1) * 4.5, gz = (rnd() * 2 - 1) * 4.5;
      if (Math.sqrt(gx * gx + gz * gz) > 4.6) continue;
      if (Math.abs(gx) < 2.35 && gz > -3.2 && gz < 2.8) continue;
      if (gx > 2.0 && gx < 3.9 && gz > -2.1 && gz < 1.25) continue;
      if (gx > -3.0 && gx < -2.35 && gz > -0.85 && gz < 0.25) continue;
      if (gx > -2.95 && gx < -2.25 && gz > 1.7 && gz < 2.8) continue;
      var gv = 0.8 + rnd() * 0.5;
      gTufts.push({ p: [gx, 0, gz], r: [0, rnd() * 3, 0], s: [0.8 + rnd() * 0.7, 0.7 + rnd() * 0.9, 0.8 + rnd() * 0.7], c: new T.Color(0.36 * gv, 0.5 * gv, 0.25 * gv).getHex() });
    }
    H.tufts(g, gTufts, { color: 0xffffff });

    /* ---------- things that switch on ---------- */
    var rack = H.group(g, -3.25, 0, 1.95); rack.rotation.y = 0.35; rack.visible = false;
    H.cyl(rack, 0.05, 0.06, 1.9, 6, 0, -0.9, 0, 0, { mat: yardWood });
    H.cyl(rack, 0.05, 0.06, 1.9, 6, 0, 0.9, 0, 0, { mat: yardWood });
    H.cyl(rack, 0.035, 0.035, 2.0, 6, 0, 0, 0.72, 0, { rz: Math.PI / 2, mat: yardWood });
    H.cyl(rack, 0.035, 0.035, 2.0, 6, 0, 0, 0.05, 0, { rz: Math.PI / 2, mat: yardWood });
    var fishM = H.mat(0xb9c0bd, { rough: 0.75 }), fish = [];
    [-0.7, -0.35, 0, 0.35, 0.7].forEach(function (x, i) {
      var f = H.group(rack, x, 1.68, 0);
      H.cone(f, 0.09, 0.5, 6, 0, 0, -0.5, 0, { rx: Math.PI, mat: fishM });
      H.box(f, 0.14, 0.16, 0.03, 0, 0, -0.02, 0, { mat: fishM });
      f.userData.ph = i * 1.1; fish.push(f);
    });
    var sheep = H.group(g, 0, 0, 0); sheep.visible = false;
    var woolM = H.mat(0xe9e4d4, { maps: H.TX.felt(), rough: 0.95 }), sheepDarkM = H.mat(0x3a342c, { rough: 0.8 });
    function oneSheep(x, z, ry, s) {
      var sh = H.group(sheep, x, 0, z); sh.rotation.y = ry; sh.scale.setScalar(s);
      H.sphere(sh, 0.4, 0, 0, 0.5, 0, { mat: woolM, sy: 0.82, sx: 1.15, seg: 14, rings: 10 });
      var head = H.group(sh, 0.46, 0.6, 0);
      H.box(head, 0.24, 0.24, 0.22, 0, 0.04, -0.12, 0, { mat: sheepDarkM });
      H.sphere(head, 0.13, 0, -0.02, 0, 0, { mat: woolM, seg: 10, rings: 8 });
      [[-0.26, -0.14], [-0.26, 0.14], [0.26, -0.14], [0.26, 0.14]].forEach(function (p) {
        H.cyl(sh, 0.035, 0.035, 0.34, 6, 0, p[0], 0, p[1], { mat: sheepDarkM });
      });
      sh.userData.head = head; sh.userData.ph = rnd() * 6;
      return sh;
    }
    var flock = [oneSheep(2.75, 3.15, 0.5, 1), oneSheep(3.5, 2.5, -0.9, 0.92), oneSheep(2.1, 3.85, 2.5, 0.85)];
    var aurora = H.group(g, 0, 5.4, -4.2); aurora.visible = false;
    var aurMeshes = [];
    [[0x63e6a4, 0, 0.3, 12], [0x7fd6c8, 0.45, 0.22, 10.5], [0x9a7be0, 0.95, 0.16, 9]].forEach(function (a, i) {
      var geo = new T.PlaneGeometry(a[3], 2.1, 40, 1), pos = geo.attributes.position, k;
      for (k = 0; k < pos.count; k++) pos.setY(k, pos.getY(k) + Math.sin(pos.getX(k) * 0.55 + i * 1.7) * 0.7);
      var am = new T.Mesh(geo, new T.MeshBasicMaterial({ color: a[0], transparent: true, opacity: a[2], side: T.DoubleSide, depthWrite: false }));
      am.position.set(0, a[1], -i * 0.5); am.rotation.x = 0.22; am.userData.o = a[2];
      aurora.add(am); aurMeshes.push(am);
    });

    var refs = {
      doorPivot: doorPivot, smk: smk, rack: rack, fish: fish, sheep: sheep, flock: flock,
      aurora: aurora, aurMeshes: aurMeshes, winMat: winMat, fireM: fireM, fireL: fireL, lampM: lampM, lampL: lampL
    };
    return {
      group: g, frame: { size: 10.4, cy: 1.8 }, base: base,
      facadeMats: [facadeMat, boardMat],
      cut: { n: [0, 0, -1], from: 3.9, to: 0.1 },
      interior: inner,
      arch: [
        { obj: roofG, dir: [0, 3.4, 0], label: 'TURF ROOF', sub: 'living grass over birch boards', zh: { label: '草皮屋顶', sub: '活的草，铺在桦木板上' }, anchor: H.anchor(roofG, 1.5, 2.2, 0.6) },
        { obj: annexRoofG, dir: [1.6, 2.6, 0], label: 'THE LOWER ROOF', sub: 'a second room in the row', zh: { label: '偏房的草顶', sub: '一排屋子里的第二间' }, anchor: H.anchor(annexRoofG, 3.1, 1.7, -0.3) },
        { obj: wallG, dir: [0, 0, -4.0], label: 'STONE AND TURF WALL', sub: 'dry stone below, sods above', zh: { label: '石基草墙', sub: '下层干砌石，上层垒草皮' }, anchor: H.anchor(wallG, -2.1, 0.9, 0.6) },
        { obj: gableG, dir: [0, 0, 3.0], label: 'TIMBER GABLE', sub: 'wood only where the rain argues', zh: { label: '木板山墙', sub: '只有迎雨的一面才用木头' }, anchor: H.anchor(gableG, 1.5, 1.0, 2.5) },
        { obj: annexG, dir: [2.8, 0, 0], label: 'THE STOREHOUSE', sub: 'barrels, sacks and hay', zh: { label: '仓房', sub: '木桶、麻袋和干草' }, anchor: H.anchor(annexG, 3.4, 0.6, 0.6) },
        { obj: stove, dir: [0, 1.0, -0.5], label: 'THE STOVE', sub: 'peat, dung and driftwood', zh: { label: '铁炉', sub: '烧泥炭、羊粪和漂流木' }, anchor: H.anchor(stove, 0, 0.9, 0) }
      ],
      toggles: [
        {
          id: 'door', grp: 'house', light: false,
          label: 'Open the door', offLabel: 'Close the door',
          zh: { label: '开门', offLabel: '关门', cardT: '山墙上的门', cardText: '人和牲口、干草、还有最后那口棺材，都从木板山墙上的这一扇门进出。石头和草垒成的其余部分没有别的开口——它们不需要和天气讲道理。' },
          cardT: 'THE GABLE DOOR',
          cardText: 'Everything comes and goes through this one door in the timber gable: people, sheepdogs, hay, and the coffin when the time comes. The stone-and-turf rest of the house has no other opening to argue with the weather.',
          anchor: H.anchor(doorPivot, 0.45, 1.3, 0.1),
          apply: function (inst, on) { refs.doorPivot.userData.target = on ? -1.85 : 0; }
        },
        {
          id: 'smoke', label: 'Light the stove', offLabel: 'Let it die down',
          zh: { label: '生炉子', offLabel: '让炉火熄了', cardT: '泥炭的烟', cardText: '岛上几乎没有树可烧，炉子里烧的是夏天从沼泽里切出来、晒了一整季的泥炭。那股带甜味、像泥土的烟，一千年来就是冰岛人回家时闻到的味道。' },
          cardT: 'PEAT SMOKE',
          cardText: 'With little wood to burn, the stove takes peat cut from the bog and dried all summer. Its sweet, earthy smoke was the smell of every Icelandic homecoming for a thousand years.',
          anchor: H.anchor(roofG, 0.95, 3.4, -1.9),
          apply: function (inst, on) { refs.smk.group.visible = on; refs.fireM.emissiveIntensity = on ? 1.4 : 0; refs.fireL.userData.on = on ? 2.8 : 0; }
        },
        {
          id: 'fish', label: 'Hang the fish', offLabel: 'Take down the fish',
          zh: { label: '晾鱼', offLabel: '把鱼收起来', cardT: 'HARÐFISKUR · 风干鱼', cardText: '鳕鱼挂在屋外的架子上，在冷风里一直吹到硬得像木板——这就是 harðfiskur，撕成细条，抹上黄油吃。这架叫 hjallur 的晾鱼架，每一座草顶农庄旁边都立着一个。' },
          cardT: 'HARÐFISKUR — WIND-DRIED FISH',
          cardText: 'Cod hung on outdoor racks dries in the cold wind until it is hard as board — harðfiskur, torn off in strips and eaten with butter. The rack, the hjallur, stood beside every turf farm.',
          anchor: H.anchor(rack, 0, 1.9, 0),
          apply: function (inst, on) { refs.rack.visible = on; }
        },
        {
          id: 'sheep', label: 'Sheep come home', offLabel: 'Sheep wander off',
          zh: { label: '羊群回家', offLabel: '羊群走开', cardT: '羊', cardText: '冰岛的羊比人多一倍，整个夏天都散在高地 上。到了秋天，全村人一起出动去赶羊——réttir，赶羊节，是草顶农庄一年里最忙也最热闹的一个星期。' },
          cardT: 'THE SHEEP',
          cardText: 'Sheep outnumber Icelanders two to one and spend the summer loose in the highlands. In autumn everyone turns out for the réttir, the round-up — the turf farm’s busiest, happiest week.',
          anchor: H.anchor(sheep, 2.8, 0.95, 3.2),
          apply: function (inst, on) { refs.sheep.visible = on; }
        },
        {
          id: 'aurora', label: 'Northern lights', offLabel: 'Lights fade',
          zh: { label: '北极光', offLabel: '让光淡去', cardT: 'NORÐURLJÓS · 极光', cardText: '每年九月到第二年四月，草顶屋上的夜空都会这样亮起来。老话说那是天鹅的羽毛，或是女武神的铠甲；现在的解释是带电粒子——听起来同样不可思议。' },
          cardT: 'NORÐURLJÓS',
          cardText: 'From September to April the sky over the turf roof does this. The old explanation was swans’ feathers or the armour of the Valkyries; the modern one — charged particles — is no less strange.',
          anchor: H.anchor(g, -2.5, 5.6, -4.2),
          apply: function (inst, on) { refs.aurora.visible = on; }
        },
        {
          id: 'lamp', light: true, label: 'Light the windows', offLabel: 'Blow out the lamps',
          zh: { label: '点亮窗灯', offLabel: '吹灭油灯', cardT: '黑暗里的灯光', cardText: '冬至前后，太阳一天只露四个小时的脸。草顶屋小窗里那一点灯光——先是鱼油，后来是煤油——对摸黑穿过自家草场的人来说，就是一座灯塔。' },
          cardT: 'LAMPLIGHT IN THE DARK',
          cardText: 'In mid-winter the sun manages four hours. Lamplight in a turf-house window — fish oil first, then paraffin — was a lighthouse for anyone crossing the home field in the dark.',
          anchor: H.anchor(gableG, 1.55, 1.25, 2.55),
          apply: function (inst, on) {
            refs.winMat.emissive.setHex(on ? 0xffb45e : 0x000000); refs.winMat.emissiveIntensity = on ? 1.6 : 0;
            refs.lampM.emissiveIntensity = on ? 1.5 : 0; refs.lampL.userData.on = on ? 2.4 : 0;
          }
        }
      ],
      tick: function (dt, t) {
        var dp = refs.doorPivot, tg = dp.userData.target || 0, i;
        dp.rotation.y += (tg - dp.rotation.y) * Math.min(1, dt * 6);
        refs.smk.update(dt);
        refs.fireL.intensity = refs.fireL.userData.on * (1 + Math.sin(t * 9) * 0.12 + Math.sin(t * 23) * 0.06);
        refs.lampL.intensity = refs.lampL.userData.on * (1 + Math.sin(t * 5) * 0.05);
        for (i = 0; i < refs.fish.length; i++) refs.fish[i].rotation.z = Math.sin(t * 1.3 + refs.fish[i].userData.ph) * 0.09;
        if (refs.sheep.visible) {
          for (i = 0; i < refs.flock.length; i++) {
            refs.flock[i].userData.head.rotation.z = -0.45 + Math.sin(t * 0.9 + refs.flock[i].userData.ph) * 0.35;
          }
        }
        if (refs.aurora.visible) {
          for (i = 0; i < refs.aurMeshes.length; i++) {
            var am = refs.aurMeshes[i];
            am.material.opacity = am.userData.o * (0.75 + Math.sin(t * 0.6 + i * 1.9) * 0.25);
            am.position.x = Math.sin(t * 0.25 + i) * 0.4;
          }
        }
      }
    };
  }
});

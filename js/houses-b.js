/* Houses 3–5: Amsterdam canal house · Marrakech riad · Icelandic turf house */
window.HOUSES = window.HOUSES || [];

/* ================= No.3 — THE CANAL HOUSE ================= */
window.HOUSES.push({
  id: 'canal', no: '3', nav: 'Amsterdam canal house', title: 'Amsterdam canal house',
  place: 'HERENGRACHT · AMSTERDAM · NETHERLANDS', cover: '#37503e',
  intro: 'A canal house on the Herengracht: four storeys of brick squeezed onto a plot barely wider than a bus, because land tax was charged by the width of the frontage. It leans forward on purpose — the hoisting beam at the top needs the load to swing clear of the windows below.',
  colors: [
    { name: 'brick', css: '#8a4a38', val: 0x8a4a38 },
    { name: 'tar black', css: '#33302c', val: 0x33302c },
    { name: 'ochre', css: '#c08a3e', val: 0xc08a3e },
    { name: 'cream', css: '#e5d9bd', val: 0xe5d9bd },
    { name: 'slate blue', css: '#5d7183', val: 0x5d7183 }
  ],
  build: function (H) {
    var T = H.THREE, g = H.group(null, 0, 0, 0); g.rotation.y = 0.6;
    var brickT = H.brickTex(); brickT.wrapS = brickT.wrapT = T.RepeatWrapping; brickT.repeat.set(3, 5);
    var brickMat = H.mat(0xa8573c, { map: brickT }), trim = 0xe8e0cc, glassMat = H.mat(0x44586a);
    /* street, quay and canal */
    H.plane(g, 15, 3.4, 0x9a917e, 0, 0, 4.6);
    H.box(g, 15, 0.5, 0.35, 0x7d7668, 0, -0.5, 6.35);
    var water = H.plane(g, 15, 3.6, 0x4d6d74, 0, -0.28, 8.4); water.material.transparent = true; water.material.opacity = 0.92;
    H.shadow(g, 3.4, 3.4, 0.3, 0.6);
    /* the leaning house */
    var lean = H.group(g, 0, 0, 0); lean.rotation.x = 0.028;
    /* NOT a solid block: back wall + two side walls, so Cut-out can see in */
    var bodyMat = H.mat(0x77503e);
    var body = H.box(lean, 4.4, 6.6, 0.3, 0, 0, 0, -2.55, { mat: bodyMat });
    H.box(lean, 0.3, 6.6, 5.0, 0, -2.05, 0, -0.2, { mat: bodyMat });
    H.box(lean, 0.3, 6.6, 5.0, 0, 2.05, 0, -0.2, { mat: bodyMat });
    var roofG = H.group(lean, 0, 6.6, -0.2);
    H.gable(roofG, 4.4, 1.9, 5.0, 0x4c4238, 0, 0, 0);
    roofG.userData.cutOff = new T.Vector3(0, 2.8, -0.8);
    /* facade group (cut part): brick front + stepped gable + beam + windows */
    var fac = H.group(lean, 0, 0, 2.32); fac.userData.cutOff = new T.Vector3(-3.4, 0.2, 1.4); // facade slides aside
    H.box(fac, 4.4, 6.6, 0.28, 0, 0, 0, 0, { mat: brickMat });
    H.box(fac, 3.0, 0.85, 0.3, 0, 0, 6.6, 0, { mat: brickMat });
    H.box(fac, 2.0, 0.85, 0.3, 0, 0, 7.45, 0, { mat: brickMat });
    H.box(fac, 1.0, 0.8, 0.3, 0, 0, 8.3, 0, { mat: brickMat });
    var beam = H.box(fac, 0.16, 0.16, 1.15, 0x4c4238, 0, 8.95, 0.5, { rx: -0.1 }); // hoisting beam
    [2.08, 4.23, 6.38].forEach(function (by) { H.box(fac, 4.44, 0.15, 0.3, trim, 0, by, 0, { edge: false }); }); // stone bands
    var winPivots = [];
    for (var f = 0; f < 3; f++) {
      for (var wn = -1; wn <= 1; wn++) {
        if (f === 0 && wn === 1) continue; // the door takes this bay
        var x = wn * 1.45, y = 0.55 + f * 2.15;
        H.box(fac, 0.94, 1.5, 0.08, trim, x, y, 0.16, { edge: false });
        if (f === 1) {
          var piv = H.group(fac, x - 0.4, y, 0.2);
          H.box(piv, 0.8, 1.42, 0.05, 0, 0.4, 0.04, 0, { mat: glassMat });
          winPivots.push(piv);
        } else {
          H.box(fac, 0.8, 1.42, 0.05, 0, x, y + 0.04, 0.2, { mat: glassMat });
        }
        H.box(fac, 0.86, 0.07, 0.06, trim, x, y + 0.68, 0.21, { edge: false });
        H.box(fac, 0.05, 1.42, 0.06, trim, x, y + 0.04, 0.22, { edge: false });
        if (f === 2) H.box(fac, 0.7, 0.42, 0.04, 0xf3ead2, x, y + 1.02, 0.17, { edge: false }); // curtain
      }
    }
    /* door + steps, ground floor right */
    H.box(fac, 0.95, 1.9, 0.1, 0x2f4a3a, 1.45, 0.1, 0.18);
    H.box(fac, 1.3, 0.16, 0.6, trim, 1.45, 2.0, 0.2);
    var lampMatC = H.mat(0x44586a);
    H.box(fac, 0.16, 0.22, 0.16, 0x2b2b2b, 0.62, 1.7, 0.3, { edge: false });
    H.sphere(fac, 0.055, 0, 0.62, 1.78, 0.3, { mat: lampMatC, edge: false });
    /* geranium boxes under the ground-floor windows, number plaque, gable finial */
    [-1.45, 0].forEach(function (fx) {
      H.box(fac, 0.8, 0.18, 0.22, 0x7a4a28, fx, 0.3, 0.3);
      [-0.25, 0, 0.25].forEach(function (dx) { H.sphere(fac, 0.09, 0xc25e7a, fx + dx, 0.56, 0.3, { edge: false }); });
    });
    H.box(fac, 0.3, 0.22, 0.04, trim, 0.6, 2.32, 0.2, { edge: false });
    H.sphere(fac, 0.15, 0xe8e0cc, 0, 9.28, 0, { mat: H.mat(trim) });
    H.box(g, 1.4, 0.18, 0.9, 0x8a8172, 1.42, 0, 3.1);
    /* hoist: rope + sofa */
    var hoist = H.group(lean, 0, 0, 0);
    var rope = H.cyl(hoist, 0.022, 0.022, 5.4, 5, 0xd8cdb2, 0, 3.6, 3.35, { edge: false });
    var sofa = H.group(hoist, 0, 0.25, 3.35);
    H.box(sofa, 1.5, 0.55, 0.6, 0x9c4a56, 0, 0, 0);
    H.box(sofa, 1.5, 0.6, 0.16, 0x8a3f4c, 0, 0.5, -0.24);
    hoist.visible = false;
    /* a bicycle on the quay: two wheels, a proper frame, seat and handlebar */
    var bike = H.group(g, -3.3, 0, 3.6); bike.rotation.y = 0.3;
    [[-0.55], [0.55]].forEach(function (p) {
      var w = new T.Mesh(new T.TorusGeometry(0.34, 0.028, 8, 22), H.mat(0x2b2b2b)); w.position.set(p[0], 0.34, 0); bike.add(w);
      var hub = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.07, 8), H.mat(0x8a8a8a));
      hub.rotation.x = Math.PI / 2; hub.position.set(p[0], 0.34, 0); bike.add(hub);
      [0, 1.05, 2.1].forEach(function (a) {
        var sp = new T.Mesh(new T.BoxGeometry(0.64, 0.016, 0.016), H.mat(0xb9bdc2));
        sp.position.set(p[0], 0.34, 0); sp.rotation.z = a; bike.add(sp);
      });
    });
    var frameC = 0x37503e;
    H.box(bike, 0.92, 0.045, 0.045, frameC, -0.48, 0.6, 0, { edge: false });               // top tube
    H.box(bike, 0.78, 0.045, 0.045, frameC, 0.08, 0.32, 0, { rz: 0.72, edge: false });      // down tube
    H.box(bike, 0.5, 0.045, 0.045, frameC, -0.28, 0.36, 0, { rz: 0.5, edge: false });       // seat tube
    H.box(bike, 0.62, 0.04, 0.04, frameC, -0.32, 0.3, 0, { rz: -0.35, edge: false });       // chain stay
    H.box(bike, 0.55, 0.04, 0.04, frameC, 0.42, 0.34, 0, { rz: -0.62, edge: false });       // fork
    H.box(bike, 0.3, 0.05, 0.09, 0x4a3220, -0.42, 0.68, 0, { edge: false });                // saddle
    H.box(bike, 0.05, 0.16, 0.05, 0x2b2b2b, 0.5, 0.62, 0, { edge: false });                 // stem
    H.box(bike, 0.05, 0.04, 0.42, 0x2b2b2b, 0.5, 0.72, 0, { edge: false });                 // handlebar
    H.cyl(bike, 0.09, 0.09, 0.05, 10, 0x8a8a8a, -0.05, 0.3, 0, { rx: Math.PI / 2, edge: false }); // crank
    /* quay dressing: bollards, lamp post, crates, a moored rowboat */
    [-5.2, 0.4, 6.0].forEach(function (bx) { H.cyl(g, 0.09, 0.11, 0.5, 8, 0x2b2b2b, bx, 0, 5.9); });
    H.cyl(g, 0.05, 0.07, 2.6, 8, 0x2b2b2b, -6.4, 0, 5.9);
    H.sphere(g, 0.16, 0xf3ead2, -6.4, 2.75, 5.9, { edge: false });
    H.box(g, 0.7, 0.7, 0.7, 0x8a6844, 3.6, 0, 3.4);
    H.box(g, 0.55, 0.55, 0.55, 0x9a7a52, 3.65, 0.7, 3.35);
    var rowboat = H.group(g, 5.6, -0.45, 8.8); rowboat.rotation.y = 0.15;
    H.box(rowboat, 2.6, 0.35, 0.8, 0x37503e, 0, 0, 0);
    H.box(rowboat, 1.8, 0.08, 0.5, 0xe5d9bd, 0, 0.35, 0, { edge: false });
    /* canal boat (toggle) */
    var boat = H.group(g, -11, -0.1, 8.4); boat.visible = false;
    H.box(boat, 3.4, 0.5, 1.1, 0x5d3a26, -1.7, 0, -0.55);
    H.box(boat, 1.6, 0.55, 0.9, 0xe5d9bd, -0.8, 0.5, -0.45);
    H.box(boat, 0.5, 0.35, 0.5, 0x9c4a56, 0.6, 0.5, -0.3);
    /* interior: three floors */
    var inner = H.group(lean, 0, 0, -0.2);
    for (var fl = 0; fl < 3; fl++) {
      H.box(inner, 4.2, 0.14, 4.8, 0xa08154, 0, fl * 2.15 + 2.05, 0);
    }
    H.box(inner, 1.5, 0.75, 0.8, 0x7a4a28, -1.0, 0.15, 0.9);
    H.box(inner, 0.9, 0.5, 0.5, 0x4a6fa5, 0.9, 0.15, 1.1);
    H.box(inner, 1.7, 0.35, 0.9, 0x6b3f22, -0.9, 2.3, -1.5);
    H.box(inner, 1.55, 0.13, 0.8, 0xe8e0cc, -0.9, 2.65, -1.5);
    H.box(inner, 0.7, 1.5, 0.35, 0x8a5a28, 1.5, 4.45, -1.9);
    H.box(inner, 1.1, 0.7, 0.55, 0x9c4a56, -1.2, 4.45, 0.6);
    for (var st = 0; st < 5; st++) H.box(inner, 0.7, 0.12, 0.34, 0x8a6844, 1.55, 0.2 + st * 0.42, 1.9 - st * 0.36); // stair flight
    var refs = { hoist: hoist, sofa: sofa, boat: boat, winPivots: winPivots, glassMat: glassMat, lampMatC: lampMatC, hoistOn: false, t: 0 };
    return {
      group: g, frame: { size: 11.6, cy: 3.6 }, facadeMats: [brickMat],
      cutParts: [fac, roofG], interior: inner,
      arch: [
        { obj: fac, dir: [0, 0, 3.0], label: 'THE FACADE', sub: 'taxed by its width — so it grew tall', anchor: H.anchor(fac, 0, 5.2, 0.4), lo: [120, -30] },
        { obj: roofG, dir: [0, 2.8, 0], label: 'STEEP ROOF', sub: 'attic for warehouse goods', anchor: H.anchor(roofG, 1.2, 1.0, 0), lo: [110, -44] },
        { obj: body, dir: [0, 0, -2.8], label: 'THE BACK WALL', sub: 'front house, back house, courtyard between', anchor: H.anchor(body, -1.6, 0.4, 0), lo: [-140, -10] },
        { obj: beam, dir: [0, 1.0, 1.4], label: 'HOISTING BEAM', sub: 'furniture goes up the outside', anchor: H.anchor(beam, 0, 0.1, 0.55), lo: [120, 30] },
        { obj: inner, dir: [0, 0, 0.9], label: 'FRONT ROOM', sub: 'the best light, the best room', anchor: H.anchor(inner, 0, 1.0, 1.2), lo: [-130, 60] }
      ],
      toggles: [
        { id: 'hoist', label: 'Hoist the sofa', offLabel: 'Lower the sofa', cardT: 'UP THE OUTSIDE',
          cardText: 'Stairs inside are near-vertical ladders, so everything big — pianos, sofas, sacks of spice — travels up the facade on the hoisting beam. The forward lean is not a flaw; it is the crane clearance.',
          anchor: H.anchor(hoist, 0, 6.2, 3.35),
          apply: function (inst, on) { refs.hoistOn = on; refs.hoist.visible = true; } },
        { id: 'boat', label: 'A boat passes', offLabel: 'The canal rests', cardT: 'THE CANAL',
          cardText: 'For three centuries the canal was the street that mattered: goods arrived by barge at the water door, and the grand front room looked out on the traffic of the whole trading world.',
          anchor: H.anchor(boat, 0, 1.2, 0),
          apply: function (inst, on) { refs.boat.visible = on; if (on) refs.boat.position.x = -11; } },
        { id: 'windows', grp: 'house', label: 'Open the windows', offLabel: 'Close the windows', cardT: 'TALL SASH WINDOWS',
          cardText: 'Windows grew as glass grew cheaper, until the facade was more glass than brick — a display of wealth, and a flood of light for the front room where the family received its guests.',
          anchor: H.anchor(fac, 0, 3.4, 0.4),
          apply: function (inst, on) { refs.winPivots.forEach(function (p) { p.userData.target = on ? -1.7 : 0; }); } },
        { id: 'lamps', label: 'Light the lamps', offLabel: 'Blow out the lamps', cardT: 'EVENING ON THE CANAL',
          cardText: 'At dusk the tall windows light up one by one and double themselves in the canal water. Amsterdammers traditionally leave the curtains open — the lit room itself is the evening’s theatre.',
          anchor: H.anchor(fac, -1.45, 5.4, 0.4),
          apply: function (inst, on) { refs.glassMat.emissive.setHex(on ? 0xc07f2a : 0x000000); refs.lampMatC.emissive.setHex(on ? 0xd98a2e : 0x000000); } }
      ],
      tick: function (dt) {
        refs.t += dt;
        if (refs.hoist.visible) {
          var target = refs.hoistOn ? 3.1 : 0.25;
          refs.sofa.position.y += (target - refs.sofa.position.y) * Math.min(1, dt * 1.6);
          refs.sofa.rotation.z = Math.sin(refs.t * 1.4) * 0.045;
          if (!refs.hoistOn && refs.sofa.position.y < 0.35) refs.hoist.visible = false;
        }
        if (refs.boat.visible) {
          refs.boat.position.x += dt * 1.5;
          refs.boat.position.y = -0.1 + Math.sin(refs.t * 2) * 0.03;
          if (refs.boat.position.x > 12) refs.boat.position.x = -12;
        }
        refs.winPivots.forEach(function (p) {
          var t = p.userData.target || 0;
          p.rotation.y += (t - p.rotation.y) * Math.min(1, dt * 6);
        });
      }
    };
  }
});

/* ================= No.4 — THE RIAD ================= */
window.HOUSES.push({
  id: 'riad', no: '4', nav: 'Marrakech riad', title: 'Marrakech riad',
  place: 'THE MEDINA · MARRAKECH · MOROCCO', cover: '#7a4a63',
  intro: 'A riad in the Marrakech medina: from the alley you see almost nothing — a plain earth wall and one low door. Inside, the house turns its back on the street and opens everything onto a courtyard of orange trees, tilework and water, private as a held breath.',
  colors: [
    { name: 'tadelakt sand', css: '#c8a37e', val: 0xc8a37e },
    { name: 'terracotta', css: '#b06a44', val: 0xb06a44 },
    { name: 'rose', css: '#d9a08a', val: 0xd9a08a },
    { name: 'olive', css: '#9a9a6d', val: 0x9a9a6d },
    { name: 'chalk', css: '#ece2cd', val: 0xece2cd }
  ],
  build: function (H) {
    var T = H.THREE, g = H.group(null, 0, 0, 0); g.rotation.y = 0.6;
    var wallMat = H.mat(0xc8a37e), cream = 0xf0e7d3, teal = 0x2e7f7a;
    H.plane(g, 13, 13, 0xd8cdb2, 0, -0.01, 0);
    H.shadow(g, 5.2, 5.2, 0.3, 0.3);
    /* exterior walls: back, left, right + front arch wall (cut part) */
    H.box(g, 9.2, 4.6, 0.45, 0, 0, 0, -4.4, { mat: wallMat });
    H.box(g, 0.45, 4.6, 9.2, 0, -4.4, 0, 0, { mat: wallMat });
    H.box(g, 0.45, 4.6, 9.2, 0, 4.4, 0, 0, { mat: wallMat });
    var front = H.archWall(g, 9.2, 4.6, 0.45, 0, 1.7, 3.0, 0, 0, 4.4, { mat: wallMat });
    front.userData.cutOff = new T.Vector3(0, -2.6, 2.4); // front wall sinks away
    var doorPivot = H.group(g, -0.62, 0, 4.45);
    var door = H.box(doorPivot, 1.3, 2.6, 0.1, 0x7a4a28, 0.62, 0.1, 0);
    /* a lantern hangs by the street door */
    H.box(g, 0.5, 0.07, 0.07, 0x4a3220, 1.45, 3.1, 4.5, { edge: false });
    H.box(g, 0.2, 0.3, 0.2, 0x8a6a1f, 1.62, 2.72, 4.5);
    H.box(doorPivot, 0.2, 0.2, 0.06, 0xc9a227, 1.05, 1.3, 0.08, { edge: false });
    /* roof slab + parapet + pergola (cut part) */
    var roofG = H.group(g, 0, 4.6, 0); roofG.userData.cutOff = new T.Vector3(0, 3.2, 0);
    H.box(roofG, 9.6, 0.3, 9.6, 0, 0, 0, 0, { mat: wallMat });
    H.box(roofG, 9.6, 0.55, 0.25, 0, 0, 0.3, 4.55, { mat: wallMat });
    H.box(roofG, 9.6, 0.55, 0.25, 0, 0, 0.3, -4.55, { mat: wallMat });
    for (var px = -3; px <= 3; px += 3) H.cyl(roofG, 0.07, 0.07, 1.1, 8, 0x7a4a28, px, 0.3, -3.4);
    for (var pz = -3.6; pz <= -1.4; pz += 0.55) H.box(roofG, 6.6, 0.07, 0.3, 0x8a5a28, 0, 1.42, pz, { edge: false });
    var teaSet = H.group(roofG, 2.6, 0.3, 2.6); teaSet.visible = false;
    H.cyl(teaSet, 0.5, 0.4, 0.3, 10, 0xc9a227, 0, 0, 0);
    H.sphere(teaSet, 0.16, 0xd8d3c3, 0, 0.42, 0, { sy: 0.8 });
    H.cyl(teaSet, 0.05, 0.07, 0.14, 8, 0xd8d3c3, 0.35, 0.3, 0.2);
    /* interior: the courtyard */
    var inner = H.group(g, 0, 0, 0);
    var tile = H.tileTex('#2e7f7a', '#e8f0e8');
    var floorM = H.plane(inner, 6.6, 6.6, 0, 0, 0.02, 0, { mat: H.mat(0xffffff, { map: tile }) });
    floorM.material.map.repeat.set(2, 2);
    /* gallery: arch panels on 4 sides, two levels */
    function gallerySide(rotY, x, z) {
      var s = H.group(inner, x, 0, z); s.rotation.y = rotY;
      H.archWall(s, 6.6, 2.6, 0.3, cream, 1.5, 2.2, 0, 0, 0);
      H.box(s, 6.6, 0.8, 0.32, 0, 0, 0, 0, { mat: H.mat(0xffffff, { map: tile }) });
      H.archWall(s, 6.6, 1.9, 0.3, cream, 1.3, 1.6, 0, 2.6, 0);
      return s;
    }
    var galS = gallerySide(0, 0, 3.3), galN = gallerySide(Math.PI, 0, -3.3),
        galE = gallerySide(Math.PI / 2, 3.3, 0), galW = gallerySide(-Math.PI / 2, -3.3, 0);
    galS.userData.cutOff = new T.Vector3(0, -2.2, 2.6); // front gallery sinks away in Cut-out
    /* fountain */
    var fount = H.group(inner, 0, 0, 0);
    H.cyl(fount, 1.05, 1.15, 0.55, 8, teal, 0, 0, 0);
    H.disc(fount, 0.95, 0x7fc4bd, 0, 0.5, 0);
    H.cyl(fount, 0.12, 0.16, 0.5, 8, teal, 0, 0.5, 0);
    var jet = H.cone(fount, 0.16, 0.75, 8, 0xbfe3de, 0, 0.95, 0, { transparent: true, opacity: 0.75, edge: false });
    jet.visible = false;
    var ripples = [];
    [0.4, 0.65].forEach(function (r) {
      var ring = new T.Mesh(new T.RingGeometry(r, r + 0.05, 26), H.mat(0xe8f4f1, { transparent: true, opacity: 0.7, side: T.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.52; ring.visible = false; fount.add(ring); ripples.push(ring);
    });
    /* orange trees */
    var fruitMat = H.mat(0x7fae4e);
    function tree(x, z) {
      var t = H.group(inner, x, 0, z);
      H.cyl(t, 0.42, 0.34, 0.5, 10, 0xa8573a, 0, 0, 0);
      H.cyl(t, 0.07, 0.1, 1.1, 8, 0x6b4a2a, 0, 0.5, 0);
      H.sphere(t, 0.95, 0x4e7d3a, 0, 2.1, 0);
      [[0.5, 1.8, 0.3], [-0.55, 2.2, 0.2], [0.1, 2.5, -0.4], [-0.2, 1.7, -0.5], [0.65, 2.3, -0.2]].forEach(function (p) {
        H.sphere(t, 0.13, 0, p[0], p[1], p[2], { mat: fruitMat, edge: false });
      });
      return t;
    }
    var tree1 = tree(-2.2, -2.2), tree2 = tree(2.2, 2.2);
    /* lanterns at gallery corners */
    var lantMat = H.mat(0x8a6a1f);
    [[-3.1, -3.1], [3.1, -3.1], [-3.1, 3.1], [3.1, 3.1]].forEach(function (p) {
      H.box(inner, 0.22, 0.34, 0.22, 0, p[0] - 0.11, 2.2, p[1], { mat: lantMat });
    });
    /* a tea table waits in the shade of the gallery */
    H.cyl(inner, 0.42, 0.34, 0.5, 10, 0xc9a227, -2.6, 0, 0.9);
    H.sphere(inner, 0.13, 0xd8d3c3, -2.6, 0.6, 0.9, { sy: 0.75, edge: false });
    /* divan, cedar room doors, extra plants */
    H.box(inner, 3.2, 0.5, 0.85, 0x8a3b2e, 0, 0.02, -2.75);
    [[-1.1, 0x2e7f7a], [0, 0xc9962e], [1.1, 0xa03a30]].forEach(function (cu) {
      H.box(inner, 0.9, 0.34, 0.7, cu[1], cu[0], 0.52, -2.75);
    });
    [-2, 0, 2].forEach(function (dx) { H.box(inner, 0.9, 1.9, 0.08, 0x3f6152, dx, 0.05, -3.1); });
    [[-2.9, 2.9], [2.9, -2.9]].forEach(function (p) {
      H.cyl(inner, 0.3, 0.24, 0.42, 9, 0xa8573a, p[0], 0, p[1]);
      H.sphere(inner, 0.5, 0x5d8a46, p[0], 0.85, p[1], { sy: 0.85 });
    });
    /* carpets (toggle) */
    var carpets = H.group(inner, 0, 0, 0); carpets.visible = false;
    var rugTex = H.tileTex('#a03a30', '#e5c9a0');
    var r1 = H.plane(carpets, 2.2, 3.2, 0, -1.9, 0.05, 0.6, { mat: H.mat(0xffffff, { map: rugTex }) });
    var r2 = H.plane(carpets, 2.2, 3.2, 0, 1.9, 0.05, -0.6, { mat: H.mat(0xffffff, { map: rugTex }) });
    var refs = { doorPivot: doorPivot, jet: jet, ripples: ripples, fruitMat: fruitMat, lantMat: lantMat, carpets: carpets, teaSet: teaSet, t: 0 };
    return {
      group: g, frame: { size: 10.6, cy: 2.3 }, facadeMats: [wallMat],
      cutParts: [roofG, front, galS], interior: inner,
      arch: [
        { obj: roofG, dir: [0, 3.0, 0], label: 'ROOF TERRACE', sub: 'breakfast above the medina', anchor: H.anchor(roofG, 2.6, 0.6, 2.6), lo: [110, -40] },
        { obj: front, dir: [0, 0, 3.2], label: 'THE PLAIN WALL', sub: 'nothing shown to the street', anchor: H.anchor(front, -2.4, 3.4, 0), lo: [-120, -24] },
        { obj: galS, dir: [0, 0, 2.2], label: 'ARCHED GALLERY', sub: 'rooms open only to the court', anchor: H.anchor(galS, 0, 3.4, 0), lo: [120, 26] },
        { obj: fount, dir: [0, 1.0, 0], label: 'THE FOUNTAIN', sub: 'the sound of the house', anchor: H.anchor(fount, 0, 0.9, 0), lo: [-120, 44] },
        { obj: tree1, dir: [-2.2, 0.4, -1.6], label: 'ORANGE TREES', sub: 'shade, scent, and fruit', anchor: H.anchor(tree1, 0, 2.4, 0), lo: [-110, -30] },
        { obj: door, dir: [0, -0.2, 4.0], label: 'CEDAR DOOR', sub: 'one door, kept low', anchor: H.anchor(doorPivot, 0.6, 2.0, 0), lo: [90, 70] },
        { obj: floorM, dir: [0, -0.6, 0], label: 'ZELLIGE TILEWORK', sub: 'cut by hand, piece by piece', anchor: H.anchor(floorM, 1.8, 0, 1.8), lo: [110, 64] }
      ],
      toggles: [
        { id: 'fountain', label: 'Turn on the fountain', offLabel: 'Turn off the fountain', cardT: 'WATER IN THE COURT',
          cardText: 'The fountain is the house’s music and its air-conditioning in one: falling water cools the courtyard air and covers the street noise, so the court feels degrees cooler than the alley outside.',
          anchor: H.anchor(fount, 0, 1.2, 0),
          apply: function (inst, on) { refs.jet.visible = on; refs.ripples.forEach(function (r) { r.visible = on; }); } },
        { id: 'oranges', label: 'Ripen the oranges', offLabel: 'Back to green fruit', cardT: 'BITTER ORANGES',
          cardText: 'Courtyard orange trees earn their keep three ways: shade for the gallery, blossom scent in spring, and fruit for marmalade and salads through the winter. A riad without its trees is just a well.',
          anchor: H.anchor(tree1, 0, 2.4, 0),
          apply: function (inst, on) { refs.fruitMat.color.setHex(on ? 0xe8862a : 0x7fae4e); } },
        { id: 'lanterns', label: 'Light the lanterns', offLabel: 'Blow out the lanterns', cardT: 'LANTERNS AT DUSK',
          cardText: 'Pierced-metal lanterns throw patterned light across the tiles — the courtyard’s second decoration, switched on at dusk. The zellige that was blue-green at noon turns to lace and shadow.',
          anchor: H.anchor(inner, 3.1, 2.5, 3.1),
          apply: function (inst, on) { refs.lantMat.emissive.setHex(on ? 0xd98a2e : 0x000000); } },
        { id: 'carpets', label: 'Roll out the carpets', offLabel: 'Roll up the carpets', cardT: 'CARPETS FOR GUESTS',
          cardText: 'On feast days the tiled floor disappears under carpets and the courtyard becomes the largest room of the house — dinner for forty, a wedding, a whole neighbourhood under the open sky.',
          anchor: H.anchor(carpets, -1.9, 0.2, 0.6),
          apply: function (inst, on) { refs.carpets.visible = on; } },
        { id: 'door', grp: 'house', label: 'Open the door', offLabel: 'Close the door', cardT: 'ONE LOW DOOR',
          cardText: 'The street door is low, heavy cedar, and often the only opening in the whole street wall. Behind it a bent entrance passage guards the courtyard: even with the door open, no passer-by can see in.',
          anchor: H.anchor(doorPivot, 0.6, 2.2, 0.2),
          apply: function (inst, on) { refs.doorPivot.userData.target = on ? -1.7 : 0; } },
        { id: 'tea', label: 'Tea on the terrace', offLabel: 'Clear the terrace', cardT: 'MINT TEA, UPSTAIRS',
          cardText: 'The roof terrace is the women’s courtyard and the evening salon: mint tea poured from a height, the medina’s rooftops all around, and the Atlas mountains on the horizon when the air is clear.',
          anchor: H.anchor(teaSet, 0, 0.7, 0),
          apply: function (inst, on) { refs.teaSet.visible = on; } }
      ],
      tick: function (dt) {
        refs.t += dt;
        var dp = refs.doorPivot, tg = dp.userData.target || 0;
        dp.rotation.y += (tg - dp.rotation.y) * Math.min(1, dt * 6);
        refs.ripples.forEach(function (r, i) {
          if (!r.visible) return;
          var s = 1 + ((refs.t * 0.5 + i * 0.5) % 1) * 0.9;
          r.scale.set(s, s, 1); r.material.opacity = 0.7 * (1 - ((refs.t * 0.5 + i * 0.5) % 1));
        });
      }
    };
  }
});

/* ================= No.5 — THE TURF HOUSE ================= */
window.HOUSES.push({
  id: 'turf', no: '5', nav: 'Icelandic turf house', title: 'Icelandic turf house',
  place: 'SKÓGAR · ICELAND', cover: '#4f6152',
  intro: 'A turf house in the south of Iceland: stone walls a metre thick, a roof of living grass, and timber only where the weather can be argued with — the gable end that faces the farmyard. Turf was the insulation of a country with almost no trees and all the wind in the world.',
  colors: [
    { name: 'rust red', css: '#a03d2d', val: 0xa03d2d },
    { name: 'tar black', css: '#2e2a26', val: 0x2e2a26 },
    { name: 'white', css: '#ece7da', val: 0xece7da },
    { name: 'ochre', css: '#c9962e', val: 0xc9962e },
    { name: 'fjord blue', css: '#3f6186', val: 0x3f6186 }
  ],
  build: function (H) {
    var T = H.THREE, g = H.group(null, 0, 0, 0); g.rotation.y = 0.6;
    var woodMat = H.mat(0xa03d2d), stone = 0x7b766c, darkWood = 0x4c3a28;
    var ground = H.disc(g, 6.2, 0x7d9c58, 0, 0, 0, { mat: H.mat(0xffffff, { map: H.grassTex() }) });
    ground.material.map.repeat.set(4, 4);
    H.shadow(g, 3.4, 4.8, 0.3, 0.3);
    var stoneTex = H.canvasTex(128, 128, function (c) {
      c.fillStyle = '#8a8478'; c.fillRect(0, 0, 128, 128);
      c.fillStyle = 'rgba(35,30,22,.16)';
      for (var i = 0; i < 42; i++) c.fillRect(Math.random() * 128, Math.random() * 128, 12 + Math.random() * 22, 7 + Math.random() * 10);
      c.fillStyle = 'rgba(255,255,255,.10)';
      for (var j = 0; j < 26; j++) c.fillRect(Math.random() * 128, Math.random() * 128, 10, 6);
    });
    var stoneMat = H.mat(0xffffff, { map: stoneTex });
    /* stone walls: two long sides + back */
    H.box(g, 0.7, 2.0, 7.6, 0, -1.95, 0, 0, { mat: stoneMat });
    H.box(g, 0.7, 2.0, 7.6, 0, 1.95, 0, 0, { mat: stoneMat });
    H.box(g, 4.6, 2.0, 0.7, 0, 0, 0, -3.45, { mat: stoneMat });
    H.gable(g, 4.6, 1.7, 0.4, 0, 0, 2.0, -3.6, { mat: stoneMat });
    /* front timber gable end (facade) */
    var frontG = H.group(g, 0, 0, 3.8);
    H.box(frontG, 4.6, 2.0, 0.35, 0, 0, 0, 0, { mat: woodMat });
    H.gable(frontG, 4.6, 1.7, 0.35, 0, 0, 2.0, 0, { mat: woodMat });
    var doorPivot = H.group(frontG, -0.48, 0, 0.2);
    var door = H.box(doorPivot, 0.95, 1.6, 0.09, darkWood, 0.48, 0.05, 0);
    var winMat = H.mat(0x44586a);
    [-1.6, 1.3].forEach(function (x) {
      H.box(frontG, 0.85, 0.95, 0.08, 0xece7da, x, 0.72, 0.2, { edge: false });
      H.box(frontG, 0.7, 0.8, 0.06, 0, x, 0.79, 0.22, { mat: winMat });
    });
    /* roof boards: two sloped panels (cut parts) with rafters — NOT a solid prism */
    var boardL = H.box(g, 3.2, 0.16, 7.9, darkWood, -1.27, 2.52, 0, { rz: 0.64 });
    var boardR = H.box(g, 3.2, 0.16, 7.9, darkWood, 1.27, 2.52, 0, { rz: -0.64 });
    [-1.2, -0.4, 0.4, 1.2].forEach(function (dx) {
      H.box(boardL, 0.14, 0.14, 7.6, 0x3a2a1a, dx, -0.16, 0, { edge: false });
      H.box(boardR, 0.14, 0.14, 7.6, 0x3a2a1a, dx, -0.16, 0, { edge: false });
    });
    boardL.userData.cutOff = new T.Vector3(-1.7, 1.9, 0);
    boardR.userData.cutOff = new T.Vector3(1.7, 1.9, 0);
    /* turf slabs (cut parts) */
    var grassM = H.mat(0xffffff, { map: H.grassTex() });
    var slabL = H.box(g, 3.2, 0.55, 8.0, 0, -1.25, 2.68, 0, { mat: grassM, rz: 0.64 });
    var slabR = H.box(g, 3.2, 0.55, 8.0, 0, 1.25, 2.68, 0, { mat: grassM, rz: -0.64 });
    slabL.userData.cutOff = new T.Vector3(-2.0, 2.1, 0); slabR.userData.cutOff = new T.Vector3(2.0, 2.1, 0);
    /* ridge pole + chimney ride on the right slab, so they follow it in
       Cut-out / Architecture instead of floating behind (local coords on
       slabR; cyl y is base height, so a horizontal pole needs y = cy - h/2) */
    H.cyl(slabR, 0.07, 0.07, 7.3, 8, darkWood, -1.52, -3.70, 0, { rx: Math.PI / 2 });
    H.cyl(slabR, 0.11, 0.13, 0.85, 8, 0x5a5348, -0.29, -0.12, -1.5, { rz: 0.64 });
    var smk = H.smoke(slabR, -0.75, 0.93, -1.5, 0.8); smk.group.visible = false;
    /* fish-drying rack (toggle) */
    var rack = H.group(g, -4.7, 0, 2.0); rack.rotation.y = 0.4; rack.visible = false;
    H.cyl(rack, 0.05, 0.05, 1.9, 6, darkWood, -1.1, 0, 0); H.cyl(rack, 0.05, 0.05, 1.9, 6, darkWood, 1.1, 0, 0);
    H.cyl(rack, 0.04, 0.04, 2.3, 6, darkWood, 0, 0.6, 0, { rz: Math.PI / 2 }); // centre 1.75 = y + h/2
    [-0.8, -0.3, 0.25, 0.8].forEach(function (x) {
      var f = H.group(rack, x, 1.12, 0);
      H.cone(f, 0.11, 0.55, 6, 0xb9c0bd, 0, 0, 0, { rx: Math.PI, edge: false });
      H.box(f, 0.16, 0.2, 0.03, 0x9aa39f, -0.08, 0.52, 0, { edge: false });
    });
    /* sheep (toggle) */
    var sheep = H.group(g, 4.3, 0, 2.8); sheep.visible = false;
    function oneSheep(x, z, ry) {
      var s = H.group(sheep, x, 0, z); s.rotation.y = ry;
      H.sphere(s, 0.42, 0xe9e4d4, 0, 0.52, 0, { sy: 0.8 });
      H.box(s, 0.26, 0.26, 0.3, 0x3a342c, 0.4, 0.48, 0);
      [[-0.22, -0.14], [-0.22, 0.14], [0.22, -0.14], [0.22, 0.14]].forEach(function (p) {
        H.cyl(s, 0.035, 0.035, 0.35, 6, 0x3a342c, p[0], 0, p[1]);
      });
    }
    oneSheep(0, 0, 0.4); oneSheep(1.1, 0.7, -0.8); oneSheep(0.4, -1.1, 2.4);
    /* aurora (toggle) */
    var aurGeo = new T.PlaneGeometry(17, 3.4, 42, 1);
    var pos = aurGeo.attributes.position;
    for (var i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) + Math.sin(pos.getX(i) * 0.55) * 0.8);
    var aur = new T.Mesh(aurGeo, new T.MeshBasicMaterial({ color: 0x63e6a4, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false }));
    aur.position.set(0, 8.4, -5.5); aur.rotation.x = 0.25; aur.visible = false; g.add(aur);
    /* farmyard dressing: path stones, fence, barrels, grass tufts */
    [[0.2, 4.5], [-0.15, 5.2], [0.15, 5.9]].forEach(function (p) {
      H.cyl(g, 0.34, 0.38, 0.07, 9, 0x9a958a, p[0], 0, p[1]);
    });
    for (var fx = -5.4; fx <= -2.3; fx += 1.03) H.cyl(g, 0.05, 0.06, 0.85, 6, darkWood, fx, 0, 4.7);
    H.box(g, 3.3, 0.07, 0.07, darkWood, -3.85, 0.62, 4.7, { rz: 0.01 });
    H.box(g, 3.3, 0.07, 0.07, darkWood, -3.85, 0.3, 4.7, { rz: 0.01 });
    H.cyl(g, 0.32, 0.28, 0.78, 10, darkWood, 3.15, 0, 3.35);
    H.cyl(g, 0.32, 0.28, 0.78, 10, darkWood, 3.8, 0, 3.0);
    /* firewood stack against the side wall + grass tufts on the roof */
    [[0, 0], [0.4, 0], [0.2, 0.3], [0.05, 0.62]].forEach(function (p) {
      H.cyl(g, 0.15, 0.15, 1.3, 8, 0x8a6844, -3.05 + p[0] * 0.4, p[1] * 0.5 - 0.5, -1.0 + p[0] * 0.1, { rx: Math.PI / 2 });
    });
    [[-0.8, -2.2], [0.5, 0.8], [-0.3, 2.6]].forEach(function (p) {
      H.cone(slabL, 0.09, 0.3, 5, 0x5d8140, p[0], 0.26, p[1], { edge: false });
      H.cone(slabR, 0.09, 0.3, 5, 0x5d8140, -p[0], 0.26, -p[1], { edge: false });
    });
    [[-4.6, -2.6], [-3.4, 3.9], [4.9, -0.6], [2.8, 5.3], [-5.2, 0.8], [5.4, 4.4], [-2.9, -4.4], [3.9, -3.8]].forEach(function (p) {
      H.cone(g, 0.1, 0.34, 5, 0x5d8140, p[0], 0, p[1], { edge: false });
    });
    /* interior */
    var inner = H.group(g, 0, 0, 0);
    H.plane(inner, 3.8, 6.8, 0x8a6844, 0, 0.04, 0);
    var stove = H.group(inner, 0, 0, -1.2);
    H.cyl(stove, 0.3, 0.34, 0.9, 10, 0x2e2a26, 0, 0, 0);
    H.cyl(stove, 0.08, 0.08, 2.2, 8, 0x2e2a26, 0, 0.9, 0);
    H.box(inner, 0.9, 0.08, 2.2, darkWood, -1.1, 0.78, 1.2);
    H.cyl(inner, 0.05, 0.05, 0.78, 6, darkWood, -1.1, 0, 0.3); H.cyl(inner, 0.05, 0.05, 0.78, 6, darkWood, -1.1, 0, 2.1);
    H.box(inner, 0.85, 0.3, 1.9, 0x5d7183, 1.05, 0.12, -2.15);
    H.box(inner, 0.75, 0.12, 1.75, 0xece7da, 1.05, 0.42, -2.1);
    H.box(inner, 0.9, 1.1, 0.4, darkWood, -0.45, 0, -2.85);
    var refs = { doorPivot: doorPivot, smk: smk, rack: rack, sheep: sheep, aur: aur, winMat: winMat, t: 0 };
    return {
      group: g, frame: { size: 9.8, cy: 2.2 }, facadeMats: [woodMat],
      cutParts: [slabL, slabR, boardL, boardR], interior: inner,
      arch: [
        { obj: slabL, dir: [-2.4, 1.8, 0], label: 'TURF ROOF', sub: 'living grass, a metre of insulation', anchor: H.anchor(slabL, 0, 0.4, 2.2), lo: [-120, -36] },
        { obj: slabR, dir: [2.4, 1.8, 0], label: 'TURF, UPPER LAYER', sub: 're-laid every generation', anchor: H.anchor(slabR, 0, 0.4, 2.2), lo: [120, -36] },
        { obj: boardL, dir: [-1.4, 1.3, 0], label: 'ROOF BOARDS', sub: 'birch boards under the turf', anchor: H.anchor(boardL, 0, 0.3, 2.2), lo: [-120, 14] },
        { obj: frontG, dir: [0, 0, 2.8], label: 'TIMBER GABLE', sub: 'wood only where rain argues', anchor: H.anchor(frontG, 1.3, 1.7, 0.2), lo: [120, 30] },
        { obj: stove, dir: [0, 0.8, -0.6], label: 'THE STOVE', sub: 'peat, dung, and driftwood', anchor: H.anchor(stove, 0, 1.0, 0), lo: [-110, 56] },
        { obj: door, dir: [0, -0.2, 3.4], label: 'THE DOOR', sub: 'driftwood and iron', anchor: H.anchor(doorPivot, 0.5, 1.2, 0.2), lo: [80, 74] }
      ],
      toggles: [
        { id: 'door', grp: 'house', label: 'Open the door', offLabel: 'Close the door', cardT: 'THE GABLE DOOR',
          cardText: 'Everything comes and goes through this one door in the timber gable: people, sheepdogs, hay, and the coffin when the time comes. The stone-and-turf rest of the house has no other opening to argue with the weather.',
          anchor: H.anchor(doorPivot, 0.5, 1.4, 0.2),
          apply: function (inst, on) { refs.doorPivot.userData.target = on ? -1.8 : 0; } },
        { id: 'fish', label: 'Hang the fish', offLabel: 'Take down the fish', cardT: 'HARÐFISKUR — WIND-DRIED FISH',
          cardText: 'Cod hung on outdoor racks dries in the cold wind until it is hard as board — harðfiskur, torn off in strips and eaten with butter. The rack, the hjallur, stood beside every turf farm.',
          anchor: H.anchor(rack, 0, 2.0, 0),
          apply: function (inst, on) { refs.rack.visible = on; } },
        { id: 'sheep', label: 'Sheep come home', offLabel: 'Sheep wander off', cardT: 'THE SHEEP',
          cardText: 'Sheep outnumber Icelanders two to one and spend the summer loose in the highlands. In autumn everyone turns out for the réttir, the round-up — the turf farm’s busiest, happiest week.',
          anchor: H.anchor(sheep, 0.4, 1.1, 0),
          apply: function (inst, on) { refs.sheep.visible = on; } },
        { id: 'aurora', label: 'Northern lights', offLabel: 'Lights fade', cardT: 'NORÐURLJÓS',
          cardText: 'From September to April the sky over the turf roof does this. The old explanation was swans’ feathers or the armour of the Valkyries; the modern one — charged particles — is no less strange.',
          anchor: H.anchor(g, -3, 7.8, -4),
          apply: function (inst, on) { refs.aur.visible = on; } },
        { id: 'smoke', label: 'Light the stove', offLabel: 'Let it die down', cardT: 'PEAT SMOKE',
          cardText: 'With little wood to burn, the stove takes peat cut from the bog and dried all summer. Its sweet, earthy smoke was the smell of every Icelandic homecoming for a thousand years.',
          anchor: H.anchor(g, 1.2, 4.3, -1.5),
          apply: function (inst, on) { refs.smk.group.visible = on; } },
        { id: 'lamp', label: 'Light the windows', offLabel: 'Blow out the lamps', cardT: 'LAMPLIGHT IN THE DARK',
          cardText: 'In mid-winter the sun manages four hours. Lamplight in a turf-house window — fish oil first, then paraffin — was a lighthouse for anyone crossing the home field in the dark.',
          anchor: H.anchor(frontG, 1.3, 1.3, 0.3),
          apply: function (inst, on) { refs.winMat.emissive.setHex(on ? 0xd98a2e : 0x000000); } }
      ],
      tick: function (dt) {
        refs.t += dt;
        var dp = refs.doorPivot, tg = dp.userData.target || 0;
        dp.rotation.y += (tg - dp.rotation.y) * Math.min(1, dt * 6);
        if (refs.aur.visible) {
          refs.aur.rotation.z = Math.sin(refs.t * 0.3) * 0.05;
          refs.aur.material.opacity = 0.24 + Math.sin(refs.t * 0.7) * 0.08;
        }
        refs.smk.update(dt);
      }
    };
  }
});

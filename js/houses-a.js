/* Houses 1–2: Italian trullo · Mongolian ger */
window.HOUSES = window.HOUSES || [];

/* ================= No.1 — THE TRULLO ================= */
window.HOUSES.push({
  id: 'trullo', no: '1', nav: 'Alberobello trullo', title: 'Italian trullo',
  place: 'ALBEROBELLO · PUGLIA · ITALY', cover: '#5d7a86',
  intro: 'A trullo in Alberobello: one round room of dry-laid limestone, whitewashed every year, under a cone of thin stone slabs laid without a drop of mortar. The cone keeps the summer heat out and the winter fire in. Look for the whitewashed symbol on the roof — part signature, part good-luck charm.',
  colors: [
    { name: 'limewash', css: '#f3eee1', val: 0xf3eee1 },
    { name: 'rose', css: '#e8b4a0', val: 0xe8b4a0 },
    { name: 'sage', css: '#b3c0a0', val: 0xb3c0a0 },
    { name: 'sky', css: '#a9c3d4', val: 0xa9c3d4 },
    { name: 'sand', css: '#e3cf9f', val: 0xe3cf9f }
  ],
  build: function (H) {
    var T = H.THREE, g = H.group(null, 0, 0, 0); g.rotation.y = 0.6;
    var wallMat = H.mat(0xf3eee1), stone = 0x8d8578, wood = 0x6e4f30;
    H.disc(g, 5.4, 0xcfc8b4, 0, 0, 0); H.shadow(g, 3.6, 3.6, 0.3, 0.3);
    /* wall: back arc + front segment (front is a cut part) */
    var wallBack = H.cyl(g, 2.5, 2.55, 2.3, 26, 0, 0, 0, 0, { mat: wallMat, thetaStart: 1.05, thetaLength: Math.PI * 2 - 2.1, side: T.DoubleSide });
    var wallFront = H.cyl(g, 2.5, 2.55, 2.3, 26, 0, 0, 0, 0, { mat: wallMat, thetaStart: -1.05, thetaLength: 2.1, side: T.DoubleSide });
    wallFront.userData.cutOff = new T.Vector3(0, -2.4, 2.2); // sinks away below the floor line
    H.cyl(g, 2.66, 2.66, 0.16, 26, 0xf3eee1, 0, 2.3, 0, { mat: wallMat }); // eaves ring
    /* cone roof (cut + arch part) */
    var roofG = H.group(g, 0, 2.42, 0);
    var coneM = H.cone(roofG, 2.95, 2.3, 24, stone, 0, 0, 0, { edgeAngle: 10 });
    H.cyl(roofG, 0.16, 0.22, 0.5, 10, stone, 0, 2.3, 0);
    var pin = H.sphere(roofG, 0.21, 0xf3eee1, 0, 2.85, 0, { mat: wallMat });
    roofG.userData.cutOff = new T.Vector3(0, 2.8, 1.4);
    /* whitewashed symbol on the cone: a sun disc + cross */
    var sym = H.group(roofG, 0, 1.28, 2.06); sym.rotation.x = -0.68;
    H.box(sym, 0.09, 0.85, 0.05, 0xfbf8ef, 0, -0.1, 0, { edge: false });
    H.box(sym, 0.62, 0.09, 0.05, 0xfbf8ef, 0, 0.28, 0, { edge: false });
    /* door on a hinge pivot + window */
    var doorPivot = H.group(g, -0.48, 0, 2.42);
    var door = H.box(doorPivot, 0.92, 1.5, 0.09, wood, 0.48, 0.06, 0);
    H.box(g, 1.1, 0.14, 0.16, stone, 0, 1.62, 2.44); // lintel
    var winMat = H.mat(0x3d4a52);
    H.box(g, 0.56, 0.66, 0.1, 0, 1.35, 1.15, 2.14, { mat: winMat, ry: 0.42 });
    H.box(g, 0.66, 0.08, 0.12, stone, 1.35, 1.86, 2.14, { ry: 0.42 });
    H.box(g, 0.26, 0.66, 0.04, 0x5d7183, 0.97, 1.15, 2.28, { ry: 0.42 });
    H.box(g, 0.26, 0.66, 0.04, 0x5d7183, 1.73, 1.15, 1.98, { ry: 0.42 });
    var ringH = new T.Mesh(new T.TorusGeometry(0.075, 0.016, 6, 14), H.mat(0x3a342c));
    ringH.position.set(0.84, 0.85, 0.08); doorPivot.add(ringH);
    H.box(g, 1.1, 0.12, 0.4, stone, -2.3, 0.34, 2.3);
    H.box(g, 0.14, 0.34, 0.36, stone, -2.7, 0, 2.3); H.box(g, 0.14, 0.34, 0.36, stone, -1.9, 0, 2.3);
    /* chimney for smoke */
    H.cyl(roofG, 0.13, 0.16, 0.55, 8, stone, 1.15, 1.55, 0.5);
    var smk = H.smoke(roofG, 1.15, 2.0, 0.5, 0.8); smk.group.visible = false;
    /* washing line + vines (toggle props) */
    var wash = H.group(g, -3.4, 0, 1.6); wash.visible = false;
    H.cyl(wash, 0.04, 0.04, 2.2, 6, wood, 0, 0, 0); H.cyl(wash, 0.04, 0.04, 2.2, 6, wood, 1.9, 0, 0);
    H.box(wash, 0.55, 0.7, 0.04, 0xd96f4e, 0.25, 1.35, 0, { edge: false });
    H.box(wash, 0.5, 0.6, 0.04, 0x7fa3c0, 0.95, 1.42, 0, { edge: false });
    H.box(wash, 0.45, 0.55, 0.04, 0xe8cf6a, 1.5, 1.45, 0, { edge: false });
    var vines = H.group(g, 2.35, 0, 1.35); vines.visible = false;
    H.cyl(vines, 0.05, 0.07, 2.1, 6, 0x5d4630, 0, 0, 0, { rz: 0.15 });
    [[0.2, 1.5], [-0.25, 1.8], [0.3, 2.0], [-0.1, 1.15], [0.15, 0.8]].forEach(function (p) {
      H.sphere(vines, 0.3, 0x5f8f4e, p[0], p[1], 0.15, { sy: 0.75 });
    });
    /* cone ring courses + olive tree + flower pots + door step */
    [[3.4, 1.68], [4.0, 1.21], [4.6, 0.74]].forEach(function (rc) {
      var ring = new T.Mesh(new T.TorusGeometry(rc[1], 0.04, 6, 30), H.mat(0xd9d2c0));
      ring.rotation.x = Math.PI / 2; ring.position.set(0, rc[0], 0); g.add(ring);
    });
    var olive = H.group(g, -4.4, 0, 1.6);
    H.cyl(olive, 0.13, 0.19, 1.5, 7, 0x6b4a30, 0, 0, 0, { rz: 0.12 });
    H.sphere(olive, 0.95, 0x7d8f66, 0.15, 2.1, 0, { sy: 0.82 });
    H.sphere(olive, 0.7, 0x87996e, -0.6, 1.75, 0.3, { sy: 0.8 });
    H.sphere(olive, 0.62, 0x74855e, 0.75, 1.8, -0.25, { sy: 0.8 });
    [[-1.5, 3.1], [1.9, 2.9], [2.6, 1.9]].forEach(function (p) {
      H.cyl(g, 0.17, 0.13, 0.3, 8, 0xb06a44, p[0], 0, p[1]);
      H.sphere(g, 0.17, 0xc25e7a, p[0], 0.42, p[1], { edge: false });
    });
    H.box(g, 1.3, 0.14, 0.6, stone, 0, 0, 2.85);
    /* interior */
    var inner = H.group(g, 0, 0, 0);
    H.disc(inner, 2.42, 0xb8a888, 0, 0.03, 0);
    H.plane(inner, 1.5, 1.1, 0, 0.3, 0.09, 0.7, { mat: H.mat(0xffffff, { map: H.carpetTex() }) });
    H.box(inner, 0.45, 0.06, 0.45, wood, -1.5, 0.5, 1.15);
    H.box(inner, 0.45, 0.55, 0.06, wood, -1.5, 0.55, 1.36);
    H.box(inner, 1.0, 0.07, 0.3, wood, 0.75, 1.62, -1.95);
    [-0.25, 0.15, 0.55].forEach(function (dx) { H.cyl(inner, 0.09, 0.07, 0.24, 8, 0xa88f66, 0.75 + dx, 1.7, -1.95); });
    H.cyl(inner, 0.015, 0.015, 0.7, 4, 0x4a4038, 0, 2.3, 0, { edge: false });
    H.cone(inner, 0.17, 0.2, 8, 0x8a4a2e, 0, 2.02, 0);
    var fp = H.group(inner, 0, 0, -2.1);
    H.archWall(fp, 1.5, 1.6, 0.35, 0x9a8f7c, 0.8, 1.1, 0, 0, 0);
    var fireMat = H.mat(0xd96f2e); H.box(fp, 0.6, 0.5, 0.1, 0, -0.3, 0.08, 0.2, { mat: fireMat, edge: false });
    var bed = H.group(inner, 1.55, 0, -0.9); bed.rotation.y = -0.5;
    H.box(bed, 1.7, 0.32, 0.85, wood, -0.85, 0.1, 0);
    H.box(bed, 1.6, 0.14, 0.78, 0xf1ead8, -0.8, 0.42, 0);
    H.box(bed, 0.4, 0.12, 0.6, 0xd96f4e, -1.45, 0.5, 0);
    H.cyl(inner, 0.55, 0.55, 0.08, 14, wood, -0.9, 0.62, 0.7);
    H.cyl(inner, 0.09, 0.13, 0.62, 8, wood, -0.9, 0, 0.7);
    H.cyl(inner, 0.16, 0.2, 0.5, 10, 0xa8573a, -1.7, 0, -0.6);
    H.cyl(inner, 0.13, 0.17, 0.4, 10, 0x7fa3c0, -1.35, 0, -1.15);
    var refs = { doorPivot: doorPivot, smk: smk, wash: wash, vines: vines, winMat: winMat, sym: sym };
    return {
      group: g, frame: { size: 9.4, cy: 2.3 }, facadeMats: [wallMat],
      cutParts: [roofG, wallFront], interior: inner,
      arch: [
        { obj: roofG, dir: [0, 2.6, 0], label: 'THE CONE', sub: 'thin stone slabs, no mortar', anchor: H.anchor(roofG, 1.6, 1.6, 0.9), lo: [110, -36] },
        { obj: pin, dir: [0, 4.4, 0], label: 'PINNACLE', sub: 'caps the cone', anchor: H.anchor(pin, 0, 0.2, 0), lo: [80, -52] },
        { obj: wallFront, dir: [0, 0, 2.6], label: 'WHITEWASHED WALL', sub: 're-limed every year', anchor: H.anchor(wallFront, 0, 1.4, 2.5), lo: [120, 26] },
        { obj: wallBack, dir: [0, 0, -2.4], label: 'DRY STONE WALL', sub: 'limestone, laid dry', anchor: H.anchor(wallBack, -1.4, 1.5, -1.8), lo: [-130, -20] },
        { obj: door, dir: [0, -0.2, 3.6], label: 'LOW DOORWAY', sub: 'mind your head', anchor: H.anchor(doorPivot, 0.5, 1.2, 0), lo: [90, 66] },
        { obj: fp, dir: [0, 0.4, -3.4], label: 'FIREPLACE', sub: 'the only heating', anchor: H.anchor(fp, 0, 1.4, 0), lo: [-110, 44] },
        { obj: bed, dir: [2.8, 0.3, -0.6], label: 'ALCOVE BED', sub: 'sleeps in the wall', anchor: H.anchor(bed, -0.8, 0.7, 0), lo: [120, 60] }
      ],
      toggles: [
        { id: 'door', grp: 'house', label: 'Open the door', offLabel: 'Close the door', cardT: 'THE LOW DOORWAY',
          cardText: 'Trullo doors are low and narrow: less wall cut away means a stronger cone above, and a small opening keeps the midday heat out. Ducking to enter is simply part of arriving home.',
          anchor: H.anchor(doorPivot, 0.5, 1.5, 0.2),
          apply: function (inst, on) { refs.doorPivot.userData.target = on ? -1.85 : 0; } },
        { id: 'smoke', label: 'Light the fire', offLabel: 'Let it die down', cardT: 'CHIMNEY SMOKE',
          cardText: 'The fire burns olive prunings and almond shells. In a one-room house the hearth is cooker, heater and evening lamp at once — the whole day is organised around it.',
          anchor: H.anchor(roofG, 1.15, 2.2, 0.5),
          apply: function (inst, on) { refs.smk.group.visible = on; } },
        { id: 'wash', label: 'Hang the washing', offLabel: 'Take in the washing', cardT: 'WASH DAY',
          cardText: 'With no garden to spare, washing goes on a line between poles in the lane. In Alberobello the white lanes are crossed all morning by shirts, sheets and tablecloths drying in the Puglian sun.',
          anchor: H.anchor(wash, 1.0, 2.1, 0),
          apply: function (inst, on) { refs.wash.visible = on; } },
        { id: 'lamp', label: 'Light the lamp', offLabel: 'Blow out the lamp', cardT: 'ONE SMALL WINDOW',
          cardText: 'Thick walls and one small window: the trullo stays dim and cool at noon, which is the point. By evening a lamp in the window is the whole street’s signal that someone is home.',
          anchor: H.anchor(g, 1.35, 1.5, 2.35),
          apply: function (inst, on) { refs.winMat.emissive.setHex(on ? 0xd98a2e : 0x000000); } },
        { id: 'vines', label: 'Grow the vines', offLabel: 'Cut back the vines', cardT: 'A VINE FOR SHADE',
          cardText: 'A grape vine trained up the sunny wall gives shade in August and grapes in September. Many trulli keep one — the oldest residents of the lane, some of them, older than the roof.',
          anchor: H.anchor(vines, 0, 2.1, 0.2),
          apply: function (inst, on) { refs.vines.visible = on; } }
      ],
      tick: function (dt) {
        var t = refs.doorPivot.userData.target || 0;
        refs.doorPivot.rotation.y += (t - refs.doorPivot.rotation.y) * Math.min(1, dt * 6);
        refs.smk.update(dt);
      }
    };
  }
});

/* ================= No.2 — THE GER ================= */
window.HOUSES.push({
  id: 'ger', no: '2', nav: 'Mongolian ger', title: 'Mongolian ger',
  place: 'THE STEPPE · MONGOLIA', cover: '#9c4a2e',
  intro: 'A ger on the Mongolian steppe: a circle of lattice wall and felt that a family can take down, load onto a truck or a camel, and raise again before lunch. The door always faces south, away from the Siberian wind; the smoke hole at the crown is its clock, its chimney and its window on the sky.',
  colors: [
    { name: 'felt cream', css: '#efe7d6', val: 0xefe7d6 },
    { name: 'canvas', css: '#f6f2e8', val: 0xf6f2e8 },
    { name: 'sand', css: '#e0cd9e', val: 0xe0cd9e },
    { name: 'sage', css: '#b6bfa4', val: 0xb6bfa4 },
    { name: 'sky', css: '#b9cdd8', val: 0xb9cdd8 }
  ],
  build: function (H) {
    var T = H.THREE, g = H.group(null, 0, 0, 0); g.rotation.y = 0.6;
    var latTex = H.latticeTex(); latTex.wrapS = latTex.wrapT = T.RepeatWrapping; latTex.repeat.set(3, 1);
    var feltMat = H.mat(0xffffff, { map: latTex }), woodO = 0xd97b2f, darkWood = 0x8a5a28;
    var grass = H.disc(g, 5.6, 0x8fae5f, 0, 0, 0, { mat: H.mat(0xffffff, { map: H.grassTex() }) });
    grass.material.map.repeat.set(3, 3);
    H.shadow(g, 4.0, 4.0, 0.3, 0.3);
    /* lattice hint: criss-cross thin lines on the wall via two tilted box rings is heavy;
       instead the wall carries rope bands + strong edges */
    var wallBack = H.cyl(g, 3.1, 3.1, 1.55, 26, 0, 0, 0, 0, { mat: feltMat, thetaStart: 0.85, thetaLength: Math.PI * 2 - 1.7, side: T.DoubleSide });
    var wallFront = H.cyl(g, 3.1, 3.1, 1.55, 26, 0, 0, 0, 0, { mat: feltMat, thetaStart: -0.85, thetaLength: 1.7, side: T.DoubleSide });
    wallFront.userData.cutOff = new T.Vector3(0, -2.0, 2.2); // sinks away below the floor line
    /* felt skirt band (ventilation flap) at the front bottom */
    var skirt = H.cyl(g, 3.14, 3.14, 0.42, 26, 0, 0, 0, 0, { mat: H.mat(0xe3d7ba), thetaStart: -0.85, thetaLength: 1.7, side: T.DoubleSide });
    /* rope bands around the back arc */
    [0.45, 1.15].forEach(function (y) {
      H.cyl(g, 3.14, 3.14, 0.07, 26, 0xb84a32, 0, y, 0, { thetaStart: 0.85, thetaLength: Math.PI * 2 - 1.7, edge: false });
    });
    /* roof group: felt cone with radial seams + toono crown + flap */
    var roofG = H.group(g, 0, 1.55, 0);
    var coneM = H.cone(roofG, 3.6, 1.55, 26, 0, 0, 0, 0, { mat: H.mat(0xe9dfc8), edgeAngle: 6 });
    var toono = H.cyl(roofG, 0.58, 0.58, 0.16, 18, woodO, 0, 1.5, 0);
    H.cyl(roofG, 0.07, 0.07, 0.5, 8, darkWood, 0, 1.62, 0);
    var flapPivot = H.group(roofG, 0, 1.62, -0.55);
    var flap = H.box(flapPivot, 1.15, 0.06, 1.1, 0xd9c9a3, 0, 0, 0.55);
    roofG.userData.cutOff = new T.Vector3(0, 2.6, 1.2);
    /* painted door, south side */
    var doorPivot = H.group(g, -0.52, 0, 3.02);
    var door = H.box(doorPivot, 1.0, 1.38, 0.09, woodO, 0.52, 0.05, 0);
    H.box(doorPivot, 0.7, 0.9, 0.03, 0xb84a32, 0.52, 0.3, 0.06, { edge: false });
    H.box(g, 1.24, 0.12, 0.14, darkWood, 0, 1.48, 3.06);
    H.cyl(g, 0.09, 0.09, 1.5, 8, darkWood, -0.62, 0, 3.06); H.cyl(g, 0.09, 0.09, 1.5, 8, darkWood, 0.62, 0, 3.06);
    var smk = H.smoke(roofG, 0, 1.95, 0, 1.0); smk.group.visible = false;
    /* a horse, tethered nearby */
    var horse = H.group(g, 4.3, 0, 1.9); horse.rotation.y = -0.7; horse.visible = false;
    H.box(horse, 1.25, 0.55, 0.42, 0x7a4a28, -0.62, 0.78, 0);
    H.box(horse, 0.5, 0.62, 0.3, 0x7a4a28, 0.28, 1.0, 0, { rz: -0.5 });
    H.box(horse, 0.42, 0.24, 0.26, 0x6b3f22, 0.62, 1.48, 0);
    [[-0.45, -0.14], [-0.45, 0.14], [0.42, -0.14], [0.42, 0.14]].forEach(function (p) {
      H.cyl(horse, 0.05, 0.045, 0.8, 6, 0x6b3f22, p[0], 0, p[1]);
    });
    H.box(horse, 0.55, 0.1, 0.4, 0xb84a32, -0.28, 1.32, 0); // saddle
    H.box(horse, 0.3, 0.4, 0.06, 0x3d2c1c, -1.28, 0.85, 0, { rz: 0.4, edge: false }); // tail
    /* guy ropes + wood pile + bucket */
    [[2.6, 2.2], [-2.6, 2.2], [2.6, -2.2], [-2.6, -2.2]].forEach(function (p) {
      var top = new T.Vector3(p[0] * 1.02, 2.3, p[1] * 1.02), bot = new T.Vector3(p[0] * 1.55, 0.02, p[1] * 1.55);
      var len = top.distanceTo(bot);
      var rope = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, len, 4), H.mat(0x8a2f22));
      rope.position.copy(top).add(bot).multiplyScalar(0.5);
      rope.lookAt(bot); rope.rotateX(Math.PI / 2);
      g.add(rope);
      H.cone(g, 0.07, 0.3, 6, 0x6b4a30, bot.x, 0, bot.z, { rx: Math.PI, edge: false });
    });
    var pile = H.group(g, 4.3, 0, -1.6); pile.rotation.y = 0.5;
    [[0, 0, 0], [0.42, 0, 0.1], [0.2, 0.34, 0.05], [0.05, 0, 0.45], [0.45, 0, 0.5], [0.25, 0.34, 0.42]].forEach(function (p) {
      H.cyl(pile, 0.16, 0.16, 1.15, 8, 0x8a6844, p[0], p[1] - 0.415, p[2], { rx: Math.PI / 2 });
    });
    H.cyl(g, 0.2, 0.15, 0.34, 9, 0x7a4a28, -1.8, 0, 3.6);
    /* hitching post + the dog */
    H.cyl(g, 0.06, 0.07, 1.15, 7, darkWood, 3.4, 0, 3.2);
    H.box(g, 0.7, 0.06, 0.06, darkWood, 3.4, 1.02, 3.2, { edge: false });
    var dog = H.group(g, -3.7, 0, 2.7); dog.rotation.y = 0.9;
    H.box(dog, 0.55, 0.3, 0.26, 0xc8b08a, -0.27, 0.32, 0);
    H.box(dog, 0.24, 0.24, 0.22, 0xc8b08a, 0.3, 0.44, 0);
    H.box(dog, 0.2, 0.05, 0.05, 0xb89a6e, -0.62, 0.52, 0, { rz: 0.7, edge: false });
    [[-0.42, -0.08], [-0.42, 0.08], [0.05, -0.08], [0.05, 0.08]].forEach(function (p) {
      H.cyl(dog, 0.03, 0.03, 0.32, 6, 0xb89a6e, p[0], 0, p[1]);
    });
    /* interior */
    var inner = H.group(g, 0, 0, 0);
    H.disc(inner, 3.0, 0xb08954, 0, 0.03, 0);
    H.plane(inner, 2.0, 1.5, 0, 0, 0.09, 0.9, { mat: H.mat(0xffffff, { map: H.carpetTex() }) });
    H.cyl(inner, 0.42, 0.42, 0.07, 12, 0x7a4a28, 0.9, 0.55, 1.5);
    H.sphere(inner, 0.13, 0xd9d2c0, 0.78, 0.66, 1.42, { sy: 0.55, edge: false });
    H.sphere(inner, 0.11, 0xb5502e, 1.02, 0.66, 1.58, { sy: 0.55, edge: false });
    var stove = H.group(inner, 0, 0, 0);
    H.cyl(stove, 0.34, 0.38, 0.55, 12, 0x2e2a26, 0, 0.05, 0);
    H.cyl(stove, 0.09, 0.09, 2.6, 8, 0x2e2a26, 0, 0.6, 0);
    var bedL = H.group(inner, -2.0, 0, -0.7); bedL.rotation.y = 0.5;
    H.box(bedL, 1.7, 0.3, 0.8, darkWood, -0.85, 0.08, 0);
    H.box(bedL, 1.6, 0.13, 0.74, 0x4a6fa5, -0.8, 0.38, 0);
    var bedR = H.group(inner, 2.0, 0, -0.7); bedR.rotation.y = -0.5;
    H.box(bedR, 1.7, 0.3, 0.8, darkWood, -0.85, 0.08, 0);
    H.box(bedR, 1.6, 0.13, 0.74, 0xb84a32, -0.8, 0.38, 0);
    H.box(inner, 1.1, 0.7, 0.45, woodO, -0.55, 0, -2.55); // painted chest at the back
    H.box(inner, 0.8, 0.5, 0.3, darkWood, 1.3, 0, -2.3);  // altar table
    var refs = { doorPivot: doorPivot, flapPivot: flapPivot, smk: smk, horse: horse, skirt: skirt };
    return {
      group: g, frame: { size: 9.6, cy: 2.0 }, facadeMats: [feltMat],
      cutParts: [roofG, wallFront], interior: inner,
      arch: [
        { obj: toono, dir: [0, 3.6, 0], label: 'TOONO', sub: 'crown wheel & smoke hole', anchor: H.anchor(toono, 0, 0.3, 0), lo: [90, -46] },
        { obj: roofG, dir: [0, 2.2, 0], label: 'FELT ROOF', sub: 'sheep-wool felt, uni poles beneath', anchor: H.anchor(roofG, 2.0, 0.7, 1.2), lo: [120, -20] },
        { obj: wallFront, dir: [0, 0, 2.8], label: 'KHANA', sub: 'expanding lattice wall', anchor: H.anchor(wallFront, 0, 0.9, 3.1), lo: [120, 40] },
        { obj: wallBack, dir: [0, 0, -2.6], label: 'FELT WALLS', sub: 'two layers in winter', anchor: H.anchor(wallBack, -1.8, 1.0, -2.2), lo: [-130, -6] },
        { obj: door, dir: [0, -0.2, 3.8], label: 'PAINTED DOOR', sub: 'always faces south', anchor: H.anchor(doorPivot, 0.5, 1.1, 0), lo: [80, 76] },
        { obj: stove, dir: [0, 0.9, 0], label: 'THE STOVE', sub: 'centre of the world', anchor: H.anchor(stove, 0, 0.8, 0), lo: [-120, 30] },
        { obj: bedL, dir: [-2.6, 0.2, -0.4], label: 'BEDS', sub: 'west side, the honoured side', anchor: H.anchor(bedL, -0.8, 0.6, 0), lo: [-120, 66] }
      ],
      toggles: [
        { id: 'stove', label: 'Light the stove', offLabel: 'Let it die down', cardT: 'SMOKE FROM THE TOONO',
          cardText: 'The stove burns dung and scrub wood, and its pipe rises straight through the toono. On the still steppe you read the neighbourhood by its smoke: a thin blue line over every ger, all day long.',
          anchor: H.anchor(roofG, 0, 2.1, 0),
          apply: function (inst, on) { refs.smk.group.visible = on; } },
        { id: 'door', grp: 'house', label: 'Open the door', offLabel: 'Close the door', cardT: 'THE SOUTH DOOR',
          cardText: 'One door, always facing south, painted orange or red for luck. You step over the threshold — never on it — and move clockwise inside, the way the sun moves and the way guests have always gone.',
          anchor: H.anchor(doorPivot, 0.5, 1.4, 0.2),
          apply: function (inst, on) { refs.doorPivot.userData.target = on ? -1.8 : 0; } },
        { id: 'flap', grp: 'house', label: 'Open the toono flap', offLabel: 'Close the toono flap', cardT: 'THE URKH — ROOF FLAP',
          cardText: 'A square of felt over the crown, worked by ropes from inside. Open it for light and let the smoke out; haul it shut against rain and the minus-forty nights of the steppe winter.',
          anchor: H.anchor(roofG, 0, 1.9, -0.4),
          apply: function (inst, on) { refs.flapPivot.userData.target = on ? -1.9 : 0; } },
        { id: 'skirt', label: 'Lift the felt skirt', offLabel: 'Drop the felt skirt', cardT: 'SUMMER VENTILATION',
          cardText: 'In summer the bottom edge of the felt is rolled up a hand’s width all round. Air slides in under the wall and out of the toono — the ger breathes, and stays cool at noon on the open grass.',
          anchor: H.anchor(g, 1.6, 0.5, 2.6),
          apply: function (inst, on) { refs.skirt.userData.targetY = on ? 0.34 : 0; } },
        { id: 'horse', label: 'Tether the horse', offLabel: 'Ride out', cardT: 'THE HORSE AT THE HITCHING POST',
          cardText: 'A ger is not complete without a horse at the post outside. Distances on the steppe are measured in rides, and a guest’s first sight of home is the horse, the dog, and the smoke.',
          anchor: H.anchor(horse, 0, 1.8, 0),
          apply: function (inst, on) { refs.horse.visible = on; } }
      ],
      tick: function (dt) {
        var dp = refs.doorPivot, tg = dp.userData.target || 0;
        dp.rotation.y += (tg - dp.rotation.y) * Math.min(1, dt * 6);
        var fp = refs.flapPivot, ft = fp.userData.target || 0;
        fp.rotation.x += (ft - fp.rotation.x) * Math.min(1, dt * 6);
        var sk = refs.skirt, sy = 0.21 + (sk.userData.targetY || 0);
        sk.position.y += (sy - sk.position.y) * Math.min(1, dt * 6);
        refs.smk.update(dt);
      }
    };
  }
});

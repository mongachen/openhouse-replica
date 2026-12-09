/* Open House · modelling kit (v3)
   Procedural textures, PBR materials, bevelled geometry and reusable props for
   the five maquettes. A house calls Kit.create() and gets a per-house `H`
   whose material registry knows which surfaces belong to the cut-away shell. */
window.Kit = (function () {
  'use strict';
  var T = window.THREE;
  T.ColorManagement.legacyMode = false;

  var ANISO = 8;
  var texCache = {};

  /* ---------------- canvas / texture plumbing ---------------- */
  function mkCanvas(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }
  function rnd(seed) {            /* small deterministic PRNG so textures never flicker between loads */
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function canvasTex(w, h, draw, o) {
    o = o || {};
    var c = mkCanvas(w, h); draw(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c);
    t.encoding = o.data ? T.LinearEncoding : T.sRGBEncoding;
    t.anisotropy = ANISO;
    if (o.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
    if (o.wrap) { t.wrapS = t.wrapT = T.RepeatWrapping; }
    return t;
  }
  /* height canvas -> tangent-space normal map (OpenGL convention, canvas y is down) */
  function normalFromHeight(src, strength) {
    var w = src.width, h = src.height;
    var sd = src.getContext('2d').getImageData(0, 0, w, h).data;
    var out = mkCanvas(w, h), octx = out.getContext('2d'), od = octx.createImageData(w, h), d = od.data;
    function H(x, y) { x = (x + w) % w; y = (y + h) % h; return sd[(y * w + x) * 4] / 255; }
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var dx = (H(x + 1, y) - H(x - 1, y)) * strength;
        var dy = (H(x, y + 1) - H(x, y - 1)) * strength;
        var len = Math.sqrt(dx * dx + dy * dy + 1), i = (y * w + x) * 4;
        d[i] = (-dx / len * 0.5 + 0.5) * 255;
        d[i + 1] = (dy / len * 0.5 + 0.5) * 255;
        d[i + 2] = (1 / len * 0.5 + 0.5) * 255;
        d[i + 3] = 255;
      }
    }
    octx.putImageData(od, 0, 0);
    return out;
  }
  /* one call -> colour + normal + roughness maps from a single drawing routine */
  function maps(o) {
    var size = o.size || 512, key = o.key;
    if (key && texCache[key]) return texCache[key];
    var col = mkCanvas(size, size), hgt = mkCanvas(size, size), rgh = mkCanvas(size, size);
    var r = rnd(o.seed || 7);
    o.draw(col.getContext('2d'), size, r, 'color');
    if (o.height) o.height(hgt.getContext('2d'), size, rnd((o.seed || 7) + 11), 'height');
    else {
      var hc = hgt.getContext('2d'); hc.fillStyle = '#808080'; hc.fillRect(0, 0, size, size);
      if (o.bumpFromColor) hc.drawImage(col, 0, 0);
    }
    if (o.rough) o.rough(rgh.getContext('2d'), size, rnd((o.seed || 7) + 23), 'rough');
    else { var rc = rgh.getContext('2d'); rc.fillStyle = '#b4b4b4'; rc.fillRect(0, 0, size, size); }
    var res = {
      map: canvasTex(size, size, function (c) { c.drawImage(col, 0, 0); }, { wrap: true }),
      normalMap: canvasTex(size, size, function (c) { c.drawImage(normalFromHeight(hgt, o.strength || 2.2), 0, 0); }, { wrap: true, data: true }),
      roughnessMap: canvasTex(size, size, function (c) { c.drawImage(rgh, 0, 0); }, { wrap: true, data: true })
    };
    if (o.repeat) {
      [res.map, res.normalMap, res.roughnessMap].forEach(function (t) { t.repeat.set(o.repeat[0], o.repeat[1]); });
    }
    if (key) texCache[key] = res;
    return res;
  }
  function setRepeat(m, rx, ry) {
    [m.map, m.normalMap, m.roughnessMap].forEach(function (t) { if (t) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); } });
    return m;
  }

  /* ---------------- geometry helpers ---------------- */
  function rrectShape(w, d, r) {
    var s = new T.Shape(), x = -w / 2, y = -d / 2;
    r = Math.min(r, w / 2, d / 2);
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  /* bevelled box standing on y=0 (vertical edges rounded by r, top/bottom by bevel) */
  function rboxGeo(w, h, d, r, bevel) {
    bevel = Math.min(bevel == null ? 0.03 : bevel, h / 2 - 0.001);
    var s = rrectShape(w - bevel * 2, d - bevel * 2, Math.max(0.001, r - bevel));
    var g = new T.ExtrudeGeometry(s, { depth: h - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 5 });
    g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
    return g;
  }
  function mergeGeos(list) {
    var pos = [], nor = [], uv = [], i, j, g, a;
    for (i = 0; i < list.length; i++) {
      g = list[i].index ? list[i].toNonIndexed() : list[i];
      a = g.attributes;
      for (j = 0; j < a.position.count; j++) {
        pos.push(a.position.getX(j), a.position.getY(j), a.position.getZ(j));
        nor.push(a.normal ? a.normal.getX(j) : 0, a.normal ? a.normal.getY(j) : 1, a.normal ? a.normal.getZ(j) : 0);
        uv.push(a.uv ? a.uv.getX(j) : 0, a.uv ? a.uv.getY(j) : 0);
      }
    }
    var out = new T.BufferGeometry();
    out.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    out.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    return out;
  }
  function tf(geo, x, y, z, rx, ry, rz, sx, sy, sz) {
    var m = new T.Matrix4().compose(
      new T.Vector3(x || 0, y || 0, z || 0),
      new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')),
      new T.Vector3(sx == null ? 1 : sx, sy == null ? 1 : sy, sz == null ? 1 : sz));
    geo.applyMatrix4(m); return geo;
  }

  /* ---------------- prop textures ---------------- */
  var TX = {
    /* thin limestone slabs: chalky grey with a darker lip */
    slab: function (o) {
      return maps({
        key: 'slab' + (o && o.tint), size: 256, seed: 31, strength: 3.4, repeat: o && o.repeat,
        draw: function (c, s, r) {
          c.fillStyle = (o && o.base) || '#a39a8b'; c.fillRect(0, 0, s, s);
          for (var i = 0; i < 900; i++) {
            c.fillStyle = 'rgba(' + (r() > 0.5 ? '255,255,255' : '60,52,44') + ',' + (0.03 + r() * 0.07) + ')';
            c.fillRect(r() * s, r() * s, 2 + r() * 9, 1 + r() * 3);
          }
          c.fillStyle = 'rgba(40,34,28,.30)'; c.fillRect(0, s - 10, s, 10);
          c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(0, 0, s, 5);
        },
        height: function (c, s, r) {
          c.fillStyle = '#9a9a9a'; c.fillRect(0, 0, s, s);
          for (var i = 0; i < 500; i++) { c.fillStyle = 'rgba(0,0,0,' + (r() * 0.16) + ')'; c.fillRect(r() * s, r() * s, 3 + r() * 10, 2 + r() * 4); }
          var g = c.createLinearGradient(0, s - 14, 0, s);
          g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
          c.fillStyle = g; c.fillRect(0, s - 14, s, 14);
        },
        rough: function (c, s, r) { c.fillStyle = '#d8d8d8'; c.fillRect(0, 0, s, s); for (var i = 0; i < 300; i++) { c.fillStyle = 'rgba(255,255,255,' + (r() * 0.3) + ')'; c.fillRect(r() * s, r() * s, 8, 8); } }
      });
    },
    /* running-bond brick with mortar */
    brick: function (o) {
      return maps({
        key: 'brick' + (o && o.tint), size: 512, seed: 53, strength: 2.6, repeat: o && o.repeat,
        draw: function (c, s, r) {
          var rows = 16, cols = 8, bh = s / rows, bw = s / cols;
          c.fillStyle = '#cfc4b0'; c.fillRect(0, 0, s, s);
          for (var y = 0; y < rows; y++) for (var x = -1; x < cols + 1; x++) {
            var v = r();
            c.fillStyle = 'hsl(' + (14 + v * 10) + ',' + (38 + r() * 16) + '%,' + (36 + r() * 14) + '%)';
            c.fillRect(x * bw + (y % 2 ? bw / 2 : 0) + 2, y * bh + 2, bw - 4, bh - 4);
          }
        },
        height: function (c, s, r) {
          var rows = 16, cols = 8, bh = s / rows, bw = s / cols;
          c.fillStyle = '#404040'; c.fillRect(0, 0, s, s);
          for (var y = 0; y < rows; y++) for (var x = -1; x < cols + 1; x++) {
            c.fillStyle = 'rgb(' + (200 + r() * 55 | 0) + ',' + (200 + r() * 55 | 0) + ',' + (200 + r() * 55 | 0) + ')';
            c.fillRect(x * bw + (y % 2 ? bw / 2 : 0) + 2, y * bh + 2, bw - 4, bh - 4);
          }
        },
        rough: function (c, s) { c.fillStyle = '#e6e6e6'; c.fillRect(0, 0, s, s); }
      });
    },
    /* limewash / tadelakt: soft trowel marks */
    plaster: function (o) {
      o = o || {};
      return maps({
        key: 'plaster' + (o.tint || '') + (o.base || ''), size: 512, seed: 71, strength: 1.3, repeat: o.repeat,
        draw: function (c, s, r) {
          c.fillStyle = o.base || '#ffffff'; c.fillRect(0, 0, s, s);
          for (var i = 0; i < 260; i++) {
            c.strokeStyle = 'rgba(' + (r() > 0.5 ? '255,255,255' : '120,104,86') + ',' + (0.03 + r() * 0.05) + ')';
            c.lineWidth = 6 + r() * 26; c.beginPath();
            var x = r() * s, y = r() * s; c.moveTo(x, y);
            c.bezierCurveTo(x + 40 - r() * 80, y + 30 - r() * 60, x + 80 - r() * 60, y + 60 - r() * 40, x + 120 - r() * 90, y + 30);
            c.stroke();
          }
        },
        height: function (c, s, r) {
          c.fillStyle = '#808080'; c.fillRect(0, 0, s, s);
          for (var i = 0; i < 200; i++) {
            c.strokeStyle = 'rgba(' + (r() > 0.5 ? '255,255,255' : '0,0,0') + ',' + (0.05 + r() * 0.07) + ')';
            c.lineWidth = 8 + r() * 22; c.beginPath();
            var x = r() * s, y = r() * s; c.moveTo(x, y);
            c.bezierCurveTo(x + 40 - r() * 80, y + 30 - r() * 60, x + 80 - r() * 60, y + 60 - r() * 40, x + 120 - r() * 90, y + 30);
            c.stroke();
          }
        },
        rough: function (c, s, r) { c.fillStyle = '#d0d0d0'; c.fillRect(0, 0, s, s); for (var i = 0; i < 120; i++) { c.fillStyle = 'rgba(255,255,255,' + (r() * 0.25) + ')'; c.fillRect(r() * s, r() * s, 30, 30); } }
      });
    },
    /* dry-stone / rubble wall */
    stone: function (o) {
      o = o || {};
      return maps({
        key: 'stone' + (o.tint || '') + (o.base || ''), size: 512, seed: 97, strength: 3.2, repeat: o.repeat,
        draw: function (c, s, r) {
          c.fillStyle = o.mortar || '#6f675b'; c.fillRect(0, 0, s, s);
          var y = 0;
          while (y < s) {
            var h = 26 + r() * 30, x = -r() * 40;
            while (x < s) {
              var w = 34 + r() * 62;
              c.fillStyle = 'hsl(' + (34 + r() * 14) + ',' + (8 + r() * 10) + '%,' + (52 + r() * 24) + '%)';
              c.beginPath();
              c.moveTo(x + 3, y + 3 + r() * 3); c.lineTo(x + w - 3, y + 2 + r() * 3);
              c.lineTo(x + w - 2, y + h - 3); c.lineTo(x + 3 + r() * 4, y + h - 2); c.closePath(); c.fill();
              x += w;
            }
            y += h;
          }
        },
        height: function (c, s, r) {
          c.fillStyle = '#303030'; c.fillRect(0, 0, s, s);
          var y = 0;
          while (y < s) {
            var h = 26 + r() * 30, x = -r() * 40;
            while (x < s) {
              var w = 34 + r() * 62, v = 150 + r() * 100 | 0;
              c.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
              c.fillRect(x + 4, y + 4, w - 8, h - 8);
              x += w;
            }
            y += h;
          }
        },
        rough: function (c, s) { c.fillStyle = '#eaeaea'; c.fillRect(0, 0, s, s); }
      });
    },
    /* grass / turf */
    grass: function (o) {
      o = o || {};
      return maps({
        key: 'grass' + (o.tint || '') + (o.base || ''), size: 512, seed: 13, strength: 1.8, repeat: o.repeat,
        draw: function (c, s, r) {
          c.fillStyle = o.base || '#7f9a52'; c.fillRect(0, 0, s, s);
          for (var i = 0; i < 2600; i++) {
            var x = r() * s, y = r() * s, l = 4 + r() * 7;
            c.strokeStyle = 'hsla(' + (78 + r() * 34) + ',' + (32 + r() * 26) + '%,' + (26 + r() * 30) + '%,' + (0.35 + r() * 0.4) + ')';
            c.lineWidth = 1 + r() * 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r() * 4 - 2, y - l); c.stroke();
          }
          for (var j = 0; j < 40; j++) { c.fillStyle = 'rgba(255,250,210,.10)'; c.beginPath(); c.arc(r() * s, r() * s, 8 + r() * 26, 0, 7); c.fill(); }
        },
        height: function (c, s, r) {
          c.fillStyle = '#707070'; c.fillRect(0, 0, s, s);
          for (var i = 0; i < 2200; i++) {
            c.strokeStyle = 'rgba(255,255,255,' + (0.1 + r() * 0.3) + ')'; c.lineWidth = 1.4;
            var x = r() * s, y = r() * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r() * 4 - 2, y - 5 - r() * 6); c.stroke();
          }
        },
        rough: function (c, s) { c.fillStyle = '#f0f0f0'; c.fillRect(0, 0, s, s); }
      });
    },
    /* wood boards with grain */
    wood: function (o) {
      o = o || {};
      return maps({
        key: 'wood' + (o.tint || '') + (o.base || ''), size: 512, seed: 29, strength: 1.6, repeat: o.repeat,
        draw: function (c, s, r) {
          var n = o.boards || 6, bw = s / n;
          for (var b = 0; b < n; b++) {
            c.fillStyle = 'hsl(' + (26 + r() * 8) + ',' + (30 + r() * 14) + '%,' + (40 + r() * 12) + '%)';
            c.fillRect(b * bw, 0, bw, s);
            for (var i = 0; i < 26; i++) {
              c.strokeStyle = 'rgba(40,24,10,' + (0.05 + r() * 0.12) + ')'; c.lineWidth = 1 + r() * 2;
              var x = b * bw + r() * bw; c.beginPath(); c.moveTo(x, 0);
              c.bezierCurveTo(x + 5 - r() * 10, s * 0.3, x + 5 - r() * 10, s * 0.7, x + 3 - r() * 6, s); c.stroke();
            }
            c.fillStyle = 'rgba(20,12,6,.55)'; c.fillRect(b * bw, 0, 2, s);
          }
        },
        height: function (c, s, r) {
          var n = o.boards || 6, bw = s / n;
          c.fillStyle = '#a0a0a0'; c.fillRect(0, 0, s, s);
          for (var b = 0; b < n; b++) {
            for (var i = 0; i < 20; i++) {
              c.strokeStyle = 'rgba(0,0,0,' + (0.06 + r() * 0.14) + ')'; c.lineWidth = 1 + r() * 2;
              var x = b * bw + r() * bw; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 3 - r() * 6, s); c.stroke();
            }
            c.fillStyle = '#202020'; c.fillRect(b * bw, 0, 3, s);
          }
        },
        rough: function (c, s, r) { c.fillStyle = '#c0c0c0'; c.fillRect(0, 0, s, s); for (var i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,' + (r() * 0.3) + ')'; c.fillRect(r() * s, 0, 6, s); } }
      });
    },
    /* clay roof tiles, seen from above */
    tile: function (o) {
      o = o || {};
      return maps({
        key: 'tile' + (o.tint || '') + (o.base || ''), size: 512, seed: 43, strength: 3.6, repeat: o.repeat,
        draw: function (c, s, r) {
          var n = o.n || 8, cw = s / n, ch = s / (o.rows || 8);
          c.fillStyle = '#4a2f24'; c.fillRect(0, 0, s, s);
          for (var y = 0; y < (o.rows || 8); y++) for (var x = 0; x < n; x++) {
            var g = c.createLinearGradient(x * cw, 0, (x + 1) * cw, 0);
            var l = 34 + r() * 14;
            g.addColorStop(0, 'hsl(' + (12 + r() * 12) + ',44%,' + (l - 12) + '%)');
            g.addColorStop(0.5, 'hsl(' + (12 + r() * 12) + ',48%,' + (l + 10) + '%)');
            g.addColorStop(1, 'hsl(' + (12 + r() * 12) + ',44%,' + (l - 12) + '%)');
            c.fillStyle = g; c.fillRect(x * cw + 1, y * ch + 1, cw - 2, ch - 2);
            c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x * cw, (y + 1) * ch - 3, cw, 3);
          }
        },
        height: function (c, s) {
          var n = o.n || 8, cw = s / n, ch = s / (o.rows || 8);
          c.fillStyle = '#404040'; c.fillRect(0, 0, s, s);
          for (var y = 0; y < (o.rows || 8); y++) for (var x = 0; x < n; x++) {
            var g = c.createLinearGradient(x * cw, 0, (x + 1) * cw, 0);
            g.addColorStop(0, '#606060'); g.addColorStop(0.5, '#f0f0f0'); g.addColorStop(1, '#606060');
            c.fillStyle = g; c.fillRect(x * cw + 1, y * ch + 1, cw - 2, ch - 3);
          }
        },
        rough: function (c, s) { c.fillStyle = '#cfcfcf'; c.fillRect(0, 0, s, s); }
      });
    },
    /* zellige: cut-tile star lattice */
    zellige: function (o) {
      o = o || {};
      return maps({
        key: 'zel' + (o.tint || ''), size: 512, seed: 61, strength: 1.4, repeat: o.repeat,
        draw: function (c, s, r) {
          c.fillStyle = o.base || '#2c7a76'; c.fillRect(0, 0, s, s);
          var n = 4, cw = s / n;
          for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
            var cx = x * cw + cw / 2, cy = y * cw + cw / 2;
            c.fillStyle = (x + y) % 2 ? (o.a || '#e9dfc8') : (o.b || '#c98a3a');
            c.beginPath();
            for (var k = 0; k < 16; k++) {
              var a = k / 16 * Math.PI * 2, rr = k % 2 ? cw * 0.24 : cw * 0.46;
              c[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
            }
            c.closePath(); c.fill();
            c.fillStyle = o.base || '#2c7a76'; c.beginPath(); c.arc(cx, cy, cw * 0.11, 0, 7); c.fill();
          }
          c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2;
          for (var i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * cw, 0); c.lineTo(i * cw, s); c.moveTo(0, i * cw); c.lineTo(s, i * cw); c.stroke(); }
        },
        height: function (c, s) {
          var n = 4, cw = s / n;
          c.fillStyle = '#b0b0b0'; c.fillRect(0, 0, s, s);
          c.strokeStyle = '#505050'; c.lineWidth = 3;
          for (var i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * cw, 0); c.lineTo(i * cw, s); c.moveTo(0, i * cw); c.lineTo(s, i * cw); c.stroke(); }
        },
        rough: function (c, s) { c.fillStyle = '#787878'; c.fillRect(0, 0, s, s); }
      });
    },
    /* woven wool: felt, rugs, kilims */
    felt: function (o) {
      o = o || {};
      return maps({
        key: 'felt' + (o.tint || '') + (o.base || ''), size: 256, seed: 17, strength: 1.5, repeat: o.repeat,
        draw: function (c, s, r) {
          c.fillStyle = o.base || '#f1ead9'; c.fillRect(0, 0, s, s);
          for (var i = 0; i < 1800; i++) {
            c.strokeStyle = 'rgba(' + (r() > 0.5 ? '255,255,255' : '90,74,52') + ',' + (0.04 + r() * 0.08) + ')';
            c.lineWidth = 1; var x = r() * s, y = r() * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r() * 7 - 3, y + r() * 7 - 3); c.stroke();
          }
        },
        height: function (c, s, r) {
          c.fillStyle = '#808080'; c.fillRect(0, 0, s, s);
          for (var i = 0; i < 1500; i++) { c.fillStyle = 'rgba(' + (r() > 0.5 ? '255,255,255' : '0,0,0') + ',' + (0.08 + r() * 0.14) + ')'; c.fillRect(r() * s, r() * s, 3, 3); }
        },
        rough: function (c, s) { c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, s, s); }
      });
    },
    /* limestone paving / cobbles for the base board */
    cobble: function (o) {
      o = o || {};
      return maps({
        key: 'cobble' + (o.tint || '') + (o.base || ''), size: 512, seed: 83, strength: 2.4, repeat: o.repeat,
        draw: function (c, s, r) {
          c.fillStyle = o.joint || '#a39a88'; c.fillRect(0, 0, s, s);
          var n = o.n || 6, cw = s / n, ch = s / (o.rows || 6);
          for (var y = 0; y < (o.rows || 6); y++) for (var x = 0; x < n; x++) {
            c.fillStyle = 'hsl(' + (36 + r() * 10) + ',' + (10 + r() * 10) + '%,' + (72 + r() * 14) + '%)';
            var ox = (y % 2) * cw * 0.5, px = x * cw + ox;
            c.fillRect(px + 2, y * ch + 2, cw - 4, ch - 4);
            if (px + cw > s) c.fillRect(px - s + 2, y * ch + 2, cw - 4, ch - 4);
          }
          for (var i = 0; i < 700; i++) { c.fillStyle = 'rgba(' + (r() > 0.5 ? '255,255,255' : '70,60,48') + ',' + (0.03 + r() * 0.05) + ')'; c.fillRect(r() * s, r() * s, 3 + r() * 8, 2 + r() * 3); }
        },
        height: function (c, s, r) {
          var n = o.n || 6, cw = s / n, ch = s / (o.rows || 6);
          c.fillStyle = '#383838'; c.fillRect(0, 0, s, s);
          for (var y = 0; y < (o.rows || 6); y++) for (var x = 0; x < n; x++) {
            var v = 180 + r() * 60 | 0, ox = (y % 2) * cw * 0.5, px = x * cw + ox;
            c.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
            c.fillRect(px + 3, y * ch + 3, cw - 6, ch - 6);
            if (px + cw > s) c.fillRect(px - s + 3, y * ch + 3, cw - 6, ch - 6);
          }
        },
        rough: function (c, s) { c.fillStyle = '#e0e0e0'; c.fillRect(0, 0, s, s); }
      });
    },
    /* kilim / rug */
    rug: function (o) {
      o = o || {};
      return maps({
        key: 'rug' + (o.tint || ''), size: 256, seed: 19, strength: 1.2, repeat: o.repeat,
        draw: function (c, s, r) {
          c.fillStyle = o.base || '#9c3327'; c.fillRect(0, 0, s, s);
          var bands = [[0.08, o.a || '#e2b24a'], [0.16, o.b || '#2f5d63'], [0.3, o.a || '#e2b24a'], [0.5, o.b || '#2f5d63'], [0.7, o.a || '#e2b24a'], [0.84, o.b || '#2f5d63'], [0.92, o.a || '#e2b24a']];
          bands.forEach(function (b) {
            c.fillStyle = b[1]; c.fillRect(0, s * b[0], s, s * 0.035);
            for (var x = 0; x < s; x += 16) { c.beginPath(); c.moveTo(x + 8, s * b[0] - 8); c.lineTo(x + 16, s * b[0]); c.lineTo(x + 8, s * b[0] + 8); c.lineTo(x, s * b[0]); c.closePath(); c.fill(); }
          });
          c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1;
          for (var i = 0; i < s; i += 3) { c.beginPath(); c.moveTo(0, i); c.lineTo(s, i); c.stroke(); }
        },
        height: function (c, s, r) {
          c.fillStyle = '#808080'; c.fillRect(0, 0, s, s);
          for (var i = 0; i < s; i += 3) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, i, s, 1); }
        },
        rough: function (c, s) { c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, s, s); }
      });
    },
    /* water: gentle ripples for the normal map only */
    water: function () {
      return maps({
        key: 'water', size: 256, seed: 5, strength: 2.0,
        draw: function (c, s, r) {
          c.fillStyle = '#3d6f78'; c.fillRect(0, 0, s, s);
          for (var i = 0; i < 60; i++) { c.strokeStyle = 'rgba(255,255,255,' + (0.04 + r() * 0.08) + ')'; c.lineWidth = 2 + r() * 5; var y = r() * s; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(s * .3, y + 14 - r() * 28, s * .7, y + 14 - r() * 28, s, y); c.stroke(); }
        },
        height: function (c, s, r) {
          c.fillStyle = '#808080'; c.fillRect(0, 0, s, s);
          for (var i = 0; i < 90; i++) {
            c.strokeStyle = 'rgba(' + (r() > 0.5 ? '255,255,255' : '0,0,0') + ',' + (0.1 + r() * 0.2) + ')'; c.lineWidth = 3 + r() * 9;
            var y = r() * s; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(s * .3, y + 16 - r() * 32, s * .7, y + 16 - r() * 32, s, y); c.stroke();
          }
        },
        rough: function (c, s) { c.fillStyle = '#181818'; c.fillRect(0, 0, s, s); }
      });
    }
  };

  /* ---------------- per-house builder ---------------- */
  function create() {
    var shellMats = [], allMats = [], reg = {};

    function track(m, isShell) {
      allMats.push(m);
      if (isShell) { shellMats.push(m); m.userData.shell = true; }
      return m;
    }
    /* PBR material. opts: rough, metal, map(s), normalScale, emissive, side, transparent, opacity, shell */
    function mat(color, o) {
      o = o || {};
      var p = {
        color: color == null ? 0xffffff : color,
        roughness: o.rough == null ? 0.85 : o.rough,
        metalness: o.metal || 0,
        side: o.side || T.FrontSide,
        transparent: !!o.transparent, opacity: o.opacity == null ? 1 : o.opacity
      };
      var mm = o.maps || null;
      if (mm) { p.map = mm.map; p.normalMap = mm.normalMap; p.roughnessMap = mm.roughnessMap; }
      if (o.map) p.map = o.map;
      if (o.normalMap) p.normalMap = o.normalMap;
      if (o.emissive != null) { p.emissive = new T.Color(o.emissive); p.emissiveIntensity = o.emissiveIntensity == null ? 1 : o.emissiveIntensity; }
      if (o.normalScale) p.normalScale = new T.Vector2(o.normalScale, o.normalScale);
      if (o.envI != null) p.envMapIntensity = o.envI;
      var m = new T.MeshStandardMaterial(p);
      m.userData.baseEnv = m.envMapIntensity;
      return track(m, !!o.shell);
    }
    function shellMat(color, o) { o = o || {}; o.shell = true; return mat(color, o); }
    /* glass that can be lit from inside */
    function glassMat(color, o) {
      o = o || {};
      var m = mat(color == null ? 0x2c3a44 : color, { rough: 0.12, metal: 0.0, envI: 1.6, shell: o.shell, side: o.side });
      m.userData.glass = true;
      return m;
    }

    function finish(parent, m, o) {
      o = o || {};
      if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
      m.castShadow = o.cast !== false;
      m.receiveShadow = o.receive !== false;
      m.userData.home = m.position.clone();
      if (parent) parent.add(m);
      return m;
    }
    function mesh(parent, geo, material, x, y, z, o) {
      o = o || {};
      var m = new T.Mesh(geo, material);
      m.position.set(x || 0, y || 0, z || 0);
      return finish(parent, m, o);
    }
    function box(p, w, h, d, color, x, y, z, o) {
      o = o || {};
      return mesh(p, new T.BoxGeometry(w, h, d), o.mat || mat(color, o), x, y + h / 2, z, o);
    }
    function rbox(p, w, h, d, color, x, y, z, o) {
      o = o || {};
      return mesh(p, rboxGeo(w, h, d, o.r == null ? 0.06 : o.r, o.bevel == null ? 0.025 : o.bevel), o.mat || mat(color, o), x, y, z, o);
    }
    function cyl(p, rt, rb, h, seg, color, x, y, z, o) {
      o = o || {};
      var m = mesh(p, new T.CylinderGeometry(rt, rb, h, seg || 16, 1, !!o.openEnded, o.thetaStart || 0, o.thetaLength != null ? o.thetaLength : Math.PI * 2),
        o.mat || mat(color, o), x, y + h / 2, z, o);
      return m;
    }
    function cone(p, r, h, seg, color, x, y, z, o) {
      o = o || {};
      return mesh(p, new T.ConeGeometry(r, h, seg || 16), o.mat || mat(color, o), x, y + h / 2, z, o);
    }
    function sphere(p, r, color, x, y, z, o) {
      o = o || {};
      var m = mesh(p, new T.SphereGeometry(r, o.seg || 18, o.rings || 12), o.mat || mat(color, o), x, y, z, o);
      if (o.sx || o.sy || o.sz) m.scale.set(o.sx || 1, o.sy || 1, o.sz || 1);
      return m;
    }
    function blob(p, r, color, x, y, z, o) {       /* lumpy organic ball for foliage / rocks */
      o = o || {};
      var g = new T.IcosahedronGeometry(r, o.detail == null ? 1 : o.detail), pos = g.attributes.position, rr = rnd(o.seed || 3);
      var seen = {};
      for (var i = 0; i < pos.count; i++) {
        var k = pos.getX(i).toFixed(3) + ',' + pos.getY(i).toFixed(3) + ',' + pos.getZ(i).toFixed(3);
        if (seen[k] == null) seen[k] = 1 + (rr() - 0.5) * (o.jitter == null ? 0.22 : o.jitter);
        var s = seen[k];
        pos.setXYZ(i, pos.getX(i) * s, pos.getY(i) * s, pos.getZ(i) * s);
      }
      g.computeVertexNormals();
      var m = mesh(p, g, o.mat || mat(color, o), x, y, z, o);
      if (o.sx || o.sy || o.sz) m.scale.set(o.sx || 1, o.sy || 1, o.sz || 1);
      return m;
    }
    function plane(p, w, d, color, x, y, z, o) {
      o = o || {};
      var m = mesh(p, new T.PlaneGeometry(w, d), o.mat || mat(color, o), x, y, z, o);
      m.rotation.x = -Math.PI / 2; if (o.rz) m.rotation.z = o.rz;
      m.castShadow = false;
      return m;
    }
    function disc(p, r, color, x, y, z, o) {
      o = o || {};
      var m = mesh(p, new T.CircleGeometry(r, o.seg || 48), o.mat || mat(color, o), x, y, z, o);
      m.rotation.x = -Math.PI / 2; m.castShadow = false;
      return m;
    }
    function gable(p, w, h, d, color, x, y, z, o) {
      o = o || {};
      var s = new T.Shape();
      s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
      var g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
      g.translate(0, 0, -d / 2);
      return mesh(p, g, o.mat || mat(color, o), x, y, z, o);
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
      var g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 });
      g.translate(0, 0, -d / 2);
      return mesh(p, g, o.mat || mat(color, o), x, y, z, o);
    }
    /* revolve a profile: pts = [[r,y],...] */
    function lathe(p, pts, seg, color, x, y, z, o) {
      o = o || {};
      var v = pts.map(function (q) { return new T.Vector2(q[0], q[1]); });
      return mesh(p, new T.LatheGeometry(v, seg || 32), o.mat || mat(color, o), x, y, z, o);
    }
    function group(p, x, y, z) {
      var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0);
      g.userData.home = g.position.clone();
      if (p) p.add(g);
      return g;
    }
    function anchor(parent, x, y, z) { var g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; }

    /* instanced copies: items = [{p:[x,y,z], r:[rx,ry,rz], s:[sx,sy,sz] | number, c:hex}] */
    function inst(p, geo, material, items, o) {
      o = o || {};
      var im = new T.InstancedMesh(geo, material, items.length), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), col = new T.Color();
      items.forEach(function (it, i) {
        var r = it.r || [0, 0, 0], s = it.s == null ? [1, 1, 1] : (typeof it.s === 'number' ? [it.s, it.s, it.s] : it.s);
        e.set(r[0], r[1], r[2], 'YXZ'); q.setFromEuler(e);
        m4.compose(new T.Vector3(it.p[0], it.p[1], it.p[2]), q, new T.Vector3(s[0], s[1], s[2]));
        im.setMatrixAt(i, m4);
        if (it.c != null) im.setColorAt(i, col.setHex(it.c));
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = o.cast !== false; im.receiveShadow = o.receive !== false;
      im.userData.home = im.position.clone();
      if (p) p.add(im);
      return im;
    }

    /* soft contact shadow under a mass (the real shadows come from the sun) */
    function contact(p, w, d, x, z, o) {
      o = o || {};
      var t = canvasTex(128, 128, function (c) {
        var gr = c.createRadialGradient(64, 64, 6, 64, 64, 62);
        gr.addColorStop(0, 'rgba(30,24,18,' + (o.a || 0.34) + ')'); gr.addColorStop(0.6, 'rgba(30,24,18,' + (o.a || 0.34) * 0.45 + ')'); gr.addColorStop(1, 'rgba(30,24,18,0)');
        c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
      });
      var m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(x || 0, o.y || 0.02, z || 0); m.renderOrder = 1;
      p.add(m); return m;
    }

    /* ---------------- props ---------------- */
    function smoke(p, x, y, z, scale, o) {
      o = o || {};
      var grp = group(p, x, y, z), puffs = [], n = o.n || 9;
      var tex = canvasTex(96, 96, function (c) {
        var gr = c.createRadialGradient(48, 48, 3, 48, 48, 46);
        gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.45, 'rgba(245,242,236,0.5)'); gr.addColorStop(1, 'rgba(245,242,236,0)');
        c.fillStyle = gr; c.fillRect(0, 0, 96, 96);
      });
      for (var i = 0; i < n; i++) {
        var sm = new T.SpriteMaterial({ map: tex, transparent: true, opacity: 0.5, depthWrite: false, color: o.color || 0xf4f1ea });
        var sp = new T.Sprite(sm); sp.userData.ph = i / n; sp.userData.sp = 0.8 + Math.random() * 0.5; grp.add(sp); puffs.push(sp);
      }
      return {
        group: grp,
        update: function (dt) {
          if (!grp.visible) return;
          for (var i = 0; i < puffs.length; i++) {
            var s = puffs[i]; s.userData.ph += dt * 0.17 * s.userData.sp;
            if (s.userData.ph > 1) s.userData.ph -= 1;
            var ph = s.userData.ph;
            s.position.set(Math.sin(ph * 5 + i * 1.7) * 0.22 * scale + ph * ph * 0.5 * scale * (o.drift == null ? 1 : o.drift), ph * 2.3 * scale, Math.cos(ph * 4 + i) * 0.14 * scale);
            var sc = (0.3 + ph * 1.25) * scale; s.scale.set(sc, sc, 1);
            s.material.opacity = 0.5 * Math.sin(Math.PI * Math.min(1, ph * 1.1)) * (1 - ph * 0.35);
          }
        }
      };
    }
    /* white maquette scale figure — the architect's model person */
    function figure(p, x, z, o) {
      o = o || {};
      var s = o.s || 1, g = group(p, x, 0, z); g.rotation.y = o.ry || 0; g.scale.setScalar(s);
      var col = o.color == null ? 0xf4f0e6 : o.color, m = mat(col, { rough: 0.7 });
      var body = mesh(g, new T.CylinderGeometry(0.085, 0.13, 0.62, 10), m, 0, 0.31, 0);
      sphere(g, 0.085, col, 0, 0.68, 0, { mat: m, seg: 12, rings: 8 });
      if (o.arms) { box(g, 0.05, 0.4, 0.05, col, -0.13, 0.25, 0, { mat: m, rz: 0.18 }); box(g, 0.05, 0.4, 0.05, col, 0.13, 0.25, 0, { mat: m, rz: -0.18 }); }
      if (o.child) { g.scale.setScalar(s * 0.62); }
      return g;
    }
    function tree(p, x, z, o) {
      o = o || {};
      var g = group(p, x, 0, z), h = o.h || 2.4, r = o.r || 0.9, seed = o.seed || 5;
      cyl(g, o.trunkR || 0.1, (o.trunkR || 0.1) * 1.5, h * 0.55, 8, o.trunk || 0x5b4128, 0, 0, 0, { rz: o.lean || 0.05 });
      var leaf = o.leaf || 0x5f8047, n = o.n || 7, rr = rnd(seed), c1 = new T.Color(leaf), c2 = new T.Color(o.leaf2 || leaf);
      for (var i = 0; i < n; i++) {
        var a = i / n * Math.PI * 2 + rr() * 0.9, d = r * (0.18 + rr() * 0.62), y = h * 0.55 + r * 0.5 + (rr() - 0.35) * r * 0.75;
        var col = c1.clone().lerp(c2, rr());
        blob(g, r * (0.34 + rr() * 0.26), 0, Math.cos(a) * d, y, Math.sin(a) * d, { mat: mat(col.getHex(), { rough: 0.92 }), sy: 0.8, seed: seed + i, jitter: 0.3, detail: 2 });
      }
      if (o.fruit) {
        for (var k = 0; k < (o.fruitN || 7); k++) {
          var fa = rr() * 6.28, fd = r * (0.5 + rr() * 0.5), fy = h * 0.55 + r * 0.5 + (rr() - 0.5) * r * 0.9;
          sphere(g, 0.09, o.fruit, Math.cos(fa) * fd, fy, Math.sin(fa) * fd, { mat: o.fruitMat || null, seg: 8, rings: 6 });
        }
      }
      return g;
    }
    /* instanced grass tufts over a rectangular patch */
    function tufts(p, items, o) {
      o = o || {};
      var geo = new T.ConeGeometry(0.05, 0.26, 4); geo.translate(0, 0.13, 0);
      return inst(p, geo, mat(o.color || 0x5f8140, { rough: 0.9 }), items, { cast: false });
    }
    function birds(p, o) {
      o = o || {};
      var g = group(p, 0, 0, 0), list = [], n = o.n || 5, s = o.s || 1, m = mat(o.color || 0x6a6256, { rough: 0.6, side: T.DoubleSide });
      for (var i = 0; i < n; i++) {
        var b = group(g, 0, 0, 0), wl = new T.Mesh(new T.PlaneGeometry(0.34 * s, 0.1 * s), m), wr = wl.clone();
        wl.geometry.translate(-0.17 * s, 0, 0); wr.geometry.translate(0.17 * s, 0, 0);
        wl.rotation.x = Math.PI / 2; wr.rotation.x = Math.PI / 2;
        b.add(wl); b.add(wr);
        b.userData = { a: i / n * Math.PI * 2, r: (o.r || 6) * (0.75 + Math.random() * 0.5), y: (o.y || 5) + Math.random() * 1.4, sp: (0.16 + Math.random() * 0.1) * (o.dir || 1), wl: wl, wr: wr, ph: Math.random() * 6 };
        list.push(b);
      }
      g.visible = o.visible !== false;
      g.userData.update = function (t) {
        for (var i = 0; i < list.length; i++) {
          var b = list[i], u = b.userData;
          u.a += 0.0001;
          var ang = t * u.sp + u.a;
          b.position.set(Math.cos(ang) * u.r, u.y + Math.sin(t * 0.7 + u.ph) * 0.4, Math.sin(ang) * u.r);
          b.rotation.y = -ang + Math.PI / 2;
          var f = Math.sin(t * 7 + u.ph) * 0.5;
          u.wl.rotation.z = -f; u.wr.rotation.z = f;
        }
      };
      return g;
    }
    /* scrolling water surface */
    function water(p, w, d, x, y, z, o) {
      o = o || {};
      var mm = TX.water(), m = mat(o.color || 0x3d6f78, { maps: mm, rough: 0.08, metal: 0.05, envI: 1.4, transparent: true, opacity: o.opacity || 0.9, normalScale: 0.6 });
      setRepeat(m, o.rx || 2, o.ry || 2);
      var pl = plane(p, w, d, 0, x, y, z, { mat: m });
      pl.receiveShadow = true;
      pl.userData.update = function (t) { mm.normalMap.offset.set(t * 0.012, t * 0.02); mm.map.offset.set(t * 0.006, t * 0.01); };
      return pl;
    }

    /* warm point light for lamps, lanterns and hearths */
    function lamp(p, x, y, z, o) {
      o = o || {};
      var l = new T.PointLight(o.color || 0xffb866, 0, o.dist || 7, o.decay || 1.6);
      l.position.set(x, y, z);
      l.userData.on = o.intensity == null ? 2.2 : o.intensity;
      l.userData.flicker = o.flicker || 0;
      if (p) p.add(l);
      return l;
    }

    function regMat(key, m) { reg[key] = m; return m; }
    function get(key) { return reg[key]; }

    var H = {
      THREE: T, TX: TX, maps: maps, setRepeat: setRepeat, canvasTex: canvasTex, rnd: rnd,
      mat: mat, shellMat: shellMat, glassMat: glassMat, mesh: mesh,
      box: box, rbox: rbox, cyl: cyl, cone: cone, sphere: sphere, blob: blob, plane: plane, disc: disc,
      gable: gable, archWall: archWall, lathe: lathe, group: group, anchor: anchor,
      inst: inst, merge: mergeGeos, tf: tf, rboxGeo: rboxGeo, contact: contact,
      smoke: smoke, figure: figure, tree: tree, tufts: tufts, birds: birds, water: water, lamp: lamp,
      regMat: regMat, get: get,
      shellMats: shellMats, allMats: allMats
    };
    return H;
  }

  return { create: create, TX: TX, maps: maps, setRepeat: setRepeat, canvasTex: canvasTex, normalFromHeight: normalFromHeight, rboxGeo: rboxGeo, mergeGeos: mergeGeos, tf: tf, rnd: rnd };
})();

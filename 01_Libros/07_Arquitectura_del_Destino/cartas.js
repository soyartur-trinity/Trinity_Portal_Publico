/* Cartas del oráculo · Arquitectura del Destino
   Cada eje es una familia geométrica (la del oráculo); cada carta, una variación única sembrada
   por su aforismo. Devuelve SVG (viewBox 700 × 1200, proporción 7:12), en negro y dorado.
   Cartas.cara({n, s, t}) da la cara (número, eje, aforismo); Cartas.dorso(), el dorso. */
(function (global) {
  'use strict';
  var W = 700, H = 1200, CX = 350, CY = 560;
  var ORO = '#c9a96e', ORO_B = '#e8d4a8', ORO_D = '#9a7a45', FONDO = '#07070d';

  function semilla(texto) {
    var h = 2166136261;
    for (var i = 0; i < texto.length; i++) { h ^= texto.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function azar(s) {
    return function () {
      s |= 0; s = s + 0x6D2B79F5 | 0;
      var t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function f(n) { return Math.round(n * 10) / 10; }
  function camino(puntos) {
    return puntos.map(function (p, i) { return (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); }).join('');
  }
  function circulo(x, y, r, op, an, extra) {
    return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="none" stroke="' + ORO +
      '" stroke-opacity="' + op + '" stroke-width="' + (an || 0.8) + '"' + (extra || '') + '/>';
  }
  function trazo(d, op, an, color, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + (color || ORO) + '" stroke-opacity="' + op +
      '" stroke-width="' + (an || 0.8) + '" stroke-linecap="round"' + (extra || '') + '/>';
  }
  function punto(x, y, r, op, color) {
    return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + (color || ORO) + '" fill-opacity="' + op + '"/>';
  }

  // Fondo común: resplandor, anillos tenues y polvo de estrellas.
  function fondo(r, id) {
    var s = '<defs><radialGradient id="res' + id + '" cx="50%" cy="46%" r="62%">' +
      '<stop offset="0" stop-color="#322650" stop-opacity=".42"/><stop offset=".55" stop-color="#120e1e" stop-opacity=".25"/>' +
      '<stop offset="1" stop-color="' + FONDO + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="' + FONDO + '"/>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#res' + id + ')"/>';
    for (var i = 0; i < 7; i++) s += circulo(CX, CY, 70 + i * 40 + r() * 8, (0.025 + r() * 0.03).toFixed(3), 0.5);
    for (var k = 0; k < 70; k++) {
      var x = 50 + r() * (W - 100), y = 60 + r() * (H - 120);
      s += punto(x, y, 0.5 + r() * 1.3, (0.08 + r() * 0.35).toFixed(2), r() < 0.2 ? ORO_B : ORO);
    }
    return s;
  }
  function marco() {
    var s = '<rect x="26" y="26" width="' + (W - 52) + '" height="' + (H - 52) + '" fill="none" stroke="' + ORO_D + '" stroke-opacity=".7" stroke-width="1.2"/>' +
      '<rect x="40" y="40" width="' + (W - 80) + '" height="' + (H - 80) + '" fill="none" stroke="' + ORO_D + '" stroke-opacity=".3" stroke-width=".6"/>';
    [[40, 40], [W - 40, 40], [40, H - 40], [W - 40, H - 40]].forEach(function (p) {
      s += '<path d="M' + p[0] + ' ' + (p[1] - 7) + 'L' + (p[0] + 7) + ' ' + p[1] + 'L' + p[0] + ' ' + (p[1] + 7) + 'L' + (p[0] - 7) + ' ' + p[1] + 'Z" fill="' + FONDO + '" stroke="' + ORO + '" stroke-opacity=".8" stroke-width=".8"/>';
    });
    return s;
  }

  // ── Familias ─────────────────────────────────────
  var FAMILIAS = {};

  // El viaje: espiral áurea en brazos, con ecos y estaciones.
  FAMILIAS.spiral = function (r) {
    var s = '', phi = 1.618, brazos = 2 + (r() < 0.4 ? 1 : 0), giro = r() * Math.PI * 2, sc = 3.2 + r() * 0.8;
    for (var b = 0; b < brazos; b++) {
      for (var e = 0; e < 5; e++) {
        var fase = (e - 2) * (0.05 + r() * 0.03), pts = [];
        for (var i = 0; i <= 520; i++) {
          var a = i / 33, rr = sc * Math.pow(phi, a / (Math.PI / 2));
          if (rr > 285) break;
          var an = a + giro + b * (Math.PI * 2 / brazos) + fase;
          pts.push([CX + Math.cos(an) * rr, CY + Math.sin(an) * rr]);
        }
        s += trazo(camino(pts), e === 2 ? 0.8 : (0.14 + 0.06 * (2 - Math.abs(e - 2))).toFixed(2), e === 2 ? 1.8 : 0.8);
        if (e === 2) {
          for (var k = 22; k < pts.length; k += 55 + Math.floor(r() * 15)) {
            s += punto(pts[k][0], pts[k][1], 2.2 + r() * 1.6, 0.85, ORO_B);
          }
        }
      }
    }
    s += circulo(CX, CY, 4, 0.9, 1) + circulo(CX, CY, 16 + r() * 6, 0.35, 0.6);
    return s;
  };

  // El encuentro: vesica piscis; lo que solo existe en el entre, rayado.
  FAMILIAS.vesica = function (r, id) {
    var s = '', R = 150 + r() * 25, d = R * (0.85 + r() * 0.3), inc = (r() - 0.5) * 0.5;
    var ax = CX - Math.cos(inc) * d / 2, ay = CY - Math.sin(inc) * d / 2;
    var bx = CX + Math.cos(inc) * d / 2, by = CY + Math.sin(inc) * d / 2;
    var paso = 6 + r() * 3, ang = (r() * 180) | 0, lineas = '';
    for (var x = -400; x <= 400; x += paso) lineas += 'M' + f(CX + x) + ' ' + (CY - 400) + 'L' + f(CX + x) + ' ' + (CY + 400);
    s += '<defs><clipPath id="va' + id + '"><circle cx="' + f(ax) + '" cy="' + f(ay) + '" r="' + f(R) + '"/></clipPath>' +
      '<clipPath id="vb' + id + '"><circle cx="' + f(bx) + '" cy="' + f(by) + '" r="' + f(R) + '"/></clipPath></defs>';
    s += '<g clip-path="url(#va' + id + ')"><g clip-path="url(#vb' + id + ')">' +
      '<path d="' + lineas + '" stroke="' + ORO + '" stroke-opacity=".38" stroke-width=".9" transform="rotate(' + ang + ' ' + CX + ' ' + CY + ')"/></g></g>';
    for (var e = 0; e < 4; e++) {
      var op = e ? (0.22 - e * 0.05).toFixed(2) : 0.75;
      s += circulo(ax, ay, R + e * 14, op, e ? 0.8 : 1.8) + circulo(bx, by, R + e * 14, op, e ? 0.8 : 1.8);
    }
    // Puntos de cruce y centros.
    var h = Math.sqrt(Math.max(R * R - d * d / 4, 0)), nx = -Math.sin(inc), ny = Math.cos(inc);
    s += punto(CX + nx * h, CY + ny * h, 3.2, 0.9, ORO_B) + punto(CX - nx * h, CY - ny * h, 3.2, 0.9, ORO_B);
    s += punto(ax, ay, 2, 0.6) + punto(bx, by, 2, 0.6);
    s += circulo(CX, CY, R * 1.75 + r() * 20, 0.12, 0.6);
    return s;
  };

  // El umbral irreversible: una línea que no tiene vuelta; arriba lo que es, abajo su reflejo.
  FAMILIAS.threshold = function (r, id) {
    var s = '', y0 = CY + 40 + r() * 50, R = 130 + r() * 40, cy = y0 - R * (0.25 + r() * 0.35), cx = CX + (r() - 0.5) * 60;
    s += '<defs><linearGradient id="lg' + id + '" gradientUnits="userSpaceOnUse" x1="70" x2="630" y1="0" y2="0"><stop offset="0" stop-color="' + ORO + '" stop-opacity="0"/>' +
      '<stop offset=".5" stop-color="' + ORO_B + '" stop-opacity="1"/><stop offset="1" stop-color="' + ORO + '" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="ar' + id + '"><rect x="0" y="0" width="' + W + '" height="' + f(y0) + '"/></clipPath>' +
      '<clipPath id="ab' + id + '"><rect x="0" y="' + f(y0) + '" width="' + W + '" height="' + H + '"/></clipPath></defs>';
    // Arriba: el círculo entero y sus ecos.
    s += '<g clip-path="url(#ar' + id + ')">';
    if (r() < 0.45) s += circulo(cx, cy, R * (0.5 + r() * 0.2), 0.45, 1);
    for (var e = 0; e < 4; e++) s += circulo(cx, cy, R + e * 13, e ? (0.22 - e * 0.045).toFixed(2) : 0.8, e ? 0.8 : 1.8);
    s += '</g>';
    // Abajo: el reflejo, punteado y tenue.
    var ry = 2 * y0 - cy;
    s += '<g clip-path="url(#ab' + id + ')">';
    for (var e2 = 0; e2 < 3; e2++) s += circulo(cx, ry, R + e2 * 13, (0.34 - e2 * 0.09).toFixed(2), 0.9, ' stroke-dasharray="3 6"');
    for (var w = 1; w < 6; w++) s += trazo('M' + f(cx - 200 + w * 22) + ' ' + f(y0 + w * 18) + 'H' + f(cx + 200 - w * 22), (0.16 - w * 0.022).toFixed(2), 0.7);
    s += '</g>';
    // La puerta: dos verticales que suben desde la línea.
    var ancho = 46 + r() * 30, alto = 210 + r() * 120;
    s += trazo('M' + f(cx - ancho) + ' ' + f(y0) + 'V' + f(y0 - alto) + 'M' + f(cx + ancho) + ' ' + f(y0) + 'V' + f(y0 - alto), 0.34, 0.8);
    // La línea, con marcas.
    s += '<path d="M70 ' + f(y0) + 'H' + (W - 70) + '" stroke="url(#lg' + id + ')" stroke-width="2.2"/>';
    for (var t = 0; t < 13; t++) {
      var tx = 110 + t * ((W - 220) / 12);
      s += trazo('M' + f(tx) + ' ' + f(y0 - 4) + 'V' + f(y0 + 4), (0.25 + r() * 0.2).toFixed(2), 0.6);
    }
    s += punto(cx, y0, 3.5, 0.95, ORO_B);
    return s;
  };


  // Acentos: puntos luminosos sobre una figura.
  function estrellas(pts, r, n) {
    var s = '';
    for (var k = 0; k < n; k++) {
      var p = pts[Math.floor(r() * pts.length)];
      s += punto(p[0], p[1], 2.2 + r() * 1.8, 0.9, ORO_B);
    }
    return s;
  }
  function elipse(cx, cy, rx, ry, rot, n) {
    var pts = [];
    for (var k = 0; k <= (n || 120); k++) {
      var t = k / (n || 120) * Math.PI * 2, x = Math.cos(t) * rx, y = Math.sin(t) * ry;
      pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
    }
    return pts;
  }

  // El dolor: elipses concéntricas que laten; una de ellas se abre.
  FAMILIAS.pulse = function (r) {
    var s = '', n = 5 + Math.floor(r() * 5), rot = (r() - 0.5) * 1.2, exc = 0.4 + r() * 0.35;
    var abre = 1 + Math.floor(r() * (n - 1)), paso = 220 / n;
    for (var i = 0; i < n; i++) {
      var rx = 60 + i * paso, ry = rx * (exc + i * 0.02), pts = elipse(CX, CY, rx, ry, rot);
      var op = i === abre ? 0.9 : Math.max(0.75 - i * 0.07, 0.25), an = i === abre ? 1.8 : 1;
      if (i === abre) {
        var a0 = Math.floor(r() * 120), hueco = 10 + Math.floor(r() * 18), arco = [];
        for (var k = 0; k <= 120 - hueco; k++) arco.push(pts[(a0 + hueco + k) % 120]);
        s += trazo(camino(arco), op.toFixed(2), an);
        s += punto(arco[0][0], arco[0][1], 3.4, 0.95, ORO_B) + punto(arco[arco.length - 1][0], arco[arco.length - 1][1], 3.4, 0.95, ORO_B);
      } else {
        s += trazo(camino(pts) + 'Z', op.toFixed(2), an);
        if (r() < 0.35) s += estrellas(pts, r, 1);
      }
    }
    s += punto(CX, CY, 4.5, 1, ORO_B) + circulo(CX, CY, 14, 0.4, 0.8);
    return s;
  };

  // El observador: el ojo dentro del ojo, con su corona de marcas.
  FAMILIAS.eye = function (r) {
    var s = '', ew = 230 + r() * 50, eh = ew * (0.3 + r() * 0.18), capas = 2 + Math.floor(r() * 3);
    for (var c = 0; c < capas; c++) {
      var k = 1 - c * 0.24, w = ew * k, h = eh * k;
      var d = 'M' + f(CX - w) + ' ' + CY + 'C' + f(CX - w * 0.5) + ' ' + f(CY - h * 1.3) + ' ' + f(CX + w * 0.5) + ' ' + f(CY - h * 1.3) + ' ' + f(CX + w) + ' ' + CY +
        'C' + f(CX + w * 0.5) + ' ' + f(CY + h * 1.3) + ' ' + f(CX - w * 0.5) + ' ' + f(CY + h * 1.3) + ' ' + f(CX - w) + ' ' + CY;
      s += trazo(d, c ? (0.5 - c * 0.1).toFixed(2) : 0.85, c ? 1 : 1.8);
    }
    s += punto(CX - ew, CY, 3.2, 0.9, ORO_B) + punto(CX + ew, CY, 3.2, 0.9, ORO_B);
    var ir = eh * (0.55 + r() * 0.2), marcas = [12, 18, 24, 36][Math.floor(r() * 4)], anillos = 1 + Math.floor(r() * 3);
    for (var a = 0; a < anillos; a++) s += circulo(CX, CY, ir * (1 - a * 0.3), (0.8 - a * 0.15).toFixed(2), a ? 1 : 1.5);
    for (var i = 0; i < marcas; i++) {
      var an = i / marcas * Math.PI * 2, r1 = ir + 7, r2 = ir + 16 + (i % 3 === 0 ? 10 : 0);
      s += trazo('M' + f(CX + Math.cos(an) * r1) + ' ' + f(CY + Math.sin(an) * r1) + 'L' + f(CX + Math.cos(an) * r2) + ' ' + f(CY + Math.sin(an) * r2), 0.5, 0.9);
    }
    var rayos = Math.floor(r() * 9);
    for (var q = 0; q < rayos; q++) {
      var t = 0.2 + 0.6 * (q + 0.5) / rayos, x = CX - ew + 2 * ew * t, y = CY - eh * 1.3 * 0.75 * Math.sin(Math.PI * t);
      s += trazo('M' + f(x) + ' ' + f(y - 6) + 'L' + f(CX + (x - CX) * 1.12) + ' ' + f(y - 30 - Math.sin(Math.PI * t) * 20), 0.35, 0.8);
    }
    s += punto(CX, CY, 5.5, 1, ORO_B);
    if (r() < 0.5) s += trazo('M' + CX + ' ' + f(CY - eh * 2.6) + 'V' + f(CY - eh * 1.6) + 'M' + CX + ' ' + f(CY + eh * 1.6) + 'V' + f(CY + eh * 2.6), 0.4, 0.9);
    return s;
  };

  // El parlamento interior: voces de distinto ritmo que se entretejen.
  FAMILIAS.knot = function (r) {
    var s = '', voces = 3 + Math.floor(r() * 2), base = 150 + r() * 30, usados = {}, todos = [];
    for (var v = 0; v < voces; v++) {
      var k; do { k = 2 + Math.floor(r() * 6); } while (usados[k]); usados[k] = 1;
      var amp = 26 + r() * 40, fase = r() * Math.PI * 2, giro = r() * Math.PI, pts = [];
      for (var i = 0; i <= 360; i++) {
        var a = i / 360 * Math.PI * 2, rr = base + amp * Math.sin(k * a + fase) - v * 8;
        pts.push([CX + Math.cos(a + giro) * rr, CY + Math.sin(a + giro) * rr]);
      }
      todos = todos.concat(pts);
      s += trazo(camino(pts) + 'Z', v === 0 ? 0.85 : (0.55 - v * 0.08).toFixed(2), v === 0 ? 1.7 : 1);
    }
    s += estrellas(todos, r, 4 + Math.floor(r() * 4));
    s += circulo(CX, CY, base * 0.38, 0.35, 0.8) + punto(CX, CY, 3.5, 0.9, ORO_B);
    return s;
  };

  // La mirada que transforma: una lente que junta los rayos en un foco.
  FAMILIAS.lens = function (r) {
    var s = '', rot = (r() - 0.5) * 0.8, lw = 55 + r() * 30, lh = 180 + r() * 60, foco = 170 + r() * 60, rayos = 7 + Math.floor(r() * 7);
    var c = Math.cos(rot), sn = Math.sin(rot);
    function P(x, y) { return [CX - 40 + x * c - y * sn, CY + x * sn + y * c]; }
    var lente = [];
    for (var i = 0; i <= 80; i++) { var t = i / 80 * Math.PI * 2; lente.push(P(Math.cos(t) * lw, Math.sin(t) * lh)); }
    s += trazo(camino(lente) + 'Z', 0.85, 1.8);
    for (var e = 1; e < 3; e++) {
      var eco = [];
      for (var j = 0; j <= 80; j++) { var t2 = j / 80 * Math.PI * 2; eco.push(P(Math.cos(t2) * (lw + e * 13), Math.sin(t2) * (lh + e * 13))); }
      s += trazo(camino(eco) + 'Z', (0.32 - e * 0.09).toFixed(2), 0.8);
    }
    for (var k = 0; k < rayos; k++) {
      var y = -lh * 0.85 + k * (lh * 1.7 / (rayos - 1));
      var a = P(-230, y), b = P(0, y), fz = P(foco, 0), mas = P(foco + 80, -y * 0.3);
      s += trazo('M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]) + 'L' + f(fz[0]) + ' ' + f(fz[1]) + 'L' + f(mas[0]) + ' ' + f(mas[1]), (0.3 + r() * 0.2).toFixed(2), 0.8);
      s += punto(b[0], b[1], 1.8, 0.7, ORO_B);
    }
    var F = P(foco, 0);
    for (var q = 0; q < 8; q++) {
      var an = q / 8 * Math.PI * 2;
      s += trazo('M' + f(F[0] + Math.cos(an) * 10) + ' ' + f(F[1] + Math.sin(an) * 10) + 'L' + f(F[0] + Math.cos(an) * (q % 2 ? 18 : 26)) + ' ' + f(F[1] + Math.sin(an) * (q % 2 ? 18 : 26)), 0.6, 0.9);
    }
    s += punto(F[0], F[1], 5, 1, ORO_B);
    return s;
  };

  // El vacío fértil: anillos que respiran alrededor de un centro vacío.
  FAMILIAS.breath = function (r) {
    var s = '', n = 6 + Math.floor(r() * 6), r0 = 70 + r() * 70, paso = 14 + r() * 10, dx = 0, dy = 0, deriva = r() * Math.PI * 2;
    for (var i = 0; i < n; i++) {
      var rr = r0 + i * paso * (1 + i * 0.1);
      if (rr > 290) break;
      dx += Math.cos(deriva) * r() * 9; dy += Math.sin(deriva) * r() * 9;
      s += circulo(CX + dx, CY + dy, rr, Math.max(0.8 - i * 0.07, 0.22).toFixed(2), i ? 1 : 1.8, i && r() < 0.3 ? ' stroke-dasharray="' + f(2 + r() * 6) + ' ' + f(4 + r() * 8) + '"' : '');
      if (r() < 0.45) { var a = r() * Math.PI * 2; s += punto(CX + dx + Math.cos(a) * rr, CY + dy + Math.sin(a) * rr, 2.8, 0.9, ORO_B); }
    }
    s += circulo(CX, CY, r0 * 0.4, 0.3, 0.7, ' stroke-dasharray="2 8"');
    return s;
  };

  // El tiempo como profundidad: la esfera de un reloj que se hunde en espiral.
  FAMILIAS.timeless = function (r) {
    var s = '', R = 180 + r() * 60, marcas = [12, 24, 60][Math.floor(r() * 3)], vueltas = 3 + Math.floor(r() * 5),
        g0 = r() * Math.PI * 2, sentido = r() < 0.5 ? 1 : -1;
    s += circulo(CX, CY, R, 0.85, 1.8) + circulo(CX, CY, R + 16, 0.3, 0.8);
    for (var i = 0; i < marcas; i++) {
      var a = i / marcas * Math.PI * 2, largo = (i % (marcas / 12) === 0) ? 20 : 8;
      s += trazo('M' + f(CX + Math.cos(a) * (R - largo)) + ' ' + f(CY + Math.sin(a) * (R - largo)) + 'L' + f(CX + Math.cos(a) * R) + ' ' + f(CY + Math.sin(a) * R), largo > 10 ? 0.75 : 0.4, largo > 10 ? 1.2 : 0.8);
    }
    var pts = [];
    for (var k = 0; k <= 500; k++) {
      var t = k / 500, ang = g0 + sentido * t * vueltas * Math.PI * 2, rr = (R - 34) * Math.pow(1 - t, 1.15);
      pts.push([CX + Math.cos(ang) * rr, CY + Math.sin(ang) * rr]);
    }
    s += trazo(camino(pts), 0.6, 1.1) + punto(pts[0][0], pts[0][1], 3.4, 0.95, ORO_B);
    var h1 = r() * Math.PI * 2;
    s += trazo('M' + CX + ' ' + CY + 'L' + f(CX + Math.cos(h1) * R * 0.55) + ' ' + f(CY + Math.sin(h1) * R * 0.55), 0.5, 1.2);
    s += punto(CX, CY, 4.5, 1, ORO_B);
    return s;
  };

  // Las pequeñas muertes: una flor de pétalos; alguno se desprende y cae.
  FAMILIAS.flower = function (r) {
    var s = '', n = [6, 8, 10, 12][Math.floor(r() * 4)], R = 120 + r() * 45, caidos = 1 + Math.floor(r() * 3), g0 = r() * Math.PI * 2, largo = 0.5 + r() * 0.15;
    function petalo(x, y, a, op, an, esc) {
      esc = esc || 1;
      return '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(R * largo * esc) + '" ry="' + f(R * 0.19 * esc) + '" fill="none" stroke="' + ORO +
        '" stroke-opacity="' + op + '" stroke-width="' + an + '" transform="rotate(' + f(a * 57.3) + ' ' + f(x) + ' ' + f(y) + ')"/>';
    }
    var faltan = {};
    for (var c = 0; c < caidos; c++) faltan[Math.floor(r() * n)] = 1;
    for (var i = 0; i < n; i++) {
      var a = g0 + i / n * Math.PI * 2, px = CX + Math.cos(a) * R * largo, py = CY + Math.sin(a) * R * largo;
      s += faltan[i] ? petalo(px, py, a, 0.15, 0.8) : petalo(px, py, a, 0.85, 1.5);
    }
    if (r() < 0.5) for (var m = 0; m < n; m++) {
      var a3 = g0 + (m + 0.5) / n * Math.PI * 2;
      s += petalo(CX + Math.cos(a3) * R * 0.28, CY + Math.sin(a3) * R * 0.28, a3, 0.4, 0.8, 0.5);
    }
    var k = 0;
    for (var j in faltan) {
      var x = CX - 120 + k * 120 + r() * 50, y = CY + R + 100 + r() * 110 + k * 30;
      s += petalo(x, y, r() * Math.PI, 0.6, 1.1, 0.85) + punto(x, y, 2.6, 0.85, ORO_B);
      k++;
    }
    s += circulo(CX, CY, R * 0.15, 0.85, 1.4) + punto(CX, CY, 3.5, 1, ORO_B) + circulo(CX, CY, R * 1.4, 0.22, 0.8);
    return s;
  };

  // El olvido necesario: una espiral que se borra hacia el centro.
  FAMILIAS.inv_spiral = function (r) {
    var s = '', vueltas = 2 + Math.floor(r() * 3), Rmax = 230 + r() * 50, g0 = r() * Math.PI * 2, tramos = 72, sentido = r() < 0.5 ? 1 : -1;
    for (var t = 0; t < tramos; t++) {
      var pts = [];
      for (var k = 0; k <= 10; k++) {
        var u = (t + k / 10) / tramos, ang = g0 + sentido * u * vueltas * Math.PI * 2, rr = 18 + (Rmax - 18) * u;
        pts.push([CX + Math.cos(ang) * rr, CY + Math.sin(ang) * rr]);
      }
      var u0 = t / tramos;
      s += trazo(camino(pts), (0.1 + Math.pow(u0, 1.3) * 0.78).toFixed(2), (0.7 + u0 * 1.1).toFixed(2), null, u0 < 0.5 ? ' stroke-dasharray="' + f(1 + u0 * 6) + ' ' + f(9 - u0 * 8) + '"' : '');
    }
    var ang2 = g0 + sentido * vueltas * Math.PI * 2;
    s += punto(CX + Math.cos(ang2) * Rmax, CY + Math.sin(ang2) * Rmax, 4.5, 1, ORO_B);
    for (var q = 0; q < 5; q++) {
      var a = r() * Math.PI * 2, d = 20 + r() * 80;
      s += punto(CX + Math.cos(a) * d, CY + Math.sin(a) * d, 1.4, 0.35, ORO_B);
    }
    return s;
  };

  // El borde del lenguaje: ondas que llegan a una orilla y se detienen.
  FAMILIAS.wave = function (r) {
    var s = '', filas = 6 + Math.floor(r() * 6), orilla = CX + 50 + r() * 110, frec = 2.5 + r() * 2.5, sep = 26 + r() * 12;
    for (var f2 = 0; f2 < filas; f2++) {
      var y0 = CY - (filas - 1) * sep / 2 + f2 * sep, amp = 8 + r() * 10, fase = r() * 6, pts = [];
      var fin = orilla - Math.abs(f2 - (filas - 1) / 2) * 16 + r() * 12;
      for (var x = 75; x <= fin; x += 4) {
        var atenua = Math.min(1, (fin - x) / 90);
        pts.push([x, y0 + Math.sin((x - 75) / 520 * Math.PI * 2 * frec + fase) * amp * atenua]);
      }
      var centro = Math.abs(f2 - (filas - 1) / 2) < 0.6;
      s += trazo(camino(pts), (0.35 + 0.5 * (1 - Math.abs(f2 - (filas - 1) / 2) / filas)).toFixed(2), centro ? 1.8 : 1.1);
      s += punto(pts[pts.length - 1][0], pts[pts.length - 1][1], 2.6, 0.95, ORO_B);
    }
    var alto = filas * sep / 2 + 60;
    s += trazo('M' + f(orilla + 30) + ' ' + f(CY - alto) + 'Q' + f(orilla - 25) + ' ' + CY + ' ' + f(orilla + 30) + ' ' + f(CY + alto), 0.45, 0.9, null, ' stroke-dasharray="3 7"');
    return s;
  };

  // Lo que permanece: casi nada; un centro que queda.
  FAMILIAS.still = function (r) {
    var s = '', R = 130 + r() * 80, g0 = r() * Math.PI * 2, anillos = 1 + Math.floor(r() * 3), arcos = 2 + Math.floor(r() * 3);
    s += circulo(CX, CY, R, 0.8, 1.7);
    for (var a = 1; a <= anillos; a++) s += circulo(CX, CY, R * (1 - a * 0.26), (0.55 - a * 0.1).toFixed(2), 1);
    for (var k = 0; k < arcos; k++) {
      var ini = g0 + k * Math.PI * 2 / arcos, rr = R + 34 + k * 20, pts = [];
      for (var i = 0; i <= 40; i++) { var t = ini + i / 40 * (0.7 + r() * 0.6); pts.push([CX + Math.cos(t) * rr, CY + Math.sin(t) * rr]); }
      s += trazo(camino(pts), (0.5 - k * 0.08).toFixed(2), 0.9);
    }
    var o = g0 + Math.PI * (0.5 + r());
    s += punto(CX + Math.cos(o) * R, CY + Math.sin(o) * R, 3.4, 0.95, ORO_B);
    s += '<circle cx="' + CX + '" cy="' + CY + '" r="30" fill="' + ORO_B + '" fill-opacity=".07"/>';
    s += punto(CX, CY, 5.5, 1, ORO_B);
    return s;
  };

  var ROMANOS = [['C', 100], ['XC', 90], ['L', 50], ['XL', 40], ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]];
  function romano(n) { var s = ''; ROMANOS.forEach(function (p) { while (n >= p[1]) { s += p[0]; n -= p[1]; } }); return s; }
  function rotulo(texto, y, tam, op) {
    return '<text x="' + CX + '" y="' + y + '" text-anchor="middle" font-family="Cinzel, serif" font-size="' + tam +
      '" letter-spacing="' + (tam * 0.32) + '" fill="' + ORO + '" fill-opacity="' + op + '">' + texto + '</text>';
  }

  // La geometría de cada eje, la misma del oráculo.
  var GEOMETRIA = {
    'El viaje': 'spiral', 'El dolor': 'pulse', 'El observador': 'eye', 'El parlamento interior': 'knot',
    'La mirada que transforma': 'lens', 'El vacío fértil': 'breath', 'El tiempo como profundidad': 'timeless',
    'Las pequeñas muertes': 'flower', 'El olvido necesario': 'inv_spiral', 'El encuentro': 'vesica',
    'El borde del lenguaje': 'wave', 'El umbral irreversible': 'threshold', 'Lo que permanece': 'still'
  };

  // La cara: la imagen, el eje arriba y el número abajo. El aforismo va aparte (en HTML).
  function cara(carta) {
    var id = String(semilla(carta.t) % 100000), r = azar(semilla(carta.t));
    var fam = FAMILIAS[carta.g || GEOMETRIA[carta.s]];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '">' +
      fondo(r, id) + fam(r, id) + marco() +
      rotulo(carta.s.toUpperCase(), 112, 21, 0.85) +
      rotulo(romano(carta.n), H - 92, 22, 0.75) + '</svg>';
  }

  // El dorso: el sello del oráculo, igual para todas.
  function dorso() {
    var r = azar(7), s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '">' + fondo(r, 'd');
    for (var i = 0; i < 8; i++) s += circulo(CX, CY + 40, 60 + i * 34, (0.07 + (i % 2) * 0.05).toFixed(2), 0.6);
    function hexa(rad, rot, op, an) {
      var p = [];
      for (var k = 0; k <= 6; k++) { var a = k / 6 * Math.PI * 2 + rot; p.push([CX + Math.cos(a) * rad, CY + 40 + Math.sin(a) * rad]); }
      return trazo(camino(p), op, an);
    }
    for (var k = 0; k < 12; k++) {
      var a = k / 12 * Math.PI * 2;
      s += trazo('M' + f(CX + Math.cos(a) * 118) + ' ' + f(CY + 40 + Math.sin(a) * 118) + 'L' + f(CX + Math.cos(a) * 300) + ' ' + f(CY + 40 + Math.sin(a) * 300), 0.16, 0.5);
    }
    s += hexa(104, 0, 0.75, 1.2) + hexa(60, Math.PI / 6, 0.5, 0.8) + circulo(CX, CY + 40, 6, 0.9, 1) + punto(CX, CY + 40, 2, 1, ORO_B);
    return s + marco() + '</svg>';
  }

  global.Cartas = { cara: cara, dorso: dorso, romano: romano, GEOMETRIA: GEOMETRIA };
})(typeof window !== 'undefined' ? window : globalThis);

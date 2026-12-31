/* Arte del lugar 7 (LA MAFIA), sus iconos y viñetas, y los cosméticos de todos los lugares. Va después de arte.js */
(function () {
  'use strict';
  var A = window.TrapiArte, k = A.KIT;
  var W = k.W, H = k.H, K = k.K, R = k.R, Lz = k.Lz, azar = k.azar, cl = k.cl;
  var PIEL = k.PIEL, PIEL2 = k.PIEL2, CAST = k.CAST, NEGRO = k.NEGRO, CANA = k.CANA, ROJO = k.ROJO, NAR = k.NAR, AMA = k.AMA, VER = k.VER, OLI = k.OLI, OSC = k.OSC, TEAL = k.TEAL, AZUL = k.AZUL, MAR = k.MAR, MORA = k.MORA, ROSA = k.ROSA, MADE = k.MADE, GRIS = k.GRIS, CREMA = k.CREMA;
  var CR = k.CR, AM = k.AM, CO = k.CO, TQ = k.TQ, MO = k.MO, AZ = k.AZ;
  var BER = R('2e1650 4f2478 7436a6 a866d6'), VINO = R('3a1426 5a1e36 7c2a46 a84460');
  function n0(x) { return x | 0; }
  function tramo(n) { return n >= 10 ? 3 : n >= 5 ? 2 : n >= 1 ? 1 : 0; }

  // ---------- Don Berenjena: cabeza paramétrica, (cx,cy) centro de la cara, s = escala (1 = 30 px de ancho) ----------
  function berenjena(l, cx, cy, s, o) {
    o = o || {};
    function X(a) { return cx + a * s; } function Y(b) { return cy + b * s; }
    function P(a) { return a.map(function (p) { return [X(p[0]), Y(p[1])]; }); }
    l.pol(P([[-7, -17], [7, -17], [11, -9], [15, 1], [15, 9], [10, 16], [0, 18], [-10, 16], [-15, 9], [-15, 1], [-11, -9]]), BER, { trama: s > 1.2, brillo: 1 });
    l.lin(n0(X(-10)), n0(Y(-2)), n0(X(-11)), n0(Y(5)), BER[3], s > 1.2 ? 2 : 1);
    var lw = Math.max(1, Math.round(s * 1.6));
    // ojos
    [-6, 6].forEach(function (d) {
      if (o.llora) { l.lin(n0(X(d - 3)), n0(Y(-1)), n0(X(d)), n0(Y(-3)), K, lw); l.lin(n0(X(d)), n0(Y(-3)), n0(X(d + 3)), n0(Y(-1)), K, lw); }
      else {
        l.el(X(d), Y(-2), 3.4 * s, 2.8 * s, o.brilla ? AM : '#ffffff');
        l.r(n0(X(d) - s), n0(Y(-2) - s), Math.max(1, Math.round(2 * s)), Math.max(2, Math.round(2.6 * s)), K);
      }
    });
    // cejas
    var c = o.llora ? [-6, -10] : [-10, -5];
    l.lin(n0(X(-10)), n0(Y(c[0])), n0(X(-2)), n0(Y(c[1])), K, lw + (s > 1.2 ? 1 : 0));
    l.lin(n0(X(10)), n0(Y(c[0])), n0(X(2)), n0(Y(c[1])), K, lw + (s > 1.2 ? 1 : 0));
    // boca y bigote
    if (o.llora) l.el(X(0), Y(11), 4 * s, 3 * s, '#8f2a3c');
    else { l.lin(n0(X(-4)), n0(Y(11)), n0(X(4)), n0(Y(10)), K, Math.max(1, Math.round(s))); }
    l.pol(P([[0, 3], [5, 2], [9, 5], [14, 2], [12, 8], [7, 10], [0, 7], [-7, 10], [-12, 8], [-14, 2], [-9, 5], [-5, 2]]), NEGRO);
    l.el(X(0), Y(3), 2.6 * s, 2.2 * s, BER);
    if (o.sombrero !== false) {
      l.pol(P([[-11, -14], [11, -14], [13, -7], [8, -11], [5, -6], [1, -12], [-3, -7], [-6, -12], [-12, -7]]), VER, { k: 1 });
      sombrero(l, cx, Y(-14), s);
    }
    else { // rabito sin sombrero
      l.pol(P([[-10, -13], [-5, -19], [-2, -15], [0, -23], [3, -15], [7, -19], [10, -12], [3, -15], [-3, -13]]), VER);
    }
  }
  function sombrero(l, cx, y, s, ala) { // y = línea del ala
    var T = ala || NEGRO;
    l.caja(cx - 10 * s, y - 11 * s, 20 * s, 11 * s, T, { r: 4 * s });
    l.caja(cx - 10 * s, y - 5 * s, 20 * s, 3.5 * s, ROJO, { g: 0 });
    l.lin(n0(cx - 4 * s), n0(y - 11 * s), n0(cx), n0(y - 8 * s), T[0]);
    l.el(cx, y + 0.5 * s, 17 * s, 2.8 * s, T);
  }

  // ---------- banda: matones de traje (o dependientes con delantal) ----------
  function sMaton(i, disc, parp) {
    return k.cv('L7mat' + i + (disc ? 'd' : '') + (parp ? 'p' : ''), 32, 60, function (l) {
      var o = [{ dy: -4, an: 10, piel: PIEL }, { dy: -2, an: 8, piel: PIEL2 }, { dy: 4, an: 9, piel: PIEL }][i];
      var traje = disc ? [TEAL, AZUL, ROJO][i] : [NEGRO, MAR, VINO][i];
      o.ropa = traje; o.pant = disc ? MAR : traje; o.zap = NEGRO; o.parpadeo = parp; o.boca = disc ? null : 'serio'; o.pelo = CAST;
      o.extra = function (l, cab, tor) {
        if (disc) { // delantal
          l.lin(12, tor + 1, 13, tor + 6, CREMA[1]); l.lin(20, tor + 1, 19, tor + 6, CREMA[1]);
          l.caja(10, tor + 6, 12, 15, CREMA, { r: 2 }); l.caja(13, tor + 11, 6, 5, CREMA, { r: 1 });
          l.r(15, tor + 8, 2, 2, [CO, AM, VER[2]][i]);
        } else {
          l.pol([[12, tor], [20, tor], [16, tor + 10]], CREMA, { g: 0 });
          l.pol([[15, tor + 1], [17, tor + 1], [18, tor + 9], [16, tor + 11], [14, tor + 9]], i === 2 ? AMA : ROJO, { g: 0 });
          l.lin(11, tor + 1, 15, tor + 10, traje[2]); l.lin(21, tor + 1, 17, tor + 10, traje[0]);
          l.r(20, tor + 5, 2, 2, CREMA[2]);
          if (i !== 2) { l.r(9, cab - 2, 6, 4, K); l.r(17, cab - 2, 6, 4, K); l.r(15, cab - 1, 2, 1, K); l.p(10, cab - 1, CANA[2]); l.p(18, cab - 1, CANA[2]); }
        }
        if (i === 0) { // calvo con cicatriz
          l.r(12, cab - 8, 3, 1, o.piel[3]); l.p(11, cab - 7, o.piel[3]);
          if (!disc) { l.lin(22, cab + 2, 20, cab + 6, ROJO[0]); l.r(13, cab + 7, 7, 1, CAST[1]); }
        } else if (i === 1) {
          if (disc) l.forma(7, cab - 11, 25, cab - 3, function (a, b) { var u = (a - 16) / 9, v = (b - cab + 3) / 8; return u * u + v * v <= 1 && b < cab - 3; }, NEGRO);
          else sombrero(l, 16, cab - 5, 0.66, traje);
        } else {
          l.forma(7, cab - 11, 25, cab - 1, function (a, b) { var u = (a - 16) / 9, v = (b - cab) / 10; return u * u + v * v <= 1 && b < cab - 5 + (Math.abs(a - 16) > 7 ? 3 : 0); }, NEGRO);
          l.lin(12, cab - 8, 20, cab - 7, NEGRO[3]);
          if (!disc) { l.lin(18, cab + 4, 24, cab + 2, CREMA[1]); }
        }
      };
      k.persona(l, o);
    });
  }

  // ---------- fondo del despacho ----------
  function fondo() {
    return k.cv('L7fondo', W, H, function (l) {
      var x, y;
      l.r(0, 0, W, 150, VINO[1]);
      for (y = 0; y < 150; y++) for (x = 0; x < W; x++) {
        if (x % 18 < 7) l.p(x, y, VINO[2]);
        var u = (x + 3) % 18, w = (y + (((x + 3) / 18) | 0) % 2 * 9) % 18;
        if (Math.abs(u - 12) + Math.abs(w - 9) === 3) l.p(x, y, '#b9761f');
        if (y < 8 && ((x + y) & 1 || y < 4)) l.p(x, y, VINO[0]);
      }
      // zócalo de madera
      l.r(0, 112, W, 38, MADE[1]); l.r(0, 112, W, 1, K); l.r(0, 113, W, 3, AMA[1]); l.r(0, 116, W, 1, K);
      for (x = 3; x < W; x += 32) l.caja(x, 121, 25, 24, MADE, { r: 2 });
      // suelo de mármol en damero
      l.r(0, 150, W, H - 150, '#d0d0e2');
      for (y = 150; y < H; y++) for (x = 0; x < W; x++) {
        var z = 2600 / (y - 96), fila = Math.floor(z / 4.2), col = Math.floor((x + 0.5 - 96) * z / 620);
        var osc = (fila + col) & 1, junta = Math.floor(2600 / (y - 97) / 4.2) !== fila, gr = azar(x * 13.13 + azar(y) * 91) > 0.978;
        l.p(x, y, osc ? (junta ? '#5a5878' : gr ? '#5a5878' : '#3f3d5c') : (junta ? '#e2dfee' : gr ? '#a8a6c0' : '#c2c0d8'));
      }
      l.r(0, 150, W, 1, K); l.r(0, 151, W, 2, MADE[0]);
      // alfombra
      l.el(96, 204, 68, 17, AMA, { k: 1 }); l.el(96, 204, 63, 15, ROJO, { g: 0, trama: 1 }); l.el(96, 204, 46, 10, AMA[1], { g: 0 }); l.el(96, 204, 43, 9, VINO[2], { g: 0 });
    });
  }

  // ---------- mapa mural ----------
  var TER = [[50, 10, 46, 34], [96, 10, 46, 34], [50, 44, 30, 34], [80, 44, 32, 34], [112, 44, 30, 34]];
  var CENTRO = [[70, 25], [118, 26], [65, 60], [96, 59], [126, 60]];
  var COLT = [ROJO, TEAL, AMA, AZUL, VER];
  function miniBer(l, x, y) {
    l.el(x, y + 1, 3.5, 4.5, BER); l.r(x - 2, y - 4, 5, 2, VER[2]); l.p(x, y - 5, VER[2]);
    l.r(x - 2, y, 1, 2, '#ffffff'); l.r(x + 1, y, 1, 2, '#ffffff'); l.r(x - 2, y + 3, 5, 1, K);
  }
  function banderita(l, x, y, col) {
    l.lin(x - 3, y - 7, x - 3, y + 5, K, 1); l.pol([[x - 2, y - 7], [x + 7, y - 5], [x - 2, y - 1]], col, { k: 1 });
    l.el(x - 3, y + 6, 2.5, 1.2, K, { g: 0 });
  }
  function sMapa(mask) {
    return k.cv('L7mapa' + mask, 102, 78, function (l) {
      l.caja(1, 1, 99, 75, AMA, { r: 3, brillo: 1, k: 2 });
      l.r(4, 4, 94, 70, '#5d70ad');
      var ox = 46, oy = 6; // del lienzo de escena al del mapa
      function region(x, y) {
        var wx = x + Math.sin(y * 0.33) * 2.4 + Math.sin(y * 0.11 + x * 0.07) * 1.5, wy = y + Math.sin(x * 0.29) * 2.4;
        var mejor = 0, dm = 1e9;
        for (var i = 0; i < 5; i++) {
          var r = TER[i];
          var dx = Math.max(r[0] - wx, 0, wx - r[0] - r[2]), dy = Math.max(r[1] - wy, 0, wy - r[1] - r[3]), d = dx * dx + dy * dy;
          if (d < dm) { dm = d; mejor = i; }
        }
        return mejor;
      }
      function tierra(x, y) { // costa irregular
        var u = (x - 96) / 45, v = (y - 44) / 33; return u * u * u * u + v * v * v * v < 0.93 + Math.sin(x * 0.4) * 0.06 + Math.sin(y * 0.55) * 0.06;
      }
      var x, y;
      for (y = 11; y < 79; y++) for (x = 50; x < 142; x++) {
        if (!tierra(x, y)) { if ((x + y * 3) % 13 === 0 && y % 4 === 0) { l.p(x - ox, y - oy, '#7aa6ff'); l.p(x - ox + 1, y - oy, '#7aa6ff'); } continue; }
        var i = region(x, y), mio = mask >> i & 1, c = mio ? COLT[i][2] : '#c9a97c';
        if (!mio && ((x + y) & 3) === 0) c = '#b79468';
        if (mio && ((x - y + 200) % 7) === 0) c = COLT[i][1];
        if (region(x + 1, y) !== i || region(x, y + 1) !== i) c = K;
        else if (!tierra(x + 1, y) || !tierra(x - 1, y) || !tierra(x, y + 1) || !tierra(x, y - 1)) c = '#4a2a22';
        l.p(x - ox, y - oy, c);
      }
      for (var n = 0; n < 5; n++) {
        var cx = CENTRO[n][0] - ox, cy = CENTRO[n][1] - oy;
        if (mask >> n & 1) banderita(l, cx, cy, n === 0 ? CREMA : n === 2 ? ROJO : AMA);
        else miniBer(l, cx, cy);
      }
    });
  }

  // ---------- retrato del jefe rival, con dardos ----------
  function sRetrato() {
    return k.cv('L7retrato', 40, 52, function (l) {
      l.caja(1, 1, 37, 49, AMA, { r: 3, brillo: 1, k: 2 });
      l.r(5, 5, 30, 42, '#5f9488'); for (var x = 6; x < 35; x += 4) l.r(x, 5, 1, 42, '#91c2ac');
      l.pol([[8, 47], [12, 38], [20, 41], [28, 38], [32, 47]], NEGRO, { g: 0 }); l.pol([[17, 40], [23, 40], [20, 47]], CREMA, { g: 0 });
      berenjena(l, 20, 28, 0.82);
      // dardos
      [[9, 15, -1, -1], [27, 33, 1, -1]].forEach(function (d) {
        l.lin(d[0], d[1], d[0] + d[2] * 5, d[1] + d[3] * 5, K, 3); l.lin(d[0], d[1], d[0] + d[2] * 5, d[1] + d[3] * 5, GRIS[3]);
        l.el(d[0] + d[2] * 6, d[1] + d[3] * 6, 2.5, 2.5, d[2] < 0 ? TEAL : ROJO);
      });
    });
  }

  // ---------- vitrina con las maquetas de las tapaderas ----------
  function maqLavanderia(l, x, y, t) { // 30x22, apoyada en y+22
    function lav(a, b) {
      l.caja(a, b, 13, 16, CANA, { r: 2 }); l.r(a + 2, b + 2, 4, 2, TQ); l.r(a + 9, b + 2, 2, 2, CO);
      l.el(a + 6.5, b + 10, 4.5, 4.5, AZUL); l.r(a + 4, b + 8, 2, 2, '#ffffff'); l.r(a + 6, b + 11, 4, 1, AZUL[3]);
    }
    if (t >= 2) { lav(x + 1, y + 6); lav(x + 16, y + 6); } else lav(x + 8, y + 6);
    if (t >= 3) { l.caja(x + 3, y, 25, 5, TEAL, { r: 1 }); [8, 13, 19, 23].forEach(function (a) { l.el(x + a, y + 2.5, 1.5, 1.5, '#ffffff', { g: 0 }); }); }
    else [[x + 5, y + 4], [x + 24, y + 3]].forEach(function (p) { l.el(p[0], p[1], 2, 2, CANA, { k: 1 }); });
  }
  function maqFloristeria(l, x, y, t) {
    function tiesto(a, col) {
      l.pol([[a, y + 15], [a + 8, y + 15], [a + 7, y + 22], [a + 1, y + 22]], NAR);
      l.lin(a + 4, y + 8, a + 4, y + 15, VER[2]); l.el(a + 2, y + 13, 2.5, 1.5, VER, { g: 0 });
      l.el(a + 4, y + 7, 3.5, 3.5, col); l.r(a + 3, y + 6, 2, 2, AM);
    }
    if (t >= 2) { tiesto(x + 1, ROJO); tiesto(x + 11, ROSA); tiesto(x + 21, MORA); } else tiesto(x + 11, ROJO);
    if (t >= 3) for (var i = 0; i < 6; i++) l.pol([[x + i * 5, y], [x + i * 5 + 5, y], [x + i * 5 + 2.5, y + 4]], i % 2 ? CREMA : ROSA, { k: 1 });
  }
  function maqKebab(l, x, y, t) {
    function pincho(a) { // asador vertical con su resistencia detrás
      l.caja(a - 3, y + 2, 5, 18, NEGRO, { r: 1 }); for (var j = 4; j < 18; j += 3) l.r(a - 2, y + j, 3, 1, NAR[2]);
      l.lin(a + 8, y, a + 8, y + 20, GRIS[3]);
      l.pol([[a + 3, y + 3], [a + 14, y + 3], [a + 15, y + 8], [a + 11, y + 18], [a + 6, y + 18], [a + 2, y + 8]], R('6a2e22 9a4a2a c87838 eeb060'), { k: 1 });
      [7, 11, 15].forEach(function (j, i) { l.lin(a + 4 + i, y + j, a + 13 - i, y + j + 1, '#6a2e22'); });
      l.r(a + 5, y + 5, 2, 2, AMA[3]); l.p(a + 8, y, AM);
      l.caja(a - 3, y + 19, 18, 3, GRIS, { r: 1 });
    }
    pincho(t >= 2 ? x + 4 : x + 9);
    if (t >= 2) { l.pol([[x + 20, y + 11], [x + 30, y + 11], [x + 26, y + 22], [x + 23, y + 22]], CREMA); l.r(x + 21, y + 9, 3, 3, VER[2]); l.r(x + 24, y + 8, 3, 3, CO); l.r(x + 27, y + 10, 2, 2, AM); l.r(x + 22, y + 17, 7, 4, CANA[2]); }
    if (t >= 3) { l.caja(x + 19, y, 11, 6, ROJO, { r: 1 }); l.r(x + 21, y + 2, 7, 2, AM); }
  }
  var MAQ = [['t_lavanderia', maqLavanderia], ['t_floristeria', maqFloristeria], ['t_kebab', maqKebab]];
  function sVitrina(a, b, c) {
    return k.cv('L7vit' + a + b + c, 40, 102, function (l) {
      var t = [a, b, c];
      l.caja(1, 1, 37, 97, MADE, { r: 2, k: 2 }); l.caja(0, 0, 39, 6, AMA, { r: 2 });
      l.r(4, 8, 32, 87, '#1d2447'); l.r(4, 8, 32, 1, K);
      for (var i = 0; i < 3; i++) {
        var y = 9 + i * 29;
        l.r(5, y, 30, 25, MAR[1]); l.el(20, y + 3, 9, 4, MAR[2], { g: 0 });
        if (t[i]) MAQ[i][1](l, 5, y + 2, t[i]);
        else { l.caja(13, y + 17, 14, 7, CREMA, { r: 1 }); l.r(16, y + 20, 8, 1, GRIS[1]); }
        l.r(4, y + 24, 32, 4, MADE[2]); l.r(4, y + 24, 32, 1, MADE[3]); l.r(4, y + 27, 32, 1, K);
      }
      l.lin(7, 36, 17, 12, '#7aa6ff'); l.lin(10, 39, 14, 30, '#7aa6ff'); l.lin(24, 92, 33, 70, '#7aa6ff');
      l.caja(3, 97, 7, 5, MADE); l.caja(29, 97, 7, 5, MADE);
    });
  }

  // ---------- muebles ----------
  function sSillon() {
    return k.cv('L7sillon', 68, 80, function (l) {
      var CUERO = R('6a1830 9c2438 c8343c ee6a5a');
      l.caja(9, 2, 48, 66, AMA, { r: 18, brillo: 1 });
      l.caja(12, 5, 42, 62, CUERO, { r: 15, trama: 1 });
      [[20, 16], [33, 12], [46, 16], [26, 27], [40, 27], [20, 38], [46, 38], [33, 40]].forEach(function (p) { l.r(p[0] - 1, p[1] - 1, 3, 3, CUERO[0]); l.p(p[0], p[1], AM); });
      l.caja(1, 40, 17, 30, CUERO, { r: 8 }); l.caja(48, 40, 17, 30, CUERO, { r: 8 });
      l.el(9.5, 46, 6, 4, AMA, { brillo: 1 }); l.el(56.5, 46, 6, 4, AMA, { brillo: 1 });
    });
  }
  function sAbrigo(disc) { // abrigo abierto con cuello de pelo, encima del prota sentado
    return k.cv('L7abrigo' + (disc ? 'd' : ''), 32, 60, function (l) {
      var T = disc ? TEAL : R('5c3a2a 8a5a34 b88350 d9a86c'), piel = disc ? CREMA : R('8e8ca8 d8cfc0 fff4dc ffffff');
      l.pol([[9, 26], [13, 28], [13, 46], [2, 46], [3, 32]], T);
      l.pol([[23, 26], [19, 28], [19, 46], [30, 46], [29, 32]], T);
      l.lin(6, 33, 4, 42, T[0]); l.lin(26, 33, 28, 42, T[0]);
      var P = disc ? CREMA : R('5c3a2a 8a6a52 b89878 e6cda0');
      l.pol([[8, 26], [13, 27], [13, 33], [15, 42], [12, 42], [9, 36], [6, 30]], P, { k: 1 });
      l.pol([[24, 26], [19, 27], [19, 33], [17, 42], [20, 42], [23, 36], [26, 30]], P, { k: 1 });
      [[8, 29], [10, 33], [11, 37], [23, 29], [21, 33], [20, 37], [10, 28], [22, 28]].forEach(function (p) { l.p(p[0], p[1], P[3]); l.p(p[0] + 1, p[1] + 1, P[0]); });
      if (!disc) { l.lin(12, 34, 16, 39, AM); l.lin(20, 34, 16, 39, AM); l.r(15, 39, 3, 3, AM); l.p(16, 40, AMA[0]); }
      l.r(11, 41, 2, 2, AM); l.r(19, 41, 2, 2, AM);
      l.el(3.5, 41.5, 2.6, 2.4, PIEL); l.el(28.5, 41.5, 2.6, 2.4, PIEL);
      l.r(2, 41, 2, 1, AM); // sortija
    });
  }
  function sMesa(labia, manos) {
    var a = labia >= 10 ? 2 : labia >= 1 ? 1 : 0, b = manos > 0 ? 1 : 0;
    return k.cv('L7mesa' + a + b, 104, 56, function (l) {
      var y = 12;
      l.caja(5, y + 7, 93, 34, MADE, { k: 3 });
      [9, 40, 71].forEach(function (x, i) {
        l.caja(x, y + 13, 23, 23, MADE, { r: 2 });
        if (i !== 1) { l.r(x + 8, y + 18, 7, 2, AM); l.r(x + 8, y + 28, 7, 2, AM); l.r(x + 3, y + 23, 17, 1, MADE[0]); }
      });
      l.el(51.5, y + 24, 7, 7, AMA, { brillo: 1 }); miniBer(l, 51, y + 23); l.lin(46, y + 29, 57, y + 19, CO, 2);
      l.caja(1, y, 101, 9, MADE, { r: 3, brillo: 1 }); l.r(3, y + 6, 97, 2, AMA[1]);
      l.caja(9, y + 41, 8, 3, AMA, { r: 1 }); l.caja(86, y + 41, 8, 3, AMA, { r: 1 });
      // carpeta, teléfono y placa
      l.r(33, y - 1, 34, 3, VER[1]); l.r(33, y - 2, 34, 1, K);
      l.caja(7, y - 6, 13, 7, ROJO, { r: 2 }); l.el(13.5, y - 2, 2.5, 2.2, CREMA); l.tubo(6, y - 7, 20, y - 7, ROJO, 2); l.el(6, y - 6, 2, 2, ROJO); l.el(21, y - 6, 2, 2, ROJO);
      if (b) { // contadora de billetes
        l.caja(79, y - 9, 17, 10, GRIS, { r: 2 }); l.r(82, y - 6, 7, 3, K); l.r(83, y - 5, 4, 1, '#9bd45c'); l.r(92, y - 6, 2, 2, CO);
        l.caja(81, y - 12, 12, 4, VER, { r: 0, k: 1 }); l.r(86, y - 11, 2, 2, CREMA[1]);
      } else { l.caja(83, y - 6, 9, 7, CREMA, { r: 1 }); l.lin(85, y - 6, 83, y - 11, K); l.lin(88, y - 6, 90, y - 12, AZUL[1]); }
      if (a) {
        l.caja(38, y + 1, 27, 6, a > 1 ? AMA : GRIS, { r: 1, brillo: 1 }); hacerCorona(l, 51, y + 1, a);
      }
    });
  }
  function hacerCorona(l, cx, y, a) { l.r(cx - 10, y + 3, 7, 1, K); l.r(cx + 4, y + 3, 7, 1, K); l.mat(cx - 2, y + 1, ['y.y.y', 'yyyyy', 'yyyyy'], { y: a > 1 ? K : AMA[0] }); }
  function sCaja(n) { // caja fuerte: crece con el armario
    var t = n >= 5 ? 3 : n >= 3 ? 2 : 1;
    return k.cv('L7caja' + t, 30, 34, function (l) {
      var w = 16 + t * 3, h = 17 + t * 4, x = 1, y = 30 - h, m = t === 3 ? AMA : t === 2 ? GRIS : MAR;
      l.caja(x, y, w, h, m, { r: 3, k: 2, brillo: 1 }); l.caja(x + 3, y + 3, w - 6, h - 6, m, { r: 2 });
      l.el(x + w / 2, y + h / 2, 4.5, 4.5, CANA); l.r(x + (w >> 1), y + (h >> 1) - 3, 1, 3, CO); l.p(x + (w >> 1), y + (h >> 1), K);
      l.r(x + w - 6, y + (h >> 1) - 3, 2, 7, AM);
      l.r(x + 2, y + h, 4, 3, K); l.r(x + w - 5, y + h, 4, 3, K);
      if (t > 1) { l.caja(x + 4, y - 4, 11, 4, VER, { r: 0, k: 1 }); l.r(x + 8, y - 3, 3, 2, CREMA[1]); }
    });
  }
  function sLampara(n) {
    return k.cv('L7lamp' + n, 30, 22, function (l) {
      var T = n >= 3 ? 3 : n >= 1 ? 2 : 1;
      l.caja(11, 1, 8, 17, MADE, { r: 3 });
      l.lin(15, 4, 15, 8, AMA[0]); l.el(15, 10, 3, 3, AMA, { brillo: 1 });
      var brazos = T === 1 ? [0] : T === 2 ? [-9, 9] : [-11, -5, 5, 11];
      brazos.forEach(function (d) {
        if (d) { l.lin(15, 11, 15 + d, 15, K, 3); l.lin(15, 11, 15 + d, 15, AMA[2]); }
        l.r(14 + d, 14, 3, 3, CREMA[2]); l.el(15.5 + d, 12, 1.5, 2.5, NAR); l.p(15 + d, 12, '#ffffff'); l.r(13 + d, 17, 5, 1, AMA[1]);
      });
      if (T > 1) [-6, 0, 6].forEach(function (d) { l.r(15 + d, 18, 1, 3, '#b8dce2'); l.p(15 + d, 20, '#ffffff'); });
    });
  }
  function libro(l, x, by, i) {
    var h = 13 + (azar(i) * 7 | 0), w = 4 + (azar(i + 3) * 3 | 0), c = [ROJO, TEAL, AMA, AZUL, VER, MORA, CREMA][azar(i + 9) * 7 | 0];
    l.r(x, by - h, w, h, c[1]); l.r(x, by - h, 1, h, c[2]); l.r(x + w - 1, by - h, 1, h, c[0]); l.r(x, by - h + 3, w, 1, AM); l.r(x, by - h - 1, w, 1, K); l.r(x + w, by - h, 1, h, K);
    return w + 1;
  }
  function sLibreria() {
    return k.cv('L7libre', 108, 182, function (l) {
      l.caja(2, 6, 103, 172, MADE, { k: 3 }); l.caja(0, 1, 107, 9, MADE, { r: 2 }); l.caja(0, 170, 107, 11, MADE, { r: 2 });
      l.r(7, 12, 94, 156, '#2c2440');
      var n = 0;
      [40, 70, 100, 134, 167].forEach(function (by, f) {
        for (var x = 9; x < 94;) {
          if (f < 3 && f > 0 && x > 29 && x < 72) { x = 76; continue; } // hueco del cuadro
          if (azar(n * 5 + 2) > 0.86) { l.el(x + 5, by - 6, 5, 5, f % 2 ? TEAL : NAR, { brillo: 1 }); x += 12; n++; continue; }
          x += libro(l, x, by, n++);
        }
        l.r(7, by, 94, 4, MADE[2]); l.r(7, by, 94, 1, MADE[3]); l.r(7, by + 3, 94, 1, K);
      });
      // cuadro con ojos vigilantes
      l.caja(34, 45, 38, 52, AMA, { r: 3, brillo: 1, k: 2 }); l.r(39, 50, 29, 43, OSC[1]);
      l.pol([[42, 93], [46, 81], [53, 84], [60, 81], [65, 93]], NEGRO, { g: 0 }); l.el(53.5, 68, 11, 13, PIEL2);
      l.pol([[42, 63], [44, 53], [54, 52], [65, 55], [65, 66], [61, 59], [47, 59]], CANA);
      l.pol([[53.5, 73], [59, 72], [64, 76], [58, 77], [53.5, 76], [49, 77], [43, 76], [48, 72]], CANA);
      l.r(52, 68, 3, 3, PIEL2[0]);
    });
  }
  function sOjos(parp) {
    return k.cv('L7ojos' + parp, 22, 9, function (l) {
      l.r(0, 1, 22, 7, K);
      if (parp) { l.r(3, 4, 6, 1, PIEL[1]); l.r(13, 4, 6, 1, PIEL[1]); return; }
      [6, 16].forEach(function (x) { l.el(x, 4.5, 3.8, 2.8, '#ffffff', { g: 0 }); l.r(x, 3, 2, 3, K); });
    });
  }

  // ---------- disposición ----------
  var PRO = { x: 80, y: 106 };
  var POS_CLI = [[144, 160], [163, 142], [160, 116]];
  var POS_MAT = [[1, 100], [25, 94], [119, 96]];
  function disp(v) {
    var n = v.niveles || {}, d = { n: n, e2: false, clientes: [], prota: v.escondido ? null : PRO };
    var nc = n.clientela >= 4 ? 3 : n.clientela >= 1 ? 2 : 1;
    for (var i = 0; i < nc; i++) d.clientes.push({ x: POS_CLI[i][0], y: POS_CLI[i][1], tipo: i });
    return d;
  }
  var NICO = { x: 24, y: 134 };

  function escena(ctx, v, t, red) {
    var d = disp(v), n = d.n, disc = !!v.discreto, i, g = k.guardiaPos(v);
    var ter = v.territorios || [], mask = 0;
    for (i = 0; i < 5; i++) if (ter[i]) mask |= 1 << i;
    function br(id, x, y, w, h) { k.brillar(ctx, v, id, x, y, w, h); }
    ctx.drawImage(fondo(), 0, 0);
    ctx.drawImage(sRetrato(), 4, 14);
    var tp = [tramo(n.t_lavanderia || 0), tramo(n.t_floristeria || 0), tramo(n.t_kebab || 0)];
    ctx.drawImage(sVitrina(tp[0], tp[1], tp[2]), 151, 12);
    for (i = 0; i < 3; i++) if (tp[i]) br(MAQ[i][0], 156, 23 + i * 29, 30, 20);

    if (!v.escondido) {
      ctx.drawImage(sMapa(mask), 46, 6);
      var as = v.asalto;
      if (as && CENTRO[as.i]) asalto(ctx, CENTRO[as.i], cl(as.p || 0, 0, 1), t, red);
      if (n.luz > 0) { ctx.drawImage(sLampara(Math.min(3, n.luz | 0)), 6, 70); br('luz', 8, 74, 26, 14); }
      ctx.drawImage(sSillon(), 62, 90);
    }
    // la banda
    var nb = tramo(n.banda || 0);
    for (i = 0; i < nb; i++) {
      var p = POS_MAT[i];
      if (i === 2 && v.escondido) p = [142, 100];
      k.sombra(ctx, p[0] + 16, p[1] + 57, 22);
      k.cuerpo(ctx, sMaton(i, disc, k.parpadea(t, 20 + i, red)), p[0], p[1], k.resp(t, 20 + i, red));
      br('banda', p[0] + 4, p[1] + 4, 24, 52);
    }
    if (v.escondido) {
      ctx.drawImage(sLibreria(), 43, 3);
      ctx.drawImage(sOjos(k.parpadea(t, 2, red) ? 1 : 0), 86, 68);
    } else {
      var r = v.vendiendo != null ? 0 : k.resp(t, 1, red);
      k.dibProta(ctx, v, d, t, red);
      k.cuerpo(ctx, sAbrigo(disc), PRO.x, PRO.y, r);
      br('disfraz', PRO.x + 6, PRO.y + 9, 20, 16);
      ctx.drawImage(sMesa(n.labia || 0, n.manos || 0), 44, 136);
      br('labia', 82, 148, 28, 7); br('manos', 123, 138, 18, 12);
    }
    if (n.silbido > 0) { ctx.drawImage(k.ICO_PAJARO(k.parpadea(t, 7, red) ? 0 : 1), 170, 1 - (!red && ((t + 2) % 6.3) < 0.25 ? 1 : 0)); br('silbido', 170, 1, 14, 12); }
    for (i = d.clientes.length - 1; i >= 0; i--) {
      var c = d.clientes[i];
      k.sombra(ctx, c.x + 16, c.y + 57, 20);
      k.cuerpo(ctx, k.spr('c' + c.tipo, { parpadeo: k.parpadea(t, 10 + i, red) }), c.x, c.y, k.resp(t, 10 + i, red));
    }
    if (d.clientes.length > 1) br('clientela', d.clientes[1].x + 4, d.clientes[1].y + 4, 24, 50);
    if (n.nico > 0) {
      k.sombra(ctx, NICO.x + 16, NICO.y + 57, 20);
      k.cuerpo(ctx, k.spr('nico', { parpadeo: k.parpadea(t, 3, red), silbato: n.silbido > 0 && !!g }), NICO.x, NICO.y, k.resp(t, 3, red));
      br('nico', NICO.x + 4, NICO.y + 2, 24, 54);
    }
    if (n.armario > 0) { k.sombra(ctx, 48, 221, 24); ctx.drawImage(sCaja(n.armario), 36, 189); br('armario', 37, 193, 24, 26); }
    ctx.drawImage(k.sprMochila(n.mochila || 0, v.almacen, disc), 62, 183);
    br('mochila', 70, 196, 24, 24);
    k.venta(ctx, v, d);
    if (v.escondido) { ctx.fillStyle = 'rgba(29,27,70,0.3)'; ctx.fillRect(0, 0, W, H); ctx.drawImage(sOjos(k.parpadea(t, 2, red) ? 1 : 0), 86, 68); }
    if (g) {
      var paso = g.anda && !red ? (((v.guardia.p * 40) | 0) & 1) * 2 : 0;
      k.sombra(ctx, g.x + 16, g.y + 57, 26);
      ctx.drawImage(k.spr('guardia', { paso: paso }, disc), g.x, g.y - (paso ? 1 : 0));
      if (v.guardia.estado === 'aviso') k.alerta(ctx, g.x + 6, g.y - 16, t, red);
    }
  }
  function asalto(ctx, c, p, t, red) {
    var f = red ? 0 : (t * 2) % 1;
    var aro = k.cv('L7aro', 23, 23, function (l) {
      for (var y = 0; y < 23; y++) for (var x = 0; x < 23; x++) { var d = Math.hypot(x - 11, y - 11); if (d > 7.6 && d < 10.6) l.p(x, y, d < 9.6 && d > 8.6 ? '#ffffff' : K); }
    });
    var s = Math.round(21 + f * 6);
    ctx.drawImage(aro, c[0] - (s >> 1), c[1] - (s >> 1), s, s);
    var esp = k.cv('L7espadas', 15, 14, function (l) {
      [[1, 1, 12, 11], [13, 1, 2, 11]].forEach(function (e) { l.lin(e[0], e[1], e[2], e[3], K, 3); });
      [[1, 1, 12, 11], [13, 1, 2, 11]].forEach(function (e) { l.lin(e[0], e[1], e[2], e[3], CANA[2]); });
      l.r(1, 10, 3, 3, AM); l.r(11, 10, 3, 3, AM);
    });
    ctx.drawImage(esp, c[0] - 7, c[1] - 19 - (f < 0.5 ? 1 : 0));
    ctx.fillStyle = K; ctx.fillRect(c[0] - 12, c[1] + 10, 24, 5);
    ctx.fillStyle = CR; ctx.fillRect(c[0] - 11, c[1] + 11, 22, 3);
    ctx.fillStyle = CO; ctx.fillRect(c[0] - 11, c[1] + 11, Math.round(22 * p), 3);
  }

  function zonas(v) {
    var d = disp(v), z = [], i, g = k.guardiaPos(v);
    if (!v.escondido) for (i = 0; i < 5; i++) z.push({ id: 'territorio', i: i, x: TER[i][0], y: TER[i][1], w: TER[i][2], h: TER[i][3] });
    var c = d.clientes[0];
    z.push({ id: 'cliente', x: c.x + 3, y: c.y + 4, w: 26, h: 55 });
    if (g) {
      var x0 = cl(g.x, 0, W), x1 = cl(g.x + 32, 0, W);
      if (x1 > x0) z.push({ id: 'guardia', x: x0, y: g.y + 3, w: x1 - x0, h: 55 });
    }
    return z;
  }
  function puntos(v) {
    var c = disp(v).clientes[0];
    return {
      venta: { x: c.x + 8, y: c.y + 30 }, almacen: { x: 82, y: 204 }, prota: { x: PRO.x + 16, y: PRO.y + 18 },
      macetas: [], maquinas: [], zonas: [], territorios: CENTRO.map(function (p) { return { x: p[0], y: p[1] }; })
    };
  }
  k.LUGARES[7] = { escena: escena, zonas: zonas, puntos: puntos };

  // ---------- cosméticos: mascota y adorno, en todos los lugares ----------
  // [centro x, base y] por etapa; aquí se retocan las esquinas
  var SITIOS = {
    1: { mas: [88, 221], ad: [18, 222] },
    2: { mas: [103, 222], ad: [126, 222] },
    3: { mas: [174, 222], ad: [17, 222] },
    4: { mas: [174, 222], ad: [17, 222] },
    5: { mas: [174, 222], ad: [17, 222] },
    6: { mas: [174, 222], ad: [17, 222] },
    7: { mas: [114, 221], ad: [17, 222] },
    8: { mas: [174, 222], ad: [17, 222] },
    9: { mas: [174, 222], ad: [17, 222] }
  };
  // mascotas en 24x22, mirando a la izquierda; f: 0 quieta, 1 parpadeo, 2 gesto
  var MASCOTAS = {
    gato: function (l, f) {
      var P = R('a84a22 e07628 ff9f36 ffc46a');
      if (f === 2) l.tubo(18, 18, 20, 7, P, 2); else l.tubo(18, 19, 22, 13, P, 2);
      l.el(14, 16, 6.5, 5.5, P); l.lin(15, 11, 16, 14, P[0]); l.lin(18, 12, 19, 15, P[0]);
      l.pol([[2, 8], [3, 1], [7, 5]], P); l.pol([[10, 5], [14, 1], [14, 8]], P); l.p(4, 4, ROSA[2]); l.p(12, 4, ROSA[2]);
      l.el(8, 10, 6.5, 5.5, P);
      l.el(8, 13, 3.5, 2, CREMA, { g: 0 });
      if (f === 1) { l.r(5, 10, 2, 1, K); l.r(10, 10, 2, 1, K); } else { l.r(5, 8, 2, 3, K); l.r(10, 8, 2, 3, K); l.p(5, 8, '#ffffff'); l.p(10, 8, '#ffffff'); }
      l.p(8, 12, ROSA[1]); l.lin(0, 11, 3, 12, CREMA[2]); l.lin(16, 11, 13, 12, CREMA[2]);
      l.caja(6, 18, 4, 3, CREMA, { r: 1 }); l.caja(12, 18, 4, 3, CREMA, { r: 1 });
    },
    loro: function (l, f) {
      var h = f === 2 ? 2 : 0;
      l.caja(4, 19, 16, 3, MADE, { r: 1 });
      l.pol([[13, 14], [21, 20], [18, 21], [11, 17]], AZUL);
      l.el(11, 13, 5.5, 6, VER, { brillo: 1 });
      l.el(13.5, 13.5, 3.2, 4.2, TEAL); l.lin(13, 15, 15, 17, AMA[2]);
      l.el(10, 6 + h, 5.5, 5, ROJO, { brillo: 1 });
      l.pol([[5, 5 + h], [1, 7 + h], [2, 11 + h], [5, 9 + h]], AMA);
      l.el(8, 6 + h, 2.3, 2.3, CREMA[2], { g: 0 }); if (f === 1) l.r(7, 6 + h, 3, 1, K); else l.r(8, 5 + h, 2, 2, K);
      l.p(11, 0 + h, ROJO[2]); l.lin(11, 1 + h, 14, 0 + h, AM);
      l.r(8, 18, 2, 2, K); l.r(12, 18, 2, 2, K);
    },
    carpincho: function (l, f) {
      var P = R('5c3a2a 82553a a8744a cc9a66');
      l.caja(8, 9, 15, 11, P, { r: 5 });
      l.caja(1, 6, 13, 12, P, { r: 4 });
      l.el(10, 6, 2, 2.2, P); l.el(13, 7, 1.6, 2, P);
      l.caja(0, 11, 7, 7, R('3a2420 5c3a2a 82553a a8744a'), { r: 3 }); l.r(2, 12, 1, 2, K); l.r(f === 2 ? 1 : 2, 15 + (f === 2 ? 1 : 0), 3, 1, K);
      if (f === 1) l.r(7, 10, 3, 1, K); else { l.r(8, 9, 2, 2, K); l.p(8, 9, '#ffffff'); }
      l.r(8, 19, 3, 2, P[0]); l.r(18, 19, 3, 2, P[0]); l.r(7, 21, 4, 1, K); l.r(18, 21, 4, 1, K);
      l.el(6.5, 4, 3, 3, NAR, { brillo: 1 }); l.p(7, 0, VER[2]); l.p(8, 0, VER[3]);
    }
  };
  function sMascota(id, f) { return k.cv('L7mas' + id + f, 24, 22, function (l) { MASCOTAS[id](l, f); }); }
  // adornos en 28x36, base en y=35
  var ADORNOS = {
    neon: function (l, f) {
      l.r(8, 24, 2, 9, GRIS[1]); l.r(18, 24, 2, 9, GRIS[1]); l.caja(4, 32, 20, 3, NEGRO, { r: 1 });
      l.caja(1, 2, 26, 23, NEGRO, { r: 4 });
      var a = f ? '#a84a6e' : '#ff9db0', b = '#7ee0c8';
      var cor = [[6, 18, 5, 8], [5, 8, 10, 13], [10, 13, 13, 6], [14, 6, 17, 13], [17, 13, 22, 8], [22, 8, 21, 18], [21, 18, 6, 18]];
      cor.forEach(function (s) { l.lin(s[0], s[1], s[2], s[3], a, 2); });
      l.lin(7, 21, 20, 21, b, 2); l.p(9, 15, '#ffffff'); l.r(13, 14, 2, 2, b); l.p(5, 8, '#ffffff'); l.p(22, 8, '#ffffff'); l.p(13, 6, '#ffffff');
    },
    flamenco: function (l, f) {
      l.el(14, 34, 10, 1.6, VER, { k: 1 });
      l.lin(15, 22, 15, 33, K, 3); l.lin(15, 22, 15, 33, ROSA[1]); l.lin(12, 33, 15, 33, ROSA[1]);
      l.lin(18, 22, 21, 27, ROSA[1]); l.lin(21, 27, 17, 29, ROSA[1]);
      l.el(16, 19, 8, 5.5, ROSA, { brillo: 1 }); l.pol([[21, 16], [27, 20], [21, 22]], ROSA);
      l.lin(13, 19, 21, 20, ROSA[1]);
      var hy = f ? 9 : 6, hx = f ? 4 : 6;
      l.tubo(11, 18, 8, 13, ROSA, 3); l.tubo(8, 13, hx + 3, hy + 1, ROSA, 3);
      l.el(hx + 3, hy, 3.8, 3.5, ROSA);
      l.pol([[hx, hy - 1], [hx - 3, hy + 1], [hx - 2, hy + 5], [hx, hy + 2]], CREMA); l.r(hx - 3, hy + 3, 2, 3, K);
      l.r(hx + 2, hy - 1, 2, 2, K);
    },
    estatua: function (l, f) {
      l.caja(4, 25, 20, 10, GRIS, { r: 1, k: 2 }); l.caja(2, 32, 24, 3, GRIS, { r: 1 }); l.caja(5, 23, 18, 3, CANA, { r: 1 });
      l.caja(9, 28, 10, 3, AMA, { r: 0 });
      l.caja(7, 14, 14, 10, AMA, { r: 4, brillo: 1 }); l.el(14, 9, 8, 8, AMA, { brillo: 1 });
      l.el(14, 10, 4.5, 5, AMA[2]); l.r(11, 9, 2, 2, AMA[0]); l.r(15, 9, 2, 2, AMA[0]); l.r(12, 12, 4, 1, AMA[0]);
      l.tubo(19, 17, 23, 10, AMA, 2); l.el(23.5, 8, 2.5, 2.5, AMA, { brillo: 1 });
      if (f) { l.r(6, 2, 1, 7, '#ffffff'); l.r(3, 5, 7, 1, '#ffffff'); }
    }
  };
  function sAdorno(id, f) { return k.cv('L7ad' + id + f, 28, 36, function (l) { ADORNOS[id](l, f); }); }
  function tiene(o, id) { return Object.prototype.hasOwnProperty.call(o, id); }
  k.extras = function (ctx, v, t, red) {
    var c = v.cosmeticos; if (!c) return;
    var s = SITIOS[v.etapa] || SITIOS[1];
    if (c.adorno && tiene(ADORNOS, c.adorno)) {
      var fa = !red && ((t + 1.3) % 5.5) < (c.adorno === 'flamenco' ? 1.1 : 0.25) ? 1 : 0;
      k.sombra(ctx, s.ad[0], s.ad[1] - 1, 24);
      ctx.drawImage(sAdorno(c.adorno, fa), s.ad[0] - 14, s.ad[1] - 35);
    }
    if (c.mascota && tiene(MASCOTAS, c.mascota)) {
      // cada 11 s se da un paseíto de 9 px; luego vuelve
      var u = red ? 0 : t % 22, dx = 0, salto = 0, f = 0;
      if (u > 9 && u < 10) { dx = -(u - 9) * 9; salto = 1; }
      else if (u >= 10 && u < 20) dx = -9;
      else if (u >= 20 && u < 21) { dx = -9 + (u - 20) * 9; salto = 1; }
      if (salto) salto = ((t * 8) | 0) & 1 ? 2 : 0;
      if (!red) f = k.parpadea(t, 31, red) ? 1 : ((t + 2) % 4.7) < 0.6 ? 2 : 0;
      var x = Math.round(s.mas[0] + dx);
      k.sombra(ctx, x, s.mas[1] - 1, 20);
      ctx.drawImage(sMascota(c.mascota, f), x - 12, s.mas[1] - 22 - salto);
    }
  };

  // ---------- iconos 24x24 ----------
  var I = k.ICONOS;
  I.banda = function (l, disc) {
    l.caja(3, 17, 18, 7, disc ? TEAL : NEGRO, { r: 3 });
    if (disc) l.caja(8, 18, 8, 6, CREMA, { r: 1 }); else { l.pol([[9, 17], [15, 17], [12, 23]], CREMA, { g: 0 }); l.r(11, 18, 2, 4, CO); }
    l.el(12, 12, 6.5, 6.5, PIEL);
    if (disc) { l.r(9, 11, 2, 3, K); l.r(14, 11, 2, 3, K); l.r(10, 15, 5, 1, K); l.caja(6, 3, 12, 5, NEGRO, { r: 3 }); }
    else { l.r(6, 11, 5, 3, K); l.r(13, 11, 5, 3, K); l.r(11, 11, 2, 1, K); l.p(7, 11, '#ffffff'); l.p(14, 11, '#ffffff'); l.r(10, 16, 4, 1, K); sombrero(l, 12, 8, 0.66); }
  };
  I.t_lavanderia = function (l) {
    l.caja(3, 2, 18, 20, CANA, { r: 3 }); l.r(3, 7, 18, 1, GRIS[1]); l.r(6, 4, 5, 2, TQ); l.r(16, 4, 2, 2, CO);
    l.el(12, 15, 6, 6, GRIS); l.el(12, 15, 4, 4, AZUL); l.r(10, 13, 2, 2, '#ffffff'); l.r(11, 16, 5, 1, AZUL[3]);
  };
  I.t_floristeria = function (l) {
    l.lin(8, 8, 12, 18, VER[2], 2); l.lin(16, 8, 12, 18, VER[2], 2); l.lin(12, 6, 12, 18, VER[2], 2);
    [[6, 8, ROJO], [18, 8, MORA], [12, 5, ROSA]].forEach(function (p) { l.el(p[0], p[1], 4, 4, p[2]); l.r(p[0] - 1, p[1] - 1, 2, 2, AM); });
    l.pol([[5, 13], [19, 13], [13, 23], [11, 23]], CREMA); l.r(9, 17, 6, 2, CO);
  };
  I.t_kebab = function (l) {
    l.el(8, 6, 4, 3.5, VER); l.el(16, 6, 4, 3.5, OLI); l.el(12, 5, 3.5, 3.5, ROJO);
    l.pol([[4, 7], [20, 7], [16, 22], [8, 22]], R('b9761f d9a86c eec48a fff4dc'));
    l.r(8, 7, 3, 2, MADE[2]); l.r(14, 7, 3, 2, MADE[2]);
    l.pol([[5, 13], [19, 11], [16, 22], [8, 22]], GRIS, { brillo: 1 }); l.lin(7, 17, 16, 15, CO, 2);
  };
  I.territorio = function (l) {
    l.pol([[1, 9], [8, 6], [15, 9], [22, 6], [22, 19], [15, 22], [8, 19], [1, 22]], CREMA);
    l.pol([[8, 7], [15, 10], [15, 21], [8, 18]], CREMA[0], { g: 0 });
    l.r(3, 13, 3, 3, VER[2]); l.r(17, 14, 3, 3, AZUL[2]); l.lin(4, 19, 19, 11, MADE[2]);
    l.lin(11, 2, 11, 15, K, 1); l.pol([[12, 2], [21, 4], [12, 8]], ROJO); l.el(11, 16, 2.5, 1.2, K, { g: 0 });
  };
  I.berenjena = function (l) { berenjena(l, 12, 15, 0.56); };
  I.respeto = function (l) {
    l.pol([[3, 22], [2, 10], [7, 15], [12, 9], [17, 15], [22, 10], [21, 22]], AMA, { brillo: 1 });
    l.r(4, 18, 16, 2, AMA[0]); l.r(11, 16, 2, 2, CO); l.r(6, 18, 2, 2, TQ); l.r(16, 18, 2, 2, TQ);
    sombrero(l, 12, 10, 0.55);
  };
  I.ciudad = function (l) {
    [[3, 4, 5], [8, 1, 5], [13, 6, 4], [17, 3, 4]].forEach(function (b, i) { l.caja(b[0], b[1], b[2], 11 - b[1], i % 2 ? TEAL : MORA, { r: 0, k: 1 }); l.p(b[0] + 1, b[1] + 2, AM); l.p(b[0] + 2, b[1] + 4, AM); });
    l.lin(9, 9, 14, 9, K, 2); l.r(9, 9, 1, 3, K); l.r(14, 9, 1, 3, K);
    l.caja(2, 11, 20, 12, NAR, { r: 3 }); l.r(6, 12, 2, 11, MADE[1]); l.r(16, 12, 2, 11, MADE[1]); l.r(10, 15, 4, 4, AM);
  };
  function trofeo(l, s, x, y) {
    function P(a) { return a.map(function (p) { return [x + p[0] * s, y + p[1] * s]; }); }
    l.el(x + 5 * s, y + 6 * s, 4 * s, 4 * s, AMA); l.el(x + 5 * s, y + 6 * s, 2 * s, 2 * s, K); l.el(x + 19 * s, y + 6 * s, 4 * s, 4 * s, AMA); l.el(x + 19 * s, y + 6 * s, 2 * s, 2 * s, K);
    l.pol(P([[5, 2], [19, 2], [18, 9], [15, 14], [9, 14], [6, 9]]), AMA, { brillo: 1 });
    l.caja(x + 10 * s, y + 14 * s, 4 * s, 4 * s, AMA); l.caja(x + 6 * s, y + 18 * s, 12 * s, 5 * s, MADE, { r: s });
    l.caja(x + 9 * s, y + 19.5 * s, 6 * s, 2 * s, AMA, { g: 0 });
    l.pol(P([[12, 4], [13.5, 7], [16, 7.3], [14, 9.3], [15, 12], [12, 10.5], [9, 12], [10, 9.3], [8, 7.3], [10.5, 7]]), '#fff4dc', { g: 0 });
  }
  I.logro = function (l) { trofeo(l, 1, 0, 0); };
  I.mision = function (l) {
    l.el(11, 13, 10, 10, ROJO); l.el(11, 13, 7, 7, CREMA, { g: 0 }); l.el(11, 13, 4.5, 4.5, ROJO, { g: 0 }); l.el(11, 13, 2, 2, CREMA[2], { g: 0 });
    l.lin(11, 13, 19, 5, K, 3); l.lin(11, 13, 19, 5, GRIS[3]); l.pol([[17, 5], [18, 1], [20, 4], [23, 5], [19, 7]], TEAL);
  };
  I.tienda = function (l) {
    l.caja(3, 9, 18, 13, CREMA, { r: 1 }); l.caja(5, 13, 6, 9, MADE, { r: 1 }); l.caja(13, 13, 6, 5, AZUL, { r: 0 }); l.p(14, 14, '#ffffff');
    l.caja(2, 2, 20, 4, MADE, { r: 1 });
    for (var i = 0; i < 4; i++) { l.r(2 + i * 5, 6, 5, 4, i % 2 ? CR : CO); l.el(4.5 + i * 5, 10, 2.5, 2, i % 2 ? CREMA[2] : ROJO[2], { g: 0 }); l.r(3 + i * 5, 12, 3, 1, K); }
    l.r(1, 6, 1, 4, K); l.r(22, 6, 1, 4, K); l.r(2, 22, 20, 1, K);
  };
  I.pot_ventas = function (l) {
    l.pol([[4, 14], [1, 20], [7, 18]], ROJO); l.pol([[10, 20], [4, 23], [6, 17]], ROJO);
    l.pol([[3, 17], [6, 9], [13, 3], [22, 2], [21, 11], [15, 18], [7, 21]], CANA, { brillo: 1 });
    l.pol([[16, 2], [22, 2], [22, 8]], ROJO); l.el(13.5, 10.5, 5, 5, AMA, { brillo: 1 }); l.r(13, 8, 2, 6, AMA[0]);
    l.pol([[1, 23], [2, 19], [5, 21]], NAR, { g: 0 }); l.r(2, 21, 2, 2, AM);
  };
  I.pot_crece = function (l) {
    l.pol([[10, 1], [16, 10], [18, 16], [15, 21], [10, 23], [5, 21], [2, 16], [4, 10]], AZUL, { brillo: 1 });
    l.r(5, 13, 2, 4, '#ffffff');
    l.pol([[16, 6], [23, 14], [19, 14], [19, 22], [13, 22], [13, 14], [9, 14]], VER, { brillo: 1 });
  };
  I.pot_vacas = function (l, disc) { // guardia echando la siesta en una tumbona
    var U = disc ? NAR : MAR;
    l.lin(2, 7, 9, 20, MADE[2], 2); l.lin(9, 20, 22, 17, MADE[2], 2); l.lin(6, 22, 12, 18, MADE[1], 2); l.lin(12, 22, 6, 18, MADE[1], 2); l.lin(18, 22, 21, 17, MADE[1], 2);
    l.tubo(7, 14, 11, 18, U, 5); l.tubo(11, 18, 18, 15, U, 3); l.caja(18, 11, 4, 5, NEGRO, { r: 1 });
    l.el(6, 9, 4, 4, PIEL); l.r(4, 9, 3, 1, K); l.r(3, 11, 6, 1, CAST[0]);
    l.caja(2, 2, 9, 4, disc ? NEGRO : MAR, { r: 1 }); l.r(2, 6, 10, 1, K); l.r(5, 3, 2, 2, AM);
    l.lin(14, 4, 17, 4, CR); l.lin(17, 4, 14, 7, CR); l.lin(14, 7, 17, 7, CR); l.lin(19, 1, 22, 1, CR); l.lin(22, 1, 19, 3, CR); l.lin(19, 3, 22, 3, CR);
  };
  [['roja', ROJO], ['verde', VER], ['dorada', AMA], ['galaxia', R('1b1244 2d2170 4a37a6 9a7cf0')]].forEach(function (r) {
    I['ropa_' + r[0]] = function (l) {
      var T = r[1];
      l.el(12, 7, 6.5, 6, T);
      l.pol([[6, 8], [18, 8], [23, 17], [19, 20], [18, 15], [18, 23], [6, 23], [6, 15], [5, 20], [1, 17]], T);
      l.el(12, 7, 3.5, 3.5, K, { g: 0 }); l.el(12, 8.5, 2.5, 2, T[0], { g: 0 });
      l.caja(8, 17, 8, 4, T[0], { g: 0 }); l.lin(10, 11, 10, 15, CR); l.lin(14, 11, 14, 15, CR);
      if (r[0] === 'galaxia') [[8, 4, CR], [16, 12, '#ff9db0'], [7, 13, '#7ee0c8'], [17, 19, CR], [12, 16, '#7ee0c8'], [4, 16, CR], [11, 2, '#ff9db0'], [9, 22, CR]].forEach(function (p) { l.p(p[0], p[1], p[2]); });
      if (r[0] === 'dorada') { l.r(17, 3, 1, 5, '#ffffff'); l.r(15, 5, 5, 1, '#ffffff'); }
    };
  });
  Object.keys(MASCOTAS).forEach(function (id) {
    I['mas_' + id] = function (l) { MASCOTAS[id]({ p: function () { return l.p.apply(l, arguments); }, r: function () { return l.r.apply(l, arguments); }, el: function (a, b, c, d, e, f) { l.el(a, b + 1, c, d, e, f); }, pol: function (p, c, o) { l.pol(p.map(function (q) { return [q[0], q[1] + 1]; }), c, o); }, caja: function (a, b, c, d, e, f) { l.caja(a, b + 1, c, d, e, f); }, lin: function (a, b, c, d, e, f) { l.lin(a, b + 1, c, d + 1, e, f); }, tubo: function (a, b, c, d, e, f) { l.tubo(a, b + 1, c, d + 1, e, f); } }, 0); };
  });
  I.ad_neon = function (l) {
    l.caja(1, 2, 22, 19, NEGRO, { r: 4 }); l.r(7, 21, 2, 3, GRIS[1]); l.r(15, 21, 2, 3, GRIS[1]);
    [[5, 15, 4, 7], [4, 7, 8, 11], [8, 11, 11, 5], [12, 5, 15, 11], [15, 11, 19, 7], [19, 7, 18, 15], [18, 15, 5, 15]].forEach(function (s) { l.lin(s[0], s[1], s[2], s[3], '#ff9db0', 2); });
    l.lin(6, 18, 17, 18, '#7ee0c8', 2);
  };
  I.ad_flamenco = function (l) {
    l.tubo(14, 15, 14, 22, ROSA, 1); l.tubo(17, 15, 20, 18, ROSA, 1); l.tubo(20, 18, 17, 20, ROSA, 1); l.tubo(11, 22, 14, 22, ROSA, 1);
    l.el(15, 13, 7, 4.5, ROSA, { brillo: 1 }); l.pol([[19, 10], [23, 14], [19, 16]], ROSA);
    l.tubo(10, 12, 7, 8, ROSA, 3); l.tubo(7, 8, 9, 4, ROSA, 3); l.el(9, 4, 3.5, 3.2, ROSA);
    l.pol([[6, 3], [3, 5], [4, 9], [6, 6]], CREMA); l.r(3, 7, 2, 3, K); l.r(8, 3, 2, 2, K);
  };
  I.ad_estatua = function (l) {
    l.caja(5, 17, 14, 6, GRIS, { r: 1 }); l.caja(9, 19, 6, 2, AMA, { g: 0 });
    l.caja(7, 11, 10, 6, AMA, { r: 3, brillo: 1 }); l.el(12, 7, 6, 6, AMA, { brillo: 1 });
    l.el(12, 8, 3.5, 3.5, AMA[2]); l.r(10, 7, 1, 2, AMA[0]); l.r(13, 7, 1, 2, AMA[0]); l.r(11, 10, 3, 1, AMA[0]);
    l.r(20, 2, 1, 5, '#ffffff'); l.r(18, 4, 5, 1, '#ffffff');
  };

  // ---------- viñetas (112x80) ----------
  var V = k.VINETAS, sLz = k.sLz, sBusto = k.sBusto;
  function onda(t, f, a) { return Math.round(Math.sin(t * f) * a); }
  V.etapa7a = ['#6a4cff', function (q, t, disc) {
    q.drawImage(sLz('L7sillonV', 112, 80, function (l) {
      var CUERO = R('6a1830 9c2438 c8343c ee6a5a');
      l.caja(17, 3, 78, 84, AMA, { r: 26, brillo: 1, k: 2 }); l.caja(21, 7, 70, 80, CUERO, { r: 23, trama: 1, k: 3 });
      [[31, 22], [45, 14], [67, 14], [81, 22], [27, 40], [85, 40]].forEach(function (p) { l.r(p[0] - 2, p[1] - 2, 4, 4, CUERO[0]); l.r(p[0] - 1, p[1] - 1, 2, 2, AM); });
    }), 0, 0);
    var r = Math.sin(t * 1.4) > 0.5 ? 1 : 0;
    q.drawImage(sBusto('prota', { boca: 'sonrisa', cejas: 'enfado', ojos: 'medio', disc: disc }), 24, 6 + r);
    q.drawImage(sLz('L7brazosV', 112, 80, function (l) {
      var CUERO = R('6a1830 9c2438 c8343c ee6a5a');
      l.caja(1, 50, 25, 34, CUERO, { r: 11, trama: 1 }); l.caja(86, 50, 25, 34, CUERO, { r: 11, trama: 1 });
      l.el(13, 57, 10, 6, AMA, { brillo: 1 }); l.el(99, 57, 10, 6, AMA, { brillo: 1 });
    }), 0, 0);
    q.drawImage(sLz('L7gatoV' + (k.parpadea(t, 8, false) ? 1 : 0), 62, 34, function (l) {
      var P = R('707092 9c9cb8 d0d0e2 ffffff');
      l.tubo(48, 28, 58, 12, P, 5);
      l.el(36, 23, 19, 11, P, { trama: 1 }); l.lin(38, 13, 41, 19, P[0], 2); l.lin(46, 15, 48, 21, P[0], 2);
      l.pol([[4, 12], [5, 1], [14, 7]], P); l.pol([[21, 7], [29, 1], [29, 13]], P); l.pol([[7, 9], [7, 5], [11, 8]], ROSA[2], { g: 0 }); l.pol([[23, 8], [27, 5], [26, 10]], ROSA[2], { g: 0 });
      l.el(17, 18, 14, 12, P, { trama: 1 });
      l.lin(9, 16, 13, 18, K, 2); l.lin(21, 18, 25, 16, K, 2); l.r(16, 21, 3, 2, ROSA[1]); l.lin(14, 25, 17, 23, K); l.lin(17, 23, 20, 25, K);
      l.lin(0, 20, 8, 22, CREMA[2]); l.lin(1, 26, 8, 24, CREMA[2]); l.lin(34, 20, 27, 22, CREMA[2]); l.lin(33, 26, 27, 24, CREMA[2]);
      l.r(13, 8, 2, 4, P[0]); l.r(17, 7, 2, 5, P[0]); l.r(21, 8, 2, 4, P[0]);
      l.caja(11, 27, 9, 6, P, { r: 3 }); l.caja(24, 27, 9, 6, P, { r: 3 });
    }), 24, 47);
    var m = onda(t, 3, 4);
    q.drawImage(sLz('L7manoV', 26, 18, function (l) {
      l.caja(10, 1, 15, 11, k.ropaProta(), { r: 4 }); l.caja(1, 4, 15, 9, PIEL, { r: 4 }); l.lin(4, 8, 4, 12, PIEL[0]); l.lin(8, 9, 8, 12, PIEL[0]); l.r(10, 6, 2, 6, AM);
    }), 60 + m, 48 + Math.abs(m >> 2));
    k.chispa(q, 8, 14); if (Math.sin(t * 2.2) > 0) k.chispa(q, 98, 26);
  }];
  V.etapa7b = ['#ff5a4e', function (q, t, disc) {
    var r = onda(t, 1.3, 1);
    q.drawImage(sLz('L7berV', 112, 80, function (l) {
      l.caja(20, 62, 72, 30, NEGRO, { r: 16, trama: 1 });
      l.pol([[42, 64], [70, 64], [56, 80]], CREMA, { g: 0 }); l.pol([[53, 66], [59, 66], [61, 80], [51, 80]], ROJO, { g: 0 });
      l.lin(34, 66, 52, 80, NEGRO[3], 2); l.lin(78, 66, 60, 80, NEGRO[0], 2);
      berenjena(l, 56, 45, 1.55, { brilla: true });
    }), r, 0);
    q.drawImage(sLz('L7sombras', 112, 80, function (l) {
      var x, y;
      for (y = 0; y < 80; y++) for (x = 0; x < 112; x++) {
        var lado = Math.abs(x - 56) - (y * 0.16) - Math.sin(y * 0.21 + (x < 56 ? 0 : 2)) * 3;
        if (lado > 36) l.p(x, y, K); else if (lado > 32) l.p(x, y, '#3a1426'); else if (lado > 29 && (x + y) & 1) l.p(x, y, '#8f2a3c');
      }
      for (y = 12; y < 48; y += 9) for (x = 0; x < 20; x++) { var yy = y + (x >> 2); l.r(x, yy, 1, 2, '#8f2a3c'); l.r(111 - x, yy, 1, 2, '#8f2a3c'); }
    }), 0, 0);
    q.drawImage(sLz('L7purillo', 16, 14, function (l) { [1, 6, 11].forEach(function (x, i) { l.el(x + 2, 8 - i * 3, 2.5, 2.5, GRIS); }); }), 90, 46 + onda(t, 2, 2));
  }];
  V.tapadera = ['#1fb5a3', function (q, t, disc) {
    var r = (t % 0.5) < 0.25 ? 1 : 0;
    q.drawImage(sLz('L7lavadora', 66, 70, function (l) {
      l.caja(3, 3, 59, 63, CANA, { r: 7, k: 3 }); l.r(3, 17, 59, 2, GRIS[1]); l.caja(8, 7, 20, 7, TEAL, { r: 2 }); l.el(44, 10, 4, 4, GRIS, { brillo: 1 }); l.el(55, 10, 2.5, 2.5, ROJO);
      l.el(32, 42, 21, 21, GRIS, { brillo: 1 }); l.el(32, 42, 16, 16, AZUL, { trama: 1 });
      [[26, 47], [37, 50], [33, 38]].forEach(function (p, i) { l.pol([[p[0] - 7, p[1] - 2 + i], [p[0] + 6, p[1] - 6 + i * 2], [p[0] + 8, p[1] + 1 + i], [p[0] - 5, p[1] + 5]], VER); l.el(p[0], p[1], 2, 2, CREMA, { g: 0 }); });
      l.lin(21, 36, 27, 30, '#ffffff', 2); l.p(20, 40, '#ffffff');
      l.caja(7, 65, 8, 4, NEGRO); l.caja(50, 65, 8, 4, NEGRO);
    }), 23 + r, 10);
    q.drawImage(sLz('L7espuma', 112, 40, function (l) {
      var B = R('b8dce2 e0f4f4 ffffff ffffff');
      [[10, 33, 11], [24, 36, 9], [97, 33, 12], [84, 37, 8], [40, 39, 7], [70, 39, 7], [3, 38, 8], [108, 38, 8]].forEach(function (p) { l.el(p[0], p[1], p[2], p[2] * 0.8, B); });
      [[14, 24, -0.4], [95, 22, 0.4], [28, 33, 0.2], [80, 32, -0.3]].forEach(function (p) {
        var c = Math.cos(p[2]), s = Math.sin(p[2]);
        l.pol([[-10, -5], [10, -5], [10, 5], [-10, 5]].map(function (a) { return [p[0] + a[0] * c - a[1] * s, p[1] + a[0] * s + a[1] * c]; }), R('1a8e86 3fbf8a 9bd45c d6e862'));
        l.el(p[0], p[1], 3, 3, CREMA);
      });
      [[8, 17, 3], [22, 27, 4], [101, 27, 3], [90, 14, 2.5], [33, 39, 3]].forEach(function (p) { l.el(p[0], p[1], p[2], p[2], B); });
    }), 0, 40 + r);
    var billete = sLz('L7billV', 18, 11, function (l) { l.caja(1, 1, 15, 8, R('1a8e86 3fbf8a 9bd45c d6e862'), { r: 1 }); l.el(8.5, 5, 2.5, 2.5, CREMA); });
    [[6, 14], [90, 8], [96, 30], [8, 36]].forEach(function (p, i) { q.drawImage(billete, p[0] + onda(t + i, 1.7, 3), p[1] + onda(t + i * 2, 2.3, 2)); });
    k.chispa(q, 24, 6); if (Math.sin(t * 3) > 0) k.chispa(q, 82, 24);
  }];
  function sFlagV(f) {
    return sLz('L7flag' + f, 40, 76, function (l) {
      l.lin(5, 3, 5, 74, K, 4); l.lin(5, 3, 5, 74, CREMA[1], 2); l.el(5.5, 3, 3, 3, AMA, { brillo: 1 });
      l.pol([[8, 5], [18, 3 + f * 2], [28, 8 - f * 2], [38, 5 + f], [36, 25 + f], [27, 28 - f * 2], [18, 23 + f * 2], [8, 26]], ROJO, { trama: 1 });
      l.mat(16, 10, ['y...y...y', 'yy.yyy.yy', 'yyyyyyyyy', 'yyyyyyyyy', '.yyyyyyy.', 'ooooooooo'], { y: AM, o: AMA[0] });
    });
  }
  V.asalto_gana = ['#ffc83d', function (q, t, disc) {
    var r = (t % 0.8) < 0.4 ? 1 : 0;
    q.drawImage(sLz('L7monte', 112, 26, function (l) {
      l.el(56, 30, 60, 17, VER, { trama: 1 }); l.el(56, 27, 24, 8, OLI);
      [[20, 20], [88, 19], [36, 17], [76, 22], [10, 24]].forEach(function (p) { l.r(p[0], p[1], 3, 1, VER[3]); l.r(p[0] + 1, p[1] - 1, 1, 1, VER[3]); });
    }), 0, 56);
    q.drawImage(sMaton(0, disc, false), 7, 17 - r);
    q.drawImage(sMaton(1, disc, false), 78, 18 - (1 - r));
    q.drawImage(sFlagV((t % 0.9) < 0.45 ? 0 : 1), 52, 0);
    q.drawImage(sLz('L7protaGana' + disc, 32, 60, k.hazProta({ brazoD: [25, 33], brazoI: [4, 26], boca: null })), 31, 17);
    q.drawImage(sLz('L7punoG', 8, 8, function (l) { l.el(4, 4, 3, 3, PIEL); }), 53, 49);
    var conf = [CO, TQ, AZ, MO, '#ffffff'];
    for (var i = 0; i < 26; i++) { q.fillStyle = conf[i % 5]; q.fillRect((azar(i) * 108) | 0, ((azar(i + 40) * 60 + t * 9) % 62) | 0, 2, i % 3 ? 2 : 3); }
  }];
  V.asalto_pierde = ['#2f6bff', function (q, t, disc) {
    var r = onda(t, 1.1, 2);
    q.drawImage(sBusto('prota', { boca: 'pena', cejas: 'pena', my: 1, disc: disc }), 24 + r, 17);
    q.drawImage(sLz('L7golpes', 64, 66, function (l) {
      // ojo morado sobre el ojo derecho y tirita en la frente
      for (var y = 18; y < 40; y++) for (var x = 30; x < 52; x++) { var d = Math.hypot((x - 40) / 8, (y - 28.5) / 7.5); if (d >= 0.72 && d < 1.12) l.p(x, y, d > 0.95 ? '#5038c4' : '#7436a6'); }
      var T = R('b9761f e6b890 f7d8b0 fff4dc');
      l.pol([[14, 21], [18, 15], [32, 23], [28, 29]], T);
      l.pol([[20, 20], [23, 17], [27, 22], [24, 25]], CREMA, { g: 0 }); [[17, 19], [19, 21], [28, 24], [29, 26]].forEach(function (p) { l.p(p[0], p[1], T[0]); });
      l.el(46, 40, 3.5, 2, ROSA[1], { g: 0 });
    }), 24 + r, 17);
    var est = sLz('L7estre', 11, 11, function (l) { l.pol([[5.5, 0.5], [7, 4], [10.5, 4.5], [8, 7], [9, 10.5], [5.5, 8.5], [2, 10.5], [3, 7], [0.5, 4.5], [4, 4]], AMA, { k: 1 }); });
    for (var i = 0; i < 4; i++) { var a = t * 1.8 + i * Math.PI / 2; q.drawImage(est, Math.round(50 + r + Math.cos(a) * 36), Math.round(5 + Math.sin(a) * 5)); }
  }];
  V.final = ['#1fb5a3', function (q, t, disc) {
    var r = Math.sin(t * 5) > 0.6 ? 1 : 0;
    q.drawImage(sLz('L7llora', 112, 80, function (l) {
      l.caja(24, 60, 64, 32, MAR, { r: 16, trama: 1 }); l.pol([[46, 62], [66, 62], [56, 76]], CREMA, { g: 0 });
      berenjena(l, 56, 36, 1.6, { llora: true, sombrero: false });
    }), 0, r);
    var lag = sLz('L7lagrima', 9, 13, function (l) { l.pol([[4.5, 1], [8, 8], [4.5, 12], [1, 8]], R('2f48b8 2f6bff 7aa6ff d0ecd8'), { k: 1 }); l.p(3, 7, '#ffffff'); });
    for (var i = 0; i < 3; i++) {
      var f = (t * 0.8 + i / 3) % 1, y = Math.round(34 + f * 34);
      q.drawImage(lag, Math.round(38 - 4 - f * 14), y); q.drawImage(lag, Math.round(65 + 4 + f * 14), y);
    }
    q.drawImage(sLz('L7ofrece', 72, 30, function (l) {
      sombrero(l, 36, 19, 1.35, R('5c3a2a 8a5a34 b88350 d9a86c'));
      l.caja(5, 14, 13, 11, BER, { r: 4 }); l.caja(54, 14, 13, 11, BER, { r: 4 });
      [9, 13].forEach(function (x) { l.lin(x, 15, x, 19, BER[0]); l.lin(x + 49, 15, x + 49, 19, BER[0]); });
    }), 20, 51 + r);
  }];
  V.ciudad = ['#2f6bff', function (q, t, disc) {
    q.drawImage(sLz('L7amanecer', 112, 80, function (l) {
      k.degradado(l, 0, 58, ['#40508a', '#a86ca8', '#e0808e', '#ffa878', '#ffd08a']);
      l.el(74, 46, 15, 15, AMA, { g: 0 }); l.el(74, 46, 10, 10, '#ffe58a', { g: 0 });
      [[18, 10, 11], [90, 16, 13]].forEach(function (n) { var c = R('d9708c ff9db0 ffd0d8 fff4dc'); l.el(n[0], n[1], n[2], 3, c, { g: 0 }); l.el(n[0] - 3, n[1] - 2, n[2] * 0.5, 3, c, { g: 0 }); });
      var T = ['#5a4680', '#3b2a86', '#7a5a94'];
      [[38, 36, 9], [46, 26, 8], [55, 38, 10], [66, 45, 9], [76, 30, 7], [84, 20, 9], [94, 34, 8], [102, 40, 10], [28, 44, 11]].forEach(function (b, i) {
        l.r(b[0], b[1], b[2], 62 - b[1], T[i % 3]); l.r(b[0], b[1], b[2], 1, '#e0808e');
        for (var y = b[1] + 3; y < 56; y += 5) for (var x = b[0] + 2; x < b[0] + b[2] - 2; x += 4) if (azar(x * y) < 0.45) l.r(x, y, 2, 2, AM);
      });
      l.lin(88, 20, 88, 12, '#3b2a86'); l.el(88.5, 11, 2, 2, '#3b2a86', { g: 0 });
      l.r(0, 58, 112, 6, '#40508a'); for (var x = 62; x < 88; x += 3) l.r(x, 59 + (x % 4), 4, 1, AM);
      l.r(0, 64, 112, 16, VER[1]); l.el(26, 82, 44, 18, VER, { trama: 1 });
    }), 0, 0);
    // el prota de espaldas, con la maleta al lado
    q.drawImage(sLz('L7espaldas', 40, 56, function (l) {
      var T = k.ropaProta();
      l.caja(12, 40, 7, 13, MAR); l.caja(21, 40, 7, 13, MAR); l.caja(10, 51, 9, 4, GRIS, { r: 2 }); l.caja(21, 51, 9, 4, GRIS, { r: 2 });
      l.caja(8, 24, 24, 21, T, { r: 8, trama: 1 }); l.tubo(10, 28, 6, 41, T, 4); l.tubo(30, 28, 34, 40, T, 4); l.el(6, 43, 2.5, 2.5, PIEL); l.el(34, 42, 2.5, 2.5, PIEL);
      l.el(20, 15, 13, 13, T, { trama: 1 }); l.lin(20, 4, 20, 22, T[0]); l.caja(13, 25, 14, 4, T, { r: 2 });
    }), 14, 22 + (Math.sin(t * 1.5) > 0.5 ? 1 : 0));
    q.drawImage(sLz('L7maleta', 26, 24, function (l) {
      l.lin(9, 3, 16, 3, K, 3); l.r(9, 3, 2, 4, K); l.r(15, 3, 2, 4, K);
      l.caja(2, 6, 22, 16, NAR, { r: 4, k: 2 }); l.r(6, 7, 2, 15, MADE[1]); l.r(18, 7, 2, 15, MADE[1]); l.el(12.5, 13, 3, 3, TEAL); l.r(10, 17, 7, 3, CREMA[1]);
    }), 47, 55);
    var paj = k.ICO_PAJARO(Math.sin(t * 2) > 0 ? 1 : 0);
    q.drawImage(paj, Math.round((t * 6) % 140) - 14, 12 + onda(t, 3, 2));
  }];
  V.logro = ['#ff5a4e', function (q, t, disc) {
    q.drawImage(sLz('L7trofeoV', 76, 76, function (l) { trofeo(l, 3, 2, 2); }), 18, 6 + onda(t, 2, 2));
    var conf = [AM, TQ, AZ, MO, '#ffffff', '#ff9db0'];
    for (var i = 0; i < 46; i++) {
      var x = ((azar(i) * 110 + Math.sin(t * 2 + i) * 3) | 0), y = ((azar(i + 70) * 82 + t * 13) % 82) | 0;
      if (x > 30 && x < 80 && y > 12) continue;
      q.fillStyle = K; q.fillRect(x - 1, y - 1, i % 2 ? 4 : 5, i % 2 ? 5 : 4); q.fillStyle = conf[i % 6]; q.fillRect(x, y, i % 2 ? 2 : 3, i % 2 ? 3 : 2);
    }
    k.chispa(q, 22, 14); if (Math.sin(t * 3) > 0) k.chispa(q, 82, 52); k.chispa(q, 86, 16);
  }];
})();

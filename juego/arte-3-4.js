/* Arte de "Del banco al búnker": lugares 3 (EL PISO) y 4 (LA NAVE). Se carga después de arte.js. */
(function () {
  'use strict';
  var A = window.TrapiArte, k = A.KIT;
  var W = k.W, H = k.H, K = k.K, CR = k.CR, AM = k.AM, CO = k.CO, TQ = k.TQ;
  var Lz = k.Lz, cv = k.cv, cl = k.cl, azar = k.azar, R = k.R;
  var PIEL = k.PIEL, PIEL2 = k.PIEL2, CAST = k.CAST, NEGRO = k.NEGRO, CANA = k.CANA, ROJO = k.ROJO, NAR = k.NAR, AMA = k.AMA, VER = k.VER, OLI = k.OLI,
    TEAL = k.TEAL, AZUL = k.AZUL, MAR = k.MAR, MORA = k.MORA, ROSA = k.ROSA, MADE = k.MADE, GRIS = k.GRIS, CREMA = k.CREMA;
  var CARTON = R('8a5a34 b88350 d9a86c eec48a'), ACERO = R('2c3050 434a6e 5d6690 8a93b8'), BARRO = R('8f3f2a c2603a e08250 f5a674');

  // ---------- personajes ----------
  // cara fija de toda la vida: señor con boina
  function hazBoina(parp) {
    return function (l) {
      k.persona(l, {
        dy: 2, ropa: MADE, pant: NEGRO, zap: NEGRO, parpadeo: parp, pelo: CANA,
        extra: function (l, cab, tor) {
          l.el(16, cab - 8, 11, 4.5, ACERO); l.r(15, cab - 14, 2, 2, K);
          l.mat(10, cab + 3, ['..kkk..kkk..', '.kkkkkkkkkk.', 'kk...kk...kk'], { k: CANA[1] });
          l.r(15, tor + 1, 2, 12, CREMA[1]); l.p(17, tor + 4, AM); l.p(17, tor + 9, AM);
        }
      });
    };
  }
  function fijo(i, parp) { return i === 2 ? cv('L3boina' + parp, 32, 60, hazBoina(parp)) : k.spr('c' + (i + 1), { parpadeo: parp }); }
  var MONOS = [
    { ropa: TEAL, piel: PIEL, gorro: AMA, pelo: CAST },
    { ropa: AZUL, piel: PIEL2, gorro: ROJO, pelo: NEGRO },
    { ropa: NAR, piel: PIEL, gorro: CANA, pelo: ROJO }
  ];
  function hazCurro(i, o) {
    var m = MONOS[i];
    return function (l) {
      k.persona(l, {
        piel: m.piel, ropa: m.ropa, pant: m.ropa, zap: NEGRO, parpadeo: o.parpadeo, pelo: m.pelo, dy: i === 1 ? -2 : i === 2 ? 2 : 0,
        boca: o.boca, brazoD: o.saluda ? [28, 20] : i === 1 && o.caja ? [21, 39] : undefined, brazoI: i === 1 && o.caja ? [9, 39] : undefined,
        extra: function (l, cab, tor) {
          l.r(11, tor, 2, 8, CREMA[1]); l.r(19, tor, 2, 8, CREMA[1]); l.caja(12, tor + 6, 8, 6, m.ropa, { r: 1 });
          l.p(12, tor + 6, AM); l.p(19, tor + 6, AM); l.r(10, 43, 12, 2, NEGRO[1]);
          if (i === 2) { l.el(7, cab, 3, 5, m.pelo); l.el(25, cab, 3, 5, m.pelo); }
          l.forma(7, cab - 12, 25, cab - 4, function (a, b) { var u = (a - 16) / 9, v = (b - cab + 4) / 8; return u * u + v * v <= 1 && b < cab - 4; }, m.gorro);
          l.caja(8, cab - 6, 18, 3, m.gorro, { r: 1 });
          if (i === 0) l.mat(12, cab + 6, ['kk....kk', '.kkkkkk.'], { k: CAST[1] });
          if (i === 1 && o.caja) { k.cajaCarton(l, 8, tor + 7, 16, 11); l.el(8, 40, 2.2, 2.2, m.piel); l.el(24, 40, 2.2, 2.2, m.piel); }
        }
      });
    };
  }
  function curro(i, o) { return cv('L3cu' + i + JSON.stringify(o), 32, 60, hazCurro(i, o)); }
  function peloPunta(l, cx, cy, r, col) {
    var pts = [], n = 11;
    for (var i = 0; i <= n * 2; i++) {
      var a = Math.PI * 0.82 + i * (Math.PI * 1.36) / (n * 2), q = i & 1 ? r * 1.62 : r * 1.02;
      pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    l.pol(pts, col);
  }
  function hazChispas(o) {
    return function (l) {
      var mono = R('2c3866 40508a 5d70ad 8a9bd0');
      k.persona(l, {
        ropa: mono, pant: mono, zap: AMA, parpadeo: o.parpadeo, boca: o.boca, pelo: NAR, brazoD: [27, 33],
        extra: function (l, cab, tor) {
          // pelo de punta alrededor y casco encima
          var b = new Lz(32, 60); peloPunta(b, 16, cab, 8.6, NAR);
          for (var j = 0; j < 60; j++) for (var i = 0; i < 32; i++) { var c = b.g(i, j); if (c && (j < cab - 5 || i < 9 || i > 23)) l.p(i, j, c); }
          l.forma(9, cab - 15, 23, cab - 8, function (a, b) { var u = (a - 16) / 7, v = (b - cab + 8) / 6.5; return u * u + v * v <= 1 && b < cab - 8; }, AMA);
          l.caja(8, cab - 9, 16, 2, AMA, { r: 1 }); l.r(15, cab - 14, 2, 4, AMA[3]);
          l.mat(12, cab + 3, ['.kk..kk.', 'kk.kk.kk'], { k: CAST[0] });
          // cinturón de herramientas
          l.caja(7, 40, 18, 3, MADE); l.caja(8, 42, 5, 6, MADE, { r: 1 }); l.r(9, 38, 1, 4, GRIS[2]); l.r(11, 39, 1, 3, ROJO[2]);
          l.caja(20, 42, 4, 5, MADE, { r: 1 }); l.r(21, 39, 2, 3, AMA[2]); l.r(15, 40, 3, 3, AM);
          l.lin(14, tor + 2, 18, tor + 5, AM); l.lin(18, tor + 5, 14, tor + 7, AM); l.lin(14, tor + 7, 18, tor + 11, AM);
          // destornillador en la mano
          l.r(27, 25, 2, 7, GRIS[3]); l.r(26, 30, 4, 4, ROJO[2]); l.r(26, 30, 4, 1, K);
        }
      });
    };
  }
  function chispas(o) { return cv('L3ch' + JSON.stringify(o), 32, 60, hazChispas(o)); }
  var RAYO_P = ['...yy', '..yy.', '.yy..', 'yyyy.', '..yy.', '.yy..', 'yy...'];
  function hazRayo(o) {
    return function (l) {
      var tra = R('5a1f40 8f2a3c cc3f45 ff7a5a');
      k.persona(l, {
        piel: PIEL2, ropa: tra, pant: NEGRO, zap: o.alas ? ROJO : CREMA, parpadeo: o.parpadeo, pelo: NEGRO, sentado: false,
        brazoD: o.manos ? o.manos[1] : undefined, brazoI: o.manos ? o.manos[0] : undefined,
        extra: function (l, cab, tor) {
          l.lin(10, tor + 1, 12, tor + 14, AM, 2); l.lin(22, tor + 1, 20, tor + 14, AM, 2);
          l.mat(14, tor + 4, RAYO_P, { y: AM });
          l.r(8, cab - 2, 2, 8, K); l.r(23, cab - 2, 2, 8, K); l.r(10, cab + 7, 13, 1, K);
          l.forma(6, cab - 13, 26, cab - 3, function (a, b) { var u = (a - 16) / 10, v = (b - cab + 3) / 10; return u * u + v * v <= 1 && b < cab - 3; }, AMA);
          l.caja(7, cab - 6, 18, 3, AMA, { r: 1 }); l.mat(14, cab - 12, RAYO_P.slice(0, 6), { y: ROJO[1] });
          l.r(10, cab - 9, 2, 2, '#ffffff');
          if (o.alas) [0, 1].forEach(function (s) { var x = s ? 25 : 7, d = s ? 1 : -1; l.pol([[x, 55], [x + d * 6, 49], [x + d * 5, 52], [x + d * 7, 53], [x + d * 4, 56]], CANA, { k: 1 }); });
        }
      });
    };
  }
  function rayo(o) { return cv('L3ra' + JSON.stringify(o), 32, 60, hazRayo(o)); }
  function mochilaReparto(l, x, y) { l.caja(x, y, 14, 16, TEAL, { r: 3 }); l.r(x + 2, y + 4, 10, 1, TEAL[0]); l.mat(x + 5, y + 6, RAYO_P.slice(0, 7), { y: AM }); }

  // ---------- vehículos (64x52, apoyados en y=50) ----------
  function rueda(l, x, y, r) { l.el(x, y, r, r, NEGRO); l.el(x, y, r * 0.5, r * 0.5, GRIS, { g: 0 }); l.p(x, y, K); }
  function vehiculo(tr, parp) {
    return cv('L3veh' + tr + parp, 68, 62, function (l) {
      var ra = function (o, x, y) { var b = new Lz(32, 60); hazRayo(o)(b); l.pon(b, x, y); };
      if (tr <= 0) { mochilaReparto(l, 20, 30); ra({ parpadeo: parp, alas: true }, 26, 3); return; }
      if (tr === 1) {
        mochilaReparto(l, 18, 27);
        ra({ parpadeo: parp, manos: [[18, 35], [29, 34]] }, 22, -1);
        l.tubo(50, 54, 55, 34, GRIS, 3); l.tubo(52, 33, 60, 33, NEGRO, 2);
        l.caja(18, 54, 36, 3, ROJO, { r: 1 }); rueda(l, 18, 57, 4.5); rueda(l, 53, 57, 4.5);
      } else if (tr === 2) {
        ra({ parpadeo: parp, manos: [[19, 37], [30, 33]] }, 18, -2);
        mochilaReparto(l, 8, 22);
        l.pol([[10, 42], [26, 37], [36, 44], [46, 36], [52, 38], [50, 52], [22, 54]], ROJO, { brillo: 1 });
        l.caja(19, 37, 18, 5, NEGRO, { r: 2 }); l.tubo(52, 50, 47, 32, GRIS, 3); l.tubo(42, 31, 50, 30, NEGRO, 2);
        l.el(53, 37, 4, 4, AMA, { brillo: 1 }); l.mat(29, 44, RAYO_P, { y: AM });
        l.caja(4, 50, 16, 3, GRIS, { r: 1 }); rueda(l, 14, 52, 8); rueda(l, 54, 52, 8);
      } else if (tr === 3) {
        var cab = new Lz(32, 60); hazRayo({ parpadeo: parp })(cab);
        l.caja(2, 16, 46, 36, CREMA, { r: 4, k: 2 });
        l.pol([[46, 24], [58, 24], [66, 36], [66, 52], [46, 52]], CREMA);
        l.pol([[48, 27], [57, 27], [62, 36], [48, 36]], AZUL);
        // Rayo al volante, en la ventanilla
        l.caja(45, 25, 18, 16, MAR, { r: 2 });
        for (var j = 0; j < 16; j++) for (var i = 0; i < 18; i++) { var c = cab.g(i + 7, j + 6); if (c && i > 0 && j > 0 && i < 17 && j < 15) l.p(45 + i, 25 + j, c); }
        l.r(2, 38, 45, 5, ROJO[2]); l.r(2, 43, 45, 1, ROJO[0]); l.mat(20, 21, ['......yyy', '....yyy..', '..yyy....', 'yyyyyyy..', '....yyy..', '..yyy....', 'yyy......'], { y: AMA[1] });
        l.caja(63, 40, 4, 5, AMA, { r: 1 }); l.r(48, 44, 4, 1, K); l.caja(1, 50, 66, 4, NEGRO, { r: 1 });
        rueda(l, 15, 53, 7.5); rueda(l, 54, 53, 7.5);
      } else {
        ra({ parpadeo: parp, manos: [[14, 36], [19, 36]] }, 34, 3);
        l.caja(46, 35, 12, 8, NEGRO, { r: 2 }); l.r(49, 37, 2, 2, TQ); l.r(53, 37, 2, 2, CO); l.lin(52, 34, 52, 30, K);
      }
    });
  }
  function dron(f) {
    return cv('L3dron' + f, 44, 34, function (l) {
      [7, 37].forEach(function (x) { l.r(x - (f ? 7 : 3), 2, f ? 14 : 6, 2, CANA[1]); l.r(x - 1, 3, 2, 4, K); });
      l.tubo(7, 9, 37, 9, GRIS, 2); l.caja(14, 6, 16, 9, ROJO, { r: 4 }); l.el(22, 10, 3, 3, AZUL, { brillo: 1 });
      l.lin(17, 15, 15, 21, K); l.lin(27, 15, 29, 21, K); k.cajaCarton(l, 14, 20, 17, 12);
    });
  }

  // ---------- objetos sueltos ----------
  function macetita(n, disc) { // tiesto pequeño 12x17
    return cv('L3tie' + n + disc, 12, 17, function (l) {
      l.pol([[2, 10], [10, 10], [9, 16], [3, 16]], BARRO); l.caja(1, 9, 9, 2, BARRO);
      l.r(5, 4, 1, 5, VER[2]); l.el(3.5, 6, 2.3, 1.6, VER, { k: 1 }); l.el(8.5, 5, 2.3, 1.6, VER, { k: 1 });
      var flor = disc ? [ROJO, AMA, ROSA][n % 3] : n % 2 ? OLI : VER;
      l.el(5.5, 3, 2.4, 2.4, flor, { k: 1 });
    });
  }
  function gato() {
    return cv('L3gato', 24, 21, function (l) {
      l.tubo(17, 14, 21, 6, NAR, 3); l.el(12, 14, 7, 5, NAR); l.el(8, 8, 6, 5, NAR);
      l.pol([[2, 6], [3, 0], [7, 4]], NAR, { k: 1 }); l.pol([[9, 4], [13, 0], [14, 6]], NAR, { k: 1 });
      l.r(5, 7, 1, 2, K); l.r(10, 7, 1, 2, K); l.r(7, 10, 2, 1, ROSA[2]); l.lin(12, 12, 14, 16, NAR[0]); l.lin(16, 12, 17, 15, NAR[0]); l.r(7, 17, 4, 2, CREMA[2]);
    });
  }
  function papelito(n) { // nota de pedido 9x11
    return cv('L3nota' + n, 10, 12, function (l) {
      var c = [AMA, ROSA, k.PAL][n % 3];
      l.caja(1, 2, 7, 8, c, { r: 0 }); l.r(3, 1, 3, 2, CO); l.r(3, 5, 4, 1, K); l.r(3, 7, 3, 1, K);
    });
  }
    function nPedidos(v) { return cl(v.pedidos | 0, 0, 3); }
  function nFijos(n) { return n >= 10 ? 3 : n >= 5 ? 2 : n >= 1 ? 1 : 0; }

  function guardiaSil(disc) {
    return cv('L3sil' + disc, 32, 60, function (l) {
      var b = new Lz(32, 60); k.hazGuardia(disc, {})(b);
      for (var i = 0; i < b.d.length; i++) if (b.d[i]) l.d[i] = '#4a3a5e';
    });
  }
  function guardia(ctx, v, x, y, t, red, flip) {
    var paso = !red ? (((v.guardia.p * 40) | 0) & 1) * 2 : 0;
    k.sombra(ctx, x + 16, y + 57, 26);
    ctx.drawImage(k.spr('guardia', { paso: paso }, !!v.discreto), x, y - (paso ? 1 : 0));
  }
  // redada cómica: dos guardias entran, cargan una caja y se van
  function redada(ctx, v, t, red, desde, destino, y) {
    if (v.redada == null) return;
    var p = cl(v.redada, 0, 1), disc = !!v.discreto;
    var luz = red ? 0 : ((t * 3) | 0) & 1;
    ctx.fillStyle = luz ? 'rgba(47,107,255,0.16)' : 'rgba(255,90,78,0.16)'; ctx.fillRect(0, 0, W, H);
    var caja = cv('L3bot', 20, 15, function (l) { k.cajaCarton(l, 1, 1, 18, 13); });
    for (var i = 1; i >= 0; i--) {
      var q = cl(p * 1.15 - i * 0.15, 0, 1), ida = q < 0.5, f = ida ? q * 2 : (1 - q) * 2;
      var x = Math.round(desde + (destino + (desde > destino ? i * 34 : -i * 34) - desde) * f), yy = y + i * 4;
      var paso = red ? 0 : (((q * 40) | 0) & 1) * 2;
      k.sombra(ctx, x + 16, yy + 57, 26);
      ctx.drawImage(k.spr('guardia', { paso: paso }, disc), x, yy - (paso ? 1 : 0));
      if (!ida) ctx.drawImage(caja, x + 6, yy + 30 - (paso ? 1 : 0));
    }
    k.alerta(ctx, 90, 4, t, red);
  }
  function venta(ctx, v, a, b) {
    if (v.vendiendo == null) return;
    var p = cl(v.vendiendo, 0, 1), disc = !!v.discreto;
    var bolsa = cv('L3bolsa' + disc, 14, 16, function (l) { k.hacerBolsa(l, 1, 1, disc); });
    var q = cl(p * 1.6, 0, 1), arco = Math.sin(q * Math.PI) * 18;
    ctx.drawImage(bolsa, Math.round(a.x + (b.x - a.x) * q - 6), Math.round(a.y + (b.y - a.y) * q - arco - 8));
    if (p > 0.45) {
      var r = cl((p - 0.45) / 0.55, 0, 1), mon = cv('L3mon', 11, 11, function (l) { k.hacerMoneda(l, 5.5, 5.5, 4.5); });
      ctx.drawImage(mon, Math.round(b.x + (a.x - b.x) * r - 5), Math.round(b.y - 6 + (a.y - b.y) * r - Math.sin(r * Math.PI) * 26));
    }
  }
  function cartelPrecio() {
    return cv('L3cart', 24, 20, function (l) { l.caja(1, 1, 21, 15, CREMA, { r: 2 }); k.hacerMoneda(l, 8, 8, 4); l.lin(14, 8, 19, 8, CO, 2); l.lin(17, 5, 20, 8, CO); l.lin(17, 12, 20, 8, CO); });
  }
  function saco() { return cv('L3saco', 22, 24, function (l) { k.hacerSaco(l, 1, 1); }); }
  function gotita(ctx, x, y) { ctx.fillStyle = '#7aa6ff'; ctx.fillRect(x, y, 1, 2); }

  // =====================================================================
  //  EL PISO
  // =====================================================================
  var POS3 = [[127, 74], [168, 74], [127, 138], [168, 138]]; // base de cada maceta
  function fondo3() {
    return cv('L3f', W, H, function (l) {
      var x, y;
      l.r(0, 0, W, 150, '#8a6488');
      for (y = 0; y < 146; y++) for (x = 0; x < W; x++) {
        if (x % 14 < 5) l.p(x, y, '#805a80');
        if ((x % 14 === 9) && (y % 16 === 4)) { l.p(x, y, '#b890b0'); l.p(x - 1, y + 1, '#b890b0'); l.p(x + 1, y + 1, '#b890b0'); l.p(x, y + 2, '#b890b0'); }
        if (y < 6 && ((x + y) & 1 || y < 3)) l.p(x, y, '#5a4068');
      }
      l.r(0, 145, W, 5, CREMA[0]); l.r(0, 145, W, 1, K); l.r(0, 150, W, 1, K);
      // parqué
      l.r(0, 151, W, H - 151, MADE[2]);
      for (y = 151; y < H; y += 9) {
        l.r(0, y + 8, W, 1, MADE[1]); l.r(0, y, W, 1, MADE[3]);
        for (x = (y * 17) % 37; x < W; x += 39) { l.r(x, y, 1, 9, MADE[0]); l.p(x + 3, y + 4, MADE[1]); }
      }
      l.r(0, 151, W, 2, MADE[1]);
      l.el(98, 209, 70, 13, TEAL, { trama: 1 }); l.el(98, 209, 58, 9, CREMA[1], { g: 0, k: 1 }); l.el(98, 209, 50, 7, TEAL[1], { g: 0 });
      // marco de la puerta
      l.caja(3, 60, 39, 90, CREMA, { r: 1 });
      // balcón: marco, barrio de noche
      l.caja(44, 12, 56, 108, CREMA, { r: 2 });
      var v = new Lz(48, 100);
      k.degradado(v, 0, 100, ['#1d2447', '#2c3866', '#40508a', '#7a5a94', '#c4748a']);
      [[5, 6], [14, 14], [26, 5], [42, 24], [8, 30], [33, 16], [20, 28]].forEach(function (p) { v.p(p[0], p[1], CR); });
      v.el(37, 13, 6, 6, CREMA, { g: 0 }); v.el(35, 11, 2, 2, CREMA[1], { g: 0 }); v.p(39, 15, CREMA[0]);
      [[0, 48, 14], [13, 38, 13], [25, 54, 11], [35, 42, 13]].forEach(function (b, i) {
        v.r(b[0], b[1], b[2], 100 - b[1], i & 1 ? '#3b2a66' : '#2c2250'); v.r(b[0], b[1], b[2], 1, '#5a4680');
        for (var j = b[1] + 4; j < 92; j += 7) for (var q = b[0] + 2; q < b[0] + b[2] - 2; q += 5) v.r(q, j, 2, 3, azar(q * j + i) < 0.3 ? AM : '#1d1b3e');
      });
      v.lin(18, 38, 18, 30, K); v.lin(15, 32, 21, 32, K);
      l.pon(v, 48, 16);
      l.r(47, 15, 50, 1, K); l.r(71, 16, 2, 100, CREMA[2]); l.r(70, 16, 1, 100, K); l.r(73, 16, 1, 100, K);
      // barandilla
      l.r(48, 94, 48, 3, K); l.r(48, 95, 48, 1, GRIS[2]);
      for (x = 50; x < 96; x += 5) { l.r(x, 97, 1, 19, K); l.r(x + 1, 97, 1, 19, GRIS[0]); }
      l.r(48, 115, 48, 2, K);
      // cortinas y barra
      l.caja(40, 9, 9, 100, ROJO, { r: 3 }); l.caja(95, 9, 8, 100, ROJO, { r: 3 }); l.lin(43, 14, 43, 100, ROJO[0]); l.lin(99, 14, 99, 100, ROJO[0]);
      l.r(40, 58, 9, 3, AM); l.r(95, 58, 8, 3, AM); l.caja(38, 7, 66, 3, MADE, { r: 1 });
      // estantería de cultivo
      l.caja(105, 6, 84, 140, MADE, { k: 3 });
      l.r(109, 10, 76, 132, '#2c2440');
      for (x = 114; x < 184; x += 10) l.r(x, 10, 1, 132, '#241d36');
      l.r(109, 10, 76, 2, K); l.r(109, 10, 2, 132, K);
      [74, 138].forEach(function (yy) { l.caja(107, yy, 80, 6, MADE, { k: 1 }); });
      l.caja(103, 3, 88, 6, MADE, { r: 2 }); l.caja(108, 146, 8, 5, MADE, { r: 1 }); l.caja(178, 146, 8, 5, MADE, { r: 1 });
      // mueble de la tele
      l.caja(64, 137, 36, 12, NEGRO, { r: 2 }); l.r(68, 141, 12, 4, NEGRO[0]); l.r(83, 141, 12, 4, NEGRO[0]); l.r(73, 142, 3, 1, AM); l.r(88, 142, 3, 1, AM);
      l.caja(66, 149, 4, 4, MADE); l.caja(94, 149, 4, 4, MADE);
    });
  }
  function tele(f, escondido) {
    return cv('L3tv' + f + escondido, 36, 30, function (l) {
      l.lin(12, 7, 7, 1, K); l.lin(20, 7, 26, 1, K); l.p(7, 1, AM); l.p(26, 1, AM);
      l.caja(2, 7, 32, 21, GRIS, { r: 4 }); l.caja(5, 10, 21, 15, NEGRO, { r: 2 });
      if (!escondido) {
        l.r(7, 12, 18, 12, f ? '#40508a' : '#1a8e86'); l.r(7, 20, 18, 4, f ? '#2c3866' : '#2f7a45');
        if (f) { l.el(19, 16, 3, 3, AMA, { k: 1 }); l.r(9, 18, 4, 3, ROSA[2]); } else { l.el(12, 17, 3, 3, NAR, { k: 1 }); l.r(17, 14, 6, 2, CR); }
        l.p(8, 13, '#ffffff'); l.p(9, 13, '#ffffff');
      } else l.lin(8, 13, 12, 17, NEGRO[2]);
      l.el(30, 14, 2, 2, AMA); l.el(30, 21, 2, 2, ROJO);
    });
  }
  function sofa() { // 84x46, el respaldo empieza en y=2
    return cv('L3sofa', 84, 46, function (l) {
      var t = R('1f4a3c 2f6a55 3f8a6a 6ab88a');
      l.caja(8, 2, 68, 26, t, { r: 8, k: 3 }); l.lin(31, 5, 31, 24, t[0]); l.lin(53, 5, 53, 24, t[0]);
      l.caja(8, 24, 68, 14, t, { r: 3 }); l.lin(31, 25, 31, 36, t[0]); l.lin(53, 25, 53, 36, t[0]); l.r(10, 25, 64, 1, t[3]);
      l.caja(1, 16, 13, 26, t, { r: 5 }); l.caja(70, 16, 13, 26, t, { r: 5 }); l.caja(10, 36, 64, 6, t, { r: 1 });
      l.r(6, 41, 5, 4, MADE[0]); l.r(73, 41, 5, 4, MADE[0]);
      // remiendo, costuras y muelle que se sale
      l.caja(56, 7, 13, 11, ROSA, { r: 1 }); [[57, 7], [62, 7], [66, 7], [57, 18], [62, 18], [66, 18]].forEach(function (p) { l.r(p[0], p[1], 2, 1, CR); });
      l.pol([[15, 27], [27, 29], [26, 33], [17, 32]], CREMA, { k: 1 }); l.lin(18, 29, 24, 31, CREMA[0]);
      l.lin(72, 17, 79, 14, GRIS[2]); l.lin(79, 14, 73, 11, GRIS[3]); l.lin(73, 11, 80, 8, GRIS[2]); l.lin(80, 8, 76, 4, GRIS[3]);
      l.lin(3, 24, 7, 28, t[0]); l.lin(7, 24, 3, 28, t[0]);
    });
  }
  function nevera(disc) {
    return cv('L3nev' + disc, 28, 68, function (l) {
      l.caja(1, 1, 25, 64, CANA, { r: 4, k: 2 }); l.r(2, 24, 24, 1, K); l.r(2, 25, 24, 1, CANA[0]);
      l.caja(4, 10, 3, 11, GRIS, { r: 1 }); l.caja(4, 28, 3, 14, GRIS, { r: 1 }); l.r(4, 64, 3, 3, K); l.r(20, 64, 3, 3, K);
      l.el(20, 7, 2.5, 2.5, ROJO); if (disc) l.el(12, 8, 3, 3, NAR); else l.el(12, 8, 3, 3, VER);
      l.p(23, 58, GRIS[1]); l.r(9, 61, 12, 1, GRIS[1]);
    });
  }
  function foto() { // polaroid de la clientela
    return cv('L3foto', 16, 16, function (l) {
      l.caja(1, 1, 13, 13, CREMA, { r: 1 }); l.r(3, 3, 10, 8, TQ);
      [[5, 6, ROJO], [10, 7, AZUL]].forEach(function (p) { l.el(p[0], p[1], 2, 2, PIEL, { k: 1 }); l.r(p[0] - 2, p[1] + 2, 5, 3, p[2][2]); });
    });
  }
  function puertaHoja() {
    return cv('L3puerta', 36, 87, function (l) {
      l.caja(1, 1, 33, 84, MADE); l.caja(6, 8, 23, 30, MADE, { r: 1 }); l.caja(6, 46, 23, 34, MADE, { r: 1 });
      l.el(7, 43, 2.5, 2.5, AMA, { brillo: 1 }); l.el(18, 4.5, 1.5, 1.5, NEGRO);
    });
  }
  function puertaAbierta() {
    return cv('L3pab', 36, 87, function (l) {
      l.r(1, 1, 33, 85, '#3b2a50'); l.r(1, 1, 33, 1, K); l.r(1, 1, 1, 85, K);
      l.r(3, 62, 31, 24, '#4a3a5e'); l.r(3, 62, 31, 1, '#5a4680');
      l.lin(17, 1, 17, 9, K); l.el(17, 12, 3.5, 3.5, AMA, { brillo: 1 });
      l.pol([[34, 1], [34, 86], [28, 80], [28, 6]], MADE);
    });
  }
  function riego3(n) {
    return cv('L3rie' + n, W, H, function (l) {
      function f(c, g) {
        var bot = n > 2 ? 139 : 75, i;
        l.lin(147, 14, 147, bot, c, g);
        for (i = 0; i < n; i++) { var p = POS3[i], x = p[0] + (i & 1 ? -14 : 14); l.lin(147, p[1] - 20, x, p[1] - 20, c, g); l.lin(x, p[1] - 20, x, p[1] - 12, c, g); l.lin(x, p[1] - 12, p[0] + (i & 1 ? -8 : 8), p[1] - 12, c, g); }
      }
      f(K, 3); f(TEAL[3], 1);
      l.caja(144, 12, 6, 6, TEAL, { r: 2 });
      for (var i = 0; i < n; i++) l.r(146, POS3[i][1] - 22, 3, 3, AM);
    });
  }
  function plantas3(v) { return (v.plantas || []).slice(0, 4); }
  function cliente3() { return { x: 30, y: 156 }; }
  function guardiaPos3(v) {
    var g = v.guardia; if (!g) return null;
    var p = cl(g.p || 0, 0, 1);
    return g.estado === 'aviso' ? { x: 6, y: 90, p: p, puerta: true } : { x: Math.round(-30 + p * 222), y: 157, p: p };
  }

  function escena3(ctx, v, t, red) {
    var n = v.niveles || {}, disc = !!v.discreto, cos = v.cosmeticos || {}, i;
    var pl = plantas3(v), esc = !!v.escondido, g = guardiaPos3(v), calor = cl(v.calor || 0, 0, 1);
    var fijos = esc ? 0 : nFijos(n.fijos || 0), luzN = cl((n.luz || 0) + 1, 1, 4);
    ctx.drawImage(fondo3(), 0, 0);
    // calor: luces de sirena por el barrio
    if (calor > 0.45) {
      var az = red ? 0 : ((t * 2) | 0) & 1;
      ctx.fillStyle = 'rgba(' + (az ? '47,107,255' : '255,90,78') + ',' + (0.14 + 0.3 * (calor - 0.45)).toFixed(3) + ')';
      ctx.fillRect(48, 76, 22, 18); ctx.fillRect(74, 76, 22, 18);
    }
    // Rayo de reparto, visto desde el balcón
    if (v.entrega != null) {
      ctx.save(); ctx.beginPath(); ctx.rect(48, 56, 48, 38); ctx.clip();
      var e = cl(v.entrega, 0, 1), ex = Math.round(28 + e * 84), mini = cv('L3mini', 22, 16, function (l) {
        l.el(11, 4, 3, 3, AMA); l.caja(9, 6, 6, 5, ROJO, { r: 1 }); l.caja(5, 5, 5, 5, TEAL, { r: 1 }); l.caja(6, 10, 13, 3, CREMA, { r: 1 }); rueda(l, 7, 13, 2.5); rueda(l, 18, 13, 2.5);
      });
      ctx.drawImage(mini, ex, 77); ctx.fillStyle = CR; ctx.fillRect(ex - 8, 83, 7, 1); ctx.fillRect(ex - 5, 87, 5, 1); ctx.restore();
    }
    // tiestos en la barandilla y colgados
    var nt = n.tiestos || 0;
    for (i = 0; i < Math.min(nt, 8); i++) {
      var tx = [50, 61, 73, 84, 50, 61, 73, 84][i], ty = i < 4 ? 78 : 95;
      ctx.drawImage(macetita(i, disc), tx, ty);
    }
    if (nt) k.brillar(ctx, v, 'tiestos', 50, 78, 46, nt > 4 ? 40 : 17);
    if (n.silbido > 0) {
      var salto = !red && ((t + 2) % 6.3) < 0.25 ? 2 : 0;
      ctx.drawImage(k.ICO_PAJARO(k.parpadea(t, 7, red) ? 0 : 1), 78, 65 - salto - (nt > 0 ? 8 : -17));
      k.brillar(ctx, v, 'silbido', 78, 66, 14, 12);
    }
    // tele
    var canal = red ? 0 : ((t / 4.5) | 0) & 1;
    ctx.drawImage(tele(canal, esc), 64, 109);
    // pared de la izquierda
    if (n.ventilacion > 0) {
      var gira = !red && ((t + 1) % 7) < 1.4;
      ctx.drawImage(k.sprVentilador(gira ? (t * 12 | 0) % 2 : 0), 3, 5);
      k.brillar(ctx, v, 'ventilacion', 5, 7, 24, 24);
    }
    ctx.drawImage(cv('L3cuadro', 24, 22, function (l) { l.caja(1, 1, 21, 19, AMA, { r: 1 }); l.r(4, 4, 16, 13, '#7aa6ff'); l.pol([[4, 17], [9, 9], [13, 14], [16, 11], [20, 17]], VER, { g: 0 }); l.r(15, 6, 3, 3, CR); }), 12, 33);
    if (n.labia >= 1) ctx.drawImage(cartelPrecio(), 17, 62);

    // puerta
    var abierta = !esc && (fijos > 0 || (g && g.puerta));
    ctx.drawImage(abierta ? puertaAbierta() : puertaHoja(), 5, 63);
    if (g && g.puerta) {
      var ab = Math.round(8 + g.p * 24);
      ctx.fillStyle = K; ctx.fillRect(6, 64, ab + 1, 85);
      ctx.fillStyle = AMA[3]; ctx.fillRect(6, 64, ab, 85);
      ctx.save(); ctx.beginPath(); ctx.rect(6, 64, ab, 85); ctx.clip();
      var sx = Math.round(-20 + g.p * 24);
      ctx.drawImage(guardiaSil(disc), sx, 92);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(sx + 12, 109, 2, 2); ctx.fillRect(sx + 19, 109, 2, 2);
      ctx.restore();
    } else if (fijos) {
      var PF = [[2, 92], [17, 87], [10, 82]];
      for (i = fijos - 1; i >= 0; i--) k.cuerpo(ctx, fijo(i, k.parpadea(t, 20 + i, red)), PF[i][0], PF[i][1], k.resp(t, 20 + i, red));
      k.brillar(ctx, v, 'fijos', 4, 90, 36, 50);
    }
    if (n.labia >= 1) { if (abierta) ctx.drawImage(cartelPrecio(), 13, 62); k.brillar(ctx, v, 'labia', 17, 62, 22, 16); }

    // lámparas, plantas y riego
    if (!esc) {
      for (i = 0; i < 2; i++) {
        var ly = i ? 80 : 9;
        ctx.drawImage(k.sprCono(luzN, 74, i ? 46 : 54), 110, ly + 13);
        ctx.drawImage(k.sprLampara(luzN), 115, ly);
      }
    }
    k.brillar(ctx, v, 'luz', 120, 9, 54, 14);
    var tier = cl((n.maceta || 0) + 1, 1, 5);
    for (i = 0; i < pl.length; i++) {
      var p = POS3[i];
      ctx.drawImage(k.sprPlanta(pl[i], tier, disc), p[0] - 20, p[1] - 59);
      if (pl[i] && pl[i].lista) {
        var f = red ? 0.2 : (t * 0.8 + i * 0.37) % 1, s = red ? i : i + Math.floor(t * 0.8 + i * 0.37);
        if (f < 0.45) k.destello(ctx, p[0] - 12 + azar(s) * 24, p[1] - 24 - azar(s * 3) * 24, t);
      }
      k.brillar(ctx, v, 'maceta', p[0] - 11, p[1] - 16, 22, 15);
    }
    if (pl.length) k.brillar(ctx, v, 'macetas', POS3[pl.length - 1][0] - 12, POS3[pl.length - 1][1] - 34, 24, 30);
    if (n.riego > 0 && pl.length) {
      ctx.drawImage(riego3(pl.length), 0, 0);
      if (!red) for (i = 0; i < pl.length; i++) { var gt = (t * 0.55 + i * 0.29) % 1; if (gt < 0.22) gotita(ctx, POS3[i][0] + (i & 1 ? -9 : 9), POS3[i][1] - 10 + (gt * 16 | 0)); }
      k.brillar(ctx, v, 'riego', 130, 14, 34, 50);
    }
    // cajas de género detrás del sofá
    var arm = cl(n.armario || 0, 0, 6);
    if (arm > 0) {
      var nc = Math.min(5, Math.max(1, Math.ceil(arm / 2) + Math.round(cl(v.almacen || 0, 0, 1) * 2)));
      var CJ = [[104, 158], [123, 160], [110, 146], [142, 160], [129, 147]];
      var cj = cv('L3cj', 20, 16, function (l) { k.cajaCarton(l, 1, 1, 18, 14); });
      var orden = [2, 4, 0, 1, 3].filter(function (j) { return j < nc; });
      orden.forEach(function (j) { ctx.drawImage(cj, CJ[j][0], CJ[j][1]); });
      k.brillar(ctx, v, 'armario', 106, 148, 40, 22);
    }
    // nevera con los pedidos
    ctx.drawImage(nevera(disc), 162, 149);
    var np = nPedidos(v);
    var PN = [[174, 167], [178, 179], [170, 188]];
    for (i = 0; i < np; i++) ctx.drawImage(papelito(i), PN[i][0], PN[i][1] - (!red && i === np - 1 && ((t % 3) < 0.15) ? 1 : 0));
    if (n.clientela > 0) { ctx.drawImage(foto(), 170, 150); k.brillar(ctx, v, 'clientela', 170, 150, 15, 15); }

    if (n.nico > 0 && !esc) {
      k.cuerpo(ctx, k.spr('nico', { parpadeo: k.parpadea(t, 3, red), silbato: n.silbido > 0 && !!g }), 33, 112, k.resp(t, 3, red));
      k.brillar(ctx, v, 'nico', 37, 114, 24, 52);
    }

    // sofá y prota
    var prop = { x: 66, y: 150 };
    if (esc) {
      var temblor = !red && ((t % 2.9) < 0.2) ? (((t * 20) | 0) & 1 ? 1 : -1) : 0;
      ctx.drawImage(k.spr('prota', { parpadeo: k.parpadea(t, 2, red), gafas: n.disfraz > 0, bigote: n.disfraz >= 2, boca: 'o' }), 78 + temblor, 148);
      ctx.drawImage(sofa(), 56, 170);
      // los dedos agarrados al respaldo
      var dd = cv('L3dedos', 10, 7, function (l) { l.caja(1, 1, 7, 4, PIEL, { r: 2 }); l.r(3, 3, 1, 2, PIEL[0]); l.r(5, 3, 1, 2, PIEL[0]); });
      ctx.drawImage(dd, 78 + temblor, 169); ctx.drawImage(dd, 101 + temblor, 169);
    } else {
      ctx.drawImage(sofa(), 56, 170);
      var vend = v.vendiendo != null;
      k.cuerpo(ctx, k.spr('prota', { sentado: true, parpadeo: !vend && k.parpadea(t, 1, red), zapNuevo: n.manos > 0, gafas: n.disfraz > 0, bigote: n.disfraz >= 2, brazoI: vend ? [2, 34] : undefined }), prop.x, prop.y, vend ? 0 : k.resp(t, 1, red));
      k.brillar(ctx, v, 'manos', prop.x + 6, prop.y + 50, 20, 7);
      k.brillar(ctx, v, 'disfraz', prop.x + 6, prop.y + 9, 20, 16);
    }
    if (n.abono > 0) { k.sombra(ctx, 103, 222, 22); ctx.drawImage(saco(), 92, 200); k.brillar(ctx, v, 'abono', 93, 201, 20, 21); }
    if (n.yaya > 0) {
      var riega = !red && !esc && ((t + 3) % 9) < 1.6;
      k.sombra(ctx, 148, 217, 22);
      k.cuerpo(ctx, k.spr('yaya', { parpadeo: k.parpadea(t, 4, red), regando: riega }), 128, 160, k.resp(t, 4, red));
      if (riega) for (i = 0; i < 4; i++) gotita(ctx, 160 + (i & 1) * 2, 200 + ((i * 4 + t * 24) % 14 | 0));
      k.brillar(ctx, v, 'yaya', 132, 166, 26, 50);
    }
    ctx.drawImage(k.sprMochila(n.mochila || 0, v.almacen, disc), 126 - 20, 222 - 39);
    k.brillar(ctx, v, 'mochila', 114, 198, 24, 22);
        // cliente en la puerta
    if (!esc) {
      var c = cliente3();
      k.sombra(ctx, c.x + 16, c.y + 57, 20);
      k.cuerpo(ctx, k.spr('c0', { parpadeo: k.parpadea(t, 10, red) }), c.x, c.y, k.resp(t, 10, red));
      venta(ctx, v, { x: prop.x + 6, y: prop.y + 32 }, { x: c.x + 24, y: c.y + 30 });
    }
    if (esc) { ctx.fillStyle = 'rgba(29,27,70,0.42)'; ctx.fillRect(0, 0, W, H); }
    if (g) {
      if (g.puerta) k.alerta(ctx, 17, 44, t, red);
      else guardia(ctx, v, g.x, g.y, t, red);
    }
    redada(ctx, v, t, red, -34, 100, 152);
  }

  function zonas3(v) {
    var z = [], i, pl = plantas3(v), g = guardiaPos3(v);
    if (!v.escondido) {
      for (i = 0; i < pl.length; i++) z.push({ id: 'maceta', i: i, x: POS3[i][0] - 19, y: POS3[i][1] - 58, w: 38, h: 62 });
      var c = cliente3(); z.push({ id: 'cliente', x: c.x + 3, y: c.y + 4, w: 26, h: 55 });
    }
    if (g) {
      var r = g.puerta ? { x: 4, y: 62, w: 38, h: 88 } : { x: g.x, y: g.y + 3, w: 32, h: 55 };
      var x0 = cl(r.x, 0, W), x1 = cl(r.x + r.w, 0, W);
      if (x1 > x0) z.push({ id: 'guardia', x: x0, y: r.y, w: x1 - x0, h: r.h });
    }
    return z;
  }
  function puntos3(v) {
    var c = cliente3(), pr = v.escondido ? { x: 78, y: 148 } : { x: 66, y: 150 };
    return {
      venta: { x: c.x + 20, y: c.y + 30 }, almacen: { x: 126, y: 204 },
      macetas: plantas3(v).map(function (p, i) { return { x: POS3[i][0], y: POS3[i][1] - 30 }; }),
      prota: { x: pr.x + 16, y: pr.y + 18 }, maquinas: [], zonas: [], territorios: []
    };
  }

  // =====================================================================
  //  LA NAVE
  // =====================================================================
  function fondo4() {
    return cv('L4f', W, H, function (l) {
      var x, y;
      // chapa ondulada
      for (x = 0; x < W; x++) { var m = x % 8; l.r(x, 0, 1, 130, m < 2 ? '#4a5478' : m < 5 ? '#5d6890' : m < 6 ? '#7a86aa' : '#5d6890'); }
      for (y = 62; y < 64; y++) l.r(0, y, W, 1, '#3f4868');
      l.r(0, 108, W, 22, '#434a6e'); l.r(0, 108, W, 1, K);
      for (x = 6; x < W; x += 24) l.r(x, 112, 2, 2, GRIS[1]);
      // cerchas del tejado
      l.r(0, 0, W, 6, NEGRO[1]); l.r(0, 6, W, 1, K); l.r(0, 17, W, 2, NEGRO[2]); l.r(0, 16, W, 1, K); l.r(0, 19, W, 1, K);
      for (x = -6; x < W; x += 24) { l.lin(x, 7, x + 12, 16, NEGRO[1], 2); l.lin(x + 12, 16, x + 24, 7, NEGRO[1], 2); }
      // suelo de hormigón
      l.r(0, 130, W, H - 130, '#8e8ca8'); l.r(0, 130, W, 1, K); l.r(0, 131, W, 3, '#6a6888');
      for (y = 134; y < H; y++) for (x = 0; x < W; x++) {
        var a = azar(x * 3.7 + y * 11.9);
        if (a > 0.96) l.p(x, y, '#a4a2bc'); else if (a < 0.04) l.p(x, y, '#7a7896');
      }
      [160, 196].forEach(function (yy) { l.r(0, yy, W, 1, '#76748f'); });
      for (x = 30; x < W; x += 62) { l.lin(x, 134, x - 10, 160, '#76748f'); l.lin(x - 10, 160, x - 22, 196, '#76748f'); l.lin(x - 22, 196, x - 34, 224, '#76748f'); }
      // franja de seguridad
      for (x = 0; x < W; x++) for (y = 138; y < 142; y++) l.p(x, y, ((x + y) % 10) < 5 ? AMA[2] : NEGRO[1]);
      l.r(0, 137, W, 1, K); l.r(0, 142, W, 1, K);
      // marco del portón
      l.caja(108, 36, 82, 94, ACERO, { k: 3 });
      for (y = 40; y < 128; y += 8) { l.r(109, y, 4, 4, AMA[2]); l.r(185, y, 4, 4, AMA[2]); }
    });
  }
  function calle() {
    return cv('L4calle', 70, 86, function (l) {
      k.degradado(l, 0, 70, ['#1d2447', '#40508a', '#a86ca8', '#e0808e', '#ffa878']);
      [[6, 7], [22, 12], [40, 5], [61, 15]].forEach(function (p) { l.p(p[0], p[1], CR); });
      l.el(54, 14, 5, 5, CREMA, { g: 0 });
      [[0, 34, 18], [17, 44, 16], [36, 30, 17], [52, 42, 18]].forEach(function (b, i) {
        l.r(b[0], b[1], b[2], 70 - b[1], i & 1 ? '#5a4680' : '#3b2a66');
        for (var j = b[1] + 4; j < 62; j += 7) for (var q = b[0] + 2; q < b[0] + b[2] - 2; q += 6) l.r(q, j, 2, 3, azar(q * j) < 0.3 ? AM : '#2c2250');
      });
      l.r(0, 68, 70, 18, '#4a4768'); l.r(0, 68, 70, 2, K); for (var x = 4; x < 70; x += 16) l.r(x, 76, 8, 2, AMA[2]);
      l.r(0, 82, 70, 4, GRIS[0]); l.r(0, 82, 70, 1, K);
    });
  }
  function portonCerrado() {
    return cv('L4cerr', 72, 88, function (l) {
      l.r(0, 0, 72, 88, GRIS[1]);
      for (var y = 0; y < 82; y += 7) { l.r(0, y, 72, 1, GRIS[3]); l.r(0, y + 5, 72, 1, GRIS[0]); l.r(0, y + 6, 72, 1, K); }
      l.r(0, 82, 72, 6, NEGRO[1]); l.caja(30, 74, 12, 5, AMA, { r: 1 }); l.r(0, 0, 1, 88, K); l.r(71, 0, 1, 88, K);
    });
  }
  function caja4(c) {
    return cv('L4cj' + c, 16, 15, function (l) {
      if (c === 0) k.cajaCarton(l, 1, 1, 13, 12);
      else if (c === 1) { l.caja(1, 2, 13, 11, TEAL, { r: 1 }); l.r(2, 5, 12, 1, TEAL[0]); l.r(5, 7, 5, 3, CR); }
      else { l.caja(1, 2, 13, 11, ROJO, { r: 1 }); l.r(2, 5, 12, 1, ROJO[0]); l.r(5, 7, 5, 3, AM); }
    });
  }
  function estantes(arm, cant) { // estantería industrial 82x92
    return cv('L4est' + arm + '_' + cant, 84, 92, function (l) {
      var viga = arm >= 6 ? AMA : arm >= 4 ? NAR : AZUL, poste = arm >= 6 ? ACERO : GRIS;
      var filas = [28, 57, 86], i, f, c;
      l.r(4, 4, 76, 84, 'rgba(29,27,70,0.35)');
      [1, 40, 79].forEach(function (x) { l.caja(x, 1, 3, 89, poste); for (var y = 6; y < 86; y += 6) l.p(x + 2, y, K); });
      // las cajas se llenan de abajo arriba
      var total = 24, lleno = Math.round(cant / 24 * total), hechos = 0;
      for (f = 2; f >= 0 && hechos < lleno; f--) for (i = 0; i < 4 && hechos < lleno; i++) {
        var x = [5, 22, 45, 61][i];
        for (c = 0; c < 2 && hechos < lleno; c++, hechos++) {
          var tipo = (azar(f * 9 + i * 3 + c) * 3) | 0;
          var b = new Lz(16, 15);
          if (arm >= 6 && tipo === 2) { b.caja(1, 2, 13, 11, ACERO, { r: 2 }); b.el(7.5, 7.5, 3, 3, AMA); }
          else if (tipo === 1) { b.caja(1, 2, 13, 11, TEAL, { r: 1 }); b.r(2, 5, 12, 1, TEAL[0]); b.r(5, 7, 5, 3, CR); }
          else if (tipo === 2) { b.caja(1, 2, 13, 11, ROJO, { r: 1 }); b.r(2, 5, 12, 1, ROJO[0]); b.r(5, 7, 5, 3, AM); }
          else k.cajaCarton(b, 1, 1, 13, 12);
          l.pon(b, x + (c ? 2 : 0), filas[f] - 14 - c * 12);
        }
      }
      filas.forEach(function (y) { l.caja(1, y, 80, 3, viga); });
      if (arm >= 5) { l.caja(1, 1, 80, 3, viga); for (var q = 8; q < 80; q += 12) l.r(q, 2, 5, 1, K); }
    });
  }
  function cuadro4() {
    return cv('L4panel', 18, 34, function (l) {
      l.caja(2, 6, 13, 22, CANA, { r: 2 }); l.r(4, 9, 9, 6, NEGRO[0]); l.r(5, 10, 2, 4, VER[3]); l.r(8, 10, 2, 4, AM); l.r(11, 12, 1, 2, CO);
      l.mat(6, 18, RAYO_P, { y: AMA[1] }); l.lin(5, 29, 5, 33, K, 2); l.lin(11, 29, 11, 33, CO, 2); l.lin(8, 0, 8, 5, K, 2);
    });
  }
  function corcho() {
    return cv('L4corcho', 16, 46, function (l) {
      l.caja(1, 1, 13, 43, MADE, { r: 1 }); l.r(3, 3, 10, 40, CARTON[1]);
      for (var i = 0; i < 30; i++) l.p(3 + (azar(i) * 10 | 0), 3 + (azar(i + 40) * 40 | 0), CARTON[0]);
      [4, 17, 30].forEach(function (y) { l.r(7, y, 2, 2, CO); l.p(7, y, '#ffffff'); });
    });
  }
  function lampNave(n) {
    return cv('L4lam' + n, 24, 20, function (l) {
      var c = k.LUZ[n].ramp;
      l.lin(12, 0, 12, 7, K, 2); l.pol([[8, 7], [16, 7], [22, 15], [2, 15]], n === 4 ? AMA : ACERO); l.r(3, 16, 19, 2, K); l.r(4, 16, 17, 1, c[3]); l.el(12, 17, 5, 2, c, { k: 1 });
    });
  }
  function bancal(disc, tier, nb) { // bancales de cultivo en primer plano 112x34
    return cv('L4ban' + disc + tier + nb, 112, 34, function (l) {
      var mad = [MADE, MADE, ACERO, CANA, AMA][tier - 1];
      for (var i = 0; i < nb; i++) {
        var x = 1 + i * 37;
        for (var j = 0; j < 3; j++) {
          var cx = x + 7 + j * 11, by = 22, id = ['parque', 'limon', 'abuela'][(i + j) % 3];
          var hoja = [VER, OLI, VER][(i + j) % 3];
          if (disc) {
            l.tubo(cx, by, cx, by - 12, VER, 1); l.el(cx - 3, by - 6, 4, 2.6, hoja, { k: 1 }); l.el(cx + 3, by - 8, 4, 2.6, hoja, { k: 1 }); l.el(cx, by - 13, 3.5, 3, hoja, { k: 1 });
            l.el(cx + (j & 1 ? 3 : -3), by - 3, 2.6, 2.6, [ROJO, AMA, MORA][(i + j) % 3], { k: 1 });
          } else {
            l.tubo(cx, by, cx, by - 10, hoja, 1);
            [[Math.PI + 0.35, 8], [-0.35, 8], [-Math.PI / 2, 9], [Math.PI + 1.05, 8], [-1.05, 8]].forEach(function (h) {
              var a = h[0], s = h[1] - (j & 1 ? 0 : 1), c = Math.cos(a), se = Math.sin(a), y = by - 8;
              l.pol([[cx, y], [cx + c * s * 0.5 - se * 1.5, y + se * s * 0.5 + c * 1.5], [cx + c * s, y + se * s], [cx + c * s * 0.5 + se * 1.5, y + se * s * 0.5 - c * 1.5]], hoja, { k: 1 });
            });
            l.el(cx, by - 14, 2.4, 3, [OLI, AMA, MORA][(i + j) % 3], { k: 1 }); l.p(cx, by - 16, CR);
          }
        }
        l.caja(x, 21, 35, 12, mad, { r: 2, k: 2 }); l.r(x + 2, 22, 31, 2, MADE[0]); l.lin(x + 3, 29, x + 31, 29, mad[0]);
        l.r(x + 3, 26, 2, 2, AM); l.r(x + 30, 26, 2, 2, AM);
      }
    });
  }
  function extintor() {
    return cv('L4ext', 12, 22, function (l) { l.caja(2, 5, 7, 15, ROJO, { r: 3 }); l.r(4, 2, 3, 3, K); l.lin(6, 3, 10, 6, K); l.r(3, 10, 5, 4, CR); });
  }
  function ventiladorGrande(f) { return cv('L4vent' + f, 30, 30, function (l) { var b = new Lz(28, 28); l.el(15, 15, 14, 14, ACERO); l.el(15, 15, 11, 11, MAR[0]); for (var i = 0; i < 4; i++) { var a = f * 0.8 + i * Math.PI / 2 + 0.3; l.pol([[15, 15], [15 + Math.cos(a) * 10, 15 + Math.sin(a) * 10], [15 + Math.cos(a + 0.8) * 10, 15 + Math.sin(a + 0.8) * 10]], TEAL, { g: 0 }); } for (var g = 6; g < 12; g += 5) for (var q = 0; q < 60; q++) l.p(15 + Math.cos(q / 60 * 6.283) * g, 15 + Math.sin(q / 60 * 6.283) * g, GRIS[2]); l.el(15, 15, 3, 3, AMA); }); }

  function nCuadrilla(n) { return n >= 10 ? 3 : n >= 5 ? 2 : n >= 1 ? 1 : 0; }
  var RB = { x: 124, y: 138 }; // esquina del conjunto Rayo + transporte (68x62)
  function rayoDx(v) {
    if (v.entrega == null) return 0;
    var e = cl(v.entrega, 0, 1);
    return Math.round((e < 0.5 ? cl(e / 0.42, 0, 1) : cl((1 - e) / 0.42, 0, 1)) * 76);
  }
  function guardiaPos4(v) {
    var g = v.guardia; if (!g) return null;
    var p = cl(g.p || 0, 0, 1);
    return g.estado === 'aviso' ? { x: Math.round(192 - 30 * p), y: 108, aviso: true } : { x: Math.round(162 - p * 196), y: 146 };
  }

  function escena4(ctx, v, t, red) {
    var n = v.niveles || {}, disc = !!v.discreto, cos = v.cosmeticos || {}, i;
    var esc = !!v.escondido, g = guardiaPos4(v), luzN = cl((n.luz || 0) + 1, 1, 4), calor = cl(v.calor || 0, 0, 1);
    var arm = cl(n.armario || 0, 0, 6), tr = cl(n.transporte || 0, 0, 4);
    ctx.drawImage(fondo4(), 0, 0);
    // portón
    if (esc) ctx.drawImage(portonCerrado(), 113, 41);
    else {
      ctx.drawImage(calle(), 0, 0, 70, 86, 114, 42, 70, 86);
      if (calor > 0.45) {
        var az = red ? 0 : ((t * 2) | 0) & 1;
        ctx.fillStyle = 'rgba(' + (az ? '47,107,255' : '255,90,78') + ',' + (0.14 + 0.3 * (calor - 0.45)).toFixed(3) + ')'; ctx.fillRect(114, 76, 70, 52);
      }
      ctx.fillStyle = K; ctx.fillRect(113, 41, 72, 8); ctx.fillStyle = GRIS[1]; ctx.fillRect(114, 42, 70, 5); ctx.fillStyle = GRIS[3]; ctx.fillRect(114, 42, 70, 1); ctx.fillRect(114, 45, 70, 1);
    }
    // pared alta
    if (n.ventilacion > 0) {
      var gira = !red && ((t + 1) % 7) < 1.4;
      ctx.drawImage(ventiladorGrande(gira ? (t * 12 | 0) % 2 : 0), 1, 20);
      k.brillar(ctx, v, 'ventilacion', 3, 22, 26, 26);
    }
    // estantería
    var cant = Math.round(cl(v.almacen || 0, 0, 1) * 24);
    ctx.drawImage(estantes(arm >= 6 ? 6 : arm >= 5 ? 5 : arm >= 4 ? 4 : 0, cant), 17, 39);
    k.brillar(ctx, v, 'armario', 20, 43, 76, 76);
    ctx.drawImage(cuadro4(), 0, 66);
    ctx.drawImage(extintor(), 102, 104);
    // pedidos en el corcho
    ctx.drawImage(corcho(), 100, 50);
    var np = nPedidos(v);
    for (i = 0; i < np; i++) ctx.drawImage(papelito(i), 103, 53 + i * 13 - (!red && i === np - 1 && ((t % 3) < 0.15) ? 1 : 0));
    // lámparas
    var LX = [30, 76, 138];
    for (i = 0; i < 3; i++) {
      if (!esc) { ctx.globalAlpha = 0.6; ctx.drawImage(k.sprCono(luzN, 46, 112), LX[i] - 23, 33); ctx.globalAlpha = 1; }
      ctx.drawImage(lampNave(luzN), LX[i] - 12, 17);
    }
    k.brillar(ctx, v, 'luz', 24, 20, 58, 14);
    if (n.silbido > 0) {
      var salto = !red && ((t + 2) % 6.3) < 0.25 ? 2 : 0;
      ctx.drawImage(k.ICO_PAJARO(k.parpadea(t, 7, red) ? 0 : 1), 84, 21 - salto);
      k.brillar(ctx, v, 'silbido', 84, 21, 14, 12);
    }
    // fila de atrás: cuadrilla, Yaya y Nico
    if (!esc) {
      if (n.yaya > 0) {
        k.sombra(ctx, 14, 147, 22);
        k.cuerpo(ctx, k.spr('yaya', { parpadeo: k.parpadea(t, 4, red), regando: false }), -2, 90, k.resp(t, 4, red));
        k.brillar(ctx, v, 'yaya', 1, 96, 26, 50);
      }
      var nc = nCuadrilla(n.cuadrilla || 0), CX = [28, 52, 76];
      for (i = 0; i < nc; i++) {
        var bob = !red && ((t + i * 1.7) % 4.2) < 0.5 ? (((t * 8) | 0) & 1) : 0;
        k.sombra(ctx, CX[i] + 16, 87 + 57, 20);
        k.cuerpo(ctx, curro(i, { parpadeo: k.parpadea(t, 30 + i, red), caja: true }), CX[i], 87, bob || k.resp(t, 30 + i, red));
      }
      if (nc) k.brillar(ctx, v, 'cuadrilla', 30, 89, 28 + (nc - 1) * 24, 52);
      if (n.nico > 0) {
        k.sombra(ctx, 117, 144, 20);
        k.cuerpo(ctx, k.spr('nico', { parpadeo: k.parpadea(t, 3, red), silbato: n.silbido > 0 && !!g }), 101, 87, k.resp(t, 3, red));
        k.brillar(ctx, v, 'nico', 105, 89, 24, 52);
      }
    }
    if (n.tiestos > 0) { // macetas extra en el borde del muelle
      for (i = 0; i < Math.min(4, n.tiestos); i++) ctx.drawImage(macetita(i, disc), 130 + i * 13, 116);
      k.brillar(ctx, v, 'tiestos', 130, 116, 52, 16);
    }
    // guardia que llega por el portón, detrás de los demás
    if (g && g.aviso) guardia(ctx, v, g.x, g.y, t, red);
    // Rayo y su transporte
    var conRayo = n.rayo > 0;
    if (conRayo || tr > 0) {
      var dx = rayoDx(v), parp = k.parpadea(t, 40, red), vx = RB.x + dx, vy = RB.y;
      if (tr === 4) {
        if (conRayo) { k.sombra(ctx, RB.x + 50, RB.y + 60, 22); ctx.drawImage(vehiculo(4, parp), RB.x, RB.y); }
        var vuela = red ? 0 : Math.round(Math.sin(t * 2) * 2);
        var ddx = v.entrega == null ? 0 : Math.round(dx * 0.9), ddy = v.entrega == null ? 0 : -Math.round(dx * 0.8);
        ctx.fillStyle = 'rgba(29,27,46,0.22)'; if (!ddx) ctx.fillRect(RB.x + 6, RB.y + 59, 24, 3);
        ctx.drawImage(dron(red ? 0 : ((t * 14) | 0) & 1), RB.x - 2 + ddx, RB.y + 10 + vuela + ddy);
      } else if (conRayo) {
        k.sombra(ctx, vx + 34, vy + 60, tr >= 2 ? 58 : 36);
        var bot = !red && tr >= 2 && ((t % 2.4) < 0.5) ? (((t * 16) | 0) & 1) : 0;
        ctx.drawImage(vehiculo(tr, parp), vx, vy - bot);
        if (dx > 2 && dx < 74) { ctx.fillStyle = CR; ctx.fillRect(vx - 12, vy + 30, 14, 1); ctx.fillRect(vx - 18, vy + 40, 20, 1); ctx.fillRect(vx - 10, vy + 50, 12, 1); }
      } else {
        // transporte aparcado, sin Rayo todavía
        k.sombra(ctx, RB.x + 34, RB.y + 60, 40);
        ctx.drawImage(aparcado(tr), RB.x, RB.y);
      }
      if (conRayo) k.brillar(ctx, v, 'rayo', RB.x + 14, RB.y + 4, 40, 54);
      if (tr > 0) k.brillar(ctx, v, 'transporte', RB.x + 4, RB.y + 36, 58, 24);
    }
    // fila del medio: Chispas, prota y clientes
    if (n.chispas > 0 && !esc) {
      var chis = !red && ((t + 2) % 5) < 0.7;
      k.sombra(ctx, 17, 130 + 57, 20);
      k.cuerpo(ctx, chispas({ parpadeo: k.parpadea(t, 50, red), boca: chis ? 'o' : undefined }), 1, 130, k.resp(t, 50, red));
      if (chis) { var f = ((t * 14) | 0) % 3; k.destello(ctx, 29 + (f - 1) * 3, 152 - f * 2, t); }
      k.brillar(ctx, v, 'chispas', 4, 132, 26, 54);
    }
    var pr = { x: 38, y: 142 }, cli = { x: 82, y: 142 };
    if (!esc) {
      var vend = v.vendiendo != null;
      k.sombra(ctx, pr.x + 16, pr.y + 57, 22);
      k.cuerpo(ctx, k.spr('prota', { parpadeo: !vend && k.parpadea(t, 1, red), zapNuevo: n.manos > 0, gafas: n.disfraz > 0, bigote: n.disfraz >= 2, brazoD: vend ? [30, 36] : undefined }), pr.x, pr.y, vend ? 0 : k.resp(t, 1, red));
      k.brillar(ctx, v, 'manos', pr.x + 6, pr.y + 48, 20, 9);
      k.brillar(ctx, v, 'disfraz', pr.x + 6, pr.y + 9, 20, 16);
      if (n.clientela >= 4 || n.fijos > 0) {
        k.sombra(ctx, 118, 138 + 57, 20);
        k.cuerpo(ctx, k.spr('c1', { parpadeo: k.parpadea(t, 11, red) }), 102, 138, k.resp(t, 11, red));
        if (n.fijos > 0) k.brillar(ctx, v, 'fijos', 106, 142, 24, 50);
      }
      k.sombra(ctx, cli.x + 16, cli.y + 57, 20);
      k.cuerpo(ctx, k.spr('c0', { parpadeo: k.parpadea(t, 10, red) }), cli.x, cli.y, k.resp(t, 10, red));
      if (n.clientela > 0) k.brillar(ctx, v, 'clientela', cli.x + 4, cli.y + 4, 24, 52);
      venta(ctx, v, { x: pr.x + 28, y: pr.y + 30 }, { x: cli.x + 2, y: cli.y + 30 });
    }
    // bancales
    var nb = n.macetas > 0 || n.tiestos > 0 ? 2 : 1, tier = cl((n.maceta || 0) + 1, 1, 5);
    ctx.drawImage(bancal(disc, tier, nb), 33, 190);
    k.brillar(ctx, v, 'maceta', 35, 210, nb * 36, 12); k.brillar(ctx, v, 'macetas', 35 + (nb - 1) * 37, 196, 34, 24);
    if (n.riego > 0) {
      var ancho = nb * 37 - 4;
      ctx.fillStyle = K; ctx.fillRect(34, 208, ancho, 3); ctx.fillStyle = TEAL[3]; ctx.fillRect(34, 209, ancho, 1);
      if (!red) for (i = 0; i < nb; i++) { var gt = (t * 0.55 + i * 0.29) % 1; if (gt < 0.22) gotita(ctx, 51 + i * 37, 211 + (gt * 18 | 0)); }
      k.brillar(ctx, v, 'riego', 34, 204, ancho, 8);
    }
    if (n.abono > 0) { k.sombra(ctx, 119, 222, 22); ctx.drawImage(saco(), 108, 200); k.brillar(ctx, v, 'abono', 109, 201, 20, 21); }
    ctx.drawImage(k.sprMochila(n.mochila || 0, v.almacen, disc), 140 - 20, 222 - 39);
    k.brillar(ctx, v, 'mochila', 128, 198, 24, 22);
    if (n.labia >= 1) { ctx.drawImage(cartelPrecio(), 85, 196); ctx.fillStyle = K; ctx.fillRect(95, 212, 3, 10); k.brillar(ctx, v, 'labia', 85, 196, 22, 16); }
    if (esc) {
      ctx.fillStyle = 'rgba(20,18,50,0.58)'; ctx.fillRect(0, 0, W, H);
      var tem = !red && ((t % 2.9) < 0.2) ? (((t * 20) | 0) & 1 ? 1 : -1) : 0;
      var parpE = k.parpadea(t, 2, red) ? 1 : 0;
      var escondite = cv('L4esc' + (n.manos > 0) + (cos.ropa || ''), 48, 46, function (l) {
        k.cajaCarton(l, 3, 10, 42, 34);
        l.pol([[3, 10], [0, 1], [18, 4], [22, 11]], CARTON); l.pol([[45, 10], [47, 2], [30, 4], [26, 11]], CARTON);
        l.caja(10, 18, 28, 10, K, { r: 4 }); l.r(12, 31, 24, 2, CARTON[0]);
        var ropa = k.ropaProta(); l.pol([[16, 11], [20, 3], [28, 3], [32, 11]], ropa);
      });
      ctx.drawImage(escondite, 34 + tem, 154);
      ctx.drawImage(cv('L4oj' + parpE, 24, 12, function (l) { k.ojos(l, 12, 2, !!parpE); }), 46 + tem, 173);
    }
    if (g && !g.aviso) guardia(ctx, v, g.x, g.y, t, red);
    if (g && g.aviso) k.alerta(ctx, cl(g.x + 4, 0, 176), 90, t, red);
    redada(ctx, v, t, red, 196, 46, 120);
  }
  function aparcado(tr) {
    return cv('L4apa' + tr, 68, 62, function (l) {
      if (tr === 1) { l.tubo(46, 54, 51, 34, GRIS, 3); l.tubo(48, 33, 56, 33, NEGRO, 2); l.caja(16, 54, 34, 3, ROJO, { r: 1 }); rueda(l, 16, 57, 4.5); rueda(l, 49, 57, 4.5); }
      else if (tr === 2) {
        l.pol([[10, 42], [26, 37], [36, 44], [46, 36], [52, 38], [50, 52], [22, 54]], ROJO, { brillo: 1 }); l.caja(19, 37, 18, 5, NEGRO, { r: 2 }); l.tubo(52, 50, 47, 32, GRIS, 3); l.tubo(42, 31, 50, 30, NEGRO, 2);
        l.el(53, 37, 4, 4, AMA, { brillo: 1 }); l.mat(29, 44, RAYO_P, { y: AM }); rueda(l, 14, 52, 8); rueda(l, 54, 52, 8);
      } else {
        l.caja(2, 16, 46, 36, CREMA, { r: 4, k: 2 }); l.pol([[46, 24], [58, 24], [66, 36], [66, 52], [46, 52]], CREMA); l.pol([[48, 27], [57, 27], [63, 37], [48, 37]], AZUL);
        l.r(2, 38, 45, 5, ROJO[2]); l.caja(63, 40, 4, 5, AMA, { r: 1 }); l.caja(1, 50, 66, 4, NEGRO, { r: 1 }); rueda(l, 15, 53, 7.5); rueda(l, 54, 53, 7.5);
      }
    });
  }

  function zonas4(v) {
    var z = [], n = v.niveles || {}, g = guardiaPos4(v);
    if (!v.escondido) z.push({ id: 'cliente', x: 85, y: 146, w: 26, h: 55 });
    if (n.rayo > 0) {
      var x = RB.x + rayoDx(v) + 4;
      if (x < W - 8) z.push({ id: 'rayo', x: x, y: RB.y + 2, w: Math.min(62, W - x), h: 60 });
    }
    if (g) {
      var x0 = cl(g.x, 0, W), x1 = cl(g.x + 32, 0, W);
      if (x1 > x0) z.push({ id: 'guardia', x: x0, y: g.y + 3, w: x1 - x0, h: 55 });
    }
    return z;
  }
  function puntos4(v) {
    return {
      venta: { x: 90, y: 172 }, almacen: { x: 58, y: 96 }, macetas: [],
      prota: v.escondido ? { x: 58, y: 172 } : { x: 54, y: 160 }, maquinas: [], zonas: [], territorios: []
    };
  }

  k.LUGARES[3] = { escena: escena3, zonas: zonas3, puntos: puntos3 };
  k.LUGARES[4] = { escena: escena4, zonas: zonas4, puntos: puntos4 };

  // =====================================================================
  //  ICONOS 24x24
  // =====================================================================
  var I = k.ICONOS;
  I.tiestos = function (l, disc) {
    [[1, 12, 0], [13, 12, 1], [7, 6, 2]].forEach(function (p) {
      var x = p[0], y = p[1];
      l.el(x + 5, y - 2, 3.2, 3, disc ? [ROJO, AMA, ROSA][p[2]] : [VER, VER, OLI][p[2]]); l.el(x + 2, y + 1, 2.5, 1.6, VER, { k: 1 }); l.el(x + 8, y, 2.5, 1.6, VER, { k: 1 });
      l.pol([[x + 1, y + 3], [x + 9, y + 3], [x + 8, y + 10], [x + 2, y + 10]], BARRO); l.caja(x, y + 2, 10, 2, BARRO);
    });
  };
  I.fijos = function (l) {
    l.caja(4, 15, 16, 8, ROJO, { r: 5 }); l.el(12, 10, 7, 7, PIEL); l.pol([[6, 7], [7, 1], [10, 5], [12, 0], [15, 5], [18, 2], [18, 8]], OLI, { k: 1 });
    l.r(9, 9, 2, 3, K); l.r(14, 9, 2, 3, K); l.lin(10, 14, 14, 14, K);
    l.pol([[18, 13], [20, 16], [23, 17], [20, 19], [21, 23], [18, 21], [14, 23], [15, 19], [13, 17], [16, 16]], AMA, { k: 1 });
  };
  I.chispas = function (l) {
    var b = new Lz(32, 60); hazChispas({})(b);
    for (var j = 0; j < 24; j++) for (var i = 0; i < 24; i++) { var c = b.g(i + 4, j + 1); if (c) l.p(i, j, c); }
    [[2, 19], [21, 18], [22, 3]].forEach(function (p) { l.r(p[0] - 1, p[1], 3, 1, AM); l.r(p[0], p[1] - 1, 1, 3, AM); });
  };
  I.cuadrilla = function (l) {
    [[0, 1, 0], [11, 1, 2], [5, 6, 1]].forEach(function (p) {
      var x = p[0] + 6.5, y = p[1], m = MONOS[p[2]];
      l.caja(x - 6, y + 11, 12, 7, m.ropa, { r: 4 }); l.el(x, y + 7, 5, 5, m.piel);
      l.forma(x - 6, y, x + 6, y + 5, function (a, b) { var u = (a - x) / 5.5, v = (b - y - 6) / 5.5; return u * u + v * v <= 1 && b < y + 6; }, m.gorro);
      l.r(x - 5, y + 5, 11, 1, m.gorro[0]); l.p(x - 2, y + 7, K); l.p(x + 2, y + 7, K); l.r(x - 2, y + 10, 4, 1, K);
    });
  };
  I.rayo = function (l) { l.pol([[13, 1], [4, 13], [10, 13], [7, 23], [20, 9], [13, 9], [18, 1]], AMA, { brillo: 1 }); };
  I.transporte1 = function (l) {
    l.pol([[6, 8], [12, 7], [15, 13], [22, 15], [23, 19], [6, 19]], ROJO); l.caja(5, 18, 19, 4, CREMA, { r: 2 }); l.lin(11, 10, 14, 10, CR); l.lin(12, 12, 16, 13, CR);
    l.pol([[8, 12], [1, 2], [5, 4], [5, 1], [8, 5], [10, 3], [12, 11]], CANA, { k: 1 }); l.lin(5, 6, 8, 10, CANA[0]);
  };
  I.transporte2 = function (l) { l.tubo(16, 17, 18, 5, GRIS, 2); l.tubo(15, 3, 21, 3, NEGRO, 2); l.caja(4, 16, 14, 3, ROJO, { r: 1 }); rueda(l, 4.5, 19, 3.8); rueda(l, 19, 19, 3.8); };
  I.transporte3 = function (l) {
    l.tubo(19, 17, 15, 5, GRIS, 1); l.lin(12, 4, 18, 4, K, 2);
    l.pol([[1, 9], [8, 10], [12, 12], [16, 7], [20, 10], [17, 18], [7, 19]], ROJO, { brillo: 1 }); l.caja(5, 7, 8, 3, NEGRO, { r: 1 });
    l.el(19.5, 8, 2.4, 2.4, AMA); l.mat(10, 12, RAYO_P.slice(0, 6), { y: AM }); rueda(l, 5, 19, 3.8); rueda(l, 19, 19, 3.8);
  };
  I.transporte4 = function (l) {
    l.caja(1, 5, 15, 14, CREMA, { r: 2 }); l.pol([[15, 8], [19, 8], [23, 13], [23, 19], [15, 19]], CREMA); l.pol([[16, 10], [18, 10], [21, 13], [16, 13]], AZUL, { k: 1 });
    l.r(1, 13, 15, 2, ROJO[2]); l.mat(6, 6, RAYO_P, { y: AMA[1] }); l.r(21, 15, 2, 2, AM); rueda(l, 6, 19, 3.5); rueda(l, 18, 19, 3.5);
  };
  I.transporte5 = function (l) {
    [4, 19].forEach(function (x) { l.r(x - 3, 3, 8, 2, CANA[1]); l.r(x, 4, 2, 3, K); });
    l.tubo(5, 8, 19, 8, GRIS, 2); l.caja(7, 6, 10, 7, ROJO, { r: 3 }); l.el(12, 9, 2, 2, AZUL); l.lin(9, 13, 8, 15, K); l.lin(15, 13, 16, 15, K); k.cajaCarton(l, 6, 15, 12, 8);
  };
  I.pedido = function (l) {
    l.caja(3, 2, 15, 20, CREMA, { r: 1 }); l.caja(7, 0, 7, 3, GRIS, { r: 1 }); [7, 11, 15].forEach(function (y) { l.r(6, y, 2, 2, K); l.r(10, y, 6, 1, GRIS[1]); });
    l.el(17, 17, 6, 6, VER); l.lin(14, 17, 16, 19, CR, 2); l.lin(16, 19, 20, 14, CR, 2);
  };
  I.pedidos = function (l) {
    l.caja(3, 9, 17, 13, CARTON, { r: 1 }); l.caja(2, 7, 19, 4, CARTON, { r: 1 }); l.r(10, 8, 4, 14, ROJO[2]); l.r(3, 15, 17, 3, ROJO[2]);
    l.el(8, 4.5, 3.5, 2.8, ROJO); l.el(16, 4.5, 3.5, 2.8, ROJO); l.el(12, 6, 2, 2, ROJO); l.p(7, 4, ROJO[3]); l.p(15, 4, ROJO[3]);
  };
  I.almacen4 = function (l) { // trastero: puerta metálica a medio subir con cajas
    l.caja(1, 2, 21, 20, MADE, { r: 1 }); l.r(4, 5, 16, 17, '#2c2440');
    l.r(4, 5, 16, 6, GRIS[2]); [6, 8, 10].forEach(function (y) { l.r(4, y, 16, 1, GRIS[0]); }); l.r(10, 11, 4, 1, AM);
    k.cajaCarton(l, 4, 16, 8, 6); k.cajaCarton(l, 12, 14, 8, 8);
  };
  I.almacen5 = function (l) { // nave
    l.pol([[1, 10], [7, 5], [7, 9], [13, 5], [13, 9], [19, 5], [22, 9], [22, 22], [1, 22]], ACERO);
    l.r(1, 10, 22, 2, ROJO[2]); l.caja(7, 14, 10, 8, GRIS, { r: 0 }); [16, 18, 20].forEach(function (y) { l.r(8, y, 8, 1, GRIS[0]); });
    l.r(3, 14, 2, 3, AM); l.r(19, 14, 2, 3, AM); l.caja(19, 2, 3, 5, MADE);
  };
  I.almacen6 = function (l) { // búnker: compuerta en el suelo con volante
    l.el(12, 15, 11, 8, ACERO); l.el(12, 13, 9, 7, GRIS, { brillo: 1 });
    l.el(12, 12, 5, 4.5, AMA); l.el(12, 12, 2.5, 2, GRIS[1], { g: 0 }); l.lin(7, 12, 17, 12, AMA[1]); l.lin(12, 8, 12, 16, AMA[1]); l.el(12, 12, 1.5, 1.5, AMA);
    [[4, 13], [20, 13], [7, 18], [17, 18]].forEach(function (p) { l.r(p[0], p[1], 2, 2, K); });
    for (var x = 2; x < 22; x++) l.p(x, 23, (x % 4) < 2 ? AM : K);
    l.r(10, 2, 4, 3, VER[2]); l.r(11, 5, 2, 2, VER[1]);
  };

  // =====================================================================
  //  VIÑETAS (112x80)
  // =====================================================================
  var chispazo = k.chispa;
  // busto a medida para Chispas y Rayo (64x66, cabeza en 32,28)
  function bustoDe(l, quien, o) {
    var y = 28, piel = quien === 'rayo' ? PIEL2 : PIEL;
    var ropa = quien === 'rayo' ? R('5a1f40 8f2a3c cc3f45 ff7a5a') : R('2c3866 40508a 5d70ad 8a9bd0');
    if (quien === 'chispas') peloPunta(l, 32, y, 16, NAR);
    l.caja(8, 46, 48, 30, ropa, { r: 16, trama: 1 });
    l.caja(26, 40, 12, 12, piel); l.el(32, y, 17, 18, piel, { trama: 1 });
    l.el(15, y + 3, 3.5, 5, piel); l.el(49, y + 3, 3.5, 5, piel);
    k.ojo(l, 24, y, o.mx || 0, 0, 'abierto', piel); k.ojo(l, 40, y, o.mx || 0, 0, 'abierto', piel);
    var cc = quien === 'rayo' ? NEGRO[0] : NAR[0];
    l.lin(19, y - (quien === 'rayo' ? 8 : 11), 28, y - (quien === 'rayo' ? 7 : 10), cc, 2); l.lin(36, y - (quien === 'rayo' ? 7 : 10), 45, y - (quien === 'rayo' ? 8 : 11), cc, 2);
    l.lin(33, y + 3, 34, y + 6, piel[0]); l.lin(31, y + 7, 34, y + 7, piel[0]);
    l.pol([[25, y + 10], [39, y + 10], [36, y + 15], [28, y + 15]], '#8f2a3c'); l.r(27, y + 10, 11, 2, '#ffffff');
    if (quien === 'chispas') {
      l.mat(23, y + 7, ['..kkkk......kkkk..', '.kkkkkkk..kkkkkkk.', 'kkk..........kkk..'], { k: CAST[0] });
      // mechones delante y casco encaramado
      l.pol([[15, 20], [16, 9], [22, 14], [25, 6], [30, 13], [35, 5], [38, 13], [46, 8], [45, 15], [50, 21], [42, 17], [32, 18], [22, 17]], NAR, { k: 1 });
      l.forma(20, 0, 44, 11, function (a, b) { var u = (a - 32) / 12, v = (b - 11) / 11; return u * u + v * v <= 1 && b < 11; }, AMA, { trama: 1 });
      l.caja(17, 10, 30, 3, AMA, { r: 1 }); l.r(30, 1, 4, 8, AMA[3]);
      l.lin(24, 50, 24, 66, AM, 2); l.lin(40, 50, 40, 66, AM, 2); l.r(27, 56, 10, 7, ropa[0]); l.r(29, 54, 2, 4, GRIS[2]); l.r(33, 55, 2, 3, ROJO[2]);
    } else {
      l.lin(20, 49, 24, 66, AM, 4); l.lin(44, 49, 40, 66, AM, 4);
      l.r(13, 22, 4, 16, NEGRO[1]); l.r(47, 22, 4, 16, NEGRO[1]); l.lin(16, 38, 24, 47, K, 2); l.lin(48, 38, 40, 47, K, 2); l.r(24, 46, 16, 3, K);
      l.forma(9, 0, 55, 22, function (a, b) { var u = (a - 32) / 23, v = (b - 22) / 21; return u * u + v * v <= 1 && b < 19; }, AMA, { trama: 1 });
      l.caja(10, 16, 44, 6, AMA, { r: 2 });
      l.pol([[34, 3], [24, 13], [30, 13], [27, 20], [41, 9], [34, 9], [39, 3]], ROJO, { k: 1 });
      l.r(16, 8, 4, 2, '#ffffff'); l.r(15, 10, 2, 3, '#ffffff');
    }
  }
  function manita(clave, piel, manga) {
    return k.sLz(clave, 22, 26, function (l) { l.caja(5, 12, 12, 13, manga, { r: 4 }); l.caja(3, 3, 16, 12, piel, { r: 5 }); l.lin(8, 4, 8, 9, piel[0]); l.lin(12, 4, 12, 9, piel[0]); });
  }
  var V = k.VINETAS;
  V.etapa3a = [AM, function (q, t, disc) {
    q.drawImage(k.sBusto('prota', { boca: 'risa', cejas: 'alta', colorete: true, mx: 2, my: -1, disc: disc }), 6, 15 + (Math.sin(t * 5) > 0.5 ? 1 : 0));
    var br = k.sLz('L3brazo', 40, 46, function (l) { l.tubo(8, 40, 24, 24, MORA, 9); l.caja(20, 14, 13, 12, PIEL, { r: 4 }); l.lin(24, 16, 24, 22, PIEL[0]); });
    var llaves = k.sLz('L3llaves', 30, 40, function (l) {
      l.el(15, 9, 8, 8, AMA, { brillo: 1 }); l.el(15, 9, 4.5, 4.5, K, { g: 0 });
      for (var j = 4; j < 15; j++) for (var i = 10; i < 21; i++) if ((i - 14.5) * (i - 14.5) + (j - 8.5) * (j - 8.5) < 14) l.d[j * 30 + i] = undefined;
      // llave grande
      l.caja(17, 14, 5, 20, AMA, { r: 1 }); l.caja(21, 26, 5, 3, AMA); l.caja(21, 31, 4, 3, AMA);
      // llave pequeña y llavero de casita
      l.pol([[9, 14], [13, 15], [8, 28], [4, 26]], GRIS); l.r(9, 23, 3, 2, GRIS[1]);
      l.pol([[6, 30], [12, 26], [18, 30]], ROJO, { k: 1 }); l.caja(8, 30, 8, 7, CREMA); l.r(11, 33, 3, 4, K);
    });
    var bal = Math.round(Math.sin(t * 5));
    q.drawImage(llaves, 74 + bal, 18);
    q.drawImage(br, 56, 26);
    [[4, 8], [62, 4], [100, 14], [96, 56], [4, 44]].forEach(function (p, i) { if (Math.sin(t * 3 + i * 2) > -0.6) chispazo(q, p[0], p[1]); });
  }];
  V.etapa3b = [TQ, function (q, t, disc) {
    var sala = k.sLz('L3sala' + disc, 112, 80, function (l) {
      l.r(6, 6, 100, 74, '#8a6488'); for (var x = 6; x < 106; x += 12) l.r(x, 6, 5, 74, '#805a80');
      l.r(6, 62, 100, 18, MADE[2]); l.r(6, 62, 100, 2, K); [70, 77].forEach(function (y) { l.r(6, y, 100, 1, MADE[1]); });
      l.r(5, 5, 102, 1, K); l.r(5, 5, 1, 75, K); l.r(106, 5, 1, 75, K);
      l.caja(39, 10, 34, 30, CREMA, { r: 1 }); l.r(43, 14, 26, 22, '#2c3866'); l.el(61, 20, 4, 4, CREMA, { g: 0 });
      l.r(43, 26, 7, 10, '#3b2a66'); l.r(52, 29, 8, 7, '#5a4680'); l.r(62, 25, 7, 11, '#3b2a66'); l.p(45, 29, AM); l.p(55, 31, AM); l.p(64, 28, AM);
      l.r(55, 14, 2, 22, CREMA[1]); l.caja(36, 8, 7, 34, ROJO, { r: 2 }); l.caja(69, 8, 7, 34, ROJO, { r: 2 });
    });
    q.drawImage(sala, 0, 0);
    q.drawImage(sofa(), 14, 34);
    var p1 = { variedad: 'parque', fase: 3 }, p2 = { variedad: 'limon', fase: 2 };
    q.drawImage(k.sprPlanta(p1, 2, disc), -5, 19);
    q.drawImage(k.sprPlanta(p2, 2, disc), 78, 19);
    if (Math.sin(t * 2) > 0) chispazo(q, 26, 28); chispazo(q, 80, 10);
    q.drawImage(gato(), 45, 41 + (Math.sin(t * 2) > 0.7 ? -1 : 0));
  }];
  V.etapa4a = [k.AZ, function (q, t, disc) {
    var nave = k.sLz('L4vnave', 112, 80, function (l) {
      var x;
      l.pol([[7, 20], [30, 5], [30, 18], [55, 5], [55, 18], [80, 5], [80, 18], [104, 7], [104, 72], [7, 72]], ACERO, { k: 2 });
      for (x = 12; x < 102; x += 6) l.r(x, 22, 1, 49, ACERO[0]);
      l.r(8, 20, 96, 4, ROJO[1]); l.r(8, 24, 96, 1, K);
      for (x = 13; x < 100; x += 13) { l.caja(x, 28, 8, 7, AZUL, { r: 0 }); l.r(x + 1, 29, 2, 2, AZUL[3]); }
      l.caja(33, 40, 46, 32, GRIS, { r: 1 }); for (var y = 45; y < 70; y += 5) { l.r(34, y, 45, 1, GRIS[0]); l.r(34, y + 1, 45, 1, GRIS[3]); }
      l.caja(31, 38, 50, 4, AMA); for (x = 32; x < 80; x += 6) l.r(x, 39, 3, 3, K);
      l.caja(90, 1, 8, 13, MADE); l.caja(88, 0, 12, 3, MADE);
      l.r(0, 72, 112, 8, '#8e8ca8'); l.r(0, 72, 112, 1, K); for (x = 0; x < 112; x += 8) l.r(x, 76, 4, 1, AM);
      // cajas apiladas para dar escala
      k.cajaCarton(l, 84, 62, 11, 10); k.cajaCarton(l, 95, 62, 11, 10); k.cajaCarton(l, 89, 53, 11, 9);
    });
    q.drawImage(nave, 0, 0);
    var mini = k.sLz('L4vmini', 16, 24, function (l) {
      l.caja(5, 16, 3, 6, MAR); l.caja(8, 16, 3, 6, MAR); l.r(4, 21, 4, 2, ROJO[2]); l.r(8, 21, 4, 2, ROJO[2]);
      l.caja(3, 9, 10, 9, MORA, { r: 3 }); l.el(8, 6, 6, 6, MORA); l.el(8, 7, 3.5, 3.5, PIEL, { g: 0 }); l.r(5, 3, 7, 2, CAST[1]);
    });
    q.drawImage(mini, 18, 53);
    var gota = k.sLz('L4vgota', 7, 9, function (l) { l.pol([[3, 0], [6, 5], [3, 8], [0, 5]], AZUL, { k: 1 }); l.p(2, 4, '#ffffff'); });
    q.drawImage(gota, 33, 45 + Math.round((t * 3) % 4));
  }];
  V.etapa4b = [k.MO, function (q, t, disc) {
    var suelo = k.sLz('L4vsuelo', 112, 14, function (l) { l.r(0, 3, 112, 11, '#8e8ca8'); l.r(0, 3, 112, 1, K); for (var x = 0; x < 112; x += 10) { l.r(x, 8, 5, 3, AM); } });
    q.drawImage(suelo, 0, 66);
    [[1, 1, 0], [75, 2, 1], [38, 0, 2]].forEach(function (c, i) {
      var sube = Math.sin(t * 4 + i * 2) > 0 ? 1 : 0;
      var s = cv('L4vc' + c[2], 32, 60, hazCurro(c[2], { saluda: true }));
      q.drawImage(s, c[0], 19 - sube + c[1]);
      q.fillStyle = K; q.fillRect(c[0] + 32, 34 + c[1], 2, 1); q.fillRect(c[0] + 33, 38 + c[1], 3, 1);
    });
    chispazo(q, 30, 6); chispazo(q, 70, 12); if (Math.sin(t * 3) > 0) chispazo(q, 100, 4);
  }];
  V.chispas = [CO, function (q, t, disc) {
    var b = k.sLz('L4vch', 64, 66, function (l) { bustoDe(l, 'chispas', { mx: 2 }); });
    q.drawImage(b, 6, 14 + (Math.sin(t * 9) > 0.6 ? 1 : 0));
    var bombilla = k.sLz('L4vbomb', 26, 34, function (l) {
      l.el(13, 12, 11, 11, AMA, { brillo: 1 }); l.el(12, 11, 6, 6, '#ffe58a', { g: 0 }); l.lin(9, 10, 12, 16, NAR[1]); l.lin(12, 16, 14, 16, NAR[1]); l.lin(14, 16, 17, 10, NAR[1]);
      l.caja(8, 22, 10, 9, GRIS, { r: 2 }); [25, 28].forEach(function (y) { l.r(9, y, 9, 1, K); }); l.r(7, 5, 3, 3, '#ffffff');
    });
    q.drawImage(bombilla, 76, 17);
    q.drawImage(manita('L4vmch', PIEL, R('2c3866 40508a 5d70ad 8a9bd0')), 78, 45);
    var z = k.sLz('L4vzap', 14, 16, function (l) { l.pol([[8, 0], [1, 9], [6, 9], [3, 15], [13, 6], [8, 6], [12, 0]], CANA, { k: 1 }); });
    var f = ((t * 6) | 0) & 1;
    q.drawImage(z, 64 + f, 10); q.drawImage(z, 98 - f, 6); if (f === 0) q.drawImage(z, 99, 38);
    chispazo(q, 70, 34); chispazo(q, 2, 12); chispazo(q, 58, 2);
  }];
  V.rayo = [k.AZ, function (q, t, disc) {
    // líneas de velocidad
    q.fillStyle = '#ffffff';
    [[8, 34], [17, 24], [28, 40], [42, 18], [52, 30], [62, 36], [71, 22]].forEach(function (p, i) {
      var x = -((t * 60 + i * 23) % 30);
      q.fillRect(x + 4 | 0, p[0], p[1], 1); q.fillRect((x + 92) | 0, p[0] + 3, 22, 1);
    });
    var caja = k.sLz('L4vmoch', 30, 36, function (l) { l.caja(2, 2, 26, 32, TEAL, { r: 5, k: 3, trama: 1 }); l.r(4, 10, 22, 2, TEAL[0]); l.pol([[17, 13], [8, 24], [14, 24], [11, 32], [23, 20], [17, 20], [21, 13]], AMA, { k: 1 }); });
    q.drawImage(caja, 17, 34);
    var b = k.sLz('L4vra', 64, 66, function (l) { bustoDe(l, 'rayo', { mx: 3 }); });
    var bob = Math.sin(t * 8) > 0 ? 1 : 0;
    var buf = k.sLz('L4vbuf', 34, 16, function (l) { l.pol([[33, 2], [18, 5], [8, 1], [1, 6], [9, 8], [3, 14], [18, 11], [33, 12]], ROJO, { trama: 1 }); });
    q.drawImage(buf, 23 - bob, 52 + bob);
    q.drawImage(b, 34, 12 + bob);
    var pan = k.sLz('L4vpan', 112, 20, function (l) { l.tubo(56, 12, 102, 10, GRIS, 4); l.tubo(52, 12, 66, 12, NEGRO, 4); l.tubo(94, 10, 108, 8, NEGRO, 4); l.el(80, 14, 7, 6, AMA, { brillo: 1 }); });
    q.drawImage(pan, 0, 59);
    q.drawImage(manita('L4vmra', PIEL2, R('5a1f40 8f2a3c cc3f45 ff7a5a')), 44, 62);
    q.drawImage(manita('L4vmra', PIEL2, R('5a1f40 8f2a3c cc3f45 ff7a5a')), 90, 58);
  }];
  V.pedido = [k.MO, function (q, t, disc) {
    var nota = k.sLz('L3vnota' + disc, 52, 76, function (l) {
      l.pol([[2, 6], [48, 3], [50, 74], [40, 70], [30, 74], [20, 70], [10, 74], [3, 70]], CREMA);
      l.caja(17, 1, 17, 8, GRIS, { r: 2 }); l.r(22, 4, 7, 2, K);
      [[14, 0], [28, 1], [42, 2], [56, 0]].forEach(function (f) {
        var y = f[0];
        l.caja(8, y, 8, 8, CANA, { r: 0 });
        if (f[0] === 14) { l.lin(9, y + 4, 11, y + 6, VER[1], 2); l.lin(11, y + 6, 16, y - 1, VER[1], 2); }
        if (f[1] === 0) { if (disc) l.el(25, y + 4, 4.5, 4, ROJO); else { l.el(23, y + 5, 3.5, 3, VER); l.el(27, y + 3, 3.5, 3.5, OLI); } }
        else if (f[1] === 1) { l.el(25, y + 4, 4.5, 3, AMA); }
        else l.el(25, y + 5, 3.5, 4, MORA);
        l.r(33, y + 2, 2, 4, K); l.r(35, y + 2, 1, 1, K); l.lin(38, y + 1, 43, y + 7, CO, 2); l.lin(43, y + 1, 38, y + 7, CO, 2);
      });
    });
    q.drawImage(nota, 58, 3 + (Math.sin(t * 1.5) > 0.4 ? 1 : 0));
    q.drawImage(k.sBusto('prota', { boca: 'pena', cejas: 'pena', mx: 3, my: -1, disc: disc }), -3, 15);
    var rasca = Math.round(Math.sin(t * 8));
    var br = k.sLz('L3vrasca', 24, 44, function (l) { l.tubo(7, 40, 16, 18, MORA, 7); l.caja(5, 3, 13, 11, PIEL, { r: 4 }); [7, 11, 15].forEach(function (x) { l.caja(x - 2, 1, 3, 5, PIEL, { r: 1 }); }); });
    q.drawImage(br, 38 + rasca, 19);
    var duda = k.sLz('L3vduda', 13, 18, function (l) { l.mat(2, 1, ['.yyyyy.', 'yyyyyyy', 'yy...yy', '....yyy', '...yyy.', '..yyy..', '..yy...', '.......', '..yy...', '..yy...'], { y: AM }); for (var j = 17; j >= 0; j--) for (var i = 12; i >= 0; i--) if (!l.g(i, j) && [l.g(i - 1, j), l.g(i + 1, j), l.g(i, j - 1), l.g(i, j + 1)].indexOf(AM) >= 0) l.p(i, j, K); });
    q.drawImage(duda, 2, 3 + rasca);
    var gota = k.sLz('L4vgota', 7, 9, function (l) { l.pol([[3, 0], [6, 5], [3, 8], [0, 5]], AZUL, { k: 1 }); l.p(2, 4, '#ffffff'); });
    q.drawImage(gota, 4, 30 + Math.round((t * 4) % 5));
  }];
})();

/* Arte de "Del banco al búnker": lugar 8 (LA ISLA). Paraíso hortera de tebeo. */
(function () {
  'use strict';
  var A = window.TrapiArte, k = A.KIT;
  var W = k.W, H = k.H, K = k.K, R = k.R, cv = k.cv, cl = k.cl, azar = k.azar, Lz = k.Lz;
  var PIEL = k.PIEL, PIEL2 = k.PIEL2, CAST = k.CAST, NEGRO = k.NEGRO, CANA = k.CANA, ROJO = k.ROJO, NAR = k.NAR,
    AMA = k.AMA, VER = k.VER, OLI = k.OLI, TEAL = k.TEAL, AZUL = k.AZUL, MAR = k.MAR, MORA = k.MORA,
    ROSA = k.ROSA, MADE = k.MADE, GRIS = k.GRIS, CREMA = k.CREMA, CR = k.CR, AM = k.AM, CO = k.CO, TQ = k.TQ, MO = k.MO, AZ = k.AZ;
  var VID = R('8fb8c4 b8dce2 e0f4f4 ffffff'), ROCA = R('452338 6a3650 8c5066 b0757c'), ARENA = R('c9975c e3bc7c f2d79c fdeec2'),
    MENTA = R('2f9a82 5fd0ac 9cf0cc dcfff0'), FRESA = R('b8487a ee72a0 ff9dbc ffd4e2'), VAINI = R('d8ad62 f6d58c fff0bc ffffff');
  var BL = '#ffffff';

  function n(v, id) { return (v.niveles && v.niveles[id]) || 0; }
  function tramo(x) { return x >= 25 ? 3 : x >= 10 ? 2 : x >= 1 ? 1 : 0; }
  function rect(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w, h); }
  function img(ctx, s, x, y) { ctx.drawImage(s, Math.round(x), Math.round(y)); }
  function gris(l) { // apaga un dibujo entero
    for (var i = 0; i < l.d.length; i++) {
      var c = l.d[i]; if (!c || c === K || c.charAt(0) !== '#') continue;
      var v = parseInt(c.slice(1), 16), y = ((v >> 16) * 0.3 + (v >> 8 & 255) * 0.55 + (v & 255) * 0.15) * 0.5 + 62 | 0;
      l.d[i] = 'rgb(' + y + ',' + (y - 4) + ',' + (y + 12) + ')';
    }
  }
  function candado(ctx, x, y) { img(ctx, A.sprite('candado'), x - 12, y - 12); }
  function rayito(l, x, y, c) { l.pol([[x + 3, y], [x - 2, y + 6], [x + 1, y + 6], [x - 1, y + 11], [x + 5, y + 4], [x + 2, y + 4], [x + 5, y]], c || AMA, { k: 1 }); }
  function hojaPalma(l, x, y, dx, dy, ramp) { // hoja arqueada con flecos
    var mx = x + dx * 0.55, my = y + dy * 0.2 - 8, ex = x + dx, ey = y + dy;
    l.pol([[x, y - 2], [mx, my - 3], [ex, ey], [mx + 1, my + 5], [x, y + 3]], ramp || VER);
    l.lin(x, y, mx, my + 1, (ramp || VER)[0]); l.lin(mx, my + 1, ex, ey, (ramp || VER)[0]);
    for (var i = 1; i < 4; i++) { var f = i / 4, px = x + (ex - x) * f, py = y + (ey - y) * f - Math.sin(f * 3.14) * 6; l.lin(px, py + 1, px + (dx > 0 ? 3 : -3), py + 5, (ramp || VER)[0]); }
  }
  function cocoFruto(l, x, y, chispa) { l.el(x, y, 4.5, 4.5, MADE, { brillo: 1 }); l.p(x - 2, y - 1, MADE[0]); if (chispa) rayito(l, x - 1, y - 5); }
  // helado de cucurucho a capas
  function bola(l, x, y, rx, ry, ramp) { l.el(x, y, rx, ry, ramp, { trama: 1 }); l.r(x - rx * 0.55 | 0, y - ry * 0.5 | 0, 2, 2, ramp[3]); }

  // ---------- fondo: cielo, mar y arena ----------
  function fondo8(disc) {
    return cv('L8bg' + (disc ? 'd' : ''), W, H, function (l) {
      var i, x, y;
      k.degradado(l, 0, 56, R('3b2a86 5038c4 8a58c8 d9708c'));
      k.degradado(l, 56, 94, R('d9708c ff7a6c ff9f36 ffc83d ffe58a'));
      // sol con franjas
      var sol = new Lz(W, H); sol.el(38, 80, 24, 24, AMA, { brillo: 1 });
      for (y = 56; y < 92; y++) for (x = 12; x < 66; x++) { var c = sol.g(x, y); if (c && !(y > 74 && (y % 5) < (y > 84 ? 2 : 1))) l.p(x, y, c); }
      // nubes y estrellas
      [[66, 16, 13], [152, 40, 11], [16, 30, 9]].forEach(function (p) { l.el(p[0], p[1], p[2], 4, ROSA, { k: 1 }); l.el(p[0] - 4, p[1] - 3, p[2] * 0.55, 4, ROSA, { k: 1 }); l.r(p[0] - p[2] + 3, p[1] - 1, p[2] * 2 - 6, 3, ROSA[2]); });
      [[10, 8], [40, 5], [96, 9], [132, 6], [120, 24], [186, 34], [52, 40]].forEach(function (p) { l.r(p[0] - 1, p[1], 3, 1, CR); l.r(p[0], p[1] - 1, 1, 3, CR); });
      // islotes lejanos
      [[10, 93, 16], [178, 93, 22]].forEach(function (p) { l.forma(p[0] - p[2], p[1] - 8, p[0] + p[2], p[1], function (a, b) { var u = (a - p[0]) / p[2], w = (b - p[1]) / 8; return u * u + w * w <= 1 && b < p[1]; }, R('3b2a86 5a3f96 7d5aa8 a18cff'), { g: 0 }); });
      // mar
      k.degradado(l, 93, 156, R('2f48b8 2f6bff 1a8e86 1fb5a3 7ee0c8'));
      l.r(0, 93, W, 1, '#2f48b8');
      for (y = 97; y < 136; y += 6) for (x = (y * 7) % 23; x < W; x += 29) l.r(x, y, 7 + (y % 4), 1, y < 115 ? '#7aa6ff' : '#7ee0c8');
      for (y = 95; y < 112; y += 3) l.r(38 - (110 - y), y, (110 - y) * 2 - 6, 1, y < 101 ? '#ffe58a' : '#ffc83d');
      // playa: costa ondulada
      function costa(x) { return 150 + Math.sin(x * 0.075 + 1) * 3 - (x < 58 ? (58 - x) * 0.34 : 0) - (x > 128 ? (x - 128) * 0.3 : 0); }
      for (x = 0; x < W; x++) {
        var c0 = Math.round(costa(x));
        l.r(x, c0 - 3, 1, 2, '#e0f4f4'); l.r(x, c0 - 1, 1, 1, '#b8dce2');
        for (y = c0; y < H; y++) l.p(x, y, y < c0 + 3 ? ARENA[0] : y < c0 + 6 ? ((x + y) & 1 ? ARENA[0] : ARENA[1]) : ARENA[1]);
      }
      for (i = 0; i < 260; i++) { x = azar(i) * W | 0; y = 160 + (azar(i + 500) * 62 | 0); l.r(x, y, i % 5 ? 1 : 2, 1, i % 3 ? ARENA[2] : ARENA[0]); }
      for (y = 166; y < 222; y += 17) for (x = (y * 5) % 31; x < W; x += 47) { l.lin(x, y, x + 5, y - 1, ARENA[2]); l.lin(x + 5, y - 1, x + 11, y, ARENA[2]); }
      // conchas, estrella de mar y flores
      [[9, 179], [101, 158], [183, 190], [128, 219]].forEach(function (p) { l.el(p[0], p[1], 3, 2.2, ROSA, { k: 1 }); l.p(p[0], p[1], ROSA[3]); l.p(p[0] - 2, p[1], ROSA[0]); });
      [[20, 205], [182, 158]].forEach(function (p) {
        var q = []; for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i & 1 ? 2 : 4.6; q.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]); }
        l.pol(q, NAR); l.p(p[0], p[1], AM);
      });
      // matas de los lados
      [[2, 146], [190, 150]].forEach(function (p) { [[-6, -9], [0, -13], [6, -8], [-9, -3], [9, -3]].forEach(function (d) { hojaPalma(l, p[0], p[1] + 2, d[0], d[1], disc ? OLI : VER); }); l.el(p[0], p[1] - 2, 3, 3, FRESA); l.p(p[0], p[1] - 2, AM); });
    });
  }

  // ---------- volcán heladero (m_volcan) ----------
  function sVolcan(tr, disc) {
    return cv('L8vol' + tr + (disc ? 'd' : ''), 104, 108, function (l) {
      var i;
      var b = new Lz(104, 108);
      // cono de roca
      b.pol([[36, 42], [68, 42], [76, 58], [84, 76], [101, 100], [86, 105], [20, 105], [3, 100], [20, 76], [28, 58]], ROCA, { k: 4, trama: 1 });
      [[30, 66, 22, 82], [74, 64, 82, 84], [44, 92, 36, 102], [70, 88, 78, 100], [18, 90, 12, 99]].forEach(function (p) { b.lin(p[0], p[1], p[2], p[3], ROCA[0]); });
      [[26, 74], [78, 70], [16, 95], [89, 95], [33, 55]].forEach(function (p) { b.r(p[0], p[1], 4, 2, ROCA[2]); });
      // boca del cráter
      b.el(52, 43, 18, 5, ROCA); b.el(52, 43, 14, 3, R('22203a 33304c 4a4768 6a668e'), { g: 0 });
      // base con vegetación
      [[10, 101, 9, 4], [24, 105, 11, 3], [82, 105, 12, 3], [95, 101, 8, 4]].forEach(function (p) { b.el(p[0], p[1], p[2], p[3], disc ? OLI : VER, { trama: 1 }); });
      if (!tr) { gris(b); l.pon(b, 0, 0); return; }
      l.pon(b, 0, 0);
      var sab = [FRESA, MENTA, VAINI];
      // coladas de helado: chorros gordos y ondulados que acaban en goterón
      function colada(x0, x1, y1, ramp, g, fase) {
        function cx(y) { return x0 + (x1 - x0) * (y - 42) / (y1 - 42) + Math.sin(y * 0.23 + fase) * 2.2; }
        l.forma(Math.min(x0, x1) - g - 4, 41, Math.max(x0, x1) + g + 4, y1 + g + 2, function (a, b) {
          if (b >= 41 && b <= y1 && Math.abs(a - cx(b)) <= g * (b < 48 ? 1.5 : 1)) return true;
          return Math.hypot(a - cx(y1), b - y1) <= g * 1.45;
        }, ramp, { k: 2 });
        l.r(cx(y1) - 2 | 0, y1 - 2, 2, 2, ramp[3]);
      }
      colada(41, 25, 69, FRESA, 3, 0);
      if (tr >= 2) { colada(62, 80, 76, MENTA, 3, 2); colada(52, 52, 52, VAINI, 3, 1); }
      if (tr >= 3) { colada(37, 14, 90, VAINI, 2.5, 3); colada(68, 91, 92, FRESA, 2.5, 5); }
      // copete en remolino
      var capas = tr >= 3 ? [[52, 37, 19, 8], [52, 28, 15, 7], [52, 20, 11, 6], [52, 13, 7, 5]] : tr === 2 ? [[52, 37, 18, 8], [52, 28, 13, 7], [52, 20, 8, 5]] : [[52, 38, 15, 7], [52, 30, 10, 6]];
      for (i = 0; i < capas.length; i++) bola(l, capas[i][0] + (i & 1 ? 2 : -1), capas[i][1], capas[i][2], capas[i][3], tr === 1 ? FRESA : sab[i % (tr === 2 ? 2 : 3)]);
      var top = capas[capas.length - 1], ty = top[1] - top[3];
      var punta = tr === 1 ? FRESA : sab[capas.length % (tr === 2 ? 2 : 3)];
      bola(l, 53, ty, 5, 3.5, punta); l.pol([[50, ty - 1], [56, ty - 2], [58, ty - 7]], punta, { k: 1 });
      if (tr >= 3) { l.el(46, 10, 4, 4, ROJO, { brillo: 1 }); l.lin(46, 6, 50, 2, VER[1]); [[42, 33], [60, 35], [47, 27], [58, 24], [50, 18], [64, 38], [39, 39]].forEach(function (p, j) { l.lin(p[0], p[1], p[0] + 2, p[1] + (j & 1 ? 1 : -1), [AM, AZ, CO, MO][j % 4]); }); }
      // máquina incrustada: frontal cromado, toldillo, grifo y cucurucho
      l.caja(38, 59, 28, 27, CANA, { r: 5, k: 2 });
      for (i = 0; i < 7; i++) { var tc = i & 1 ? CREMA : ROJO; l.r(38 + i * 4, 59, 4, 5, tc[2]); l.el(40 + i * 4, 64, 2, 1.8, tc, { k: 1 }); }
      l.caja(42, 68, 10, 7, TEAL, { r: 1 }); l.r(44, 70, 5, 2, '#7ee0c8');
      [AM, CO, AZ].forEach(function (c, j) { if (j < tr) l.r(55, 67 + j * 4, 3, 3, c); });
      l.lin(60, 74, 66, 69, K, 3); l.lin(60, 74, 66, 69, GRIS[3]); l.el(67, 68, 2.5, 2.5, ROJO);
      l.caja(46, 77, 12, 5, GRIS, { r: 1 }); l.caja(50, 82, 4, 3, GRIS);
      l.pol([[47, 92], [57, 92], [52, 103]], NAR); l.lin(49, 94, 54, 97, NAR[0]); l.lin(55, 94, 50, 98, NAR[0]);
      bola(l, 52, 90, 6, 4, sab[0]); if (tr >= 2) bola(l, 52, 86.5, 4.5, 3, MENTA);
      if (tr >= 3) { [[35, 92], [69, 92]].forEach(function (p) { l.pol([[p[0] - 4, p[1]], [p[0] + 4, p[1]], [p[0], p[1] + 10]], NAR); bola(l, p[0], p[1] - 2, 5, 4, p[0] < 50 ? VAINI : MENTA); }); }
    });
  }

  // ---------- palmera que ordeña cocos (m_coco) ----------
  function sPalma(tr, disc) {
    return cv('L8pal' + tr + (disc ? 'd' : ''), 58, 112, function (b) {
      var i, l = b;
      // tronco a anillos, curvado
      for (i = 0; i < 11; i++) { var f = i / 10, x = 13 + Math.sin(f * 2.2) * 8, y = 106 - i * 7.6; l.caja(x - 5 + f * 1.5, y - 8, 10 - f * 3, 9, MADE, { r: 2 }); }
      l.el(13, 107, 9, 3, MADE);
      var cx = 20, cy = 30;
      [[-20, -4], [-13, -20], [3, -24], [20, -18], [29, -2], [-18, 12], [24, 13]].forEach(function (d, j) { hojaPalma(l, cx, cy, d[0], d[1], j & 1 ? OLI : VER); });
      var cocos = [[13, 35], [27, 36], [20, 43]]; if (tr >= 2) cocos.push([6, 42], [34, 42]);
      // tubos hasta el depósito
      if (tr) {
        l.tubo(20, 44, 30, 56, TEAL, 2); l.tubo(30, 56, 40, 66, TEAL, 2); l.tubo(40, 66, 40, 78, TEAL, 2);
        if (tr >= 2) { l.tubo(30, 44, 48, 56, NAR, 2); l.tubo(48, 56, 47, 79, NAR, 2); }
      }
      cocos.forEach(function (p) { cocoFruto(l, p[0], p[1], false); });
      if (!disc && tr) [[9, 39], [31, 37]].forEach(function (p) { rayito(l, p[0], p[1]); });
      // depósito de zumo eléctrico
      var liq = disc ? R('c9a97c e6cda0 fff4dc ffffff') : R('1a8e86 3ddcb4 8cffd8 e6fff6');
      l.caja(29, 80, 25, 24, VID, { r: 6 });
      l.forma(31, 85, 52, 102, function (a, q) { return a > 31 && a < 52 && q > 87 + Math.sin(a * 0.6) && q < 102; }, liq, { trama: 1, g: 0 });
      l.r(33, 83, 2, 16, BL);
      l.caja(32, 76, 19, 6, disc ? MADE : AMA, { r: 2 }); l.caja(27, 102, 29, 7, GRIS, { r: 2 }); l.r(31, 105, 3, 2, CO); l.r(36, 105, 3, 2, AM);
      if (!disc && tr) rayito(l, 39, 89, AMA);
      else l.el(42, 95, 3, 3, MADE, { g: 0 });
      // palanca de ordeño
      l.lin(27, 93, 22, 87, K, 3); l.lin(27, 93, 22, 87, GRIS[3]); l.el(21, 86, 2.5, 2.5, ROJO);
      if (tr >= 2) { l.el(52, 80, 5, 5, CREMA); l.lin(52, 80, 54, 77, CO); l.p(52, 80, K); }
      if (tr >= 3) { l.lin(42, 76, 42, 67, K, 3); l.lin(42, 76, 42, 68, GRIS[2]); l.el(42, 65, 4, 4, disc ? AMA : AZUL, { brillo: 1 }); l.caja(29, 85, 25, 2, AMA); l.caja(29, 100, 25, 2, AMA); }
      if (!tr) gris(l);
    });
  }

  // ---------- Banco de la Palmera (i_banco) ----------
  function sBanco(tr, disc) {
    return cv('L8ban' + tr + (disc ? 'd' : ''), 60, 100, function (l) {
      var alto = tr >= 3 ? 40 : tr === 2 ? 45 : 50, i;
      // palmeras de coronación
      [[-17, -3], [-11, -15], [2, -18], [13, -13], [18, -1]].forEach(function (d, j) { hojaPalma(l, 30, alto - 18, d[0], d[1], j & 1 ? OLI : VER); });
      // frontón
      var tejado = tr >= 3 ? AMA : tr === 2 ? TEAL : R('8f3f2a c2603a e08250 f5a674');
      l.pol([[2, alto + 4], [30, alto - 20], [58, alto + 4]], tejado, { k: 3 });
      l.el(30, alto - 6, 7, 7, CREMA); k.hacerMoneda(l, 30, alto - 6, 4.5);
      l.caja(3, alto + 3, 54, 8, CREMA, { r: 1 }); for (i = 7; i < 54; i += 8) l.r(i, alto + 6, 4, 2, tejado[1]);
      // interior
      l.r(6, alto + 11, 48, 84 - alto, K); l.r(7, alto + 11, 46, 84 - alto, '#2c3866');
      // cámara acorazada
      l.el(30, 78, 11, 11, tr >= 3 ? AMA : GRIS, { brillo: 1 }); l.el(30, 78, 7, 7, tr >= 3 ? R('b9761f c98a2a e89d2b ffc83d') : GRIS); l.lin(25, 78, 35, 78, K); l.lin(30, 73, 30, 83, K); l.el(30, 78, 2.5, 2.5, ROJO);
      // columnas de tronco con capitel de hojas
      var cols = tr >= 3 ? [4, 14, 40, 50] : tr === 2 ? [6, 16, 38, 48] : [8, 46];
      cols.forEach(function (x) {
        for (var y = alto + 11; y < 91; y += 6) l.caja(x, y, 6, 6, tr >= 3 ? CREMA : MADE, { r: 1, k: 1 });
        l.pol([[x - 2, alto + 11], [x + 8, alto + 11], [x + 6, alto + 16], [x + 3, alto + 13], [x, alto + 16]], disc ? OLI : VER, { k: 1 });
      });
      // escalones
      l.caja(3, 90, 54, 5, CANA, { r: 1 }); l.caja(0, 94, 60, 5, CANA, { r: 1 });
      if (tr >= 2) { k.hacerMoneda(l, 13, 91, 3.5); k.hacerMoneda(l, 47, 91, 3.5); l.lin(30, alto - 20, 30, alto - 30, K, 2); l.pol([[31, alto - 30], [42, alto - 27], [31, alto - 23]], ROJO); }
      if (tr >= 3) { [[17, 95], [43, 95]].forEach(function (p) { k.hacerMoneda(l, p[0], p[1] - 3, 3.5); k.hacerMoneda(l, p[0] + 4, p[1], 3.5); k.hacerMoneda(l, p[0] - 4, p[1], 3.5); }); l.el(30, alto - 31, 3, 3, AMA, { brillo: 1 }); }
      if (!tr) {
        gris(l);
        [[60, 68], [86, 78]].forEach(function (p) { l.lin(8, p[0], 52, p[1], K, 7); l.lin(8, p[0], 52, p[1], MADE[2], 5); l.p(11, p[0], K); l.p(49, p[1], K); });
      }
    });
  }

  // ---------- submarino de bañera (z_submarino) ----------
  function sSub(tr, disc, parp) {
    return cv('L8sub' + tr + (disc ? 'd' : '') + (parp ? 'p' : ''), 64, 40, function (l) {
      var casco = tr >= 3 ? AMA : tr === 2 ? ROJO : CANA, i;
      // periscopio con ojo
      l.tubo(24, 18, 24, 6, GRIS, 3); l.caja(17, 2, 12, 8, GRIS, { r: 3 }); l.el(19, 6, 3.5, 3.5, BL); if (parp) l.r(17, 6, 4, 1, K); else l.r(17, 5, 2, 3, K);
      // torreta
      l.caja(17, 14, 18, 12, casco, { r: 5 });
      // bañera
      l.pol([[4, 24], [60, 24], [55, 34], [47, 38], [17, 38], [9, 34]], casco, { k: 3 });
      l.caja(2, 21, 60, 6, casco, { r: 3 });
      [17, 32, 47].forEach(function (x, j) { if (j < tr + 1) { l.el(x, 31, 3.8, 3.8, tr >= 3 ? CANA : AMA); l.el(x, 31, 2.2, 2.2, AZUL); l.p(x - 1, 30, BL); } });
      // grifo y patito
      l.tubo(52, 21, 52, 14, GRIS, 2); l.tubo(52, 14, 47, 14, GRIS, 2); l.r(46, 16, 2, 2, '#7aa6ff');
      if (tr >= 2) { l.lin(33, 14, 33, 2, K, 2); l.pol([[34, 2], [45, 5], [34, 9]], tr >= 3 ? ROJO : TEAL); l.p(37, 5, CR); }
      if (tr >= 3) { l.caja(40, 14, 8, 8, MADE, { r: 2 }); k.hacerMoneda(l, 44, 15, 3.5); l.el(8, 18, 4.5, 4, AMA); l.el(8, 13, 3, 3, AMA); l.r(3, 13, 3, 2, NAR[2]); l.p(7, 12, K); }
      if (!tr) gris(l);
      // línea de flotación
      for (i = 0; i < 64; i++) { var y = 35 + (((i + 2) / 5 | 0) & 1); l.r(i, y, 1, 40 - y, undefined); for (var j = y; j < 40; j++) l.d[j * 64 + i] = undefined; if (i > 3 && i < 61) { l.p(i, y, '#e0f4f4'); if ((i % 9) < 5) l.p(i, y + 2, '#7ee0c8'); } }
    });
  }

  // ---------- hamaca (i_hamaca) ----------
  function sPostes(tr) {
    return cv('L8post' + tr, 80, 62, function (l) {
      [8, 70].forEach(function (x, j) {
        for (var y = 10; y < 56; y += 7) l.caja(x - 3, y, 6, 8, tr >= 3 ? AMA : MADE, { r: 2 });
        l.el(x, 9, 4, 4, tr >= 3 ? AMA : MADE, { brillo: 1 }); l.el(x, 57, 7, 2.5, ARENA);
        if (tr >= 2 && !j) { hojaPalma(l, x, 7, 12, -4, VER); hojaPalma(l, x, 7, -7, 3, OLI); }
      });
    });
  }
  function telaHamaca(l, ramp, raya, x0, x1, y0) {
    var xm = (x0 + x1) / 2, mr = (x1 - x0) / 2;
    function arr(a) { var u = (a - xm) / mr; return y0 + (1 - u * u) * 10; }
    function aba(a) { var u = (a - xm) / mr; return y0 + 3 + (1 - u * u) * 21; }
    l.forma(x0, y0, x1, y0 + 26, function (a, b) { return a >= x0 && a <= x1 && b >= arr(a) && b <= aba(a); }, ramp, { k: 2 });
    for (var x = x0 + 2; x < x1 - 1; x++) {
      var m = (arr(x) + aba(x)) / 2;
      l.r(x, m | 0, 1, 3, raya); if (x % 4 === 0) { l.lin(x, aba(x) + 1, x, aba(x) + 4, raya); }
    }
  }
  function sHamaca(tr) { // tela delantera, entre los postes
    return cv('L8ham' + tr, 80, 62, function (l) {
      var ramp = tr >= 3 ? MORA : tr === 2 ? TEAL : ROJO;
      l.lin(8, 15, 15, 24, K, 3); l.lin(8, 15, 15, 24, CREMA[1]); l.lin(70, 15, 64, 24, K, 3); l.lin(70, 15, 64, 24, CREMA[1]);
      if (!tr) { // enrollada y vacía
        telaHamaca(l, GRIS, GRIS[0], 13, 66, 20); gris(l); return;
      }
      telaHamaca(l, ramp, tr >= 3 ? AM : CR, 13, 66, 23);
    });
  }
  function sPiernas(nuevo) { // piernas estiradas y pies al fresco por la derecha
    return cv('L8pier' + (nuevo ? 1 : 0), 36, 22, function (l) {
      var z = nuevo ? ROJO : GRIS;
      [[0, 0], [5, 4]].forEach(function (d) {
        var x = d[0], y = d[1];
        l.tubo(3 + x, 16 + y, 19 + x, 11 + y, MAR, 5);
        // zapatilla de perfil, punta arriba y suela hacia fuera
        l.pol([[19 + x, 9 + y], [23 + x, 8 + y], [23 + x, 4 + y], [27 + x, 4 + y], [27 + x, 14 + y], [19 + x, 14 + y]], z);
        l.r(26 + x, 5 + y, 2, 9, CREMA[2]); l.lin(28 + x, 4 + y, 28 + x, 14 + y, K); l.p(22 + x, 10 + y, CR); l.p(23 + x, 11 + y, CR);
      });
    });
  }
  function sFlotador(cabeza) { // flotador de flamenco
    return cv('L8flot' + (cabeza ? 1 : 0), 44, 26, function (l) {
      if (cabeza) {
        l.tubo(10, 19, 5, 13, ROSA, 3); l.tubo(5, 13, 9, 6, ROSA, 3); l.el(10, 6, 4.5, 4, ROSA);
        l.pol([[7, 5], [2, 7], [2, 11], [5, 9], [7, 9]], CREMA); l.r(1, 9, 2, 3, K); l.r(10, 4, 2, 2, K);
      }
      l.forma(5, 13, 39, 25, function (a, b) { var u = (a - 22) / 15, v = (b - 19) / 5.5; var u2 = (a - 22) / 9, v2 = (b - 17) / 2.6; return u * u + v * v <= 1 && u2 * u2 + v2 * v2 > 1; }, ROSA, { brillo: 1 });
      l.pol([[36, 15], [43, 11], [40, 19]], ROSA);
    });
  }
  function sCoctel(disc) {
    return cv('L8coct' + (disc ? 'd' : ''), 14, 18, function (l) {
      cocoFruto(l, 6.5, 12, false); l.el(6.5, 9, 3.5, 1.5, CREMA, { g: 0 }); l.lin(7, 9, 11, 2, K, 3); l.lin(7, 9, 11, 2, disc ? AM : CO);
      l.pol([[1, 5], [6, 2], [8, 7]], ROSA, { k: 1 });
    });
  }

  // ---------- género: carretilla de cocos y helados ----------
  function sCarro(lleno, disc) {
    return cv('L8carro' + lleno + (disc ? 'd' : ''), 36, 34, function (l) {
      var POS = [[7, 20], [15, 20], [23, 20], [30, 20], [11, 14], [19, 14], [27, 14], [15, 8], [23, 8]];
      for (var i = 0; i < lleno; i++) {
        var p = POS[i];
        if (i % 3 === 1) { l.pol([[p[0] - 3, p[1] - 1], [p[0] + 3, p[1] - 1], [p[0], p[1] + 7]], NAR, { k: 1 }); bola(l, p[0], p[1] - 3, 4, 4, [FRESA, MENTA, VAINI][(i / 3 | 0) % 3]); }
        else cocoFruto(l, p[0], p[1], !disc && i % 2 === 0);
      }
      l.caja(2, 22, 32, 8, MADE, { r: 1 }); for (var x = 7; x < 32; x += 7) l.r(x, 24, 1, 5, MADE[0]); l.r(4, 25, 28, 1, MADE[3]);
      [8, 28].forEach(function (x) { l.el(x, 30, 3.5, 3.5, NEGRO); l.p(x, 30, BL); });
    });
  }
  function cajas(ctx, v) { // armario: cofres apilados
    var a = Math.ceil(cl(n(v, 'armario'), 0, 6) / 2); if (!a) return;
    var s = cv('L8cofre', 18, 13, function (l) { l.caja(1, 3, 15, 8, MADE, { r: 1 }); l.caja(1, 1, 15, 5, MADE, { r: 2 }); l.r(4, 2, 2, 9, AMA[1]); l.r(11, 2, 2, 9, AMA[1]); l.r(7, 5, 3, 3, AM); });
    for (var i = 0; i < a; i++) img(ctx, s, 173 - (i & 1) * 2, 170 - i * 9);
    k.brillar(ctx, v, 'armario', 172, 170 - (a - 1) * 9, 18, a * 9 + 4);
  }

  // ---------- reparto, bichos y guardias ----------
  function sRayo(tr) {
    return cv('L8rayo' + tr, 46, 56, function (l) {
      var j = new Lz(32, 60);
      k.persona(j, {
        ropa: AMA, pant: NEGRO, zap: ROJO, piel: PIEL2, pelo: NEGRO, sentado: tr === 2, brazoD: tr ? [29, 33] : undefined,
        extra: function (l, cab) {
          l.forma(6, cab - 12, 26, cab - 1, function (a, b) { var u = (a - 16) / 10, w = (b - cab) / 10.5; return u * u + w * w <= 1 && b < cab - 3; }, ROJO);
          rayito(l, 14, cab - 11);
        }
      });
      if (tr === 3) { // furgoneta
        l.caja(2, 16, 34, 30, ROJO, { r: 4 }); l.caja(28, 24, 16, 22, ROJO, { r: 4 }); l.caja(31, 27, 10, 9, VID, { r: 2 }); l.el(36, 33, 3.5, 3.5, PIEL2); l.p(35, 33, K); l.p(38, 33, K);
        rayito(l, 16, 24);
        [11, 35].forEach(function (x) { l.el(x, 47, 6, 6, NEGRO); l.el(x, 47, 2, 2, GRIS); });
      } else if (tr === 4) { // dron
        l.lin(8, 8, 38, 8, K, 3); [8, 38].forEach(function (x) { l.lin(x, 3, x, 8, K, 2); l.el(x, 3, 7, 1.6, GRIS); });
        l.caja(15, 5, 16, 10, MORA, { r: 4 }); l.el(23, 10, 3, 3, TEAL); l.lin(19, 15, 18, 22, K); l.lin(27, 15, 28, 22, K);
        l.caja(14, 22, 18, 15, MADE, { r: 2 }); cocoFruto(l, 23, 30);
      } else {
        l.caja(3, 16, 14, 18, TEAL, { r: 3 }); rayito(l, 8, 20);
        l.pon(j, 7, tr === 0 ? -5 : tr === 1 ? -9 : -12);
        if (tr === 1) { l.lin(8, 49, 37, 49, K, 4); l.lin(9, 49, 36, 49, TEAL[2], 2); l.lin(36, 48, 33, 30, K, 3); l.lin(36, 48, 33, 30, GRIS[2]); l.lin(30, 30, 37, 30, K, 2); [8, 38].forEach(function (x) { l.el(x, 51, 4, 4, NEGRO); l.p(x, 51, BL); }); }
        if (tr === 2) { l.pol([[6, 38], [28, 39], [34, 30], [40, 34], [42, 46], [8, 48]], ROJO); l.lin(34, 31, 33, 25, K, 3); l.caja(8, 36, 16, 5, NEGRO, { r: 2 }); [11, 37].forEach(function (x) { l.el(x, 48, 6, 6, NEGRO); l.el(x, 48, 2, 2, GRIS); }); }
      }
    });
  }
  function entrega(ctx, v, t, red) {
    if (v.entrega == null) return;
    var p = cl(v.entrega, 0, 1), tr = cl(n(v, 'transporte'), 0, 4) | 0;
    var x = -46 + p * 238, y = tr === 4 ? 150 + Math.sin(p * 12) * 4 : 166 - (!red && tr === 0 && ((p * 40) | 0) & 1 ? 2 : 0);
    if (!red && tr > 0) for (var i = 0; i < 3; i++) rect(ctx, x - 8 - i * 3, y + 30 + i * 8, 7, 1, CR);
    k.sombra(ctx, Math.round(x) + 23, 221, 34);
    img(ctx, sRayo(tr), x, y);
    k.brillar(ctx, v, 'rayo', x + 6, y + 8, 32, 40); k.brillar(ctx, v, 'transporte', x + 4, y + 30, 36, 24);
  }
  function sPato() { // flotador de pato del guardia
    return cv('L8pato', 40, 26, function (l) {
      l.forma(7, 11, 37, 25, function (a, b) { var u = (a - 22) / 15, v = (b - 18) / 7; var u2 = (a - 22) / 9, v2 = (b - 14) / 2.5; return u * u + v * v <= 1 && u2 * u2 + v2 * v2 > 1; }, AMA, { brillo: 1 });
      l.pol([[33, 14], [39, 9], [38, 18]], AMA);
      l.el(8, 12, 5.5, 5.5, AMA, { brillo: 1 }); l.pol([[4, 12], [0, 13], [1, 16], [5, 15]], NAR); l.r(7, 9, 2, 2, K);
    });
  }
  function unGuardia(ctx, v, x, y, paso) {
    k.sombra(ctx, Math.round(x) + 16, y + 58, 28);
    img(ctx, k.spr('guardia', { paso: paso }, v.discreto), x, y - (paso ? 1 : 0));
    img(ctx, sPato(), x - 5, y + 27 - (paso ? 1 : 0));
  }
  function guardia(ctx, v, t, red) {
    var g = k.guardiaPos(v); if (!g) return;
    var paso = g.anda && !red ? ((((v.guardia.p || 0) * 40) | 0) & 1) * 2 : 0;
    unGuardia(ctx, v, g.x, g.y, paso);
    if (v.guardia.estado === 'aviso') k.alerta(ctx, g.x + 6, g.y - 16, t, red);
  }
  function redada(ctx, v, t, red) {
    if (v.redada == null) return;
    var p = cl(v.redada, 0, 1), caja = cv('L8caja', 20, 18, function (l) { l.caja(1, 5, 17, 11, MADE, { r: 1 }); cocoFruto(l, 6, 5); bola(l, 13, 5, 3.5, 3.5, MENTA); l.r(3, 10, 13, 1, MADE[0]); });
    for (var i = 2; i >= 0; i--) {
      var alto = 8 + i * 56, x, lleva = p >= 0.48;
      if (p < 0.45) x = alto + (1 - p / 0.45) * 200; else if (p > 0.55) x = alto + (p - 0.55) / 0.45 * 200; else x = alto;
      var anda = !red && (p < 0.45 || p > 0.55), paso = anda ? (((p * 46 + i) | 0) & 1) * 2 : 0;
      if (x >= W) continue;
      unGuardia(ctx, v, x, 163, paso);
      if (lleva) { img(ctx, caja, x + 7, 193); if (i === 1) img(ctx, caja, x + 8, 151); rect(ctx, x + 4, 202, 4, 4, PIEL[2]); rect(ctx, x + 24, 202, 4, 4, PIEL[2]); }
    }
    if (red || ((t * 4) | 0) & 1) k.alerta(ctx, 8, 146, t, red); else k.alerta(ctx, 171, 146, t, red);
  }
  function sCangrejo(f) {
    return cv('L8cang' + f, 20, 14, function (l) {
      [[5, 10, 2, 13], [7, 11, 5, 13], [15, 10, 18, 13], [13, 11, 15, 13]].forEach(function (p) { l.lin(p[0], p[1] - f, p[2], p[3] - f * (p[0] < 10 ? 1 : 0), K); });
      l.el(10, 9, 6, 3.8, ROJO, { brillo: 1 });
      l.el(3, 5 - f, 2.5, 2.5, ROJO); l.el(17, 4 + f, 2.5, 2.5, ROJO); l.p(3, 3 - f, undefined); l.r(2, 3 - f, 2, 2, K); l.r(16, 2 + f, 2, 2, K);
      [8, 12].forEach(function (x) { l.r(x - 1, 3, 3, 3, K); l.p(x, 4, BL); l.r(x, 5, 1, 2, ROJO[0]); });
    });
  }
  function cangrejos(ctx, v, t, red) {
    var f = red ? 0 : t % 8, m = f < 2 ? f * 5 : f < 4 ? 10 : f < 6 ? 10 - (f - 4) * 5 : 0;
    img(ctx, sCangrejo(!red && (f < 2 || (f > 4 && f < 6)) ? (t * 8 | 0) & 1 : 0), 147 + m / 2, 151);
  }
  // montículo de arena con tubo de buceo
  function sMonte(tubo, grande) {
    return cv('L8mon' + tubo + (grande ? 'g' : ''), 34, 30, function (l) {
      var c = [ROJO, TEAL, MORA, AMA][tubo], x = grande ? 27 : 22;
      l.lin(x, 24, x, 6, K, 5); l.lin(x, 24, x, 6, c[2], 3); l.lin(x, 6, x - 5, 6, K, 5); l.lin(x, 6, x - 5, 6, c[2], 3); l.r(x - 6, 5, 2, 3, K); l.r(x - 1, 11, 3, 2, CR);
      var rx = grande ? 16 : 12, ry = grande ? 13 : 9;
      l.forma(17 - rx, 29 - ry, 17 + rx, 29, function (a, b) { var u = (a - 17) / rx, w = (b - 29) / ry; return u * u + w * w <= 1 && b < 29; }, ARENA, { k: 2 });
      [[11, 25], [22, 24], [16, 27], [19, 20]].forEach(function (p) { l.r(p[0], p[1], 2, 1, ARENA[0]); });
    });
  }
  function venta(ctx, v, de, a) { // un coco va al cliente y vuelve una moneda
    if (v.vendiendo == null) return;
    var p = cl(v.vendiendo, 0, 1), disc = !!v.discreto, q = cl(p * 1.6, 0, 1);
    var coco = cv('L8lanza' + (disc ? 'd' : ''), 16, 18, function (l) { l.lin(8, 8, 12, 2, K, 3); l.lin(8, 8, 12, 2, disc ? AM : CO); cocoFruto(l, 7.5, 11, !disc); });
    img(ctx, coco, de.x + (a.x - de.x) * q - 8, de.y + (a.y - de.y) * q - Math.sin(q * Math.PI) * 20 - 10);
    if (p > 0.45) { var r = cl((p - 0.45) / 0.55, 0, 1); img(ctx, k.sMoneda(4), a.x + (de.x - a.x) * r - 5, a.y - 6 + (de.y - a.y) * r - Math.sin(r * Math.PI) * 28); }
  }

  // ---------- disposición ----------
  var MEJ = {
    m_coco: { x: 0, y: 44, w: 54, h: 104, px: 30, py: 118 },
    m_volcan: { x: 58, y: 24, w: 76, h: 94, px: 96, py: 60 },
    z_submarino: { x: 56, y: 119, w: 64, h: 34, px: 88, py: 132 },
    i_banco: { x: 134, y: 50, w: 58, h: 96, px: 163, py: 100 },
    i_hamaca: { x: 34, y: 150, w: 64, h: 50, px: 66, py: 172 }
  };
  function disp(v) {
    var tr = tramo(n(v, 'i_hamaca')), c = n(v, 'clientela') + n(v, 'fijos');
    var pos = [[104, 163], [123, 151], [135, 165]].slice(0, c >= 4 ? 3 : c >= 1 ? 2 : 1);
    return { tr: tr, prota: tr ? { x: 45, y: 147 } : { x: 45, y: 150 }, clientes: pos };
  }

  function hamaca(ctx, v, t, red, d, guard) {
    var tr = d.tr, disc = !!v.discreto, mec = !red && tr && Math.sin(t * 1.1) > 0.6 ? 1 : 0, vend = v.vendiendo != null;
    k.sombra(ctx, 70, 205, 74);
    img(ctx, sPostes(tr), 31, 146);
    if (!tr) img(ctx, sHamaca(0), 31, 146);
    var p = d.prota;
    if (!v.escondido) {
      var o = { sentado: !!tr, parpadeo: !vend && k.parpadea(t, 1, red), zapNuevo: n(v, 'manos') > 0, gafas: n(v, 'disfraz') > 0, bigote: n(v, 'disfraz') >= 2, brazoI: tr ? [8, 33] : undefined, brazoD: vend ? (tr ? [29, 32] : [30, 36]) : tr ? [23, 33] : undefined };
      var s = k.spr('prota', o);
      if (tr) {
        ctx.drawImage(s, 0, 0, 32, 41, p.x, p.y + mec, 32, 41);
        img(ctx, sHamaca(tr), 31, 146 + mec);
        img(ctx, sPiernas(n(v, 'manos') > 0), 68, 164 + mec);
        if (tr >= 2) img(ctx, sFlotador(true), p.x - 7, p.y + 17 + mec);
        if (tr >= 3) img(ctx, sCoctel(disc), p.x + 26, p.y + 20 + mec);
      } else {
        k.sombra(ctx, p.x + 16, p.y + 57, 22);
        k.cuerpo(ctx, s, p.x, p.y, vend ? 0 : k.resp(t, 1, red));
      }
    } else {
      if (tr) img(ctx, sHamaca(tr), 31, 146);
      var cer = k.parpadea(t, 2, red);
      img(ctx, sMonte(0, true), 49, 181);
      img(ctx, cv('L8oj' + (cer ? 1 : 0), 24, 12, function (l) { k.ojos(l, 12, 3, cer); }), 54, 196);
    }
    k.brillar(ctx, v, 'i_hamaca', 36, 154, 60, 42);
  }

  function escena8(ctx, v, t, red) {
    var disc = !!v.discreto, d = disp(v), i, guard = v.guardia;
    var tv = tramo(n(v, 'm_volcan')), tc = tramo(n(v, 'm_coco')), ts = tramo(n(v, 'z_submarino')), tb = tramo(n(v, 'i_banco'));
    img(ctx, fondo8(disc), 0, 0);
    // brillos del mar
    if (!red) for (i = 0; i < 5; i++) { var fm = (t * 0.6 + i * 0.41) % 1; if (fm < 0.35) rect(ctx, azar(i + 3) * 180 + (t * 0.6 + i * 0.41 | 0) * 37 % 40, 100 + i * 7, 3, 1, BL); }
    // volcán
    k.sombra(ctx, 96, 121, 100);
    img(ctx, sVolcan(tv, disc), 44, 14);
    if (tv) {
      var fv = red ? 0.3 : (t % 3.2) / 3.2;
      if (tv >= 1 && fv < 0.55 && !red) { var q = fv / 0.55, lado = (t / 3.2 | 0) & 1 ? 1 : -1, bx = 96 + lado * q * 40, by = 44 - Math.sin(q * 2.6) * 24; var sb = (t / 3.2 | 0) % 3; img(ctx, cv('L8vuela' + sb, 11, 11, function (l) { bola(l, 5.5, 5.5, 4, 4, [FRESA, MENTA, VAINI][sb]); }), bx - 5, by - 5); }
      if (!red && ((t + 1) % 1.8) < 0.5) rect(ctx, 95, 98 + ((t + 1) % 1.8) * 7, 2, 3, FRESA[2]);
      k.brillar(ctx, v, 'm_volcan', 66, 30, 60, 76);
    } else candado(ctx, 96, 80);
    // palmera y banco
    k.sombra(ctx, 30, 148, 54);
    img(ctx, sPalma(tc, disc), 0, 38);
    if (tc) {
      burbujas(ctx, t, red, 45, 136, 12, disc ? '#fff4dc' : '#e6fff6', 4, 1 + tc);
      if (!disc && !red && (t % 2.1) < 0.4) { k.destello(ctx, 20, 70 + ((t / 2.1 | 0) % 3) * 4, t); rect(ctx, 33, 96 + (t % 2.1) * 30, 3, 3, BL); }
      k.brillar(ctx, v, 'm_coco', 6, 60, 46, 84);
    } else candado(ctx, 36, 116);
    k.sombra(ctx, 163, 149, 60);
    img(ctx, sBanco(tb, disc), 133, 50);
    if (tb) {
      if (!red && (t % 2.7) < 0.9) img(ctx, k.sMoneda(3), 178, 108 - (t % 2.7) * 24);
      k.brillar(ctx, v, 'i_banco', 138, 70, 50, 70);
    }
    // gaviota chivata (silbido)
    if (n(v, 'silbido') > 0) { img(ctx, k.ICO_PAJARO(k.parpadea(t, 7, red) ? 0 : 1), 129, 82); k.brillar(ctx, v, 'silbido', 129, 82, 14, 12); }
    // submarino, delante del volcán
    var ola = red ? 0 : Math.round(Math.sin(t * 1.4));
    img(ctx, sSub(ts, disc, k.parpadea(t, 9, red)), 56, 117 + ola);
    if (ts) {
      if (!red && ((t + 2) % 4) < 1.2) { var fs = ((t + 2) % 4) / 1.2; img(ctx, k.sMoneda(3), 101 + fs * 30, 130 - Math.sin(fs * 3.14) * 20); }
      k.brillar(ctx, v, 'z_submarino', 58, 119, 60, 32);
    } else candado(ctx, 97, 139);
    // pedidos y calor
    notas(ctx, v, 6, 7);
    termometro(ctx, v, t, red, 176, 6);
    cangrejos(ctx, v, t, red);
    if (n(v, 'nico') > 0) {
      if (v.escondido) img(ctx, sMonte(1), 0, 158);
      else { k.sombra(ctx, 16, 185, 20); k.cuerpo(ctx, k.spr('nico', { parpadeo: k.parpadea(t, 3, red), silbato: n(v, 'silbido') > 0 && !!guard }), 0, 128, k.resp(t, 3, red)); }
      k.brillar(ctx, v, 'nico', 4, 132, 24, 52);
    }
    cajas(ctx, v);
    hamaca(ctx, v, t, red, d, guard);
    var mo = n(v, 'mochila');
    if (mo > 0) { img(ctx, A.sprite('mochila', { discreto: disc }), 29, 198); k.brillar(ctx, v, 'mochila', 31, 199, 20, 20); }
    var lleno = Math.round(cl(v.almacen || 0, 0, 1) * 9);
    if (!v.escondido) { k.sombra(ctx, 89, 222, 34); img(ctx, sCarro(lleno, disc), 71, 189); } // el género también se entierra
    if (n(v, 'labia') > 0 && !v.escondido) {
      img(ctx, cv('L8labia', 20, 26, function (l) { l.caja(8, 13, 4, 12, MADE); l.caja(1, 1, 17, 15, CREMA, { r: 2 }); k.hacerMoneda(l, 9, 8, 4.5); l.lin(5, 13, 13, 13, CO, 2); }), 51, 198);
      k.brillar(ctx, v, 'labia', 51, 198, 18, 16);
    }
    for (i = d.clientes.length - 1; i >= 0; i--) {
      var c = d.clientes[i];
      if (v.escondido) img(ctx, sMonte((i + 2) % 4), c[0], c[1] + 30);
      else { k.sombra(ctx, c[0] + 16, c[1] + 57, 20); k.cuerpo(ctx, k.spr('c' + i, { parpadeo: k.parpadea(t, 10 + i, red) }), c[0], c[1], k.resp(t, 10 + i, red)); }
    }
    venta(ctx, v, { x: d.prota.x + 30, y: d.prota.y + 30 }, { x: d.clientes[0][0] + 4, y: d.clientes[0][1] + 30 });
    if (!v.escondido) { k.brillar(ctx, v, 'manos', d.tr ? 90 : 51, d.tr ? 164 : 200, 14, 12); k.brillar(ctx, v, 'disfraz', d.prota.x + 6, d.prota.y + 9, 20, 16); }
    if (d.clientes.length > 1) k.brillar(ctx, v, 'clientela', 127, 156, 24, 50);
    if (v.escondido) rect(ctx, 0, 0, W, H, 'rgba(29,27,70,0.26)');
    entrega(ctx, v, t, red);
    redada(ctx, v, t, red);
    guardia(ctx, v, t, red);
  }

  function burbujas(ctx, t, red, x, y, alto, col, sem, num) {
    for (var i = 0; i < num; i++) {
      var f = red ? azar(sem + i) : (t * 0.45 + azar(sem + i)) % 1;
      var bx = x + Math.round(Math.sin(f * 8 + i) * 3 + (azar(sem + i + 9) - 0.5) * 8), by = y - f * alto;
      rect(ctx, bx, by, 2, 2, col); rect(ctx, bx, by, 1, 1, BL);
    }
  }
  function termometro(ctx, v, t, red, x, y) {
    var c = cl(v.calor || 0, 0, 1); if (!(c > 0)) return;
    img(ctx, cv('L8termo', 14, 30, function (l) { l.caja(3, 1, 7, 21, CREMA, { r: 3 }); l.el(6.5, 23, 5.5, 5.5, CREMA); l.el(6.5, 23, 3.5, 3.5, ROJO, { g: 0 }); }), x, y);
    var h = Math.round(c * 17);
    rect(ctx, x + 5, y + 21 - h, 3, h + 1, c > 0.7 ? CO : c > 0.4 ? '#ff9f36' : AM);
    if (c > 0.7 && (red || ((t * 2) | 0) & 1)) { rect(ctx, x - 1, y + 3, 2, 2, CO); rect(ctx, x + 12, y + 6, 2, 2, CO); }
  }
  function notas(ctx, v, x, y) {
    var p = cl(v.pedidos || 0, 0, 3) | 0;
    var s = cv('L8nota', 12, 14, function (l) { l.caja(1, 2, 9, 11, CREMA); l.r(3, 6, 6, 1, GRIS[1]); l.r(3, 8, 6, 1, GRIS[1]); l.r(3, 10, 4, 1, GRIS[1]); l.el(6, 2, 2, 2, ROJO); });
    for (var i = 0; i < p; i++) img(ctx, s, x + i * 12, y + (i & 1));
  }

  function zonas8(v) {
    var z = [], d = disp(v), c = d.clientes[0], id;
    for (id in MEJ) z.push({ id: 'mejora', k: id, x: MEJ[id].x, y: MEJ[id].y, w: MEJ[id].w, h: MEJ[id].h });
    z.push({ id: 'cliente', x: c[0] + 3, y: c[1] + 4, w: 26, h: 55 });
    var g = k.guardiaPos(v);
    if (g) { var x0 = cl(g.x, 0, W), x1 = cl(g.x + 32, 0, W); if (x1 > x0) z.push({ id: 'guardia', x: x0, y: g.y + 3, w: x1 - x0, h: 55 }); }
    return z;
  }
  function puntos8(v) {
    var d = disp(v), c = d.clientes[0], m = {}, id;
    for (id in MEJ) m[id] = { x: MEJ[id].px, y: MEJ[id].py };
    return {
      venta: { x: c[0] + 8, y: c[1] + 30 }, almacen: { x: 89, y: 200 }, prota: { x: d.prota.x + 16, y: d.prota.y + 18 },
      macetas: [], maquinas: [], zonas: [], territorios: [], mejoras: m
    };
  }
  k.LUGARES[8] = { escena: escena8, zonas: zonas8, puntos: puntos8 };

  // ---------- iconos 24x24 ----------
  var I = k.ICONOS;
  I.coco = function (l, disc) {
    l.lin(12, 10, 17, 2, K, 4); l.lin(12, 10, 17, 2, disc ? AM : CO, 2); l.lin(17, 2, 21, 2, K, 4); l.lin(17, 2, 20, 2, disc ? AM : CO, 2);
    l.el(11, 15, 9, 8, MADE, { brillo: 1 }); l.el(11, 9, 6.5, 2.5, CREMA); [[6, 16], [8, 20], [15, 19]].forEach(function (p) { l.r(p[0], p[1], 2, 1, MADE[0]); });
    if (!disc) rayito(l, 10, 11);
    else { l.el(9, 14, 1.5, 1.5, MADE[0], { g: 0 }); l.el(14, 14, 1.5, 1.5, MADE[0], { g: 0 }); l.el(11, 18, 1.5, 1.5, MADE[0], { g: 0 }); }
  };
  I.helado = function (l, disc) {
    l.pol([[6, 13], [18, 13], [12, 23]], NAR); l.lin(8, 15, 14, 19, NAR[0]); l.lin(16, 15, 10, 19, NAR[0]);
    if (!disc) {
      l.pol([[4, 13], [2, 6], [6, 8], [7, 1], [11, 6], [14, 0], [17, 7], [21, 3], [22, 9], [20, 13]], ROJO, { k: 2 });
      l.pol([[7, 12], [7, 6], [10, 9], [13, 4], [15, 9], [18, 7], [18, 12]], AMA, { g: 0 });
    }
    bola(l, 12, 12, 7, 4, FRESA);
    if (disc) { bola(l, 12, 8, 5, 3.5, MENTA); l.el(12, 4, 2.5, 2.5, ROJO, { brillo: 1 }); }
    else bola(l, 12, 9.5, 4.5, 3, VAINI);
  };
  I.m_coco = function (l, disc) {
    l.caja(5, 10, 4, 13, MADE, { r: 1 }); l.r(5, 14, 4, 1, MADE[0]); l.r(5, 18, 4, 1, MADE[0]);
    [[-6, -1], [-3, -6], [6, -5], [9, 2]].forEach(function (d, j) { hojaPalma(l, 8, 9, d[0], d[1], j & 1 ? OLI : VER); });
    cocoFruto(l, 10, 11, !disc);
    l.caja(13, 12, 10, 10, VID, { r: 3 }); l.r(15, 16, 7, 5, disc ? CR : '#3ddcb4'); l.r(15, 14, 1, 6, BL); l.caja(15, 10, 6, 3, AMA); l.caja(12, 20, 11, 3, GRIS);
    l.lin(13, 9, 18, 9, TEAL[2]);
  };
  I.m_volcan = function (l) {
    l.pol([[8, 11], [16, 11], [23, 22], [1, 22]], ROCA, { k: 2 });
    l.pol([[8, 11], [16, 11], [17, 15], [15, 14], [13, 18], [11, 14], [9, 16], [7, 14]], FRESA);
    bola(l, 12, 9, 6, 3.5, FRESA); bola(l, 12, 6, 4.5, 3, MENTA); bola(l, 12, 3.5, 2.5, 2.5, VAINI);
    l.caja(9, 17, 6, 5, CANA, { r: 1 }); l.r(11, 19, 2, 3, K);
  };
  I.z_submarino = function (l) {
    l.tubo(9, 12, 9, 4, GRIS, 2); l.caja(6, 1, 7, 5, GRIS, { r: 2 }); l.el(7.5, 3.5, 2, 2, BL, { g: 0 }); l.r(7, 3, 1, 2, K);
    l.caja(8, 8, 9, 6, ROJO, { r: 3 });
    l.pol([[2, 13], [22, 13], [19, 20], [5, 20]], ROJO, { k: 2 }); l.caja(1, 11, 22, 4, ROJO, { r: 2 });
    [8, 15].forEach(function (x) { l.el(x, 16.5, 2.5, 2.5, AMA); l.p(x, 16, AZ); });
    for (var x = 1; x < 23; x += 1) l.r(x, 20 + ((x / 3 | 0) & 1), 1, 2, '#7ee0c8');
  };
  I.i_banco = function (l, disc) {
    [[-7, 0], [-3, -5], [4, -5], [8, 0]].forEach(function (d) { hojaPalma(l, 12, 6, d[0], d[1], disc ? OLI : VER); });
    l.pol([[1, 11], [12, 3], [23, 11]], AMA); k.hacerMoneda(l, 12, 8.5, 2.5);
    l.r(4, 12, 16, 9, MAR[1]); [3, 10, 17].forEach(function (x) { l.caja(x, 11, 4, 10, MADE, { r: 1 }); l.r(x, 14, 4, 1, MADE[0]); l.r(x, 17, 4, 1, MADE[0]); });
    l.caja(1, 20, 22, 3, CANA);
  };
  I.i_hamaca = function (l) {
    [2, 20].forEach(function (x) { l.caja(x, 4, 3, 18, MADE, { r: 1 }); l.el(x + 1.5, 4, 2, 2, MADE); });
    l.lin(4, 7, 7, 11, CREMA[1]); l.lin(20, 7, 17, 11, CREMA[1]);
    l.forma(5, 9, 19, 20, function (a, b) { var u = (a - 12) / 7.5; return a > 4.5 && a < 19.5 && b >= 10 + (1 - u * u) * 4 && b <= 11 + (1 - u * u) * 9; }, ROJO);
    l.lin(7, 14, 11, 17, CR); l.lin(11, 17, 17, 15, CR); l.el(12, 11, 3.5, 3.5, PIEL); l.r(10, 10, 2, 1, K); l.r(13, 10, 2, 1, K);
  };
  // habilidades de personajes
  I.h_nico = function (l) {
    l.caja(7, 15, 4, 8, NEGRO, { r: 1 });
    l.pol([[2, 9], [8, 9], [18, 2], [18, 20], [8, 15], [2, 15]], NAR, { k: 2 }); l.caja(17, 1, 4, 20, CANA, { r: 2 }); l.r(4, 10, 3, 4, CR);
    l.lin(22, 7, 23, 5, K, 2); l.lin(22, 11, 23, 11, K, 2); l.lin(22, 15, 23, 17, K, 2);
  };
  I.h_yaya = function (l) {
    l.pol([[4, 13], [20, 13], [17, 23], [7, 23]], ROSA); [8, 12, 16].forEach(function (x) { l.lin(x, 15, x, 21, ROSA[0]); });
    l.el(12, 12, 9, 5, R('a2653a cc8f52 e3ac6c f6d09a')); l.el(8, 10, 1.5, 1, CR, { g: 0 }); l.el(16, 11, 1.5, 1, CR, { g: 0 });
    l.caja(11, 4, 3, 7, AZUL); l.r(11, 6, 3, 1, CR); l.pol([[12, 0], [15, 3], [12.5, 5], [10, 3]], AMA, { k: 1 }); l.p(12, 3, BL);
  };
  I.h_chispas = function (l) {
    l.lin(8, 20, 3, 22, K, 4); l.lin(8, 20, 3, 22, NEGRO[2], 2);
    l.caja(4, 9, 12, 11, CANA, { r: 3 }); l.caja(6, 3, 3, 7, AMA); l.caja(12, 3, 3, 7, AMA); l.r(6, 13, 2, 2, K); l.r(12, 13, 2, 2, K); l.r(8, 17, 4, 1, K);
    l.pol([[18, 5], [13, 15], [17, 15], [14, 23], [23, 12], [19, 12], [22, 5]], AMA, { brillo: 1 });
  };
  I.h_rayo = function (l) {
    [[-1, 0], [1, 1]].forEach(function (d) {
      var x = 12 + d[0] * 6;
      l.pol([[x, 10], [x + d[0] * 6, 4], [x + d[0] * 5, 9], [x + d[0] * 6, 11], [x + d[0] * 4, 13], [x + d[0] * 5, 16], [x, 16]], CREMA, { k: 1 });
    });
    l.caja(10, 1, 4, 4, ROJO); l.el(12, 14, 7.5, 7.5, ROJO, { brillo: 1 }); l.el(12, 14, 5, 5, CREMA); l.lin(12, 14, 12, 10, K); l.lin(12, 14, 15, 15, CO);
  };
  I.h_primo = function (l) {
    l.caja(3, 3, 14, 20, NEGRO, { r: 2 }); l.el(10, 16, 5, 5, GRIS); l.el(10, 16, 2.5, 2.5, K); l.p(9, 15, BL); l.el(10, 7, 2.5, 2.5, GRIS); l.p(10, 7, TQ);
    l.lin(20, 3, 20, 9, K, 2); l.el(19, 10, 2, 1.5, AM); l.lin(21, 3, 23, 5, AM);
    l.r(20, 15, 3, 3, CO); l.r(18, 19, 2, 2, TQ); l.r(21, 21, 2, 2, AZ);
  };
  I.h_gestora = function (l) {
    l.lin(9, 8, 9, 5, K, 2); l.lin(9, 5, 15, 5, K, 2); l.lin(15, 5, 15, 8, K, 2);
    l.caja(10, 3, 12, 8, VER, { r: 1 }); l.el(16, 7, 2.5, 2.5, CREMA, { g: 0 });
    l.caja(2, 8, 20, 14, MADE, { r: 3 }); l.r(3, 13, 18, 1, MADE[0]); l.caja(10, 11, 5, 5, AMA, { r: 1 });
  };
  I.h_banda = function (l) {
    l.lin(1, 6, 3, 4, K, 2); l.lin(21, 4, 23, 6, K, 2);
    l.caja(2, 3, 9, 7, NEGRO, { r: 3 }); l.caja(13, 3, 9, 7, NEGRO, { r: 3 }); l.r(11, 4, 2, 2, K); l.r(4, 5, 2, 2, '#7aa6ff'); l.r(15, 5, 2, 2, '#7aa6ff');
    [[1, 14], [12, 16]].forEach(function (p) { var x = p[0], y = p[1]; l.pol([[x, y], [x + 4, y], [x + 6, y + 2], [x + 10, y + 3], [x + 10, y + 6], [x, y + 6]], CAST); l.r(x + 1, y + 6, 9, 1, CREMA[1]); l.p(x + 6, y + 3, CR); });
  };

  // ---------- viñetas 112x80 ----------
  var V = k.VINETAS, sLz = k.sLz, sBusto = k.sBusto;
  function onda(t, f, a) { return Math.round(Math.sin(t * f) * a); }
  function marV(l, y) {
    for (var j = y; j < 80; j++) l.r(0, j, 112, 1, j < y + 4 ? '#2f48b8' : j < y + 16 ? '#2f6bff' : '#1a8e86');
    for (var a = y + 3; a < 78; a += 6) for (var x = (a * 7) % 19; x < 108; x += 24) l.r(x, a, 8, 1, '#7ee0c8');
  }
  V.etapa8a = ['#ffc83d', function (q, t, disc) {
    q.drawImage(sLz('L8v1fondo' + (disc ? 'd' : ''), 112, 80, function (l) {
      marV(l, 42);
      // isla con volcán y palmera
      l.pol([[70, 46], [83, 22], [95, 22], [110, 46]], ROCA, { k: 2 }); bola(l, 89, 21, 9, 4, FRESA); bola(l, 89, 16, 6, 4, MENTA); bola(l, 89, 11, 3.5, 3, VAINI);
      l.el(90, 48, 30, 7, ARENA, { k: 2 });
      l.tubo(72, 46, 68, 28, MADE, 3); [[-14, 2], [-9, -9], [4, -11], [13, -2]].forEach(function (d, j) { hojaPalma(l, 68, 27, d[0], d[1], j & 1 ? OLI : VER); }); cocoFruto(l, 68, 31, !disc);
    }), 0, 0);
    var b = onda(t, 2.2, 2);
    q.drawImage(sBusto('prota', { boca: 'risa', cejas: 'alta', disc: disc }), 6, 8 + b);
    q.drawImage(sLz('L8v1flot', 80, 46, function (l) {
      l.forma(4, 18, 70, 44, function (a, c) { var u = (a - 37) / 33, v = (c - 30) / 13; var u2 = (a - 37) / 19, v2 = (c - 24) / 5.5; return u * u + v * v <= 1 && u2 * u2 + v2 * v2 > 1; }, ROSA, { brillo: 1, k: 3 });
      l.pol([[64, 22], [78, 12], [74, 32]], ROSA);
      l.tubo(12, 26, 7, 17, ROSA, 6); l.tubo(7, 17, 13, 9, ROSA, 6); l.el(15, 8, 7, 6.5, ROSA, { brillo: 1 });
      l.pol([[20, 6], [28, 9], [28, 16], [24, 13], [20, 13]], CREMA); l.pol([[26, 11], [28, 11], [28, 16], [25, 14]], K, { g: 0 }); l.r(16, 5, 2, 3, K); l.p(16, 5, BL);
    }), 1, 40 + b);
    q.drawImage(sLz('L8v1ola', 112, 14, function (l) {
      for (var x = 0; x < 112; x++) { var y = 4 + Math.round(Math.sin(x / 5) * 2); l.r(x, y, 1, 14 - y, '#2f6bff'); l.r(x, y, 1, 2, '#e0f4f4'); }
      [[8, 9], [40, 11], [70, 8], [96, 11]].forEach(function (p) { l.r(p[0], p[1], 7, 1, '#7aa6ff'); });
    }), 0, 68);
    q.fillStyle = BL; [[4, 66], [9, 61], [75, 63], [81, 68]].forEach(function (p, i) { q.fillRect(p[0], p[1] - Math.abs(onda(t + i, 3, 3)), 2, 2); });
    k.chispa(q, 56, 6);
  }];
  V.etapa8b = ['#2f6bff', function (q, t, disc) {
    q.drawImage(sLz('L8v2vol', 112, 80, function (l) {
      l.pol([[58, 46], [96, 46], [118, 82], [36, 82]], ROCA, { k: 4, trama: 1 });
      l.pol([[59, 46], [68, 48], [64, 60], [56, 70], [51, 68], [57, 58]], FRESA); l.pol([[84, 48], [95, 46], [104, 64], [106, 74], [99, 74], [91, 58]], MENTA);
      bola(l, 77, 43, 22, 9, FRESA); bola(l, 79, 33, 17, 8, MENTA); bola(l, 76, 24, 12, 7, VAINI); bola(l, 78, 17, 7, 5, FRESA);
      l.pol([[73, 14], [83, 13], [87, 4]], FRESA); l.el(70, 14, 4, 4, ROJO, { brillo: 1 }); l.lin(70, 10, 74, 6, VER[1]);
    }), 0, 0);
    [[48, 22, FRESA, 0], [101, 16, MENTA, 1.6], [56, 6, VAINI, 3.1], [103, 38, VAINI, 4.4]].forEach(function (p, i) {
      var s = sLz('L8v2bola' + i, 14, 14, function (l) { bola(l, 7, 7, 5, 5, p[2]); });
      q.drawImage(s, p[0] - 7, p[1] - 7 + onda(t + p[3], 3, 3));
    });
    var r = onda(t, 2.5, 1);
    q.drawImage(sBusto('prota', { boca: 'risa', cejas: 'alta', my: -1, mx: 2, disc: disc }), -5, 18 + r);
    q.drawImage(sLz('L8v2cuch', 28, 34, function (l) {
      l.lin(9, 24, 18, 9, K, 5); l.lin(9, 24, 18, 9, CANA[2], 3); l.el(19, 8, 5, 6.5, CANA, { brillo: 1 }); bola(l, 19, 5, 4, 3, FRESA);
      l.caja(3, 20, 12, 10, PIEL, { r: 4 }); l.lin(6, 24, 6, 29, PIEL[0]); l.lin(10, 24, 10, 29, PIEL[0]); l.caja(2, 28, 13, 6, k.ropaProta(), { r: 2 });
    }), 45, 47 - r);
  }];
  V.submarino = ['#1fb5a3', function (q, t, disc) {
    var y = onda(t, 1.8, 2), parp = k.parpadea(t, 6, false);
    q.drawImage(sLz('L8v3sub' + (parp ? 'p' : ''), 112, 80, function (l) {
      // periscopio con ojos
      l.tubo(40, 34, 40, 14, GRIS, 6); l.caja(28, 3, 30, 18, GRIS, { r: 7 });
      [35, 50].forEach(function (x) { l.el(x, 12, 6.5, 6.5, BL); if (parp) l.r(x - 4, 12, 9, 2, K); else { l.r(x - 1, 10, 4, 5, K); l.r(x - 1, 10, 2, 2, BL); } });
      // torreta y bañera
      l.caja(28, 28, 36, 22, AMA, { r: 10 });
      l.pol([[8, 46], [104, 46], [95, 66], [80, 72], [32, 72], [17, 66]], CANA, { k: 4 });
      l.caja(3, 41, 106, 11, CANA, { r: 5 });
      [34, 56, 78].forEach(function (x) { l.el(x, 60, 7, 7, AMA, { brillo: 1 }); l.el(x, 60, 4.5, 4.5, AZUL); l.r(x - 2, 57, 2, 2, BL); });
      // grifo y patito
      l.tubo(92, 41, 92, 27, GRIS, 4); l.tubo(92, 27, 82, 27, GRIS, 4); l.caja(88, 20, 9, 4, ROJO, { r: 1 });
      l.el(17, 36, 8, 6, AMA, { brillo: 1 }); l.el(15, 27, 5.5, 5.5, AMA, { brillo: 1 }); l.pol([[10, 27], [4, 28], [6, 32], [11, 30]], NAR); l.r(13, 25, 2, 2, K);
    }), 0, 1 + y);
    q.drawImage(sLz('L8v3mar', 112, 20, function (l) {
      for (var x = 0; x < 112; x++) { var h = 5 + Math.round(Math.sin(x / 6) * 2.5); l.r(x, h, 1, 20 - h, '#2f6bff'); l.r(x, h, 1, 2, '#e0f4f4'); }
      [[8, 12], [36, 15], [70, 11], [92, 16]].forEach(function (p) { l.r(p[0], p[1], 9, 1, '#7aa6ff'); });
    }), 0, 62);
    var burb = sLz('L8v3burb', 9, 9, function (l) { l.el(4.5, 4.5, 3, 3, VID); l.p(3, 3, BL); });
    [[8, 0], [96, 2], [103, 4]].forEach(function (p, i) { var f = (t * 0.4 + p[1] * 0.23) % 1; q.drawImage(burb, p[0] + onda(t + i, 3, 2), 58 - f * 40 | 0); });
  }];
  V.ev_loro = ['#ff5a4e', function (q, t, disc) {
    var r = onda(t, 9, 1);
    q.drawImage(sLz('L8v4loro', 112, 80, function (l) {
      var PLU = R('1f6a3c 2f9a45 55c84a a8ec6c');
      l.caja(50, 66, 50, 6, MADE, { r: 2 }); l.caja(70, 70, 6, 12, MADE);
      l.pol([[84, 56], [106, 78], [96, 80], [78, 64]], ROJO); l.pol([[82, 60], [96, 80], [86, 80], [74, 66]], AZUL);
      l.el(75, 49, 17, 19, PLU, { trama: 1 }); l.el(85, 51, 8, 13, PLU); l.lin(83, 44, 88, 60, PLU[0]); l.r(81, 58, 9, 3, AZUL[2]);
      l.el(68, 24, 16, 15, PLU, { trama: 1 });
      [[70, 10, -2], [76, 9, 4], [81, 12, 7]].forEach(function (p) { l.pol([[p[0] - 4, p[1] + 4], [p[0] + p[2] + 3, p[1] - 7], [p[0] + 4, p[1] + 4]], p[0] === 76 ? AMA : ROJO, { k: 1 }); });
      l.el(63, 21, 7, 7, CREMA); l.r(61, 19, 4, 5, K); l.r(61, 19, 2, 2, BL); l.lin(58, 12, 68, 15, K, 2);
      l.caja(58, 65, 4, 6, GRIS); l.caja(72, 65, 4, 6, GRIS);
    }), 0, 0);
    // pico, abierto y cerrado por la mano
    q.drawImage(sLz('L8v4pico', 30, 30, function (l) { l.pol([[24, 4], [13, 5], [6, 10], [5, 18], [9, 22], [12, 15], [24, 14]], AMA, { brillo: 1 }); l.pol([[12, 16], [22, 17], [18, 24], [11, 22]], NEGRO); }), 36, 19 + r);
    q.drawImage(sLz('L8v4micro', 44, 60, function (l) {
      l.lin(22, 30, 22, 58, K, 5); l.lin(22, 30, 22, 58, GRIS[2], 3); l.el(22, 56, 14, 3, GRIS);
      l.caja(18, 24, 9, 12, NEGRO, { r: 2 }); l.el(22, 18, 9, 10, GRIS, { brillo: 1 });
      for (var x = 16; x < 30; x += 4) l.lin(x, 11, x, 25, GRIS[0]); l.lin(14, 18, 30, 18, GRIS[0]);
    }), 14, 25);
    q.drawImage(sLz('L8v4mano', 56, 40, function (l) {
      l.tubo(6, 38, 24, 22, k.ropaProta(), 10);
      l.caja(22, 10, 20, 13, PIEL, { r: 5 }); l.caja(36, 10, 16, 5, PIEL, { r: 2 }); l.caja(36, 15, 17, 5, PIEL, { r: 2 }); l.caja(34, 22, 12, 5, PIEL, { r: 2 });
    }), 10, 21 + r);
    q.drawImage(sBusto('prota', { boca: 'o', cejas: 'pena', mx: 2, disc: disc }), -20, 14);
    var nota = sLz('L8v4nota', 11, 14, function (l) { l.el(3.5, 10.5, 2.8, 2.3, CREMA); l.r(5, 3, 2, 8, CR); l.lin(5, 2, 8, 5, K, 3); l.lin(6, 3, 8, 5, CR); });
    q.drawImage(nota, 92, 8 + onda(t, 4, 3)); q.drawImage(nota, 101, 26 - onda(t, 4, 2)); q.drawImage(nota, 44, 3 + onda(t + 1, 4, 2));
  }];
  V.ev_influencer = ['#6a4cff', function (q, t, disc) {
    q.drawImage(sLz('L8v5local' + (disc ? 'd' : ''), 112, 80, function (l) {
      // tu local: estantería con género y mostrador
      [26, 48].forEach(function (y) {
        l.caja(1, y, 38, 4, MADE, { r: 1 });
        [6, 16, 27].forEach(function (x, i) { if ((i + y) & 1) cocoFruto(l, x + 2, y - 5, false); else { l.caja(x - 2, y - 11, 8, 10, VID, { r: 2 }); l.r(x - 1, y - 7, 6, 5, [FRESA[2], MENTA[2], AMA[2]][i]); l.caja(x - 1, y - 13, 6, 3, ROJO); } });
      });
    }), 0, 0);
    // aro de luz
    var on = sLz('L8v5aro', 70, 80, function (l) {
      l.lin(35, 60, 35, 78, K, 4); l.lin(35, 60, 35, 78, GRIS[2], 2);
      l.forma(3, 1, 67, 65, function (a, b) { var d = Math.hypot(a - 35, b - 33); return d <= 31 && d >= 23; }, R('e6cda0 fff4dc ffffff ffffff'), { k: 3 });
    });
    q.drawImage(on, 23, 0);
    var r = Math.sin(t * 2) > 0 ? 1 : 0, parp = k.parpadea(t, 12, false);
    q.drawImage(sLz('L8v5persona' + (parp ? 'p' : ''), 70, 66, function (l) {
      var PELO = R('a84a6e d9708c ff9db0 ffd0d8');
      l.el(33, 28, 23, 24, PELO, { trama: 1 }); l.el(33, 5, 9, 7, PELO);
      l.caja(12, 47, 42, 24, TEAL, { r: 13, trama: 1 }); l.caja(27, 40, 12, 11, PIEL);
      l.el(33, 29, 16, 17, PIEL, { trama: 1 });
      l.forma(16, 8, 50, 25, function (a, b) { var u = (a - 33) / 17.5, v = (b - 27) / 18; return u * u + v * v <= 1 && b < 18 + Math.max(0, a - 36) * 0.4; }, PELO);
      // diadema de gafas estrella y guiño
      l.el(26, 28, 4.5, 4.5, BL); if (parp) { l.r(22, 28, 9, 2, K); } else { l.r(25, 26, 3, 5, K); l.p(25, 26, BL); }
      l.lin(36, 28, 40, 26, K, 2); l.lin(40, 26, 44, 29, K, 2);
      l.lin(21, 21, 29, 20, CAST[0], 2); l.lin(37, 20, 45, 21, CAST[0], 2);
      l.el(20, 36, 3, 1.5, ROSA[2], { g: 0 }); l.el(46, 36, 3, 1.5, ROSA[2], { g: 0 });
      l.el(34, 39, 3.5, 3, ROJO); l.r(33, 39, 4, 1, ROJO[0]);
      l.el(16, 38, 2.5, 3.5, AMA); l.el(50, 38, 2.5, 3.5, AMA);
    }), 25, 14 + r);
    q.drawImage(sLz('L8v5movil', 40, 56, function (l) {
      l.tubo(4, 52, 15, 36, TEAL, 8);
      l.caja(9, 4, 22, 36, NEGRO, { r: 4 }); l.r(12, 9, 16, 26, '#7aa6ff'); l.r(12, 26, 16, 9, '#e3bc7c'); l.el(20, 19, 4.5, 5, PIEL, { g: 0 }); l.el(20, 14, 5.5, 3, ROSA, { g: 0 }); l.r(13, 10, 3, 3, CO); l.r(17, 37, 6, 1, GRIS[2]);
      l.caja(6, 30, 8, 13, PIEL, { r: 4 }); l.caja(27, 26, 7, 6, PIEL, { r: 2 }); l.caja(27, 32, 7, 6, PIEL, { r: 2 });
    }), 75, 26 - r);
    var cora = k.sCorazon(Math.sin(t * 3) > 0 ? 1 : 0);
    q.drawImage(cora, 88, 3 + onda(t, 2, 3)); q.drawImage(cora, 2, 58 - onda(t, 2, 2)); q.drawImage(cora, 25, 62 + onda(t + 2, 2, 2));
    k.chispa(q, 30, 6); if (Math.sin(t * 2.7) > 0) k.chispa(q, 78, 12);
  }];
})();

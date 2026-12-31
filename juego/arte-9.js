/* Arte de "Del banco al búnker": lugar 9 (LA LUNA). Todo inventado y de tebeo. */
(function () {
  'use strict';
  var A = window.TrapiArte, k = A.KIT;
  var W = k.W, H = k.H, K = k.K, R = k.R, cv = k.cv, cl = k.cl, azar = k.azar, Lz = k.Lz;
  var PIEL = k.PIEL, PIEL2 = k.PIEL2, CAST = k.CAST, NEGRO = k.NEGRO, CANA = k.CANA, ROJO = k.ROJO, NAR = k.NAR,
    AMA = k.AMA, VER = k.VER, OLI = k.OLI, TEAL = k.TEAL, AZUL = k.AZUL, MAR = k.MAR, MORA = k.MORA,
    ROSA = k.ROSA, MADE = k.MADE, GRIS = k.GRIS, CREMA = k.CREMA, CR = k.CR, AM = k.AM, CO = k.CO, TQ = k.TQ;
  var SUELO = R('55527a 7c7aa0 a19fc0 c9c7de'), VID = R('8fb8c4 b8dce2 e0f4f4 ffffff'),
    QUESO = R('b9761f eaa52e ffd04a ffee9a'), PIEDRA = R('4a4a68 77759a a5a3c2 d8d6ea'),
    CART = R('6a3e24 a06c40 c89458 e4b878'), BRONCE = R('5c3020 8f5030 c07c44 e8ac68'),
    MARC = [R('1f6a4a 37a85e 72dc72 c4ffac'), R('17606e 2496a0 4ad0cc b0fff0'), R('6a2e7a a04cb0 d67ae0 ffc0f8')];
  var BL = '#ffffff';
  var IDS = ['m_queso', 'm_estrella', 'z_marcianos', 'c_cohete', 'c_cupula', 'c_estatua'];

  function n(v, id) { return (v.niveles && v.niveles[id]) || 0; }
  function tramo(x, tope) { return x >= (tope || 25) ? 3 : x >= 10 ? 2 : x >= 1 ? 1 : 0; }
  function rect(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w, h); }
  function img(ctx, s, x, y) { ctx.drawImage(s, Math.round(x), Math.round(y)); }
  function estrella(l, x, y, r, c, o) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i & 1 ? r * 0.48 : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
    l.pol(p, c || AMA, o);
  }
  function carita(l, x, y) { l.r(x - 3, y, 1, 2, K); l.r(x + 2, y, 1, 2, K); l.r(x - 1, y + 3, 2, 1, K); l.p(x - 2, y + 2, K); l.p(x + 1, y + 2, K); }
  function cuna(l, x, y, w, h) { // cuña de queso: (x,y) esquina superior izquierda
    var a = Math.round(h * 0.42);
    l.pol([[x, y + a], [x + w * 0.68, y], [x + w, y + a * 0.7], [x + w, y + a]], QUESO.slice(1).concat([BL]), { k: 1 });
    l.caja(x, y + a, w, h - a, QUESO, { r: 1 });
    [[0.22, 0.55, 0.13], [0.62, 0.72, 0.15], [0.84, 0.36, 0.08], [0.45, 0.22, 0.07]].forEach(function (q) {
      var r = Math.max(1.1, w * q[2]); l.el(x + w * q[0], y + a + (h - a) * q[1], r, r * 0.8, QUESO[0], { g: 0 });
      l.p(x + w * q[0], y + a + (h - a) * q[1] + r * 0.6, QUESO[3]);
    });
  }
  function tarro(l, x, y, w, h, dentro) { // tarro con estrella (o queso)
    l.caja(x, y + 3, w, h - 3, VID, { r: Math.max(2, w / 4) });
    l.r(x + 2, y + 5, w - 4, h - 7, '#2f48b8'); l.r(x + 2, y + 5, w - 4, 1, '#7aa6ff');
    var r = Math.min(w, h - 4) * 0.4;
    if (dentro === 'galleta') estrella(l, x + w / 2, y + 3 + (h - 3) * 0.54, r, R('8a5a2a c8893e e8ad5c ffd693'), { k: 1 });
    else if (dentro === 'queso') cuna(l, x + 2, y + h * 0.42, w - 4, h * 0.45);
    else estrella(l, x + w / 2, y + 3 + (h - 3) * 0.54, r, AMA, { k: 1 });
    l.lin(x + 2, y + 6, x + 2, y + h - 4, BL);
    l.caja(x + 1, y, w - 2, 3, ROJO, { r: 1 });
  }
  function marciano(l, cx, by, s, c, o) { // cabezón simpático; base en by, s = 1 → 20x30
    o = o || {};
    var cy = by - 19 * s;
    l.tubo(cx - 4 * s, cy - 6 * s, cx - 7 * s, cy - 10.5 * s, c, 1); l.tubo(cx + 4 * s, cy - 6 * s, cx + 7 * s, cy - 10.5 * s, c, 1);
    l.el(cx - 7 * s, cy - 11 * s, 2 * s, 2 * s, AMA); l.el(cx + 7 * s, cy - 11 * s, 2 * s, 2 * s, AMA);
    l.caja(cx - 5 * s, by - 5 * s, 4 * s, 5 * s, c, { r: s }); l.caja(cx + s, by - 5 * s, 4 * s, 5 * s, c, { r: s });
    l.caja(cx - 5.5 * s, by - 13 * s, 11 * s, 10 * s, GRIS, { r: 3 * s });
    l.r(cx - 4 * s, by - 6 * s, 8 * s, Math.max(1, s), AM); l.el(cx, by - 9 * s, 1.6 * s, 1.6 * s, o.boton || ROJO);
    l.el(cx, cy, 10 * s, 8.5 * s, c, { brillo: 1 });
    [-4.2, 4.2].forEach(function (d) {
      var x = cx + d * s;
      if (o.feliz) { l.lin(x - 2 * s, cy + s, x, cy - s, K, Math.max(1, s)); l.lin(x, cy - s, x + 2 * s, cy + s, K, Math.max(1, s)); return; }
      l.el(x, cy, 2.8 * s, 3.4 * s, K, { g: 0 }); l.r(x - 1.6 * s, cy - 2 * s, Math.max(1, 1.4 * s), Math.max(1, 1.4 * s), BL);
    });
    l.r(cx - 1.5 * s, cy + 5 * s, 3 * s, Math.max(1, s), K); l.p(cx - 2 * s, cy + 4 * s, K); l.p(cx + 1.8 * s, cy + 4 * s, K);
    var mx = 7.5 * s;
    l.tubo(cx - 4 * s, by - 11 * s, cx - mx, by - 7 * s, c, Math.max(1, 2 * s | 0));
    if (o.aplaude) l.tubo(cx + 4 * s, by - 11 * s, cx - mx + 3 * s, by - 8 * s, c, Math.max(1, 2 * s | 0));
    else {
      l.tubo(cx + 4 * s, by - 11 * s, cx + mx, by - 8 * s, c, Math.max(1, 2 * s | 0));
      if (o.moneda) { l.el(cx + mx + s, by - 10 * s, 3.2 * s, 3.2 * s, AMA, { brillo: 1 }); l.r(cx + mx + s - 0.5, by - 11.5 * s, Math.max(1, s), 3 * s, AMA[0]); }
    }
  }

  // ---------- casco de pecera ----------
  function pecera(l, cx, cy, rx, ry) {
    for (var y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (var x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
      var u = (x + 0.5 - cx) / rx, w = (y + 0.5 - cy) / ry, d = Math.sqrt(u * u + w * w), px = 1 / rx;
      if (d > 1 + px) continue;
      var libre = x < 0 || y < 0 || x >= l.w || y >= l.h || !l.g(x, y);
      if (d > 1) l.p(x, y, K);
      else if (d > 1 - px * 1.1) l.p(x, y, u + w > 0.5 ? '#8fb8c4' : '#e0f4f4');
      else if (d > 0.7 && d < 0.7 + px * 1.6 && u < -0.25 && w < -0.1) l.p(x, y, BL);
      else if (d > 0.72 && d < 0.72 + px && u > 0.35 && w > 0.3) l.p(x, y, 'rgba(255,255,255,0.55)');
      else if (libre) l.p(x, y, d > 0.82 ? 'rgba(184,220,226,0.34)' : 'rgba(184,220,226,0.14)');
    }
  }
  var CAB = { prota: 17, c0: 17, c1: 20, c2: 15, nico: 13, guardia: 17 };
  function sCasco(cab) {
    return cv('L9casco' + cab, 32, 44, function (l) {
      var cy = Math.max(14.5, cab - 1);
      pecera(l, 16, cy, 14, 13.5);
      l.caja(8, cy + 11.5, 16, 3, GRIS, { r: 1 }); l.p(11, cy + 13, CO); l.p(20, cy + 13, TQ);
    });
  }
  function gente(ctx, tipo, sp, x, y, r) {
    k.cuerpo(ctx, sp, x, y, r);
    img(ctx, sCasco(CAB[tipo]), x, y + r);
  }

  // ---------- fondo ----------
  function crater(l, x, y, rx, ry) {
    l.el(x, y, rx + 1.5, ry + 1, SUELO[3], { g: 0 });
    l.el(x, y + 0.5, rx, ry, SUELO[0], { g: 0 });
    l.el(x + 1, y + 1.5, rx - 1.5, ry - 1.2, SUELO[1], { g: 0 });
  }
  function tierra(l, cx, cy, r, disc) {
    l.el(cx, cy, r + 2.5, r + 2.5, 'rgba(122,166,255,0.35)', { g: 0 });
    l.el(cx, cy, r, r, AZUL, { brillo: 1 });
    var cont = [[-0.45, -0.35, 0.38, 0.28], [-0.2, -0.05, 0.22, 0.3], [-0.05, 0.42, 0.2, 0.36], [0.45, -0.5, 0.3, 0.18], [0.55, 0.1, 0.24, 0.34], [-0.75, 0.2, 0.12, 0.2]];
    cont.forEach(function (c) {
      for (var y = Math.floor(cy - r); y <= cy + r; y++) for (var x = Math.floor(cx - r); x <= cx + r; x++) {
        var a = (x + 0.5 - cx - c[0] * r) / (c[2] * r), b = (y + 0.5 - cy - c[1] * r) / (c[3] * r);
        if (a * a + b * b + Math.sin(x * 0.9 + y * 0.7) * 0.3 < 1 && Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < r - 1)
          l.p(x, y, (x - cx) + (y - cy) > r * 0.6 ? VER[1] : VER[2]);
      }
    });
    [[-0.3, -0.65, 0.4], [0.1, 0.12, 0.35], [-0.6, 0.55, 0.22]].forEach(function (c) { l.lin(Math.round(cx + (c[0] - c[2] / 2) * r), Math.round(cy + c[1] * r), Math.round(cx + (c[0] + c[2] / 2) * r), Math.round(cy + c[1] * r - 1), BL); });
  }
  function fondo(disc) {
    return cv('L9bg' + (disc ? 'd' : ''), W, H, function (l) {
      var i, x, y;
      k.degradado(l, 0, 100, ['#141230', '#1d1b46', '#23307a', '#3b2a86', '#5a46a0']);
      for (i = 0; i < 90; i++) {
        x = azar(i * 3.7) * W | 0; y = azar(i * 9.1 + 2) * 80 | 0;
        l.p(x, y, i % 7 === 0 ? AM : i % 3 ? '#7aa6ff' : CR);
        if (i % 13 === 0) { l.p(x - 1, y, '#7aa6ff'); l.p(x + 1, y, '#7aa6ff'); l.p(x, y - 1, '#7aa6ff'); l.p(x, y + 1, '#7aa6ff'); l.p(x, y, BL); }
      }
      tierra(l, 98, 29, 19, disc);
      // planeta pequeño con anillo
      l.el(59, 14, 4, 4, NAR); l.lin(52, 17, 66, 11, CREMA[1]); l.el(59, 13, 3, 2, NAR[2], { g: 0 });
      // cordillera lejana
      function loma(base, amp, f, col, borde) {
        for (var x = 0; x < W; x++) {
          var t = Math.round(base - amp * (0.6 * Math.abs(Math.sin(x * f + base)) + 0.4 * Math.abs(Math.sin(x * f * 2.7))));
          l.r(x, t, 1, 112 - t, col); l.p(x, t, borde);
        }
      }
      loma(94, 20, 0.045, '#55487e', '#8a7cb0');
      loma(101, 12, 0.082, '#6e648c', '#a19fc0');
      // suelo
      l.r(0, 100, W, H - 100, SUELO[2]); l.r(0, 100, W, 1, K); l.r(0, 101, W, 2, SUELO[3]);
      for (y = 103; y < H; y++) for (x = 0; x < W; x++) {
        if (y < 124 && ((x + y) & 1 || y < 110)) l.p(x, y, SUELO[1]);
        var a = azar(x * 5.3 + y * 13.7);
        if (a > 0.975) { l.p(x, y, SUELO[3]); l.p(x + 1, y + 1, SUELO[1]); } else if (a < 0.012) { l.r(x, y, 2, 1, SUELO[1]); }
      }
      [[70, 116, 9, 3], [126, 128, 6, 2.2], [62, 152, 5, 2], [20, 178, 13, 4], [176, 176, 11, 4], [56, 192, 7, 2.5], [150, 214, 15, 5], [104, 174, 8, 2.5], [44, 216, 10, 3.5], [186, 140, 7, 3], [4, 164, 7, 2.5], [126, 196, 5, 2]].forEach(function (c) { crater(l, c[0], c[1], c[2], c[3]); });
      // camino de huellas
      for (i = 0; i < 9; i++) { x = 118 + i * 7; y = 185 + (i & 1) * 4 + i; l.r(x, y, 3, 2, SUELO[1]); l.r(x, y + 2, 3, 1, SUELO[3]); }
      // rocas
      [[68, 133, 3], [133, 171, 3.5], [10, 203, 3], [120, 217, 4], [189, 216, 3], [64, 108, 2.5]].forEach(function (p) { l.el(p[0], p[1], p[2], p[2] * 0.75, PIEDRA); });
    });
  }

  // ---------- estatua gigante (0..3): 58x104, base en y=103 ----------
  function figura(l, cx, by, s, c, extra) { // el prota en monumento; by = pies
    function X(a) { return cx + a * s; } function Y(b) { return by - b * s; }
    l.caja(X(-9), Y(14), 7 * s, 12 * s, c, { r: 2 }); l.caja(X(2), Y(14), 7 * s, 12 * s, c, { r: 2 });
    l.caja(X(-11), Y(4), 10 * s, 4 * s, c, { r: 2 * s }); l.caja(X(1), Y(4), 10 * s, 4 * s, c, { r: 2 * s });
    l.caja(X(-11), Y(31), 22 * s, 19 * s, c, { r: 6 * s, brillo: 1 });
    l.caja(X(-6), Y(20), 12 * s, 6 * s, c, { r: 2 }); l.lin(X(-3), Y(30), X(-3), Y(24), c[0]); l.lin(X(3), Y(30), X(3), Y(24), c[0]);
    l.tubo(X(-9), Y(28), X(-14), Y(17), c, Math.round(5 * s)); l.el(X(-14), Y(16), 3 * s, 3 * s, c);
    if (extra) { l.tubo(X(9), Y(28), X(17), Y(40), c, Math.round(5 * s)); l.el(X(17), Y(42), 3.4 * s, 3.4 * s, c); }
    else { l.tubo(X(9), Y(28), X(14), Y(17), c, Math.round(5 * s)); l.el(X(14), Y(16), 3 * s, 3 * s, c); }
    l.el(X(0), Y(42), 13 * s, 13 * s, c, { brillo: 1 });
    l.el(X(0), Y(39.5), 8.5 * s, 8.5 * s, c.length > 3 ? [c[1], c[2], c[3], BL] : c);
    var oscuro = c === AMA ? '#6a3a14' : K;
    [-3.6, 3.6].forEach(function (d) { l.r(X(d) - s, Y(42), Math.max(2, 2 * s), Math.max(3, 3.4 * s), oscuro); l.p(X(d) - s, Y(42), BL); });
    l.lin(X(-4), Y(36), X(-2), Y(34), oscuro); l.lin(X(-2), Y(34), X(2), Y(34), oscuro); l.lin(X(2), Y(34), X(4), Y(36), oscuro);
    // flequillo y cordones: que se vea que es él
    l.pol([[X(-8), Y(43)], [X(-6), Y(48)], [X(5), Y(48)], [X(8), Y(44)], [X(3), Y(46)], [X(0), Y(44)], [X(-3), Y(46)]], c, { k: 1 });
    l.lin(X(-3), Y(30), X(-3), Y(24), c[c.length - 1], 2); l.lin(X(3), Y(30), X(3), Y(24), c[c.length - 1], 2);
  }
  function sEstatua(nv) {
    return cv('L9est' + nv, 58, 104, function (l) {
      var cx = 26;
      function pedestal(w, h, c) {
        l.caja(cx - w / 2, 103 - h, w, h - 3, c, { r: 1, k: 2 }); l.caja(cx - w / 2 - 3, 99, w + 6, 4, c, { r: 1 });
        l.caja(cx - w / 2 - 2, 102 - h - 2, w + 4, 4, c, { r: 1 });
      }
      if (nv <= 0) { // pedestal vacío, con la silueta punteada de lo que podría ser
        pedestal(30, 17, PIEDRA);
        var b = new Lz(58, 104); figura(b, cx, 84, 0.9, ['#111111', '#111111', '#111111', '#111111'], false);
        for (var y = 0; y < 104; y++) for (var x = 0; x < 58; x++)
          if (b.g(x, y) && (!b.g(x - 1, y) || !b.g(x + 1, y) || !b.g(x, y - 1) || !b.g(x, y + 1)) && ((x + y) % 4) < 2) l.p(x, y, '#d8d6ea');
        l.r(cx - 7, 91, 14, 6, K); l.r(cx - 1, 92, 3, 2, AM); l.r(cx - 1, 95, 3, 1, AM);
      } else if (nv === 1) { // busto de piedra lunar
        pedestal(28, 22, PIEDRA);
        l.caja(cx - 14, 64, 28, 16, PIEDRA, { r: 8 }); l.el(cx, 55, 13, 13, PIEDRA, { brillo: 1 }); l.el(cx, 57, 8.5, 8.5, PIEDRA);
        l.r(cx - 5, 54, 2, 3, K); l.r(cx + 3, 54, 2, 3, K); l.lin(cx - 4, 61, cx - 2, 63, K); l.lin(cx - 2, 63, cx + 2, 63, K); l.lin(cx + 2, 63, cx + 4, 61, K);
        l.lin(cx - 7, 49, cx + 3, 47, PIEDRA[0], 2); l.lin(cx + 7, 43, cx + 10, 50, PIEDRA[0]);
        l.caja(cx - 8, 87, 16, 7, CREMA, { g: 0 }); estrella(l, cx, 91, 3.5, AMA, { g: 0 });
      } else if (nv === 2) { // cuerpo entero de bronce
        pedestal(32, 20, PIEDRA);
        figura(l, cx, 82, 1.02, BRONCE, true);
        l.caja(cx - 9, 87, 18, 8, AMA, { g: 0 }); l.r(cx - 6, 89, 12, 1, AMA[0]); l.r(cx - 4, 92, 8, 1, AMA[0]);
      } else { // gigante dorada
        pedestal(38, 19, MORA);
        l.pol([[cx - 8, 56], [cx - 22, 86], [cx + 22, 86], [cx + 8, 56]], ROJO, { trama: 1 });
        figura(l, cx, 83, 1.36, AMA, true);
        estrella(l, cx + 23.5, 17, 7.5, AMA, {}); carita(l, cx + 23, 16);
        l.pol([[cx - 8, 14], [cx - 9, 3], [cx - 4, 8], [cx, 1], [cx + 4, 8], [cx + 9, 3], [cx + 8, 14]], AMA, { brillo: 1 }); l.r(cx - 1, 9, 3, 3, CO); l.r(cx - 6, 10, 2, 2, TQ); l.r(cx + 5, 10, 2, 2, TQ);
        l.caja(cx - 11, 89, 22, 9, AMA, { r: 1 }); estrella(l, cx, 94, 4, CREMA, { g: 0 });
      }
    });
  }

  // ---------- cohete (0..4): 48x104, base en y=103 ----------
  function sCohete(t) {
    return cv('L9coh' + t, 48, 104, function (l) {
      var cx = 24, i;
      function plataforma() {
        l.caja(3, 96, 42, 7, PIEDRA, { r: 2 });
        for (var x = 6; x < 42; x += 8) l.pol([[x, 98], [x + 4, 98], [x + 1, 101], [x - 3, 101]], AMA, { g: 0 });
      }
      plataforma();
      if (t === 0) { // cartón: cajas apiladas con cinta y un cono de papel
        l.pol([[13, 70], [4, 95], [15, 95]], CART); l.pol([[35, 70], [44, 95], [33, 95]], CART);
        l.caja(13, 49, 22, 44, CART, { r: 2, k: 2 });
        l.pol([[10, 50], [24, 24], [38, 50]], R('a84a22 d8683c ef8a54 ffb080'));
        l.caja(21, 40, 8, 5, CREMA, { g: 0 }); l.lin(18, 37, 30, 37, CREMA[0]);
        l.caja(12, 72, 24, 5, CREMA, { g: 0 }); l.r(12, 74, 24, 1, CREMA[0]);
        l.r(22, 80, 4, 13, CREMA[1]); l.lin(14, 63, 17, 60, CART[0]); l.lin(30, 87, 33, 90, CART[0]);
        l.el(24, 61, 8, 8, CREMA); l.el(24, 61, 5.5, 5.5, '#23307a', { g: 0 }); l.lin(21, 60, 23, 58, '#7aa6ff');
        // ventanas y flecha a ceras
        l.lin(16, 85, 20, 85, ROJO[2]); l.lin(20, 85, 18, 82, ROJO[2]); l.lin(27, 85, 32, 85, AZUL[2]); l.lin(29, 82, 29, 89, AZUL[2]);
        l.caja(21, 93, 6, 4, CART, { r: 0 }); l.lin(24, 24, 24, 17, K); l.pol([[25, 17], [33, 20], [25, 23]], CREMA);
      } else if (t === 1) { // hojalata remendada
        l.lin(15, 80, 7, 96, K, 4); l.lin(15, 80, 7, 96, GRIS[2], 2); l.lin(33, 80, 41, 96, K, 4); l.lin(33, 80, 41, 96, GRIS[2], 2);
        l.caja(13, 36, 22, 52, GRIS, { r: 7, k: 3 });
        l.pol([[14, 40], [18, 28], [24, 20], [30, 28], [34, 40]], GRIS, { brillo: 1 });
        l.caja(16, 88, 16, 6, NEGRO, { r: 2 });
        [44, 74].forEach(function (y) { l.r(14, y, 20, 1, GRIS[0]); for (var x = 16; x < 34; x += 4) { l.p(x, y + 2, GRIS[3]); l.p(x, y - 2, GRIS[0]); } });
        l.el(24, 58, 8, 8, AMA); l.el(24, 58, 5.5, 5.5, '#23307a', { g: 0 }); l.lin(21, 57, 23, 55, '#7aa6ff');
        l.caja(16, 78, 9, 8, NAR, { r: 1 }); l.p(17, 79, K); l.p(23, 79, K); l.p(17, 84, K); l.p(23, 84, K);
        l.lin(24, 20, 24, 9, K, 2); l.el(24, 8, 3, 3, ROJO, { brillo: 1 });
      } else if (t === 2) { // con alerones
        l.pol([[14, 58], [2, 82], [3, 96], [15, 85]], ROJO, { brillo: 1 }); l.pol([[34, 58], [46, 82], [45, 96], [33, 85]], ROJO);
        l.caja(16, 86, 16, 8, GRIS, { r: 2 });
        l.pol([[24, 6], [32, 18], [36, 34], [37, 62], [33, 88], [15, 88], [11, 62], [12, 34], [16, 18]], CANA, { brillo: 1, k: 4 });
        l.pol([[24, 6], [32, 18], [34, 25], [14, 25], [16, 18]], ROJO);
        l.el(24, 40, 9, 9, AZUL); l.el(24, 40, 6, 6, '#23307a', { g: 0 }); l.lin(21, 39, 23, 36, '#7aa6ff', 2);
        l.el(24, 60, 6, 6, AZUL); l.el(24, 60, 3.5, 3.5, '#23307a', { g: 0 });
        l.r(12, 72, 25, 3, ROJO[2]); l.r(13, 76, 23, 2, AM);
        l.pol([[24, 68], [27, 96], [21, 96]], ROJO, { k: 1 });
      } else if (t === 3) { // de lujo
        l.pol([[13, 56], [1, 76], [2, 95], [10, 87], [14, 84]], AMA, { brillo: 1 }); l.pol([[35, 56], [47, 76], [46, 95], [38, 87], [34, 84]], AMA);
        l.caja(16, 86, 16, 8, AMA, { r: 2 });
        l.pol([[24, 4], [33, 18], [38, 36], [38, 66], [34, 88], [14, 88], [10, 66], [10, 36], [15, 18]], MORA, { brillo: 1, k: 4 });
        l.pol([[24, 4], [32, 17], [16, 17]], AMA, { brillo: 1 }); l.caja(13, 18, 22, 3, AMA, { r: 1 });
        [[24, 31, 6], [24, 47, 6]].forEach(function (p) { l.el(p[0], p[1], p[2], p[2], AMA); l.el(p[0], p[1], p[2] - 2, p[2] - 2, '#ffe58a', { g: 0 }); l.r(p[0] - 4, p[1] - 1, 8, 1, AMA[0]); l.r(p[0], p[1] - 4, 1, 8, AMA[0]); });
        l.caja(11, 57, 26, 4, CREMA, { r: 1 });
        l.caja(18, 65, 12, 22, AMA, { r: 5 }); l.caja(20, 68, 8, 18, ROJO, { r: 3 }); l.p(26, 77, AM);
        l.pol([[20, 87], [28, 87], [34, 102], [14, 102]], ROJO); l.r(19, 91, 10, 1, ROJO[0]); l.r(17, 96, 14, 1, ROJO[0]);
        l.lin(24, 4, 24, 0, K, 2); l.pol([[25, 0], [34, 3], [25, 6]], TEAL);
        [[6, 92], [42, 92]].forEach(function (p) { l.r(p[0], p[1] - 4, 1, 8, K); l.el(p[0] + 0.5, p[1] - 5, 2, 2, AM, { g: 0 }); });
      } else { // dorado, con corona y gemas
        l.pol([[13, 52], [0, 70], [1, 96], [9, 86], [14, 82]], ROJO, { brillo: 1 }); l.pol([[35, 52], [48, 70], [47, 96], [39, 86], [34, 82]], ROJO);
        l.caja(12, 86, 10, 9, AMA, { r: 2 }); l.caja(26, 86, 10, 9, AMA, { r: 2 });
        l.pol([[24, 9], [34, 22], [39, 40], [39, 68], [35, 88], [13, 88], [9, 68], [9, 40], [14, 22]], AMA, { brillo: 1, k: 4 });
        l.pol([[15, 14], [14, 2], [20, 8], [24, 0], [28, 8], [34, 2], [33, 14]], AMA, { brillo: 1 }); l.r(23, 8, 3, 3, CO); l.p(17, 10, TQ); l.p(30, 10, TQ);
        l.el(24, 39, 10, 10, CREMA); l.el(24, 39, 7, 7, '#23307a', { g: 0 }); l.lin(20, 38, 23, 34, '#7aa6ff', 2);
        estrella(l, 24, 64, 9, CREMA, {}); carita(l, 24, 63);
        l.caja(11, 76, 26, 5, ROJO, { r: 1 }); [14, 20, 26, 32].forEach(function (x, j) { l.r(x, 77, 3, 3, j % 2 ? TQ : '#a18cff'); l.p(x, 77, BL); });
        [[14, 30], [16, 52], [33, 52]].forEach(function (p) { l.r(p[0], p[1] - 2, 1, 5, BL); l.r(p[0] - 2, p[1], 5, 1, BL); });
      }
    });
  }
  function animaCohete(ctx, t, red, tr, x, y) {
    if (red) return;
    var u = (t + 1) % 6, i;
    if (u < 1.4) { // humillo de motores al ralentí
      for (i = 0; i < 3; i++) {
        var f = (u * 1.3 + i / 3) % 1, px = x + 24 + (i - 1) * 7 + (i - 1) * f * 9, py = y + 94 - f * 3;
        rect(ctx, px - 2, py - 2, 5, 5, K); rect(ctx, px - 1, py - 1, 3, 3, tr >= 2 ? '#d0d0e2' : '#c9a97c');
      }
    }
    if (tr >= 3 && (t % 2.7) < 0.3) k.destello(ctx, x + 17, y + 30, t);
  }

  // ---------- cúpulas de cultivo: 96x50, base en y=49 ----------
  function mata(l, x, by, i, disc, grande) {
    var h = grande ? 1 : 0.7;
    l.caja(x - 5, by - 5, 11, 5, NAR, { r: 1 });
    l.lin(x, by - 5, x, by - 5 - 11 * h, VER[2], 2);
    [[-4, -8, 3.5], [4, -10, 3.5], [-3, -13, 3], [3, -15, 3], [0, -17, 3]].forEach(function (p) { l.el(x + p[0] * h, by + p[1] * h - (grande ? 0 : 1), p[2] * h + 0.3, p[2] * h * 0.8 + 0.3, disc ? VER : (i % 2 ? OLI : VER), { k: 1 }); });
    var fr = disc ? [ROJO, NAR, AMA][i % 3] : [MORA, ROSA, NAR][i % 3];
    var pts = grande ? [[-4, -10], [4, -12], [0, -19]] : [[0, -13]];
    pts.forEach(function (p) { l.el(x + p[0], by + p[1], 2, disc ? 2 : 2.6, fr, { k: 1 }); l.p(x + p[0] - 1, by + p[1] - 1, BL); });
  }
  function domo(l, cx, by, r, hh, luz, dentro) { // media esfera de cristal
    var x, y;
    for (y = Math.floor(by - hh); y < by; y++) for (x = cx - r; x <= cx + r; x++) {
      var u = (x + 0.5 - cx) / r, w = (y + 0.5 - by) / hh;
      if (u * u + w * w <= 1) l.p(x, y, luz ? (u * u + w * w > 0.6 ? '#5f9ab8' : '#4a7aa0') : (u * u + w * w > 0.6 ? '#4a4768' : '#33304c'));
    }
    if (dentro) dentro();
    var px = 1 / Math.min(r, hh);
    for (y = Math.floor(by - hh - 2); y < by; y++) for (x = cx - r - 2; x <= cx + r + 2; x++) {
      var a = (x + 0.5 - cx) / r, b = (y + 0.5 - by) / hh, d = Math.sqrt(a * a + b * b);
      if (d > 1 && d < 1 + px) l.p(x, y, K);
      else if (d <= 1 && d > 1 - px) l.p(x, y, luz ? '#e0f4f4' : '#9c9cb8');
      else if (d <= 1 && d > 0.76 && d < 0.76 + px * 1.3 && a < -0.2 && b < -0.3) l.p(x, y, luz ? BL : '#707092');
    }
    // costillas
    [-0.56, 0.56].forEach(function (f) {
      for (var y = Math.floor(by - hh); y < by; y++) { var w = (y + 0.5 - by) / hh, q = Math.sqrt(Math.max(0, 1 - w * w)); if (Math.abs(f) > 0) l.p(Math.round(cx + f * r * q - 0.5), y, luz ? '#b8dce2' : '#707092'); }
    });
    l.caja(cx - r - 2, by - 2, r * 2 + 4, 5, GRIS, { r: 2 });
    for (x = cx - r + 2; x < cx + r; x += 6) l.p(x, by, luz ? AM : NEGRO[0]);
    l.caja(cx - 3, by - hh - 3, 6, 4, luz ? AMA : GRIS, { r: 2 });
  }
  function sCupula(tr, disc) {
    return cv('L9cup' + tr + (disc ? 'd' : ''), 96, 52, function (l) {
      var by = 48;
      if (!tr) { // armazón vacío
        domo(l, 48, by, 26, 34, false, function () { l.caja(34, by - 7, 28, 5, CART, { r: 1 }); l.r(37, by - 6, 22, 1, CART[0]); });
        l.caja(41, by - 25, 14, 11, CREMA, { r: 1 }); l.r(47, by - 23, 2, 5, ROJO[2]); l.r(47, by - 17, 2, 2, ROJO[2]);
        return;
      }
      if (tr >= 2) {
        domo(l, 17, by, 14, 23, true, function () { mata(l, 17, by - 3, 1, disc, false); });
        domo(l, 79, by, 14, 23, true, function () { mata(l, 79, by - 3, 2, disc, false); });
      }
      var r = tr >= 2 ? 25 : 23, hh = tr >= 3 ? 42 : tr >= 2 ? 37 : 32;
      domo(l, 48, by, r, hh, true, function () {
        if (tr === 1) { mata(l, 40, by - 3, 0, disc, false); mata(l, 56, by - 3, 1, disc, false); }
        else { mata(l, 34, by - 3, 1, disc, false); mata(l, 62, by - 3, 2, disc, false); mata(l, 48, by - 3, 0, disc, true); }
        // foco violeta colgando
        l.lin(48, by - hh + 2, 48, by - hh + 6, K); l.caja(43, by - hh + 6, 11, 3, MORA, { r: 1 }); l.r(45, by - hh + 9, 7, 1, '#ff9db0');
      });
      if (tr >= 3) { l.lin(48, by - hh - 3, 48, by - hh - 8, K, 2); l.pol([[49, by - hh - 8], [58, by - hh - 6], [49, by - hh - 3]], disc ? VER : MORA); }
    });
  }

  // ---------- mina de queso: 66x60, base en y=59 ----------
  function monteQueso(l, cx, by, rx, ry) {
    l.forma(cx - rx, by - ry, cx + rx, by, function (a, b) {
      var u = (a - cx) / rx, w = (b - by) / ry; return b <= by && u * u + w * w <= 1 + Math.sin(a * 0.45) * 0.05;
    }, QUESO, { brillo: 1, k: 3 });
    [[-0.62, -0.22, 4.5], [-0.3, -0.62, 3], [0.12, -0.3, 5.5], [0.55, -0.45, 3.5], [0.68, -0.14, 3], [-0.14, -0.1, 2.2], [0.3, -0.72, 2], [-0.5, -0.5, 1.6]].forEach(function (p) {
      var x = cx + p[0] * rx, y = by + p[1] * ry, r = p[2] * rx / 30;
      if (r < 1) return;
      l.el(x, y, r, r * 0.72, QUESO[0], { g: 0 }); l.el(x, y + r * 0.25, r * 0.75, r * 0.45, QUESO[1], { g: 0 });
    });
  }
  function sMina(tr) {
    return cv('L9mina' + tr, 66, 62, function (l) {
      var by = 60;
      if (tr >= 3) { // torre de sondeo
        l.lin(20, 30, 29, 3, K, 4); l.lin(46, 30, 37, 3, K, 4); l.lin(20, 30, 29, 3, ROJO[2], 2); l.lin(46, 30, 37, 3, ROJO[2], 2);
        l.lin(24, 19, 40, 13, K); l.lin(26, 13, 42, 19, K); l.caja(27, 1, 13, 5, AMA, { r: 2 });
      }
      monteQueso(l, 31, by, tr === 1 ? 26 : 30, tr === 1 ? 27 : tr === 2 ? 32 : 34);
      // taladro absurdo: motor con broca de sacacorchos
      var top = tr === 1 ? 18 : tr === 2 ? 9 : 6, x = 33;
      l.pol([[x - 6, top + 14], [x + 6, top + 14], [x, top + 31]], GRIS, { brillo: 1 });
      for (var y = top + 17; y < top + 28; y += 4) { var a = 6 - (y - top - 14) * 0.33; l.lin(x - a, y + 2, x + a, y - 1, GRIS[0]); l.lin(x - a, y + 1, x + a, y - 2, GRIS[3]); }
      l.caja(x - 10, top + 2, 20, 13, tr >= 3 ? ROJO : tr === 2 ? TEAL : AZUL, { r: 5, brillo: 1 });
      carita(l, x, top + 6);
      l.tubo(x - 9, top + 8, x - 15, top + 8, GRIS, 3); l.caja(x - 18, top + 3, 4, 10, NEGRO, { r: 2 });
      if (tr >= 2) { l.tubo(x + 10, top + 7, x + 15, top + 3, GRIS, 3); l.caja(x + 13, top - 3, 7, 6, GRIS, { r: 1 }); l.el(x + 16.5, top - 6, 3, 2.5, CANA); }
      l.caja(x - 3, top - 2, 6, 5, AMA, { r: 1 });
      // vagoneta con cuñas
      cuna(l, 45, 41, 13, 10); if (tr >= 2) cuna(l, 52, 37, 12, 11);
      l.pol([[43, 49], [65, 49], [62, 57], [46, 57]], GRIS, { brillo: 1 }); l.r(45, 51, 18, 1, AM);
      [49, 59].forEach(function (a) { l.el(a, 58.5, 2.8, 2.8, NEGRO); l.p(a, 58, BL); });
      if (tr >= 3) { l.lin(8, 40, 8, 24, K, 2); l.pol([[9, 24], [20, 27], [9, 32]], AZUL); estrella(l, 13, 28, 2.5, CREMA, { g: 0 }); cuna(l, 2, 48, 14, 11); }
    });
  }

  // ---------- red cazaestrellas: 62x58, base en y=57 ----------
  function red(l, x, y, rx, ry) {
    var i, j;
    l.forma(x - rx, y - 1, x + rx, y + ry * 2.3, function (a, b) { var u = (a - x) / rx, w = (b - y) / (ry * 2.3); return b > y && u * u + w * w <= 1; }, 'rgba(47,72,184,0.45)', { tinta: K });
    for (j = y + 1; j < y + ry * 2.3; j++) for (i = x - rx; i < x + rx; i++) {
      var u = (i + 0.5 - x) / rx, w = (j + 0.5 - y) / (ry * 2.3);
      if (u * u + w * w < 0.92 && ((i + j) % 4 === 0 || (i - j + 400) % 4 === 0)) l.p(i, j, '#e0f4f4');
    }
    for (j = y - ry - 2; j <= y + ry + 2; j++) for (i = x - rx - 2; i <= x + rx + 2; i++) {
      var d = Math.hypot((i + 0.5 - x) / rx, (j + 0.5 - y) / ry), p = 1 / ry;
      if (d > 1 + p * 0.5 && d < 1 + p * 1.4) l.p(i, j, K);
      else if (d <= 1 + p * 0.5 && d > 1 - p * 1.2) l.p(i, j, j < y ? AMA[2] : AMA[1]);
      else if (d <= 1 - p * 1.2 && d > 1 - p * 2) l.p(i, j, K);
    }
  }
  function sCaza(tr) {
    return cv('L9caza' + tr, 62, 58, function (l) {
      // base giratoria
      l.caja(30, 46, 28, 11, tr >= 3 ? MORA : TEAL, { r: 4, brillo: 1 });
      l.el(37, 51, 3, 3, AMA); l.r(44, 49, 10, 2, K); l.r(44, 53, 10, 1, K); l.p(46, 49, AM); l.p(50, 49, CO);
      l.tubo(44, 46, 38, 18, GRIS, 3); l.el(44, 45, 4, 4, AMA);
      if (tr >= 3) { l.tubo(46, 46, 52, 28, GRIS, 2); red(l, 52, 22, 8, 4); }
      red(l, tr >= 2 ? 30 : 31, 12, tr >= 2 ? 17 : 14, tr >= 2 ? 7 : 6);
      estrella(l, tr >= 2 ? 30 : 31, 17, 5.5, AMA, { k: 1 }); carita(l, tr >= 2 ? 30 : 31, 16);
      // tarros
      tarro(l, 3, tr >= 3 ? 26 : 34, tr >= 3 ? 22 : 17, tr >= 3 ? 31 : 23);
      if (tr >= 2) { tarro(l, tr >= 3 ? 21 : 18, 41, 13, 16); }
      if (tr >= 3) { tarro(l, 49, 38, 12, 15); l.lin(58, 46, 58, 34, K); l.el(58.5, 33, 3, 3, AM); }
    });
  }

  // modo discreto: en vez de cazar estrellas, se hornean galletas con esa forma
  function galleta(l, x, y, r) {
    estrella(l, x, y, r, R('8a5a2a c8893e e8ad5c ffd693'), { k: 1 });
    l.p(x - 1, y - 1, MADE[0]); l.p(x + 1, y + 1, MADE[0]); l.p(x + 1, y - r * 0.5, MADE[0]);
  }
  function sHorno(tr) {
    return cv('L9horno' + tr, 62, 58, function (l) {
      var w = 30 + tr * 4, x = 56 - w, y = 30 - tr * 4, c = tr >= 3 ? MORA : TEAL;
      l.caja(x + w - 10, y - 9, 6, 11, GRIS, { r: 1 }); l.el(x + w - 7, y - 11, 4, 2.5, CANA);
      l.caja(x, y, w, 56 - y, c, { r: 7, k: 3, brillo: 1 });
      [6, 13, 20].forEach(function (a, i) { l.el(x + a, y + 6, 2.2, 2.2, i === 1 ? ROJO : AMA); });
      l.caja(x + 4, y + 11, w - 8, 56 - y - 17, GRIS, { r: 3 }); l.r(x + 7, y + 14, w - 14, 56 - y - 23, '#8f3f2a'); l.r(x + 7, 56 - 11, w - 14, 2, '#ff9f36');
      galleta(l, x + w / 2 - 7, 56 - 15, 5); galleta(l, x + w / 2 + 7, 56 - 15, 5);
      l.r(x + 9, y + 13, w - 18, 2, CANA[2]);
      tarro(l, 1, 36, 15, 21, 'galleta');
      if (tr >= 2) { l.caja(1, 31, 17, 3, AMA, { r: 1 }); galleta(l, 9, 26, 5); }
    });
  }

  // ---------- platillo y marcianos: 64x34 ----------
  function sNave(tr) {
    return cv('L9nave' + tr, 64, 36, function (l) {
      l.lin(20, 24, 13, 33, K, 3); l.lin(44, 24, 51, 33, K, 3); l.lin(20, 24, 13, 33, GRIS[2]); l.lin(44, 24, 51, 33, GRIS[2]);
      l.el(12, 34, 3.5, 1.5, GRIS); l.el(52, 34, 3.5, 1.5, GRIS);
      l.el(32, 12, 14, 11, VID, { brillo: 1 });
      l.el(32, 12, 6, 5.5, MARC[0]); l.el(29.5, 12, 1.6, 2.2, K, { g: 0 }); l.el(34.5, 12, 1.6, 2.2, K, { g: 0 });
      l.el(32, 21, 30, 8, tr >= 3 ? AMA : tr === 2 ? MORA : GRIS, { brillo: 1 });
      l.el(32, 18.5, 19, 3.5, tr >= 3 ? CREMA : CANA);
      l.el(32, 28, 12, 3, NEGRO);
      for (var i = 0; i < 6; i++) l.el(9 + i * 9.2, 23 + (i === 0 || i === 5 ? -1 : i === 2 || i === 3 ? 1.5 : 0.5), 1.8, 1.8, i % 2 ? AMA : ROJO);
      if (tr >= 2) { l.lin(32, 1, 32, -2, K); l.el(44, 6, 2, 2, AM); }
    });
  }
  function sPista() { // sin contrato con los marcianos: pista vacía con candado
    return cv('L9pista', 64, 40, function (l) {
      l.el(32, 31, 29, 7, PIEDRA); l.el(32, 30.5, 22, 5, NEGRO, { g: 0 }); l.el(32, 30.5, 19, 4, PIEDRA[1], { g: 0 });
      [6, 58].forEach(function (x) { l.lin(x, 32, x, 25, K, 2); l.el(x + 0.5, 24, 2.2, 2.2, GRIS); });
      l.lin(32, 30, 32, 14, K, 3); l.lin(32, 30, 32, 14, MADE[2]);
      l.caja(20, 3, 25, 18, CART, { r: 2 });
      l.el(32.5, 9, 4, 4, GRIS); l.el(32.5, 9, 1.8, 1.8, CART[1], { g: 0 }); l.caja(27, 10, 11, 9, AMA, { r: 2, brillo: 1 }); l.r(31, 12, 2, 4, K);
    });
  }
  function sMarciano(i, parp) {
    return cv('L9mar' + i + parp, 24, 34, function (l) { marciano(l, 11, 33, 1, MARC[i], { moneda: true, feliz: parp, boton: i === 1 ? AMA : ROJO }); });
  }
  function sLona(tipo) { // máquina tapada, con candado
    return cv('L9lona' + tipo, 62, 56, function (l) {
      var c = R('33304c 4a4768 66628a 8e8ca8');
      var p = tipo ? [[3, 55], [10, 36], [13, 13], [31, 6], [46, 17], [45, 33], [57, 41], [60, 55]] : [[3, 55], [9, 34], [23, 25], [25, 8], [39, 10], [42, 25], [55, 33], [61, 55]];
      l.pol(p, c, { k: 3, trama: 1 });
      l.lin(p[2][0] + 3, p[2][1] + 8, 13, 50, c[0]); l.lin(p[4][0] - 1, p[4][1] + 9, 49, 50, c[0]);
      for (var x = 9; x < 56; x += 3) l.r(x, 44 + (Math.sin((x - 8) / 48 * Math.PI) * 4 | 0), 2, 2, AMA[1]);
      for (x = 6; x < 58; x += 6) l.r(x, 53, 3, 2, c[0]);
      l.el(31, 27, 5.5, 5.5, GRIS); l.el(31, 27, 2.6, 2.6, c[1], { g: 0 }); l.caja(23, 29, 16, 13, AMA, { r: 2, brillo: 1 }); l.el(31, 34, 2, 2, K, { g: 0 }); l.r(30, 35, 2, 4, K);
    });
  }

  // ---------- carrito del almacén (crece con el armario): 40x34 ----------
  function sCarro(lleno, tier, disc) {
    return cv('L9carro' + lleno + '_' + tier + (disc ? 'd' : ''), 40, 34, function (l) {
      var sitios = [[3, 13], [15, 13], [27, 13], [9, 4], [21, 4], [15, -2]];
      for (var j = lleno - 1; j >= 0; j--) {
        var p = sitios[j];
        if (j % 2) tarro(l, p[0] + 1, p[1], 9, 12, disc ? 'galleta' : null); else cuna(l, p[0], p[1] + 2, 11, 10);
      }
      var c = [CART, TEAL, AZUL, AMA][tier];
      l.caja(1, 21, 37, 9, c, { r: 2, brillo: tier === 3 ? 1 : 0 });
      if (tier) { [5, 31].forEach(function (x) { l.r(x, 23, 2, 5, c[0]); l.p(x, 23, c[3]); }); l.caja(16, 23, 8, 6, tier === 3 ? CREMA : GRIS, { r: 1 }); l.r(19, 25, 2, 3, K); }
      else { l.r(3, 25, 33, 1, c[0]); l.r(19, 22, 1, 7, c[0]); }
      [8, 31].forEach(function (x) { l.el(x, 30.5, 3, 3, NEGRO); l.p(x, 30, BL); });
    });
  }
  function sCartelLabia() {
    return cv('L9cartel', 22, 26, function (l) {
      l.caja(9, 13, 3, 12, GRIS); l.caja(1, 1, 19, 15, CREMA, { r: 2 });
      cuna(l, 3, 4, 9, 9); l.lin(13, 8, 17, 8, CO, 2); l.lin(15, 5, 18, 8, CO); l.lin(15, 11, 18, 8, CO);
    });
  }
  function sSatelite(ojo) {
    return cv('L9sat' + ojo, 22, 12, function (l) {
      [0, 15].forEach(function (x) { l.caja(x, 3, 6, 6, AZUL, { r: 0 }); l.r(x + 3, 3, 1, 6, AZUL[0]); });
      l.r(6, 5, 10, 2, GRIS[1]); l.caja(7, 2, 8, 8, AMA, { r: 3, brillo: 1 });
      if (ojo) { l.r(9, 4, 1, 3, K); l.r(12, 4, 1, 3, K); } else { l.r(9, 5, 2, 1, K); l.r(12, 5, 2, 1, K); }
    });
  }

  // ---------- reparto ----------
  function sRayo(tr) {
    return cv('L9rayo' + tr, 46, 56, function (l) {
      var j = new Lz(32, 60);
      k.persona(j, {
        ropa: AMA, pant: NEGRO, zap: ROJO, piel: PIEL2, pelo: NEGRO, sentado: tr === 2, brazoD: tr ? [29, 33] : undefined,
        extra: function (l, cab) {
          l.forma(6, cab - 12, 26, cab - 1, function (a, b) { var u = (a - 16) / 10, w = (b - cab) / 10.5; return u * u + w * w <= 1 && b < cab - 3; }, ROJO);
          l.pol([[17, cab - 11], [12, cab - 6], [15, cab - 6], [13, cab - 2], [20, cab - 8], [17, cab - 8]], AMA, { k: 1 });
        }
      });
      pecera(j, 16, 16, 14, 13.5);
      if (tr === 3) { // todoterreno lunar
        l.lin(8, 18, 8, 6, K, 2); l.el(8, 6, 6, 3, CANA);
        l.caja(3, 20, 32, 24, ROJO, { r: 5, brillo: 1 }); l.caja(28, 26, 16, 18, ROJO, { r: 4 });
        l.el(34, 30, 8, 8, VID); l.el(34, 31, 4, 4, PIEL2); l.p(33, 30, K); l.p(36, 30, K);
        l.pol([[18, 24], [10, 34], [16, 34], [13, 41], [24, 30], [18, 30]], AMA);
        [8, 23, 38].forEach(function (x) { l.el(x, 47, 6, 6, NEGRO); l.el(x, 47, 2, 2, GRIS); });
      } else if (tr === 4) { // platillo de reparto
        l.pon(j, 7, -12);
        l.el(23, 34, 22, 7, MORA, { brillo: 1 }); l.el(23, 31.5, 14, 3, CANA);
        [7, 15, 23, 31, 39].forEach(function (x, i) { l.el(x, 36, 1.8, 1.8, i % 2 ? AMA : TEAL); });
        l.caja(15, 41, 16, 12, CART, { r: 2 }); l.r(21, 42, 4, 10, AM);
      } else {
        l.caja(3, 16, 14, 18, TEAL, { r: 3 }); l.pol([[11, 19], [6, 26], [10, 26], [8, 32], [15, 23], [11, 23]], AMA, { k: 1 });
        l.pon(j, 7, tr === 0 ? -5 : tr === 1 ? -9 : -12);
        if (tr === 1) { l.caja(6, 48, 34, 5, TEAL, { r: 2 }); l.lin(36, 48, 33, 30, K, 3); l.lin(36, 48, 33, 30, GRIS[2]); l.lin(30, 30, 37, 30, K, 2); [13, 33].forEach(function (x) { l.el(x, 54, 4, 1.5, AZUL, { g: 0 }); }); }
        if (tr === 2) { l.pol([[6, 38], [28, 39], [34, 30], [40, 34], [42, 46], [8, 48]], ROJO, { brillo: 1 }); l.lin(34, 31, 33, 25, K, 3); l.caja(8, 36, 16, 5, NEGRO, { r: 2 }); l.pol([[8, 42], [0, 36], [1, 47]], AMA); [15, 35].forEach(function (x) { l.el(x, 49, 6, 3, GRIS); l.el(x, 52, 3, 2, AZUL, { g: 0 }); }); }
      }
    });
  }
  function entrega(ctx, v, t, red) {
    if (v.entrega == null) return;
    var p = cl(v.entrega, 0, 1), tr = cl(n(v, 'transporte'), 0, 4) | 0;
    var x = -46 + p * 238, y = tr === 4 ? 140 + Math.sin(p * 12) * 4 : tr === 0 ? 166 - Math.abs(Math.sin(p * 16)) * (red ? 0 : 14) : 164;
    if (!red && tr > 0) for (var i = 0; i < 3; i++) rect(ctx, x - 8 - i * 3, y + 30 + i * 8, 7, 1, CR);
    k.sombra(ctx, Math.round(x) + 23, 222, 34);
    img(ctx, sRayo(tr), x, y);
    k.brillar(ctx, v, 'rayo', x + 6, y + 8, 32, 40); k.brillar(ctx, v, 'transporte', x + 4, y + 30, 36, 24);
  }

  // ---------- guardia con pecera y jetpack ----------
  function sMochilaJet() {
    return cv('L9jet', 36, 26, function (l) {
      [1, 27].forEach(function (x) { l.caja(x, 3, 7, 18, GRIS, { r: 3, brillo: 1 }); l.r(x + 1, 7, 5, 2, CO); l.caja(x + 1, 20, 5, 4, NEGRO, { r: 1 }); l.el(x + 3.5, 3, 2.5, 2, ROJO); });
    });
  }
  function agente(ctx, v, t, red, x, y, paso, llama) {
    img(ctx, sMochilaJet(), x - 2, y + 24);
    if (llama) {
      var f = red ? 1 : ((t * 12) | 0) & 1;
      [x + 1, x + 27].forEach(function (a) {
        rect(ctx, a, y + 48, 5, 4 + f * 2, K); rect(ctx, a + 1, y + 48, 3, 3 + f * 2, '#ff9f36'); rect(ctx, a + 2, y + 48, 1, 2 + f, AM);
      });
    }
    img(ctx, k.spr('guardia', { paso: paso }, v.discreto), x, y);
    img(ctx, sCasco(CAB.guardia), x, y);
  }
  function guardia(ctx, v, t, red) {
    var g = k.guardiaPos(v); if (!g) return;
    var sube = red ? 3 : 3 + Math.round(Math.sin(t * 3) * 2);
    k.sombra(ctx, g.x + 16, g.y + 59, 22);
    agente(ctx, v, t, red, g.x, g.y - sube, 0, true);
    if (v.guardia.estado === 'aviso') k.alerta(ctx, g.x + 8, g.y - 20, t, red);
  }
  function redada(ctx, v, t, red) {
    if (v.redada == null) return;
    var p = cl(v.redada, 0, 1), caja = cv('L9caja', 20, 16, function (l) { l.caja(1, 1, 17, 13, CART, { r: 1 }); cuna(l, 4, 3, 11, 9); });
    for (var i = 2; i >= 0; i--) {
      var alto = 8 + i * 56, x, lleva = p >= 0.48;
      if (p < 0.45) x = alto + (1 - p / 0.45) * 200;
      else if (p > 0.55) x = alto + (p - 0.55) / 0.45 * 200;
      else x = alto;
      if (x >= W) continue;
      var y = 158 - (red ? 0 : Math.round(Math.abs(Math.sin(p * 30 + i)) * 4));
      k.sombra(ctx, Math.round(x) + 16, 221, 26);
      agente(ctx, v, t, red, Math.round(x), y, 0, true);
      if (lleva) { img(ctx, caja, x + 7, y + 34); rect(ctx, x + 5, y + 42, 4, 4, PIEL[2]); rect(ctx, x + 23, y + 42, 4, 4, PIEL[2]); }
    }
    if (red || ((t * 4) | 0) & 1) k.alerta(ctx, 8, 150, t, red); else k.alerta(ctx, 171, 150, t, red);
  }

  // ---------- escondite: cráter con tapa ----------
  function sHueco() {
    return cv('L9hueco', 52, 24, function (l) {
      l.el(26, 14, 24.5, 9, SUELO.slice(1).concat([BL]));
      l.el(26, 13.5, 19, 6, K, { g: 0 });
    });
  }
  function sTapa() {
    return cv('L9tapa', 48, 18, function (l) {
      l.el(24, 11, 21.5, 6, PIEDRA, { brillo: 1 }); l.el(24, 9, 14, 3.5, PIEDRA);
      l.caja(20, 3, 8, 5, AMA, { r: 2 });
      [8, 16, 32, 40].forEach(function (x, i) { l.r(x, 13 - (i === 1 || i === 2 ? 0 : 1), 2, 2, PIEDRA[0]); });
    });
  }
  function sLabio() {
    return cv('L9labio', 52, 9, function (l) {
      var s = new Lz(52, 24); s.pon(sHuecoLz(), 0, 0);
      for (var y = 15; y < 24; y++) for (var x = 0; x < 52; x++) { var c = s.g(x, y); if (c) l.p(x, y - 15, c); }
    });
  }
  function sHuecoLz() { var l = new Lz(52, 24); l.el(26, 14, 24.5, 9, SUELO.slice(1).concat([BL])); l.el(26, 13.5, 19, 6, K, { g: 0 }); return l; }

  function notas(ctx, v, x, y) {
    var p = cl(v.pedidos || 0, 0, 3) | 0;
    var s = cv('L9nota', 12, 14, function (l) { l.caja(1, 2, 9, 11, CREMA); l.r(3, 6, 6, 1, GRIS[1]); l.r(3, 8, 6, 1, GRIS[1]); l.r(3, 10, 4, 1, GRIS[1]); l.el(6, 2, 2, 2, ROJO); });
    for (var i = 0; i < p; i++) img(ctx, s, x + i * 11, y + (i & 1));
  }
  function termometro(ctx, v, t, red, x, y) {
    var c = cl(v.calor || 0, 0, 1); if (!(c > 0)) return;
    img(ctx, cv('L9termo', 14, 30, function (l) { l.caja(3, 1, 7, 21, CREMA, { r: 3 }); l.el(6.5, 23, 5.5, 5.5, CREMA); l.el(6.5, 23, 3.5, 3.5, ROJO, { g: 0 }); }), x, y);
    var h = Math.round(c * 17);
    rect(ctx, x + 5, y + 21 - h, 3, h + 1, c > 0.7 ? CO : c > 0.4 ? '#ff9f36' : AM);
    if (c > 0.7 && (red || ((t * 2) | 0) & 1)) { rect(ctx, x - 1, y + 3, 2, 2, CO); rect(ctx, x + 12, y + 6, 2, 2, CO); }
  }

  // ---------- disposición ----------
  var PRO = { x: 70, y: 162 };
  var POS_CLI = [[112, 162], [135, 157], [158, 150]];
  var ZONAS = {
    c_estatua: [2, 6, 50, 102], c_cupula: [55, 62, 82, 46], c_cohete: [142, 8, 46, 102],
    m_queso: [2, 112, 62, 52], z_marcianos: [62, 108, 66, 54], m_estrella: [129, 110, 60, 54]
  };
  function disp(v) {
    var nc = n(v, 'clientela') + n(v, 'fijos') >= 4 ? 3 : n(v, 'clientela') + n(v, 'fijos') >= 1 ? 2 : 1;
    return { clientes: POS_CLI.slice(0, nc).map(function (p, i) { return { x: p[0], y: p[1], tipo: i }; }), prota: v.escondido ? null : PRO };
  }
  function venta(ctx, v, prota, c) {
    if (v.vendiendo == null || !prota || !c) return;
    var p = cl(v.vendiendo, 0, 1);
    var bote = cv('L9bote' + (v.discreto ? 'd' : ''), 14, 16, function (l) { tarro(l, 1, 1, 11, 14, v.discreto ? 'galleta' : null); });
    var a = { x: prota.x + 28, y: prota.y + 30 }, b = { x: c.x + 2, y: c.y + 30 }, q = cl(p * 1.6, 0, 1);
    img(ctx, bote, a.x + (b.x - a.x) * q - 6, a.y + (b.y - a.y) * q - Math.sin(q * Math.PI) * 24 - 8);
    if (p > 0.45) { var r = cl((p - 0.45) / 0.55, 0, 1); img(ctx, k.sMoneda(4), b.x + (a.x - b.x) * r - 5, b.y - 6 + (a.y - b.y) * r - Math.sin(r * Math.PI) * 28); }
  }

  // ---------- escena ----------
  function escena(ctx, v, t, red) {
    var disc = !!v.discreto, d = disp(v), i, x, y, guard = v.guardia;
    function br(id, a, b, w, h) { k.brillar(ctx, v, id, a, b, w, h); }
    function brz(id) { var z = ZONAS[id]; br(id, z[0] + 4, z[1] + 4, z[2] - 8, z[3] - 8); }
    ctx.drawImage(fondo(disc), 0, 0);
    if (!red) { // estrellas que titilan y alguna fugaz
      [[66, 30], [130, 22], [126, 56], [60, 46], [118, 8], [137, 40], [74, 6]].forEach(function (p, j) { if (((t * 1.3 + j * 0.8) % 4) < 0.35) k.destello(ctx, p[0], p[1], t); });
      var f = (t % 9) / 1.1;
      if (f < 1) for (i = 0; i < 9; i++) rect(ctx, 58 + f * 66 - i * 2, 2 + f * 34 - i, i < 2 ? 2 : 1, i < 2 ? 2 : 1, i < 2 ? BL : i < 5 ? AM : '#5d70ad');
    }
    notas(ctx, v, 115, 43);
    termometro(ctx, v, t, red, 128, 5);
    if (n(v, 'silbido') > 0) {
      y = 44 + (red ? 0 : Math.round(Math.sin(t * 1.1) * 2));
      img(ctx, sSatelite(k.parpadea(t, 7, red) ? 0 : 1), 57, y); br('silbido', 57, y, 22, 12);
    }
    // fondo de la base: estatua, cohete y cúpulas
    var ne = cl(n(v, 'c_estatua'), 0, 3) | 0, nco = cl(n(v, 'c_cohete'), 0, 4) | 0, tc = tramo(n(v, 'c_cupula'), 20);
    img(ctx, sEstatua(ne), 1, 6); if (ne) brz('c_estatua');
    if (ne === 3 && !red && (t % 3.4) < 0.4) k.destello(ctx, 51, 23, t);
    img(ctx, sCohete(nco), 141, 9); animaCohete(ctx, t, red, nco, 141, 9); if (nco) brz('c_cohete');
    img(ctx, sCupula(tc, disc), 48, 62); if (tc) brz('c_cupula');
    if (tc && !red) {
      var g = (t * 0.6) % 3;
      if (g < 1) rect(ctx, 86 + ((g * 3 | 0) % 2) * 14, 92 - g * 14, 2, 2, '#d0ecd8');
    }
        // mina de queso
    var tm = tramo(n(v, 'm_queso'));
    k.sombra(ctx, 32, 164, 58);
    if (!tm) img(ctx, sLona(0), 2, 108);
    else {
      img(ctx, sMina(tm), 0, 103 + (!red && ((t % 3) < 0.9) && ((t * 14 | 0) & 1) ? 1 : 0)); brz('m_queso');
      if (!red && (t % 3) < 0.9) for (i = 0; i < 4; i++) {
        var u = (t * 2.4 + i / 4) % 1;
        rect(ctx, 33 + (i % 2 ? 1 : -1) * (5 + u * 13), 134 - Math.sin(u * 3.1) * 8 + u * 5, 3, 2, i % 2 ? '#ffee9a' : '#eaa52e');
      }
    }
    // cazaestrellas
    var te = tramo(n(v, 'm_estrella'));
    k.sombra(ctx, 160, 164, 54);
    if (!te) img(ctx, sLona(1), 129, 108);
    else {
      img(ctx, disc ? sHorno(te) : sCaza(te), 129, 110); brz('m_estrella');
      if (!red) {
        var s = (t * 0.7) % 3;
        if (s < 1) img(ctx, cv('L9mini', 9, 9, function (l) { estrella(l, 4.5, 4.8, 4, AMA, {}); }), 170 - s * 14, 96 + s * s * 14);
        if ((t % 1.9) < 0.3) k.destello(ctx, 140, 143, t);
      }
    }
    // platillo y cola de marcianos
    var tz = tramo(n(v, 'z_marcianos'));
    if (!tz) img(ctx, sPista(), 65, 122);
    else {
      y = 103 + (red ? 0 : Math.round(Math.sin(t * 1.6)));
      k.sombra(ctx, 97, 138, 46);
      img(ctx, sNave(tz), 65, y);
      if (!red) { i = (t * 3 | 0) % 6; rect(ctx, 65 + 9 + Math.round(i * 9.2) - 1, y + 22, 2, 2, BL); }
      var pos = [[98, 127], [76, 129], [54, 127]];
      var orden = tz >= 3 ? [2, 1, 0] : tz === 2 ? [1, 0] : [1];
      orden.forEach(function (j) {
        var salto = !red && ((t + j * 0.9) % 3.3) < 0.25 ? 2 : 0;
        k.sombra(ctx, pos[j][0] + 11, pos[j][1] + 33, 16);
        img(ctx, sMarciano(j, k.parpadea(t, 40 + j, red) ? 1 : 0), pos[j][0], pos[j][1] - salto);
      });
      brz('z_marcianos');
    }
    // mi equipo
    if (n(v, 'nico') > 0) {
      k.sombra(ctx, 54, 214, 20);
      gente(ctx, 'nico', k.spr('nico', { parpadeo: k.parpadea(t, 3, red), silbato: n(v, 'silbido') > 0 && !!guard }), 38, 157, k.resp(t, 3, red));
      br('nico', 42, 159, 24, 54);
    }
    if (d.prota) {
      var vend = v.vendiendo != null;
      k.sombra(ctx, PRO.x + 16, PRO.y + 57, 22);
      gente(ctx, 'prota', k.spr('prota', { parpadeo: !vend && k.parpadea(t, 1, red), zapNuevo: n(v, 'manos') > 0, gafas: n(v, 'disfraz') > 0, bigote: n(v, 'disfraz') >= 2, brazoD: vend ? [29, 35] : undefined }), PRO.x, PRO.y, vend ? 0 : k.resp(t, 1, red));
    } else {
      var cer = k.parpadea(t, 2, red), tem = !red && ((t % 2.9) < 0.2) ? (((t * 20) | 0) & 1 ? 1 : -1) : 0;
      img(ctx, sHueco(), 60, 199);
      img(ctx, cv('L9oj' + (cer ? 1 : 0), 24, 12, function (l) { k.ojos(l, 12, 3, cer); }), 74 + tem, 202);
      img(ctx, sTapa(), 61 + tem, 188);
      img(ctx, sLabio(), 60, 214);
    }
    // carrito y mochila
    var arm = n(v, 'armario'), tier = arm >= 5 ? 3 : arm >= 3 ? 2 : arm >= 1 ? 1 : 0;
    k.sombra(ctx, 52, 222, 34);
    img(ctx, sCarro(Math.round(cl(v.almacen || 0, 0, 1) * 6), tier, disc), 33, 189);
    if (arm) br('armario', 35, 208, 34, 12);
    if (n(v, 'mochila') > 0) { img(ctx, A.sprite('mochila', { discreto: disc }), 96, 199); br('mochila', 98, 201, 20, 20); }
    for (i = d.clientes.length - 1; i >= 0; i--) {
      var c = d.clientes[i];
      k.sombra(ctx, c.x + 16, c.y + 57, 20);
      gente(ctx, 'c' + c.tipo, k.spr('c' + c.tipo, { parpadeo: k.parpadea(t, 10 + i, red) }), c.x, c.y, k.resp(t, 10 + i, red));
    }
    if (n(v, 'labia') > 0) { k.sombra(ctx, 141, 222, 16); img(ctx, sCartelLabia(), 130, 197); br('labia', 130, 197, 20, 18); }
    venta(ctx, v, d.prota, d.clientes[0]);
    if (d.prota) { br('manos', PRO.x + 6, PRO.y + 48, 20, 9); br('disfraz', PRO.x + 6, PRO.y + 9, 20, 16); }
    if (d.clientes.length > 1) br('clientela', d.clientes[1].x + 4, d.clientes[1].y + 4, 24, 52);
    if (v.escondido) rect(ctx, 0, 0, W, H, 'rgba(29,27,70,0.3)');
    entrega(ctx, v, t, red);
    redada(ctx, v, t, red);
    guardia(ctx, v, t, red);
  }
  function zonas(v) {
    var z = [], d = disp(v), c = d.clientes[0];
    if (!v.escondido) IDS.forEach(function (id) { var r = ZONAS[id]; z.push({ id: 'mejora', k: id, x: r[0], y: r[1], w: r[2], h: r[3] }); });
    z.push({ id: 'cliente', x: c.x + 3, y: c.y + 4, w: 26, h: 55 });
    var g = k.guardiaPos(v);
    if (g) { var x0 = cl(g.x, 0, W), x1 = cl(g.x + 32, 0, W); if (x1 > x0) z.push({ id: 'guardia', x: x0, y: g.y - 2, w: x1 - x0, h: 58 }); }
    return z;
  }
  function puntos(v) {
    var c = disp(v).clientes[0], m = {};
    IDS.forEach(function (id) { var r = ZONAS[id]; m[id] = { x: r[0] + (r[2] >> 1), y: r[1] + (r[3] >> 2) }; });
    return {
      venta: { x: c.x + 8, y: c.y + 30 }, almacen: { x: 52, y: 200 }, prota: { x: PRO.x + 16, y: PRO.y + 18 },
      macetas: [], maquinas: [], zonas: [], territorios: [], mejoras: m
    };
  }
  k.LUGARES[9] = { escena: escena, zonas: zonas, puntos: puntos };

  // ---------- iconos 24x24 ----------
  var I = k.ICONOS;
  function chispita(l, x, y) { l.r(x, y - 2, 1, 5, BL); l.r(x - 2, y, 5, 1, BL); }
  I.queso = function (l) { l.el(12, 13, 11.5, 10, 'rgba(255,229,138,0.45)', { g: 0 }); cuna(l, 2, 5, 20, 17); chispita(l, 4, 4); chispita(l, 20, 3); };
  I.estrella = function (l, disc) { tarro(l, 4, 1, 16, 22, disc ? 'galleta' : null); chispita(l, 21, 6); chispita(l, 2, 14); };
  I.m_queso = function (l) {
    monteQueso(l, 12, 23, 11, 10);
    l.pol([[8, 8], [16, 8], [12, 18]], GRIS, { brillo: 1 }); l.lin(9, 12, 15, 10, GRIS[0]); l.lin(10, 15, 14, 13, GRIS[0]);
    l.caja(6, 2, 12, 7, AZUL, { r: 3, brillo: 1 }); l.r(9, 4, 1, 2, K); l.r(14, 4, 1, 2, K); l.caja(10, 0, 4, 3, AMA, { r: 1 });
    l.tubo(6, 5, 3, 5, GRIS, 1); l.r(2, 3, 2, 5, K);
  };
  I.m_estrella = function (l, disc) {
    if (disc) {
      l.caja(3, 5, 18, 18, TEAL, { r: 4, brillo: 1 }); l.el(7, 8.5, 1.5, 1.5, AMA); l.el(12, 8.5, 1.5, 1.5, ROJO);
      l.caja(5, 11, 14, 10, GRIS, { r: 2 }); l.r(7, 13, 10, 6, '#8f3f2a'); estrella(l, 12, 16.5, 3.8, R('8a5a2a c8893e e8ad5c ffd693'), { g: 0 });
      l.caja(15, 1, 4, 5, GRIS, { r: 1 });
      return;
    }
    l.tubo(16, 14, 21, 22, MADE, 2);
    red(l, 10, 6, 8, 5);
    estrella(l, 10, 9, 3.8, AMA, {}); chispita(l, 21, 4); chispita(l, 5, 20);
  };
  I.z_marcianos = function (l) {
    l.tubo(8, 7, 4, 3, MARC[0], 1); l.tubo(16, 7, 20, 3, MARC[0], 1); l.el(4, 3, 2.2, 2.2, AMA); l.el(20, 3, 2.2, 2.2, AMA);
    l.el(12, 13, 10.5, 9, MARC[0], { brillo: 1 });
    [7.5, 16.5].forEach(function (x) { l.el(x, 12.5, 3, 3.8, K, { g: 0 }); l.r(x - 2, 10, 2, 2, BL); });
    l.lin(10, 18, 11, 19, K); l.lin(11, 19, 13, 19, K); l.lin(13, 19, 14, 18, K);
  };
  [0, 1, 2, 3, 4].forEach(function (t) {
    I['c_cohete' + (t + 1)] = function (l) {
      var c = [CART, GRIS, CANA, MORA, AMA][t], al = [CART, GRIS, ROJO, AMA, ROJO][t];
      l.pol([[8, 12], [3, 19], [4, 22], [9, 19]], al); l.pol([[16, 12], [21, 19], [20, 22], [15, 19]], al);
      if (t === 0) { l.caja(8, 9, 8, 10, c, { r: 1 }); l.pol([[6, 10], [12, 1], [18, 10]], R('a84a22 d8683c ef8a54 ffb080')); l.r(8, 15, 8, 2, CREMA[1]); }
      else { l.pol([[12, 1], [15, 5], [17, 11], [16, 19], [8, 19], [7, 11], [9, 5]], c, { brillo: 1 }); if (t > 1) l.pol([[12, 1], [15, 5], [9, 5]], t === 2 ? ROJO : AMA); }
      l.el(12, 10, 3.5, 3.5, t === 3 ? AMA : GRIS); l.el(12, 10, 2, 2, '#2f48b8', { g: 0 }); l.p(11, 9, '#7aa6ff');
      if (t === 1) { l.p(9, 15, K); l.p(15, 15, K); l.p(12, 16, K); l.lin(12, 1, 12, 0, K); }
      if (t === 3) { l.r(8, 15, 8, 2, AM); }
      if (t === 4) { l.pol([[8, 5], [7, 0], [10, 3], [12, 0], [14, 3], [17, 0], [16, 5]], AMA, { brillo: 1 }); l.r(9, 15, 2, 2, CO); l.r(13, 15, 2, 2, TQ); chispita(l, 20, 5); }
      l.pol([[9, 20], [15, 20], [12, 24]], NAR, { k: 1 }); l.r(11, 20, 2, 2, AM);
    };
  });
  I.c_cupula = function (l, disc) {
    domo(l, 12, 19, 9, 15, true, function () {
      l.lin(12, 17, 12, 10, VER[2], 2); l.el(9, 12, 3, 2.3, VER); l.el(15, 11, 3, 2.3, VER); l.el(12, 8, 2.5, 2.5, disc ? ROJO : MORA);
    });
  };
  I.c_estatua = function (l) {
    l.caja(5, 18, 14, 5, PIEDRA, { r: 1 });
    l.caja(7, 12, 10, 7, AMA, { r: 3 }); l.tubo(15, 14, 20, 8, AMA, 2); estrella(l, 20, 5, 3.8, AMA, {});
    l.el(11, 8, 6.5, 6.5, AMA, { brillo: 1 }); l.el(11, 9, 3.8, 3.8, AMA[2]); l.r(9, 8, 1, 2, AMA[0]); l.r(12, 8, 1, 2, AMA[0]); l.r(10, 11, 3, 1, AMA[0]);
  };
  // árbol de Respeto
  I.r_cartera = function (l) {
    l.caja(5, 3, 12, 9, VER, { r: 1 }); l.caja(9, 1, 12, 10, R('1a8e86 3fbf8a 9bd45c d6e862'), { r: 1 }); l.el(15, 5, 2.5, 2.5, CREMA);
    l.caja(2, 8, 19, 15, MADE, { r: 3, brillo: 1 }); l.r(4, 11, 15, 1, MADE[0]);
    l.caja(14, 13, 9, 6, MADE, { r: 2 }); l.el(17, 16, 1.8, 1.8, AMA);
  };
  I.r_contactos = function (l) {
    l.caja(3, 1, 17, 22, AZUL, { r: 2, brillo: 1 }); l.r(5, 2, 1, 20, AZUL[0]);
    [4, 10, 16].forEach(function (y, i) { l.r(20, y, 3, 4, [CO, AM, TQ][i]); l.r(22, y, 1, 4, K); });
    l.r(1, 5, 4, 2, CANA[1]); l.r(1, 11, 4, 2, CANA[1]); l.r(1, 17, 4, 2, CANA[1]);
    l.lin(10, 8, 10, 14, K, 5); l.lin(10, 14, 14, 17, K, 5); l.lin(10, 8, 10, 14, CREMA[2], 3); l.lin(10, 14, 14, 17, CREMA[2], 3);
    l.caja(8, 4, 8, 5, CREMA, { r: 2 }); l.caja(12, 14, 8, 5, CREMA, { r: 2 });
  };
  I.r_labia = function (l) {
    l.pol([[1, 12], [6, 6], [10, 6], [12, 8], [14, 6], [18, 6], [23, 12], [18, 19], [12, 21], [6, 19]], AMA, { brillo: 1 });
    l.lin(2, 12, 8, 13, AMA[0]); l.lin(8, 13, 16, 13, K); l.lin(16, 13, 22, 12, AMA[0]); l.lin(8, 14, 16, 14, AMA[0]);
    l.r(7, 9, 3, 1, BL); l.r(9, 17, 3, 1, BL); chispita(l, 20, 3); chispita(l, 3, 20);
  };
  I.r_fama = function (l, disc) { // guardia saludando
    var u = disc ? NEGRO : MAR;
    l.caja(3, 16, 16, 8, u, { r: 3 }); l.r(10, 17, 2, 7, disc ? NAR[2] : AM);
    l.el(11, 12, 6.5, 6, PIEL); l.r(8, 11, 1, 2, K); l.r(13, 11, 1, 2, K);
    l.pol([[11, 14], [16, 13], [18, 16], [13, 16], [11, 15], [9, 16], [4, 16], [6, 13]], CAST, { k: 1 });
    l.caja(5, 2, 12, 6, u, { r: 2 }); l.r(5, 6, 12, 1, disc ? NAR[2] : AM); l.r(4, 8, 14, 1, K); l.r(10, 3, 2, 2, AM);
    l.tubo(18, 20, 21, 11, u, 3); l.tubo(21, 11, 18, 8, PIEL, 2);
  };
  I.r_fresco = function (l) {
    l.lin(10, 16, 10, 21, K, 4); l.lin(10, 16, 10, 21, GRIS[2], 2); l.caja(4, 20, 13, 4, GRIS, { r: 1 });
    l.el(10, 9, 9, 9, CANA); l.el(10, 9, 7, 7, MAR[1], { g: 0 });
    for (var i = 0; i < 3; i++) { var a = i * 2.09 + 0.4; l.pol([[10, 9], [10 + Math.cos(a) * 7, 9 + Math.sin(a) * 7], [10 + Math.cos(a + 1) * 7, 9 + Math.sin(a + 1) * 7]], TEAL, { g: 0 }); }
    l.el(10, 9, 2, 2, AMA);
    var x = 18, y = 17;
    l.el(x, y, 5.5, 5.5, AZUL);
    l.r(x, y - 4, 1, 9, BL); l.r(x - 4, y, 9, 1, BL); [-3, -2, 2, 3].forEach(function (d) { l.p(x + d, y + d, BL); l.p(x + d, y - d, BL); });
  };
  I.r_siesta = function (l) {
    l.pol([[1, 12], [5, 14], [19, 14], [23, 12], [21, 17], [23, 23], [18, 21], [6, 21], [1, 23], [3, 17]], CANA, { brillo: 1 });
    l.lin(6, 18, 18, 18, CANA[0]);
    var m = new Lz(24, 24); m.el(10, 7, 6.5, 6.5, AMA, { brillo: 1 });
    for (var y = 0; y < 24; y++) for (var x = 0; x < 24; x++) if (m.g(x, y) && Math.hypot(x + 0.5 - 13.5, y + 0.5 - 5) > 5.2) l.p(x, y, m.g(x, y));
    l.lin(16, 2, 20, 2, AZUL[3]); l.lin(20, 2, 16, 6, AZUL[3]); l.lin(16, 6, 20, 6, AZUL[3]); l.r(20, 9, 3, 1, AZUL[3]); l.p(21, 10, AZUL[3]); l.r(20, 11, 3, 1, AZUL[3]);
  };
  I.r_maleta = function (l) {
    l.caja(1, 12, 22, 11, MADE, { r: 2 }); l.r(3, 14, 18, 7, CREMA[1]);
    l.caja(4, 15, 6, 5, AZUL, { r: 1 }); l.caja(11, 15, 5, 5, ROJO, { r: 1 }); l.caja(17, 15, 3, 5, VER, { r: 1 });
    l.caja(8, 4, 9, 9, TEAL, { r: 2, brillo: 1 }); l.lin(9, 2, 14, 2, K); l.p(8, 3, K); l.p(15, 3, K);
    l.tubo(16, 9, 21, 4, TEAL, 1); l.el(21.5, 3.5, 2, 2, TEAL); l.tubo(8, 7, 3, 10, TEAL, 1);
    l.p(22, 7, '#7aa6ff'); l.p(21, 9, '#7aa6ff'); l.p(19, 7, '#7aa6ff');
  };
  I.r_garra = function (l) {
    estrella(l, 12, 11, 12, AMA, { g: 0 });
    l.caja(8, 17, 10, 7, k.MORA, { r: 1 });
    l.caja(6, 7, 14, 11, PIEL, { r: 3 });
    [6, 9.5, 13, 16.5].forEach(function (x) { l.caja(x, 4, 3.5, 8, PIEL, { r: 1.5 }); });
    l.caja(5, 12, 10, 4, PIEL, { r: 2 });
    l.lin(2, 2, 5, 5, TQ, 2); l.lin(22, 17, 19, 16, TQ, 2); l.lin(21, 2, 20, 4, TQ, 2); l.lin(2, 19, 5, 17, TQ, 2);
  };

  // ---------- viñetas (112x80) ----------
  var V = k.VINETAS, sLz = k.sLz, sBusto = k.sBusto;
  function onda(t, f, a) { return Math.round(Math.sin(t * f) * a); }
  function sueloV(l, y) {
    l.el(56, y + 40, 90, 40, SUELO.slice(1).concat([BL]), { k: 2 });
    [[14, y + 14, 9, 3], [92, y + 10, 11, 3.5], [58, y + 19, 7, 2.2]].forEach(function (c) { crater(l, c[0], c[1], c[2], c[3]); });
  }
  function estrellasV(l, num) {
    for (var i = 0; i < num; i++) { var x = azar(i * 7.7) * 112 | 0, y = azar(i * 3.3 + 5) * 55 | 0; l.p(x, y, BL); if (i % 4 === 0) { l.p(x - 1, y, CR); l.p(x + 1, y, CR); l.p(x, y - 1, CR); l.p(x, y + 1, CR); } }
  }
  function cabezaProta() { return sLz('L9cab', 24, 24, function (l) { k.cabezaDe(l, 'prota'); }); }
  V.etapa9a = ['#2f6bff', function (q, t, disc) {
    var r = onda(t, 9, 1), sube = onda(t, 1.4, 2);
    q.drawImage(sLz('L9nubes', 112, 80, function (l) {
      var N = R('b8dce2 e0f4f4 ffffff ffffff');
      estrellasV(l, 9);
      [[8, 74, 15], [28, 79, 13], [46, 76, 12], [68, 77, 13], [88, 79, 14], [106, 73, 15]].forEach(function (p) { l.el(p[0], p[1], p[2], p[2] * 0.7, N); });
    }), 0, 0);
    // fuego
    var f = ((t * 10) | 0) & 1;
    q.drawImage(sLz('L9fuego' + f, 34, 30, function (l) {
      l.pol([[6, 1], [28, 1], [31, 12 + f * 3], [24, 12], [22 - f * 3, 29], [16, 17], [10 + f * 3, 27], [9, 12], [3, 14 - f * 3]], NAR);
      l.pol([[10, 1], [24, 1], [22, 10], [18, 8], [16 + f * 2, 18], [13, 8], [10, 10]], AMA, { g: 0 });
    }), 39 + r, 52 + sube);
    q.drawImage(sLz('L9cohV', 66, 66, function (l) {
      l.pol([[18, 36], [2, 56], [4, 65], [19, 55]], CART); l.pol([[48, 36], [64, 56], [62, 65], [47, 55]], CART);
      l.caja(17, 20, 32, 40, CART, { r: 3, k: 3 });
      l.pol([[12, 21], [33, 1], [54, 21]], R('a84a22 d8683c ef8a54 ffb080'), { k: 2 });
      l.caja(25, 14, 16, 5, CREMA, { g: 0 }); l.r(27, 16, 12, 1, CREMA[0]);
      l.caja(16, 53, 34, 4, CREMA, { g: 0 }); l.r(16, 55, 34, 1, CREMA[0]);
      l.el(33, 38, 15, 15, CREMA, { brillo: 1 }); l.el(33, 38, 12, 12, '#23307a', { g: 0 });
      l.caja(20, 59, 26, 5, GRIS, { r: 1 }); l.lin(20, 28, 23, 25, CART[0]); l.lin(42, 58, 46, 55, CART[0]);
    }), 23 + r, sube);
    q.drawImage(cabezaProta(), 44 + r, 27 + sube);
    q.drawImage(sLz('L9marco', 30, 30, function (l) {
      for (var y = 0; y < 30; y++) for (var x = 0; x < 30; x++) { var d = Math.hypot(x + 0.5 - 15, y + 0.5 - 15); if (d > 11.6 && d < 14) l.p(x, y, d > 13 ? K : CREMA[2]); else if (d > 9 && d < 10 && x < 13 && y < 13) l.p(x, y, BL); }
    }), 41 + r, 23 + sube);
    q.fillStyle = BL; [[10, 10, 9], [18, 34, 7], [92, 18, 10], [101, 40, 7], [86, 48, 6]].forEach(function (p, i) { q.fillRect(p[0], (p[1] + t * 30 + i * 7) % 66 | 0, 1, p[2]); });
  }];
  V.etapa9b = ['#6a4cff', function (q, t, disc) {
    q.drawImage(sLz('L9fondoB', 112, 80, function (l) {
      estrellasV(l, 16);
      tierra(l, 23, 21, 16, false);
      sueloV(l, 58);
    }), 0, 0);
    var r = Math.sin(t * 1.7) > 0.4 ? 1 : 0;
    q.drawImage(sLz('L9clava', 112, 80, function (l) {
      // cartel clavado: queso y estrella, sin letras
      l.caja(68, 38, 5, 33, MADE, { r: 1 });
      l.caja(63, 17, 43, 26, CREMA, { r: 3, k: 2 }); l.caja(66, 20, 37, 20, AZUL, { r: 2 });
      cuna(l, 69, 24, 16, 13); estrella(l, 94, 30, 7.5, AMA, {}); carita(l, 94, 29);
      l.lin(62, 73, 66, 70, K); l.lin(79, 73, 75, 70, K); l.lin(81, 68, 87, 66, K);
    }), 0, 0);
    q.drawImage(sLz('L9protaB' + disc, 32, 60, function (l) {
      k.hazProta({ brazoD: [30, 34], boca: 'sonrisa' })(l); pecera(l, 16, 16, 14, 13.5); l.caja(8, 27, 16, 3, GRIS, { r: 1 });
    }), 38, 17 + r);
    q.drawImage(sLz('L9puno', 8, 8, function (l) { l.el(4, 4, 3, 3, PIEL); }), 66, 50 + r);
    k.chispa(q, 12, 14); if (Math.sin(t * 2.4) > 0) k.chispa(q, 96, 52);
  }];
  function sMarV(i, o, key) { return sLz('L9marV' + i + key, 40, 56, function (l) { marciano(l, 18, 54, 1.7, MARC[i], o); }); }
  V.marcianos = ['#1fb5a3', function (q, t, disc) {
    q.drawImage(sLz('L9fondoM', 112, 80, function (l) { sueloV(l, 62); }), 0, 0);
    [2, 1, 0].forEach(function (j) {
      var salto = Math.max(0, Math.round(Math.sin(t * 4 - j * 1.6) * 3)), feliz = (t + j) % 3 < 0.5;
      q.drawImage(sMarV(j, { moneda: true, feliz: feliz }, feliz ? 'f' : ''), 3 + j * 35, 19 - salto + (j === 1 ? 3 : 0));
    });
    k.chispa(q, 34, 14); if (Math.sin(t * 3) > 0) k.chispa(q, 96, 8); if (Math.sin(t * 3 + 2) > 0) k.chispa(q, 4, 12);
  }];
  V.estatua = ['#ffc83d', function (q, t, disc) {
    q.drawImage(sLz('L9fondoE', 112, 80, function (l) { sueloV(l, 63); }), 0, 0);
    q.drawImage(sLz('L9estV', 112, 80, function (l) {
      l.caja(34, 66, 44, 13, MORA, { r: 1, k: 2 }); l.caja(30, 76, 52, 5, MORA, { r: 1 });
      l.pol([[47, 37], [34, 66], [78, 66], [65, 37]], ROJO, { trama: 1 });
      figura(l, 56, 66, 1.14, AMA, true);
      estrella(l, 80, 12, 7.5, AMA, {}); carita(l, 80, 11);
      estrella(l, 56, 72, 4, CREMA, { g: 0 });
    }), 0, 0);
    [[0, 0], [1, 1], [2, 84], [0, 66]].forEach(function (p, i) {
      var a = ((t * 5 + i) | 0) & 1;
      var j = p[0], x = [-2, 17, 86, 68][i], y = [44, 50, 45, 52][i];
      q.drawImage(sLz('L9apl' + j + a, 24, 34, function (l) { marciano(l, 12, 33, 1, MARC[j], { aplaude: !!a, feliz: true }); }), x, y - a);
    });
    var conf = [CO, TQ, k.AZ, k.MO, BL];
    for (var i = 0; i < 24; i++) { q.fillStyle = conf[i % 5]; q.fillRect((azar(i + 3) * 108) | 0, ((azar(i + 30) * 62 + t * 9) % 62) | 0, 2, i % 3 ? 2 : 3); }
  }];
  V.ev_marciano = ['#6a4cff', function (q, t, disc) {
    var fl = onda(t, 2, 2);
    q.drawImage(sLz('L9fondoV', 112, 80, function (l) {
      estrellasV(l, 14);
      sueloV(l, 66);
    }), 0, 0);
    q.drawImage(sLz('L9haz', 64, 80, function (l) {
      for (var y = 14; y < 74; y++) { var m = Math.round(11 + (y - 14) * 0.34); l.r(32 - m, y, m * 2, 1, 'rgba(255,229,138,' + (y % 7 < 3 ? '0.55' : '0.4') + ')'); l.p(32 - m, y, '#ffe58a'); l.p(32 + m - 1, y, '#ffe58a'); }
      l.el(32, 73, 31, 5, 'rgba(255,229,138,0.6)', { g: 0 });
    }), 46, 0);
    q.drawImage(sLz('L9platV', 64, 22, function (l) {
      l.el(32, 8, 13, 8, VID, { brillo: 1 }); l.el(32, 13, 28, 7, GRIS, { brillo: 1 }); l.el(32, 17, 14, 3, AMA);
      for (var i = 0; i < 5; i++) l.el(12 + i * 10, 14 + (i === 2 ? 1 : 0), 2, 2, i % 2 ? AMA : ROJO);
    }), 46, -1);
    q.drawImage(sLz('L9vaca', 48, 36, function (l) {
      var B = R('a8a6c4 d0d0e2 ffffff ffffff');
      [9, 15, 26, 32].forEach(function (x, i) { l.caja(x, 23, 4, i % 2 ? 9 : 11, B, { r: 1 }); l.r(x, 23 + (i % 2 ? 7 : 9), 4, 2, K); });
      l.tubo(8, 14, 3, 22, B, 1); l.el(3, 24, 2, 2.5, NEGRO);
      l.el(20, 18, 14, 9, B, { k: 2 }); l.el(15, 15, 5, 4, NEGRO, { g: 0 }); l.el(25, 22, 4, 3, NEGRO, { g: 0 });
      l.el(22, 28, 4, 2.5, ROSA);
      l.pol([[29, 6], [27, 1], [32, 5]], CREMA); l.pol([[41, 5], [45, 1], [44, 7]], CREMA);
      l.el(28, 9, 4, 2.2, NEGRO); l.el(45, 9, 3, 2.2, NEGRO);
      l.el(36, 12, 8, 9, B); l.el(33, 8, 3, 3, NEGRO, { g: 0 });
      l.el(36.5, 18, 8, 5, ROSA); l.r(33, 17, 2, 2, ROSA[0]); l.r(39, 17, 2, 2, ROSA[0]);
      l.r(33, 10, 2, 3, K); l.r(40, 10, 2, 3, K); l.p(33, 10, BL); l.p(40, 10, BL);
    }), 54, 28 + fl);
    q.drawImage(sMarV(0, { moneda: false }, 'o'), 3, 24 + (Math.sin(t * 3) > 0.6 ? -1 : 0));
    // el género que pide a cambio
    q.drawImage(sLz('L9trueque' + disc, 20, 22, function (l) { tarro(l, 2, 1, 16, 20, disc ? 'galleta' : null); }), 35, 50 + onda(t, 2.6, 2));
    k.chispa(q, 100, 24); if (Math.sin(t * 2.6) > 0) k.chispa(q, 56, 62);
  }];
  V.respeto = ['#ff5a4e', function (q, t, disc) {
    var baja = Math.round(Math.sin(t * 1.8) * 2);
    q.drawImage(sBusto('prota', { boca: 'sonrisa', cejas: 'alta', my: -2, colorete: true, disc: disc }), 24, 20);
    q.drawImage(sLz('L9corona', 44, 24, function (l) {
      l.pol([[4, 20], [2, 4], [12, 12], [22, 2], [32, 12], [42, 4], [40, 20]], AMA, { brillo: 1, k: 2 });
      l.caja(4, 17, 36, 6, AMA, { r: 2 });
      [[2, 3], [22, 2.5], [42, 3]].forEach(function (p) { l.el(p[0], p[1], 2.2, 2.2, ROJO); });
      l.el(22, 14, 3, 3.5, ROJO, { brillo: 1 }); l.r(10, 19, 3, 2, TQ); l.r(31, 19, 3, 2, TQ); l.r(21, 19, 2, 2, BL);
    }), 34, 3 + baja);
    [[12, 12, 0], [96, 18, 1.5], [20, 44, 3], [92, 52, 4.5], [30, 4, 2], [86, 4, 5]].forEach(function (p) { if (Math.sin(t * 3 + p[2]) > -0.3) k.chispa(q, p[0], p[1]); });
    q.fillStyle = AM; [[18, 26], [101, 36], [8, 58], [104, 64]].forEach(function (p, i) { var y = p[1] + onda(t + i, 2.2, 2); q.fillRect(p[0] - 2, y, 5, 1); q.fillRect(p[0], y - 2, 1, 5); });
  }];
})();

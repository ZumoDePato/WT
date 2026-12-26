/* Arte de "Del banco al búnker": lugares 5 (EL LABORATORIO) y 6 (EL BARRIO). Humor de tebeo: máquinas imposibles. */
(function () {
  'use strict';
  var A = window.TrapiArte, k = A.KIT;
  var W = k.W, H = k.H, K = k.K, R = k.R, cv = k.cv, cl = k.cl, azar = k.azar, Lz = k.Lz;
  var PIEL = k.PIEL, PIEL2 = k.PIEL2, CAST = k.CAST, NEGRO = k.NEGRO, CANA = k.CANA, ROJO = k.ROJO, NAR = k.NAR,
    AMA = k.AMA, VER = k.VER, OLI = k.OLI, TEAL = k.TEAL, AZUL = k.AZUL, MAR = k.MAR, MORA = k.MORA,
    ROSA = k.ROSA, MADE = k.MADE, GRIS = k.GRIS, CREMA = k.CREMA, OSC = k.OSC, CR = k.CR, AM = k.AM, CO = k.CO, TQ = k.TQ;
  var VID = R('8fb8c4 b8dce2 e0f4f4 ffffff'), NEON = R('1f8a4a 3ddc5a 8cff6a e6ffb0');
  var IRIS = ['#ff5a4e', '#ff9f36', '#ffc83d', '#55a84a', '#2f6bff', '#a18cff'];
  var BL = '#ffffff';

  function n(v, id) { return (v.niveles && v.niveles[id]) || 0; }
  function tramo(x) { return x >= 25 ? 3 : x >= 10 ? 2 : x >= 1 ? 1 : 0; }
  function rect(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w, h); }
  function img(ctx, s, x, y) { ctx.drawImage(s, Math.round(x), Math.round(y)); }
  function gris(l) { // apaga un dibujo entero
    for (var i = 0; i < l.d.length; i++) {
      var c = l.d[i]; if (!c || c === K || c.charAt(0) !== '#') continue;
      var v = parseInt(c.slice(1), 16), y = ((v >> 16) * 0.3 + (v >> 8 & 255) * 0.55 + (v & 255) * 0.15) * 0.55 + 34 | 0;
      l.d[i] = 'rgb(' + y + ',' + y + ',' + (y + 16) + ')';
    }
  }
  function estrella(l, x, y, r, c) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i & 1 ? r * 0.45 : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
    l.pol(p, c);
  }
  function luna(l, x, y, r, c) {
    var m = new Lz(l.w, l.h); m.el(x, y, r, r, c || AMA, { brillo: 1 });
    for (var j = 0; j < l.h; j++) for (var i = 0; i < l.w; i++) {
      var col = m.g(i, j); if (!col) continue;
      var d = Math.hypot(i + 0.5 - x - r * 0.62, j + 0.5 - y + r * 0.32);
      if (d < r * 0.86) continue;
      l.p(i, j, d < r * 0.86 + 1.1 ? K : col);
    }
  }
  function engranaje(l, x, y, r, c, giro) {
    for (var i = 0; i < 6; i++) { var a = giro + i * Math.PI / 3; l.el(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.28, r * 0.28, c); }
    l.el(x, y, r * 0.95, r * 0.95, c); l.el(x, y, r * 0.35, r * 0.35, K, { g: 0 });
  }
  function sEng(r, f, col) { var c = col === 'o' ? AMA : GRIS; return cv('L5eng' + r + col + f, r * 3, r * 3, function (l) { engranaje(l, r * 1.5, r * 1.5, r, c, f * 0.35); }); }
  function burbujas(ctx, t, red, x, y, alto, col, sem, num) {
    for (var i = 0; i < num; i++) {
      var f = red ? azar(sem + i) : (t * 0.45 + azar(sem + i)) % 1;
      var bx = x + Math.round(Math.sin(f * 8 + i) * 3 + (azar(sem + i + 9) - 0.5) * 6), by = y - f * alto;
      rect(ctx, bx, by, 3, 3, K); rect(ctx, bx, by, 2, 2, col); rect(ctx, bx, by, 1, 1, BL);
    }
  }

  // ---------- gente ----------
  function sProta(v, o) {
    return k.spr('prota', { parpadeo: !!o.par, zapNuevo: n(v, 'manos') > 0, gafas: n(v, 'disfraz') > 0, bigote: n(v, 'disfraz') >= 2, brazoD: o.vende ? [29, 35] : undefined });
  }
  function hazGestora(l, par) {
    k.persona(l, {
      ropa: TEAL, pant: NEGRO, zap: NEGRO, melena: NEGRO, piel: PIEL2, parpadeo: par, brazoI: [8, 38], brazoD: [23, 38],
      extra: function (l, cab, tor) {
        l.pol([[13, tor], [19, tor], [16, tor + 8]], CREMA, { g: 0 });
        l.el(16, cab - 9, 7, 4, NEGRO); l.el(16, cab - 13, 3.5, 3, NEGRO); l.lin(12, cab - 14, 21, cab - 11, AM);
        [10, 17].forEach(function (x) { l.r(x, cab - 3, 6, 1, K); l.r(x, cab + 2, 6, 1, K); l.r(x, cab - 2, 1, 4, K); l.r(x + 5, cab - 2, 1, 4, K); });
        l.r(16, cab - 1, 1, 1, K);
        l.caja(7, tor + 7, 18, 16, GRIS, { r: 2 }); l.r(9, tor + 9, 14, 4, '#9bd45c'); l.r(17, tor + 10, 5, 2, OSC[1]);
        for (var j = 0; j < 2; j++) for (var i = 0; i < 4; i++) l.r(9 + i * 4, tor + 15 + j * 4, 3, 2, i === 3 ? CO : CR);
        l.el(7.5, tor + 14, 2.5, 3, PIEL2); l.el(24.5, tor + 14, 2.5, 3, PIEL2);
      }
    });
  }
  function sGestora(par) { return cv('L5ges' + (par ? 1 : 0), 32, 60, function (l) { hazGestora(l, par); }); }
  function hazPrimo(l, disc, par) {
    var chandal = disc ? VER : NEGRO;
    k.persona(l, {
      an: 9, ropa: chandal, pant: chandal, zap: CREMA, pelo: CAST, parpadeo: par, brazoD: [27, 34], boca: 'sonrisa',
      extra: function (l, cab, tor) {
        l.pol([[8, cab - 5], [9, cab - 11], [15, cab - 14], [25, cab - 13], [27, cab - 9], [23, cab - 6]], NEGRO);
        l.lin(14, cab - 11, 23, cab - 11, NEGRO[2]);
        l.r(9, cab - 2, 14, 1, K); l.r(10, cab - 2, 5, 4, K); l.r(17, cab - 2, 5, 4, K); l.p(11, cab - 1, '#7aa6ff'); l.p(18, cab - 1, '#7aa6ff');
        l.r(9, tor + 3, 2, 11, disc ? CR : AM); l.r(21, tor + 3, 2, 11, disc ? CR : AM); l.r(11, 45, 1, 8, CR); l.r(21, 45, 1, 8, CR);
        if (disc) { l.pol([[11, tor + 5], [21, tor + 5], [23, tor + 24], [9, tor + 24]], CREMA); l.lin(12, tor + 5, 13, tor, CREMA[1]); l.lin(20, tor + 5, 19, tor, CREMA[1]); l.caja(12, tor + 13, 8, 5, CREMA, { r: 1 }); }
        else { l.lin(11, tor + 1, 16, tor + 9, K, 3); l.lin(16, tor + 9, 21, tor + 1, K, 3); l.lin(11, tor + 1, 16, tor + 9, AM); l.lin(16, tor + 9, 21, tor + 1, AM); l.el(16, tor + 11, 3, 3, AMA, { brillo: 1 }); }
      }
    });
  }
  function sPrimo(disc, par) { return cv('L5primo' + (disc ? 'd' : '') + (par ? 1 : 0), 32, 60, function (l) { hazPrimo(l, disc, par); }); }
  // periódico para disimular (24x17)
  function sDiario() {
    return cv('L5diario', 24, 18, function (l) {
      l.caja(1, 2, 21, 14, CREMA, { r: 1 }); l.r(12, 3, 1, 13, CREMA[0]); l.r(3, 4, 8, 2, K); l.r(14, 4, 7, 5, GRIS[2]);
      [8, 10, 12, 14].forEach(function (y) { l.r(3, y, 8, 1, GRIS[1]); if (y > 9) l.r(14, y, 7, 1, GRIS[1]); });
      l.el(1.5, 10, 2, 2.5, PIEL); l.el(22, 10, 2, 2.5, PIEL);
    });
  }
  // persona pequeña para el barrio (18x28, pies en y=27)
  function sMini(tipo, disc, par) {
    return cv('L5mini' + tipo + (disc ? 'd' : '') + (par ? 1 : 0), 18, 28, function (l) {
      var ropa = [ROJO, AZUL, AMA, TEAL, ROSA, MORA][tipo], piel = tipo % 3 === 1 ? PIEL2 : PIEL, pelo = [CAST, NEGRO, ROJO, CAST, NEGRO, AMA][tipo];
      l.caja(5, 21, 3, 5, MAR); l.caja(10, 21, 3, 5, MAR); l.caja(3, 24, 5, 3, MADE, { r: 1 }); l.caja(10, 24, 5, 3, MADE, { r: 1 });
      l.caja(4, 14, 10, 9, ropa, { r: 3 }); l.el(3.5, 19, 1.5, 2, piel); l.el(14.5, 19, 1.5, 2, piel);
      l.el(9, 9, 6, 6, piel);
      l.forma(2, 1, 16, 9, function (a, b) { var u = (a - 9) / 6.6, w = (b - 8.5) / 6.6; return u * u + w * w <= 1 && b < 7; }, pelo);
      if (tipo === 0) l.caja(9, 4, 8, 2, ROJO, { r: 1 });
      if (tipo === 2) { l.el(3, 9, 2, 3, pelo); l.el(15, 9, 2, 3, pelo); }
      if (par) { l.r(6, 9, 2, 1, K); l.r(11, 9, 2, 1, K); } else { l.r(6, 8, 2, 3, K); l.r(11, 8, 2, 3, K); l.p(6, 8, BL); l.p(11, 8, BL); }
      l.r(8, 12, 3, 1, K);
      if (disc) l.pol([[6, 16], [12, 16], [13, 23], [5, 23]], CREMA);
    });
  }

  // ---------- reparto a domicilio y detalles comunes ----------
  function sRayo(tr) {
    return cv('L5rayo' + tr, 46, 56, function (l) {
      var j = new Lz(32, 60);
      k.persona(j, {
        ropa: AMA, pant: NEGRO, zap: ROJO, piel: PIEL2, pelo: NEGRO, sentado: tr === 2, brazoD: tr ? [29, 33] : undefined,
        extra: function (l, cab, tor) {
          l.forma(6, cab - 12, 26, cab - 1, function (a, b) { var u = (a - 16) / 10, w = (b - cab) / 10.5; return u * u + w * w <= 1 && b < cab - 3; }, ROJO);
          l.pol([[17, cab - 11], [12, cab - 6], [15, cab - 6], [13, cab - 2], [20, cab - 8], [17, cab - 8]], AMA, { k: 1 });
        }
      });
      if (tr === 3) { // furgoneta
        l.caja(2, 16, 34, 30, ROJO, { r: 4 }); l.caja(28, 24, 16, 22, ROJO, { r: 4 }); l.caja(31, 27, 10, 9, VID, { r: 2 }); l.el(36, 33, 3.5, 3.5, PIEL2); l.r(32, 28, 8, 3, ROJO[2]); l.p(35, 33, K); l.p(38, 33, K);
        l.pol([[18, 22], [10, 33], [17, 33], [14, 42], [25, 29], [18, 29]], AMA);
        [11, 35].forEach(function (x) { l.el(x, 47, 6, 6, NEGRO); l.el(x, 47, 2, 2, GRIS); });
      } else if (tr === 4) { // dron
        l.lin(8, 8, 38, 8, K, 3); [8, 38].forEach(function (x) { l.lin(x, 3, x, 8, K, 2); l.el(x, 3, 7, 1.6, GRIS); });
        l.caja(15, 5, 16, 10, MORA, { r: 4 }); l.el(23, 10, 3, 3, TEAL); l.lin(19, 15, 18, 22, K); l.lin(27, 15, 28, 22, K);
        l.caja(14, 22, 18, 15, MADE, { r: 2 }); l.r(21, 23, 4, 13, AM);
      } else {
        l.caja(3, 16, 14, 18, TEAL, { r: 3 }); l.pol([[11, 19], [6, 26], [10, 26], [8, 32], [15, 23], [11, 23]], AMA, { k: 1 });
        l.pon(j, 7, tr === 0 ? -5 : tr === 1 ? -9 : -12);
        if (tr === 1) { l.lin(8, 49, 37, 49, K, 4); l.lin(9, 49, 36, 49, TEAL[2], 2); l.lin(36, 48, 33, 30, K, 3); l.lin(36, 48, 33, 30, GRIS[2]); l.lin(30, 30, 37, 30, K, 2); [8, 38].forEach(function (x) { l.el(x, 51, 4, 4, NEGRO); l.p(x, 51, BL); }); }
        if (tr === 2) { l.pol([[6, 38], [28, 39], [34, 30], [40, 34], [42, 46], [8, 48]], ROJO); l.lin(34, 31, 33, 25, K, 3); l.caja(8, 36, 16, 5, NEGRO, { r: 2 }); [11, 37].forEach(function (x) { l.el(x, 48, 6, 6, NEGRO); l.el(x, 48, 2, 2, GRIS); }); }
      }
    });
  }
  function entrega(ctx, v, t, red) {
    if (v.entrega == null) return false;
    var p = cl(v.entrega, 0, 1), tr = cl(n(v, 'transporte'), 0, 4) | 0;
    var x = -46 + p * 238, y = tr === 4 ? 162 + Math.sin(p * 12) * 4 : 168 - (!red && tr === 0 && ((p * 40) | 0) & 1 ? 2 : 0);
    if (!red && tr > 0) for (var i = 0; i < 3; i++) rect(ctx, x - 8 - i * 3, y + 30 + i * 8, 7, 1, CR);
    k.sombra(ctx, Math.round(x) + 23, 222, 34);
    img(ctx, sRayo(tr), x, y);
    k.brillar(ctx, v, 'rayo', x + 6, y + 8, 32, 40); k.brillar(ctx, v, 'transporte', x + 4, y + 30, 36, 24);
    return true;
  }
  function termometro(ctx, v, t, red, x, y) {
    var c = cl(v.calor || 0, 0, 1); if (!(c > 0)) return;
    img(ctx, cv('L5termo', 14, 30, function (l) { l.caja(3, 1, 7, 21, CREMA, { r: 3 }); l.el(6.5, 23, 5.5, 5.5, CREMA); l.el(6.5, 23, 3.5, 3.5, ROJO, { g: 0 }); }), x, y);
    var h = Math.round(c * 17);
    rect(ctx, x + 5, y + 21 - h, 3, h + 1, c > 0.7 ? CO : c > 0.4 ? '#ff9f36' : AM);
    if (c > 0.7 && (red || ((t * 2) | 0) & 1)) { rect(ctx, x - 1, y + 3, 2, 2, CO); rect(ctx, x + 12, y + 6, 2, 2, CO); rect(ctx, x + 11, y, 1, 3, CO); }
  }
  function notas(ctx, v, x, y) {
    var p = cl(v.pedidos || 0, 0, 3) | 0;
    var s = cv('L5nota', 12, 14, function (l) { l.caja(1, 2, 9, 11, CREMA); l.r(3, 6, 6, 1, GRIS[1]); l.r(3, 8, 6, 1, GRIS[1]); l.r(3, 10, 4, 1, GRIS[1]); l.el(6, 2, 2, 2, ROJO); });
    for (var i = 0; i < p; i++) img(ctx, s, x + i * 12, y + (i & 1));
  }
  function nClientes(v) { return n(v, 'clientela') + n(v, 'fijos') >= 4 ? 3 : n(v, 'clientela') + n(v, 'fijos') >= 1 ? 2 : 1; }
  function posClientes(v, pos) { return pos.slice(0, nClientes(v)).map(function (p, i) { return { x: p[0], y: p[1], tipo: i }; }); }
  function clientes(ctx, v, t, red, lista, desde, hasta) {
    for (var i = Math.min(hasta, lista.length) - 1; i >= desde; i--) {
      var c = lista[i];
      k.sombra(ctx, c.x + 16, c.y + 57, 20);
      k.cuerpo(ctx, k.spr('c' + c.tipo, { parpadeo: k.parpadea(t, 10 + i, red) }), c.x, c.y, k.resp(t, 10 + i, red));
    }
  }
  function guardia(ctx, v, t, red) {
    var g = k.guardiaPos(v); if (!g) return;
    var paso = g.anda && !red ? ((((v.guardia.p || 0) * 40) | 0) & 1) * 2 : 0;
    k.sombra(ctx, g.x + 16, g.y + 57, 26);
    img(ctx, k.spr('guardia', { paso: paso }, v.discreto), g.x, g.y - (paso ? 1 : 0));
    if (v.guardia.estado === 'aviso') k.alerta(ctx, g.x + 6, g.y - 16, t, red);
  }
  function redada(ctx, v, t, red) {
    if (v.redada == null) return;
    var p = cl(v.redada, 0, 1), caja = cv('L5caja', 20, 16, function (l) { l.caja(1, 1, 17, 13, MADE, { r: 1 }); l.caja(8, 1, 4, 13, CREMA, { g: 0 }); l.r(3, 10, 5, 1, MADE[0]); });
    for (var i = 2; i >= 0; i--) {
      var alto = 8 + i * 56, x, lleva = p >= 0.48;
      if (p < 0.45) x = alto + (1 - p / 0.45) * 200;
      else if (p > 0.55) x = alto + (p - 0.55) / 0.45 * 200;
      else x = alto;
      var anda = !red && (p < 0.45 || p > 0.55), paso = anda ? (((p * 46 + i) | 0) & 1) * 2 : 0, y = 164 - (paso ? 1 : 0);
      if (x >= W) continue;
      k.sombra(ctx, Math.round(x) + 16, 221, 26);
      img(ctx, k.spr('guardia', { paso: paso }, v.discreto), x, y);
      if (lleva) { img(ctx, caja, x + 7, y + 30); if (i === 1) img(ctx, caja, x + 8, y - 11); rect(ctx, x + 5, y + 40, 4, 4, PIEL[2]); rect(ctx, x + 23, y + 40, 4, 4, PIEL[2]); }
    }
    if (red || ((t * 4) | 0) & 1) k.alerta(ctx, 8, 158, t, red); else k.alerta(ctx, 171, 158, t, red);
  }
  function venta(ctx, v, prota, c) { // un tarrito va al cliente y vuelve una moneda
    if (v.vendiendo == null || !prota || !c) return;
    var p = cl(v.vendiendo, 0, 1), disc = !!v.discreto;
    var tarrito = cv('L5tarrito' + (disc ? 'd' : ''), 14, 16, function (l) {
      l.caja(1, 3, 11, 11, VID, { r: 3 }); l.caja(2, 7, 9, 6, disc ? ROSA : MORA, { r: 2, g: 0 }); l.caja(3, 1, 7, 3, disc ? ROJO : AZUL, { r: 1 }); l.r(3, 6, 1, 5, BL); l.p(7, 9, AM); l.p(9, 11, BL);
    });
    var a = { x: prota.x + 28, y: prota.y + 30 }, b = { x: c.x + 2, y: c.y + 30 }, q = cl(p * 1.6, 0, 1);
    img(ctx, tarrito, a.x + (b.x - a.x) * q - 6, a.y + (b.y - a.y) * q - Math.sin(q * Math.PI) * 18 - 8);
    if (p > 0.45) { var r = cl((p - 0.45) / 0.55, 0, 1); img(ctx, k.sMoneda(4), b.x + (a.x - b.x) * r - 5, b.y - 6 + (a.y - b.y) * r - Math.sin(r * Math.PI) * 26); }
  }
  function zonaGuardia(v, z) {
    var g = k.guardiaPos(v); if (!g) return;
    var x0 = cl(g.x, 0, W), x1 = cl(g.x + 32, 0, W);
    if (x1 > x0) z.push({ id: 'guardia', x: x0, y: g.y + 3, w: x1 - x0, h: 55 });
  }

  // =================== 5 · EL LABORATORIO ===================
  // posiciones de las máquinas: centro x y base y
  var MAQ = [[32, 96], [96, 96], [160, 96], [54, 160], [138, 160]];
  var PROD = ['polvo', 'chispazo', 'gominolas', 'jarabe', 'cristal'];

  function fondo5(disc) {
    return cv('L5bg' + (disc ? 'd' : ''), W, H, function (l) {
      var i, x, y;
      var par = disc ? R('b98a62 dcae7c eac590 f6dcae') : R('1d2447 2c3866 36457a 40508a');
      l.r(0, 0, W, 160, par[1]);
      for (y = 0; y < 160; y += 12) { l.r(0, y, W, 1, par[0]); for (x = (y / 12 % 2) * 8; x < W; x += 16) { l.r(x, y, 1, 12, par[0]); l.r(x + 1, y + 1, 14, 1, par[2]); } }
      // tubería del techo
      var tu = disc ? MADE : TEAL;
      l.r(0, 1, W, 5, K); l.r(0, 2, W, 3, tu[1]); l.r(0, 2, W, 1, tu[2]);
      for (x = 10; x < W; x += 44) l.caja(x, 0, 5, 7, disc ? AMA : GRIS, { r: 1 });
      // ventanas redondas
      [64, 128].forEach(function (cx) {
        l.el(cx, 20, 11, 11, disc ? MADE : GRIS);
        l.el(cx, 20, 8, 8, disc ? R('5ba8e0 8fd0f0 b8e6fa ffffff') : R('141a38 23307a 2f48b8 7aa6ff'), { g: 0 });
        if (disc) { l.el(cx - 2, 24, 7, 3.5, VER, { g: 0 }); l.el(cx + 3, 17, 2.5, 2.5, AMA, { g: 0 }); }
        else { l.p(cx - 3, 17, BL); l.p(cx + 4, 22, BL); l.p(cx + 2, 15, '#7aa6ff'); luna(l, cx + 1, 20, 4, CREMA); }
        l.r(cx, 12, 1, 17, K); l.r(cx - 8, 20, 17, 1, K);
      });
      // tubos verticales
      [2, 189].forEach(function (x) { l.r(x - 1, 6, 4, 90, K); l.r(x, 6, 2, 90, tu[1]); for (var y = 30; y < 90; y += 28) l.caja(x - 2, y, 5, 4, disc ? AMA : GRIS); });
      // altillo
      var me = disc ? MADE : GRIS;
      l.r(0, 95, W, 1, K); l.caja(-3, 96, W + 6, 6, me, { r: 1 });
      if (!disc) for (x = 0; x < W; x += 10) l.pol([[x, 97], [x + 5, 97], [x + 2, 102], [x - 3, 102]], AMA, { g: 0 });
      else for (x = 4; x < W; x += 12) l.r(x, 98, 2, 2, MADE[0]);
      l.r(0, 103, W, 3, 'rgba(29,27,46,0.35)');
      [6, 96, 184].forEach(function (x) { l.caja(x, 103, 3, 57, me); for (var y = 108; y < 156; y += 10) l.p(x + 1, y, K); });
      // suelo
      var su = disc ? R('74432b a2653a b97a48 cc8f52') : R('33304c 4a4768 57547a 6a668e');
      l.r(0, 160, W, H - 160, su[1]); l.r(0, 160, W, 2, K); l.r(0, 162, W, 2, su[0]);
      for (y = 172, i = 0; y < H; y += 8 + i * 2, i++) { l.r(0, y, W, 1, su[0]); l.r(0, y + 1, W, 1, su[2]); }
      for (x = -6; x <= 17; x++) l.lin(96 + (x - 5) * 17, 164, 96 + (x - 5) * 30, H, su[0]);
      for (i = 0; i < 70; i++) l.p(azar(i) * W | 0, 165 + azar(i + 50) * 57 | 0, su[i % 2 ? 0 : 3]);
    });
  }

  function patas(l, x0, x1, c) { l.caja(x0, 61, 5, 5, c || GRIS, { r: 1 }); l.caja(x1 - 5, 61, 5, 5, c || GRIS, { r: 1 }); }
  // cada máquina en 64x68: base en y=66, centro x=32
  var DIB = [
    function (l, tr, disc) { // molino de luna: embudo enorme
      var cu = disc ? CREMA : MORA;
      if (tr >= 3) { l.lin(14, 46, 8, 14, K, 3); l.lin(14, 46, 8, 14, GRIS[2]); estrella(l, 8, 10, 7, AMA); l.pol([[17, 48], [8, 66], [19, 64]], ROJO); }
      patas(l, 17, 47);
      l.caja(17, 40, 30, 22, cu, { r: 6, trama: 1 });
      l.el(29, 51, 8, 8, GRIS); l.el(29, 51, 5.5, 5.5, disc ? CREMA[1] : '#23307a', { g: 0 });
      if (!disc) { l.p(27, 49, BL); l.p(32, 52, AM); l.p(28, 54, '#7aa6ff'); l.p(31, 48, BL); } else { l.r(27, 50, 4, 3, CR); l.p(31, 53, CR); }
      l.pol([[13, 24], [51, 24], [39, 41], [25, 41]], disc ? MADE : GRIS, { brillo: 1 });
      l.caja(11, 20, 42, 6, AMA, { r: 2, brillo: 1 }); l.r(25, 33, 14, 1, K); l.r(20, 29, 2, 2, K); l.r(42, 29, 2, 2, K);
      if (disc) { // espigas en el embudo
        [[24, 6], [32, 3], [40, 7]].forEach(function (p) { l.lin(32, 19, p[0], p[1] + 5, AMA[0]); l.el(p[0], p[1] + 4, 2.5, 5, AMA); l.lin(p[0], p[1] + 1, p[0], p[1] + 8, AMA[0]); });
      } else luna(l, 30, 11, tr >= 3 ? 10.5 : 9);
      l.caja(39, 38, 5, 5, ROJO, { r: 2 });
      if (tr >= 2) {
        l.tubo(46, 50, 55, 50, GRIS, 3); l.lin(55, 50, 55, 54, K, 4); l.lin(55, 50, 55, 53, GRIS[2], 2);
        l.caja(49, 55, 12, 11, VID, { r: 3 }); l.el(55, 62, 4.5, 3, disc ? CREMA : R('5038c4 a18cff d0c4ff ffffff'), { g: 0 }); l.caja(50, 53, 10, 3, AZUL, { r: 1 });
      }
    },
    function (l, tr, disc) { // bobina chisporroteante: torre alta
      var co = disc ? ROSA : ROJO;
      patas(l, 15, 49);
      l.caja(15, 46, 34, 17, co, { r: 4, trama: 1 });
      l.caja(20, 50, 24, 9, NEGRO, { r: 2 }); l.pol([[34, 49], [27, 55], [31, 55], [28, 61], [38, 53], [33, 53]], AMA);
      l.caja(29, 16, 6, 30, GRIS);
      for (var y = 42; y >= 22; y -= 5) l.caja(23 + ((42 - y) / 10 | 0), y, 18 - 2 * ((42 - y) / 10 | 0), 3, NAR, { r: 1 });
      if (tr >= 2) [9, 55].forEach(function (x) { l.tubo(x < 32 ? 19 : 45, 47, x, 40, GRIS, 2); l.caja(x - 2, 30, 4, 11, GRIS); for (var y = 33; y < 40; y += 3) l.r(x - 3, y, 6, 1, NAR[2]); l.el(x, 27, 5, 5, AZUL, { brillo: 1 }); l.p(x - 2, 25, BL); });
      l.el(32, 14, 10, 10, disc ? ROSA : AZUL, { brillo: 1, trama: 1 }); l.r(27, 8, 3, 3, BL); l.p(31, 7, BL);
      if (tr >= 3) { var an = new Lz(64, 68); an.el(32, 14, 19, 6, AMA); an.el(32, 14, 14, 2.6, K, { g: 0 }); for (var j = 6; j < 22; j++) for (var i = 10; i < 54; i++) { var c = an.g(i, j); if (c && !(Math.pow((i + 0.5 - 32) / 13, 2) + Math.pow((j + 0.5 - 14) / 2.4, 2) < 1) && (j >= 15 || Math.abs(i - 32) > 10)) l.p(i, j, c); } }
      // caramelos que caen
      l.el(10, 63, 3, 2.5, AMA); l.el(55, 63.5, 3, 2.5, TEAL); l.el(53, 58, 2.5, 2.5, ROSA);
    },
    function (l, tr, disc) { // expendedora de gominolas: globo gigante
      if (tr >= 2) [[8, 46], [56, 46]].forEach(function (p, i) {
        if (i && tr < 3) return;
        l.tubo(p[0], p[1] + 6, p[0] < 32 ? 22 : 42, 52, GRIS, 2); l.el(p[0], p[1], 7, 7, VID);
        for (var j = 0; j < 9; j++) l.el(p[0] - 3 + (j % 3) * 3.2, p[1] + 3 - (j / 3 | 0) * 2.6, 1.8, 1.8, [ROJO, VER, AMA][(j + i) % 3], { g: 0 });
        l.caja(p[0] - 4, p[1] + 6, 8, 4, ROJO, { r: 1 }); l.caja(p[0] - 2, p[1] + 10, 4, 10, GRIS);
      });
      l.pol([[22, 42], [42, 42], [48, 66], [16, 66]], ROJO, { trama: 1 });
      l.el(32, 26, 19, 19, VID, { brillo: 1 });
      var cols = [ROJO, AMA, VER, AZUL, MORA, ROSA, NAR];
      for (var f = 0; f < 6; f++) for (var c = 0; c < 9; c++) {
        var x = 17 + c * 4 + (f & 1) * 2, y = 41 - f * 3.6 + Math.sin(c * 1.7) * 1.5;
        if (Math.pow(x - 32, 2) + Math.pow(y - 26, 2) < 272) l.el(x, y, 2.6, 2.4, cols[(c * 3 + f * 5) % 7], { k: 1 });
      }
      l.lin(19, 17, 24, 11, BL, 2); l.p(17, 22, BL);
      l.caja(20, 42, 24, 5, AMA, { r: 2, brillo: 1 });
      l.el(32, 53, 4.5, 4.5, GRIS, { brillo: 1 }); l.lin(29, 53, 35, 53, K, 2);
      l.caja(27, 59, 10, 6, NEGRO, { r: 2 }); l.el(30, 63, 2, 1.8, VER, { g: 0 }); l.el(34, 63, 2, 1.8, AMA, { g: 0 });
      l.caja(26, 5, 12, 5, ROJO, { r: 2 });
      if (tr >= 3) { l.lin(32, 5, 32, -1, K, 2); l.pol([[33, 0], [44, 2], [33, 5]], AMA); }
    },
    function (l, tr, disc) { // alambique de jarabe: matraz y serpentín
      var liq = disc ? ROJO : NEON;
      l.caja(5, 60, 32, 6, GRIS, { r: 2 });
      if (tr >= 3) { // torre de platos
        l.caja(50, 12, 12, 54, GRIS, { r: 2 }); [16, 27, 38].forEach(function (y, i) { l.caja(52, y, 8, 7, VID, { r: 2 }); l.r(53, y + 3, 6, 3, [liq[1], AM, '#a18cff'][i]); });
        l.el(56, 11, 5, 4, AMA, { brillo: 1 });
      }
      l.caja(16, 12, 10, 22, VID, { r: 2 }); l.r(18, 22, 6, 12, liq[1]); l.caja(14, 10, 14, 5, AMA, { r: 2 });
      l.el(21, 44, 17, 16, VID, { brillo: 1 });
      l.forma(5, 40, 37, 59, function (a, b) { return Math.pow((a - 21) / 14.5, 2) + Math.pow((b - 44) / 13.5, 2) <= 1 && b > 41 + Math.sin(a * 0.5) * 1.3; }, liq, { trama: 1 });
      l.lin(8, 38, 11, 33, BL, 2); l.p(8, 43, BL);
      l.r(13, 48, 2, 3, K); l.r(25, 48, 2, 3, K); l.lin(17, 53, 19, 55, K); l.lin(19, 55, 23, 53, K); // carita
      // serpentín
      l.tubo(25, 14, 38, 14, TEAL, 2); l.tubo(38, 14, 43, 20, TEAL, 2);
      for (var y = 22; y <= 38; y += 6) { l.tubo(37, y + 3, 48, y, TEAL, 2); l.tubo(48, y + 3, 37, y + 3, TEAL, 2); }
      l.tubo(43, 43, 43, 49, TEAL, 2);
      l.caja(40, 50, 7, 5, VID); l.caja(37, 53, 13, 13, VID, { r: 4 }); l.r(39, 58, 9, 6, liq[1]); l.r(39, 58, 9, 1, liq[2]);
      if (tr >= 2) { l.pol([[55, 46], [59, 46], [59, 51], [64, 65], [50, 65], [55, 51]], VID); l.pol([[53, 58], [61, 58], [62, 64], [52, 64]], disc ? AMA : R('a84a6e ff5ac8 ff9db0 ffd0d8'), { g: 0 }); l.caja(53, 44, 8, 3, MADE); }
    },
    function (l, tr, disc) { // incubadora de cristal: campana y cuerno
      var x, i;
      if (tr >= 2) for (i = 0; i < 4; i++) { // arco iris detrás
        var r0 = 30 - i * 2.4;
        l.forma(1, 6, 63, 42, function (a, b) { var d = Math.hypot(a - 32, b - 41); return d <= r0 && d > r0 - 2.4 && b < 41; }, [IRIS[0], IRIS[2], IRIS[3], IRIS[4]][i], { g: 0 });
      }
      patas(l, 14, 50, AMA);
      l.caja(12, 48, 40, 15, disc ? TEAL : MORA, { r: 4, trama: 1 });
      engranaje(l, 21, 55, 5, AMA, 0.3); engranaje(l, 43, 55, 5, AMA, 0); l.caja(28, 52, 8, 7, NEGRO, { r: 2 }); l.r(30, 54, 4, 3, CO);
      l.forma(16, 21, 48, 48, function (a, b) { return b <= 48 && (b >= 36 ? Math.abs(a - 32) <= 15 : Math.hypot(a - 32, b - 36) <= 15); }, VID);
      // gema arcoíris
      var g = [[32, 25], [42, 35], [38, 46], [26, 46], [22, 35]];
      var cg = disc ? [R('a84a6e d9708c ff9db0 ffd0d8'), ROSA, ROSA, ROSA, ROSA] : [ROSA, AZUL, TEAL, AMA, MORA];
      for (i = 0; i < 5; i++) l.pol([g[i], g[(i + 1) % 5], [32, 36]], cg[i], { k: 1 });
      l.lin(27, 33, 31, 29, BL, 2); l.p(36, 39, BL);
      l.caja(14, 45, 36, 4, AMA, { r: 1, brillo: 1 }); l.lin(20, 31, 20, 42, BL);
      // cuerno
      l.pol([[27, 22], [32, 8], [37, 22]], CREMA, { k: 1 }); for (i = 12; i < 22; i += 4) l.lin(30 - (i - 8) / 6 | 0, i + 2, 34 + (i - 8) / 6 | 0, i, ROSA[2]);
      l.caja(25, 20, 14, 4, AMA, { r: 1 });
      if (tr >= 3) [[7, 52], [57, 52]].forEach(function (p, j) {
        l.pol([[p[0], p[1] - 20], [p[0] + 6, p[1] - 9], [p[0] + 3, p[1] + 3], [p[0] - 3, p[1] + 3], [p[0] - 6, p[1] - 9]], j ? TEAL : ROSA, { brillo: 1 });
        l.lin(p[0], p[1] - 17, p[0], p[1] + 1, BL); l.caja(p[0] - 6, p[1] + 3, 12, 11, AMA, { r: 2 });
      });
    }
  ];
  function sMaq(i, tr, disc) { return cv('L5mq' + i + tr + (disc ? 'd' : ''), 64, 68, function (l) { DIB[i](l, tr, disc); }); }
  // lona: cada silueta deja adivinar su máquina
  var LONAS = [
    [[4, 66], [13, 44], [9, 22], [30, 8], [52, 21], [50, 42], [61, 66]],
    [[6, 66], [17, 44], [22, 12], [32, 4], [42, 12], [47, 44], [58, 66]],
    [[5, 66], [15, 42], [13, 18], [32, 5], [51, 18], [49, 42], [59, 66]],
    [[2, 66], [5, 36], [16, 30], [21, 11], [30, 28], [45, 16], [52, 45], [62, 66]],
    [[3, 66], [12, 46], [17, 27], [29, 21], [32, 9], [36, 21], [47, 28], [52, 46], [61, 66]]
  ];
  function sLona(i, limpia, dueno) {
    return cv('L5lona' + i + (limpia ? 1 : 0) + (dueno ? 1 : 0), 64, 68, function (l) {
      var c = limpia ? R('136a6b 1a8e86 2aa892 7ee0c8') : R('33304c 4a4768 66628a 8e8ca8'), p = LONAS[i];
      l.pol(p, c, { k: 3, trama: 1 });
      for (var j = 2; j < p.length - 2; j += 1) l.lin(p[j][0], p[j][1] + 5, p[j][0] + (p[j][0] < 32 ? -3 : 3), 61, c[0]);
      l.lin(32, p[(p.length / 2) | 0][1] + 6, 29, 36, c[0]);
      for (var x = 8; x < 58; x += 3) l.r(x, 50 + (Math.sin((x - 8) / 50 * Math.PI) * 4 | 0), 2, 2, AMA[1]);
      for (var f = 6; f < 60; f += 6) l.r(f, 64, 3, 2, c[0]);
      if (!dueno && !limpia) { // candado
        l.el(32, 33, 5, 5, GRIS); l.el(32, 33, 2.4, 2.4, c[1], { g: 0 }); l.caja(25, 35, 14, 11, AMA, { r: 2, brillo: 1 }); l.r(31, 38, 2, 5, K);
      }
    });
  }
  function sCartelLimpieza() {
    return cv('L5limp', 52, 38, function (l) {
      l.lin(10, 8, 26, 1, K); l.lin(42, 8, 26, 1, K); l.el(26, 2, 2, 2, AMA);
      l.caja(2, 8, 47, 28, AMA, { r: 3, brillo: 1 }); l.caja(5, 11, 41, 22, CREMA, { r: 2 });
      l.lin(10, 13, 21, 25, K, 3); l.lin(10, 13, 21, 25, MADE[2]); l.pol([[18, 23], [24, 21], [27, 30], [16, 31]], NAR); l.lin(20, 25, 19, 30, NAR[0]); l.lin(23, 24, 23, 30, NAR[0]);
      l.pol([[31, 20], [42, 20], [40, 31], [33, 31]], AZUL); l.lin(32, 19, 36, 15, K); l.lin(36, 15, 41, 19, K);
      [[31, 16, 2.5], [40, 14, 2], [27, 15, 1.5]].forEach(function (p) { l.el(p[0], p[1], p[2], p[2], VID); });
    });
  }
  function animaMaq(ctx, v, t, red, i, tr, x, y) {
    var disc = v.discreto, fr = red ? 0 : (((t + i * 1.7) % 5) < 2.2 ? (t * 6 | 0) % 3 : 0), j;
    if (i === 0) {
      img(ctx, sEng(7, fr, 'g'), x + 4, y + 39); if (tr >= 3) img(ctx, sEng(5, 2 - fr, 'o'), x + 41, y + 27);
      burbujas(ctx, t, red, x + 46, y + 20, 14, disc ? CR : '#d0c4ff', 3, 2);
      if (tr >= 2 && !red && (t % 1.6) < 0.6) rect(ctx, x + 55, y + 51 + (t % 1.6) * 16, 1, 2, disc ? CR : '#d0c4ff');
    } else if (i === 1) {
      if (red || ((t + 0.4) % 2.3) < 0.5) {
        var s = red ? 0 : (t * 14 | 0) & 1;
        ctx.fillStyle = '#ffe58a';
        [[-1, 0], [1, 0]].forEach(function (d) { for (j = 0; j < 8; j++) ctx.fillRect(x + 32 + d[0] * (11 + j), y + 14 + ((j + s) % 4 < 2 ? j % 2 * 2 : -(j % 2) * 3), 2, 1); });
        k.destello(ctx, x + 32, y + 3, t);
      }
      if (!red) { var f = (t * 0.7) % 1; rect(ctx, x + 14 - f * 9, y + 46 - Math.sin(f * 3.1) * 14, 3, 3, AM); rect(ctx, x + 48 + f * 9, y + 46 - Math.sin(f * 3.1) * 11, 3, 3, '#ff9db0'); }
    } else if (i === 2) {
      img(ctx, sEng(5, fr, 'o'), x + 41, y + 47);
      if (!red && ((t + 2) % 3) < 0.7) { var g = ((t + 2) % 3) / 0.7; rect(ctx, x + 30, y + 57 + g * 7, 4, 4, K); rect(ctx, x + 31, y + 58 + g * 7, 2, 2, ['#ff5a4e', '#55a84a', '#ffc83d'][(t / 3 | 0) % 3]); }
    } else if (i === 3) {
      burbujas(ctx, t, red, x + 21, y + 56, 14, disc ? '#ff9a7c' : '#e6ffb0', 11, 3 + tr);
      burbujas(ctx, t, red, x + 21, y + 8, 7, disc ? '#ff9db0' : '#8cff6a', 21, 2);
      if (!red && (t % 1.3) < 0.5) rect(ctx, x + 43, y + 48 + (t % 1.3) * 16, 2, 3, disc ? CO : '#3ddc5a');
      ctx.fillStyle = CO; ctx.fillRect(x + 1, y + 61, 3, 2);
    } else {
      var p = red ? 0 : t * 0.5;
      for (j = 0; j < 2 + tr; j++) {
        var an = p + j * 6.28 / (2 + tr), px = x + 32 + Math.cos(an) * 24, py = y + 28 + Math.sin(an) * 9;
        rect(ctx, px - 1, py, 3, 1, IRIS[j % 6]); rect(ctx, px, py - 1, 1, 3, IRIS[j % 6]);
      }
      if (!red && (t % 3.1) < 0.35) k.destello(ctx, x + 38, y + 26, t);
    }
  }
  function sCarro(lleno, mask, disc) { // carretilla de género: enseña el almacén
    return cv('L5carro' + lleno + '_' + mask + (disc ? 'd' : ''), 40, 36, function (l) {
      var tipos = []; for (var i = 0; i < 5; i++) if (mask & (1 << i)) tipos.push(i);
      if (!tipos.length) tipos = [0];
      for (var j = 0; j < lleno; j++) {
        var f = j < 4 ? 0 : j < 7 ? 1 : 2, c = j - [0, 4, 7][f];
        var x = 4 + f * 4 + c * 8, y = 18 - f * 8, pr = tipos[j % tipos.length];
        l.caja(x, y, 7, 9, VID, { r: 2 }); l.r(x + 1, y + 3, 6, 5, disc ? ['#fff4dc', '#ff9db0', '#55a84a', '#cc3f45', '#7aa6ff'][pr] : ['#a18cff', '#ffc83d', '#ff9f36', '#3ddc5a', '#ff9db0'][pr]);
        l.r(x + 2, y + 4, 1, 3, BL); l.caja(x + 1, y - 1, 5, 2, [MORA, ROJO, NAR, VER, AZUL][pr]);
      }
      l.caja(1, 25, 37, 6, MADE, { r: 1 }); l.lin(37, 25, 39, 14, K, 2);
      [8, 30].forEach(function (x) { l.el(x, 32, 3.5, 3.5, NEGRO); l.p(x, 32, BL); });
    });
  }
  function sCartelLabia() { return cv('L5labia', 17, 18, function (l) { l.caja(1, 1, 14, 15, CREMA, { r: 2 }); k.hacerMoneda(l, 8, 7, 4.5); l.lin(4, 13, 11, 13, CO, 2); l.lin(9, 11, 12, 13, CO); }); }
  function cajas(ctx, v, x, y) { // armario: cajas apiladas (una por cada dos niveles)
    var a = Math.ceil(cl(n(v, 'armario'), 0, 6) / 2); if (!a) return;
    var s = cv('L5cj', 14, 11, function (l) { l.caja(1, 1, 11, 8, MADE); l.r(6, 2, 2, 7, CREMA[0]); l.r(2, 3, 3, 1, MADE[0]); });
    for (var i = 0; i < a; i++) img(ctx, s, x + (i & 1) * 2, y - i * 7);
    k.brillar(ctx, v, 'armario', x, y - (a - 1) * 7, 15, a * 7 + 4);
  }
  function disp5(v) {
    var d = { clientes: posClientes(v, [[110, 160], [128, 150], [142, 162]]), prota: v.escondido ? null : { x: 25, y: 158 } };
    return d;
  }
  function escena5(ctx, v, t, red) {
    var disc = !!v.discreto, d = disp5(v), i, mask = 0, guard = v.guardia;
    ctx.drawImage(fondo5(disc), 0, 0);
    // ventanuco superior: pedidos, calor y silbido
    notas(ctx, v, 6, 9);
    termometro(ctx, v, t, red, 174, 8);
    var luzT = !red && ((t % 3) < 1.5);
    rect(ctx, 93, 7, 6, 4, K); rect(ctx, 94, 8, 4, 2, v.escondido ? '#4a4768' : luzT ? '#ffe58a' : AM);
    if (n(v, 'silbido') > 0) { img(ctx, k.ICO_PAJARO(k.parpadea(t, 7, red) ? 0 : 1), 41, 17); k.brillar(ctx, v, 'silbido', 41, 17, 14, 12); }
    for (i = 0; i < 5; i++) {
      var nv = n(v, 'm_' + PROD[i]), tr = tramo(nv), x = MAQ[i][0] - 32, y = MAQ[i][1] - 66;
      if (nv > 0) mask |= 1 << i;
      if (v.escondido) img(ctx, sLona(i, true, nv > 0), x, y);
      else if (!tr) img(ctx, sLona(i, false, false), x, y);
      else {
        img(ctx, sMaq(i, tr, disc), x, y);
        animaMaq(ctx, v, t, red, i, tr, x, y);
        k.brillar(ctx, v, 'm_' + PROD[i], x + 8, y + 10, 48, 52);
      }
    }
    // tiras laterales
    if (n(v, 'labia') > 0) { img(ctx, sCartelLabia(), 7, 110); k.brillar(ctx, v, 'labia', 7, 110, 16, 16); }
    cajas(ctx, v, 3, 148);
    var gx = 58, gy = 160;
    if (n(v, 'nico') > 0) {
      k.sombra(ctx, 62, 205, 20);
      k.cuerpo(ctx, k.spr('nico', { parpadeo: k.parpadea(t, 3, red), silbato: n(v, 'silbido') > 0 && !!guard }), 46, 148, k.resp(t, 3, red));
      k.brillar(ctx, v, 'nico', 50, 150, 24, 54);
    }
    if (n(v, 'gestora') > 0) {
      k.sombra(ctx, gx + 16, gy + 57, 22);
      k.cuerpo(ctx, sGestora(k.parpadea(t, 8, red)), gx, gy, k.resp(t, 8, red));
      if (!red && (t % 2.4) < 0.5) { rect(ctx, gx + 28, gy + 24 - (t % 2.4) * 14, 3, 1, CR); rect(ctx, gx + 29, gy + 23 - (t % 2.4) * 14, 1, 3, CR); }
      k.brillar(ctx, v, 'gestora', gx + 3, gy + 6, 26, 50);
    }
    // carretilla
    var lleno = Math.round(cl(v.almacen || 0, 0, 1) * 9);
    k.sombra(ctx, 103, 221, 34); img(ctx, sCarro(lleno, mask, disc), 82, 186);
    k.brillar(ctx, v, 'armario', 83, 196, 36, 24);
    if (v.escondido) { // cartel de limpieza y ojos bajo la lona
      img(ctx, sCartelLimpieza(), 70, 106);
      var cer = k.parpadea(t, 2, red);
      img(ctx, cv('L5oj' + (cer ? 1 : 0), 24, 12, function (l) { k.ojos(l, 12, 3, cer); }), 42, 140);
    }
    if (d.prota) {
      k.sombra(ctx, d.prota.x + 16, d.prota.y + 57, 22);
      k.cuerpo(ctx, sProta(v, { par: v.vendiendo == null && k.parpadea(t, 1, red), vende: v.vendiendo != null }), d.prota.x, d.prota.y, v.vendiendo != null ? 0 : k.resp(t, 1, red));
    }
    var mo = n(v, 'mochila');
    if (mo > 0) { img(ctx, A.sprite('mochila', { discreto: disc }), 42, 199); k.brillar(ctx, v, 'mochila', 44, 200, 20, 20); }
    clientes(ctx, v, t, red, d.clientes, 0, 3);
    venta(ctx, v, d.prota, d.clientes[0]);
    if (d.prota) { k.brillar(ctx, v, 'manos', 31, 208, 20, 8); k.brillar(ctx, v, 'disfraz', 31, 167, 20, 16); }
    if (d.clientes.length > 1) { k.brillar(ctx, v, 'clientela', 132, 156, 24, 50); }
    if (v.escondido) rect(ctx, 0, 0, W, H, 'rgba(29,27,70,0.34)');
    entrega(ctx, v, t, red);
    redada(ctx, v, t, red);
    guardia(ctx, v, t, red);
  }
  function zonas5(v) {
    var z = [], i, d = disp5(v);
    if (!v.escondido) for (i = 0; i < 5; i++) z.push({ id: 'maquina', i: i, x: MAQ[i][0] - 30, y: MAQ[i][1] - 62, w: 60, h: 62 });
    var c = d.clientes[0]; z.push({ id: 'cliente', x: c.x + 3, y: c.y + 4, w: 26, h: 55 });
    zonaGuardia(v, z);
    return z;
  }
  function puntos5(v) {
    var c = disp5(v).clientes[0];
    return {
      venta: { x: c.x + 8, y: c.y + 30 }, almacen: { x: 101, y: 194 }, macetas: [], prota: { x: 41, y: 176 },
      maquinas: MAQ.map(function (m) { return { x: m[0], y: m[1] - 40 }; }), zonas: [], territorios: []
    };
  }
  k.LUGARES[5] = { escena: escena5, zonas: zonas5, puntos: puntos5 };

  // =================== 6 · EL BARRIO ===================
  var ZON = ['z_plaza', 'z_mercado', 'z_estacion', 'z_puerto'];
  var POSZ = [[1, 24], [98, 24], [1, 94], [98, 94]]; // parcelas de 93x66

  function arbolito(l, x, y) { l.caja(x - 2, y - 10, 4, 10, MADE); l.el(x, y - 16, 8, 8, VER, { trama: 1 }); l.el(x - 3, y - 19, 4, 3.5, OLI, { g: 0 }); }
  var SUELOS = [
    function (l) { // plaza: baldosas y fuente
      var x, y; l.r(0, 0, 93, 66, '#d9b98c');
      l.r(0, 0, 93, 22, '#c9a97c'); for (x = 0; x < 93; x += 14) { l.caja(x, 3 + (x % 28 ? 0 : 3), 13, 20, x % 28 ? R('8f3f2a c2603a e08250 f5a674') : CREMA, { r: 1 }); l.r(x + 3, 9, 3, 4, MAR[2]); l.r(x + 8, 9, 3, 4, AM); }
      for (y = 24; y < 66; y += 7) for (x = -(y % 14 ? 6 : 0); x < 93; x += 12) { l.r(x, y, 11, 1, '#b8946a'); l.r(x, y, 1, 7, '#b8946a'); }
      arbolito(l, 9, 42); arbolito(l, 84, 36);
      l.el(45, 52, 27, 9, GRIS); l.el(45, 50, 23, 6, R('2f48b8 2f6bff 7aa6ff e0f4f4'), { g: 0 });
      l.caja(42, 32, 6, 18, GRIS); l.el(45, 34, 13, 4, GRIS); l.el(45, 33, 10, 2, R('2f6bff 7aa6ff b8dce2 ffffff'), { g: 0 });
      l.caja(43, 22, 4, 11, GRIS); l.el(45, 21, 4, 3, AMA, { brillo: 1 });
    },
    function (l) { // mercado: toldos a rayas y género
      var x, y; l.r(0, 0, 93, 66, '#a2653a');
      for (y = 0; y < 66; y += 6) l.r(0, y, 93, 1, '#74432b');
      l.r(0, 0, 93, 20, '#5f9488'); for (x = 4; x < 93; x += 18) { l.caja(x, 3, 12, 14, CREMA, { r: 3 }); l.r(x + 5, 4, 1, 13, K); l.r(x + 1, 10, 11, 1, K); }
      [[2, 18, ROJO], [49, 12, TEAL]].forEach(function (p, i) {
        var px = p[0], py = p[1];
        l.caja(px + 2, py + 10, 3, 28, MADE); l.caja(px + 37, py + 10, 3, 28, MADE);
        for (var s = 0; s < 6; s++) { var c = s & 1 ? CREMA : p[2]; l.pol([[px + 5 + s * 5.4, py], [px + 10.4 + s * 5.4, py], [px + s * 7 + 7, py + 12], [px + s * 7, py + 12]], c, { k: 1 }); l.el(px + 3.5 + s * 7, py + 13, 3.5, 3, c, { k: 1 }); }
        l.caja(px + 1, py + 30, 40, 12, MADE, { r: 1 }); l.r(px + 3, py + 36, 36, 1, MADE[0]);
        for (var f = 0; f < 8; f++) l.el(px + 6 + f * 4.6, py + 29 - (f & 1), 3, 3, [[NAR, ROJO, VER], [AMA, OLI, MORA]][i][f / 3 | 0], { k: 1 });
      });
      l.caja(40, 52, 13, 11, MADE); l.r(41, 57, 11, 1, MADE[0]); l.el(44, 52, 3, 3, VER); l.el(50, 52, 3, 3, VER);
    },
    function (l) { // estación: edificio con reloj, andén y vía
      var x; l.r(0, 0, 93, 66, '#707092');
      l.r(0, 0, 93, 26, '#5d70ad');
      l.caja(22, 8, 50, 24, R('8f3f2a c2603a e08250 f5a674')); l.pol([[18, 10], [47, -1], [76, 10]], MAR);
      l.el(47, 13, 6.5, 6.5, CREMA); l.lin(47, 13, 47, 9, K); l.lin(47, 13, 50, 13, K);
      [26, 36, 54, 64].forEach(function (x) { l.caja(x, 20, 6, 10, AMA, { r: 2 }); });
      l.r(0, 33, 93, 12, '#9c9cb8'); l.r(0, 33, 93, 1, K); for (x = 0; x < 93; x += 8) l.r(x, 43, 5, 2, AM);
      l.r(0, 45, 93, 21, '#4a3a42'); for (x = 1; x < 93; x += 7) l.caja(x, 48, 3, 16, MADE); l.r(0, 50, 93, 2, K); l.r(0, 50, 93, 1, '#d0d0e2'); l.r(0, 61, 93, 2, K); l.r(0, 61, 93, 1, '#d0d0e2');
      [8, 84].forEach(function (x) { l.caja(x, 14, 2, 22, NEGRO); l.el(x + 1, 13, 3.5, 3.5, AMA, { brillo: 1 }); });
    },
    function (l) { // puerto: agua, muelle, grúa y barco
      var x, y; l.r(0, 0, 93, 66, '#2f6bff');
      l.r(0, 0, 93, 18, '#7aa6ff'); l.r(0, 18, 93, 1, '#2f48b8');
      for (y = 23; y < 46; y += 5) for (x = (y % 10) * 2; x < 93; x += 17) l.r(x, y, 7, 1, '#7aa6ff');
      l.caja(68, 8, 6, 40, AMA); for (y = 12; y < 46; y += 6) l.lin(69, y, 72, y + 4, AMA[0]);
      l.caja(28, 5, 58, 5, AMA, { r: 1 }); l.lin(71, 0, 48, 5, K); l.lin(71, 0, 85, 5, K); l.caja(64, 10, 13, 9, CREMA, { r: 2 }); l.r(66, 12, 5, 4, MAR[1]); l.caja(80, 10, 8, 7, GRIS);
      l.pol([[3, 33], [46, 33], [40, 46], [10, 46]], ROJO); l.r(8, 37, 34, 2, CR); l.caja(10, 24, 17, 10, CREMA); l.r(13, 27, 3, 3, MAR[1]); l.r(20, 27, 3, 3, MAR[1]); l.caja(14, 17, 6, 8, TEAL);
      l.r(0, 48, 93, 18, '#a2653a'); l.r(0, 48, 93, 2, K); for (x = 6; x < 93; x += 11) l.r(x, 50, 1, 16, '#74432b');
      [4, 56, 86].forEach(function (x) { l.caja(x, 44, 4, 8, NEGRO, { r: 1 }); });
      l.caja(74, 50, 17, 13, TEAL); l.r(78, 52, 1, 9, TEAL[0]); l.r(83, 52, 1, 9, TEAL[0]); l.r(87, 52, 1, 9, TEAL[0]);
    }
  ];
  function sParcela(i, on) {
    return cv('L5par' + i + (on ? 1 : 0), 93, 66, function (l) {
      var b = new Lz(93, 66); SUELOS[i](b); if (!on) gris(b);
      l.pon(b, 0, 0);
      // marco redondeado
      for (var j = 0; j < 66; j++) for (var x = 0; x < 93; x++) {
        var dx = Math.min(x, 92 - x), dy = Math.min(j, 65 - j);
        if (dx + dy < 3) l.d[j * 93 + x] = undefined; else if (dx === 0 || dy === 0 || dx + dy === 3) l.p(x, j, K);
      }
    });
  }
  function sVagon() {
    return cv('L5tren', 46, 20, function (l) {
      l.caja(1, 2, 42, 14, ROJO, { r: 4 }); l.r(3, 12, 38, 2, CR);
      [5, 15, 25].forEach(function (x) { l.caja(x, 4, 7, 6, VID, { r: 1 }); }); l.caja(35, 4, 7, 8, VID, { r: 3 });
      [8, 17, 28, 37].forEach(function (x) { l.el(x, 17, 2.8, 2.8, NEGRO); l.p(x, 17, GRIS[3]); });
    });
  }
  function sContenedor() { return cv('L5cont', 18, 12, function (l) { l.caja(1, 1, 15, 9, NAR); for (var x = 4; x < 15; x += 4) l.r(x, 3, 1, 6, NAR[0]); }); }
  function sPuesto(disc) { // mesita del vendedor
    return cv('L5puesto' + (disc ? 'd' : ''), 18, 14, function (l) {
      l.caja(2, 7, 3, 6, MADE); l.caja(12, 7, 3, 6, MADE); l.caja(1, 4, 15, 4, MADE, { r: 1 });
      if (disc) { l.el(5, 3, 2.5, 2.5, ROJO); l.el(9, 3, 2.5, 2.5, AMA); l.el(13, 3, 2.5, 2.5, VER); }
      else { l.caja(3, 0, 4, 5, VID, { r: 1 }); l.r(4, 2, 3, 2, '#a18cff'); l.caja(8, 1, 4, 4, VID, { r: 1 }); l.r(9, 3, 3, 1, '#3ddc5a'); l.el(14, 3, 2, 2, ROSA); }
    });
  }
  function sGuirnalda() {
    return cv('L5guir', 80, 9, function (l) {
      for (var x = 1; x < 78; x += 1) l.p(x, 1 + (Math.sin(x / 78 * Math.PI) * 2 | 0), K);
      for (var i = 0; i < 9; i++) { var px = 4 + i * 8.4, py = 2 + (Math.sin(px / 78 * Math.PI) * 2 | 0); l.pol([[px, py], [px + 5, py], [px + 2.5, py + 5]], [ROJO, AMA, TEAL][i % 3], { k: 1 }); }
    });
  }
  function sPeri(tipo) { return cv('L5peri', 14, 11, function (l) { l.caja(1, 1, 11, 8, CREMA); l.r(7, 2, 1, 7, CREMA[0]); l.r(2, 3, 4, 1, K); l.r(2, 5, 4, 1, GRIS[1]); l.r(2, 7, 4, 1, GRIS[1]); l.r(8, 3, 3, 3, GRIS[2]); l.r(0, 5, 2, 3, PIEL[2]); l.r(12, 5, 2, 3, PIEL[2]); }); }
  // puestos de vendedor de cada zona (x,y relativos a la parcela)
  var VEND = [[[8, 36], [66, 36], [24, 28]], [[14, 34], [66, 30], [40, 24]], [[12, 18], [66, 18], [40, 20]], [[50, 36], [22, 36], [4, 36]]];
  function zona6(ctx, v, t, red, i) {
    var px = POSZ[i][0], py = POSZ[i][1], nv = n(v, ZON[i]), disc = v.discreto, j;
    img(ctx, sParcela(i, nv > 0), px, py);
    if (i === 2) { // tren que pasa de vez en cuando
      var f = red ? 0.5 : ((t + 3) % 11) / 11, tx = nv > 0 ? (f < 0.35 ? -90 + f / 0.35 * 112 : f < 0.7 ? 22 : 22 + (f - 0.7) / 0.3 * 100) : 24;
      ctx.save(); ctx.beginPath(); ctx.rect(px + 1, py + 1, 91, 64); ctx.clip();
      if (nv > 0) { img(ctx, sVagon(), px + tx, py + 44); img(ctx, sVagon(), px + tx - 43, py + 44); }
      ctx.restore();
    }
    if (i === 3) { // contenedor colgando de la grúa
      var bal = red || !nv ? 0 : Math.round(Math.sin(t * 0.7) * 3), baja = red || !nv ? 0 : Math.round((Math.sin(t * 0.4) + 1) * 5);
      rect(ctx, px + 40 + (bal >> 1), py + 10, 1, 9 + baja, K); img(ctx, sContenedor(), px + 32 + bal, py + 18 + baja);
    }
    if (nv <= 0) {
      img(ctx, A.sprite('candado'), px + 34, py + 22);
      return;
    }
    if (!red) {
      if (i === 0) for (j = 0; j < 6; j++) { var g = (t * 0.9 + j / 6) % 1, lado = j & 1 ? 1 : -1; rect(ctx, px + 45 + lado * (3 + g * 9), py + 23 - Math.sin(g * 3.14) * 6 + g * 12, 1, 2, '#b8dce2'); }
      if (i === 3) for (j = 0; j < 4; j++) if (((t * 0.8 + j * 0.3) % 2) < 0.5) rect(ctx, px + 8 + j * 14, py + 45 + (j & 1), 3, 1, BL);
    }
    var cuantos = nv >= 10 ? 3 : nv >= 5 ? 2 : 1;
    for (j = cuantos - 1; j >= 0; j--) {
      var p = VEND[i][j], tipo = (i + j * 2) % 6, x = px + p[0], y = py + p[1], sal = !red && !v.escondido && ((t + i * 1.3 + j) % 4.2) < 0.3 ? 1 : 0;
      k.sombra(ctx, x + 9, y + 27, 14);
      img(ctx, sMini(tipo, disc, k.parpadea(t, 20 + i * 3 + j, red)), x, y - sal);
      if (v.escondido) img(ctx, sPeri(), x + 2, y + 7);
      else if (j === 0) img(ctx, sPuesto(disc), x, y + 15);
    }
    if (nv >= 5) img(ctx, sGuirnalda(), px + 6, py + 2);
    if (nv >= 25) { img(ctx, k.sMoneda(5), px + 76, py + 10); if (!red && (t % 2) < 0.4) k.destello(ctx, px + 79, py + 13, t); }
    k.brillar(ctx, v, ZON[i], px + 6, py + 8, 80, 52);
  }
  function fondo6(disc) {
    return cv('L5bg6' + (disc ? 'd' : ''), W, H, function (l) {
      var x, y, i;
      k.degradado(l, 0, 24, disc ? ['#5ba8e0', '#8fd0f0', '#b8e6fa'] : ['#40508a', '#a86ca8', '#ffa878']);
      for (x = 0, i = 0; x < W; i++) { // tejados lejanos
        var an = 11 + (azar(i + 4) * 12 | 0), al = 6 + (azar(i + 30) * 12 | 0);
        l.r(x, 24 - al, an, al, disc ? '#5f9488' : '#5a4680');
        for (y = 26 - al; y < 22; y += 4) for (var j = x + 2; j < x + an - 2; j += 4) if (azar(j * 7 + y) < 0.4) l.r(j, y, 2, 2, AM);
        x += an;
      }
      l.r(0, 24, W, 142, '#4a4768');
      for (y = 26; y < 164; y += 9) l.r(95, y, 2, 5, AM);
      for (x = 2; x < W; x += 12) l.r(x, 91, 7, 2, CR);
      // acera delantera
      l.r(0, 164, W, 24, disc ? '#dcae7c' : '#9c9cb8'); l.r(0, 164, W, 1, K); l.r(0, 165, W, 2, CR);
      for (x = 8; x < W; x += 24) l.r(x, 167, 1, 21, disc ? '#b97a48' : '#707092'); l.r(0, 177, W, 1, disc ? '#b97a48' : '#707092');
      l.r(0, 188, W, 36, disc ? '#e6cda0' : '#707092'); l.r(0, 188, W, 2, disc ? '#c9a97c' : '#4a4768');
      for (x = -4; x < W; x += 24) { l.r(x + 14, 190, 1, 34, disc ? '#c9a97c' : '#5a5880'); }
      l.r(0, 206, W, 1, disc ? '#c9a97c' : '#5a5880');
      for (i = 0; i < 90; i++) l.p(azar(i) * W | 0, 168 + azar(i + 70) * 54 | 0, i % 2 ? CR : '#4a4768');
    });
  }
  function disp6(v) {
    return { clientes: posClientes(v, [[110, 162], [128, 154], [142, 163]]), prota: { x: 23, y: 162 } };
  }
  function escena6(ctx, v, t, red) {
    var disc = !!v.discreto, d = disp6(v), i, guard = v.guardia;
    ctx.drawImage(fondo6(disc), 0, 0);
    for (i = 0; i < 4; i++) zona6(ctx, v, t, red, i);
    notas(ctx, v, 4, 4);
    if (n(v, 'silbido') > 0) { img(ctx, k.ICO_PAJARO(k.parpadea(t, 7, red) ? 0 : 1), 76, 12); k.brillar(ctx, v, 'silbido', 76, 12, 14, 12); }
    termometro(ctx, v, t, red, 174, 1);
    if (n(v, 'nico') > 0) {
      k.sombra(ctx, 90, 213, 18);
      k.cuerpo(ctx, k.spr('nico', { parpadeo: k.parpadea(t, 3, red), silbato: n(v, 'silbido') > 0 && !!guard }), 74, 156, k.resp(t, 3, red));
      k.brillar(ctx, v, 'nico', 78, 158, 24, 54);
    }
    var px = 50, py = 160;
    if (n(v, 'primo') > 0) {
      k.sombra(ctx, px + 16, py + 57, 24);
      k.cuerpo(ctx, sPrimo(disc, k.parpadea(t, 6, red)), px, py, k.resp(t, 6, red));
      if (!disc && !red && (t % 2.8) < 0.3) k.destello(ctx, px + 17, py + 37, t);
      if (v.escondido) img(ctx, sDiario(), px + 4, py + 14);
      k.brillar(ctx, v, 'primo', px + 4, py + 4, 24, 52);
    }
    if (n(v, 'labia') > 0) { img(ctx, sCartelLabia(), 48, 3); k.brillar(ctx, v, 'labia', 48, 3, 16, 16); }
    cajas(ctx, v, 100, 211);
    var pr = d.prota;
    k.sombra(ctx, pr.x + 16, pr.y + 57, 22);
    k.cuerpo(ctx, sProta(v, { par: v.vendiendo == null && k.parpadea(t, 1, red), vende: v.vendiendo != null }), pr.x, pr.y, v.vendiendo != null ? 0 : k.resp(t, 1, red));
    if (v.escondido) img(ctx, sDiario(), pr.x + 4, pr.y + 14);
    var lleno = cl(v.almacen || 0, 0, 1);
    img(ctx, k.sprMochila(n(v, 'mochila'), lleno, disc), 24, 184);
    k.brillar(ctx, v, 'mochila', 34, 206, 20, 16);
    clientes(ctx, v, t, red, d.clientes, 0, 3);
    if (v.escondido) for (i = d.clientes.length - 1; i >= 0; i--) img(ctx, sDiario(), d.clientes[i].x + 4, d.clientes[i].y + 14 + (i === 1 ? 3 : i === 2 ? -2 : 0));
    else venta(ctx, v, pr, d.clientes[0]);
    k.brillar(ctx, v, 'manos', pr.x + 6, pr.y + 49, 20, 8); k.brillar(ctx, v, 'disfraz', pr.x + 6, pr.y + 9, 20, 16);
    if (d.clientes.length > 1) k.brillar(ctx, v, 'clientela', 132, 158, 24, 50);
    entrega(ctx, v, t, red);
    redada(ctx, v, t, red);
    guardia(ctx, v, t, red);
  }
  function zonas6(v) {
    var z = POSZ.map(function (p, i) { return { id: 'zona', i: i, x: p[0], y: p[1], w: 93, h: 66 }; }), c = disp6(v).clientes[0];
    z.push({ id: 'cliente', x: c.x + 3, y: c.y + 4, w: 26, h: 55 });
    zonaGuardia(v, z);
    return z;
  }
  function puntos6(v) {
    var c = disp6(v).clientes[0];
    return {
      venta: { x: c.x + 8, y: c.y + 30 }, almacen: { x: 44, y: 208 }, macetas: [], prota: { x: 39, y: 180 }, maquinas: [],
      zonas: POSZ.map(function (p) { return { x: p[0] + 46, y: p[1] + 30 }; }), territorios: []
    };
  }
  k.LUGARES[6] = { escena: escena6, zonas: zonas6, puntos: puntos6 };

  // =================== iconos ===================
  var I = k.ICONOS;
  function tarro(l, contenido, tapa) { l.caja(4, 7, 16, 15, VID, { r: 4 }); contenido(); l.caja(6, 3, 12, 5, tapa, { r: 1 }); l.lin(6, 10, 6, 17, BL); }
  I.polvo = function (l, disc) {
    if (disc) { tarro(l, function () { l.caja(5, 12, 14, 9, CREMA, { r: 3, g: 0 }); l.caja(7, 13, 10, 6, MADE, { r: 1 }); l.lin(12, 14, 12, 18, AM); l.p(10, 15, AM); l.p(14, 15, AM); }, ROJO); return; }
    tarro(l, function () { l.caja(5, 12, 14, 9, R('5038c4 8a70ff a18cff d0c4ff'), { r: 3, g: 0 }); luna(l, 12, 15, 4.8); l.p(7, 19, BL); l.p(17, 14, BL); l.p(15, 19, BL); }, MORA);
    l.r(20, 2, 1, 5, AM); l.r(18, 4, 5, 1, AM); l.p(2, 7, AM);
  };
  I.chispazo = function (l, disc) {
    var c = disc ? [ROSA, AMA] : [ROJO, AMA];
    function caramelo(x, y, col) { l.pol([[x - 9, y - 4], [x - 4, y], [x - 9, y + 4]], col); l.pol([[x + 9, y - 4], [x + 4, y], [x + 9, y + 4]], col); l.el(x, y, 5.5, 4.5, col, { brillo: 1 }); l.lin(x - 1, y - 3, x - 3, y + 2, BL); l.lin(x + 3, y - 3, x + 1, y + 2, BL); }
    caramelo(11, 16, c[0]); caramelo(14, 8, c[1]);
    if (!disc) { l.lin(3, 3, 5, 6, K, 2); l.lin(3, 3, 5, 6, AM); l.lin(2, 9, 4, 9, AM); l.lin(20, 17, 22, 19, AM); l.lin(19, 21, 19, 23, AM); l.r(21, 1, 1, 5, BL); l.r(19, 3, 5, 1, BL); }
  };
  I.gominolas = function (l, disc) {
    function domo(x, y, r, c) { l.forma(x - r, y - r, x + r, y + 3, function (a, b) { return b <= y + 3 && (b >= y ? Math.abs(a - x) <= r : Math.hypot(a - x, b - y) <= r); }, c, { brillo: 1 }); l.p(x - r + 2, y - 2, BL); l.p(x - 1, y + 1, BL); l.p(x + 2, y - 3, CR); }
    if (disc) { domo(7, 9, 5.5, AMA); domo(17, 10, 5.5, VER); domo(12, 18, 6.5, ROJO); return; }
    var an = new Lz(24, 24); an.el(12, 13, 11.5, 3.5, AMA); an.el(12, 13, 8, 1.6, K, { g: 0 });
    l.pon(an, 0, 0); l.el(12, 12, 7.5, 7.5, MORA, { brillo: 1, trama: 1 }); l.lin(6, 9, 17, 8, ROSA[2], 2); l.lin(6, 16, 16, 16, TEAL[2]); l.r(8, 7, 2, 2, BL);
    for (var j = 13; j < 18; j++) for (var i = 0; i < 24; i++) { var c = an.g(i, j); if (c && !(Math.pow((i - 11.5) / 8, 2) + Math.pow((j - 12.5) / 2, 2) < 1)) l.p(i, j, c); }
    l.p(2, 3, AM); l.p(21, 4, BL); l.p(20, 21, AM);
  };
  I.jarabe = function (l, disc) {
    var liq = disc ? ROJO : NEON;
    if (disc) { tarro(l, function () { l.caja(5, 10, 14, 11, liq, { r: 3, g: 0 }); l.caja(7, 12, 10, 7, CREMA, { r: 1 }); l.el(12, 16, 2.5, 2.5, ROJO, { g: 0 }); l.r(11, 13, 3, 1, VER[2]); }, ROJO); l.pol([[5, 3], [19, 3], [21, 8], [18, 7], [15, 9], [12, 7], [9, 9], [6, 7], [3, 8]], R('8f2a3c cc3f45 ff9a7c fff4dc'), { k: 1 }); return; }
    l.caja(9, 4, 6, 8, VID); l.el(12, 15, 8.5, 7.5, VID); l.el(12, 16, 6.5, 5.5, liq, { g: 0 }); l.r(9, 17, 6, 1, liq[2]); l.r(10, 9, 4, 4, liq[1]);
    l.caja(8, 1, 8, 4, MORA, { r: 1 }); l.p(7, 12, BL); l.p(7, 13, BL); l.p(13, 14, BL); l.p(11, 18, BL); l.r(14, 16, 2, 2, liq[3]);
    [[2, 8], [21, 6], [3, 20], [21, 19]].forEach(function (p) { l.r(p[0], p[1], 2, 2, NEON[1]); });
  };
  I.cristal = function (l, disc) {
    if (disc) { l.lin(8, 15, 3, 22, K, 3); l.lin(8, 15, 3, 22, CR); l.pol([[9, 8], [15, 1], [18, 7], [23, 10], [18, 16], [12, 18], [6, 14]], ROSA, { brillo: 1 }); l.lin(14, 3, 13, 15, ROSA[3]); l.lin(20, 11, 11, 11, ROSA[0]); return; }
    // gema ancha a franjas de arcoíris, con su cuerno
    var gema = [[6, 9], [18, 9], [23, 14], [12, 23], [1, 14]], m = new Lz(24, 24); m.pol(gema, CREMA);
    var franja = ['#ff6f9c', '#ff9f36', '#ffd83d', '#6fd05a', '#3fc8e0', '#7d8cff', '#b98aff'];
    for (var y = 0; y < 24; y++) for (var x = 0; x < 24; x++) { var c = m.g(x, y); if (c) l.p(x, y, c === K ? K : franja[cl((x + (y - 9) * 0.35 - 1) / 3.2, 0, 6) | 0]); }
    l.lin(2, 14, 22, 14, BL); l.lin(8, 15, 11, 20, BL); l.lin(7, 10, 5, 12, BL);
    l.pol([[8.5, 9], [12, 0], [15.5, 9]], CREMA, { k: 1 }); l.lin(10, 7, 13, 5, ROSA[1]); l.lin(11, 4, 12, 3, ROSA[1]);
    l.r(3, 2, 1, 5, AM); l.r(1, 4, 5, 1, AM); l.p(20, 3, AM); l.p(21, 20, AM); l.p(3, 20, TQ);
  };
  PROD.forEach(function (id, i) {
    I['m_' + id] = function (l, disc) { // miniatura de la máquina a mitad de tamaño
      var b = new Lz(64, 68); DIB[i](b, 1, disc);
      var x0 = 64, y0 = 68, x1 = 0, y1 = 0, x, y;
      for (y = 0; y < 68; y++) for (x = 0; x < 64; x++) if (b.g(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      var s = Math.max((x1 - x0 + 1) / 22, (y1 - y0 + 1) / 22), w = Math.round((x1 - x0 + 1) / s), h = Math.round((y1 - y0 + 1) / s), ox = 12 - (w >> 1), oy = 12 - (h >> 1);
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) { // muestreo por mayoría, sin contornos sueltos
        var cuenta = {}, mejor = null, num = 0, neg = 0, tot = 0;
        for (var j = Math.floor(y0 + y * s); j < y0 + (y + 1) * s; j++) for (var q = Math.floor(x0 + x * s); q < x0 + (x + 1) * s; q++) {
          var c = b.g(q, j); tot++; if (!c) continue; if (c === K) { neg++; continue; }
          cuenta[c] = (cuenta[c] || 0) + 1; if (cuenta[c] > num) { num = cuenta[c]; mejor = c; }
        }
        if (mejor) l.p(ox + x, oy + y, neg > tot * 0.55 ? K : mejor); else if (neg > tot * 0.3) l.p(ox + x, oy + y, K);
      }
      var m = l.d.slice();
      for (y = 0; y < 24; y++) for (x = 0; x < 24; x++) if (!m[y * 24 + x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { var c = m[(y + d[1]) * 24 + x + d[0]]; return x + d[0] >= 0 && x + d[0] < 24 && c && c !== K; })) l.p(x, y, K);
    };
  });
  function cab24(l, fn, y0) { var b = new Lz(32, 60); fn(b); for (var j = 0; j < 24; j++) for (var i = 0; i < 24; i++) { var c = b.g(i + 4, j + y0); if (c) l.p(i, j, c); } }
  I.gestora = function (l) { cab24(l, function (b) { hazGestora(b, false); }, 1); };
  I.primo = function (l, disc) { cab24(l, function (b) { hazPrimo(b, disc, false); }, 2); };
  I.z_plaza = function (l) {
    l.el(12, 19, 11, 4, GRIS); l.el(12, 18, 8.5, 2.4, AZUL, { g: 0 }); l.caja(10, 9, 4, 9, GRIS); l.el(12, 10, 6.5, 2.2, GRIS); l.el(12, 4, 2, 2, AMA);
    l.lin(10, 6, 6, 8, '#7aa6ff'); l.lin(6, 8, 4, 13, '#7aa6ff'); l.lin(14, 6, 18, 8, '#7aa6ff'); l.lin(18, 8, 20, 13, '#7aa6ff');
  };
  I.z_mercado = function (l) {
    l.caja(3, 9, 2, 13, MADE); l.caja(19, 9, 2, 13, MADE);
    for (var s = 0; s < 4; s++) { var c = s & 1 ? CREMA : ROJO; l.pol([[4 + s * 4, 2], [8 + s * 4, 2], [7 + s * 5, 9], [2 + s * 5, 9]], c, { k: 1 }); l.el(4.5 + s * 5, 9.5, 2.5, 2.2, c, { k: 1 }); }
    l.caja(2, 17, 20, 5, MADE); [[7, NAR], [12, VER], [17, ROJO]].forEach(function (p) { l.el(p[0], 15.5, 2.5, 2.5, p[1]); });
  };
  I.z_estacion = function (l) {
    l.caja(3, 2, 18, 17, ROJO, { r: 5 }); l.caja(6, 5, 12, 6, VID, { r: 1 }); l.r(12, 5, 1, 6, K); l.r(4, 13, 17, 2, CR); l.el(7.5, 16.5, 1.5, 1.5, AMA, { g: 0 }); l.el(16.5, 16.5, 1.5, 1.5, AMA, { g: 0 });
    l.lin(7, 19, 3, 23, K, 2); l.lin(16, 19, 20, 23, K, 2); l.lin(5, 22, 18, 22, K);
  };
  I.z_puerto = function (l) { // ancla
    l.forma(2, 8, 22, 23, function (a, b) { var d = Math.hypot(a - 12, b - 12.5); return d <= 10 && d >= 7 && b > 14; }, AZUL);
    l.pol([[1, 17], [4, 10], [8, 17]], AZUL); l.pol([[16, 17], [20, 10], [23, 17]], AZUL);
    l.caja(10, 7, 4, 15, AZUL); l.caja(6, 9, 12, 3, AZUL, { r: 1 });
    l.el(12, 4.5, 4, 4, AZUL); l.el(12, 4.5, 1.6, 1.6, K, { g: 0 });
  };
  I.calor = function (l) {
    l.pol([[9, 1], [13, 7], [15, 5], [19, 12], [18, 19], [13, 23], [6, 22], [2, 17], [3, 10], [6, 13]], NAR, { trama: 1 }); l.el(9.5, 18, 4.5, 4.5, AMA, { g: 0 });
    l.caja(15, 3, 5, 15, CREMA, { r: 2 }); l.el(17.5, 18.5, 4, 4, CREMA); l.el(17.5, 18.5, 2.2, 2.2, ROJO, { g: 0 }); l.r(17, 7, 2, 11, CO);
  };
  I.bajo = function (l) { // chitón: cara y dedo delante de la boca
    l.el(12, 12, 11, 11, PIEL, { trama: 1 });
    l.forma(1, 1, 23, 9, function (a, b) { return Math.pow((a - 12) / 11, 2) + Math.pow((b - 12) / 11, 2) <= 1 && b < 6.5; }, CAST);
    [7, 16].forEach(function (x) { l.r(x, 9, 2, 3, K); l.p(x, 9, BL); });
    l.el(12, 17, 5, 2.6, ROJO);
    l.caja(10, 13, 4, 10, PIEL, { r: 2 }); l.r(11, 14, 2, 2, CR); l.caja(9, 20, 12, 4, PIEL, { r: 2 }); l.r(16, 21, 1, 3, PIEL[0]); l.r(13, 21, 1, 3, PIEL[0]);
  };
  I.redada = function (l, disc) {
    var c = disc ? NAR : AZUL;
    l.forma(5, 7, 19, 19, function (a, b) { return b <= 19 && (b >= 13 ? Math.abs(a - 12) <= 7 : Math.hypot(a - 12, b - 13) <= 7); }, ROJO, { brillo: 1 });
    l.lin(9, 10, 8, 15, ROJO[3], 2); l.caja(3, 18, 18, 5, c, { r: 1 });
    [[1, 11, 3, 12], [21, 12, 23, 11], [3, 3, 6, 6], [12, 1, 12, 4], [21, 3, 18, 6]].forEach(function (p) { l.lin(p[0], p[1], p[2], p[3], AM, 2); });
  };
  I.evento = function (l) {
    l.caja(2, 7, 18, 14, CREMA, { r: 2 }); l.lin(3, 8, 11, 15, K); l.lin(11, 15, 19, 8, K); l.lin(3, 20, 8, 13, CREMA[0]); l.lin(19, 20, 14, 13, CREMA[0]);
    l.el(17.5, 6.5, 6, 6, ROJO); l.r(17, 3, 2, 5, BL); l.r(17, 9, 2, 2, BL);
  };

  // =================== viñetas ===================
  var V = k.VINETAS;
  var MOV = '#6a4cff', TQV = '#1fb5a3', AMV = '#ffc83d', COV = '#ff5a4e', AZV = '#2f6bff';
  function vz(clave, w, h, fn) { return cv('L5v' + clave, w, h, fn); }
  // busto genérico 64x66 (cabeza centrada en 32,28)
  function busto(l, o) {
    var piel = o.piel || PIEL, y = 28, ropa = o.ropa;
    if (o.detras) o.detras(l);
    l.caja(8, 46, 48, 30, ropa, { r: 16, trama: 1 }); l.caja(26, 40, 12, 12, piel);
    l.el(32, y, 17, 18, piel, { trama: 1 }); l.el(15, y + 3, 3.5, 5, piel); l.el(49, y + 3, 3.5, 5, piel);
    var oj = o.ojos || 'abierto'; k.ojo(l, 24, y, o.mx || 0, o.my || 0, oj, piel); k.ojo(l, 40, y, o.mx || 0, o.my || 0, oj, piel);
    var c = o.cejas === 'enfado' ? [-10, -6] : o.cejas === 'pena' ? [-6, -10] : o.cejas === 'alta' ? [-11, -11] : [-8, -8], cc = o.cc || CAST[0];
    l.lin(19, y + c[0], 28, y + c[1], cc, 2); l.lin(36, y + c[1], 45, y + c[0], cc, 2);
    l.lin(33, y + 3, 34, y + 6, piel[0]); l.lin(31, y + 7, 34, y + 7, piel[0]);
    if (o.boca === 'risa') { l.pol([[25, y + 9], [39, y + 9], [36, y + 14], [28, y + 14]], '#8f2a3c'); l.r(27, y + 9, 11, 2, BL); }
    else if (o.boca === 'o') l.el(32, y + 12, 3.5, 3.5, '#8f2a3c');
    else if (o.boca === 'pena') { l.lin(27, y + 13, 30, y + 11, K); l.lin(30, y + 11, 34, y + 11, K); l.lin(34, y + 11, 37, y + 13, K); }
    else { l.lin(27, y + 10, 30, y + 12, K); l.lin(30, y + 12, 35, y + 12, K); l.lin(35, y + 12, 38, y + 9, K); }
    if (o.encima) o.encima(l, y);
  }
  function protaV(clave, o, extra) { return vz(clave, 64, 66, function (l) { k.busto(l, 'prota', o); if (extra) extra(l); }); }
  function bata(l) {
    l.pol([[9, 52], [23, 46], [30, 66], [8, 66]], CANA, { trama: 1 }); l.pol([[55, 52], [41, 46], [34, 66], [56, 66]], CANA, { trama: 1 });
    l.pol([[21, 46], [30, 57], [23, 58]], CANA); l.pol([[43, 46], [34, 57], [41, 58]], CANA); l.r(43, 59, 8, 1, K); l.r(46, 54, 2, 6, AZUL[2]); l.r(49, 55, 2, 5, CO);
  }
  function gafasLoco(l) {
    l.r(11, 25, 42, 3, MADE[0]);
    [24, 40].forEach(function (x) { l.el(x, 28, 8.5, 8.5, AMA, { brillo: 1 }); l.el(x, 28, 6, 6, TEAL, { g: 0 }); l.lin(x - 3, 27, x, 24, BL, 2); l.r(x + 1, 29, 2, 3, K); });
    l.r(31, 27, 3, 2, AMA[0]);
  }
  function diente(q, x, y, r, f) { img(q, sEng(r, f, 'o'), x, y); }
  function sGomi(i) { return vz('gomi' + i, 14, 14, function (l) { var c = [ROJO, AMA, VER, AZUL, MORA, ROSA][i]; l.forma(2, 2, 12, 12, function (a, b) { return b <= 12 && (b >= 7 ? Math.abs(a - 7) <= 5 : Math.hypot(a - 7, b - 7) <= 5); }, c, { brillo: 1 }); l.p(4, 5, BL); l.p(6, 9, BL); l.p(9, 6, CR); }); }

  V.etapa5a = [TQV, function (q, t, disc) {
    var r = Math.sin(t * 2.2) > 0.4 ? 1 : 0;
    q.drawImage(sGomi(4), 4, 62);
    var frasco = vz('frasco' + disc, 34, 44, function (l) {
      var liq = disc ? ROJO : NEON; l.caja(12, 6, 9, 15, VID, { r: 1 }); l.el(16.5, 29, 13, 13, VID, { brillo: 1 }); l.forma(5, 26, 29, 41, function (a, b) { return Math.hypot(a - 16.5, b - 29) <= 11 && b > 27 + Math.sin(a * 0.6); }, liq, { trama: 1 });
      l.caja(9, 3, 15, 5, MADE, { r: 1 }); l.p(9, 25, BL); l.r(8, 27, 2, 4, BL); l.caja(8, 33, 16, 9, PIEL, { r: 4 }); l.r(12, 35, 1, 6, PIEL[0]); l.r(17, 35, 1, 6, PIEL[0]);
    });
    q.drawImage(protaV('5a' + disc, { boca: 'risa', cejas: 'alta', mx: 2, colorete: true, disc: disc }, function (l) {
      bata(l); gafasLoco(l);
      l.pol([[19, 17], [16, 6], [24, 12], [27, 1], [33, 11], [41, 2], [40, 13], [50, 8], [45, 18]], CAST);
    }), 17, 14 + r);
    q.drawImage(frasco, 76, 36);
    for (var i = 0; i < 4; i++) { var f = (t * 0.6 + i * 0.25) % 1, x = 92 + Math.round(Math.sin(f * 9 + i) * 5), y = Math.round(38 - f * 34); q.fillStyle = K; q.fillRect(x, y, 6, 6); q.fillStyle = disc ? '#ff9db0' : ['#8cff6a', '#a18cff', '#ff9db0', '#7aa6ff'][i]; q.fillRect(x + 1, y + 1, 4, 4); q.fillStyle = BL; q.fillRect(x + 1, y + 1, 2, 2); }
    diente(q, 2, 6, 8, (t * 3 | 0) % 3); diente(q, 17, 2, 5, 2 - (t * 3 | 0) % 3);
  }];
  V.etapa5b = [AMV, function (q, t, disc) {
    var tem = (t % 0.3) < 0.15 && (t % 2.5) < 1.2 ? 1 : 0, i;
    var maq = vz('maq' + disc, 80, 78, function (l) {
      l.tubo(17, 44, 8, 34, TEAL, 5); l.caja(2, 26, 13, 9, AMA, { r: 2 });
      l.caja(52, 6, 9, 24, GRIS, { r: 2 }); l.caja(49, 2, 15, 7, ROJO, { r: 2 });
      l.pol([[21, 8], [45, 8], [39, 23], [27, 23]], AZUL, { brillo: 1 }); l.caja(19, 4, 28, 6, AMA, { r: 2 });
      l.caja(14, 20, 50, 46, ROJO, { r: 8, trama: 1 });
      l.el(31, 37, 12, 12, AMA); l.el(31, 37, 9, 9, VID, { g: 0 });
      var cols = [ROJO, AMA, VER, AZUL, MORA, ROSA];
      for (var j = 0; j < 12; j++) l.el(25 + (j % 4) * 4 + (j / 4 & 1) * 2, 43 - (j / 4 | 0) * 4, 2.5, 2.5, cols[j % 6], { k: 1 });
      l.el(53, 32, 6, 6, CREMA); l.lin(53, 32, 56, 29, CO); l.p(50, 34, K);
      l.caja(48, 44, 11, 4, NEGRO, { r: 1 }); l.r(50, 45, 2, 2, AM); l.r(55, 45, 2, 2, TQ);
      l.caja(24, 54, 30, 9, NEGRO, { r: 3 });
      l.caja(18, 66, 9, 9, GRIS, { r: 2 }); l.caja(51, 66, 9, 9, GRIS, { r: 2 });
    });
    q.drawImage(maq, 14 + tem, 4);
    diente(q, 66, 44, 8, (t * 6 | 0) % 3); diente(q, 8, 52, 6, 2 - (t * 6 | 0) % 3);
    var cuenco = vz('cuenco', 44, 18, function (l) { l.forma(1, 3, 43, 17, function (a, b) { return b >= 4 && Math.pow((a - 22) / 20, 2) + Math.pow((b - 4) / 12, 2) <= 1; }, TEAL, { trama: 1 }); l.caja(1, 2, 42, 4, TEAL, { r: 1 }); });
    for (i = 0; i < 5; i++) q.drawImage(sGomi(i), 36 + i * 7 + (i & 1), 62 - (i & 1) * 3);
    q.drawImage(cuenco, 34, 66);
    for (i = 0; i < 7; i++) {
      var f = (t * 0.7 + i / 7) % 1;
      q.drawImage(sGomi(i % 6), Math.round(52 + f * 50 * (i & 1 ? 1 : 0.55)), Math.round(60 - Math.sin(f * 2.6) * 34 + f * 6));
    }
    k.chispa(q, 4, 8); if (Math.sin(t * 3) > 0) k.chispa(q, 98, 14);
  }];
  V.gestora = [AZV, function (q, t, disc) {
    var r = Math.sin(t * 1.8) > 0.5 ? 1 : 0;
    q.drawImage(vz('ges', 64, 66, function (l) {
      busto(l, {
        piel: PIEL2, ropa: TEAL, ojos: 'medio', cejas: 'alta', cc: NEGRO[0], mx: 1, my: 2,
        detras: function (l) { l.el(32, 30, 23, 24, NEGRO); l.el(32, 4, 9, 7, NEGRO); },
        encima: function (l, y) {
          l.forma(13, 6, 51, 26, function (a, b) { var u = (a - 32) / 18.5, w = (b - 27) / 19; return u * u + w * w <= 1 && b < 17 + Math.pow(Math.abs(a - 32) / 15, 3) * 7; }, NEGRO);
          l.lin(24, 2, 44, 9, AM, 2);
          [24, 40].forEach(function (x) { [[x - 8, y - 6, 17, 2], [x - 8, y + 6, 17, 2], [x - 8, y - 5, 2, 12], [x + 7, y - 5, 2, 12]].forEach(function (p) { l.r(p[0], p[1], p[2], p[3], ROJO[0]); }); });
          l.r(31, y - 2, 3, 2, ROJO[0]); l.pol([[25, 48], [32, 60], [39, 48]], CREMA);
        }
      });
    }), 4, 11 + r);
    var calc = vz('calc', 46, 50, function (l) {
      l.caja(4, 3, 38, 44, GRIS, { r: 5, trama: 1 }); l.caja(8, 7, 30, 11, OLI, { r: 1 });
      [11, 17, 23, 29].forEach(function (x) { l.r(x, 10, 4, 1, OSC[0]); l.r(x + 3, 10, 1, 5, OSC[0]); l.r(x, 14, 4, 1, OSC[0]); l.r(x, 10, 1, 5, OSC[0]); });
      for (var j = 0; j < 4; j++) for (var i = 0; i < 4; i++) l.caja(9 + i * 8, 22 + j * 6, 5, 4, i === 3 ? (j === 3 ? AMA : ROJO) : CREMA, { r: 1 });
      l.caja(0, 27, 8, 12, PIEL2, { r: 3 }); l.caja(38, 32, 8, 12, PIEL2, { r: 3 });
    });
    var tem = (t % 0.2) < 0.1 ? 1 : 0;
    q.drawImage(calc, 62 + tem, 30);
    var humo = vz('humo', 16, 14, function (l) { l.el(5, 8, 4.5, 4.5, CANA, { g: 0 }); l.el(10, 6, 5, 5, CANA, { g: 0 }); l.el(10, 10, 4, 3.5, CANA, { g: 0 }); });
    for (var i = 0; i < 3; i++) { var f = (t * 0.45 + i / 3) % 1; q.drawImage(humo, Math.round(72 + i * 9 + Math.sin(f * 6) * 3), Math.round(24 - f * 24)); }
    k.chispa(q, 62, 26); if (Math.sin(t * 5) > 0) k.chispa(q, 100, 28);
    for (i = 0; i < 3; i++) q.drawImage(k.sMoneda(5), 58 + i, 66 - i * 4);
  }];
  V.etapa6a = [MOV, function (q, t, disc) {
    var r = Math.sin(t * 1.6) > 0.5 ? 1 : 0;
    q.drawImage(protaV('6a' + disc, { boca: 'risa', cejas: 'enfado', mx: 2, my: 2, disc: disc }), 24, 2 + r);
    var plano = vz('plano', 106, 40, function (l) {
      l.pol([[9, 3], [97, 3], [105, 38], [1, 38]], CREMA, { trama: 1 });
      l.lin(10, 20, 96, 18, GRIS[2], 3); l.lin(52, 4, 50, 37, GRIS[2], 3); l.lin(14, 36, 34, 4, GRIS[2], 2);
      l.el(25, 11, 8, 5, AZUL, { g: 0 }); l.r(23, 8, 4, 6, CR);
      [[68, 7, ROJO], [78, 7, AMA], [88, 7, TEAL]].forEach(function (p) { l.caja(p[0], p[1], 7, 7, p[2]); });
      l.lin(14, 27, 40, 27, K); for (var x = 15; x < 40; x += 4) l.lin(x, 25, x, 29, K);
      l.pol([[60, 26], [98, 26], [101, 36], [60, 36]], AZUL);
      [[24, 26], [76, 13], [33, 13], [84, 29]].forEach(function (p) { l.lin(p[0] - 3, p[1] - 3, p[0] + 3, p[1] + 3, CO, 2); l.lin(p[0] + 3, p[1] - 3, p[0] - 3, p[1] + 3, CO, 2); });
    });
    q.drawImage(plano, 3, 43);
    var manoP = vz('manoPl', 18, 14, function (l) { l.caja(2, 2, 14, 10, PIEL, { r: 4 }); l.r(6, 3, 1, 5, PIEL[0]); l.r(10, 3, 1, 5, PIEL[0]); });
    q.drawImage(manoP, 16, 40); q.drawImage(manoP, 80, 40);
    var ch = vz('chin', 9, 13, function (l) { l.el(4.5, 4, 3.5, 3.5, ROJO, { brillo: 1 }); l.lin(4, 8, 4, 12, K); });
    [[40, 49], [64, 62], [88, 52]].forEach(function (p, i) { q.drawImage(ch, p[0], p[1] + Math.round(Math.sin(t * 3 + i * 2))); });
    k.chispa(q, 14, 10); if (Math.sin(t * 2.5) > 0) k.chispa(q, 94, 16);
  }];
  V.etapa6b = [AMV, function (q, t, disc) {
    var s = vz('cuatro' + disc, 112, 70, function (l) {
      var T = [[2, 10, ROJO, PIEL, CAST], [78, 10, AZUL, PIEL2, NEGRO], [24, 16, TEAL, PIEL2, ROJO], [56, 16, ROSA, PIEL, AMA]];
      T.forEach(function (p, i) {
        var b = new Lz(32, 60);
        k.persona(b, {
          ropa: p[2], piel: p[3], pelo: p[4], pant: i & 1 ? NEGRO : MAR, zap: CREMA, melena: i === 3 ? AMA : null,
          brazoI: i === 0 ? [2, 26] : i === 2 ? [13, 37] : [6, 40], brazoD: i === 1 ? [29, 26] : i === 2 ? [19, 37] : i === 3 ? [30, 30] : [25, 40],
          extra: function (l, cab, tor) {
            if (i === 3) l.el(16, cab - 8, 9, 4, p[4]); else l.forma(6, cab - 12, 26, cab - 3, function (a, b) { var u = (a - 16) / 9.5, w = (b - cab + 3) / 8.5; return u * u + w * w <= 1 && b < cab - 4; }, p[4]);
            if (i === 0) { l.caja(16, cab - 7, 11, 3, ROJO, { r: 1 }); }
            if (i === 1) { l.r(9, cab - 2, 6, 4, K); l.r(17, cab - 2, 6, 4, K); l.r(15, cab - 1, 2, 1, K); l.p(10, cab - 1, '#7aa6ff'); l.p(18, cab - 1, '#7aa6ff'); }
            if (disc) l.pol([[11, tor + 5], [21, tor + 5], [22, tor + 17], [10, tor + 17]], CREMA);
          }
        });
        l.pon(b, p[0], p[1]);
      });
    });
    q.drawImage(s, 0, 10 + (Math.sin(t * 2) > 0.6 ? 1 : 0));
    k.chispa(q, 6, 6); if (Math.sin(t * 2.6) > 0) k.chispa(q, 52, 4); if (Math.sin(t * 2.6 + 2) > 0) k.chispa(q, 98, 8);
  }];
  V.primo = [MOV, function (q, t, disc) {
    var r = Math.sin(t * 1.7) > 0.5 ? 1 : 0;
    q.drawImage(vz('primo' + disc, 64, 66, function (l) {
      var chandal = disc ? VER : NEGRO;
      busto(l, {
        ropa: chandal, boca: 'risa', cejas: 'alta', cc: NEGRO[0],
        encima: function (l, y) {
          l.pol([[14, 20], [12, 9], [22, 3], [38, 0], [54, 4], [57, 11], [50, 12], [51, 21], [42, 15], [24, 16]], NEGRO); l.lin(22, 9, 48, 6, NEGRO[2], 2);
          l.r(13, y - 4, 38, 2, K);
          [24, 40].forEach(function (x) { l.caja(x - 7, y - 5, 14, 10, NEGRO, { r: 4 }); l.lin(x - 4, y - 2, x - 1, y - 3, '#7aa6ff', 2); });
          l.r(15, 52, 3, 14, disc ? CR : AM); l.r(47, 52, 3, 14, disc ? CR : AM);
          if (disc) { l.pol([[20, 54], [44, 54], [48, 76], [16, 76]], CREMA, { trama: 1 }); l.lin(21, 54, 25, 46, CREMA[0], 2); l.lin(43, 54, 39, 46, CREMA[0], 2); }
          else { for (var i = 0; i <= 8; i++) { var u = i / 8, x = 20 + u * 24, yy = 48 + Math.sin(u * Math.PI) * 11; l.el(x, yy, 2.5, 2.5, AMA); } l.el(32, 61, 5, 5, AMA, { brillo: 1 }); }
        }
      });
    }), 22, 14 + r);
    var dedos = vz('dedos' + disc, 24, 30, function (l) { l.caja(5, 16, 14, 13, disc ? VER : NEGRO, { r: 3 }); l.caja(5, 9, 14, 11, PIEL, { r: 4 }); l.caja(5, 1, 5, 11, PIEL, { r: 2 }); l.caja(14, 3, 5, 9, PIEL, { r: 2 }); l.r(8, 14, 8, 1, PIEL[0]); });
    q.drawImage(dedos, 82, 42 - r); q.drawImage(dedos, 4, 46 + r);
    k.chispa(q, 62, 66); if (Math.sin(t * 3) > 0) k.chispa(q, 12, 14); if (Math.sin(t * 3 + 2) > 0) k.chispa(q, 94, 20);
  }];
  V.calor = [COV, function (q, t, disc) {
    var tem = (t % 0.2) < 0.1 ? 1 : 0;
    q.drawImage(protaV('calor' + disc, { boca: 'pena', cejas: 'pena', mx: 3, my: -1, disc: disc }), -1, 14);
    var th = vz('termoG', 34, 76, function (l) {
      l.caja(9, 4, 16, 54, CREMA, { r: 7 }); l.el(17, 60, 14, 14, CREMA); l.el(17, 60, 10, 10, ROJO, { g: 0 }); l.r(14, 9, 7, 46, ROJO[2]); l.r(14, 9, 2, 46, ROJO[3]); l.r(12, 55, 4, 4, BL);
      for (var y = 14; y < 46; y += 7) l.r(21, y, 4, 1, K);
      l.lin(17, 4, 13, 10, K); l.lin(13, 10, 18, 14, K); l.lin(18, 14, 14, 19, K); l.r(11, 27, 3, 1, K);
    });
    q.drawImage(th, 70 + tem, 4);
    var gota = vz('gotaC', 8, 11, function (l) { l.pol([[4, 1], [7, 7], [4, 10], [1, 7]], AZUL, { k: 1 }); l.p(3, 6, BL); });
    q.drawImage(gota, 9, 28 + (t * 9 % 9 | 0)); q.drawImage(gota, 50, 24 + (t * 7 % 11 | 0)); q.drawImage(gota, 13, 52 + (t * 6 % 8 | 0));
    var vapor = vz('vapor', 12, 10, function (l) { l.el(4, 6, 3.5, 3.5, BL, { g: 0 }); l.el(8, 4, 3, 3, BL, { g: 0 }); });
    var f = (t * 0.9) % 1; q.drawImage(vapor, 62 - f * 8 | 0, 12 - f * 10 | 0); q.drawImage(vapor, 100 + f * 4 | 0, 14 - f * 10 | 0);
    q.fillStyle = AM; [[64, 4, 2, 7], [105, 34, 6, 2], [62, 26, 6, 2], [103, 22, 5, 2]].forEach(function (p) { q.fillRect(p[0], p[1], p[2], p[3]); });
  }];
  V.redada = [AZV, function (q, t, disc) {
    var s = vz('caja', 30, 24, function (l) { l.caja(2, 3, 26, 19, MADE, { k: 3, trama: 1 }); l.caja(12, 3, 6, 19, CREMA, { g: 0 }); l.r(4, 16, 6, 1, MADE[0]); l.r(21, 8, 5, 1, K); l.lin(22, 7, 22, 4, K); l.lin(21, 5, 22, 4, K); l.lin(23, 5, 22, 4, K); });
    [[0, 16], [37, 23], [74, 17]].forEach(function (p, i) {
      var b = Math.round(Math.sin(t * 6 + i * 2)), x = p[0] + b * 0;
      q.drawImage(k.spr('guardia', { paso: b > 0 ? 2 : 0 }, disc), x, p[1] - 1 + (b > 0 ? -1 : 0), 38, 70);
      if (i === 1) q.drawImage(s, x + 4, p[1] - 14 - (b > 0 ? 1 : 0)); else q.drawImage(s, x + 6, p[1] + 34 - (b > 0 ? 1 : 0));
      q.fillStyle = K; [[6, 45], [30, 45]].forEach(function (m) { if (i !== 1) { q.fillRect(x + m[0] - 1, p[1] + m[1] - 1, 6, 6); q.fillStyle = PIEL[2]; q.fillRect(x + m[0], p[1] + m[1], 4, 4); q.fillStyle = K; } });
    });
    var luz = (t * 3 | 0) & 1;
    q.drawImage(A.sprite('redada', { discreto: disc }), 2, 1, 20, 20); if (luz) k.chispa(q, 24, 4); else k.chispa(q, 100, 6);
  }];
  V.ev_pedido = [TQV, function (q, t, disc) {
    var r = Math.sin(t * 2) > 0.4 ? 1 : 0;
    q.drawImage(vz('cli', 64, 66, function (l) {
      busto(l, {
        ropa: NEGRO, boca: 'risa', cejas: 'alta', mx: 2, my: 1,
        encima: function (l) {
          l.pol([[14, 22], [15, 9], [30, 4], [48, 9], [50, 22], [42, 14], [22, 15]], CAST);
          l.caja(18, 8, 28, 5, NEGRO, { r: 2 }); l.caja(22, 0, 20, 10, NEGRO, { r: 5 }); l.r(22, 7, 20, 2, ROJO[2]);
          l.pol([[26, 47], [32, 52], [38, 47], [35, 66], [29, 66]], CREMA); l.pol([[30, 51], [34, 51], [36, 62], [32, 66], [28, 62]], ROJO, { k: 1 });
          l.lin(27, 37, 31, 39, CAST[0], 2); l.lin(33, 39, 38, 37, CAST[0], 2);
        }
      });
    }), 0, 13 + r);
    var mal = vz('maletin', 54, 40, function (l) {
      l.pol([[5, 3], [49, 3], [52, 18], [2, 18]], MADE); l.pol([[8, 6], [46, 6], [48, 16], [6, 16]], R('3b2a46 5a3a42 6a4a52 7a5a62'), { g: 0 });
      for (var f = 0; f < 2; f++) for (var i = 0; i < 3 + f; i++) { var x = 5 + i * 11 + (f ? 0 : 6), y = 8 + f * 6; l.caja(x, y, 10, 8, VER, { r: 1 }); l.r(x + 4, y + 1, 3, 7, CREMA[1]); l.p(x + 2, y + 3, OLI[3]); }
      l.caja(1, 20, 51, 16, MADE, { r: 3, trama: 1 }); l.r(2, 24, 49, 1, MADE[0]); l.caja(22, 20, 10, 7, AMA, { r: 1 }); l.p(27, 23, K);
      l.caja(0, 27, 9, 12, PIEL, { r: 3 }); l.caja(45, 27, 9, 12, PIEL, { r: 3 });
    });
    q.drawImage(mal, 55, 34 - r);
    q.drawImage(k.sMoneda(5), 70, 14 + Math.round(Math.sin(t * 3) * 3)); q.drawImage(k.sMoneda(4), 95, 20 - Math.round(Math.sin(t * 3) * 3));
    k.chispa(q, 58, 26); if (Math.sin(t * 2.8) > 0) k.chispa(q, 100, 36); if (Math.sin(t * 2.8 + 2) > 0) k.chispa(q, 84, 8);
  }];
  V.ev_inspeccion = [COV, function (q, t, disc) {
    var x = Math.round(Math.sin(t * 1.2) * 4);
    q.drawImage(vz('insp' + disc, 64, 66, function (l) {
      var rp = disc ? NEGRO : MAR;
      busto(l, {
        piel: PIEL, ropa: rp, boca: 'pena', cejas: 'enfado', mx: 2,
        detras: function (l) { l.el(32, 30, 21, 20, NAR); l.el(13, 42, 6, 9, NAR); l.el(51, 42, 6, 9, NAR); },
        encima: function (l) {
          l.forma(13, 6, 51, 24, function (a, b) { var u = (a - 32) / 18, w = (b - 27) / 19; return u * u + w * w <= 1 && b < 17; }, NAR);
          l.pol([[15, 5], [32, 0], [49, 5], [48, 13], [16, 13]], rp, { brillo: 1 }); l.caja(13, 12, 38, 4, NEGRO, { r: 2 }); l.el(32, 7, 3.5, 3.5, AMA);
          l.pol([[22, 47], [32, 56], [42, 47], [38, 66], [26, 66]], CREMA); l.r(12, 56, 8, 5, AM);
        }
      });
    }), 2, 12);
    var lupa = vz('lupa', 58, 66, function (l) {
      l.tubo(37, 37, 50, 56, MADE, 7); l.el(23, 23, 21, 21, AMA, { brillo: 1 }); l.el(23, 23, 17, 17, VID, { g: 0 });
      // ojo gigante a través de la lente
      l.el(23, 25, 11, 10, BL); l.el(25, 26, 6, 6.5, AZUL, { g: 0 }); l.el(25, 26, 3, 3.5, K, { g: 0 }); l.r(21, 22, 3, 3, BL); l.lin(10, 11, 30, 14, NAR[0], 3);
      l.lin(9, 19, 14, 11, BL, 2); l.p(8, 23, BL); l.caja(44, 52, 13, 13, PIEL, { r: 5 });
    });
    q.drawImage(lupa, 52 + x, 10);
  }];
  V.ev_plaga = [AMV, function (q, t, disc) {
    var planta = vz('plantaP' + disc, 40, 62, function (l) {
      k.hacerMaceta(l, 9, 46, 2); l.tubo(20, 46, 20, 16, VER, 3);
      [[9, 36, 9, 5], [31, 32, 9, 5], [10, 22, 8, 5], [30, 17, 8, 5], [20, 10, 6, 8]].forEach(function (p) { l.el(p[0], p[1], p[2], p[3], VER, { trama: 1 }); l.lin(p[0] - 3, p[1], p[0] + 3, p[1], VER[3]); });
      [[3, 34], [36, 35], [6, 20]].forEach(function (p) { l.el(p[0], p[1], 2.5, 2.5, K, { g: 0 }); });
      if (disc) { l.el(14, 29, 3.5, 3.5, ROJO); l.el(27, 25, 3.5, 3.5, ROJO); }
    });
    q.drawImage(planta, 38, 12);
    function bicho(i, col) {
      return vz('bicho' + i, 34, 34, function (l) {
        l.lin(14, 8, 11, 2, K); l.el(10.5, 2.5, 2, 2, col); l.lin(21, 8, 24, 2, K); l.el(24.5, 2.5, 2, 2, col);
        l.el(17, 18, 10.5, 11, col, { brillo: 1, trama: 1 }); l.el(17, 24, 6.5, 4.5, CREMA, { g: 0 });
        [13, 21].forEach(function (x) { l.el(x, 15, 3.5, 4, BL); l.r(x - 1, 14, 3, 4, K); l.p(x - 1, 14, BL); });
        l.el(9.5, 20, 2, 1.5, ROSA[2], { g: 0 }); l.el(25, 20, 2, 1.5, ROSA[2], { g: 0 }); l.lin(15, 21, 17, 23, K); l.lin(17, 23, 19, 21, K);
        l.el(12, 30, 3.5, 2, col); l.el(22, 30, 3.5, 2, col);
        // cubiertos
        l.lin(4, 12, 4, 27, K, 3); l.lin(4, 14, 4, 26, GRIS[2]); l.lin(2, 7, 2, 12, K); l.lin(4, 7, 4, 12, K); l.lin(6, 7, 6, 12, K); l.lin(2, 12, 6, 12, K, 2);
        l.lin(30, 14, 30, 27, K, 3); l.lin(30, 15, 30, 26, GRIS[2]); l.pol([[28, 15], [28, 8], [31, 5], [32, 10], [32, 15]], CANA, { k: 1 });
        l.el(5.5, 21, 2.5, 2.5, col); l.el(28.5, 21, 2.5, 2.5, col);
      });
    }
    var cols = [OLI, ROSA, AZUL];
    [[2, 42], [76, 44], [39, 50]].forEach(function (p, i) { q.drawImage(bicho(i, cols[i]), p[0], p[1] - (Math.sin(t * 4 + i * 2) > 0.4 ? 2 : 0)); });
    var serv = vz('babas', 8, 11, function (l) { l.pol([[4, 1], [7, 7], [4, 10], [1, 7]], AZUL, { k: 1 }); l.p(3, 6, BL); });
    q.drawImage(serv, 34, 62); k.chispa(q, 24, 22); if (Math.sin(t * 3) > 0) k.chispa(q, 84, 28);
  }];
  V.ev_rival = [MOV, function (q, t, disc) {
    var x = Math.round(Math.sin(t * 1.3) * 3);
    var sombra = vz('sombra', 64, 80, function (l) {
      l.pol([[0, 0], [30, 0], [36, 14], [32, 30], [44, 44], [52, 80], [0, 80]], R('141228 1d1b2e 2a2744 3a3660'));
      l.caja(4, 22, 44, 6, R('141228 1d1b2e 2a2744 3a3660'), { r: 2 }); l.caja(12, 6, 27, 19, R('141228 1d1b2e 2a2744 3a3660'), { r: 7 }); l.r(12, 19, 27, 3, MORA[0]);
      var borde = []; for (var j = 0; j < 80; j++) for (var i = 0; i < 63; i++) if (l.g(i, j) && !l.g(i + 1, j)) borde.push([i, j]);
      borde.forEach(function (p) { l.p(p[0], p[1], MORA[3]); l.p(p[0] + 1, p[1], K); });
      l.el(20, 34, 3.5, 2.5, AM, { g: 0 }); l.el(34, 34, 3.5, 2.5, AM, { g: 0 }); l.r(20, 33, 2, 3, K); l.r(34, 33, 2, 3, K); l.lin(16, 29, 23, 32, MORA[1]); l.lin(38, 29, 31, 32, MORA[1]);
      l.lin(21, 45, 25, 48, CR); l.lin(25, 48, 33, 46, CR); l.r(31, 46, 2, 2, AM);
    });
    q.drawImage(sombra, -4, 0);
    var trato = vz('trato' + disc, 70, 38, function (l) {
      l.tubo(2, 24, 26, 22, R('141228 1d1b2e 2a2744 3a3660'), 13); l.caja(24, 15, 7, 15, CREMA, { r: 2 }); l.r(27, 22, 2, 2, AM);
      // guante
      l.caja(30, 16, 22, 15, CANA, { r: 6 }); l.caja(46, 17, 22, 5, CANA, { r: 2 }); l.caja(46, 22, 20, 5, CANA, { r: 2 }); l.caja(46, 27, 16, 4, CANA, { r: 2 }); l.pol([[34, 18], [40, 6], [46, 7], [45, 19]], CANA);
      l.lin(35, 21, 35, 27, CANA[0]); l.lin(39, 21, 39, 27, CANA[0]);
    });
    q.drawImage(trato, 26 + x, 38);
    q.drawImage(k.sMoneda(7), 82 + x, 38 - Math.round(Math.abs(Math.sin(t * 2.5)) * 6));
    var int_ = vz('interr', 12, 22, function (l) { l.mat(1, 1, ['..aaaaaa..', '.aaaaaaaa.', 'aaa....aaa', 'aa......aa', '.......aaa', '......aaa.', '.....aaa..', '....aaa...', '....aa....', '....aa....', '..........', '....aa....', '....aa....'], { a: AM }); });
    q.drawImage(int_, 88, 8 + Math.round(Math.sin(t * 2) * 2));
    k.chispa(q, 74, 30); if (Math.sin(t * 3) > 0) k.chispa(q, 102, 56);
  }];
})();

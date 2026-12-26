/* Arte de "Del banco al búnker": pixel art pintado por código. API: window.TrapiArte */
(function () {
  'use strict';
  var W = 192, H = 224;

  // ---------- paleta ----------
  var K = '#1d1b2e';
  function R(s) { return s.split(' ').map(function (c) { return '#' + c; }); }
  // rampas: sombra, medio, luz, brillo
  var PIEL = R('b06a50 dc9570 f5bd90 ffdcb4'),
    PIEL2 = R('74432b a2653a c4855a dfa675'),
    CAST = R('3a2420 5c3a2a 82553a b07a48'),
    NEGRO = R('22203a 33304c 4a4768 6a668e'),
    CANA = R('8e8ca8 bab7ce e2dfee ffffff'),
    ROJO = R('8f2a3c cc3f45 ff5a4e ff9a7c'),
    NAR = R('a84a22 e07628 ff9f36 ffc46a'),
    AMA = R('b9761f e89d2b ffc83d ffe58a'),
    VER = R('1f4a3c 2f7a45 55a84a 9bd45c'),
    OLI = R('2b5138 4f8a3c 8cbf3f d6e862'),
    OSC = R('17332f 1f4a3c 2f6a55 55a84a'),
    PAL = R('3f6668 5f9488 91c2ac d0ecd8'),
    TEAL = R('136a6b 1a8e86 1fb5a3 7ee0c8'),
    AZUL = R('23307a 2f48b8 2f6bff 7aa6ff'),
    MAR = R('1d2447 2c3866 40508a 5d70ad'),
    MORA = R('3b2a86 5038c4 6a4cff a18cff'),
    ROSA = R('a84a6e d9708c ff9db0 ffd0d8'),
    MADE = R('4a2a22 74432b a2653a cc8f52'),
    GRIS = R('4a4a68 707092 9c9cb8 d0d0e2'),
    CREMA = R('c9a97c e6cda0 fff4dc ffffff');
  var CR = '#fff4dc', AM = '#ffc83d', CO = '#ff5a4e', TQ = '#1fb5a3', MO = '#6a4cff', AZ = '#2f6bff';

  // ---------- lienzo de píxeles ----------
  function Lz(w, h) { this.w = w; this.h = h; this.d = new Array(w * h); }
  var P = Lz.prototype;
  P.p = function (x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h && c) this.d[y * this.w + x] = c; return this; };
  P.g = function (x, y) { return (x >= 0 && y >= 0 && x < this.w && y < this.h) ? this.d[y * this.w + x] : undefined; };
  P.r = function (x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.p(x + i, y + j, c); return this; };
  // forma con volumen: contorno y luz desde arriba a la izquierda
  P.forma = function (x0, y0, x1, y1, dentro, col, o) {
    o = o || {};
    x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; x1 = Math.ceil(x1) + 1; y1 = Math.ceil(y1) + 1;
    var bw = x1 - x0 + 1, bh = y1 - y0 + 1, m = new Uint8Array(bw * bh), i, j;
    for (j = 0; j < bh; j++) for (i = 0; i < bw; i++) m[j * bw + i] = dentro(x0 + i + 0.5, y0 + j + 0.5) ? 1 : 0;
    function en(x, y) { return x >= 0 && y >= 0 && x < bw && y < bh && m[y * bw + x] === 1; }
    var k = o.k || Math.max(1, Math.round((Math.min(bw, bh) - 2) / 7));
    for (j = 0; j < bh; j++) for (i = 0; i < bw; i++) {
      if (!en(i, j)) {
        if (o.g !== 0 && (en(i - 1, j) || en(i + 1, j) || en(i, j - 1) || en(i, j + 1))) this.p(x0 + i, y0 + j, o.tinta || K);
        continue;
      }
      var c = col;
      if (typeof col !== 'string') {
        c = col[1];
        if (!en(i + k, j + k) || !en(i + k, j)) c = col[0];
        else if (!en(i - k, j - k) || !en(i, j - k)) c = (o.brillo && !en(i - 1, j - 1)) ? col[3] : col[2];
        else if (o.trama && (!en(i + 2 * k, j + 2 * k)) && ((x0 + i + y0 + j) & 1)) c = col[0];
      }
      this.p(x0 + i, y0 + j, c);
    }
    return this;
  };
  P.caja = function (x, y, w, h, col, o) {
    o = o || {}; var r = o.r || 0;
    return this.forma(x, y, x + w, y + h, function (a, b) {
      if (a < x || b < y || a > x + w || b > y + h) return false;
      var cx = a < x + r ? x + r : (a > x + w - r ? x + w - r : a), cy = b < y + r ? y + r : (b > y + h - r ? y + h - r : b);
      return (a - cx) * (a - cx) + (b - cy) * (b - cy) <= r * r + 0.3;
    }, col, o);
  };
  P.el = function (cx, cy, rx, ry, col, o) {
    return this.forma(cx - rx, cy - ry, cx + rx, cy + ry, function (a, b) {
      var u = (a - cx) / rx, v = (b - cy) / ry; return u * u + v * v <= 1.02;
    }, col, o);
  };
  P.pol = function (pts, col, o) {
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    return this.forma(Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys), function (a, b) {
      var si = false;
      for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        var p = pts[i], q = pts[j];
        if ((p[1] > b) !== (q[1] > b) && a < (q[0] - p[0]) * (b - p[1]) / (q[1] - p[1]) + p[0]) si = !si;
      }
      return si;
    }, col, o);
  };
  P.lin = function (x0, y0, x1, y1, c, g) {
    g = g || 1;
    var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor((g - 1) / 2);
    for (var i = 0; i <= n; i++) this.r(Math.round(x0 + (x1 - x0) * i / n) - o, Math.round(y0 + (y1 - y0) * i / n) - o, g, g, c);
    return this;
  };
  // trazo con contorno (brazos, cables)
  P.tubo = function (x0, y0, x1, y1, col, g) {
    this.lin(x0, y0, x1, y1, K, g + 2); this.lin(x0, y0, x1, y1, col[1], g);
    if (g > 2) this.lin(x0 - 1, y0 - 1, x1 - 1, y1 - 1, col[2], 1);
    return this;
  };
  // matriz de caracteres
  P.mat = function (x, y, filas, pal) {
    for (var j = 0; j < filas.length; j++) for (var i = 0; i < filas[j].length; i++) {
      var c = pal[filas[j][i]]; if (c) this.p(x + i, y + j, c);
    }
    return this;
  };
  P.pon = function (o, x, y, esp) {
    for (var j = 0; j < o.h; j++) for (var i = 0; i < o.w; i++) {
      var c = o.d[j * o.w + i]; if (c) this.p(x + (esp ? o.w - 1 - i : i), y + j, c);
    }
    return this;
  };
  function lienzoCanvas(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return c;
  }
  P.cv = function () {
    var c = lienzoCanvas(this.w, this.h), x = c.getContext('2d');
    for (var j = 0; j < this.h; j++) for (var i = 0; i < this.w;) {
      var col = this.d[j * this.w + i], n = 1;
      while (i + n < this.w && this.d[j * this.w + i + n] === col) n++;
      if (col) { x.fillStyle = col; x.fillRect(i, j, n, 1); }
      i += n;
    }
    return c;
  };
  var cache = {};
  function cv(clave, w, h, fn) {
    var c = cache[clave];
    if (!c) { var l = new Lz(w, h); fn(l); c = cache[clave] = l.cv(); }
    return c;
  }
  function azar(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }

  // ---------- personajes de la escena (32x60, pies en y=57, centro x=16) ----------
  function cara(l, cy, o) {
    var i;
    if (o.parpadeo) { l.r(11, cy, 3, 1, K); l.r(18, cy, 3, 1, K); }
    else { for (i = 0; i < 2; i++) { var x = i ? 18 : 12; l.r(x, cy - 1, 2, 3, K); l.p(x, cy - 1, '#ffffff'); } }
    l.p(16, cy + 2, o.piel[0]); l.p(15, cy + 2, o.piel[0]);
    if (o.boca === 'o') l.r(14, cy + 4, 3, 2, K);
    else if (o.boca === 'serio') l.r(13, cy + 4, 5, 1, K);
    else { l.r(14, cy + 5, 4, 1, K); l.p(13, cy + 4, K); l.p(18, cy + 4, K); }
  }
  function persona(l, o) {
    var dy = o.dy || 0, piel = o.piel || PIEL, ropa = o.ropa, pant = o.pant || MAR, zap = o.zap || MADE;
    var an = o.an || 8, cab = 17 + dy, tor = 27 + dy, cad = 42 + Math.min(dy, 2);
    o.piel = piel;
    // piernas y zapatos
    if (o.sentado) {
      l.caja(9, 44, 6, 10, pant); l.caja(17, 44, 6, 10, pant);
      l.caja(7, 40, 18, 6, pant, { r: 2 });
      l.r(16, 43, 1, 3, K);
      l.caja(6, 53, 8, 4, zap, { r: 2 }); l.caja(18, 53, 8, 4, zap, { r: 2 });
    } else {
      l.caja(10, cad - 1, 5, 55 - cad, pant); l.caja(17, cad - 1, 5, 55 - cad, pant);
      l.r(10, cad - 1, 12, 3, pant[1]);
      l.caja(8, 53, 7, 4, zap, { r: 2 }); l.caja(17, 53, 7, 4, zap, { r: 2 });
    }
    if (o.zapNuevo) { [o.sentado ? 6 : 8, o.sentado ? 18 : 17].forEach(function (x) { l.r(x + 1, 55, 5, 1, '#ffffff'); l.p(x + 2, 54, AM); }); }
    if (o.capucha) l.el(16, cab - 1, 12, 12, ropa);
    if (o.melena) l.caja(6, cab - 6, 20, 22, o.melena, { r: 8 });
    // tronco
    var baja = o.sentado ? 42 : cad + 2;
    if (o.bata) l.pol([[11, tor], [21, tor], [26, 50], [6, 50]], ropa);
    else l.caja(16 - an, tor, an * 2, baja - tor, ropa, { r: 4 });
    // brazos
    var mano = o.sentado ? 39 : 41 + Math.min(dy, 1);
    var bi = o.brazoI || [16 - an - 1, mano], bd = o.brazoD || [16 + an, mano];
    l.tubo(16 - an + 1, tor + 3, bi[0], bi[1], ropa, 3); l.tubo(16 + an - 2, tor + 3, bd[0], bd[1], ropa, 3);
    l.el(bi[0] + 0.5, bi[1] + 1.5, 2.2, 2.2, piel); l.el(bd[0] + 0.5, bd[1] + 1.5, 2.2, 2.2, piel);
    if (o.bolsillo) { l.caja(12, tor + 9, 8, 4, ropa[0], { g: 0 }); l.lin(14, tor + 1, 14, tor + 6, CR); l.lin(18, tor + 1, 18, tor + 6, CR); }
    // cabeza
    l.el(16, cab, 8.5, 9, piel);
    if (o.capucha) {
      l.forma(6, cab - 11, 26, cab, function (a, b) {
        var u = (a - 16) / 10, v = (b - cab) / 11; return u * u + v * v <= 1 && b < cab - 4 + Math.abs(a - 16) * 0.45;
      }, ropa);
      l.lin(11, cab - 5, 15, cab - 6, o.pelo[1]); l.lin(11, cab - 4, 13, cab - 4, o.pelo[1]); l.lin(15, cab - 5, 20, cab - 5, o.pelo[0]);
      l.caja(10, cab + 8, 12, 3, ropa, { r: 1 });
    }
    cara(l, cab, o);
    if (o.extra) o.extra(l, cab, tor);
  }
  // ropa comprada: solo está fijada mientras se pinta escena() (iconos y viñetas salen con la de siempre)
  var ROPAS = { roja: ROJO, verde: VER, dorada: AMA, galaxia: R('1b1244 2d2170 4a37a6 9a7cf0') }, ropaId = null;
  function ropaProta() { return ropaId ? ROPAS[ropaId] : MORA; }
  function hazProta(o) {
    return function (l) {
      var sudadera = ropaProta();
      persona(l, {
        ropa: sudadera, pant: MAR, zap: o.zapNuevo ? ROJO : GRIS, capucha: true, pelo: CAST, bolsillo: true,
        sentado: o.sentado, parpadeo: o.parpadeo, zapNuevo: o.zapNuevo, boca: o.boca,
        brazoI: o.brazoI, brazoD: o.brazoD,
        extra: function (l, cab) {
          if (o.gafas) { l.r(9, cab - 2, 6, 5, K); l.r(17, cab - 2, 6, 5, K); l.r(15, cab - 1, 2, 1, K); l.r(10, cab - 1, 2, 2, '#7aa6ff'); l.r(18, cab - 1, 2, 2, '#7aa6ff'); }
          if (o.bigote) { l.mat(10, cab + 3, ['..kkk..kkk..', '.kkkkkkkkkk.', 'kkk..kk..kkk'], { k: CAST[0] }); }
        }
      });
      if (ropaId === 'galaxia') l.d.forEach(function (c, i) { // estrellitas
        var a = azar(i * 7.3);
        if ((c === sudadera[1] || c === sudadera[0]) && a < 0.13) l.d[i] = a < 0.05 ? CR : a < 0.09 ? '#7ee0c8' : '#ff9db0';
      });
    };
  }
  function hazNico(o) {
    return function (l) {
      persona(l, {
        dy: -5, an: 7, piel: PIEL2, ropa: TEAL, pant: NEGRO, zap: CREMA, pelo: NEGRO, parpadeo: o.parpadeo,
        brazoD: o.silbato ? [20, 24] : undefined,
        extra: function (l, cab, tor) {
          l.r(8, cab - 3, 2, 6, NEGRO[1]); l.r(23, cab - 3, 2, 6, NEGRO[1]);
          l.forma(7, cab - 12, 25, cab - 4, function (a, b) { var u = (a - 16) / 9, v = (b - cab + 4) / 8; return u * u + v * v <= 1 && b < cab - 4; }, NAR);
          l.caja(21, cab - 6, 8, 3, NAR, { r: 1 });
          l.lin(10, tor + 1, 22, tor + 11, K, 3); l.lin(10, tor + 1, 22, tor + 11, AMA[1], 1);
          l.caja(17, tor + 9, 9, 6, AMA, { r: 2 }); l.r(19, tor + 11, 5, 1, K);
          if (o.silbato) { l.caja(14, cab + 4, 6, 3, GRIS, { r: 1 }); l.p(21, cab + 3, CR); l.p(23, cab + 1, CR); }
        }
      });
    };
  }
  function hazYaya(o) {
    return function (l) {
      persona(l, {
        dy: 7, an: 9, piel: PIEL, ropa: ROSA, pant: PIEL, zap: AZUL, bata: true, boca: 'serio', parpadeo: o.parpadeo,
        brazoD: o.regando ? [27, 36] : [26, 39],
        extra: function (l, cab, tor) {
          [[11, 9], [15, 15], [20, 12], [10, 19], [21, 20], [17, 5]].forEach(function (p) { l.r(p[0], tor + p[1], 2, 2, CR); l.p(p[0], tor + p[1], AM); });
          l.el(16, cab - 11, 4.5, 4, CANA);
          l.forma(7, cab - 10, 25, cab - 1, function (a, b) { var u = (a - 16) / 9, v = (b - cab) / 9.6; return u * u + v * v <= 1 && b < cab - 4 + (Math.abs(a - 16) > 6 ? 4 : 0); }, CANA);
          l.r(10, cab - 2, 5, 1, K); l.r(10, cab + 2, 5, 1, K); l.r(10, cab - 1, 1, 3, K); l.r(14, cab - 1, 1, 3, K);
          l.r(17, cab - 2, 5, 1, K); l.r(17, cab + 2, 5, 1, K); l.r(17, cab - 1, 1, 3, K); l.r(21, cab - 1, 1, 3, K);
          l.r(15, cab - 1, 2, 1, K);
          // regadera
          var x = 22, y = o.regando ? 36 : 40;
          l.caja(x, y, 8, 7, TEAL, { r: 1 }); l.lin(x + 1, y - 2, x + 6, y - 2, K); l.p(x, y - 1, K); l.p(x + 7, y - 1, K);
          l.tubo(x + 7, y + 3, x + 9, o.regando ? y + 4 : y - 1, TEAL, 1);
        }
      });
    };
  }
  function hazCliente(tipo, o) {
    return function (l) {
      if (tipo === 0) persona(l, {
        ropa: ROJO, pant: GRIS, zap: NEGRO, parpadeo: o.parpadeo, pelo: VER,
        extra: function (l, cab, tor) {
          l.pol([[11, cab - 7], [12, cab - 14], [15, cab - 10], [17, cab - 16], [19, cab - 10], [23, cab - 13], [21, cab - 7]], OLI);
          l.p(8, cab + 3, AM); l.p(8, cab + 4, AM);
          l.r(15, tor + 1, 2, 13, CREMA[1]); l.p(12, tor + 4, CR); l.p(20, tor + 8, CR);
        }
      });
      else if (tipo === 1) persona(l, {
        dy: 3, piel: PIEL2, ropa: AMA, pant: ROSA, zap: ROJO, parpadeo: o.parpadeo, bata: true, boca: 'o',
        extra: function (l, cab) {
          [[8, -4], [10, -9], [16, -11], [22, -9], [24, -4], [24, 2], [8, 2]].forEach(function (p) { l.el(p[0], cab + p[1], 4, 4, ROJO); });
          l.caja(1, 39, 9, 8, TEAL, { r: 2 }); l.lin(3, 37, 7, 37, K); l.p(2, 38, K); l.p(8, 38, K);
        }
      });
      else persona(l, {
        dy: -2, an: 7, ropa: AZUL, pant: MADE, zap: NEGRO, melena: CAST, parpadeo: o.parpadeo,
        extra: function (l, cab, tor) {
          l.forma(7, cab - 12, 25, cab - 3, function (a, b) { var u = (a - 16) / 9.5, v = (b - cab + 3) / 9; return u * u + v * v <= 1 && b < cab - 3; }, VER);
          l.caja(7, cab - 6, 18, 3, VER, { r: 1 }); l.el(16, cab - 12, 2.5, 2.5, CREMA);
          l.mat(11, cab + 6, ['kkk.kkkk', '.kkkkkk.', '..kkkk..'], { k: CAST[1] });
          l.r(13, tor + 4, 6, 6, AM); l.r(15, tor + 6, 2, 2, AZUL[0]);
        }
      });
    };
  }
  function hazGuardia(disc, o) {
    return function (l) {
      var uni = disc ? NEGRO : MAR, paso = o.paso || 0;
      l.caja(8 - paso, 45, 7, 10, uni); l.caja(17 + paso, 45, 7, 10, uni);
      l.caja(6 - paso, 53, 9, 4, NEGRO, { r: 2 }); l.caja(17 + paso, 53, 9, 4, NEGRO, { r: 2 });
      l.el(16, 37, 12, 11, uni);
      if (disc) {
        l.pol([[7, 29], [13, 27], [16, 33], [19, 27], [25, 29], [27, 45], [5, 45]], NAR);
        l.r(6, 38, 21, 2, '#d0d0e2'); l.r(15, 33, 2, 12, K);
      } else {
        l.lin(16, 28, 16, 43, uni[0]); [31, 35, 39].forEach(function (y) { l.r(17, y, 2, 2, AM); });
        l.r(9, 31, 4, 3, AM); l.p(10, 32, CR);
      }
      l.caja(6, 43, 21, 3, NEGRO, { r: 1 }); l.r(14, 43, 4, 3, AM);
      l.tubo(6, 31, 3, 39, uni, 3); l.tubo(25, 31, 26, 36, uni, 3);
      l.el(3.5, 41, 2.5, 2.5, PIEL);
      // libreta
      l.caja(23, 33, 8, 10, CREMA, { r: 1 }); l.r(23, 33, 8, 2, ROJO[2]); l.r(25, 37, 4, 1, GRIS[1]); l.r(25, 39, 4, 1, GRIS[1]);
      l.el(25, 39, 2.5, 2.5, PIEL);
      l.el(16, 19, 9, 9, PIEL);
      l.r(12, 17, 2, 2, K); l.r(19, 17, 2, 2, K); l.lin(10, 14, 14, 16, K); l.lin(22, 14, 18, 16, K);
      l.el(16, 21, 2.5, 2.5, ROSA, { g: 0 });
      l.pol([[16, 22], [22, 21], [27, 24], [27, 27], [22, 27], [18, 26], [16, 25], [14, 26], [10, 27], [5, 27], [5, 24], [10, 21]], CAST);
      // gorra
      l.caja(8, 5, 16, 8, uni, { r: 3 }); l.r(8, 10, 16, 2, disc ? NAR[2] : AM);
      l.caja(7, 12, 18, 2, NEGRO, { r: 1 });
      l.caja(14, 6, 4, 4, disc ? CREMA : AMA, { r: 1, g: 0 });
    };
  }
  function spr(tipo, o, disc) {
    o = o || {};
    var clave = tipo + JSON.stringify(o) + (disc ? 'd' : '') + (tipo === 'prota' && ropaId ? ropaId : '');
    var fn = tipo === 'prota' ? hazProta(o) : tipo === 'nico' ? hazNico(o) : tipo === 'yaya' ? hazYaya(o) :
      tipo === 'guardia' ? hazGuardia(disc, o) : hazCliente(+tipo.slice(1), o);
    return cv(clave, 32, 60, fn);
  }

  // ---------- objetos ----------
  function hacerMaceta(l, x, y, n) { // 22x15, (x,y) esquina superior izquierda
    if (n <= 1) {
      l.pol([[x + 2, y + 2], [x + 20, y + 2], [x + 18, y + 15], [x + 4, y + 15]], NEGRO);
      l.caja(x + 1, y, 20, 4, NEGRO, { r: 1 });
    } else if (n === 2) {
      l.pol([[x + 2, y + 3], [x + 20, y + 3], [x + 17, y + 15], [x + 5, y + 15]], R('8f3f2a c2603a e08250 f5a674'));
      l.caja(x, y, 22, 4, R('8f3f2a c2603a e08250 f5a674'), { r: 1 });
    } else if (n === 3) {
      l.caja(x + 1, y + 1, 20, 14, GRIS, { r: 4 }); l.caja(x + 1, y, 20, 3, GRIS, { r: 1 });
      for (var i = 4; i < 19; i += 3) { l.p(x + i, y + 4, GRIS[3]); l.p(x + i, y + 12, GRIS[3]); }
      l.r(x + 3, y + 5, 4, 5, K); l.r(x + 4, y + 6, 2, 3, AM); l.r(x + 15, y + 5, 4, 5, K); l.r(x + 16, y + 6, 2, 3, AM);
    } else if (n === 4) {
      l.caja(x, y + 1, 22, 14, CANA, { r: 3 }); l.caja(x, y, 22, 4, CANA, { r: 1 });
      l.caja(x + 3, y + 6, 11, 6, AZUL, { r: 1 }); l.r(x + 4, y + 7, 9, 1, AZUL[3]); l.p(x + 6, y + 9, CR); l.p(x + 10, y + 10, CR);
      l.r(x + 17, y + 6, 3, 3, TQ); l.r(x + 17, y + 11, 3, 2, CO);
    } else {
      l.pol([[x + 1, y + 3], [x + 21, y + 3], [x + 18, y + 13], [x + 4, y + 13]], AMA, { brillo: 1 });
      l.caja(x, y, 22, 4, AMA, { r: 1, brillo: 1 }); l.caja(x + 4, y + 13, 14, 3, AMA, { r: 1 });
      l.mat(x + 9, y + 5, ['.kk.', 'kwrk', 'krrk', '.kk.'], { k: K, w: '#ffffff', r: CO });
      l.r(x + 5, y + 7, 2, 2, TQ); l.r(x + 15, y + 7, 2, 2, TQ);
    }
    l.r(x + 3, y + 1, 16, 2, MADE[0]); l.p(x + 6, y + 1, MADE[1]); l.p(x + 13, y + 2, MADE[1]);
  }

  var VARIS = ['parque', 'limon', 'abuela', 'niebla', 'dragon'];
  var VAR = {
    parque: { hoja: VER, flor: OLI, alto: 1, ancho: 1, veg: ROJO, forma: 'bola' },
    limon: { hoja: OLI, flor: AMA, alto: 1.15, ancho: 0.8, veg: AMA, forma: 'pim' },
    abuela: { hoja: OSC, flor: MORA, alto: 0.82, ancho: 1.2, veg: MORA, forma: 'ber' },
    niebla: { hoja: PAL, flor: CANA, alto: 0.92, ancho: 1.15, veg: NAR, forma: 'bola' },
    dragon: { hoja: OSC, flor: ROJO, alto: 1.2, ancho: 1, veg: ROJO, forma: 'gui' }
  };
  // hoja de abanico: varias puntas separadas desde (x,y) hacia el ángulo a
  function abanico(l, x, y, a, s, ramp) {
    var puntas = s < 6 ? [[-1.1, 0.7], [1.1, 0.7], [0, 1.15]] : [[-1.5, 0.55], [1.5, 0.55], [-0.75, 0.95], [0.75, 0.95], [0, 1.25]];
    puntas.forEach(function (f) {
      var an = a + f[0], n = s * f[1], c = Math.cos(an), se = Math.sin(an), w = Math.max(0.9, s * 0.14);
      l.pol([[x, y], [x + c * n * 0.5 - se * w, y + se * n * 0.5 + c * w], [x + c * n, y + se * n], [x + c * n * 0.5 + se * w, y + se * n * 0.5 - c * w]], ramp, { k: 1 });
      l.lin(Math.round(x), Math.round(y), Math.round(x + c * n * 0.65), Math.round(y + se * n * 0.65), ramp[f[0] < 0.1 ? 3 : 2]);
    });
  }
  function cogollo(l, x, y, r, v) { // racimo de bolitas, acabado en punta
    [[0, -1.5, 0.55], [-0.45, -0.6, 0.65], [0.45, -0.45, 0.65], [-0.3, 0.55, 0.7], [0.4, 0.65, 0.6], [0, 0, 0.75]].forEach(function (b) {
      l.el(x + b[0] * r, y + b[1] * r, b[2] * r, b[2] * r, v.flor, { k: 1 });
    });
    l.p(x - 1, y - r * 0.6, v.flor[3]); l.p(x, y + 1, v.flor[3]); l.p(x + 1, y - 1, NAR[2]); l.p(x - 1, y + r * 0.7, NAR[2]); l.p(x, y - r * 1.5, CR);
  }
  function hortaliza(l, x, y, r, v) {
    if (v.forma === 'pim') { l.caja(x - r, y - r, r * 2, r * 2.3, v.veg, { r: r * 0.7, k: 1 }); }
    else if (v.forma === 'ber') l.el(x, y + 1, r * 0.85, r * 1.45, v.veg, { k: 1 });
    else if (v.forma === 'gui') l.pol([[x - r * 0.8, y - r], [x + r * 0.8, y - r], [x + r * 0.5, y + r], [x + r * 1.2, y + r * 2], [x - r * 0.4, y + r * 1.2]], v.veg, { k: 1 });
    else l.el(x, y, r, r, v.veg, { k: 1 });
    l.p(x - 1, y - 1, v.veg[3]); l.r(x - 1, y - Math.ceil(r), 2, 1, VER[2]);
  }
  // planta: base del tallo en (cx, by), sobre la tierra
  function hacerPlanta(l, cx, by, id, fase, disc) {
    var v = VAR[id] || VAR.parque;
    if (fase <= 0) {
      l.el(cx, by, 3.5, 2, MADE, { k: 1 }); l.r(cx, by - 4, 1, 3, v.hoja[2]);
      l.el(cx - 2, by - 4.5, 2.2, 1.4, v.hoja, { k: 1 }); l.el(cx + 3, by - 5, 2.2, 1.4, v.hoja, { k: 1 });
      return;
    }
    var h = Math.round([0, 10, 19, 28, 31][fase] * v.alto), a = v.ancho, s = [0, 5.5, 9, 11.5, 11.5][fase];
    l.tubo(cx, by, cx, by - h, v.hoja, fase > 2 ? 2 : 1);
    if (disc) {
      if (fase > 1) l.tubo(cx + 7, by + 1, cx + 7, by - h - 2, MADE, 1); // caña de guía
      var pisos = [0, 2, 3, 4, 4][fase];
      for (var i = 0; i < pisos; i++) {
        var yy = by - 3 - (h - 5) * i / Math.max(1, pisos - 1), an = (1 - i / (pisos + 1)) * a * (fase * 1.8 + 2);
        l.el(cx - an * 0.8, yy, s * 0.55, s * 0.36, v.hoja, { k: 1 }); l.el(cx + an * 0.8, yy - 2, s * 0.55, s * 0.36, v.hoja, { k: 1 });
      }
      l.el(cx, by - h, s * 0.45, s * 0.4, v.hoja, { k: 1 });
      if (fase === 3) [[-4, 0.45], [5, 0.7]].forEach(function (p) { l.p(cx + p[0], by - h * p[1], '#ffffff'); l.p(cx + p[0] + 1, by - h * p[1], AM); });
      if (fase === 4) [[-7, 0.28], [5, 0.45], [-4, 0.7], [3, 0.92]].forEach(function (p) { hortaliza(l, cx + Math.round(p[0] * a), Math.round(by - h * p[1]), 3, v); });
      return;
    }
    var niv = [0, 1, 2, 3, 3][fase];
    for (var j = 0; j < niv; j++) {
      var f = j / Math.max(1, niv), y = by - (fase === 1 ? 7 : 4) - (h - 8) * f, t = s * (1 - f * 0.25);
      abanico(l, cx - 2, y, Math.PI + 0.1 + f * 0.5, t * a, v.hoja);
      abanico(l, cx + 2, y - 2, -0.1 - f * 0.5, t * a, v.hoja);
    }
    abanico(l, cx, by - h + 2, -Math.PI / 2, s * 0.7, v.hoja);
    if (fase === 3) { l.p(cx, by - h + 2, v.flor[3]); l.p(cx - 5, by - h * 0.5, v.flor[3]); l.p(cx + 5, by - h * 0.65, v.flor[3]); }
    if (fase === 4) {
      cogollo(l, cx, by - h + 2, 4.6, v);
      cogollo(l, cx - Math.round(7 * a), by - Math.round(h * 0.42), 3.2, v);
      cogollo(l, cx + Math.round(7 * a), by - Math.round(h * 0.55), 3.2, v);
      cogollo(l, cx - Math.round(3 * a), by - Math.round(h * 0.7), 2.7, v);
      cogollo(l, cx + Math.round(2 * a), by - Math.round(h * 0.3), 2.7, v);
    }
  }
  // maceta con planta: sprite 40x60, base de la maceta en y=59
  function sprPlanta(pl, tier, disc) {
    var id = pl && pl.variedad, fase = pl ? pl.fase | 0 : 0;
    if (pl && pl.lista) fase = 4;
    return cv('pl' + id + fase + tier + (disc ? 'd' : ''), 40, 60, function (l) {
      hacerMaceta(l, 9, 43, tier);
      if (id) hacerPlanta(l, 20, 44, id, fase, disc);
    });
  }

  function hacerMochila(l, x, by, tier, lleno, disc) { // centrada en x, base by
    var w = [10, 13, 16, 20, 23][tier], h = [9, 13, 17, 21, 25][tier], ramp = [CREMA, TEAL, ROJO, AZUL, NEGRO][tier];
    var gordo = Math.round(lleno * 3);
    var y = by - h;
    if (lleno > 0.6) { // rebosa
      if (disc) { l.el(x - 3, y, 3.5, 3.5, ROJO); l.el(x + 3, y - 1, 3, 3, NAR); if (lleno > 0.85) l.el(x, y - 4, 3, 3, VER); }
      else { l.el(x - 3, y, 3.5, 3.5, VER); l.el(x + 3, y - 1, 3, 3.5, OLI); if (lleno > 0.85) l.el(x, y - 4, 3, 3.5, VER); }
    }
    if (tier > 0) { l.lin(x - 3, y - 3, x + 3, y - 3, K); l.p(x - 4, y - 2, K); l.p(x + 4, y - 2, K); l.p(x - 4, y - 1, K); l.p(x + 4, y - 1, K); }
    l.caja(x - (w >> 1) - gordo, y, w + gordo * 2, h, ramp, { r: tier ? 5 : 3, trama: 1 });
    l.caja(x - (w >> 1) - gordo + 1, y, w + gordo * 2 - 2, Math.max(3, h * 0.3), ramp, { r: 3 });
    if (tier > 0) {
      l.caja(x - (w >> 2) - 1, by - Math.round(h * 0.42), (w >> 1) + 2, Math.round(h * 0.34), ramp, { r: 2 });
      l.r(x - 2, by - Math.round(h * 0.42) + 1, 5, 1, AM);
    } else { l.r(x - 2, by - 5, 4, 3, ramp[0]); }
    if (tier >= 3) { l.caja(x - (w >> 1) - gordo - 3, by - 11, 4, 9, ramp, { r: 1 }); l.caja(x + (w >> 1) + gordo - 1, by - 11, 4, 9, ramp, { r: 1 }); }
    if (tier >= 4) { l.r(x - 6, y + 2, 2, 2, AM); l.r(x + 5, y + 2, 2, 2, AM); }
  }
  function tramoMochila(n) { return n >= 20 ? 4 : n >= 10 ? 3 : n >= 5 ? 2 : n >= 1 ? 1 : 0; }
  function sprMochila(n, lleno, disc) {
    var t = tramoMochila(n), q = Math.round(cl(lleno || 0, 0, 1) * 6) / 6;
    return cv('mo' + t + q + (disc ? 'd' : ''), 40, 40, function (l) { hacerMochila(l, 20, 39, t, q, disc); });
  }

  function hacerBolsa(l, x, y, disc) { // 12x14
    if (disc) {
      l.el(x + 4, y + 3, 3, 3, ROJO); l.el(x + 9, y + 3, 2.5, 2.5, VER);
      l.pol([[x, y + 5], [x + 12, y + 5], [x + 11, y + 14], [x + 1, y + 14]], CREMA);
      l.r(x + 3, y + 8, 6, 3, TQ);
    } else {
      l.caja(x, y + 2, 12, 12, R('8fb8c4 b8dce2 e0f4f4 ffffff'), { r: 3 });
      l.el(x + 4, y + 10, 3, 2.5, VER, { g: 0 }); l.el(x + 8, y + 10, 3, 3, OLI, { g: 0 }); l.el(x + 6, y + 8, 2.5, 2.5, VER, { g: 0 });
      l.caja(x + 1, y, 10, 3, AZUL, { r: 1 });
    }
  }
  function hacerMoneda(l, x, y, r) {
    l.el(x, y, r, r, AMA, { brillo: 1 }); l.el(x, y, r * 0.62, r * 0.62, AMA[2], { g: 0 });
    l.r(x - 1, y - Math.round(r * 0.45), 2, Math.max(2, Math.round(r * 0.95)), AMA[0]); l.p(x - r * 0.45, y - r * 0.45, '#ffffff');
  }
  function hacerArbusto(l, cx, by, s) {
    [[-18, -10, 14, 12], [17, -10, 14, 12], [-9, -22, 14, 13], [10, -24, 15, 14], [0, -12, 18, 14], [-22, -4, 9, 7], [22, -4, 9, 7], [0, -30, 10, 9]].forEach(function (b) {
      l.el(cx + b[0] * s, by + b[1] * s, b[2] * s, b[3] * s, VER, { trama: 1 });
    });
    for (var i = 0; i < 60; i++) {
      var x = Math.round(cx + (azar(i) - 0.5) * 44 * s), y = Math.round(by - 3 - azar(i + 99) * 32 * s), c = l.g(x, y);
      if (c && c !== K) { l.p(x, y, i % 3 ? VER[3] : VER[0]); l.p(x + 1, y, i % 3 ? VER[2] : VER[0]); }
    }
  }
  function ojos(l, cx, y, cerrados) {
    l.el(cx, y + 1, 11, 5, K, { g: 0 });
    if (cerrados) { l.r(cx - 7, y + 1, 5, 1, CR); l.r(cx + 3, y + 1, 5, 1, CR); return; }
    [-5, 5].forEach(function (d) { l.el(cx + d, y + 1, 3, 3, '#ffffff', { g: 0 }); l.r(cx + d, y, 2, 3, K); });
  }
  function hacerArbol(l, cx, by) {
    l.pol([[cx - 4, by - 48], [cx + 4, by - 48], [cx + 5, by - 6], [cx + 9, by], [cx - 9, by], [cx - 5, by - 6]], MADE);
    l.lin(cx - 1, by - 40, cx - 1, by - 8, MADE[0]);
    [[-13, -54, 16, 14], [13, -56, 17, 15], [0, -72, 19, 17], [-4, -52, 17, 13], [8, -48, 12, 10]].forEach(function (b) {
      l.el(cx + b[0], by + b[1], b[2], b[3], OSC, { trama: 1 });
      l.el(cx + b[0] - 3, by + b[1] - 3, b[2] * 0.6, b[3] * 0.55, VER, { g: 0, trama: 1 });
    });
    for (var i = 0; i < 40; i++) {
      var x = Math.round(cx + (azar(i + cx) - 0.5) * 46), y = Math.round(by - 42 - azar(i + 7 + cx) * 40), c = l.g(x, y);
      if (c && c !== K) { l.p(x, y, VER[3]); l.p(x + 1, y + 1, OSC[0]); }
    }
  }

  // ---------- fondo del parque ----------
  function degradado(l, y0, y1, cols) {
    var n = cols.length - 1;
    for (var y = y0; y < y1; y++) {
      var f = (y - y0) / (y1 - y0) * n, i = Math.min(n - 1, f | 0), r = f - i;
      for (var x = 0; x < l.w; x++) {
        var u = [[0, 2], [3, 1]][y & 1][x & 1] / 4 + 0.125;
        l.p(x, y, cols[r > 0.6 + (u - 0.5) * 0.8 ? i + 1 : i]);
      }
    }
  }
  function bloque(l, x, y, w, h, ramp, luz, sem) {
    l.caja(x, y, w, h, ramp, { k: 2 }); l.caja(x - 1, y - 3, w + 2, 4, ramp, { k: 1 });
    for (var j = y + 5, f = 0; j < y + h - 6; j += 11, f++) for (var i = x + 4, c = 0; i < x + w - 7; i += 9, c++) {
      var a = azar(sem + f * 7 + c);
      l.r(i - 1, j - 1, 6, 8, ramp[0]); l.r(i, j, 4, 6, a < luz ? AM : MAR[2]); l.p(i, j, a < luz ? '#ffe58a' : MAR[3]); l.r(i + 2, j, 1, 6, ramp[0]);
      if (a > 0.82) { l.r(i - 2, j + 6, 8, 1, K); for (var b = i - 2; b < i + 6; b += 2) l.p(b, j + 5, K); }
      else if (a > 0.7) l.r(i - 1, j - 1, 6, 3, a > 0.76 ? CO : TQ);
    }
    l.lin(x + w - 8, y - 9, x + w - 8, y - 4, K); l.lin(x + w - 11, y - 8, x + w - 5, y - 8, K);
  }
  function fondo1() {
    return cv('f1', W, H, function (l) {
      degradado(l, 0, 118, ['#40508a', '#6a5cae', '#a86ca8', '#e0808e', '#ffa878', '#ffd08a']);
      l.el(132, 62, 14, 14, AMA, { g: 0 }); l.el(130, 60, 9, 9, '#ffe58a', { g: 0 });
      [[28, 22, 20], [104, 14, 15], [160, 34, 18]].forEach(function (n) {
        var cn = R('d9708c ff9db0 ffd0d8 fff4dc');
        l.el(n[0], n[1], n[2], 4, cn, { g: 0 }); l.el(n[0] - 5, n[1] - 3, n[2] * 0.45, 4, cn, { g: 0 }); l.el(n[0] + 7, n[1] - 2, n[2] * 0.4, 3, cn, { g: 0 });
      });
      // pisos lejanos
      [[30, 70, 26], [70, 58, 24], [118, 76, 30], [164, 66, 30]].forEach(function (b) {
        l.r(b[0], b[1], b[2], 120 - b[1], '#7a5a94');
        for (var j = b[1] + 4; j < 112; j += 7) for (var i = b[0] + 3; i < b[0] + b[2] - 3; i += 6) l.r(i, j, 2, 3, azar(i * j) < 0.25 ? '#ffd08a' : '#5a4680');
      });
      bloque(l, 2, 56, 40, 66, R('74432b a85a48 c4745a dc9570'), 0.3, 3);
      bloque(l, 46, 80, 34, 42, R('8e7a70 c9a97c e6cda0 fff4dc'), 0.22, 11);
      bloque(l, 90, 68, 38, 54, R('3f6668 5f9488 91c2ac d0ecd8'), 0.3, 29);
      bloque(l, 150, 54, 44, 68, R('74432b a85a48 c4745a dc9570'), 0.35, 41);
      // ropa tendida
      l.lin(46, 77, 79, 79, K); [[50, CO], [58, CR], [68, AZ]].forEach(function (p) { l.r(p[0], 78, 5, 7, p[1]); l.r(p[0], 84, 5, 1, K); });
      // seto del fondo
      for (var x = 0; x <= W; x += 11) l.el(x, 122 + azar(x) * 4, 9, 9, OSC, { trama: 1 });
      // hierba
      l.r(0, 126, W, H - 126, VER[1]);
      for (var y = 126; y < H; y++) for (var i = 0; i < W; i++) {
        if (y < 136 && ((i + y) & 1 || y < 131)) l.p(i, y, OSC[2]);
        var a = azar(i * 3.1 + y * 17.3);
        if (a > 0.965) { l.p(i, y, VER[2]); l.p(i, y - 1, VER[2]); l.p(i + 1, y, VER[0]); }
        else if (a < 0.006) { l.p(i, y, CR); l.p(i + 1, y, AM); }
      }
      // camino
      for (var cx = 0; cx < W; cx++) {
        var top = 186 + Math.round(Math.sin(cx / 37) * 3);
        l.p(cx, top, MADE[0]); l.p(cx, top + 1, MADE[2]);
        for (var cy = top + 2; cy < 220; cy++) {
          var b = azar(cx * 9.7 + cy * 3.3);
          l.p(cx, cy, b > 0.94 ? CREMA[2] : b < 0.07 ? CREMA[0] : (cy < top + 6 || (cy > 214 && (cx + cy) & 1)) ? CREMA[0] : CREMA[1]);
        }
        l.p(cx, 220, MADE[0]);
      }
      [[14, 196], [62, 214], [101, 193], [150, 208], [178, 198]].forEach(function (p) { l.el(p[0], p[1], 3, 1.5, GRIS, { k: 1 }); });
      hacerArbol(l, 14, 154);
      hacerArbol(l, 184, 140);
      // farola
      l.caja(34, 82, 3, 88, NEGRO); l.caja(31, 164, 9, 7, NEGRO, { r: 2 });
      l.pol([[29, 73], [42, 73], [39, 83], [32, 83]], AMA, { brillo: 1 }); l.caja(28, 69, 15, 4, NEGRO, { r: 1 }); l.caja(33, 65, 5, 4, NEGRO, { r: 1 });
      // papelera
      l.caja(9, 164, 14, 19, TEAL, { r: 2 }); l.caja(7, 160, 18, 5, TEAL, { r: 2 });
      l.r(12, 168, 1, 11, TEAL[0]); l.r(16, 168, 1, 11, TEAL[0]); l.r(20, 168, 1, 11, TEAL[0]);
      // banco: respaldo, asiento y patas
      l.r(54, 182, 70, 2, OSC[1]);
      [56, 113].forEach(function (x) { l.caja(x, 148, 4, 34, NEGRO, { r: 1 }); });
      [142, 150].forEach(function (y) { l.caja(52, y, 68, 6, MADE, { r: 2, k: 1 }); l.p(58, y + 3, K); l.p(114, y + 3, K); });
      l.caja(50, 164, 72, 5, MADE, { r: 1, k: 1 }); l.caja(50, 169, 72, 4, MADE, { r: 1, k: 1 });
      l.caja(55, 173, 5, 10, NEGRO); l.caja(112, 173, 5, 10, NEGRO);
    });
  }

  // ---------- fondo de la habitación ----------
  function fondo2(nivArm) {
    var n = Math.min(3, nivArm | 0); // 1 caja de zapatos, 2 cajonera, 3 doble fondo
    return cv('f2' + n, W, H, function (l) {
      var x, y;
      l.r(0, 0, W, 186, '#5f9488');
      for (y = 0; y < 182; y++) for (x = 0; x < W; x++) {
        if (x % 16 < 6) l.p(x, y, '#548880');
        if (x % 16 === 11 && y % 14 < 3) { l.p(x, y, '#91c2ac'); if (y % 14 === 1) { l.p(x - 1, y, '#91c2ac'); l.p(x + 1, y, '#91c2ac'); } }
        if (y < 10 && ((x + y) & 1 || y < 4)) l.p(x, y, '#3f6668');
      }
      l.r(0, 180, W, 6, CREMA[1]); l.r(0, 180, W, 1, K); l.r(0, 186, W, 1, K);
      // suelo
      l.r(0, 187, W, H - 187, MADE[2]);
      for (y = 187; y < H; y += 9) {
        l.r(0, y + 8, W, 1, MADE[1]); l.r(0, y, W, 1, MADE[3]);
        for (x = (y * 13) % 40; x < W; x += 41) { l.r(x, y, 1, 9, MADE[0]); l.p(x + 3, y + 4, MADE[1]); }
      }
      l.r(0, 187, W, 2, MADE[1]);
      // alfombra
      l.el(96, 210, 56, 11, ROJO, { trama: 1 }); l.el(96, 210, 42, 7, AMA, { g: 0, k: 1 }); l.el(96, 210, 33, 5, ROJO[1], { g: 0 });
      // ventana
      l.caja(4, 26, 40, 46, CREMA, { r: 2 });
      var v = new Lz(32, 38); degradado(v, 0, 38, ['#40508a', '#a86ca8', '#ffa878']);
      v.r(2, 22, 11, 16, '#5a4680'); v.r(15, 27, 9, 11, '#3b2a86'); v.r(23, 18, 9, 20, '#5a4680');
      [[4, 25], [8, 30], [26, 22], [18, 30], [27, 30]].forEach(function (p) { v.r(p[0], p[1], 2, 2, AM); });
      v.el(24, 9, 4, 4, CREMA, { g: 0 });
      l.pon(v, 8, 30); l.r(7, 29, 34, 1, K); l.r(7, 68, 34, 1, K); l.r(23, 29, 2, 40, CREMA[2]); l.r(7, 48, 34, 2, CREMA[2]);
      l.caja(2, 70, 44, 4, CREMA, { r: 1 });
      l.caja(1, 24, 8, 46, ROJO, { r: 3 }); l.caja(39, 24, 8, 46, ROJO, { r: 3 }); l.caja(0, 20, 48, 4, MADE, { r: 2 });
      // póster inventado: el pepino astronauta
      l.caja(8, 84, 32, 42, CREMA, { r: 1 }); l.r(10, 86, 28, 38, MORA[1]);
      [[13, 90], [33, 93], [30, 118], [14, 112], [20, 88]].forEach(function (p) { l.p(p[0], p[1], CR); });
      l.el(24, 103, 7, 13, VER); l.el(24, 98, 6, 5, AZUL, { brillo: 1 }); l.r(22, 96, 2, 2, '#ffffff');
      l.el(24, 110, 13, 3, AMA, { k: 1 }); l.el(24, 106, 6, 4, VER, { g: 0 }); l.r(12, 119, 24, 3, AM);
      l.r(9, 85, 4, 3, CREMA[0]); l.r(35, 85, 4, 3, CREMA[0]);
      // puerta de casa (hoja cerrada)
      l.caja(157, 60, 36, 126, CREMA, { r: 1 });
      l.caja(161, 64, 30, 121, MADE);
      l.caja(166, 72, 20, 44, MADE, { r: 1 }); l.caja(166, 124, 20, 50, MADE, { r: 1 });
      l.el(166, 120, 2.5, 2.5, AMA, { brillo: 1 }); l.el(176, 68, 1.5, 1.5, NEGRO);
      // armario: cuerpo
      l.r(48, 196, 96, 4, MADE[1]);
      l.caja(50, 30, 92, 162, MADE, { k: 3 });
      l.caja(46, 26, 100, 8, MADE, { r: 2 });
      l.caja(52, 192, 8, 7, MADE, { r: 1 }); l.caja(132, 192, 8, 7, MADE, { r: 1 });
      l.r(56, 38, 80, 146, '#2c2440');
      for (x = 62; x < 136; x += 10) l.r(x, 38, 1, 146, '#241d36');
      l.r(56, 38, 80, 2, K); l.r(56, 38, 2, 146, K); l.r(134, 38, 2, 146, '#4a3a5e');
      l.lin(58, 45, 133, 45, GRIS[1], 2);
      // percha olvidada
      l.lin(127, 46, 127, 50, GRIS[2]); l.lin(127, 50, 121, 56, GRIS[2]); l.lin(127, 50, 132, 56, GRIS[2]); l.lin(121, 56, 132, 56, GRIS[2]);
      l.caja(56, 119, 80, 5, MADE, { k: 1 });
      // puertas abiertas
      l.pol([[50, 34], [40, 42], [40, 198], [50, 190]], MADE);
      l.pol([[142, 34], [152, 42], [152, 198], [142, 190]], R('3a2420 5c3a2a 82553a a2653a'));
      l.lin(45, 46, 45, 186, MADE[0]); l.lin(147, 46, 147, 186, CAST[0]);
      l.r(43, 112, 3, 10, AM); l.r(146, 112, 3, 10, AMA[0]);
      // cajones
      if (n >= 2) { l.caja(58, 183, 37, 8, MADE, { r: 1, k: 1 }); l.caja(97, 183, 37, 8, MADE, { r: 1, k: 1 }); l.r(72, 186, 9, 2, AM); l.r(111, 186, 9, 2, AM); }
      else l.caja(56, 184, 80, 6, MADE, { k: 1 });
      // cajas encima
      if (n >= 1) cajaCarton(l, 58, 8, 30, 18);
      if (n >= 3) { cajaCarton(l, 92, 12, 24, 14); cajaCarton(l, 120, 6, 20, 20); cajaCarton(l, 96, 2, 17, 10); }
      // ladrón de enchufes y cable
      l.lin(139, 40, 139, 44, K, 3); l.lin(141, 150, 141, 201, K); l.lin(141, 201, 146, 204, K);
      l.caja(146, 201, 24, 7, CREMA, { r: 2 }); [150, 157, 164].forEach(function (x) { l.r(x, 203, 3, 3, K); });
      l.lin(150, 203, 143, 196, K); l.p(168, 203, CO);
      l.lin(170, 205, 182, 200, K); l.lin(182, 200, 191, 203, K);
    });
  }
  function cajaCarton(l, x, y, w, h) {
    var c = R('8a5a34 b88350 d9a86c eec48a');
    l.caja(x, y, w, h, c, { r: 1 }); l.r(x + 1, y + 4, w - 2, 1, c[0]);
    l.r(x + (w >> 1) - 2, y, 4, 7, CREMA[0]); l.r(x + 3, y + h - 6, 6, 3, c[0]);
  }
  function puertasCerradas() {
    return cv('cerr', 96, 162, function (l) {
      [1, 48].forEach(function (x) {
        l.caja(x, 1, 45, 159, MADE, { k: 3 });
        l.caja(x + 7, 10, 31, 62, MADE, { r: 3 }); l.caja(x + 7, 84, 31, 66, MADE, { r: 3 });
        l.lin(x + 22, 18, x + 22, 62, MADE[0]); l.lin(x + 16, 96, x + 16, 138, MADE[1]);
      });
      l.caja(40, 72, 4, 14, AMA, { r: 1 }); l.caja(52, 72, 4, 14, AMA, { r: 1 });
    });
  }
  var LUZ = [null, { c: '255,200,61', ramp: AMA }, { c: '200,235,255', ramp: CANA }, { c: '190,90,255', ramp: MORA }, { c: '255,170,50', ramp: NAR }];
  function hacerLampara(l, cx, n) { // ancho 60, alto ~18, cuelga de y=0
    if (n <= 1) {
      l.lin(cx, 0, cx, 4, K); l.caja(cx - 3, 3, 6, 4, GRIS, { r: 1 }); l.el(cx, 11, 5, 5.5, AMA, { brillo: 1 }); l.r(cx - 2, 8, 2, 2, '#ffffff');
    } else if (n === 2) {
      l.lin(cx - 22, 0, cx - 22, 5, K); l.lin(cx + 22, 0, cx + 22, 5, K);
      l.caja(cx - 29, 4, 58, 5, GRIS, { r: 1 }); l.caja(cx - 26, 9, 52, 4, R('bab7ce d8f0ff ffffff ffffff'), { r: 2 });
    } else if (n === 3) {
      l.lin(cx - 20, 0, cx - 20, 5, K); l.lin(cx + 20, 0, cx + 20, 5, K);
      l.caja(cx - 30, 4, 60, 9, NEGRO, { r: 2 });
      for (var i = -26; i <= 24; i += 5) { l.r(cx + i, 11, 3, 3, (i + 26) % 10 ? '#ff9db0' : '#7aa6ff'); l.p(cx + i, 11, '#ffffff'); }
      l.r(cx - 24, 7, 12, 1, MORA[2]);
    } else {
      l.lin(cx, 0, cx, 3, K, 2);
      l.pol([[cx - 8, 3], [cx + 8, 3], [cx + 24, 13], [cx - 24, 13]], AMA, { brillo: 1 });
      l.el(cx, 13, 17, 5, NAR); l.el(cx, 12.5, 11, 3.5, '#ffe58a', { g: 0 }); l.r(cx - 6, 11, 6, 2, '#ffffff');
      [[-29, 12], [29, 12], [-25, 18], [25, 18]].forEach(function (p) { l.r(cx + p[0] - 1, p[1], 3, 1, AM); l.r(cx + p[0], p[1] - 1, 1, 3, AM); });
    }
  }
  function sprLampara(n) { return cv('lam' + n, 64, 22, function (l) { hacerLampara(l, 32, n); }); }
  function sprCono(n, w, h) {
    var clave = 'cono' + n + '_' + h, c = cache[clave];
    if (c) return c;
    c = lienzoCanvas(w, h); var x = c.getContext('2d'), rgb = LUZ[n].c;
    for (var j = 0; j < h; j++) {
      var m = Math.round(8 + (w / 2 - 8) * j / h);
      x.fillStyle = 'rgba(' + rgb + ',' + (0.2 - 0.13 * j / h).toFixed(3) + ')'; x.fillRect(w / 2 - m, j, m * 2, 1);
      x.fillStyle = 'rgba(' + rgb + ',0.09)'; x.fillRect(w / 2 - Math.round(m * 0.6), j, Math.round(m * 1.2), 1);
    }
    return cache[clave] = c;
  }

  // ---------- mejoras de la etapa 2: riego, abono y ventilación ----------
  function sprRiego(n) { // tubito de goteo para n macetas (lienzo de escena)
    return cv('riego' + n, W, H, function (l) {
      function seg(x0, y0, x1, y1) { l.lin(x0, y0, x1, y1, TEAL[3]); }
      var filas = n > 2 ? [187, 121] : [187], i;
      // contorno primero para que se lea sobre la madera y el fondo oscuro
      function tramos(f) {
        f(59, filas[filas.length - 1], 59, 187);
        filas.forEach(function (y, k) { f(59, y, (k ? n - 2 : Math.min(n, 2)) > 1 ? 129 : 89, y); });
        for (i = 0; i < n; i++) { var p = POS_MAC[i]; f(p[0] + 13, p[1] + (i < 2 ? 3 : 2), p[0] + 13, p[1] - 20); f(p[0] + 13, p[1] - 20, p[0] + 7, p[1] - 20); }
      }
      tramos(function (x0, y0, x1, y1) { l.lin(x0, y0, x1, y1, K, 3); });
      tramos(seg);
      for (i = 0; i < n; i++) { var p = POS_MAC[i]; l.r(p[0] + 6, p[1] - 21, 3, 4, K); l.r(p[0] + 7, p[1] - 20, 1, 2, AZUL[3]); l.r(p[0] + 12, p[1] + (i < 2 ? 2 : 1), 3, 3, AM); }
    });
  }
  function hacerSaco(l, x, y) { // saco abierto con pala y estrella, 20x22
    var T = R('8a5a34 b88350 d9a86c eec48a');
    l.pol([[x + 2, y + 10], [x + 17, y + 10], [x + 19, y + 21], [x, y + 21]], T);
    l.el(x + 9.5, y + 10, 8, 3, T); l.el(x + 9.5, y + 10, 6, 1.8, MADE[0], { g: 0 }); l.r(x + 5, y + 9, 3, 1, MADE[1]);
    // pala clavada: hoja ancha, mango de madera y asa
    l.pol([[x + 7, y + 4], [x + 13, y + 7], [x + 11, y + 11], [x + 7, y + 10]], GRIS, { k: 1 });
    l.lin(x + 11, y + 6, x + 15, y + 2, K, 3); l.lin(x + 11, y + 6, x + 15, y + 2, MADE[3]);
    l.lin(x + 13, y, x + 17, y + 4, K, 3); l.lin(x + 13, y, x + 17, y + 4, ROJO[2]);
    l.mat(x + 6, y + 13, ['...k...', '..kyk..', 'kkkyykk', '.kyyyk.', '..yyy..', '.kk.kk.'], { k: K, y: AM });
  }
  function hacerVentilador(l, c, r, giro) { // carcasa cuadrada centrada en (c,c)
    l.caja(c - r, c - r, r * 2, r * 2, CANA, { r: 3 });
    l.el(c, c, r - 2, r - 2, MAR[0]);
    for (var i = 0; i < 3; i++) {
      var a = giro + i * Math.PI * 2 / 3, q = r - 2.5;
      l.pol([[c, c], [c + Math.cos(a) * q, c + Math.sin(a) * q], [c + Math.cos(a + 1) * q, c + Math.sin(a + 1) * q]], TEAL, { g: 0 });
    }
    // rejilla
    for (var g = 0; g < 4; g++) { var b = g * Math.PI / 2; l.lin(Math.round(c - 0.5 + Math.cos(b) * 3), Math.round(c - 0.5 + Math.sin(b) * 3), Math.round(c - 0.5 + Math.cos(b) * (r - 2)), Math.round(c - 0.5 + Math.sin(b) * (r - 2)), GRIS[3]); }
    l.el(c, c, 2.5, 2.5, AMA);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { l.p(c + p[0] * (r - 2) - (p[0] > 0 ? 1 : 0), c + p[1] * (r - 2) - (p[1] > 0 ? 1 : 0), K); });
  }
  function sprVentilador(f) { return cv('vent' + f, 28, 28, function (l) { hacerVentilador(l, 14, 12, f * 1.05 + 0.3); }); }
  function sprManguera() { // tubo flexible del ventilador al armario
    return cv('mang', W, 40, function (l) {
      var pts = [], i;
      for (i = 0; i <= 14; i++) { var u = i / 14, m = 1 - u; pts.push([m * m * 165 + 2 * m * u * 146 + u * u * 141, m * m * 18 + 2 * m * u * 6 + u * u * 27]); }
      pts.forEach(function (p) { l.el(p[0], p[1], 4, 4, K, { g: 0 }); });
      pts.forEach(function (p, k) { l.el(p[0], p[1], 3, 3, GRIS[k & 1 ? 1 : 3], { g: 0 }); });
      l.caja(137, 25, 9, 4, NEGRO, { r: 1 });
    });
  }

  // ---------- disposición: la usan escena, zonas y puntos ----------
  var POS_MAC = [[76, 184], [116, 184], [76, 119], [116, 119]];
  function nClientes(v, n) { return n.clientela >= 4 ? 3 : n.clientela >= 1 ? 2 : 1; }
  function guardiaPos(v) {
    var g = v.guardia; if (!g) return null;
    var p = cl(g.p || 0, 0, 1);
    if (v.etapa === 2) {
      if (g.estado === 'aviso') return { x: 160, y: 126, puerta: p };
      return { x: Math.round(158 - p * 200), y: 158, puerta: 1, anda: true };
    }
    if (g.estado === 'aviso') return { x: Math.round(192 - 22 * p), y: 154 };
    return { x: Math.round(170 - p * 202), y: 156, anda: true };
  }
  function disp(v) {
    var n = v.niveles || {}, e2 = v.etapa === 2;
    var d = { n: n, e2: e2, clientes: [], plantas: (v.plantas || []).slice(0, 4) };
    d.prota = e2 ? { x: 6, y: 154 } : v.escondido ? null : { x: 70, y: 122 };
    d.mochila = e2 ? { x: 52, y: 221 } : { x: 108, y: 167 };
    d.nico = e2 ? { x: 28, y: 136 } : { x: 26, y: 136 };
    if (!v.escondido) {
      var pos = e2 ? [[162, 162], [166, 138], [140, 140]] : [[112, 157], [136, 160], [160, 158]];
      for (var i = 0; i < nClientes(v, n); i++) d.clientes.push({ x: pos[i][0], y: pos[i][1], tipo: i % 3 });
    }
    return d;
  }

  // ---------- escena ----------
  function parpadea(t, s, red) { if (red) return false; var p = 3.7 + azar(s) * 3; return ((t + azar(s + 5) * p) % p) < 0.14; }
  function resp(t, s, red) { if (red) return 0; return Math.sin(t * 1.3 + s * 2.1) > 0.72 ? 1 : 0; }
  function destello(ctx, x, y, t) {
    x |= 0; y |= 0; var g = ((t * 6) | 0) & 1 ? 3 : 2;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - g, y, g * 2 + 1, 1); ctx.fillRect(x, y - g, 1, g * 2 + 1);
    ctx.fillStyle = AM; ctx.fillRect(x - 1, y - 1, 3, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1);
  }
  function brillar(ctx, v, id, x, y, w, h) {
    var b = v.brillo && v.brillo[id]; if (!b) return;
    var t = v.reducido ? 0 : v.t;
    ctx.globalAlpha = cl(b, 0, 1);
    destello(ctx, x, y + h * 0.2, t); destello(ctx, x + w, y + h * 0.45, t + 0.17); destello(ctx, x + w * 0.35, y - 2, t + 0.33); destello(ctx, x + w * 0.7, y + h, t + 0.5);
    ctx.globalAlpha = 1;
  }
  function cuerpo(ctx, sp, x, y, r) { // la mitad de arriba respira 1 px
    ctx.drawImage(sp, 0, 0, 32, 40, x, y + r, 32, 40);
    ctx.drawImage(sp, 0, 40, 32, 20, x, y + 40, 32, 20);
  }
  function sombra(ctx, x, y, w) {
    ctx.fillStyle = 'rgba(29,27,46,0.28)'; ctx.fillRect(x - w / 2 + 2 | 0, y - 1, w - 4, 3); ctx.fillRect(x - w / 2 | 0, y, w, 1);
  }
  function dibProta(ctx, v, d, t, red) {
    var n = d.n, p = d.prota, x = p.x, y = p.y, vend = v.vendiendo != null;
    var o = { sentado: !d.e2, parpadeo: parpadea(t, 1, red), zapNuevo: n.manos > 0, gafas: n.disfraz > 0, bigote: n.disfraz >= 2 };
    if (vend) { o.brazoD = d.e2 ? [30, 36] : [29, 35]; o.parpadeo = false; }
    if (d.e2 && v.escondido) o.boca = 'o';
    if (d.e2) sombra(ctx, x + 16, y + 57, 22);
    cuerpo(ctx, spr('prota', o), x, y, vend ? 0 : resp(t, 1, red));
  }
  var ICO_PAJARO = function (ojo) {
    return cv('paj' + ojo, 14, 12, function (l) {
      l.el(7, 6, 4.5, 3.5, AZUL); l.el(4.5, 4, 3, 3, AZUL); l.pol([[9, 6], [13, 3], [13, 7]], AZUL, { k: 1 });
      l.el(7.5, 7, 2.5, 1.5, CREMA[2], { g: 0 }); l.r(0, 4, 2, 1, AM); l.r(0, 5, 2, 1, AMA[0]); if (ojo) l.p(3, 3, K); else l.r(2, 3, 2, 1, AZUL[0]);
      l.r(6, 10, 1, 2, K); l.r(8, 10, 1, 2, K);
    });
  };
  function dibujaClientes(ctx, v, d, t, red, desde, hasta) {
    for (var i = Math.min(hasta || 3, d.clientes.length) - 1; i >= (desde || 0); i--) {
      var c = d.clientes[i];
      sombra(ctx, c.x + 16, c.y + 57, 20);
      cuerpo(ctx, spr('c' + c.tipo, { parpadeo: parpadea(t, 10 + i, red) }), c.x, c.y, resp(t, 10 + i, red));
    }
  }
  function venta(ctx, v, d) {
    if (v.vendiendo == null || !d.prota || !d.clientes.length) return;
    var p = cl(v.vendiendo, 0, 1), disc = v.discreto;
    var a = { x: d.prota.x + 28, y: d.prota.y + 30 }, c = d.clientes[0], b = { x: c.x + 2, y: c.y + 30 };
    var bolsa = cv('bolsa' + (disc ? 'd' : ''), 14, 16, function (l) { hacerBolsa(l, 1, 1, disc); });
    var q = cl(p * 1.6, 0, 1), arco = Math.sin(q * Math.PI) * 18;
    ctx.drawImage(bolsa, Math.round(a.x + (b.x - a.x) * q - 6), Math.round(a.y + (b.y - a.y) * q - arco - 8));
    if (p > 0.45) {
      var r = cl((p - 0.45) / 0.55, 0, 1), mon = cv('mon', 11, 11, function (l) { hacerMoneda(l, 5.5, 5.5, 4.5); });
      ctx.drawImage(mon, Math.round(b.x + (a.x - b.x) * r - 5), Math.round(b.y - 6 + (a.y - b.y) * r - Math.sin(r * Math.PI) * 26));
    }
  }
  function hojas(ctx, t, red) {
    if (red) return;
    var T = 7.5, k = Math.floor(t / T), f = (t % T) / T;
    if (f > 0.55) return;
    var p = f / 0.55, x = (azar(k) > 0.5 ? 6 : 168) + azar(k + 2) * 18 + Math.sin(p * 9) * 6, y = 92 + p * 82;
    ctx.fillStyle = K; ctx.fillRect(x - 1 | 0, y | 0, 5, 2); ctx.fillStyle = azar(k + 4) > 0.5 ? NAR[2] : AM; ctx.fillRect(x | 0, y | 0, 3, 1);
  }

  function escena1(ctx, v, d, t, red) {
    var n = d.n, disc = !!v.discreto;
    ctx.drawImage(fondo1(), 0, 0);
    if (n.silbido > 0) {
      var salto = !red && ((t + 2) % 6.3) < 0.25 ? 2 : 0;
      ctx.drawImage(ICO_PAJARO(parpadea(t, 7, red) ? 0 : 1), 29, 54 - salto);
      brillar(ctx, v, 'silbido', 29, 54, 14, 12);
    }
    hojas(ctx, t, red);
    if (n.labia >= 5) {
      ctx.drawImage(cv('cojin', 30, 10, function (l) { l.caja(1, 1, 27, 7, ROJO, { r: 3 }); l.r(4, 4, 21, 1, AM); l.p(1, 7, AM); l.p(27, 7, AM); }), 72, 160);
    }
    var guard = guardiaPos(v);
    if (n.nico > 0) {
      sombra(ctx, d.nico.x + 14, d.nico.y + 57, 20);
      cuerpo(ctx, spr('nico', { parpadeo: parpadea(t, 3, red), silbato: n.silbido > 0 && !!guard }), d.nico.x, d.nico.y, resp(t, 3, red));
      brillar(ctx, v, 'nico', d.nico.x + 4, d.nico.y + 2, 24, 54);
    }
    if (d.prota) dibProta(ctx, v, d, t, red);
    // arbusto, con sorpresa dentro
    var arb = cv('arb', 64, 50, function (l) { hacerArbusto(l, 32, 46, 1); });
    var temblor = v.escondido && !red && ((t % 2.9) < 0.2) ? (((t * 20) | 0) & 1 ? 1 : -1) : 0;
    var ax = v.escondido ? 130 : 134;
    ctx.drawImage(arb, ax + temblor, 134);
    if (v.escondido) {
      ctx.drawImage(cv('oj' + (parpadea(t, 2, red) ? 1 : 0), 24, 8, function (l) { ojos(l, 12, 2, parpadea(t, 2, red)); }), ax + 20 + temblor, 156);
      { ctx.drawImage(cv('pies' + (n.manos > 0), 20, 6, function (l) { var r = n.manos > 0 ? ROJO : GRIS; l.caja(1, 1, 7, 3, r, { r: 1 }); l.caja(12, 1, 7, 3, r, { r: 1 }); }), ax + 22 + temblor, 179); }
    }
    if (n.labia >= 1) {
      var cart = cv('cartel', 24, 24, function (l) {
        l.caja(10, 12, 3, 11, MADE); l.caja(1, 1, 21, 15, CREMA, { r: 2 });
        hacerMoneda(l, 7, 8, 4); l.lin(13, 8, 19, 8, CO, 2); l.lin(17, 5, 20, 8, CO); l.lin(17, 12, 20, 8, CO);
      });
      ctx.drawImage(cart, 50, 171); brillar(ctx, v, 'labia', 50, 171, 24, 22);
    }
    ctx.drawImage(sprMochila(n.mochila || 0, v.almacen, disc), d.mochila.x - 20, d.mochila.y - 39);
    var mw = [12, 16, 20, 24, 28][tramoMochila(n.mochila || 0)];
    brillar(ctx, v, 'mochila', d.mochila.x - mw / 2, d.mochila.y - mw - 2, mw, mw);
    dibujaClientes(ctx, v, d, t, red);
    venta(ctx, v, d);
    if (d.prota) {
      brillar(ctx, v, 'manos', d.prota.x + 6, d.prota.y + 48, 20, 9);
      brillar(ctx, v, 'disfraz', d.prota.x + 6, d.prota.y + 9, 20, 16);
    }
    if (d.clientes.length > 1) brillar(ctx, v, 'clientela', d.clientes[1].x + 4, d.clientes[1].y + 4, 24, 52);
    if (guard) {
      var paso = guard.anda && !red ? (((v.guardia.p * 40) | 0) & 1) * 2 : 0;
      sombra(ctx, guard.x + 16, guard.y + 57, 26);
      ctx.drawImage(spr('guardia', { paso: paso }, disc), guard.x, guard.y - (paso ? 1 : 0));
      if (v.guardia.estado === 'aviso') alerta(ctx, guard.x + 6, guard.y - 16, t, red);
    }
  }
  function alerta(ctx, x, y, t, red) {
    var a = cv('alerta', 13, 16, function (l) { l.caja(1, 1, 10, 13, ROJO, { r: 3 }); l.r(5, 3, 3, 6, '#ffffff'); l.r(5, 11, 3, 2, '#ffffff'); });
    ctx.drawImage(a, cl(x, 0, 178), y - (!red && ((t * 3) | 0) & 1 ? 1 : 0));
  }

  function escena2(ctx, v, d, t, red) {
    var n = d.n, disc = !!v.discreto, i;
    ctx.drawImage(fondo2(n.armario || 0), 0, 0);
    brillar(ctx, v, 'armario', 56, 8, 80, 22);
    var luzN = cl((n.luz || 0) + 1, 1, 4), guard = guardiaPos(v);
    if (!v.escondido) {
      ctx.drawImage(sprLampara(luzN), 64, 40);
      ctx.drawImage(sprCono(luzN, 78, 66), 57, 52);
      ctx.drawImage(sprCono(luzN, 78, 58), 57, 126);
      // foquito bajo la balda
      ctx.fillStyle = K; ctx.fillRect(87, 124, 18, 3); ctx.fillStyle = LUZ[luzN].ramp[2]; ctx.fillRect(89, 126, 14, 2);
      brillar(ctx, v, 'luz', 70, 42, 52, 16);
      var tier = cl((n.maceta || 0) + 1, 1, 5);
      for (i = 0; i < d.plantas.length; i++) {
        var pos = POS_MAC[i], pl = d.plantas[i];
        ctx.drawImage(sprPlanta(pl, tier, disc), pos[0] - 20, pos[1] - 59);
        if (pl && pl.lista && !red) {
          var f = (t * 0.8 + i * 0.37) % 1;
          if (f < 0.45) destello(ctx, pos[0] - 12 + azar(i + Math.floor(t * 0.8 + i * 0.37)) * 24, pos[1] - 24 - azar(i * 3 + Math.floor(t * 0.8 + i * 0.37)) * 24, t);
        } else if (pl && pl.lista) destello(ctx, pos[0] + 11, pos[1] - 44, 0);
        brillar(ctx, v, 'maceta', pos[0] - 11, pos[1] - 16, 22, 15);
      }
      if (d.plantas.length) brillar(ctx, v, 'macetas', POS_MAC[d.plantas.length - 1][0] - 12, POS_MAC[d.plantas.length - 1][1] - 30, 24, 28);
      if (n.riego > 0 && d.plantas.length) {
        ctx.drawImage(sprRiego(d.plantas.length), 0, 0);
        if (!red) for (i = 0; i < d.plantas.length; i++) {
          var g = (t * 0.55 + i * 0.29) % 1; // una gota de vez en cuando
          if (g < 0.22) { ctx.fillStyle = '#7aa6ff'; ctx.fillRect(POS_MAC[i][0] + 7, POS_MAC[i][1] - 17 + (g * 18 | 0), 1, 2); }
        }
        brillar(ctx, v, 'riego', 59, d.plantas.length > 2 ? 100 : 165, 72, 22);
      }
    } else {
      ctx.drawImage(puertasCerradas(), 48, 32);
      ctx.fillStyle = LUZ[luzN].ramp[2]; ctx.fillRect(95, 38, 1, 8); // rendija delatora
    }
    if (n.ventilacion > 0) { // en la pared, sobre la puerta
      if (n.ventilacion >= 5) ctx.drawImage(sprManguera(), 0, 0);
      var gira = !red && ((t + 1) % 7) < 1.4;
      ctx.drawImage(sprVentilador(gira ? (t * 12 | 0) % 2 : 0), 154, 8);
      brillar(ctx, v, 'ventilacion', 156, 10, 24, 24);
    }
    if (n.abono > 0) {
      sombra(ctx, 84, 215, 22);
      ctx.drawImage(cv('saco', 22, 24, function (l) { hacerSaco(l, 1, 1); }), 73, 193);
      brillar(ctx, v, 'abono', 74, 194, 20, 21);
    }
    // puerta y guardia asomando
    if (guard && v.guardia.estado === 'aviso') {
      var ab = Math.round(6 + guard.puerta * 24);
      ctx.fillStyle = K; ctx.fillRect(161, 64, ab + 1, 121);
      ctx.fillStyle = AMA[3]; ctx.fillRect(161, 64, ab, 121);
      ctx.save(); ctx.beginPath(); ctx.rect(161, 64, ab, 121); ctx.clip();
      var sil = cv('silueta' + (disc ? 'd' : ''), 32, 60, function (l) {
        var b = new Lz(32, 60); hazGuardia(disc, {})(b);
        for (var k = 0; k < b.d.length; k++) if (b.d[k]) l.d[k] = '#4a3a5e';
      });
      var sx = Math.round(188 - guard.puerta * 28);
      ctx.drawImage(sil, sx, 128);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(sx + 12, 145, 2, 2); ctx.fillRect(sx + 19, 145, 2, 2);
      ctx.restore();
      alerta(ctx, 170, 44, t, red);
    }
    dibujaClientes(ctx, v, d, t, red, 1); // los que esperan, detrás
    if (n.yaya > 0) {
      var riega = !red && !v.escondido && ((t + 3) % 9) < 1.6;
      sombra(ctx, 154, 209, 22);
      cuerpo(ctx, spr('yaya', { parpadeo: parpadea(t, 4, red), regando: riega }), 136, 152, resp(t, 4, red));
      if (riega) { ctx.fillStyle = '#7aa6ff'; for (i = 0; i < 4; i++) ctx.fillRect(168 + (i & 1) * 2, 192 + ((i * 4 + t * 24) % 14 | 0), 1, 2); }
      brillar(ctx, v, 'yaya', 140, 158, 26, 50);
    }
    if (n.nico > 0) {
      sombra(ctx, d.nico.x + 16, d.nico.y + 57, 20);
      cuerpo(ctx, spr('nico', { parpadeo: parpadea(t, 3, red), silbato: n.silbido > 0 && !!guard }), d.nico.x, d.nico.y, resp(t, 3, red));
      brillar(ctx, v, 'nico', d.nico.x + 4, d.nico.y + 2, 24, 54);
    }
    if (n.silbido > 0) {
      ctx.drawImage(ICO_PAJARO(parpadea(t, 7, red) ? 0 : 1), 14, 62 - (!red && ((t + 2) % 6.3) < 0.25 ? 2 : 0));
      brillar(ctx, v, 'silbido', 14, 62, 14, 12);
    }
    dibProta(ctx, v, d, t, red);
    ctx.drawImage(sprMochila(n.mochila || 0, v.almacen, disc), d.mochila.x - 20, d.mochila.y - 39);
    brillar(ctx, v, 'mochila', d.mochila.x - 12, d.mochila.y - 24, 24, 22);
    if (n.labia >= 1) {
      var cart = cv('cartel2', 24, 20, function (l) { l.caja(1, 1, 21, 15, CREMA, { r: 2 }); hacerMoneda(l, 8, 8, 4); l.lin(14, 8, 19, 8, CO, 2); l.lin(17, 5, 20, 8, CO); l.lin(17, 12, 20, 8, CO); });
      ctx.drawImage(cart, 9, 132); brillar(ctx, v, 'labia', 9, 132, 22, 16);
    }
    dibujaClientes(ctx, v, d, t, red, 0, 1);
    venta(ctx, v, d);
    brillar(ctx, v, 'manos', d.prota.x + 8, d.prota.y + 50, 16, 7);
    brillar(ctx, v, 'disfraz', d.prota.x + 6, d.prota.y + 9, 20, 16);
    if (d.clientes.length > 1) brillar(ctx, v, 'clientela', d.clientes[1].x + 4, d.clientes[1].y + 4, 24, 52);
    if (v.escondido) { ctx.fillStyle = 'rgba(29,27,70,0.42)'; ctx.fillRect(0, 0, W, H); }
    if (guard && guard.anda) {
      var paso = !red ? (((v.guardia.p * 40) | 0) & 1) * 2 : 0;
      sombra(ctx, guard.x + 16, guard.y + 57, 26);
      ctx.drawImage(spr('guardia', { paso: paso }, disc), guard.x, guard.y - (paso ? 1 : 0));
    }
  }

  // escenarios de otros archivos: LUGARES[etapa] = { escena(ctx, v, t, red), zonas(v), puntos(v) }
  var LUGARES = {};
  function escena(ctx, v) {
    init();
    var red = !!v.reducido, t = red ? 0 : (v.t || 0), d;
    ctx.imageSmoothingEnabled = false;
    var ropa = v.cosmeticos && v.cosmeticos.ropa;
    ropaId = Object.prototype.hasOwnProperty.call(ROPAS, ropa) ? ropa : null;
    try {
      if (LUGARES[v.etapa]) LUGARES[v.etapa].escena(ctx, v, t, red);
      else { d = disp(v); (d.e2 ? escena2 : escena1)(ctx, v, d, t, red); }
      if (KIT.extras) KIT.extras(ctx, v, t, red); // mascota y adorno (arte-7.js)
    } finally { ropaId = null; }
  }

  function zonas(v) {
    if (LUGARES[v.etapa]) return LUGARES[v.etapa].zonas(v);
    var d = disp(v), z = [], i;
    if (d.e2 && !v.escondido) for (i = 0; i < d.plantas.length; i++) z.push({ id: 'maceta', i: i, x: POS_MAC[i][0] - 19, y: POS_MAC[i][1] - 56, w: 38, h: 58 });
    if (d.clientes.length) { var c = d.clientes[0]; z.push({ id: 'cliente', x: c.x + 3, y: c.y + 4, w: 26, h: 55 }); }
    var g = guardiaPos(v);
    if (g) {
      var r = d.e2 && v.guardia.estado === 'aviso' ? { x: 160, y: 62, w: 32, h: 124 } : { x: g.x, y: g.y + 3, w: 32, h: 55 };
      var x0 = cl(r.x, 0, W), x1 = cl(r.x + r.w, 0, W);
      if (x1 > x0) z.push({ id: 'guardia', x: x0, y: r.y, w: x1 - x0, h: r.h });
    }
    return z;
  }
  function puntos(v) {
    if (LUGARES[v.etapa]) return LUGARES[v.etapa].puntos(v);
    var d = disp(v), pr = d.prota || { x: 146, y: 122 };
    var c = d.clientes[0];
    return {
      venta: c ? { x: c.x + 8, y: c.y + 30 } : { x: pr.x + 28, y: pr.y + 32 },
      almacen: { x: d.mochila.x, y: d.mochila.y - 16 },
      macetas: d.plantas.map(function (p, i) { return d.e2 ? { x: POS_MAC[i][0], y: POS_MAC[i][1] - 30 } : { x: d.mochila.x, y: d.mochila.y - 16 }; }),
      prota: { x: pr.x + 16, y: pr.y + 18 }
    };
  }

  // ---------- iconos 24x24 ----------
  function cabezaDe(l, tipo, disc) { // recorta la cabeza del sprite de escena
    var b = new Lz(32, 60), y0;
    (tipo === 'prota' ? hazProta({}) : tipo === 'nico' ? hazNico({}) : tipo === 'yaya' ? hazYaya({}) : tipo === 'guardia' ? hazGuardia(disc, {}) : hazCliente(2, {}))(b);
    y0 = { prota: 4, nico: 0, yaya: 8, guardia: 4, cliente: 3 }[tipo];
    for (var j = 0; j < 24; j++) for (var i = 0; i < 24; i++) { var c = b.g(i + 4, j + y0); if (c) l.p(i, j, c); }
  }
  function iconoHoja(l, ramp, disc) {
    if (disc) { l.pol([[12, 2], [18, 7], [20, 13], [12, 19], [4, 13], [6, 7]], ramp, { brillo: 1 }); l.lin(12, 5, 12, 22, ramp[0]); l.lin(12, 11, 16, 8, ramp[0]); l.lin(12, 14, 8, 11, ramp[0]); }
    else { abanico(l, 12, 17, -Math.PI / 2, 13.5, ramp); l.lin(12, 17, 12, 22, K, 2); }
  }
  var ICONOS = {
    labia: function (l) { l.caja(2, 3, 20, 14, CREMA, { r: 6 }); l.pol([[6, 15], [12, 16], [4, 22]], CREMA[2], { g: 0 }); l.lin(5, 17, 4, 22, K); l.lin(4, 22, 11, 17, K); [7, 11, 15].forEach(function (x, i) { l.r(x, 9, 3, 3, [CO, AM, TQ][i]); }); },
    manos: function (l) { l.pol([[3, 8], [10, 7], [13, 12], [21, 14], [22, 18], [3, 18]], ROJO); l.caja(3, 17, 19, 4, CREMA, { r: 2 }); l.lin(9, 10, 12, 10, CR); l.lin(10, 12, 14, 12, CR); l.r(5, 14, 6, 1, CR); },
    mochila: function (l) { hacerMochila(l, 12, 22, 2, 0, false); },
    nico: function (l) { cabezaDe(l, 'nico'); },
    silbido: function (l) { l.el(9, 14, 7, 7, GRIS, { brillo: 1 }); l.caja(9, 7, 13, 7, GRIS, { r: 1 }); l.el(9, 14, 2.5, 2.5, K); l.r(12, 9, 6, 1, '#ffffff'); l.lin(19, 2, 18, 4, AM, 2); l.lin(13, 2, 13, 4, AM, 2); },
    disfraz: function (l) { l.el(7, 8, 5, 4.5, NEGRO); l.el(17, 8, 5, 4.5, NEGRO); l.r(11, 7, 3, 1, K); l.r(5, 6, 2, 2, '#7aa6ff'); l.r(15, 6, 2, 2, '#7aa6ff'); l.pol([[12, 15], [16, 14], [20, 17], [23, 15], [21, 20], [16, 20], [12, 18], [8, 20], [3, 20], [1, 15], [4, 17], [8, 14]], CAST); },
    macetas: function (l) { [[1, 11], [12, 13]].forEach(function (p) { l.pol([[p[0] + 1, p[1] + 2], [p[0] + 10, p[1] + 2], [p[0] + 8, p[1] + 9], [p[0] + 3, p[1] + 9]], R('8f3f2a c2603a e08250 f5a674')); l.caja(p[0], p[1], 11, 3, R('8f3f2a c2603a e08250 f5a674')); l.el(p[0] + 3, p[1] - 4, 2.5, 1.8, VER); l.el(p[0] + 8, p[1] - 5, 2.5, 1.8, VER); l.r(p[0] + 5, p[1] - 4, 1, 4, VER[2]); }); },
    luz: function (l) { l.el(12, 9, 7, 7, AMA, { brillo: 1 }); l.caja(9, 15, 6, 6, GRIS, { r: 1 }); l.r(9, 17, 6, 1, K); l.r(9, 19, 6, 1, K); l.lin(10, 8, 12, 12, NAR[1]); l.lin(12, 12, 14, 8, NAR[1]); l.r(8, 5, 2, 2, '#ffffff'); },
    yaya: function (l) { cabezaDe(l, 'yaya'); },
    clientela: function (l) { [[2, 8, ROJO, VER], [13, 8, AZUL, CAST], [7, 10, AMA, ROJO]].forEach(function (p, i) { var x = p[0] + 4.5, y = p[1]; l.caja(x - 5, y + 5, 11, i === 2 ? 8 : 9, p[2], { r: 4 }); l.el(x + 0.5, y + 1, 4.5, 4.5, PIEL); l.el(x + 0.5, y - 2, 4.5, 2.5, p[3], { g: 0 }); l.p(x - 1, y + 1, K); l.p(x + 2, y + 1, K); }); },
    armario: function (l) { l.caja(4, 2, 16, 19, MADE); l.r(12, 3, 1, 17, K); l.r(9, 10, 2, 3, AM); l.r(14, 10, 2, 3, AM); l.r(4, 5, 16, 1, MADE[0]); l.caja(5, 21, 3, 2, MADE); l.caja(16, 21, 3, 2, MADE); },
    colega: function (l, disc) {
      if (disc) { l.el(8, 7, 4.5, 4.5, ROJO); l.el(16, 7, 4, 4.5, VER); l.pol([[2, 9], [22, 9], [20, 22], [4, 22]], CREMA, { trama: 1 }); l.caja(7, 13, 10, 5, TEAL, { r: 1 }); }
      else { l.caja(4, 4, 16, 18, R('8fb8c4 b8dce2 e0f4f4 ffffff'), { r: 4 }); [[9, 17, 4, 3.5, VER], [15, 17, 4, 4, OLI], [12, 12, 4, 4, VER]].forEach(function (b) { l.el(b[0], b[1], b[2], b[3], b[4]); }); l.p(11, 11, NAR[2]); l.p(14, 16, NAR[2]); l.caja(5, 1, 14, 4, AZUL, { r: 1 }); l.lin(6, 8, 6, 13, '#ffffff'); }
    },
    semilla: function (l) { l.el(12, 15, 7, 6, MADE, { brillo: 1 }); l.lin(9, 13, 12, 19, MADE[0]); l.lin(13, 9, 13, 6, VER[2], 2); l.el(8.5, 5, 4, 2.5, VER); l.el(17, 4, 4, 2.5, VER); },
    moneda: function (l) { hacerMoneda(l, 12, 12, 9.5); },
    billete: function (l) { l.caja(2, 8, 20, 12, VER, { r: 1 }); l.caja(1, 5, 20, 12, R('1a8e86 3fbf8a 9bd45c d6e862'), { r: 1 }); l.el(11, 11, 4, 4, CREMA); l.r(10, 9, 2, 5, VER[1]); l.r(3, 7, 2, 2, VER[0]); l.r(17, 13, 2, 2, VER[0]); },
    hoja: function (l, disc) { iconoHoja(l, AMA, disc); l.r(19, 4, 1, 5, '#ffffff'); l.r(17, 6, 5, 1, '#ffffff'); },
    guardia: function (l, disc) { cabezaDe(l, 'guardia', disc); },
    escondite: function (l) { [[6, 7, 5, 5], [18, 7, 5, 5], [12, 5, 5, 4.5], [5, 17, 4.5, 5], [19, 17, 4.5, 5], [12, 17, 8, 6]].forEach(function (b) { l.el(b[0], b[1], b[2], b[3], VER); }); [[5, 5], [11, 3], [17, 5], [4, 15], [19, 19], [10, 20], [15, 20]].forEach(function (p) { l.r(p[0], p[1], 2, 1, VER[3]); }); l.caja(5, 11, 14, 6, K, { r: 3 }); l.r(7, 12, 4, 4, '#ffffff'); l.r(13, 12, 4, 4, '#ffffff'); l.r(9, 13, 2, 2, K); l.r(15, 13, 2, 2, K); },
    comprar: function (l) { l.lin(1, 3, 5, 4, K, 2); l.pol([[4, 5], [22, 5], [19, 15], [7, 15]], TEAL); l.r(9, 9, 9, 2, CR); l.r(12, 6, 2, 8, CR); l.lin(6, 15, 7, 17, K); l.lin(7, 17, 19, 17, K); l.el(9, 20, 2.3, 2.3, GRIS); l.el(17, 20, 2.3, 2.3, GRIS); },
    vender: function (l) { hacerMoneda(l, 14, 8, 6.5); l.pol([[1, 15], [6, 14], [11, 16], [18, 15], [22, 16], [18, 20], [7, 22], [1, 21]], PIEL); l.caja(0, 14, 5, 9, MORA); l.lin(9, 18, 14, 18, PIEL[0]); },
    sonido: function (l) { l.pol([[3, 9], [7, 9], [13, 3], [13, 21], [7, 15], [3, 15]], AMA); l.lin(16, 8, 18, 11, K, 2); l.lin(18, 11, 18, 13, K, 2); l.lin(18, 13, 16, 16, K, 2); l.lin(19, 4, 22, 9, K, 2); l.lin(22, 9, 22, 15, K, 2); l.lin(22, 15, 19, 20, K, 2); },
    silencio: function (l) { l.pol([[3, 9], [7, 9], [13, 3], [13, 21], [7, 15], [3, 15]], GRIS); l.lin(16, 9, 22, 15, K, 4); l.lin(22, 9, 16, 15, K, 4); l.lin(16, 9, 22, 15, CO, 2); l.lin(22, 9, 16, 15, CO, 2); },
    prota: function (l) { cabezaDe(l, 'prota'); },
    cliente: function (l) { cabezaDe(l, 'cliente'); },
    riego: function (l) {
      l.el(12, 21, 8, 2.5, MADE); l.caja(10, 10, 4, 11, GRIS); l.caja(7, 6, 10, 5, TEAL, { r: 2 }); l.caja(10, 3, 4, 3, AMA, { r: 1 });
      [[3, 5], [1, 10], [3, 15], [19, 5], [21, 10], [19, 15]].forEach(function (p) { l.pol([[p[0] + 1, p[1] - 1], [p[0] + 3, p[1] + 2], [p[0] + 1, p[1] + 4], [p[0] - 1, p[1] + 2]], AZUL[3]); l.p(p[0], p[1] + 1, '#ffffff'); });
    },
    abono: function (l) { hacerSaco(l, 2, 1); },
    ventilacion: function (l) { hacerVentilador(l, 12, 11, 0.3); },
    candado: function (l) { l.el(12, 9, 7, 7, GRIS); l.el(12, 9, 3.5, 3.5, K, { g: 0 }); for (var j = 6; j < 12; j++) for (var i = 9; i < 15; i++) if (l.g(i, j) === K && (i - 11.5) * (i - 11.5) + (j - 9) * (j - 9) < 12) l.d[j * 24 + i] = undefined; l.caja(4, 10, 16, 12, AMA, { r: 2, brillo: 1 }); l.el(12, 15, 2, 2, K, { g: 0 }); l.r(11, 16, 2, 3, K); }
  };
  [1, 2, 3, 4, 5].forEach(function (n) {
    ICONOS['maceta' + n] = function (l) { hacerMaceta(l, 1, 6, n); };
  });
  [1, 2, 3, 4].forEach(function (n) {
    ICONOS['luz' + n] = function (l) {
      if (n === 1) { l.lin(12, 0, 12, 5, K); l.caja(9, 4, 6, 5, GRIS, { r: 1 }); l.el(12, 15, 6.5, 7, AMA, { brillo: 1 }); l.r(9, 12, 2, 3, '#ffffff'); }
      else if (n === 2) { l.lin(5, 2, 5, 8, K); l.lin(18, 2, 18, 8, K); l.caja(1, 7, 22, 4, GRIS, { r: 1 }); l.caja(2, 11, 20, 6, R('bab7ce d8f0ff ffffff ffffff'), { r: 3 }); l.r(5, 19, 1, 3, '#7aa6ff'); l.r(12, 19, 1, 4, '#7aa6ff'); l.r(18, 19, 1, 3, '#7aa6ff'); }
      else if (n === 3) { l.lin(12, 1, 12, 7, K); l.caja(1, 7, 22, 9, NEGRO, { r: 2 }); [3, 8, 13, 18].forEach(function (x, i) { l.r(x, 12, 3, 3, i % 2 ? '#7aa6ff' : '#ff9db0'); l.p(x, 12, '#ffffff'); l.r(x + 1, 18, 1, 4, i % 2 ? '#7aa6ff' : '#ff9db0'); }); }
      else { l.el(12, 12, 6.5, 6.5, NAR, { brillo: 1 }); l.el(11, 11, 3.5, 3.5, '#ffe58a', { g: 0 }); [[12, 1, 12, 3], [12, 21, 12, 23], [1, 12, 3, 12], [21, 12, 23, 12], [4, 4, 6, 6], [18, 18, 20, 20], [4, 20, 6, 18], [18, 6, 20, 4]].forEach(function (p) { l.lin(p[0], p[1], p[2], p[3], AMA[2], 2); }); }
    };
  });
  VARIS.forEach(function (id) {
    ICONOS[id] = function (l, disc) {
      var v = VAR[id];
      if (disc) {
        hortaliza(l, 12, 12, 7, v); l.el(9, 4.5, 3.5, 2, VER); l.el(16, 4.5, 3.5, 2, VER);
      } else {
        abanico(l, 9, 18, Math.PI * 0.82, 9, v.hoja); abanico(l, 15, 18, Math.PI * 0.18, 9, v.hoja);
        l.el(12, 12, 6, 9.5, v.flor, { brillo: 1, trama: 1 }); l.el(8, 15, 3, 4, v.flor); l.el(16, 14, 3, 4, v.flor);
        [[10, 6], [13, 9], [11, 13], [14, 16], [9, 17]].forEach(function (p) { l.p(p[0], p[1], v.flor[3]); l.p(p[0] + 1, p[1] + 1, v.flor[0]); });
        [[12, 5], [15, 11], [8, 12], [12, 18]].forEach(function (p) { l.p(p[0], p[1], NAR[2]); });
      }
    };
  });
  function sorpresa(l) {
    l.caja(3, 8, 18, 14, MORA); l.caja(2, 5, 20, 5, MORA, { r: 1 }); l.r(10, 6, 4, 15, AM); l.el(8, 3.5, 3, 2.5, AMA); l.el(16, 3.5, 3, 2.5, AMA);
  }
  function sprite(id, o) {
    var disc = !!(o && o.discreto), fn = Object.prototype.hasOwnProperty.call(ICONOS, id) ? ICONOS[id] : null;
    if (!fn) return cv('ic?', 24, 24, sorpresa);
    return cv('ic' + id + (disc ? 'd' : ''), 24, 24, function (l) { fn(l, disc); });
  }

  // ---------- viñetas ----------
  // busto de 64x66: cabeza centrada en (32,28)
  function ojo(l, x, y, mx, my, tipo, piel) {
    if (tipo === 'cerrado') { l.lin(x - 4, y, x - 2, y + 2, K); l.lin(x - 2, y + 2, x + 2, y + 2, K); l.lin(x + 2, y + 2, x + 4, y, K); return; }
    l.el(x, y, 4.5, 4.5, '#ffffff');
    l.r(x - 1 + mx, y - 1 + my, 3, 4, K); l.p(x - 1 + mx, y - 1 + my, '#ffffff');
    if (tipo === 'medio') { l.r(x - 5, y - 6, 11, 5, piel[1]); l.r(x - 4, y - 1, 9, 1, K); }
  }
  function busto(l, q, o) {
    o = o || {};
    var piel = q === 'nico' ? PIEL2 : PIEL, mx = o.mx || 0, my = o.my || 0, y = 28;
    var ropa = q === 'prota' ? MORA : q === 'nico' ? TEAL : q === 'yaya' ? ROSA : o.disc ? NEGRO : MAR;
    if (q === 'prota') l.el(32, 26, 25, 25, ropa, { trama: 1 });
    if (q === 'yaya') l.el(32, 7, 10, 8, CANA);
    // hombros
    l.caja(q === 'guardia' ? 2 : 8, 46, q === 'guardia' ? 60 : 48, 30, ropa, { r: 16, trama: 1 });
    l.caja(26, 40, 12, 12, piel);
    l.el(32, y, q === 'guardia' ? 20 : 17, 18, piel, { trama: 1 });
    if (q !== 'prota') { l.el(q === 'guardia' ? 12 : 15, y + 3, 3.5, 5, piel); l.el(q === 'guardia' ? 52 : 49, y + 3, 3.5, 5, piel); }
    // ojos, nariz y boca
    var oj = o.ojos || 'abierto';
    ojo(l, 24, y, mx, my, oj, piel); ojo(l, 40, y, mx, my, oj, piel);
    var ce = o.cejas || 'normal', cc = q === 'yaya' ? CANA[0] : q === 'nico' ? NEGRO[0] : CAST[0];
    var c1 = ce === 'enfado' ? [-10, -6] : ce === 'pena' ? [-6, -10] : ce === 'alta' ? [-11, -11] : [-8, -8];
    l.lin(19, y + c1[0], 28, y + c1[1], cc, 2); l.lin(36, y + c1[1], 45, y + c1[0], cc, 2);
    l.lin(33, y + 3, 34, y + 6, piel[0]); l.lin(31, y + 7, 34, y + 7, piel[0]);
    var b = o.boca || 'sonrisa';
    if (b === 'sonrisa') { l.lin(27, y + 10, 30, y + 12, K); l.lin(30, y + 12, 35, y + 12, K); l.lin(35, y + 12, 38, y + 9, K); }
    else if (b === 'risa') { l.pol([[25, y + 9], [39, y + 9], [36, y + 14], [28, y + 14]], '#8f2a3c'); l.r(27, y + 9, 11, 2, '#ffffff'); }
    else if (b === 'pena') { l.lin(27, y + 13, 30, y + 11, K); l.lin(30, y + 11, 34, y + 11, K); l.lin(34, y + 11, 37, y + 13, K); }
    else if (b === 'o') l.el(32, y + 12, 3.5, 3.5, '#8f2a3c');
    else l.lin(27, y + 11, 37, y + 11, K);
    if (o.colorete) { l.el(19, y + 7, 3, 1.5, ROSA[2], { g: 0 }); l.el(45, y + 7, 3, 1.5, ROSA[2], { g: 0 }); }
    if (q === 'prota') {
      l.forma(10, 2, 54, 30, function (a, b) { var u = (a - 32) / 21, v = (b - 27) / 23; return u * u + v * v <= 1 && b < 14 + Math.pow(Math.abs(a - 32) / 17, 3) * 12; }, ropa, { trama: 1 });
      l.pol([[20, 17], [24, 11], [42, 11], [46, 17], [40, 16], [37, 19], [32, 15], [27, 17]], CAST);
      l.caja(17, 46, 30, 7, ropa, { r: 3 });
      l.lin(26, 53, 25, 62, K, 3); l.lin(26, 53, 25, 62, CR); l.lin(38, 53, 39, 62, K, 3); l.lin(38, 53, 39, 62, CR);
    } else if (q === 'nico') {
      l.r(15, 20, 3, 12, NEGRO[1]); l.r(46, 20, 3, 12, NEGRO[1]);
      l.forma(13, 3, 51, 18, function (a, b) { var u = (a - 32) / 18.5, v = (b - 18) / 15; return u * u + v * v <= 1 && b < 18; }, NAR, { trama: 1 });
      l.caja(44, 13, 17, 6, NAR, { r: 2 }); l.caja(14, 16, 36, 3, NAR, { r: 1 }); l.el(32, 4, 2.5, 2, NAR);
      l.lin(16, 50, 46, 66, K, 6); l.lin(16, 50, 46, 66, AMA[1], 4); l.lin(24, 47, 32, 54, K); l.lin(40, 47, 32, 54, K);
    } else if (q === 'yaya') {
      l.forma(13, 6, 51, 34, function (a, b) { var u = (a - 32) / 19, v = (b - 27) / 20; return u * u + v * v <= 1 && b < 17 + Math.pow(Math.abs(a - 32) / 15, 4) * 10; }, CANA, { trama: 1 });
      l.lin(32, 9, 26, 15, CANA[0]); l.lin(33, 9, 42, 16, CANA[0]);
      [24, 40].forEach(function (x) { l.lin(x - 6, y - 5, x + 6, y - 5, AZUL[0]); l.lin(x - 6, y + 6, x + 6, y + 6, AZUL[0]); l.lin(x - 7, y - 4, x - 7, y + 5, AZUL[0]); l.lin(x + 7, y - 4, x + 7, y + 5, AZUL[0]); });
      l.lin(31, y - 2, 33, y - 2, AZUL[0]);
      [[14, 58], [23, 52], [42, 55], [50, 62], [31, 62]].forEach(function (p) { l.r(p[0], p[1], 3, 1, CR); l.r(p[0] + 1, p[1] - 1, 1, 3, CR); l.p(p[0] + 1, p[1], AM); });
    } else {
      // bigotón y gorra del guardia
      l.pol([[32, y + 8], [40, y + 6], [47, y + 10], [53, y + 7], [51, y + 15], [43, y + 17], [36, y + 14], [32, y + 12], [28, y + 14], [21, y + 17], [13, y + 15], [11, y + 7], [17, y + 10], [24, y + 6]], CAST, { trama: 1 });
      l.el(32, y + 4, 4.5, 4, ROSA);
      l.pol([[12, 4], [32, 0], [52, 4], [50, 15], [14, 15]], ropa, { brillo: 1 });
      l.r(14, 11, 37, 4, o.disc ? NAR[2] : AM); l.caja(12, 15, 41, 4, NEGRO, { r: 2 });
      l.el(32, 8, 4, 4, o.disc ? CREMA : AMA, { brillo: 1 });
      if (o.disc) { l.pol([[8, 50], [22, 46], [32, 64], [42, 46], [56, 50], [60, 76], [4, 76]], NAR); l.r(5, 60, 54, 3, '#d0d0e2'); }
      else { l.pol([[24, 47], [32, 54], [40, 47], [36, 62], [28, 62]], CREMA, { g: 0 }); l.lin(32, 51, 32, 64, K, 4); l.r(12, 55, 8, 6, AM); l.p(14, 57, CR); }
    }
  }
  function sBusto(q, o) {
    return cv('bu' + q + JSON.stringify(o), 64, 66, function (l) { busto(l, q, o); });
  }
  function sLz(clave, w, h, fn) { return cv('vi' + clave, w, h, fn); }
  function mano(l, x, y, manga) { l.caja(x - 3, y + 5, 14, 16, manga, { r: 4 }); l.caja(x - 4, y - 3, 16, 10, PIEL, { r: 4 }); l.lin(x + 1, y - 1, x + 1, y + 3, PIEL[0]); l.lin(x + 5, y - 1, x + 5, y + 3, PIEL[0]); }
  function sMoneda(r) { return sLz('mon' + r, r * 2 + 3, r * 2 + 3, function (l) { hacerMoneda(l, r + 1.5, r + 1.5, r); }); }
  function sBolsaG(disc) {
    return sLz('bg' + disc, 26, 30, function (l) {
      if (disc) {
        l.el(9, 7, 6, 6, ROJO); l.el(18, 7, 5, 6, VER); l.pol([[1, 10], [25, 10], [22, 29], [4, 29]], CREMA, { trama: 1 }); l.caja(7, 16, 12, 7, TEAL, { r: 2 });
      } else {
        l.caja(2, 5, 22, 24, R('8fb8c4 b8dce2 e0f4f4 ffffff'), { r: 6 });
        [[9, 22, 6, 5, VER], [17, 22, 6, 6, OLI], [13, 16, 6, 6, VER], [8, 15, 4, 4, OLI]].forEach(function (b) { l.el(b[0], b[1], b[2], b[3], b[4], { trama: 1 }); });
        l.p(12, 14, NAR[2]); l.p(17, 20, NAR[2]); l.p(9, 23, NAR[2]); l.caja(3, 2, 20, 5, AZUL, { r: 1 }); l.lin(5, 10, 5, 18, '#ffffff', 2);
      }
    });
  }
  function sCorazon(n) { return sLz('cor' + n, 17, 15, function (l) { var s = n ? 1 : 0.75; l.el(8 - 3.3 * s, 6, 4 * s, 4 * s, ROJO, { g: 0 }); l.el(8 + 3.3 * s, 6, 4 * s, 4 * s, ROJO, { g: 0 }); l.pol([[8 - 7.2 * s, 7], [8 + 7.2 * s, 7], [8, 7 + 7 * s]], ROJO, { g: 0 }); var b = new Lz(17, 15); b.pon(l, 0, 0); for (var j = 0; j < 15; j++) for (var i = 0; i < 17; i++) if (!b.g(i, j) && (b.g(i - 1, j) || b.g(i + 1, j) || b.g(i, j - 1) || b.g(i, j + 1))) l.p(i, j, K); l.r(8 - 4 * s | 0, 4, 2, 2, ROJO[3]); }); }
  function chispa(q, x, y) { q.drawImage(sLz('chispa', 9, 9, function (l) { l.r(4, 0, 1, 9, '#ffffff'); l.r(0, 4, 9, 1, '#ffffff'); l.r(3, 3, 3, 3, '#ffffff'); }), x | 0, y | 0); }
  function sArmarioV(abierto, disc) {
    return sLz('arm' + abierto + disc, 56, 74, function (l) {
      l.caja(6, 8, 44, 62, MADE, { k: 3, trama: 1 }); l.caja(3, 3, 50, 7, MADE, { r: 2 }); l.caja(8, 69, 7, 5, MADE); l.caja(41, 69, 7, 5, MADE);
      if (abierto) {
        l.r(11, 13, 34, 52, '#2c2440'); l.r(11, 13, 34, 1, K);
        l.pol([[11, 22], [45, 22], [45, 65], [11, 65]], '#4a3a5e', { g: 0 });
        l.lin(28, 13, 28, 17, K); l.el(28, 21, 4, 4.5, AMA, { brillo: 1 });
        l.pol([[25, 24], [31, 24], [41, 64], [15, 64]], '#8a6a5e', { g: 0 });
        l.pol([[26, 25], [30, 25], [35, 64], [21, 64]], '#b08a60', { g: 0 });
        hacerMaceta(l, 17, 50, 2); hacerPlanta(l, 28, 50, 'parque', 1, disc);
        l.pol([[6, 8], [0, 13], [0, 73], [6, 69]], MADE); l.pol([[50, 8], [55, 13], [55, 73], [50, 69]], MADE);
      } else {
        l.r(28, 11, 1, 57, K); l.caja(11, 14, 14, 24, MADE, { r: 2 }); l.caja(32, 14, 14, 24, MADE, { r: 2 }); l.caja(11, 42, 14, 22, MADE, { r: 2 }); l.caja(32, 42, 14, 22, MADE, { r: 2 });
        l.r(24, 36, 2, 7, AM); l.r(31, 36, 2, 7, AM); l.lin(14, 46, 20, 54, K); l.lin(20, 54, 18, 60, K);
        l.lin(6, 10, 14, 10, CANA[1]); l.lin(6, 10, 14, 18, CANA[0]); l.lin(10, 10, 9, 15, CANA[0]);
      }
    });
  }
  function sBancoV() {
    return sLz('banco', 112, 44, function (l) {
      l.caja(10, 0, 6, 44, NEGRO); l.caja(96, 0, 6, 44, NEGRO);
      [2, 13].forEach(function (y) { l.caja(2, y, 108, 9, MADE, { r: 3 }); l.r(12, y + 3, 2, 2, K); l.r(98, y + 3, 2, 2, K); });
      l.caja(0, 27, 112, 8, MADE, { r: 2 }); l.caja(0, 35, 112, 5, MADE, { r: 1 });
    });
  }
  // cada viñeta pinta sobre un escenario de 112x80
  var VINETAS = {
    intro1: [MO, function (q, t, disc) {
      q.drawImage(sBancoV(), 0, 38);
      var r = Math.sin(t * 1.6) > 0.4 ? 1 : 0;
      q.drawImage(sBusto('prota', { boca: 'pena', cejas: 'pena', my: 2, disc: disc }), 24, 13 + r);
      var bols = sLz('bolsillo', 26, 26, function (l) { l.pol([[7, 2], [19, 2], [23, 17], [16, 14], [9, 19], [3, 14]], CANA, { trama: 1 }); l.lin(9, 4, 17, 4, CANA[0]); mano(l, 8, 17, MORA); });
      q.drawImage(bols, 7, 43); q.drawImage(bols, 79, 43);
      var polilla = sLz('polilla', 15, 11, function (l) { l.el(4, 4, 3.5, 3, CREMA); l.el(11, 4, 3.5, 3, CREMA); l.el(7.5, 6, 1.5, 3.5, MADE); });
      q.drawImage(polilla, 88 + Math.round(Math.sin(t * 2.3) * 4), 26 + Math.round(Math.sin(t * 3.1) * 3));
      q.fillStyle = CR; [[84, 45], [87, 41], [92, 39]].forEach(function (p) { q.fillRect(p[0], p[1], 2, 1); });
    }],
    intro2: [TQ, function (q, t, disc) {
      q.drawImage(sBusto('nico', { boca: 'risa', cejas: 'alta', mx: 2, disc: disc }), -4, 10);
      q.drawImage(sBusto('prota', { boca: 'o', cejas: 'alta', mx: -2, my: 1, disc: disc }), 57, 14);
      var br = sLz('brazoN', 40, 30, function (l) { l.tubo(3, 16, 22, 18, TEAL, 9); l.caja(20, 11, 13, 12, PIEL2, { r: 4 }); });
      var y = Math.round(Math.sin(t * 2) * 1);
      q.drawImage(br, 20, 44 + y); q.drawImage(sBolsaG(disc), 44, 43 + y);
      q.drawImage(sLz('dedo', 12, 8, function (l) { l.caja(1, 1, 9, 5, PIEL2, { r: 2 }); }), 43, 59 + y);
      if (Math.sin(t * 3) > -0.3) chispa(q, 66, 43);
    }],
    intro3: [AM, function (q, t, disc) {
      q.drawImage(sBusto('prota', { boca: 'risa', cejas: 'alta', colorete: true, mx: 1, disc: disc }), 12, 13);
      var br = sLz('brazoP', 46, 36, function (l) { l.tubo(4, 26, 26, 18, MORA, 9); l.caja(24, 11, 14, 12, PIEL, { r: 4 }); });
      q.drawImage(br, 46, 45); q.drawImage(sBolsaG(disc), 70, 30);
      q.drawImage(sLz('dedoP', 12, 8, function (l) { l.caja(1, 1, 9, 5, PIEL, { r: 2 }); }), 68, 55);
      [[4, 24, 7], [12, 4, 5], [84, 8, 6], [99, 30, 5], [96, 58, 7], [5, 52, 5]].forEach(function (p, i) {
        q.drawImage(sMoneda(p[2]), p[0], p[1] + Math.round(Math.sin(t * 2.4 + i * 1.7) * 2));
      });
      chispa(q, 74, 18); chispa(q, 20, 16);
    }],
    guardia: [CO, function (q, t, disc) {
      var r = Math.round(Math.sin(t * 1.5) * 1);
      q.drawImage(sBusto('guardia', { boca: 'nada', cejas: 'enfado', ojos: 'medio', mx: -2, disc: disc }), 24 + r, 4, 80, 82);
      var seto = sLz('esquina', 48, 84, function (l) {
        l.caja(20, 14, 18, 76, MADE, { k: 4, trama: 1 }); l.lin(26, 30, 26, 48, MADE[0]); l.lin(31, 40, 31, 76, MADE[0]);
        [[28, 15, 18, 12], [38, 25, 9, 9], [16, 16, 13, 10]].forEach(function (b) { l.el(b[0], b[1], b[2], b[3], VER, { trama: 1 }); });
      });
      q.drawImage(seto, 68, 0);
      q.drawImage(sLz('dedosG', 16, 24, function (l) { [2, 9, 16].forEach(function (y) { l.caja(2, y, 12, 6, PIEL, { r: 2 }); }); }), 82, 46);
      var excl = sLz('excl', 14, 30, function (l) { l.pol([[1, 1], [13, 1], [10, 19], [4, 19]], AMA, { brillo: 1 }); l.el(7, 25, 4, 4, AMA, { brillo: 1 }); });
      q.drawImage(excl, 6, 14 - r); q.drawImage(excl, 21, 24 + r, 10, 22);
    }],
    multa: [AZ, function (q, t, disc) {
      q.drawImage(sBusto('guardia', { boca: 'nada', cejas: 'enfado', my: 2, disc: disc }), -6, 2);
      q.drawImage(sBusto('prota', { boca: 'pena', cejas: 'pena', mx: -2, my: 1, disc: disc }), 54, 14);
      var papel = sLz('multa', 58, 40, function (l) {
        l.pol([[1, 2], [15, 0], [20, 14], [30, 24], [44, 26], [56, 22], [57, 33], [44, 39], [26, 36], [12, 24], [4, 14]], CREMA);
        [[4, 6, 13, 5], [7, 11, 16, 10], [11, 16, 18, 16], [15, 22, 24, 22], [22, 28, 31, 29], [33, 32, 42, 32], [46, 32, 53, 29]].forEach(function (p) { l.lin(p[0], p[1], p[2], p[3], GRIS[1]); });
        l.lin(6, 3, 12, 2, CO, 2);
      });
      var y = Math.round(Math.sin(t * 2) * 1);
      q.drawImage(papel, 32, 49 + y);
      q.drawImage(sLz('manoG', 20, 22, function (l) { mano(l, 6, 5, disc ? NEGRO : MAR); }), 22, 46 + y);
      var gota = sLz('gota', 8, 11, function (l) { l.pol([[4, 1], [7, 7], [4, 10], [1, 7]], AZUL, { k: 1 }); l.p(3, 6, '#ffffff'); });
      q.drawImage(gota, 70, 46 + Math.round((t * 6) % 7)); q.drawImage(gota, 104, 24);
    }],
    esquiva: [TQ, function (q, t, disc) {
      var g = sBusto('guardia', { boca: 'o', cejas: 'alta', mx: 3, my: -2, ojos: 'abierto', disc: disc });
      q.drawImage(g, 50, 9 + (Math.sin(t * 2) > 0.5 ? 1 : 0));
      var arb = sLz('arbV', 80, 58, function (l) {
        hacerArbusto(l, 40, 55, 1.25);
        ojos(l, 40, 30, false);
      });
      var tem = (t % 2.6) < 0.2 ? 1 : 0;
      q.drawImage(arb, -8 + tem, 24);
      var nota = sLz('nota', 10, 13, function (l) { l.el(3.5, 9.5, 2.8, 2.3, CREMA); l.r(5, 2, 2, 8, K); l.lin(6, 2, 8, 5, K, 2); });
      q.drawImage(nota, 98, 10 + Math.round(Math.sin(t * 2.5) * 2)); q.drawImage(nota, 86, 1 - Math.round(Math.sin(t * 2.5) * 2));
    }],
    etapa2a: [MO, function (q, t, disc) {
      q.drawImage(sArmarioV(false, disc), 50, 4);
      q.drawImage(sBusto('prota', { boca: 'risa', cejas: 'alta', colorete: true, mx: 3, my: -1, disc: disc }), -3, 15);
      [[36, 8, 1], [97, 14, 0], [42, 26, 0], [99, 44, 1]].forEach(function (p, i) {
        q.drawImage(sCorazon(p[2]), p[0], p[1] + Math.round(Math.sin(t * 2.2 + i * 2) * 2));
      });
    }],
    etapa2b: [AM, function (q, t, disc) {
      q.drawImage(sArmarioV(true, disc), 28, 3);
      chispa(q, 14, 14); if (Math.sin(t * 2.5) > 0) chispa(q, 94, 30); chispa(q, 90, 6); if (Math.sin(t * 2.5 + 2) > 0) chispa(q, 16, 52);
      q.fillStyle = K; [[20, 34, 7, 2], [22, 24, 5, 2], [85, 48, 7, 2], [86, 58, 5, 2]].forEach(function (p) { q.fillRect(p[0], p[1], p[2], p[3]); });
    }],
    yaya: [CO, function (q, t, disc) {
      var r = Math.sin(t * 1.4) > 0.5 ? 1 : 0;
      q.drawImage(sBusto('yaya', { boca: 'nada', cejas: 'enfado', ojos: 'medio', mx: -1, disc: disc }), 14, 11 + r);
      var reg = sLz('regadera', 48, 38, function (l) {
        l.el(31, 12, 12, 9, TEAL); l.el(31, 12, 8, 5.5, K, { g: 0 }); for (var j = 6; j < 19; j++) for (var i = 24; i < 39; i++) if (l.g(i, j) === K && Math.pow((i + 0.5 - 31) / 7, 2) + Math.pow((j + 0.5 - 12) / 4.5, 2) < 1) l.d[j * 48 + i] = undefined;
        l.tubo(22, 24, 6, 11, TEAL, 5); l.el(5.5, 9, 4.5, 4.5, TEAL); l.p(4, 7, K); l.p(7, 9, K); l.p(4, 11, K);
        l.caja(18, 15, 26, 21, TEAL, { r: 4, trama: 1 }); l.r(19, 20, 24, 2, TEAL[3]); l.el(31, 29, 3.5, 3.5, AMA);
        l.caja(37, 22, 10, 9, PIEL, { r: 3 });
      });
      q.drawImage(reg, 61, 40);
      var f = (t * 12) % 8;
      q.fillStyle = K; [[64, 55], [60, 59], [66, 62]].forEach(function (p) { q.fillRect(p[0] - 1, p[1] + f - 1 | 0, 4, 5); });
      q.fillStyle = '#7aa6ff'; [[64, 55], [60, 59], [66, 62]].forEach(function (p) { q.fillRect(p[0], p[1] + f | 0, 2, 3); });
    }],
    vuelta: [MO, function (q, t, disc) {
      q.drawImage(sBancoV(), 0, 30);
      var r = Math.sin(t * 1.5) > 0.3 ? 1 : 0;
      var dorm = sLz('dorm', 64, 66, function (l) { busto(l, 'prota', { boca: 'o', cejas: 'normal', ojos: 'cerrado', disc: disc }); });
      q.drawImage(dorm, 2, 13 + r);
      var monton = sLz('monton', 56, 42, function (l) {
        [[5, 0, 6], [4, 1, 5], [3, 2, 4], [2, 3, 3], [1, 4, 2]].forEach(function (f) {
          for (var i = 0; i < f[0]; i++) hacerMoneda(l, 8 + f[1] * 5 + i * 10, 35 - f[1] * 7, 6);
        });
        l.caja(33, 22, 20, 10, VER, { r: 1 }); l.el(43, 27, 3, 3, CREMA, { g: 0 });
      });
      q.drawImage(monton, 56, 39);
      var burb = sLz('burbuja', 22, 22, function (l) { l.el(11, 11, 9, 9, R('7aa6ff b8dce2 e0f4f4 ffffff'), { brillo: 1 }); l.r(6, 6, 3, 3, '#ffffff'); });
      var s = Math.round(12 + Math.sin(t * 1.5) * 5);
      q.drawImage(burb, 38, 52 - (s >> 1) + r, s, s);
      q.drawImage(sLz('luna', 18, 18, function (l) { l.el(9, 9, 7, 7, AMA, { brillo: 1 }); for (var j = 0; j < 18; j++) for (var i = 0; i < 18; i++) if (Math.pow(i - 12.5, 2) + Math.pow(j - 7, 2) < 36) l.d[j * 18 + i] = undefined; }), 88, 4);
      chispa(q, 74, 12); chispa(q, 104, 28);
    }]
  };
  var RAYO = { '#6a4cff': '#7d62ff', '#1fb5a3': '#2dc6b3', '#ffc83d': '#ffd561', '#ff5a4e': '#ff6f64', '#2f6bff': '#457cff' };
  function vineta(ctx, w, h, id, o) {
    init();
    o = o || {};
    var def = Object.prototype.hasOwnProperty.call(VINETAS, id) ? VINETAS[id] : null;
    var fondo = def ? def[0] : MO, t = o.reducido ? 0 : (o.t || 0), disc = !!o.discreto, i;
    var u = Math.min(w, h), m = Math.max(2, Math.round(u * 0.018)), so = Math.max(2, Math.round(u * 0.028));
    var x0 = m, y0 = m, iw = w - m * 2 - so, ih = h - m * 2 - so;
    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = K; ctx.fillRect(x0 + so, y0 + so, iw, ih);
    ctx.fillStyle = fondo; ctx.fillRect(x0, y0, iw, ih);
    ctx.beginPath(); ctx.rect(x0, y0, iw, ih); ctx.clip();
    // rayos
    var cx = x0 + iw / 2, cy = y0 + ih * 0.52, rad = iw + ih;
    ctx.fillStyle = RAYO[fondo];
    for (i = 0; i < 12; i++) {
      var a = i * Math.PI / 6 + t * 0.03;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); ctx.lineTo(cx + Math.cos(a + Math.PI / 12) * rad, cy + Math.sin(a + Math.PI / 12) * rad);
      ctx.fill();
    }
    // trama de puntos
    var paso = Math.max(5, u / 30);
    ctx.fillStyle = 'rgba(29,27,46,0.10)';
    for (var j = 0; j < 7; j++) for (var px = (j % 2) * paso / 2; px < iw + paso; px += paso) {
      ctx.beginPath(); ctx.arc(x0 + px, y0 + ih - j * paso * 0.9, Math.max(0.6, paso * (0.4 - j * 0.05)), 0, Math.PI * 2); ctx.fill();
    }
    // dibujo en píxeles
    var k = Math.min(iw / 112, ih * 1.12 / 80); // llena el ancho, recortando como mucho un poco de cielo
    var escen = cache.escenario || (cache.escenario = lienzoCanvas(112, 80)), q = escen.getContext('2d');
    q.clearRect(0, 0, 112, 80);
    q.imageSmoothingEnabled = false;
    if (def) def[1](q, t, disc); else q.drawImage(sprite('?'), 32, 16, 48, 48);
    ctx.imageSmoothingEnabled = false;
    var dw = Math.round(112 * k), dh = Math.round(80 * k), dx = Math.round(x0 + (iw - dw) / 2), dy = Math.round(y0 + ih - dh);
    ctx.drawImage(escen, dx, dy, dw, dh);
    ctx.restore();
    ctx.lineWidth = Math.max(2, Math.round(u * 0.016)); ctx.strokeStyle = K; ctx.lineJoin = 'round';
    ctx.strokeRect(x0, y0, iw, ih);
  }

  var listo = false;
  function init() {
    if (listo) return;
    listo = true;
    fondo1(); fondo2(0); puertasCerradas();
    ['prota', 'nico', 'yaya', 'guardia', 'c0', 'c1', 'c2'].forEach(function (s) { spr(s, s === 'guardia' ? { paso: 0 } : { parpadeo: false }); });
    Object.keys(ICONOS).forEach(function (id) { sprite(id); });
  }

  // herramientas para los demás archivos de arte
  var KIT = { ropaProta: ropaProta, W: W, H: H, K: K, PIEL: PIEL, PIEL2: PIEL2, CAST: CAST, NEGRO: NEGRO, CANA: CANA, ROJO: ROJO, NAR: NAR, AMA: AMA, VER: VER, OLI: OLI, OSC: OSC, PAL: PAL, TEAL: TEAL, AZUL: AZUL, MAR: MAR, MORA: MORA, ROSA: ROSA, MADE: MADE, GRIS: GRIS, CREMA: CREMA, CR: CR, AM: AM, CO: CO, TQ: TQ, MO: MO, AZ: AZ, Lz: Lz, cv: cv, azar: azar, cl: cl, R: R, cara: cara, persona: persona, hazProta: hazProta, hazNico: hazNico, hazYaya: hazYaya, hazCliente: hazCliente, hazGuardia: hazGuardia, spr: spr, hacerMaceta: hacerMaceta, sprPlanta: sprPlanta, sprMochila: sprMochila, tramoMochila: tramoMochila, hacerBolsa: hacerBolsa, hacerMoneda: hacerMoneda, hacerArbusto: hacerArbusto, ojos: ojos, hacerArbol: hacerArbol, degradado: degradado, bloque: bloque, cajaCarton: cajaCarton, LUZ: LUZ, sprLampara: sprLampara, sprCono: sprCono, sprRiego: sprRiego, sprVentilador: sprVentilador, hacerSaco: hacerSaco, guardiaPos: guardiaPos, parpadea: parpadea, resp: resp, destello: destello, brillar: brillar, cuerpo: cuerpo, sombra: sombra, dibProta: dibProta, venta: venta, alerta: alerta, ICO_PAJARO: ICO_PAJARO, ICONOS: ICONOS, VINETAS: VINETAS, cabezaDe: cabezaDe, busto: busto, sBusto: sBusto, sLz: sLz, mano: mano, sMoneda: sMoneda, sBolsaG: sBolsaG, sCorazon: sCorazon, chispa: chispa, sArmarioV: sArmarioV, sBancoV: sBancoV, ojo: ojo, LUGARES: LUGARES };
  window.TrapiArte = { KIT: KIT, W: W, H: H, init: init, escena: escena, zonas: zonas, puntos: puntos, sprite: sprite, vineta: vineta };
})();

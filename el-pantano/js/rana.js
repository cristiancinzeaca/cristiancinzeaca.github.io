'use strict';
/* Ranas articuladas, dibujadas en canvas con el estilo del escudo:
   contorno grueso, verde oliva, barriga crema y manchas.
   R.rana(c, pose) dibuja una; el resto son herramientas y ayudas. */
const R = {};
{
  R.T = '#140f08';
  const TAU = Math.PI * 2, P2 = s => new Path2D(s), BASE = { tinta: R.T, crema: '#f4d9a0', tostado: '#cda765', ojo: '#f6c651', iris: '#e39a35', brillo: '#fff8e4', boca: '#6a120c', lengua: '#d9604a', grueso: 1 };
  let E = BASE, T = R.T, CREMA = BASE.crema, TOSTADO = BASE.tostado;
  R.estilo = e => { E = e ? { ...BASE, ...e } : BASE; T = E.tinta; CREMA = E.crema; TOSTADO = E.tostado; };
  const lerp = R.lerp = (a, b, t) => a + (b - a) * t;
  const clamp = R.clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  R.suave = t => (t = clamp(t), t * t * (3 - 2 * t));
  R.tramo = (t, a, b) => clamp((t - a) / (b - a));
  R.azar = semilla => () => ((semilla = Math.imul(semilla ^ semilla >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;

  R.piel = {
    oliva: { m: '#76792c', d: '#4b4c17', l: '#a3a44c', s: '#36360f' },
    musgo: { m: '#5d8038', d: '#38531f', l: '#8fb058', s: '#274015' },
    joven: { m: '#8ea23a', d: '#5f7122', l: '#bccb66', s: '#485818' },
    charco: { m: '#4f7f5c', d: '#305440', l: '#83ad86', s: '#203d2d' },
    tierra: { m: '#8b7442', d: '#5d4b27', l: '#b59f69', s: '#43351a' },
  };

  // ---------- trazos basicos ----------
  const linea = R.linea = (c, p, w, color = T) => { c.lineWidth = w * E.grueso; c.strokeStyle = color; c.lineJoin = c.lineCap = 'round'; p ? c.stroke(p) : c.stroke(); };
  const pinta = R.pinta = (c, p, color) => { c.fillStyle = color; p ? c.fill(p) : c.fill(); };
  const ovalo = R.ovalo = (c, x, y, a, b = a, g = 0) => { c.beginPath(); c.ellipse(x, y, a, b, g, 0, TAU); };
  const caja = R.caja = (c, x, y, w, h, r = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

  // hueso doble: devuelve codo y mano (la mano se queda corta si no llega)
  const codo = R.codo = (ax, ay, bx, by, l1, l2, s) => {
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1; const m = (l1 + l2) * .985;
    if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; }
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), t = Math.atan2(dy, dx) + a * s;
    return [ax + Math.cos(t) * l1, ay + Math.sin(t) * l1, bx, by];
  };
  // extremidad de goma: una curva que pasa por el codo, con ancho variable
  const tubo = (ax, ay, jx, jy, bx, by, w0, w1, w2, t1 = 1) => {
    const qx = 2 * jx - (ax + bx) / 2, qy = 2 * jy - (ay + by) / 2, n = 14, r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n * t1, u = 1 - t, x = u * u * ax + 2 * u * t * qx + t * t * bx, y = u * u * ay + 2 * u * t * qy + t * t * by;
      const tx = u * (qx - ax) + t * (bx - qx), ty = u * (qy - ay) + t * (by - qy), l = Math.hypot(tx, ty) || 1;
      r.push([x, y, -ty / l, tx / l, t < .5 ? lerp(w0, w1, R.suave(t * 2)) : lerp(w1, w2, R.suave(t * 2 - 1))]);
    }
    return r;
  };
  const traza = (c, r, k = 1, lado = 0, recto = false) => {
    const f = ([x, y, nx, ny, w], q) => [x + nx * w * (k * q + lado), y + ny * w * (k * q + lado)], n = r.length - 1;
    c.beginPath();
    for (const p of r) c.lineTo(...f(p, 1));
    let p = r[n], a = Math.atan2(p[3], p[2]); if (!recto) c.arc(p[0] + p[2] * p[4] * lado, p[1] + p[3] * p[4] * lado, p[4] * k, a, a - Math.PI, true);
    for (let i = n; i >= 0; i--) c.lineTo(...f(r[i], -1));
    p = r[0]; a = Math.atan2(p[3], p[2]); c.arc(p[0] + p[2] * p[4] * lado, p[1] + p[3] * p[4] * lado, p[4] * k, a + Math.PI, a, true);
    c.closePath();
  };
  const miembro = (c, r, k, lw = 3.4, manchas = true) => {
    const m = r[7], lado = m[3] < 0 || (Math.abs(m[3]) < .2 && m[2] < 0) ? .3 : -.3;
    traza(c, r); linea(c, null, lw * 2); pinta(c, null, k.d);
    traza(c, r, .66, lado); pinta(c, null, k.m);
    if (manchas) for (const i of [3, 6, 9]) { const [x, y, nx, ny, w] = r[i]; ovalo(c, x + nx * w * lado * 1.3, y + ny * w * lado * 1.3, w * .26, w * .19, i); pinta(c, null, k.s); }
  };

  // ---------- partes del cuerpo (mirando a la derecha) ----------
  const TORSO = P2('M-24 4C-38-14-38-46-26-66C-16-80 20-82 28-64C40-42 40-12 26 6C14 16-12 15-24 4Z');
  const TORSO_LUZ = P2('M-15 5C-29-14-29-44-19-61C-12-71 0-73 9-71C1-48-1-18 3 9C-4 10-11 9-15 5Z');
  const BARRIGA = P2('M21-73C39-52 40-12 26 6C18 13 6 14 0 11C10-8 12-42 3-74C9-78 17-77 21-73Z');
  const BARRIGA_S = P2('M28-62C40-42 40-12 26 6C22 9 17 12 12 12C30-6 34-36 28-62Z');
  const CABEZA = P2('M-48 6C-52-16-36-33-10-34C12-35 34-27 50-10C58-2 57 9 48 14C30 27-14 33-34 24C-44 20-47 14-48 6Z');
  const CABEZA_LUZ = P2('M-41 3C-43-14-30-27-8-28.500C14-29.500 34-21 47-7C51-2 49 1 45 1.500C24 8-6 9-22 1C-30-3-39 10-41 3Z');
  const PAPADA = P2('M52 3C30 12 4 13-17 3C-24 11-31 17-37 22C-16 32 30 27 48 14C54 11 56 7 52 3Z');
  const PAPADA_S = P2('M-35 22C-12 27 26 22 49 12C30 27-14 33-35 23Z');
  const BOCA = P2('M53 2C30 12 4 13-17 3C-21 1-24-3-24-8');
  const PIE = P2('M-10-4C-11-13 2-16 12-12C22-9 30-10 37-11C45-12 47-3 41-1C38 1 35 1 33 1C33 6 26 6 24 2C22 6 14 6 13 2C4 3-8 3-10-4Z');
  const PIE_LUZ = P2('M-6-6C-5-12 4-13 12-9.500C22-6.500 30-7.500 38-8C41-8 41-5 38-4C24-1 4-1-6-6Z');

  const ojo = (c, x, y, r, k, o) => {
    ovalo(c, x, y, r * 1.36); pinta(c, null, k.m);
    ovalo(c, x, y, r); linea(c, null, 4.4); pinta(c, null, E.ojo);
    c.beginPath(); c.arc(x, y, r, .25, Math.PI - .25); c.closePath(); pinta(c, null, E.iris);
    const px = x + o.mira[0] * r * .42, py = y + o.mira[1] * r * .4;
    ovalo(c, px, py, r * .56, r * .5); pinta(c, null, T);
    ovalo(c, px + r * .2, py - r * .22, r * .19); pinta(c, null, E.brillo);
    const a = clamp(o.lid);
    if (a > .88) {
      ovalo(c, x, y, r + .8); pinta(c, null, k.m); c.beginPath(); c.arc(x, y - r * .25, r * .82, .35, Math.PI - .35); linea(c, null, 3.600);
    } else if (a > .02) {
      const y0 = clamp(-1 + 2 * a, -.999, .999), f = Math.asin(y0);
      c.save(); c.translate(x, y); c.rotate(o.ceno || 0); c.beginPath(); c.arc(0, 0, r + .8, Math.PI - f, TAU + f); c.closePath();
      pinta(c, null, k.m); c.beginPath(); c.moveTo(-Math.cos(f) * r, y0 * r); c.lineTo(Math.cos(f) * r, y0 * r); linea(c, null, 3); c.restore();
    }
  };

  // ---------- manos y cosas en la mano ----------
  const COSAS = R.cosas = {
    puno(c, k) {
      const f = () => { c.beginPath(); c.ellipse(0, 0, 10.500, 9.500, 0, 0, TAU); for (const [x, y] of [[7, -6.500], [10, 0], [7, 6.500]]) { c.moveTo(x + 5, y); c.arc(x, y, 5, 0, TAU); } };
      f(); linea(c, null, 6.400); pinta(c, null, k.m);
      c.beginPath(); c.moveTo(4, -3.300); c.lineTo(13, -3.300); c.moveTo(4, 3.300); c.lineTo(13, 3.300); linea(c, null, 1.800, k.s);
    },
    abierta(c, k) {
      const f = () => { c.beginPath(); c.arc(0, 0, 8.500, 0, TAU); for (const a of [-1, -.35, .3, .95]) { const x = Math.cos(a), y = Math.sin(a); c.moveTo(x * 6 - y * 2.600, y * 6 + x * 2.600); c.lineTo(x * 19 - y * 2.600, y * 19 + x * 2.600); c.lineTo(x * 19 + y * 2.600, y * 19 - x * 2.600); c.lineTo(x * 6 + y * 2.600, y * 6 - x * 2.600); c.closePath(); c.moveTo(x * 20 + 4.600, y * 20); c.arc(x * 20, y * 20, 4.600, 0, TAU); } };
      f(); linea(c, null, 6); pinta(c, null, k.m);
      for (const a of [-1, -.35, .3, .95]) { ovalo(c, Math.cos(a) * 20, Math.sin(a) * 20, 2.600); pinta(c, null, k.l); }
    },
    guante(c, k, o = {}) {
      const g = o.col || (o.negro ? ['#3a3227', '#1f1a13', '#776a55'] : ['#c02a1c', '#7d130c', '#ee7a62']);
      caja(c, -13, -11, 19, 22, 4); linea(c, null, 6.400); pinta(c, null, g[1]); caja(c, -9, -11, 6, 22, 1); pinta(c, null, o.puno || CREMA);
      const m = GUANTE; linea(c, m, 6.400); pinta(c, m, g[1]); pinta(c, GUANTE_LUZ, g[0]);
      linea(c, PULGAR, 5); pinta(c, PULGAR, g[0]); linea(c, BRILLO, 3.600, g[2]);
    },
    correas(c, k, o = {}) {
      COSAS.puno(c, k); const col = o.correa || '#8a5a2e';
      c.beginPath(); for (const x of [-20, -13, -6]) { c.moveTo(x, -9); c.quadraticCurveTo(x + 5, 0, x, 9); } linea(c, null, 6.500); linea(c, null, 3.400, col);
      c.beginPath(); c.moveTo(3, -12); c.quadraticCurveTo(15, 0, 3, 12); c.moveTo(-3, -11); c.lineTo(8, 10); linea(c, null, 7.500); linea(c, null, 4.200, col);
    },
    banda(c, k, o = {}) {
      COSAS.puno(c, k); const g = o.col || ['#a86a34', '#6e4420']; const B = P2('M1-13C12-18 20-10 19 1C19 12 10 17 1 13C6 5 6-5 1-13Z'); linea(c, B, 6.400); pinta(c, B, g[0]); linea(c, P2('M8-9C12-4 12 5 8 9'), 2.600, g[1]);
    },
    libre() { },
    movil(c, k) { caja(c, -1, -36, 13, 46, 4); linea(c, null, 6.400); pinta(c, null, '#2b2622'); caja(c, -2, -33, 4, 40, 2); pinta(c, null, '#bfe6ff'); COSAS.puno(c, k); },
    mando(c, k) { caja(c, -5, -34, 13, 42, 5); linea(c, null, 6.400); pinta(c, null, '#2b2622'); ovalo(c, 1.500, -26, 3); pinta(c, null, '#e0432e'); COSAS.puno(c, k); },
    mango(c, k) { caja(c, -8, -5, 34, 10, 4); linea(c, null, 6); pinta(c, null, '#c02a1c'); COSAS.puno(c, k); },
    lapiz(c, k) { const L = P2('M-2-5L26-5L36 0L26 5L-2 5Z'); linea(c, L, 5.400); pinta(c, L, '#efb02f'); pinta(c, P2('M26-5L36 0L26 5Z'), '#f4d9a0'); pinta(c, P2('M32-2L36 0L32 2Z'), T); COSAS.puno(c, k); },
    mazo(c, k) { caja(c, -4, -56, 8, 70, 3); linea(c, null, 6); pinta(c, null, '#a8713a'); caja(c, -26, -82, 52, 30, 6); linea(c, null, 6.400); pinta(c, null, '#7a4322'); for (const x of [-22, 14]) { caja(c, x, -82, 8, 30, 2); pinta(c, null, '#d9b45c'); } COSAS.puno(c, k); },
    manopla(c, k, o = {}) { const g = o.col || ['#2f2a24', '#14100c'], B = P2('M-13-15C-4-29 12-32 19-27L19 27C12 32-4 29-13 15Z'); linea(c, B, 6.400); pinta(c, B, g[0]); ovalo(c, 19, 0, 9, 28); linea(c, null, 6); pinta(c, null, '#c02a1c'); ovalo(c, 20, 0, 4.500, 14); pinta(c, null, CREMA); },
    martillo(c, k) {
      caja(c, -4, -52, 8, 66, 3); linea(c, null, 6); pinta(c, null, '#a8713a');
      caja(c, -13, -68, 32, 18, 4); linea(c, null, 6); pinta(c, null, '#8d8a80'); caja(c, -9, -65, 24, 5, 2); pinta(c, null, '#cfcabb');
      COSAS.puno(c, k);
    },
    brocha(c, k) {
      caja(c, -3, -34, 6, 44, 3); linea(c, null, 5.400); pinta(c, null, '#a8713a');
      caja(c, -9, -46, 18, 13, 2); linea(c, null, 5.400); pinta(c, null, '#b9b4a4');
      c.beginPath(); c.moveTo(-9, -46); c.quadraticCurveTo(-9, -60, 2, -66); c.quadraticCurveTo(10, -58, 9, -46); c.closePath(); linea(c, null, 5.400); pinta(c, null, CREMA);
      COSAS.puno(c, k);
    },
    baston(c, k) {
      c.beginPath(); c.moveTo(0, 74); c.lineTo(0, -8); c.quadraticCurveTo(0, -22, -12, -20); linea(c, null, 12); linea(c, null, 6, '#7a4a22');
      COSAS.puno(c, k);
    },
  };
  const GUANTE = P2('M2-13C8-23 31-25 39-12C47 1 42 17 28 20C16 22 4 18 2 12Z');
  const GUANTE_LUZ = P2('M4-12C10-20 30-22 37-11C42-1 38 9 28 12C16 14 6 10 4 5Z');
  const PULGAR = P2('M6-10C9-22 25-24 28-13C29-5 22-2 16-3C10-4 5-6 6-10Z');
  const BRILLO = P2('M31-15C36-11 38-5 37 0');
  const coge = (c, x, y, g, cosa, k, o) => { if (!cosa) return; c.save(); c.translate(x, y); c.rotate(g); COSAS[cosa](c, k, o); c.restore(); };

  // ---------- gorros ----------
  const GORROS = {
    casco(c, color) {
      const D = P2('M-28 2C-31-24-15-37 2-36C21-35 30-20 28 2Z'), A = P2('M-31 1C-8 6 16 6 42 2C46 6 40 10 28 10C6 13-14 11-31 8C-34 6-34 2-31 1Z');
      linea(c, D, 6.800); pinta(c, D, color[1]); pinta(c, P2('M-20 0C-23-20-12-31 3-30C16-29 22-18 21 0Z'), color[0]);
      linea(c, P2('M-6-34C-9-22-9-10-8 1M8-34C11-22 12-10 11 1'), 3, color[1]);
      linea(c, A, 6.800); pinta(c, A, color[0]);
    },
    boina(c) {
      const B = P2('M-34 2C-40-12-18-24 6-22C30-20 40-8 32 3C14 9-18 9-34 2Z');
      c.beginPath(); c.moveTo(2, -21); c.lineTo(5, -30); linea(c, null, 9); linea(c, null, 4, '#2b2622');
      linea(c, B, 6.800); pinta(c, B, '#2b2622'); linea(c, P2('M-24-6C-14-15 6-17 20-12'), 3.400, '#5b5148');
    },
    protector(c, color) {
      const B = P2('M-50 10C-56-22-34-44-6-44C16-44 36-34 46-18L30-13C18-20 6-18 0-8C-6 4-14 14-16 28C-32 32-48 26-50 10Z');
      linea(c, B, 6.800); pinta(c, B, color[0]); linea(c, P2('M-40 8C-44-16-26-34-4-35'), 4, color[2] || '#ffffff55'); linea(c, P2('M-22 27C-20 12-10-2 2-12'), 3, color[1]);
    },
    mechones(c, color) { for (const m of ['M-30-22C-62-30-66 6-52 30C-46 42-56 52-60 58', 'M-20-27C-52-48-78-16-70 14C-66 30-76 38-80 44', 'M-6-30C-14-52-34-54-42-46']) { linea(c, P2(m), 9.500); linea(c, P2(m), 5.500, color[0]); } },
    coleta(c, color) { const B = P2('M-34-22C-66-40-86-12-74 18C-70 30-78 40-88 42C-62 52-46 30-48 8C-48-4-44-12-34-14Z'); linea(c, B, 6.500); pinta(c, B, color[0]); linea(c, P2('M-40-16C-64-22-72 0-64 18'), 3, color[1]); caja(c, -45, -26, 13, 15, 3); linea(c, null, 5); pinta(c, null, color[2]); },
    chistera(c, color) { const B = P2('M-26 0L-30-46C-14-52 14-52 26-46L22 0Z'); linea(c, B, 6.800); pinta(c, B, color[0]); linea(c, P2('M-27-9C-12-5 10-5 23-9'), 6, color[1]); const A = P2('M-44 0C-26 8 22 8 42-1C44 6 26 13 0 13C-26 13-46 8-44 0Z'); linea(c, A, 6.400); pinta(c, A, color[0]); },
    laurel(c, color) { c.beginPath(); c.moveTo(-46 + 4, 0); c.quadraticCurveTo(-20, -18, 24, -16); linea(c, null, 3.400, color[1]); for (let i = 0; i < 7; i++) { const x = -38 + i * 10, y = -4 - Math.sin(i / 6 * 2.2) * 13; for (const s of [-1, 1]) { ovalo(c, x + 3, y + s * 5, 8, 3.600, -.4 + s * -.6); linea(c, null, 3.200); pinta(c, null, color[0]); } } },
    cinta(c, color) { const B = P2('M-44-6C-20-14 18-16 44-4L44 4C18-8-20-6-45 3Z'); linea(c, B, 5); pinta(c, B, color[0]); },
  };
  R.cascos = { crema: ['#f7e3b4', '#c9a869'], oro: ['#f0b133', '#b87718'], rojo: ['#c02a1c', '#7d130c'] };

  // ---------- la rana ----------
  /* x,y: suelo entre los pies · s: escala · d: 1 mira a la derecha, -1 a la izquierda
     hx,hy: cadera · tor: giro del tronco · cab: giro de la cabeza · mc/ml: mano cercana/lejana [x,y,giro]
     pc/pl: pie cercano/lejano [x,y,giro] · lid: parpado · mira: mirada · boca: 0..1 */
  R.rana = (c, o) => {
    const k = o.piel || R.piel.oliva, lejos = { m: k.d, d: k.s, l: k.m, s: k.s };
    const { x = 0, y = 0, s = 1, d = 1, hx = 0, hy = -68, tor = 0, cab = 0, panza = 1, joven = 0, boca = 0, ropa = {} } = o;
    const mc = o.mc || [34, -84, 0], ml = o.ml || [44, -92, 0], pc = o.pc || [-14, 0, 0], pl = o.pl || [14, -3, 0];
    const cs = 1 + joven * .2, os = 1 + joven * .16, est = 1 + (o.est || 0), C = Math.cos(tor), S = Math.sin(tor);
    const enT = (px, py) => [hx + px * C / est - py * S * est, hy + px * S / est + py * C * est];
    const ojoO = { mira: o.mira || [.5, 0], lid: o.lid ?? .2, ceno: o.ceno || 0 };

    const base = o.dimeBoca && c.getTransform().inverse(); let morro = null;
    c.save(); c.translate(x, y); c.scale(d * s, s);
    // brazo lejano
    const hl = enT(17, -57), bl = codo(hl[0], hl[1], ml[0], ml[1], 37, 37, o.codoL ?? 1);
    if (o.trasL) { c.save(); c.translate(bl[2], bl[3]); c.rotate(ml[2] || 0); o.trasL(c); c.restore(); }
    miembro(c, tubo(hl[0], hl[1], ...bl, 11, 9, 7.500), lejos, 3.400, false); coge(c, bl[2], bl[3], ml[2] || 0, o.cosaL || 'puno', lejos, o.opL);
    // piernas
    const pata = (cad, p, kk, lejana) => {
      const q = enT(...cad), g = p[2] || 0, tx = p[0] - Math.sin(-g) * 7, ty = p[1] - 9 * Math.cos(g), j = codo(q[0], q[1], tx, ty, 43, 43, o.rodilla ?? -1), t = tubo(q[0], q[1], ...j, 17, 13, 7);
      miembro(c, t, kk, 3.400, !lejana);
      c.save(); c.translate(p[0], p[1]); c.rotate(g); linea(c, PIE, 6.400); pinta(c, PIE, kk.d); pinta(c, PIE_LUZ, kk.m); c.restore();
      return [q, j];
    };
    const JL = pata([10, -2], pl, lejos, true);
    if (ropa.calzon) { const t = tubo(...JL[0], ...JL[1], 20, 22, 23, .36); traza(c, t, 1, 0, true); linea(c, null, 6.800); pinta(c, null, ropa.calzon[1]); }
    // tronco y cabeza comparten contorno
    c.save(); c.translate(hx, hy); c.rotate(tor); c.scale(1 / est, est);
    const cx = 20 + (o.ccx || 0), cy = -92 + (o.ccy || 0);
    const enCab = f => { c.save(); c.translate(cx - 14, cy + 26); c.rotate(cab - tor * .55); c.translate(14, -26 * cs); c.scale(cs, cs * (1 + boca * .06)); f(); c.restore(); };
    const enPanza = f => { c.save(); c.translate(2, -30); c.scale(panza, 1 + (panza - 1) * .35); c.translate(-2, 30); f(); c.restore(); };
    enPanza(() => linea(c, TORSO, 7 / panza));
    enCab(() => { linea(c, CABEZA, 7); ovalo(c, 34, -28, 12.500 * os); linea(c, null, 7); ovalo(c, 8, -33, 16.500 * os); linea(c, null, 7); });
    enPanza(() => {
      pinta(c, TORSO, k.d); pinta(c, TORSO_LUZ, k.m); pinta(c, BARRIGA, CREMA); pinta(c, BARRIGA_S, TOSTADO);
      for (const [a, b, e, f] of [[-24, -32, 4.500, 7], [-17, -52, 4, 5], [-18, -12, 4, 5], [-10, -36, 3, 4]]) { ovalo(c, a, b, e, f, .3); pinta(c, null, k.s); }
      if (ropa.chaleco) {
        const V = P2('M-28-14C-38-32-37-52-27-67C-18-79 0-80 13-77C4-58 8-34 5-9C-8-7-20-8-28-14Z');
        linea(c, V, 5.600); pinta(c, V, ropa.chaleco[1]); pinta(c, P2('M-20-14C-30-32-29-50-20-63C-12-72 0-74 8-73C1-56 4-34 1-12C-7-11-14-11-20-14Z'), ropa.chaleco[0]);
        linea(c, P2('M-34-30C-22-25-8-24 5-26M-35-47C-22-42-8-41 5-43'), 6, CREMA);
      }
      if (ropa.camiseta) { const V = P2('M-30 2C-40-26-38-52-27-67C-14-80 18-82 28-65C40-44 40-14 30 2C12 12-14 12-30 2Z'); linea(c, V, 5.600); pinta(c, V, ropa.camiseta[1]); pinta(c, P2('M-19 4C-31-20-30-48-19-63C-10-73 14-75 22-62C33-42 32-16 24 0C10 7-8 8-19 4Z'), ropa.camiseta[0]); }
      if (ropa.golilla) { const G = P2('M8-74C2-60 6-46 14-38C22-46 27-60 24-73Z'); linea(c, G, 5); pinta(c, G, '#fff8e4'); linea(c, P2('M10-62C15-59 20-59 25-62M10-52C14-49 19-49 23-52'), 2.400); }
      if (ropa.cinturon) { const B = P2('M-30-8C-14 0 14 1 33-6L31 7C14 13-12 12-27 4Z'); linea(c, B, 5.600); pinta(c, B, '#7a4322'); caja(c, 14, -3, 13, 12, 2); linea(c, null, 4); pinta(c, null, '#d9b45c'); }
    });
    c.restore();
    // pierna cercana y calzon
    const JC = pata([-7, 0], pc, k, false);
    if (ropa.calzon) {
      const t = tubo(...JC[0], ...JC[1], 22, 24, 25, .38); traza(c, t, 1, 0, true); linea(c, null, 6.800); pinta(c, null, ropa.calzon[1]); traza(c, t, .74, .1, true); pinta(c, null, ropa.calzon[0]);
      c.save(); c.translate(hx, hy); c.rotate(tor); const F = P2('M-30-14C-12-8 14-7 35-13L34 3C14 9-12 9-29 2Z'); linea(c, F, 6); pinta(c, F, ropa.calzon[2]); c.restore();
    }
    // cara
    c.save(); c.translate(hx, hy); c.rotate(tor); c.scale(1 / est, est);
    enCab(() => {
      ojo(c, 34, -28, 9.200 * os, k, ojoO);
      pinta(c, CABEZA, k.d); pinta(c, CABEZA_LUZ, k.m); pinta(c, PAPADA, CREMA); pinta(c, PAPADA_S, TOSTADO);
      for (const [a, b, e, f] of [[-32, -17, 5, 3.500], [-19, -25, 4, 3], [27, -14, 4.500, 2.600], [38, -7, 2.400, 1.600]]) { ovalo(c, a, b, e, f, .4); pinta(c, null, k.s); }
      ovalo(c, -27, -3, 7); linea(c, null, 2.600, k.s); pinta(c, null, k.l);
      if (joven) { ovalo(c, -4, 6, 7, 4); c.globalAlpha *= .35; pinta(c, null, '#d8432e'); c.globalAlpha /= .35; }
      ovalo(c, 46, -8, 2.200, 1.700, .5); pinta(c, null, T);
      if (boca > .03) {
        c.beginPath(); c.moveTo(52, 2); c.bezierCurveTo(30, 12, 4, 13, -14, 3); c.bezierCurveTo(-4, 14 + boca * 18, 30, 15 + boca * 22, 52, 2); c.closePath(); linea(c, null, 3.400); pinta(c, null, E.boca);
        c.save(); c.clip(); ovalo(c, 20, 15 + boca * 17, 17, 9); pinta(c, null, E.lengua); c.restore();
      }
      linea(c, BOCA, 3.600);
      if (ropa.gorro) { c.save(); const enSitio = 'cinta protector mechones coleta laurel'.includes(ropa.gorro); c.translate(...(ropa.gorro === 'cinta' ? [0, -16] : enSitio ? [0, 0] : [-17, -30])); c.rotate(ropa.gorro === 'cinta' ? .06 : enSitio ? 0 : -.2); GORROS[ropa.gorro](c, ropa.color || R.cascos.oro); c.restore(); }
      ovalo(c, 8, -33, 16.500 * os); if (ropa.gorro) linea(c, null, 6.400);
      ojo(c, 8, -33, 12 * os, k, ojoO);
      if (ropa.cejas) { c.save(); c.translate(9, -33 - 13 * os); c.rotate((o.ceno || 0) + .1); linea(c, P2('M-13 1C-6-5 6-5 13 1'), 9); linea(c, P2('M-13 1C-6-5 6-5 13 1'), 5, '#e9dcc0'); c.restore(); }
      if (ropa.bigote) { linea(c, P2('M50 4C40-2 30 0 24 8C32 12 42 11 50 4C54 10 58 8 62 3'), 7, ropa.bigote); }
      if (o.enCara) o.enCara(c);
      if (base) { const q = base.multiply(c.getTransform()).transformPoint({ x: 47, y: 7 }); morro = [q.x, q.y]; }
    });
    c.restore();
    // brazo cercano
    if (!o.sinBrazo) {
      const hc = enT(-3, -57), bc = codo(hc[0], hc[1], mc[0], mc[1], 37, 37, o.codoC ?? 1), t = tubo(hc[0], hc[1], ...bc, 12.500, 10, 8);
      if (o.trasC) { c.save(); c.translate(bc[2], bc[3]); c.rotate(mc[2] || 0); o.trasC(c); c.restore(); }
      miembro(c, t, k); coge(c, bc[2], bc[3], mc[2] || 0, o.cosaC || 'puno', k, o.opC);
    }
    c.restore();
    return morro;
  };

  // soga trenzada por puntos [x,y]... (curva suave)
  R.soga = (c, pts, w = 7, color = '#f0d191') => {
    c.beginPath(); c.moveTo(...pts[0]);
    if (pts.length === 2) c.lineTo(...pts[1]);
    else { for (let i = 1; i < pts.length - 1; i++) { const f = i === pts.length - 2, e = f ? pts[i + 1] : [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; c.quadraticCurveTo(...pts[i], ...e); } }
    c.lineJoin = 'round'; c.lineCap = 'butt'; c.lineWidth = w + 5; c.strokeStyle = T; c.stroke();
    c.lineWidth = w; c.strokeStyle = color; c.stroke();
    c.beginPath();
    const paso = w * 1.15, h = w * .46;
    let resto = 0;
    const tr = (x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l, uy = (y1 - y0) / l; let d = resto; for (; d < l; d += paso) { const x = x0 + ux * d, y = y0 + uy * d; c.moveTo(x - uy * h - ux * h * .8, y + ux * h - uy * h * .8); c.lineTo(x + uy * h + ux * h * .8, y - ux * h + uy * h * .8); } resto = d - l; };
    let a = pts[0];
    if (pts.length === 2) tr(...a, ...pts[1]);
    else for (let i = 1; i < pts.length - 1; i++) { const f = i === pts.length - 2, e = f ? pts[i + 1] : [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2], q = pts[i], b0 = a; let ant = a; for (let j = 1; j <= 8; j++) { const t = j / 8, u = 1 - t, z = [u * u * b0[0] + 2 * u * t * q[0] + t * t * e[0], u * u * b0[1] + 2 * u * t * q[1] + t * t * e[1]]; tr(...ant, ...z); ant = z; } a = e; }
    c.lineWidth = w * .3; c.strokeStyle = '#9c7038'; c.stroke(); c.lineCap = 'round';
  };
  // la lengua: del morro a la presa
  R.lengua = (c, x0, y0, x1, y1, e = 1) => {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - 18 * e;
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); linea(c, null, 13 * e); linea(c, null, 7.500 * e, '#e2604c');
    ovalo(c, x1, y1, 9 * e); linea(c, null, 5.500 * e); pinta(c, null, '#e2604c'); ovalo(c, x1 - 2 * e, y1 - 3 * e, 3 * e); pinta(c, null, '#f7a08c');
  };
}

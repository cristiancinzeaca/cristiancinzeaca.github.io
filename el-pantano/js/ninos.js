'use strict';
/* Ninguna rana nació saltando: del fondo del pantano al ring.
   La cámara sube por el agua (pasos 0 a 2), sigue por el muelle (3 y 4) y termina en casa y en el embarcadero. */
{
  const { lerp, clamp, suave, tramo, linea, pinta, ovalo, caja, soga, piel, cascos } = R, { BASE, mezcla, bote, rana, sombra, texto, lleno, degradado } = Cuento, { pulso, mano, tabla, pilote } = Obra, TAU = Math.PI * 2, P2 = s => new Path2D(s);
  const S = 250, ROJO = '#c02a1c', CREMA = '#f6d592', ALTO = -1860, CAM = [[0, 0], [0, -930], [0, ALTO], [1240, ALTO], [2480, ALTO]], AGUA = ALTO + 150; let capas = {};
  const CRIA = { ...BASE, s: 1.12, joven: 1.8, piel: piel.joven, ropa: { calzon: ['#efb02f', '#b87718', '#7d120c'] } };
  const OTRA = { ...BASE, s: 1.12, joven: 1.7, piel: piel.musgo, ropa: { calzon: ['#2f6a8f', '#1c4460', '#f4d9a0'], gorro: 'cinta', color: [CREMA] } };

  // ---------- renacuajos ----------
  const rena = (c, x, y, a, s, t, { lid = 0, boca = 0, col = piel.joven, mira = 1, patas = 0 } = {}) => {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, Math.cos(a) < 0 ? -s : s);
    const cola = k => { c.beginPath(); const n = 12, q = []; for (let i = 0; i <= n; i++) { const u = i / n; q.push([-16 - u * 104, Math.sin(t * 10 - u * 4.600) * u * 24, (Math.sin(Math.min(1, u * 1.5 + .28) * Math.PI) * .7 + .3) * (1 - u * .82) * 19 * k]); } for (const p of q) c.lineTo(p[0], p[1] - p[2]); for (const p of q.reverse()) c.lineTo(p[0], p[1] + p[2]); c.closePath(); };
    cola(1); linea(c, null, 7); pinta(c, null, col.l); cola(.42); pinta(c, null, col.d);
    if (patas) for (const k of [0, 1]) { const g = Math.sin(t * 8 + k * 2) * 6; c.beginPath(); c.moveTo(-18, 16 - k * 4); c.quadraticCurveTo(-34 + g, 38 - k * 6, -52 + g, 30 - k * 4); linea(c, null, 14); linea(c, null, 8, k ? col.m : col.d); }
    ovalo(c, 0, 0, 38, 30); linea(c, null, 8); pinta(c, null, col.d); ovalo(c, -1, -4, 33, 23); pinta(c, null, col.m); ovalo(c, 8, 15, 23, 11); pinta(c, null, '#f4d9a0'); ovalo(c, -10, -14, 9, 5, -.5); pinta(c, null, col.l);
    for (const [ex, ey, r] of [[27, -15, 9], [9, -13, 13]]) { ovalo(c, ex, ey, r); linea(c, null, 5); pinta(c, null, '#fff3d6'); if (lid) { c.beginPath(); c.arc(ex, ey - r * .2, r * .7, .3, Math.PI - .3); linea(c, null, 3.500); } else { ovalo(c, ex + r * .28 * mira, ey, r * .58); pinta(c, null, R.T); ovalo(c, ex + r * .42 * mira, ey - r * .25, r * .2); pinta(c, null, '#fff'); } }
    if (boca) { ovalo(c, 25, 8, 6, 3 + boca * 5); linea(c, null, 3); pinta(c, null, '#6a120c'); } else linea(c, P2('M14 7C20 12 28 11 33 5'), 3.500);
    ovalo(c, -2, 5, 6, 3.500); pinta(c, null, '#d8432e55'); c.restore();
  };
  const burbuja = (c, x, y, r) => { ovalo(c, x, y, r); c.lineWidth = 2.500; c.strokeStyle = '#d8f0d0aa'; c.stroke(); pinta(c, null, '#d8f0d01c'); ovalo(c, x - r * .35, y - r * .35, r * .22); pinta(c, null, '#ffffffaa'); };

  // ---------- 0: la puesta ----------
  const HUEVOS = (() => { const z = R.azar(9), o = []; for (const [y, n, w] of [[246, 9, 292], [204, 8, 246], [160, 6, 176], [120, 3, 74]]) for (let i = 0; i < n; i++) o.push([lerp(-w, w, n > 1 ? i / (n - 1) : .5) + (z() - .5) * 12, y + (z() - .5) * 14, 31 + z() * 8, z() * TAU, .7 + z()]); return o; })();
  const puesta = (c, t) => {
    for (const [i, [cx, cy, rx, ry, v, s]] of [[0, -90, 330, 130, .42, .95], [160, -30, 250, 170, -.5, .8], [-170, -20, 250, 120, .58, .72], [30, -190, 300, 90, -.36, .62]].entries()) { const g = t * v + i * 1.7, X = q => cx + Math.cos(q) * rx, Y = q => cy + Math.sin(q * 2) * ry * .5; rena(c, X(g), Y(g), Math.atan2(Y(g + .02 * Math.sign(v)) - Y(g), X(g + .02 * Math.sign(v)) - X(g)), s, t + i, { boca: Math.sin(t * 1.3 + i) > .8 ? .6 : 0 }); }
    for (const [x, y, r, f, v] of HUEVOS) { const b = Math.sin(t * v + f) * 2; ovalo(c, x, y + b, r); pinta(c, null, '#cfe8b03d'); c.lineWidth = 4; c.strokeStyle = '#e6f5cdaa'; c.stroke(); c.save(); c.translate(x, y + b); c.rotate(f + Math.sin(t * (1.5 + v) + f) * .5); c.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8, a = u * 3.4; c.lineTo(Math.cos(a) * r * .46, Math.sin(a) * r * .46 + Math.sin(t * 5 * v - u * 5) * u * 3); } linea(c, null, 9, '#2c3716'); ovalo(c, r * .46, 0, r * .28, r * .25); pinta(c, null, '#2c3716'); ovalo(c, r * .5, r * .1, 3.200); pinta(c, null, '#fff3d6'); c.restore(); ovalo(c, x - r * .38, y + b - r * .42, r * .2, r * .11, -.7); pinta(c, null, '#ffffffbb'); }
    for (let i = 0; i < 7; i++) { const q = (t * .12 + i / 7) % 1; burbuja(c, -330 + i * 113 + Math.sin(t * 2 + i) * 12, 260 - q * 640, 5 + i % 3 * 3); }
  };

  // ---------- 1: esperar el turno ----------
  const TURNO = 5.4, AROS = [[-70, -20, -1.05], [120, -196, .05], [306, -112, 1.75]], FILA = [[-130, 178], [-232, 192], [-334, 180], [-430, 194]];
  const RUTA = Cuento.suaviza([FILA[0], [-104, 90], [-70, -20], [6, -150], [120, -196], [252, -196], [306, -112], [246, -26], [120, 40], [-60, 66], [-280, 84], [-470, 130], FILA[3]], 14);
  const clase = (c, t) => {
    // el aro, mitad de atras
    const aro = (x, y, g, f) => { c.save(); c.translate(x, y); c.rotate(g); c.beginPath(); c.ellipse(0, 0, 24, 72, 0, f ? -Math.PI / 2 : Math.PI / 2, f ? Math.PI / 2 : Math.PI * 1.5); linea(c, null, 22); linea(c, null, 13, ROJO); c.setLineDash([12, 26]); c.lineCap = 'butt'; c.lineWidth = 13; c.strokeStyle = CREMA; c.stroke(); c.setLineDash([]); c.restore(); };
    const n = Math.floor(t / TURNO), u = t % TURNO, q = suave(tramo(u, .3, 5.1)) * (RUTA.length - 1), j = Math.min(RUTA.length - 2, q | 0), A = RUTA[j], B = RUTA[j + 1], px = lerp(A[0], B[0], q - j), py = lerp(A[1], B[1], q - j), corre = tramo(u, .9, 1.7), nada = u > .3 && u < 5.1;
    for (const a of AROS) aro(...a, 0);
    const tonos = [piel.joven, piel.charco, piel.musgo, piel.oliva], dib = k => { const orden = (k - n % 4 + 4) % 4; if (!orden) return rena(c, px, py, nada ? Math.atan2(B[1] - A[1], B[0] - A[0]) : 0, .86, t * 1.6, { col: tonos[k], patas: 1, boca: nada ? .5 : 0 }); const de = FILA[orden], a = FILA[orden - 1], ansia = orden === 1 ? pulso(u, 1.9, .3, .9, .3) : 0; rena(c, lerp(de[0], a[0], suave(corre)) + ansia * (34 + Math.sin(t * 24) * 5), lerp(de[1], a[1], suave(corre)) + Math.sin(t * 2 + k * 2) * 4, Math.sin(t * 1.5 + k) * .05, .8, t * (ansia ? 2 : .6) + k, { col: tonos[k], patas: 1, lid: orden === 1 && u > 3.4 && u < 4 ? 1 : 0, mira: 1 }); };
    for (let k = 0; k < 4; k++) if ((k - n % 4 + 4) % 4) dib(k); dib(n % 4); for (const a of AROS) aro(...a, 1);
    // el hilo que marca hasta donde se espera
    for (const y of [96, 262]) { ovalo(c, -66, y, 9); linea(c, null, 6); pinta(c, null, '#a8713a'); } linea(c, P2('M-66 96L-66 262'), 10); linea(c, P2('M-66 96L-66 262'), 5, ROJO);
    // el veterano, en su piedra
    const pr = P2('M120 420C112 330 176 292 268 290C366 288 436 330 440 420C400 452 160 452 120 420Z'); linea(c, pr, 10); pinta(c, pr, '#4b5a4a'); pinta(c, P2('M156 332C186 308 240 299 296 301C252 312 200 322 172 356C158 352 152 342 156 332Z'), '#6f8268');
    const para = pulso(u, 2.1, .2, 1.5, .3); R.rana(c, { ...BASE, x: 300, y: 298, s: 1.2, d: -1, piel: piel.tierra, panza: 1.2, ropa: { gorro: 'boina', cejas: 1, chaleco: ['#2f5f4a', '#1d3f31'] }, hy: -40, pc: [44, 0, 0], pl: [56, -3, 0], tor: .03, cosaC: para > .2 ? 'abierta' : 'puno', mc: [lerp(36, 64, para), lerp(-58, -104, para), lerp(.2, -.9, para)], ml: [30, -56, 0], lid: .36, ceno: para * .2, boca: para * Math.max(0, Math.sin(t * 9)) * .6, mira: [.7, para ? .1 : -.5] });
    for (let i = 0; i < 6; i++) { const w = (t * .16 + i / 6) % 1; burbuja(c, 214 + Math.sin(t * 2 + i) * 10 - i * 8, 110 - w * 500, 4 + i % 3 * 3); }
  };

  // ---------- 2: caerse es parte del salto ----------
  const CICLO = 11, PIEDRA = [-270, 116], HOJA = [186, 152], cola = (c, p, t) => { c.save(); c.translate(p.x, p.y); c.rotate(p.giro || 0); c.scale(p.d * p.s, p.s); c.beginPath(); const q = []; for (let i = 0; i <= 10; i++) { const u = i / 10; q.push([-18 - u * 58, p.hy + 6 + u * 16 + Math.sin(t * 8 - u * 4) * u * 12, (1 - u) ** .7 * 12 + 1]); } for (const a of q) c.lineTo(a[0], a[1] - a[2]); for (const a of q.reverse()) c.lineTo(a[0], a[1] + a[2]); c.closePath(); linea(c, null, 7); pinta(c, null, '#5f7122'); c.restore(); };
  const intento = t => {
    const u = t % CICLO, k = u < 3 ? 0 : u < 6 ? 1 : 2, v = u - k * 3, fin = [[-40, 190], [96, 152], HOJA][k], f = tramo(v, .75, 1.55), a = Math.sin(Math.PI * f), carga = pulso(v, .15, .45, .12, .06), base = { ...CRIA, ropa: {}, s: 1.06 };
    const aire = { hy: lerp(-46, -72, a), tor: .16 + a * .34, cab: -.12, boca: .6, lid: .03, mc: [46 + a * 12, -96 - a * 26, -.5], ml: [58 + a * 10, -104 - a * 28, -.5], pc: [-20 - 34 * a, 14 * a, .8 * a], pl: [10 - 28 * a, 12 * a - 2, .7 * a] };
    let p = { ...base, x: PIEDRA[0], y: PIEDRA[1], hy: lerp(-62, -34, carga), tor: carga * .26, lid: carga ? .3 : .08, ceno: carga * .2, mira: [.7, .1], mc: [30, -66 + carga * 16, .3], ml: [38, -72 + carga * 16, .3] }, fuera = 0, chof = 0, bien = 0;
    if (f > 0) p = { ...base, ...aire, x: lerp(PIEDRA[0], fin[0], f), y: lerp(PIEDRA[1], fin[1], f) - a * [150, 190, 210][k] };
    if (k === 0 && v > 1.55) { fuera = tramo(v, 1.55, 1.62); chof = v - 1.5; }
    if (k === 1 && v > 1.55) { const r = tramo(v, 1.55, 2.15), w = Math.sin(v * 26) * (1 - r) * .3; p = { ...base, x: fin[0] - r * 22, y: fin[1] + suave(tramo(v, 2.05, 2.3)) * 200, giro: -.1 + w - suave(tramo(v, 1.95, 2.25)) * 1.1, hy: -58, boca: .7, lid: .02, mira: [.4, -.4], mc: [54, -128 + Math.sin(v * 40) * 12, -.8], ml: [-30, -130 - Math.sin(v * 40) * 12, -2.2], codoL: -1 }; if (v > 2.2) { fuera = 1; chof = v - 2.2; } }
    if (k === 2 && v > 1.55) { const w = v - 1.55, h = v < 4.2 ? Math.abs(Math.sin(w * 6)) : 0, vuelve = tramo(v, 4.35, 5), b = Math.sin(Math.PI * vuelve); bien = (1 - tramo(v, 4.1, 4.3)) * tramo(w, 0, .15); p = vuelve ? { ...base, ...aire, d: -1, x: lerp(HOJA[0], PIEDRA[0], vuelve), y: lerp(HOJA[1], PIEDRA[1], vuelve) - b * 210, pc: [-20 - 34 * b, 14 * b, .8 * b], pl: [10 - 28 * b, 12 * b - 2, .7 * b] } : { ...base, x: HOJA[0], y: HOJA[1] - h * 26, hy: -64 - h * 6, lid: 1, boca: .9, cab: -.18, cosaC: 'abierta', cosaL: 'abierta', mc: [-44, -172 - h * 10, -2.1], ml: [66, -176 - h * 10, -.9], codoC: 1, codoL: -1 }; }
    // vuelve a subirse a la piedra
    if (k < 2 && v > 2.45) { const s = suave(tramo(v, 2.45, 2.9)); p = { ...base, x: PIEDRA[0] + (1 - s) * 40, y: PIEDRA[1] + (1 - s) * 120, hy: lerp(-40, -62, s), tor: (1 - s) * .3, lid: .3, mc: [46, lerp(-120, -66, s), .2], ml: [54, lerp(-124, -72, s), .2] }; fuera = 0; }
    return { p, fuera, chof: k === 0 ? chof : k === 1 ? chof : 0, donde: k ? 74 : fin[0], n: k + 1, bien, v };
  };
  const salto = (c, t, sinCria) => {
    const I = intento(t), y = 150;
    // cartel con la cuenta
    Obra.pon(c, capas.piedra); c.save(); c.translate(372, -54); c.rotate(.03); caja(c, -84, -78, 168, 156, 6); linea(c, null, 10); pinta(c, null, I.bien ? '#7fa03a' : CREMA); texto(c, 'INTENTO', 0, -50, 36, I.bien ? '#fff3d6' : '#17110b', null); texto(c, I.n, 0, 28, 92, I.bien ? '#fff3d6' : ROJO, null); c.restore();
    Obra.nenufar(c, HOJA[0], HOJA[1] + 3 + (I.bien ? Math.sin(t * 12) * 3 : 0), 112, 2.4, 1); Obra.nenufar(c, -96, 172, 38, .5, 0); Obra.nenufar(c, 340, 176, 44, 4, 0);
    if (!sinCria && !I.fuera) { cola(c, I.p, t); rana(c, I.p); }
    if (I.chof > 0 && I.chof < 1.1) { const q = I.chof / 1.1; for (let i = 0; i < 12; i++) { const g = -Math.PI * (i + .5) / 12, r = 190 * (.6 + (i * 7 % 5) * .12); const x = I.donde + Math.cos(g) * r * q, yy = y + 14 + Math.sin(g) * r * 1.35 * q + 260 * q * q; if (yy < y + 26) { ovalo(c, x, yy, 13 * (1 - q * .6), 16 * (1 - q * .6)); linea(c, null, 5); pinta(c, null, '#cfeadb'); } } for (const w of [1, .6]) { c.globalAlpha = 1 - q; ovalo(c, I.donde, y + 16, 150 * q * w + 20, 24 * q * w + 4); linea(c, null, 5, '#e8f7ea'); c.globalAlpha = 1; } }
    if (I.bien) { c.save(); c.translate(150, -196); c.scale(I.bien, I.bien); c.rotate(Math.sin(t * 7) * .04); texto(c, '¡AHORA SÍ!', 0, 0, 104, '#fff3d6', '#17110b', 22); c.restore(); }
    // los que miran, con los ojos fuera del agua
    for (const [x, k] of [[24, 0], [96, 1]]) { const b = Math.sin(t * 1.6 + k * 2) * 4 - I.bien * Math.abs(Math.sin(t * 7 + k)) * 14; c.save(); c.beginPath(); c.rect(x - 60, 60, 120, 176); c.clip(); for (const q of [-15, 15]) { ovalo(c, x + q, 214 + b, 17); linea(c, null, 7); pinta(c, null, k ? '#4f7f5c' : '#8ea23a'); ovalo(c, x + q, 212 + b, 11); pinta(c, null, '#fff3d6'); ovalo(c, x + q + clamp((I.p.x - x) / 200, -1, 1) * 4, 210 + b, 6.500); pinta(c, null, R.T); } c.restore(); ovalo(c, x, 238, 44, 6); linea(c, null, 4, '#e8f7ea99'); }
  };

  // ---------- 3: cuidar del compañero ----------
  const RONDA = 9.6, pareja = t => {
    const u = t % RONDA, mitad = RONDA / 2, v = u % mitad, pega = u < mitad, choca = Math.max(pulso(v, .1, .2, .3, .25), pulso(v, mitad - .1, .1, .1, .1)), g = [1.05, 1.55, 2.2, 2.6, 3.0, 3.6].map((q, i) => [pulso(v, q, .1, .06, .2), i % 2]), jab = Math.max(...g.filter(q => !q[1]).map(q => q[0])), cruz = Math.max(...g.filter(q => q[1]).map(q => q[0])), b = Math.abs(Math.sin(t * 5));
    const activo = { cosaC: 'guante', cosaL: 'guante', hy: -64 + b * 4, tor: .04 + jab * .08 + cruz * .2, mc: mano(mano([30, -104, -1], cruz, [98, -112, 0]), choca, [80, -112, 0]), ml: mano(mano([52, -110, -.8], jab, [102, -120, 0]), choca, [84, -118, 0]), pc: [-22, 0, 0], pl: [20, -4, 0], lid: .16, ceno: .1, boca: Math.max(jab, cruz) * .3, mira: [.7, 0] };
    const cuida = { cosaC: 'manopla', cosaL: 'manopla', hy: -63 + b * 3, tor: -.02 - Math.max(jab, cruz) * .1, mc: mano([54 + cruz * 8, -108, -.05], choca, [70, -112, 0]), ml: mano([60 + jab * 8, -118, -.05], choca, [74, -118, 0]), pc: [-24, 0, 0], pl: [20, -4, 0], lid: .1, boca: .12, mira: [.7, 0] };
    return { A: { ...CRIA, x: -118, y: S, ...(pega ? activo : cuida) }, B: { ...OTRA, x: 118, y: S, d: -1, ...(pega ? cuida : activo) }, choca, pega, toque: Math.max(jab, cruz), v };
  };
  const compas = (c, t, sinCria) => {
    const { A, B, choca, pega, toque, v } = pareja(t);
    for (const y of [-6, 66, 138]) soga(c, [[-420, y], [420, y]], 8); for (const x of [-420, 420]) { caja(c, x - 15, -44, 30, S + 46, 5); linea(c, null, 9); pinta(c, null, '#a01c10'); caja(c, x - 11, -40, 10, S + 38, 3); pinta(c, null, '#d8432e'); ovalo(c, x, -50, 21, 11); linea(c, null, 8); pinta(c, null, '#e9b24a'); }
    const r = tramo(v, .7, .9) * (1 - tramo(v, 4.5, 4.7)); if (r) { c.globalAlpha = r; texto(c, pega ? 'PEGA' : 'CUIDA', -146, -94, 74, pega ? '#ff8a5a' : '#fff3d6', '#17110b', 17); texto(c, pega ? 'CUIDA' : 'PEGA', 146, -94, 74, pega ? '#fff3d6' : '#ff8a5a', '#17110b', 17); c.globalAlpha = 1; }
    sombra(c, B.x, S + 3, 66); rana(c, B); if (!sinCria) { sombra(c, A.x, S + 3, 66); rana(c, A); } Obra.chispa(c, 0 + (pega ? 14 : -14), S - 130, 22, toque > .94 ? .9 : 0, 7); if (choca > .9) Obra.chispa(c, 0, S - 134, 34, 1, 8);
  };

  // ---------- 4: sin contacto ----------
  const RITMO = 1.6, circuito = (c, t) => {
    for (const x of [-436, 436]) pilote(c, x, -350, S + 4, 26); caja(c, -470, -372, 940, 26, 5); linea(c, null, 9); pinta(c, null, '#5b361b'); caja(c, -462, -368, 924, 8, 4); pinta(c, null, '#94612f');
    const v = Math.sin(t * 1.2) * .012; c.save(); c.translate(-150, -346); c.rotate(v); soga(c, [[-120, 0], [-120, 46]], 7); soga(c, [[120, 0], [120, 46]], 7); caja(c, -200, 42, 400, 116, 5); linea(c, null, 10); pinta(c, null, CREMA); texto(c, 'SIN CONTACTO', 0, 102, 74, '#a31a0e', null); c.restore();
    // comba
    const g = t * TAU * 1.9, K = Cuento.saltaComba(g, { ...OTRA, s: .98, x: -318 }, S); sombra(c, K.x, S + 3, 52); Cuento.comba(c, g, K, false, S); rana(c, K); Cuento.comba(c, g, K, true, S);
    // saco
    const u = t % RITMO, h1 = pulso(u, .3, .1, .05, .2), h2 = pulso(u, .8, .1, .05, .22), gi = -(pulso(u, .4, .14, .02, .5) * .1 + pulso(u, .9, .14, .02, .55) * .13); c.save(); c.translate(88, -346); c.rotate(gi); soga(c, [[0, 0], [0, 330]], 7); c.translate(0, 330); linea(c, P2('M-24 26L0 0L24 26'), 11); linea(c, P2('M-24 26L0 0L24 26'), 4, '#cfcabb'); caja(c, -36, 24, 72, 176, 18); linea(c, null, 9); pinta(c, null, '#74110b'); caja(c, -32, 28, 48, 168, 14); pinta(c, null, '#b0231a'); for (const y of [62, 148]) { caja(c, -36, y, 72, 11); pinta(c, null, CREMA); } c.restore();
    sombra(c, -66, S + 3, 60); rana(c, { ...CRIA, x: -66, y: S, cosaC: 'guante', cosaL: 'guante', hy: -64 + Math.abs(Math.sin(t * 5)) * 4, tor: .04 + h1 * .08 + h2 * .2, mc: mano([30, -106, -1], h2, [98, -112, 0]), ml: mano([52, -112, -.8], h1, [102, -120, 0]), pc: [-22, 0, 0], pl: [20, -4, 0], lid: .14, ceno: .12, mira: [.7, 0], boca: h2 * .4 });
    // manoplas, con el veterano
    const w = (t + .7) % RITMO, j = pulso(w, .3, .1, .06, .2), x = pulso(w, .85, .1, .06, .22), no = Math.sin(t * 5) * pulso(t % 6, 3, .3, 1, .3) * .06; sombra(c, 392, S + 3, 76); rana(c, { ...BASE, x: 396, y: S, s: 1.26, d: -1, piel: piel.tierra, panza: 1.2, ropa: { gorro: 'boina', cejas: 1, chaleco: ['#2f5f4a', '#1d3f31'] }, hy: -46, pc: [-30, 0, 0], pl: [28, -4, 0], cosaC: 'manopla', cosaL: 'manopla', mc: [52 + x * 6, -72, 0], ml: [58 + j * 6, -80, 0], tor: .08 - Math.max(j, x) * .06, cab: no, lid: .34, boca: Math.max(0, Math.sin(t * 7)) * .3, mira: [.7, .3] });
    sombra(c, 224, S + 3, 50); rana(c, { ...CRIA, x: 224, y: S, s: .9, joven: 2, piel: piel.charco, ropa: { calzon: ['#fbf1d5', '#d8c193', '#b0231a'], gorro: 'mechones', color: ['#3a2115'] }, cosaC: 'guante', cosaL: 'guante', hy: -64 + Math.abs(Math.sin(t * 5.4)) * 5, tor: .04 + j * .08 + x * .18, mc: mano([30, -106, -1], x, [98, -112, 0]), ml: mano([52, -112, -.8], j, [102, -120, 0]), pc: [-20, 0, 0], pl: [18, -4, 0], lid: .05, boca: .35, mira: [.7, -.1] });
    Obra.chispa(c, 316, S - 104, 16, j > .94 || x > .94 ? .9 : 0, 6);
  };

  // ---------- 5: en casa ----------
  const casa = (c, e) => {
    const { t } = e; lleno(c, e, e.arr - 4, S + 4, degradado(c, -440, S, '#7a2f22', '#b9553a', '#c9683f')); for (let x = Math.floor(e.izq / 92) * 92; x < e.der + 92; x += 92) for (let y = Math.floor(e.arr / 92) * 92; y < 60; y += 92) { c.save(); c.translate(x + (y / 92 & 1) * 46, y + 40); c.scale(.8, .8); c.globalAlpha = .16; Obra.nenufar(c, 0, 0, 26, .4, 0, ['#f6d592', '#f6d592', '#f6d592']); c.restore(); }
    lleno(c, e, S - 92, S, '#7a3a22'); lleno(c, e, S - 98, S - 86, '#a8673a'); lleno(c, e, S, S + 8, '#17110b'); lleno(c, e, S + 8, e.aba + 4, '#6b3a1f'); for (let y = S + 40, k = 0; y < e.aba + 40; y += 44, k++) { lleno(c, e, y, y + 4, '#3d1f10'); for (let x = Math.floor(e.izq / 260) * 260 + (k % 2) * 130; x < e.der; x += 260) { c.fillStyle = '#3d1f10'; c.fillRect(x, y - 40, 4, 40); } }
    c.save(); c.translate(-50, 0); // ventana con la tarde
    caja(c, -150, -286, 210, 190, 6); linea(c, null, 12); pinta(c, null, '#f3a95a'); c.save(); c.clip(); lleno(c, { izq: -160, der: 70 }, -286, -96, degradado(c, -286, -96, '#a5281a', '#f0925a', '#fbd79a')); ovalo(c, 6, -140, 40); pinta(c, null, '#ffe7ad'); c.translate(-44, -110); Obra.pon(c, { ...capas.lejos, x: -300, y: -110, w: 900, h: 122 }); c.restore(); linea(c, P2('M-45-286L-45-96M-150-190L60-190'), 12); linea(c, P2('M-45-286L-45-96M-150-190L60-190'), 5, '#8a5b2d'); caja(c, -164, -98, 238, 16, 3); linea(c, null, 8); pinta(c, null, '#a8713a');
    // la cama, hecha
    caja(c, -470, 60, 26, S - 60, 6); linea(c, null, 9); pinta(c, null, '#8a5b2d'); caja(c, -212, 130, 22, S - 130, 6); linea(c, null, 9); pinta(c, null, '#8a5b2d'); caja(c, -450, 150, 246, 68, 14); linea(c, null, 9); pinta(c, null, '#fff3d6'); const M = P2('M-374 140L-206 140C-198 140-196 146-196 152L-196 224L-374 224Z'); linea(c, M, 9); pinta(c, M, '#2f6a8f'); pinta(c, P2('M-374 144L-344 144L-344 220L-374 220Z'), '#8fb3c4'); caja(c, -442, 116, 82, 44, 18); linea(c, null, 8); pinta(c, null, '#fff8e4');
    // los guantes, colgados de su hilo rojo
    ovalo(c, -300, -250, 10); linea(c, null, 6); pinta(c, null, '#d9b45c'); const b = Math.sin(t * 1.4) * .05; for (const [x, a] of [[-34, 1.42], [34, 1.72]]) { linea(c, P2(`M-300-250Q${-300 + x * .6}-200 ${-300 + x}-166`), 8); linea(c, P2(`M-300-250Q${-300 + x * .6}-200 ${-300 + x}-166`), 4, '#e2452c'); c.save(); c.translate(-300 + x, -156); c.rotate(a + b); c.scale(1.7, x < 0 ? 1.7 : -1.700); R.cosas.guante(c, piel.oliva); c.restore(); }
    // mesa, flexo y deberes
    const u = t % 7, escribe = u < 5, ox = Math.sin(t * 9) * 5, listo = pulso(u, 5.2, .25, 1.2, .3); caja(c, -36, 154, 30, S - 154, 4); linea(c, null, 8); pinta(c, null, '#7a4c25'); caja(c, 226, 118, 24, S - 118, 3); linea(c, null, 8); pinta(c, null, '#7a4c25');
    rana(c, { ...CRIA, x: -20, y: S, s: 1.2, ropa: { camiseta: ['#d8432e', '#9b1d13'], calzon: ['#3f6275', '#2a4452', '#2a4452'] }, hy: -76, pc: [36, 0, 0], pl: [48, -3, 0], tor: .1 - listo * .14, cab: .14 - listo * .3, lid: escribe ? .34 : listo ? 1 : .1, boca: listo * .6, mira: [.6, .8], cosaC: escribe ? 'lapiz' : 'puno', mc: escribe ? [72 + ox, -137 + Math.abs(ox) * .4, .7] : [58, -150 * listo - 108 * (1 - listo), -1 * listo], ml: [70, -128, .3], codoC: 1 });
    caja(c, 34, 104, 252, 20, 4); linea(c, null, 9); pinta(c, null, '#a8713a'); caja(c, 40, 106, 240, 6, 3); pinta(c, null, '#d9a868'); const H = P2('M66 102L110 88L156 102Z'); linea(c, H, 6); pinta(c, H, '#fff8e4');
    for (const [y, w, col] of [[92, 62, '#2f6a8f'], [78, 54, '#efb02f'], [64, 58, '#7fa03a']]) { caja(c, 216 - w / 2, y, w, 13, 2); linea(c, null, 6); pinta(c, null, col); } linea(c, P2('M262 102L274 36L222-6'), 12); linea(c, P2('M262 102L274 36L222-6'), 6, '#cfcabb'); const F = P2('M236-22L250 8L182 40L190-6Z'); linea(c, F, 8); pinta(c, F, '#7fa03a'); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .75; c.drawImage(capas.luz, 130 - 190, 50 - 170, 380, 340); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // la puerta: el padre no se lo cree
    caja(c, 332, -190, 190, S + 190, 6); linea(c, null, 12); pinta(c, null, '#3a1a10'); c.save(); caja(c, 332, -190, 190, S + 190, 6); c.clip(); const as = tramo(u, .8, 1.3) * (1 - tramo(u, 6.4, 6.9)); R.rana(c, { ...BASE, x: 474 - as * 34, y: S, s: 1.5, d: -1, piel: piel.oliva, panza: 1.2, ropa: { camiseta: ['#efe6cf', '#c9bb98'], calzon: ['#5a4632', '#33261a', '#33261a'] }, cosaC: 'abierta', mc: [30 + as * 8, -96 - as * 40, -1.2], ml: [34, -64, 0], lid: pulso(u, 2.4, .05, .05, .05) || pulso(u, 2.8, .05, .05, .05) || .01, boca: as * (.55 + listo * .3), mira: [.8, .1], cab: -.05 }); c.restore(); caja(c, 322, -200, 24, S + 200, 4); linea(c, null, 9); pinta(c, null, '#a8713a'); caja(c, 322, -212, 212, 22, 4); linea(c, null, 9); pinta(c, null, '#a8713a'); c.restore();
  };

  // ---------- 6: que lo cuente ----------
  const orilla = (c, e) => {
    const { t } = e; lleno(c, e, e.arr - 4, 154, degradado(c, e.arr, 154, '#4a1522', '#a8341f', '#ee8a48', '#fbd08a')); c.globalAlpha = .6; c.drawImage(capas.luz, 236 - 420, 60 - 420, 840, 840); c.globalAlpha = 1; ovalo(c, 236, 76, 118); pinta(c, null, '#ffe7ad'); Cuento.repite(c, e, capas.lejos, 200); lleno(c, e, 150, e.aba + 4, degradado(c, 150, 470, '#f0a05a', '#9a3f24', '#24100c')); for (let j = 0; j < 9; j++) { const l = 130 - j * 9 + Math.sin(t * 1.4 + j * 1.9) * 18; c.globalAlpha = .6 - j * .05; caja(c, 236 - l, 158 + j * j * 2.200 + j * 6, l * 2, 4, 2); pinta(c, null, '#ffe7ad'); } c.globalAlpha = 1;
    Obra.nenufar(c, 396, 236 + Math.sin(t) * 2, 54, 1, 1); Cuento.tiende(c, capas.muelle, e.izq - 9, 240); pilote(c, 226, S - 40, S + 330, 24); Obra.pon(c, { ...capas.juncos, x: e.der - 250, y: e.aba - 300 });
    // el banco
    for (const x of [-190, 96]) { caja(c, x - 20, S - 62, 40, 66, 5); linea(c, null, 9); pinta(c, null, '#5b361b'); } caja(c, -240, S - 84, 390, 28, 10); linea(c, null, 10); pinta(c, null, '#8a5b2d'); caja(c, -232, S - 80, 374, 9, 5); pinta(c, null, '#b98546');
    // la mochila
    caja(c, -346, S - 82, 74, 84, 20); linea(c, null, 9); pinta(c, null, '#2f6a8f'); caja(c, -336, S - 44, 54, 36, 8); linea(c, null, 6); pinta(c, null, '#1c4460'); linea(c, P2(`M-326 ${S - 84}C-322 ${S - 108}-298 ${S - 108}-292 ${S - 84}`), 8); linea(c, P2(`M-326 ${S - 84}C-322 ${S - 108}-298 ${S - 108}-292 ${S - 84}`), 3, '#8fb3c4');
    const u = t % 8, habla = u < 4.4 ? Math.max(0, Math.sin(t * 8.5)) * (Math.sin(t * 1.7) > -.5 ? 1 : 0) : 0, si = u > 4.6 && u < 6 ? Math.sin((u - 4.6) * 9) * .1 : 0, abraza = suave(tramo(u, 4.4, 5.2)) * (1 - suave(tramo(u, 7.3, 8)));
    sombra(c, -92, S + 3, 90); sombra(c, 58, S + 3, 60);
    rana(c, { ...BASE, x: -118, y: S, s: 1.5, piel: piel.oliva, panza: 1.2, ropa: { camiseta: ['#efe6cf', '#c9bb98'], calzon: ['#5a4632', '#33261a', '#33261a'] }, hy: -58, pc: [38, 0, 0], pl: [50, -3, 0], tor: .04 + abraza * .08, cab: .1 + si, lid: .3 + abraza * .3, mira: [.75, .6], boca: abraza * .16, cosaL: 'libre', ml: [82, -92 + abraza * 6, .5], mc: [36, -54, .2], sinBrazo: 0 });
    const N = { ...CRIA, x: 44, y: S, s: 1.08, ropa: { camiseta: ['#d8432e', '#9b1d13'], calzon: ['#3f6275', '#2a4452', '#2a4452'] }, hy: -72, pc: [32, -14, .15], pl: [44, -18 + Math.sin(t * 2.6) * 4, .15], tor: .06 - abraza * .26, cab: -.1 - habla * .04, lid: u < 4.4 ? .3 : lerp(.3, 1, abraza), ceno: u < 4.4 ? -.24 : -.1, boca: habla * .55, mira: [u % 2.4 < 1.5 ? .5 : -.4, u < 4.4 ? .4 : 0], mc: [34 + habla * 8, -66 - habla * 8, .2], ml: [42, -72, .2] }; rana(c, N);
    // la mano del padre, por encima del hombro
    c.save(); c.translate(6 + abraza * 6, S - 142 + abraza * 8); c.rotate(.55); c.scale(1.5, 1.5); R.cosas.abierta(c, { ...piel.oliva, m: '#5f6322' }); c.restore();
  };

  // ---------- el agua ----------
  const mundo = (c, e, i, f) => {
    const { t } = e, A = CAM[i], B = CAM[Math.min(4, i + 1)], cx = lerp(A[0], B[0], f), cy = lerp(A[1], B[1], f), nivel = AGUA - cy;
    if (nivel > e.arr) { lleno(c, e, e.arr - 4, nivel + 4, degradado(c, Math.min(nivel - 40, nivel - 600), nivel, '#a5281a', '#dd6a38', '#fbd08a')); c.globalAlpha = .55; c.drawImage(capas.luz, 120 - 420, nivel - 260 - 420, 840, 840); c.globalAlpha = 1; ovalo(c, 120, nivel - 260, 118); pinta(c, null, '#ffe7ad'); c.save(); c.translate(0, nivel - 150); Cuento.repite(c, e, capas.lejos, cx * .22); Cuento.repite(c, e, capas.medio, cx * .4); c.restore(); }
    const y0 = Math.max(e.arr - 4, nivel); if (y0 < e.aba) { c.fillStyle = degradado(c, nivel, nivel + 2350, '#6fa65c', '#3f8259', '#256a55', '#17504a', '#0d3634', '#082422'); c.fillRect(e.izq - 4, y0, e.der - e.izq + 8, e.aba - y0 + 4); }
    // rayos de sol y motas
    c.save(); c.beginPath(); c.rect(e.izq - 4, Math.max(e.arr - 4, nivel), e.der - e.izq + 8, 5000); c.clip(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 7; k++) { const x = -620 + k * 230 - cx * .5 % 230 + Math.sin(t * .3 + k * 2) * 40, w = 50 + k % 3 * 34, g = c.createLinearGradient(0, nivel, 0, nivel + 2100); g.addColorStop(0, '#e8ffb03a'); g.addColorStop(1, '#e8ffb000'); c.fillStyle = g; c.globalAlpha = (.7 + Math.sin(t * .8 + k * 3) * .3) * (1 - .72 * suave(tramo(-cy, 1000, 1860))); c.beginPath(); c.moveTo(x, nivel); c.lineTo(x + w, nivel); c.lineTo(x + w * 2.4 - 480, nivel + 2100); c.lineTo(x - 480 - w, nivel + 2100); c.fill(); }
    c.globalCompositeOperation = 'source-over'; for (let k = 0; k < 34; k++) { const h = 1000, x = (k * 173.3 - cx * .6) % 1500, y = ((k * 311.7 - cy * .8 - t * 9) % h + h) % h - 500; c.globalAlpha = .16 + k % 4 * .07; ovalo(c, (x < -750 ? x + 1500 : x) - 450 + Math.sin(t * .5 + k) * 12, y, 2 + k % 3); pinta(c, null, '#e8ffd0'); } c.globalAlpha = 1; c.restore();
    c.save(); c.translate(-cx, -cy); const ve = (y, m = 700) => Math.abs(y - cy) < m + Math.max(-e.arr, e.aba);
    // algas a los lados de la subida
    for (let k = 0; k < 6; k++) { const y = 420 - k * 460, izq = k % 2; if (!ve(y, 400) || y < AGUA + 330) continue; for (const [x, s] of [[izq ? -520 : 520, 1], [izq ? 640 : -650, .8], [izq ? -900 : 900, 1.1], [izq ? 1010 : -1240, 1]]) { c.save(); c.translate(x, y); c.save(); c.transform(1, 0, Math.sin(t * .7 + k) * .06, 1, 0, 0); c.scale(s * (x < 0 ? 1 : -1), s); Obra.pon(c, capas.alga); c.restore(); c.scale(x < 0 ? s : -s, s); const F = P2('M-900 60C-700-16-420-34-150-26C-40-22 96-30 128 2C140 34 60 62-60 66C-300 78-700 130-900 190Z'); linea(c, F, 9); pinta(c, F, '#12332d'); pinta(c, P2('M-900 60C-700-16-420-34-150-26C-60-22 40-28 92-10C0 2-160-4-360 14C-600 34-800 74-900 100Z'), '#2a5a4c'); c.restore(); } }
    if (ve(0)) { const F = P2('M-3000 300C-900 262-500 292-300 284C-100 276 200 288 420 280C700 270 1200 296 3000 280L3000 1200L-3000 1200Z'); pinta(c, F, '#0a1e1a'); linea(c, P2('M-3000 300C-900 262-500 292-300 284C-100 276 200 288 420 280C700 270 1200 296 3000 280'), 7, '#2a5a48'); for (const [x, y, r] of [[-430, 292, 60], [-360, 306, 36], [430, 290, 70], [520, 308, 40], [-760, 300, 80], [820, 300, 60]]) { ovalo(c, x, y, r, r * .55); linea(c, null, 8); pinta(c, null, '#1f4038'); ovalo(c, x - r * .2, y - r * .2, r * .5, r * .2); pinta(c, null, '#35604f'); } puesta(c, t); }
    if (ve(-930)) { c.save(); c.translate(0, -930); clase(c, t); c.restore(); }
    if (cy < -930) {
      c.save(); c.translate(0, ALTO); // superficie y muelle
      c.globalAlpha = .8; for (let k = 0; k < 16; k++) { const x = Math.floor((cx + e.izq) / 190) * 190 + k * 190; caja(c, x + Math.sin(t * .8 + k) * 14, 148 + (k * 5 % 4) * 9, 90 + k * 37 % 70, 4, 2); pinta(c, null, '#eaffd0'); } c.globalAlpha = 1;
      for (const [x, r, g, fl] of [[-560, 60, 1, 1], [-760, 80, 3, 0], [-960, 60, 2, 1], [560, 56, 2, 1]]) Obra.nenufar(c, x, 168 + Math.sin(t + x) * 2, r, g, fl);
      if (cx > -1 && cx < 1240 + 700) { const q = i === 2 && f ? f : 0; if (cx < 1100) salto(c, t, q); }
      const x0 = Math.max(620, cx + e.izq - 9), x1 = Math.min(5200, cx + e.der + 9); if (x1 > x0) { Cuento.tiende(c, capas.muelle, x0, x1); pilote(c, 632, S - 34, S + 330, 24); }
      if (i > 1 && cx > 240) { c.save(); c.translate(1240, 0); compas(c, t, i === 2 && f > 0); c.restore(); }
      if (cx > 1300) { c.save(); c.translate(2480, 0); circuito(c, t); c.restore(); }
      if (i === 2 && f) { const I = intento(t), a = I.fuera ? { ...I.p, y: 330 } : I.p, b = pareja(t).A, P = bote(mezcla(a, { ...b, x: b.x + 1240 }, f), f, 4, 150); if (f < .5) cola(c, P, t); rana(c, P); }
      for (const [x, k] of [[-520, 0], [700, 0], [1860, 1]]) { c.save(); c.globalAlpha = tramo(-cy, 1780, 1860); c.translate(x, e.aba + 20); c.transform(1, 0, Math.sin(t * .8 + x) * .02, 1, 0, 0); Obra.pon(c, k ? { ...capas.juncos } : capas.juncos); c.restore(); }
      c.restore();
    }
    c.restore();
  };

  Cuento.monta({
    suena(e, S) {
      const o = k => Cuento.oye(e, k), de = k => Cuento.compas(e, S, o(k)), agua = 1 - tramo(e.s, 1.35, 1.75), cuarto = o(5), fuera = 1 - agua; S.fondo('escena', { hondo: 1.3 * agua, viento: .7 * fuera * (1 - cuarto), grillos: .9 * o(6) }); S.lejos(e, .22 * fuera * (1 - cuarto)); if (agua && S.azar(e, 2.2)) S.toca('burbuja', { g: S.rnd(.3, .9) * agua, x: S.rnd(-.7, .7), eco: .5 }); if ((e.s0 - 1.62) * (e.s - 1.62) < 0) S.toca('chapuzon', { g: .9 }); Cuento.brincos(e, S, 2, 4); Cuento.barre(e, S, 4); Cuento.barre(e, S, 5);
      let si = de(0); if (o(0) && S.azar(e, .8)) S.toca('cuchi', { v: .02, g: .5 * o(0), x: S.rnd(-.6, .6), eco: .6 });
      si = de(1); [1.54, 2.16, 2.7].forEach((t, i) => si('ding', TURNO, t, 1, { n: 12 + i * 4, x: -.2 + i * .4 })); si('uf', TURNO, 1.95, .5, { v: .05, x: -.5 }); si('cuchi', TURNO, 2.2, 1.6, { v: 1, x: .5 }); si('cuchi', TURNO, 2.45, 1.4, { v: .9, x: .5 });
      si = de(2); for (const [t, x] of [[.75, -.5], [3.75, -.5], [6.75, -.5], [10.35, .3]]) si('salto', CICLO, t, .8, { x }); si('chapuzon', CICLO, 1.55, .9, { x: -.1 }); si('gota', CICLO, 4.55, 1, { x: .2 }); si('uf', CICLO, 4.7, .7, { v: .2, x: .2 }); si('chapuzon', CICLO, 5.2, 1, { x: .15 }); si('gota', CICLO, 7.55, 1, { x: .3 }); si('bien', CICLO, 7.65, 1); si('croar', CICLO, 8.7, .8, { v: .25, n: 2, x: .3 });
      si = de(3); for (const m of [0, 1]) { const b = m * RONDA / 2, x = m ? .15 : -.15; si('roce', RONDA, b + .3, 1); [1.05, 1.55, 2.2, 2.6, 3, 3.6].forEach((t, i) => si('palma', RONDA, b + t + .09, i % 2 ? .85 : .65, { f: i % 2 ? .92 : 1.08, x })); } si('dos', RONDA, RONDA / 2, .6);
      si = de(4); const g = 1 / 1.9; si('comba', g, .142, .5, { x: -.6 }); si('saco', RITMO, .4, .55, { x: .1 }); si('saco', RITMO, .9, .7, { x: .1 }); si('palma', RITMO, 1.3, .6, { x: .6, f: 1.1 }); si('palma', RITMO, .25, .7, { x: .6 }); si('cuchi', 6, 3.3, 1, { v: 1, x: .6 });
      si = de(5); si('reloj', 1, .1, .8, { x: -.4 }); if (e.t % 7 < 5) si('lapiz', .7, .2, 1, { x: .1 }); si('oh', 7, .9, .7, { v: .85, x: .6 }); si('croar', 7, 5.35, .9, { v: .2 }); si('mm', 7, 5.9, .7, { v: .9, x: .6 });
      si = de(6); if (o(6) && e.t % 8 < 4.4 && Math.sin(e.t * 1.7) > -.5) si('cuchi', 1.478 / 2, .18, .9, { v: .15, x: .1 }); si('mm', 8, 4.8, 1, { v: .95, x: -.2 }); si('croar', 8, 7, .35, { v: .12, x: .1 });
    },
    prepara(q) {
      capas = { luz: Obra.halo('255,206,120'), lejos: Cuento.arboleda(q * .7, 156, '#c8603a', 13, 70, 140, 3), medio: Cuento.arboleda(q * .7, 160, '#9a3a20', 7, 130, 215, 8), muelle: Cuento.muelle(q, S), juncos: Obra.capa(-190, -330, 380, 340, q, c => Obra.juncos(c, R.azar(62), 46, 300, 300)),
        piedra: Obra.capa(-420, 0, 860, 640, q, c => { pilote(c, 372, 20, 600, 13); const Q = P2('M-430 640C-420 330-384 156-326 126C-296 108-232 108-206 128C-156 156-128 330-116 640Z'); linea(c, Q, 10); pinta(c, Q, '#6b5a48'); pinta(c, P2('M-318 134C-290 118-240 118-216 134C-240 142-292 142-318 134Z'), '#93806a'); pinta(c, P2('M-396 640C-384 340-356 186-322 152C-340 220-344 400-340 640Z'), '#83705a'); Cuento.hunde(c, 230, 560, -430, 880); }),
        alga: Obra.capa(-200, -470, 400, 480, q * .8, c => { const z = R.azar(19); for (let i = 0; i < 13; i++) { const x = (z() - .5) * 220, h = 190 + z() * 270, d = (z() - .5) * 120, w = 11 + z() * 15; const A = P2(`M${x - w} 0C${x - w * 2 + d * .3} ${-h * .35} ${x + w + d * .2} ${-h * .6} ${x + d} ${-h}C${x + w * 2 + d * .5} ${-h * .6} ${x + d * .3} ${-h * .35} ${x + w} 0Z`); pinta(c, A, ['#123f38', '#1b5546', '#266a52', '#0f332f'][i % 4]); linea(c, P2(`M${x} 0C${x + d * .1} ${-h * .4} ${x + d * .6} ${-h * .6} ${x + d} ${-h * .94}`), 3, '#3f8a6440'); } }) };
    },
    dibuja(c, e) {
      const esc = i => i < 5 ? mundo(c, e, i, 0) : i === 5 ? casa(c, e) : orilla(c, e);
      if (e.i < 4) mundo(c, e, e.i, e.f); else { esc(e.i); if (e.f && e.i < 6) Cuento.cortina(c, e, () => esc(e.i + 1)); }
    },
  });
}

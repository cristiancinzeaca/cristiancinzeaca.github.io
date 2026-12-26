'use strict';
/* Autodefensa: una rana pequeña, una cigüeña enorme y un pueblo manchego al anochecer.
   Pasos 0 a 4 en la misma calle; el callejón y el juzgado son escenas aparte y entran con la soga. */
{
  const { lerp, clamp, suave, tramo, linea, pinta, ovalo, caja, soga, piel, codo } = R, { BASE, mezcla, bote, rana, sombra, texto, lleno, degradado } = Cuento, { pulso, pilote, tabla } = Obra, TAU = Math.PI * 2, P2 = s => new Path2D(s);
  const S = 262, CREMA = '#f6d592', ROJO = '#c02a1c', ANIL = '#3f6275', PLAZA = -1250; let capas = {};
  const ROPA = { camiseta: ['#d8432e', '#9b1d13'], calzon: ['#3f6275', '#2a4452', '#2a4452'] }, HEROE = { ...BASE, s: 1.12, joven: .9, piel: piel.joven, ropa: ROPA, y: S };

  // ---------- la cigüeña ----------
  const CUERPO = P2('M-80-176C-64-232 6-256 50-230C78-212 68-166 34-150C-8-132-60-142-80-176Z'), SOMBRA_C = P2('M-72-168C-40-150 20-146 58-184C56-164 48-156 34-150C-8-132-56-142-72-168Z');
  const ALA = P2('M-2-236C-50-240-98-208-126-164C-108-166-98-162-92-154C-84-158-76-154-70-146C-40-138 2-156 20-186C26-210 18-232-2-236Z'), ALA_L = P2('M-4-226C-40-228-76-206-98-176C-66-176-24-182 10-196C14-212 8-224-4-226Z');
  const PLUMON = P2('M0 0C-18-60-70-150-150-206C-146-186-150-172-158-160C-140-158-134-148-136-134C-118-134-112-124-112-110C-94-110-86-98-86-84C-60-76-34-30-30 6C-18 14-6 10 0 0Z'), PLUMON_B = P2('M0 0C-14-46-44-96-84-128C-80-84-52-26-30 6C-18 14-6 10 0 0Z');
  const PICO_A = P2('M-4-12C24-14 78-10 122 0C80 6 24 7-4 5Z'), PICO_B = P2('M-4 2C24 4 70 4 112 3C76 16 26 17-2 14Z');
  const ciguena = (c, o) => {
    const { x, y, s = 1, d = 1, cab = [80, -322], pico = .22, abre = 0, vuelo = 0, aleteo = 0, pies = [[-14, 0], [22, 0]], lid = .38, ceno = .3, mira = [.5, .2], alto = 0, inclina = 0, venda = 0, sinPies = 0 } = o;
    c.save(); c.translate(x, y); c.scale(d * s, s);
    const gira = (px, py) => { const C = Math.cos(inclina), N = Math.sin(inclina), a = px, b = py + 196; return [a * C - b * N, a * N + b * C - 196 + alto]; };
    // alas abiertas por detras, patas
    if (vuelo > .02) { const [hx, hy] = gira(6, -222); c.save(); c.translate(hx + 14, hy); c.scale(1, 1); c.rotate(.75 + (1 - vuelo) * -.9 + aleteo * .5); linea(c, PLUMON, 9); pinta(c, PLUMON, '#1c1714'); pinta(c, PLUMON_B, '#cdbb98'); c.restore(); }
    if (!sinPies) pies.forEach(([fx, fy, g = 0], i) => { const [hx, hy] = gira(i ? 16 : -10, -152), [jx, jy, ex, ey] = codo(hx, hy, fx, fy - 6, 84, 84, 1), col = i ? '#d8432e' : '#a52c1c'; const D = () => { c.beginPath(); c.moveTo(hx, hy); c.lineTo(jx, jy); c.lineTo(ex, ey); }; D(); linea(c, null, 16); D(); linea(c, null, 8, col); ovalo(c, jx, jy, 8); linea(c, null, 6); pinta(c, null, col); c.save(); c.translate(ex, ey); c.rotate(g); const G = () => { c.beginPath(); c.moveTo(-14, 5); c.lineTo(0, 0); c.lineTo(30, 6); c.moveTo(0, 0); c.lineTo(20, 9); }; G(); linea(c, null, 14); G(); linea(c, null, 7, col); c.restore(); });
    // cuello
    const [nx, ny] = gira(36, -206), [hx, hy] = [cab[0], cab[1] + alto], N = () => { c.beginPath(); c.moveTo(nx, ny); c.bezierCurveTo(nx + 62, ny - 34, hx - 58, hy + 66, hx, hy); };
    N(); linea(c, null, 44); c.save(); c.translate(0, alto + 0); c.translate(0, -196); c.rotate(inclina); c.translate(0, 196); linea(c, CUERPO, 9); pinta(c, CUERPO, '#fbf3e0'); pinta(c, SOMBRA_C, '#d8c4a0'); c.restore();
    N(); linea(c, null, 35, '#fbf3e0'); c.save(); c.translate(-5, 9); N(); linea(c, null, 11, '#dccaa8'); c.restore();
    c.save(); c.translate(0, alto); c.translate(0, -196); c.rotate(inclina); c.translate(0, 196);
    if (vuelo > .02) { c.translate(-2, -222); c.rotate(.25 + (1 - vuelo) * -.9 + aleteo * .55); linea(c, PLUMON, 9); pinta(c, PLUMON, '#2a2420'); pinta(c, PLUMON_B, '#fbf3e0'); }
    else { linea(c, ALA, 9); pinta(c, ALA, '#2a2420'); pinta(c, ALA_L, '#fbf3e0'); linea(c, P2('M-96-164C-70-160-40-162-16-172M-70-152C-46-150-20-156 0-168'), 4, '#574b42'); }
    c.restore();
    // cabeza y pico
    c.save(); c.translate(hx, hy); c.rotate(pico); c.save(); c.translate(20, 3); c.rotate(abre); linea(c, PICO_B, 8); pinta(c, PICO_B, '#a52c1c'); c.restore(); c.save(); c.translate(20, 3); c.rotate(-abre * .45); linea(c, PICO_A, 8); pinta(c, PICO_A, '#d8432e'); linea(c, P2('M4-6C30-8 60-6 88-2'), 4, '#f08a6e'); c.restore();
    if (venda) { for (const q of [58, 74]) { caja(c, q, -12, 13, 30, 4); linea(c, null, 6); pinta(c, null, '#fff8e4'); } linea(c, P2('M72-12C66-34 84-36 78-14C96-30 98-12 80-11'), 8); linea(c, P2('M72-12C66-34 84-36 78-14C96-30 98-12 80-11'), 4, '#fff8e4'); }
    ovalo(c, 0, 0, 30, 28); linea(c, null, 9); pinta(c, null, '#fbf3e0'); linea(c, P2('M-20-22C-34-34-42-34-50-30M-12-27C-22-42-32-46-40-44'), 7); linea(c, P2('M-20-22C-34-34-42-34-50-30M-12-27C-22-42-32-46-40-44'), 3, '#fbf3e0');
    pinta(c, P2('M-6-14C6-24 24-18 32-2C22 6 4 8-4 2C-10-3-10-10-6-14Z'), '#2a2420'); ovalo(c, 9, -6, 10.500); pinta(c, null, '#f6c651'); ovalo(c, 9 + mira[0] * 4, -6 + mira[1] * 4, 5); pinta(c, null, R.T); ovalo(c, 11 + mira[0] * 4, -8 + mira[1] * 4, 1.800); pinta(c, null, '#fff');
    if (lid > .02) { const f = Math.asin(clamp(-1 + 2 * lid, -.99, .99)); c.save(); c.translate(9, -6); c.rotate(ceno); c.beginPath(); c.arc(0, 0, 11.500, Math.PI - f, TAU + f); c.closePath(); pinta(c, null, '#2a2420'); c.restore(); }
    c.restore(); c.restore();
  };
  // andares: fase en vueltas, zancada z
  const anda = (f, z = 40) => [0, .5].map((q, i) => { const g = (f + q) * TAU; return [(i ? 18 : -10) + Math.cos(g) * z, -Math.max(0, Math.sin(g)) * 34, Math.max(0, Math.sin(g)) * .4]; });

  // ---------- el pueblo ----------
  const teja = (c, x, y, w) => { caja(c, x - 14, y - 26, w + 28, 26, 5); linea(c, null, 7); pinta(c, null, '#74241a'); for (let i = 0; i < (w + 28) / 22 - .5; i++) { caja(c, x - 14 + i * 22, y - 26, 20, 31, [6, 6, 10, 10]); linea(c, null, 4); pinta(c, null, i % 3 ? '#a8402f' : '#93342a'); } };
  const casa = (c, z, x, w, h, col, puerta) => {
    caja(c, x, S - h, w, h); linea(c, null, 7); pinta(c, null, col[0]); c.save(); caja(c, x, S - h, w, h); c.clip(); c.fillStyle = col[1]; c.fillRect(x + w - 30, S - h, 30, h); for (let i = 0; i < 7; i++) { ovalo(c, x + z() * w, S - 60 - z() * (h - 90), 14 + z() * 26, 6 + z() * 9); pinta(c, null, '#ffffff14'); } c.fillStyle = ANIL; c.fillRect(x, S - 50, w, 50); c.fillStyle = '#2f4c5c'; c.fillRect(x, S - 50, w, 6); c.restore(); teja(c, x, S - h, w);
    if (puerta) { caja(c, x + puerta, S - 124, 66, 126, [30, 30, 0, 0]); linea(c, null, 7); pinta(c, null, '#5b361b'); for (const q of [18, 33, 48]) linea(c, P2(`M${x + puerta + q} ${S - 108}L${x + puerta + q} ${S}`), 3, '#3a2010'); ovalo(c, x + puerta + 54, S - 58, 4); pinta(c, null, '#d9b45c'); }
  };
  // ventanas: x, y, ancho, alto, cuando se enciende con el grito, vecino
  const VENT = [[-214, -14, 58, 74, .0, 1], [-104, -14, 58, 74, .22, 0], [22, 38, 56, 70, .34, 2], [100, 38, 56, 70, .5, 0], [374, 8, 58, 74, .6, 3], [470, 8, 58, 74, .72, 0], [-424, 70, 58, 70, .8, 0]];
  const FACHADA = [['#d9b08a', '#b98c6c'], ['#e4c29a', '#c39a76'], ['#cfa07e', '#ad8064'], ['#dcb793', '#b88f70']];
  const ventana = (c, [x, y, w, h, , vec], luz, t) => {
    caja(c, x - 7, y - 7, w + 14, h + 14, 4); linea(c, null, 6); pinta(c, null, '#8a5b3c'); caja(c, x, y, w, h, 2); linea(c, null, 5); pinta(c, null, luz > .5 ? '#ffe09a' : '#3a2a30');
    if (luz > .5 && vec) { c.save(); c.clip(); const p = [0, piel.charco, piel.tierra, piel.musgo][vec]; R.rana(c, { x: x + w / 2 - 6 * (x > 100 ? -1 : 1), y: y + h + 74 - 12 * luz, s: .62, d: x > 100 ? -1 : 1, piel: p, ropa: vec === 2 ? { gorro: 'boina', cejas: 1 } : vec === 3 ? { gorro: 'cinta', color: [CREMA] } : {}, lid: .05, boca: .5 + Math.sin(t * 9 + x) * .3, mira: [.4, .7] }); c.restore(); }
    else { c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h * .5); c.lineTo(x + w, y + h * .5); linea(c, null, 4); }
    caja(c, x - 9, y + h + 4, w + 18, 9, 2); linea(c, null, 5); pinta(c, null, '#e8cfa6');
  };
  const molino = (c, x, y, s, g) => { c.save(); c.translate(x, y); c.scale(s, s); pinta(c, P2('M-26 0L-20-74L20-74L26 0Z'), '#2c0f16'); pinta(c, P2('M-25-73L0-106L25-73Z'), '#2c0f16'); c.translate(0, -78); c.rotate(g); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillStyle = '#2c0f16'; c.fillRect(-1.500, 0, 3, 74); c.fillRect(-1.500, 16, 15, 56); } c.restore(); };
  const farola = (c, x) => { pilote(c, x, -72, S + 4, 13); linea(c, P2(`M${x}-66C${x}-104 ${x + 34}-108 ${x + 40}-88`), 13); linea(c, P2(`M${x}-66C${x}-104 ${x + 34}-108 ${x + 40}-88`), 6, '#574b42'); const F = P2(`M${x + 22}-88L${x + 58}-88L${x + 50}-50L${x + 30}-50Z`); linea(c, F, 8); pinta(c, F, '#ffe9ae'); };

  const cieloCalle = (c, e, cam, t) => {
    lleno(c, e, e.arr - 4, 190, degradado(c, Math.max(e.arr, -520), 190, '#160a18', '#4a1522', '#a8341f', '#ee8a48'));
    c.fillStyle = '#ffeccb'; for (let i = 0; i < 40; i++) { const w = 1500, x = ((i * 211.7 - cam * .04) % w + w) % w - 1050; c.globalAlpha = .35 + .35 * Math.sin(t * 1.4 + i * 2); c.fillRect(x, -430 + i * 71 % 330, 3, 3); } c.globalAlpha = 1;
    const lx = 262 - cam * .08; c.globalAlpha = .6; c.drawImage(capas.luz, lx - 330, -290 - 330, 660, 660); c.globalAlpha = 1; ovalo(c, lx, -290, 118); pinta(c, null, '#fbe8bd'); for (const [a, b, r] of [[-46, -30, 24], [30, 34, 30], [-30, 48, 15], [52, -34, 13]]) { ovalo(c, lx + a, -290 + b, r); pinta(c, null, '#e8cd95'); }
    const m = cam * .22; c.beginPath(); c.moveTo(e.izq - 9, 260); for (let x = e.izq - 9; x < e.der + 40; x += 30) c.lineTo(x, 40 + Math.sin((x + m) * .0043) * 46 + Math.sin((x + m) * .011) * 12); c.lineTo(e.der + 40, 260); c.closePath(); pinta(c, null, '#3a121b');
    for (const [x, s] of [[-820, .9], [-610, 1.15], [-390, .95], [-1330, 1], [-1120, 1.1], [180, .8], [420, 1]]) { const X = x - m; if (X > e.izq - 120 && X < e.der + 120) molino(c, X, 46 + Math.sin(x * .0043) * 46 + Math.sin(x * .011) * 12, s, t * .35 + x); }
  };
  const suelo = (c, e) => { lleno(c, e, S - 6, S + 46, '#7a5140'); lleno(c, e, S - 6, S, '#a87a5c'); lleno(c, e, S + 46, S + 54, '#2a1512'); lleno(c, e, S + 54, e.aba + 4, degradado(c, S + 54, 470, '#4d2c25', '#1d0f0f')); };
  const losas = (c, e, cam) => { c.beginPath(); for (let x = Math.floor((e.izq + cam) / 96) * 96; x < e.der + cam + 96; x += 96) { c.moveTo(x - cam, S + 1); c.lineTo(x - cam - 18, S + 46); } linea(c, null, 3, '#5a382c'); c.fillStyle = '#6b4236'; for (let x = Math.floor((e.izq + cam) / 74) * 74, i = 0; x < e.der + cam + 74; x += 74, i++) for (let j = 0; j < 3; j++) { ovalo(c, x - cam + (j % 2) * 37, S + 78 + j * 36, 27, 11); c.fill(); } };

  // ---------- pasos en la calle: que hace la rana y que hace la cigüeña ----------
  const PALMAS = { cosaC: 'abierta', cosaL: 'abierta', mc: [56, -104, -.6], ml: [66, -116, -.55] };
  const DIST = 3.8, GRITO = 3.6;
  const heroe = [
    t => ({ ...HEROE, x: -150, cosaC: 'movil', mc: [50, -98 + Math.sin(t * 2) * 1.500, .12], ml: [30, -60, 0], lid: .5, mira: [.7, .75], cab: .1, hy: -67 + Math.sin(t * 2) }),
    t => { const u = t % 5.6, izq = u > 2.8; return { ...HEROE, x: -110, d: izq ? -1 : 1, lid: Math.min(Math.abs(u - 2.8), u, 5.6 - u) < .1 ? 1 : .02, mira: [.75, -.35], cab: -.12 + Math.sin((u % 2.8) / 2.8 * Math.PI) * -.06, hy: -70, mc: [18, -56, .6], ml: [26, -62, .5], cosaC: 'movil' }; },
    t => { const u = t % DIST, f = tramo(u, .78, 1.12), v = tramo(u, 2.3, 3.5), a = Math.sin(Math.PI * f); return { ...HEROE, ...PALMAS, x: -110 - 116 * suave(f) + 116 * suave(v), y: S - a * 46 - Math.abs(Math.sin(v * Math.PI * 3)) * 9, tor: -.04 - a * .16, lid: .08, ceno: .1, hy: -62, boca: a * .4, pc: [-22 - a * 10, a * 6, a * .3], pl: [18 + a * 8, -3 + a * 4, a * -.3] }; },
    t => { const u = t % GRITO, g = pulso(u, .85, .12, 1.35, .3), i = pulso(u, .2, .5, .12, .1), b = g ? Math.sin(t * 46) * 1.500 : 0; return { ...HEROE, ...PALMAS, x: -190 + b, tor: -i * .16 + g * .12, hy: -64 - i * 4 + g * 2, est: i * .06, boca: Math.max(g, .06), lid: g ? .3 : .06, ceno: .22, cab: -.06 - g * .06, mc: [58 + g * 8, -104 - g * 6, -.6], ml: [68 + g * 6, -118 - g * 6, -.55], enCara: c => { const r = 12 + i * 8 + g * 32 + b; ovalo(c, 30, 26 + r * .62, r * 1.1, r * .9); linea(c, null, 6); pinta(c, null, '#f3cf86'); ovalo(c, 22, 20 + r * .45, r * .42, r * .26, -.4); pinta(c, null, '#fff3d6'); } }; },
    t => ({ ...HEROE, x: PLAZA + 34, d: 1, lid: .05 + pulso(t % 4, 1, .06, .06, .06), mira: [.8, -.1], est: Math.sin(t * 4.5) * .02, boca: .22 + Math.sin(t * 4.5) * .1, mc: [30, -64, .2], ml: [40, -70, .2] }),
  ];
  const mala = [
    t => ({ x: 262, y: -212, s: .6, d: -1, cab: [74 + Math.sin(t * .9) * 8, -290], pico: .95 + Math.sin(t * .9) * .08, abre: pulso(t % 5, 3, .1, .1, .1) * .2, pies: [[-6, 0], [18, -58, .9]], lid: .5, ceno: .35, mira: [.6, .5] }),
    t => ({ x: 296, y: S, s: 1.06, d: -1, cab: [70, -316 + Math.sin(t * 1.3) * 5], pico: .32, pies: [[-14, 0], [22, 0]], lid: .5, ceno: .35, mira: [.6, .3] }),
    t => { const u = t % DIST, f = suave(tramo(u, .1, .95)), p = pulso(u, .92, .12, .2, .3), v = suave(tramo(u, 1.9, 3.3)), pasoA = f < 1 ? f : v < 1 && v > 0 ? 1 - v : 0; return { x: 262 - 70 * f + 70 * v, y: S, s: 1.06, d: -1, cab: [lerp(lerp(70, 34, pulso(u, .4, .3, .2, .1)), 150, p), lerp(-318, -196, p)], pico: lerp(.3, .3, p), abre: p * .16 + pulso(u, 1.5, .08, .05, .08) * .3, pies: anda(pasoA, f < 1 || (v > 0 && v < 1) ? 34 : 6), inclina: p * .12, lid: .36, ceno: .35, mira: [.6, .3] }; },
    t => { const u = t % GRITO, s = suave(tramo(u, .9, 1.2)) * (1 - suave(tramo(u, 3, 3.5))); return { x: 236 + 74 * s, y: S, s: 1.06, d: -1, cab: [lerp(80, 26, s), -318 - s * 14], pico: lerp(.3, -.32, s), abre: s * .34, vuelo: s * .9, aleteo: s * Math.sin(t * 17) * .4, pies: s > .1 ? [[-20, 0], [34, -26 * Math.abs(Math.sin(t * 9)), .4]] : [[-14, 0], [22, 0]], inclina: -s * .14, lid: lerp(.36, .02, s), ceno: lerp(.35, -.3, s), mira: [.5, .2] }; },
    t => ({ x: PLAZA + 432, y: S, s: .96, d: -1, cab: [44, -268 + Math.sin(t * 1.6) * 4], pico: .55, pies: [[-14, 0], [22, 0]], lid: .56, ceno: -.18, mira: [.5, .1], inclina: .1 }),
  ];
  const vuela = (a, b, f) => { const g = Math.sin(Math.PI * f); return { ...b, x: lerp(a.x, b.x, f) + g * 120, y: lerp(a.y, b.y, suave(f)) - g * 40, s: lerp(a.s, b.s, f), cab: a.cab.map((v, i) => lerp(v, b.cab[i], f)), pico: lerp(a.pico, b.pico, f), vuelo: clamp(g * 3), aleteo: Math.sin(f * 40) * .6 * clamp(g * 2), pies: g > .3 ? [[-60, -40, 1], [-40, -34, 1]] : b.pies }; };

  const calle = (c, e, i, f) => {
    const { t } = e, cam = i === 3 ? lerp(0, PLAZA, f) : i === 4 ? PLAZA : 0, fuera = tramo(-cam, 200, 1000), en = k => clamp(1 - Math.abs(e.s - k) * 6.500), H = f ? mezcla(heroe[i](t), heroe[i + 1](t), f) : heroe[i](t), A = mala[i](t), B = mala[i + 1]?.(t), u = t % GRITO, voz = pulso(u, .85, .12, 1.35, .3) * en(3);
    cieloCalle(c, e, cam, t); suelo(c, e); losas(c, e, cam);
    c.save(); c.translate(-cam, 0); for (const k of capas.pueblo) if (k.x < cam + e.der + 20 && k.x + k.w > cam + e.izq - 20) Obra.pon(c, k);
    const luz = v => en(3) ? tramo(u, .95 + v[4], 1 + v[4]) * (u < 3.4 ? 1 : 0) : 0; for (const v of VENT) ventana(c, v, luz(v), t);
    farola(c, -36); farola(c, -700);
    // el cartel que dice por donde se sale
    pilote(c, -356, 34, S, 13); const F = P2('M-436 40L-290 40L-290 92L-436 92L-466 66Z'); linea(c, F, 8); pinta(c, F, CREMA); texto(c, 'PLAZA', -366, 69, 40, '#7d120c', null);
    // noche: todo baja menos las luces
    c.restore(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = lerp(.82, .3, fuera); lleno(c, e, -330, 90, degradado(c, -330, 90, '#ffffff', '#8a78a8')); lleno(c, e, 90, e.aba + 4, '#8a78a8'); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.save(); c.translate(-cam, 0);
    // cono de luz de las farolas y luz de la plaza
    c.globalCompositeOperation = 'lighter'; for (const x of [4, -660]) { const g = c.createLinearGradient(0, -60, 0, S + 30); g.addColorStop(0, '#ffcf7a88'); g.addColorStop(1, '#ffcf7a10'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 14, -56); c.lineTo(x + 14, -56); c.lineTo(x + 176, S + 26); c.lineTo(x - 176, S + 26); c.fill(); c.drawImage(capas.luz, x - 90, -156, 180, 180); } c.globalAlpha = .7; c.drawImage(capas.luz, PLAZA - 560, -230, 1000, 760); c.globalAlpha = 1;
    for (const v of VENT) if (luz(v)) { c.globalAlpha = .5 * en(3); c.drawImage(capas.luz, v[0] + v[2] / 2 - 110, v[1] + v[3] / 2 - 110, 220, 220); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (cam < -300) bar(c, t);
    // paso 1: la mirada barre la calle
    const mira = en(1);
    if (mira) { const w = t % 5.6, q = w % 2.8 / 2.8, d = w > 2.8 ? -1 : 1, a = -.42 + suave(tramo(q, .1, .9)) * .72, x = -110 + d * 28, y = S - 186, g = c.createRadialGradient(x, y, 10, x, y, 620); g.addColorStop(0, '#ffeeb4cc'); g.addColorStop(1, '#ffeeb400'); c.globalCompositeOperation = 'lighter'; c.globalAlpha = mira * .62 * tramo(q, 0, .08) * (1 - tramo(q, .93, 1)); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + d * Math.cos(a - .2) * 640, y + Math.sin(a - .2) * 640); c.lineTo(x + d * Math.cos(a + .2) * 640, y + Math.sin(a + .2) * 640); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      const ve = pulso(w, .75, .12, 1.7, .2) * mira, sale = pulso(w, 3.6, .12, 1.7, .2) * mira; if (ve) { c.save(); c.translate(216, -218); c.scale(ve, ve); c.rotate(Math.sin(t * 9) * .06); texto(c, '¡OJO!', 0, 0, 84, '#ff5a3a', '#17110b', 18); c.restore(); } if (sale) { c.save(); c.translate(-352, -30); c.scale(sale, sale); texto(c, 'SALIDA', 0, 0, 58, '#ffe9ae', '#17110b', 13); linea(c, P2(`M34 48L${-34 - Math.sin(t * 8) * 8} 48M${-14 - Math.sin(t * 8) * 8} 30L${-34 - Math.sin(t * 8) * 8} 48L${-14 - Math.sin(t * 8) * 8} 66`), 20); linea(c, P2(`M34 48L${-34 - Math.sin(t * 8) * 8} 48M${-14 - Math.sin(t * 8) * 8} 30L${-34 - Math.sin(t * 8) * 8} 48L${-14 - Math.sin(t * 8) * 8} 66`), 10, '#ffe9ae'); c.restore(); } }
    // paso 2: hasta donde llega el pico
    const mide = en(2), C2 = mala[2](t);
    if (mide) { c.globalAlpha = mide; const r = 292; c.save(); c.translate(C2.x - 14, S + 12); c.scale(1, .17); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#e2452c2e'; c.fill(); c.setLineDash([22, 18]); c.lineDashOffset = t * 30; c.lineWidth = 16; c.strokeStyle = '#ff6a48'; c.stroke(); c.setLineDash([]); c.restore(); c.globalAlpha = 1; }
    // la cigüeña, sus plumas y su sombra
    const M = !f || !B ? A : i === 0 ? vuela(A, B, f) : i === 3 ? (f < .5 ? A : B) : mezclaC(A, B, f); if (i > 0 || f > .4) sombra(c, M.x, S + 6, 92 * (i ? 1 : tramo(f, .4, 1)), .36);
    ciguena(c, M); if (voz) for (let k = 0; k < 6; k++) { const q = tramo(u, .92 + [0, .3, .12, .5, .22, .4][k], 2.7 + [.5, .1, .7, .3, .2, .6][k]); if (q > 0 && q < 1) { c.save(); c.translate(M.x + [-96, 60, -30, 104, -140, 8][k] * (.4 + q * .6) + Math.sin(q * 9 + k * 2) * 24, -40 + q * 290 - (1 - q) * 30); c.rotate(Math.sin(q * 8 + k) * .8); const G = P2('M0-20C12-8 10 12 0 20C-10 12-12-8 0-20Z'); linea(c, G, 6); pinta(c, G, k % 2 ? '#2a2420' : '#fbf3e0'); c.restore(); } }
    // la rana
    if (i === 3 && f) H.d = f > .04 && f < .96 ? -1 : H.d; const P = i === 3 ? bote(H, f, 5, 120) : f ? bote(H, f, 1, 40) : H; sombra(c, P.x, S + 6, 62 * (1 - clamp((S - P.y) / 300)), .36); rana(c, P);
    const brillo = i === 0 ? 1 - tramo(f, 0, .4) : 0; if (brillo) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = brillo * .8; c.drawImage(capas.movil, P.x - 40, P.y - 260, 240, 240); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    if (mide) { const a = P.x + 74, b = C2.x - 60, y = S + 104, q = tramo(b - a, 120, 200); c.globalAlpha = mide * q; const D = P2(`M${a} ${y}L${b} ${y}M${a + 20} ${y - 15}L${a} ${y}L${a + 20} ${y + 15}M${b - 20} ${y - 15}L${b} ${y}L${b - 20} ${y + 15}`); linea(c, D, 17); linea(c, D, 8, CREMA); texto(c, 'DOS PASOS', (a + b) / 2, y - 1, 46, CREMA, '#17110b', 16); c.globalAlpha = 1; }
    if (voz) { const x = P.x + 92, y = S - 168; c.lineCap = 'round'; for (let k = 0; k < 4; k++) { const q = (t * 1.7 + k / 4) % 1; c.globalAlpha = voz * (1 - q); c.beginPath(); c.arc(x, y, 40 + q * 330, -.62, .5); c.lineWidth = 13; c.strokeStyle = '#ffe9ae'; c.stroke(); } c.globalAlpha = 1; c.save(); c.translate(-20 + Math.sin(t * 50) * 4, -226 + Math.cos(t * 43) * 4); c.rotate(-.05); c.scale(lerp(.4, 1, voz), lerp(.4, 1, voz)); texto(c, '¡ATRÁS!', 0, 0, 176, '#ffe9ae', '#17110b', 34); c.restore(); }
    c.restore();
  };
  const mezclaC = (a, b, f) => { const o = { ...b }; for (const k of ['x', 'y', 's', 'pico', 'abre', 'vuelo', 'aleteo', 'inclina', 'lid', 'ceno']) o[k] = lerp(a[k] ?? 0, b[k] ?? 0, f); o.cab = a.cab.map((v, i) => lerp(v, b.cab[i], f)); return o; };

  // la plaza: luz y gente
  const bar = (c, t) => {
    const X = PLAZA; caja(c, X - 250, S - 214, 250, 214, 4); linea(c, null, 9); pinta(c, null, '#ffd98c'); c.save(); c.clip(); for (const [x, h] of [[-226, 34], [-200, 46], [-176, 30], [-60, 42], [-34, 30]]) { caja(c, X + x, S - 128 - h, 16, h, 4); pinta(c, null, '#c9803c'); } c.fillStyle = '#c9803c'; c.fillRect(X - 250, S - 128, 250, 6); caja(c, X - 250, S - 66, 250, 66); pinta(c, null, '#8a5b2d'); c.restore();
    R.rana(c, { x: X - 132, y: S - 4, s: 1.12, d: 1, piel: piel.tierra, panza: 1.2, ropa: { camiseta: ['#fff3d6', '#d8c39a'], gorro: 'boina', cejas: 1 }, cosaC: 'movil', mc: [40, -146, -.1], ml: [34, -64, .2], lid: .2, ceno: .2, boca: Math.max(0, Math.sin(t * 9)) * .5, mira: [.7, 0] });
    // toldo y rotulo
    for (let k = 0; k < 9; k++) { const x = X - 282 + k * 35; const G = P2(`M${x} ${S - 236}L${x + 35} ${S - 236}L${x + 35} ${S - 188}C${x + 31} ${S - 172} ${x + 4} ${S - 172} ${x} ${S - 188}Z`); linea(c, G, 7); pinta(c, G, k % 2 ? CREMA : ROJO); }
    caja(c, X - 206, S - 318, 160, 66, 6); linea(c, null, 9); pinta(c, null, '#7d120c'); texto(c, 'BAR', X - 126, S - 283, 56, '#ffe9ae', null);
    c.save(); c.translate(X - 22, S - 232 + Math.sin(t * 3) * 4); const G = P2('M-54-44L54-44C64-44 66-38 66-32L66 18C66 28 60 30 54 30L-12 30L-38 58L-34 30L-54 30C-62 30-66 26-66 18L-66-32C-66-40-62-44-54-44Z'); linea(c, G, 9); pinta(c, G, '#fff3d6'); texto(c, '112', 0, -5, 62, '#a31a0e', null); c.restore();
    // la guirnalda de la plaza y otra vecina
    c.beginPath(); c.moveTo(X - 480, -160); c.quadraticCurveTo(X - 120, -70, X + 210, -190); linea(c, null, 5); for (let k = 1; k < 9; k++) { const q = k / 9, x = (1 - q) ** 2 * (X - 480) + 2 * q * (1 - q) * (X - 120) + q * q * (X + 210), y = (1 - q) ** 2 * -160 + 2 * q * (1 - q) * -70 + q * q * -190 + 12; ovalo(c, x, y, 9, 11); linea(c, null, 5); pinta(c, null, '#fff0c0'); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .7; c.drawImage(capas.luz, x - 44, y - 44, 88, 88); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    sombra(c, X + 150, S + 6, 78, .36); R.rana(c, { x: X + 150, y: S, s: 1.36, d: 1, piel: piel.musgo, ropa: { calzon: ['#5a4632', '#33261a', '#f4d9a0'], camiseta: ['#2f6a5a', '#1d463b'], gorro: 'coleta', color: ['#3a2115', '#6b4326', ROJO] }, cosaL: 'abierta', ml: [66, -112, -.75], mc: [-36, -76, 2.6], codoC: -1, lid: .3, ceno: .26, mira: [.75, -.1], tor: .04 });
    sombra(c, X - 330, S + 6, 66, .36); R.rana(c, { x: X - 330, y: S, s: 1.2, d: 1, piel: piel.charco, ropa: { calzon: ['#2b2622', '#14100c', '#5b5148'], chaleco: ['#b0231a', '#74110b'] }, lid: .24, ceno: .2, mira: [.7, 0], mc: [36, -92, -.6], ml: [48, -98, -.6] });
  };

  // ---------- paso 5: el callejon ----------
  const CALLEJON = 6.6, callejon = (c, e) => {
    const { t } = e, u = t % CALLEJON; cieloCalle(c, e, 600, t); suelo(c, e); losas(c, e, 40); Obra.pon(c, capas.callejon);
    c.globalCompositeOperation = 'multiply'; c.globalAlpha = .8; lleno(c, e, -330, 90, degradado(c, -330, 90, '#ffffff', '#8a78a8')); lleno(c, e, 90, e.aba + 4, '#8a78a8'); c.globalAlpha = 1; c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, -60, 0, S + 30); g.addColorStop(0, '#ffcf7a80'); g.addColorStop(1, '#ffcf7a14'); c.fillStyle = g; c.beginPath(); c.moveTo(330, -56); c.lineTo(358, -56); c.lineTo(560, S + 26); c.lineTo(120, S + 26); c.fill(); c.drawImage(capas.luz, 344 - 100, -156, 200, 200); c.globalCompositeOperation = 'source-over'; farola(c, 304);
    const pica = tramo(u, 1.5, 1.62), clavado = u > 1.62 && u < 4.1, suelta = tramo(u, 4.1, 4.3), arma = pulso(u, .7, .6, .16, .1), T = clavado ? Math.sin(t * 34) * 3 * (Math.sin(t * 3) > 0 ? 1 : .2) : 0;
    // hueco por donde salir
    const h = pulso(u, .5, .3, 1.5, .3); if (h) { c.globalAlpha = h; const o = (t * 60) % 44; c.save(); c.setLineDash([26, 18]); c.lineDashOffset = -o; c.beginPath(); c.moveTo(-110, S + 92); c.lineTo(300, S + 92); c.lineWidth = 22; c.strokeStyle = '#17110b'; c.stroke(); c.lineWidth = 12; c.strokeStyle = '#ffe9ae'; c.stroke(); c.restore(); const D = P2(`M296 ${S + 60}L344 ${S + 92}L296 ${S + 124}Z`); linea(c, D, 9); pinta(c, D, '#ffe9ae'); texto(c, 'HUECO', 70, S + 92, 54, '#ffe9ae', '#17110b', 18); c.globalAlpha = 1; }
    // la cigüeña se queda clavada
    const duda = tramo(u, 4.6, 4.8) * (1 - tramo(u, 6, 6.2)), x = 176 + suelta * 34 - pica * 0, cab = clavado ? [226 + T, -172] : u < 1.62 ? [lerp(lerp(80, 16, arma), 226, pica), lerp(-318 - arma * 12, -172, pica)] : [lerp(226, 64, suelta), lerp(-172, -322, suelta)];
    const zorra = { x, y: S, s: 1.06, d: -1, cab, pico: clavado ? .12 : lerp(.3, u < 1.62 ? .12 : .1, u < 1.62 ? pica : 1), abre: duda * .1, pies: clavado ? [[-52 + Math.sin(t * 20) * 6, 0], [34, -Math.abs(Math.sin(t * 10)) * 20, .3]] : [[-14, 0], [22, 0]], inclina: (clavado || pica) && u < 4.1 ? .16 : -suelta * (1 - duda) * .1, lid: clavado ? .04 : duda ? .1 : .36, ceno: clavado || duda ? -.2 : .35, mira: clavado ? [.6, .1] : duda ? [Math.sin(t * 5) * .9, 0] : [.6, .3] };
    // la rana: guardia, esquiva y fuera
    const esq = tramo(u, 1.36, 1.5), huye = tramo(u, 1.72, 3.1), n = huye * 4 % 1, a = Math.sin(Math.PI * n) * (huye > 0 && huye < 1 ? 1 : 0), b = Math.abs(Math.sin(t * 5.4)), rx = -172 + huye * 900;
    const yo = { ...HEROE, x: rx, y: S - (huye ? a * 74 : b * 3), hy: huye ? -48 - a * 20 : lerp(-64 + b * 5, -30, esq), tor: huye ? .2 + a * .3 : lerp(.03, .5, esq), cab: huye ? -.1 : esq * .1, lid: .1, ceno: huye ? 0 : .16, boca: huye ? .5 : .05, mira: [.7, -.2 - esq * .5], mc: huye ? [46 + a * 10, -90 - a * 20, -.3] : [32, -112, -1], ml: huye ? [56 + a * 8, -98 - a * 22, -.3] : [52, -118, -.9], pc: huye ? [-18 - 32 * a, 13 * a, .8 * a] : [-24, -b * 2, 0], pl: huye ? [12 - 28 * a, 12 * a - 2, .7 * a] : [20, -4, 0] };
    sombra(c, zorra.x, S + 6, 92, .36); if (rx < 60) { ciguena(c, zorra); sombra(c, rx, S + 6, 62, .36); rana(c, yo); } else { if (rx < 700) { sombra(c, rx, S + 6, 62, .36); } ciguena(c, zorra); if (rx < 700) rana(c, yo); }
    if (u > 1.6 && u < 4.1) { linea(c, P2('M-232 62L-262 40M-234 74L-272 80M-230 86L-258 112M-236 58L-240 24'), 6, '#17110b'); } Obra.chispa(c, -214, 74, 44, pulso(u, 1.58, .04, .1, .2), 9);
    if (duda) { c.globalAlpha = duda; texto(c, '¿?', 150 + Math.sin(t * 4) * 5, -396, 90, '#ffe9ae', '#17110b', 18); c.globalAlpha = 1; }
    // fundido en circulo, para volver a empezar
    const cierra = Math.max(tramo(u, 6.15, 6.45), 1 - tramo(u, 0, .3)); if (cierra && !e.f) { const r = lerp(900, 0, suave(cierra)); c.beginPath(); c.rect(e.izq - 9, e.arr - 9, e.der - e.izq + 18, e.aba - e.arr + 18); c.arc(u > 3 ? 160 : -160, u > 3 ? -120 : 130, r, 0, TAU, true); pinta(c, null, '#120b08'); }
  };

  // ---------- paso 6: el juzgado ----------
  const JUICIO = 7, juzgado = (c, e) => {
    const { t } = e, u = t % JUICIO, golpe = [1, 2.2, 3.4].reduce((a, q) => Math.max(a, pulso(u, q - .14, .14, .05, .25)), 0), alza = [1, 2.2, 3.4].reduce((a, q) => Math.max(a, pulso(u, q - .5, .3, .06, .12)), 0);
    lleno(c, e, e.arr - 4, S + 4, degradado(c, -440, S, '#3b0f10', '#6b1a16', '#7a241b')); for (let x = Math.floor(e.izq / 116) * 116; x < e.der + 116; x += 116) { c.fillStyle = '#0000001c'; c.fillRect(x, e.arr, 5, S - e.arr); }
    lleno(c, e, S - 96, S, '#4a2412'); lleno(c, e, S - 100, S - 88, '#8a5b2d'); for (let x = Math.floor(e.izq / 116) * 116; x < e.der + 116; x += 116) { caja(c, x + 14, S - 76, 88, 58, 4); linea(c, null, 4, '#2b140a'); } lleno(c, e, S, S + 8, '#17110b'); lleno(c, e, S + 8, e.aba + 4, degradado(c, S, 470, '#6b3a1f', '#24120a'));
    // los tres requisitos
    [['1', 'ME ATACA'], ['2', 'LO JUSTO'], ['3', 'NO EMPECÉ']].forEach(([n, txt], k) => { const on = u > [1, 2.2, 3.4][k] && u < 6.7, z = pulso(u, [1, 2.2, 3.4][k], .06, .05, .2), x = (k - 1) * 292; c.save(); c.translate(x, -330); c.scale(1 + z * .1, 1 + z * .1); caja(c, -134, -58, 268, 124, 8); linea(c, null, 10); pinta(c, null, on ? '#ffe2a2' : '#4a1c14'); texto(c, n, -92, 6, 92, on ? '#a31a0e' : '#7a3a2a', null); texto(c, txt, 34, 4, 44, on ? '#17110b' : '#8a4a36', null); if (on) { const V = P2('M92 62L112 84L150 36'); linea(c, V, 24); linea(c, V, 13, '#7fa03a'); } c.restore(); });
    caja(c, -168, -214, 336, 128, 6); linea(c, null, 10); pinta(c, null, '#d9b45c'); caja(c, -154, -200, 308, 100, 3); linea(c, null, 5); pinta(c, null, '#f6d592'); texto(c, 'ART. 20.4', 0, -164, 64, '#7d120c', null); texto(c, 'CÓDIGO PENAL', 0, -118, 29, '#17110b', null);
    // el juez, detras del estrado
    R.rana(c, { x: -6, y: S - 34, s: 1.42, d: 1, piel: piel.tierra, panza: 1.24, ropa: { camiseta: ['#2b2622', '#14100c'], golilla: 1, cejas: 1 }, cosaC: 'mazo', mc: [lerp(56, 40, alza), lerp(-78, -128, alza) + golpe * 6, lerp(1.35, .1, alza)], ml: [-10, -62, 0], lid: .34, ceno: .2, boca: Math.max(0, Math.sin(t * 8)) * .5 * (golpe || alza ? 0 : 1), mira: [Math.sin(t * .7) * .7, .3] });
    caja(c, -226, S - 128, 452, 134, 6); linea(c, null, 10); pinta(c, null, '#7a4322'); caja(c, -244, S - 146, 488, 26, 5); linea(c, null, 9); pinta(c, null, '#a8713a'); caja(c, -204, S - 104, 408, 92, 4); linea(c, null, 5, '#4d2812'); caja(c, 92, S - 162, 60, 18, 5); linea(c, null, 7); pinta(c, null, '#5b361b'); Obra.chispa(c, 122, S - 168, 28, golpe > .9 ? 1 : 0, 9);
    // la balanza se equilibra
    const inc = (1 - suave(tramo(u, .9, 3.6))) * .3 + Math.sin(t * 2.2) * .02; c.save(); c.translate(-20, S - 92); linea(c, P2('M0 0L0 66M-24 68L24 68'), 13); linea(c, P2('M0 0L0 66M-24 68L24 68'), 6, '#d9b45c'); c.rotate(inc); linea(c, P2('M-88 0L88 0'), 13); linea(c, P2('M-88 0L88 0'), 6, '#d9b45c'); for (const k of [-88, 88]) { c.save(); c.translate(k, 0); c.rotate(-inc); linea(c, P2('M0 0L-22 32M0 0L22 32'), 3); const G = P2('M-30 32L30 32C24 50-24 50-30 32Z'); linea(c, G, 7); pinta(c, G, '#d9b45c'); c.translate(0, 24); c.scale(.55, .55); if (k < 0) { const Q = P2('M-34 0L34 8L-34 16Z'); linea(c, Q, 8); pinta(c, Q, '#d8432e'); } else { c.translate(-14, 0); R.cosas.guante(c, piel.oliva); } c.restore(); } c.restore();
    sombra(c, -330, S + 8, 62); rana(c, { ...HEROE, x: -330, y: S + 6, s: 1.08, d: 1, lid: .05, boca: u > 3.5 ? .5 : .1, mira: [.6, -.5], mc: [30, -70, .1], ml: [38, -76, .1], hy: -67 + (u > 3.5 ? Math.abs(Math.sin(t * 6)) * 4 : 0) });
    sombra(c, 366, S + 8, 80); ciguena(c, { x: 372, y: S + 6, s: .86, d: -1, cab: [62, -262 + Math.sin(t * 1.5) * 4], pico: .75, lid: .5, ceno: -.3, mira: [.4, .5], inclina: .1, venda: 1 });
  };

  const escena = (c, e, i, f) => i < 5 ? calle(c, e, i, i < 4 ? f : 0) : i === 5 ? callejon(c, e) : juzgado(c, e);
  Cuento.monta({
    suena(e, S) {
      const o = k => Cuento.oye(e, k), de = k => Cuento.compas(e, S, o(k)), dentro = o(6); S.fondo('escena', { grillos: 1 - dentro, viento: .5 * (1 - dentro), gente: .3 * o(4) }); S.lejos(e, .1 * (1 - dentro)); Cuento.brincos(e, S, 3, 5); Cuento.barre(e, S, 4); Cuento.barre(e, S, 5); if ((e.s0 - .12) * (e.s - .12) < 0) S.toca('aletazo', { g: 1, x: .5 });
      let si = de(0); if (o(0) && S.azar(e, 4) && Math.sin(e.t * 1.3) > -.2) S.toca('tecla', { g: o(0) }); si('crotoreo', 5, 3, .7, { n: 9, x: .5, eco: .5 });
      si = de(1); si('zas', 5.6, .2, .6, { x: .3 }); si('alerta', 5.6, .8, 1, { x: .4 }); si('zas', 5.6, 3, .6, { x: -.3 }); si('dos', 5.6, 3.65, .9, { x: -.6 });
      si = de(2); for (const t of [.3, .52, .74]) si('pisa', DIST, t, .8, { x: .4 }); si('salto', DIST, .78, .6, { x: -.2 }); si('zas', DIST, .86, .8, { x: .2 }); si('pop', DIST, 1.04, 1, { f: .7 }); si('pisa', DIST, 1.13, .8, { x: -.4 }); si('crotoreo', DIST, 1.5, .9, { n: 7, x: .3 }); for (const t of [2.3, 2.65, 3]) si('pisa', DIST, t, .6, { x: .4 });
      si = de(3); si('aire', GRITO, .16, 1, { x: -.3 }); si('grito', GRITO, .86, 1.15, { x: -.2, eco: .4 }); for (const v of VENT) si('luz', GRITO, .97 + v[4], .9, { n: 12 + v[4] * 12 | 0, x: v[0] / 480 }); si('aletazo', GRITO, 1.15, 1, { x: .5 }); si('crotoreo', GRITO, 1.4, .8, { n: 12, x: .5 }); si('aletazo', GRITO, 1.9, .7, { x: .5 });
      si = de(4); si('llama', 6, .5, .7); if (o(4) && S.azar(e, 2.4)) S.toca('cuchi', { v: [.95, .5, .7][Math.random() * 3 | 0], g: S.rnd(.4, .9) * o(4), x: S.rnd(-.6, .4) }); if (o(4) && S.azar(e, .3)) S.toca('brindis', { g: o(4), x: -.3 }); si('mm', 9, 5, .5, { v: .6, x: .4 });
      si = de(5); si('zas', CALLEJON, 1.34, 1.2); si('clavado', CALLEJON, 1.62, 1, { x: -.4 }); for (let k = 0; k < 4; k++) { si('salto', CALLEJON, 1.74 + k * .345, .6, { x: -.3 + k * .3 }); si('pisa', CALLEJON, 2.05 + k * .345, .8, { x: -.1 + k * .3 }); } for (const t of [2.9, 3.35, 3.75]) si('uf', CALLEJON, t, .4, { v: .3 }); si('pop', CALLEJON, 4.14, 1.2, { f: .6 }); si('oh', CALLEJON, 4.75, .8, { v: .4, x: .2 });
      si = de(6); for (const t of [1, 2.2, 3.4]) { si('mazo', JUICIO, t, 1.1); si('ding', JUICIO, t + .08, .8, { n: 12 + t * 2 | 0 }); } si('croar', JUICIO, 3.95, .8, { v: .4, x: -.6 }); for (const t of [4.7, 4.95, 5.2, 5.6]) si('cuchi', JUICIO, t, 1.1, { v: 1 });
    },
    prepara(q) {
      const z = R.azar(77), k = q * .85, trozo = (x, w, f) => Obra.capa(x, -480, w, 750, k, f);
      const nido = c => { for (let i = 0; i < 46; i++) { const a = z() * Math.PI, x = 255 + Math.cos(a) * (60 + z() * 28), y = -212 + z() * 24; linea(c, P2(`M${x - 24} ${y + z() * 8}L${x + 24} ${y - z() * 8}`), 5, ['#3a2115', '#6b4326', '#8a5b2d'][i % 3]); } };
      const torre = c => { caja(c, 190, -112, 130, S + 112); linea(c, null, 8); pinta(c, null, '#b98468'); c.fillStyle = '#94644f'; c.fillRect(290, -112, 30, S + 112); for (let i = 0; i < 30; i++) { caja(c, 196 + (i % 3) * 38 + (i / 3 | 0) % 2 * 14, -100 + (i / 3 | 0) * 36, 28, 14, 2); linea(c, null, 2, '#94644f'); } c.save(); c.translate(0, 102); caja(c, 222, -178, 66, 92, [33, 33, 0, 0]); linea(c, null, 8); pinta(c, null, '#2a1218'); const B = P2('M255-150C276-148 274-116 284-106L226-106C236-116 234-148 255-150Z'); linea(c, B, 6); pinta(c, B, '#d9b45c'); const T = P2('M176-214L255-300L334-214Z'); linea(c, T, 9); pinta(c, T, '#93342a'); pinta(c, P2('M255-296L330-216L282-216Z'), '#74241a'); c.restore(); caja(c, 236, 96, 38, 60, [19, 19, 0, 0]); linea(c, null, 6); pinta(c, null, '#2a1218'); nido(c); };
      const pueblo = [
        trozo(-2900, 1150, c => { for (const [x, w, h, k, p] of [[-2880, 260, 300, 0, 60], [-2620, 230, 360, 1, 0], [-2390, 250, 280, 2, 90], [-2140, 220, 330, 3, 0], [-1920, 170, 280, 1, 50]]) casa(c, z, x, w, h, FACHADA[k], p); }),
        trozo(-1790, 800, c => { casa(c, z, -1740, 200, 310, FACHADA[0], 0); casa(c, z, -1540, 520, 390, FACHADA[1], 0); for (const x of [-1500, -1384, -1200, -1090]) { caja(c, x - 7, -108, 72, 88, 4); linea(c, null, 6); pinta(c, null, '#8a5b3c'); caja(c, x, -101, 58, 74, 2); linea(c, null, 5); pinta(c, null, '#ffe09a'); linea(c, P2(`M${x + 29}-101L${x + 29}-27M${x}-64L${x + 58}-64`), 4); } }),
        trozo(-1030, 570, c => { casa(c, z, -1020, 270, 300, FACHADA[3], 150); casa(c, z, -750, 280, 350, FACHADA[2], 0); for (const [x, y, l] of [[-980, 10, 1], [-700, -30, 0], [-580, -30, 1], [-690, 100, 0]]) { caja(c, x - 7, y - 7, 72, 82, 4); linea(c, null, 6); pinta(c, null, '#8a5b3c'); caja(c, x, y, 58, 68, 2); linea(c, null, 5); pinta(c, null, l ? '#ffe09a' : '#3a2a30'); } }),
        trozo(-490, 1400, c => { casa(c, z, -470, 220, 236, FACHADA[0], 0); casa(c, z, -250, 232, 328, FACHADA[1], 84); casa(c, z, -18, 200, 270, FACHADA[2], 70); casa(c, z, 330, 240, 306, FACHADA[3], 90); casa(c, z, 570, 330, 260, FACHADA[1], 200); torre(c); }),
      ];
      const callejon = Obra.capa(-1750, -480, 2700, 750, k * .9, c => {
        casa(c, z, 380, 300, 330, FACHADA[2], 150); casa(c, z, -120, 330, 300, FACHADA[3], 0); casa(c, z, 680, 250, 280, FACHADA[0], 0); for (const [x, y] of [[-70, 30], [60, 30], [430, 0]]) { caja(c, x - 7, y - 7, 72, 82, 4); linea(c, null, 6); pinta(c, null, '#8a5b3c'); caja(c, x, y, 58, 68, 2); linea(c, null, 5); pinta(c, null, '#3a2a30'); }
        caja(c, -1740, -200, 1518, S + 200); linea(c, null, 10); pinta(c, null, '#a8543a'); for (let j = 0; j < 17; j++) for (let i = 0; i < 24; i++) { const x = -1740 + i * 64 - (j % 2) * 32, y = -194 + j * 27; if (x > -286) continue; caja(c, x + 3, y, 58, 22, 3); pinta(c, null, ['#b9603f', '#a34c33', '#c46c48', '#94432c'][(i * 7 + j * 3) % 4]); } caja(c, -1750, -214, 1540, 22, 5); linea(c, null, 9); pinta(c, null, '#d8b48c'); c.fillStyle = '#00000030'; c.fillRect(-254, -190, 30, S + 190);
        caja(c, -420, S - 118, 96, 122, 6); linea(c, null, 9); pinta(c, null, '#3f5f4a'); caja(c, -430, S - 134, 116, 22, 6); linea(c, null, 8); pinta(c, null, '#587f63'); for (const x of [-396, -372, -348]) linea(c, P2(`M${x} ${S - 100}L${x} ${S - 14}`), 5, '#2a4434');
      });
      capas = { luz: Obra.halo('255,190,96'), movil: Obra.halo('140,205,255'), pueblo, callejon };
    },
    dibuja(c, e) {
      if (e.f && e.i > 3 && e.i < 6) { escena(c, e, e.i, 0); Cuento.cortina(c, e, () => escena(c, e, e.i + 1, 0)); } else escena(c, e, e.i, e.f);
    },
  });
}

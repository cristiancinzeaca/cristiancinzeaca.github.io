'use strict';
/* Una rana se levanta del sofá y acaba entrenando con otras.
   El mundo es un muelle largo con una parada por cartel; entre parada y parada, la rana va a saltos. */
{
  const { lerp, clamp, suave, tramo, linea, pinta, ovalo, caja, soga, piel } = R, { BASE, mezcla, bote, rana, sombra, texto, parcial, lleno, degradado } = Cuento, { hora, pulso, mano, tabla, pilote } = Obra, TAU = Math.PI * 2, P2 = s => new Path2D(s);
  const L = 1180, S = 250, AGUA = 150, ROJO = '#c02a1c', CREMA = '#f6d592'; let capas = {};
  const PIJAMA = { camiseta: ['#efe6cf', '#c9bb98'] }, DEPORTE = { camiseta: ['#efe6cf', '#c9bb98'], calzon: ['#2f6a8f', '#1c4460', '#f4d9a0'], gorro: 'cinta', color: [ROJO] };
  const RANA = { ...BASE, panza: 1.22, piel: piel.oliva };

  // ---------- 0: el sofa ----------
  const sofa = {
    pose: t => ({ ...RANA, x: -122, y: 96, d: -1, giro: 1.44, panza: 1.36, ropa: PIJAMA, tor: -.06, cab: .5, lid: .56 + pulso(t % 7, 5, .5, .7, .5) * .4, mira: [.6, .1], est: Math.sin(t * 1.7) * .018, pc: [2, 6, .1], pl: [34, -6 + Math.sin(t * 2.2) * 3, -.7], cosaC: 'mando', mc: [58, -62, .5 + pulso(t % 4.200, .6, .1, .1, .2) * .3], ml: [-28, -150, 0], cosaL: 'puno', codoL: -1, dimeBoca: 1 }),
    fondo(c, t) {
      // la tele: ponen boxeo
      caja(c, -432, 168, 176, 82, 5); linea(c, null, 9); pinta(c, null, '#5b361b'); tabla(c, -432, 196, 176, 22, '#7f5227');
      linea(c, P2('M-346 6L-386-62M-342 6L-296-70'), 9); linea(c, P2('M-346 6L-386-62M-342 6L-296-70'), 4, '#cfcabb');
      caja(c, -428, 4, 168, 164, 20); linea(c, null, 10); pinta(c, null, '#4a2c1a'); caja(c, -414, 20, 116, 116, 22); linea(c, null, 8); pinta(c, null, '#8fd0ea');
      c.save(); c.clip(); c.globalAlpha = .9; c.translate(-356, 124); c.scale(.42, .42); c.translate(-1002, -600); caja(c, 700, 560, 600, 90); pinta(c, null, '#e9dcb4'); Obra.asalto(c, t, { sinChispas: 1 }); c.restore(); for (let y = 24; y < 134; y += 7) { c.fillStyle = '#0b2b3a22'; c.fillRect(-414, y, 116, 2.500); }
      for (const y of [40, 66]) { ovalo(c, -279, y, 8); linea(c, null, 5); pinta(c, null, '#d9b45c'); } caja(c, -290, 88, 22, 44, 3); pinta(c, null, '#2b1a10');
      // el sofa
      for (const x of [-196, 262]) { caja(c, x - 9, 226, 18, 24, 3); linea(c, null, 7); pinta(c, null, '#3a2115'); }
      caja(c, -208, -10, 480, 200, 34); linea(c, null, 10); pinta(c, null, '#74241a'); caja(c, -196, -2, 224, 150, 26); pinta(c, null, '#93342a'); caja(c, 36, -2, 224, 150, 26); pinta(c, null, '#93342a'); linea(c, P2('M32 2L32 146'), 5, '#4d1510');
      caja(c, -214, 142, 492, 84, 18); linea(c, null, 10); pinta(c, null, '#74241a'); caja(c, -206, 146, 476, 38, 14); pinta(c, null, '#a8402f');
      caja(c, 98, 74, 150, 78, 26); linea(c, null, 9); pinta(c, null, '#d9b45c'); linea(c, P2('M118 92C150 82 200 82 230 94'), 4, '#f6d592');
    },
    frente(c, t, p, boca) {
      for (const x of [-250, 246]) { caja(c, x, 62, 62, 172, 28); linea(c, null, 10); pinta(c, null, '#74241a'); caja(c, x + 8, 70, 32, 146, 20); pinta(c, null, '#93342a'); }
      // el bol de moscas, encima de la barriga
      const y = 8 - Math.sin(t * 1.7) * 3, x = 6, tira = pulso(t % 5.200, 2.4, .1, .07, .16);
      for (const [a, b] of [[-26, 1], [-10, -7], [8, -8], [24, 0], [0, 3]]) { ovalo(c, x + a, y - 22 + b, 7, 5.500); pinta(c, null, R.T); ovalo(c, x + a - 4, y - 28 + b, 5, 2.500, .6); pinta(c, null, '#fff3d6aa'); ovalo(c, x + a + 4, y - 28 + b, 5, 2.500, -.6); pinta(c, null, '#fff3d6aa'); }
      const B = P2('M-44-22L44-22C42 8 24 18 0 18C-24 18-42 8-44-22Z'); c.save(); c.translate(x, y); linea(c, B, 8); pinta(c, B, '#3f6275'); linea(c, P2('M-34-12C-30 2-20 8-10 10'), 5, '#8fb3c4'); c.restore();
      if (tira > .02 && boca) R.lengua(c, boca[0], boca[1], lerp(boca[0], x + 8, tira), lerp(boca[1], y - 30, tira), 1);
    },
  };

  // ---------- 1: la semana en siete nenufares ----------
  const DIAS = 'LMXJVSD', PASO = 122, llega = k => .75 + k * 1.05, SEM = 9.4, padx = k => (k - 3) * PASO;
  const dia = u => { let k = 0; while (k < 6 && u >= llega(k)) k++; return k; }; // cuantos dias ha pisado ya
  const semana = {
    pose(t) {
      const u = t % SEM, n = dia(u), sig = Math.min(n, 5), ini = llega(sig) - (sig ? .52 : .75), f = n > 5 ? 1 : clamp((u - ini) / (llega(sig) - ini)), de = sig ? padx(sig - 1) : padx(5), a = Math.sin(Math.PI * f), cae = n ? Math.exp(-(u - llega(n - 1)) * 6) : 0, descansa = suave(tramo(u, llega(5) + .3, llega(5) + .8)) * (1 - tramo(u, SEM - .3, SEM)), s = 1.02, aire = f > 0 && f < 1 && n <= 5, alto = sig ? 92 : 250;
      return { ...RANA, s, ropa: DEPORTE, d: !sig && aire ? -1 : 1, x: lerp(de, padx(sig), n > 5 ? 1 : f), y: S + 4 - (aire ? a * alto : 0) + cae * 7, hy: aire ? lerp(-44, -74, a) : lerp(-62, -40, Math.max(cae, descansa * .8)), est: -cae * .1, tor: aire ? .12 + a * .3 : descansa * -.06, cab: -.05, lid: lerp(.3, 1, descansa), boca: aire ? .35 : descansa * .1, mc: aire ? [46, -100, -.3] : [34, -70 + descansa * 14, .2], ml: aire ? [58, -108, -.3] : [42, -76 + descansa * 14, .2], pc: aire ? [-18 - 34 * a, 14 * a, .8 * a] : [-16, 0, 0], pl: aire ? [10 - 30 * a, 12 * a - 2, .7 * a] : [16, -3, 0], mira: [.6, -.1] };
    },
    minutos: t => Math.min(5, dia(t % SEM)) * 30, nuevo: t => { const u = t % SEM, n = dia(u); return n && n < 6 ? Math.exp(-(u - llega(n - 1)) * 5) : 0; },
    fondo(c, t) {
      const u = t % SEM, n = dia(u);
      for (let k = 0; k < 7; k++) { const hecho = k < Math.min(5, n), x = padx(k), h = n - 1 === k ? Math.exp(-(u - llega(k)) * 5) : 0; pilote(c, x + 34, 178, 260, 9); caja(c, x + 10, 126, 48, 54, 4); linea(c, null, 8); pinta(c, null, hecho ? ROJO : k > 4 ? '#c9a869' : CREMA); texto(c, DIAS[k], x + 34, 156, 40, hecho ? CREMA : '#5a1d10', null); Obra.nenufar(c, x, S + 12 + h * 9 + Math.sin(t * 1.3 + k) * 2, 60, k * .9, hecho); }
    },
  };

  // ---------- 2: la comba ----------
  const VUELTA = 1.75, vuelta = t => t * TAU * VUELTA, comba = {
    pose: t => Cuento.saltaComba(vuelta(t), { ...RANA, ropa: DEPORTE }, S),
    fondo: (c, t, p) => Cuento.comba(c, vuelta(t), p, false, S), frente: (c, t, p) => Cuento.comba(c, vuelta(t), p, true, S),
  };

  // ---------- 3: el saco, y por donde sube la fuerza ----------
  const CICLO = 3.2, golpes = t => { const u = t % CICLO; return { u, luz: tramo(u, .25, .95), cruz: pulso(u, .82, .13, .1, .34), jab: pulso(u, 1.98, .1, .05, .2), jab2: pulso(u, 2.4, .1, .05, .2) }; };
  const giro = t => { const u = t % CICLO; let a = 0; for (const [t0, k] of [[.95, .2], [2.08, .09], [2.5, .09], [-.7, .09], [-1.12, .09]]) if (u > t0) a -= k * Math.exp(-(u - t0) * 1.5) * Math.sin((u - t0) * 5); return a; };
  const saco = {
    pose(t) { const { cruz, jab, jab2, luz, u } = golpes(t), j = Math.max(jab, jab2), carga = pulso(u, .2, .35, .2, .12); return { ...RANA, ropa: DEPORTE, x: -20, y: S, cosaC: 'guante', cosaL: 'guante', hy: -64 + Math.abs(Math.sin(t * 5)) * 4 * (1 - cruz) + carga * 9, tor: .03 - carga * .12 + cruz * .26 + j * .08, mc: mano([28, -106, -1], cruz, [98, -114, 0]), ml: mano([52, -112, -.8], j, [100, -122, 0]), pc: [-28, -cruz * 6, cruz * .5], pl: [24, -4, 0], lid: .2, ceno: .14, boca: cruz * .4, mira: [.7, 0], rodilla: -1 }; },
    fondo(c, t) {
      pilote(c, 372, -330, S + 6, 30); caja(c, 120, -352, 290, 26, 5); linea(c, null, 9); pinta(c, null, '#5b361b'); caja(c, 126, -348, 278, 8, 4); pinta(c, null, '#94612f'); linea(c, P2('M360-240L284-330'), 24); linea(c, P2('M360-240L284-330'), 14, '#7a4c25'); for (let i = 0; i < 3; i++) soga(c, [[164, -356 + i * 10], [212, -350 + i * 10]], 7);
      c.save(); c.translate(188, -326); c.rotate(giro(t)); soga(c, [[0, 0], [0, 250]], 8); c.translate(0, 250); linea(c, P2('M-34 36L0 0L34 36'), 13); linea(c, P2('M-34 36L0 0L34 36'), 5, '#cfcabb');
      caja(c, -46, 32, 92, 236, 22); linea(c, null, 10); pinta(c, null, '#74110b'); caja(c, -42, 36, 62, 226, 18); pinta(c, null, '#b0231a'); caja(c, -34, 48, 12, 196, 6); pinta(c, null, '#e0674f'); for (const y of [84, 198]) { caja(c, -46, y, 92, 13); pinta(c, null, CREMA); } c.restore();
    },
    frente(c, t, p) {
      const { u, luz, cruz } = golpes(t), s = p.s, q = (x, y) => [p.x + x * s, p.y + y * s], C = Math.cos(p.tor), N = Math.sin(p.tor), hombro = [p.hx - 3 * C + 57 * N, p.hy - 3 * N - 57 * C];
      if (cruz > .93) Obra.chispa(c, 150, S - 160, 34, 1, 9);
      if (luz <= 0 || u > 1.5) return;
      const v = 1 - tramo(u, 1.15, 1.5), pts = [q(p.pc[0] + 4, -7), q(-31, -38), q(p.hx - 6, p.hy + 3), q((p.hx + hombro[0]) / 2 + 2, (p.hy + hombro[1]) / 2), q(...hombro), q((hombro[0] + p.mc[0]) / 2, (hombro[1] + p.mc[1]) / 2 + (1 - cruz) * 22), q(Math.min(76, p.mc[0]), p.mc[1])];
      const camino = Cuento.suaviza(pts); c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = c.lineCap = 'round'; for (const [w, a] of [[34, '#ff9a2e33'], [18, '#ffc04a77'], [7, '#fff2c4']]) { c.globalAlpha = v; const z = parcial(c, camino, luz); c.lineWidth = w; c.strokeStyle = a; c.stroke(); if (w === 7) { c.drawImage(capas.luz, z[0] - 60, z[1] - 60, 120, 120); } } c.restore();
      for (const [txt, x, y, a] of [['PIE', -190, S - 26, .05], ['CADERA', -196, S - 104, .4], ['GUANTE', 74, S - 312, .92]]) { const f = tramo(luz, a, a + .08) * v; if (f) { c.save(); c.globalAlpha = f; c.translate(x, y); c.scale(lerp(.7, 1, f), lerp(.7, 1, f)); texto(c, txt, 0, 0, 50, '#ffe9ae'); c.restore(); } }
    },
  };

  // ---------- 4: el hilo de la cabeza ----------
  const OVILLO = 10, avance = t => { const u = t % OVILLO; return u < .9 ? 1 - suave(u / .9) : suave(tramo(u, 1.7, 7.6)); }; // 0 enredado, 1 ovillado
  const lio = (() => { const z = R.azar(5), n = 54, p = Array.from({ length: n }, (_, i) => { const a = z() * TAU, r = .35 + z() * .65; return [Math.cos(a) * r * 138, Math.sin(a) * r * 84]; }), o = []; p[0] = [0, 78]; for (let i = 0; i < n - 3; i++) for (let j = 0; j < 9; j++) { const u = j / 9, [a, b, d, e] = [p[i], p[i + 1], p[i + 2], p[i + 3]]; o.push([0, 1].map(k => .5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u * u * u))); } return o; })();
  const hilo = {
    pose(t) { const a = avance(t), g = t * 6 * (a > 0 && a < 1 ? 1 : .15), paz = tramo(a, .93, 1), susto = t % OVILLO < .9 ? 1 : 0; return { ...RANA, ropa: DEPORTE, x: -30, y: S, hy: -54, pc: [36, 0, 0], pl: [50, -3, 0], rodilla: -1, tor: .02 - paz * .06, cab: -.1 + paz * .06, est: paz * Math.sin(t * 2.4) * .02, lid: susto ? .05 : lerp(.34, 1, paz), ceno: .16 * (1 - a), boca: susto * .5, mira: [.5, lerp(-.6, .4, a)], mc: [54 + Math.cos(g) * 9, -86 + Math.sin(g) * 10, 0], ml: [72 - Math.cos(g) * 9, -92 - Math.sin(g) * 10, 0] }; },
    fondo() { },
    antes(c) { // el tocon donde se sienta
      const x = -44; const B = P2(`M${x - 58} ${S - 78}L${x + 58} ${S - 78}L${x + 70} ${S + 4}L${x - 70} ${S + 4}Z`); linea(c, B, 10); pinta(c, B, '#5b361b'); linea(c, P2(`M${x - 34} ${S - 60}L${x - 40} ${S - 6}M${x} ${S - 62}L${x} ${S - 4}M${x + 34} ${S - 60}L${x + 40} ${S - 8}`), 5, '#3a2010'); ovalo(c, x, S - 78, 60, 15); linea(c, null, 9); pinta(c, null, '#b98546'); ovalo(c, x, S - 78, 34, 8); linea(c, null, 3, '#8a5b2d'); },
    frente(c, t, p) {
      const a = avance(t), s = p.s, bx = p.x + 66 * s, by = p.y - 92 * s, r = lerp(6, 33, Math.sqrt(a)), cx = p.x + 12 * s, cy = S - 372, n = Math.max(2, Math.round(lio.length * (1 - a))), esc = lerp(.72, 1, 1 - a), v = Math.sin(t * 2) * 3;
      const P = i => [cx + lio[i][0] * esc + Math.sin(t * 1.3 + i * .05) * 3, cy + lio[i][1] * esc + v], traza = (w, col) => { c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(...P(i)); if (a < 1) { const [x, y] = P(n - 1); c.bezierCurveTo(x + 40, y + 60, bx + 60, by - 150, bx + r * .7, by - r * .5); } c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
      if (a < .999) { traza(11, R.T); traza(6, '#d2301f'); }
      ovalo(c, bx, by, r); linea(c, null, 8); pinta(c, null, '#b0231a'); c.save(); ovalo(c, bx, by, r - 1); c.clip(); c.translate(bx, by); c.rotate(a * 30); for (let i = -3; i <= 3; i++) { ovalo(c, i * r * .32, 0, r * .3, r * 1.1, .5); linea(c, null, 2.600, i % 2 ? '#e8674f' : '#74110b'); } c.restore();
      const paz = tramo(a, .97, 1) * (t % OVILLO > .9 ? 1 : 0); if (paz) for (let i = 0; i < 5; i++) { const g = i / 5 * TAU + t * .4; Obra.chispa(c, cx + Math.cos(g) * 120, cy + 40 + Math.sin(g) * 60, 13, paz * (Math.sin(t * 4 + i * 2) * .4 + .6), 4); }
    },
  };

  // ---------- 5: el grupo ----------
  const UNO = 1.7, serie = t => { const u = ((t % UNO) + UNO) % UNO; return [pulso(u, .3, .1, .08, .22), pulso(u, .78, .12, .1, .26)]; };
  const guardia = (t, o) => { const [j, x] = serie(t), b = Math.abs(Math.sin(t * Math.PI / UNO * 2)); return { ...BASE, cosaC: 'guante', cosaL: 'guante', hy: -66 + b * 5, tor: .04 + j * .1 + x * .2, mc: mano([32, -110, -1], x, [98, -114, .1]), ml: mano([54, -114, -.8], j, [102, -126, 0]), pc: [-24, 0, 0], pl: [22, -4, 0], lid: .2, ceno: .12, ...o }; };
  const grupo = {
    pose: t => guardia(t - .16, { ...RANA, ...guardia(t - .16), ropa: DEPORTE, panza: 1.22, x: -212, y: S, s: 1.32, lid: .04, ceno: 0, boca: .5 }),
    fondo(c, t) {
      for (const x of [-440, 440]) pilote(c, x, -330, S, 24); const v = Math.sin(t * 1.3) * 5; soga(c, [[-440, -318], [440, -318]], 8);
      const B = P2(`M-330-318L330-318C334-270 330-230 332-196C200 ${-186 + v} 90 ${-206 - v} 0 -196C-110 ${-186 + v} -220 ${-206 - v} -332-196C-330-230-334-270-330-318Z`); linea(c, B, 10); pinta(c, B, '#a01c10'); c.save(); c.clip(B); caja(c, -340, -318, 680, 13); pinta(c, null, CREMA); c.restore(); texto(c, 'EL PANTANO', 0, -252, 92, CREMA, null);
      caja(c, -424, S - 66, 848, 70, 4); linea(c, null, 10); pinta(c, null, '#74110b'); caja(c, -424, S - 66, 848, 12, 3); pinta(c, null, CREMA);
      const y = S - 66; for (const [x, s, pl, j, ropa, o] of [[-52, 1.12, piel.musgo, .4, { calzon: ['#b0231a', '#74110b', '#f4d9a0'], gorro: 'coleta', color: ['#3a2115', '#6b4326', ROJO] }, {}], [104, 1.18, piel.charco, 0, { calzon: ['#fbf1d5', '#d8c193', '#b0231a'], bigote: '#2b2622' }, { panza: 1.1 }], [366, .86, piel.joven, 1.7, { calzon: ['#efb02f', '#b87718', '#74110b'] }, { boca: .4, lid: .03 }]]) { sombra(c, x, y + 2, 62 * s); rana(c, guardia(t, { x, y, s, piel: pl, joven: j, ropa, ...o })); }
      // el veterano lleva la cuenta
      const [j, x] = serie(t); sombra(c, -356, y + 2, 74); rana(c, { ...BASE, x: -356, y, s: 1.2, piel: piel.tierra, panza: 1.2, ropa: { gorro: 'boina', cejas: 1, chaleco: ['#2f5f4a', '#1d3f31'] }, cosaC: 'abierta', mc: [46, -128 - j * 14 - x * 14, -.9], ml: [24, -62, 0], boca: Math.max(j, x) * .8, lid: .4, hy: -65 });
    },
    frente(c, t) { // el que se ha liado con la comba
      const r = Math.sin(t * 6), x = 236; sombra(c, x, S + 2, 90); rana(c, { ...BASE, x, y: S, s: 1.3, d: -1, joven: .8, piel: piel.joven, ropa: { calzon: ['#5a4632', '#33261a', '#f4d9a0'], gorro: 'mechones', color: ['#3a2115'] }, hy: -30 + r * 1.500, hx: -8, pc: [52, -2, -.3], pl: [66, -6, -.4], rodilla: -1, tor: -.12, cab: -.12 + r * .03, lid: 1, boca: .75, mc: [22, -56, .6], ml: [34, -66, .4] });
      for (const [a, b, d] of [[-62, 30, -112], [-54, 38, -84], [-70, 26, -56], [-96, -8, -22]]) soga(c, [[x + a, S + d], [x + (a + b) / 2, S + d + 26], [x + b, S + d + 4 + r]], 7);
      soga(c, [[x + 28, S - 78], [x + 96, S - 60], [x + 90, S + 2], [x + 150, S + 4]], 7); caja(c, x + 146, S - 8, 38, 13, 5); linea(c, null, 6); pinta(c, null, ROJO);
    },
  };

  const paradas = [sofa, semana, comba, saco, hilo, grupo];
  // el sol: disco con minutos, corazon que late, sol otra vez
  const astro = (c, x, y, r, m) => { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, s = Math.sin(a), hx = 16 * s ** 3, hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); c.lineTo(x + lerp(s, hx / 14.500, m) * r, y + lerp(-Math.cos(a), hy / 14.500, m) * r); } c.closePath(); };

  const CALMA = [12, 9, 7, 12, 9, 7, 4, 7, 5, 4, 2, 4, 0];
  Cuento.monta({
    suena(e, S) {
      const o = k => Cuento.oye(e, k), de = k => Cuento.compas(e, S, o(k)), dia = tramo(e.s, .3, 1); S.fondo('escena', { viento: .7 * dia, grillos: .8 * (1 - dia) + .1, gente: .3 * o(0) }); S.lejos(e, .16 + .14 * dia); for (let i = 0; i < 5; i++) Cuento.brincos(e, S, i, 4);
      let si = de(0); si('ronquido', 7, 4.7, .8); si('lengua', 5.2, 2.4, .8, { x: -.1 }); si('mastica', 5.2, 2.62, .8); for (const t of [1.72, 2.84, 4.64, 5.39]) si('golpe', 6.4, t, .22, { vieja: 1, x: -.6 });
      si = de(1); si('salto', SEM, .02, .8, { f: .8 }); for (let k = 0; k < 6; k++) { if (k) si('salto', SEM, llega(k) - .52, .5, { x: padx(k) / 520 }); si('gota', SEM, llega(k), 1, { x: padx(k) / 520 }); if (k < 5) si('ding', SEM, llega(k) + .02, .9, { n: [0, 2, 4, 7, 9][k] + 12 }); } si('paz', SEM, llega(5) + .4, .8);
      si = de(2); si('comba', 1 / VUELTA, .154, 1); si('latido', 1 / VUELTA, .2, 1);
      si = de(3); si('carga', CICLO, .25, .9); si('sacazo', CICLO, .95, 1); si('saco', CICLO, 2.08, .7); si('saco', CICLO, 2.5, .7);
      si = de(4); si('enredo', OVILLO, .05, .7); CALMA.forEach((n, i) => si('ding', OVILLO, 1.75 + i * .45, .5, { n: n + 7 })); si('paz', OVILLO, 7.65, 1);
      si = de(5); si('cuchi', UNO, .24, 1.2, { v: .95, x: -.6 }); si('cuchi', UNO, .7, 1.4, { v: .9, x: -.6 }); si('zas', UNO, .3, .5); for (const t of [.4, .56]) si('golpe', UNO, t, .5, { f: 1.1 }); for (const t of [.9, 1.06]) si('golpe', UNO, t, .7, { f: .95 }); if (o(5) && S.azar(e, .5)) S.toca('croar', { v: .5, g: .3 * o(5), x: .5 });
    },
    prepara(q) {
      capas = { luz: Obra.halo('255,196,104'), tele: Obra.halo('130,205,255'), lejos: Cuento.arboleda(q * .7, AGUA + 6, '#b5442a', 13, 70, 140, 3), medio: Cuento.arboleda(q * .7, AGUA + 10, '#84240f', 7, 130, 215, 8), muelle: Cuento.muelle(q, S),
        arbol: Obra.capa(-330, -640, 660, 1130, q * .85, c => { const z = R.azar(41); Obra.tronco(c, z, 0, -450, 470, 66, 1); Obra.hojas(c, z, 0, -430, 290, 150, 230, ['#1c1d0d', '#2a2d13', '#3a3f1a']); Obra.liquen(c, z, -250, 250, -350, 220, 110, ['#3a4119', '#262a11', '#454d1f']); }),
        juncos: [1, 2].map(n => Obra.capa(-190, -330, 380, 340, q, c => Obra.juncos(c, R.azar(n * 31), 46, 300, 300))) };
    },
    dibuja(c, e) {
      const { t, s, i, f } = e, cam = s * L, p = s / 5;
      lleno(c, e, e.arr - 4, AGUA + 4, degradado(c, e.arr, AGUA, hora(['#33131f', '#7d1f16', '#a5200f', '#a5200f', '#96260f', '#5a1010'], p), hora(['#6a2a35', '#c24a22', '#d8502a', '#d85a28', '#cb4f22', '#b0301a'], p), hora(['#b9695a', '#f9b36c', '#fbcf80', '#fbd48a', '#fbcf80', '#f3a95a'], p)));
      const m = suave(tramo(s, 1.2, 1.85)) * (1 - suave(tramo(s, 2.15, 2.8))), late = 1 + m * .1 * Math.max(0, Math.sin(t * TAU * VUELTA)) ** 3 + (1 - m) * .05 * semana.nuevo(t) * tramo(s, .7, 1) * (1 - tramo(s, 1, 1.4)), sy = lerp(360, -198, suave(tramo(s, .25, 1))) + m * 66, r = lerp(172, 218, m) * late;
      c.globalAlpha = .55; c.drawImage(capas.luz, -430, sy - 430, 860, 860); c.globalAlpha = 1; astro(c, 0, sy, r, m); pinta(c, null, m > .5 ? '#e2452c' : '#ffe7ad'); if (m > .02 && m <= .5) { c.globalAlpha = m * 2; pinta(c, null, '#e2452c'); c.globalAlpha = 1; } else if (m > .5) { c.save(); c.translate(-r * .42, sy - r * .36); c.rotate(-.7); ovalo(c, 0, 0, r * .2, r * .1); c.restore(); pinta(c, null, '#ffffff44'); }
      const v = tramo(s, .55, .9) * (1 - tramo(s, 1.1, 1.4)); if (v) { c.globalAlpha = v; texto(c, semana.minutos(t), 0, sy - 20, 150 * (1 + semana.nuevo(t) * .12), '#a31a0e', null); texto(c, 'MINUTOS', 0, sy + 82, 40, '#a31a0e', null); c.globalAlpha = 1; }
      Cuento.repite(c, e, capas.lejos, cam * .22); Cuento.repite(c, e, capas.medio, cam * .4);
      lleno(c, e, AGUA, e.aba + 4, degradado(c, AGUA, 470, '#e58a45', '#8a3d1f', '#1a100a')); for (let j = 0; j < 9; j++) { const l = (170 - j * 12 + Math.sin(t * 1.5 + j * 1.9) * 18) * tramo(s, .4, 1); if (l > 2) { c.globalAlpha = .5 - j * .045; caja(c, -l, AGUA + 8 + j * j * 2.200 + j * 6, l * 2, 4, 2); pinta(c, null, '#ffe7ad'); } }
      for (let j = 0; j < 26; j++) { const w = 1700, x = ((j * 397.3 - cam * (.5 + (j % 5) * .1)) % w + w) % w - 1000 + (j % 2) * 300; c.globalAlpha = .22; caja(c, x + Math.sin(t * .6 + j) * 14, AGUA + 16 + (j * 53 % 260), 40 + j * 31 % 90, 3, 2); pinta(c, null, '#ffcf8a'); } c.globalAlpha = 1;
      c.save(); c.translate(-cam, 0);
      for (let j = -1; j < 6; j++) { const x = (j + .5) * L; if (x > cam + e.izq - 340 && x < cam + e.der + 340) { c.save(); c.translate(x, 0); if (j % 2) c.scale(-1, 1); Obra.pon(c, capas.arbol); c.restore(); } }
      for (const [a, b] of [[-3000, L - 474], [L + 474, 9000]]) { const x0 = Math.max(a, cam + e.izq - 9), x1 = Math.min(b, cam + e.der + 9); if (x1 > x0) Cuento.tiende(c, capas.muelle, x0, x1); }
      const cerca = j => Math.abs(j * L - cam) < Math.max(-e.izq, e.der) + 470, en = (j, g) => { if (j >= 0 && j < 6 && cerca(j)) { c.save(); c.translate(j * L, 0); g(paradas[j], j); c.restore(); } };
      const A = paradas[i].pose(t), B = paradas[i + 1]?.pose(t), P = f && B ? bote(mezcla({ ...A, x: A.x + i * L }, { ...B, x: B.x + (i + 1) * L }, f), f, 4, 120) : { ...A, x: A.x + i * L }, local = j => ({ ...P, x: P.x - j * L });
      const quien = f > .5 ? i + 1 : i;
      for (const j of [i - 1, i, i + 1]) en(j, q => { q.fondo?.(c, t, j === quien ? local(j) : q.pose(t)); q.antes?.(c, t); });
      if (!(i === 0 && f < .15) && !(i === 1 && !f)) sombra(c, P.x, S + 3, 74 * (1 - clamp((S - P.y) / 420)), .28);
      const boca = rana(c, P);
      for (const j of [i - 1, i, i + 1]) en(j, q => q.frente?.(c, t, j === quien && (!f || f < .12 || f > .88) ? local(j) : q.pose(t), j === 0 && f < .1 ? [boca?.[0], boca?.[1]].every(Number.isFinite) ? boca : null : null));
      c.restore();
      // del cuarto a oscuras a la mañana
      const oscuro = 1 - suave(tramo(s, .1, .9)); if (oscuro) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = oscuro; lleno(c, e, e.arr - 4, e.aba + 4, '#a096d2'); c.globalCompositeOperation = 'lighter'; c.globalAlpha = oscuro * (.5 + Math.sin(t * 9) * .05 + Math.sin(t * 23) * .05); c.drawImage(capas.tele, -356 - cam - 420, 78 - 420, 840, 840); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
      for (let j = 0; j < 6; j++) { const x = (j + .52) * L * 1.35 - cam * 1.35; if (x > e.izq - 260 && x < e.der + 260) { c.save(); c.translate(x, e.aba + 60); c.transform(1, 0, Math.sin(t * .8 + j) * .03, 1, 0, 0); c.scale(1.25, 1.25); Obra.pon(c, capas.juncos[j % 2]); c.restore(); } }
    },
  });
}

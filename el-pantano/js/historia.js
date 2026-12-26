'use strict';
/* Las mismas dos ranas boxean a lo largo de 3.600 años. Cada época está dibujada como se dibujaba entonces,
   y una soga hace de cortina: al pasar, cambia el mundo. */
{
  const { linea, pinta, ovalo, caja, soga, piel, lerp } = R, { lleno, degradado } = Cuento, TAU = Math.PI * 2, P2 = s => new Path2D(s), SUELO = 238;
  let capas = {};
  const ring = f => (c, e) => { c.save(); c.translate(0, SUELO); c.scale(1.62, 1.62); c.translate(-1002, -600); f(c, e); c.restore(); };
  const trama = (lado, papel, tinta, ...rayas) => { const l = document.createElement('canvas'); l.width = l.height = lado * 2; const c = l.getContext('2d'); c.scale(2, 2); c.fillStyle = papel; c.fillRect(0, 0, lado, lado); c.strokeStyle = tinta; c.lineWidth = 1.05; for (const r of rayas) { c.beginPath(); for (let i = -lado; i <= lado * 2; i += lado / 2) { r > 0 ? (c.moveTo(i, lado), c.lineTo(i + lado, 0)) : (c.moveTo(i, 0), c.lineTo(i + lado, lado)); } c.stroke(); } const p = c.createPattern(l, 'repeat'); p.setTransform(new DOMMatrix().scale(.5)); return p; };
  const rayado = trama(7, '#eadfc0', '#4a3a28', 1), cruzado = trama(6, '#e2d5b2', '#3a2c1d', 1, -1), claro = trama(10, '#f1e7cb', '#8d7a5b', 1);

  // ---------- hoy: el ring del pantano ----------
  const pantano = final => ({
    fondo(c, e) {
      lleno(c, e, e.arr - 4, 130, degradado(c, e.arr, 130, final ? '#4a0d10' : '#8a160f', final ? '#a5281a' : '#c43a20', '#f3a95a'));
      ovalo(c, 0, -30, 236); pinta(c, null, '#ffe2a2'); Obra.pon(c, capas.arboles);
      lleno(c, e, 118, e.aba + 4, degradado(c, 118, 420, '#b9532a', '#4a1f14', '#17100b'));
      const S = P2('M-450 128L450 128L640 330L-640 330Z'); linea(c, S, 10); pinta(c, S, '#edcf97'); ovalo(c, 0, 240, 210, 52); linea(c, null, 8, '#c9604a77');
      for (const x of [-452, 452]) { caja(c, x - 15, -150, 30, 290, 5); linea(c, null, 9); pinta(c, null, '#a01c10'); caja(c, x - 11, -146, 10, 280, 3); pinta(c, null, '#d8432e'); ovalo(c, x, -156, 21, 11); linea(c, null, 8); pinta(c, null, '#e9b24a'); }
      for (const y of [-108, -30, 48]) { soga(c, [[-452, y], [452, y]], 10); soga(c, [[-452, y], [-900, y + 150]], 11); soga(c, [[452, y], [900, y + 150]], 11); }
      caja(c, -700, 330, 1400, 190); linea(c, null, 10); pinta(c, null, '#a01c10'); caja(c, -700, 330, 1400, 13); pinta(c, null, '#f6d592');
      c.fillStyle = '#f6d592'; c.font = '84px Anton, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EL PANTANO', 0, 402);
      if (final && capas.escudo.naturalWidth) { const v = Math.sin(e.t * .9) * .014; c.save(); c.translate(0, e.arr - 10); c.rotate(v); const a = Math.min(300, -140 - e.arr); if (a > 120) c.drawImage(capas.escudo, -a * .4, 6, a * .8, a); c.restore(); }
    },
  });

  // ---------- 1600 a. C.: fresco de Acrotiri ----------
  const fresco = {
    estilo: { tinta: '#3c1d12', grueso: .72, crema: '#e0a070', tostado: '#c27a4a', ojo: '#f7e8c6', iris: '#f7e8c6', boca: '#5a1d10', lengua: '#c0543a' },
    A: { piel: { m: '#bd6238', d: '#94431f', l: '#d98a5b', s: '#7c3418' }, ropa: { gorro: 'mechones', color: ['#241713'], cinturon: 1 }, cosaC: 'guante', opC: { col: ['#466f86', '#2c4b5e', '#8fb3c4'] }, cosaL: 'puno', joven: 1.25 },
    B: { piel: { m: '#a04c2a', d: '#783218', l: '#c4734a', s: '#612511' }, ropa: { gorro: 'mechones', color: ['#241713'], cinturon: 1 }, cosaC: 'puno', cosaL: 'guante', opL: { col: ['#466f86', '#2c4b5e', '#8fb3c4'] }, joven: 1.25 },
    fondo(c, e) {
      lleno(c, e, e.arr - 4, e.aba + 4, '#ecd6a6');
      // zocalo ondulado, como el del mural
      c.beginPath(); c.moveTo(e.izq - 9, e.aba + 9); for (let x = e.izq - 9; x <= e.der + 40; x += 30) c.lineTo(x, SUELO + 12 + Math.sin(x * .011) * 16 + Math.sin(x * .027) * 7); c.lineTo(e.der + 9, e.aba + 9); c.closePath(); pinta(c, null, '#a8472b'); linea(c, null, 9, '#3c1d12');
      const a = Math.max(e.arr, -430); lleno(c, e, e.arr - 4, a + 34, '#3f6d86'); lleno(c, e, a + 34, a + 42, '#3c1d12'); lleno(c, e, a + 42, a + 60, '#ecd6a6'); lleno(c, e, a + 60, a + 66, '#a8472b');
      for (let x = Math.floor(e.izq / 74) * 74; x < e.der + 74; x += 74) { c.save(); c.translate(x, a + 19); c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-24, -4, -12, -20, 0, -7); c.bezierCurveTo(12, -20, 24, -4, 0, 12); pinta(c, null, '#ecd6a6'); c.restore(); }
      Obra.pon(c, capas.yeso);
    },
  };

  // ---------- 688 a. C.: ceramica de figuras negras ----------
  const BARRO = '#cf6b35', NEGRO = '#1c110b', negra = { m: NEGRO, d: NEGRO, l: BARRO, s: '#7d2a17' };
  const vaso = {
    estilo: { tinta: BARRO, grueso: .5, crema: '#2b150d', tostado: NEGRO, ojo: '#f1e3c5', iris: '#f1e3c5', brillo: BARRO, boca: '#7d2a17', lengua: BARRO }, sinChispas: 1, sombra: '#0000',
    A: { piel: negra, ropa: { gorro: 'laurel', color: ['#f1e3c5', '#f1e3c5'] }, cosaC: 'correas', cosaL: 'correas', opC: { correa: '#f1e3c5' }, opL: { correa: '#f1e3c5' }, joven: .7 },
    B: { piel: negra, ropa: {}, cosaC: 'correas', cosaL: 'correas', opC: { correa: '#f1e3c5' }, opL: { correa: '#f1e3c5' }, joven: .7 },
    fondo(c, e) {
      lleno(c, e, e.arr - 4, e.aba + 4, NEGRO); const a = Math.max(e.arr + 16, -420), z = Math.min(e.aba - 14, 420); lleno(c, e, a, z, BARRO);
      // greca arriba, rayos abajo
      lleno(c, e, a + 62, a + 70, NEGRO); c.beginPath(); for (let x = Math.floor(e.izq / 60) * 60; x < e.der + 60; x += 60) { const y = a + 10; c.moveTo(x, y + 42); c.lineTo(x, y); c.lineTo(x + 46, y); c.lineTo(x + 46, y + 28); c.lineTo(x + 18, y + 28); c.lineTo(x + 18, y + 15); c.lineTo(x + 32, y + 15); c.moveTo(x, y + 42); c.lineTo(x + 60, y + 42); } c.lineWidth = 7; c.lineJoin = 'miter'; c.strokeStyle = NEGRO; c.stroke();
      lleno(c, e, SUELO + 8, SUELO + 20, NEGRO); c.beginPath(); for (let x = Math.floor(e.izq / 44) * 44; x < e.der + 44; x += 44) { c.moveTo(x, z); c.lineTo(x + 22, Math.min(z - 40, SUELO + 40)); c.lineTo(x + 44, z); } pinta(c, null, NEGRO);
      // columnas y vasijas del gimnasio
      for (const [x, s] of [[-430, 1], [430, -1]]) { c.save(); c.translate(x, SUELO + 8); c.scale(s, 1); caja(c, -26, -430, 52, 430); pinta(c, null, NEGRO); caja(c, -44, -446, 88, 22); pinta(c, null, NEGRO); caja(c, -38, -16, 76, 16); pinta(c, null, NEGRO); c.beginPath(); for (const q of [-13, 0, 13]) { c.moveTo(q, -418); c.lineTo(q, -20); } linea(c, null, 5, BARRO); c.restore(); }
      for (let x = -620; x > e.izq - 80; x -= 210) { c.save(); c.translate(x, SUELO + 8); const V = P2('M-22 0C-58-46-60-104-26-138L-20-168L-32-180L32-180L20-168L26-138C60-104 58-46 22 0Z'); pinta(c, V, NEGRO); linea(c, P2('M-30-134C-66-152-58-96-46-92M30-134C66-152 58-96 46-92'), 16, NEGRO); linea(c, P2('M-46-74L46-74M-48-62L48-62'), 7, BARRO); c.restore(); }
    },
  };

  // ---------- 120 d. C.: mosaico ----------
  const TESELA = 6.4, FILAS = [0, 1, 2, 3, 4, 5, 6], LETRAS = { R: ['#### ', '#   #', '#   #', '#### ', '# #  ', '#  # ', '#   #'], A: ['  #  ', ' # # ', '#   #', '#   #', '#####', '#   #', '#   #'], N: ['#   #', '##  #', '##  #', '# # #', '#  ##', '#  ##', '#   #'], I: ['#', '#', '#', '#', '#', '#', '#'], ' ': FILAS.map(() => '  ') };
  const mosaico = {
    teselas: 1, sinChispas: 1, sombra: '#b9a27a', estilo: { tinta: '#231a14', grueso: 1.15, crema: '#e8c98d', tostado: '#c49a5c' },
    A: { piel: { m: '#87904a', d: '#5c6330', l: '#aab268', s: '#434a22' }, ropa: { calzon: ['#f3e6c6', '#cdb98c', '#8e2b1a'] }, cosaC: 'banda', cosaL: 'banda', joven: .7 },
    B: { piel: { m: '#5f7f6a', d: '#3f5a4a', l: '#8dab93', s: '#2d4236' }, ropa: { calzon: ['#a03423', '#6f2015', '#e8c98d'] }, cosaC: 'banda', cosaL: 'banda', joven: .7 },
    fondo(c, e) {
      lleno(c, e, e.arr - 9, e.aba + 9, '#e9dfc6'); const a = Math.max(e.arr, -430), z = Math.min(e.aba, 430);
      lleno(c, e, e.arr - 9, a + 14, '#2a2320'); lleno(c, e, a + 62, a + 76, '#2a2320'); lleno(c, e, z - 14, e.aba + 9, '#2a2320');
      for (let x = Math.floor(e.izq / 96) * 96, i = 0; x < e.der + 96; x += 48, i++) { ovalo(c, x, a + 38, 24, 17); linea(c, null, 11, i % 2 ? '#a03423' : '#3f6275'); }
      lleno(c, e, SUELO + 4, SUELO + 18, '#7a5a36'); lleno(c, e, SUELO + 18, z - 14, '#d9c69c');
      for (let x = Math.floor(e.izq / 120) * 120; x < e.der + 120; x += 120) { c.beginPath(); c.moveTo(x, SUELO + 40); c.lineTo(x + 34, SUELO + 40); c.moveTo(x + 60, SUELO + 78); c.lineTo(x + 94, SUELO + 78); linea(c, null, 9, '#b9a27a'); }
      for (const [txt, x] of [['RANA I', -225], ['RANA II', 225]]) { const f = FILAS.map(q => [...txt].map(l => LETRAS[l][q]).join(' ')), x0 = Math.round((x - f[0].length * TESELA / 2) / TESELA) * TESELA, y0 = Math.round((a + 104) / TESELA) * TESELA; c.fillStyle = '#2a2320'; f.forEach((r, j) => [...r].forEach((v, i) => { if (v === '#') c.fillRect(x0 + i * TESELA, y0 + j * TESELA, TESELA, TESELA); })); }
    },
  };

  // ---------- 1743: grabado a buril ----------
  const TINTA = '#2a2018';
  const cabecita = (c, x, y, s, t, gorro) => { c.save(); c.translate(x, y + Math.sin(t * 2.6 + x) * 3); c.scale(s, s); ovalo(c, 0, 60, 58, 46); linea(c, null, 5); pinta(c, null, cruzado); ovalo(c, 0, 12, 46, 29); linea(c, null, 5); pinta(c, null, claro); for (const q of [-19, 19]) { ovalo(c, q, -13, 14); linea(c, null, 4.500); pinta(c, null, '#f5edd6'); ovalo(c, q * .8, -11, 5); pinta(c, null, TINTA); } linea(c, P2('M-28 16C-10 28 10 28 28 16'), 3.500); if (gorro) { const G = P2('M-52-22C-34-54 34-54 52-22C24-34-24-34-52-22Z'); linea(c, G, 5); pinta(c, G, gorro > 1 ? rayado : TINTA); } c.restore(); };
  const grabado = {
    sinChispas: 0, sombra: '#2a201833', estilo: { tinta: TINTA, grueso: .82, crema: '#f5edd6', tostado: rayado, ojo: '#fbf5e2', iris: '#fbf5e2', boca: TINTA, lengua: '#d9ccab' },
    A: { piel: { m: claro, d: rayado, l: '#f5edd6', s: cruzado }, ropa: { calzon: ['#f5edd6', rayado, cruzado] }, cosaC: 'puno', cosaL: 'puno', joven: .7 },
    B: { piel: { m: rayado, d: cruzado, l: '#f5edd6', s: TINTA }, ropa: { calzon: [cruzado, cruzado, '#f5edd6'] }, cosaC: 'puno', cosaL: 'puno', joven: .7 },
    fondo(c, e) {
      R.estilo(this.estilo); lleno(c, e, e.arr - 4, e.aba + 4, '#eee3c4'); const a = Math.max(e.arr, -430);
      c.beginPath(); for (let y = a + 24; y < -60; y += 13) { c.moveTo(e.izq, y); c.lineTo(e.der, y + 2); } linea(c, null, 1.500, '#b7a681');
      for (const x of [-330, 330]) { caja(c, x - 15, a + 20, 30, 520); linea(c, null, 4); pinta(c, null, rayado); } caja(c, e.izq - 9, a + 14, e.der - e.izq + 18, 26); linea(c, null, 4); pinta(c, null, cruzado);
      for (let f = 0; f < 2; f++) for (let x = Math.floor(e.izq / 118) * 118 + f * 59, i = 0; x < e.der + 100; x += 118, i++) cabecita(c, x, -92 + f * 78, 1.02 + f * .16, e.t, (i + f) % 3);
      caja(c, e.izq - 9, 92, e.der - e.izq + 18, 20); linea(c, null, 4); pinta(c, null, claro);
      lleno(c, e, 112, SUELO + 72, '#f1e7cb'); c.beginPath(); for (let i = -14; i <= 14; i++) { c.moveTo(i * 62, 112); c.lineTo(i * 104, SUELO + 72); } linea(c, null, 2.400, '#8d7a5b'); lleno(c, e, SUELO + 72, SUELO + 78, TINTA); c.fillStyle = rayado; c.fillRect(e.izq, SUELO + 78, e.der - e.izq, 60); lleno(c, e, SUELO + 138, e.aba + 4, '#eee3c4');
      c.fillStyle = TINTA; c.font = 'italic 34px "Zilla Slab", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; if (e.aba > SUELO + 176) c.fillText('El anfiteatro de Broughton, Londres', 0, SUELO + 166); R.estilo();
    },
  };

  // ---------- 1867: foto en sepia ----------
  const foto = {
    sombra: '#2c201255', sinChispas: 1, estilo: { tinta: '#2c2012', crema: '#dcc79c', tostado: '#b0966a', ojo: '#efe0bd', iris: '#cdb588', brillo: '#fff6de', boca: '#4a3822', lengua: '#8b7350' },
    A: { piel: { m: '#ab9169', d: '#7a6443', l: '#cbb488', s: '#58462d' }, ropa: { calzon: ['#efe2c2', '#c2ad83', '#5a4629'], bigote: '#2c2012' }, opC: { col: ['#6b5132', '#46341f', '#a58a60'] }, opL: { col: ['#6b5132', '#46341f', '#a58a60'] }, joven: .7 },
    B: { piel: { m: '#8a7350', d: '#5f4c31', l: '#ad9469', s: '#433420' }, ropa: { calzon: ['#5a4629', '#3f3019', '#dcc79c'], bigote: '#2c2012' }, opC: { col: ['#6b5132', '#46341f', '#a58a60'] }, opL: { col: ['#6b5132', '#46341f', '#a58a60'] }, joven: .7 },
    fondo(c, e) {
      lleno(c, e, e.arr - 4, SUELO - 40, degradado(c, -430, 200, '#8f7850', '#c4ad7f', '#a8905f'));
      for (let x = Math.floor(e.izq / 150) * 150, i = 0; x < e.der + 150; x += 150, i++) { const g = c.createLinearGradient(x, 0, x + 150, 0); g.addColorStop(0, '#6b56344d'); g.addColorStop(.4, '#efe0bd33'); g.addColorStop(1, '#6b563455'); c.fillStyle = g; c.fillRect(x, e.arr, 150, SUELO - 40 - e.arr); }
      lleno(c, e, SUELO - 40, e.aba + 4, degradado(c, SUELO - 40, 420, '#8a734b', '#5f4c2e')); lleno(c, e, SUELO - 44, SUELO - 36, '#4f3e24');
    },
    entre(c, e) { // el arbitro con el reloj
      const n = Math.floor(e.t * 1.1) % 10 + 1;
      R.rana(c, { x: 1002, y: 585, s: .92, piel: { m: '#9a8259', d: '#6b5637', l: '#bda679', s: '#4d3d27' }, ropa: { gorro: 'chistera', color: ['#2c2012', '#6b5132'], chaleco: ['#4a3822', '#33260f'], bigote: '#efe2c2' }, cosaC: 'puno', mc: [62, -196 + Math.sin(e.t * 7) * 4, -1.2], codoC: 1, ml: [30, -60, 0], mira: [.6, -.5], lid: .3, boca: .4 });
      c.save(); c.translate(1064, 376 + Math.sin(e.t * 7) * 4); caja(c, -4, -31, 8, 10, 2); linea(c, null, 5); pinta(c, null, '#efe2c2'); ovalo(c, 0, 0, 23); linea(c, null, 7); pinta(c, null, '#efe2c2'); c.fillStyle = '#2c2012'; c.font = '29px Anton, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 0, 2); c.restore();
    },
    encima(c, e) {
      const v = c.createRadialGradient(0, -10, 260, 0, -10, 640); v.addColorStop(0, '#2c201200'); v.addColorStop(1, '#2c2012d9'); c.fillStyle = v; c.fillRect(e.izq - 4, e.arr - 4, e.der - e.izq + 8, e.aba - e.arr + 8);
      c.globalAlpha = .3; for (let i = 0; i < 5; i++) { const x = (Math.sin(i * 91.7 + Math.floor(e.t * 9) * .7) * .5 + .5) * 900 - 450; c.fillStyle = '#fff3d6'; c.fillRect(x, e.arr, 1.500, e.aba - e.arr); } c.globalAlpha = 1;
    },
  };

  // ---------- 2012: retransmision ----------
  const pestanas = c => { linea(c, P2('M14-52L20-62M22-46L31-54M2-54L3-65'), 4.500); };
  const tele = {
    sombra: '#0b2f5c88', estilo: null,
    A: { piel: piel.joven, ropa: { calzon: ['#c3271a', '#86170e', '#fff3d6'], camiseta: ['#d8352a', '#9b1d13'], gorro: 'protector', color: ['#d8352a', '#7d130c'] }, enCara: pestanas },
    B: { piel: piel.musgo, ropa: { calzon: ['#1f5fb0', '#123c74', '#fff3d6'], camiseta: ['#2f78cf', '#1a4a8a'], gorro: 'protector', color: ['#2f78cf', '#123c74'] }, opC: { col: ['#2f78cf', '#17457f', '#8fbdf0'] }, opL: { col: ['#2f78cf', '#17457f', '#8fbdf0'] }, enCara: pestanas },
    fondo(c, e) {
      lleno(c, e, e.arr - 4, 130, degradado(c, e.arr, 130, '#071426', '#10294d', '#2a4f86'));
      for (let i = 0; i < 90; i++) { const x = lerp(e.izq, e.der, (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1), y = -210 + (i % 9) * 34, p = Math.sin(e.t * 2 + i * 2.4); ovalo(c, x, y, 9 + (i % 4) * 2.500); pinta(c, null, ['#e8b45a', '#d8695a', '#7fb0ea', '#e9e3d2', '#79b888'][i % 5] + (p > .86 ? 'ff' : '66')); }
      c.globalCompositeOperation = 'lighter'; for (const x of [-420, -140, 140, 420]) { const g = c.createLinearGradient(x, e.arr, x * .4, 240); g.addColorStop(0, '#bcd8ff66'); g.addColorStop(1, '#bcd8ff00'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 16, e.arr); c.lineTo(x + 16, e.arr); c.lineTo(x * .4 + 170, 250); c.lineTo(x * .4 - 170, 250); c.fill(); } c.globalCompositeOperation = 'source-over';
      const S = P2('M-450 128L450 128L640 330L-640 330Z'); linea(c, S, 10); pinta(c, S, '#2a66b4'); ovalo(c, 0, 240, 220, 54); linea(c, null, 9, '#ffffff55'); lleno(c, e, 330, e.aba + 4, '#0d2444');
      for (const [y, q] of [[-90, '#d8352a'], [-14, '#f4efe2'], [62, '#2f78cf']]) { c.beginPath(); c.moveTo(e.izq, y + 60); c.lineTo(-452, y); c.lineTo(452, y); c.lineTo(e.der, y + 60); linea(c, null, 17); linea(c, null, 10, q); }
      for (const [x, q] of [[-452, '#d8352a'], [452, '#2f78cf']]) { caja(c, x - 22, -128, 44, 268, 9); linea(c, null, 9); pinta(c, null, q); }
    },
    encima(c, e) { // marcador: el del primer combate femenino olimpico
      const y = Math.min(e.aba - 58, 392); c.save(); c.translate(0, y); caja(c, -236, -34, 472, 68, 6); pinta(c, null, '#071426f2'); caja(c, -236, -34, 14, 68, 3); pinta(c, null, '#d8352a'); caja(c, 222, -34, 14, 68, 3); pinta(c, null, '#2f78cf');
      c.fillStyle = '#fff'; c.font = '46px Anton, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('12', -150, 3); c.fillText('9', 150, 3); c.font = '30px Anton, Impact, sans-serif'; const s = 120 - Math.floor(e.t % 120); c.fillText(`${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`, 0, 2); c.restore();
    },
  };

  const epocas = [pantano(false), fresco, vaso, mosaico, grabado, foto, tele, pantano(true)];
  let chico = null;
  const pintaEpoca = (c, e, i) => {
    const p = epocas[i], todo = (c, e) => {
      p.fondo(c, e); R.estilo(p.estilo); ring((c, e) => Obra.asalto(c, e.t, { A: p.A, B: p.B, sombra: p.sombra, sinChispas: p.sinChispas, entre: p.entre && (c => p.entre(c, e)) }))(c, e); R.estilo(); p.encima?.(c, e);
    };
    if (!p.teselas) return todo(c, e);
    // mosaico: se pinta pequeño y se amplia pieza a pieza
    const w = Math.ceil((e.der - e.izq) / TESELA) + 2, h = Math.ceil((e.aba - e.arr) / TESELA) + 2; chico ||= document.createElement('canvas'); if (chico.width !== w || chico.height !== h) { chico.width = w; chico.height = h; }
    const m = chico.getContext('2d'), x0 = Math.floor(e.izq / TESELA) * TESELA, y0 = Math.floor(e.arr / TESELA) * TESELA; m.setTransform(1 / TESELA, 0, 0, 1 / TESELA, -x0 / TESELA, -y0 / TESELA); todo(m, e);
    c.imageSmoothingEnabled = false; c.drawImage(chico, x0, y0, w * TESELA, h * TESELA); c.imageSmoothingEnabled = true; c.save(); c.translate(x0, y0); c.fillStyle = capas.lechada; c.fillRect(0, 0, w * TESELA, h * TESELA); c.restore();
  };

  // la misma tonada en cada epoca, con el instrumento de entonces
  const OIDO = [['rana', 'golpe', 1, { viento: .5, grillos: .3 }], ['lira', 'palma', .6, { mar: 1 }], ['aulos', 'palma', .8, { viento: .5 }], ['cuerno', 'palma', .8, { viento: .8 }], ['clave', 'palma', 1, { gente: .5 }], ['pianola', 'golpe', .9, { disco: 1.3 }], ['metal', 'golpe', 1.1, { gente: 1 }], ['rana', 'golpe', 1, { viento: .4, grillos: .6 }]]; let ultima = -1;
  Cuento.monta({
    suena(e, S) {
      const k = Math.round(e.s), [inst, golpe, g, fondo] = OIDO[k], vieja = k === 5 ? 1 : 0, eco = k === 3 ? .5 : .1, oi = Cuento.oye(e, k), si = Cuento.compas(e, S, oi), h = { vieja, eco };
      if (e.k >= 0 && e.k !== ultima) { ultima = e.k; S.melodia(inst, { vieja, eco: k === 3 ? .7 : .3, g: k === 0 || k === 7 ? .9 : .8 }); } S.fondo('escena', fondo); if (Math.round(e.s0) !== k) S.toca('cuerda', { g: 1.2 });
      if (k !== 1) si('roce', 6.4, .62, .7, h); for (const t of [1.14, 2.12, 3.24]) si('zas', 6.4, t, .5, h); si(golpe, 6.4, 1.72, g * .75, h); si(golpe, 6.4, 2.84, g * .8, { ...h, f: .92 }); si(golpe, 6.4, 4.64, g * .7, { ...h, f: 1.06 }); si(golpe, 6.4, 5.39, g, { ...h, f: .88 }); si('uf', 6.4, 5.47, .4, { ...h, v: .5 });
      if (k === 0 || k === 7) S.lejos(e, .3); if (k === 5) si('reloj', 1 / 1.1, 0, 1, h); if (k === 6) si('campana', 12.8, .05, .5, { n: 2 });
      // el publico: ranas de grada
      if (k === 4 || k === 6) { if (S.azar(e, 2.6)) S.toca('cuchi', { v: S.rnd(.2, 1), g: S.rnd(.25, .6) * oi, x: S.rnd(-.8, .8), eco: .5 }); for (const t of [1.8, 5.45]) if (S.vez(e, 6.4, t)) for (let i = 0; i < 4; i++) S.toca('croar', { v: S.rnd(0, 1), g: S.rnd(.12, .28) * oi, x: S.rnd(-.8, .8), eco: .5 }); }
    },
    prepara(q) {
      const z = R.azar(33), escudo = capas.escudo || new Image(); if (!escudo.src) escudo.src = 'img/escudo.webp';
      const arboles = Obra.capa(-1500, -460, 2600, 600, q * .7, c => { for (const [n, a, b, col] of [[26, 150, 260, '#c4512f'], [15, 230, 400, '#8f2a18']]) for (let i = 0; i < n; i++) { const x = lerp(-1460, 1060, (i + z() * .7) / n); if (n === 15 && Math.abs(x) < 330) continue; Obra.lejano(c, z, x, lerp(a, b, z()), col, 126); } });
      const yeso = Obra.capa(-1500, -460, 2600, 940, q * .8, c => {
        for (let i = 0; i < 60; i++) { ovalo(c, lerp(-1500, 1100, z()), lerp(-380, 460, z()), 30 + z() * 110, 16 + z() * 60, z() * 3); pinta(c, null, z() > .5 ? '#fff3cf1f' : '#b987551c'); }
        for (let i = 0; i < 9; i++) { let x = lerp(-1400, 1000, (i + z()) / 9), y = z() > .5 ? -380 : 460; const s = y < 0 ? 1 : -1; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 9; j++) { x += (z() - .5) * 74; y += s * (18 + z() * 34); c.lineTo(x, y); } linea(c, null, 2.200, '#7a5a3a99'); }
        for (const [x, y, r] of [[-470, 330, 80], [500, -330, 90], [430, 390, 70], [-900, -200, 120], [-1200, 260, 100], [-520, -350, 50]]) { c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = r * (.65 + z() * .5); c.lineTo(x + Math.cos(a) * q * 1.3, y + Math.sin(a) * q); } c.closePath(); pinta(c, null, '#bda684'); linea(c, null, 4, '#8d7552'); }
        for (let i = 0; i < 900; i++) { c.fillStyle = z() > .5 ? '#7a5a3a40' : '#fff6da55'; c.fillRect(lerp(-1500, 1100, z()), lerp(-460, 480, z()), 2 + z() * 2, 2 + z() * 2); }
      });
      const l = document.createElement('canvas'), T = 16; l.width = l.height = T * 4; const c = l.getContext('2d'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = z() > .5 ? `rgba(255,248,226,${z() * .14})` : `rgba(40,28,18,${z() * .13})`; c.fillRect(i * T, j * T, T, T); } c.strokeStyle = '#cfc1a088'; c.lineWidth = 2.200; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * T, 0); c.lineTo(i * T, T * 4); c.moveTo(0, i * T); c.lineTo(T * 4, i * T); c.stroke(); }
      const lechada = c.createPattern(l, 'repeat'); lechada.setTransform(new DOMMatrix().scale(TESELA / T)); capas = { arboles, yeso, lechada, escudo };
    },
    dibuja(c, e) {
      pintaEpoca(c, e, e.i); if (!e.f || e.i >= epocas.length - 1) return;
      Cuento.cortina(c, e, () => pintaEpoca(c, e, e.i + 1));
    },
  });
}

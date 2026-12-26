'use strict';
/* La obra: un pantano donde una cuadrilla de ranas monta el club.
   Obra.monta(canvas) devuelve { mira(P, cam) }: P va de 0 (empieza la obra, amanece) a 1 (todo listo, de noche). */
const Obra = {};
{
  const { T, lerp, clamp, suave, tramo, linea, pinta, ovalo, caja, soga, piel, cascos } = R, TAU = Math.PI * 2;
  const P2 = s => new Path2D(s), X = 1000, AGUA = 520;
  const CHALECO = ['#e0632a', '#a83d14'], CREMA = '#f6d592';

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hora = Obra.hora = (l, p) => { const q = clamp(p) * (l.length - 1), i = Math.min(l.length - 2, q | 0), a = rgb(l[i]), b = rgb(l[i + 1]); return `rgb(${a.map((v, j) => Math.round(lerp(v, b[j], q - i)))})`; };
  const capa = Obra.capa = (x, y, w, h, k, f) => { const l = document.createElement('canvas'); l.width = Math.ceil(w * k); l.height = Math.ceil(h * k); const c = l.getContext('2d'); c.scale(l.width / w, l.height / h); c.translate(-x, -y); f(c); return { l, x, y, w, h }; };
  const pon = Obra.pon = (c, a) => c.drawImage(a.l, a.x, a.y, a.w, a.h);
  const halo = Obra.halo = color => { const l = document.createElement('canvas'); l.width = l.height = 128; const c = l.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${color},1)`); g.addColorStop(.25, `rgba(${color},.45)`); g.addColorStop(1, `rgba(${color},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return l; };
  const pulso = Obra.pulso = (t, t0, sube, para, baja) => t < t0 ? 0 : t < t0 + sube ? suave((t - t0) / sube) : t < t0 + sube + para ? 1 : 1 - suave((t - t0 - sube - para) / baja);

  // ---------- naturaleza (se pinta una vez en capas) ----------
  const hojas = Obra.hojas = (c, z, x, y, rx, ry, n, col) => { for (let i = 0; i < n; i++) { const a = z() * TAU, r = Math.sqrt(z()), px = x + Math.cos(a) * r * rx, py = y + Math.sin(a) * r * ry, q = clamp((py - y) / ry * -.5 + .5 + (z() - .5) * .5); ovalo(c, px, py, 12 + z() * 24, 6 + z() * 9, (z() - .5) * 1.6); pinta(c, null, col[Math.min(col.length - 1, q * col.length | 0)]); } };
  const liquen = Obra.liquen = (c, z, x0, x1, y, largo, n, col) => { for (let i = 0; i < n; i++) { const x = lerp(x0, x1, z()), l = largo * (.35 + z() * .75), w = 1.2 + z() * 3.2, d = (z() - .5) * 18; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .6 + d * .4, y + l * .5, x + d, y + l); c.quadraticCurveTo(x + w + d * .4, y + l * .5, x + w, y); pinta(c, null, col[z() * col.length | 0]); } };
  const lejano = Obra.lejano = (c, z, x, h, col, AGUA = 520) => {
    const w = 7 + h * .045; c.fillStyle = col; c.beginPath(); c.moveTo(x - w, AGUA + 8); c.quadraticCurveTo(x - w * .4, AGUA - h * .3, x - w * .3, AGUA - h); c.lineTo(x + w * .3, AGUA - h); c.quadraticCurveTo(x + w * .4, AGUA - h * .3, x + w, AGUA + 8); c.fill();
    for (let i = 0; i < 16; i++) { const a = z() * TAU, r = Math.sqrt(z()); ovalo(c, x + Math.cos(a) * r * h * .42, AGUA - h * 1.02 + Math.sin(a) * r * h * .17, 14 + z() * h * .12, 8 + z() * h * .05); c.fill(); }
    liquen(c, z, x - h * .4, x + h * .4, AGUA - h * .98, h * .34, 14, [col]);
  };
  const tronco = Obra.tronco = (c, z, x, a, base, w, luz) => {
    const p = P2(`M${x - w * .5} ${a}C${x - w * .42} ${a + (base - a) * .4} ${x - w * .5} ${base - 210} ${x - w * .78} ${base - 95}C${x - w} ${base - 50} ${x - w * 1.5} ${base - 26} ${x - w * 1.7} ${base}L${x + w * 1.7} ${base}C${x + w * 1.5} ${base - 26} ${x + w} ${base - 50} ${x + w * .78} ${base - 95}C${x + w * .5} ${base - 210} ${x + w * .42} ${a + (base - a) * .4} ${x + w * .5} ${a}Z`);
    linea(c, p, 8); pinta(c, p, '#3a2115'); c.save(); c.clip(p);
    c.translate(luz * w * .34, 0); pinta(c, p, '#22130c'); c.translate(luz * -w * .34, 0);
    for (let i = 0; i < 34; i++) { const px = x + (z() - .5) * w * 1.1, py = lerp(a, base, z()), l = 30 + z() * 90; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + (z() - .5) * 14, py + l * .5, px + (px - x) * .16, py + l); linea(c, null, 2 + z() * 3, z() > .55 ? '#120a06' : '#54301c'); }
    for (let i = 0; i < 9; i++) { ovalo(c, x - luz * w * (.1 + z() * .5), lerp(a + 60, base - 60, z()), 7 + z() * 14, 12 + z() * 26, z() - .5); pinta(c, null, z() > .5 ? '#3d4a1f' : '#2b3516'); }
    c.restore();
    for (const s of [-1.25, -.75, -.25, .3, .8, 1.3]) { c.beginPath(); c.moveTo(x + s * w * .34, base - 190 + Math.abs(s) * 40); c.quadraticCurveTo(x + s * w * .5, base - 60, x + s * w * 1.12, base - 3); linea(c, null, 5, '#0f0804'); }
  };
  const nenufar = Obra.nenufar = (c, x, y, r, g = 0, flor = 0, col = ['#5d7a33', '#344a1c', '#7f9d4a']) => {
    c.save(); c.translate(x, y); c.scale(1, .34);
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, g + .24, g + TAU - .24); c.closePath(); linea(c, null, 7); c.translate(0, 9); pinta(c, null, col[1]); c.translate(0, -9); pinta(c, null, col[0]);
    c.beginPath(); for (let i = 1; i < 8; i++) { const a = g + .24 + i * (TAU - .48) / 8; c.moveTo(Math.cos(a) * r * .18, Math.sin(a) * r * .18); c.lineTo(Math.cos(a) * r * .82, Math.sin(a) * r * .82); } linea(c, null, 3, col[2]);
    c.restore();
    if (flor) for (const [a, h] of [[-1.05, 21], [1.05, 21], [-.55, 27], [.55, 27], [0, 30]]) { c.save(); c.translate(x + r * .25, y - 3); c.rotate(a); const f = P2(`M0 0C-9-8-8-${h - 6} 0-${h}C8-${h - 6} 9-8 0 0Z`); linea(c, f, 4); pinta(c, f, a ? '#f0a992' : '#fbe3cf'); c.restore(); }
  };
  const juncos = Obra.juncos = (c, z, n, ancho, alto) => { for (let i = 0; i < n; i++) { const x = (z() - .5) * ancho, h = alto * (.5 + z() * .5), d = (z() - .5) * 70, w = 4 + z() * 5, col = ['#1d2410', '#2c3716', '#43521f', '#5c6d2b'][z() * 4 | 0]; c.beginPath(); c.moveTo(x - w, 0); c.quadraticCurveTo(x - w * .6, -h * .6, x + d, -h); c.quadraticCurveTo(x + w * .9, -h * .55, x + w, 0); pinta(c, null, col); if (z() > .72) { c.save(); c.translate(x + d * .7, -h * .86); c.rotate(d * .004); caja(c, -6, -44, 12, 44, 6); linea(c, null, 5); pinta(c, null, '#7a4220'); c.beginPath(); c.moveTo(0, -44); c.lineTo(0, -62); linea(c, null, 3, '#5c6d2b'); c.restore(); } } };

  // ---------- carpinteria ----------
  const tabla = Obra.tabla = (c, x, y, w, h, col = '#9b6a37', z = null) => { caja(c, x, y, w, h, 2); linea(c, null, 6); pinta(c, null, col); caja(c, x + 2, y + 1, w - 4, Math.max(3, h * .22), 2); pinta(c, null, '#ffffff22'); if (z) { c.beginPath(); for (let i = 0; i < 2; i++) { const q = y + h * (.35 + z() * .5); c.moveTo(x + w * z() * .4, q); c.lineTo(x + w * (.5 + z() * .4), q + 1); } linea(c, null, 1.600, '#5d3a1a'); } };
  const pilote = Obra.pilote = (c, x, a, b, w = 26) => { caja(c, x - w / 2, a, w, b - a, 5); linea(c, null, 7); pinta(c, null, '#5b361b'); caja(c, x - w / 2 + 3, a + 2, w * .32, b - a - 4, 4); pinta(c, null, '#87562d'); };
  const poste = Obra.poste = (c, x, y, h, w) => { caja(c, x - w / 2, y - h, w, h, 4); linea(c, null, 7); pinta(c, null, '#a01c10'); caja(c, x - w / 2 + 2, y - h + 3, w * .34, h - 6, 3); pinta(c, null, '#d8432e'); for (const q of [.25, .55, .85]) { caja(c, x - w / 2, y - h * q - 4, w, 8, 1); pinta(c, null, CREMA); } ovalo(c, x, y - h - 3, w * .62, 7); linea(c, null, 6); pinta(c, null, '#e9b24a'); };
  const cono = Obra.cono = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); const p = P2('M-9-52L9-52L23-6L-23-6Z'); linea(c, p, 7); pinta(c, p, '#e0632a'); pinta(c, P2('M-14-36L14-36L18-22L-18-22Z'), '#fbeed0'); caja(c, -32, -8, 64, 11, 3); linea(c, null, 6); pinta(c, null, '#a83d14'); c.restore(); };
  const letrero = Obra.letrero = (c, w, h, txt, tam, rayas) => {
    caja(c, -w / 2, 0, w, h, 5); linea(c, null, 9); pinta(c, null, CREMA);
    if (rayas) { c.save(); c.clip(); for (const y of [0, h - 15]) { caja(c, -w / 2, y, w, 15); pinta(c, null, '#efb02f'); c.beginPath(); for (let x = -w / 2 - 20; x < w / 2 + 10; x += 30) { c.moveTo(x, y + 15); c.lineTo(x + 15, y); c.lineTo(x + 30, y); c.lineTo(x + 15, y + 15); c.closePath(); } pinta(c, null, T); } c.restore(); }
    c.font = `${tam}px Anton, Impact, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = rayas ? '#a31a0e' : T; c.fillText(txt, 0, h / 2 + tam * .035);
    for (const x of [-w / 2 + 11, w / 2 - 11]) { ovalo(c, x, rayas ? 23 : 12, 3.500); pinta(c, null, T); }
  };
  const chispa = Obra.chispa = (c, x, y, r, a, n = 8) => { if (a <= 0) return; c.save(); c.translate(x, y); c.globalAlpha *= a; c.beginPath(); for (let i = 0; i < n * 2; i++) { const g = i * Math.PI / n, q = i % 2 ? r * .45 : r; c.lineTo(Math.cos(g) * q, Math.sin(g) * q); } c.closePath(); linea(c, null, 6); pinta(c, null, '#ffe9ae'); c.restore(); };

  // ---------- los dos jovenes: asalto en bucle de 6.4 s ----------
  const GUARDIA = [[34, -112, -1], [56, -116, -.75]];
  const mano = Obra.mano = (g, e, d) => [lerp(g[0], d[0], e), lerp(g[1], d[1], e), lerp(g[2], d[2], e)];
  const asalto = Obra.asalto = (c, t, o = {}) => {
    const u = t % 6.4, g = (t0, a = .1, h = .07, r = .2) => pulso(u, t0, a, h, r), b = Math.abs(Math.sin(t * 5.2)), b2 = Math.abs(Math.sin(t * 5.2 + 1.1));
    const choca = g(.35, .28, .16, .3), a1 = g(1.25), a2 = g(1.62), a3 = g(2.2, .13, .06, .26), b1 = g(2.75), b2p = g(3.32, .13, .06, .26), dobleA = g(4.55), dobleB = g(4.55), a5 = g(5.25, .14, .06, .3);
    const esq1 = g(1.22, .1, .12, .25), agacha = g(2.12, .12, .2, .3), rec = g(2.83, .05, .1, .35), atras = g(3.26, .12, .16, .3), recB = g(5.36, .05, .14, .4);
    const A = { x: 896 + (a1 + a2) * 34 + (a3 + a5) * 44 + dobleA * 24 - rec * 14 - atras * 8 + choca * 20, y: 600 - b * 3, s: .86, d: 1, joven: 1, piel: piel.joven, ropa: { calzon: ['#fbf1d5', '#d8c193', '#b0231a'] }, cosaC: 'guante', cosaL: 'guante',
      hy: -66 + b * 5 + a5 * 6, tor: .05 + (a1 + a2) * .1 + a3 * .2 - atras * .3 - rec * .22 + a5 * .16, cab: rec * -.3 + atras * -.12, est: rec * .07, lid: rec > .3 ? 1 : .24, ceno: .16, mira: [.6, .05], boca: rec * .8,
      mc: mano(GUARDIA[0], Math.max(a3, a5), a5 > a3 ? [94, -136, -.9] : [98, -112, .1]), ml: mano(mano(GUARDIA[1], Math.max(a1, a2, dobleA), [102, -128, 0]), choca, [84, -108, 0]), pc: [-24, -b * 2, 0], pl: [22, -4 - b2 * 2, 0], ...o.A };
    const B = { x: 1108 - (b1 + b2p) * 46 - dobleB * 24 + esq1 * 8 + recB * 16 - choca * 20 + agacha * 30, y: 600 - b2 * 3, s: .86, d: -1, joven: 1, piel: piel.musgo, ropa: { calzon: ['#b0231a', '#74110b', '#f4d9a0'], gorro: 'cinta', color: ['#f4d9a0'] }, cosaC: 'guante', cosaL: 'guante', opC: { negro: 1 }, opL: { negro: 1 },
      hy: -66 + b2 * 5 + agacha * 27, tor: .05 - esq1 * .24 + agacha * .34 + b1 * .12 + b2p * .2 - recB * .26, cab: -recB * .3, est: recB * .07, lid: recB > .3 ? 1 : .16, ceno: .12, mira: [.6, .05], boca: recB * .7 + agacha * .2,
      mc: mano(GUARDIA[0], b2p, [98, -116, .1]), ml: mano(mano(GUARDIA[1], Math.max(b1, dobleB), b1 > dobleB ? [100, -84, .25] : [102, -128, 0]), choca, [84, -108, 0]), pc: [-24, -b2 * 2, 0], pl: [22, -4 - b * 2, 0], ...o.B };
    for (const q of [A, B]) { ovalo(c, q.x, 603, 54, 10); pinta(c, null, o.sombra || '#7a4a1e66'); }
    if (o.entre) o.entre(c);
    R.rana(c, B); R.rana(c, A);
    if (o.sinChispas) return;
    chispa(c, 1003, 506, 13, choca > .9 ? 1 : 0, 6); chispa(c, 1040, 512, 15, a2 > .9 ? .9 : 0); chispa(c, 968, 534, 17, b1 > .9 ? 1 : 0); chispa(c, 1003, 492, 19, dobleA > .9 ? 1 : 0); chispa(c, 1050, 474, 21, a5 > .9 ? 1 : 0);
  };

  Obra.monta = (lienzo, { abierto = false, quieto = false } = {}) => {
    const c = lienzo.getContext('2d'), z0 = 71, escudo = new Image(); escudo.src = 'img/escudo.webp';
    const luz = halo('255,196,104'), polilla = halo('214,240,120');
    let W = 0, H = 0, k = 1, dpr = 1, ancla = .5, capas = null, kCapas = 0, t = 0, ant = 0, P = 0, cam = { x: X, y: 436, z: 1 }, meta = { P: 0, x: X, y: 436, z: 1 }, sucio = true, vivo = false, visible = true, lona = 1;

    const pintaCapas = q => {
      const z = R.azar(z0);
      const lejos = capa(-1300, -120, 3800, 700, q * .6, c => { for (const [n, a, b, col] of [[33, 120, 230, '#bf4a2c'], [22, 190, 340, '#8b2616']]) for (let i = 0; i < n; i++) { const x = lerp(-1280, 2380, (i + z() * .7) / n); if (n === 22 && Math.abs(x - X) < 250) continue; lejano(c, z, x, lerp(a, b, z()), col); } });
      const medio = capa(-700, -200, 3000, 1000, q * .8, c => { for (const [x, w] of [[-560, 60], [-190, 66], [1800, 60], [2080, 50]]) { tronco(c, z, x, -200, 640 + z() * 50, w, x < X ? 1 : -1); hojas(c, z, x, -60, 260, 120, 150, ['#1c1d0d', '#2a2d13', '#3a3f1a']); liquen(c, z, x - 210, x + 210, -10, 210, 90, ['#3a4119', '#262a11', '#454d1f']); } });
      const marco = capa(330, -260, 1360, 1130, q, c => {
        tronco(c, z, 532, -260, 850, 62, 1); tronco(c, z, 1470, -260, 850, 62, -1);
        const v = P2('M470 106C700 96 1300 96 1534 108C1542 118 1542 132 1534 142C1300 130 700 130 470 140C462 130 462 116 470 106Z'); linea(c, v, 8); pinta(c, v, '#5b361b'); pinta(c, P2('M474 109C700 99 1300 99 1530 111C1300 108 700 108 474 118Z'), '#94612f');
        for (let i = 0; i < 26; i++) { const x = lerp(490, 1500, z()), y = 118 + z() * 14; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30 + z() * 60, y + z() * 2); linea(c, null, 2, '#3a2010'); }
        for (const x of [532, 1470]) for (let i = 0; i < 4; i++) soga(c, [[x - 34, 98 + i * 13], [x + 34, 104 + i * 13]], 7);
        hojas(c, z, 480, -110, 190, 130, 230, ['#191b0b', '#282c12', '#3c4419', '#566025']); hojas(c, z, 1520, -110, 190, 130, 230, ['#191b0b', '#282c12', '#3c4419', '#566025']); hojas(c, z, 1000, -190, 420, 90, 260, ['#191b0b', '#282c12', '#3c4419', '#566025']);
        liquen(c, z, 380, 640, -20, 210, 120, ['#3a4119', '#4a5322', '#262a11']); liquen(c, z, 1360, 1640, -20, 220, 120, ['#3a4119', '#4a5322', '#262a11']); liquen(c, z, 640, 1360, -120, 130, 120, ['#3a4119', '#4a5322', '#262a11']);
      });
      const tarima = capa(690, 400, 620, 460, q, c => {
        for (const x of [762, 905, 1095, 1238]) pilote(c, x, 700, 840);
        for (const [a, b] of [[770, 897], [1103, 1230]]) for (const s of [0, 1]) { c.beginPath(); c.moveTo(a, s ? 720 : 796); c.lineTo(b, s ? 796 : 720); linea(c, null, 17); linea(c, null, 10, '#7a4c25'); }
        for (let i = 0; i < 4; i++) tabla(c, 740 + i * 130, 640, 130, 66, i % 2 ? '#8a5b2d' : '#9b6a37', z);
        const s = P2('M800 560L1200 560L1260 640L740 640Z'); linea(c, s, 9); pinta(c, s, '#edcf97'); c.save(); c.clip(s);
        pinta(c, P2('M800 560L1200 560L1210 574L790 574Z'), '#cfa965'); ovalo(c, X, 602, 96, 25); linea(c, null, 6, '#c9604a88'); ovalo(c, X, 602, 74, 19); linea(c, null, 3, '#c9604a88'); c.restore();
        for (const x of [812, 1188]) poste(c, x, 566, 118, 16);
      });
      const muelle = capa(430, 740, 1420, 170, q, c => {
        for (let x = 480; x < 1800; x += 165) pilote(c, x, 806, 905, 22);
        const cl = ['#9b6a37', '#8a5b2d', '#a97641', '#7f5227']; for (let x = 450, i = 0; x < 1780; i++) { const w = 74 + z() * 46; tabla(c, x, 794 + (z() - .5) * 3, w, 21, cl[i % 4], z); ovalo(c, x + 9, 804, 2.400); pinta(c, null, '#3a2412'); x += w + 3; }
        cono(c, 566, 797, .95);
        for (let i = 0; i < 4; i++) tabla(c, 1590 + i * 7 - (i % 2) * 14, 780 - i * 13, 150, 12, cl[i], z);
        caja(c, 470, 764, 62, 32, 4); linea(c, null, 7); pinta(c, null, '#a01c10'); caja(c, 470, 764, 62, 11, 4); pinta(c, null, '#d8432e'); c.beginPath(); c.moveTo(486, 764); c.quadraticCurveTo(501, 740, 516, 764); linea(c, null, 9); linea(c, null, 4, '#cfcabb');
      });
      const j = [0, 1, 2].map(() => capa(-190, -330, 380, 340, q, c => juncos(c, z, 46, 300, 300)));
      const glo = Array.from({ length: 26 }, () => [lerp(-500, 2100, z()), lerp(AGUA + 18, 900, z()), 40 + z() * 130, z() * TAU]), bichos = Array.from({ length: 16 }, () => [lerp(500, 1700, z()), lerp(300, 760, z()), z() * TAU, .4 + z()]), estrellas = Array.from({ length: 70 }, () => [lerp(-500, 2100, z()), lerp(-200, 380, z()), .8 + z() * 1.8]);
      return { lejos, medio, marco, tarima, muelle, j, glo, bichos, estrellas };
    };

    const mide = () => {
      const r = lienzo.getBoundingClientRect(); if (!r.width) return;
      dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
      const libre = W >= 900 ? W * .62 : W; ancla = W >= 900 ? .69 : .5; k = Math.min(libre / 880, H / 925);
      const q = clamp(k * dpr * 1.25, .7, 1.7); if (!capas || Math.abs(q - kCapas) / kCapas > .2) { capas = pintaCapas(q); kCapas = q; }
      sucio = true;
    };

    // ---------- un fotograma ----------
    const dibuja = () => {
      const B = abierto ? 1 : P, K = k * cam.z * dpr, ox = lienzo.width * ancla, oy = lienzo.height / 2;
      const mundo = (f = 1) => c.setTransform(K, 0, 0, K, ox - (X + (cam.x - X) * f) * K, oy - (450 + (cam.y - 450) * f) * K);
      // cielo
      c.setTransform(1, 0, 0, 1, 0, 0); const hz = oy + (AGUA - 450 - (cam.y - 450) * .5) * K, g = c.createLinearGradient(0, 0, 0, Math.max(10, hz));
      g.addColorStop(0, hora(['#94190f', '#7d120c', '#3d0b0d', '#170609'], P)); g.addColorStop(.55, hora(['#cc3f22', '#b92a18', '#7b1a13', '#3a0e10'], P)); g.addColorStop(1, hora(['#f9c66f', '#f2964a', '#d9562a', '#7a2417'], P));
      c.fillStyle = g; c.fillRect(0, 0, lienzo.width, lienzo.height);
      mundo(.25);
      const noche = tramo(P, .62, .95);
      if (noche) { c.globalAlpha = noche; c.fillStyle = '#ffeccb'; for (const [x, y, r] of capas.estrellas) c.fillRect(x, y, r, r); c.globalAlpha = 1; }
      mundo(.5);
      const sol = 432 + 330 * suave(tramo(P, .25, .95)); c.globalAlpha = .5; c.drawImage(luz, X - 420, sol - 420, 840, 840); c.globalAlpha = 1;
      if (sol < 720) { ovalo(c, X, sol, 176); pinta(c, null, hora(['#ffe7ad', '#ffd98c', '#ffb257', '#ff9a45'], P)); }
      if (noche) { const y = lerp(470, 215, suave(noche)); c.globalAlpha = noche * .6; c.drawImage(luz, 1392 - 170, y - 170, 340, 340); c.globalAlpha = noche; ovalo(c, 1392, y, 58); pinta(c, null, '#fbe8bd'); for (const [a, b, r] of [[-18, -14, 13], [16, 10, 17], [-12, 26, 8]]) { ovalo(c, 1392 + a, y + b, r); pinta(c, null, '#e4c68c'); } c.globalAlpha = 1; }
      mundo(.6); pon(c, capas.lejos);
      // agua
      mundo(.8); const w = c.createLinearGradient(0, AGUA, 0, 980); w.addColorStop(0, hora(['#e8813c', '#cf5e2c', '#8f301b', '#3d1613'], P)); w.addColorStop(.3, hora(['#7d351c', '#6a2817', '#441712', '#200c0c'], P)); w.addColorStop(1, '#120e09'); c.fillStyle = w; c.fillRect(-4000, AGUA, 10000, 1200);
      const br = 1 - tramo(P, .8, .98); for (let i = 0; i < 12; i++) { const y = AGUA + 5 + i * i * 1.5 + i * 5, l = 158 - i * 7 + Math.sin(t * 1.5 + i * 1.9) * 20; c.globalAlpha = (.62 - i * .04) * br; caja(c, X - l + Math.sin(t + i * 2.3) * 7, y, l * 2, 3 + i * .35, 3); pinta(c, null, '#ffdf9c'); }
      c.globalAlpha = .2; for (const [x, y, l, f] of capas.glo) { caja(c, x + Math.sin(t * .5 + f) * 16, y, l, 3, 2); pinta(c, null, '#ffcf8a'); } c.globalAlpha = 1;
      for (const [x, y, r, a, f] of [[90, 590, 44, .6, 1], [210, 640, 62, 2.6, 0], [-60, 680, 70, 4, 1], [360, 575, 34, 5, 0], [420, 700, 60, 1.2, 1], [60, 780, 92, 3.4, 0], [1650, 610, 50, 2, 1], [1790, 690, 74, .4, 0], [250, 850, 100, 5.4, 1]]) nenufar(c, x, y + Math.sin(t * .9 + x) * 2, r, a, f);
      mundo(.9); pon(c, capas.medio);
      mundo();
      pon(c, capas.marco);

      // guirnalda de bombillas
      const luces = [], tira = [[560, 168], [780, 232], [1000, 176], [1220, 232], [1446, 168]];
      c.beginPath(); c.moveTo(...tira[0]); c.quadraticCurveTo(680, 236, 790, 176); c.moveTo(1210, 176); c.quadraticCurveTo(1330, 236, 1446, 168); linea(c, null, 5);
      for (const [x0, x1, y0, y1] of [[560, 790, 168, 176], [1210, 1446, 176, 168]]) for (let i = 1; i < 6; i++) { const q = i / 6; luces.push([lerp(x0, x1, q), (1 - q) ** 2 * y0 + 2 * q * (1 - q) * 236 + q * q * y1 + 9]); }

      // el escudo cuelga de la viga
      const v = Math.sin(t * .9) * .014; c.save(); c.translate(X, 122); c.rotate(v); soga(c, [[-62, 0], [-62, 40]], 7); soga(c, [[62, 0], [62, 40]], 7);
      if (escudo.complete && escudo.naturalWidth) c.drawImage(escudo, -104, 14, 208, 259); c.restore();
      // cartel EN OBRAS
      c.save(); c.translate(690, 124); c.rotate(Math.sin(t * 1.1 + 1) * .022); soga(c, [[-76, 0], [-76, 118]], 6); soga(c, [[76, 0], [76, 118]], 6); c.translate(0, 112); c.rotate(-.03); letrero(c, 208, 96, abierto ? 'ABIERTO' : 'EN OBRAS', 52, true); c.restore();

      // ranita de la viga: clava y de vez en cuando caza una mosca
      const u1 = t % 1.15 / 1.15, m1 = u1 < .55 ? suave(u1 / .55) : 1 - suave((u1 - .55) / .13), caza = t % 9, tir = pulso(caza, 6.2, .1, .06, .2), mosca = caza < 6.3 || caza > 7.6;
      const mx = 1235 - 380 + Math.sin(t * 2.3) * 26, my = 52 + Math.cos(t * 3.1) * 13;
      const boca = R.rana(c, { x: 795, y: 122, s: .8, piel: piel.charco, ropa: { chaleco: CHALECO, gorro: 'casco', color: cascos.crema }, hy: -16, pc: [26, 66, .5], pl: [44, 60, .45], tor: .06 + (1 - m1) * .08, cosaC: 'martillo', mc: [lerp(46, 26, m1), lerp(-52, -110, m1), lerp(1.35, -.4, m1)], ml: [58, -22, .5], mira: tir ? [.8, -.6] : [.5, .4], lid: .14, boca: tir * .9, dimeBoca: 1 });
      if (tir > .02 && boca) R.lengua(c, boca[0], boca[1], lerp(boca[0], 868, tir), lerp(boca[1], 48, tir), .62);
      if (mosca) { ovalo(c, mx, my, 4.500, 3.500); pinta(c, null, T); c.globalAlpha = .7; ovalo(c, mx - 4, my - 5, 5, 2.400, .6 + Math.sin(t * 60) * .3); pinta(c, null, '#fff3d6'); ovalo(c, mx + 4, my - 5, 5, 2.400, -.6 - Math.sin(t * 60) * .3); pinta(c, null, '#fff3d6'); c.globalAlpha = 1; }

      // ring
      pon(c, capas.tarima);
      const n = [1, suave(tramo(B, .04, .17)), suave(tramo(B, .28, .44))], alto = [.31, .6, .89];
      const cuerda = (x0, y0, x1, y1, f, w) => { if (f <= .01) return; if (f >= 1) return soga(c, [[x0, y0], [x1, y1]], w); const x = lerp(x0, x1, f), y = lerp(y0, y1, f); soga(c, [[x0, y0], [x, y + 3], [x + 6, y + 26], [x - 4 + Math.sin(t * 5) * 7, y + 52]], w); };
      n.forEach((f, i) => { cuerda(812, 566 - 118 * alto[i], 1188, 566 - 118 * alto[i], f, 4.500); if (f >= 1) { soga(c, [[812, 566 - 118 * alto[i]], [752, 636 - 128 * alto[i]]], 4.500); soga(c, [[1188, 566 - 118 * alto[i]], [1248, 636 - 128 * alto[i]]], 4.500); } });
      asalto(c, t);
      // faldon rojo que se va desplegando y letras que se van pintando
      const fx = lerp(1010, 1260, suave(tramo(B, .02, .3)));
      c.beginPath(); c.moveTo(740, 640); c.lineTo(fx, 640); c.quadraticCurveTo(fx + 5, 672, fx - 2, 708); c.lineTo(740, 708); c.closePath(); linea(c, null, 8); pinta(c, null, '#a01c10'); c.save(); c.clip(); caja(c, 740, 640, 520, 8); pinta(c, null, CREMA); caja(c, 740, 694, 520, 16); pinta(c, null, '#74110b'); c.restore();
      if (fx < 1259) { ovalo(c, fx + 3, 674, 12, 37); linea(c, null, 7); pinta(c, null, '#c02a1c'); ovalo(c, fx + 3, 674, 5, 22); pinta(c, null, '#74110b'); }
      c.font = '50px Anton, Impact, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
      const letras = 'EL PANTANO', anchos = [...letras].map(l => c.measureText(l).width + 7), total = anchos.reduce((a, b) => a + b), pin = tramo(B, .06, .93) * total; let lx = X - total / 2;
      [...letras].forEach((l, i) => { const f = clamp((pin - (lx - X + total / 2)) / anchos[i]); if (lx + anchos[i] < fx) { c.globalAlpha = .55; c.lineWidth = 1.600; c.strokeStyle = CREMA; c.setLineDash([4, 4]); c.strokeText(l, lx, 673); c.setLineDash([]); c.globalAlpha = 1; if (f > 0) { c.save(); c.beginPath(); c.rect(lx - 3, 644, anchos[i] * f + (f >= 1 ? 4 : 0), 54); c.clip(); c.fillStyle = CREMA; c.fillText(l, lx, 673); c.restore(); } } lx += anchos[i]; });
      n.forEach((f, i) => cuerda(752, 636 - 128 * alto[i], 1248, 636 - 128 * alto[i], f, 5.500));
      for (const x of [748, 1252]) poste(c, x, 644, 134, 21);

      // poste con la direccion
      pilote(c, 1690, 440, 800, 22); c.save(); c.translate(1678, 520); c.rotate(-.03); const F = P2('M-172-32L118-32L118 32L-172 32L-206 0Z'); linea(c, F, 9); pinta(c, F, CREMA); c.fillStyle = T; c.textAlign = 'center'; c.font = '34px Anton, Impact, sans-serif'; c.fillText('AV. REYES CATÓLICOS, 27', -34, 2); c.restore();
      c.beginPath(); c.moveTo(1690, 452); c.lineTo(1650, 440); linea(c, null, 9); caja(c, 1640, 446, 20, 28, 4); linea(c, null, 6); pinta(c, null, '#fff0c0'); caja(c, 1637, 441, 26, 7, 2); pinta(c, null, T);
      pon(c, capas.muelle);

      // cuadrilla del muelle
      const u2 = (t * .92 + .3) % 1, m2 = u2 < .55 ? suave(u2 / .55) : 1 - suave((u2 - .55) / .12), da = u2 > .66 && u2 < .8;
      tabla(c, 716, 640, 24, 158, '#a97641'); chispa(c, 730, 688, 15, da ? 1 : 0, 7); ovalo(c, 728, 688, 4); pinta(c, null, '#cfcabb');
      R.rana(c, { x: 634, y: 799, s: 1.04, ropa: { chaleco: CHALECO, gorro: 'casco', color: cascos.oro, cinturon: 1 }, tor: lerp(.15, -.1, m2), hy: -66 + (1 - m2) * 4, cosaC: 'martillo', mc: [lerp(38, 14, m2), lerp(-104, -142, m2), lerp(1.45, -.75, m2)], ml: [66, -86, .3], mira: [.75, .25], lid: da ? .75 : .22, ceno: .12, pc: [-18, 0, 0], pl: [20, -3, 0] });
      // pintora
      const px = X - total / 2 + pin - 52, paso = px * .16; caja(c, px - 58, 772, 26, 25, 3); linea(c, null, 6); pinta(c, null, '#cfcabb'); caja(c, px - 55, 772, 20, 7, 3); pinta(c, null, '#a01c10');
      R.rana(c, { x: px, y: 799, s: .72, piel: piel.joven, joven: .6, ropa: { chaleco: CHALECO, gorro: 'casco', color: cascos.rojo }, tor: -.02, cosaC: B < .93 ? 'brocha' : 'puno', mc: B < .93 ? [60, -146 + Math.sin(t * 4.4) * 15, .75] : [40, -70, .2], ml: B < .93 ? [30, -62, 0] : [20, -66, 0], mira: B < .93 ? [.7, -.75] : [.2, -.8], cab: -.16, lid: .1, boca: B < .93 ? .25 : .7, pc: [-12, Math.min(0, Math.sin(paso) * 7), 0], pl: [14, Math.min(-2, -Math.sin(paso) * 7), 0] });

      // saco de boxeo: primero se sube, despues se usa
      const sube = suave(tramo(B, .02, .2)), entrena = B > .215, u3 = t % 1.5, h1 = pulso(u3, .2, .09, .05, .2), h2 = pulso(u3, .75, .09, .05, .2), tiron = Math.sin(t * 3.4) * .5 + .5;
      const giro = entrena ? -(pulso(u3, .29, .12, .02, .5) * .13 + pulso(u3, .84, .12, .02, .5) * .15) : Math.sin(t * 2) * .03, sy = lerp(640, 520, sube) - (sube < 1 && sube > 0 ? tiron * 5 : 0);
      const RP = entrena ? { x: 1411, mc: mano([30, -106, -1], h2, [96, -112, 0]), ml: mano([52, -110, -.8], h1, [98, -120, 0]), tor: .04 + h1 * .1 + h2 * .18, hy: -66 + Math.abs(Math.sin(t * 5)) * 4 } : { x: 1408, mc: [42, -128 + tiron * 32, -.5], ml: [50, -146 + tiron * 32, -.5], tor: -.2 - tiron * .16, hy: -62 + tiron * 5 };
      if (!entrena) { const hx = 1408 - 50 * 1.02, hy = 799 - (146 - tiron * 32) * 1.02; soga(c, [[1334, 128], [hx, hy]], 6); soga(c, [[hx + 6, hy + 12], [hx + 26, 760], [hx + 70, 795]], 6); }
      c.save(); c.translate(1318, 126); c.rotate(giro); soga(c, [[0, 0], [0, sy - 126]], 6); c.translate(0, sy - 126);
      c.beginPath(); c.moveTo(-24, 24); c.lineTo(0, 0); c.lineTo(24, 24); linea(c, null, 10); linea(c, null, 4, '#cfcabb'); caja(c, -31, 22, 62, 158, 15); linea(c, null, 9); pinta(c, null, '#74110b'); caja(c, -28, 25, 41, 150, 12); pinta(c, null, '#b0231a'); caja(c, -23, 32, 8, 130, 4); pinta(c, null, '#e0674f'); for (const y of [58, 134]) { caja(c, -31, y, 62, 9); pinta(c, null, CREMA); } c.restore();
      ovalo(c, 1318, 122, 15); linea(c, null, 7); pinta(c, null, '#8d8a80'); ovalo(c, 1318, 122, 5); pinta(c, null, T);
      R.rana(c, { y: 799, s: 1.02, d: -1, piel: piel.oliva, ropa: { chaleco: CHALECO, gorro: 'casco', color: cascos.crema }, cosaC: entrena ? 'guante' : 'puno', cosaL: entrena ? 'guante' : 'puno', lid: entrena ? .26 : .3 + tiron * .4, ceno: .14, mira: entrena ? [.7, 0] : [.6, -.6], cab: entrena ? 0 : -.2, pc: [-22, 0, 0], pl: [22, -4, 0], ...RP });
      if (entrena) chispa(c, 1349, 668, 14, h1 > .95 || h2 > .95 ? .9 : 0, 6);

      // el jubilado que mira la obra
      const no = Math.sin(t * 5.5) * pulso(t % 8, 2, .3, 1.6, .4) * .07, hab = Math.max(0, Math.sin(t * 11)) * pulso(t % 8, 5, .2, 1.2, .3);
      R.rana(c, { x: 1556, y: 799, s: 1, d: -1, piel: piel.tierra, panza: 1.2, ropa: { gorro: 'boina', cejas: 1 }, cosaL: 'baston', ml: [46, -68, 0], mc: [-34, -58, 2.4], codoC: -1, tor: .07, cab: no, boca: hab * .6, lid: .44, mira: [.75, -.1], hy: -64 });

      // el pequeño, en su nenufar
      const bal = Math.sin(t * 1.3) * 3, q1 = pulso(t % 1.9, .3, .12, .04, .2), q2 = pulso(t % 1.9, .75, .12, .04, .2);
      nenufar(c, 1216, 884 + bal, 66, 2.5, 0); ovalo(c, 1216, 890 + bal, 88, 15); c.globalAlpha = .25; linea(c, null, 3, '#ffcf8a'); c.globalAlpha = 1;
      R.rana(c, { x: 1212, y: 880 + bal, s: .5, d: -1, joven: 1.9, piel: piel.joven, ropa: { gorro: 'casco', color: cascos.oro }, mc: mano([26, -96, -.9], q2, [88, -118, 0]), ml: mano([48, -100, -.8], q1, [92, -122, 0]), tor: q1 * .12 + q2 * .2, hy: -60 + Math.abs(Math.sin(t * 5)) * 6, lid: .05, mira: [.5, -.5], boca: .35 });

      // de noche: se oscurece todo menos lo que alumbran las bombillas
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = hora(['#ffffff', '#ffefdc', '#e3ad99', '#b8959c'], P); c.fillRect(0, 0, lienzo.width, lienzo.height);
      mundo(); c.globalCompositeOperation = 'lighter'; const enc = tramo(P, .56, .76) * luces.length;
      luces.forEach(([x, y], i) => { const a = clamp(enc - i); if (a) { c.globalAlpha = a * (.8 + Math.sin(t * 3 + i * 2) * .08); c.drawImage(luz, x - 64, y - 60, 128, 128); } });
      if (enc) { c.globalAlpha = enc / luces.length * .85; c.drawImage(luz, 1650 - 260, 460 - 200, 520, 480); c.globalAlpha = enc / luces.length * .5; c.drawImage(luz, X - 620, 180, 1240, 720); }
      c.globalAlpha = 1; for (const [x, y, f, q] of capas.bichos) { const a = noche * (Math.sin(t * q + f) * .5 + .5); if (a > .05) { c.globalAlpha = a * .9; c.drawImage(polilla, x + Math.sin(t * .4 * q + f) * 50 - 11, y + Math.cos(t * .5 * q + f) * 34 - 11, 22, 22); } }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      luces.forEach(([x, y], i) => { c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x, y - 4); linea(c, null, 7); ovalo(c, x, y + 4, 8, 10); linea(c, null, 5); pinta(c, null, enc > i ? '#fff0c0' : '#a98f63'); });

      // juncos en primer plano, pegados al borde de abajo
      const ancho = W >= 900, J = ancho ? k * dpr * .74 : k * dpr * .86, suelo = lienzo.height + 8, m = Math.sin(t * .8) * .02; [[-.02, 0], [1.03, 1], [ancho ? .33 : 1.4, 2]].forEach(([f, i]) => { c.setTransform(J, 0, 0, J, lienzo.width * f - (cam.x - X) * K * .25, suelo + (ancho ? 40 : 130) * J); c.transform(1, 0, m, 1, 0, 0); pon(c, capas.j[i]); });
    };

    // ---------- lo que se oye: cada cosa suena desde su sitio y mas fuerte cuanto mas cerca esta la camara ----------
    const suena = (e, S) => {
      const B = abierto ? 1 : P, noche = tramo(P, .5, .95), en = (x, g) => ({ g: g * clamp(1.15 - Math.abs(x - cam.x) / 620, .14, 1), x: (x - cam.x) / 640 }), si = (n, per, ins, x, g, o) => { if (S.vez(e, per, ins)) S.toca(n, { ...en(x, g), ...o }); };
      S.fondo('obra', { viento: .7 - noche * .3, grillos: .12 + noche * .9 }); S.lejos(e, .3 + noche * .35);
      si('campana', 25.6, .05, X, .45, { n: 1 }); si('roce', 6.4, .62, X, .8); si('zas', 6.4, 1.14, X, .5); si('golpe', 6.4, 1.72, X, .7); si('zas', 6.4, 2.12, X, .6); si('golpe', 6.4, 2.84, X, .75, { f: .92 }); si('zas', 6.4, 3.24, X, .6); si('golpe', 6.4, 4.64, X, .7, { f: 1.08 }); si('golpe', 6.4, 4.7, X, .55); si('golpe', 6.4, 5.39, X, .95, { f: .88 }); si('uf', 6.4, 5.47, X, .4, { v: .5 });
      si('martillo', 1.15, .782, 820, .2, { f: 1.2 }); si('martillo', 1 / .92, .402, 690, .45); si('lengua', 9, 6.2, 795, .7);
      if (B > .215) { si('saco', 1.5, .29, 1318, .55); si('saco', 1.5, .84, 1318, .7); } else si('zas', 1.848, .5, 1334, .3);
      si('cuchi', 8, 5.1, 1556, .9, { v: .95 }); si('cuchi', 8, 5.38, 1556, .8, { v: .9 }); si('cuchi', 8, 5.72, 1556, .9, { v: 1 }); si('croar', 12.8, 7.7, 1216, .35, { v: .08 });
    };

    const bucle = ahora => {
      if (!vivo) return; requestAnimationFrame(bucle);
      const dt = Math.min(.05, (ahora - ant) / 1000 || 0); ant = ahora; if (!W || !visible || document.hidden) return;
      const f = quieto ? 1 : 1 - Math.exp(-dt * 5.5), q = quieto ? 1 : 1 - Math.exp(-dt * 7); let mueve = 0;
      for (const e of ['x', 'y', 'z']) { const d = (meta[e] - cam[e]) * f; cam[e] += d; mueve += Math.abs(d); } const d = (meta.P - P) * q; P += d; mueve += Math.abs(d) * 100;
      if (!quieto) t += dt; else if (mueve < .01 && !sucio) return;
      sucio = false; dibuja(); if (Sonido.activo()) suena({ t, t0: t - (quieto ? 0 : dt) }, Sonido);
    };
    escudo.onload = () => { sucio = true; };
    new ResizeObserver(mide).observe(lienzo);
    new IntersectionObserver(e => { visible = e[0].isIntersecting; if (!visible) Sonido.fondo('obra'); }).observe(lienzo);
    const arranca = () => { t = quieto ? 1.34 : 0; mide(); vivo = true; requestAnimationFrame(bucle); };
    (document.fonts ? document.fonts.load('50px Anton', 'EL PANTANO').catch(() => { }) : Promise.resolve()).then(arranca);
    return { suena, mira(p, donde) { meta = { P: clamp(p), ...donde }; } };
  };
}

'use strict';
/* La ruleta que siempre pierde. Ocho hojas de nenúfar tapan ocho veces la misma palabra.
   Ruleta.monta(canvas, { cambia }) devuelve { gira }. cambia(estado) avisa: 'gira', 'pierdes', 'todas'. */
const Ruleta = {};
{
  const { T, lerp, clamp, suave, tramo, linea, pinta, ovalo, caja, soga, piel } = R, { capa, pon, pulso, halo, chispa } = Obra, TAU = Math.PI * 2;
  const N = 8, CX = 400, CY = 424, RD = 306, RT = 196, CREMA = '#f6d592', DURA = 4.8;

  Ruleta.monta = (lienzo, { quieto = false, cambia = () => { } } = {}) => {
    const c = lienzo.getContext('2d'), luz = halo('255,196,104');
    let W = 0, H = 0, ancla = .5, k = 1, dpr = 1, fondo = null, kf = 0, t = 0, ant = 0, visible = false, sucio = true;
    let ang = .13, fase = 'espera', t0 = 0, desde = 0, hasta = 0, gana = 0, tapas = Array(N).fill(1), presa = -1, tp = 0, cola = [], trago = -9, llena = 0, brinco = -9;

    const mide = () => {
      const r = lienzo.getBoundingClientRect(); if (!r.width) return;
      dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); ancla = W >= 900 ? .7 : .5; k = Math.min((W >= 900 ? W * .58 : W) / 850, H / (W >= 900 ? 930 : 850));
      const q = clamp(k * dpr * 1.1, .6, 1.6); if (!fondo || Math.abs(q - kf) / kf > .2) { kf = q; fondo = pinta0(q); } sucio = true;
    };
    const pinta0 = q => {
      const z = R.azar(19);
      return capa(-1500, -200, 3500, 1300, q, c => {
        for (let i = 0; i < 130; i++) { c.globalAlpha = .3 + z() * .6; c.fillStyle = '#ffeccb'; const r = 1 + z() * 2; c.fillRect(lerp(-1500, 2000, z()), lerp(-200, 380, z()), r, r); } c.globalAlpha = 1;
        for (const [n, a, b, col] of [[30, 130, 240, '#6d1f17'], [20, 200, 330, '#431210']]) for (let i = 0; i < n; i++) Obra.lejano(c, z, lerp(-1480, 1980, (i + z() * .7) / n), lerp(a, b, z()), col, 640);
        c.clearRect(-1500, 640, 3500, 460);
        c.globalAlpha = .22; for (let i = 0; i < 30; i++) { caja(c, lerp(-1500, 2000, z()), lerp(655, 1000, z()), 40 + z() * 140, 3, 2); pinta(c, null, '#ffb56a'); } c.globalAlpha = 1;
        for (const [x, y, r, a, f] of [[-190, 730, 70, .6, 1], [-60, 860, 100, 2.6, 0], [1010, 720, 60, 4, 0], [1140, 840, 96, 5, 1], [-420, 800, 90, 1, 0], [1420, 760, 80, 3, 1], [-760, 720, 70, 2, 1], [-980, 850, 96, 5, 0], [-1240, 760, 80, .5, 1]]) Obra.nenufar(c, x, y, r, a, f, ['#40562a', '#22301a', '#5b7339']);
        Obra.hojas(c, z, -800, -170, 760, 110, 340, ['#14150a', '#20230f', '#2f3517']); Obra.hojas(c, z, 1300, -170, 420, 110, 200, ['#14150a', '#20230f', '#2f3517']);
        Obra.liquen(c, z, -1500, -60, -90, 230, 230, ['#2c3215', '#3a4119', '#1d210e']); Obra.liquen(c, z, 860, 2000, -90, 230, 190, ['#2c3215', '#3a4119', '#1d210e']);
        // caballete
        for (const s of [-1, 1]) { const p = new Path2D(`M${CX - 20} ${CY - 20}L${CX + 20} ${CY - 20}L${CX + s * 232 + 24} 850L${CX + s * 232 - 24} 850Z`); linea(c, p, 9); pinta(c, p, '#6d4220'); }
        for (let x = 60, i = 0; x < 1000; i++) { const w = 80 + z() * 50; caja(c, x, 836 + (z() - .5) * 3, w, 24, 2); linea(c, null, 6); pinta(c, null, ['#8a5b2d', '#7a4c25', '#9b6a37'][i % 3]); caja(c, x + 2, 838, w - 4, 5, 2); pinta(c, null, '#ffffff1c'); x += w + 3; }
      });
    };

    const cielo = c.createLinearGradient(0, -100, 0, 650); cielo.addColorStop(0, '#14060a'); cielo.addColorStop(.55, '#3f0d10'); cielo.addColorStop(1, '#8a2c1a');
    const agua = c.createLinearGradient(0, 640, 0, 1100); agua.addColorStop(0, '#4c1812'); agua.addColorStop(.4, '#22100c'); agua.addColorStop(1, '#120d09');
    const tapa = (x, y, r, giro, e = 1) => {
      if (e <= .02) return; c.save(); c.translate(x, y); c.rotate(giro); c.scale(e, e);
      c.beginPath(); c.moveTo(0, r * .1); c.arc(0, 0, r, TAU / 4 + .2, TAU / 4 + TAU - .2); c.closePath(); linea(c, null, 8); pinta(c, null, '#4c6a2b');
      c.beginPath(); c.moveTo(0, r * .1); c.arc(-r * .05, -r * .07, r * .86, TAU / 4 + .24, TAU / 4 + TAU - .24); c.closePath(); pinta(c, null, '#6b8c3c');
      c.beginPath(); for (let i = 1; i < 9; i++) { const a = TAU / 4 + .2 + i * (TAU - .4) / 9; c.moveTo(Math.cos(a) * r * .5, Math.sin(a) * r * .5); c.lineTo(Math.cos(a) * r * .84, Math.sin(a) * r * .84); } linea(c, null, 3, '#8fb058');
      c.font = `${r * 1.15}px Anton, Impact, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 9; c.strokeStyle = T; c.lineJoin = 'round'; c.strokeText('?', 0, r * .05); c.fillStyle = '#fff3d6'; c.fillText('?', 0, r * .05); c.restore();
    };
    const sitio = i => { const a = ang + i * TAU / N - TAU / 4; return [CX + Math.cos(a) * RT, CY + Math.sin(a) * RT]; };

    const avanza = () => {
      const d = t - t0;
      if (fase === 'gira') { const q = clamp(d / DURA); ang = lerp(desde, hasta, 1 - (1 - q) ** 3.3); if (q >= 1) { ang %= TAU; fase = 'suspense'; t0 = t; } }
      else if (fase === 'suspense' && d > .55) { fase = 'come'; cola = [gana]; presa = -1; }
      else if (fase === 'pausa' && d > 1.7) { fase = 'come'; cola = Array.from({ length: N - 1 }, (_, i) => (gana + (i % 2 ? -(i + 1) / 2 : i / 2 + 1) + N * 2) % N); presa = -1; }
      if (fase === 'come') {
        const rapido = tapas.filter(Boolean).length < N, lar = rapido ? .27 : .4;
        if (presa < 0) { if (cola.length) { presa = cola.shift(); tp = t; } else if (t - tp > .4) { if (llena < N) { fase = 'pausa'; cambia('pierdes'); } else { fase = 'fin'; brinco = t; cambia('todas'); } t0 = t; } }
        else if (t - tp >= lar) { tapas[presa] = 0; presa = -1; llena++; trago = t; tp = t; }
      }
    };

    const dibuja = () => {
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#120d09'; c.fillRect(0, 0, lienzo.width, lienzo.height);
      const K = k * dpr; c.setTransform(K, 0, 0, K, lienzo.width * ancla - 436 * K, lienzo.height / 2 - 444 * K);
      c.fillStyle = cielo; c.fillRect(-9000, -4000, 20000, 4640); c.fillStyle = agua; c.fillRect(-9000, 640, 20000, 4000); pon(c, fondo);
      const anima = fase === 'gira' ? 9 : fase === 'fin' ? 5 : 2;
      // rueda
      c.save(); c.translate(CX, CY); ovalo(c, 0, 0, RD + 30); linea(c, null, 10); pinta(c, null, '#5b361b'); ovalo(c, 0, 0, RD + 22); pinta(c, null, '#8a5b2d'); ovalo(c, 0, 0, RD); linea(c, null, 9);
      c.rotate(ang); const m = TAU / N / 2;
      for (let i = 0; i < N; i++) { const a = i * TAU / N - TAU / 4; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, RD, a - m, a + m); c.closePath(); pinta(c, null, i % 2 ? CREMA : '#a01c10'); linea(c, null, 4); }
      for (let i = 0; i < N; i++) { c.save(); c.rotate(i * TAU / N); c.translate(0, -RT); c.font = '47px Anton, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = i % 2 ? '#a01c10' : CREMA; c.fillText('PIERDES', 0, -8); c.restore(); }
      for (let i = 0; i < N; i++) { const a = (i + .5) * TAU / N - TAU / 4; ovalo(c, Math.cos(a) * (RD - 9), Math.sin(a) * (RD - 9), 7); linea(c, null, 5); pinta(c, null, '#e9b24a'); }
      ovalo(c, 0, 0, 58); linea(c, null, 9); pinta(c, null, '#e9b24a'); ovalo(c, 0, 0, 45); pinta(c, null, '#a01c10'); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - TAU / 4, r = i % 2 ? 13 : 32; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); pinta(c, null, CREMA); c.restore();
      for (let i = 0; i < N; i++) if (tapas[i] && i !== presa) { const [x, y] = sitio(i); tapa(x, y, 73, ang + i * TAU / N, tapas[i]); }
      // bombillas del borde
      const nb = 24; for (let i = 0; i < nb; i++) { const a = i * TAU / nb, x = CX + Math.cos(a) * (RD + 16), y = CY + Math.sin(a) * (RD + 16), on = quieto ? 1 : (i + Math.floor(t * anima)) % 3 === 0 ? 1 : .25; ovalo(c, x, y, 8); linea(c, null, 4); pinta(c, null, on > .5 ? '#fff0c0' : '#a8763c'); if (on > .5) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .8; c.drawImage(luz, x - 32, y - 32, 64, 64); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } }
      // puntero
      const fr = ((ang / TAU * N + .5) % 1 + 1) % 1, v = fase === 'gira' ? 1 - clamp((t - t0) / DURA) : 0; c.save(); c.translate(CX, CY - RD - 42); c.rotate(fase === 'gira' ? -Math.max(0, 1 - fr * 2.6) * (.25 + v * .35) : 0);
      const F = new Path2D('M-25-12C-25-32 25-32 25-12L6 47C3 54-3 54-6 47Z'); linea(c, F, 9); pinta(c, F, '#e0632a'); ovalo(c, 0, -12, 8); linea(c, null, 5); pinta(c, null, CREMA); c.restore();
      // la rana entrenadora
      const lar = tapas.filter(Boolean).length < N ? .27 : .4, q = presa >= 0 ? (t - tp) / lar : 0, sale = presa >= 0 ? (q < .34 ? suave(q / .34) : q < .46 ? 1 : 1 - suave((q - .46) / .54)) : 0, gl = clamp(1 - (t - trago) / .35), er = fase === 'fin' ? pulso(t - brinco, .5, .12, .5, .3) : 0;
      const res = Math.sin(t * 2) * .5 + .5, panza = 1.05 + llena * .045 + gl * .06, mira = fase === 'gira' ? [.7 + Math.cos(t * 9) * .15, -.5 + Math.sin(t * 9) * .3] : presa >= 0 ? [.7, -.6] : fase === 'fin' ? [.1, .2] : [.6, -.55];
      ovalo(c, 742, 846, 96, 14); pinta(c, null, '#0009');
      const boca = R.rana(c, { x: 742, y: 842, s: 1.5, d: -1, piel: piel.oliva, panza, ropa: { calzon: ['#fbf1d5', '#d8c193', '#7a4322'] }, cosaC: 'guante', cosaL: 'guante', hy: -66 + res * 2 + gl * 4, est: gl * .05, tor: .04 + sale * .06, cab: -.12 - sale * .2 + (fase === 'espera' ? Math.sin(t * 1.4) * .03 : 0), mc: [28, -62 + res * 2, .55], ml: [48, -66 + res * 2, .4], lid: fase === 'fin' && !er ? .5 : fase === 'suspense' ? .05 : .26, ceno: .12, mira, boca: Math.max(sale > .02 ? .95 : 0, er * .8), dimeBoca: 1 });
      if (presa >= 0 && boca) { const [x, y] = sitio(presa), ida = q < .46, lx = lerp(boca[0], x, sale), ly = lerp(boca[1], y, sale); if (ida) tapa(x, y, 73, ang + presa * TAU / N); else tapa(lx, ly, 73, ang + presa * TAU / N + (1 - sale) * 2.4, lerp(.22, 1, sale)); R.lengua(c, boca[0], boca[1], lx, ly, 1.5); if (q > .3 && q < .5) chispa(c, x, y, 26, .9, 8); }
      if (er > .1) { c.globalAlpha = er; for (const [i, r] of [[0, 15], [1, 10], [2, 6]]) { ovalo(c, boca[0] - 30 - i * 30 - (t - brinco) * 26, boca[1] - 14 - i * 24 - (t - brinco) * 20, r); linea(c, null, 5); pinta(c, null, '#a9c26a'); } c.globalAlpha = 1; }
      c.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
    };

    // la rueda hace clic en cada clavo; la lengua, slurp; y al final suena la campana del ring
    const suena = (a, e, S) => {
      const x = W >= 900 ? .4 : 0, clavo = v => Math.floor(v / TAU * N + .5); S.fondo('ruleta', { grillos: .7, viento: .4 }); S.lejos(e, fase === 'espera' ? .35 : .08);
      if (fase === 'gira') { if (a.fase !== 'gira') { S.toca('zas', { g: 1.5, x }); } if (clavo(ang) !== clavo(a.ang)) S.toca('tic', { g: lerp(1, .55, clamp((ang - a.ang) * 9)), f: lerp(.9, 1.2, clamp((ang - a.ang) * 6)), x }); }
      if (fase === 'suspense' && a.fase === 'gira') S.toca('latido', { g: 1, x }); if (presa >= 0 && a.presa !== presa) S.toca('lengua', { g: llena ? .7 : 1, x }); if (llena > a.llena) S.toca('pop', { g: .8, x, f: 1 + llena * .07 });
      if (fase === 'pausa' && a.fase === 'come') S.toca('pierde', { g: 1, x }); if (fase === 'fin' && a.fase === 'come') S.toca('campana', { g: 1.1, n: 3, x }); if (fase === 'fin' && e.t - brinco >= .55 && e.t0 - brinco < .55) S.toca('eructo', { g: .9, x: x + .2 });
    };

    const bucle = ahora => { requestAnimationFrame(bucle); const dt = Math.min(.05, (ahora - ant) / 1000 || 0); ant = ahora; if (!W || !visible || document.hidden) return; if (!quieto) t += dt; else if (!sucio) return; sucio = false; const a = { ang, fase, presa, llena }; avanza(); dibuja(); if (Sonido.activo()) suena(a, { t, t0: t - dt }, Sonido); };
    new ResizeObserver(mide).observe(lienzo); new IntersectionObserver(e => { visible = e[0].isIntersecting; sucio = true; if (!visible) Sonido.fondo('ruleta'); }, { rootMargin: '80px' }).observe(lienzo);
    (document.fonts ? document.fonts.load('50px Anton', 'PIERDES').catch(() => { }) : Promise.resolve()).then(() => { mide(); requestAnimationFrame(bucle); });

    return {
      gira() {
        if (fase !== 'espera' && fase !== 'fin') return false;
        gana = Math.random() * N | 0; tapas.fill(1); llena = 0; presa = -1; trago = brinco = -9;
        if (quieto) { ang = -gana * TAU / N; tapas.fill(0); llena = N; fase = 'fin'; sucio = true; cambia('todas'); return true; }
        desde = ang; const resto = ((-gana * TAU / N - ang) % TAU + TAU) % TAU; hasta = ang + TAU * 6 + resto + (Math.random() - .5) * .62 * TAU / N;
        fase = 'gira'; t0 = t; cambia('gira'); return true;
      },
    };
  };
}

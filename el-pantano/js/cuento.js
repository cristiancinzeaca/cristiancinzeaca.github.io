'use strict';
/* Las páginas que cuentan algo: la escena se queda quieta y los carteles pasan.
   Cuento.monta({ prepara(q), dibuja(c, e) })
   e: t segundos · s paso con decimales · i paso entero · f fracción hasta el siguiente · izq, der, arr, aba: bordes visibles
   El mundo mide unas 900 x 880 unidades, con el centro en (0, 0). */
const Cuento = {};
{
  Cuento.monta = escena => {
    Cuento.escena = escena;
    const e = Cuento.e = {}, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, lienzo = document.querySelector('#escena'), marco = document.querySelector('.escena'), c = lienzo.getContext('2d');
    const hojas = [...document.querySelectorAll('.paso')].map(p => p.firstElementChild), n = hojas.length; Object.assign(e, { n, t: 0, s: 0, i: 0, f: 0, quieto });
    let W = 0, H = 0, dpr = 1, k = 1, ancla = .5, kp = 0, ant = 0, meta = 0, visible = true, sucio = true, pedido = false;
    const situa = () => {
      pedido = false; const foco = innerWidth >= 900 ? innerHeight * .52 : (marco.getBoundingClientRect().bottom + innerHeight) / 2;
      const m = hojas.map(h => { const r = h.getBoundingClientRect(); return r.top + r.height / 2; }); let i = 0; while (i < n - 2 && m[i + 1] <= foco) i++;
      meta = i + R.suave(R.tramo((foco - m[i]) / (m[i + 1] - m[i]), .14, .8));
    };
    const pide = () => { if (!pedido) { pedido = true; requestAnimationFrame(situa); } };
    const mide = () => {
      const r = lienzo.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1); lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
      const ancho = W >= 900; ancla = ancho ? .69 : .5; k = Math.min((ancho ? W * .62 : W) / 900, H / 880); Object.assign(e, { izq: -W * ancla / k, der: W * (1 - ancla) / k, arr: -H / 2 / k, aba: H / 2 / k, ancho });
      const q = R.clamp(k * dpr * 1.15, .6, 1.7); if (!kp || Math.abs(q - kp) / kp > .2) { kp = q; escena.prepara?.(q); } sucio = true; pide();
    };
    const bucle = ahora => {
      requestAnimationFrame(bucle); const dt = Math.min(.05, (ahora - ant) / 1000 || 0); ant = ahora; if (!W || !visible || document.hidden) return;
      const d = (meta - e.s) * (quieto ? 1 : 1 - Math.exp(-dt * 6)); e.s0 = e.s; e.t0 = e.t; e.s += d; if (!quieto) e.t += dt; else if (Math.abs(d) < 1e-3 && !sucio) return; sucio = false;
      e.i = Math.min(n - 1, Math.floor(e.s + 1e-3)); e.f = Math.max(0, e.s - e.i); if (e.f < .002) e.f = 0;
      c.setTransform(k * dpr, 0, 0, k * dpr, W * ancla * dpr, H / 2 * dpr); escena.dibuja(c, e); if (Sonido.activo()) { e.k = Math.abs(e.s - Math.round(e.s)) < .16 ? Math.round(e.s) : -1; escena.suena?.(e, Sonido); }
    };
    if (quieto) e.t = 1.34;
    addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide);
    new ResizeObserver(mide).observe(lienzo); new IntersectionObserver(l => { visible = l[0].isIntersecting; if (!visible) Sonido.fondo('escena'); }).observe(lienzo);
    const clavos = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { x.target.classList.add('clavado'); clavos.unobserve(x.target); } }, { threshold: .25 });
    document.querySelectorAll('.cartel').forEach(x => clavos.observe(x));
    (document.fonts ? document.fonts.load('50px Anton', 'EL PANTANO').catch(() => { }) : Promise.resolve()).then(() => { mide(); situa(); e.s = meta; requestAnimationFrame(bucle); });
  };
  // ---------- poses: una rana pasa de una postura a otra, a saltos ----------
  const { lerp, clamp } = R, FIJOS = new Set(['d', 'joven', 'codoC', 'codoL', 'rodilla']);
  Cuento.BASE = { x: 0, y: 0, s: 1.4, d: 1, hx: 0, hy: -68, tor: 0, cab: 0, ccx: 0, ccy: 0, est: 0, panza: 1, boca: 0, lid: .2, ceno: 0, giro: 0, mira: [.5, 0], mc: [34, -84, 0], ml: [44, -92, 0], pc: [-14, 0, 0], pl: [14, -3, 0] };
  Cuento.mezcla = (a, b, f) => { if (f <= 0) return a; if (f >= 1) return b; const o = {}; for (const k in { ...a, ...b }) { const u = a[k], v = b[k]; o[k] = FIJOS.has(k) || u === undefined || v === undefined ? (f < .5 ? u : v) : typeof u === 'number' && typeof v === 'number' ? lerp(u, v, f) : Array.isArray(u) && Array.isArray(v) && typeof u[0] === 'number' ? u.map((n, i) => lerp(n, v[i], f)) : f < .5 ? u : v; } return o; };
  const va = (u, v, w) => u.map((n, i) => lerp(n, v[i], w));
  Cuento.bote = (p, f, n, alto) => { if (f <= 0 || f >= 1) return p; const u = f * n % 1, a = Math.sin(Math.PI * u), w = clamp(Math.min(f, 1 - f) * 9); return { ...p, y: p.y - a * alto * w, hy: lerp(p.hy, lerp(-44, -72, a), w), tor: lerp(p.tor, .1 + .34 * a, w), cab: lerp(p.cab, -.16 * a, w), pc: va(p.pc, [-18 - 34 * a, 14 * a, .8 * a], w), pl: va(p.pl, [12 - 30 * a, 12 * a - 2, .7 * a], w), mc: va(p.mc, [40 + 12 * a, -86 - 22 * a, -.3], w), ml: va(p.ml, [52 + 10 * a, -92 - 26 * a, -.3], w), lid: lerp(p.lid, .05, w), boca: Math.max(p.boca * (1 - w), .4 * a * w) }; };
  // como R.rana, pero deja girarla entera; con dimeBoca devuelve el morro en el mundo
  Cuento.rana = (c, p) => { c.save(); c.translate(p.x, p.y); if (p.giro) c.rotate(p.giro); const m = R.rana(c, { ...p, x: 0, y: 0 }); c.restore(); if (!m) return null; const C = Math.cos(p.giro || 0), S = Math.sin(p.giro || 0); return [p.x + m[0] * C - m[1] * S, p.y + m[0] * S + m[1] * C]; };
  Cuento.sombra = (c, x, y, w, a = .3) => { R.ovalo(c, x, y, w, w * .16); R.pinta(c, null, `rgba(20,12,6,${a})`); };
  Cuento.texto = (c, txt, x, y, tam, color, borde = R.T, gordo = tam * .2) => { c.font = `${tam}px Anton, Impact, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (borde) { c.lineWidth = gordo; c.strokeStyle = borde; c.strokeText(txt, x, y); } c.fillStyle = color; c.fillText(txt, x, y); };
  // dibuja solo la parte f de una linea de puntos y devuelve la punta
  Cuento.parcial = (c, pts, f) => { const l = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let r = l.reduce((a, b) => a + b, 0) * clamp(f), q = pts[0]; c.beginPath(); c.moveTo(...q); for (let i = 0; i < l.length && r > 0; i++) { const u = Math.min(1, r / (l[i] || 1)); q = [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; c.lineTo(...q); r -= l[i]; } return q; };
  // pasa una curva suave por los puntos
  Cuento.suaviza = (p, m = 8) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], d = p[i + 1], e = p[i + 2] || d; for (let j = 0; j < m; j++) { const u = j / m; o.push([0, 1].map(k => .5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u * u * u))); } } o.push(p[p.length - 1]); return o; };
  // cambia de mundo: una soga barre la escena con el pequeño colgado
  Cuento.cortina = (c, e, nuevo) => {
    const x = lerp(e.der + 90, e.izq - 120, e.f), on = y => x + Math.sin(y * .008 + e.t * 2.4) * 10, b = Math.sin(e.t * 5) * .12, p = [];
    c.save(); c.beginPath(); c.moveTo(e.der + 9, e.arr - 9); for (let y = e.arr - 9; y <= e.aba + 40; y += 40) c.lineTo(on(y), y); c.lineTo(e.der + 9, e.aba + 40); c.closePath(); c.clip(); nuevo(); c.restore();
    for (let y = e.arr - 30; y <= e.aba + 60; y += 90) p.push([on(y), y]); R.soga(c, p, 17);
    c.save(); c.translate(on(-60), -60); c.rotate(b); R.rana(c, { x: 8, y: 150, s: .82, d: -1, joven: 1.9, piel: R.piel.joven, ropa: { gorro: 'casco', color: R.cascos.oro }, mc: [14, -178, 0], ml: [10, -200, 0], hy: -70, pc: [-10, 4 + b * 30, .5], pl: [16, 0 - b * 30, .4], boca: .8, lid: .02, mira: [.7, .1], codoC: -1, codoL: -1 }); c.restore();
  };
  // la comba: g es el giro; se pinta en dos mitades, detras y delante de la rana
  Cuento.comba = (c, g, p, cerca, suelo) => {
    const s = p.s, m = cerca ? p.mc : p.ml, hx = p.x + (m[0] + 24 * Math.cos(m[2])) * s, hy = p.y + (m[1] + 24 * Math.sin(m[2])) * s, ax = p.x + (30 + Math.cos(g - .12) * 138) * s, ay = Math.min(suelo + 9, p.y + (-72 + Math.sin(g - .12) * 138) * s), nx = -(ay - hy), ny = ax - hx, l = Math.hypot(nx, ny) || 1, q = (cerca ? 24 : -24) * s;
    if (!cerca) for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(p.x + 30 * s, p.y - 72 * s, 136 * s, g - .3 - i * .22, g - .08 - i * .22); c.lineWidth = 11 * s; c.lineCap = 'butt'; c.strokeStyle = `rgba(255,243,214,${.26 - i * .042})`; c.stroke(); }
    c.beginPath(); c.moveTo(hx, hy); c.bezierCurveTo(lerp(hx, ax, .35) + nx / l * q, lerp(hy, ay, .35) + ny / l * q, lerp(hx, ax, .85) + nx / l * q, lerp(hy, ay, .85) + ny / l * q, ax, ay); R.linea(c, null, 10); R.linea(c, null, 5, '#f6d592');
  };
  Cuento.saltaComba = (g, base, suelo) => { const a = Math.max(0, Math.sin(g)) ** .8; return { ...base, y: suelo - a * 28 * base.s, hy: lerp(-58, -70, a), lid: .08, boca: .3 + a * .2, tor: .02, cosaC: 'mango', cosaL: 'mango', mc: [26 + Math.cos(g) * 6, -70 + Math.sin(g) * 6, .25 + Math.sin(g) * .3], ml: [34 + Math.cos(g) * 6, -78 + Math.sin(g) * 6, .25 + Math.sin(g) * .3], pc: [-14, a * 5, a * .5], pl: [12, -3 + a * 5, a * .5], mira: [.6, -.05] }; };
  // borra poco a poco lo de abajo: asi nada acaba en un corte recto dentro del agua
  Cuento.hunde = (c, y0, y1, x, w) => { c.globalCompositeOperation = 'destination-out'; const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(x, y0, w, y1 - y0 + 999); c.globalCompositeOperation = 'source-over'; };
  // muelle de tablas: una pieza de 900 que se repite
  Cuento.muelle = (q, S) => Obra.capa(0, S - 6, 900, 330, q, c => { const z = R.azar(12), cl = ['#9b6a37', '#8a5b2d', '#a97641', '#7f5227']; for (const x of [112, 337, 562, 787]) Obra.pilote(c, x, S + 10, S + 330, 24); for (let i = 0; i < 10; i++) { Obra.tabla(c, i * 90, S + (z() - .5) * 2, 88, 23, cl[i % 4], z); R.ovalo(c, i * 90 + 10, S + 11, 2.600); R.pinta(c, null, '#3a2412'); } Cuento.hunde(c, S + 150, S + 322, 0, 900); });
  Cuento.tiende = (c, m, a, b) => { c.save(); c.beginPath(); c.rect(a, m.y - 9, b - a, m.h + 9); c.clip(); for (let x = Math.floor(a / 900) * 900; x < b; x += 900) c.drawImage(m.l, x, m.y, 900.500, m.h); c.restore(); };
  // arboles lejanos: una pieza que casa consigo misma
  Cuento.arboleda = (q, base, col, n, a, b, semilla) => Obra.capa(0, base - b * 1.35, 1500, b * 1.35 + 14, q, c => { const z = R.azar(semilla); for (let i = 0; i < n; i++) { const x = (i + z() * .7) / n * 1500, h = lerp(a, b, z()); for (const d of [-1500, 0, 1500]) Obra.lejano(c, R.azar(semilla * 7 + i), x + d, h, col, base); } });
  Cuento.repite = (c, e, m, dx) => { const w = m.w; for (let x = Math.floor((e.izq + dx) / w) * w - dx; x < e.der; x += w) c.drawImage(m.l, x, m.y, w + .5, m.h); };

  // ---------- oido: cuanto suena lo del cartel k, y los saltos entre cartel y cartel ----------
  Cuento.oye = (e, k) => clamp(1.12 - Math.abs(e.s - k) * 2.6);
  // toca(nombre, periodo, instante, volumen, opciones) solo cuando ese instante del bucle acaba de pasar
  Cuento.compas = (e, S, g) => (n, per, ins, k = 1, o) => { if (g > .02 && S.vez(e, per, ins)) S.toca(n, { ...o, g: g * k }); };
  Cuento.brincos = (e, S, i, n) => { const a = (e.s0 - i) * n, b = (e.s - i) * n; if (a > 0 && b > 0 && b < n && Math.floor(a) !== Math.floor(b)) { S.toca('pisa', { g: .8 }); S.toca('salto', { g: .55, f: S.rnd(.9, 1.15) }); } };
  Cuento.barre = (e, S, i) => { if ((e.s0 - i - .3) * (e.s - i - .3) < 0) S.toca('cuerda', { g: 1.3 }); };
  // rellena de borde a borde
  Cuento.lleno = (c, e, y0, y1, color) => { c.fillStyle = color; c.fillRect(e.izq - 4, y0, e.der - e.izq + 8, y1 - y0); };
  Cuento.degradado = (c, y0, y1, ...pasos) => { const g = c.createLinearGradient(0, y0, 0, y1); pasos.forEach((p, i) => g.addColorStop(i / (pasos.length - 1), p)); return g; };
}

'use strict';
/* El sonido del pantano. Se fabrica todo aquí, con osciladores y ruido: no hay archivos que descargar.
   Empieza apagado; el botón de la barra lo enciende y se recuerda de una página a otra.
   Las escenas avisan de lo que pasa y aquí se decide cómo suena:
   Sonido.toca('golpe', { g: volumen, x: izquierda-derecha }) · Sonido.fondo('quien', { grillos: .5 }) · Sonido.melodia('lira') */
const Sonido = {};
{
  const CLAVE = 'pantano-sonido', TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, lim = (v, a, b) => v < a ? a : v > b ? b : v, rnd = Sonido.rnd = (a, b) => a + Math.random() * (b - a);
  let ctx = null, maestro, sala, blanco, capas, tema = null, encendido = false; const pedidos = {};
  Sonido.activo = () => encendido && !!ctx && ctx.state === 'running';

  // ---------- la mesa de mezclas ----------
  const monta = (c = new (window.AudioContext || window.webkitAudioContext)()) => {
    ctx = c; const sr = ctx.sampleRate, bufer = (seg, canales, f) => { const n = seg * sr | 0, b = ctx.createBuffer(canales, n, sr); for (let i = 0; i < canales; i++) f(b.getChannelData(i), n, i); return b; };
    maestro = ctx.createGain(); maestro.gain.value = 0; const tope = ctx.createDynamicsCompressor(); tope.threshold.value = -9; tope.knee.value = 9; tope.ratio.value = 9; tope.attack.value = .002; tope.release.value = .16; // y un techo blando, para que nunca chasquee
    const techo = ctx.createWaveShaper(), curva = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; curva[i] = x * (1.35 - .35 * x * x) * .94; } techo.curve = curva; maestro.connect(tope).connect(techo).connect(ctx.destination);
    const eco = ctx.createConvolver(); eco.buffer = bufer(.55, 2, (d, n) => { let v = 0; for (let i = 0; i < n; i++) { v += .22 * (Math.random() * 2 - 1 - v); d[i] = v * (1 - i / n) ** 3.2; } }); sala = ctx.createGain(); sala.gain.value = .5; sala.connect(eco).connect(maestro);
    blanco = bufer(2, 1, (d, n) => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; });
    capas = {};
  };

  // los fondos se fabrican la primera vez que una escena los pide
  const CAPAS = { viento: [() => bucle(5, soplido(430, 1.5, .4)), 'highpass', 200, .3], mar: [() => bucle(8, (n, sr) => oleaje(n, sr, 1)), 'bandpass', 760, .6], hondo: [() => bucle(5, soplido(480, .7, .1)), 'lowpass', 700, .6], grillos: [() => grillos(), 'highpass', 1500, .3], gente: [() => bucle(6, (n, sr) => oleaje(n, sr, 0)), 'bandpass', 950, .8], disco: [() => bucle(4, surcos), 'highpass', 700, .3] };
  const capa = k => { if (capas[k]) return capas[k]; const [hace, tipo, f, q] = CAPAS[k], n = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), e = ctx.createGain(); n.buffer = hace(); n.loop = true; fl.type = tipo; fl.frequency.value = f; fl.Q.value = q; e.gain.value = 0; n.connect(fl).connect(e).connect(maestro); n.start(); return capas[k] = { e, k: BASE[k], v: 0 }; };

  // ---------- muestras hechas a mano ----------
  const siseo = () => Math.random() * 3.464 - 1.732, gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(TAU * Math.random()), polo = (x, f) => { const a = 1 - Math.exp(-TAU * f / ctx.sampleRate); let v = 0; return x.map(q => v += a * (q - v)); };
  const enBufer = (x, pico = 1) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const b = ctx.createBuffer(1, x.length, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < x.length; i++) d[i] = x[i] / (m || 1) * pico; return b; };
  // un bucle que casa consigo mismo: el final se funde con el principio
  const bucle = (seg, f) => { const sr = ctx.sampleRate, n = seg * sr | 0, m = sr * .4 | 0, x = f(n + m, sr), y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = i < m ? x[i] * (i / m) + x[n + i] * (1 - i / m) : x[i]; return enBufer(y, .8); };
  const soplido = (f0, q, v) => (n, sr) => { const x = new Float32Array(n); let lo = 0, ba = 0, o = 0, k = 0; for (let i = 0; i < n; i++) { if (!(i & 63)) { o = 1 + v * (Math.sin(TAU * .4 * i / sr) * .6 + Math.sin(TAU * 1.4 * i / sr + 1) * .4); k = 2 * Math.sin(Math.PI * f0 * o / sr); } lo += k * ba; ba += k * (siseo() - lo - ba / q); x[i] = (ba + lo * .06) * o; } return x; };
  const oleaje = (n, sr, olas) => { const x = new Float32Array(n); let g = 1; for (let i = 0; i < n; i++) { if (olas && !(i & 63)) g = .16 + .84 * Math.sin(Math.PI * (i / sr / 4 % 1)) ** 3; x[i] = siseo() * g; } return x; };
  const surcos = (n, sr) => { const x = new Float32Array(n), m = .003 * sr | 0; for (let i = 0; i < n; i++) x[i] = siseo() * .03; for (let j = 0; j < n / sr * 110; j++) { const i0 = Math.random() * (n - m) | 0, g = .08 + Math.random() ** 4 * .6; for (let i = 0; i < m; i++) x[i0 + i] += gauss() * Math.exp(-i / m * 4) * g; } const b = polo(x, 900); return polo(x, 4500).map((v, i) => v - b[i] * .8); };
  const grillos = () => { const sr = ctx.sampleRate, n = 4 * sr, b = ctx.createBuffer(2, n, sr), I = b.getChannelData(0), D = b.getChannelData(1), m = .0136 * sr | 0; for (const [f, veces, pan, g] of [[4390, 10, .28, 1], [4720, 8, .8, .5]]) { const cri = new Float32Array(m).map((_, i) => Math.sin(TAU * f * (1 - .014 * i / m) * i / sr) * Math.sin(Math.PI * i / m) ** 1.9 * g); for (let v = 0; v < veces; v++) for (let p = 0; p < 7; p++) { const i0 = ((v + .04 * pan) / veces * 4 + p * .0272) * sr | 0; for (let i = 0; i < m && i0 + i < n; i++) { const y = cri[i] * (.6 + .06 * p); I[i0 + i] += y * (1 - pan); D[i0 + i] += y * pan; } } } return b; };
  // tren de golpecitos que resuenan: así croa una rana. Los números salen de probar hasta que un reconocedor de sonidos dijo «rana»
  const tren = (x, p, T0 = 0, k = 1) => {
    const sr = ctx.sampleRate, m = p.tau * 7 * sr | 0, cae = Math.exp(-1 / sr / p.tau), sube = 1 / (.0006 * sr); let t0 = 0;
    while (t0 < p.dur) {
      const u = t0 / p.dur, g = 1 + p.gliss * (u - .5), a = Math.min(1, u / p.sube + .15) * Math.min(1, (1 - u) / p.baja) * k * (1 + .15 * gauss()), i0 = (T0 + t0) * sr | 0, w1 = TAU * p.f1 * g / sr, w2 = TAU * p.f2 * g / sr, w3 = w1 / 2, fin = Math.min(m, x.length - i0);
      // cada seno sale de los dos anteriores: asi no hay que calcular senos muestra a muestra
      const c1 = 2 * Math.cos(w1), c2 = 2 * Math.cos(w2), c3 = 2 * Math.cos(w3); let a1 = -Math.sin(w1), b1 = 0, a2 = Math.sin(1 - w2), b2 = Math.sin(1), a3 = -Math.sin(w3), b3 = 0, e = 1, q;
      for (let i = 0; i < fin; i++) { x[i0 + i] += a * e * (b1 + p.k2 * b2 + p.k3 * b3 + (p.r ? p.r * siseo() * e : 0)) * (i * sube < 1 ? i * sube : 1); q = c1 * b1 - a1; a1 = b1; b1 = q; q = c2 * b2 - a2; a2 = b2; b2 = q; q = c3 * b3 - a3; a3 = b3; b3 = q; e *= cae; }
      t0 += 1 / (p.pulso * (1 + p.acel * (u - .5))) * (1 + .04 * gauss());
    }
    return x;
  };
  // golpe seco: tres modos que se apagan y un chasquido de ruido
  const seco = (p, seg = .5) => {
    const sr = ctx.sampleRate, hasta = v => Math.min(seg, 8 * v) * sr | 0, n = hasta(Math.max(p.nt, ...p.m.map(q => q[2]))), x = new Float32Array(n), nr = hasta(p.nt), z = polo(new Float32Array(Math.max(nr, .06 * sr | 0)).map(siseo), p.nl), b = polo(z, p.nh); let m = 0;
    for (let i = 0; i < z.length; i++) m = Math.max(m, Math.abs(z[i] - b[i])); for (let i = 0; i < nr; i++) x[i] = p.na * (z[i] - b[i]) / m * Math.exp(-i / sr / p.nt);
    p.m.forEach(([f, a, q], j) => {
      const w = TAU * f / sr, r = Math.exp(-1 / sr / q), c = 2 * r * Math.cos(w), h = hasta(q); let y0 = 0, y1 = a * r * Math.sin(w), y2;
      if (j || !p.drop) for (let i = 0; i < h; i++) { x[i] += y0; y2 = c * y1 - r * r * y0; y0 = y1; y1 = y2; }
      else for (let i = 0; i < h; i++) { const t = i / sr; x[i] += a * Math.exp(-t / q) * Math.sin(TAU * f * (t + p.drop * .03 * (1 - Math.exp(-t / .03)))); }
    });
    for (let i = 0, h = .0007 * sr; i < h && i < n; i++) x[i] *= i / h; return x;
  };
  const banco = {}, saca = (n, f, vars = 3) => { const l = banco[n] ||= []; if (l.length < vars) { l.push(enBufer(f())); return l[l.length - 1]; } return l[Math.random() * l.length | 0]; };
  const pon = (c, b, t = 0, g = 1, vel = 1) => { const n = ctx.createBufferSource(), e = ctx.createGain(); n.buffer = b; n.playbackRate.value = vel; e.gain.value = g; n.connect(e).connect(c); n.start(ctx.currentTime + t); };
  const canal = ({ g = 1, x = 0, eco = .1, vieja = 0 } = {}) => {
    const e = ctx.createGain(); e.gain.value = g; let z = e;
    if (vieja) { const a = ctx.createBiquadFilter(), b = ctx.createBiquadFilter(); a.type = 'highpass'; a.frequency.value = 480; b.type = 'lowpass'; b.frequency.value = 2700; z = z.connect(a).connect(b); }
    if (x && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = lim(x, -.8, .8); z = z.connect(p); }
    z.connect(maestro); if (eco) { const r = ctx.createGain(); r.gain.value = eco; z.connect(r).connect(sala); } return e;
  };
  // cuanto hay que subir o bajar cada sonido para que todos pesen parecido en el altavoz de un movil
  const NIVEL = { golpe: 1.58, palma: 1.35, roce: 0.67, zas: 0.352, saco: 1.44, sacazo: 1.37, campana: 0.354, martillo: 0.905, pisa: 4.69, salto: 2.11, muelle: 0.354, clavado: 0.448, lengua: 0.607, mastica: 1.99, pop: 3.33, gota: 2.17, burbuja: 1.09, chapuzon: 1.24, croar: 0.634, uf: 0.508, oh: 0.516, mm: 0.352, cuchi: 0.435, grito: 0.933, aire: 0.363, eructo: 0.604, pierde: 0.383, tic: 2.21, ding: 0.596, dos: 0.351, alerta: 1.64, latido: 0.557, comba: 1.87, carga: 0.408, enredo: 0.459, paz: 0.372, bien: 0.363, crotoreo: 0.555, aletazo: 1.12, luz: 0.68, mazo: 1.54, lapiz: 1.02, reloj: 1.28, ronquido: 0.25, llama: 0.362, brindis: 0.405, tecla: 13.7, cuerda: 0.456, _rana: 0.251, _lira: 0.279, _aulos: 0.501, _cuerno: 0.506, _clave: 0.543, _pianola: 0.269, _metal: 0.568, _kalimba: 0.264 }, BASE = { viento: 0.0272, mar: 0.221, hondo: 0.0395, grillos: 0.0759, gente: 0.106, disco: 0.284 };
  const sobre = (T, d, g, a) => { const e = ctx.createGain(); e.gain.setValueAtTime(.0001, T); e.gain.linearRampToValueAtTime(g, T + a); e.gain.exponentialRampToValueAtTime(.0001, T + Math.max(d, a + .005)); return e; };
  const tono = (c, tipo, f0, f1, t, d, g, a = .004) => { const T = ctx.currentTime + t, o = ctx.createOscillator(), e = sobre(T, d, g, a); o.type = tipo; o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(f1, T + d); o.connect(e).connect(c); o.start(T); o.stop(T + d + .03); };
  const ruido = (c, tipo, f0, f1, q, t, d, g, a = .002) => { const T = ctx.currentTime + t, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), e = sobre(T, d, g, a); s.buffer = blanco; s.loop = true; fl.type = tipo; fl.Q.value = q; fl.frequency.setValueAtTime(f0, T); fl.frequency.exponentialRampToValueAtTime(f1, T + d); s.connect(fl).connect(e).connect(c); s.start(T, Math.random() * 1.8); s.stop(T + d + .03); };

  // ---------- voces: 0 cría, .5 mediana, 1 vieja ----------
  const VOZ = [{ f1: 1800, f2: 2163, k2: 0, k3: .13, tau: .0068, pulso: 70, dur: .315, sube: .61, baja: .41, gliss: .175, acel: .016, r: 0, doble: 1, alza: 1.17, largo: .85, hueco: .047, pausa: .12 }, { f1: 933, f2: 2196, k2: 1.1, k3: .13, tau: .0046, pulso: 66.6, dur: .237, sube: .54, baja: .43, gliss: .195, acel: .04, r: .28, pausa: .23 }, { f1: 618, f2: 1797, k2: .6, k3: .12, tau: .012, pulso: 47.6, dur: .323, sube: .48, baja: .37, gliss: .253, acel: .43, r: .21, doble: 1, alza: 1.35, largo: .6, hueco: .036, pausa: .22 }];
  const voz = (v, mas = {}) => { const i = v < .34 ? 0 : v < .7 ? 1 : 2, u = i ? i > 1 ? (v - .7) / .3 : (v - .34) / .36 : v / .34, k = lerp(1.14, .86, u), p = VOZ[i]; return { ...p, f1: p.f1 * k, f2: p.f2 * k, pulso: p.pulso * lerp(1.08, .94, u), ...mas }; };
  const dura = p => p.dur + (p.doble ? p.dur * p.largo + p.hueco : 0), croa = p => { const x = new Float32Array((dura(p) + p.tau * 7) * ctx.sampleRate | 0); tren(x, p, 0, p.doble ? .8 : 1); if (p.doble) tren(x, { ...p, f1: p.f1 * p.alza, f2: p.f2 * p.alza, dur: p.dur * p.largo }, p.dur + p.hueco); return x; };
  const frase = (c, n, v, mas, t = 0, g = 1) => pon(c, saca(n + Math.round(v * 8), () => croa(voz(v, { doble: 0, ...mas })), 2), t, g);

  // ---------- instrumentos ----------
  const hz = n => 220 * 2 ** (n / 12);
  const NOTAS = {
    rana: (c, f, t, d, g) => pon(c, saca('nota' + Math.round(f) + (d > .3 ? 'l' : ''), () => croa({ f1: f * 3, f2: f * 9, k2: .37, k3: .49, tau: .0096, pulso: 86, dur: Math.min(.5, d * .9), sube: .4, baja: .5, gliss: 0, acel: 0, r: .05 }), 1), t, g),
    lira(c, f, t, d, g) { tono(c, 'triangle', f, f, t, 1.3, g * .5, .002); tono(c, 'sine', f * 2, f * 2, t, .7, g * .22, .002); tono(c, 'sine', f * 3.01, f * 3, t, .35, g * .14, .002); ruido(c, 'bandpass', 2600, 1800, 1, t, .012, g * .3); },
    aulos(c, f, t, d, g) { for (const [k, v] of [[1, .22], [1.004, .16], [2, .07]]) tono(c, 'sawtooth', f * k * .985, f * k, t, d * 1.15, g * v, .05); ruido(c, 'bandpass', 2400, 2200, 1.5, t, d, g * .035, .05); },
    cuerno(c, f, t, d, g) { for (const k of [.5, .503, 1]) tono(c, 'sawtooth', f * k * .97, f * k, t, d * 1.35, g * (k < 1 ? .26 : .1), .09); },
    clave(c, f, t, d, g) { tono(c, 'sawtooth', f, f, t, .75, g * .26, .001); tono(c, 'square', f * 2, f * 2, t, .45, g * .1, .001); tono(c, 'sawtooth', f * 4, f * 4, t, .2, g * .06, .001); ruido(c, 'highpass', 4000, 3500, 1, t, .008, g * .25); },
    pianola(c, f, t, d, g) { for (const [k, v, l] of [[.997, .34, 1], [1.004, .3, .9], [2.003, .16, .6], [3.01, .08, .4], [4.02, .04, .25]]) tono(c, 'triangle', f * k, f * k, t, l, g * v, .002); ruido(c, 'bandpass', 1200, 700, 1, t, .02, g * .2); },
    metal(c, f, t, d, g) { for (const k of [1, 1.006, .994, 2]) tono(c, 'sawtooth', f * k, f * k, t, d * .85, g * (k > 1.5 ? .06 : .14), .012); ruido(c, 'highpass', 5200, 4200, .6, t, .05, g * .22); },
    kalimba(c, f, t, d, g) { tono(c, 'sine', f * 2, f * 2, t, .9, g * .5, .003); tono(c, 'sine', f * 5.8, f * 5.7, t, .1, g * .16, .001); tono(c, 'triangle', f * 4, f * 4, t, .28, g * .07, .002); },
  };
  // la misma tonada en cada época: cambia el instrumento, como cambia el dibujo
  const TONADA = [[0, 1], [3, 1], [5, 1], [7, 2], [5, 1], [10, 1], [7, 1], [5, 1], [3, 1], [0, 3]];
  Sonido.melodia = (inst, o = {}) => {
    if (!Sonido.activo()) return; const T = ctx.currentTime; if (tema) { tema.gain.cancelScheduledValues(T); tema.gain.setTargetAtTime(.0001, T, .07); }
    const c = tema = canal({ eco: .3, ...o, g: (o.g ?? 1) * (NIVEL['_' + inst] ?? 1) }), paso = inst === 'cuerno' ? .27 : .2; let t = .12; for (const [n, d] of TONADA) { NOTAS[inst](c, hz(n + (o.alto || 0)), t, d * paso, 1); t += d * paso; }
    if (inst === 'aulos') for (const k of [-12, -5]) tono(c, 'sawtooth', hz(k), hz(k), .1, t + .3, .07, .2); if (inst === 'metal') for (let i = 0; i < 6; i++) { tono(c, 'sine', 120, 50, .12 + i * .4, .14, .7); if (i % 2) ruido(c, 'bandpass', 1900, 1500, .6, .12 + i * .4, .12, .3); }
  };

  // ---------- lo que suena ----------
  const ARM = [1, 2, 3, 4, 5, 6, 7, 8].map(h => h ** -.44);
  const S = {
    golpe(c, { f = 1 }) { pon(c, saca('golpe', () => seco({ m: [[442, 1, .0285], [1460, .43, .0068], [1046, .115, .0041]], drop: 2.47, nl: 2600, nh: 1500, nt: .0367, na: 1.56 }, .4)), 0, 1, f * rnd(.93, 1.07)); },
    palma(c, { f = 1 }) { pon(c, saca('palma', () => seco({ m: [[149, .6, .038], [2600, .375, .0076], [4028, .48, .0095]], drop: 2.5, nl: 1275, nh: 1043, nt: .0333, na: 1.59 }, .4)), 0, 1, f * rnd(.94, 1.06)); },
    roce(c) { pon(c, saca('roce', () => seco({ m: [[240, .5, .03], [520, .2, .014]], drop: 1, nl: 900, nh: 160, nt: .04, na: .8 }, .25)), 0, 1, rnd(.95, 1.05)); },
    zas(c) { ruido(c, 'bandpass', 1060, 2890, 2.8, 0, .36, .9, .24); },
    saco(c) { pon(c, saca('saco', () => seco({ m: [[260, .87, .0414], [396, .25, .0431], [2070, .6, .0185]], drop: 2.42, nl: 1505, nh: 1150, nt: .05, na: 1.84 }, .5)), 0, 1, rnd(.95, 1.05)); ruido(c, 'bandpass', 3900, 3300, 7, .06, .16, .05, .03); },
    sacazo(c) { S.saco(c); pon(c, saca('sacazo', () => seco({ m: [[128, 1, .13], [262, .8, .07], [610, .4, .03]], drop: 1.6, nl: 1300, nh: 120, nt: .1, na: 1.2 }, .8)), 0, 1); for (let i = 0; i < 4; i++) ruido(c, 'bandpass', 4200, 3600, 8, .12 + i * .07, .05, .1); },
    campana(c, { n = 1 }) { const b = saca('campana', () => seco({ m: [[1400, .45, .387], [2967, .77, .35], [4494, .43, .054], [700, .2, .5]], nl: 6000, nh: 1144, nt: .004, na: .3 }, 2.4), 1); for (let i = 0; i < n; i++) pon(c, b, i * .288, 1, .86); },
    martillo(c, { f = 1 }) { pon(c, saca('martillo', () => seco({ m: [[611, .48, .0215], [1168, .365, .0383], [2889, .28, .0338]], drop: 2.5, nl: 929, nh: 694, nt: .038, na: 1.06 }, .4)), 0, 1, f * rnd(.97, 1.03)); },
    pisa(c) { tono(c, 'triangle', 200, 90, 0, .06, .6, .001); ruido(c, 'lowpass', 900, 220, .5, 0, .045, .5); },
    salto(c, { f = 1 }) { tono(c, 'triangle', 165 * f, 560 * f, 0, .19, .4, .015); tono(c, 'sine', 330 * f, 1100 * f, .01, .16, .1, .02); },
    muelle(c, { f = 1 }) { pon(c, saca('muelle', () => { const sr = ctx.sampleRate, n = sr * 1.3 | 0, x = new Float32Array(n); let ph = 0, lo = 0, ba = 0; for (let i = 0; i < n; i++) { const t = i / sr, o = Math.sin(TAU * 10.4 * (1 + .19 * t) * t); ph += 318 * (1 + .6 * t) * (1 + .18 * Math.exp(-t / .72) * o) / sr; const c2 = 2 * Math.cos(TAU * ph), k = 2 * Math.sin(Math.PI * 1674 * (1 + .31 * o) / sr); let y = 0, u = 0, w = Math.sin(TAU * ph); for (let h = 0; h < 8; h++) { y += w * ARM[h]; const z = c2 * w - u; u = w; w = z; } lo += k * ba; ba += k * (y - lo - ba / 8.3); x[i] = ba * Math.exp(-t / .243) * Math.min(1, t / .003); } return x; }, 1), 0, 1, f); },
    clavado(c) { S.mazo(c); S.muelle(c, { f: .8 }); },
    lengua(c) { tono(c, 'sine', 240, 1700, 0, .1, .5, .01); tono(c, 'sine', 1150, 260, .15, .07, .7, .003); ruido(c, 'bandpass', 1800, 700, 1.2, .15, .04, .3); },
    mastica(c) { for (const t of [0, .13, .27]) ruido(c, 'bandpass', rnd(1500, 2600), 900, 1, t, .05, .5); },
    pop(c, { f = 1 }) { tono(c, 'sine', 380 * f, 1250 * f, 0, .055, .7, .002); },
    gota(c, { f = rnd(.8, 1.5) }) { tono(c, 'sine', 560 * f, 1450 * f, 0, .075, .5, .003); },
    burbuja(c) { const f = rnd(230, 560); tono(c, 'sine', f, f * 1.9, 0, .1, .5, .015); if (Math.random() > .5) tono(c, 'sine', f * 1.3, f * 2.4, .09, .07, .35, .01); },
    chapuzon(c) { ruido(c, 'bandpass', 1500, 330, .5, 0, .6, 1, .008); ruido(c, 'highpass', 3200, 2400, .5, .03, .35, .25, .02); tono(c, 'sine', 170, 62, 0, .2, .7); for (let i = 0; i < 7; i++) { const f = rnd(420, 900); tono(c, 'sine', f, f * 2.3, .14 + i * .075 + rnd(0, .05), .06, .28, .004); } },
    croar(c, { v = .5, n = 1 }) { const q = Math.round(v * 8) / 8, p = voz(q), b = saca('croar' + q, () => croa(p), 2); for (let i = 0; i < n; i++) pon(c, b, i * (dura(p) + p.pausa)); },
    uf(c, { v = .5 }) { frase(c, 'uf', v, { dur: .16, gliss: -.7, sube: .1 }); },
    oh(c, { v = .8 }) { frase(c, 'oh', v, { dur: .42, gliss: .9, sube: .3 }); },
    mm(c, { v = .9 }) { frase(c, 'mm', v, { dur: .2, gliss: .1 }); frase(c, 'mmm', v, { dur: .3, gliss: -.4 }, .32); },
    cuchi(c, { v = .1 }) { const q = Math.round(v * 6) / 6, f = lerp(1250, 640, q); pon(c, saca('cuchi' + q, () => croa({ f1: f, f2: f * 2.9, k2: .97, k3: .42, tau: .0071, pulso: lerp(78, 46, q), dur: .063, sube: .65, baja: .12, gliss: .33, acel: .25, r: .3, doble: Math.random() > .35, alza: rnd(.85, 1.3), largo: 1.5, hueco: .023 }), 4), 0, 1, rnd(.9, 1.14)); },
    grito(c) { pon(c, saca('grito', () => { const p = { f1: 840, f2: 2192, k2: 1.2, k3: .48, tau: .0079, pulso: 62, dur: 1.35, sube: .16, baja: .16, gliss: .16, acel: .45, r: .4 }, x = croa(p); return tren(x, { ...p, f1: 1320, f2: 3000 }, .006, .25); }, 1)); },
    aire(c) { ruido(c, 'bandpass', 1300, 2700, 1.1, 0, .6, .5, .45); },
    eructo(c) { pon(c, saca('eructo', () => croa({ f1: 541, f2: 1527, k2: 1.15, k3: .16, tau: .0073, pulso: 52, dur: .8, sube: .56, baja: .17, gliss: -.1, acel: .47, r: .39 }), 1)); },
    pierde(c) { [[7, 0, .28], [6, .3, .28], [5, .6, .28]].forEach(([n, t, d]) => NOTAS.rana(c, hz(n), t, d, 1)); pon(c, saca('pierde', () => croa({ f1: hz(3) * 3, f2: hz(3) * 9, k2: .37, k3: .49, tau: .0096, pulso: 62, dur: 1.1, sube: .12, baja: .5, gliss: -.28, acel: -1.1, r: .12 }), 1), .9, 1); },
    tic(c, { f = 1 }) { pon(c, saca('tic', () => seco({ m: [[2230, .43, .0106], [4157, .1, .01], [1548, .18, .009]], drop: 1.6, nl: 2600, nh: 1416, nt: .0016, na: 1.2 }, .08)), 0, 1, f * rnd(.95, 1.05)); },
    ding(c, { n = 12 }) { NOTAS.kalimba(c, hz(n), 0, 1, 1); },
    dos(c, { a = 7, b = 12 }) { NOTAS.kalimba(c, hz(a), 0, 1, .9); NOTAS.kalimba(c, hz(b), .13, 1, 1); },
    alerta(c) { for (const [n, t] of [[6, 0], [12, .11], [6, .22], [12, .33]]) { tono(c, 'sawtooth', hz(n), hz(n), t, .12, .16, .004); tono(c, 'sawtooth', hz(n) * 1.01, hz(n) * 1.01, t, .12, .12, .004); } },
    latido(c) { const b = saca('latido', () => polo(seco({ m: [[122, 1, .045], [246, .7, .03], [390, .25, .018]], drop: 1.3, nl: 480, nh: 60, nt: .035, na: .7 }, .3), 900), 1); pon(c, b); pon(c, b, .19, .7, 1.12); },
    comba(c) { ruido(c, 'bandpass', 3400, 1700, .9, 0, .035, .8); tono(c, 'triangle', 240, 120, 0, .04, .3, .001); ruido(c, 'bandpass', 520, 1700, 1.8, .2, .26, .3, .15); },
    carga(c) { for (const [ti, f, g] of [['triangle', 98, .4], ['sawtooth', 196, .07], ['sine', 392, .14]]) tono(c, ti, f, f * 4.2, 0, .7, g, .5); },
    enredo(c) { for (let i = 0; i < 11; i++) NOTAS.lira(c, hz(rnd(4, 26) | 0), i * .07, .2, .5); },
    paz(c) { [0, 7, 12, 16, 19].forEach((n, i) => NOTAS.kalimba(c, hz(n), i * .11, 1, .8)); },
    bien(c) { [0, 4, 7, 12].forEach((n, i) => { NOTAS.rana(c, hz(n), i * .15, i > 2 ? .5 : .17, 1); NOTAS.kalimba(c, hz(n + 12), i * .15, 1, .4); }); },
    crotoreo(c, { n = 13 }) { const b = saca('pico', () => seco({ m: [[1300, .84, .0054], [1533, .46, .006], [2727, .02, .005]], drop: .58, nl: 5858, nh: 1500, nt: .009, na: .47 }, .06), 4); let t = 0; for (let i = 0; i < n; i++) { pon(c, b, t, rnd(.65, 1), rnd(.92, 1.08)); t += lerp(.09, .046, i / n); } },
    aletazo(c) { for (let i = 0; i < 5; i++) ruido(c, 'lowpass', 1000, 190, .7, i * .115, .1, .8, .04); },
    luz(c, { n = 12 }) { ruido(c, 'bandpass', 3800, 3000, 2, 0, .009, .7); NOTAS.kalimba(c, hz(n), .02, 1, .45); },
    mazo(c) { const b = saca('mazo', () => seco({ m: [[520, .45, .03], [1390, .45, .034], [640, .48, .03]], drop: .5, nl: 4744, nh: 1086, nt: .05, na: .33 }, .4), 2); pon(c, b); pon(c, b, .13, .3); },
    lapiz(c) { for (let i = 0; i < 3; i++) ruido(c, 'bandpass', rnd(3300, 4300), rnd(2700, 3700), 2, i * .1, .08, .3, .03); },
    reloj(c, { f = 1 }) { S.tic(c, { f }); },
    ronquido(c) { pon(c, saca('ronquido', () => { const sr = ctx.sampleRate, n = sr * .95 | 0, x = new Float32Array(n), r = [[600, 4, 1], [1304, 7.8, 1.15], [3006, 7.8, .5]].map(([f, q, k]) => { const w = TAU * f / sr, a = Math.exp(-w / 2 / q); return { c: 2 * a * Math.cos(w), a, k, y1: 0, y2: 0 }; }); let ph = 0; for (let i = 0; i < n; i++) { const u = Math.min(1, i / sr / .92); ph += 17 * (1 + .6 * (u - .5)) / sr; const z = gauss() * (1 - .45 * (ph % 1) ** .3); for (const o of r) { const y = (1 - o.a) * z + o.c * o.y1 - o.a * o.a * o.y2; o.y2 = o.y1; o.y1 = y; x[i] += y * o.k; } x[i] *= Math.sin(Math.PI * u ** 1.13) ** .8; } return x; }, 2)); ruido(c, 'bandpass', 1500, 700, 1.4, 1.35, .9, .16, .3); },
    llama(c) { for (const t of [0, .5]) { tono(c, 'sine', 425, 425, t, .34, .4, .01); tono(c, 'sine', 850, 850, t, .34, .08, .01); } },
    brindis(c) { pon(c, saca('brindis', () => seco({ m: [[2270, .57, .0325], [3567, .6, .108], [6031, .61, .043]], nl: 6700, nh: 456, nt: .017, na: .5 }, .7), 2), 0, 1, rnd(.95, 1.08)); },
    tecla(c) { ruido(c, 'bandpass', 2600, 2200, 3, 0, .008, .6); },
    cuerda(c) { S.zas(c); S.pisa(c); },
  };
  Sonido.nombres = Object.keys(S); Sonido.instrumentos = Object.keys(NOTAS);
  Sonido.toca = (n, o = {}) => { if (Sonido.activo() && (o.g ?? 1) > .015) S[n](canal({ ...o, g: (o.g ?? 1) * (NIVEL[n] ?? 1) }), o); };
  // cada escena pide su fondo; si coinciden dos, manda el mas alto
  Sonido.fondo = (quien, metas = {}) => { pedidos[quien] = metas; if (!capas || !Sonido.activo()) return; for (const k in CAPAS) { const v = Math.max(0, ...Object.values(pedidos).map(p => p[k] || 0)); if (!capas[k] && v < .012) continue; const a = capa(k); if (Math.abs(v - a.v) > .012 || (!v && a.v)) { a.v = v; a.e.gain.setTargetAtTime(v * a.k, ctx.currentTime, .3); } } };
  // ¿ha pasado ahora el instante `ins` de un bucle de `per` segundos?
  Sonido.vez = (e, per, ins) => Math.floor((e.t - ins) / per) > Math.floor((e.t0 - ins) / per);
  Sonido.azar = (e, porSegundo) => Math.random() < (e.t - e.t0) * porSegundo;
  Sonido.lejos = (e, ritmo) => { if (Sonido.azar(e, ritmo)) Sonido.toca('croar', { v: rnd(0, 1), n: Math.random() > .6 ? 2 : 1, g: rnd(.05, .15), x: rnd(-.8, .8), eco: .5 }); };
  // para las pruebas: dibuja un sonido en una mesa aparte y devuelve las muestras
  Sonido.prueba = async (f, seg, fondo) => { const antes = [ctx, maestro, sala, blanco, capas, tema, encendido], o = new OfflineAudioContext(2, seg * 44100, 44100); monta(o); Object.defineProperty(o, 'state', { value: 'running' }); encendido = true; tema = null; maestro.gain.value = .85; if (fondo) for (const k in fondo) { const a = capa(k); a.v = fondo[k]; a.e.gain.value = fondo[k] * a.k; } f?.(o); const b = await o.startRendering(); [ctx, maestro, sala, blanco, capas, tema, encendido] = antes; return b; };

  // ---------- el botón ----------
  const boton = document.querySelector('.sonido'); if (boton) {
    const lee = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } }, guarda = v => { try { localStorage.setItem(CLAVE, v); } catch { } };
    // la invitación sale una sola vez por visita
    const vista = () => { try { const v = sessionStorage.getItem(CLAVE); sessionStorage.setItem(CLAVE, 'vista'); return v; } catch { return null; } };
    let pista = null; const quita = () => { pista?.remove(); pista = null; };
    const pinta = () => { boton.setAttribute('aria-pressed', encendido); boton.title = encendido ? 'Apagar el sonido' : 'Encender el sonido'; };
    const enciende = async saluda => { if (!ctx) monta(); try { await ctx.resume(); } catch { } if (ctx.state !== 'running') return; encendido = true; pinta(); quita(); const T = ctx.currentTime; maestro.gain.cancelScheduledValues(T); maestro.gain.setTargetAtTime(.85, T, .06); if (saluda) S.croar(canal({ g: .8, eco: .3 }), { v: .7, n: 2 }); document.dispatchEvent(new Event('sonido')); };
    const apaga = () => { encendido = false; pinta(); if (ctx) { maestro.gain.cancelScheduledValues(ctx.currentTime); maestro.gain.setTargetAtTime(0, ctx.currentTime, .05); setTimeout(() => { if (!encendido) ctx.suspend(); }, 350); } };
    boton.addEventListener('click', () => { quita(); if (encendido) { apaga(); guarda('no'); } else { guarda('si'); enciende(true); } });
    // venia encendido de otra pagina: el navegador puede pedir un toque antes de dejar sonar
    if (lee() === 'si') { const toque = e => { if (e.target.closest?.('.sonido')) return; if (!encendido && lee() === 'si') enciende(false); if (encendido) soltar(); }, soltar = () => ['pointerup', 'keydown'].forEach(n => removeEventListener(n, toque, true)); ['pointerup', 'keydown'].forEach(n => addEventListener(n, toque, true)); if (navigator.userActivation?.hasBeenActive !== false) enciende(false); }
    else if (!lee() && !vista()) { pista = document.createElement('span'); pista.className = 'pista'; pista.textContent = 'Enciende el sonido'; boton.after(pista); setTimeout(quita, 9000); }
    document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (encendido) ctx.resume(); });
    addEventListener('pagehide', () => ctx?.suspend());
    // al volver con «atrás» la página puede salir congelada de la memoria: se pone de acuerdo con lo último que se eligió
    addEventListener('pageshow', e => { if (!e.persisted) return; if (lee() !== 'si') { if (encendido) apaga(); } else if (encendido) ctx.resume(); else enciende(false); });
    pinta();
  }
}

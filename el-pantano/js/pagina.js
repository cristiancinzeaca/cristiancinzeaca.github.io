'use strict';
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // al bajar, la obra avanza y la camara va a lo que cuenta cada cartel
  const obra = Obra.viva = Obra.monta($('#obra'), { abierto: ABIERTO, quieto }), escena = $('.escena');
  const pasos = $$('.paso').map(p => ({ hoja: p.firstElementChild, cam: p.dataset.cam.split(' ').map(Number) }));
  let pedido = false;
  const situa = () => {
    pedido = false;
    const foco = innerWidth >= 900 ? innerHeight * .52 : (escena.getBoundingClientRect().bottom + innerHeight) / 2;
    const m = pasos.map(p => { const r = p.hoja.getBoundingClientRect(); return r.top + r.height / 2; });
    let i = 0; while (i < m.length - 2 && m[i + 1] <= foco) i++;
    const q = R.suave(R.tramo((foco - m[i]) / (m[i + 1] - m[i]), .12, .82)), a = pasos[i].cam, b = pasos[i + 1].cam;
    obra.mira((i + q) / (m.length - 1), { x: R.lerp(a[0], b[0], q), y: R.lerp(a[1], b[1], q), z: R.lerp(a[2], b[2], q) });
  };
  const pide = () => { if (!pedido) { pedido = true; requestAnimationFrame(situa); } };
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide); situa();

  // cada cartel se clava al llegar
  const clavos = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { e.target.classList.add('clavado'); clavos.unobserve(e.target); } }, { threshold: .25 });
  $$('.cartel').forEach(e => clavos.observe(e));

  // la ruleta
  const titulo = $('#titulo'), texto = $('#texto'), girar = $('#girar'), final = $('#final'), inicio = [titulo.textContent, texto.textContent];
  const ruleta = Ruleta.monta($('#rueda'), {
    quieto,
    cambia(e) {
      if (e === 'gira') { [titulo.textContent, texto.textContent] = inicio; final.classList.remove('visto'); girar.hidden = false; girar.disabled = true; girar.textContent = 'Girando…'; }
      if (e === 'pierdes') { titulo.textContent = 'Has perdido.'; texto.textContent = 'A ver qué había en las demás…'; }
      if (e === 'todas') { titulo.textContent = 'Todas pierden.'; texto.textContent = ''; girar.hidden = true; girar.disabled = false; girar.textContent = 'Girar la ruleta'; final.classList.add('visto'); if (innerWidth < 900) $('.pregunta').scrollIntoView({ block: 'start', behavior: quieto ? 'auto' : 'smooth' }); }
    },
  });
  for (const b of [girar, $('#otra'), $('#rueda')]) b.addEventListener('click', () => ruleta.gira());
}

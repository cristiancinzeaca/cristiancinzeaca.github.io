'use strict';
// El día que abra el club: cambia false por true. Los textos, los mensajes y la obra de todas las páginas se ajustan solos.
const ABIERTO = false;

if (ABIERTO) {
  for (const e of document.querySelectorAll('[data-abierto]')) e.tagName === 'META' ? e.content = e.dataset.abierto : e.textContent = e.dataset.abierto;
  for (const a of document.querySelectorAll('a[data-wa]')) a.href = 'https://wa.me/34632911478?text=' + encodeURIComponent(a.dataset.mensajeAbierto);
}

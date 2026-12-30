// Proyectos de la portada. Los textos salen de las tarjetas de la propia página: aquí no se escribe ninguno.
window.leerProyectos = () => [...document.querySelectorAll('.detalle[id]')].map(d => {
  const [problema, solucion, resultado] = [...d.querySelectorAll('.detalle-cuerpo > div > p')].map(p => p.lastChild.textContent.trim());
  return { id: d.id.slice(8), titulo: d.closest('article').querySelector('h3').textContent, seccion: d.closest('.bloque').id, problema, solucion, resultado, con: d.querySelector('.con').textContent };
});
// Ficha que cuenta un proyecto (al tocar su edificio) o una parada del recorrido
window.crearFicha = (hueco, alCerrar) => {
  const f = document.createElement('aside');
  f.className = 'ficha'; f.hidden = true; f.setAttribute('aria-live', 'polite');
  hueco.append(f);
  const nodo = (tipo, texto, clase = '') => Object.assign(document.createElement(tipo), { textContent: texto, className: clase });
  const boton = (texto, clase, alTocar) => { const b = nodo('button', texto, clase); b.type = 'button'; b.addEventListener('click', alTocar); return b; };
  let abierta = false;
  const cerrar = () => { if (!abierta) return; abierta = false; gsap.to(f, { opacity: 0, y: 12, duration: .2, ease: 'power2.in', overwrite: true, onComplete: () => { f.hidden = true; } }); alCerrar(); };
  addEventListener('keydown', e => e.key === 'Escape' && cerrar());
  return {
    el: f, cerrar, get abierta() { return abierta; },
    mostrar({ titulo, partes, con, botones, paso }) {
      const cabeza = nodo('div', '', 'ficha-cabeza'), pie = nodo('div', '', 'ficha-pie');
      cabeza.append(nodo('h3', titulo), boton('×', 'ficha-cerrar', cerrar)); cabeza.lastChild.setAttribute('aria-label', 'Cerrar');
      pie.append(...botones.map(([texto, alTocar, clase]) => boton(texto, clase ?? '', alTocar)));
      f.replaceChildren(cabeza, ...partes.map(([nombre, texto]) => { const p = nodo('p', ''); if (nombre) p.append(nodo('b', nombre + ' ')); p.append(texto); return p; }), ...(con ? [nodo('p', con, 'ficha-con')] : []), pie);
      if (paso) { const barra = nodo('div', '', 'ficha-avance'); barra.append(...Array.from({ length: paso[1] }, (_, k) => nodo('i', '', k < paso[0] ? 'visto' : ''))); f.prepend(barra); }
      const nueva = !abierta; abierta = true; f.hidden = false;
      gsap.fromTo(f, { opacity: nueva ? 0 : .35, y: nueva ? 16 : 0 }, { opacity: 1, y: 0, duration: .35, ease: 'power3.out', overwrite: true });
    },
  };
};

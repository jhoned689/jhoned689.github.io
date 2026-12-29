// Mensajes de código que surgen sobre los edificios de la portada: uno a la vez, cada 9 a 14 segundos.
// Solo salen con la portada a la vista, y nunca encima de la torre, el editor o el texto.
// Recorre una lista en orden y vuelve a empezar: así todo termina apareciendo. La lista se reconoce por su primer elemento
window.enOrden = (() => { const va = new Map(); return lista => { const n = va.get(lista[0]) ?? 0; va.set(lista[0], n + 1); return lista[n % lista.length]; }; })();
window.crearMensajes = ({ portada, intro, editor }, { lugares, torre }) => {
  const TEXTOS = [
    'programar(idea)', 'git push', '200 OK', 'SELECT * FROM ideas', '// no tocar: funciona', 'await enviar()',
    'print("listo")', 'return reporte', 'if aprobado:', 'en mi equipo funciona', 'def firmar():', 'npm run build',
    'pytest -q', 'JSON.parse(datos)', 'while (!cafe) esperar()', 'sync()', 'app.listen(3000)', 'pd.read_excel()',
    'git merge', 'git blame: fui yo', 'flujo.ejecutar()', 'pruebas: 0 fallos', 'for sitio in sitios:', 'const total = 0',
    '// TODO: dormir', 'ideas.filter(viables)', 'import pandas', 'JOIN clientes', 'try / except', 'no es bug, es función',
    'export default', 'commit: ajusta filtros',
  ];
  const TONOS = ['verde', 'ambar', 'cielo', 'blanco', 'rosa'];
  const vivos = new Set();
  let activo = false, aLaVista = true, ultimo = 0, reloj, color = 0;

  const alAzar = lista => lista[Math.floor(Math.random() * lista.length)];
  const choca = (a, b) => a.izq < b.der && a.der > b.izq && a.arriba < b.abajo && a.abajo > b.arriba;
  const colocar = m => {
    const p = m.lugar();
    m.caja = { izq: p.x - m.ancho / 2, der: p.x + m.ancho / 2, arriba: p.y - 32, abajo: p.y };
    m.ancla.style.translate = `calc(${p.x.toFixed(1)}px - 50%) calc(${p.y.toFixed(1)}px - 100%)`;
  };
  function libre(caja) {
    const c = portada.getBoundingClientRect();
    const zona = (el, aire) => { const r = el.getBoundingClientRect(); return { izq: r.left - c.left - aire, der: r.right - c.left + aire, arriba: r.top - c.top - aire, abajo: r.bottom - c.top + aire }; };
    return caja.izq > 8 && caja.der < c.width - (c.width > 1100 ? 60 : 8) && caja.abajo < c.height - 8 &&
      ![zona(editor, 10), torre(), ...[...intro.children].map(e => zona(e, 8)), ...[...vivos].map(m => m.caja)].some(z => choca(caja, z));
  }
  function retirar(m, rapido) {
    if (m.saliendo) return;
    m.saliendo = true;
    m.vida?.kill();
    gsap.to(m.el, { opacity: 0, y: -26, duration: rapido ? .3 : .6, ease: 'power1.in', overwrite: true, onComplete: () => { m.ancla.remove(); vivos.delete(m); } });
  }
  // El ancla lleva la posición y el mensaje, la animación: GSAP borra la posición de lo que anima
  function crear(texto, tono) {
    const ancla = document.createElement('div'), el = document.createElement('div');
    ancla.className = 'ancla-mensaje'; el.className = 'mensaje';
    ancla.setAttribute('aria-hidden', 'true');
    el.textContent = texto;
    el.style.background = `var(--${tono})`;
    ancla.append(el); portada.append(ancla);
    return { ancla, el, ancho: el.offsetWidth };
  }
  function mostrar(m, dura) {
    vivos.add(m);
    ultimo = performance.now();
    gsap.fromTo(m.el, { opacity: 0, y: 14, scale: .8 }, { opacity: 1, y: 0, scale: 1, duration: .5, ease: 'back.out(1.7)' });
    m.vida = gsap.delayedCall(dura, () => retirar(m));
  }
  function surgir() {
    const m = crear(enOrden(TEXTOS), TONOS[color++ % TONOS.length]);
    for (let i = 0; i < 40; i++) {
      m.lugar = alAzar(lugares());
      colocar(m);
      if (libre(m.caja)) { mostrar(m, 3.6 + Math.random()); return true; }
    }
    m.ancla.remove(); // no había un edificio libre: se intenta en el próximo turno
  }
  function turno() {
    clearTimeout(reloj);
    if (!activo || !aLaVista || document.hidden) return;
    const callada = !vivos.size && performance.now() - ultimo > 8000; // un respiro después de cada mensaje, también de los eventos
    reloj = setTimeout(turno, callada && surgir() ? 9000 + Math.random() * 5000 : 900);
  }
  new IntersectionObserver(([e]) => { aLaVista = e.isIntersecting; turno(); }, { rootMargin: '-25% 0px' }).observe(portada);
  document.addEventListener('visibilitychange', turno);

  return {
    // Mensaje de un edificio o carrito que se tocó: aparta a los que estorben
    decir(lugar, texto, tono, dura) {
      const m = Object.assign(crear(texto, tono), { lugar, fijo: true });
      colocar(m);
      vivos.forEach(o => { if (choca(o.caja, m.caja)) retirar(o, true); });
      mostrar(m, dura);
    },
    hay: () => vivos.size > 0,
    cabe: (p, ancho) => libre({ izq: p.x - ancho / 2, der: p.x + ancho / 2, arriba: p.y - 32, abajo: p.y }),
    activar(si) {
      if (si === activo) return;
      activo = si;
      if (si) turno();
      else { clearTimeout(reloj); vivos.forEach(m => retirar(m, true)); }
    },
    // La ciudad giró: cada mensaje sigue a su edificio y se retira si queda detrás de algo
    seguir() {
      vivos.forEach(m => {
        if (m.saliendo) return;
        colocar(m);
        if (!m.fijo && choca(m.caja, torre())) retirar(m, true);
      });
    },
    vaciar() { vivos.forEach(m => retirar(m, true)); },
  };
};

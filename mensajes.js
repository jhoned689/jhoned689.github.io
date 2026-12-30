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
  // El punto p es la cabeza de quien habla y p.r, cuánto ocupa a cada lado. El mensaje va encima; si ahí tapa algo, a un lado, y si se sabe su altura (p.h), debajo
  const LADOS = ['arriba', 'derecha', 'izquierda', 'abajo'];
  const cajaDe = (p, ancho, lado) => {
    const r = (p.r ?? 18) + 9, izq = lado === 'derecha' ? p.x + r : lado === 'izquierda' ? p.x - r - ancho : p.x - ancho / 2, arriba = lado === 'arriba' ? p.y - 32 : lado === 'abajo' ? p.y + p.h : p.y - 2;
    return { izq, der: izq + ancho, arriba, abajo: arriba + (lado === 'arriba' ? 32 : 28) };
  };
  const colocar = (m, p = m.lugar()) => {
    m.p = p; m.caja = cajaDe(p, m.ancho, m.lado); m.el.dataset.lado = m.lado;
    m.ancla.style.translate = `${m.caja.izq.toFixed(1)}px ${m.caja.arriba.toFixed(1)}px`;
  };
  let marco, fijas, medido = 0; // lo que no se puede tapar; se vuelve a medir cada 200 ms, no en cada cuadro
  function medir() {
    if (performance.now() - medido < 200) return;
    medido = performance.now(); marco = portada.getBoundingClientRect();
    const zona = (el, aire) => { const r = el.getBoundingClientRect(); return { izq: r.left - marco.left - aire, der: r.right - marco.left + aire, arriba: r.top - marco.top - aire, abajo: r.bottom - marco.top + aire }; };
    fijas = [zona(editor, 10), ...[...portada.querySelectorAll('.ficha:not([hidden])')].map(e => zona(e, 8)), ...[...intro.children].map(e => zona(e, 8))];
  }
  function libre(caja, sinVivos) {
    medir();
    return caja.izq > 8 && caja.der < marco.width - (marco.width > 1100 ? 60 : 8) && caja.arriba > 4 && caja.abajo < marco.height - 8 &&
      ![...fijas, torre(), ...(sinVivos ? [] : [...vivos].map(m => m.caja))].some(z => choca(caja, z));
  }
  const elegir = (p, ancho) => LADOS.find(l => (l !== 'abajo' || p.h) && libre(cajaDe(p, ancho, l), true));
  function retirar(m, rapido) {
    if (m.saliendo && !rapido) return; // si ya se estaba yendo despacio y llega otro, se va de una vez
    m.saliendo = true;
    m.vida?.kill();
    gsap.to(m.el, { opacity: 0, y: rapido ? 0 : -26, duration: rapido ? .1 : .6, ease: 'power1.in', overwrite: true, onComplete: () => { m.ancla.remove(); vivos.delete(m); } });
  }
  // El ancla lleva la posición y el mensaje, la animación: GSAP borra la posición de lo que anima
  function crear(texto, tono) {
    const ancla = document.createElement('div'), el = document.createElement('div');
    ancla.className = 'ancla-mensaje'; el.className = 'mensaje'; el.dataset.lado = 'arriba';
    ancla.setAttribute('aria-hidden', 'true');
    el.textContent = texto;
    el.style.background = `var(--${tono})`;
    ancla.append(el); portada.append(ancla);
    return { ancla, el, ancho: el.offsetWidth, lado: 'arriba' };
  }
  function mostrar(m, dura, espera = 0) {
    vivos.add(m);
    ultimo = performance.now();
    gsap.fromTo(m.el, { opacity: 0, y: 14, scale: .8 }, { opacity: 1, y: 0, scale: 1, duration: .45, delay: espera, ease: 'back.out(1.7)' });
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
    // Mensaje de alguien de la ciudad. Reemplaza al que ya tenía y aparta a los que estorben. Si no cabe en ningún lado, no sale
    decir(lugar, texto, tono, dura) {
      const m = Object.assign(crear(texto, tono), { lugar }), p = lugar();
      m.lado = elegir(p, m.ancho);
      if (!m.lado) return m.ancla.remove();
      colocar(m, p);
      let espera = 0;
      vivos.forEach(o => { if (choca(o.caja, m.caja) || Math.hypot(o.p.x - p.x, o.p.y - p.y) < 60) { retirar(o, true); espera = .1; } });
      mostrar(m, dura, espera);
    },
    hay: () => vivos.size > 0,
    cabe: (p, ancho) => !!elegir(p, ancho),
    activar(si) {
      if (si === activo) return;
      activo = si;
      if (si) turno();
      else { clearTimeout(reloj); vivos.forEach(m => retirar(m, true)); }
    },
    // Cada mensaje sigue a quien habla: si queda tapando algo cambia de lado, y si no cabe se retira
    seguir() {
      vivos.forEach(m => {
        if (m.saliendo) return;
        const p = m.lugar();
        if (!libre(cajaDe(p, m.ancho, m.lado), true)) { const lado = elegir(p, m.ancho); if (!lado) return retirar(m, true); m.lado = lado; }
        colocar(m, p);
      });
    },
    vaciar() { vivos.forEach(m => retirar(m, true)); },
  };
};

// Recorrido a pantalla completa: la cámara vuela por la ciudad y cada parada cuenta un proyecto.
// Se avanza solo; tocando a la derecha o a la izquierda se cambia de parada y, manteniendo el dedo, se pausa.
window.crearRecorrido = ({ escena, alEmpezar, alSalir, verProyectos }) => {
  const PARADAS = [
    { titulo: 'Soy Jhon Riveros', texto: 'Desarrollo software y automatizo procesos. Empecé en telecomunicaciones: por eso la torre.', dura: 4.6 },
    { id: 'casos', titulo: 'Seguimiento de casos', texto: 'Cada cambio guarda la fecha y avisa por correo. Antes se llevaba a mano.' },
    { id: 'union', titulo: 'Un solo reporte', texto: 'Leo varias fuentes, valido los datos y genero el archivo final, sin digitar.' },
    { id: 'api', titulo: 'Datos que se entienden', texto: 'Conecto sistemas por API, ordeno en SQL Server y publico en Power BI.' },
    { id: 'modulos', titulo: 'Plataformas completas', texto: 'Base de datos, servidor y pantallas en un mismo sistema, con permisos por rol.' },
    { id: 'caja', titulo: 'Sistemas POS', texto: 'Caja, inventario, compras y clientes en un solo lugar.' },
    { final: true, titulo: 'El resultado', texto: 'personas usan lo que desarrollo. Procesos de un mes hoy tardan una o dos semanas.', cuenta: 1000 },
  ], DURA = 5.2;
  const nodo = (tipo, clase, texto = '') => Object.assign(document.createElement(tipo), { className: clase, textContent: texto });
  const boton = (texto, clase, alTocar) => { const b = nodo('button', clase, texto); b.type = 'button'; b.addEventListener('click', alTocar); return b; };
  const capa = nodo('div', 'historia'), cuadro = nodo('div', 'historia-escena'), avance = nodo('div', 'historia-avance'), textos = nodo('div', 'historia-texto'), toque = nodo('div', 'historia-toque');
  const cerrarBoton = boton('×', 'historia-cerrar', () => salir()), atras = boton('Anterior', 'historia-paso', () => mover(-1)), sigue = boton('Siguiente', 'historia-paso', () => mover(1)), pasos = nodo('div', 'historia-pasos');
  capa.hidden = true; capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true'); capa.setAttribute('aria-label', 'Recorrido por mis proyectos');
  cerrarBoton.setAttribute('aria-label', 'Salir del recorrido'); textos.setAttribute('aria-live', 'polite');
  avance.append(...PARADAS.map(() => nodo('i', ''))); pasos.append(atras, sigue); capa.append(cuadro, nodo('div', 'historia-velo'), toque, avance, textos, pasos, cerrarBoton); document.body.append(capa);
  let k = -1, reloj, vuelve;

  // El título entra palabra por palabra, desde abajo
  function contar({ titulo, texto, cuenta, final, id }) {
    const h = nodo('h2', ''), p = nodo('p', ''), con = id && document.querySelector(`#detalle-${id} .con`)?.textContent;
    h.setAttribute('aria-label', titulo);
    h.append(...titulo.split(' ').flatMap(t => { const caja = nodo('span', 'palabra'); caja.setAttribute('aria-hidden', 'true'); caja.append(nodo('span', '', t)); return [caja, ' ']; }));
    const cifra = cuenta && nodo('b', 'cifra', '0');
    p.append(...(cifra ? ['Cerca de ', cifra, ' '] : []), texto);
    const lista = nodo('ul', 'historia-con'); (con ? con.split(', ') : []).forEach(c => lista.append(nodo('li', '', c)));
    const acciones = nodo('div', 'historia-acciones');
    if (final) acciones.append(Object.assign(nodo('a', 'boton', 'Escribirme por LinkedIn'), { href: 'https://www.linkedin.com/in/jhon-riveros-b4737212a/', target: '_blank', rel: 'noopener' }), boton('Ver los proyectos', 'boton claro', () => { salir(); verProyectos(); }));
    const poner = () => {
      textos.replaceChildren(h, p, ...(con ? [lista] : []), ...(final ? [acciones] : []));
      gsap.set(textos, { opacity: 1, y: 0 });
      gsap.fromTo(h.querySelectorAll('.palabra > span'), { yPercent: 115, rotation: 5 }, { yPercent: 0, rotation: 0, duration: .7, stagger: .07, ease: 'power4.out' });
      gsap.fromTo([p, ...lista.children, ...acciones.children], { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .5, stagger: .07, delay: .3, ease: 'power3.out' });
      if (cifra) gsap.to({ n: 0 }, { n: cuenta, duration: 1.8, delay: .5, ease: 'power2.out', onUpdate() { cifra.textContent = Math.round(this.targets()[0].n).toLocaleString('es-CO', { useGrouping: 'always' }); } });
    };
    if (textos.children.length) gsap.to(textos, { opacity: 0, y: -24, duration: .22, ease: 'power2.in', overwrite: true, onComplete: poner }); else poner();
  }
  function ir(n) {
    reloj?.kill();
    k = n;
    const s = PARADAS[k], barras = avance.children;
    [...barras].forEach((b, i) => { gsap.killTweensOf(b); b.style.setProperty('--va', i < k ? 1 : 0); });
    atras.disabled = !k; sigue.disabled = k === PARADAS.length - 1;
    contar(s); escena.volar(s);
    reloj = gsap.to(barras[k], { '--va': 1, duration: s.dura ?? DURA, ease: 'none', onComplete: () => k < PARADAS.length - 1 && ir(k + 1) });
  }
  const mover = d => { const n = k + d; if (n >= 0 && n < PARADAS.length) ir(n); };
  function salir() {
    if (capa.hidden) return;
    reloj?.kill();
    gsap.to(capa, { opacity: 0, duration: .3, ease: 'power2.in', onComplete() { escena.salir(); capa.hidden = true; textos.replaceChildren(); document.documentElement.classList.remove('en-historia'); vuelve?.focus({ preventScroll: true }); alSalir(); } });
  }
  // Tocar cambia de parada; mantener, pausa
  let desde = 0;
  toque.addEventListener('pointerdown', () => { desde = performance.now(); reloj?.pause(); });
  toque.addEventListener('pointerup', e => { reloj?.play(); if (performance.now() - desde < 260) mover(e.clientX < innerWidth * .32 ? -1 : 1); });
  ['pointercancel', 'pointerleave'].forEach(t => toque.addEventListener(t, () => reloj?.play()));
  toque.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (capa.hidden) return;
    if (e.key === 'Escape') salir(); else if (e.key === 'ArrowRight') mover(1); else if (e.key === 'ArrowLeft') mover(-1);
    else if (e.key === 'Tab') { const f = [...capa.querySelectorAll('button:not(:disabled),a')], fin = e.shiftKey ? f[0] : f.at(-1); if (document.activeElement === fin) { e.preventDefault(); (e.shiftKey ? f.at(-1) : f[0]).focus(); } }
  });
  return {
    empezar(origen) {
      vuelve = origen; alEmpezar();
      document.documentElement.classList.add('en-historia'); capa.hidden = false;
      escena.entrar(cuadro);
      gsap.fromTo(capa, { opacity: 0 }, { opacity: 1, duration: .35 });
      cerrarBoton.focus({ preventScroll: true });
      ir(0);
    },
  };
};

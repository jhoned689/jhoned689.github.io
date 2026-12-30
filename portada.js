// Portada: el programa es una sola línea de tiempo. Al pasar el mouse por una línea del código,
// la ciudad avanza o retrocede hasta ese paso, sin cortes. La escena puede ser 3D o 2D.
(async () => {
  const raiz = document.documentElement, portada = document.querySelector('.portada');
  const intro = portada.querySelector('.intro'), hueco = portada.querySelector('.hueco'), editor = portada.querySelector('.editor'), sello = editor.querySelector('.sello');
  const lineas = [...portada.querySelectorAll('.renglon')], codigo = portada.querySelectorAll('.cod');
  const conTiempo = !!window.gsap && !!window.MotionPathPlugin;
  const conMovimiento = conTiempo && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (conTiempo) gsap.registerPlugin(MotionPathPlugin);
  if (conMovimiento) gsap.set(codigo, { clipPath: 'inset(0 100% 0 0)' });

  const PASOS = ['validar', 'enviar', 'conectar', 'actualizar', 'notificar'], marcas = {};
  const NATURAL = 1.1, SUAVE = .32; // velocidad normal y tiempo que tarda en frenar o arrancar
  let escena, programa, total = 0, listo = false;
  let pos = 0, vel = 0, cola = [], regreso, sujeta = null, intento;

  const contexto = {
    portada, intro, editor, hueco, conMovimiento,
    pausa: true, // la ciudad no lanza eventos mientras corre el programa por primera vez ni mientras se repara
    alTocar: k => romper(k),
    alEvento: que => consola?.evento(que),
    proyectos: leerProyectos(),
    alProyecto: id => abrirProyecto(id),
    alAgarrar: () => terminarRecorrido(),
    alSenalar: k => lineas.forEach(l => l.classList.toggle('sugerida', !!k && l.dataset.paso === k)),
  };

  if (conMovimiento && raiz.classList.contains('en3d')) portada.querySelector('.recorrido').hidden = false; // desde el principio, para que nada se corra después
  await document.fonts.ready;
  if (raiz.classList.contains('en3d')) {
    const limite = new Promise((_, no) => setTimeout(no, 7000, new Error('Three.js tardó demasiado')));
    try {
      if (!conMovimiento) throw new Error('sin movimiento');
      escena = await Promise.race([ciudad3D(contexto), limite]);
    } catch (error) {
      console.info('Portada en 2D:', error.message);
      raiz.classList.remove('en3d');
      portada.querySelectorAll('#lienzo, #mundo, .ancla-mensaje').forEach(e => e.remove());
    }
  }
  escena ??= ciudad2D(contexto);
  const consola = conMovimiento ? crearConsola({ hueco, editor, alCambiar: () => escena.cable?.() }) : null;
  if (conMovimiento && !raiz.classList.contains('en3d')) animarCielo(portada); // en 3D el cielo lo pone ciudad3d-cielo.js

  // ---------- Línea de tiempo: un tramo por paso, uno detrás de otro
  function armarPrograma() {
    programa?.kill();
    programa = gsap.timeline({ paused: true });
    total = 0;
    const efectos = { ...escena.efectos, validar: () => gsap.timeline().fromTo(sello, { scale: .7, opacity: 0 }, { scale: 1, opacity: 1, duration: .5, ease: 'back.out(2)' }) };
    PASOS.forEach(k => {
      const tramo = efectos[k]();
      programa.add(tramo, total);
      marcas[k] = { ini: total, fin: total += tramo.duration() };
    });
  }
  const marcar = k => lineas.forEach(l => l.classList.toggle('activa', !!k && l.dataset.paso === k));
  function pintar(antes) {
    programa.time(pos);
    escena.pintar?.();
    const llega = marcas.enviar.ini + escena.llegada;
    if ((antes < llega) !== (pos < llega)) escena.senal(pos >= llega ? 1 : -1);
    escena.alPaso?.(k => pos > marcas[k].ini + .05);
    lineas.forEach(l => marcas[l.dataset.paso] && l.classList.toggle('hecha', pos > marcas[l.dataset.paso].fin - .12));
  }
  // Un resorte amortiguado lleva la posición a su destino: si el destino cambia, frena y gira sin saltos
  function avanzar(_, ms) {
    const dt = Math.min(.05, ms / 1000), { t, tope } = cola[0], antes = pos;
    const w = 2 / SUAVE, x = w * dt, freno = 1 / (1 + x + .48 * x * x + .235 * x ** 3);
    const d = Math.max(-tope * SUAVE, Math.min(tope * SUAVE, pos - t)), impulso = (vel + w * d) * dt;
    pos = pos - d + (d + impulso) * freno;
    vel = (vel - w * impulso) * freno;
    if ((t > antes) === (pos > t)) { pos = t; vel = 0; }
    if (Math.abs(t - pos) < .003 && Math.abs(vel) < .05) { pos = t; vel = 0; cola.shift(); }
    pintar(antes);
    marcar(cola.length ? PASOS.find(k => pos < marcas[k].fin - .01) : null);
    if (!cola.length) { gsap.ticker.remove(avanzar); intentar(); if (pos >= total - .01) { if (!consola.rota) contexto.pausa = false; encoger(1.2); } }
  }
  // Mientras el mouse siga en un comando, el programa se asoma al siguiente y se devuelve: no lo ejecuta hasta que el mouse se vaya
  function intentar() {
    clearTimeout(intento);
    const sigue = PASOS[PASOS.indexOf(sujeta) + 1];
    if (!sujeta || !sigue || Math.abs(pos - marcas[sujeta].fin) > .02) return;
    const { ini, fin } = marcas[sigue], hasta = { enviar: escena.llegada * .75, notificar: .04 }[sigue] ?? (fin - ini) * .34;
    intento = setTimeout(() => ir({ t: ini + hasta, tope: .8 }, { t: ini, tope: 1.5 }), 420);
  }
  function sujetar(k) {
    sujeta = marcas[k] ? k : null;
    clearTimeout(intento);
    const sigue = sujeta && PASOS[PASOS.indexOf(sujeta) + 1];
    lineas.forEach(l => l.classList.toggle('en-espera', !!sigue && l.dataset.paso === sigue));
  }
  const a = t => ({ t, tope: Math.max(1.3, Math.min(4.2, Math.abs(t - pos) / 1.2)) });
  function ir(...destinos) {
    clearTimeout(regreso);
    if (!conMovimiento) { const antes = pos; pos = destinos.at(-1).t; return pintar(antes); }
    const parado = !cola.length;
    cola = destinos; // antes de agregarla: si GSAP estaba dormido, la ejecuta de inmediato
    if (parado) gsap.ticker.add(avanzar);
  }
  // Terminado el programa, la consola se encoge en cuanto nadie la está usando
  let turnoEncoger;
  const conRaton = matchMedia('(hover: hover)').matches; // al tacto, :hover se queda pegado
  function encoger(segundos) {
    clearTimeout(turnoEncoger);
    if (!conMovimiento) return;
    if (!raiz.classList.contains('en3d')) { if (!saludado) { saludado = true; mirarClima(); } return; }
    turnoEncoger = setTimeout(() => (conRaton && editor.matches(':hover')) || editor.querySelector(':focus-visible') || cola.length || consola.rota ? encoger(1) : (consola.compactar(), saludar()), segundos * 1000);
  }
  let saludado = false;
  function saludar() { // la primera vez cuenta por qué la ciudad está así de clara o de oscura
    if (saludado) return;
    saludado = true;
    consola.escribir('reloj.hora()', `son las ${new Date().toTimeString().slice(0, 5)}: modo ${NOMBRES[momento]}`);
    escena.presentarPines?.();
    mirarClima();
    if (quiereRecorrido) recorrer();
  }
  // Tocar la ciudad no reinicia el programa: algo se rompe, la consola se pone en rojo y lo repara
  const REPARACION = { ARREGLOS: [3.1, 4.4, 5.7], REINICIO: 7.6 }; // segundos: los comparten la consola y la ciudad
  function romper(zona) {
    if (!consola || consola.rota || contexto.pausa || cola.length) return;
    ficha?.cerrar(); contexto.pausa = true;
    consola.fallar(zona, REPARACION, () => { contexto.pausa = false; });
    escena.fallar?.(REPARACION);
  }
  // ---------- Atrapa bugs
  const botonJugar = editor.querySelector('.jugar');
  function jugar() {
    if (!escena.jugar || consola.rota || contexto.pausa || cola.length) return;
    ficha.cerrar(); contexto.pausa = true;
    consola.compactar(); consola.empezarJuego();
    gsap.delayedCall(2.2, () => { botonJugar.textContent = 'Salir'; escena.jugar({ alMarcar: consola.marcar, alTerminar(puntos) {
      let record = 0;
      try { record = +localStorage.getItem('record') || 0; if (puntos > record) localStorage.setItem('record', puntos); } catch { /* sin permiso: no se guarda */ }
      botonJugar.textContent = 'Jugar'; contexto.pausa = false; consola.terminarJuego(puntos, record);
    } }); });
  }
  botonJugar.addEventListener('click', () => botonJugar.textContent === 'Salir' ? escena.dejarJuego() : jugar());
  const hora = new Date().getHours(), momento = hora < 6 || hora > 18 ? 'noche' : hora > 16 ? 'tarde' : 'dia', NOMBRES = { dia: 'día', tarde: 'tarde', noche: 'noche' };
  const correrTodo = () => ir(...(pos > 0 ? [{ t: 0, tope: 6 }] : []), { t: total, tope: NATURAL });
  function ejecutarTodo() {
    if (!listo || consola?.rota) return;
    terminarRecorrido(); ficha?.cerrar();
    consola ? consola.abrir(correrTodo) : correrTodo();
  }

  // ---------- Proyectos: al tocar un edificio con pin, y el recorrido, que los va contando
  const ficha = conMovimiento ? crearFicha(hueco, () => { reloj30?.kill(); parada = -1; contexto.pausa = false; escena.visitar?.(null); }) : null;
  const botonRecorrido = portada.querySelector('.recorrido'), proyecto = id => contexto.proyectos.find(p => p.id === id);
  let parada = -1, reloj30, desdeY = 0, quiereRecorrido = false; // si lo piden antes de que termine el programa, arranca al terminar
  const verEnPagina = p => { ficha.cerrar(); irA(p.seccion); };
  function abrirProyecto(id) {
    if (consola.rota || cola.length) return;
    const p = proyecto(id);
    desdeY = scrollY;
    ficha.mostrar({ titulo: p.titulo, partes: [['El problema.', p.problema], ['Mi solución.', p.solucion], ['El resultado.', p.resultado]], con: p.con, botones: [['Ver en la página', () => verEnPagina(p), 'lleno']] });
    escena.visitar(id, false);
  }
  const PARADAS = [
    { donde: 'torre', titulo: 'Soy Jhon, desarrollador', texto: 'Empecé en telecomunicaciones, por eso la torre. Hoy hago aplicaciones y automatizo procesos.' },
    ...['casos', 'union', 'api', 'modulos', 'caja'].map(id => ({ donde: id })),
    { donde: 'barras', titulo: 'Lo que cambia', texto: 'Procesos de un mes pasaron a una o dos semanas, y cerca de 1.000 personas usan lo que desarrollo.' },
  ], CADA = 5;
  function irAParada(k) {
    reloj30?.kill();
    parada = k;
    const { donde, titulo, texto } = PARADAS[k], p = proyecto(donde), ultima = k === PARADAS.length - 1;
    ficha.mostrar({
      titulo: titulo ?? p.titulo, partes: p ? [['Antes.', p.problema], ['Ahora.', p.resultado]] : [['', texto]], con: p?.con, paso: [k, PARADAS.length],
      botones: ultima ? [['Escribirme por LinkedIn', () => open('https://www.linkedin.com/in/jhon-riveros-b4737212a/', '_blank', 'noopener'), 'lleno'], ['Ver los proyectos', () => { ficha.cerrar(); irA('automatizacion'); }]] : [['Siguiente', () => irAParada(k + 1), 'lleno'], ['Salir', () => ficha.cerrar()]],
    });
    escena.visitar(donde);
    reloj30 = gsap.fromTo(ficha.el.querySelectorAll('.ficha-avance i')[k], { '--va': 0 }, { '--va': 1, duration: CADA, ease: 'none', onComplete: () => ultima || irAParada(k + 1) });
  }
  function recorrer() {
    if (!saludado) { quiereRecorrido = true; return; }
    if (!escena.visitar || consola.rota || contexto.pausa || cola.length) return;
    contexto.pausa = true; consola.compactar();
    const lienzo = portada.querySelector('#lienzo').getBoundingClientRect();
    desdeY = innerWidth > 1100 ? 0 : Math.max(0, scrollY + lienzo.top - 70); // en el celular, la ciudad queda a la vista
    scrollTo({ top: desdeY, behavior: 'smooth' });
    irAParada(0);
  }
  function terminarRecorrido() { if (parada >= 0) ficha.cerrar(); }
  botonRecorrido.hidden = !escena.visitar;
  botonRecorrido.addEventListener('click', recorrer);
  hueco.addEventListener('pointerenter', () => conRaton && reloj30?.pause()); hueco.addEventListener('pointerleave', () => parada >= 0 && reloj30?.play());
  addEventListener('scroll', () => ficha?.abierta && Math.abs(scrollY - desdeY) > innerHeight * .6 && ficha.cerrar(), { passive: true }); // si se van a otra sección, se cierra

  // ---------- Clima de Bogotá (Open-Meteo). Si no responde, no pasa nada
  const CLIMAS = [[0, 'despejado', 'despejado'], [2, 'nubes', 'con algunas nubes'], [3, 'nublado', 'nublado'], [48, 'niebla', 'con niebla'], [57, 'llovizna', 'con llovizna'], [67, 'lluvia', 'lloviendo'], [77, 'nublado', 'muy frío'], [82, 'lluvia', 'con aguaceros'], [99, 'tormenta', 'con tormenta']];
  async function mirarClima() {
    try {
      let dato = JSON.parse(sessionStorage.getItem('clima') ?? 'null');
      if (!dato || Date.now() - dato.hora > 18e5) {
        const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=4.71&longitude=-74.07&current=temperature_2m,weather_code', { signal: AbortSignal.timeout(5000), referrerPolicy: 'no-referrer' });
        if (!r.ok) return;
        const { current: c } = await r.json();
        dato = { hora: Date.now(), grados: Math.round(c.temperature_2m), codigo: c.weather_code };
        sessionStorage.setItem('clima', JSON.stringify(dato));
      }
      const [, tipo, nombre] = CLIMAS.find(([hasta]) => dato.codigo <= hasta) ?? [];
      if (!tipo || !Number.isFinite(dato.grados)) return;
      document.getElementById('clima').textContent = `, ${dato.grados} °C, ${nombre}`;
      consola?.escribir('clima.consultar("Bogotá")', `${dato.grados} °C, ${nombre}`);
      escena.clima?.(tipo);
    } catch { /* sin red o sin permiso: la ciudad queda como está */ }
  }

  lineas.forEach(l => {
    const k = l.dataset.paso, meta = () => marcas[k]?.fin ?? 0;
    let espera;
    l.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || !listo) return;
      clearTimeout(regreso);
      sujetar(k);
      espera = setTimeout(() => pos === meta() && !cola.length ? intentar() : ir(a(meta())), 130);
    });
    l.addEventListener('pointerleave', () => { clearTimeout(espera); sujetar(null); });
    l.addEventListener('click', () => {
      clearTimeout(espera);
      if (!listo) return;
      if (!marcas[k]) return ejecutarTodo();
      ir(...(pos > marcas[k].ini ? [a(marcas[k].ini)] : []), { t: meta(), tope: NATURAL }); // un clic repite ese paso
    });
  });
  // Al salir del código, el programa sigue hasta el final
  portada.querySelector('.codigo').addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse' && listo) regreso = setTimeout(() => ir(a(total)), 450);
  });

  // ---------- Terminal: comandos que ejecutan el programa o llevan a una sección
  const respuesta = document.getElementById('respuesta');
  const COMANDOS = {
    ejecutar: ['Ejecutando lanzar.py', () => ejecutarTodo()],
    jugar: [raiz.classList.contains('en3d') ? 'Atrapa los bugs' : 'El juego necesita la ciudad en 3D', () => jugar()],
    ...Object.fromEntries(Object.entries(NOMBRES).map(([k, n]) => [n, [raiz.classList.contains('en3d') ? `Ahora es de ${n}` : 'Eso cambia en la ciudad en 3D', () => escena.ambientar?.(k)]])),
    recorrido: ['Vamos', () => recorrer()],
    ...Object.fromEntries([['llover', 'lluvia'], ['tormenta', 'tormenta'], ['despejar', 'despejado'], ['nublar', 'nublado']].map(([orden, tipo]) => [orden, [raiz.classList.contains('en3d') ? 'Cambiando el cielo' : 'Eso no sale en este equipo', () => escena.clima?.(tipo)]])),
    romper: ['A ver qué pasa...', () => romper('enviar')],
    'ver desarrollo': ['Abriendo desarrollo', () => irA('experiencia', 'desarrollo')],
    'ver teleco': ['Abriendo telecomunicaciones', () => irA('experiencia', 'teleco')],
    'ver proyectos': ['Abriendo plataformas y aplicaciones', () => irA('plataformas')],
    'ver habilidades': ['Abriendo habilidades', () => irA('habilidades')],
    contacto: ['Abriendo contacto', () => irA('contacto')],
  };
  const correr = texto => {
    const o = texto.trim().toLowerCase();
    if (!o) return;
    const c = Object.hasOwn(COMANDOS, o) ? COMANDOS[o] : null;
    if (consola?.mini && !consola.rota) consola.escribir(o, c ? c[0] : 'no existe. Prueba: ver desarrollo');
    respuesta.dataset.uso = '';
    respuesta.textContent = c ? c[0] : `Comandos: ${Object.keys(COMANDOS).join(', ')}`;
    c?.[1]();
  };
  portada.querySelectorAll('[data-orden]').forEach(b => b.addEventListener('click', () => correr(b.dataset.orden)));
  portada.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const i = document.getElementById('orden'); correr(i.value); i.value = ''; });

  editor.querySelector('.ver-codigo').addEventListener('click', () => { if (!consola || consola.rota || cola.length) return; if (consola.mini) { consola.abrir(); encoger(6); } else consola.compactar(); });

  // ---------- Inicio
  if (!conTiempo) { // sin GSAP: la escena queda terminada y quieta
    escena.final?.();
    return lineas.forEach(l => l.classList.add('hecha'));
  }
  escena.ambientar?.(momento, .01);
  armarPrograma();
  let reloj, anchoPrevio = innerWidth, altoPrevio = innerHeight;
  addEventListener('resize', () => {
    // En el celular la barra del navegador cambia el alto: solo se redibuja si cambia el ancho
    if (innerWidth === anchoPrevio && (innerWidth <= 1100 || innerHeight === altoPrevio)) return;
    anchoPrevio = innerWidth; altoPrevio = innerHeight;
    clearTimeout(reloj);
    reloj = setTimeout(() => { if (escena.redibujar()) { armarPrograma(); pintar(pos); } }, 200);
  });
  if (!conMovimiento) { listo = true; return ir({ t: total }); }
  pintar(0);
  gsap.fromTo(codigo, { clipPath: 'inset(0 100% 0 0)' }, {
    clipPath: 'inset(0 0% 0 0)', duration: .42, stagger: .28, ease: 'none', delay: escena.espera ?? .2,
    onComplete: () => { gsap.set(codigo, { clipPath: 'none' }); listo = true; ejecutarTodo(); },
  });
})();

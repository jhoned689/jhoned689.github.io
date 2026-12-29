// Sin GSAP o con movimiento reducido, la página queda completa y quieta.
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap || !window.ScrollTrigger;
const $ = (s, r = document) => r.querySelector(s);
const dividida = matchMedia('(min-width: 1101px)');
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Filtro del tablero de ejemplo
const ALTURAS = [[.45, .7, .55, .9, .75, 1], [.8, .35, .6, .5, .95, .65], [.3, .9, .45, .75, .4, .6]];
$$('.filtros button').forEach((b, i, todos) => b.addEventListener('click', () => {
  todos.forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.columnas i').forEach((c, j) => c.style.setProperty('--h', ALTURAS[i][j]));
}));

// Detalle de cada solución: con el mouse quieto un momento, o con el botón.
// Al pasar a otra tarjeta cambia el contenido sin cerrarse, y al salir se retira con calma.
$$('.soluciones').forEach(grupo => {
  const tarjetas = $$('article', grupo);
  let reloj;
  const abrir = cual => {
    clearTimeout(reloj);
    grupo.classList.toggle('hay-abierto', !!cual);
    tarjetas.forEach(t => {
      const esta = t === cual, boton = $('.ver', t);
      t.classList.remove('espera');
      t.classList.toggle('abierto', esta);
      boton.setAttribute('aria-expanded', esta);
      boton.textContent = esta ? 'Cerrar' : 'Ver cómo lo resolví';
    });
  };
  tarjetas.forEach(t => {
    t.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(reloj);
      if (t.classList.contains('abierto')) return;
      const cambio = grupo.classList.contains('hay-abierto');
      if (!cambio) t.classList.add('espera');
      reloj = setTimeout(() => abrir(t), cambio ? 140 : 700);
    });
    t.addEventListener('pointerleave', e => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(reloj);
      t.classList.remove('espera');
      if (grupo.classList.contains('hay-abierto')) reloj = setTimeout(() => abrir(null), 280);
    });
    $('.ver', t).addEventListener('click', () => abrir(t.classList.contains('abierto') ? null : t));
  });
  grupo.addEventListener('keydown', e => e.key === 'Escape' && abrir(null));
  document.addEventListener('pointerdown', e => dividida.matches && !grupo.contains(e.target) && grupo.classList.contains('hay-abierto') && abrir(null));
});

// Resultados: un mes en 40 medios días, 10 por semana. El robot termina en la segunda y celebra; la persona llega al final y se duerme
const [aMano, automatizado] = $$('.carril'), LISTO = 20;
let diaPuesto;
function ponerDia(d, { sueno = 0, gozo = 0, baile = 0, reloj = 0 } = {}) {
  dibujarPersona($('.persona-a-mano', aMano), d, sueno, reloj);
  dibujarRobot($('.robot', automatizado), Math.min(d, LISTO), gozo, baile, reloj);
  if (d === diaPuesto) return;
  diaPuesto = d;
  aMano.style.setProperty('--d', d);
  automatizado.style.setProperty('--d', Math.min(d, LISTO));
  automatizado.classList.toggle('listo', d >= LISTO);
  const semana = `Semana ${Math.max(1, Math.ceil(d / 10))}, en proceso`;
  $('.estado', aMano).textContent = d >= 40 ? 'Termina en un mes' : semana;
  $('.estado', automatizado).textContent = d >= LISTO ? 'Termina en 2 semanas' : semana;
}
ponerDia(40, { sueno: 1, gozo: 1, baile: 1, reloj: 1.2 }); // sin animaciones queda el final

// Dos lados: telecomunicaciones a la izquierda y desarrollo a la derecha
const alCambiar = [];
const LADOS = ['desarrollo', 'teleco'], NOMBRE_LADO = { desarrollo: 'Desarrollo', teleco: 'Telecomunicaciones' };
const deslizar = (sec, p, extra) => quieto ? sec.style.setProperty('--p', p) : gsap.to(sec, { '--p': p, duration: .95, ease: 'power3.inOut', overwrite: true, ...extra });
function verLado(sec, lado, extra) {
  const cambia = sec.dataset.lado !== lado, p = LADOS.indexOf(lado), divisor = $('.divisor', sec);
  sec.dataset.lado = lado;
  $$('.lado', sec).forEach(l => $('.contenido-lado', l).inert = l.dataset.lado !== lado);
  $$('.cambio button', sec).forEach(b => b.setAttribute('aria-pressed', b.dataset.ir === lado));
  divisor.setAttribute('aria-valuenow', p);
  divisor.setAttribute('aria-valuetext', NOMBRE_LADO[lado]);
  deslizar(sec, p, extra);
  if (cambia) alCambiar.forEach(f => f(sec, lado));
}
$$('.lados').forEach(sec => {
  verLado(sec, sec.dataset.lado);
  $$('[data-ir]', sec).forEach(b => b.addEventListener('click', () => verLado(sec, b.dataset.ir)));
  // La franja cerrada se asoma un poco cuando el mouse pasa por ella
  $$('.pestana', sec).forEach(b => ['pointerenter', 'pointerleave'].forEach(ev => b.addEventListener(ev, e => {
    if (e.pointerType !== 'mouse' || sec.dataset.lado === b.dataset.ir || asido) return;
    const cerrado = LADOS.indexOf(sec.dataset.lado), asomo = ev === 'pointerenter' ? .03 : 0;
    deslizar(sec, Math.abs(cerrado - asomo), { duration: .4, ease: 'power2.out' });
  })));
  // La línea se arrastra; al soltarla termina de abrir el lado hacia el que iba
  const divisor = $('.divisor', sec);
  let asido = null;
  const lugar = e => {
    const c = sec.getBoundingClientRect(), [izq, der] = $$('.pestana', sec).map(b => b.offsetWidth);
    return Math.min(1, Math.max(0, (e.clientX - c.left - izq) / (c.width - izq - der)));
  };
  divisor.addEventListener('pointerdown', e => {
    if (e.button) return;
    asido = { x: e.clientX, desde: LADOS.indexOf(sec.dataset.lado), movio: false };
    divisor.setPointerCapture(e.pointerId);
    divisor.classList.add('asido');
  });
  divisor.addEventListener('pointermove', e => {
    if (!asido) return;
    if (Math.abs(e.clientX - asido.x) > 5) asido.movio = true;
    if (asido.movio) deslizar(sec, lugar(e), { duration: .18, ease: 'power2.out' });
  });
  const soltar = e => {
    if (!asido) return;
    const { desde, movio } = asido, p = lugar(e);
    asido = null;
    divisor.classList.remove('asido');
    const abre = !movio ? 1 - desde : Math.abs(p - desde) > .16 ? 1 - desde : desde; // un clic en la línea cambia de lado
    verLado(sec, LADOS[abre], movio ? { duration: .6, ease: 'power3.out' } : {});
  };
  divisor.addEventListener('pointerup', soltar);
  divisor.addEventListener('pointercancel', soltar);
  divisor.addEventListener('keydown', e => {
    const lado = { ArrowLeft: 'desarrollo', ArrowRight: 'teleco' }[e.key];
    if (lado) { e.preventDefault(); verLado(sec, lado); }
  });
});

// Línea de tiempo de telecomunicaciones: al elegir un empleo, su tramo de la onda toma la señal de ese trabajo
const empleos = $$('.empleos li'), tramos = $$('.eje button'), marcoTeleco = $('.empleos'), ondaBase = $('.onda .base'), ondaViva = $('.onda .viva');
const COLOR_EMPLEO = empleos.map(li => getComputedStyle(li).getPropertyValue('--color'));
const SENALES = [
  (x, t) => Math.asin(Math.sin(x * .3 + t)) * .72, // instalaciones eléctricas: corriente alterna en pico
  (x, t) => Math.sin(x * .75 + t * 2) * Math.abs(Math.sin(x * .055 - t * .4)), // soporte remoto: paquetes que van y vienen
  (x, t) => Math.tanh(4 * Math.sin(x * .2 + t)) * .85, // redes y servidores: señal digital
  (x, t) => Math.round(Math.sin(x * .13 + t) * 3) / 3, // reportes: escalones de datos
  (x, t) => (Math.sin(x * .32 + t) + Math.sin(x * .71 - t * 1.4) * .7 + Math.sin(x * 1.1 + t * .8) * .4) * .55, // ADSL y fibra: varias portadoras
  (x, t) => Math.sin(x * 1.05 + t * 2.4) * (.62 + .38 * Math.sin(x * .085 + t)), // LTE: alta frecuencia modulada
];
const zona = tramos.map(b => { const a = parseFloat(b.style.left) * 12; return [a, a + parseFloat(b.style.width) * 12]; });
const onda = { fuerza: 0, fase: 0, cual: 0 };
function dibujarOnda() {
  const [a, b] = zona[onda.cual], k = onda.fuerza;
  let base = '', viva = '';
  for (let x = 0; x <= 1200; x += 2) {
    const dentro = Math.min(1, Math.max(0, (x - a) / 14)) * Math.min(1, Math.max(0, (b - x) / 14));
    const calma = Math.sin(x * Math.PI / 25) * 17 * (1 - k * .72), propia = SENALES[onda.cual](x - a, onda.fase) * 21;
    const y = (20 - calma * (1 - dentro * k) - propia * dentro * k).toFixed(1);
    base += (x ? 'L' : 'M') + x + ' ' + y;
    if (x >= a && x <= b) viva += (viva ? 'L' : 'M') + x + ' ' + y;
  }
  ondaBase.setAttribute('d', base);
  ondaViva.setAttribute('d', viva);
  ondaViva.style.opacity = Math.min(1, k * 1.6);
}
dibujarOnda();
let fijado = null;
const moverOnda = (_, ms) => { onda.fase += Math.min(50, ms) / 1000 * 4.2; dibujarOnda(); };
function elegir(i) {
  const hay = i !== null;
  marcoTeleco.classList.toggle('hay-elegido', hay);
  empleos.forEach((li, k) => li.classList.toggle('elegido', k === i));
  tramos.forEach((b, k) => { b.classList.toggle('activo', k === i); b.setAttribute('aria-pressed', k === i); });
  if (hay) { onda.cual = i; ondaViva.style.stroke = COLOR_EMPLEO[i]; }
  if (quieto) { onda.fuerza = +hay; return dibujarOnda(); }
  if (hay) { gsap.ticker.remove(moverOnda); gsap.ticker.add(moverOnda); }
  gsap.to(onda, { fuerza: +hay, duration: hay ? .55 : .45, ease: 'power2.out', overwrite: true, onComplete: () => { if (!onda.fuerza) { gsap.ticker.remove(moverOnda); dibujarOnda(); } } });
}
[...empleos, ...tramos].forEach((el, n) => {
  const i = n % empleos.length;
  el.addEventListener('pointerenter', e => e.pointerType === 'mouse' && elegir(i));
  el.addEventListener('pointerleave', e => e.pointerType === 'mouse' && elegir(fijado));
  el.addEventListener('click', () => { // el clic lo deja elegido; otro clic lo suelta
    fijado = fijado === i ? null : i;
    elegir(fijado);
    if (fijado !== null && n >= empleos.length && !dividida.matches) empleos[i].scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'center' });
  });
});

// Experiencia en desarrollo: el tronco nace en el título, abre una rama por logro y termina en la pantalla, como el código que llega a producción
const logros = $$('.commits li'), dibujo = $('.ramas');
const tintas = logros.map(li => getComputedStyle(li).getPropertyValue('--color'));
dibujo.innerHTML = `<defs><linearGradient id="degradado-tronco" gradientUnits="userSpaceOnUse">${tintas.slice(0, 4).map((c, i) => `<stop offset="${i / 3}" style="stop-color:${c}"/>`).join('')}</linearGradient></defs>
  <path class="tronco" pathLength="1"/>${tintas.map(c => `<path class="rama" pathLength="1" style="stroke:${c}"/>`).join('')}
  ${tintas.map(c => `<circle class="brote" r="8" style="stroke:${c}"/>`).join('')}<circle class="origen" r="8"/><circle class="meta" r="6"/>`;
const tronco = $('.tronco', dibujo), ramas = $$('.rama', dibujo), brotes = $$('.brote', dibujo), origen = $('.origen', dibujo), meta = $('.meta', dibujo), taller = $('.taller');
const camino = { vertical: 0, eje: 0, total: 1, x0: 0 }; // medidas del tronco, para que las señales lo recorran
function trazarRamas() {
  const W = logros[0].parentElement.clientWidth;
  if (!W) return; // el lado está oculto
  const enFila = logros[1].offsetTop === logros[0].offsetTop, eje = enFila ? logros[4].offsetTop - 34 : 8;
  const marco = dibujo.getBoundingClientRect(), t = taller.getBoundingClientRect(), h = $('.cabeza-dev h2').getBoundingClientRect();
  if (enFila) {
    const x0 = -20, y0 = h.top + h.height / 2 - marco.top, xf = W + 2, yf = t.top + t.height / 2 - marco.top, borde = t.right - marco.left, q = 14;
    tronco.setAttribute('d', `M${x0} ${y0}V${eje - q}Q${x0} ${eje} ${x0 + q} ${eje}H${xf - q}Q${xf} ${eje} ${xf} ${eje - q}V${yf + q}Q${xf} ${yf} ${xf - q} ${yf}H${borde}`);
    origen.setAttribute('cx', x0); origen.setAttribute('cy', y0); meta.setAttribute('cx', borde); meta.setAttribute('cy', yf);
    Object.assign(camino, { enFila, vertical: eje - q - y0 + q * 1.623, x0: x0 + q });
  } else { // en el celular baja desde la pantalla
    const y0 = t.bottom - marco.top;
    tronco.setAttribute('d', `M${eje} ${y0}V${logros.at(-1).offsetTop - 22}`);
    meta.setAttribute('cx', eje); meta.setAttribute('cy', y0); origen.setAttribute('r', 0);
    Object.assign(camino, { enFila, vertical: 0, x0: y0 });
  }
  camino.total = tronco.getTotalLength();
  const fin = enFila ? W : logros.at(-1).offsetTop - 22;
  const g = $('linearGradient', dibujo);
  g.setAttribute('x2', enFila ? W : 0); g.setAttribute('y2', enFila ? 0 : fin);
  logros.forEach((li, i) => {
    const y = li.offsetTop + 26, x = li.offsetLeft + (enFila ? 9 : 42), s = i < 4 ? -1 : 1;
    const curva = enFila ? `C${x - 8} ${eje} ${x} ${eje + 6 * s} ${x} ${eje + 28 * s}V${y - 8 * s}` : `C${eje} ${y - 8} ${eje + 8} ${y} ${x - 8} ${y}`;
    ramas[i].setAttribute('d', (enFila ? `M${Math.max(-6, x - 32)} ${eje}` : `M${eje} ${y - 34}`) + curva);
    brotes[i].setAttribute('cx', x); brotes[i].setAttribute('cy', y);
  });
}
new ResizeObserver(trazarRamas).observe(logros[0].parentElement);
trazarRamas();
// Cada logro se compila y su señal viaja por la rama y el tronco hasta la pantalla, que lo muestra en acción.
// Pasa solo por los ocho; al dejar el mouse en una caja se queda en esa
const pantalla = $('svg', taller), orden = $('p span', taller), botonesEscena = $$('.escenas button', taller);
const RAMAS_GIT = ['aplicaciones', 'procesos-mas-cortos', 'reportes-python', 'datos-e-integraciones', 'sitios-web', 'tableros-y-escritorio', 'ia-en-revisiones', 'liderazgo'], DURA_ESCENA = 7.5;
dibujo.insertAdjacentHTML('beforeend', '<circle class="pulso" r="0"/>');
const pulso = $('.pulso', dibujo), escenaDev = { i: 0, seg: 0, sujeta: false, lista: false, viaje: null };
function pintarEscena() {
  dibujarTaller(pantalla, escenaDev.i, quieto ? 6 : escenaDev.seg * .8);
  botonesEscena.forEach((b, k) => b.style.setProperty('--va', k < escenaDev.i ? 1 : k > escenaDev.i ? 0 : quieto ? 1 : Math.min(1, escenaDev.seg / DURA_ESCENA).toFixed(3)));
}
function mostrarEscena(i) {
  Object.assign(escenaDev, { i, seg: 0 });
  taller.style.setProperty('--color', tintas[i]);
  orden.textContent = `git switch ${RAMAS_GIT[i]}`;
  pintarEscena();
}
function verEscena(i) {
  logros.forEach((li, k) => { li.classList.toggle('elegido', k === i); ramas[k].classList.toggle('viva', k === i); brotes[k].style.fill = k === i ? tintas[k] : ''; });
  if (quieto || !ramas[i].getAttribute('d')) return mostrarEscena(i);
  escenaDev.viaje?.kill();
  orden.textContent = `compilando ${RAMAS_GIT[i]}...`;
  pulso.style.fill = tintas[i];
  const largo = ramas[i].getTotalLength(), a = ramas[i].getPointAtLength(0), v = { t: 0 };
  const sale = camino.enFila ? camino.vertical + a.x - camino.x0 : a.y - camino.x0, llega = camino.enFila ? camino.total : 0;
  const mover = () => {
    const q = v.t < 1 ? ramas[i].getPointAtLength((1 - v.t) * largo) : tronco.getPointAtLength(sale + (llega - sale) * (v.t - 1));
    pulso.setAttribute('cx', q.x); pulso.setAttribute('cy', q.y);
  };
  const barra = $('.compila', logros[i]);
  escenaDev.viaje = gsap.timeline()
    .set('.compila', { opacity: 0 }).set(pulso, { attr: { r: 0 } })
    .fromTo(barra, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: .5, ease: 'power1.inOut' }, 0)
    .to(barra, { opacity: 0, duration: .4 }, .7)
    .to(pulso, { attr: { r: 7 }, duration: .15 }, .4)
    .to(v, { t: 1, duration: .3, ease: 'sine.in', onUpdate: mover }, .4)
    .to(v, { t: 2, duration: .3 + Math.abs(llega - sale) / 2600, ease: 'sine.out', onUpdate: mover })
    .add(() => mostrarEscena(i))
    .to(pulso, { attr: { r: 0 }, duration: .2 })
    .fromTo(meta, { attr: { r: 6 } }, { attr: { r: 11 }, duration: .16, yoyo: true, repeat: 1, ease: 'sine.out' }, '<');
}
logros.forEach((li, i) => {
  $('.flor', li).insertAdjacentHTML('beforeend', '<i class="compila" aria-hidden="true"></i>');
  li.addEventListener('pointerenter', e => { escenaDev.sujeta = e.pointerType === 'mouse'; if (escenaDev.lista && !li.classList.contains('elegido')) verEscena(i); });
  li.addEventListener('pointerleave', () => { escenaDev.sujeta = false; });
});
botonesEscena.forEach((b, i) => b.addEventListener('click', () => escenaDev.lista && verEscena(i)));
if (quieto) { escenaDev.lista = true; verEscena(0); }
else {
  const secDev = $('#experiencia');
  let espera = 0;
  orden.textContent = 'esperando código...';
  const correrEscena = (_, ms) => {
    if ((espera += ms) < 15) return;
    const dt = Math.min(.05, espera / 1000);
    espera = 0;
    if (!escenaDev.lista || secDev.dataset.lado !== 'desarrollo') return;
    if (!$('.commits .elegido')) return verEscena(0);
    if (escenaDev.viaje?.isActive()) return escenaDev.seg && pintarEscena();
    escenaDev.seg += dt;
    if (escenaDev.seg > DURA_ESCENA && !escenaDev.sujeta) return verEscena((escenaDev.i + 1) % logros.length);
    pintarEscena();
  };
  new IntersectionObserver(([e]) => { // solo corre mientras la pantalla se ve
    gsap.ticker.remove(correrEscena);
    if (e.isIntersecting) gsap.ticker.add(correrEscena);
  }, { threshold: .4 }).observe(taller);
}

// Copiar el correo
$('#copiar').addEventListener('click', async e => {
  const boton = e.currentTarget;
  try { await navigator.clipboard.writeText('jhoned689@gmail.com'); boton.textContent = 'Copiado'; }
  catch { boton.textContent = 'No se pudo copiar'; }
  setTimeout(() => { boton.textContent = 'Copiar'; }, 2200);
});

// Avance de la página
const NAV = 64, bloques = $$('.bloque');
const porBloques = matchMedia('(min-width: 1101px) and (min-height: 600px)');

// Tren: Automatización, Desarrollo y Plataformas pasan de lado. Cada una ocupa un alto de pantalla de scroll
const tren = $('.tren'), vagones = $$('.bloque', tren), letras = $$('.letras', tren);
const altoBloque = () => innerHeight - NAV;
const enTren = sec => tren.classList.contains('horizontal') ? vagones.indexOf(sec) : -1;
// Posición de scroll en la que una sección queda en su sitio
const posicion = sec => {
  const i = enTren(sec);
  return Math.max(0, (i < 0 ? sec.getBoundingClientRect().top + scrollY : tren.getBoundingClientRect().top + scrollY + i * altoBloque()) - NAV);
};
function acomodarTren() {
  tren.classList.remove('horizontal');
  tren.classList.toggle('horizontal', !quieto && porBloques.matches && vagones.every(v => v.offsetHeight <= altoBloque() + 2));
  moverTren();
}
function moverTren() {
  if (!tren.classList.contains('horizontal')) return;
  const tramo = Math.min(vagones.length - 1, Math.max(0, (scrollY - posicion(vagones[0])) / altoBloque()));
  tren.style.setProperty('--tramo', tramo);
  letras.forEach((l, k) => l.style.setProperty('--paso-tren', Math.min(1, Math.max(0, tramo - k)).toFixed(4)));
}
acomodarTren();
addEventListener('scroll', moverTren, { passive: true });
addEventListener('resize', acomodarTren);
document.fonts?.ready.then(acomodarTren);
const NOMBRES = { inicio: 'Inicio', resultados: 'Resultados', automatizacion: 'Automatización', desarrollo: 'Desarrollo', plataformas: 'Plataformas', experiencia: 'Experiencia', habilidades: 'Habilidades', formacion: 'Formación', contacto: 'Contacto' };
const riel = document.createElement('nav');
riel.className = 'riel';
riel.setAttribute('aria-label', 'Avance');
riel.innerHTML = '<div class="cable"><div class="senal"></div></div>' + bloques.map((b, i) =>
  `<a href="#${b.id}" aria-label="${NOMBRES[b.id]}" style="top:calc(20px + (100% - 40px)*${i / (bloques.length - 1)})"><span>${NOMBRES[b.id]}</span></a>`).join('');
document.body.append(riel);
// El banner toma el color de la sección que está a la vista
const banner = $('nav:not(.riel)');
const COLOR_SECCION = { inicio: 'tinta', resultados: 'ambar', automatizacion: 'bruma', desarrollo: 'blanco', plataformas: 'rosa', formacion: 'verde', contacto: 'cielo' };
const colorDe = sec => COLOR_SECCION[sec.id] || (sec.dataset.lado === 'teleco' ? 'cielo' : 'tinta');
// Entre dos secciones el color se mezcla poco a poco, según cuánto falta para llegar a la siguiente
function pintarBanner() {
  let i = Math.max(0, bloques.findLastIndex(b => posicion(b) <= scrollY + 1));
  const sigue = bloques[i + 1], tramo = porBloques.matches ? altoBloque() : 220;
  let t = sigue ? Math.min(1, Math.max(0, 1 - (posicion(sigue) - scrollY) / tramo)) : 0;
  t = t * t * (3 - 2 * t);
  const de = colorDe(bloques[i]), a = sigue ? colorDe(sigue) : de;
  visible = t > .5 ? sigue : bloques[i];
  banner.style.setProperty('--fondo', de === a || !t ? `var(--${de})` : `color-mix(in oklab, var(--${a}) ${(t * 100).toFixed(1)}%, var(--${de}))`);
  banner.style.setProperty('--texto', colorDe(visible) === 'tinta' ? '#fff' : 'var(--tinta)');
  banner.classList.toggle('en-inicio', visible.id === 'inicio');
}
let llegada = 0, visible = bloques[0];
alCambiar.push(() => pintarBanner());
const avanzar = () => {
  const tope = document.documentElement.scrollHeight - innerHeight;
  const puntos = bloques.map((b, i) => i === bloques.length - 1 ? tope : Math.min(posicion(b), tope));
  let i = puntos.findLastIndex(y => y <= scrollY + 2);
  i = Math.max(i, 0);
  const resto = i < puntos.length - 1 ? (scrollY - puntos[i]) / Math.max(1, puntos[i + 1] - puntos[i]) : 0;
  riel.style.setProperty('--avance', Math.min(1, Math.max(0, (i + resto) / (puntos.length - 1))));
  pintarBanner();
  if (i !== llegada) {
    riel.classList.remove('llega'); riel.getBoundingClientRect(); riel.classList.add('llega');
    llegada = i;
  }
  $$('a', riel).forEach((a, j) => a.classList.toggle('visto', j <= i));
};
addEventListener('scroll', avanzar, { passive: true });
addEventListener('resize', avanzar);
avanzar();

// Desplazamiento suave a una sección (y a uno de sus lados)
const conScroll = !quieto && !!window.ScrollToPlugin;
if (conScroll) {
  gsap.registerPlugin(ScrollToPlugin);
  Object.assign(document.documentElement.style, { scrollBehavior: 'auto', scrollSnapType: 'none' });
}
let libre = 0;
window.irA = (id, lado) => {
  const sec = document.getElementById(id);
  if (lado) verLado(sec, lado);
  const y = posicion(sec), lejos = Math.abs(y - scrollY);
  const dura = Math.min(1.5, Math.max(enTren(sec) >= 0 ? 1.05 : .8, lejos / 1500));
  libre = performance.now() + dura * 1000 + 120;
  if (conScroll) gsap.to(window, { scrollTo: { y, autoKill: false }, duration: dura, ease: enTren(sec) >= 0 ? 'power2.inOut' : 'power3.inOut', overwrite: true });
  else scrollTo({ top: y, behavior: 'auto' });
};
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.ctrlKey || e.metaKey || !document.getElementById(a.hash.slice(1))) return;
  e.preventDefault();
  history.replaceState(null, '', a.hash);
  irA(a.hash.slice(1));
});

// En pantallas grandes, cada giro de la rueda lleva al bloque (o al lado) siguiente
let ultimo = 0, previo = 0;
addEventListener('wheel', e => {
  if (!porBloques.matches || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const ahora = performance.now(), fuerza = Math.abs(e.deltaY), dir = Math.sign(e.deltaY);
  const inercia = ahora - ultimo < 180 && fuerza < previo; // cola del panel táctil
  ultimo = ahora; previo = fuerza;
  if (ahora < libre) return e.preventDefault();
  const i = Math.max(0, bloques.findLastIndex(b => posicion(b) <= scrollY + 8));
  const caja = bloques[i].getBoundingClientRect(), pasado = scrollY - posicion(bloques[i]);
  if (enTren(bloques[i]) < 0 && caja.height > altoBloque() + 8 && (dir > 0 ? caja.bottom > innerHeight + 8 : pasado > 8)) return; // bloque largo: se recorre normal
  e.preventDefault();
  if (inercia) return;
  libre = ahora + 950;
  const sec = bloques[i], lado = sec.dataset.lado && LADOS[LADOS.indexOf(sec.dataset.lado) + dir];
  if (lado && Math.abs(pasado) < 9) return verLado(sec, lado);
  const destino = dir < 0 && pasado > 8 ? sec : bloques[i + dir];
  if (destino) irA(destino.id);
}, { passive: false });
// Con el teclado, el foco puede entrar a un vagón que no está a la vista
tren.addEventListener('focusin', e => {
  const sec = e.target.closest('.bloque');
  if (enTren(sec) >= 0 && Math.abs(posicion(sec) - scrollY) > altoBloque() * .5 && performance.now() > libre) irA(sec.id);
});
const destinoInicial = document.getElementById(location.hash.slice(1));
if (destinoInicial && bloques.includes(destinoInicial)) addEventListener('load', () => scrollTo(0, posicion(destinoInicial)));

if (!quieto) {
  gsap.registerPlugin(ScrollTrigger);

  const linea = () => gsap.timeline({ paused: true });
  // El scroll mueve cada animación: avanza al bajar y se devuelve al subir. Con el mouse no se repite.
  // Por bloques, va desde que la sección se asoma hasta que llena la pantalla; en el celular, según cada elemento.
  const rango = el => {
    const sec = el.closest('.bloque'), fondo = document.documentElement.scrollHeight - innerHeight - 4;
    if (porBloques.matches && sec.offsetHeight <= altoBloque() + 8) {
      const fin = Math.min(posicion(sec) - 4, fondo);
      return [fin - altoBloque() * (enTren(sec) > 0 ? .4 : .7), fin];
    }
    const y = el.getBoundingClientRect().top + scrollY, fin = Math.min(y - innerHeight * .55, fondo);
    return [Math.min(y - innerHeight, fin - 120), fin];
  };
  const sincronizar = (el, tl, inercia = 1.2) =>
    ScrollTrigger.create({ trigger: el, animation: tl, scrub: inercia, start: () => rango(el)[0], end: () => rango(el)[1] });

  // Algunas animaciones no dependen del scroll sino del tiempo: empiezan cuando de verdad se ven y van con calma
  const alVer = (el, ver, dejarDeVer, cuanto = .55, pausa = 260) => {
    let reloj, visto = false;
    new IntersectionObserver(([e]) => {
      clearTimeout(reloj);
      if (e.isIntersecting) reloj = setTimeout(() => { visto = true; ver(); }, pausa);
      else if (visto) { visto = false; dejarDeVer?.(); }
    }, { threshold: cuanto }).observe(el);
  };
  // Corre una vez a su ritmo; después repite «sigue», muy suave, solo mientras está a la vista
  const conCalma = (el, tl, { ritmo = .5, espera = 0, sigue } = {}) => {
    let vida, empezo = false, aLaVista = false;
    // En el celular se baja rápido: arranca apenas se asoma y va más ligero, para no dejar recuadros vacíos
    const movil = !porBloques.matches;
    tl.timeScale(movil ? ritmo * 1.6 : ritmo).eventCallback('onComplete', () => { vida = sigue?.(); if (vida && !aLaVista) vida.pause(); });
    alVer(el, () => {
      aLaVista = true;
      if (empezo) return vida?.play();
      empezo = true;
      gsap.delayedCall(espera, () => tl.play());
    }, () => { aLaVista = false; vida?.pause(); }, movil ? .12 : .55, movil ? 60 : 260);
  };
  const suave = extra => gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: 1, defaults: { ease: 'sine.inOut' }, ...extra });

  // El scroll dice hasta qué día llegar y la persona va a su paso: rápido al comienzo, a rastras al final
  // Después de llegar siguen con vida, solo mientras se ven: el robot baila y la persona duerme
  let dia = 0, metaDia = 0, enMarcha = false, carreraALaVista = false, sueno = 0, gozo = 0, baile = 0, reloj = 0, espera = 0;
  const correr = (_, ms) => {
    if ((espera += ms) < 15) return; // hasta unos 60 cuadros por segundo
    const dt = Math.min(.05, espera / 1000), paso = dia < 5 ? 5 : dia < 18 ? 6.5 : dia < 28 ? 4.6 : 3, antes = baile;
    espera = 0;
    reloj += dt;
    dia = dia < metaDia ? Math.min(metaDia, dia + paso * dt) : Math.max(metaDia, dia - 45 * dt);
    sueno = dia >= 40 ? Math.min(1, sueno + dt / 1.8) : dia < metaDia ? -.35 : Math.max(0, sueno - dt * 4); // descansa un momento antes de dormirse
    gozo = dia >= LISTO ? Math.min(1, gozo + dt / .35) : Math.max(0, gozo - dt * 5);
    baile = dia >= LISTO ? baile + dt : 0;
    if (carreraALaVista && [.4, 1.35].some(t => Math.floor((baile - t) / VUELTA_ROBOT) > Math.floor((antes - t) / VUELTA_ROBOT))) confeti(baile < 1 ? 26 : 12); // en cada salto
    ponerDia(dia, { sueno, gozo, baile, reloj });
    if (dia === metaDia && (!carreraALaVista || !dia && !gozo)) { enMarcha = false; gsap.ticker.remove(correr); }
  };
  const arrancar = () => { if (!enMarcha) { enMarcha = true; gsap.ticker.add(correr); } };
  const irAlDia = ({ progress }) => {
    metaDia = progress > .5 ? 40 : 0;
    if (dia !== metaDia) arrancar();
  };
  ponerDia(0);
  const pistaRobot = $('.automatizado .via-tiempo'), PAPELITOS = ['#F0500F', '#0E2340', '#FFFFFF', '#0B7A5B', '#E0567A', '#3F8FD0'];
  function confeti(cuantos) {
    const x = $('.robot').getBoundingClientRect().left - pistaRobot.getBoundingClientRect().left + $('.robot').clientWidth / 2;
    for (let i = 0; i < cuantos; i++) {
      const p = document.createElement('i'), lado = (Math.random() - .5) * 190, sube = 34 + Math.random() * 44;
      p.className = 'confeti'; p.style.left = `${x}px`; p.style.background = PAPELITOS[i % PAPELITOS.length];
      pistaRobot.append(p);
      gsap.timeline({ onComplete: () => p.remove() })
        .to(p, { x: lado, rotation: Math.random() * 900 - 450, duration: 1.7, ease: 'power1.out' }, 0)
        .to(p, { y: -sube, duration: .55, ease: 'power2.out' }, 0)
        .to(p, { y: 44, duration: 1.15, ease: 'power1.in' }, .55)
        .to(p, { opacity: 0, duration: .4 }, 1.3);
    }
  }
  alVer($('.carrera'), () => { carreraALaVista = true; if (dia) arrancar(); }, () => { carreraALaVista = false; });
  ScrollTrigger.create({ trigger: '.carrera', start: () => rango($('.carrera'))[0], end: () => rango($('.carrera'))[1], onUpdate: irAlDia, onRefresh: irAlDia });

  // El contador sube una sola vez y no depende del scroll: a medio camino mostraría un dato equivocado
  const cuenta = { n: 0 };
  ScrollTrigger.create({ trigger: '#cuenta', start: 'top 80%', once: true, onEnter: () => gsap.to(cuenta, {
    n: 1000, duration: 1.6, ease: 'power2.out', onUpdate: () => { $('#cuenta').textContent = Math.round(cuenta.n).toLocaleString('es-CO', { useGrouping: 'always' }); },
  }) });
  // Un caso pasa por las tres pantallas de la aplicación
  const ir = (izq, arriba) => ({ left: izq, top: arriba, duration: .6, ease: 'power2.inOut' });
  conCalma($('.pantallas'), linea()
    .fromTo('.pantalla', { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .14, ease: 'power3.out' }, 0)
    .fromTo('.registrar i', { scaleX: 0 }, { scaleX: 1, duration: .35, stagger: .16, ease: 'power2.out' }, .6)
    .fromTo('.registrar u', { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, duration: .3, ease: 'back.out(2)' }, 1.1)
    .fromTo('.viajero', { opacity: 0, left: '16%', top: '56%' }, { opacity: 1, duration: .15 }, 1.35)
    .to('.viajero', ir('50%', '36%'), 1.45)
    .fromTo('.aprobar i', { scaleX: 0 }, { scaleX: 1, duration: .3, stagger: .12, ease: 'power2.out' }, 1.8)
    .fromTo('.aprobar path', { strokeDasharray: '0 1' }, { strokeDasharray: '1 0', duration: .6, ease: 'sine.inOut' }, 2.05)
    .fromTo('.aprobar em', { scale: .5, opacity: 0 }, { scale: 1, opacity: 1, duration: .3, ease: 'back.out(2.2)' }, 2.55)
    .to('.viajero', ir('94%', '76%'), 2.75)
    .to('.viajero', { opacity: 0, duration: .15 }, 3.3)
    .fromTo('.consultar i', { scaleY: 0 }, { scaleY: 1, duration: .45, stagger: .1, ease: 'back.out(1.5)' }, 2.95), {
      ritmo: .62, sigue: () => suave()
        .to('.registrar u', { scale: 1.07, duration: .5, yoyo: true, repeat: 1 }, 0)
        .to('.aprobar em', { scale: 1.16, duration: .5, yoyo: true, repeat: 1 }, .9)
        .to('.consultar i', { scaleY: .86, duration: .6, stagger: .12, yoyo: true, repeat: 1 }, 1.8),
    });
  $$('.cambios li').forEach((li, k) => {
    const en = k * .16, icono = $('path', li);
    conCalma(li, linea()
      .fromTo($('s', li), { '--t': 0 }, { '--t': 1, duration: .42, ease: 'power2.inOut' }, en + .5)
      .fromTo($('.actual svg', li), { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, duration: .42, ease: 'back.out(1.8)' }, en + .8)
      .fromTo(icono, { strokeDasharray: '0 1' }, { strokeDasharray: '1 0', duration: .9, ease: 'power1.inOut' }, en + .95), { ritmo: .7 });
  });

  // Una animación propia para cada solución
  const escenas = {
    // En cada cambio de estado se marca el paso, la fecha se pone sola y sale un correo
    '.casos': t => ['.hilo p:nth-of-type(1)', '.hilo p:nth-of-type(2)', '.hilo p:nth-of-type(3)'].forEach((p, k) => {
      const en = .2 + k * 1.15, avisos = $$('.buzon b');
      if (k) t.fromTo('.hilo i', { '--hilo': (k - 1) / 2 }, { '--hilo': k / 2, duration: .45, ease: 'sine.inOut', immediateRender: k === 1 }, en - .4);
      t.fromTo(p, { opacity: .38 }, { opacity: 1, duration: .25 }, en)
        .fromTo(p + ' u', { scale: .55 }, { scale: 1, duration: .35, ease: 'back.out(2.4)' }, en)
        .fromTo(p + ' em', { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: .3, ease: 'power3.out' }, en + .2)
        .fromTo($$('.carta')[k], { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .18 }, en + .4)
        .to($$('.carta')[k], { x: 58, y: (1 - k) * 54, scale: .6, duration: .42, ease: 'power2.in' }, en + .58)
        .to($$('.carta')[k], { opacity: 0, duration: .1 }, en + .92)
        .fromTo(avisos[k], { scale: .4, opacity: 0 }, { scale: 1, opacity: 1, duration: .28, ease: 'back.out(2.6)' }, en + .95)
        .fromTo('.sobre', { rotation: 0 }, { rotation: -10, transformOrigin: 'center', duration: .09, yoyo: true, repeat: 1, immediateRender: false }, en + .95);
    }),
    '.firma': t => t.fromTo('.firma path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.7, ease: 'power1.inOut' }, .3)
      .from('.firma .aviso', { scale: .6, opacity: 0, rotation: -12, duration: .4, ease: 'back.out(2)' }),
    '.union': t => t.from('.union .hoja>i', { x: -190, scaleX: .4, opacity: 0, duration: .55, stagger: .16, ease: 'power3.out' }, .3),
    '.revision': t => t.fromTo('.revision b', { top: '0%' }, { top: '100%', duration: 2, ease: 'none' }, .2)
      .from('.revision .mal', { backgroundColor: '#C5D5E4', duration: .15 }, 1.1).from('.revision .aviso', { x: 170, duration: .4, ease: 'power3.out' }, 1.3),
    '.tablero': t => t.fromTo('.columnas i', { height: '0%' }, { height: '100%', duration: .5, stagger: .1, ease: 'back.out(1.3)' }, .2),
    '.escritorio': t => t.from('.escritorio b', { opacity: 0, duration: .01, stagger: .6 }, .6).fromTo('.avance i', { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: 'steps(9)' }, .3),
    '.api': t => t.from('.dato', { left: '16%', opacity: 0, duration: .8, stagger: .3, ease: 'power2.out' }, .3).from('.api .aviso', { opacity: 0, y: -14, duration: .3 }),
    '.sitio': t => t.from('.ventana i', { scale: .6, opacity: 0, duration: .5, stagger: { each: .16, from: 'random' }, ease: 'back.out(1.4)' }, .3).from('.sitio .aviso', { x: 170, duration: .4, ease: 'power3.out' }),
    '.modulos': t => t.from('.menu i', { scaleX: 0, transformOrigin: 'left', duration: .3, stagger: .1 }, .2).from('.piezas i', { scale: .6, opacity: 0, duration: .4, stagger: .1, ease: 'back.out(1.6)' }),
    '.movil': t => t.fromTo('.equipo .sin', { opacity: 1 }, { opacity: 0, duration: .3 }, 1.7).fromTo('.equipo .con-red', { opacity: 0 }, { opacity: 1, duration: .3 }, 1.7)
      .fromTo('.equipo i', { backgroundColor: '#C5D5E4' }, { backgroundColor: '#9CCBEF', duration: .25, stagger: .2 }, 1.9).from('.equipo i', { x: 130, duration: .4, stagger: .3, ease: 'power3.out' }, .3),
    '.caja': t => t.from('.recibo', { yPercent: -100, duration: 1.8, ease: 'steps(9)' }, .2).from('.caja .aviso', { scale: .6, opacity: 0, duration: .4, ease: 'back.out(2)' }),
    '.acceso': t => t.from('.clave i', { scale: .6, opacity: 0, duration: .15, stagger: .2 }, .3).fromTo('.clave', { boxShadow: '0 0 0 0px #0B7A5B' }, { boxShadow: '0 0 0 5px #0B7A5B', duration: .25 }).from('.acceso .aviso', { y: 60, duration: .4, ease: 'back.out(1.6)' }),
    '.diploma': t => t.from('.diploma .hoja', { scaleY: 0, transformOrigin: 'top', duration: .5, ease: 'power3.out' }, .2).from('.diploma .hoja i', { scaleX: 0, transformOrigin: 'left', duration: .3, stagger: .12 }).from('.diploma>b', { scale: 2.4, opacity: 0, duration: .35, ease: 'power3.in' }),
    '.cursos': t => t.from('.cursos i', { y: -230, rotation: -8, duration: .6, stagger: .25, ease: 'bounce.out' }, .2),
    '.idiomas': t => t.from('.idiomas i', { scale: .6, opacity: 0, transformOrigin: i => i ? 'right bottom' : 'left bottom', duration: .45, stagger: .5, ease: 'back.out(1.7)' }, .2),
  };
  // Lo que sigue pasando después, muy suave
  const SIGUE = {
    '.casos': t => t.fromTo('.sobre', { rotation: 0 }, { rotation: -9, transformOrigin: 'center', duration: .14, yoyo: true, repeat: 5 }, 0).fromTo('.buzon b', { scale: 1 }, { scale: 1.2, duration: .35, yoyo: true, repeat: 1 }, .2).fromTo('.hilo em', { y: 0 }, { y: -3, duration: .35, stagger: .22, yoyo: true, repeat: 1 }, 1.2),
    '.firma': t => t.to('.firma path', { strokeDashoffset: 1, duration: .8, ease: 'power1.in' }, 2.4).set('.firma path', { strokeDashoffset: 1 }).fromTo('.firma path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.4, immediateRender: false }).fromTo('.firma .aviso', { scale: 1 }, { scale: 1.08, duration: .3, yoyo: true, repeat: 1 }),
    '.union': t => t.fromTo('.union .hoja>i', { x: 0 }, { x: -7, duration: .45, stagger: .14, yoyo: true, repeat: 1 }, 0).fromTo('.fuentes i', { x: 0 }, { x: 8, duration: .45, stagger: .28, yoyo: true, repeat: 1 }, 0),
    '.revision': t => t.fromTo('.revision b', { top: '0%' }, { top: '100%', duration: 3.4, ease: 'none' }, 0).fromTo('.revision .mal', { scaleX: 1 }, { scaleX: 1.1, transformOrigin: 'left', duration: .3, yoyo: true, repeat: 1 }, 1.4).fromTo('.revision .aviso', { scale: 1 }, { scale: 1.08, duration: .3, yoyo: true, repeat: 1 }, 1.6),
    '.tablero': t => t.fromTo('.columnas i', { height: '100%' }, { height: '88%', duration: .7, stagger: { each: .16, from: 'end' }, yoyo: true, repeat: 1 }, 0),
    '.escritorio': t => t.fromTo('.avance i', { scaleX: 0 }, { scaleX: 1, duration: 3, ease: 'steps(14)' }, 0).fromTo('.escritorio b', { x: 0 }, { x: -5, duration: .3, stagger: .9, yoyo: true, repeat: 1 }, .6),
    '.api': t => t.fromTo('.dato', { x: 0 }, { x: 11, duration: .5, stagger: .18, yoyo: true, repeat: 1 }, 0).fromTo('.nodo', { scale: 1 }, { scale: 1.06, duration: .4, stagger: .7, yoyo: true, repeat: 1 }, 0),
    '.sitio': t => t.fromTo('.ventana i', { scale: 1 }, { scale: .93, duration: .45, stagger: .24, yoyo: true, repeat: 1 }, 0).fromTo('.sitio .aviso', { scale: 1 }, { scale: 1.07, duration: .3, yoyo: true, repeat: 1 }, 1.7),
    '.modulos': t => t.fromTo('.piezas i', { y: 0 }, { y: -5, duration: .4, stagger: .16, yoyo: true, repeat: 1 }, 0).fromTo('.menu i', { x: 0 }, { x: 6, duration: .35, stagger: .22, yoyo: true, repeat: 1 }, 0),
    '.movil': t => t.to('.equipo .sin', { opacity: 1, duration: .4 }, 0).to('.equipo .con-red', { opacity: 0, duration: .4 }, 0).to('.equipo i', { backgroundColor: '#C5D5E4', duration: .35, stagger: .1 }, .2)
      .to('.equipo .sin', { opacity: 0, duration: .4 }, 2.6).to('.equipo .con-red', { opacity: 1, duration: .4 }, 2.6).to('.equipo i', { backgroundColor: '#9CCBEF', duration: .35, stagger: .25 }, 2.8),
    '.caja': t => t.fromTo('.recibo', { y: 0 }, { y: -9, duration: .5, ease: 'steps(3)', yoyo: true, repeat: 1 }, 0).fromTo('.recibo i', { x: 0 }, { x: 4, duration: .3, stagger: .15, yoyo: true, repeat: 1 }, .6).fromTo('.caja .aviso', { scale: 1 }, { scale: 1.08, duration: .3, yoyo: true, repeat: 1 }, 1.6),
    '.acceso': t => t.fromTo('.clave i', { y: 0 }, { y: -6, duration: .28, stagger: .11, yoyo: true, repeat: 1 }, 0).fromTo('.acceso .aviso', { scale: 1 }, { scale: 1.07, duration: .3, yoyo: true, repeat: 1 }, 1.2),
    '.diploma': t => t.fromTo('.diploma>b', { rotation: 0 }, { rotation: 18, duration: .6, yoyo: true, repeat: 1 }, 0),
    '.cursos': t => t.fromTo('.cursos i', { x: 0 }, { x: 7, duration: .5, stagger: .2, yoyo: true, repeat: 1 }, 0),
    '.idiomas': t => t.fromTo('.idiomas i', { y: 0 }, { y: -7, duration: .4, stagger: .8, yoyo: true, repeat: 1 }, 0),
  };
  for (const [sel, armar] of Object.entries(escenas)) {
    const tl = linea(), tarjeta = $(sel).parentElement;
    armar(tl);
    // Las tarjetas empiezan una detrás de otra, para alcanzar a verlas todas
    conCalma(tarjeta, tl, { ritmo: sel === '.casos' ? .72 : .5, espera: dividida.matches ? $$('article', tarjeta.parentElement).indexOf(tarjeta) * .55 : 0, sigue: () => { const t = suave(); SIGUE[sel](t); return t; } });
  }

  // El tronco sale del título; cuando pasa por cada rama, su caja se programa línea por línea, se compila y queda el texto.
  // Corre una sola vez: así el texto no desaparece al subir y bajar
  const alLlegar = (el, tl) => ScrollTrigger.create({
    trigger: el, once: true, onEnter: () => tl.play(),
    start: () => porBloques.matches ? posicion($('#experiencia')) - altoBloque() * .4 : el.getBoundingClientRect().top + scrollY - innerHeight * .86,
  });
  const FUENTES = [
    "app = PowerApps.nueva()\napp.formulario(casos)\nflujo.al_guardar(app)\nflujo.avisar(equipo)",
    "antes = semanas(4)\npasos = unir(revisar, firmar)\npasos.automatizar()\nahora = semanas(2)",
    "import pandas as pd\ndatos = pd.concat(fuentes)\ndatos = validar(datos)\ndatos.to_excel('reporte')",
    "SELECT sitio, SUM(total)\nFROM avances GROUP BY sitio\napi.consultar('/avances')\ntablero.refrescar()",
    "function mi_plugin() {\n  registrar('servicio');\n  mostrar('inicio');\n}",
    "git switch -c instalador\npytest -q\ngit merge instalador\nempaquetar('escritorio')",
    "reglas = leer('criterios')\nfor doc in documentos:\n  ia.revisar(doc, reglas)\nmarcar(inconsistencias)",
    "requisitos.levantar()\nsprint.planear()\nequipo.entregar(avance)\ngerencia.presentar(avance)",
  ];
  const colorear = l => l.replace(/('[^']*')|\b(import|as|for|in|SELECT|FROM|GROUP|BY|function|git)\b|([\w]+)(?=\()/g, (t, cadena, clave) => `<${cadena ? 's' : clave ? 'em' : 'b'}>${t}</${cadena ? 's' : clave ? 'em' : 'b'}>`);
  const RECORRE = 4.4, enFila = camino.enFila;
  alLlegar($('.arbol'), linea()
    .fromTo(origen, { attr: { r: 0 } }, { attr: { r: enFila ? 8 : 0 }, duration: .35, ease: 'back.out(2.4)' }, 0)
    .fromTo(tronco, { strokeDasharray: '0 1' }, { strokeDasharray: '1 0', duration: enFila ? RECORRE : 1.4, ease: 'none' }, .15)
    .fromTo(meta, { attr: { r: 0 } }, { attr: { r: 6 }, duration: .3, ease: 'back.out(2.4)' }, enFila ? RECORRE + .1 : 0)
    .add(() => { escenaDev.lista = true; }, enFila ? RECORRE + .5 : .6));
  logros.forEach((li, i) => {
    const flor = $('.flor', li), codigo = document.createElement('pre');
    codigo.className = 'fuente'; codigo.setAttribute('aria-hidden', 'true');
    codigo.innerHTML = FUENTES[i].split('\n').map(l => `<span>${colorear(l)}</span>`).join('');
    flor.append(codigo);
    const x = +brotes[i].getAttribute('cx'), en = enFila ? .15 + RECORRE * (camino.vertical + x - 32 - camino.x0) / camino.total + (i > 3 ? .3 : 0) : .1;
    alLlegar(li, linea()
      .fromTo(ramas[i], { strokeDasharray: '0 1' }, { strokeDasharray: '1 0', duration: .4, ease: 'sine.inOut' }, en)
      .fromTo(brotes[i], { attr: { r: 0 }, opacity: 0 }, { attr: { r: 8 }, opacity: 1, duration: .3, ease: 'back.out(2.4)' }, en + .3)
      .fromTo(flor, { opacity: 0 }, { opacity: 1, duration: .15, clearProps: 'opacity' }, en + .42)
      .fromTo(flor, { clipPath: 'inset(0 0 78% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1, ease: 'steps(4)', clearProps: 'clipPath' }, en + .42)
      .fromTo($$('span', codigo), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .3, stagger: .26, ease: 'steps(16)' }, en + .5)
      .fromTo($('.compila', li), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: .5, ease: 'power1.inOut' }, en + 1.65)
      .add(() => codigo.classList.add('compilado'), en + 2.15)
      .fromTo(codigo, { '--sube': '0%' }, { '--sube': '100%', duration: .5, ease: 'power2.inOut' }, en + 2.4)
      .to($('.compila', li), { opacity: 0, duration: .3 }, en + 2.7)
      .add(() => codigo.remove(), en + 2.95));
  });

  // Experiencia y habilidades: una animación por lado
  const porLado = {
    experiencia: {
      teleco: linea().fromTo('.onda .base', { strokeDasharray: '0 1' }, { strokeDasharray: '1 0', duration: 1.8, ease: 'none' })
        .fromTo('.eje button', { scaleX: 0 }, { scaleX: 1, duration: .35, stagger: .26, ease: 'power2.out' }, .1)
        .fromTo('.empleos li', { x: 18 }, { x: 0, duration: .45, stagger: .26, ease: 'power3.out' }, .1),
    },
    habilidades: Object.fromEntries(LADOS.map(l => [l, linea()
      .fromTo(`#habilidades .lado[data-lado=${l}] kbd`, { '--z': '0px' }, { '--z': '6px', duration: .12, stagger: .05, repeat: 1, yoyo: true }, .2)])),
  };
  sincronizar($('#habilidades .lado[data-lado=desarrollo] .contenido-lado'), porLado.habilidades.desarrollo, 1.6);
  alCambiar.push((sec, lado) => {
    if (!dividida.matches) gsap.fromTo($(`.lado[data-lado=${lado}] .contenido-lado`, sec), { xPercent: lado === 'teleco' ? -20 : 20, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .6, ease: 'power3.out', clearProps: 'all' });
    if (lado === 'teleco') porLado[sec.id].teleco.play(); // la primera vez que se abre; después queda terminada
    ScrollTrigger.refresh();
  });
  sincronizar($('.robot-grande'), linea().fromTo('.robot-grande', { x: 160 }, { x: 0, duration: 1, ease: 'power3.out' }));
  // Robot de Contacto: respira, saluda con la carta y cambia de expresión mientras la sección está a la vista
  const robot = $('.robot-grande'), cara = $('.cara-robot', robot), gestos = $$('[data-gesto]', cara), pupilas = $('.pupilas', cara);
  let gesto = 'feliz', despierto = false, turnoGesto;
  function poner(nuevo) {
    if (nuevo === gesto) return;
    gesto = nuevo;
    gsap.timeline()
      .to(cara, { scaleY: .06, svgOrigin: '27 18.5', duration: .09, ease: 'power2.in', overwrite: true }) // parpadea y cambia
      .add(() => gestos.forEach(g => g.classList.toggle('visto', g.dataset.gesto === nuevo)))
      .to(cara, { scaleY: 1, svgOrigin: '27 18.5', duration: .22, ease: 'back.out(2)' });
    const salto = { sorpresa: -4, amor: -3 }[nuevo];
    if (salto) gsap.fromTo('.cuerpo-robot', { y: 0 }, { y: salto, duration: .16, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: true });
    if (nuevo === 'pensando') gsap.fromTo('.cabeza-robot', { rotation: 0, svgOrigin: '27 30' }, { rotation: 7, svgOrigin: '27 30', duration: .4, yoyo: true, repeat: 1, repeatDelay: 1, ease: 'sine.inOut' });
  }
  // En la mano va mostrando con qué trabaja; cada cosa trae su expresión
  const objetos = $$('[data-objeto]', robot), GESTO_DE = { correo: 'feliz', portatil: 'codigo', redes: 'atento', codigo: 'guino', ram: 'sorpresa', grafica: 'feliz', pagina: 'amor', base: 'atento', antena: 'guino', idea: 'pensando' };
  $('.chispas', robot).innerHTML = ['#F0500F', '#FFFFFF', '#FFC65C', '#0E2340', '#0B7A5B', '#FFFFFF', '#F0500F', '#FFC65C'].map(c => `<circle r="0" fill="${c}"/>`).join('');
  const chispas = $$('.chispas circle', robot);
  let enMano = 0;
  function mostrarObjeto(n) {
    enMano = n % objetos.length;
    const nuevo = objetos[enMano];
    gsap.timeline()
      .to('.en-mano', { scale: 0, rotation: -50, svgOrigin: '0 0', duration: .2, ease: 'power2.in', overwrite: true })
      .add(() => { objetos.forEach(o => o.classList.toggle('visto', o === nuevo)); poner(GESTO_DE[nuevo.dataset.objeto]); })
      .fromTo('.en-mano', { scale: 0, rotation: 40, svgOrigin: '0 0' }, { scale: 1, rotation: 0, svgOrigin: '0 0', duration: .55, ease: 'back.out(2)' })
      .fromTo(chispas, { attr: { cx: 0, cy: 0, r: 1.7 } }, { attr: { cx: k => Math.cos(k * Math.PI / 4) * 20, cy: k => Math.sin(k * Math.PI / 4) * 20, r: 0 }, duration: .6, ease: 'power2.out' }, .2);
  }
  function siguienteGesto(espera = 2.1) {
    turnoGesto?.kill();
    turnoGesto = gsap.delayedCall(espera + Math.random() * .8, () => {
      mostrarObjeto(enMano + 1);
      siguienteGesto();
    });
  }
  const vaiven = gsap.timeline({ paused: true, repeat: -1, yoyo: true, defaults: { duration: 1.5, ease: 'sine.inOut' } })
    .fromTo('.brazo-carta', { rotation: -20, svgOrigin: '40 37' }, { rotation: 4, svgOrigin: '40 37', duration: .75, yoyo: true, repeat: 1 }, 0)
    .fromTo('.luz-antena', { attr: { r: 3 } }, { attr: { r: 4.2 } }, 0)
    .fromTo('.robot-grande .rueda', { attr: { r: 3.2 } }, { attr: { r: 3.7 }, stagger: .15, duration: 1.2 }, 0);
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === despierto) return;
    despierto = e.isIntersecting;
    robot.classList.toggle('despierto', despierto);
    if (despierto) { vaiven.play(); siguienteGesto(1.2); } else { vaiven.pause(); turnoGesto?.kill(); }
  }, { threshold: .35 }).observe(robot);
  addEventListener('pointermove', e => { // los ojos siguen al mouse
    if (!despierto || e.pointerType !== 'mouse') return;
    const c = robot.getBoundingClientRect(), x = e.clientX - c.left - c.width / 2, y = e.clientY - c.top - c.height * .3, d = Math.hypot(x, y) || 1;
    gsap.to(pupilas, { x: x / d * 2.4, y: y / d * 1.6, duration: .3, overwrite: true });
  }, { passive: true });
  $('#copiar').addEventListener('click', () => { mostrarObjeto(0); gsap.delayedCall(.3, () => poner('amor')); siguienteGesto(2.8); });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

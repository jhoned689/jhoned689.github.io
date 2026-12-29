// Robot de Contacto: dos brazos articulados, cabeza que sigue al mouse, orugas que ruedan y un tablero en el pecho.
// Todo sale de la postura E: las animaciones cambian E y pintar() acomoda las piezas.
window.robotGrande = (() => {
  const svg = document.querySelector('.robot-grande');
  if (!svg) return;
  const $ = s => svg.querySelector(s), $$ = s => [...svg.querySelectorAll(s)], rad = Math.PI / 180, n = v => v.toFixed(2);
  const E = { x: 0, baja: 0, tronco: 0, cabeza: 0, mx: 0, my: 0, dx: 107, dy: 68, ix: 13, iy: 36, li: -1, ola: 0, oy: 0, og: 0, oe: 1, carga: .7, antena: 0 };
  const P = Object.fromEntries(['base', 'cinta', 'cintura', 'torso', 'cabeza', 'antena', 'bola', 'rostro', 'oreja-i', 'oreja-d', 'brillo', 'brazo-i', 'brazo-d', 'mano-i', 'mano-d', 'cosa', 'carga', 'sombra-robot'].map(k => [k, $('.' + k)]));
  const ruedas = $$('.rueda'), objetos = $$('[data-objeto]'), gestos = $$('[data-gesto]'), chispas = $('.chispas'), cara = $('.cara-robot');
  const poner = (el, k, v) => el.setAttribute(k, v);
  const rotar = (x, y, cx, cy, g) => { const c = Math.cos(g * rad), s = Math.sin(g * rad); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
  // Codo de un brazo de dos tramos iguales; lado dice hacia dónde se dobla
  const codo = (x0, y0, x1, y1, largo, lado) => {
    const d = Math.min(largo * 1.98, Math.hypot(x1 - x0, y1 - y0)) || 1, h = Math.sqrt(largo * largo - d * d / 4), a = Math.atan2(y1 - y0, x1 - x0);
    return [x0 + Math.cos(a) * d / 2 - Math.sin(a) * h * lado, y0 + Math.sin(a) * d / 2 + Math.cos(a) * h * lado];
  };
  function brazo(g, hx, hy, mx, my, lado) {
    const [cx, cy] = codo(hx, hy, mx, my, 17, lado), [linea, tubo, union, hombro] = g.children;
    for (const l of [linea, tubo]) poner(l, 'd', `M${n(hx)} ${n(hy)}L${n(cx)} ${n(cy)}L${n(mx)} ${n(my)}`);
    poner(union, 'cx', n(cx)); poner(union, 'cy', n(cy)); poner(hombro, 'cx', n(hx)); poner(hombro, 'cy', n(hy));
    return Math.atan2(my - cy, mx - cx) / rad;
  }
  function pintar(t = 0, rodado = 0) {
    const alto = E.baja + Math.sin(t * 1.9) * .6, ola = Math.sin(t * 7) * E.ola, mueve = E.x;
    poner(P.base, 'transform', `translate(${n(mueve)} 0)`);
    ruedas.forEach(r => poner(r, 'transform', `rotate(${n((mueve + rodado) / 5 / rad)} ${r.dataset.x} 101)`));
    poner(P.cinta, 'stroke-dashoffset', n(-(mueve + rodado)));
    poner(P['sombra-robot'], 'transform', `translate(${n(mueve)} 0)`);
    poner(P.cintura, 'd', `M${n(56 + mueve)} 95V${n(85 + alto)}`);
    poner(P.torso, 'transform', `translate(${n(mueve)} ${n(alto)}) rotate(${n(E.tronco)} 56 88)`);
    const [kx, ky] = rotar(56, 50, 56, 88, E.tronco), giro = E.tronco * .5 + E.cabeza;
    poner(P.cabeza, 'transform', `translate(${n(mueve + kx - 56)} ${n(alto * 1.25 + ky - 50)}) rotate(${n(giro)} 56 49)`);
    // La cabeza gira un poco: la cara se corre hacia donde mira y las orejas al contrario
    poner(P.rostro, 'transform', `translate(${n(E.mx * 3.2)} ${n(E.my * 2)})`);
    poner(P['oreja-i'], 'transform', `translate(${n(E.mx * 1.8)} 0)`); poner(P['oreja-d'], 'transform', `translate(${n(E.mx * 1.8)} 0)`);
    poner(P.brillo, 'transform', `translate(${n(-E.mx * 2)} 0)`);
    const [ax, ay] = rotar(56, -5, 56, 11, E.antena);
    poner(P.antena, 'd', `M56 12Q56 3 ${n(ax)} ${n(ay)}`); poner(P.bola, 'transform', `translate(${n(ax)} ${n(ay)})`);
    const hombro = x => { const p = rotar(x, 61, 56, 88, E.tronco); return [p[0] + mueve, p[1] + alto]; };
    const ix = E.ix + mueve + ola * 3.4, iy = E.iy + alto + Math.abs(ola) * .8, dx = E.dx + mueve, dy = E.dy + alto * .6;
    const gi = brazo(P['brazo-i'], ...hombro(34), ix, iy, E.li); brazo(P['brazo-d'], ...hombro(78), dx, dy, 1);
    poner(P['mano-i'], 'transform', `translate(${n(ix)} ${n(iy)}) rotate(${n(P['mano-i'].dataset.forma === 'pulgar' ? 0 : gi + ola * 12)})`);
    poner(P['mano-d'], 'transform', `translate(${n(dx)} ${n(dy)})`);
    poner(P.cosa, 'transform', `translate(${n(dx)} ${n(dy - 15.5 + E.oy)}) rotate(${n(E.og)}) scale(${n(Math.max(.001, E.oe * 1.18))})`);
    poner(P.carga, 'width', n(19 * E.carga));
    svg.classList.toggle('completo', E.carga > .99);
  }
  pintar();
  const ver = (lista, clave, valor) => lista.forEach(e => e.classList.toggle('visto', e.dataset[clave] === valor));
  ver(objetos, 'objeto', 'correo'); ver(gestos, 'gesto', 'feliz');

  // Con cada objeto cambia la cara y lo que hace el otro brazo
  const POSES = {
    saluda: { ix: 9, iy: 37, li: -1, ola: 1, tronco: -2, cabeza: -5 }, celebra: { ix: 8, iy: 34, li: -1, ola: .7, tronco: 0, cabeza: 0 }, pulgar: { ix: 9, iy: 57, li: -1, ola: 0, tronco: 2, cabeza: 5 },
    cintura: { ix: 27, iy: 84, li: 1, ola: 0, tronco: 3, cabeza: 3 }, piensa: { ix: 35, iy: 50, li: -1, ola: 0, tronco: -3, cabeza: -8 }, tablero: { ix: 41, iy: 79, li: 1, ola: .22, tronco: 2, cabeza: 4 }, presenta: { ix: 6, iy: 66, li: -1, ola: .15, tronco: 4, cabeza: 6 },
  };
  const GUION = { correo: ['feliz', 'saluda'], portatil: ['codigo', 'tablero'], redes: ['atento', 'presenta'], codigo: ['guino', 'pulgar'], ram: ['sorpresa', 'celebra'], grafica: ['feliz', 'presenta'], pagina: ['amor', 'celebra'], base: ['atento', 'tablero'], antena: ['guino', 'saluda'], idea: ['pensando', 'piensa'] };

  function vivir(entrada) { // entrada(): cuánto se ha corrido todo el robot, para que las orugas rueden al llegar
    chispas.innerHTML = ['#F0500F', '#FFFFFF', '#FFC65C', '#0E2340', '#0B7A5B', '#FFFFFF', '#F0500F', '#FFC65C', '#FFFFFF', '#0E2340'].map(c => `<circle r="0" fill="${c}"/>`).join('');
    const puntos = [...chispas.children];
    let despierto = false, turno, actual = 0, gesto = 'feliz', reloj = 0, junta = 0, vel = 0, antes = 0, empuje = 0, conMouse = 0;
    function gesticular(nuevo) {
      if (nuevo === gesto) return;
      gesto = nuevo;
      gsap.timeline().to(cara, { scaleY: .06, svgOrigin: '27 18.5', duration: .09, ease: 'power2.in', overwrite: true })
        .add(() => ver(gestos, 'gesto', nuevo)).to(cara, { scaleY: 1, svgOrigin: '27 18.5', duration: .24, ease: 'back.out(2)' });
    }
    const parpadear = () => { if (['feliz', 'codigo', 'amor'].includes(gesto)) return; gsap.to(cara, { scaleY: .08, svgOrigin: '27 18.5', duration: .07, yoyo: true, repeat: 1 }); };
    function posar(nombre) {
      const { ix, iy, li, ola, tronco, cabeza } = POSES[nombre], mano = P['mano-i'];
      gsap.to(E, { ola: 0, duration: .15 });
      gsap.to(E, { li, duration: .5, ease: 'sine.inOut' });
      gsap.to(E, { ix, iy, tronco, cabeza, duration: .7, ease: 'back.out(1.4)' });
      gsap.to(E, { ola, duration: .4, delay: .55 });
      gsap.delayedCall(.25, () => { mano.dataset.forma = nombre === 'pulgar' ? 'pulgar' : nombre === 'cintura' ? 'puno' : 'abierta'; });
      if (nombre === 'celebra') gsap.timeline().to(E, { baja: 3, duration: .16, ease: 'power2.out' }).to(E, { baja: -5, duration: .2, ease: 'power2.out' }).to(E, { baja: 0, duration: .5, ease: 'bounce.out' });
      else gsap.to(E, { x: { saluda: -3, presenta: 4, tablero: 0, pulgar: 3, piensa: -2, cintura: 2 }[nombre], duration: 1.1, ease: 'sine.inOut' });
    }
    // Lanza lo que tiene en la mano, se deshace arriba y atrapa lo siguiente
    function cambiar(cual) {
      actual = cual % objetos.length;
      const nuevo = objetos[actual].dataset.objeto, [g, pose] = GUION[nuevo], mirar = (mx, my, duration, cuando) => conMouse ? {} : [E, { mx, my, duration, ease: 'sine.inOut' }, cuando];
      const t = gsap.timeline();
      const mira = (...a) => { const m = mirar(...a); if (Array.isArray(m)) t.to(...m); };
      mira(1, .8, .25, 0); mira(.9, -1, .35, .28); mira(1, .7, .35, .85); mira(0, 0, .5, 1.6);
      t.to(E, { dy: 73, duration: .22, ease: 'power2.out' }, 0).to(E, { dy: 64, duration: .14, ease: 'power2.in' }, .22).to(E, { dy: 68, duration: .3, ease: 'power2.out' }, .36)
        .to(E, { oy: -34, og: 200, duration: .42, ease: 'power2.out' }, .3).to(E, { oe: 0, duration: .14, ease: 'power2.in' }, .6)
        .set(chispas, { attr: { transform: () => `translate(${n(E.dx + E.x)} ${n(E.dy - 49)})` } }, .7)
        .fromTo(puntos, { attr: { cx: 0, cy: 0, r: 2.2 } }, { attr: { cx: k => Math.cos(k * Math.PI / 5) * 17, cy: k => Math.sin(k * Math.PI / 5) * 17, r: 0 }, duration: .6, ease: 'power2.out', immediateRender: false }, .7)
        .add(() => { ver(objetos, 'objeto', nuevo); E.og = -90; }, .74)
        .to(E, { oe: 1, duration: .2, ease: 'back.out(2)' }, .76).to(E, { og: 0, duration: .42, ease: 'sine.out' }, .76).to(E, { oy: 0, duration: .4, ease: 'power2.in' }, .82)
        .to(E, { dy: 74, duration: .12, ease: 'power2.out' }, 1.2).to(E, { dy: 68, duration: .55, ease: 'elastic.out(1,.5)' }, 1.32)
        .add(() => { gesticular(g); posar(pose); }, 1.18)
        .to(E, { carga: 0, duration: .25 }, .2).to(E, { carga: 1, duration: 2.1, ease: 'power1.inOut' }, 1.3);
    }
    function seguir(espera = 4.4) { turno?.kill(); turno = gsap.delayedCall(espera + Math.random() * .8, () => { cambiar(actual + 1); seguir(); }); }
    function cuadro(_, ms) {
      if ((junta += ms) < 14) return;
      const dt = Math.min(.05, junta / 1000), llega = entrada() / (svg.clientWidth / 130 || 1), x = llega + E.x + E.tronco * .6 + E.cabeza * .5;
      junta = 0; reloj += dt;
      empuje += ((x - antes) / dt - empuje) * .3; antes = x; // la antena se queda atrás y rebota
      vel += (-E.antena * 150 - vel * 7 - empuje * 5) * dt; E.antena = Math.max(-38, Math.min(38, E.antena + vel * dt));
      pintar(reloj, llega);
    }
    gsap.to({}, { duration: 3.7, repeat: -1, onRepeat: () => despierto && parpadear() });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting === despierto) return;
      despierto = e.isIntersecting;
      svg.classList.toggle('despierto', despierto);
      if (despierto) { gsap.ticker.add(cuadro); if (!turno) posar('saluda'); seguir(3); } else { gsap.ticker.remove(cuadro); turno?.kill(); }
    }, { threshold: .3 }).observe(svg);
    addEventListener('pointermove', e => { // mira hacia el mouse; si se queda quieto, vuelve a lo suyo
      if (!despierto || e.pointerType !== 'mouse') return;
      const c = svg.getBoundingClientRect(), x = (e.clientX - c.left - c.width * .43) / 340, y = (e.clientY - c.top - c.height * .32) / 260, d = Math.max(1, Math.hypot(x, y));
      gsap.to(E, { mx: x / d, my: y / d, duration: .35, ease: 'power2.out' });
      clearTimeout(conMouse); conMouse = setTimeout(() => { conMouse = 0; gsap.to(E, { mx: 0, my: 0, duration: .8 }); }, 1600);
    }, { passive: true });
    svg.addEventListener('click', () => { gesticular('amor'); posar('celebra'); seguir(3); });
    return { agradecer() { cambiar(0); gsap.delayedCall(1.5, () => { gesticular('amor'); posar('celebra'); }); seguir(5); } };
  }
  return { vivir, pintar, E };
})();

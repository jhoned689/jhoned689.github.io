// Robot de Contacto: dos brazos articulados, cabeza que sigue al mouse, orugas que ruedan y un tablero en el pecho.
// Todo sale de la postura E: las animaciones cambian E y pintar() acomoda las piezas.
window.robotGrande = (() => {
  const svg = document.querySelector('.robot-grande');
  if (!svg) return;
  const $ = s => svg.querySelector(s), $$ = s => [...svg.querySelectorAll(s)], rad = Math.PI / 180, n = v => v.toFixed(2);
  const E = { x: 0, baja: 0, tronco: 0, cabeza: 0, mx: 0, my: 0, dx: 107, dy: 68, ix: 13, iy: 36, li: -1, ola: 0, oy: 0, og: 0, oe: 1, carga: .7, antena: 0,
    ex: 0, ey: 0, eg: 0, pt: 0, pc: 0, pa: 0, fu: 0, re: 1, ver: 1 }; // llegada: corrimiento, giro, piezas sueltas (torso, cabeza), paracaídas, fuego y revelado
  const P = Object.fromEntries(['base', 'cinta', 'cintura', 'torso', 'cabeza', 'antena', 'bola', 'rostro', 'oreja-i', 'oreja-d', 'brillo', 'brazo-i', 'brazo-d', 'mano-i', 'mano-d', 'cosa', 'carga', 'sombra-robot', 'todo', 'paracaidas', 'fuego', 'escaner'].map(k => [k, $('.' + k)]));
  const ruedas = $$('.rueda'), objetos = $$('[data-objeto]'), gestos = $$('[data-gesto]'), chispas = $('.chispas'), llamas = $$('.llama'), corte = $('#revela rect'), cara = $('.cara-robot');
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
  function pintar(t = 0) {
    const rodado = E.ex, altura = Math.max(.3, 1 + E.ey / 130), compila = E.re < 1;
    poner(P.todo, 'transform', `translate(${n(E.ex)} ${n(E.ey)}) rotate(${n(E.eg)} 56 90)`); poner(P.todo, 'opacity', n(E.ver));
    poner(P.paracaidas, 'transform', `translate(56 -10) scale(${n(Math.max(.001, E.pa))}) translate(-56 10)`);
    P.fuego.style.display = E.fu > .02 ? '' : 'none';
    llamas.forEach((l, i) => poner(l, 'transform', `scale(${n(.9 + Math.sin(t * 41 + i) * .1)} ${n(E.fu * (.85 + Math.sin(t * 53 + i * 2) * .2))})`));
    const linea = 118 - E.re * 150;
    poner(corte, 'y', n(compila ? linea : -300)); poner(corte, 'height', compila ? 190 : 600);
    poner(P.todo, 'clip-path', compila ? 'url(#revela)' : 'none');
    poner(P.escaner, 'transform', `translate(0 ${n(linea)})`); P.escaner.style.display = compila && E.re > .01 ? '' : 'none';
    const alto = E.baja + E.pt + Math.sin(t * 1.9) * .6, ola = Math.sin(t * 7) * E.ola, mueve = E.x;
    poner(P.base, 'transform', `translate(${n(mueve)} 0)`);
    ruedas.forEach(r => poner(r, 'transform', `rotate(${n((mueve + rodado) / 5 / rad)} ${r.dataset.x} 101)`));
    poner(P.cinta, 'stroke-dashoffset', n(-(mueve + rodado)));
    poner(P['sombra-robot'], 'transform', `translate(${n(mueve + E.ex + 56 * (1 - altura))} 0) scale(${n(altura)} 1)`); P['sombra-robot'].style.opacity = .16 * E.ver * altura;
    poner(P.cintura, 'd', `M${n(56 + mueve)} 95V${n(Math.max(60, 85 + alto))}`); P.cintura.style.opacity = E.pt < -3 ? 0 : 1;
    poner(P.torso, 'transform', `translate(${n(mueve)} ${n(alto)}) rotate(${n(E.tronco)} 56 88)`);
    const [kx, ky] = rotar(56, 50, 56, 88, E.tronco), giro = E.tronco * .5 + E.cabeza;
    poner(P.cabeza, 'transform', `translate(${n(mueve + kx - 56)} ${n(alto + E.baja * .25 + E.pc + ky - 50)}) rotate(${n(giro)} 56 49)`);
    // La cabeza gira un poco: la cara se corre hacia donde mira y las orejas al contrario
    poner(P.rostro, 'transform', `translate(${n(E.mx * 3.2)} ${n(E.my * 2)})`);
    poner(P['oreja-i'], 'transform', `translate(${n(E.mx * 1.8)} 0)`); poner(P['oreja-d'], 'transform', `translate(${n(E.mx * 1.8)} 0)`);
    poner(P.brillo, 'transform', `translate(${n(-E.mx * 2)} 0)`);
    const [ax, ay] = rotar(56, -5, 56, 11, E.antena);
    poner(P.antena, 'd', `M56 12Q56 3 ${n(ax)} ${n(ay)}`); poner(P.bola, 'transform', `translate(${n(ax)} ${n(ay)})`);
    const hombro = x => { const p = rotar(x, 61, 56, 88, E.tronco); return [p[0] + mueve, p[1] + alto]; };
    const ix = E.ix + mueve + ola * 3.4, iy = E.iy + alto + Math.abs(ola) * .8, dx = E.dx + mueve, dy = E.dy + E.pt + (alto - E.pt) * .6;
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

  function vivir() {
    chispas.innerHTML = ['#F0500F', '#FFFFFF', '#FFC65C', '#0E2340', '#0B7A5B', '#FFFFFF', '#F0500F', '#FFC65C', '#FFFFFF', '#0E2340'].map(c => `<circle r="0" fill="${c}"/>`).join('');
    const puntos = [...chispas.children];
    let despierto = false, turno, actual = 0, gesto = 'feliz', reloj = 0, junta = 0, vel = 0, antes = 0, empuje = 0, conMouse = 0, libre = 0, toque = 0; // libre: hasta cuándo está ocupado con lo que empezó
    function gesticular(nuevo) {
      if (nuevo === gesto) return;
      gesto = nuevo;
      gsap.timeline().to(cara, { scaleY: .06, svgOrigin: '27 18.5', duration: .09, ease: 'power2.in', overwrite: true })
        .add(() => ver(gestos, 'gesto', nuevo)).to(cara, { scaleY: 1, svgOrigin: '27 18.5', duration: .24, ease: 'back.out(2)' });
    }
    const parpadear = () => { if (['feliz', 'codigo', 'amor'].includes(gesto)) return; gsap.to(cara, { scaleY: .08, svgOrigin: '27 18.5', duration: .07, yoyo: true, repeat: 1 }); };
    function posar(nombre) {
      const { ix, iy, li, ola, tronco, cabeza } = POSES[nombre], mano = P['mano-i'];
      gsap.killTweensOf(E, 'ix,iy,li,ola,tronco,cabeza,x,baja'); // sigue desde donde va, sin pelear con la postura anterior
      gsap.to(E, { ola: 0, duration: .15 });
      gsap.to(E, { li, duration: .5, ease: 'sine.inOut' });
      gsap.to(E, { ix, iy, tronco, cabeza, duration: .7, ease: 'back.out(1.4)' });
      gsap.to(E, { ola, duration: .4, delay: .55 });
      gsap.delayedCall(.25, () => { mano.dataset.forma = nombre === 'pulgar' ? 'pulgar' : nombre === 'cintura' ? 'puno' : 'abierta'; });
      if (nombre === 'celebra') gsap.timeline().to(E, { baja: 3, duration: .16, ease: 'power2.out' }).to(E, { baja: -5, duration: .2, ease: 'power2.out' }).to(E, { baja: 0, duration: .5, ease: 'bounce.out' });
      else gsap.to(E, { baja: 0, x: { saluda: -3, presenta: 4, tablero: 0, pulgar: 3, piensa: -2, cintura: 2 }[nombre], duration: 1.1, ease: 'sine.inOut' });
    }
    // Lanza lo que tiene en la mano, se deshace arriba y atrapa lo siguiente
    function cambiar(cual) {
      actual = cual % objetos.length; libre = reloj + 2.3;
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
      const dt = Math.min(.05, junta / 1000), x = E.ex + E.x + E.tronco * .6 + E.cabeza * .5;
      junta = 0; reloj += dt;
      empuje += ((x - antes) / dt - empuje) * .3; antes = x; // la antena se queda atrás y rebota
      vel += (-E.antena * 150 - vel * 7 - empuje * 5) * dt; E.antena = Math.max(-38, Math.min(38, E.antena + vel * dt));
      pintar(reloj);
    }
    gsap.to({}, { duration: 3.7, repeat: -1, onRepeat: () => despierto && parpadear() });
    // Cada vez que se baja hasta él llega de otra forma. En pantallas pequeñas entra de más cerca
    const QUIETO = { ex: 0, ey: 0, eg: 0, pt: 0, pc: 0, pa: 0, fu: 0, re: 1, ver: 1, tronco: 0, cabeza: 0, baja: 0, x: 0, oe: 1, oy: 0, og: 0, dy: 68, ola: 0 };
    const aterriza = (l, en) => l.to(E, { baja: 7, duration: .12, ease: 'power2.out' }, en).to(E, { baja: 0, duration: .7, ease: 'elastic.out(1,.45)' }, en + .12);
    const LLEGADAS = [
      // Rodando: derrapa y frena
      (l, k) => l.fromTo(E, { ex: 150 * k }, { ex: 0, duration: 1.4, ease: 'power3.out' }, 0).fromTo(E, { tronco: -10, cabeza: -6 }, { tronco: 9, cabeza: 8, duration: .8, ease: 'sine.inOut' }, .2)
        .to(E, { tronco: 0, cabeza: 0, duration: .8, ease: 'elastic.out(1,.5)' }, 1.05),
      // En paracaídas
      (l, k) => aterriza(l.fromTo(E, { ey: -150 * k, pa: 1 }, { ey: 0, duration: 2.3, ease: 'sine.in' }, 0).to(E, { keyframes: { eg: [-10, 9, -6, 4, 0] }, duration: 2.3, ease: 'sine.inOut' }, 0), 2.3)
        .to(E, { pa: 0, duration: .35, ease: 'power2.in' }, 2.35),
      // Volando, con propulsores
      (l, k) => aterriza(l.fromTo(E, { ex: 125 * k, eg: -16, fu: 1 }, { ex: 0, eg: 0, duration: 1.6, ease: 'power2.out' }, 0).fromTo(E, { ey: -100 * k }, { ey: -20, duration: 1.5, ease: 'power2.inOut' }, 0)
        .to(E, { fu: .6, duration: .3 }, 1.6).to(E, { ey: 0, duration: .5, ease: 'power1.in' }, 1.85), 2.35).to(E, { fu: 0, duration: .12 }, 2.3),
      // Por piezas: llegan las orugas, cae el cuerpo y al final la cabeza
      (l, k) => aterriza(aterriza(l.fromTo(E, { ex: 130 * k, pt: -170 * k, pc: -80, oe: 0 }, { ex: 0, duration: 1, ease: 'power3.out' }, 0).to(E, { pt: 0, duration: .55, ease: 'power2.in' }, .85), 1.4)
        .to(E, { pc: 0, duration: .45, ease: 'power2.in' }, 1.7), 2.25).to(E, { oe: 1, duration: .5, ease: 'back.out(2)' }, 2.4),
      // Compilado: se dibuja de abajo hacia arriba
      l => l.fromTo(E, { re: 0 }, { re: 1, duration: 1.8, ease: 'sine.inOut' }, 0).to(E, { baja: -4, duration: .18, yoyo: true, repeat: 1, ease: 'power2.out' }, 1.85),
    ];
    let llegada, vez = 0;
    function esconder() { llegada?.kill(); turno?.kill(); gsap.killTweensOf(E); Object.assign(E, QUIETO, { ver: 0 }); gsap.ticker.remove(cuadro); pintar(reloj); }
    function llegar() {
      Object.assign(E, QUIETO, { ver: 0, ix: 27, iy: 84, li: 1 }); P['mano-i'].dataset.forma = 'abierta';
      const l = llegada = gsap.timeline({ onComplete: () => { posar('saluda'); gesticular('feliz'); seguir(3); } });
      const ancha = innerWidth > 1100, lista = ancha ? LLEGADAS : [LLEGADAS[0], LLEGADAS[2], LLEGADAS[4]]; // en el celular, solo las que no pasan sobre los botones
      lista[vez++ % lista.length](l, ancha ? 1 : .32);
      l.fromTo(E, { ver: 0 }, { ver: 1, duration: .25, ease: 'none' }, 0);
      antes = E.ex; vel = empuje = 0; libre = reloj + l.duration() + .3;
      gsap.ticker.add(cuadro);
    }
    esconder();
    new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= .3 && !despierto) { despierto = true; svg.classList.add('despierto'); llegar(); }
      else if (!e.isIntersecting && despierto) { despierto = false; svg.classList.remove('despierto'); esconder(); }
    }, { threshold: [0, .3] }).observe(svg);
    addEventListener('pointermove', e => { // mira hacia el mouse; si se queda quieto, vuelve a lo suyo
      if (!despierto || e.pointerType !== 'mouse') return;
      const c = svg.getBoundingClientRect(), x = (e.clientX - c.left - c.width * .43) / 340, y = (e.clientY - c.top - c.height * .32) / 260, d = Math.max(1, Math.hypot(x, y));
      gsap.to(E, { mx: x / d, my: y / d, duration: .35, ease: 'power2.out' });
      clearTimeout(conMouse); conMouse = setTimeout(() => { conMouse = 0; gsap.to(E, { mx: 0, my: 0, duration: .8 }); }, 1600);
    }, { passive: true });
    // Al tocarlo siempre rebota la antena; si está ocupado termina lo suyo, y si no, reacciona distinto cada vez
    const REACCIONES = [['amor', 'celebra'], ['guino', 'pulgar'], ['sorpresa', 'saluda']];
    svg.addEventListener('click', () => {
      vel += toque % 2 ? -260 : 260;
      if (!despierto || reloj < libre) return;
      const [g, pose] = REACCIONES[toque % 3] ?? [];
      if (++toque % 4 === 0) { cambiar(actual + 1); return seguir(5); }
      libre = reloj + 1.9;
      gesticular(g); posar(pose);
      if (turno && turno.duration() + turno.delay() - turno.totalTime() < 2.4) seguir(2.6);
    });
    return { agradecer() { if (reloj < libre) return gesticular('amor'); cambiar(0); libre = reloj + 3.6; gsap.delayedCall(1.7, () => { gesticular('amor'); posar('celebra'); }); seguir(5.4); } };
  }
  return { vivir, pintar, E };
})();

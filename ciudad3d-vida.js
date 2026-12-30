// Vida de la ciudad 3D: carritos que se reprograman al tocarlos y edificios a los que el código les resuelve los problemas.
window.darVida = ({ T, isla, camara, cuerpos, geo, mensajes, puntoMensaje, brillo, COLOR, ALTO_TORRE, pedir, mitad, fundir, columnas, uCrece, bosque }) => {
  const alAzar = lista => lista[Math.floor(Math.random() * lista.length)];
  const tiempo = extra => gsap.timeline({ onUpdate: pedir, ...extra });

  // ---------- Carritos: van por las calles en anillo, cada sentido en su carril
  const ANILLOS = [[3.95, 2, .5], [5.95, 3, .62], [7.85, 4, .74]], TINTES = ['#F0500F', '#FFC65C', '#FFFFFF', '#7FD8B0', '#FFB3C7'];
  const formas = {
    cuerpo: new T.BoxGeometry(.5, .13, .24).translate(0, .125, 0), cabina: new T.BoxGeometry(.26, .12, .2).translate(-.03, .245, 0),
    llanta: new T.CylinderGeometry(.06, .06, .27, 14).rotateX(Math.PI / 2), farol: new T.BoxGeometry(.02, .05, .17).translate(.255, .135, 0),
  };
  const vidrio = new T.MeshLambertMaterial({ color: COLOR.tinta }), caucho = new T.MeshLambertMaterial({ color: '#0A1322' }), luz = new T.MeshBasicMaterial({ color: '#FFF3D6' });
  const carros = [];
  ANILLOS.forEach(([r, cuantos, vel], a) => {
    for (let i = 0; i < cuantos; i++) {
      const malla = new T.Group(), pintura = new T.MeshLambertMaterial({ color: TINTES[carros.length % TINTES.length] });
      malla.add(new T.Mesh(formas.cuerpo, pintura), new T.Mesh(formas.cabina, vidrio), new T.Mesh(formas.farol, luz));
      [-.15, .15].forEach(x => { const l = new T.Mesh(formas.llanta, caucho); l.position.set(x, .06, 0); malla.add(l); });
      const sentido = (a + i) % 2 ? 1 : -1;
      const c = { malla, pintura, r, vel, sentido, carril: sentido * .14, ang: i / cuantos * Math.PI * 2 + a, y: 0, vuelta: 0, cabeceo: 0, tam: 0, ocupado: false };
      isla.add(malla); carros.push(c);
    }
  });
  // El carrito de correo: furgón blanco con un sobre a cada lado
  const hojaSobre = document.createElement('canvas'), ps = hojaSobre.getContext('2d');
  hojaSobre.width = 96; hojaSobre.height = 64;
  ps.fillStyle = '#fff'; ps.fillRect(0, 0, 96, 64); ps.strokeStyle = COLOR.tinta; ps.lineWidth = 7; ps.lineJoin = 'round'; ps.strokeRect(4, 4, 88, 56); ps.beginPath(); ps.moveTo(6, 8); ps.lineTo(48, 38); ps.lineTo(90, 8); ps.stroke();
  const texturaSobre = new T.CanvasTexture(hojaSobre); texturaSobre.colorSpace = T.SRGBColorSpace;
  const correo = (() => {
    const malla = new T.Group(), pintura = new T.MeshLambertMaterial({ color: '#FFFFFF' }), franja = new T.MeshLambertMaterial({ color: COLOR.naranja }), sobre = new T.MeshBasicMaterial({ map: texturaSobre });
    const poner = (g, m, x, y, z, giro = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.rotation.y = giro; malla.add(q); };
    poner(new T.BoxGeometry(.42, .3, .28), pintura, -.08, .22, 0); poner(new T.BoxGeometry(.18, .2, .26), franja, .22, .17, 0); poner(new T.BoxGeometry(.05, .09, .22), vidrio, .295, .22, 0);
    poner(new T.BoxGeometry(.43, .05, .29), franja, -.08, .1, 0); poner(formas.farol, luz, .06, 0, 0);
    [-1, 1].forEach(l => poner(new T.PlaneGeometry(.24, .16), sobre, -.08, .25, l * .146, l < 0 ? Math.PI : 0));
    [-.17, .17].forEach(x => poner(formas.llanta, caucho, x, .06, 0));
    isla.add(malla);
    return { malla, pintura, correo: true, r: 7.85, vel: .74, sentido: 1, carril: .14, ang: 5.14, // por la calle de afuera, que es la más ancha
      y: 0, vuelta: 0, cabeceo: 0, tam: 0, ocupado: false };
  })();
  carros.push(correo);
  // Alas plegadas: solo salen cuando un carro tiene que volver volando
  const alaCarro = new T.BoxGeometry(.2, .025, 1.05), colaCarro = new T.BoxGeometry(.12, .02, .42), timon = new T.BoxGeometry(.13, .18, .025), pala = new T.BoxGeometry(.02, .36, .05), colorAla = new T.MeshLambertMaterial({ color: '#FFFFFF' });
  carros.forEach(c => {
    c.alas = new T.Group();
    [[alaCarro, .02, .3], [colaCarro, -.29, .24], [timon, -.3, .32]].forEach(([g, x, y]) => { const m = new T.Mesh(g, colorAla); m.position.set(x, y, 0); c.alas.add(m); });
    c.helice = new T.Mesh(pala, caucho); c.helice.position.set(.33, .17, 0); c.alas.add(c.helice);
    c.alas.visible = false; c.malla.add(c.alas);
  });
  const ubicar = c => {
    const r = c.r + c.carril;
    c.malla.position.set(Math.sin(c.ang) * r, c.y, Math.cos(c.ang) * r);
    c.malla.rotation.set(0, c.ang + (c.sentido < 0 ? Math.PI : 0) + c.vuelta, c.cabeceo);
    c.malla.scale.setScalar(Math.max(.001, c.tam * 1.35));
  };
  carros.forEach(ubicar);
  tiempo().to(carros, { tam: 1, duration: .6, stagger: .1, ease: 'back.out(1.8)' }, 2.6);

  // Signos de código en los que se deshace un carrito
  const signos = ['{', '}', ';', '<', '>', '0', '1', '(', ')', '=', '#', '/'].map(s => {
    const l = document.createElement('canvas'), p = l.getContext('2d');
    l.width = l.height = 64;
    p.font = '700 52px "Spline Sans Mono", monospace'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillStyle = '#fff'; p.fillText(s, 32, 34);
    const t = new T.CanvasTexture(l); t.colorSpace = T.SRGBColorSpace; return t;
  });
  const desechar = g => g.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); }); // libera la memoria de la tarjeta gráfica
  const TONOS = [COLOR.ambar, COLOR.cielo, COLOR.verde, '#FFFFFF'];
  const crearSignos = (cuantos, tam, cuales = signos) => Array.from({ length: cuantos }, (_, i) => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: cuales[i % cuales.length], color: alAzar(TONOS), transparent: true, opacity: 0, depthWrite: false }));
    s.scale.setScalar(tam); isla.add(s); return s;
  });
  const quitarSignos = lista => lista.forEach(s => { isla.remove(s); s.material.dispose(); });
  const repintar = c => c.pintura.color.set(alAzar(TINTES.filter(t => !c.pintura.color.equals(new T.Color(t)))));
  const sobreCarro = c => () => puntoMensaje(c.malla.position.x, Math.max(0, c.malla.position.y) + .55, c.malla.position.z, .45);
  // Rastro de signos que persigue al carrito
  const estela = c => {
    const lista = crearSignos(14, .36), camino = [];
    return {
      seguir(fuerza) {
        camino.unshift(c.malla.position.clone());
        camino.length = Math.min(camino.length, 90);
        lista.forEach((s, i) => { const p = camino[Math.min(camino.length - 1, 4 + i * 5)]; s.position.set(p.x, p.y + .15 + Math.sin(i * 2.1) * .1, p.z); s.material.opacity = fuerza * (1 - i / 14); });
      },
      quitar: () => quitarSignos(lista),
    };
  };

  // Lo que le puede pasar a un carrito
  const SUCESOS = {
    // Se deshace en código y vuelve en sentido contrario
    reprogramar(c) {
      const nube = crearSignos(16, .46), n = { abre: 0, gira: 0, ver: 0 }, centro = c.malla.position.clone();
      const mover = () => nube.forEach((s, i) => {
        const a = i / nube.length * Math.PI * 2 * 1.62 + n.gira, r = n.abre * (.5 + (i % 4) * .2);
        s.position.set(centro.x + Math.cos(a) * r, .35 + c.y * .6 + n.abre * ((i % 5) * .3), centro.z + Math.sin(a) * r);
        s.material.opacity = n.ver;
      });
      mensajes.decir(sobreCarro(c), enOrden(['carro.reprogramar()', 'ruta.invertir()', 'git revert']), 'ambar', 1.8);
      return tiempo({ onUpdate() { mover(); pedir(); }, onComplete: () => { quitarSignos(nube); c.ocupado = false; } })
        .to(c, { y: .55, vuelta: Math.PI * 2, duration: .8, ease: 'power2.inOut' }, 0)
        .to(c, { tam: 0, duration: .35, ease: 'power2.in' }, .45)
        .to(n, { abre: 1, ver: 1, duration: .55, ease: 'power2.out' }, .4)
        .to(n, { gira: Math.PI * 3, duration: 1.7, ease: 'sine.inOut' }, .4)
        .to(n, { abre: 0, duration: .5, ease: 'power2.in' }, 1.5)
        .to(n, { ver: 0, duration: .2 }, 1.85)
        .add(() => { c.sentido *= -1; c.vuelta = 0; repintar(c); }, 1.85)
        .to(c, { carril: () => -c.carril, duration: .3, ease: 'sine.inOut' }, 1.85)
        .to(c, { tam: 1, duration: .45, ease: 'back.out(2)' }, 1.9)
        .to(c, { y: 0, duration: .5, ease: 'bounce.out' }, 2.05)
        .add(() => mensajes.decir(sobreCarro(c), enOrden(['ruta actualizada', 'ahora voy para allá', 'atajo encontrado']), 'verde', 1.5), 2.2);
    },
    // Despega, le da una vuelta a la torre y aterriza en su calle
    volar(c) {
      const r0 = c.r, humo = estela(c), n = { fuerza: 0 };
      mensajes.decir(sobreCarro(c), enOrden(['carro.volar()', 'modo = "avión"', 'gravedad = 0']), 'cielo', 2.2);
      return tiempo({ onUpdate() { humo.seguir(n.fuerza); pedir(); }, onComplete: () => { humo.quitar(); c.ocupado = false; } })
        .to(c, { y: 4.3, duration: 1.3, ease: 'power2.inOut' }, 0)
        .to(c, { cabeceo: .5, duration: .5, ease: 'sine.out' }, 0).to(c, { cabeceo: 0, duration: .6, ease: 'sine.inOut' }, 1)
        .to(n, { fuerza: 1, duration: .4 }, .1)
        .to(c, { ang: c.ang + c.sentido * Math.PI * 2.1, duration: 4, ease: 'sine.inOut' }, .2)
        .to(c, { r: 4.9, duration: 1.4, ease: 'sine.inOut' }, .7)
        .to(c, { r: r0, duration: 1.3, ease: 'sine.inOut' }, 2.5)
        .to(c, { cabeceo: -.35, duration: .5, ease: 'sine.inOut' }, 3.1).to(c, { cabeceo: 0, duration: .4, ease: 'sine.inOut' }, 4.1)
        .to(c, { y: 0, duration: 1.2, ease: 'power2.inOut' }, 3.2)
        .to(n, { fuerza: 0, duration: .5 }, 3.9)
        .add(() => mensajes.decir(sobreCarro(c), enOrden(['aterrizaje: 200 OK', 'mejor que el trancón', 'vuelo sin errores']), 'verde', 1.7), 4.3);
    },
    // Explota en código y se vuelve a armar con las mismas piezas
    explotar(c) {
      const piezas = crearSignos(30, .42), centro = c.malla.position.clone(), n = { e: 0, ver: 0 };
      const vuelo = piezas.map(() => { const a = Math.random() * Math.PI * 2, v = .6 + Math.random() * 1.9; return [Math.cos(a) * v, 2 + Math.random() * 2.4, Math.sin(a) * v]; });
      const mover = () => piezas.forEach((s, i) => {
        const [x, y, z] = vuelo[i], e = n.e;
        s.position.set(centro.x + x * e, Math.max(.12, .25 + y * e - 2.6 * e * e), centro.z + z * e);
        s.material.opacity = n.ver; s.material.rotation = e * (i % 2 ? 5 : -5);
      });
      mensajes.decir(sobreCarro(c), enOrden(['error 500', 'falta un ;', 'undefined is not a car']), 'naranja', 1.4);
      return tiempo({ onUpdate() { mover(); pedir(); }, onComplete: () => { quitarSignos(piezas); c.ocupado = false; } })
        .to(c, { tam: 1.25, duration: .09, yoyo: true, repeat: 5, ease: 'none' }, 0)
        .to(c, { tam: 0, duration: .08 }, .56)
        .to(n, { ver: 1, duration: .05 }, .56)
        .to(n, { e: 1.5, duration: 1, ease: 'power2.out' }, .56)
        .add(() => { mensajes.decir(() => puntoMensaje(centro.x, .9, centro.z), enOrden(['carro.reconstruir()', 'depurando...', 'git stash pop']), 'ambar', 1.4); repintar(c); }, 1.6)
        .to(n, { e: 0, duration: .75, ease: 'power3.in' }, 2.1)
        .to(n, { ver: 0, duration: .1 }, 2.82)
        .to(c, { tam: 1, duration: .5, ease: 'elastic.out(1,.5)' }, 2.82)
        .add(() => mensajes.decir(sobreCarro(c), enOrden(['como nuevo', 'error corregido', 'pruebas en verde']), 'verde', 1.5), 3.1);
    },
    // Mete turbo por el centro de la calle y deja un rastro de código
    turbo(c) {
      const carril = c.carril, humo = estela(c), n = { fuerza: 0 };
      mensajes.decir(sobreCarro(c), enOrden(['velocidad *= 5', 'carro.optimizar()', 'O(n) → O(1)']), 'rosa', 1.8);
      return tiempo({ onUpdate() { humo.seguir(n.fuerza); pedir(); }, onComplete: () => { humo.quitar(); c.ocupado = false; } })
        .to(c, { carril: 0, y: .12, duration: .35, ease: 'sine.inOut' }, 0)
        .to(n, { fuerza: 1, duration: .3 }, .15)
        .to(c, { cabeceo: .22, duration: .25 }, .1).to(c, { cabeceo: 0, duration: .5 }, .6)
        .to(c, { ang: c.ang + c.sentido * 15 / c.r, duration: 2.8, ease: 'power2.inOut' }, .1)
        .to(n, { fuerza: 0, duration: .5 }, 2.4)
        .to(c, { carril, y: 0, duration: .4, ease: 'sine.inOut' }, 2.6)
        .add(() => mensajes.decir(sobreCarro(c), enOrden(['llegué primero', 'tiempo: 0,2 s', 'caché activada']), 'verde', 1.4), 2.9);
    },
    // Salen tres copias de adentro, andan en caravana y se vuelven a unir
    clonar(c) {
      const dura = 5, n = { abre: 0 }, copias = [1, 2, 3].map(k => { const malla = c.malla.clone(); isla.add(malla); return { ...c, malla, k }; });
      const mover = () => copias.forEach(q => { Object.assign(q, { ang: c.ang - c.sentido * n.abre * q.k * .85 / c.r, tam: c.tam * Math.min(1, .6 + n.abre), y: Math.sin(n.abre * Math.PI) * q.k * .28 }); q.malla.visible = n.abre > .01; ubicar(q); });
      mover(); mensajes.decir(sobreCarro(c), enOrden(['git clone carro', 'carro.replicar(3)', 'for i in range(3)']), 'ambar', 1.8);
      return tiempo({ onUpdate() { mover(); pedir(); }, onComplete: () => { copias.forEach(q => isla.remove(q.malla)); c.ocupado = false; } })
        .to(c, { ang: c.ang + c.sentido * c.vel / c.r * dura, duration: dura, ease: 'none' }, 0)
        .to(c, { tam: 1.25, duration: .14, yoyo: true, repeat: 1 }, .35).to(n, { abre: 1, duration: 1.1, ease: 'back.out(1.3)' }, .5)
        .add(() => mensajes.decir(sobreCarro(c), enOrden(['cuatro carros, un solo bug', 'copiar y pegar: 100 %', 'escala horizontal']), 'cielo', 1.6), 1.9)
        .to(n, { abre: 0, duration: .8, ease: 'power2.in' }, 3.6).to(c, { tam: 1.35, duration: .12, yoyo: true, repeat: 1 }, 4.35)
        .add(() => mensajes.decir(sobreCarro(c), enOrden(['git merge: uno solo', 'duplicados eliminados', 'sin conflictos']), 'verde', 1.6), 4.4);
    },
    // Se comprime a golpes, sigue chiquito y se descomprime
    comprimir(c) {
      const t = tiempo({ onComplete: () => { c.ocupado = false; } });
      mensajes.decir(sobreCarro(c), enOrden(['carro.comprimir()', 'zip -9 carro', 'minificar(carro)']), 'ambar', 1.6);
      [.78, .56, .36].forEach((tam, k) => t.to(c, { tam, y: .16, duration: .1, ease: 'power3.in' }, .3 + k * .34).to(c, { y: 0, duration: .18, ease: 'bounce.out' }, .42 + k * .34));
      return t.to(c, { ang: c.ang + c.sentido * 7.4 / c.r, duration: 4.4, ease: 'sine.inOut' }, .1)
        .add(() => mensajes.decir(sobreCarro(c), enOrden(['carro.zip: pesa 90 % menos', 'carro.min.js', 'cabe en un correo']), 'cielo', 1.6), 1.7)
        .to(c, { tam: 1.5, y: .35, duration: .3, ease: 'back.out(2)' }, 3.6).to(c, { tam: 1, duration: .6, ease: 'elastic.out(1,.45)' }, 3.95).to(c, { y: 0, duration: .4, ease: 'bounce.out' }, 3.95)
        .add(() => mensajes.decir(sobreCarro(c), enOrden(['descomprimido: 200 OK', 'sin perder una llanta', 'unzip: completo']), 'verde', 1.6), 3.9);
    },
    // while (true): da vueltas en el aire hasta que alguien escribe break
    bucle(c) {
      const a0 = c.ang, R = .95, humo = estela(c), n = { giro: 0, avanza: 0, fuerza: 0 };
      mensajes.decir(sobreCarro(c), enOrden(['while (true) girar()', 'for (;;) carro()', 'recursion(carro)']), 'naranja', 1.9);
      return tiempo({ onUpdate() { Object.assign(c, { ang: a0 + c.sentido * (n.avanza + R * Math.sin(n.giro)) / c.r, y: R * (1 - Math.cos(n.giro)), cabeceo: n.giro }); humo.seguir(n.fuerza); pedir(); }, onComplete: () => { humo.quitar(); c.cabeceo = c.y = 0; c.ocupado = false; } })
        .to(n, { avanza: 2.8, duration: 5, ease: 'sine.inOut' }, 0).to(n, { fuerza: 1, duration: .4 }, .4)
        .to(n, { giro: Math.PI * 8, duration: 4, ease: 'sine.inOut' }, .4)
        .add(() => mensajes.decir(sobreCarro(c), enOrden(['break;', 'Ctrl + C', 'límite: 4 vueltas']), 'ambar', 1.2), 3.1).to(n, { fuerza: 0, duration: .5 }, 4.1)
        .add(() => mensajes.decir(sobreCarro(c), enOrden(['salió del bucle', 'mareado, pero estable', 'exit code 0']), 'verde', 1.6), 4.5);
    },
    // Se mete por una alcantarilla y sale por otra
    redirigir(c) {
      const r = c.r + c.carril, libre = a => carros.every(q => q === c || q.r !== c.r || Math.cos(q.ang - a) < Math.cos(.45)), va = [.8, .6, 1, .45, 1.2].find(d => libre(c.ang + c.sentido * d)) ?? .7, fin = c.ang + c.sentido * va;
      const hueco = a => extras.boca(Math.sin(a) * r, Math.cos(a) * r, .36), una = hueco(c.ang), otra = hueco(fin);
      otra.g.visible = false;
      mensajes.decir(sobreCarro(c), enOrden(['302: redirigiendo', 'goto otra_calle', 'atajo.buscar()']), 'ambar', 1.5);
      return tiempo({ onUpdate() { una.pintar(); otra.pintar(); pedir(); }, onComplete: () => { una.quitar(); otra.quitar(); c.ocupado = false; } })
        .to(c, { y: .75, duration: .3, ease: 'power2.out' }, 0).to(una, { k: 1, duration: .4 }, 0)
        .to(c, { cabeceo: -1.45, duration: .3, ease: 'sine.inOut' }, .2).to(c, { y: -.85, duration: .36, ease: 'power2.in' }, .42).to(c, { tam: .45, duration: .25 }, .45).to(una, { k: 0, duration: .35 }, .85)
        .add(() => { otra.g.visible = true; otra.tiembla = true; c.ang = fin; c.cabeceo = 1.45; }, 1.25)
        .add(() => { otra.tiembla = false; extras.chispas(isla, Math.sin(fin) * r, .1, Math.cos(fin) * r, '#9FB6D0', { cuantas: 12 }); }, 1.8).to(otra, { k: 1, duration: .4 }, 1.75)
        .to(c, { y: 1.5, duration: .45, ease: 'power2.out' }, 1.85).to(c, { tam: 1, duration: .3 }, 1.9).to(c, { cabeceo: 0, duration: .6, ease: 'sine.inOut' }, 2.05).to(otra, { k: 0, duration: .3 }, 2.3)
        .to(c, { y: .1, duration: .42, ease: 'power2.in' }, 2.3).to(c, { y: 0, duration: .25, ease: 'bounce.out' }, 2.72)
        .add(() => mensajes.decir(sobreCarro(c), enOrden(['nueva ubicación: 200 OK', 'el atajo sí servía', 'ruta encontrada']), 'verde', 1.7), 2.4);
    },
  };
  // El furgón frena y reparte: un sobre para cada uno de los tres edificios más cercanos
  function repartir(c) {
    const p = c.malla.position, destinos = cuerpos.map((e, i) => i).filter(i => !cuerpos[i].y && cuerpos[i].alto > .6)
      .sort((a, b) => Math.hypot(cuerpos[a].x - p.x, cuerpos[a].z - p.z) - Math.hypot(cuerpos[b].x - p.x, cuerpos[b].z - p.z)).slice(0, 3);
    const t = tiempo({ onComplete: () => { c.ocupado = false; } });
    mensajes.decir(sobreCarro(c), enOrden(['correo.enviar(equipo)', 'aviso.repartir()', 'smtp.entregar()']), 'ambar', 1.7);
    t.to(c, { cabeceo: -.1, duration: .15, yoyo: true, repeat: 1 }, 0);
    destinos.forEach((i, k) => {
      const e = cuerpos[i], carta = new T.Sprite(new T.SpriteMaterial({ map: texturaSobre, transparent: true })), techo = e.y + e.alto + .15, v = { k: 0 };
      const curva = new T.QuadraticBezierCurve3(p.clone().setY(.4), p.clone().lerp(new T.Vector3(e.x, techo, e.z), .5).setY(techo + 1.6), new T.Vector3(e.x, techo, e.z)), grupo = grupoDe(i);
      carta.scale.set(.001, .001, 1); isla.add(carta);
      t.to(v, { k: 1, duration: 1.15, ease: 'sine.inOut', onUpdate() { curva.getPoint(v.k, carta.position); const q = Math.min(1, v.k * 6, (1 - v.k) * 7 + .15); carta.scale.set(.6 * q, .4 * q, 1); carta.material.rotation = Math.sin(v.k * 9) * .25; } }, .5 + k * .45)
        .add(() => { isla.remove(carta); carta.material.dispose(); poner(grupo, 2, 1); }, 1.65 + k * .45).add(() => poner(grupo, 2, 0), 2.05 + k * .45);
    });
    const u = cuerpos[destinos.at(-1)];
    t.add(() => mensajes.decir(() => puntoMensaje(u.x, cimaDe(destinos.at(-1)) + .25, u.z), enOrden(['250 OK: entregado', 'me llegó, gracias', 'bandeja al día']), 'verde', 1.8), 2.6).to({}, { duration: .3 }, 2.9);
  }
  // ---------- La ciudad giró demasiado rápido: los carros salen volando, les salen alas y vuelven a su calle
  let disparados = 0;
  const ADELANTE = new T.Vector3(1, 0, 0), q1 = new T.Quaternion(), dirLocal = new T.Vector3(), antesDe = new T.Vector3();
  function centrifugar(sentido) {
    const libres = carros.filter(c => !c.ocupado);
    if (disparados || libres.length < 4) return;
    disparados = libres.length;
    libres.forEach((c, i) => {
      c.ocupado = true;
      const p = isla.localToWorld(c.malla.position.clone()), fuera = p.clone().setY(0).normalize(), lado = new T.Vector3(fuera.z, 0, -fuera.x).multiplyScalar(sentido);
      c.libre = { p, i, t: 0, vuelve: 2.5 + i * .16, dura: 2.5 + Math.random() * .7, alas: 0, giro: new T.Vector3(Math.random() * 9 - 4.5, Math.random() * 9 - 4.5, Math.random() * 9 - 4.5),
        v: fuera.multiplyScalar(5 + Math.random() * 6).addScaledVector(lado, 5 + Math.random() * 3).setY(4 + Math.random() * 6) };
    });
    mensajes.decir(sobreCarro(libres[0]), enOrden(['fuerza centrífuga: error', 'nos salimos de la vía', 'RuntimeError: curva']), 'naranja', 1.8);
    gsap.delayedCall(2.4, () => mensajes.decir(sobreCarro(libres[0]), enOrden(['carros.volver()', 'modo = "avión"', 'git reset --hard calle']), 'ambar', 1.9));
  }
  function volarSuelto(c, dt) {
    const l = c.libre, m = c.malla;
    l.t += dt;
    if (l.t < l.vuelve) { // sale disparado, pierde fuerza y queda flotando
      l.v.multiplyScalar(Math.exp(-1.5 * dt)); l.v.y += (Math.max(0, 2.2 - l.p.y) * 3 - .2) * dt;
      l.p.addScaledVector(l.v, dt);
      m.position.copy(isla.worldToLocal(l.p.clone()));
      const calma = Math.exp(-l.t * .7);
      m.rotation.x += l.giro.x * calma * dt; m.rotation.y += l.giro.y * calma * dt; m.rotation.z += l.giro.z * calma * dt;
      return;
    }
    if (!l.curva) { // se arma como avión y traza la ruta a su calle, entrando por detrás para aterrizar
      const r = c.r + c.carril, fin = new T.Vector3(Math.sin(c.ang) * r, 0, Math.cos(c.ang) * r), rumbo = new T.Vector3(Math.cos(c.ang), 0, -Math.sin(c.ang)).multiplyScalar(c.sentido), sale = m.position.clone();
      l.rumbo = rumbo;
      l.curva = new T.CubicBezierCurve3(sale, sale.clone().add(new T.Vector3(0, 2.4, 0)).addScaledVector(rumbo, -1.5), fin.clone().addScaledVector(rumbo, -3.6).setY(3.2), fin);
      l.nube = crearSignos(5, .34); l.sale = sale;
      c.alas.visible = true;
    }
    const k = Math.min(1, (l.t - l.vuelve) / l.dura), u = k * k * (3 - 2 * k), abre = Math.min(1, k * 5);
    antesDe.copy(l.curva.getPoint(Math.max(0, u - .01)));
    m.position.copy(l.curva.getPoint(u));
    dirLocal.copy(l.curva.getPoint(Math.min(1, u + .01))).sub(antesDe).normalize();
    dirLocal.lerp(l.rumbo, Math.max(0, (k - .86) / .14)).normalize();
    m.quaternion.slerp(q1.setFromUnitVectors(ADELANTE, dirLocal), 1 - Math.exp(-7 * dt));
    c.alas.scale.set(1, 1, Math.max(.01, k < .9 ? abre * (1 + Math.sin(abre * Math.PI) * .3) : (1 - k) * 10));
    c.helice.rotation.x += dt * 38;
    l.nube.forEach((s, i) => { const a = i * 1.257 + k * 6, q = abre * .7; s.position.set(l.sale.x + Math.cos(a) * q, l.sale.y + Math.sin(a * 1.3) * q, l.sale.z + Math.sin(a) * q); s.material.opacity = Math.max(0, 1 - k * 3.4); });
    if (k < 1) return;
    quitarSignos(l.nube);
    c.alas.visible = false; c.libre = null; c.cabeceo = 0; c.y = 0; c.vuelta = 0;
    tiempo({ onComplete: () => { c.ocupado = false; } }).to(c, { y: .16, duration: .13, yoyo: true, repeat: 1, ease: 'sine.out' });
    if (!--disparados) mensajes.decir(sobreCarro(c), enOrden(['todos en su carril', 'tránsito restablecido', 'aterrizaje: 200 OK']), 'verde', 1.9);
  }
  function suceso(c) { // pasan todos, en orden
    if (c.ocupado) return;
    if (c.correo) { c.ocupado = true; return repartir(c); }
    c.ocupado = true;
    SUCESOS[enOrden(Object.keys(SUCESOS))](c);
  }

  // ---------- Edificios: se va la luz o el internet, llega el código por la torre y agradecen
  const estado = new T.InstancedBufferAttribute(new Float32Array(cuerpos.length * 3), 3); // apagado, sin internet, señalado
  geo.setAttribute('aEstado', estado);
  const grupoDe = i => cuerpos.map((_, k) => k).filter(k => cuerpos[k].x === cuerpos[i].x && cuerpos[k].z === cuerpos[i].z);
  const cimaDe = i => Math.max(...grupoDe(i).filter(k => cuerpos[k].ancho > .1).map(k => cuerpos[k].y + cuerpos[k].alto)); // lo más alto del edificio, sin contar la antena
  const poner = (grupo, canal, valor) => { grupo.forEach(k => { estado.array[k * 3 + canal] = valor; }); estado.needsUpdate = true; };
  const conProblema = new Set();
  // canal 0: se apagan las ventanas; 1: se ponen rojas. ritmo: cómo falla
  const FIJO = [0, 1, .2, 1, .5, 1], ALARMA = [0, 1, 0, 1, 0, 1, 0, 1], CASOS = [
    { canal: 0, ritmo: FIJO, falla: 'se fue la luz en el piso 3', codigo: 'energia.restablecer(3)', gracias: 'uf, no perdí el archivo' },
    { canal: 1, ritmo: FIJO, falla: 'la reunión se congeló', codigo: 'red.reconectar()', gracias: 'ya me escuchan, gracias' },
    { canal: 1, ritmo: ALARMA, falla: 'la alarma no para', codigo: 'alarma.apagar()', gracias: 'por fin, a dormir' },
    { canal: 0, ritmo: FIJO, falla: 'se cayó el sistema', codigo: 'servidor.levantar()', gracias: 'de vuelta en línea' },
    { canal: 1, ritmo: FIJO, falla: 'el inventario no cuadra', codigo: 'inventario.conciliar()', gracias: 'cuadró a la primera' },
    { canal: 1, ritmo: FIJO, falla: 'informe_final_v7_ahora_sí', codigo: 'versiones.unificar()', gracias: 'una sola versión, gracias' },
    { canal: 0, ritmo: FIJO, falla: 'el ascensor quedó en el 2', codigo: 'ascensor.bajar()', gracias: 'ya salí, mil gracias' },
    { canal: 1, ritmo: FIJO, falla: 'olvidé la contraseña', codigo: 'acceso.recuperar()', gracias: 'listo, ya entré' },
    { canal: 1, ritmo: FIJO, falla: 'nadie ha firmado', codigo: 'firmas.recordar()', gracias: 'firmaron todos hoy' },
    { canal: 0, ritmo: FIJO, falla: 'la caja no abre', codigo: 'pos.reiniciar()', gracias: 'vendiendo otra vez' },
    { canal: 1, ritmo: ALARMA, falla: 'el disco está lleno', codigo: 'respaldo.mover()', gracias: 'sobra espacio, gracias' },
    { canal: 0, ritmo: FIJO, falla: 'el reporte es para ya', codigo: 'reporte.generar()', gracias: 'llegó antes que el jefe' },
    { canal: 1, ritmo: FIJO, falla: 'el gato pisó el teclado', codigo: 'git restore .', gracias: 'gato perdonado' },
    { canal: 0, ritmo: FIJO, falla: 'nada funciona', codigo: 'apagar() y prender()', gracias: 'era eso, gracias' },
    { canal: 1, ritmo: FIJO, falla: 'la impresora me odia', codigo: 'impresora.convencer()', gracias: 'imprimió sin gritarle' },
    { canal: 1, ritmo: ALARMA, falla: 'DELETE sin WHERE', codigo: 'respaldo.restaurar()', gracias: 'ya puedo respirar' },
  ];
  function resolver(i) {
    const grupo = grupoDe(i), clave = grupo[0];
    if (conProblema.has(clave)) return;
    conProblema.add(clave);
    const e = cuerpos[clave], techo = cimaDe(clave), caso = enOrden(CASOS);
    const lugar = () => puntoMensaje(e.x, techo + .25, e.z), falla = { v: 0 };
    const desde = new T.Vector3(0, ALTO_TORRE, 0), hasta = new T.Vector3(e.x, techo, e.z), medio = desde.clone().lerp(hasta, .5).setY(ALTO_TORRE + .6);
    const curva = new T.QuadraticBezierCurve3(desde, medio, hasta), rayo = { t: 0, ver: 0 };
    const luces = Array.from({ length: 9 }, (_, k) => { const s = brillo(k ? COLOR.verde : '#FFFFFF', .8 - k * .06); isla.add(s); return s; });
    const pintar = () => luces.forEach((s, k) => { const u = rayo.t - k * .022; curva.getPoint(Math.max(0, u), s.position); s.material.opacity = u < 0 ? 0 : rayo.ver * (1 - k / 9); });
    mensajes.decir(lugar, caso.falla, 'naranja', 1.7);
    tiempo({ onUpdate() { pintar(); poner(grupo, caso.canal, falla.v); pedir(); }, onComplete: () => { luces.forEach(s => { isla.remove(s); s.material.dispose(); }); conProblema.delete(clave); } })
      .to(falla, { keyframes: { v: caso.ritmo }, duration: caso.ritmo === ALARMA ? 1.6 : .55, ease: 'none' }, 0)
      .add(() => mensajes.decir(lugar, caso.codigo, 'ambar', 1.6), 1.7)
      .to(rayo, { ver: 1, duration: .1 }, 1.9)
      .to(rayo, { t: 1, duration: 1, ease: 'power1.in' }, 1.9)
      .to(rayo, { ver: 0, duration: .2 }, 2.85)
      .to(falla, { v: 0, duration: .5, ease: 'power2.out' }, 2.9)
      .add(() => mensajes.decir(lugar, caso.gracias, 'verde', 2.3), 3.35);
  }

  // ---------- Un bug suelto camina por la calle hasta que lo corrigen: con un clic, o el código al rato
  const bicho = new T.Group(), patas = [], rojo = new T.MeshLambertMaterial({ color: '#E23D28' }), negro = new T.MeshLambertMaterial({ color: '#0A1322' });
  {
    const poner = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); bicho.add(q); return q; };
    poner(new T.SphereGeometry(.24, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), rojo, 0, .08, 0).scale.set(1.15, .95, 1);
    poner(new T.SphereGeometry(.13, 16, 10), negro, .27, .12, 0); poner(new T.BoxGeometry(.5, .02, .025), negro, -.01, .3, 0);
    [[.08, .13], [.08, -.13], [-.12, .13], [-.12, -.13]].forEach(([x, z]) => poner(new T.SphereGeometry(.05, 10, 8), negro, x, .24, z));
    [-.14, 0, .14].forEach((x, k) => [-1, 1].forEach(l => { const m = poner(new T.BoxGeometry(.035, .035, .2), negro, x, .06, l * .27); m.userData.fase = k * 2 + (l > 0 ? Math.PI : 0); patas.push(m); }));
    [-1, 1].forEach(l => { const m = poner(new T.CylinderGeometry(.009, .009, .2, 5), negro, .37, .24, l * .06); m.rotation.z = -.7; });
  }
  let bug = null, corteBug;
  const sobreBug = () => puntoMensaje(bicho.position.x, .75, bicho.position.z);
  function soltarBug() {
    if (bug) return false;
    const p = extras.puerta(), tapa = p && extras.boca(p.x, p.z, .42);
    if (!p) return false;
    bug = { ang: p.a, sentido: Math.random() < .5 ? 1 : -1, r: 8.56, y: -.8, tam: 1.5, vida: 8, atrapado: true, paso: 0 }; // sale de la alcantarilla y se va por la calle de afuera
    isla.add(bicho);
    tiempo({ onUpdate: () => tapa.pintar(), onComplete: () => tapa.quitar() }).set(tapa, { tiembla: true }, 0).set(tapa, { tiembla: false }, .6).to(tapa, { k: 1, duration: .45 }, .6)
      .to(bug, { y: .5, duration: .32, ease: 'power2.out' }, .8).to(bug, { r: 7.85, duration: .55, ease: 'none' }, .95).to(bug, { y: 0, duration: .3, ease: 'bounce.out' }, 1.12).add(() => { bug.atrapado = false; if (mensajes.cabe(sobreBug(), 150)) mensajes.decir(sobreBug, enOrden(['hay un bug suelto', 'bug en la vía', 'en mi equipo sí funciona']), 'naranja', 2); }, 1.5).to(tapa, { k: 0, duration: .4 }, 1.6);
    moverBug(0);
    return true;
  }
  function moverBug(dt) {
    if (!bug) return;
    if (!bug.atrapado) { bug.ang += bug.sentido * dt * .085; bug.paso += dt * 17; if ((bug.vida -= dt) < 0) atraparBug(); }
    if (!bug) return;
    const r = bug.r + Math.sin(bug.paso * .13) * .12;
    bicho.position.set(Math.sin(bug.ang) * r, bug.y, Math.cos(bug.ang) * r); extras.aRas(corteBug, .02);
    bicho.rotation.set(0, bug.ang + (bug.sentido < 0 ? Math.PI : 0) + Math.sin(bug.paso * .13) * .25, 0);
    bicho.scale.setScalar(Math.max(.001, bug.tam));
    patas.forEach(m => { m.rotation.y = Math.sin(bug.paso + m.userData.fase) * .5; });
  }
  function atraparBug() {
    if (!bug || bug.atrapado) return;
    bug.atrapado = true;
    const signosBug = crearSignos(18, .4), n = { e: 0, ver: 0 }, c = bicho.position.clone();
    if (mensajes.cabe(sobreBug(), 150)) mensajes.decir(sobreBug, enOrden(['bug.corregir()', 'debugger;', 'git bisect']), 'ambar', 1.2);
    tiempo({ onUpdate() { signosBug.forEach((s, i) => { const a = i * 2.4, q = n.e * (.4 + i % 4 * .28); s.position.set(c.x + Math.cos(a) * q, .25 + n.e * (.3 + i % 5 * .26), c.z + Math.sin(a) * q); s.material.opacity = n.ver; }); }, onComplete: () => { quitarSignos(signosBug); isla.remove(bicho); bug = null; } })
      .to(bug, { tam: 1.9, duration: .12, yoyo: true, repeat: 3 }, .5).to(bug, { tam: 0, duration: .16, ease: 'power2.in' }, 1)
      .to(n, { ver: 1, duration: .08 }, 1.08).to(n, { e: 1.3, duration: 1, ease: 'power2.out' }, 1.08).to(n, { ver: 0, duration: .5 }, 1.6)
      .add(() => mensajes.cabe(sobreBug(), 150) && mensajes.decir(sobreBug, enOrden(['bug corregido', 'issue cerrado', 'ya funciona en todos']), 'verde', 1.7), 1.5).to({}, { duration: .2 }, 3);
  }

  // ---------- Falla general: las ventanas se ponen en rojo, salen tres bugs y un rayo de la torre los va corrigiendo
  function fallar({ ARREGLOS, REINICIO }) {
    const f = -isla.rotation.y, techo = new T.Vector3(0, ALTO_TORRE, 0), lejos = cuerpos.map(e => Math.hypot(e.x, e.z));
    const zona = cuerpos.map(e => { const a = Math.atan2(Math.sin(e.angulo - f), Math.cos(e.angulo - f)); return a < -.7 ? 0 : a > .7 ? 2 : 1; }); // cada bug daña su parte de la ciudad
    const plaga = [-1.15, -.3, 1.2].map((d, k) => { const m = bicho.clone(), a = f + d; m.position.set(Math.sin(a) * 8.5, -.8, Math.cos(a) * 8.5); m.rotation.set(0, a + (k % 2 ? Math.PI : 0), 0); m.scale.setScalar(1.7); isla.add(m); return { m, y: -.8, tam: 1.7, rojo: 0 }; });
    const rayo = Array.from({ length: 10 }, (_, k) => { const s = brillo(k ? COLOR.verde : '#FFFFFF', .95 - k * .06); isla.add(s); return s; }), n = { t: 0, sale: 0 }, tiro = { k: 0, t: 0, ver: 0 }, curva = new T.QuadraticBezierCurve3(techo, new T.Vector3(), new T.Vector3());
    const t = tiempo({
      onUpdate() {
        plaga.forEach((q, k) => { q.m.position.y = q.y; q.m.rotation.z = Math.sin(n.t * 14 + k * 2) * .09; q.m.scale.setScalar(Math.max(.001, q.tam)); });
        extras.aRas(corteBug, .02);
        cuerpos.forEach((_, i) => { estado.array[i * 3 + 1] = Math.min(1, Math.max(0, n.sale * 12 - lejos[i])) * plaga[zona[i]].rojo; }); estado.needsUpdate = true;
        rayo.forEach((s, k) => { const u = tiro.t - k * .025; curva.getPoint(Math.max(0, u), s.position); s.material.opacity = u < 0 ? 0 : tiro.ver * (1 - k / 10); });
      },
      onComplete() { plaga.forEach(q => isla.remove(q.m)); rayo.forEach(s => { isla.remove(s); s.material.dispose(); }); },
    }).to(n, { t: REINICIO, duration: REINICIO, ease: 'none' }, 0).set(plaga, { rojo: 1 }, 0).to(n, { sale: 1, duration: .8, ease: 'none' }, 0);
    plaga.forEach((q, k) => {
      const p = q.m.position, cuando = ARREGLOS[k];
      t.add(() => extras.chispas(isla, p.x, .1, p.z, '#9FB6D0', { cuantas: 12 }), .8 + k * .2).to(q, { y: .35, duration: .3, ease: 'power2.out' }, .8 + k * .2).to(q, { y: 0, duration: .25, ease: 'bounce.out' }, 1.1 + k * .2)
        .add(() => { curva.v2.set(p.x, .3, p.z); curva.v1.set(p.x * .5, ALTO_TORRE + .5, p.z * .5); }, cuando - .56).fromTo(tiro, { t: 0, ver: 1 }, { t: 1, duration: .5, ease: 'power1.in', immediateRender: false }, cuando - .5).set(tiro, { ver: 0 }, cuando + .02)
        .add(() => extras.chispas(isla, p.x, .4, p.z, COLOR.verde, { cuantas: 20, fuerza: 1.7, sube: 3.4, tam: .1 }), cuando).to(q, { tam: 0, duration: .16, ease: 'back.in(2)' }, cuando).to(q, { rojo: 0, duration: .5 }, cuando);
    });
  }

  // ---------- Respaldo: una nube se para sobre un edificio y sus datos suben
  let nublado = false;
  function respaldar(i) {
    if (nublado) return;
    nublado = true;
    const e = cuerpos[i], techo = e.y + e.alto, nube = new T.Group(), motas = [], alto = techo + 2.1, blancoNube = new T.MeshLambertMaterial({ color: '#FFFFFF', emissive: '#5E83AD', transparent: true, opacity: .96 });
    [[0, 0, 0, .4], [.42, -.06, .05, .3], [-.42, -.07, 0, .31], [.18, .2, -.05, .3], [-.18, .17, .08, .27], [.7, -.14, 0, .19], [-.7, -.14, .04, .2]].forEach(([x, y, z, t]) => { const m = new T.Mesh(new T.SphereGeometry(t, 18, 12), blancoNube); m.position.set(x, y, z); m.userData.casa = m.position.clone(); nube.add(m); motas.push(m); });
    const datos = Array.from({ length: 7 }, (_, k) => { const m = new T.Mesh(new T.BoxGeometry(.13, .13, .13), new T.MeshBasicMaterial({ color: TONOS[k % 4] })); m.visible = false; isla.add(m); return m; });
    const n = { x: -1.4, tam: 1.1, sube: 0, junta: 0, suelta: 0 }, lugar = () => puntoMensaje(e.x, alto + .55, e.z);
    isla.add(nube);
    const cabe = mensajes.cabe(lugar(), 170);
    tiempo({
      onUpdate() {
        nube.position.set(e.x + n.x, alto + Math.sin(n.sube * 5) * .05, e.z); nube.scale.setScalar(n.tam);
        motas.forEach((m, k) => { const q = Math.min(1, Math.max(0, n.junta * 2 - k * .16)), lejos = (1 - q) * 1.6 + n.suelta * (1.6 + k % 3 * .5); m.position.copy(m.userData.casa).multiplyScalar(1 + lejos); m.position.y += n.suelta * (.3 + k % 4 * .25); m.scale.setScalar(Math.max(.001, q * (1 - n.suelta * .5))); });
        blancoNube.opacity = .96 * (1 - n.suelta);
        datos.forEach((m, k) => { const q = Math.min(1, Math.max(0, n.sube * 1.9 - k * .14)); m.visible = q > 0 && q < 1; m.position.set(e.x + Math.sin(k * 2.2 + q * 5) * .2, techo + (alto - techo) * q, e.z + Math.cos(k * 1.7 + q * 5) * .2); m.rotation.set(q * 6, q * 5, 0); m.scale.setScalar(1 - q * .4); });
      },
      onComplete: () => { isla.remove(nube, ...datos); [nube, ...datos].forEach(desechar); nublado = false; },
    })
      .to(n, { x: 0, junta: 1, duration: 1.4, ease: 'sine.out' }, 0) // los copos llegan de todos lados y se juntan
      .add(() => cabe && mensajes.decir(lugar, enOrden(['respaldo.subir()', 'nube.sincronizar()']), 'cielo', 1.7), 1)
      .to(n, { sube: 1, duration: 2.6, ease: 'none' }, 1.3)
      .to(n, { tam: 1.25, duration: .18, yoyo: true, repeat: 1 }, 3.7)
      .add(() => cabe && mensajes.decir(lugar, enOrden(['guardado en la nube', 'respaldo al 100 %']), 'verde', 1.7), 3.9)
      .to(n, { x: 1.2, suelta: 1, duration: 1.6, ease: 'sine.in' }, 5.2);
  }

  // ---------- Un ovni se lleva un carro y lo devuelve
  let hayOvni = false;
  function abducir(c) {
    if (hayOvni || c.ocupado) return;
    hayOvni = c.ocupado = true;
    const ovni = new T.Group(), casco = new T.MeshLambertMaterial({ color: '#C9D8EA' }), luces = [], n = { x: 3.4, y: extras.CIELO, estira: 1, haz: 0 };
    const poner = (g, m, x, y, z) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); ovni.add(q); return q; };
    poner(new T.SphereGeometry(.85, 32, 12), casco, 0, 0, 0).scale.y = .26;
    poner(new T.SphereGeometry(.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshLambertMaterial({ color: COLOR.verde, transparent: true, opacity: .85 }), 0, .12, 0);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; luces.push(poner(new T.SphereGeometry(.07, 10, 8), new T.MeshBasicMaterial({ color: k % 2 ? COLOR.ambar : COLOR.naranja }), Math.cos(a) * .72, -.06, Math.sin(a) * .72)); }
    const haz = poner(new T.ConeGeometry(.75, 1, 28, 1, true).translate(0, -.5, 0), new T.MeshBasicMaterial({ color: COLOR.verde, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }), 0, -.1, 0);
    isla.add(ovni);
    const base = c.malla.position.clone(), arriba = () => puntoMensaje(ovni.position.x, ovni.position.y + .62, ovni.position.z, .95);
    const decir = (texto, tono) => mensajes.cabe(arriba(), 190) && mensajes.decir(arriba, texto, tono, 1.9);
    tiempo({
      onUpdate() {
        ovni.position.set(base.x + n.x, n.y + Math.sin(n.x) * .3, base.z); ovni.rotation.set(0, ovni.rotation.y + .05, -n.x * .02); ovni.scale.set(2 - n.estira > .25 ? 2 - n.estira : .25, n.estira, 2 - n.estira > .25 ? 2 - n.estira : .25);
        haz.scale.y = Math.max(.01, n.y - .1); haz.visible = n.haz > 0; haz.material.opacity = n.haz * .3;
        luces.forEach((l, k) => l.scale.setScalar(.8 + .5 * Math.abs(Math.sin(ovni.rotation.y * 2 + k * .8))));
      },
      onComplete: () => { isla.remove(ovni); desechar(ovni); c.ocupado = hayOvni = false; },
    })
      .to(n, { y: 5.4, duration: 1.5, ease: 'power2.out' }, 0).to(n, { x: -2.8, duration: .4, ease: 'sine.inOut' }, .1).to(n, { x: 2, duration: .4, ease: 'sine.inOut' }, .5).to(n, { x: 0, duration: .5, ease: 'back.out(1.6)' }, .9) // baja en zigzag
      .to(n, { haz: 1, duration: .3 }, 1.5)
      .to(c, { y: 5.05, duration: 1.7, ease: 'sine.in' }, 1.8).to(c, { vuelta: Math.PI * 4, duration: 1.7, ease: 'sine.in' }, 1.8).to(c, { tam: .3, duration: .25 }, 3.22).set(c, { tam: 0 }, 3.48)
      .to(n, { haz: 0, duration: .25 }, 3.5)
      .add(() => decir(enOrden(['carro is not defined', '404: carro no encontrado', 'carro = null']), 'naranja'), 3.5)
      .to(n, { y: 6, duration: .5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 4)
      .add(() => decir('Ctrl + Z', 'ambar'), 5.4) // devuelve el mismo carro, por donde entró
      .to(n, { haz: 1, duration: .3 }, 5.7).set(c, { tam: .3 }, 5.9).to(c, { tam: 1, duration: .35 }, 5.95)
      .to(c, { y: 0, duration: 1.5, ease: 'sine.inOut' }, 5.9).to(c, { vuelta: 0, duration: 1.4, ease: 'sine.out' }, 5.9)
      .to(n, { haz: 0, duration: .25 }, 7.3)
      .add(() => mensajes.decir(sobreCarro(c), enOrden(['devuelto: 200 OK', '¿qué pasó anoche?']), 'verde', 1.8), 7.4)
      .to(n, { y: 4.9, estira: .6, duration: .35, ease: 'power2.out' }, 7.9).to(n, { estira: 1.75, duration: .2 }, 8.25).to(n, { y: extras.CIELO, duration: .5, ease: 'power3.in' }, 8.25); // toma impulso y desaparece hacia arriba
  }

  // ---------- Qué hay bajo el mouse: se cruza la mirada con cada carrito y cada edificio
  const mirada = new T.Raycaster(), inversa = new T.Matrix4(), rayoLocal = new T.Ray(), punto = new T.Vector3(), esfera = new T.Sphere(), caja = new T.Box3(), girado = new T.Ray(), ejeY = new T.Vector3(0, 1, 0);
  function bajo(x, y) { // x, y en coordenadas de la cámara
    mirada.setFromCamera({ x, y }, camara);
    rayoLocal.copy(mirada.ray).applyMatrix4(inversa.copy(isla.matrixWorld).invert());
    let mejor = null, cerca = Infinity;
    cuerpos.forEach((e, i) => {
      if (e.alto < .3 || e.ancho < .2) return;
      girado.origin.set(rayoLocal.origin.x - e.x, rayoLocal.origin.y, rayoLocal.origin.z - e.z).applyAxisAngle(ejeY, -e.angulo);
      girado.direction.copy(rayoLocal.direction).applyAxisAngle(ejeY, -e.angulo);
      caja.min.set(-e.ancho / 2, e.y, -e.fondo / 2); caja.max.set(e.ancho / 2, e.y + e.alto, e.fondo / 2);
      if (!girado.intersectBox(caja, punto)) return;
      const d = girado.origin.distanceTo(punto);
      if (d < cerca) { cerca = d; mejor = { tipo: 'edificio', i }; }
    });
    if (bug && !bug.atrapado) {
      esfera.set(punto.copy(bicho.position).setY(.2).clone(), .6);
      if (rayoLocal.intersectSphere(esfera, punto)) return { tipo: 'bug' };
    }
    carros.forEach(c => {
      esfera.set(c.malla.position, .52); // un poco más grande que el carrito, para acertarle fácil
      if (c.ocupado || !rayoLocal.intersectSphere(esfera, punto)) return;
      const d = rayoLocal.origin.distanceTo(punto) - .3;
      if (d < cerca) { cerca = d; mejor = { tipo: 'carro', c }; }
    });
    return mejor;
  }
  // El carro que está más cerca de quien mira, para que se vea lo que le pasa. Mejor uno de la calle de afuera: a esa no la tapan los edificios
  const alFrente = new T.Vector3(), masCerca = () => carros.filter(c => !c.correo && !c.ocupado).map(c => [isla.localToWorld(alFrente.copy(c.malla.position)).z + (c.r > 7 ? 4 : 0), c]).sort((a, b) => b[0] - a[0])[0]?.[1];
  // Empieza un evento de la ciudad. Devuelve false si por ahora no se puede: se vuelve a intentar enseguida
  function lanzar(que) {
    if (que === 'bug') return soltarBug();
    if (extras.solos[que]) return extras.solos[que]() !== false;
    if (SUCESOS[que] || que === 'ovni' || que === 'correo') {
      const c = que === 'correo' ? correo : masCerca();
      if (!c || c.ocupado || (que === 'ovni' && (c.r < 7 || isla.localToWorld(alFrente.copy(c.malla.position)).z < 3))) return false; // el ovni se lleva uno que se vea bien
      if (!SUCESOS[que]) que === 'ovni' ? abducir(c) : suceso(c);
      else { c.ocupado = true; SUCESOS[que](c); }
      return true;
    }
    const alto = { nube: 2.6, ...extras.altos }[que] ?? .25;
    const i = alAzar(cuerpos.map((_, k) => k).filter(k => cuerpos[k].y === 0 && !reservados.has(k) && cuerpos[k].alto > .6 && (!extras.altos[que] || grupoDe(k).length === 1) // las visitas, en techos despejados
      && mensajes.cabe(puntoMensaje(cuerpos[k].x, cimaDe(k) + alto, cuerpos[k].z), que === 'pato' ? 250 : 190))); // y donde el mensaje no tape nada
    if (i === undefined) return false;
    ({ nube: respaldar, edificio: resolver, ...extras })[que](i);
    return true;
  }
  const extras = darExtras({ T, isla, cuerpos, mensajes, puntoMensaje, brillo, COLOR, ALTO_TORRE, tiempo, poner, grupoDe, cimaDe, mitad, fundir, columnas, uCrece, bosque, carros, crearSignos, quitarSignos, signos, texturaSobre });
  corteBug = extras.recortar(bicho);
  let senalado = [];
  const reservados = new Set();
  return {
    bajo, centrifugar, lanzar, fallar, bicho, extras, grupoDe, cimaDe, poner, signos, texturaSobre, reservar: lista => lista.forEach(i => reservados.add(i)),
    senalar(o) {
      const grupo = ['edificio', 'proyecto'].includes(o?.tipo) ? grupoDe(o.i) : [];
      if (grupo[0] === senalado[0]) return;
      poner(senalado, 2, 0); poner(grupo, 2, 1); senalado = grupo;
    },
    tocar: o => o.tipo === 'carro' ? suceso(o.c) : o.tipo === 'bug' ? atraparBug() : resolver(o.i),
    avanzar(dt) {
      moverBug(dt);
      carros.forEach(c => { if (c.libre) return volarSuelto(c, dt); if (!c.ocupado) c.ang += c.sentido * c.vel / c.r * dt; ubicar(c); });
    },
  };
};

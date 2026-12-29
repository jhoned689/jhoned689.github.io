// Alrededores de la ciudad 3D: aviones, globos y pájaros que pasan de vez en cuando,
// y otras ciudades pequeñas que se enlazan cuando el mundo se conecta. Las islas se pueden mover: el cable se suelta y luego vuelven solas.
window.darCielo = ({ T, escena, camara, vista, brillo, COLOR, ALTO_TORRE, zonas, mensajes, enPantalla, fundir }) => {
  const entre = (a, b) => a + Math.random() * (b - a), alAzar = l => l[Math.floor(Math.random() * l.length)];
  const mate = c => new T.MeshLambertMaterial({ color: c }), naranja = mate(COLOR.naranja), blanco = mate('#FFFFFF'), ambar = mate(COLOR.ambar), acero = mate(COLOR.acero), tinta = mate(COLOR.tinta);
  const pieza = (grupo, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); grupo.add(m); return m; };

  // ---------- Avioneta con letrero de código
  const LETREROS = ['deploy: listo', 'git push', '0 errores', 'hola, mundo', 'versión nueva', 'viernes sin deploy', 'funciona: no tocar'];
  const avion = new T.Group(), cuerpoAvion = new T.Group();
  avion.add(cuerpoAvion);
  pieza(cuerpoAvion, new T.CapsuleGeometry(.2, .95, 6, 16).rotateZ(Math.PI / 2), blanco);
  pieza(cuerpoAvion, new T.CylinderGeometry(.205, .205, .16, 20).rotateZ(Math.PI / 2), naranja, .3);
  pieza(cuerpoAvion, new T.BoxGeometry(.36, .05, 2.05), naranja, .08, .1);
  pieza(cuerpoAvion, new T.BoxGeometry(.22, .04, .8), naranja, -.56, .07);
  pieza(cuerpoAvion, new T.BoxGeometry(.24, .34, .05), naranja, -.58, .22);
  pieza(cuerpoAvion, new T.SphereGeometry(.15, 16, 10), mate('#2B5C96'), .2, .17);
  const helice = pieza(cuerpoAvion, new T.BoxGeometry(.03, .72, .08), tinta, .72);
  pieza(cuerpoAvion, new T.ConeGeometry(.08, .14, 14).rotateZ(-Math.PI / 2), ambar, .76);
  const telaLetrero = document.createElement('canvas'), tl = telaLetrero.getContext('2d');
  telaLetrero.width = 512; telaLetrero.height = 96;
  const texturaLetrero = new T.CanvasTexture(telaLetrero); texturaLetrero.colorSpace = T.SRGBColorSpace;
  const lona = new T.PlaneGeometry(2.9, .54, 18, 1), letrero = new T.Mesh(lona, new T.MeshBasicMaterial({ map: texturaLetrero, side: T.DoubleSide }));
  letrero.position.x = -2.6;
  avion.add(letrero);
  pieza(avion, new T.CylinderGeometry(.012, .012, .5, 6).rotateZ(Math.PI / 2), acero, -.92);
  const escribir = (texto, alReves) => {
    tl.setTransform(1, 0, 0, 1, 0, 0);
    tl.fillStyle = COLOR.ambar; tl.fillRect(0, 0, 512, 96);
    tl.fillStyle = COLOR.naranja; tl.fillRect(0, 0, 512, 9); tl.fillRect(0, 87, 512, 9);
    if (alReves) { tl.translate(512, 0); tl.scale(-1, 1); } // visto por detrás también se lee
    tl.fillStyle = COLOR.tinta; tl.font = `600 ${Math.min(50, Math.floor(790 / texto.length))}px "Spline Sans Mono", monospace`; tl.textAlign = 'center'; tl.textBaseline = 'middle'; tl.fillText(texto, 256, 50);
    texturaLetrero.needsUpdate = true;
  };

  // ---------- Globo aerostático de gajos
  const crearGlobo = tonos => {
    const g = new T.Group(), telas = tonos.map(mate), gajos = 12, perfil = [[0, 1.55], [.42, 1.49], [.8, 1.25], [1, .82], [.96, .38], [.72, -.12], [.4, -.6], [.2, -.86]].map(([x, y]) => new T.Vector2(x, y)).reverse();
    for (let i = 0; i < gajos; i++) {
      const m = pieza(g, new T.LatheGeometry(perfil, 4, i / gajos * Math.PI * 2, Math.PI * 2 / gajos), telas[i % tonos.length]);
      m.material.side = T.DoubleSide;
    }
    pieza(g, new T.TorusGeometry(.2, .03, 8, 20).rotateX(Math.PI / 2), acero, 0, -.86);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; pieza(g, new T.CylinderGeometry(.012, .012, .42, 5), acero, Math.cos(a) * .17, -1.06, Math.sin(a) * .17); }
    pieza(g, new T.BoxGeometry(.38, .27, .38), mate('#A9693A'), 0, -1.38);
    pieza(g, new T.BoxGeometry(.42, .06, .42), mate('#7C4A26'), 0, -1.24);
    const llama = brillo(COLOR.ambar, .6, .8); llama.position.y = -.92; g.add(llama); g.userData.llama = llama; fundir(g);
    return g;
  };
  const globos = [crearGlobo([COLOR.naranja, '#FFFFFF', COLOR.ambar]), crearGlobo([COLOR.verde, '#FFFFFF', '#0B7A5B']), crearGlobo([COLOR.rosa, COLOR.tinta, '#FFFFFF'])];

  // ---------- Bandada: cada pájaro tiene cuerpo y dos alas que aletean
  const bandada = new T.Group(), pajaros = [];
  const ala = new T.BufferGeometry();
  ala.setAttribute('position', new T.Float32BufferAttribute([.13, 0, 0, -.12, 0, 0, -.1, 0, .46], 3)); ala.computeVertexNormals();
  const pluma = new T.MeshLambertMaterial({ color: '#FFFFFF', side: T.DoubleSide, emissive: '#33507A' });
  [[0, 0], [-.5, .42], [-.5, -.42], [-1, .85], [-1, -.85], [-1.5, 1.25], [-1.45, -1.3]].forEach(([x, z], i) => {
    const p = new T.Group();
    pieza(p, new T.ConeGeometry(.055, .42, 8).rotateZ(-Math.PI / 2), pluma);
    const izq = pieza(p, ala, pluma), der = pieza(p, ala, pluma); der.scale.z = -1;
    p.position.set(x, 0, z); p.userData = { izq, der, fase: i * .7, z, rama: i % 2 ? 1 : -1 };
    bandada.add(p); pajaros.push(p);
  });

  // ---------- Dron que revisa la ciudad con un haz de luz
  const dron = new T.Group(), helices = [];
  pieza(dron, new T.BoxGeometry(.5, .16, .36), blanco); pieza(dron, new T.BoxGeometry(.3, .08, .24), naranja, 0, .12);
  pieza(dron, new T.SphereGeometry(.09, 14, 10), tinta, .16, -.1);
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, z]) => {
    pieza(dron, new T.BoxGeometry(.5, .04, .05), acero, x * .3, .03, z * .26).rotation.y = -x * z * .75;
    pieza(dron, new T.CylinderGeometry(.03, .03, .12, 8), tinta, x * .47, .07, z * .42);
    helices.push(pieza(dron, new T.BoxGeometry(.5, .015, .05), ambar, x * .47, .14, z * .42));
  });
  const haz = pieza(dron, new T.ConeGeometry(.85, 2.6, 28, 1, true), new T.MeshBasicMaterial({ color: COLOR.verde, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }), 0, -1.4);

  // ---------- Cohete: cada despliegue sale a producción
  const cohete = new T.Group(), azul = mate('#3F78B8');
  pieza(cohete, new T.CylinderGeometry(.2, .24, .9, 20), blanco); pieza(cohete, new T.ConeGeometry(.2, .42, 20), naranja, 0, .66);
  pieza(cohete, new T.CylinderGeometry(.215, .215, .1, 20), naranja, 0, -.18); pieza(cohete, new T.SphereGeometry(.09, 14, 10), azul, 0, .2, .17);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, m = pieza(cohete, new T.BoxGeometry(.05, .36, .26), naranja, Math.sin(a) * .28, -.38, Math.cos(a) * .28); m.rotation.y = a; }
  const fuego = pieza(cohete, new T.ConeGeometry(.15, .6, 16).rotateX(Math.PI), new T.MeshBasicMaterial({ color: COLOR.ambar }), 0, -.75);
  const humo = Array.from({ length: 16 }, () => brillo('#DCE9F5', .8));

  // ---------- Paquete en paracaídas que suelta el globo
  const paquete = new T.Group();
  pieza(paquete, new T.BoxGeometry(.3, .26, .3), mate('#C08A52')); pieza(paquete, new T.BoxGeometry(.31, .27, .07), ambar);
  const tela = pieza(paquete, new T.SphereGeometry(.42, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), mate(COLOR.rosa), 0, .55); tela.material.side = T.DoubleSide;
  [-1, 1].forEach(x => { const m = pieza(paquete, new T.CylinderGeometry(.008, .008, .5, 4), acero, x * .22, .34); m.rotation.z = -x * .5; });

  // Los mensajes del cielo solo salen si no tapan nada. Si nadie tocó, además esperan a que no haya otro
  const decir = (punto, texto, tono, dura, tocado) => {
    const lugar = () => enPantalla(punto());
    if ((tocado || !mensajes.hay()) && mensajes.cabe(lugar(), texto.length * 8 + 26)) mensajes.decir(lugar, texto, tono, dura);
  };
  const encima = (o, alto) => () => o.position.clone().add(new T.Vector3(0, alto, 0));
  const suave = k => k * k * (3 - 2 * k);

  // ---------- Quién pasa: giran alrededor de la torre, sin cruzar el texto
  const enVuelo = [];
  const asomar = t => Math.min(1, t / .07, (1 - t) / .07);
  const VIAJES = {
    avion() {
      const sentido = Math.random() < .5 ? 1 : -1, a0 = entre(0, 6.28), sube = entre(5.2, 7), texto = enOrden(LETREROS);
      let alReves = null;
      return { objeto: avion, dura: 17, alcance: .9, gracia: 2, truco(tocado) { // tirabuzón
        decir(encima(avion, .7), 'avion.girar()', 'cielo', 1.8, tocado);
      }, mover(t, reloj, g) {
        const a = a0 + sentido * t * Math.PI * 3.1, r = 4.9 + Math.sin(t * 9) * .4;
        avion.position.set(Math.sin(a) * r, sube + Math.sin(t * Math.PI) * 2.6 + Math.sin(g * Math.PI) * 1.1, Math.cos(a) * r);
        avion.rotation.set(0, a + (sentido < 0 ? Math.PI : 0), 0);
        cuerpoAvion.rotation.x = sentido * -.26 + Math.sin(reloj * 1.7) * .05 + suave(g) * Math.PI * 4;
        helice.rotation.x = reloj * 26;
        const pos = lona.attributes.position;
        for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(reloj * 6 + pos.getX(i) * 2.6) * .04 * (1.45 - pos.getX(i)));
        pos.needsUpdate = true;
        const espalda = Math.cos(avion.rotation.y) < 0; // se está viendo la lona por detrás
        if (espalda !== alReves) { alReves = espalda; escribir(texto, espalda); }
        avion.scale.setScalar(Math.max(.001, asomar(t) * .85));
      } };
    },
    globo() {
      const g = enOrden(globos), izq = Math.random() < .5, a = izq ? entre(-1.5, -.9) : entre(.9, 1.9), r = izq ? entre(3, 3.5) : entre(4.6, 5.6), giro = entre(-.6, .6);
      return { objeto: g, dura: 27, alcance: 1.2, gracia: 1.4, truco(tocado) { // suelta un paquete en paracaídas
        if (paquete.parent) return;
        const desde = g.position.clone().add(new T.Vector3(0, -1.6, 0)), caida = { k: 0 }, baja = Math.max(1.6, desde.y / 1.7);
        escena.add(paquete);
        decir(encima(g, 1.8), 'paquete.soltar()', 'ambar', 1.7, tocado);
        gsap.timeline({ onUpdate() { paquete.position.set(desde.x * (1 - caida.k * .35) + Math.sin(caida.k * 11) * .22, desde.y + (.35 - desde.y) * caida.k, desde.z * (1 - caida.k * .35)); paquete.rotation.z = Math.sin(caida.k * 11 + 1) * .2; paquete.scale.setScalar(Math.max(.001, Math.min(1, caida.k * 9, (1 - caida.k) * 14))); }, onComplete: () => escena.remove(paquete) })
          .to(caida, { k: 1, duration: baja, ease: 'none' })
          .add(() => decir(encima(paquete, .9), 'entregado: 201 Created', 'verde', 1.9, tocado), baja - .3);
      }, mover(t, reloj, gr) {
        g.position.set(Math.sin(a) * r + Math.sin(reloj * .5) * .35, 1.8 + t * 13.5, Math.cos(a) * r);
        g.rotation.set(Math.sin(reloj * .7) * .05, t * 3 * giro * 2, Math.sin(reloj * .6) * .06);
        g.userData.llama.material.opacity = Math.min(1, Math.max(0, Math.sin(reloj * 2.1)) * .9 + Math.sin(gr * Math.PI));
        g.scale.setScalar(Math.max(.001, asomar(t) * .92));
      } };
    },
    pajaros() {
      const sentido = Math.random() < .5 ? 1 : -1, a0 = entre(0, 6.28), alto = entre(3.8, 6.5);
      return { objeto: bandada, dura: 15, alcance: 1.3, gracia: 3.6, truco(tocado) { // la bandada se abre en dos ramas y se vuelve a unir
        decir(encima(bandada, .8), 'git branch bandada', 'blanco', 1.6, tocado);
        gsap.delayedCall(2.5, () => bandada.parent && decir(encima(bandada, .8), 'git merge bandada', 'verde', 1.6, tocado));
      }, mover(t, reloj, g) {
        const a = a0 + sentido * t * Math.PI * 2.7;
        bandada.position.set(Math.sin(a) * 5.6, alto + Math.sin(t * 8) * .7, Math.cos(a) * 5.6);
        bandada.rotation.set(0, a + (sentido < 0 ? Math.PI : 0), 0);
        pajaros.forEach(p => { const b = Math.sin(reloj * 11 + p.userData.fase) * .75; p.userData.izq.rotation.x = -b; p.userData.der.rotation.x = b; p.position.y = Math.sin(reloj * 2 + p.userData.fase) * .1 + p.userData.rama * Math.sin(g * Math.PI) * .5; p.position.z = p.userData.z + p.userData.rama * Math.sin(g * Math.PI) * 1.5; });
        bandada.scale.setScalar(Math.max(.001, asomar(t) * .8));
      } };
    },
    dron() {
      const sentido = Math.random() < .5 ? 1 : -1, a0 = entre(0, 6.28);
      return { objeto: dron, dura: 18, alcance: .8, gracia: 3.4, truco(tocado) { // revisa la ciudad
        decir(encima(dron, .6), 'dron.revisar(ciudad)', 'cielo', 1.7, tocado);
        gsap.delayedCall(2.6, () => dron.parent && decir(encima(dron, .6), 'todo en orden', 'verde', 1.5, tocado));
      }, mover(t, reloj, g) {
        const a = a0 + sentido * t * Math.PI * 2.3, r = 4.7 + Math.sin(t * 13) * .7;
        dron.position.set(Math.sin(a) * r, 4.4 + Math.sin(reloj * 1.3) * .18 - Math.sin(g * Math.PI) * .9, Math.cos(a) * r);
        dron.rotation.set(Math.sin(reloj * 1.1) * .08, a + (sentido < 0 ? Math.PI : 0), -.16);
        helices.forEach((h, i) => { h.rotation.y = reloj * (i % 2 ? 31 : -31); });
        haz.material.opacity = Math.sin(g * Math.PI) * (.2 + Math.sin(reloj * 9) * .05);
        dron.scale.setScalar(Math.max(.001, asomar(t) * .95));
      } };
    },
    cohete() {
      const a = alAzar([entre(-1.3, -.8), entre(.8, 1.5)]), x = Math.sin(a) * 5.4, z = Math.cos(a) * 5.4, rastro = [];
      humo.forEach(h => { h.material.opacity = 0; escena.add(h); });
      let aviso = 0;
      return { objeto: cohete, dura: 7, alcance: .9, gracia: 1, truco() {}, alTerminar: () => humo.forEach(h => escena.remove(h)), mover(t, reloj) {
        const k = Math.max(0, (t - .27) / .73), y = .9 + 17 * k * k, tiembla = t < .3 ? Math.sin(reloj * 60) * .025 : 0; // cuenta regresiva y despegue
        if (!aviso) { aviso = 1; decir(() => new T.Vector3(x, 2.1, z), '3, 2, 1... deploy', 'ambar', 1.7); }
        if (k > .42 && aviso === 1) { aviso = 2; decir(() => new T.Vector3(x, 2.4, z), 'en producción', 'verde', 1.8); }
        cohete.position.set(x + tiembla + k * k * 1.6, y, z);
        cohete.rotation.set(0, reloj * .8, -k * .16);
        cohete.scale.setScalar(Math.max(.001, Math.min(1, t * 14)) * 1.05);
        fuego.visible = t > .2; fuego.scale.set(1, .7 + Math.sin(reloj * 40) * .25 + k, 1);
        rastro.unshift([cohete.position.x, y - 1, z]); rastro.length = Math.min(rastro.length, 100);
        humo.forEach((h, i) => { const p = rastro[Math.min(rastro.length - 1, i * 6)]; h.position.set(p[0] + Math.sin(i * 2.4) * .12, Math.max(.2, p[1]), p[2]); h.scale.setScalar(.5 + i * .09); h.material.opacity = t > .2 ? (1 - i / 16) * .5 * Math.min(1, (1 - t) * 6) : 0; });
      } };
    },
  };
  let reloj = 0;
  function lanzar(que) {
    const v = VIAJES[que]();
    if (v.objeto.parent) return false; // todavía está en el aire
    Object.assign(v, { t: 0, g: 0, enGracia: false, sola: entre(.3, .5) });
    v.mover(0, reloj, 0);
    escena.add(v.objeto); enVuelo.push(v);
    return true;
  }
  function hacerGracia(v, tocado) {
    if (v.enGracia) return;
    v.enGracia = true; v.g = 0; v.sola = 2; // sin que nadie toque, solo una vez por pasada
    v.truco(tocado);
  }

  // ---------- Ciudades vecinas
  const vecinas = [], TONOS = ['#2B5C96', '#356AA8', '#244F83', '#3F78B8'], apagada = new T.Color('#24476F'), prendida = new T.Color(COLOR.ambar);
  function crearVecina(semilla) {
    let s = semilla;
    const azar = () => (s = s * 16807 % 2147483647) / 2147483647, g = new T.Group(), caja = new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), ventana = new T.MeshBasicMaterial({ color: COLOR.ambar });
    const base = pieza(g, new T.CylinderGeometry(1, .9, .13, 48), mate('#1D3F6D'), 0, -.066);
    base.material.emissive = new T.Color('#0B1D36');
    const borde = pieza(g, new T.TorusGeometry(1, .016, 6, 64).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: COLOR.cielo }));
    borde.position.y = 0;
    const materiales = TONOS.map(mate), copa = mate('#3FA584'), bola = new T.IcosahedronGeometry(.06, 1);
    for (let i = 0; i < 13; i++) {
      const a = i / 13 * Math.PI * 2 + azar() * .2, r = i % 2 ? .47 : .73, h = .16 + azar() * (i % 2 ? .4 : .22), w = .15 + azar() * .07;
      const m = pieza(g, caja, materiales[i % 4], Math.sin(a) * r, 0, Math.cos(a) * r); m.scale.set(w, h, w); m.rotation.y = a;
      for (let k = 0; k < 3; k++) { const v = pieza(m, new T.BoxGeometry(.2, .035 / h, .02), ventana, (k % 2 - .5) * .42, .28 + k * .24, .505); v.visible = azar() > .25; }
    }
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; if (azar() > .3) pieza(g, bola, copa, Math.sin(a) * .93, .05, Math.cos(a) * .93); }
    for (let i = 0; i < 6; i++) pieza(g, new T.CylinderGeometry(.034 + (5 - i) * .016, .05 + (5 - i) * .016, .2, 4), i % 2 ? blanco : naranja, 0, .1 + i * .2);
    const luz = brillo(COLOR.naranja, .5, .8); luz.position.y = 1.32; g.add(luz);
    pieza(g, new T.SphereGeometry(.045, 12, 8), new T.MeshBasicMaterial({ color: COLOR.naranja }), 0, 1.3);
    Object.assign(g.userData, { ventana, luz });
    fundir(g);
    return g;
  }
  // Punto del mundo que cae en un pixel, a la profundidad de la torre
  const alMundo = (x, y, fondo) => {
    const p = new T.Vector3(x / vista.W * 2 - 1, 1 - y / vista.H * 2, 0).unproject(camara).sub(camara.position).normalize(), eje = camara.getWorldDirection(new T.Vector3());
    return camara.position.clone().addScaledVector(p, (camara.position.length() + fondo) / p.dot(eje));
  };
  let conectado = 0, agarrada = null;
  const LIMITE = 1.5; // cuánto se estira el cable antes de soltarse
  const puntaDe = v => new T.Vector3(0, 1.3 * v.escala, 0).applyEuler(v.isla.rotation).add(v.isla.position);
  function tender(v) { // el cable va de la torre a la antena de la isla, donde esté
    const torre = new T.Vector3(0, ALTO_TORRE, 0), punta = puntaDe(v);
    v.curva = new T.QuadraticBezierCurve3(torre, torre.clone().lerp(punta, .5).add(new T.Vector3(0, 2.4 + v.i * .4, 0)), punta);
    v.lazo.geometry.dispose();
    v.lazo.geometry = new T.TubeGeometry(v.curva, 48, .028, 5);
    v.indices = v.lazo.geometry.index.count;
  }
  function acomodar() {
    vecinas.splice(0).forEach(v => { v.vuelta?.kill(); escena.remove(v.isla, v.lazo, v.pulso); v.lazo.geometry.dispose(); });
    agarrada = null;
    zonas().forEach(([x, y, radio], i) => {
      const isla = crearVecina(97 + i * 331), tenue = x < vista.cx; // a la izquierda está el texto: enlace muy tenue
      const lazo = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: COLOR.ambar, transparent: true, opacity: tenue ? .16 : .55 }));
      const v = { isla, lazo, pulso: brillo('#FFF3D6', .95), escala: radio / vista.u, casa: alMundo(x, y, 6), i, tenue: tenue ? .3 : 1,
        desp: new T.Vector3(), vel: new T.Vector3(), ladeo: { x: 0, z: 0, vx: 0, vz: 0 }, cable: 1, estado: 'quieta', suelta: 0 };
      isla.position.copy(v.casa);
      tender(v);
      escena.add(isla, lazo, v.pulso);
      vecinas.push(v);
    });
    conectar(conectado);
  }
  function pintarVecina(v) {
    const t = Math.min(1, Math.max(0, conectado * 1.7 - v.i * .16)), llega = Math.min(1, Math.max(0, (t - .35) / .5)), b = 1 + 1.9 * (llega - 1) ** 3 + 1.9 * .47 * (llega - 1) ** 2;
    v.lazo.geometry.setDrawRange(0, Math.floor(v.indices / 6 * Math.min(1, t * 1.8) * v.cable) * 6);
    v.lazo.visible = t > .01 && v.cable > .01;
    v.isla.visible = llega > .01;
    v.isla.scale.setScalar(Math.max(.001, b * v.escala));
  }
  function conectar(k) { // 0: la ciudad sola; 1: todas enlazadas
    conectado = k;
    vecinas.forEach(pintarVecina);
  }
  // El mensaje va encima de la isla; si ahí tapa algo, debajo
  const avisar = (v, texto, tono, dura) => {
    const lugares = [() => enPantalla(puntaDe(v).add(new T.Vector3(0, .35, 0))), () => { const p = enPantalla(v.isla.position); return { x: p.x, y: p.y + v.escala * vista.u * .62 + 40 }; }];
    const lugar = lugares.find(l => mensajes.cabe(l(), texto.length * 8 + 26));
    if (lugar) mensajes.decir(lugar, texto, tono, dura);
  };
  // Se suelta el cable: se recoge hacia la torre, se apagan las luces de la isla
  function soltarCable(v) {
    v.estado = 'suelta';
    v.vuelta?.kill();
    v.vuelta = gsap.timeline().to(v, { cable: 0, duration: .45, ease: 'power2.out', onUpdate: () => pintarVecina(v) }, 0)
      .to(v.isla.userData.ventana.color, { r: apagada.r, g: apagada.g, b: apagada.b, duration: .12, repeat: 4, yoyo: true }, 0)
      .to(v.isla.userData.luz.material, { opacity: .1, duration: .3 }, 0);
    v.ladeo.vx += entre(-2, 2); v.ladeo.vz += entre(-3, 3); // el tirón la sacude
    avisar(v, enOrden(['conexión perdida', 'error: sin señal', 'ping: sin respuesta']), 'naranja', 1.7);
  }
  // De vuelta en su sitio, la torre le tiende el cable otra vez
  function reconectar(v) {
    v.estado = 'conectando';
    v.desp.set(0, 0, 0); v.vel.set(0, 0, 0);
    avisar(v, 'reconectando...', 'ambar', 1.2);
    v.vuelta?.kill();
    v.vuelta = gsap.timeline().to(v, { cable: 1, duration: 1.2, ease: 'power1.inOut', onUpdate: () => pintarVecina(v) }, .3)
      .to(v.isla.userData.ventana.color, { r: prendida.r, g: prendida.g, b: prendida.b, duration: .4 }, 1.45)
      .to(v.isla.userData.luz.material, { opacity: .8, duration: .4 }, 1.45)
      .add(() => { v.estado = 'quieta'; v.ladeo.vz += 1; avisar(v, enOrden(['200 OK, de vuelta', 'conexión estable', 'enlace restablecido']), 'verde', 1.7); }, 1.5);
  }
  function moverIsla(v, dt) {
    const l = v.ladeo, enMano = agarrada === v;
    if (enMano) { // va detrás del mouse, con peso
      const falta = v.destino.clone().sub(v.desp);
      v.vel.addScaledVector(falta, 95 * dt).multiplyScalar(Math.exp(-13 * dt));
    } else if (v.estado !== 'conectando') {
      // Al soltarla flota un momento y después vuelve despacio
      const tira = v.estado === 'suelta' ? Math.min(1, Math.max(0, v.suelta - .7) / 1.4) * 2.6 : 60;
      v.suelta += dt;
      v.vel.addScaledVector(v.desp, -tira * dt).multiplyScalar(Math.exp(-(v.estado === 'suelta' ? 2.7 : 9) * dt));
    }
    v.desp.addScaledVector(v.vel, dt);
    // Se ladea según hacia dónde la llevan y se sigue meciendo al quedar libre
    const fuerza = enMano ? 1 : .35;
    l.vx += (-l.x * 46 + v.vel.y * -2.2 * fuerza) * dt; l.vz += (-l.z * 46 - v.vel.x * 5 * fuerza) * dt;
    const roce = Math.exp(-(v.estado === 'quieta' ? 3.2 : 1.7) * dt);
    l.vx *= roce; l.vz *= roce; l.x += l.vx * dt; l.z += l.vz * dt;
    const activa = v.desp.lengthSq() > 1e-5 || v.vel.lengthSq() > 1e-4;
    v.isla.position.copy(v.casa).add(v.desp);
    v.isla.position.y += Math.sin(reloj * .9 + v.i * 2) * .1;
    v.isla.rotation.set(Math.max(-.42, Math.min(.42, l.x)), reloj * .12 + v.i, Math.max(-.42, Math.min(.42, l.z)));
    if (v.estado === 'quieta' && (activa || enMano)) {
      tender(v); pintarVecina(v);
      const tension = Math.min(1, v.desp.length() / LIMITE);
      v.lazo.material.color.set(COLOR.ambar).lerp(new T.Color(COLOR.naranja), tension);
      v.lazo.material.opacity = Math.max(v.tenue < 1 ? .16 : .55, tension * .9);
      if (v.desp.length() > LIMITE) soltarCable(v);
    }
    if (v.estado === 'suelta' && !enMano && v.suelta > 1.2 && v.desp.length() < .06 && v.vel.length() < .25) {
      v.isla.position.copy(v.casa); l.x *= .5; tender(v); v.lazo.material.color.set(COLOR.ambar); v.lazo.material.opacity = v.tenue < 1 ? .16 : .55;
      reconectar(v);
    }
  }

  return {
    acomodar, conectar, lanzar,
    // Qué hay bajo el mouse (en pixeles del lienzo): una isla o algo que va volando
    bajo(x, y) {
      const vuela = enVuelo.find(v => { const p = enPantalla(v.objeto.position, true); return Math.hypot(p.x - x, p.y - y) < Math.max(26, v.alcance * vista.u); });
      if (vuela) return { tipo: 'vuelo', v: vuela };
      const isla = vecinas.find(v => { const p = enPantalla(v.isla.position, true), r = v.escala * vista.u; return v.isla.visible && Math.abs(p.x - x) < r * 1.05 && y > p.y - r * 1.45 && y < p.y + r * .6; });
      return isla ? { tipo: 'isla', v: isla } : null;
    },
    tocar: o => o.tipo === 'vuelo' && hacerGracia(o.v, true),
    agarrar(v, x, y) {
      if (v.estado === 'conectando') { v.vuelta?.kill(); v.estado = 'suelta'; v.cable = 0; pintarVecina(v); }
      agarrada = v;
      v.asidero = alMundo(x, y, 6).sub(v.desp);
      v.destino = v.desp.clone();
    },
    llevar(x, y) { agarrada?.destino.copy(alMundo(x, y, 6).sub(agarrada.asidero)); },
    soltar() { if (agarrada) agarrada.suelta = 0; agarrada = null; },
    estadoIslas: () => vecinas.map(v => [v.estado, +v.desp.length().toFixed(2), +v.cable.toFixed(2)]),
    avanzar(dt) {
      reloj += dt;
      for (let i = enVuelo.length - 1; i >= 0; i--) {
        const v = enVuelo[i];
        v.t += dt / v.dura;
        if (v.enGracia && (v.g += dt / v.gracia) >= 1) { v.g = 0; v.enGracia = false; }
        if (v.t > v.sola) hacerGracia(v);
        if (v.t >= 1) { escena.remove(v.objeto); v.alTerminar?.(); enVuelo.splice(i, 1); } else v.mover(v.t, reloj, v.g);
      }
      vecinas.forEach(v => {
        moverIsla(v, dt);
        const t = (reloj * .34 + v.i * .29) % 1; // señales que van y vienen por el enlace
        v.curva.getPoint(v.i % 2 ? 1 - t : t, v.pulso.position);
        v.pulso.material.opacity = conectado >= 1 && v.estado === 'quieta' ? Math.sin(t * Math.PI) * v.tenue : 0;
      });
    },
  };
};

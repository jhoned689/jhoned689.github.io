// Visitas de la ciudad 3D: un pulpo que programa, un café, un pato, un gato, un dinosaurio, una serpiente, un apagón y estrellas fugaces.
// Cada una llega y se va a su manera: del agua, de una alcantarilla, de detrás del edificio...
// Cada figura se crea la primera vez que sale y después se reutiliza.
window.darExtras = contexto => {
  const { T, isla, cuerpos, mensajes, puntoMensaje, brillo, COLOR, tiempo, poner, grupoDe, mitad } = contexto;
  const mate = c => new T.MeshLambertMaterial({ color: c }), plano = c => new T.MeshBasicMaterial({ color: c });
  const pieza = (padre, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); padre.add(m); return m; };
  const bola = (padre, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = pieza(padre, new T.SphereGeometry(r, 20, 14), mat, x, y, z); m.scale.set(sx, sy, sz); return m; };
  const negro = mate('#0A1322'), blanco = mate('#FFFFFF'), guia = new T.Object3D(), hechas = {}, afuera = new Set();
  const ojos = (padre, x, y, z, r) => [-1, 1].forEach(l => { bola(padre, r, blanco, l * x, y, z); bola(padre, r * .55, negro, l * x, y, z + r * .62); });
  const enCadena = (malla, k, x, y, z, tam) => { guia.position.set(x, y, z); guia.scale.setScalar(tam); guia.updateMatrix(); malla.setMatrixAt(k, guia.matrix); malla.instanceMatrix.needsUpdate = true; };

  // ---------- Piezas para entrar y salir
  const frente = () => -isla.rotation.y, ARRIBA = new T.Vector3(0, 1, 0);
  // De lado, tal como lo ve quien mira: dx unidades a la derecha del punto
  const alLado = (x, z, dx) => [x + Math.cos(isla.rotation.y) * dx, z + Math.sin(isla.rotation.y) * dx];
  // Lo que está por debajo de una altura no se dibuja: así algo puede salir del piso, del agua o de un techo
  const recortar = g => { const corte = new T.Plane(); g.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.clippingPlanes = [corte]; } }); return corte; };
  const aRas = (corte, alto) => corte.set(ARRIBA, -alto).applyMatrix4(isla.matrixWorld);
  const gota = new T.SphereGeometry(1, 8, 6), pinturas = {};
  function chispas(padre, x, y, z, tono, { cuantas = 12, fuerza = 1, sube = 2.6, pesa = 4.6, tam = .07, dura = .9 } = {}) {
    const m = new T.InstancedMesh(gota, pinturas[tono] ??= mate(tono), cuantas), n = { t: 0 };
    const pintar = () => { for (let k = 0; k < cuantas; k++) { const a = k * 2.4, r = fuerza * (.45 + k % 3 * .3) * n.t; enCadena(m, k, x + Math.cos(a) * r, y + sube * (.6 + k % 4 * .16) * n.t - pesa * n.t * n.t, z + Math.sin(a) * r, Math.max(.0001, tam * (1 - n.t / dura))); } };
    m.frustumCulled = false; padre.add(m); pintar();
    gsap.to(n, { t: dura, duration: dura, ease: 'none', onUpdate: pintar, onComplete() { m.removeFromParent(); m.dispose(); } });
  }
  // Alcantarillas: una fija al final de cada avenida. Cuando alguien sale, se pone encima una que abre
  const BORDE = 8.56, CIELO = 31, /* más alto que el borde de la pantalla */ hierro = mate('#5F7FA3'), acero = mate(COLOR.acero), hondo = plano('#050B16'), libres = [];
  const fijas = new T.InstancedMesh(new T.CylinderGeometry(.42, .42, .04, 24), hierro, 6);
  for (let k = 0; k < 6; k++) enCadena(fijas, k, Math.sin(k * Math.PI / 3) * BORDE, .02, Math.cos(k * Math.PI / 3) * BORDE, 1);
  isla.add(fijas);
  function boca(x, z, r) {
    const b = libres.pop() ?? (() => {
      const g = new T.Group(), tapa = new T.Group();
      pieza(g, new T.CylinderGeometry(1.14, 1.18, .1, 28), acero, 0, .05); pieza(g, new T.CylinderGeometry(1, 1, .02, 28), hondo, 0, .11);
      pieza(tapa, new T.CylinderGeometry(1, 1, .12, 28), hierro); [-.45, 0, .45].forEach(d => pieza(tapa, new T.BoxGeometry(1.5 - Math.abs(d), .03, .14), acero, 0, .07, d));
      g.add(tapa);
      return { g, pintar() { const k = b.k; tapa.position.set(k * 2.25, .16 + Math.sin(k * Math.PI) * 1.5 - k * .1 + (b.tiembla ? Math.abs(Math.sin(performance.now() * .03)) * .16 : 0), 0); tapa.rotation.z = -k * Math.PI * 2 + (b.tiembla ? Math.sin(performance.now() * .04) * .09 : 0); }, quitar() { isla.remove(g); libres.push(b); } };
    })();
    b.k = 0; b.tiembla = false; b.g.position.set(x, 0, z); b.g.rotation.y = frente(); b.g.scale.setScalar(r); b.pintar(); isla.add(b.g);
    return b;
  }
  // La avenida que mejor se ve y el lado donde cabe el mensaje
  function puerta() {
    const f = frente(), avenidas = [0, 1, 2, 3, 4, 5].map(k => k * Math.PI / 3).sort((a, b) => Math.cos(b - f) - Math.cos(a - f)).slice(0, 3);
    for (const a of avenidas) for (const lado of [-1, 1]) {
      const x = Math.sin(a) * BORDE, z = Math.cos(a) * BORDE, lugar = () => { const [q, w] = alLado(x, z, lado * 2.7); return puntoMensaje(q, 1.1, w); };
      if (mensajes.cabe(lugar(), 210)) return { x, z, a, lado, lugar };
    }
  }

  const GRANDE = 1.35; // se ven bien desde lejos sin tapar la ciudad
  const FIGURAS = {
    // Ocho brazos, cuatro portátiles
    pulpo() {
      const g = new T.Group(), piel = mate('#B08CF0'), cuerpo = new T.Group(), portatiles = [];
      g.add(cuerpo);
      bola(cuerpo, .44, piel, 0, .78, 0, 1, 1.12, .96); ojos(cuerpo, .17, .72, .36, .11);
      [-1, 1].forEach(l => bola(cuerpo, .06, mate(COLOR.rosa), l * .31, .58, .31, 1, .6, .5));
      pieza(cuerpo, new T.TorusGeometry(.07, .016, 8, 14, Math.PI).rotateZ(Math.PI), negro, 0, .6, .42);
      const brazos = new T.InstancedMesh(new T.SphereGeometry(.115, 12, 8), piel, 48);
      brazos.frustumCulled = false; g.add(brazos);
      for (let i = 0; i < 4; i++) {
        const p = new T.Group(), a = i * Math.PI / 2 + Math.PI / 4;
        pieza(p, new T.BoxGeometry(.42, .03, .28), mate('#DCE9F5')); const pantalla = pieza(p, new T.BoxGeometry(.42, .28, .025), mate(COLOR.tinta), 0, .14, .14); pantalla.rotation.x = .3;
        p.userData.lineas = [0, 1, 2].map(k => pieza(pantalla, new T.BoxGeometry(.3 - k * .06, .03, .01), plano([COLOR.ambar, COLOR.verde, COLOR.cielo][k]), -.02 * k, .07 - k * .07, -.02));
        p.userData.a = a; g.add(p); portatiles.push(p);
      }
      return { g, alto: 1.75, habla: [2.5, 4.9], dura: 8.4, dice: ['pulpo.programar(8)', 'ocho ramas a la vez', 'un brazo por proyecto'], responde: ['merge sin conflictos', 'ocho commits, cero bugs', 'y sin café'],
        // Baja como una medusa y se va a chorro, dejando la tinta
        guion(t, n, { sitio }) {
          Object.assign(n, { y: CIELO, pose: 1, trabaja: 0 });
          t.to(n, { y: 0, duration: 2.2, ease: 'power2.out' }, 0).to(n, { pose: 0, duration: .5, ease: 'back.out(2)' }, 1.8)
            .to(n, { aplasta: .7, duration: .12, yoyo: true, repeat: 1 }, 1.95).to(n, { trabaja: 1, duration: .5, ease: 'back.out(1.8)' }, 2.2)
            .to(n, { trabaja: 0, duration: .3, ease: 'power2.in' }, 6.8).to(n, { aplasta: 1, duration: .3, ease: 'power2.out' }, 7)
            .add(() => { chispas(sitio, 0, .5, 0, '#5B3FA0', { cuantas: 18, fuerza: 1.5, sube: .9, pesa: .3, tam: .34, dura: 1.2 }); }, 7.3)
            .to(n, { aplasta: -.8, pose: -1, duration: .2 }, 7.3).to(n, { y: CIELO, duration: 1.05, ease: 'power2.in' }, 7.3);
        }, mover(t, n) {
        const abre = Math.max(0, n.pose) * (.75 + Math.sin(t * 9) * .35), cierra = Math.max(0, -n.pose);
        cuerpo.position.y = Math.abs(Math.sin(t * 4)) * .05; cuerpo.rotation.z = Math.sin(t * 2) * .06;
        for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) {
          const a = i * Math.PI / 4 + Math.sin(t * 3 + i) * .05 * j, r = .2 + j * .13, teclea = i % 2 ? Math.sin(t * 15 + i * 2) * .045 * j : Math.sin(t * 3 + i + j * .8) * .05;
          const q = r * (1 - cierra * .16 * j) * (1 + abre * .25); enCadena(brazos, i * 6 + j, Math.sin(a) * q, .34 - j * .055 + (i % 2 ? j * .07 * n.trabaja : 0) + teclea + abre * j * .11 - cierra * j * .19, Math.cos(a) * q, 1.15 - j * .13);
        }
        portatiles.forEach((p, i) => { const a = p.userData.a; p.position.set(Math.sin(a) * 1.02, .3 + Math.sin(t * 2.4 + i) * .04, Math.cos(a) * 1.02); p.rotation.y = a; p.scale.setScalar(Math.max(.001, n.trabaja)); p.userData.lineas.forEach((l, k) => { l.scale.x = .25 + .75 * Math.abs(Math.sin(t * 2.2 + k * 1.3 + i)); }); });
      } };
    },
    cafe() {
      const g = new T.Group(), taza = new T.Group(), liquido = mate('#5A3219');
      g.add(taza);
      const pared = pieza(taza, new T.CylinderGeometry(.46, .38, .78, 28, 1, true), new T.MeshLambertMaterial({ color: '#FFFFFF', side: T.DoubleSide }), 0, .4);
      pieza(taza, new T.CylinderGeometry(.42, .385, .2, 28, 1, true), mate(COLOR.naranja), 0, .34).scale.setScalar(1.03);
      pieza(taza, new T.CylinderGeometry(.38, .38, .03, 28), blanco, 0, .02); pieza(taza, new T.TorusGeometry(.19, .05, 10, 20), blanco, .52, .42);
      const nivel = pieza(taza, new T.CylinderGeometry(.42, .4, .02, 28), liquido), vapor = [0, 1, 2, 3, 4, 5].map(() => { const s = brillo('#DCE9F5', .5); g.add(s); return s; });
      return { g, pared, alto: 1.7, dice: ['sin café no compila', 'cargando café...', 'while (sueño) café()'], responde: ['cafeína al 100 %', 'ahora sí compila', 'café.length = 3'], enciende: 1,
        guion(t, n) { Object.assign(n, { y: 4.4, tam: 0 }); t.to(n, { tam: 1, duration: .3 }, 0).to(n, { y: 0, duration: 1, ease: 'bounce.out' }, 0).to(n, { tam: 0, duration: .4, ease: 'back.in(1.8)' }, 7); }, mover(t) {
        const lleno = Math.min(1, Math.max(0, (t - 1.2) / 1.8)); nivel.position.y = .1 + lleno * .58; nivel.scale.setScalar(.86 + lleno * .14);
        taza.rotation.z = Math.sin(t * 7) * .07 * Math.max(0, 1 - Math.abs(t - 3.6));
        vapor.forEach((s, i) => { const k = (t * .55 + i / 6) % 1; s.position.set(Math.sin(k * 6 + i * 2) * .14, .85 + k * 1.1, 0); s.scale.setScalar(.25 + k * .5); s.material.opacity = lleno * Math.sin(k * Math.PI) * .55; });
      } };
    },
    // El pato de goma: se le explica el código y el error aparece solo. Sale del agua de su piscina y se va de clavado
    pato() {
      const g = new T.Group(), pato = new T.Group(), alberca = new T.Group(), amarillo = mate('#FFD02E'), pico = mate(COLOR.naranja), cabeza = new T.Group(), NIVEL = .27;
      bola(pato, .42, amarillo, 0, .34, 0, 1.2, .8, .95); pieza(pato, new T.ConeGeometry(.17, .36, 14), amarillo, -.5, .52, 0).rotation.z = .85;
      [-1, 1].forEach(l => bola(pato, .22, amarillo, -.06, .4, l * .33, 1.2, .7, .5));
      cabeza.position.set(.26, .84, 0); pato.add(cabeza);
      bola(cabeza, .29, amarillo, 0, 0, 0); bola(cabeza, .13, pico, .3, -.04, 0, 1.25, .5, 1.1); [-1, 1].forEach(l => bola(cabeza, .045, negro, .2, .09, l * .16));
      [[.12, COLOR.rosa], [.31, COLOR.ambar]].forEach(([y, c]) => pieza(alberca, new T.TorusGeometry(.98, .13, 12, 36).rotateX(Math.PI / 2), mate(c), 0, y));
      const agua = pieza(alberca, new T.CylinderGeometry(.95, .95, .02, 36), mate('#4FA8E8'), 0, NIVEL - .01), ondas = [0, 1].map(() => pieza(alberca, new T.TorusGeometry(1, .012, 4, 36).rotateX(Math.PI / 2), plano('#CFE8FB'), 0, NIVEL + .01));
      g.add(pato, alberca);
      return { g, quien: pato, corta: recortar(pato), nivel: NIVEL, talla: 1.05, alto: 1.75, habla: [2.2, 4.6], dura: 8.8, dice: ['pato, te explico el código', 'pato, ¿por qué falla?'], responde: ['ah, ya vi el error', 'cuac: era la línea 42', 'gracias, pato'],
        guion(t, n, { sitio }) {
          Object.assign(n, { y: -1.8, giro: -.9, agua: 0, fuga: 0 });
          const salpica = (fuerza, cuantas = 14) => () => chispas(sitio, 0, NIVEL, 0, '#8CCBF5', { fuerza, cuantas, sube: 3.4, tam: .085 });
          t.to(n, { agua: 1, duration: .9, ease: 'elastic.out(1,.55)' }, 0).add(salpica(.3, 5), .8).add(salpica(.3, 5), 1.05)
            .add(salpica(1.3, 20), 1.3).to(n, { y: .8, duration: .34, ease: 'power2.out' }, 1.3).to(n, { y: .12, duration: .32, ease: 'power2.in' }, 1.64).add(salpica(1, 12), 1.94).to(n, { aplasta: .6, duration: .12, yoyo: true, repeat: 1 }, 1.94)
            .to(cabeza.rotation, { z: .28, duration: .35, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 2.6).to(n, { aplasta: .5, duration: .13, yoyo: true, repeat: 3 }, 4.3)
            .to(n, { y: 1.3, duration: .36, ease: 'power2.out' }, 6.5).to(n, { vuelco: -2.1, duration: .55, ease: 'sine.inOut' }, 6.55).to(n, { y: -1.9, duration: .42, ease: 'power2.in' }, 6.86).add(salpica(1.5, 24), 7.02)
            .to(n, { fuga: 1, duration: 1.2, ease: 'power1.in' }, 7.6);
        }, mover(t, n) {
          pato.position.y += Math.sin(t * 2.6) * .035; pato.rotation.x = Math.sin(t * 2.1) * .05;
          const q = n.fuga, s = Math.max(.001, n.agua * (1 - q * .97)); // al final se desinfla y sale volando sin rumbo
          alberca.position.set(Math.sin(q * 15) * q * 1.6, q * 4.5, Math.cos(q * 11) * q * .8 - q * .8); alberca.rotation.set(q * 7, q * 19, q * 4); alberca.scale.set(s, Math.max(.001, n.agua) * (1 - q * .97), s);
          agua.visible = !q; ondas.forEach((o, k) => { const u = (t * .5 + k / 2) % 1; o.scale.set(.3 + u * .55, 1, .3 + u * .55); o.visible = !q && t > 1.3; });
        } };
    },
    // Un gato de oficina: se asoma por detrás, salta, tumba lo que encuentra y termina en la caja de Schrödinger
    gato() {
      const g = new T.Group(), gato = new T.Group(), mesa = new T.Group(), caja = new T.Group(), pelo = mate('#F2A154'), cuerpo = new T.Group(), cola = new T.InstancedMesh(new T.SphereGeometry(.055, 10, 8), pelo, 9);
      g.add(gato, mesa, caja); gato.add(cuerpo); mesa.scale.setScalar(GRANDE); cola.frustumCulled = false; cuerpo.add(cola);
      bola(cuerpo, .3, pelo, 0, .3, -.05, .9, 1.1, 1.1); bola(cuerpo, .16, blanco, 0, .28, .17, .9, 1.1, .7);
      const cabeza = new T.Group(); cabeza.position.set(0, .74, .12); cuerpo.add(cabeza);
      bola(cabeza, .25, pelo, 0, 0, 0, 1.1, .92, .95);
      [-1, 1].forEach(l => { const o = pieza(cabeza, new T.ConeGeometry(.095, .2, 4), pelo, l * .15, .24, 0); o.rotation.z = -l * .2; bola(cabeza, .06, blanco, l * .1, .02, .21); bola(cabeza, .028, negro, l * .1, .02, .265, .6, 1.5, 1); bola(cuerpo, .08, blanco, l * .13, .06, .26, 1, .7, 1.3); });
      bola(cabeza, .03, mate(COLOR.rosa), 0, -.05, .245);
      const pata = pieza(cuerpo, new T.CapsuleGeometry(.055, .3, 4, 10).rotateX(Math.PI / 2).translate(0, 0, .16), pelo, .16, .3, .12), cubo = pieza(mesa, new T.BoxGeometry(.26, .26, .26), mate(COLOR.verde), .2, .13, .62);
      pieza(caja, new T.BoxGeometry(1.3, 1.2, 1.3), mate('#C08A52'), 0, .6); pieza(caja, new T.BoxGeometry(.22, 1.21, 1.31), mate(COLOR.ambar), 0, .6); caja.visible = false;
      return { g, quien: gato, corta: recortar(gato), alto: 1.5, habla: [2.7, 4.9], dura: 9.6, dice: ['gato en producción', 'miau: sin permisos', 'gato.revisar(mesa)'], responde: ['lo tumbó, como siempre', 'git revert gato', 'no era un bug, era el gato'],
        guion(t, n, { atras, lugar }) {
          Object.assign(n, { x: -.35, y: -1.8, z: -atras, caja: CIELO, tapado: 0, chata: 1, vuela: 0 });
          t.to(n, { y: -.85, duration: .4, ease: 'back.out(1.4)' }, .1).to(n, { y: -1.7, duration: .2, ease: 'power2.in' }, .85).set(n, { x: .35 }, 1.06)
            .to(n, { y: -.7, duration: .3, ease: 'back.out(1.4)' }, 1.1).to(n, { y: -1.15, duration: .2 }, 1.55)
            .to(n, { x: 0, z: 0, duration: .6, ease: 'none' }, 1.8).to(n, { y: 1.1, duration: .3, ease: 'power2.out' }, 1.8).to(n, { y: 0, duration: .3, ease: 'power2.in' }, 2.1).to(n, { aplasta: .6, duration: .11, yoyo: true, repeat: 1 }, 2.38)
            .to(n, { caja: 0, duration: .75, ease: 'power2.in' }, 6.3).to(n, { aplasta: .8, tam: .8, duration: .1 }, 6.97).set(n, { tapado: 1 }, 7.07)
            .add(() => mensajes.decir(lugar, enOrden(['gato de Schrödinger', 'está vivo y no está']), 'ambar', 1.7), 7.15)
            .to(n, { caja: .28, duration: .11, yoyo: true, repeat: 3, ease: 'sine.out' }, 7.4)
            .to(n, { chata: .05, duration: .16, ease: 'power2.in' }, 8.35).to(n, { vuela: 1, duration: 1, ease: 'power1.in' }, 8.6);
        }, mover(t, n) {
        gato.visible = !n.tapado; caja.visible = n.caja < CIELO;
        caja.position.set(n.vuela * 7, n.caja + n.vuela * 5.5 + Math.sin(n.vuela * 9) * .5, -n.vuela * 2); caja.rotation.set(n.vuela * 6, n.vuela * 4, Math.sin(n.caja * 9) * .08 * n.tapado); caja.scale.set(1 - n.vuela * .9, n.chata, 1 - n.vuela * .9);
        const mira = Math.max(0, Math.min(1, (t - 6.2) * 4)); t -= 1.6;
        const toque = [1.9, 2.5, 3.1].reduce((s, q) => s + Math.max(0, 1 - Math.abs(t - q) * 6), 0), cae = Math.max(0, t - 3.15);
        pata.rotation.x = -.1 - toque * .55; pata.scale.z = 1 + toque * .5; cabeza.rotation.set(.12 + toque * .12 - mira * .5, Math.sin(t * 1.3) * .25, Math.sin(t * .9) * .08);
        cubo.position.set(.2 + cae * .3, .13 - cae * cae * 3.2, .62 + Math.min(.24, Math.max(0, t - 1.9) * .2) + cae * .8); cubo.rotation.set(cae * 5, 0, cae * 3); cubo.visible = cae < 1.1; mesa.visible = t > -1.5;
        for (let j = 0; j < 9; j++) enCadena(cola, j, Math.sin(t * 2.4 + j * .45) * .035 * j, .12 + j * .085, -.34 - Math.sin(j / 8 * 2.4) * .14, 1 - j * .05);
      } };
    },
    // El sistema viejo que nadie se atreve a apagar
    dino() {
      const g = new T.Group(), piel = mate('#57B586'), panza = mate('#D6F2DF'), cuerpo = new T.Group(), boca = new T.Group(), patas = [];
      g.add(cuerpo); cuerpo.rotation.y = -1;
      bola(cuerpo, .36, piel, 0, .56, 0, 1, 1.15, .85); bola(cuerpo, .27, panza, .15, .52, 0, 1, 1.15, .85);
      for (let j = 0; j < 6; j++) bola(cuerpo, .22 - j * .033, piel, -.3 - j * .15, .4 - j * .045, 0);
      bola(cuerpo, .2, piel, .16, .95, 0, 1, 1.3, .9); bola(cuerpo, .25, piel, .27, 1.2, 0, 1.25, .8, .9); boca.position.set(.2, 1.12, 0); cuerpo.add(boca); bola(boca, .2, piel, .16, -.06, 0, 1.25, .4, .8);
      [-1, 1].forEach(l => { bola(cuerpo, .07, blanco, .3, 1.33, l * .15); bola(cuerpo, .038, negro, .35, 1.34, l * .185); const m = pieza(cuerpo, new T.CylinderGeometry(.1, .13, .34, 12), piel, 0, .17, l * .19); patas.push(m); const b = pieza(cuerpo, new T.CapsuleGeometry(.04, .14, 4, 8), piel, .34, .72, l * .2); b.rotation.z = 1; });
      [[-.02, 1.42], [-.12, 1.2], [-.22, .98], [-.36, .76], [-.56, .58]].forEach(([x, y], k) => { const m = pieza(cuerpo, new T.ConeGeometry(.08, .18, 4), mate(COLOR.naranja), x, y, 0); m.rotation.z = .5 + k * .15; });
      return { g, corta: recortar(g), dice: ['sistema legado de 1998', 'nadie sabe quién lo hizo', 'corre en Windows 95'], responde: ['no lo toquen: funciona', 'documentación: extinta', 'migración: en 65 millones de años'], mover(t) {
        const paso = Math.sin(t * 6); patas.forEach((p, i) => { p.position.y = .17 + Math.max(0, i ? paso : -paso) * .1; }); cuerpo.position.y = Math.abs(paso) * .03; cuerpo.rotation.z = Math.sin(t * 3) * .04;
        boca.rotation.z = -Math.max(0, Math.sin((t - 1) * 2.4)) * .35;
      } };
    },
  };
  // Llega a un techo, hace lo suyo y se va. Cada figura trae su guion de entrada y salida
  function visita(que, i) {
    if (afuera.has(que)) return;
    afuera.add(que);
    const f = hechas[que] ??= FIGURAS[que](), e = cuerpos[i], techo = e.y + e.alto, grupo = grupoDe(i), lugar = () => puntoMensaje(e.x, techo + f.alto * (f.talla ?? GRANDE), e.z), { quien = f.g, dura = 7.4, habla: [uno, dos] = [1.1, 4] } = f;
    const n = { x: 0, y: 0, z: 0, tam: 1, aplasta: 0, giro: 0, vuelco: 0, t: 0 }, sitio = new T.Group();
    sitio.position.set(e.x, techo, e.z); sitio.rotation.y = frente(); sitio.add(f.g); isla.add(sitio); // de cara a quien mira
    const pintar = () => {
      const s = Math.max(.001, n.tam * (f.talla ?? GRANDE));
      quien.position.set(n.x, n.y, n.z); quien.rotation.set(0, n.giro, n.vuelco); quien.scale.set(s * (1 + n.aplasta * .3), s * (1 - n.aplasta * .35), s * (1 + n.aplasta * .3));
      f.mover(n.t, n);
      if (f.corta) aRas(f.corta, techo + (f.nivel ?? 0));
      if (f.enciende) poner(grupo, 2, n.t > 3 && n.t < 6.6 ? 1 : 0);
    };
    const t = tiempo({ onUpdate: pintar, onComplete() { isla.remove(sitio); afuera.delete(que); } }).to(n, { t: dura, duration: dura, ease: 'none' }, 0)
      .add(() => mensajes.decir(lugar, enOrden(f.dice), 'blanco', 2), uno).add(() => mensajes.decir(lugar, enOrden(f.responde), 'verde', 2.2), dos);
    f.guion(t, n, { sitio, lugar, atras: (e.ancho + e.fondo) / 4 + .45 });
    pintar();
  }
  // El dinosaurio: unas veces sale de la alcantarilla a la calle; otras, trepa la torre
  function dino() {
    if (afuera.has('dino')) return false;
    const p = puerta();
    if (!p) return false;
    const aLaTorre = enOrden(['calle', 'torre']) === 'torre', f = hechas.dino ??= FIGURAS.dino(), sen = Math.sin(p.a), cos = Math.cos(p.a), inicio = aLaTorre ? 2 : BORDE;
    const n = { t: 0, y: -2.9, d: 0, giro: .75, flaco: .5, aplasta: 0 }, b = boca(sen * inicio, cos * inicio, aLaTorre ? .5 : .42), sitio = new T.Group();
    const pared = y => mitad(y) / Math.max(Math.abs(sen), Math.abs(cos)) + .52, donde = () => inicio + (pared(Math.max(0, n.y)) - inicio) * n.d;
    const lugar = aLaTorre ? [[1, 6.4], [-1, 6.4], [1, 3.4], [-1, 3.4], [1, 2.4], [-1, 2.4]].map(([l, y]) => () => { const [x, z] = alLado(sen * 1.4, cos * 1.4, l * 5.2); return puntoMensaje(x, y, z); }).find(l => mensajes.cabe(l(), 220)) : p.lugar;
    if (!lugar) { b.quitar(); return false; }
    afuera.add('dino'); sitio.rotation.y = aLaTorre ? p.a : frente(); sitio.add(f.g); isla.add(sitio);
    const pintar = () => {
      sitio.position.set(sen * donde(), n.y, cos * donde()); f.g.rotation.y = n.giro; f.g.scale.set(1.3 * n.flaco * (1 + n.aplasta * .3), 1.3 * (1 - n.aplasta * .35), 1.3 * n.flaco * (1 + n.aplasta * .3));
      f.mover(n.t); aRas(f.corta, .05); b.pintar();
    };
    const polvo = (cuantas, y = .1) => () => chispas(isla, sen * donde(), y, cos * donde(), '#9FB6D0', { cuantas, fuerza: 1.5, tam: .1 });
    const t = tiempo({ onUpdate: pintar, onComplete() { isla.remove(sitio); b.quitar(); afuera.delete('dino'); } })
      .set(b, { tiembla: true }, 0).set(b, { tiembla: false }, .8).to(b, { k: 1, duration: .5, ease: 'power1.out' }, .8).add(polvo(14), .95)
      .to(n, { y: .9, duration: .45, ease: 'power2.out' }, .95).to(n, { flaco: 1, duration: .4, ease: 'back.out(2.5)' }, 1.2).to(n, { y: 0, duration: .26, ease: 'power2.in' }, 1.4).to(n, { aplasta: .8, duration: .11, yoyo: true, repeat: 1 }, 1.64).add(polvo(10), 1.66);
    const irse = cuando => t.to(n, { y: .7, duration: .28, ease: 'power2.out' }, cuando).to(n, { flaco: .5, duration: .25 }, cuando + .1).to(n, { y: -2.9, duration: .45, ease: 'power2.in' }, cuando + .28).add(polvo(8), cuando + .5).to(b, { k: 0, duration: .45, ease: 'power1.in' }, cuando + .7);
    if (aLaTorre) {
      t.to(n, { giro: Math.PI / 2 + 1, duration: .35 }, 1.85).to(n, { d: 1, duration: .4, ease: 'power1.in' }, 1.95).to(n, { y: 5, duration: 2, ease: 'sine.inOut' }, 2.2)
        .to(n, { giro: 0, duration: .4, ease: 'back.out(1.6)' }, 4.2).add(() => mensajes.decir(lugar, enOrden(['trepando a producción', 'dino.escalar(torre)']), 'naranja', 1.8), 3.4)
        .add(() => mensajes.decir(lugar, enOrden(['aquí hay mejor señal', 'RAWR: escalabilidad vertical']), 'verde', 1.9), 5.4)
        .to(n, { giro: Math.PI / 2 + 1, duration: .25 }, 7.1).to(n, { y: 0, duration: .8, ease: 'power2.in' }, 7.2).to(n, { d: 0, giro: 0, duration: .3 }, 8).to(n, { aplasta: .8, duration: .1, yoyo: true, repeat: 1 }, 8);
      irse(8.35);
    } else {
      t.add(() => mensajes.decir(lugar, enOrden(['algo se mueve en el sótano', 'ruidos en el código viejo']), 'naranja', 1.3), .1)
        .add(() => mensajes.decir(lugar, enOrden(f.dice), 'blanco', 2), 1.9).add(() => mensajes.decir(lugar, enOrden(f.responde), 'verde', 2.2), 4.3)
        .to(n, { giro: 1.4, duration: .5, ease: 'sine.inOut' }, 3.2).to(n, { giro: .75, duration: .5, ease: 'sine.inOut' }, 4.2); // de perfil: así la cola no queda en la calle
      irse(6.7);
    }
    t.to(n, { t: t.duration(), duration: t.duration(), ease: 'none' }, 0);
    pintar();
  }
  // Una serpiente de Python sube enrollada por un edificio
  function serpiente(i) {
    if (afuera.has('serpiente')) return;
    afuera.add('serpiente');
    const f = hechas.serpiente ??= (() => {
      const g = new T.Group(), cuerpo = new T.InstancedMesh(new T.SphereGeometry(.18, 14, 10), mate('#FFFFFF'), 44), cabeza = new T.Group();
      for (let k = 0; k < 44; k++) cuerpo.setColorAt(k, new T.Color(k % 8 < 4 ? COLOR.verde : COLOR.ambar));
      cuerpo.frustumCulled = false; g.add(cuerpo, cabeza);
      cabeza.scale.setScalar(1.4); bola(cabeza, .2, mate(COLOR.verde), 0, 0, .06, 1, .75, 1.25); [-1, 1].forEach(l => { bola(cabeza, .06, blanco, l * .1, .11, .14); bola(cabeza, .033, negro, l * .105, .125, .185); });
      const lengua = pieza(cabeza, new T.BoxGeometry(.03, .012, .2), mate('#E23D28'), 0, -.02, .4);
      return { g, cuerpo, cabeza, lengua };
    })();
    const e = cuerpos[i], techo = e.y + e.alto, R = Math.hypot(e.ancho, e.fondo) / 2 + .13, n = { u: 0, t: 0 }, frente = -isla.rotation.y, lugar = () => puntoMensaje(e.x, techo + 1, e.z);
    const largo = 3 + techo * .5, cuerda = R * largo * 2 + techo;
    const punto = u => { const s = Math.max(0, u), k = Math.min(1, s), q = Math.min(1, Math.max(0, s - 1) * cuerda / 3), a = frente - (1 - k) * largo * 2, r = R * (k > .9 ? 1 - (k - .9) * 7 : 1) * (1 - q * 1.6), y = .12 + k * (techo + .1) + Math.max(0, k - .93) * 5 + 1.7 * q - 6 * q * q; return [e.x + Math.sin(a) * r, q ? Math.max(techo * .3, y) : y, e.z + Math.cos(a) * r]; };
    isla.add(f.g);
    tiempo({
      onUpdate() {
        for (let k = 0; k < 44; k++) { const u = n.u - k * .16 / cuerda, p = punto(u); enCadena(f.cuerpo, k, ...p, u <= 0 ? .001 : (1.05 - (k / 44) ** 2 * .75)); }
        const p = punto(n.u), q = punto(n.u - .02); f.cabeza.position.set(...p); 
        f.cabeza.rotation.set(Math.min(1.5, Math.max(0, n.u - 1) * cuerda * .7), n.u > .95 ? frente + Math.sin(n.t * 3) * .3 : Math.atan2(p[0] - q[0], p[2] - q[2]), 0); f.lengua.visible = Math.sin(n.t * 9) > .2;
      },
      onComplete() { isla.remove(f.g); afuera.delete('serpiente'); },
    })
      .to(n, { t: 9, duration: 9, ease: 'none' }, 0).to(n, { u: 1, duration: 3.6, ease: 'sine.inOut' }, 0)
      .add(() => mensajes.decir(lugar, enOrden(['import this', 'python.subir()', 'sin llaves, solo sangría']), 'ambar', 1.9), 3.4)
      .add(() => mensajes.decir(lugar, enOrden(['se comió un punto y coma', 'IndentationError: edificio', 'pip install edificio']), 'verde', 1.9), 6)
      .to(n, { u: 1 + (3 + 44 * .16) / cuerda, duration: 2.3, ease: 'power1.in' }, 6.6); // se mete por el techo, de cabeza
  }
  // Se va la luz de adentro hacia afuera, y vuelve igual
  function apagon(i) {
    if (afuera.has('apagon')) return;
    afuera.add('apagon');
    const e = cuerpos[i], lugar = () => puntoMensaje(e.x, e.y + e.alto + .3, e.z), lejos = cuerpos.map(q => Math.hypot(q.x, q.z)), n = { va: 0, vuelve: 0 };
    tiempo({ onUpdate() { cuerpos.forEach((_, k) => poner([k], 0, Math.min(1, Math.max(0, n.va * 12 - lejos[k])) * (1 - Math.min(1, Math.max(0, n.vuelve * 12 - lejos[k]))))); }, onComplete: () => { cuerpos.forEach((_, k) => poner([k], 0, 0)); afuera.delete('apagon'); } })
      .to(n, { va: 1, duration: 1.1, ease: 'none' }, 0)
      .add(() => mensajes.decir(lugar, enOrden(['se fue la luz en staging', 'alguien desconectó el servidor', '¿guardaste los cambios?']), 'naranja', 1.9), .8)
      .add(() => mensajes.decir(lugar, enOrden(['sudo prender(todo)', 'luz.reintentar()']), 'ambar', 1.4), 3)
      .to(n, { vuelve: 1, duration: 1.3, ease: 'none' }, 3.7).add(() => mensajes.decir(lugar, enOrden(['y se hizo la luz', 'era el cable suelto']), 'verde', 1.9), 4.9);
  }
  // Lluvia de estrellas: pasan detrás de la torre
  function estrellas(i) {
    if (afuera.has('estrellas')) return;
    afuera.add('estrellas');
    const lista = hechas.estrellas ??= Array.from({ length: 6 }, () => Array.from({ length: 12 }, (_, k) => brillo(k ? '#9CCBEF' : '#FFFFFF', k ? .42 - k * .025 : .8))), e = cuerpos[i], n = { t: 0 }, frente = -isla.rotation.y;
    const grupo = new T.Group(); grupo.rotation.y = frente; lista.flat().forEach(s => { s.material.opacity = 0; grupo.add(s); }); isla.add(grupo);
    tiempo({ onUpdate() { lista.forEach((s, j) => s.forEach((p, k) => { const u = (n.t - j * .62) / 1.3 - k * .024; p.position.set(-5.2 + j % 3 * 1.7 + u * 6, 10.6 - j % 2 * 1.3 - u * 3, -4); p.material.opacity = u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI) * (1 - k / 12); })); }, onComplete: () => { isla.remove(grupo); afuera.delete('estrellas'); } })
      .to(n, { t: 5.2, duration: 5.2, ease: 'none' }, 0)
      .add(() => mensajes.decir(() => puntoMensaje(e.x, e.y + e.alto + .3, e.z), enOrden(['pide un deseo: cero bugs', 'deseo.guardar()', 'estrella 200 OK']), 'cielo', 2.2), 1.2);
  }
  const de = que => i => visita(que, i), eventos = darEventos({ ...contexto, mate, plano, pieza, bola, negro, blanco, acero, enCadena, frente, alLado, recortar, aRas, chispas, boca, puerta, afuera, hechas, BORDE, CIELO });
  return {
    CIELO, boca, puerta, recortar, aRas, chispas,
    altos: { pulpo: 2.35, cafe: 2.3, pato: 1.85, gato: 2, serpiente: 1.1, ...eventos.altos }, // en techos despejados: a qué altura va el mensaje
    solos: { dino, ...eventos.solos }, // buscan su propio sitio
    pulpo: de('pulpo'), cafe: de('cafe'), pato: de('pato'), gato: de('gato'), serpiente, apagon, estrellas, ...eventos.techos,
  };
};

// Visitas de la ciudad 3D: un pulpo que programa, un café, un gato, un dinosaurio, una serpiente, un apagón y estrellas fugaces.
// Cada figura se crea la primera vez que sale y después se reutiliza.
window.darExtras = ({ T, isla, cuerpos, mensajes, puntoMensaje, brillo, COLOR, tiempo, poner, grupoDe }) => {
  const mate = c => new T.MeshLambertMaterial({ color: c }), plano = c => new T.MeshBasicMaterial({ color: c });
  const pieza = (padre, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); padre.add(m); return m; };
  const bola = (padre, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = pieza(padre, new T.SphereGeometry(r, 20, 14), mat, x, y, z); m.scale.set(sx, sy, sz); return m; };
  const negro = mate('#0A1322'), blanco = mate('#FFFFFF'), guia = new T.Object3D(), hechas = {}, afuera = new Set();
  const ojos = (padre, x, y, z, r) => [-1, 1].forEach(l => { bola(padre, r, blanco, l * x, y, z); bola(padre, r * .55, negro, l * x, y, z + r * .62); });
  const enCadena = (malla, k, x, y, z, tam) => { guia.position.set(x, y, z); guia.scale.setScalar(tam); guia.updateMatrix(); malla.setMatrixAt(k, guia.matrix); malla.instanceMatrix.needsUpdate = true; };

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
      return { g, alto: 1.75, dice: ['pulpo.programar(8)', 'ocho ramas a la vez', 'un brazo por proyecto'], responde: ['merge sin conflictos', 'ocho commits, cero bugs', 'y sin café'], mover(t) {
        cuerpo.position.y = Math.abs(Math.sin(t * 4)) * .05; cuerpo.rotation.z = Math.sin(t * 2) * .06;
        for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) {
          const a = i * Math.PI / 4 + Math.sin(t * 3 + i) * .05 * j, r = .2 + j * .13, teclea = i % 2 ? Math.sin(t * 15 + i * 2) * .045 * j : Math.sin(t * 3 + i + j * .8) * .05;
          enCadena(brazos, i * 6 + j, Math.sin(a) * r, .34 - j * .055 + (i % 2 ? j * .07 : 0) + teclea, Math.cos(a) * r, 1.15 - j * .13);
        }
        portatiles.forEach((p, i) => { const a = p.userData.a; p.position.set(Math.sin(a) * 1.02, .3 + Math.sin(t * 2.4 + i) * .04, Math.cos(a) * 1.02); p.rotation.y = a; p.userData.lineas.forEach((l, k) => { l.scale.x = .25 + .75 * Math.abs(Math.sin(t * 2.2 + k * 1.3 + i)); }); });
      } };
    },
    cafe() {
      const g = new T.Group(), taza = new T.Group(), liquido = mate('#5A3219');
      g.add(taza);
      const pared = pieza(taza, new T.CylinderGeometry(.46, .38, .78, 28, 1, true), new T.MeshLambertMaterial({ color: '#FFFFFF', side: T.DoubleSide }), 0, .4);
      pieza(taza, new T.CylinderGeometry(.42, .385, .2, 28, 1, true), mate(COLOR.naranja), 0, .34).scale.setScalar(1.03);
      pieza(taza, new T.CylinderGeometry(.38, .38, .03, 28), blanco, 0, .02); pieza(taza, new T.TorusGeometry(.19, .05, 10, 20), blanco, .52, .42);
      const nivel = pieza(taza, new T.CylinderGeometry(.42, .4, .02, 28), liquido), vapor = [0, 1, 2, 3, 4, 5].map(() => { const s = brillo('#DCE9F5', .5); g.add(s); return s; });
      return { g, pared, alto: 1.7, dice: ['sin café no compila', 'cargando café...', 'while (sueño) café()'], responde: ['cafeína al 100 %', 'ahora sí compila', 'café.length = 3'], enciende: 1, mover(t) {
        const lleno = Math.min(1, Math.max(0, (t - 1.2) / 1.8)); nivel.position.y = .1 + lleno * .58; nivel.scale.setScalar(.86 + lleno * .14);
        taza.rotation.z = Math.sin(t * 7) * .07 * Math.max(0, 1 - Math.abs(t - 3.6));
        vapor.forEach((s, i) => { const k = (t * .55 + i / 6) % 1; s.position.set(Math.sin(k * 6 + i * 2) * .14, .85 + k * 1.1, 0); s.scale.setScalar(.25 + k * .5); s.material.opacity = lleno * Math.sin(k * Math.PI) * .55; });
      } };
    },
    // Un gato de oficina: empuja lo que encuentra hasta que lo tumba
    gato() {
      const g = new T.Group(), pelo = mate('#F2A154'), cuerpo = new T.Group(), cola = new T.InstancedMesh(new T.SphereGeometry(.055, 10, 8), pelo, 9);
      g.add(cuerpo); cola.frustumCulled = false; cuerpo.add(cola);
      bola(cuerpo, .3, pelo, 0, .3, -.05, .9, 1.1, 1.1); bola(cuerpo, .16, blanco, 0, .28, .17, .9, 1.1, .7);
      const cabeza = new T.Group(); cabeza.position.set(0, .74, .12); cuerpo.add(cabeza);
      bola(cabeza, .25, pelo, 0, 0, 0, 1.1, .92, .95);
      [-1, 1].forEach(l => { const o = pieza(cabeza, new T.ConeGeometry(.095, .2, 4), pelo, l * .15, .24, 0); o.rotation.z = -l * .2; bola(cabeza, .06, blanco, l * .1, .02, .21); bola(cabeza, .028, negro, l * .1, .02, .265, .6, 1.5, 1); bola(cuerpo, .08, blanco, l * .13, .06, .26, 1, .7, 1.3); });
      bola(cabeza, .03, mate(COLOR.rosa), 0, -.05, .245);
      const pata = pieza(cuerpo, new T.CapsuleGeometry(.055, .3, 4, 10).rotateX(Math.PI / 2).translate(0, 0, .16), pelo, .16, .3, .12), cubo = pieza(g, new T.BoxGeometry(.26, .26, .26), mate(COLOR.verde), .2, .13, .62);
      return { g, alto: 1.5, dice: ['gato en producción', 'miau: sin permisos', 'gato.revisar(mesa)'], responde: ['lo tumbó, como siempre', 'git revert gato', 'no era un bug, era el gato'], mover(t) {
        const toque = [1.9, 2.5, 3.1].reduce((s, q) => s + Math.max(0, 1 - Math.abs(t - q) * 6), 0), cae = Math.max(0, t - 3.15);
        pata.rotation.x = -.1 - toque * .55; pata.scale.z = 1 + toque * .5; cabeza.rotation.set(.12 + toque * .12 - (t > 4.2 ? .35 : 0), Math.sin(t * 1.3) * .25, Math.sin(t * .9) * .08);
        cubo.position.set(.2 + cae * .3, .13 - cae * cae * 3.2, .62 + Math.min(.24, Math.max(0, t - 1.9) * .2) + cae * .8); cubo.rotation.set(cae * 5, 0, cae * 3); cubo.visible = cae < 1.1;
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
      return { g, alto: 1.95, dice: ['sistema legado de 1998', 'nadie sabe quién lo hizo', 'corre en Windows 95'], responde: ['no lo toquen: funciona', 'documentación: extinta', 'migración: en 65 millones de años'], mover(t) {
        const paso = Math.sin(t * 6); patas.forEach((p, i) => { p.position.y = .17 + Math.max(0, i ? paso : -paso) * .1; }); cuerpo.position.y = Math.abs(paso) * .03; cuerpo.rotation.z = Math.sin(t * 3) * .04;
        boca.rotation.z = -Math.max(0, Math.sin((t - 1) * 2.4)) * .35;
      } };
    },
  };
  // Llega a un techo, hace lo suyo y se va
  function visita(que, i) {
    if (afuera.has(que)) return;
    afuera.add(que);
    const f = hechas[que] ??= FIGURAS[que](), e = cuerpos[i], techo = e.y + e.alto, grupo = grupoDe(i), n = { y: 4.4, tam: 0, t: 0 }, lugar = () => puntoMensaje(e.x, techo + f.alto * GRANDE, e.z);
    f.g.rotation.y = -isla.rotation.y; // de cara a quien mira
    f.g.scale.setScalar(.001); f.mover(0);
    isla.add(f.g);
    tiempo({
      onUpdate() { f.g.position.set(e.x, techo + n.y, e.z); f.g.scale.setScalar(Math.max(.001, n.tam * GRANDE)); f.mover(n.t); if (f.enciende) poner(grupo, 2, n.t > 3 && n.t < 6.6 ? 1 : 0); },
      onComplete() { isla.remove(f.g); afuera.delete(que); },
    })
      .to(n, { t: 7.4, duration: 7.4, ease: 'none' }, 0).to(n, { tam: 1, duration: .3 }, 0).to(n, { y: 0, duration: 1, ease: 'bounce.out' }, 0)
      .add(() => mensajes.decir(lugar, enOrden(f.dice), 'blanco', 2), 1.1).add(() => mensajes.decir(lugar, enOrden(f.responde), 'verde', 2.3), 4)
      .to(n, { tam: 0, duration: .4, ease: 'back.in(1.8)' }, 7);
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
    const e = cuerpos[i], techo = e.y + e.alto, R = Math.hypot(e.ancho, e.fondo) / 2 + .13, n = { u: 0, tam: 1, t: 0 }, frente = -isla.rotation.y, lugar = () => puntoMensaje(e.x, techo + 1, e.z);
    const largo = 3 + techo * .5, punto = u => { const s = Math.max(0, u), k = Math.min(1, s), a = frente - (1 - k) * largo * 2, r = R * (k > .9 ? 1 - (k - .9) * 7 : 1); return [e.x + Math.sin(a) * r, .12 + k * (techo + .1) + Math.max(0, k - .93) * 5, e.z + Math.cos(a) * r]; };
    isla.add(f.g);
    tiempo({
      onUpdate() {
        for (let k = 0; k < 44; k++) { const u = n.u - k * .16 / (R * largo * 2 + techo), p = punto(u); enCadena(f.cuerpo, k, ...p, u <= 0 ? .001 : n.tam * (1.05 - (k / 44) ** 2 * .75)); }
        const p = punto(n.u), q = punto(n.u - .02); f.cabeza.position.set(...p); f.cabeza.scale.setScalar(Math.max(.001, n.tam * 1.4));
        f.cabeza.rotation.set(0, n.u > .95 ? frente + Math.sin(n.t * 3) * .3 : Math.atan2(p[0] - q[0], p[2] - q[2]), 0); f.lengua.visible = Math.sin(n.t * 9) > .2;
      },
      onComplete() { isla.remove(f.g); afuera.delete('serpiente'); },
    })
      .to(n, { t: 8.4, duration: 8.4, ease: 'none' }, 0).to(n, { u: 1, duration: 3.6, ease: 'sine.inOut' }, 0)
      .add(() => mensajes.decir(lugar, enOrden(['import this', 'python.subir()', 'sin llaves, solo sangría']), 'ambar', 1.9), 3.4)
      .add(() => mensajes.decir(lugar, enOrden(['se comió un punto y coma', 'IndentationError: edificio', 'pip install edificio']), 'verde', 1.9), 6)
      .to(n, { tam: 0, duration: .5, ease: 'power2.in' }, 7.9);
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
  const de = que => i => visita(que, i);
  return { altos: { pulpo: 2.35, cafe: 2.3, gato: 2, dino: 2.6, serpiente: 1.1 }, pulpo: de('pulpo'), cafe: de('cafe'), gato: de('gato'), dino: de('dino'), serpiente, apagon, estrellas };
};

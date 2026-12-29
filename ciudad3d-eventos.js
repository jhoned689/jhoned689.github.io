// Más eventos de la ciudad 3D: cohete, bomberos, helicóptero, fantasma nulo, phishing, pantalla al 99 %, árbol de git,
// ordenamiento del tablero, firewall y lluvia de datos. Las piezas para entrar y salir las comparte ciudad3d-extras.js.
window.darEventos = ({ T, isla, cuerpos, mensajes, puntoMensaje, brillo, COLOR, ALTO_TORRE, tiempo, poner, grupoDe, fundir, columnas, crearSignos, quitarSignos, signos, texturaSobre,
  mate, plano, pieza, bola, negro, acero, enCadena, frente, alLado, recortar, aRas, chispas, boca, puerta, afuera, hechas, BORDE, CIELO }) => {
  const rojo = '#E23D28', suave = k => k * k * (3 - 2 * k), tope = (k, a = 0, b = 1) => Math.min(b, Math.max(a, k));
  // Primer punto (visto de frente: derecha, alto, hacia quien mira) donde el mensaje no tapa nada
  const hueco = (puntos, ancho = 210) => puntos.map(([dx, y, dz]) => () => { const f = frente(), [x, z] = alLado(Math.sin(f) * dz, Math.cos(f) * dz, dx); return puntoMensaje(x, y, z); }).find(l => mensajes.cabe(l(), ancho));
  // Un evento sobre un techo: crea la figura una sola vez, la pone de frente y la quita al terminar
  function enTecho(que, crear, i, contar) {
    if (afuera.has(que)) return;
    afuera.add(que);
    const f = hechas[que] ??= crear(), e = cuerpos[i], techo = e.y + e.alto, sitio = new T.Group();
    sitio.position.set(e.x, techo, e.z); sitio.rotation.y = frente(); sitio.add(f.g); isla.add(sitio);
    const pintar = contar(f, { e, techo, sitio, grupo: grupoDe(i), decir: (lista, tono, dura = 1.8) => mensajes.decir(() => puntoMensaje(e.x, techo + f.alto, e.z), enOrden(lista), tono, dura), linea: () => tiempo({ onUpdate: () => pintar(), onComplete() { isla.remove(sitio); afuera.delete(que); } }) });
    pintar();
  }

  // ---------- Cohete: sale de un silo, y la primera etapa vuelve y aterriza
  function cohete() {
    const p = !afuera.has('cohete') && puerta();
    if (!p) return false;
    afuera.add('cohete');
    const f = hechas.cohete ??= (() => {
      const g = new T.Group(), etapa = new T.Group(), punta = new T.Group(), blanco = mate('#FFFFFF'), naranja = mate(COLOR.naranja), llama = () => new T.MeshBasicMaterial({ color: COLOR.ambar });
      pieza(etapa, new T.CylinderGeometry(.21, .24, .62, 20), blanco, 0, -.14); pieza(etapa, new T.CylinderGeometry(.228, .228, .1, 20), naranja, 0, -.18);
      for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; pieza(etapa, new T.BoxGeometry(.05, .36, .22), naranja, Math.sin(a) * .28, -.38, Math.cos(a) * .28).rotation.y = a; }
      pieza(punta, new T.CylinderGeometry(.2, .21, .3, 20), blanco, 0, .32); pieza(punta, new T.ConeGeometry(.2, .42, 20), naranja, 0, .68); pieza(punta, new T.SphereGeometry(.09, 14, 10), mate('#3F78B8'), 0, .32, .16);
      const fuego = pieza(etapa, new T.ConeGeometry(.15, .6, 16).rotateX(Math.PI), llama(), 0, -.75), chico = pieza(punta, new T.ConeGeometry(.12, .5, 16).rotateX(Math.PI), llama(), 0, -.08);
      g.add(etapa, punta);
      return { g, etapa, punta, fuego, chico, corta: recortar(g), humo: Array.from({ length: 18 }, () => brillo('#DCE9F5', .8)) };
    })();
    const PISO = .68, n = { y: -1.5, sola: 0, t: 0, fuego: 0, retro: 0, humo: 0, ladea: 0 }, b = boca(p.x, p.z, .42), rastro = [];
    let suelta = false;
    f.humo.forEach(h => { h.material.opacity = 0; isla.add(h); }); f.g.rotation.y = frente(); isla.add(f.g);
    const pintar = () => {
      const tiembla = n.fuego && n.y < 1.2 ? Math.sin(n.t * 70) * .025 : 0, vuela = tope((n.y - PISO) / 16);
      f.g.position.set(p.x + tiembla, 0, p.z);
      f.punta.position.set(vuela * 2.4, n.y, 0); f.punta.rotation.z = -vuela * .3;
      suelta ? f.etapa.position.set(vuela && n.x * (1 - tope((7 - n.sola) / 6)), n.sola, 0) : f.etapa.position.copy(f.punta.position);
      f.etapa.rotation.z = suelta ? n.ladea : f.punta.rotation.z;
      const parpadeo = .75 + Math.sin(n.t * 43) * .25, retro = suelta ? n.retro : n.fuego;
      f.fuego.visible = retro > .02; f.fuego.scale.setScalar(Math.max(.001, retro * parpadeo * 1.1)); f.chico.visible = suelta && n.y < CIELO; f.chico.scale.y = parpadeo + .4;
      const [hx, hz] = alLado(p.x, p.z, f.punta.position.x);
      if (n.fuego) { rastro.unshift([hx, Math.max(.15, n.y - .9), hz]); rastro.length = Math.min(rastro.length, 110); }
      f.humo.forEach((h, i) => { const q = rastro[Math.min(rastro.length - 1, i * 6)]; if (!q) return; h.position.set(q[0] + Math.sin(i * 2.4) * (q[1] < 1 ? .55 : .12), q[1], q[2] + Math.cos(i * 2.4) * (q[1] < 1 ? .3 : 0)); h.scale.setScalar(.5 + i * .09); h.material.opacity = (1 - i / 18) * .5 * n.humo; });
      aRas(f.corta, .06); b.pintar();
    };
    tiempo({ onUpdate: pintar, onComplete() { isla.remove(f.g, ...f.humo); b.quitar(); afuera.delete('cohete'); } })
      .to(n, { t: 9.2, duration: 9.2, ease: 'none' }, 0).to(b, { k: 1, duration: .5 }, 0).to(n, { y: PISO, duration: 1.4, ease: 'power1.inOut' }, .35)
      .add(() => mensajes.decir(p.lugar, enOrden(['3, 2, 1... deploy', 'viernes, 5:59 p. m.: deploy']), 'ambar', 1.8), .5)
      .to(n, { fuego: 1, humo: 1, duration: .4 }, 1.9).to(n, { y: CIELO + 4, duration: 2.7, ease: 'power2.in' }, 2.5)
      .add(() => { suelta = true; n.sola = n.y; n.x = f.punta.position.x; const [x, z] = alLado(p.x, p.z, n.x); chispas(isla, x, n.y + .2, z, COLOR.ambar, { cuantas: 14, fuerza: 1.6, sube: 1.2 }); }, 4.1)
      .to(n, { ladea: .5, duration: .7, ease: 'sine.inOut' }, 4.15).to(n, { ladea: 0, duration: .8, ease: 'sine.inOut' }, 5)
      .add(() => mensajes.decir(p.lugar, enOrden(['en producción', 'versión 2.0 en órbita']), 'verde', 1.7), 4.2)
      .to(n, { humo: 0, duration: 1 }, 4.9).to(n, { sola: '+=1.6', duration: .5, ease: 'power2.out' }, 4.1).to(n, { sola: 2.6, duration: .95, ease: 'power2.in' }, 4.6)
      .to(n, { retro: 1.1, duration: .2 }, 5.35).to(n, { sola: PISO, duration: 1, ease: 'power2.out' }, 5.55).to(n, { retro: 0, duration: .2 }, 6.5)
      .add(() => { chispas(isla, p.x, .15, p.z, '#9FB6D0', { cuantas: 16, fuerza: 1.8, sube: 1.1, tam: .1 }); mensajes.decir(p.lugar, enOrden(['primera etapa: reutilizable', 'código que se reutiliza']), 'cielo', 1.8); }, 6.45)
      .to(n, { sola: -1.5, duration: 1, ease: 'power1.in' }, 7.5).to(b, { k: 0, duration: .45 }, 8.4);
    pintar();
  }

  // ---------- Incendio en producción: el carro de bomberos sube de su estación subterránea y lo apaga
  function bomberos() {
    const p = !afuera.has('bomberos') && puerta();
    if (!p) return false;
    const i = cuerpos.map((_, k) => k).filter(k => !cuerpos[k].y && cuerpos[k].dist > 6 && cuerpos[k].alto > .6 && grupoDe(k).length === 1).sort((a, b) => Math.hypot(cuerpos[a].x - p.x, cuerpos[a].z - p.z) - Math.hypot(cuerpos[b].x - p.x, cuerpos[b].z - p.z))[0];
    const e = cuerpos[i], techo = e.alto, grupo = grupoDe(i), derecha = (e.x - p.x) * Math.cos(p.a) - (e.z - p.z) * Math.sin(p.a) > 0 ? 1 : -1;
    afuera.add('bomberos');
    const f = hechas.bomberos ??= (() => {
      const camion = new T.Group(), foso = new T.Group(), pintura = mate(rojo), blanco = mate('#FFFFFF'), escalera = new T.Group(), sirenas = [COLOR.cielo, COLOR.ambar].map(plano);
      pieza(camion, new T.BoxGeometry(.72, .3, .36), pintura, -.13, .27); pieza(camion, new T.BoxGeometry(.28, .36, .36), pintura, .38, .3); pieza(camion, new T.BoxGeometry(.05, .14, .3), negro, .51, .37); pieza(camion, new T.BoxGeometry(1, .05, .37), blanco, 0, .2);
      sirenas.forEach((m, k) => pieza(camion, new T.BoxGeometry(.08, .06, .1), m, .38, .51, k ? .08 : -.08));
      [-.3, .32].forEach(x => pieza(camion, new T.CylinderGeometry(.09, .09, .4, 14).rotateX(Math.PI / 2), negro, x, .09));
      escalera.position.set(-.2, .46, 0); camion.add(escalera); [-.07, .07].forEach(z => pieza(escalera, new T.BoxGeometry(.8, .035, .03), acero, .3, 0, z)); for (let k = 0; k < 6; k++) pieza(escalera, new T.BoxGeometry(.025, .025, .14), acero, -.02 + k * .13, 0);
      pieza(foso, new T.BoxGeometry(1.5, .06, .62), acero, 0, .03); pieza(foso, new T.BoxGeometry(1.36, .02, .5), plano('#050B16'), 0, .06);
      const hojas = [-1, 1].map(l => { const h = new T.Group(); pieza(h, new T.BoxGeometry(.69, .04, .52), mate('#5F7FA3')); [-.2, 0, .2].forEach(x => pieza(h, new T.BoxGeometry(.07, .045, .52), mate(COLOR.ambar), x)); foso.add(h); return { h, l }; });
      const llamas = Array.from({ length: 6 }, (_, k) => new T.Mesh(new T.ConeGeometry(.17, .62, 9).translate(0, .31, 0), plano(k % 2 ? COLOR.ambar : COLOR.naranja))), humo = Array.from({ length: 6 }, () => new T.Mesh(new T.SphereGeometry(.2, 10, 8), new T.MeshLambertMaterial({ color: '#7F93AD', transparent: true, opacity: .7, depthWrite: false })));
      const agua = new T.InstancedMesh(new T.SphereGeometry(.05, 8, 6), plano('#A9DBFF'), 34); agua.frustumCulled = false;
      return { camion, foso, hojas, escalera, sirenas, llamas, humo, agua, corta: recortar(camion) };
    })();
    // las sirenas se recortaron con copias de su material: se buscan otra vez
    f.luces ??= f.camion.children.filter(m => m.material?.type === 'MeshBasicMaterial');
    const n = { y: -.85, abre: 0, fuego: 0, agua: 0, t: 0, sube: 0 }, desde = new T.Vector3(), hasta = new T.Vector3(e.x, techo + .1, e.z), medio = new T.Vector3(), curva = new T.QuadraticBezierCurve3(desde, medio, hasta), todo = [f.camion, f.foso, f.agua, ...f.llamas, ...f.humo];
    f.foso.position.set(p.x, 0, p.z); f.foso.rotation.y = f.camion.rotation.y = p.a + (derecha < 0 ? Math.PI : 0); isla.add(...todo);
    const arriba = () => puntoMensaje(e.x, techo + 1.7, e.z), decir = (lista, tono, dura = 1.8) => mensajes.decir(mensajes.cabe(arriba(), 200) ? arriba : p.lugar, enOrden(lista), tono, dura);
    const pintar = () => {
      f.camion.position.set(p.x, n.y, p.z); f.escalera.rotation.z = n.sube * .55; f.hojas.forEach(({ h, l }) => h.position.set(l * (.345 + n.abre * .62), .085 + n.abre * .01, 0));
      f.luces.forEach((m, k) => m.scale.setScalar(Math.sin(n.t * 16) * (k ? 1 : -1) > 0 ? 1.7 : .7));
      f.llamas.forEach((m, k) => { const a = k * 1.05, s = n.fuego * (.75 + Math.sin(n.t * (11 + k * 2) + k) * .3); m.position.set(e.x + Math.cos(a) * (k ? .24 : 0), techo, e.z + Math.sin(a) * (k ? .24 : 0)); m.scale.set(Math.max(.001, n.fuego), Math.max(.001, s * 1.3), Math.max(.001, n.fuego)); m.rotation.y = n.t * 3 + k; });
      f.humo.forEach((m, k) => { const u = (n.t * .45 + k / 6) % 1; m.position.set(e.x + Math.sin(u * 5 + k) * .2 + u * .5, techo + .5 + u * 1.9, e.z); m.scale.setScalar(.4 + u * 1.3); m.material.opacity = Math.sin(u * Math.PI) * .6 * tope(n.fuego + n.agua * .3); });
      const giro = f.camion.rotation.y; desde.set(p.x + Math.cos(giro) * .32, n.y + .85, p.z - Math.sin(giro) * .32); medio.copy(desde).lerp(hasta, .5).setY(Math.max(desde.y, techo) + 1.3);
      for (let k = 0; k < 34; k++) { const u = (k / 34 + n.t * 1.1) % 1, q = curva.getPoint(u); enCadena(f.agua, k, q.x + Math.sin(k * 7) * .05 * u, q.y, q.z + Math.cos(k * 5) * .05 * u, Math.max(.0001, n.agua * (.8 + u * .9))); }
      f.agua.visible = n.agua > .01; aRas(f.corta, .07);
    };
    tiempo({ onUpdate: pintar, onComplete() { isla.remove(...todo); poner(grupo, 1, 0); poner(grupo, 2, 0); afuera.delete('bomberos'); } })
      .to(n, { t: 8.2, duration: 8.2, ease: 'none' }, 0).to(n, { fuego: 1, duration: .7, ease: 'back.out(1.6)' }, 0).add(() => { poner(grupo, 1, 1); decir(['incendio en producción', 'el servidor echa humo'], 'naranja'); }, .1)
      .to(n, { abre: 1, duration: .45, ease: 'power2.inOut' }, .6).to(n, { y: .08, duration: .9, ease: 'back.out(1.2)' }, .95).to(n, { sube: 1, duration: .5, ease: 'power2.out' }, 1.8)
      .add(() => decir(['hotfix.aplicar()', 'manguera.abrir()'], 'ambar'), 2.1).to(n, { agua: 1, duration: .3 }, 2.2).to(n, { fuego: 0, duration: 1.7, ease: 'power1.in' }, 2.9)
      .add(() => { poner(grupo, 1, 0); poner(grupo, 2, 1); chispas(isla, e.x, techo + .2, e.z, '#DCE9F5', { cuantas: 14, sube: 1.6, pesa: .6, tam: .13, dura: 1.2 }); }, 4.5).to(n, { agua: 0, duration: .3 }, 4.8)
      .add(() => decir(['apagado: nadie lo notó', 'causa: un console.log'], 'verde'), 4.9).add(() => poner(grupo, 2, 0), 6)
      .to(n, { sube: 0, duration: .4 }, 5.6).to(n, { y: -.85, duration: .9, ease: 'power1.in' }, 6.2).to(n, { abre: 0, duration: .45, ease: 'power2.inOut' }, 7.2);
    pintar();
  }

  // ---------- Helicóptero: se lleva el servidor viejo a la nube
  const helicoptero = i => enTecho('helicoptero', () => {
    const g = new T.Group(), heli = new T.Group(), servidor = new T.Group(), naranja = mate(COLOR.naranja), vidrio = mate('#2B5C96');
    bola(heli, .42, naranja, 0, 0, 0, 1.35, .95, .9); bola(heli, .3, vidrio, .34, .06, 0, 1, .95, 1); pieza(heli, new T.CylinderGeometry(.05, .1, 1, 10).rotateZ(Math.PI / 2), naranja, -.9, .08); pieza(heli, new T.BoxGeometry(.2, .36, .04), mate('#FFFFFF'), -1.38, .2);
    [-1, 1].forEach(l => { pieza(heli, new T.CylinderGeometry(.022, .022, .95, 6).rotateZ(Math.PI / 2), acero, .05, -.52, l * .27); [-.2, .25].forEach(x => pieza(heli, new T.CylinderGeometry(.016, .016, .22, 5), acero, x, -.42, l * .25)); });
    pieza(heli, new T.CylinderGeometry(.04, .04, .2, 8), acero, 0, .47);
    const aspas = pieza(heli, new T.BoxGeometry(2.5, .02, .11), acero, 0, .58), cola = pieza(heli, new T.BoxGeometry(.03, .5, .05), acero, -1.4, .2, .05);
    pieza(aspas, new T.BoxGeometry(.11, .02, 2.5), acero);
    const cable = pieza(g, new T.CylinderGeometry(.018, .018, 1, 6).translate(0, -.5, 0), acero), gancho = pieza(g, new T.TorusGeometry(.09, .025, 8, 16, Math.PI * 1.5), mate(COLOR.ambar));
    pieza(servidor, new T.BoxGeometry(.7, 1, .5), mate('#DCE9F5'), 0, .5); const leds = [];
    for (let k = 0; k < 4; k++) { pieza(servidor, new T.BoxGeometry(.54, .17, .02), negro, 0, .17 + k * .22, .255); leds.push(pieza(servidor, new T.BoxGeometry(.05, .05, .02), plano(k % 2 ? COLOR.verde : COLOR.naranja), .19, .17 + k * .22, .27)); }
    g.add(heli, servidor);
    return { g, heli, servidor, aspas, cola, cable, gancho, leds, corta: recortar(servidor), alto: 1.7 };
  }, i, (f, { techo, sitio, decir, linea }) => {
    const n = { t: 0, sale: -1.1, x: -11, y: CIELO, cuerda: .3, sube: 0, tira: 0 };
    linea().to(n, { t: 8, duration: 8, ease: 'none' }, 0).to(n, { sale: 0, duration: .8, ease: 'back.out(1.4)' }, .1).add(() => decir(['servidor de 2009', 'aquí vive todo el sistema'], 'naranja'), .7)
      .to(n, { x: 0, duration: 2.1, ease: 'power2.out' }, .7).to(n, { y: 3.7, duration: 2.1, ease: 'power3.out' }, .7).to(n, { cuerda: 2.18, duration: .8, ease: 'sine.inOut' }, 2.5)
      .add(() => { chispas(sitio, 0, 1.1, 0, COLOR.ambar, { cuantas: 8 }); decir(['migrar(servidor, nube)', 'agárrate, servidor'], 'ambar'); }, 3.35)
      .to(n, { tira: 1, duration: .5 }, 3.4).to(n, { sube: 1.2, duration: .9, ease: 'power1.inOut' }, 3.6).to(n, { x: 20, duration: 2.6, ease: 'power2.in' }, 4.4).to(n, { sube: CIELO, duration: 2.6, ease: 'power2.in' }, 4.4)
      .add(() => decir(['migrado a la nube', 'más espacio en la azotea'], 'verde', 2), 5.7);
    return () => {
      const y = n.y + n.sube, vaiven = Math.sin(n.t * 2.7) * .13 * (n.sube ? 1 : .3), vel = n.x < 0 ? -n.x / 11 : n.x / 9, gx = n.x - vel * .7 + vaiven;
      f.heli.position.set(n.x, y + Math.sin(n.t * 3) * .05, 0); f.heli.rotation.z = (n.x < 0 ? .3 : -.3) * tope(vel); f.aspas.rotation.y = n.t * 31; f.cola.rotation.z = n.t * 37;
      const alto = y - n.cuerda - .35; f.gancho.position.set(gx, alto, 0); f.cable.position.set(n.x, y - .35, 0); f.cable.scale.y = Math.hypot(n.x - gx, n.cuerda); f.cable.rotation.z = Math.atan2(gx - n.x, n.cuerda);
      f.servidor.position.set(n.tira * gx, n.tira ? Math.max(0, alto - 1.17) : n.sale, 0); f.servidor.rotation.z = n.sube ? -vaiven * .8 : 0;
      f.leds.forEach((l, k) => { l.visible = Math.sin(n.t * (5 + k) + k * 2) > -.3; }); aRas(f.corta, techo);
    };
  });

  // ---------- Un puntero nulo: el fantasma atraviesa el techo, asusta y el recolector de basura lo deshace
  const fantasma = i => enTecho('fantasma', () => {
    const g = new T.Group(), perfil = [[0, 1.12], [.2, 1.07], [.34, .93], [.4, .7], [.4, .4], [.46, .12]].map(([x, y]) => new T.Vector2(x, y)), sabana = pieza(g, new T.LatheGeometry(perfil, 40), new T.MeshLambertMaterial({ color: '#FFFFFF', emissive: '#7FA6D6', emissiveIntensity: .55, transparent: true, opacity: .88, side: T.DoubleSide }));
    [-1, 1].forEach(l => { bola(g, .07, negro, l * .14, .8, .33, 1, 1.45, .5); bola(g, .11, sabana.material, l * .44, .52, .1, 1.3, .7, .8); });
    const boquita = bola(g, .07, negro, 0, .6, .37, 1, 1.3, .5);
    return { g, sabana, boquita, corta: recortar(g), alto: 2.5 };
  }, i, (f, { techo, sitio, decir, linea }) => {
    const n = { t: 0, y: -1.8, giro: 0, susto: 0, ver: 1 }, nube = crearSignos(26, .5), pos = f.sabana.geometry.attributes.position, base = f.base ??= pos.array.slice();
    nube.forEach(s => sitio.add(s));
    linea().to(n, { t: 7.8, duration: 7.8, ease: 'none' }, 0).to(n, { y: .35, duration: 1.5, ease: 'sine.out' }, 0).add(() => decir(['undefined', 'puntero nulo', 'null is not an object'], 'blanco'), 1.2)
      .to(n, { giro: Math.PI * 2, duration: 2.4, ease: 'sine.inOut' }, 1.7).to(n, { susto: 1, duration: .16, yoyo: true, repeat: 3 }, 4.1).add(() => decir(['¡Buu! Error en la línea null', 'proceso zombi: 3 años vivo'], 'naranja', 1.6), 4)
      .add(() => decir(['recolector de basura: listo', 'if (x != null) descansar()', 'kill -9 fantasma'], 'verde', 1.9), 5.7).to(n, { ver: 0, duration: 2, ease: 'none' }, 5.6)
      .add(() => quitarSignos(nube.splice(0).map(s => { s.removeFromParent(); return s; })), 7.7);
    return () => {
      const x = Math.sin(n.giro) * .95, z = (1 - Math.cos(n.giro)) * -.35, y = n.y + Math.sin(n.t * 2.6) * .08, s = 1.25 * (1 + n.susto * .35);
      f.g.position.set(x, y, z); f.g.rotation.set(0, Math.sin(n.giro) * .5, -Math.cos(n.giro) * .12 * (n.giro % (Math.PI * 2) ? 1 : 0)); f.g.scale.set(s, s, s); f.boquita.scale.set(1 + n.susto, 1.3 + n.susto * 2, .5);
      for (let k = 0; k < pos.count; k++) { const h = base[k * 3 + 1], a = Math.atan2(base[k * 3], base[k * 3 + 2]); pos.setY(k, h + (1.12 - h) ** 2 * Math.sin(a * 5 + n.t * 5) * .09); }
      pos.needsUpdate = true;
      aRas(f.corta, techo + (n.y < .3 ? 0 : (1 - n.ver) * 2.1 + (n.ver < 1 ? y : 0))); // al final se borra de abajo hacia arriba
      const q = 1 - n.ver; nube.forEach((o, k) => { const u = tope(q * 1.9 - k / nube.length * .9), a = k * 2.4 + u * 4; o.position.set(x + Math.cos(a) * (.4 + u * .5), y + k / nube.length * 1.3 + u * 2.4, z + Math.sin(a) * (.4 + u * .5)); o.material.opacity = Math.sin(u * Math.PI); });
    };
  });

  // ---------- Phishing: baja un anzuelo del cielo con un correo demasiado bueno
  const phishing = i => enTecho('phishing', () => {
    const g = new T.Group(), cana = new T.Group(), presa = new T.Group(), metal = mate('#DCE9F5');
    pieza(cana, new T.CylinderGeometry(.018, .018, CIELO, 5).translate(0, CIELO / 2, 0), plano('#FFFFFF'));
    pieza(presa, new T.CylinderGeometry(.045, .045, .75, 10), metal, 0, -.3); pieza(presa, new T.TorusGeometry(.24, .045, 10, 24, Math.PI * 1.15).rotateZ(Math.PI * .95), metal, -.24, -.68); pieza(presa, new T.ConeGeometry(.09, .2, 10), metal, -.47, -.56); pieza(presa, new T.TorusGeometry(.08, .025, 8, 16), metal, 0, .1);
    const sobre = pieza(presa, new T.PlaneGeometry(.95, .63), new T.MeshBasicMaterial({ map: texturaSobre, side: T.DoubleSide }), -.24, -1.12, .02), sello = pieza(sobre, new T.CylinderGeometry(.15, .15, .04, 20).rotateX(Math.PI / 2), mate(rojo), .32, -.2, .02);
    pieza(sello, new T.BoxGeometry(.035, .13, .05), plano('#FFFFFF'), 0, .025, .01); pieza(sello, new T.BoxGeometry(.035, .035, .05), plano('#FFFFFF'), 0, -.075, .01);
    g.add(cana, presa);
    return { g, cana, presa, sobre, alto: 2.7 };
  }, i, (f, { techo, sitio, grupo, decir, linea }) => {
    const n = { t: 0, y: CIELO, hilo: 0, cae: 0, alarma: 0 };
    linea().to(n, { t: 6.8, duration: 6.8, ease: 'none' }, 0).to(n, { y: 1.75, duration: 1.7, ease: 'power2.out' }, 0).add(() => decir(['ganaste un premio, haz clic', 'soy tu jefe, manda la clave', 'tu paquete está retenido'], 'naranja', 2), 1.4)
      .to(n, { y: 2.25, duration: .18, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 2.4).to(n, { keyframes: { alarma: [0, 1, 0, 1, 0, 1] }, duration: 1.2, ease: 'none' }, 2.5)
      .add(() => { chispas(sitio, 0, 2.4, 0, COLOR.ambar, { cuantas: 14, fuerza: 1.6 }); decir(['remitente falso: bloqueado', 'esa clave no se entrega', 'phishing reportado'], 'verde', 2.1); }, 4)
      .to(n, { alarma: 0, duration: .2 }, 4).to(n, { hilo: 1, duration: .55, ease: 'power2.in' }, 4).to(n, { cae: 1, duration: 1.5, ease: 'none' }, 4);
    return () => {
      const vaiven = Math.sin(n.t * 2.3) * .22 * tope(n.t) * (1 - n.hilo); f.cana.position.set(vaiven, n.y + .15 + n.hilo * CIELO, 0); f.cana.rotation.z = vaiven * .04;
      const c = n.cae, u = tope(c / .3), v = tope((c - .3) / .7); // cae al techo, rebota hacia adelante y termina en la calle
      f.presa.position.set(vaiven + v * 1.2, c < .3 ? n.y - (n.y - .75) * u * u : .75 + v * 2.2 - v * v * (3.4 + techo), v * 2.1); f.presa.rotation.set(v * 5, 0, -vaiven * .5 + u * .9 + v * 3); f.presa.scale.setScalar(Math.max(.001, 1.35 * tope((1 - v) * 9)));
      poner(grupo, 1, n.alarma);
    };
  });

  // ---------- La barra que se queda en 99 %
  const pantalla = i => enTecho('pantalla', () => {
    const g = new T.Group(), panel = new T.Group(), hoja = document.createElement('canvas'), p = hoja.getContext('2d'); hoja.width = 640; hoja.height = 352;
    const textura = new T.CanvasTexture(hoja), marco = mate(COLOR.acero); textura.colorSpace = T.SRGBColorSpace;
    pieza(panel, new T.BoxGeometry(2.3, 1.3, .1), marco); pieza(panel, new T.PlaneGeometry(2.16, 1.19), new T.MeshBasicMaterial({ map: textura }), 0, 0, .06);
    const postes = [-.6, .6].map(x => pieza(g, new T.BoxGeometry(.09, 1, .09), marco, x, .3)), haz = brillo('#FFFFFF', 1.6); g.add(panel, haz);
    return { g, panel, postes, haz, alto: 2.7, corta: recortar(g), escribir(k) {
      const listo = k >= 100; p.fillStyle = listo ? '#0B3B33' : COLOR.tinta; p.fillRect(0, 0, 640, 352); p.font = '600 56px "Spline Sans Mono", monospace'; p.textBaseline = 'middle';
      p.fillStyle = listo ? COLOR.verde : COLOR.ambar; p.fillText(listo ? 'compilado' : k > 98 ? 'ya casi...' : 'compilando...', 40, 66); p.font = '700 124px "Spline Sans Mono", monospace'; p.fillStyle = '#fff'; p.fillText(k + ' %', 34, 170);
      p.strokeStyle = COLOR.cielo; p.lineWidth = 6; p.strokeRect(44, 254, 552, 50); p.fillStyle = listo ? COLOR.verde : COLOR.naranja; p.fillRect(54, 264, 532 * k / 100, 30); textura.needsUpdate = true;
    } };
  }, i, (f, { techo, decir, linea }) => {
    const n = { t: 0, sale: -2.1, va: 0, alto: 1, ancho: 1, luz: 0 };
    let puesto = -1;
    linea().to(n, { t: 7.6, duration: 7.6, ease: 'none' }, 0).to(n, { sale: 0, duration: .9, ease: 'back.out(1.5)' }, 0).to(n, { va: 99, duration: 1.5, ease: 'power2.out' }, .9)
      .add(() => decir(['lleva tres horas en 99 %', 'falta un minuto (dijo ayer)'], 'naranja', 2), 2.7).to(n, { va: 100, duration: .1 }, 5).to(n, { luz: .9, duration: .12, yoyo: true, repeat: 1 }, 5)
      .add(() => decir(['100 %: era el antivirus', '100 %: sin tocar nada'], 'verde', 1.7), 5.05)
      .to(n, { alto: .03, duration: .16, ease: 'power2.in' }, 6.5).to(n, { luz: 1, duration: .16 }, 6.5).to(n, { ancho: .001, luz: 0, duration: .22, ease: 'power2.in' }, 6.68).to(n, { sale: -2.1, duration: .5, ease: 'power2.in' }, 6.95); // se apaga como un televisor viejo
    return () => {
      f.panel.position.y = 1.35 + (n.ancho > .01 ? n.sale : 0); f.panel.scale.set(n.ancho, n.alto, 1); f.postes.forEach(q => { q.position.y = .3 + n.sale; }); f.haz.position.set(0, f.panel.position.y, .2); f.haz.scale.set(3 * n.ancho + .3, 1, 1); f.haz.material.opacity = n.luz;
      const k = Math.floor(n.va + .001); if (k !== puesto) f.escribir(puesto = k); aRas(f.corta, techo);
    };
  });

  // ---------- Árbol de git: crece rama por rama, se unen y las hojas se van con el viento
  const arbol = i => enTecho('arbol', () => {
    const g = new T.Group(), V = (...a) => new T.Vector3(...a), ramas = [], nudos = [], hojas = [];
    [['#FFFFFF', 0, .5, [[0, 0], [0, .9], [0, 1.7], [0, 2.5]]], [COLOR.verde, .25, .75, [[0, .5], [-.62, .8], [-.66, 1.35], [0, 1.75]]], [COLOR.ambar, .35, .8, [[0, .85], [.55, 1.1], [.72, 1.5], [.78, 2.1]]], [COLOR.rosa, .55, .95, [[0, 1.75], [-.4, 1.95], [-.62, 2.2], [-.66, 2.55]]]].forEach(([c, desde, hasta, puntos]) => {
      const curva = new T.CatmullRomCurve3(puntos.map(([x, y]) => V(x, y, 0))), m = pieza(g, new T.TubeGeometry(curva, 36, .075, 8), mate(c)); ramas.push({ m, desde, hasta, total: m.geometry.index.count });
      [.33, .66, 1].forEach(u => { const p = curva.getPoint(u); nudos.push({ m: bola(g, .15, mate(c), p.x, p.y, .02), cuando: desde + (hasta - desde) * u }); });
    });
    [[0, 2.6], [.78, 2.2], [-.66, 2.65], [-.7, 1.2]].forEach(([x, y], r) => { for (let k = 0; k < 5; k++) hojas.push({ m: pieza(g, new T.IcosahedronGeometry(.17, 0), mate(['#3FA584', '#57C596', '#2E8C70'][k % 3])), x: x + Math.cos(k * 1.26 + r) * .2, y: y + Math.sin(k * 1.26 + r) * .17, k: r * 5 + k }); });
    return { g, ramas, nudos, hojas, alto: 3.4 };
  }, i, (f, { decir, linea }) => {
    const n = { t: 0, crece: 0, brota: 0, vuela: 0 };
    linea().to(n, { t: 8.2, duration: 8.2, ease: 'none' }, 0).to(n, { crece: 1, duration: 2.9, ease: 'sine.inOut' }, 0).add(() => decir(['git init idea', 'git branch mejora'], 'ambar'), .5).to(n, { brota: 1, duration: 1.1, ease: 'none' }, 2.6)
      .add(() => decir(['git merge: sin conflictos', 'tres ramas, un proyecto'], 'verde', 2), 3.4).to(n, { vuela: 1, duration: 1.9, ease: 'power1.in' }, 5.6).add(() => decir(['rama borrada, idea publicada', 'git push --follow-tags'], 'cielo', 1.7), 5.7).to(n, { crece: 0, duration: 1.3, ease: 'power2.in' }, 6.7);
    return () => {
      f.g.rotation.z = Math.sin(n.t * 1.6) * .025; f.g.scale.setScalar(1.2);
      f.ramas.forEach(r => r.m.geometry.setDrawRange(0, Math.floor(tope((n.crece - r.desde) / (r.hasta - r.desde)) * r.total / 48) * 48)); // 48: un anillo completo del tubo
      f.nudos.forEach(q => { const u = tope((n.crece - q.cuando + .03) * 9); q.m.scale.setScalar(Math.max(.001, u * (1 + Math.sin(u * Math.PI) * .7))); });
      f.hojas.forEach(h => { const b = tope(n.brota * 2 - h.k / 20), v = tope(n.vuela * 1.7 - h.k / 20 * .7); h.m.position.set(h.x + v * v * 6 + Math.sin(v * 9 + h.k) * v * .5, h.y + v * 2.6 + Math.sin(v * 6 + h.k * 2) * .4 * v, Math.cos(v * 7 + h.k) * v); h.m.rotation.set(v * 9, n.t + v * 7, h.k); h.m.scale.setScalar(Math.max(.001, b * (1 + Math.sin(b * Math.PI) * .5) * (1 - v ** 4))); });
    };
  });

  // ---------- Las columnas del tablero se desordenan y se ordenan solas, de a dos
  const ALTURAS = columnas.map(c => c.geometry.parameters.height);
  let filas = [0, 1, 2, 3, 4]; // qué columna va en cada puesto
  function ordenar() {
    const c = columnas[0].parent.position, lugar = [() => puntoMensaje(c.x, 3.4, c.z), hueco([[0, .2, 8.4]])].find(l => l && mensajes.cabe(l(), 210));
    if (afuera.has('ordenar') || !lugar) return false;
    afuera.add('ordenar');
    const decir = (lista, tono) => mensajes.decir(lugar, enOrden(lista), tono, 1.8), equis = k => (k - 2) * .56, t = tiempo({ onComplete: () => afuera.delete('ordenar') }), MEZCLA = [4, 1, 3, 0, 2];
    decir(['datos.mezclar()', 'alguien tocó el Excel'], 'naranja');
    filas = MEZCLA.slice();
    filas.forEach((col, k) => { const p = columnas[col].position; t.to(p, { x: equis(k), duration: .7, ease: 'power2.inOut' }, .3).to(p, { y: .7 + col * .25, duration: .35, ease: 'power2.out', yoyo: true, repeat: 1 }, .3); });
    let cuando = 1.5, cambios = 0;
    t.add(() => decir(['datos.ordenar()', 'ORDER BY total'], 'ambar'), 1.4);
    for (let v = 4; v; v--) for (let k = 0; k < v; k++) if (ALTURAS[filas[k]] > ALTURAS[filas[k + 1]]) {
      const [a, b] = [filas[k], filas[k + 1]]; filas[k] = b; filas[k + 1] = a; cambios++;
      t.to(columnas[a].position, { x: equis(k + 1), duration: .4, ease: 'sine.inOut' }, cuando).to(columnas[a].position, { z: .62, duration: .2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, cuando).to(columnas[b].position, { x: equis(k), duration: .4, ease: 'sine.inOut' }, cuando);
      cuando += .43;
    }
    filas.forEach((col, k) => t.to(columnas[col].position, { y: .55, duration: .2, yoyo: true, repeat: 1, ease: 'sine.out' }, cuando + .1 + k * .09));
    t.add(() => mensajes.decir(lugar, `ordenado en ${cambios} cambios`, 'verde', 2), cuando + .2);
  }

  // ---------- Firewall: caen virus del cielo y se estrellan contra el escudo que baja de la antena
  function firewall() {
    const lugar = !afuera.has('firewall') && hueco([[4.6, 3.4, 3.5], [-4.6, 3.4, 3.5], [4, 1.5, 7], [-4, 1.5, 7], [0, .2, 8.4]]);
    if (!lugar) return false;
    afuera.add('firewall');
    const RADIO = 5.4, f = hechas.firewall ??= (() => {
      const g = new T.Group(), malla = new T.LineSegments(new T.WireframeGeometry(new T.IcosahedronGeometry(RADIO, 5)), new T.LineBasicMaterial({ color: COLOR.cielo, transparent: true, opacity: .42 }));
      pieza(g, new T.SphereGeometry(RADIO, 48, 24), new T.MeshBasicMaterial({ color: COLOR.cielo, transparent: true, opacity: .1, depthWrite: false })); g.add(malla);
      const uno = new T.Group(), piel = mate(rojo); bola(uno, .24, piel, 0, 0, 0);
      new T.IcosahedronGeometry(1, 0).getAttribute('position').array.reduce((l, _, k, a) => (k % 3 ? l : [...l, new T.Vector3(a[k], a[k + 1], a[k + 2])]), []).filter((v, k, l) => l.findIndex(q => q.distanceTo(v) < .01) === k)
        .forEach(v => { const m = pieza(uno, new T.ConeGeometry(.06, .22, 6).translate(0, .3, 0), piel); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()); });
      fundir(uno);
      const virus = [[-.5, .5], [.42, .35], [0, .75], [-.25, .2], [.62, .55], [.18, .5], [-.68, .3], [.3, .8]].map(([x, z], k) => {
        const dir = new T.Vector3(x, Math.sqrt(Math.max(.1, 1 - x * x - z * z)), z).normalize(), m = uno.clone(), golpe = brillo('#FFFFFF', 1); g.add(m, golpe);
        return { m, golpe, dir, fin: dir.clone().multiplyScalar(RADIO + .25), llega: 2.3 + k * .36 };
      });
      return { g, virus, corta: recortar(g), alto: RADIO };
    })();
    const n = { t: 0, piso: RADIO }, rotos = new Set();
    f.g.rotation.y = frente(); isla.add(f.g);
    const pintar = () => {
      aRas(f.corta, n.piso);
      f.virus.forEach((v, k) => {
        const u = (n.t - v.llega + 1.5) / 1.5; v.m.visible = u > 0 && u < 1;
        v.m.position.copy(v.fin).add(new T.Vector3((1 - u) * (k % 2 ? 5 : -4), (1 - u) * CIELO, (1 - u) * -2)); v.m.rotation.set(n.t * 3 + k, n.t * 2, 0); v.m.scale.setScalar(1.15);
        if (u >= 1 && !rotos.has(k)) { rotos.add(k); chispas(f.g, v.fin.x, v.fin.y, v.fin.z, k % 2 ? rojo : COLOR.ambar, { cuantas: 12, fuerza: 2.2, sube: 2.8 }); }
        const g = tope((n.t - v.llega) / .6); v.golpe.position.copy(v.fin); v.golpe.scale.setScalar(.6 + g * 2.4); v.golpe.material.opacity = g > 0 && g < 1 ? (1 - g) * .9 : 0;
      });
    };
    const decir = (lista, tono, dura = 1.7) => mensajes.decir(lugar, enOrden(lista), tono, dura);
    tiempo({ onUpdate: pintar, onComplete() { isla.remove(f.g); afuera.delete('firewall'); } }).to(n, { t: 8, duration: 8, ease: 'none' }, 0)
      .add(() => decir(['ocho intentos raros', 'alguien prueba claves'], 'naranja'), .1).to(n, { piso: .05, duration: 1.4, ease: 'sine.inOut' }, .5).add(() => decir(['firewall.activar()', 'puerto 22: cerrado'], 'ambar'), 1.9)
      .add(() => decir(['bloqueados: 8 de 8', 'nadie entró, ni el jefe'], 'verde', 2), 5.3).to(n, { piso: RADIO, duration: 1.2, ease: 'sine.in' }, 6.6); // se recoge hacia la antena
    pintar();
  }

  // ---------- Lluvia de datos: cada uno cae en su edificio y lo prende
  function lluvia() {
    const lugar = !afuera.has('lluvia') && hueco([[4.4, 2.6, 4], [-4.4, 2.6, 4], [4, 1.5, 7], [-4, 1.5, 7], [0, .2, 8.4]]);
    if (!lugar) return false;
    afuera.add('lluvia');
    const f = frente(), casas = cuerpos.map((e, i) => ({ e, i })).filter(({ e }) => !e.y && e.alto > .5 && Math.cos(e.angulo - f) > -.2), gotas = crearSignos(casas.length, .5, [signos[5], signos[6]]).map((s, k) => ({ s, ...casas[k], grupo: grupoDe(casas[k].i), sale: k * 7 % casas.length / casas.length * 3.4 })), n = { t: 0 };
    const pintar = () => gotas.forEach(({ s, e, grupo, sale }) => { const u = (n.t - sale) / 1.5, y = e.y + e.alto; s.position.set(e.x, y + (1 - tope(u) ** 2) * CIELO, e.z); s.material.opacity = u > 0 && u < 1 ? 1 : 0; if (u > 1 && u < 2.2) poner(grupo, 2, Math.min(1, (2 - u) * 1.6) > 0 ? Math.min(1, (2 - u) * 1.6) : 0); });
    const decir = (lista, tono) => mensajes.decir(lugar, enOrden(lista), tono, 1.8);
    tiempo({ onUpdate: pintar, onComplete() { quitarSignos(gotas.map(q => q.s)); gotas.forEach(q => poner(q.grupo, 2, 0)); afuera.delete('lluvia'); } }).to(n, { t: 6.8, duration: 6.8, ease: 'none' }, 0)
      .add(() => decir(['pronóstico: lluvia de datos', 'llegó el archivo plano'], 'cielo'), .1).add(() => decir(['datos.limpiar()', 'df.dropna()'], 'ambar'), 2.6).add(() => decir(['cada dato en su lugar', 'cargados: 0 duplicados'], 'verde'), 5);
    pintar();
  }

  return {
    altos: { helicoptero: 1.7, fantasma: 2.5, phishing: 2.7, pantalla: 2.7, arbol: 3.4 },
    techos: { helicoptero, fantasma, phishing, pantalla, arbol },
    solos: { cohete, bomberos, ordenar, firewall, lluvia },
  };
};

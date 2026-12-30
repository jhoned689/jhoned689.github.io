// Doce edificios con pin: cada uno es un proyecto de la página. Al tocarlos se abre su ficha.
window.crearPines = ({ T, isla, cuerpos, grupoDe, cimaDe, poner, brillo, chispas, puntoMensaje, mensajes, enPantalla, COLOR, ALTO_TORRE, proyectos }) => {
  const TONOS = { automatizacion: COLOR.ambar, desarrollo: '#FFFFFF', plataformas: COLOR.rosa }, usados = new Set();
  const pines = proyectos.map((p, k) => { // repartidos alrededor, en la calle de afuera, que es la que más se ve
    const meta = (k * 7 % proyectos.length + .5) / proyectos.length * Math.PI * 2;
    const i = cuerpos.map((e, j) => j).filter(j => !cuerpos[j].y && cuerpos[j].alto > .6 && cuerpos[j].dist > 6 && !usados.has(j) && grupoDe(j).length === 1).sort((a, b) => Math.cos(cuerpos[b].angulo - meta) - Math.cos(cuerpos[a].angulo - meta))[0];
    usados.add(i);
    return { ...p, i, x: cuerpos[i].x, z: cuerpos[i].z, techo: cimaDe(i), y: cimaDe(i) + .62, tam: 0, crece: 1, angulo: cuerpos[i].angulo };
  });
  const material = new T.MeshLambertMaterial({ emissive: '#5A5A5A' }), cabezas = new T.InstancedMesh(new T.SphereGeometry(.22, 18, 14), material, pines.length), puntas = new T.InstancedMesh(new T.ConeGeometry(.17, .42, 16).rotateX(Math.PI).translate(0, -.28, 0), material, pines.length), guia = new T.Object3D();
  const centros = new T.InstancedMesh(new T.SphereGeometry(.1, 12, 10), new T.MeshBasicMaterial({ color: COLOR.tinta }), pines.length);
  pines.forEach((p, k) => { const c = new T.Color(TONOS[p.seccion] ?? COLOR.cielo); cabezas.setColorAt(k, c); puntas.setColorAt(k, c); });
  [cabezas, puntas, centros].forEach(m => { m.frustumCulled = false; isla.add(m); });
  const luces = Array.from({ length: 10 }, (_, k) => { const s = brillo(k ? COLOR.ambar : '#FFFFFF', .9 - k * .06); isla.add(s); return s; });
  let reloj = 0, elegido = null, senalado = null;
  const sobrePin = p => () => puntoMensaje(p.x, p.y + .4, p.z, .4), punto = new T.Vector3();
  const elegir = p => { if (elegido) { poner([elegido.i], 2, 0); gsap.to(elegido, { crece: 1, duration: .3 }); } elegido = p; if (p) { poner([p.i], 2, 1); gsap.to(p, { crece: 1.7, duration: .5, ease: 'back.out(2.5)' }); } };
  return {
    pines, elegir,
    deEdificio: i => pines.find(p => p.i === i),
    de: id => pines.find(p => p.id === id),
    esconder: () => gsap.to(pines, { tam: 0, duration: .4, overwrite: true }),
    aparecer: () => gsap.to(pines, { tam: 1, overwrite: true, duration: .6, stagger: .07, ease: 'back.out(2.4)' }),
    invitar() { const f = -isla.rotation.y, p = pines.reduce((a, b) => Math.cos(b.angulo - f) > Math.cos(a.angulo - f) ? b : a); mensajes.decir(sobrePin(p), 'tócame: soy un proyecto', 'ambar', 3.2); },
    senalar(p) { if (p === senalado) return; senalado = p; if (p && p !== elegido) mensajes.decir(sobrePin(p), p.titulo, 'blanco', 2); },
    bajo(x, y, u) { return pines.find(p => { const q = enPantalla(punto.set(p.x, p.y, p.z)); return p.tam > .5 && Math.hypot(q.x - x, q.y - y) < Math.max(20, u * .5); }); },
    // Un rayo de la torre hasta el edificio
    alumbrar(p) {
      const desde = new T.Vector3(0, ALTO_TORRE, 0), hasta = new T.Vector3(p.x, p.y, p.z), curva = new T.QuadraticBezierCurve3(desde, desde.clone().lerp(hasta, .5).setY(ALTO_TORRE + .6), hasta), n = { t: 0 };
      gsap.killTweensOf(luces);
      gsap.to(n, { t: 1.25, duration: 1, ease: 'power1.in', onUpdate: () => luces.forEach((s, k) => { const v = n.t - k * .025; curva.getPoint(Math.min(1, Math.max(0, v)), s.position); s.material.opacity = v < 0 || v > 1 ? 0 : 1 - k / 10; }), onComplete: () => { luces.forEach(s => { s.material.opacity = 0; }); chispas(isla, p.x, p.y, p.z, COLOR.ambar, { cuantas: 14, fuerza: 1.4 }); } });
    },
    avanzar(dt) {
      reloj += dt;
      pines.forEach((p, k) => {
        guia.position.set(p.x, p.y + .12 + Math.sin(reloj * 2.2 + k) * .07, p.z); guia.scale.setScalar(Math.max(.001, p.tam * p.crece * (p === senalado ? 1.3 : 1))); guia.updateMatrix();
        [cabezas, puntas].forEach(m => m.setMatrixAt(k, guia.matrix));
        guia.position.x += Math.sin(-isla.rotation.y) * .15 * guia.scale.x; guia.position.z += Math.cos(isla.rotation.y) * .15 * guia.scale.x; guia.position.y += .06 * guia.scale.x; guia.updateMatrix(); centros.setMatrixAt(k, guia.matrix);
      });
      [cabezas, puntas, centros].forEach(m => { m.instanceMatrix.needsUpdate = true; });
    },
  };
};

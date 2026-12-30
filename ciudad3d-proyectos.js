// Doce edificios de la ciudad son proyectos de la página: se iluminan al señalarlos y, al tocarlos, abren su ficha.
window.crearEdificios = ({ T, isla, cuerpos, grupoDe, cimaDe, poner, brillo, chispas, puntoMensaje, mensajes, COLOR, ALTO_TORRE, proyectos }) => {
  const usados = new Set();
  const lista = proyectos.map((p, k) => { // repartidos alrededor, en la calle de afuera, que es la que más se ve
    const meta = (k * 7 % proyectos.length + .5) / proyectos.length * Math.PI * 2;
    const i = cuerpos.map((e, j) => j).filter(j => !cuerpos[j].y && cuerpos[j].alto > .6 && cuerpos[j].dist > 6 && !usados.has(j) && grupoDe(j).length === 1).sort((a, b) => Math.cos(cuerpos[b].angulo - meta) - Math.cos(cuerpos[a].angulo - meta))[0];
    usados.add(i);
    return { ...p, i, x: cuerpos[i].x, z: cuerpos[i].z, techo: cimaDe(i), y: cimaDe(i) + .3, angulo: cuerpos[i].angulo };
  });
  const luces = Array.from({ length: 10 }, (_, k) => { const s = brillo(k ? COLOR.ambar : '#FFFFFF', .9 - k * .06); isla.add(s); return s; });
  let elegido = null, senalado = null;
  const encima = p => () => puntoMensaje(p.x, p.y, p.z);
  return {
    lista,
    elegir(p) { if (elegido) poner([elegido.i], 2, 0); elegido = p; if (p) poner([p.i], 2, 1); },
    deEdificio: i => lista.find(p => p.i === i),
    de: id => lista.find(p => p.id === id),
    invitar() { const f = -isla.rotation.y, p = lista.reduce((a, b) => Math.cos(b.angulo - f) > Math.cos(a.angulo - f) ? b : a); mensajes.decir(encima(p), 'tócame: soy un proyecto', 'ambar', 3.2); },
    senalar(p) { if (elegido) poner([elegido.i], 2, 1); if (p === senalado) return; senalado = p; if (p && p !== elegido) mensajes.decir(encima(p), p.titulo, 'blanco', 2); },
    // Un rayo de la torre hasta el edificio
    alumbrar(p) {
      const desde = new T.Vector3(0, ALTO_TORRE, 0), hasta = new T.Vector3(p.x, p.y, p.z), curva = new T.QuadraticBezierCurve3(desde, desde.clone().lerp(hasta, .5).setY(ALTO_TORRE + .6), hasta), n = { t: 0 };
      gsap.killTweensOf(luces);
      gsap.to(n, { t: 1.25, duration: 1, ease: 'power1.in', onUpdate: () => luces.forEach((s, k) => { const v = n.t - k * .025; curva.getPoint(Math.min(1, Math.max(0, v)), s.position); s.material.opacity = v < 0 || v > 1 ? 0 : 1 - k / 10; }), onComplete: () => { luces.forEach(s => { s.material.opacity = 0; }); chispas(isla, p.x, p.y, p.z, COLOR.ambar, { cuantas: 14, fuerza: 1.4 }); } });
    },
  };
};

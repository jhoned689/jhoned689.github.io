// Atrapa bugs: 30 segundos, salen de la calle y de los techos. Rojo suma 1, dorado 3 y azul resta 2 (era una función).
window.crearJuego = ({ T, isla, cuerpos, bicho, extras, grupoDe, mensajes, puntoMensaje, enPantalla, COLOR, ALTO_TORRE }) => {
  const DURA = 30, TIPOS = { rojo: ['#E23D28', 1], dorado: ['#FFC65C', 3], azul: ['#4FA8E8', -2] };
  const presas = Array.from({ length: 8 }, () => {
    const m = bicho.clone(), corte = extras.recortar(m);
    return { m, corte, pintura: m.children[0].material, sitio: null };
  });
  let partida = null;
  const punto = new T.Vector3();

  function lugares() { // del lado que se ve: el borde de la ciudad y los techos despejados
    const f = -isla.rotation.y, lista = [];
    for (let d = -1.35; d < 1.4; d += .225) lista.push({ a: f + d, r: 8.5, base: 0 });
    cuerpos.forEach((e, i) => { if (!e.y && e.alto > .6 && (e.dist > 6 || e.alto > 1.1) && Math.cos(e.angulo - f) > .1 && grupoDe(i).length === 1) lista.push({ a: e.angulo, r: e.dist, base: e.alto }); });
    return lista;
  }
  function salir(b, { a, r, base }, avance) {
    const suerte = Math.random(), tipo = suerte < .16 ? 'azul' : suerte < .28 ? 'dorado' : 'rojo';
    Object.assign(b, { sitio: { a, r, base }, a, tipo, t: 0, vida: (tipo === 'dorado' ? 1.5 : 2.4) - avance * .9, sentido: Math.random() < .5 ? 1 : -1, vel: base ? 0 : .35 + avance * .5 });
    b.pintura.color.set(TIPOS[tipo][0]); isla.add(b.m); colocar(b);
  }
  function colocar(b) {
    const { r, base } = b.sitio, asoma = Math.min(1, b.t / .2, Math.max(0, b.vida - b.t) / .2);
    b.m.position.set(Math.sin(b.a) * r, base - .75 * (1 - asoma) + Math.abs(Math.sin(b.t * 9)) * .05, Math.cos(b.a) * r);
    b.m.rotation.set(0, b.a + (b.sentido < 0 ? Math.PI : 0) + (base ? b.t * 1.6 * b.sentido : 0), Math.sin(b.t * 17) * .07); b.m.scale.setScalar(1.9);
    extras.aRas(b.corte, base + .02);
  }
  const quitar = b => { isla.remove(b.m); b.sitio = null; };
  function terminar() {
    const { puntos, alTerminar } = partida;
    partida = null; presas.forEach(b => b.sitio && quitar(b));
    [COLOR.verde, COLOR.ambar, COLOR.rosa].forEach(c => extras.chispas(isla, 0, ALTO_TORRE, 0, c, { cuantas: 16, fuerza: 3.4, sube: 3.4, pesa: 2.6, tam: .13, dura: 1.8 }));
    alTerminar(puntos);
  }
  return {
    get activo() { return !!partida; },
    iniciar(avisos) { partida = { ...avisos, puntos: 0, queda: DURA, falta: 0, segundo: DURA }; partida.alMarcar(0, DURA); },
    terminar: () => partida && terminar(),
    avanzar(dt) {
      if (!partida) return;
      const avance = 1 - partida.queda / DURA;
      presas.forEach(b => { if (!b.sitio) return; b.t += dt; b.a += b.sentido * b.vel / b.sitio.r * dt; b.t >= b.vida ? quitar(b) : colocar(b); });
      if ((partida.falta -= dt) <= 0) {
        partida.falta = .85 - avance * .45;
        const b = presas.find(q => !q.sitio), libres = lugares().filter(l => presas.every(q => !q.sitio || Math.hypot(Math.sin(q.a) * q.sitio.r - Math.sin(l.a) * l.r, Math.cos(q.a) * q.sitio.r - Math.cos(l.a) * l.r) > 1.3));
        if (b && libres.length) salir(b, libres[Math.floor(Math.random() * libres.length)], avance);
      }
      partida.queda -= dt;
      const s = Math.max(0, Math.ceil(partida.queda));
      if (s !== partida.segundo) partida.alMarcar(partida.puntos, partida.segundo = s);
      if (partida.queda <= 0) terminar();
    },
    // El bug más cercano al mouse, con margen para acertarle fácil
    bajo(x, y, u) {
      let mejor = null, cerca = Math.max(26, u * .85);
      presas.forEach(b => { if (!b.sitio) return; const p = enPantalla(punto.copy(b.m.position).setY(b.m.position.y + .3)), d = Math.hypot(p.x - x, p.y - y); if (d < cerca) { cerca = d; mejor = { tipo: 'presa', b }; } });
      return mejor;
    },
    atrapar({ b }) {
      const [tono, puntos] = TIPOS[b.tipo], { x, y, z } = b.m.position;
      partida.puntos = Math.max(0, partida.puntos + puntos); partida.alMarcar(partida.puntos, partida.segundo);
      extras.chispas(isla, x, y + .3, z, tono, { cuantas: 16, fuerza: 1.6, sube: 3, tam: .1 }); quitar(b);
      mensajes.decir(() => puntoMensaje(x, y + .9, z), puntos > 0 ? `+${puntos}` : '-2: era una función', { rojo: 'verde', dorado: 'ambar', azul: 'cielo' }[b.tipo], .7);
    },
  };
};

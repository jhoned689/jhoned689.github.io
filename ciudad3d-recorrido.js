// Lo que se arma encima de cada edificio durante el recorrido: un caso que avanza, hojas que se vuelven un reporte,
// datos que se vuelven barras, una plataforma por capas y una caja registradora.
window.crearEscenas = ({ T, isla, cuerpos, grupoDe, cimaDe, poner, chispas, texturaSobre, COLOR }) => {
  const mate = c => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .38 }), // con luz propia: de noche también se ven
     plano = c => new T.MeshBasicMaterial({ color: c }), tope = k => Math.min(1, Math.max(0, k));
  const pieza = (padre, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); padre.add(m); return m; };
  const caja = (a, b, c) => new T.BoxGeometry(a, b, c), salto = k => { const q = tope(k); return q === 0 ? 0 : 1 + 2.4 * (q - 1) ** 3 + 1.4 * (q - 1) ** 2; }; // crece y se pasa un poquito
  const visto = (padre, x, y, z, r = .17) => { const g = new T.Group(); pieza(g, new T.CylinderGeometry(r, r, .06, 24).rotateX(Math.PI / 2), mate('#0B7A5B')); const a = pieza(g, caja(r * .35, r * .8, .04), plano('#FFFFFF'), r * .18, r * .06, .04), b = pieza(g, caja(r * .35, r * .5, .04), plano('#FFFFFF'), -r * .3, -r * .1, .04); a.rotation.z = -.7; b.rotation.z = .75; g.position.set(x, y, z); padre.add(g); return g; };
  const hoja = (padre, tono, w = .56, h = .74) => { const g = new T.Group(); pieza(g, caja(w, h, .03), mate('#FFFFFF')); pieza(g, caja(w * .74, h * .13, .01), plano(tono), 0, h * .31, .022); [.08, -.08, -.24].forEach((y, k) => pieza(g, caja(w * (.74 - k * .12), h * .055, .01), plano('#C3D3E4'), -w * .06 * k, y * h * 1.35, .022)); padre.add(g); return g; };
  // Cada proyecto de la página tiene su edificio, repartidos por la calle de afuera
  const usados = new Set(), sitios = {}, ids = [...document.querySelectorAll('.detalle[id]')].map(d => d.id.slice(8));
  ids.forEach((id, k) => {
    const meta = (k * 7 % ids.length + .5) / ids.length * Math.PI * 2;
    const i = cuerpos.map((_, j) => j).filter(j => !cuerpos[j].y && cuerpos[j].alto > .6 && cuerpos[j].dist > 6 && !usados.has(j) && grupoDe(j).length === 1).sort((a, b) => Math.cos(cuerpos[b].angulo - meta) - Math.cos(cuerpos[a].angulo - meta))[0], { x, z, angulo } = cuerpos[i];
    usados.add(i); sitios[id] = { x, z, angulo, techo: cimaDe(i) };
  });
  // Techos de alrededor: de ahí vienen los datos y hacia allá van los avisos
  const vecinos = (p, n) => cuerpos.map((e, i) => ({ i, x: e.x - p.x, z: e.z - p.z, y: cimaDe(i) - p.techo, e })).filter(q => !q.e.y && q.e.alto > .5 && Math.hypot(q.x, q.z) > .9).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)).slice(0, n);
  const giro = new T.Vector3(), ARRIBA = new T.Vector3(0, 1, 0);

  const ESCENAS = {
    casos(g, p) {
      const tarjetas = ['#FFC65C', '#9CCBEF', '#7FD8B0'].map((c, k) => { const q = hoja(g, c, .7, .86); q.position.set((k - 1) * .92, 1.05, 0); return { q, ok: visto(q, .24, -.3, .06) }; }), linea = pieza(g, caja(1.84, .035, .02), plano(COLOR.ambar), 0, 1.05, -.04);
      const cartas = vecinos(p, 3).map(v => { const m = pieza(g, new T.PlaneGeometry(.42, .28), new T.MeshBasicMaterial({ map: texturaSobre, side: T.DoubleSide })); return { m, v }; });
      return (t, local) => {
        linea.scale.x = tope((t - .2) / 1.6); linea.position.x = -.92 * (1 - linea.scale.x);
        tarjetas.forEach(({ q, ok }, k) => { const s = salto((t - .15 - k * .55) / .6); q.scale.setScalar(Math.max(.001, s)); q.rotation.y = (1 - tope((t - .15 - k * .55) / .7)) * -Math.PI * 1.5; q.position.y = 1.05 + Math.sin(t * 2 + k) * .04; ok.scale.setScalar(Math.max(.001, salto((t - .8 - k * .55) / .4))); });
        cartas.forEach(({ m, v }, k) => { const u = tope((t - 1.15 - k * .55) / 1.2), d = local(v.x, v.y + .3, v.z); m.visible = u > 0 && u < 1; m.position.set((k - 1) * .92 + (d.x - (k - 1) * .92) * u, 1 + (d.y - 1) * u + Math.sin(u * Math.PI) * 1.1, .1 + d.z * u); m.rotation.z = Math.sin(u * 9) * .3; m.scale.setScalar(Math.sin(u * Math.PI) * .4 + .7); poner([v.i], 2, u >= 1 ? Math.max(0, 1 - (t - 2.35 - k * .55) * .5) : 0); });
      };
    },
    union(g, p) {
      const hojas = vecinos(p, 5).map((v, k) => ({ v, q: hoja(g, ['#FFC65C', '#9CCBEF', '#7FD8B0', '#FFB3C7', '#F0500F'][k]) })), final = hoja(g, COLOR.naranja, 1.15, 1.45), ok = visto(final, .42, -.52, .06, .22);
      let listo = false;
      return (t, local) => {
        hojas.forEach(({ v, q }, k) => { const u = tope((t - .1 - k * .22) / 1.15), s = u * u * (3 - 2 * u), d = local(v.x, v.y + .3, v.z), junta = tope((t - 2.2) / .25); q.position.set(d.x * (1 - s), d.y * (1 - s) + (1.05 + k * .03) * s + Math.sin(u * Math.PI) * .9, d.z * (1 - s) + k * .05 * s); q.rotation.set(0, (1 - s) * 5, (k - 2) * .13 * s * (1 - junta)); q.scale.setScalar(Math.max(.001, tope(u * 5) * (1 - junta))); });
        const s = salto((t - 2.3) / .6); final.position.y = 1.15 + Math.sin(t * 2) * .03; final.scale.setScalar(Math.max(.001, s)); final.rotation.y = (1 - tope((t - 2.3) / .8)) * 3; ok.scale.setScalar(Math.max(.001, salto((t - 2.9) / .4)));
        if (t > 2.3 && !listo) { listo = true; chispas(g, 0, 1.1, 0, COLOR.ambar, { cuantas: 26, fuerza: 1.9, sube: 2.2, tam: .06 }); }
      };
    },
    api(g) {
      const base = [0, 1, 2].map(k => { const c = pieza(g, new T.CylinderGeometry(.42, .42, .26, 28), mate(COLOR.cielo), -1.02, .55 + k * .32); pieza(c, new T.CylinderGeometry(.425, .425, .05, 28), mate('#FFFFFF'), 0, .06); return c; });
      const barras = [.7, 1.05, .85, 1.5].map((h, k) => ({ h, m: pieza(g, caja(.26, 1, .3).translate(0, .5, 0), mate(k === 3 ? COLOR.naranja : '#FFFFFF'), .12 + k * .36, .4) })), piso = pieza(g, caja(1.6, .05, .5), mate(COLOR.acero), .66, .38);
      const cubos = Array.from({ length: 16 }, (_, k) => pieza(g, caja(.13, .13, .13), mate([COLOR.verde, COLOR.ambar, COLOR.rosa, COLOR.cielo][k % 4])));
      return t => {
        base.forEach((c, k) => { c.scale.setScalar(Math.max(.001, salto((t - .1 - k * .14) / .5))); }); piso.scale.x = Math.max(.001, tope((t - .5) / .5));
        cubos.forEach((m, k) => { const u = tope((t - .7 - k * .13) / .9), b = barras[k % 4]; m.visible = u > 0 && u < 1; m.position.set(-1.02 + (b.m.position.x + 1.02) * u, 1.4 + (.5 - 1.4) * u + Math.sin(u * Math.PI) * 1.15, .05); m.rotation.set(t * 4 + k, t * 3, 0); });
        barras.forEach((b, k) => { b.m.scale.y = Math.max(.001, b.h * salto((t - 1.4 - k * .22) / 1.3)); });
      };
    },
    modulos(g) {
      const datos = new T.Group(), servidor = new T.Group(), pantalla = new T.Group(); g.add(datos, servidor, pantalla);
      pieza(datos, new T.CylinderGeometry(.62, .62, .3, 32), mate(COLOR.cielo)); pieza(datos, new T.CylinderGeometry(.63, .63, .06, 32), mate('#FFFFFF'));
      pieza(servidor, caja(1.3, .32, .8), mate('#33507A')); const leds = [0, 1, 2, 3].map(k => pieza(servidor, caja(.09, .06, .02), plano(COLOR.verde), -.45 + k * .17, 0, .41)); pieza(servidor, caja(.4, .07, .02), plano('#9CCBEF'), .36, 0, .41);
      pieza(pantalla, caja(1.55, .95, .07), mate('#FFFFFF'), 0, .5); pieza(pantalla, caja(1.42, .82, .02), plano(COLOR.tinta), 0, .5, .04); pieza(pantalla, caja(.3, .82, .02), plano('#2F5788'), -.56, .5, .05); [[-.12, .68, '#FFC65C'], [.3, .68, '#F0500F'], [-.12, .32, '#FFFFFF'], [.3, .32, '#7FD8B0']].forEach(([x, y, c]) => pieza(pantalla, caja(.35, .27, .02), plano(c), x, y, .055));
      const gente = [COLOR.ambar, COLOR.rosa, COLOR.verde].map((c, k) => { const q = new T.Group(); pieza(q, new T.SphereGeometry(.13, 16, 12), mate(c), 0, .36); pieza(q, new T.CapsuleGeometry(.12, .16, 4, 12), mate(c), 0, .1); q.position.set((k - 1) * .75, .16, .95); g.add(q); return q; });
      const capas = [[datos, .32, .1], [servidor, .68, .6], [pantalla, .86, 1.1]], golpes = new Set();
      return t => {
        capas.forEach(([q, y, cuando], k) => { const u = tope((t - cuando) / .45); q.visible = u > 0; q.position.y = y + (1 - u * u) * 5; q.scale.y = u >= 1 ? 1 - Math.max(0, .22 - (t - cuando - .45)) * 1.1 : 1; if (u >= 1 && !golpes.has(k)) { golpes.add(k); chispas(g, 0, y, 0, '#DCE9F5', { cuantas: 14, fuerza: 1.8, sube: .9, tam: .06 }); } });
        leds.forEach((m, k) => { m.visible = Math.sin(t * (6 + k) + k * 2) > -.4; }); gente.forEach((q, k) => { q.scale.setScalar(Math.max(.001, salto((t - 1.9 - k * .16) / .45))); q.position.y = .16 + Math.abs(Math.sin(t * 3 + k)) * .06; });
      };
    },
    caja(g) {
      const cuerpo = new T.Group(); g.add(cuerpo);
      pieza(cuerpo, caja(1.5, .36, 1), mate('#FFFFFF'), 0, .42); const cajon = new T.Group(); pieza(cajon, caja(1.34, .2, .9), mate('#C3D3E4'), 0, .42, .06); [-.45, -.15, .15, .45].forEach(x => pieza(cajon, new T.CylinderGeometry(.1, .1, .05, 16), mate(COLOR.ambar), x, .55, .32)); cuerpo.add(cajon);
      const visor = new T.Group(); pieza(visor, caja(.8, .52, .07), mate('#33507A')); pieza(visor, caja(.68, .4, .02), plano(COLOR.tinta), 0, 0, .045); const total = pieza(visor, caja(.46, .1, .02), plano(COLOR.verde), .05, -.07, .06); pieza(visor, caja(.3, .05, .02), plano('#9CCBEF'), -.13, .1, .06); visor.position.set(-.22, .96, -.1); visor.rotation.x = -.25; cuerpo.add(visor);
      const recibo = new T.Group(), papel = pieza(recibo, caja(.4, 1, .015).translate(0, .5, 0), mate('#FFFFFF')), renglones = Array.from({ length: 7 }, (_, k) => pieza(recibo, caja(k === 6 ? .28 : .2 + k % 3 * .05, .035, .01), plano(k === 6 ? COLOR.naranja : '#9DB2C9'), 0, 0, .014)); recibo.position.set(.48, .6, -.2); cuerpo.add(recibo);
      let sono = false;
      return t => {
        cuerpo.scale.setScalar(Math.max(.001, salto((t - .1) / .6))); cuerpo.rotation.y = (1 - tope((t - .1) / .9)) * -2.4 - .2;
        cajon.position.z = salto((t - 1.1) / .5) * .5; total.scale.x = Math.max(.05, tope((t - .7) / .7)); const h = Math.max(.01, tope((t - 1.3) / 1.5) * 1.15); papel.scale.y = h; renglones.forEach((r, k) => { r.position.y = h - .12 - k * .13; r.visible = r.position.y > .04; }); recibo.rotation.z = Math.sin(t * 2.2) * .03;
        if (t > 1.15 && !sono) { sono = true; chispas(g, 0, .7, .7, COLOR.ambar, { cuantas: 22, fuerza: 1.5, sube: 3.2, tam: .08 }); }
      };
    },
  };
  // Mil luces: una por cada persona
  const luces = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ size: 5, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false })), puntos = Array.from({ length: 1000 }, (_, k) => { const a = k * 2.39996, r = Math.sqrt((k + .5) / 1000) * 8.7; return [Math.sin(a) * r, .5 + k * 7 % 23 / 23 * 3.2, Math.cos(a) * r, r]; });
  luces.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(3000), 3)); luces.geometry.setAttribute('color', new T.Float32BufferAttribute(puntos.flatMap((_, k) => new T.Color([COLOR.ambar, '#FFFFFF', COLOR.verde, COLOR.rosa][k % 4]).toArray()), 3)); luces.frustumCulled = false;
  let viva = null, tFinal = -1;
  const quitar = v => { isla.remove(v.g); v.g.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); }); };
  return {
    sitio: id => sitios[id],
    // espera: segundos mientras llega la cámara; cara: hacia dónde queda la cámara
    armar(id, p, espera, cara) {
      this.limpiar();
      const g = new T.Group(); g.position.set(p.x, p.techo, p.z); isla.add(g);
      viva = { g, cara, t: -espera, pintar: ESCENAS[id](g, p) };
      viva.pintar(-1, () => giro);
    },
    celebrar() { this.limpiar(); tFinal = 0; isla.add(luces); },
    limpiar() {
      if (viva) { const v = viva; viva = null; gsap.to(v.g.scale, { x: .001, y: .001, z: .001, duration: .3, ease: 'back.in(1.6)', onComplete: () => quitar(v) }); cuerpos.forEach((_, i) => poner([i], 2, 0)); }
      if (tFinal >= 0) { tFinal = -1; isla.remove(luces); cuerpos.forEach((_, i) => poner([i], 2, 0)); }
    },
    avanzar(dt) {
      if (viva) { viva.t += dt; const a = viva.cara(); viva.g.rotation.y = a; viva.pintar(viva.t, (x, y, z) => giro.set(x, y, z).applyAxisAngle(ARRIBA, -a)); }
      if (tFinal >= 0) {
        tFinal += dt; const a = luces.geometry.attributes.position;
        puntos.forEach(([x, y, z, r], k) => { const u = tope((tFinal - .5 - r * .13) / 1.1), s = 1 - (1 - u) ** 3; a.setXYZ(k, x, s * y + Math.sin(tFinal * 1.6 + k) * .08 * s, z); }); a.needsUpdate = true; luces.material.opacity = tope((tFinal - .4) / .8);
        cuerpos.forEach((e, i) => poner([i], 2, Math.max(0, 1 - Math.abs(tFinal * 6 - 3 - Math.hypot(e.x, e.z)) * .5)));
      }
    },
  };
};

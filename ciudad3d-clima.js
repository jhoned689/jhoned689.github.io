// El clima de Bogotá en la ciudad: nubes, lluvia, tormenta o niebla. La lluvia es un solo dibujo que baja y vuelve a empezar.
window.crearClima = ({ T, escena, camara, COLOR, alTinte }) => {
  const ALTO = 14, TIPOS = { despejado: [0, 0, 1], nubes: [.6, 0, .94], nublado: [1, 0, .86], niebla: [1, 0, .82], llovizna: [1, .35, .84], lluvia: [1, 1, .76], tormenta: [1, 1, .64] }; // nubes, lluvia, luz
  const n = { nubes: 0, lluvia: 0 }, techo = new T.Plane(new T.Vector3(0, -1, 0), 9.4), piso = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const gotas = [];
  for (let k = 0; k < 360; k++) { const a = k * 2.39996, r = Math.sqrt((k + .5) / 360) * 9.2, x = Math.sin(a) * r, z = Math.cos(a) * r, y = k * 7.13 % ALTO; for (const s of [0, ALTO]) gotas.push(x, y + s, z, x - .05, y + s + .55, z); }
  const lluvia = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(gotas, 3)), new T.LineBasicMaterial({ color: '#BFDDF7', transparent: true, opacity: 0, depthWrite: false, clippingPlanes: [techo, piso] }));
  const COPOS = [[0, 0, 0, .95], [1, -.12, .1, .72], [-1, -.14, 0, .74], [.45, .45, -.1, .7], [-.45, .38, .15, .66], [1.7, -.3, 0, .46], [-1.7, -.3, .1, .48]], SITIOS = [[-4.6, 9.3, -3.4, .95], [4.4, 9.9, -2.6, 1.05], [7, 8.4, -4.4, .8], [-1.6, 11.2, -5.4, .85], [2.4, 11.6, -6, .75]];
  const nubes = new T.InstancedMesh(new T.SphereGeometry(1, 16, 12), new T.MeshLambertMaterial({ color: '#D5E2F0', emissive: '#33507A' }), COPOS.length * SITIOS.length), guia = new T.Object3D();
  nubes.frustumCulled = lluvia.frustumCulled = false; nubes.visible = lluvia.visible = false; escena.add(nubes, lluvia);
  let reloj = 0, rayo = 0;
  return {
    poner(tipo, dura = 2.5) {
      const [nube, agua, luz] = TIPOS[tipo]; rayo = tipo === 'tormenta' ? 4 : 0;
      gsap.to(n, { nubes: nube, lluvia: agua, duration: dura, ease: 'sine.inOut' }); alTinte(luz, dura);
    },
    TIPOS: Object.keys(TIPOS),
    avanzar(dt) {
      reloj += dt;
      if ((nubes.visible = n.nubes > .01)) { let k = 0; SITIOS.forEach(([x, y, z, s], i) => { const t = Math.min(1, Math.max(0, n.nubes * 2 - i * .25)) * Math.min(1, Math.max(0, camara.position.distanceTo(guia.position.set(x, y, z)) / 5 - 1.4)); /* se abren si la cámara pasa cerca */ COPOS.forEach(([a, b, c, r], j) => { guia.position.set(x + Math.sin(reloj * .12 + i * 2) * .7 + a * s, y + Math.sin(reloj * .5 + i) * .08 + b * s, z + c * s); guia.scale.setScalar(Math.max(.001, r * s * t * (1 + Math.sin(reloj * .8 + j + i) * .03))); guia.updateMatrix(); nubes.setMatrixAt(k++, guia.matrix); }); }); nubes.instanceMatrix.needsUpdate = true; }
      if ((lluvia.visible = n.lluvia > .01)) { lluvia.position.y = -(reloj * 15 % ALTO); lluvia.material.opacity = n.lluvia * .55; }
      if (rayo && (rayo -= dt) <= 0) { rayo = 7 + reloj * 3.7 % 5; alTinte(1.15, .08); gsap.delayedCall(.16, () => alTinte(TIPOS.tormenta[2], .5)); } // un relámpago suave cada tanto
    },
  };
};

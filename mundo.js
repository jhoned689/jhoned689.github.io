// El planeta detrás de la ciudad: aparece desde Bogotá cuando la ciudad se conecta y manda señales a otras ciudades.
// Los puntos se dibujan una sola vez; después solo se pinta mientras una señal viaja.
window.crearMundo = ({ portada, centro, conMovimiento }) => {
  const TIERRA = [ // contornos aproximados [longitud, latitud]
    [-168,66,-162,70,-156,71,-141,70,-128,70,-115,68,-95,68,-94,72,-85,70,-82,67,-87,64,-94,61,-94,58,-88,56.5,-82,55,-80,51.5,-79,54.5,-77,57,-78,62,-73,62,-69,59,-65,60,-61,56,-56,52,-60,50,-66,50,-65,48,-61,46,-66,44,-70,43.5,-70,41.5,-74,40,-76,37,-76,35,-81,31.5,-80,27,-81,25,-82.5,28,-84,30,-89,30,-94,29.5,-97,27.5,-97.5,22,-95,18.5,-91,18.5,-90.5,21,-87,21.5,-88,17,-88,15.8,-83.5,15,-83.5,11,-81.5,9,-79.5,9.5,-77.5,8.5,-78,7.5,-80.5,7.5,-83,8.3,-85.5,10,-87.5,13,-91.5,14,-95,16,-100,17,-105.5,20,-105.5,23,-109,26,-113,31,-114.5,31,-110,24,-112,25,-115,29.5,-117,32.5,-120.5,34.5,-123,38,-124,42,-124,47,-123,49,-128,51,-131,55,-136,58.5,-145,60,-151,59.5,-156,57.5,-162,55,-158,58.5,-164,60.5,-165,63,-161,64.5],
    [-77.5,8.5,-75,11,-72,12,-71,11,-68,11,-62,10.5,-60,8.5,-54,5.5,-51,4,-50,0,-44,-2.5,-39,-3.5,-35,-6,-35,-9,-39,-14,-39,-18,-41,-22,-45,-23.5,-48.5,-26.5,-49,-29,-52,-32.5,-54,-34.7,-58,-34.5,-57,-37,-62,-39,-65,-41,-64,-43,-67,-46,-66,-48,-69,-51,-68,-53.5,-66,-55,-71,-54,-74.5,-50,-75,-46,-73,-41,-73.5,-37,-71.5,-31,-70.5,-25,-70.3,-18.5,-76,-14,-79,-8,-81,-5,-80,-2.5,-80,1,-78,2.5,-77.3,5],
    [-55,82,-30,83,-20,80,-20,74,-25,70,-35,66,-43,60,-48,61,-53,66,-55,70,-60,75,-70,77], [-84.5,22,-82,23.2,-77,21,-74.5,20.2,-78,19.8,-82,22], [-74,19.7,-69,19.7,-68.5,18.2,-74,18.2],
    [-80,73,-70,70,-62,66,-66,62,-75,64.5,-73,68,-85,70], [-117,73,-105,73,-105,69,-116,69], [-90,82,-65,83,-78,77,-90,77], [-5,58,-2,57,1,52.5,0,51,-5,50,-3,54], [-10,54,-6,55,-6,52,-10,52], [-24,65.5,-15,66,-14,64.5,-20,63.5],
    [-6,35.5,10,37,11,34,20,32,25,32,32,31,35,28,37,22,43,12,51,12,47,4,40,-3,40,-12,35,-20,32,-28,26,-34,18.5,-34.5,15,-27,12,-17,13,-8,9,-1,9,4,4,6.3,-4,5,-8,4.5,-13,8,-17,14.5,-17,21,-13,27.5,-9.5,31],
    [-9.5,43,-1.5,43.5,-1.5,46.5,-4.5,48.5,2,51,8,54,8.5,57,11,54,20,54.5,24,59,30,60,40,66,60,68,60,50,40,46,28,41,23,38,19,42,13,45.5,18,40,16,38,10,44,3,43,-.5,39,-2,36.7,-6,36,-9,37], [5,59,12,56,18,60,22,65,28,71,15,68,10,63],
  ];
  const BOGOTA = [-74, 4.6], CIUDADES = [[-99, 19], [-80, 26], [-74, 41], [-118, 34], [-79, 44], [-77, -12], [-47, -24], [-58, -35], [-71, -33], [-67, 10.5], [-90, 15], [-86, 12], [-4, 40], [0, 51], [-17, 15], [-123, 49], [-38, -13]];
  const rad = Math.PI / 180, FOCO = [-72, 8], lienzo = document.createElement('canvas'), fijo = document.createElement('canvas');
  lienzo.id = 'mundo';
  lienzo.setAttribute('aria-hidden', 'true');
  portada.prepend(lienzo);
  const p = lienzo.getContext('2d'), nitidez = Math.min(1.5, devicePixelRatio || 1);
  let R = 0, lado = 0, puesto = 0, aLaVista = true, senales = [], reloj;

  const vector = ([lon, lat]) => [Math.cos(lat * rad) * Math.sin((lon - FOCO[0]) * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos((lon - FOCO[0]) * rad)];
  const girar = ([x, y, z]) => { const a = FOCO[1] * rad; return [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]; };
  const proyectar = (v, alto = 1) => { const [x, y, z] = girar(v); return { x: lado / 2 + x * R * alto, y: lado / 2 - y * R * alto, z }; };
  const enTierra = (lon, lat) => TIERRA.some(c => {
    let dentro = false;
    for (let i = 0, j = c.length - 2; i < c.length; j = i, i += 2) {
      if (c[i + 1] > lat !== c[j + 1] > lat && lon < (c[j] - c[i]) * (lat - c[i + 1]) / (c[j + 1] - c[i + 1]) + c[i]) dentro = !dentro;
    }
    return dentro;
  });
  const puntos = [];
  for (let lat = -56; lat <= 82; lat += 2.1) { // más separados cerca de los polos, para que queden parejos
    const paso = 2.1 / Math.max(.15, Math.cos(lat * rad));
    for (let lon = -170; lon <= 60; lon += paso) if (enTierra(lon, lat)) puntos.push(vector([lon, lat]));
  }
  function medir() {
    const c = centro();
    R = c.radio; lado = Math.ceil(R * 2 + 40);
    [lienzo, fijo].forEach(l => { l.width = l.height = lado * nitidez; });
    Object.assign(lienzo.style, { width: `${lado}px`, height: `${lado}px`, left: `${c.x - lado / 2}px`, top: `${c.y - lado / 2}px` });
    const f = fijo.getContext('2d');
    f.scale(nitidez, nitidez);
    const mar = f.createRadialGradient(lado / 2, lado / 2, R * .2, lado / 2, lado / 2, R);
    mar.addColorStop(0, 'rgba(46,102,163,.20)'); mar.addColorStop(.8, 'rgba(46,102,163,.09)'); mar.addColorStop(1, 'rgba(120,180,235,.20)');
    f.fillStyle = mar; f.beginPath(); f.arc(lado / 2, lado / 2, R, 0, 7); f.fill();
    f.strokeStyle = 'rgba(156,203,239,.10)'; f.lineWidth = 1;
    const linea = pts => { f.beginPath(); let abierta = false; pts.forEach(q => { const o = proyectar(vector(q)); if (o.z < 0) { abierta = false; return; } abierta ? f.lineTo(o.x, o.y) : f.moveTo(o.x, o.y); abierta = true; }); f.stroke(); };
    for (let lat = -60; lat <= 60; lat += 30) linea(Array.from({ length: 61 }, (_, i) => [-162 + i * 3, lat]));
    for (let lon = -162; lon <= 18; lon += 30) linea(Array.from({ length: 57 }, (_, i) => [lon, -84 + i * 3]));
    puntos.forEach(v => { const o = proyectar(v); if (o.z < .02) return; f.fillStyle = `rgba(156,203,239,${(.14 + o.z * .3).toFixed(2)})`; f.beginPath(); f.arc(o.x, o.y, R * .0034 + .35, 0, 7); f.fill(); });
    f.fillStyle = 'rgba(255,198,92,.75)';
    CIUDADES.forEach(q => { const o = proyectar(vector(q)); f.beginPath(); f.arc(o.x, o.y, 2.4, 0, 7); f.fill(); });
    pintar();
  }
  // Un punto del camino entre Bogotá y otra ciudad, levantado sobre la superficie
  const camino = (a, b, t) => {
    const w = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), s = Math.sin(w) || 1, i = Math.sin((1 - t) * w) / s, j = Math.sin(t * w) / s;
    return proyectar(a.map((v, k) => v * i + b[k] * j), 1 + Math.sin(t * Math.PI) * Math.min(.22, w * .24));
  };
  const origen = vector(BOGOTA);
  function pintar() {
    p.setTransform(nitidez, 0, 0, nitidez, 0, 0);
    p.clearRect(0, 0, lado, lado);
    if (puesto <= 0) return;
    const o = proyectar(origen), alcance = puesto * R * 2.1;
    p.save();
    p.beginPath(); p.arc(o.x, o.y, alcance, 0, 7); p.clip();
    p.drawImage(fijo, 0, 0, lado, lado);
    p.restore();
    if (puesto < 1) { p.strokeStyle = `rgba(255,198,92,${(.7 * (1 - puesto)).toFixed(2)})`; p.lineWidth = 2; p.beginPath(); p.arc(o.x, o.y, alcance, 0, 7); p.stroke(); }
    senales.forEach(s => {
      const cola = Math.max(0, s.t - .45), hasta = Math.min(1, s.t);
      for (let i = 0; i < 26; i++) {
        const u = cola + (hasta - cola) * i / 26, a = camino(origen, s.fin, u), b = camino(origen, s.fin, cola + (hasta - cola) * (i + 1) / 26);
        p.strokeStyle = `rgba(255,198,92,${(i / 26 * .85 * s.ver).toFixed(2)})`; p.lineWidth = 1.6;
        p.beginPath(); p.moveTo(a.x, a.y); p.lineTo(b.x, b.y); p.stroke();
      }
      if (s.t >= 1) { const c = proyectar(s.fin), k = Math.min(1, (s.t - 1) / .45); p.strokeStyle = `rgba(127,216,176,${(1 - k).toFixed(2)})`; p.lineWidth = 2; p.beginPath(); p.arc(c.x, c.y, 3 + k * 16, 0, 7); p.stroke(); }
    });
  }
  let porVisitar = [];
  function enviar() {
    if (!porVisitar.length) porVisitar = gsap.utils.shuffle(CIUDADES.slice());
    const s = { t: 0, ver: 1, fin: vector(porVisitar.pop()) };
    senales.push(s);
    gsap.timeline({ onUpdate: pintar, onComplete: () => { senales = senales.filter(x => x !== s); pintar(); } })
      .to(s, { t: 1.45, duration: 2.3, ease: 'sine.inOut' });
  }
  function turno() {
    clearTimeout(reloj);
    if (!conMovimiento || puesto < 1 || !aLaVista || document.hidden) return;
    enviar();
    reloj = setTimeout(turno, 1500 + Math.random() * 1400);
  }
  new IntersectionObserver(([e]) => { aLaVista = e.isIntersecting; turno(); }).observe(portada);
  document.addEventListener('visibilitychange', turno);
  medir();
  return {
    medir,
    poner(k) { // 0: apagado, 1: planeta conectado
      if (k === puesto) return;
      const llega = k >= 1 && puesto < 1;
      puesto = k;
      if (k < 1) { clearTimeout(reloj); }
      pintar();
      if (llega) { turno(); if (conMovimiento) { gsap.delayedCall(.25, enviar); gsap.delayedCall(.5, enviar); } }
    },
  };
};

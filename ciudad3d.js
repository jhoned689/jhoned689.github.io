// Escena en 3D (Three.js): una ciudad circular con la torre en el centro.
// Se dibuja solo mientras la portada está a la vista: en las demás secciones no gasta batería.
window.ciudad3D = async (contexto) => {
  const { portada, intro, editor, hueco, alTocar, alSenalar } = contexto; // hueco: el sitio de la consola completa, aunque esté encogida
  const T = await import('three');
  const lienzo = Object.assign(document.createElement('canvas'), { id: 'lienzo', tabIndex: 0 });
  lienzo.setAttribute('role', 'img');
  lienzo.setAttribute('aria-label', 'Ciudad circular en 3D con una torre de telecomunicaciones en el centro. Las flechas izquierda y derecha la giran.');
  const dibujante = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  dibujante.localClippingEnabled = true; // para lo que sale del piso o del agua
  portada.prepend(lienzo); // el planeta y el cielo se ponen después, delante en el código y detrás en pantalla

  // ---------- Medidas y colores
  const RADIO = 9, ALTO_TORRE = 11.6, EMPALME = 4.4, FOV = 20, ELEVACION = 27 * Math.PI / 180;
  const COLOR = { tinta: '#0E2340', naranja: '#F0500F', blanco: '#FFFFFF', ambar: '#FFC65C', cielo: '#9CCBEF', rosa: '#FFB3C7', verde: '#7FD8B0', acero: '#DCE9F5' };
  const color = c => new T.Color(c);
  let semilla = 23;
  const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;

  const escena = new T.Scene(), camara = new T.PerspectiveCamera(FOV, 1, 1, 200);
  const inclina = new T.Group(), isla = new T.Group();
  escena.add(inclina); inclina.add(isla);
  const cenital = new T.HemisphereLight('#D6E8FB', '#16335A', 2.3);
  escena.add(cenital);
  const sol = new T.DirectionalLight('#FFFFFF', 2.1);
  sol.position.set(-6, 9, 7);
  escena.add(sol);

  const uOnda = { value: 0 }, uCrece = { value: 0 }, uAmbiente = { value: new T.Color(1, 1, 1) }; // uAmbiente: tinte de la hora del día

  // ---------- Suelo: manzanas y calles en anillos, como la señal
  const MANZANAS = [[2.55, 3.65, .5, 1.05], [4.25, 5.65, .95, 2.35], [6.25, 7.55, .55, 1.45]]; // radio interior, exterior, alto mínimo y máximo
  const suelo = new T.Mesh(new T.CircleGeometry(RADIO, 128), new T.ShaderMaterial({
    uniforms: { uOnda, uAmbiente, cCalle: { value: color('#132C50') }, cManzana: { value: color('#1D3F6D') }, cLinea: { value: color('#4F7CB0') }, cPlaza: { value: color('#27507F') }, cOnda: { value: color(COLOR.ambar) } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `
      uniform float uOnda; uniform vec3 uAmbiente, cCalle, cManzana, cLinea, cPlaza, cOnda; varying vec2 vP;
      float banda(float x, float a, float b){ float w = fwidth(x); return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }
      void main(){
        float r = length(vP), a = atan(vP.x, -vP.y), sector = 1.04719755;
        float media = abs(mod(a + sector * .5, sector) - sector * .5) * r; // distancia a la avenida más cercana
        float cuadra = banda(r, 2.45, 3.75) + banda(r, 4.15, 5.75) + banda(r, 6.15, 7.65) + banda(r, 8.05, 9.);
        cuadra *= smoothstep(.27, .30, media);
        vec3 c = mix(cCalle, cManzana, clamp(cuadra, 0., 1.));
        c = mix(c, cPlaza, 1. - smoothstep(1.98, 2.02, r));
        c = mix(c, cManzana, banda(r, 1.5, 1.56));
        float guion = step(.5, fract(r * 2.4)) * (1. - smoothstep(.014, .03, media)) * step(2.3, r) * step(r, 8.);
        float eje = min(min(abs(r - 3.95), abs(r - 5.95)), abs(r - 7.85));
        float guionAnillo = step(.5, fract(a * floor(r * 2.) * 1.9098593)) * (1. - smoothstep(.014, .03, eje)) * smoothstep(.34, .36, media);
        c = mix(c, cLinea, clamp(guion + guionAnillo, 0., 1.) * .8);
        c *= uAmbiente;
        float d = uOnda - r;
        c += cOnda * (exp(-d * d * 9.) * .85 + step(0., d) * exp(-d * 1.1) * .16) * step(.01, uOnda);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  suelo.rotation.x = -Math.PI / 2;
  const base = new T.Mesh(new T.CylinderGeometry(RADIO, RADIO - .55, .62, 128, 1, false), new T.MeshLambertMaterial({ color: '#1B3A66' }));
  base.position.y = -.315;
  const borde = new T.Mesh(new T.TorusGeometry(RADIO, .045, 8, 160), new T.MeshBasicMaterial({ color: COLOR.cielo }));
  borde.rotation.x = Math.PI / 2;
  isla.add(suelo, base, borde);

  // ---------- Edificios: una sola malla instanciada; las ventanas se dibujan en el sombreador
  const PLAZA = { angulo: .62, medio: .3, r: 6.87 }; // sector libre para el tablero: cabe entre dos calles, sin tapar ninguna
  const cuerpos = [], arboles = [];
  const TONOS = ['#2B5C96', '#356AA8', '#244F83', '#3F78B8'];
  const poner = (angulo, r, ancho, fondo, alto, y, tono, dist = r) => cuerpos.push({ x: Math.sin(angulo) * r, z: Math.cos(angulo) * r, angulo, ancho, fondo, alto, y, tono, dist });
  MANZANAS.forEach(([r0, r1, bajo, alto], anillo) => {
    for (let s = 0; s < 6; s++) {
      let a = s * Math.PI / 3 + .36 / r0;
      const fin = (s + 1) * Math.PI / 3 - .36 / r0;
      while (a < fin - .02) {
        let paso = (.62 + azar() * .62) / r0;
        if (fin - a - paso < .5 / r0) paso = fin - a;
        const c = a + paso / 2, enPlaza = anillo > 0 && Math.abs(c - PLAZA.angulo) < PLAZA.medio;
        const ancho = 2 * r0 * Math.tan(paso / 2) * .94, fondo = (r1 - r0) * (.78 + azar() * .22), r = r0 + fondo / 2;
        if (enPlaza) { a += paso; continue; }
        if (azar() < .09) { // jardín
          for (let k = 0; k < 4; k++) arboles.push([c + (azar() - .5) * paso * .7, r0 + .2 + azar() * (r1 - r0 - .4), .15 + azar() * .1]);
          a += paso; continue;
        }
        const h = bajo + azar() ** 1.4 * (alto - bajo), tono = TONOS[Math.floor(azar() * 4)];
        poner(c, r, ancho, fondo, h, 0, tono);
        if (h > 1.5) { // remate escalonado
          const h2 = .35 + azar() * .55;
          poner(c, r, ancho * .66, fondo * .66, h2, h, tono);
          if (azar() > .5) poner(c, r, .05, .05, .55, h + h2, '#DCE9F5');
        } else if (azar() > .35) poner(c + (azar() - .5) * .3 * paso, r + (azar() - .5) * .3, ancho * .28, .24, .12, h, '#5E8FC6');
        a += paso;
      }
    }
  });
  [[-.22, 4.6], [-.2, 5.3], [-.06, 4.95], [.05, 5.4], [.08, 4.5], [.2, 5.2], [.23, 4.7]].forEach(([a, r], k) => arboles.push([PLAZA.angulo + a, r, .17 + k % 3 * .04])); // parque frente al tablero
  const geo = new T.BoxGeometry(1, 1, 1).translate(0, .5, 0);
  const n = cuerpos.length, tam = new Float32Array(n * 3), tonos = new Float32Array(n * 3), datos = new Float32Array(n * 3);
  const materialCiudad = new T.ShaderMaterial({
    uniforms: { uOnda, uCrece, uAmbiente, cApagada: { value: color('#153259') }, cA: { value: color(COLOR.ambar) }, cB: { value: color(COLOR.cielo) }, cC: { value: color(COLOR.rosa) } },
    vertexShader: `
      attribute vec3 aTam, aTono, aDatos, aEstado; // aDatos: altura de la base, semilla, distancia a la torre
      uniform float uCrece;
      varying vec3 vL; flat varying vec3 vN, vTam, vTono, vCara, vEstado; flat varying float vSem, vDist;
      void main(){
        float g = clamp(uCrece * 2.6 - aDatos.z * .17 - aDatos.y * .18, 0., 1.);
        g = 1. - pow(1. - g, 3.);
        vL = vec3(position.x * aTam.x, position.y * aTam.y * g, position.z * aTam.z);
        vec4 m = modelMatrix * instanceMatrix * vec4(vL.x, vL.y + aDatos.x * g, vL.z, 1.);
        vN = normal; vTam = aTam; vTono = aTono; vSem = aDatos.y; vDist = aDatos.z; vEstado = aEstado;
        vCara = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * m;
      }`,
    fragmentShader: `
      uniform float uOnda; uniform vec3 uAmbiente, cApagada, cA, cB, cC;
      varying vec3 vL; flat varying vec3 vN, vTam, vTono, vCara, vEstado; flat varying float vSem, vDist;
      float azar(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      void main(){
        float luz = .56 + .62 * max(dot(vCara, normalize(vec3(-.55, .62, .56))), 0.);
        vec3 c = vTono * luz * uAmbiente;
        if (abs(vN.y) < .5) {
          c *= mix(.62, 1., smoothstep(0., .8, vL.y)); // la base queda en sombra
          bool lado = abs(vN.x) > .5;
          float u = lado ? vL.z : vL.x, ancho = lado ? vTam.z : vTam.x;
          vec2 celda = vec2(.2, .25);
          float cols = floor((ancho - .1) / celda.x), filas = floor((vTam.y - .16) / celda.y);
          vec2 q = vec2(u / celda.x + cols * .5, (vL.y - .1) / celda.y), id = floor(q), f = fract(q), w = fwidth(q);
          if (filas > 0. && id.x >= 0. && id.x < cols && id.y >= 0. && id.y < filas) {
            vec2 b = smoothstep(vec2(.24, .2) - w, vec2(.24, .2) + w, f) * (1. - smoothstep(vec2(.76, .8) - w, vec2(.76, .8) + w, f));
            vec3 k = vec3(id, vSem * 91. + (lado ? 7. : 3.) + sign(vN.x + vN.z));
            float h = azar(k), t = azar(k + 5.3), llega = uOnda - vDist - h * .45;
            vec3 tono = t > .9 ? cC : t > .74 ? cB : cA;
            float prende = step(.36, h) * smoothstep(0., .5, llega) * step(.01, uOnda) * (1. - vEstado.x);
            tono = mix(tono, vec3(.95, .06, .03), vEstado.y); // sin internet: ventanas en rojo
            vec3 v = mix(cApagada * (.7 + .5 * luz) * uAmbiente, tono * (1. + .9 * exp(-llega * llega * 2.)), prende);
            c = mix(c, v, b.x * b.y);
          }
        }
        gl_FragColor = vec4(c * (1. + vEstado.z * .35), 1.);
        #include <colorspace_fragment>
      }`,
  });
  const ciudad = new T.InstancedMesh(geo, materialCiudad, n), guia = new T.Object3D();
  cuerpos.forEach((e, i) => {
    guia.position.set(e.x, 0, e.z); guia.rotation.set(0, e.angulo, 0); guia.scale.setScalar(1); guia.updateMatrix();
    ciudad.setMatrixAt(i, guia.matrix);
    tam.set([e.ancho, e.alto, e.fondo], i * 3);
    tonos.set(color(e.tono).toArray(), i * 3);
    datos.set([e.y, azar(), e.dist], i * 3);
  });
  geo.setAttribute('aTam', new T.InstancedBufferAttribute(tam, 3));
  geo.setAttribute('aTono', new T.InstancedBufferAttribute(tonos, 3));
  geo.setAttribute('aDatos', new T.InstancedBufferAttribute(datos, 3));
  ciudad.frustumCulled = false;
  isla.add(ciudad);

  // Árboles del borde y de la plaza central
  for (let a = 0; a < Math.PI * 2; a += .052) if (azar() > .28 && Math.abs(Math.sin(a * 3)) > .24) arboles.push([a, 8.42 + (azar() - .5) * .35, .13 + azar() * .1]);
  for (let a = .2; a < Math.PI * 2; a += .35) if (Math.abs(Math.sin(a * 3)) > .4) arboles.push([a, 1.78, .12]);
  const bosque = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshLambertMaterial(), arboles.length);
  arboles.forEach(([a, r, t], i) => {
    guia.position.set(Math.sin(a) * r, t * .9, Math.cos(a) * r); guia.rotation.set(0, a, 0); guia.scale.set(t, t * 1.25, t); guia.updateMatrix();
    bosque.setMatrixAt(i, guia.matrix);
    bosque.setColorAt(i, color(['#2E8C70', '#3FA584', '#247A61'][i % 3]));
  });
  isla.add(bosque);

  // ---------- Tablero: cinco columnas en su propia plaza
  const tablero = new T.Group(), columnas = [];
  tablero.position.set(Math.sin(PLAZA.angulo) * PLAZA.r, 0, Math.cos(PLAZA.angulo) * PLAZA.r);
  tablero.rotation.y = PLAZA.angulo;
  const losa = new T.Mesh(new T.BoxGeometry(2.84, .12, 1), new T.MeshLambertMaterial({ color: COLOR.acero }));
  losa.position.y = .06;
  tablero.add(losa);
  [.95, 1.45, 1.2, 1.8, 2.35].forEach((h, i) => {
    const m = new T.Mesh(new T.BoxGeometry(.4, h, .55).translate(0, h / 2, 0), new T.MeshLambertMaterial({ color: i === 4 ? COLOR.naranja : COLOR.blanco }));
    m.position.set((i - 2) * .56, .12, 0);
    tablero.add(m); columnas.push(m);
  });
  isla.add(tablero);

  // ---------- Torre de celosía de cuatro caras
  const barras = [], arriba = new T.Vector3(0, 1, 0);
  const barra = (a, b, r, c) => barras.push({ a, b, r, c, y: Math.min(a.y, b.y) });
  const TOPE = 9.9, mitad = y => .17 + .98 * (1 - y / TOPE) ** 1.75;
  const cortes = [0];
  while (cortes.at(-1) < TOPE - .01) {
    const y = cortes.at(-1), paso = Math.max(mitad(y) * 1.25, .42);
    cortes.push(TOPE - y - paso < .3 ? TOPE : y + paso);
  }
  const esquina = (y, k) => new T.Vector3([1, 1, -1, -1][k] * mitad(y), y, [1, -1, -1, 1][k] * mitad(y));
  for (let i = 0; i < cortes.length - 1; i++) {
    const y1 = cortes[i], y2 = cortes[i + 1], c = Math.floor((cortes.length - 2 - i) / 2) % 2 ? COLOR.blanco : COLOR.naranja;
    for (let k = 0; k < 4; k++) {
      const a = esquina(y1, k), b = esquina(y1, (k + 1) % 4), d = esquina(y2, k), e = esquina(y2, (k + 1) % 4);
      barra(a, d, .05, c); barra(d, e, .026, c); barra(a, e, .02, c); barra(b, d, .02, c);
    }
  }
  barra(new T.Vector3(0, TOPE, 0), new T.Vector3(0, ALTO_TORRE, 0), .04, COLOR.acero);
  barras.sort((p, q) => p.y - q.y); // de abajo hacia arriba: así se construye al abrir
  const acero = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 8), new T.MeshLambertMaterial(), barras.length);
  barras.forEach(({ a, b, r, c }, i) => {
    const d = b.clone().sub(a), largo = d.length();
    guia.position.copy(a).addScaledVector(d, .5);
    guia.quaternion.setFromUnitVectors(arriba, d.normalize());
    guia.scale.set(r, largo, r); guia.updateMatrix();
    acero.setMatrixAt(i, guia.matrix); acero.setColorAt(i, color(c));
  });
  acero.frustumCulled = false;
  isla.add(acero);

  // Equipos: plataformas, antenas de tres sectores y platos
  const equipos = new T.Group(), claro = new T.MeshLambertMaterial({ color: COLOR.acero }), blanco = new T.MeshLambertMaterial({ color: COLOR.blanco }), rojo = new T.MeshLambertMaterial({ color: COLOR.naranja });
  const pieza = (g, m, x, y, z, ry = 0) => { const p = new T.Mesh(g, m); p.position.set(x, y, z); p.rotation.y = ry; equipos.add(p); return p; };
  [[9.55, .62], [7.55, .66]].forEach(([y, r]) => {
    pieza(new T.CylinderGeometry(r, r, .06, 24), claro, 0, y, 0);
    const baranda = pieza(new T.TorusGeometry(r, .016, 6, 32), claro, 0, y + .26, 0); baranda.rotation.x = Math.PI / 2;
  });
  for (let k = 0; k < 3; k++) for (const lado of [-.2, 0, .2]) {
    const a = k * Math.PI * 2 / 3 + .5, x = Math.sin(a) * .68 + Math.cos(a) * lado, z = Math.cos(a) * .68 - Math.sin(a) * lado;
    pieza(new T.BoxGeometry(.13, .95, .07), blanco, x, 10.02, z, a);
  }
  [[.9, .34, 7.95], [2.9, .27, 7.9], [4.7, .3, 5.6]].forEach(([a, r, y]) => {
    const d = mitad(y) + .2, x = Math.sin(a) * d, z = Math.cos(a) * d;
    const plato = pieza(new T.CylinderGeometry(r, r * .7, .15, 28), claro, x, y, z, a); plato.rotation.order = 'YXZ'; plato.rotation.x = Math.PI / 2;
    const centro = pieza(new T.CylinderGeometry(r * .3, r * .3, .18, 16), rojo, x, y, z, a); centro.rotation.order = 'YXZ'; centro.rotation.x = Math.PI / 2;
  });
  isla.add(equipos);

  // ---------- Brillos, cable, caso y anillos de señal
  const lona = document.createElement('canvas');
  lona.width = lona.height = 64;
  const pincel = lona.getContext('2d'), degradado = pincel.createRadialGradient(32, 32, 0, 32, 32, 32);
  degradado.addColorStop(0, 'rgba(255,255,255,1)'); degradado.addColorStop(.25, 'rgba(255,255,255,.55)'); degradado.addColorStop(1, 'rgba(255,255,255,0)');
  pincel.fillStyle = degradado; pincel.fillRect(0, 0, 64, 64);
  const halo = new T.CanvasTexture(lona);
  const brillo = (c, t, o = 0) => { const s = new T.Sprite(new T.SpriteMaterial({ map: halo, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending })); s.scale.setScalar(t); return s; };
  const baliza = new T.Mesh(new T.SphereGeometry(.13, 20, 14), new T.MeshBasicMaterial({ color: COLOR.naranja }));
  const haloBaliza = brillo(COLOR.naranja, 1.6, .35);
  baliza.position.y = haloBaliza.position.y = ALTO_TORRE;
  isla.add(baliza, haloBaliza);

  const cable = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: COLOR.cielo, transparent: true, opacity: .55 }));
  inclina.add(cable);
  let curva;
  const estela = Array.from({ length: 12 }, (_, i) => { const s = brillo(i ? COLOR.ambar : '#FFF3D6', i ? .85 - i * .05 : 1.05); inclina.add(s); return s; });
  const caso = new T.Mesh(new T.SphereGeometry(.13, 20, 14), new T.MeshBasicMaterial({ color: COLOR.ambar }));
  caso.visible = false;
  inclina.add(caso);
  const enRuta = (t, v) => t < .5 ? curva.getPoint(Math.max(t, 0) * 2, v) : v.set(0, EMPALME + (ALTO_TORRE - EMPALME) * (t - .5) * 2, 0);
  function ponerCaso(t, visible) {
    caso.visible = visible > .01;
    enRuta(t, caso.position);
    estela.forEach((s, i) => { const u = t - i * .012; enRuta(u, s.position); s.material.opacity = u < 0 ? 0 : visible * (1 - i / 12) * .8; });
  }

  const uAnillos = { value: new T.Vector3() }, uFuerza = { value: 0 };
  const anillos = new T.Mesh(new T.CircleGeometry(7, 96), new T.ShaderMaterial({
    uniforms: { uAnillos, uFuerza, c: { value: color(COLOR.cielo) } }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uAnillos, c; uniform float uFuerza; varying vec2 vP;
      float aro(float r, float x){ float w = fwidth(r); return x < .02 ? 0. : (1. - smoothstep(w * .8, w * 2., abs(r - x))) * (1. - smoothstep(2., 6.8, x)); }
      void main(){ float r = length(vP); gl_FragColor = vec4(c, uFuerza * max(aro(r, uAnillos.x), max(aro(r, uAnillos.y), aro(r, uAnillos.z))));
        #include <colorspace_fragment>
      }`,
  }));
  anillos.rotation.x = -Math.PI / 2; anillos.position.y = ALTO_TORRE;
  isla.add(anillos);

  // ---------- Encuadre: la ciudad ocupa el espacio libre entre el texto y el editor
  const vista = { W: 1, H: 1, u: 1, cx: 0, cy: 0 }, v = new T.Vector3();
  let nitidez = 2; // baja a 1 si el equipo va lento
  function encuadrar() {
    if (cine) return encuadrarCine();
    const ancha = innerWidth > 1100;
    if (ancha) Object.assign(lienzo.style, { top: '', height: '' });
    else { // en el celular ocupa el espacio entre los botones y la consola
      const y = portada.getBoundingClientRect().top, arriba = intro.querySelector('.acciones .claro').getBoundingClientRect().bottom - y + 4; // el botón del recorrido queda sobre el cielo
      Object.assign(lienzo.style, { top: arriba + 'px', height: hueco.getBoundingClientRect().top - y - arriba + 14 + 'px' });
    }
    const W = lienzo.clientWidth, H = lienzo.clientHeight, marco = lienzo.getBoundingClientRect();
    const caja = el => { const r = el.getBoundingClientRect(); return { izq: r.left - marco.left, der: r.right - marco.left, arriba: r.top - marco.top, abajo: r.bottom - marco.top }; };
    const ed = caja(hueco), texto = caja(intro.querySelector('p:nth-of-type(3)')), botones = caja(intro.querySelector('.lugar'));
    let cx, cy, u = ancha ? (H - 34) / 16.5 : Math.min((W - 12) / 18.4, (H - 40) / 16.5); // u: píxeles por unidad
    for (;; u *= .97) {
      cx = ancha ? Math.min(ed.izq - 1.3 * u, Math.max(W * .5, texto.der + 250)) : W / 2;
      cy = H - 5.05 * u - (ancha ? 12 : 20);
      if (!ancha || u < 18) break;
      // El borde de atrás de la ciudad no debe tocar los párrafos ni los botones
      const techo = x => { const d = (cx - x) / (RADIO * u); return d >= 1 ? Infinity : cy - Math.sqrt(1 - d * d) * RADIO * u * Math.sin(ELEVACION) - .9 * u; };
      if (techo(texto.der + 6) > texto.abajo && techo(botones.izq + 260) > botones.abajo) break;
    }
    Object.assign(vista, { W, H, u, cx, cy });
    dibujante.setPixelRatio(Math.min(devicePixelRatio, nitidez));
    dibujante.setSize(W, H, false);
    const lejos = H / (2 * Math.tan(FOV * Math.PI / 360) * u);
    camara.aspect = W / H;
    camara.near = lejos - 30 > 1 ? lejos - 30 : 1; camara.far = lejos + 30;
    camara.position.set(0, Math.sin(ELEVACION) * lejos, Math.cos(ELEVACION) * lejos);
    camara.lookAt(0, 0, 0);
    camara.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
    camara.updateMatrixWorld();
    tender();
    ponerCielo(texto);
    pedir();
  }
  // El cable sale de la consola, donde esté, y llega a la torre
  function tender() {
    const { W, H } = vista, ancha = innerWidth > 1100, marco = lienzo.getBoundingClientRect(), r = editor.getBoundingClientRect(), lejos = camara.position.length();
    const px = ancha ? r.left - marco.left + 4 : W * .8, py = ancha ? (r.top + r.bottom) / 2 - marco.top : H, cerca = ancha ? 0 : 9.5; // en el celular sale de abajo, por delante de la ciudad
    v.set(px / W * 2 - 1, 1 - py / H * 2, 0).unproject(camara).sub(camara.position).normalize();
    const eje = camara.getWorldDirection(new T.Vector3()), inicio = camara.position.clone().addScaledVector(v, (lejos - cerca) / v.dot(eje));
    const fin = new T.Vector3(0, EMPALME, 0);
    curva = new T.CubicBezierCurve3(inicio, inicio.clone().add(ancha ? new T.Vector3(-.9, -.2, 0) : new T.Vector3(0, 4.5, 0)), new T.Vector3(1.7, EMPALME - .5, .6), fin);
    cable.geometry.dispose();
    cable.geometry = new T.TubeGeometry(curva, 60, .024, 6);
  }

  // ---------- Día, tarde o noche según la hora de quien visita: cambia la luz y, de noche, salen la luna y las estrellas
  const AMBIENTES = { // tinte de la ciudad, luz de arriba, sol y su color, noche, fondo
    dia: { tinte: [1.12, 1.1, 1.06], arriba: 2.5, sol: 2.4, tono: '#FFF6E6', noche: 0, fondo: '#0E2340' },
    tarde: { tinte: [1.2, .92, .84], arriba: 2, sol: 2.7, tono: '#FFB27A', noche: .25, fondo: '#1A2242' },
    noche: { tinte: [.66, .72, .86], arriba: 1.55, sol: 1.25, tono: '#BFD6FF', noche: 1, fondo: '#091930' },
  };
  const luna = new T.Group(), puntosCielo = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: '#DCE9F5', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false }));
  const lunaDisco = new T.Mesh(new T.SphereGeometry(1, 28, 20), new T.MeshLambertMaterial({ color: '#E9E3D0', emissive: '#8F8A78', transparent: true, opacity: 0 })), haloLuna = brillo('#CFE0FF', 5.2);
  [[-.35, .3, .3], [.3, -.1, .22], [-.1, -.45, .17], [.38, .42, .13]].forEach(([x, y, r]) => { const m = new T.Mesh(new T.CircleGeometry(r, 18), new T.MeshBasicMaterial({ color: '#BDB79F', transparent: true, opacity: 0 })); m.position.set(x, y, Math.sqrt(1 - x * x - y * y) + .02); m.lookAt(x * 3, y * 3, m.position.z * 3); luna.add(m); });
  luna.add(lunaDisco, haloLuna); puntosCielo.frustumCulled = false; escena.add(luna, puntosCielo);
  const AZAR_CIELO = Array.from({ length: 110 }, () => [azar(), azar()]);
  // Punto del espacio que cae en un pixel, bien atrás de la ciudad
  const alFondo = (x, y, fondo) => { const p = new T.Vector3(x / vista.W * 2 - 1, 1 - y / vista.H * 2, 0).unproject(camara).sub(camara.position).normalize(); return camara.position.clone().addScaledVector(p, (camara.position.length() + fondo) / p.dot(camara.getWorldDirection(new T.Vector3()))); };
  function ponerCielo(texto) {
    const { W, cx, cy, u } = vista, ancha = innerWidth > 1100, izq = ancha ? texto.der + 20 : 0; // a la derecha del texto, para que se lea bien
    puntosCielo.geometry.setAttribute('position', new T.Float32BufferAttribute(AZAR_CIELO.flatMap(([a, b]) => alFondo(izq + a * (W - izq), b * b * Math.max(60, cy - 3 * u), 22).toArray()), 3));
    luna.position.copy(alFondo(ancha ? izq + (cx - izq) * .42 : W * .15, Math.max(64, cy - ALTO_TORRE * u * .98), 18)); luna.scale.setScalar(Math.min(30, u * .72) / u); luna.quaternion.copy(camara.quaternion);
  }
  let nocturno = 0, momento = 'dia', luzClima = 1; // luzClima: con lluvia o nubes la ciudad se ve más oscura
  function ambientar(cual, dura = 1.6) {
    momento = cual;
    const { tinte, arriba: cima, sol: fuerza, tono, noche, fondo } = AMBIENTES[cual], n = { v: nocturno }, c = new T.Color(tono);
    nocturno = noche;
    document.documentElement.style.setProperty('--hora', fondo); // el fondo de la portada y de la barra de arriba
    gsap.timeline({ defaults: { duration: dura, ease: 'sine.inOut' }, onUpdate: () => pedir() }).to(uAmbiente.value, { r: tinte[0] * luzClima, g: tinte[1] * luzClima, b: tinte[2] * luzClima }, 0).to(cenital, { intensity: cima }, 0).to(sol, { intensity: fuerza }, 0).to(sol.color, { r: c.r, g: c.g, b: c.b }, 0)
      .to(n, { v: noche, onUpdate() { puntosCielo.material.opacity = n.v * .75; luna.visible = n.v > .3; luna.children.forEach(m => { m.material.opacity = tope((n.v - .3) / .7) * (m === haloLuna ? .28 : 1); }); } }, 0);
  }
  const tope = k => Math.min(1, Math.max(0, k));
  const clima = crearClima({ T, escena, camara, COLOR, alTinte(luz, duration) { luzClima = luz; const [r, g, b] = AMBIENTES[momento].tinte; gsap.to(uAmbiente.value, { r: r * luz, g: g * luz, b: b * luz, duration, overwrite: true }); } });

  // ---------- Recorrido: la ciudad pasa a pantalla completa y la cámara se suelta: persigue carros, sube a la torre y vuela por las calles.
  // Cada toma dice, según el tiempo, dónde va el ojo (ángulo a, distancia r a la torre, altura y), qué mira (m) y cuánto abarca (f)
  let cine = null;
  const sitioLienzo = document.createComment('ciudad'), ojo = new T.Vector3(), mira = new T.Vector3(), suave = k => k * k * (3 - 2 * k), entre = (a, b, k) => a + (b - a) * k, polar = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
  const lejanas = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: '#CFE2F5', size: 2, sizeAttenuation: false, transparent: true, opacity: .7, depthWrite: false })); // estrellas por todos lados, para cuando se mira al horizonte
  lejanas.geometry.setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 420 }, () => { const a = Math.random() * 6.283, y = Math.random() * 1.1 - .25, r = Math.sqrt(Math.max(.05, 1 - y * y)); return [Math.sin(a) * r * 90, y * 90, Math.cos(a) * r * 90]; }).flat(), 3));
  function encuadrarCine() {
    const W = lienzo.clientWidth || innerWidth, H = lienzo.clientHeight || innerHeight, alta = H > W;
    cine.alta = alta; cine.sx = alta ? W / 2 : W * .69; cine.sy = H * (!alta ? .5 : H < W * 1.9 ? .35 : .4);
    Object.assign(vista, { W, H, cx: W / 2, cy: H / 2, u: Math.min(W, H) / 20 });
    dibujante.setPixelRatio(Math.min(devicePixelRatio, nitidez)); dibujante.setSize(W, H, false);
    camara.aspect = W / H; camara.near = .08; camara.far = 160;
    camara.setViewOffset(W, H, W / 2 - cine.sx, H / 2 - cine.sy, W, H); // lo que se mira queda donde no lo tapa el texto
  }
  // De una toma a la otra se rodea la torre, sin atravesarla, y se pasa por encima de los techos
  const mezclar = (p, q, k) => { const giro = Math.atan2(Math.sin(q.a - p.a), Math.cos(q.a - p.a)), salto = Math.min(3, Math.abs(giro) * 1.6 + Math.abs(q.r - p.r) * .12); return { a: p.a + giro * k, r: entre(p.r, q.r, k), y: entre(p.y, q.y, k) + Math.sin(k * Math.PI) * salto, m: p.m.map((n, i) => entre(n, q.m[i], k)), f: entre(p.f, q.f, k) }; };
  function apuntar(dt) {
    cine.t += dt;
    let q = cine.desde;
    cine.tomas.forEach(([inicio, toma, dura = 1.15]) => { const t = cine.t - inicio; if (t > 0) q = t >= dura ? toma(t) : mezclar(q, toma(t), suave(t / dura)); });
    cine.va = q;
    camara.fov = 2 * Math.atan(Math.tan(q.f * Math.PI / 360) / Math.min(1, camara.aspect) ** .6) * 180 / Math.PI; // en vertical abarca más
    camara.position.copy(isla.localToWorld(ojo.set(...polar(q.a, q.r, q.y)))); camara.lookAt(isla.localToWorld(mira.set(...q.m))); camara.updateProjectionMatrix(); camara.updateMatrixWorld();
  }
  function entrarRecorrido(cuadro) {
    cine = { t: 0, tomas: [], desde: { a: -giro.va, r: 3.6, y: 3.4, m: [0, 5.5, 0], f: 58 } };
    lienzo.replaceWith(sitioLienzo); cuadro.append(lienzo); Object.assign(lienzo.style, { top: '', height: '' });
    cable.visible = false; puntosCielo.visible = false; escena.add(lejanas); mensajes.vaciar(); encuadrar(); pedir();
  }
  const VIAJE = 1.75; // lo que dura el paseo antes de llegar al edificio
  function volar({ id, final }) {
    const p = id && escenas.sitio(id), lejos = cine.alta ? 1.28 : 1, a0 = cine.va?.a ?? cine.desde.a, R = p && Math.hypot(p.x, p.z);
    const detras = (c, d, y) => { const r = c.r + c.carril, a = c.ang - c.sentido * d / r, m = polar(c.ang + c.sentido * .1, r, .35); return { a, r, y, m, f: 52 }; }; // d negativo: por delante del carro
    const llegar = (lado, d = 5.4, alto = 1.7) => t => ({ a: p.angulo + lado * (.34 - Math.min(t, 9) * .055), r: R + d, y: p.techo + alto - Math.min(t, 6) * .08, m: [p.x, p.techo + .95, p.z], f: 40 });
    const acercar = (c, d) => { if (!c.ocupado) c.ang = p.angulo - c.sentido * d; return c; }; // el carro ya va camino al edificio
    const TOMAS = {
      casos() { const c = acercar(vida.carros.find(q => q.correo), .5); return [[0, t => detras(c, 2.3 - t * .25, 1.05), .9], [VIAJE, llegar(-1)]]; },
      union: () => [[0, t => ({ a: p.angulo + 2.3 - t * .75, r: 1.75, y: 10.6, m: polar(p.angulo + 1.5 - t * .8, 9, 3.4 - t * .5), f: 62 }), .95], [VIAJE + .2, t => ({ a: p.angulo + .22 - Math.min(t, 9) * .04, r: R - 4.7, y: p.techo + 2.9 - Math.min(t, 6) * .06, m: [p.x, p.techo + .95, p.z], f: 42 })]],
      api: () => [[0, t => { const a = p.angulo + 2.15 - suave(Math.min(1, t / 2.4)) * 1.75; return { a, r: 7.85, y: .95, m: polar(a - .42, 7.7, .85), f: 66 }; }, .8], [VIAJE + .1, llegar(1)]],
      modulos: () => [[0, t => ({ a: p.angulo + .05 * Math.sin(t * 3), r: R + .9 + t * .5, y: p.techo + 9.5 - t * 1.6, m: [p.x, p.techo, p.z], f: 46 }), .95], [VIAJE, llegar(-1, 5.8, 2)]],
      caja() { const c = acercar(vida.carros.filter(q => !q.correo && !q.ocupado).sort((x, y) => y.r - x.r)[0] ?? vida.carros[0], .55); return [[0, t => detras(c, -2 - t * .2, .62), .9], [VIAJE, llegar(1)]]; },
    };
    cine.desde = cine.va ?? cine.desde; cine.t = 0;
    cine.tomas = p ? TOMAS[id]() : final ? [[0, t => { const k = suave(Math.min(1, t / 4.2)); return { a: a0 + .5 + t * .16, r: entre(10.6, 22 * lejos, k), y: entre(1.3, 11.5 * lejos, k), m: [0, entre(2.6, 2.4, k), 0], f: 42 }; }, 1.2]]
      : [[0, t => { const k = suave(Math.min(1, t / 2.5)), z = suave(Math.min(1, Math.max(0, t - 2.4) / 2)); return { a: a0 + t * .95, r: entre(3.6, 23 * lejos, z), y: entre(entre(3.4, 12.4, k), 10 * lejos, z), m: [0, entre(entre(5.5, 10.9, k), 3.2, z), 0], f: entre(58, 42, z) }; }, .01]];
    if (p) escenas.armar(id, p, id === 'union' ? .9 : 1.6, () => Math.atan2(camara.position.x - isla.localToWorld(mira.set(p.x, 0, p.z)).x, camara.position.z - mira.z) - isla.rotation.y); else if (final) escenas.celebrar(); else escenas.limpiar();
    if (!p) gsap.delayedCall(1.4, () => cine && ondas.timeScale(1).restart());
    pedir();
  }
  function salirRecorrido() {
    escenas.limpiar(); escena.remove(lejanas); puntosCielo.visible = true;
    cine = null; camara.fov = FOV; sitioLienzo.replaceWith(lienzo); cable.visible = true;
    encuadrar(); pedir();
  }

  // ---------- Dibujo bajo demanda y giro
  const v2 = new T.Vector3();
  const giro = { meta: 0, va: -1.15, raton: 0, vel: 0, metaX: 0, vaX: 0 };
  // Los mensajes salen de los techos; la zona de la torre se deja libre
  const techos = cuerpos.filter(e => !e.y && e.alto > .7).map(e => { const p = new T.Vector3(e.x, Math.max(...cuerpos.filter(q => q.x === e.x && q.z === e.z && q.ancho > .1).map(q => q.y + q.alto)) + .25, e.z); return () => { const q = enPantalla(p); return { x: q.x, y: q.y + lienzo.offsetTop }; }; });
  const mensajes = crearMensajes({ portada, intro, editor }, {
    lugares: () => techos,
    torre: () => ({ izq: vista.cx - 1.25 * vista.u, der: vista.cx + 1.25 * vista.u, arriba: 0, abajo: lienzo.offsetTop + vista.cy + 1.2 * vista.u }),
  });
  // Une en una sola malla las piezas quietas de un grupo que comparten material: se ve igual y la tarjeta gráfica trabaja mucho menos
  function fundir(grupo) {
    grupo.updateMatrixWorld(true);
    const lotes = new Map(), inversa = grupo.matrixWorld.clone().invert();
    grupo.traverse(m => { if (m.isMesh && m.visible) lotes.set(m.material, [...(lotes.get(m.material) ?? []), m]); });
    const nuevas = [...lotes].map(([material, piezas]) => {
      const g = new T.BufferGeometry(), partes = piezas.map(m => (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(inversa.clone().multiply(m.matrixWorld)));
      for (const n of ['position', 'normal']) {
        const datos = new Float32Array(partes.reduce((t, q) => t + q.attributes[n].array.length, 0));
        let van = 0;
        partes.forEach(q => { datos.set(q.attributes[n].array, van); van += q.attributes[n].array.length; });
        g.setAttribute(n, new T.BufferAttribute(datos, 3));
      }
      return new T.Mesh(g, material);
    });
    [...lotes.values()].flat().forEach(m => m.removeFromParent());
    grupo.add(...nuevas);
  }
  const puntoMensaje = (x, y, z, r = .5) => { const q = enPantalla(v2.set(x, y, z)); return { x: q.x, y: q.y + lienzo.offsetTop, r: r * vista.u }; }; // r: cuánto ocupa a los lados quien habla
  const vida = darVida({ T, isla, camara, cuerpos, geo, mensajes, brillo, COLOR, ALTO_TORRE, mitad, fundir, columnas, uCrece, bosque, pedir: () => pedir(),
    puntoMensaje });
  const escenas = crearEscenas({ T, isla, cuerpos, grupoDe: vida.grupoDe, cimaDe: vida.cimaDe, poner: vida.poner, chispas: vida.extras.chispas, texturaSobre: vida.texturaSobre, COLOR });
  const juego = crearJuego({ T, isla, cuerpos, bicho: vida.bicho, extras: vida.extras, grupoDe: vida.grupoDe, mensajes, COLOR, ALTO_TORRE, enPantalla: p => enPantalla(p),
    puntoMensaje });
  // Con los carritos en marcha se dibuja siempre, pero solo mientras la portada está a la vista
  let aLaVista = true;
  new IntersectionObserver(([e]) => { aLaVista = e.isIntersecting; pedir(); }).observe(lienzo);
  document.addEventListener('visibilitychange', () => pedir());
  const mundo = crearMundo({ portada, conMovimiento: true, centro: () => {
    const ancha = innerWidth > 1100, { cx, cy, H } = vista;
    return { x: cx, y: lienzo.offsetTop + cy - (ancha ? H * .12 : 90), radio: ancha ? Math.min(innerWidth * .47, H * .92) : innerWidth * .62 };
  } });
  // Otras ciudades en los espacios libres: bajo el editor, a los lados y al pie del texto
  const zonasLibres = () => {
    const marco = lienzo.getBoundingClientRect(), caja = el => { const b = el.getBoundingClientRect(); return { izq: b.left - marco.left, der: b.right - marco.left, arriba: b.top - marco.top, abajo: b.bottom - marco.top }; };
    const { W, H, u, cx } = vista, ed = caja(hueco), pie = caja(intro.querySelector('.lugar')), titulo = caja(intro), lista = [], borde = cx + RADIO * u;
    if (innerWidth <= 1100) return lista;
    const bajo = H - ed.abajo;
    if (bajo > 170) lista.push([Math.max(borde + 110, ed.der - 90), ed.abajo + bajo * .56, Math.min(84, bajo * .27)]);
    if (W - ed.der > 210) lista.push([ed.der + (W - ed.der) / 2 - 24, H * .34, 58]);
    if (H - pie.abajo > 150) lista.push([titulo.izq + 96, pie.abajo + (H - pie.abajo) * .56, Math.min(74, (H - pie.abajo) * .27)]);
    if (titulo.izq > 190) lista.push([titulo.izq * .5, H * .42, Math.min(58, titulo.izq * .24)]);
    if (bajo > 330) lista.push([Math.max(borde + 60, ed.izq + 190), ed.abajo + 90, 46]);
    return lista.filter(([x, y, r], i) => lista.slice(0, i).every(([a, b, q]) => Math.hypot(x - a, (y - b) * 1.3) > (r + q) * 1.15)); // sin montarse una sobre otra
  };
  const cielo = darCielo({ T, escena, camara, vista, brillo, COLOR, ALTO_TORRE, zonas: zonasLibres, mensajes, fundir,
    enPantalla: (p, enLienzo) => { v2.copy(p).project(camara); return { x: (v2.x + 1) / 2 * vista.W, y: (1 - v2.y) / 2 * vista.H + (enLienzo ? 0 : lienzo.offsetTop) }; } });
  // Lo que va pasando sin que nadie toque nada: siempre en este orden, uno cada 9 segundos, y vuelve a empezar.
  // Se recuerda por dónde iba: quien vuelve a entrar ve los que siguen
  const AGENDA = ['avion', 'pato', 'clonar', 'dino', 'correo', 'fantasma', 'cohete', 'bucle', 'pulpo', 'bomberos', 'tren', 'pantalla', 'globo', 'gato', 'redirigir', 'edificio', 'firewall', 'ovni', 'arbol', 'captcha', 'bug', 'ordenar', 'volar', 'serpiente', 'cafe', 'helicoptero', 'pajaros', 'phishing', 'comprimir', 'estrellas', 'nube', 'explotar', 'refactor', 'lluvia', 'dron', 'fiesta', 'edificio', 'reprogramar', 'apagon', 'gravedad', 'turbo'], DEL_CIELO = ['avion', 'globo', 'pajaros', 'dron'];
  const memoria = { leer() { try { return +localStorage.getItem('evento') || 0; } catch { return 0; } }, guardar(n) { try { localStorage.setItem('evento', n); } catch { /* sin permiso: empieza desde el principio */ } } };
  let sigue = memoria.leer(), faltan = 2.6, intentos = 0;
  // Cada orden de la consola viaja por el cable hasta la antena
  const chispazo = () => gsap.fromTo({ t: 0 }, { t: 0 }, { t: 1, duration: 1, ease: 'power1.inOut', onUpdate() { const { t } = this.targets()[0]; ponerCaso(t, Math.sin(Math.min(1, t * 1.02) * Math.PI)); }, onComplete: () => ponerCaso(1, 0) });
  function seguirAgenda(dt) {
    if (contexto.pausa) { faltan = Math.max(faltan, 2.6); return; }
    if ((faltan -= dt) > 0) return;
    const que = AGENDA[sigue % AGENDA.length], salio = (DEL_CIELO.includes(que) ? cielo : vida).lanzar(que);
    if (!salio && intentos++ < 8) { faltan = .4; return; }
    if (salio) { contexto.alEvento(que); chispazo(); }
    memoria.guardar(++sigue % AGENDA.length); intentos = 0; faltan = 9;
  }
  let vivo = false, pedido = false, arrastre = null, antes = 0, lentos = 0, rapidez = 0;
  function cuadro(ahora) {
    if (ahora - antes < 10.5 && !arrastre) return requestAnimationFrame(cuadro); // en pantallas de 120 Hz o más basta un cuadro de por medio
    const paso = (ahora - antes) / 1000 || .016, dt = Math.min(.05, paso);
    antes = ahora;
    lentos = paso > .034 ? lentos + 1 : 0;
    if (lentos > 14 && nitidez > .75) { nitidez = nitidez > 1 ? 1 : .75; lentos = -60; dibujante.setPixelRatio(nitidez); } // si el equipo va lento, menos nitidez
    if (!arrastre) { giro.meta += giro.vel * dt; giro.vel *= Math.exp(-3.2 * dt); }
    const objetivo = giro.meta + giro.raton, k = 1 - Math.exp(-(arrastre ? 18 : 4.2) * dt);
    rapidez += ((objetivo - giro.va) * k / dt - rapidez) * Math.min(1, dt * 14);
    if (Math.abs(rapidez) > 6.5 && (arrastre || Math.abs(giro.vel) > 3)) vida.centrifugar(Math.sign(rapidez)); // solo si alguien la hizo girar
    giro.va += (objetivo - giro.va) * k; giro.vaX += (giro.metaX - giro.vaX) * k;
    isla.rotation.y = giro.va; inclina.rotation.x = cine ? 0 : giro.vaX;
    seguirAgenda(dt);
    vida.avanzar(dt);
    if (cine) { isla.updateWorldMatrix(true, false); apuntar(dt); }
    juego.avanzar(dt);
    clima.avanzar(dt);
    escenas.avanzar(dt);
    cielo.avanzar(dt);
    dibujante.render(escena, camara);
    mensajes.seguir();
    vivo = (cine && !document.hidden) || (aLaVista && !document.hidden) || pedido || arrastre || Math.abs(objetivo - giro.va) > .0006 || Math.abs(giro.vel) > .004 || Math.abs(giro.metaX - giro.vaX) > .0004;
    pedido = false;
    if (vivo) requestAnimationFrame(cuadro);
  }
  let preparada = false; // hasta que la tarjeta gráfica compile los efectos no se dibuja
  function pedir() { pedido = true; if (!vivo && preparada) { vivo = true; antes = performance.now(); requestAnimationFrame(cuadro); } }
  const enPantalla = punto => { isla.localToWorld(v.copy(punto)).project(camara); return { x: (v.x + 1) / 2 * vista.W, y: (1 - v.y) / 2 * vista.H }; };

  // ---------- La ciudad se explica sola: responde donde está el mouse y se arrastra desde cualquier punto
  const centroTablero = new T.Vector3(Math.sin(PLAZA.angulo) * PLAZA.r, 1, Math.cos(PLAZA.angulo) * PLAZA.r);
  let objeto = null; // carrito o edificio bajo el mouse
  function bajoElMouse(e) {
    objeto = null;
    const marco = lienzo.getBoundingClientRect(), x = e.clientX - marco.left, y = e.clientY - marco.top, { u, cx, cy } = vista;
    if (juego.activo) return (objeto = juego.bajo(x, y, u))?.tipo ?? null;
    const cerca = (punto, radio) => { const p = enPantalla(punto); return Math.hypot(p.x - x, p.y - y) < radio * u; };
    objeto = cielo.bajo(x, y);
    if (objeto) return objeto.tipo;
    const alto = (cy - y) / (u * 1.02 * Math.cos(ELEVACION)); // altura aproximada sobre la torre
    if (alto > .3 && alto < ALTO_TORRE + .6 && Math.abs(x - cx) < (.55 + .75 * (1 - alto / ALTO_TORRE) ** 1.6) * u) return 'enviar';
    if (cerca(centroTablero, 1.5)) return 'actualizar';
    objeto = vida.bajo(x / vista.W * 2 - 1, 1 - y / vista.H * 2);
    if (objeto) return objeto.tipo;
    const dx = (x - cx) / (RADIO * u), dy = (y - cy) / (RADIO * u * Math.sin(ELEVACION) * (y > cy ? 1.2 : 1.05));
    return Math.hypot(dx, y < cy ? Math.max(0, -dy - .16) : dy) < 1.01 ? 'conectar' : null;
  }
  let sobre = null, saludo = false;
  const colorBorde = new T.Color(COLOR.cielo), colorVivo = new T.Color(COLOR.ambar);
  function senalar(zona, e) {
    vida.senalar(zona ? objeto : null);
    if (zona === sobre) return;
    if (!sobre !== !zona) gsap.to(borde.material.color, { ...(({ r, g, b }) => ({ r, g, b }))(zona ? colorVivo : colorBorde), duration: .24, onUpdate: pedir });
    if (zona && !saludo && e?.movementX) { saludo = true; giro.vel += Math.sign(e.movementX) * 1.1; } // la primera vez cede un poco: se nota que gira
    sobre = zona;
    lienzo.style.cursor = !zona ? (juego.activo ? 'crosshair' : '') : ['conectar', 'isla'].includes(zona) ? 'grab' : 'pointer';
    alSenalar(['enviar', 'actualizar'].includes(zona) ? zona : null);
  }
  portada.addEventListener('pointermove', e => {
    if (arrastre || e.pointerType !== 'mouse') return;
    if (!juego.activo) { giro.raton = (e.clientX / innerWidth - .5) * .42; giro.metaX = (e.clientY / innerHeight - .5) * .07; } // jugando, la ciudad se queda quieta
    senalar(e.target === lienzo ? bajoElMouse(e) : null, e);
    pedir();
  });
  portada.addEventListener('pointerleave', () => arrastre || senalar(null));
  lienzo.addEventListener('pointerdown', e => {
    const zona = bajoElMouse(e);
    if (!zona || e.button) return;
    if (juego.activo) return juego.atrapar(objeto);
    arrastre = { x: e.clientX, t: performance.now(), zona, objeto, recorrido: 0 };
    giro.vel = 0; saludo = true;
    if (zona === 'isla') { const m = lienzo.getBoundingClientRect(); cielo.agarrar(objeto.v, e.clientX - m.left, e.clientY - m.top); lienzo.style.cursor = 'grabbing'; }
    lienzo.setPointerCapture(e.pointerId);
    pedir();
  });
  lienzo.addEventListener('pointermove', e => {
    if (!arrastre) return;
    if (arrastre.zona === 'isla') { const m = lienzo.getBoundingClientRect(); cielo.llevar(e.clientX - m.left, e.clientY - m.top); return pedir(); } // se mueve la isla, no la ciudad
    const ahora = performance.now(), dx = e.clientX - arrastre.x, d = dx * .0075;
    arrastre.recorrido += Math.abs(dx);
    if (arrastre.recorrido > 5) lienzo.style.cursor = 'grabbing';
    giro.meta += d; giro.vel = giro.vel * .6 + d / Math.max(.008, (ahora - arrastre.t) / 1000) * .4;
    arrastre.x = e.clientX; arrastre.t = ahora;
    pedir();
  });
  const soltar = e => {
    if (!arrastre) return;
    const { zona, objeto: tocado, recorrido, t } = arrastre;
    if (performance.now() - t > 90) giro.vel = 0;
    arrastre = null; sobre = null;
    cielo.soltar();
    senalar(bajoElMouse(e));
    if (recorrido < 5 && e.type === 'pointerup') tocado ? (['vuelo', 'isla'].includes(tocado.tipo) ? cielo : vida).tocar(tocado) : alTocar(zona); // la torre y el tablero ejecutan su línea; carritos y edificios, lo suyo
    pedir();
  };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);
  lienzo.addEventListener('keydown', e => {
    const d = { ArrowLeft: -.35, ArrowRight: .35 }[e.key];
    if (d) { e.preventDefault(); giro.meta += d; pedir(); }
  });

  // ---------- Efectos de cada línea del programa
  const linea = extra => gsap.timeline({ onUpdate: pedir, ...extra });
  const viaje = { t: 0, ver: 0 };
  // Cada efecto se puede recorrer hacia adelante y hacia atrás
  const efectos = {
    enviar: () => gsap.timeline()
      .fromTo(viaje, { t: 0 }, { t: 1, duration: 1.8, ease: 'power2.inOut' }, 0)
      .fromTo(viaje, { ver: 0 }, { ver: 1, duration: .15 }, 0)
      .fromTo(viaje, { ver: 1 }, { ver: 0, duration: .25, immediateRender: false }, 1.8),
    conectar: () => gsap.timeline().fromTo(uOnda, { value: 0 }, { value: 12, duration: 2, ease: 'sine.inOut' }),
    actualizar: () => gsap.timeline().fromTo(columnas.map(c => c.scale), { y: .04 }, { y: 1, duration: .65, stagger: .08, ease: 'back.out(1.6)' }),
    notificar: () => gsap.timeline().to({}, { duration: .5 }), // a partir de aquí la ciudad empieza a enviar mensajes
  };
  // Los anillos salen de la antena al llegar el caso y vuelven a ella si el programa retrocede
  const ondas = linea({ paused: true })
    .fromTo(uFuerza, { value: .9 }, { value: 0, duration: 2.4, ease: 'power1.in' }, 0)
    .fromTo(uAnillos.value, { x: 0, y: -1.3, z: -2.6 }, { x: 7, y: 5.7, z: 4.4, duration: 2.4, ease: 'power1.out' }, 0);
  const latido = linea({ paused: true }).fromTo(haloBaliza.scale, { x: 1.6, y: 1.6 }, { x: 4.6, y: 4.6, duration: .24, yoyo: true, repeat: 1, ease: 'sine.inOut' });

  encuadrar();
  mundo.medir();
  cielo.acomodar();
  new ResizeObserver(() => { if (lienzo.clientWidth !== vista.W || lienzo.clientHeight !== vista.H) { encuadrar(); if (!cine) { mundo.medir(); cielo.acomodar(); } } }).observe(lienzo);

  // Los efectos se compilan en paralelo, sin congelar la página; también los que usan los eventos, para que no den tirones al salir
  isla.add(vida.bicho); vida.signos.forEach(t => dibujante.initTexture(t));
  await dibujante.compileAsync(escena, camara);
  isla.remove(vida.bicho); preparada = true;

  // La ciudad se levanta una sola vez, mientras gira hasta su sitio
  acero.count = 0;
  equipos.visible = baliza.visible = haloBaliza.visible = false;
  linea()
    .fromTo(uCrece, { value: 0 }, { value: 1, duration: 2.4, ease: 'power2.out' }, 0)
    .fromTo(bosque.scale, { y: .01 }, { y: 1, duration: .9, ease: 'power3.out' }, .5)
    .fromTo({ n: 0 }, { n: 0 }, { n: barras.length, duration: 1.7, ease: 'power1.inOut', onUpdate() { acero.count = Math.round(this.targets()[0].n); } }, .3)
    .add(() => { equipos.visible = baliza.visible = haloBaliza.visible = true; }, 2)
    .fromTo(equipos.scale, { x: .6, y: 1, z: .6 }, { x: 1, y: 1, z: 1, duration: .45, ease: 'back.out(2)' }, 2);

  return {
    efectos,
    llegada: 1.75, // segundo del envío en que el caso llega a la antena
    espera: 1,
    pintar() { ponerCaso(viaje.t, viaje.ver); const k = Math.min(1, Math.max(0, (uOnda.value - 3) / 8.9)); mundo.poner(k); cielo.conectar(k); pedir(); }, // la onda sale de la ciudad y sigue por el planeta
    alPaso: paso => mensajes.activar(paso('notificar')),
    senal(sentido) {
      if (sentido > 0) ondas.isActive() ? ondas.timeScale(1).play() : ondas.timeScale(1).restart();
      else ondas.isActive() ? ondas.timeScale(1.5).reverse() : ondas.timeScale(1.5).reverse(0);
      if (!latido.isActive()) latido.restart();
    },
    cable: () => { tender(); pedir(); },
    ambientar, clima: clima.poner,
    entrarRecorrido, volar, salirRecorrido,
    jugar(avisos) { mensajes.activar(false); lienzo.style.cursor = 'crosshair'; juego.iniciar({ ...avisos, alTerminar(puntos) { lienzo.style.cursor = ''; mensajes.activar(true); avisos.alTerminar(puntos); } }); },
    dejarJuego: juego.terminar,
    fallar({ ARREGLOS, REINICIO }) {
      vida.fallar({ ARREGLOS, REINICIO });
      linea().to(inclina.position, { keyframes: { x: [0, -.16, .14, -.12, .1, -.06, .03, 0] }, duration: .7, ease: 'none' }, 0)
        .to(baliza.material.color, { r: .9, g: .02, b: .01, duration: .15, yoyo: true, repeat: 9 }, 0)
        .to(uOnda, { value: 0, duration: 1, ease: 'power2.in' }, REINICIO - 1.2) // se apaga todo y vuelve a prender desde la torre
        .to(uOnda, { value: 12, duration: 1.9, ease: 'sine.inOut' }, REINICIO).add(() => ondas.timeScale(1).restart(), REINICIO);
    },
    redibujar: () => false, // se ajusta sola con el tamaño del lienzo
  };
};

// Las dos figuras de la carrera, dibujadas hueso por hueso en cada cuadro. El día va de 0 a 40.
(() => {
  const mezclar = (a, b, t) => Object.fromEntries(Object.keys(a).map(c => [c, a[c] + (b[c] - a[c]) * t]));
  // ---------- La persona hace el proceso a mano: camina, se cansa, se arrastra y al llegar se queda dormida
  // Postura en cada momento: alto de la cadera, inclinación del tronco y de la cabeza, paso, pies y pila de papeles
  const POSTURAS = [
    { d: 0, cadera: 25, tronco: 3, cabeza: 2, paso: 9, alza: 4.5, pies: 0, px: 17, py: 34, giro: 0, cansa: 0 },
    { d: 11, cadera: 25, tronco: 7, cabeza: 6, paso: 9, alza: 4, pies: 0, px: 17, py: 33, giro: 3, cansa: .15 },
    { d: 19, cadera: 23.5, tronco: 24, cabeza: 34, paso: 7, alza: 2.4, pies: -1, px: 19, py: 27, giro: 8, cansa: .55 },
    { d: 26, cadera: 21, tronco: 48, cabeza: 66, paso: 5.5, alza: 1, pies: -2, px: 24, py: 17, giro: 12, cansa: .85 },
    { d: 30, cadera: 11.5, tronco: 78, cabeza: 58, paso: 4, alza: 0, pies: -7, px: 33, py: 9, giro: 4, cansa: 1 },
    { d: 37, cadera: 10.5, tronco: 82, cabeza: 72, paso: 4, alza: 0, pies: -7, px: 33, py: 9, giro: 4, cansa: 1 },
    { d: 40, cadera: 5, tronco: 91, cabeza: 99, paso: 0, alza: 0, pies: -23, px: 38, py: 9, giro: 0, cansa: 1 },
  ];
  const DORMIDA = { d: 40, cadera: 5, tronco: 78, cabeza: 50, paso: 0, alza: 0, pies: -23, px: 29, py: 7.6, giro: 0, cansa: 1 }; // los papeles le sirven de almohada
  const SUELO = 61, MUSLO = 13, CANILLA = 13, TRONCO = 18, BRAZO = 11, ANTEBRAZO = 11, rad = Math.PI / 180, f = n => n.toFixed(1);
  const postura = d => {
    const k = Math.max(1, POSTURAS.findIndex(p => p.d >= d)), a = POSTURAS[k - 1], b = POSTURAS[k];
    let t = Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d)));
    t = t * t * (3 - 2 * t);
    return mezclar(a, b, t);
  };
  // Dónde queda el codo o la rodilla entre dos puntos
  const articular = (x1, y1, x2, y2, l1, l2, lado) => {
    const dx = x2 - x1, dy = y2 - y1, d = Math.min(l1 + l2 - .01, Math.hypot(dx, dy) || .01);
    const a = Math.atan2(dy, dx) + lado * Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    return [x1 + Math.cos(a) * l1, y1 + Math.sin(a) * l1];
  };
  window.dibujarPersona = (g, dia, sueno = 0, reloj = 0) => {
    const s0 = Math.max(0, sueno), dor = s0 * s0 * (3 - 2 * s0), aire = Math.sin(reloj * 1.9) * dor; // cuánto duerme y cómo respira
    const p = mezclar(postura(dia), DORMIDA, dor), fase = dia * 2.6, bote = Math.abs(Math.sin(fase)) * p.alza * .28;
    const cx = 0, cy = SUELO - p.cadera - bote;
    const hx = cx + Math.sin(p.tronco * rad) * TRONCO, hy = cy - Math.cos(p.tronco * rad) * TRONCO - aire * .7; // hombros
    const kx = hx + Math.sin(p.cabeza * rad) * 11, ky = Math.min(SUELO - 8, hy - Math.cos(p.cabeza * rad) * 11) - aire * .3; // cabeza
    // El pie va hacia adelante en el aire y hacia atrás apoyado: así empuja y avanza
    const pierna = (desfase, tono) => {
      const s = fase + desfase, x = p.pies - Math.cos(s) * p.paso, y = SUELO - 2 - Math.max(0, Math.sin(s)) * p.alza;
      const [rx, ry] = articular(cx, cy, x, y, MUSLO, CANILLA, -1);
      return `<path d="M${f(cx)} ${f(cy)}L${f(rx)} ${f(Math.min(ry, SUELO - 3))}L${f(x)} ${f(y)}" stroke="${tono}" stroke-width="6.5"/><path d="M${f(x)} ${f(y)}h${p.cansa > .9 ? -3.5 : 4.5}" stroke="#F0500F" stroke-width="4.5"/>`;
    };
    const px = p.px + (p.cansa > .9 ? Math.max(0, Math.sin(fase)) * 2 : 0), py = SUELO - p.py - bote; // pila de papeles
    const brazo = (dx, dy, tono) => {
      const mx = px - 8 + dx, my = Math.min(SUELO - 2, py + 5 + dy), [bx, by] = articular(hx, hy + 2, mx, my, BRAZO, ANTEBRAZO, 1);
      return `<path d="M${f(hx)} ${f(hy + 2)}L${f(bx)} ${f(Math.min(by, SUELO - 2))}L${f(mx)} ${f(my)}" stroke="${tono}" stroke-width="5"/><circle cx="${f(mx)}" cy="${f(my)}" r="2.7" fill="#E9A77C"/>`;
    };
    const hojas = [0, 1, 2, 3].map(i => `<rect x="-9" y="${f(3 - i * (5 - dor * 3.9))}" width="19" height="4.6" rx="1" transform="translate(${f(Math.sin(fase * .8 + i) * (.5 + p.cansa) * .7)} 0)"/>`).join('');
    const ojo = dor > .5 ? '<path d="M2.200-.900q1.900 1.900 3.800 0" stroke="#0E2340" stroke-width="1.400"/>' : p.cansa < .3 ? '<circle cx="4.2" cy="-.5" r="1.3" fill="#0E2340"/>' : p.cansa < .8 ? '<path d="M2.6-.6h3.4" stroke="#0E2340" stroke-width="1.6"/>' : '<path d="M2.6-1.900l3 2.400M5.600-1.900l-3 2.400" stroke="#0E2340" stroke-width="1.400"/>';
    const boca = dor > .5 ? `<ellipse cx="5" cy="3.600" rx="1.200" ry="${f(1 + aire * .5)}" fill="#8C2F16"/>` : p.cansa < .3 ? '<path d="M3 3.600q2 1.400 3.600-.2" stroke="#0E2340" stroke-width="1.300"/>' : `<ellipse cx="5" cy="3.800" rx="1.500" ry="${f(.7 + p.cansa * 1.5 + Math.sin(fase * 1.5) * .4)}" fill="#8C2F16"/>`;
    const gotas = [0, 1, 2].map(i => { const t = (fase * .16 + i / 3) % 1; return `<path d="M0-2.600c1.600 2 1.900 2.800 1.900 3.600a1.900 1.900 0 0 1-3.800 0c0-.8.300-1.600 1.900-3.600z" fill="#3F8FD0" opacity="${f(Math.max(0, p.cansa - .3) * 1.4 * (1 - t) * (1 - dor))}" transform="translate(${f(kx - 6 - t * 9 - i * 2)} ${f(ky - 8 - Math.sin(t * 3.1) * 5 + t * 6)})"/>`; }).join('');
    const zetas = dor ? [0, 1, 2].map(i => { const t = (reloj * .2 + i / 3) % 1; return `<path d="M-3-3h6l-6 6h6" stroke="#0E2340" stroke-width="2" opacity="${f(Math.sin(t * Math.PI) * dor)}" transform="translate(${f(kx + 9 + t * 11 + Math.sin(t * 7) * 2)} ${f(ky - 9 - t * 25)}) scale(${f(.6 + t * .6)})"/>`; }).join('') : '';
    g.innerHTML = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${pierna(Math.PI, '#34507A')}${brazo(1.5, -4, '#5E9BCB')}
      <path d="M${f(cx)} ${f(cy)}L${f(hx)} ${f(hy + 2)}" stroke="#9CCBEF" stroke-width="${f(13 + aire * 1.3)}"/>${pierna(0, '#0E2340')}
      <g transform="translate(${f(px)} ${f(py)}) rotate(${f(p.giro + Math.sin(fase) * p.cansa * 2 * (1 - dor))})" fill="#fff" stroke="#0E2340" stroke-width="1.3">${hojas}</g>${brazo(0, 1, '#7DB4DE')}
      <g transform="translate(${f(kx)} ${f(ky)}) rotate(${f(p.cabeza * .72 + dor * 14 + aire * 1.5)})"><circle r="8" fill="${p.cansa > .7 && dor < .5 ? '#E88F6C' : '#E9A77C'}"/><path d="M-8.200.500a8.300 8.300 0 0 1 14.400-6.200c-3.600.300-7 1.200-8.800 4.600-.500 1-.9 2.500-2.600 2.600z" fill="#0E2340"/>${ojo}${boca}</g>${gotas}${zetas}</g>`;
  };

  // ---------- El robot: hombros, codos, muñecas, cintura, rodillas y tobillos. Camina ligero y al terminar baila
  // Manos: distancia al hombro. ai / ad: cuánto levanta cada pie. e: cómo llega a esa postura (1 sale con impulso, 2 cae)
  const P = (t, e, salto, cadera, lado, tronco, cabeza, ix, iy, dx, dy, ai, ad) => ({ t, e, salto, cadera, lado, tronco, cabeza, ix, iy, dx, dy, ai, ad });
  const BAILE = [
    P(0, 0, 0, 12, 0, 0, 0, -6, 9, 8, 1, 0, 0),
    P(.24, 0, 0, 7.5, 0, 5, 7, -9, 10, 10, 7, 0, 0), // toma impulso
    P(.52, 1, 13, 12.5, 0, -3, -8, -6, -12, 5, -12, 4, 4), // salta con los brazos arriba
    P(.8, 2, 0, 7.5, 0, 4, 6, -10, -7, 10, -7, 0, 0), // cae y amortigua con las rodillas
    P(1, 0, 0, 12, 0, 0, -3, -7, -10, 6, -11, 0, 0),
    P(1.2, 0, 0, 8.5, 0, -4, 5, -10, 2, 9, -6, 0, 0),
    P(1.44, 1, 8, 12.5, 0, 6, -9, -6, -12, 5, -12, 6, 1),
    P(1.68, 2, 0, 8, 0, -3, 5, -10, -4, 10, -5, 0, 0),
    P(2, 0, 0, 11, 3.5, 9, -11, -10, 5, 5, -12, 4, 0), // baila de lado a lado
    P(2.36, 0, 0, 11, -3.5, -9, 11, -5, -12, 10, 4, 0, 4),
    P(2.72, 0, 0, 11, 3.5, 9, -11, -10, 5, 5, -12, 4, 0),
    P(3.08, 0, 0, 11, -3.5, -9, 11, -5, -12, 10, 4, 0, 4),
    P(3.44, 0, 0, 12, 0, 0, -7, -9, 6, 3, -13, 0, 0), // muestra la hoja firmada
    P(3.64, 0, 0, 10, 0, 3, 3, -9, 7, 9, -4, 0, 0),
    P(3.84, 0, 0, 12, 0, -2, -7, -9, 6, 3, -13, 0, 0),
    P(4.5, 0, 0, 12, 0, 0, 0, -6, 9, 8, 1, 0, 0),
    P(5, 0, 0, 12, 0, 0, 0, -6, 9, 8, 1, 0, 0),
  ];
  const enBaile = c => {
    const k = Math.max(1, BAILE.findIndex(q => q.t >= c)), a = BAILE[k - 1], b = BAILE[k], t = Math.min(1, (c - a.t) / (b.t - a.t));
    return mezclar(a, b, b.e === 1 ? 1 - (1 - t) ** 2 : b.e === 2 ? t * t : t * t * (3 - 2 * t));
  };
  window.VUELTA_ROBOT = 5;
  // Codo o rodilla que pasa suavemente de doblar hacia un lado (0) a doblar hacia el otro (1)
  const doblar = (x1, y1, x2, y2, l, k) => { const a = articular(x1, y1, x2, y2, l, l, -1), b = articular(x1, y1, x2, y2, l, l, 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const entre01 = v => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
  window.dibujarRobot = (g, dia, gozo = 0, baile = 0, reloj = 0) => {
    const fase = dia * 3.5, anda = dia > 0 ? 1 : 0, alegre = entre01(gozo), O = '#0E2340';
    const marcha = P(0, 0, 0, 12.4 - Math.abs(Math.cos(fase)) * 1.3 * anda, 0, 6 * anda, -4 * anda + Math.sin(fase * 2) * 2 * anda, -4 - Math.cos(fase) * 6 * anda, 10, 8, 2 + Math.sin(fase * 2) * 1.2 * anda, 0, 0);
    const p = mezclar(marcha, enBaile(baile % 5), alegre), cx = 27 + p.lado, cy = SUELO - p.cadera - p.salto;
    const giro = (x, y, a) => [x * Math.cos(a * rad) - y * Math.sin(a * rad), x * Math.sin(a * rad) + y * Math.cos(a * rad)];
    const enTronco = (x, y) => { const q = giro(x, y, p.tronco); return [cx + q[0], cy + q[1]]; };
    const bola = (x, y, r, c) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}"/>`;
    const pierna = (lado, alza) => {
      const s = fase + (lado < 0 ? Math.PI : 0), pasoX = -Math.cos(s) * 6 * anda * (1 - alegre), pasoY = Math.max(0, Math.sin(s)) * 4 * anda * (1 - alegre);
      const [x0, y0] = enTronco(lado * 5, 0), x = 27 + lado * (3 + 3 * alegre) + pasoX + p.lado * .3 * (p.salto > 0 ? 1 : 0), y = SUELO - 3 - p.salto - alza - pasoY;
      const [rx, ry] = doblar(x0, y0, x, y, 6.6, lado < 0 ? alegre : 0), punta = (pasoY * 4 + alza * 3 + p.salto) * (lado < 0 && alegre > .5 ? -1 : 1);
      return `<path d="M${f(x0)} ${f(y0)}L${f(rx)} ${f(ry)}L${f(x)} ${f(y)}" stroke="${O}" stroke-width="4"/>${bola(rx, ry, 2.3, '#F0500F')}<rect x="-4" y="-1.500" width="9.500" height="4.500" rx="2.200" fill="${O}" transform="translate(${f(x)} ${f(y)}) rotate(${f(punta)})"/>`;
    };
    const brazo = (lado, mx, my) => {
      const [hx, hy] = enTronco(lado * 11, -12), q = giro(mx, my, p.tronco * .6), x = hx + q[0], y = hy + q[1];
      const [bx, by] = doblar(hx, hy, x, y, 7.4, lado < 0 ? entre01((my + 7) / 12) : 1 - entre01((my + 7) / 12));
      const a = Math.atan2(y - by, x - bx) / rad; // la muñeca sigue al antebrazo
      const pinza = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M0 0l2.500-2.600h2.200M0 0l2.500 2.600h2.200" stroke="${O}" stroke-width="2"/></g>`;
      const hoja = lado > 0 ? `<g transform="translate(${f(x + 2)} ${f(y - 8)}) rotate(${f(p.tronco + p.cabeza * .8 + 6)})"><rect x="-6" y="-8" width="12.500" height="15" rx="2" fill="#fff" stroke="${O}" stroke-width="1.900"/><path d="M-3.500-4h7" stroke="#9CCBEF" stroke-width="1.700"/><path d="M-3 1l2.300 2.300 4.300-4.800" stroke="#0B7A5B" stroke-width="2.600" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${f(1 - alegre)}" opacity="${alegre > .05 ? 1 : 0}"/></g>` : '';
      return `<path d="M${f(hx)} ${f(hy)}L${f(bx)} ${f(by)}L${f(x)} ${f(y)}" stroke="${O}" stroke-width="3.800"/>${bola(hx, hy, 3, '#F0500F')}${bola(bx, by, 2.200, '#F0500F')}${hoja}${pinza}`;
    };
    const [nx, ny] = enTronco(0, -16), parpadea = reloj % 3.4 > 3.25 && alegre < .5;
    const antena = -p.cabeza * 1.1 - p.tronco * .6 + Math.sin(reloj * 13) * 5 * alegre - 7 * anda * (1 - alegre), [ax, ay] = giro(0, -8, antena);
    const ojos = alegre > .5 ? '<path d="M-8.500-9a2.700 2.700 0 0 1 5.400 0M3.100-9a2.700 2.700 0 0 1 5.400 0"/><path d="M-2.700-6.300q2.700 3 5.400 0z" fill="#0E2340" stroke-width="1.600"/>' : parpadea ? '<path d="M-7.500-9h3.500M4-9h3.500"/>' : '<path d="M-5.200-11.500v4M6.200-11.500v4"/>';
    g.innerHTML = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${pierna(-1, p.ai)}${pierna(1, p.ad)}${brazo(-1, p.ix, p.iy)}
      <g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(p.tronco)})"><rect x="-7" y="-4" width="14" height="6" rx="3" fill="${O}"/><rect x="-11" y="-16" width="22" height="14" rx="4.500" fill="#fff" stroke="${O}" stroke-width="1.600"/><path d="M-6-11h7M-6-7h4" stroke="#9CCBEF" stroke-width="2.400"/><circle cx="6" cy="-7.500" r="1.900" fill="${alegre > .5 ? '#0B7A5B' : '#FFC65C'}"/></g>
      <g transform="translate(${f(nx)} ${f(ny)}) rotate(${f(p.tronco * .5 + p.cabeza)})"><path d="M0 1v-4" stroke="${O}" stroke-width="4.500"/><path d="M0-19Q0-23 ${f(ax)} ${f(ay - 18)}" stroke="${O}" stroke-width="2.200"/><circle cx="${f(ax)}" cy="${f(ay - 18.500)}" r="${f(3 + Math.sin(reloj * 13) * .7 * alegre)}" fill="#F0500F"/>
        <rect x="-15.500" y="-14" width="4" height="8" rx="2" fill="#F0500F"/><rect x="11.500" y="-14" width="4" height="8" rx="2" fill="#F0500F"/><rect x="-13.500" y="-19" width="27" height="17.500" rx="6" fill="${O}"/><rect x="-10.500" y="-16" width="21" height="11.500" rx="3.600" fill="#9CCBEF"/><g stroke="${O}" stroke-width="2.300">${ojos}</g></g>${brazo(1, p.dx, p.dy)}</g>`;
  };
})();

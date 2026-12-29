// La pantalla de «Experiencia en desarrollo»: una escena por cada logro.
// Cada escena se dibuja completa a partir del segundo t en el que va; al terminar sigue con un movimiento suave.
window.dibujarTaller = (() => {
  const O = '#0E2340', PANEL = '#17375F', LINEA = '#3F6FA3', CIELO = '#9CCBEF', AMBAR = '#FFC65C', NARANJA = '#FF8A57', VERDE = '#7FD8B0', ROSA = '#FFB3C7', BLANCO = '#FFFFFF', TEXTO = '#D5E3F1';
  const f = n => (+n).toFixed(1), tope = v => Math.min(1, Math.max(0, v));
  const va = (t, desde, dura = .5) => { const k = tope((t - desde) / dura); return k * k * (3 - 2 * k); }; // de 0 a 1, suave
  const salta = (t, desde, dura = .45) => { const k = tope((t - desde) / dura) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; }; // se pasa un poco y vuelve
  const caja = (x, y, w, h, c, r = 5, mas = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, w))}" height="${f(Math.max(0, h))}" rx="${r}" fill="${c}" ${mas}/>`;
  const texto = (x, y, s, c = TEXTO, tam = 12, mas = '') => `<text x="${f(x)}" y="${f(y)}" fill="${c}" font-size="${tam}" ${mas}>${s}</text>`;
  const trazo = (d, c, g = 2.5, mas = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round" ${mas}/>`;
  const punto = (x, y, r, c, o = 1) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(0, r))}" fill="${c}" opacity="${f(o)}"/>`;
  const en = (x, y, k, dentro, giro = 0) => k <= .01 ? '' : `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(giro)}) scale(${k.toFixed(3)})">${dentro}</g>`;
  const visto = (x, y, k, r = 8) => en(x, y, k, `<circle r="${r}" fill="${VERDE}"/>${trazo(`M${-r * .45} 0l${r * .32} ${r * .36} ${r * .58}-${r * .66}`, O, r * .28)}`);
  const centro = 'text-anchor="middle"', fuerte = 'font-weight="600"';
  const viaja = (x1, y1, x2, y2, t, c, cada = 1.4, cuantos = 2) => Array.from({ length: cuantos }, (_, i) => { const k = ((t / cada + i / cuantos) % 1 + 1) % 1; return punto(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, 3.2, c, Math.sin(k * Math.PI)); }).join('');

  const ESCENAS = [
    // Aplicaciones: se llena un formulario, el flujo se dispara y le llega a la gente
    t => {
      const toque = va(t, 1.55, .12) - va(t, 1.75, .2), listo = va(t, 1.75, .3);
      let s = caja(18, 6, 66, 108, BLANCO, 10) + caja(22, 13, 58, 94, '#E4F0FA', 6) + caja(28, 19, 30, 6, O, 3);
      [0, 1, 2].forEach(i => { s += caja(28, 32 + i * 16, 46, 11, BLANCO, 3) + caja(31, 36 + i * 16, 40 * va(t, .25 + i * .4, .35) * [1, .7, .85][i], 3.5, '#3F78B8', 1.7); });
      s += en(51, 91, 1 - toque * .14, caja(-23, -8, 46, 16, listo > .5 ? '#0B7A5B' : '#F0500F', 4) + (listo > .5 ? trazo('M-5 0l3.500 3.500 7-7.500', BLANCO, 2.6) : caja(-11, -1.7, 22, 3.4, BLANCO, 1.7)));
      s += trazo('M88 60H128', LINEA, 2.5) + (listo ? viaja(88, 60, 128, 60, t, AMBAR) : '');
      s += en(148, 60, .9 + .1 * salta(t, 1.9), caja(-20, -20, 40, 40, listo > .5 ? AMBAR : PANEL, 9) + trazo('M3-11L-6 2h11L-3 12', O, 3.4));
      ['firma', 'aviso', 'tablero'].forEach((n, i) => {
        const y = 26 + i * 34, k = va(t, 2.1 + i * .22, .4);
        s += trazo(`M170 60C190 60 184 ${y} 204 ${y}`, LINEA, 2.5, `pathLength="1" stroke-dasharray="${k.toFixed(2)} 2"`) + en(244, y, salta(t, 2.4 + i * .22), caja(-40, -12, 80, 24, PANEL, 6) + texto(-30, 4, n)) + visto(276, y, salta(t, 2.75 + i * .22), 7);
      });
      for (let i = 0; i < 40; i++) { // cada figura vale por muchas personas
        const x = 318 + i % 10 * 20, y = 24 + Math.floor(i / 10) * 25, k = va(t, 2.9 + (i % 10) * .09 + Math.floor(i / 10) * .05, .25), ola = Math.sin(t * 1.8 - i % 10 * .5) * k * 1.4;
        s += en(x, y - ola, 1, punto(0, -5, 4, k > .5 ? CIELO : '#24476F') + `<path d="M-6.500 8a6.500 6.500 0 0 1 13 0z" fill="${k > .5 ? CIELO : '#24476F'}"/>`);
      }
      return s;
    },
    // Procesos más cortos: las cuatro semanas del mes se comprimen hasta quedar en dos
    t => {
      let s = '', x = 18;
      const fin = va(t, 2.8, .4);
      ['datos', 'revisión', 'firma', 'reporte'].forEach((n, i) => {
        const cae = i > 1 ? va(t, 1 + (3 - i) * .75, .6) : 0, w = 85 * (1 - cae), entra = salta(t, i * .1, .4), c = i < 2 ? (fin > .5 ? AMBAR : CIELO) : '#3F6FA3';
        s += en(x + w / 2, 50, entra, caja(-w / 2, -24, w, 48, c, 5) + (w > 60 ? texto(0, -3, i + 1, i < 2 ? O : BLANCO, 19, `${centro} ${fuerte}`) + texto(0, 14, n, i < 2 ? O : TEXTO, 11.5, centro) : ''));
        x += w + 4 * (1 - cae);
      });
      const quedan = 4 - (t > 1.35) - (t > 2.1), late = 1 + Math.sin(t * 2.6) * .02 * fin;
      s += caja(18, 88, 354, 7, '#24476F', 3.5) + caja(18, 88, Math.max(174, x - 21.5), 7, AMBAR, 3.5);
      s += en(446, 58, late, texto(0, 2, quedan, quedan === 2 ? AMBAR : BLANCO, 54, `${centro} font-family="Archivo" font-weight="800"`) + texto(0, 24, 'semanas', TEXTO, 14, centro));
      if (fin) { // lo que se recuperó
        s += `<g opacity="${f(fin)}">${trazo('M208 50H366', LINEA, 2, 'stroke-dasharray="5 6"')}${texto(287, 40, 'tiempo recuperado', VERDE, 13, centro)}</g>` + punto(208 + (t * 50 % 158), 50, 3.4, VERDE, fin);
      }
      return s;
    },
    // Reportes en Python: tres archivos entran, el script valida y sale una sola tabla
    t => {
      let s = '';
      [['csv', VERDE], ['xlsx', AMBAR], ['json', ROSA]].forEach(([n, c], i) => {
        const y = 24 + i * 34, k = va(t, .5 + i * .3, .7), vuelve = va(t, 1.4 + i * .3, .4), x = 48 + (1 - vuelve) * k * 96;
        const hoja = `${caja(-26, -12, 52, 25, c, 4)}${texto(0, 5, n, O, 12.5, `${centro} ${fuerte}`)}`;
        s += trazo(`M78 ${y}C100 ${y} 104 60 126 60`, LINEA, 2) + `<g opacity="${f(vuelve ? vuelve : 1 - k * .9)}">${en(vuelve ? 48 : x, vuelve ? y : y + (60 - y) * k, vuelve ? 1 : 1 - k * .5, hoja)}</g>`;
      });
      s += caja(130, 10, 172, 100, '#081527', 8) + punto(142, 20, 2.6, NARANJA) + punto(150, 20, 2.6, AMBAR) + punto(158, 20, 2.6, VERDE);
      [['datos = leer(fuentes)', CIELO], ['datos.validar()', VERDE], ['unir(datos)', AMBAR], ['reporte.guardar()', BLANCO]].forEach(([l, c], i) => { s += texto(142, 42 + i * 18, l.slice(0, Math.floor(l.length * tope((t - .3 - i * .55) / .5))), c, 11.6); });
      const linea = Math.floor(t * 1.4) % 4; // después recorre las líneas, como si volviera a correr
      if (t > 3.6) s += caja(133, 30 + linea * 18, 166, 17, CIELO, 3, 'opacity=".12"');
      s += trazo('M306 60H336', LINEA, 2.5) + (t > 2 ? viaja(306, 60, 336, 60, t, VERDE) : '');
      s += caja(342, 10, 162, 100, BLANCO, 7) + `<path d="M342 27v-10a7 7 0 0 1 7-7h148a7 7 0 0 1 7 7v10z" fill="${VERDE}"/>` + [0, 1, 2].map(i => caja(352 + i * 48, 16, 30, 5, O, 2.5)).join('');
      for (let i = 0; i < 4; i++) {
        const k = va(t, 2.1 + i * .28, .35), mala = i === 2 && t < 3.7, y = 33 + i * 19;
        s += `<g opacity="${f(k)}" transform="translate(${f((1 - k) * -18)} 0)">${mala ? caja(345, y - 4, 156, 16, '#FFD9C7', 3) : ''}${caja(352, y, 34, 6, mala ? '#F0500F' : '#3F78B8', 3)}${caja(400, y, 24 + i * 5, 6, '#9CB6D1', 3)}${caja(448, y, 26, 6, '#9CB6D1', 3)}</g>` + (mala ? '' : visto(490, y + 3, salta(t, i === 2 ? 3.7 : 2.5 + i * .28), 5.5));
      }
      return s;
    },
    // Datos e integraciones: la base, la API y el tablero conversan
    t => {
      const n = va(t, .2, .5), barras = [38, 58, 46, 72, 64];
      let s = trazo('M112 60H186', LINEA, 3) + trazo('M270 60H336', LINEA, 3) + viaja(112, 50, 186, 50, t, VERDE, 1.6, 3) + viaja(186, 70, 112, 70, t, AMBAR, 2.1, 2) + viaja(270, 60, 336, 60, t, CIELO, 1.5, 3);
      s += en(66, 60, salta(t, 0), [2, 1, 0].map(i => { const y = -26 + i * 23, late = Math.sin(t * 2.4 - i) > .4; return `<path d="M-38 ${y}v20c0 6 17 10 38 10s38-4 38-10v-20z" fill="${['#2F8F74', '#3FA584', '#58BD9A'][i]}"/><ellipse cy="${y}" rx="38" ry="9" fill="${VERDE}"/>` + punto(24, y + 16, 2.8, late ? AMBAR : '#1C5C4A'); }).join('') + texto(0, 47.500, 'SQL', O, 12, `${centro} ${fuerte}`));
      s += en(228, 60, salta(t, .25), `<path d="M0-40l36 20v40L0 40l-36-20v-40z" fill="${PANEL}" stroke="${CIELO}" stroke-width="2.500"/>` + `<g transform="rotate(${f(t * 26)})">${trazo('M0-31a31 31 0 0 1 27 16M0 31a31 31 0 0 1-27-16', AMBAR, 2.6)}</g>` + texto(0, 5, '{API}', BLANCO, 15, `${centro} ${fuerte}`));
      s += en(422, 60, salta(t, .5), caja(-82, -52, 164, 104, BLANCO, 8) + caja(-72, -43, 52, 6, O, 3) + trazo('M-72 42H72', '#9CB6D1', 2) + barras.map((b, i) => { const h = b * va(t, .8 + i * .16, .6) * (1 + Math.sin(t * 1.5 + i * 1.7) * .09 * n); return caja(-66 + i * 28, 41 - h, 19, h, i === 3 ? '#F0500F' : '#3F78B8', 3); }).join(''));
      return s;
    },
    // Sitios web: la página se arma por bloques y el complemento encaja
    t => {
      const encaja = va(t, 2, .55), nuevo = salta(t, 2.55), X = 60;
      const bloque = (x, y, w, h, c, desde, dentro = '') => { const k = salta(t, desde); return en(x + w / 2, y + h / 2 - (1 - Math.min(1, k)) * 20, k, caja(-w / 2, -h / 2, w, h, c, 4) + dentro); };
      let s = caja(X, 4, 270, 112, BLANCO, 8) + `<path d="M${X} 20v-8a8 8 0 0 1 8-8h254a8 8 0 0 1 8 8v8z" fill="#C9DDF0"/>` + punto(X + 11, 12, 2.6, '#F0500F') + punto(X + 20, 12, 2.6, AMBAR) + punto(X + 29, 12, 2.6, '#3FA584') + caja(X + 44, 8.5, 150, 7, BLANCO, 3.5);
      s += bloque(X + 8, 26, 254, 34, '#3F78B8', .25, caja(-118, -9, 74, 6, BLANCO, 3) + caja(-118, 2, 50, 5, CIELO, 2.5) + en(86, 0, 1, `<circle r="11" fill="${AMBAR}"/><path d="M-3-5l8 5-8 5z" fill="${O}"/>`));
      s += bloque(X + 8, 65, 80, 44, '#E4F0FA', .7, caja(-32, -15, 64, 14, ROSA, 3) + caja(-32, 5, 50, 4, '#9CB6D1', 2) + caja(-32, 13, 36, 4, '#9CB6D1', 2)) + bloque(X + 95, 65, 80, 44, '#E4F0FA', .95, caja(-32, -15, 64, 14, VERDE, 3) + caja(-32, 5, 44, 4, '#9CB6D1', 2) + caja(-32, 13, 52, 4, '#9CB6D1', 2));
      s += caja(X + 182, 65, 80, 44, 'none', 4, `stroke="#9CB6D1" stroke-width="1.800" stroke-dasharray="5 4" opacity="${f(1 - encaja)}"`);
      const pieza = `<path d="M-26-20h17c-5-10 14-10 9 0h26v40h-52v-14c-9 5-9-12 0-8z" fill="${AMBAR}"/>${texto(0, 6, 'plugin', O, 11, `${centro} ${fuerte}`)}`;
      const px = 420 + (X + 222 - 420) * encaja, py = 58 + 29 * encaja - Math.sin(encaja * Math.PI) * 26 + (encaja ? 0 : Math.sin(t * 2.4) * 3);
      s += nuevo > .1 ? en(X + 222, 87, 1, caja(-40, -22, 80, 44, AMBAR, 4) + en(0, -4, nuevo, [0, 1, 2, 3, 4].map(i => `<path transform="translate(${-24 + i * 12} 0) scale(${f(1 + .2 * Math.max(0, Math.sin(t * 3 - i * .7)))})" d="M0-5l1.500 3.300 3.600.4-2.700 2.400.8 3.600L0 2.900l-3.200 1.800.8-3.600-2.700-2.400 3.600-.4z" fill="${O}"/>`).join('')) + caja(-22, 9, 44, 4, O, 2)) : en(px, py, 1.15 - encaja * .15, pieza, (1 - encaja) * 12);
      ['tema', 'plugin', 'funciones'].forEach((n, i) => { const k = va(t, [.5, 2.5, 3][i], .4); s += `<g opacity="${f(.35 + k * .65)}">${texto(384, 40 + i * 24, `.${n}()`, k > .5 ? VERDE : TEXTO, 13)}</g>`.replace('<g', nuevo > .1 ? '<g' : '<g visibility="hidden"') + (nuevo > .1 ? visto(486, 36 + i * 24, k, 6.5) : ''); });
      const cx = X + 150 + Math.sin(t * .8) * 70, cy = 70 + Math.sin(t * 1.3) * 22;
      return s + `<path transform="translate(${f(cx)} ${f(cy)})" d="M0 0v15l4-3.500 3 6 3-1.500-3-6h5.500z" fill="${O}" stroke="#fff" stroke-width="1.300"/>`;
    },
    // Tableros y escritorio: ramas en Git, pruebas en verde e instalador
    t => {
      const avance = va(t, 2.1, 1.5), hecho = salta(t, 3.65);
      let s = trazo('M26 14V106', CIELO, 3) + trazo('M26 34C26 48 54 40 54 56V68C54 84 26 76 26 90', ROSA, 3, `pathLength="1" stroke-dasharray="${va(t, .2, 1).toFixed(2)} 2"`);
      [[26, 16, CIELO, 0], [26, 34, CIELO, .15], [54, 60, ROSA, .6], [26, 90, VERDE, 1.1], [26, 106, CIELO, 1.3]].forEach(([x, y, c, d]) => { s += en(x, y, salta(t, d), `<circle r="6" fill="${O}" stroke="${c}" stroke-width="3"/>`); });
      s += en(26, 16 + (t * 26 % 90), t > 1.6 ? 1 : 0, punto(0, 0, 3, BLANCO));
      s += caja(84, 8, 168, 104, '#081527', 8);
      ['inicio de sesión', 'permisos', 'tablero', 'sin conexión'].forEach((n, i) => { const k = va(t, .6 + i * .32, .25); s += `<g opacity="${f(.25 + k * .75)}">${texto(112, 33 + i * 22, n, BLANCO, 12.5)}</g>` + (k > .9 ? visto(98, 29 + i * 22, salta(t, .8 + i * .32), 6.5) : punto(98, 29 + i * 22, 2 + Math.sin(t * 9) * .8, AMBAR)); });
      s += trazo('M256 60H280', LINEA, 2.5) + (t > 1.9 ? viaja(256, 60, 280, 60, t, VERDE) : '');
      s += caja(286, 8, 218, 104, BLANCO, 8) + `<path d="M286 26v-10a8 8 0 0 1 8-8h202a8 8 0 0 1 8 8v10z" fill="#3F78B8"/>` + texto(296, 21, 'instalador', BLANCO, 11);
      s += en(322, 68, 1 + Math.sin(t * 2.2) * .025, caja(-22, -22, 44, 44, '#E4F0FA', 9) + (hecho > .1 ? visto(0, 0, hecho, 15) : trazo(`M0-12v${f(12 + Math.sin(t * 5) * 2)}M-7 0l7 7 7-7M-13 13h26`, '#3F78B8', 3.4)));
      s += texto(356, 60, hecho > .1 ? 'Listo para usar' : 'Instalando...', O, 13, fuerte) + caja(356, 70, 134, 11, '#D5E3F1', 5.5) + caja(356, 70, 134 * avance, 11, hecho > .1 ? '#3FA584' : '#F0500F', 5.5);
      if (hecho > .1) s += caja(356 + (t * 70 % 118), 70, 16, 11, BLANCO, 5.5, 'opacity=".45"');
      return s;
    },
    // IA en revisiones: un barrido lee el documento y marca lo que no cuadra
    t => {
      const ciclo = t < 3 ? tope((t - .3) / 2.2) : .5 - Math.cos((t - 3) * .9) * .5, y = 14 + ciclo * 92, leido = t < 3 ? y : 200;
      let s = caja(26, 6, 172, 108, BLANCO, 7);
      [140, 118, 132, 96, 138, 110, 124].forEach((w, i) => {
        const ly = 18 + i * 14, mal = i === 2 || i === 5, k = mal ? va(leido > ly ? 1 : 0, 0, 1) : 0;
        s += (k ? caja(33, ly - 5, w + 14, 13, '#FFD9C7', 3) : '') + caja(40, ly - 1.5, w, 5, k ? '#F0500F' : leido > ly ? '#3F78B8' : '#C3D3E3', 2.5);
      });
      s += `<path d="M20 ${f(y)}H204" stroke="${AMBAR}" stroke-width="3"/><path d="M26 ${f(y)}h172v-22h-172z" fill="${AMBAR}" opacity=".16"/>`;
      const estrella = k => `<path d="M0-${k}Q${k * .14}-${k * .14} ${k} 0Q${k * .14} ${k * .14} 0 ${k}Q-${k * .14} ${k * .14}-${k} 0Q-${k * .14}-${k * .14} 0-${k}z" fill="${AMBAR}"/>`;
      s += trazo('M208 60H226', LINEA, 2.5) + en(262, 58, 1 + Math.sin(t * 2.6) * .07, estrella(25), Math.sin(t * .9) * 12) + en(284, 32, .7 + Math.sin(t * 3.4 + 1) * .3, estrella(9)) + en(240, 86, .7 + Math.sin(t * 3 + 3) * .3, estrella(8)) + trazo('M298 60H314', LINEA, 2.5);
      [['fechas', 1.1, 1], ['firmas', 1.5, 0], ['cantidades', 1.9, 1], ['anexos', 2.4, 0]].forEach(([n, d, bien], i) => {
        const ly = 21 + i * 26, k = salta(t, d), arreglo = va(t, 3.4 + i * .25, .3), ok = bien || arreglo > .5;
        s += en(410, ly, k, caja(-90, -11, 180, 22, PANEL, 6) + texto(-64, 4.5, n, BLANCO, 12.5) + (ok ? visto(-77, 0, 1, 6.5) : `<circle cx="-77" r="6.500" fill="${NARANJA}"/>` + trazo('M-77-3v3', O, 2) + punto(-77, 3.2, 1.1, O)) + texto(82, 4.5, ok ? (bien ? 'cumple' : 'corregido') : 'revisar', ok ? VERDE : NARANJA, 11.5, 'text-anchor="end"'));
      });
      return s;
    },
    // Liderazgo: el proyecto avanza por el tablero, desde el requerimiento hasta el soporte
    t => {
      const COLUMNAS = ['Requisitos', 'Desarrollo', 'Pruebas', 'Soporte'], TINTES = [ROSA, AMBAR, CIELO, VERDE, NARANJA];
      let s = COLUMNAS.map((n, i) => en(76 + i * 123, 60, .94 + .06 * salta(t, i * .1), caja(-56, -54, 112, 108, PANEL, 7) + texto(0, -39, n, TEXTO, 12, `${centro} ${fuerte}`))).join('');
      for (let i = 0; i < 5; i++) { // las tarjetas pasan de columna por turnos, sin parar
        const viaje = Math.max(0, t * .42 - .15 + i * .8) % 4, col = Math.floor(viaje), paso = viaje - col, k = va(paso, .62, .38);
        const x = 76 + (col + (col < 3 ? k : 0)) * 123, sale = col === 3 ? 1 - va(paso, .75, .25) : 1, entra = col === 0 ? va(paso, 0, .2) : 1, y = 44 + (i % 3) * 25;
        const fila = y - Math.sin(k * Math.PI) * (col < 3 ? 9 : 0);
        s += `<g opacity="${f(sale * entra)}">${en(x, fila, 1, caja(-46, -10, 92, 20, BLANCO, 4) + caja(-46, -10, 6, 20, TINTES[i], 2) + caja(-33, -3, 38 + i * 4, 5, '#9CB6D1', 2.5) + (col === 3 ? visto(34, 0, 1, 6) : `<circle cx="34" r="6" fill="${TINTES[i]}"/><circle cx="34" cy="-1.500" r="2" fill="${O}"/><path d="M30.500 4a3.500 3.500 0 0 1 7 0z" fill="${O}"/>`), col < 3 ? Math.sin(k * Math.PI) * 5 : 0)}</g>`;
      }
      return s;
    },
  ];
  return (svg, cual, t) => { svg.innerHTML = ESCENAS[cual](t); };
})();

// Escena en 2D: la usan los celulares y los equipos sin gráficos 3D.
window.ciudad2D = ({ portada, intro, editor, conMovimiento }) => {
  const svg = document.getElementById('ciudad');
  let m; // medidas del dibujo actual
  const techos = []; // de aquí salen los mensajes de código
  const mensajes = conMovimiento && crearMensajes({ portada, intro, editor }, { lugares: () => techos, torre: () => ({ izq: m.torreX - 44, der: m.torreX + 44, arriba: 0, abajo: m.H }) });

  function dibujar() {
    const caja = portada.getBoundingClientRect(), W = caja.width;
    const rel = el => { const r = el.getBoundingClientRect(); return { izq: r.left - caja.left, der: r.right - caja.left, arriba: r.top - caja.top, abajo: r.bottom - caja.top }; };
    const ed = rel(editor), tx = rel(intro.querySelector('.acciones')), ancha = W > 1100;
    // En el celular la ciudad va entre los botones y el editor, para que se vea al abrir
    const H = ancha ? caja.height : ed.arriba + 16;
    const torreX = Math.round(ancha ? (rel(intro).der + ed.izq) / 2 : W / 2);
    const cima = ancha ? Math.max(64, H * .13) : tx.abajo + 62;
    let semilla = 11;
    const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
    // Altura libre en cada punto, para no tapar el texto ni el editor
    const libre = x => {
      if (!ancha) return 190;
      const tope = x < tx.der + 150 && x < torreX - 60 ? tx.abajo : x > ed.izq - 10 && x < ed.der + 10 ? ed.abajo : H - 230;
      return Math.min(230, Math.max(56, H - tope - 26));
    };
    techos.length = 0;
    const capa = (color, min, max, luces) => {
      let s = '';
      for (let x = -30; x < W + 30;) {
        const x0 = x, w = 46 + Math.round(azar() * 5) * 14, techo = Math.min(libre(x), libre(x + w / 2), libre(x + w));
        const h = Math.round(techo * (min + azar() * (max - min))), y = H - h, tipo = Math.floor(azar() * 5), c = color[Math.floor(azar() * color.length)];
        // Remates: plano, escalonado, inclinado, tanque o antena
        const cuerpo = tipo === 2 ? `<path d="M${x} ${H}V${y + 12}L${x + w} ${y}V${H}z"/>` : tipo === 1 ? `<path d="M${x} ${H}V${y + 14}H${x + 9}V${y}H${x + w - 9}V${y + 14}H${x + w}V${H}z"/>` : `<rect x="${x}" y="${y}" width="${w}" height="${h + 2}"/>`;
        const extra = tipo === 3 ? `<rect x="${x + 10}" y="${y - 12}" width="17" height="12" rx="2"/>` : tipo === 4 ? `<rect x="${x + w - 16}" y="${y - 20}" width="2.5" height="20"/>` : '';
        s += `<g fill="${c}">${cuerpo}${extra}</g>`;
        if (luces && h > 50) techos.push(() => ({ x: x0 + w / 2, y: y - 14 }));
        if (luces) for (let vy = y + 22; vy < H - 14; vy += 19) for (let vx = x + 11; vx < x + w - 12; vx += 14) {
          const tono = azar(), d = Math.hypot(vx - torreX, vy - cima) / Math.hypot(W, H);
          s += `<rect class="ventana${tono > .42 ? ' luz' : ''}" x="${vx}" y="${vy}" width="7" height="10" rx="1" style="--tono:${tono > .92 ? '#FFB3C7' : tono > .82 ? '#9CCBEF' : '#FFC65C'};--d:${(d * 1.9).toFixed(2)}s"/>`;
        }
        x += w + 3;
      }
      return s;
    };
    // Valla con el tablero, sobre un edificio
    const vx = ancha ? Math.min(ed.der - 150, W - 190) : W - 128, vb = H - Math.min(ancha ? libre(vx + 60) * .42 : 74, 92), va = Math.min(78, Math.max(52, ancha ? libre(vx + 60) * .5 : 78));
    const barras = [.42, .66, .54, .82, 1].map((a, i) => `<rect class="barra" x="${vx + 12 + i * 21}" y="${vb - 10 - (va - 20) * a}" width="14" height="${(va - 20) * a}" rx="1.5" fill="${i === 4 ? '#F0500F' : '#0E2340'}"/>`).join('');
    const valla = `<g><path d="M${vx + 26} ${vb}V${H}M${vx + 98} ${vb}V${H}" stroke="#0A1A31" stroke-width="5"/><rect x="${vx}" y="${vb - va}" width="124" height="${va}" rx="5" fill="#EDF5FB"/>${barras}</g>`;
    const entra = cima + (H - cima) * .62;
    const y0 = ancha ? ed.arriba + (ed.abajo - ed.arriba) * .5 : ed.arriba, x0 = ancha ? ed.izq : W * .84;
    const cable = ancha ? `M${x0} ${y0}C${x0 - 34} ${y0} ${torreX + 44} ${entra} ${torreX} ${entra}` : `M${x0} ${y0}C${x0} ${y0 - 90} ${torreX + 90} ${entra} ${torreX} ${entra}`;
    svg.setAttribute('viewBox', `0 0 ${W} ${caja.height}`);
    svg.innerHTML = `<g class="lejos">${capa(['#152F54', '#18365F'], .7, 1, false)}</g>
      <path class="cable-datos" d="${cable}"/><g class="torre-ciudad">${dibujarTorre(torreX, cima, H - 4, Math.min(132, (H - cima) * .24))}</g>
      <g class="cerca">${capa(['#22477A', '#1D3E6C', '#295288'], .38, .8, true)}${valla}</g>
      ${ancha ? '' : `<rect y="${H}" width="${W}" height="${caja.height - H}" fill="#0E2340"/>`}
      <g class="frentes">${`<circle cx="${torreX}" cy="${cima}" r="1"/>`.repeat(3)}</g>
      <path id="ruta-caso" d="${cable}L${torreX} ${cima}" fill="none"/>
      ${[5, 7, 9, 12].map(r => `<circle class="caso" r="${r}"/>`).join('')}`;
    m = { W, H, torreX, radio: Math.hypot(W, H) };
  }

  const q = s => svg.querySelector(s), qq = s => svg.querySelectorAll(s);
  // Cada efecto se puede recorrer hacia adelante y hacia atrás
  const efectos = {
    enviar: () => {
      const casos = [...qq('.caso')].reverse();
      return gsap.timeline()
        .fromTo(casos, { opacity: 0 }, { opacity: i => 1 - i * .24, duration: .15 }, 0)
        .to(casos, { motionPath: { path: q('#ruta-caso'), align: q('#ruta-caso'), alignOrigin: [.5, .5] }, duration: 1.8, stagger: .05, ease: 'power2.inOut' }, 0)
        .to(casos, { opacity: 0, duration: .22, stagger: .03 }, 1.75);
    },
    conectar: () => gsap.timeline()
      .fromTo(qq('.frentes circle'), { attr: { r: 6 }, opacity: .75 }, { attr: { r: m.radio * .8 }, opacity: 0, duration: 1.8, stagger: .22, ease: 'power2.out' }, 0)
      .fromTo(planeta, { k: 0 }, { k: 1, duration: 1.9, ease: 'sine.inOut' }, .3),
    actualizar: () => gsap.timeline().fromTo(qq('.barra'), { scaleY: .08, transformOrigin: 'center bottom' }, { scaleY: 1, duration: .7, stagger: .08, ease: 'back.out(1.5)' }),
    notificar: () => gsap.timeline().to({}, { duration: .5 }), // a partir de aquí la ciudad empieza a enviar mensajes
  };

  // Profundidad: las capas siguen al mouse con distinta fuerza
  let mover = () => {};
  portada.addEventListener('pointermove', e => e.pointerType === 'mouse' && mover(e.clientX / innerWidth * 2 - 1));
  function armar() {
    dibujar();
    if (!conMovimiento) return;
    const capas = [['.lejos', 9], ['.cerca', -14]].map(([s, f]) => [gsap.quickTo(q(s), 'x', { duration: 1.1, ease: 'power3.out' }), f]);
    mover = x => capas.forEach(([ir, f]) => ir(x * f));
  }
  armar();
  const planeta = { k: 0 }, mundo = crearMundo({ portada, conMovimiento, centro: () => { const ancha = m.W > 1100; return { x: m.torreX, y: ancha ? m.H * .56 : m.H - 130, radio: ancha ? Math.min(m.W * .47, m.H * .92) : Math.min(m.W * .72, 300) }; } });

  return {
    efectos,
    llegada: 1.75, // segundo del envío en que el caso llega a la antena
    senal(sentido) {
      const torre = q('.torre-ciudad');
      torre.classList.remove('emitiendo');
      if (sentido > 0) { torre.getBoundingClientRect(); torre.classList.add('emitiendo'); }
    },
    pintar: () => mundo.poner(planeta.k),
    alPaso(paso) {
      svg.classList.toggle('encendida', paso('conectar'));
      if (mensajes) mensajes.activar(paso('notificar'));
    },
    final() { svg.classList.add('encendida'); mundo.poner(1); },
    redibujar() { mensajes && mensajes.vaciar(); armar(); mundo.medir(); return true; },
  };
};

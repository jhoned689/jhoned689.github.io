// De vez en cuando pasa algo por el cielo de la portada: un avión, un globo, pájaros, un satélite o una estrella fugaz.
// Son dibujos sueltos que solo se trasladan: casi no consumen, y se detienen cuando la portada no está a la vista.
window.animarCielo = portada => {
  const capa = document.createElement('div');
  capa.className = 'cielo';
  capa.setAttribute('aria-hidden', 'true');
  portada.prepend(capa);
  const alAzar = lista => lista[Math.floor(Math.random() * lista.length)], entre = (a, b) => a + Math.random() * (b - a);
  const LETREROS = ['deploy: listo', 'git push origin main', '0 errores', 'versión nueva', 'hola, mundo'];
  const DIBUJOS = {
    avion: () => `<svg width="250" height="40" viewBox="0 0 250 40"><g><rect x="2" y="8" width="150" height="24" rx="4" fill="#FFC65C"/><text x="77" y="25" text-anchor="middle" font-family="Spline Sans Mono, monospace" font-size="12.500" font-weight="500" fill="#0E2340">${alAzar(LETREROS)}</text><path d="M152 20h34" stroke="#9CCBEF" stroke-width="1.500" stroke-dasharray="4 3"/></g>
      <path d="M186 21c0-4 5-5 12-5h26c9 0 16 3 18 6-2 3-9 4-18 4h-28c-6 0-10-2-10-5z" fill="#fff"/><path d="M188 18l-6-11h7l8 9z" fill="#F0500F"/><path d="M206 21l-9 13h8l13-13z" fill="#DCE9F5"/><path d="M226 17c4 0 8 1 10 3h-10z" fill="#2B5C96"/></svg>`,
    globo: () => `<svg width="62" height="92" viewBox="0 0 62 92"><path d="M31 2c17 0 29 12 29 28 0 15-13 27-21 38H23C15 57 2 45 2 30 2 14 14 2 31 2z" fill="#F0500F"/><path d="M31 2c8 0 13 12 13 28 0 15-5 27-8 38H26c-3-11-8-23-8-38C18 14 23 2 31 2z" fill="#FFC65C"/><path d="M31 2c3 0 5 12 5 28 0 15-2 27-3 38h-4c-1-11-3-23-3-38 0-16 2-28 5-28z" fill="#fff"/><path d="M24 68l2 10M38 68l-2 10" stroke="#DCE9F5" stroke-width="1.500"/><rect x="24" y="78" width="14" height="11" rx="2.500" fill="#B5733C"/></svg>`,
    pulpo: () => `<svg width="74" height="124" viewBox="0 0 74 124"><path d="M37 78L18 42M37 78V34M37 78l19-36" stroke="#DCE9F5" stroke-width="1.200" fill="none"/><ellipse cx="17" cy="26" rx="12" ry="15" fill="#F0500F"/><ellipse cx="57" cy="26" rx="12" ry="15" fill="#7FD8B0"/><ellipse cx="37" cy="17" rx="13" ry="16" fill="#FFC65C"/>
      <path d="M23 100q-9 3-12 12M29 104q-4 6-3 15M37 105v15M45 104q4 6 3 15M51 100q9 3 12 12" stroke="#B08CF0" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M19 92c0-11 8-18 18-18s18 7 18 18c0 9-8 14-18 14s-18-5-18-14z" fill="#B08CF0"/><circle cx="30" cy="91" r="4.500" fill="#fff"/><circle cx="44" cy="91" r="4.500" fill="#fff"/><circle cx="30.500" cy="92" r="2.200" fill="#0E2340"/><circle cx="43.500" cy="92" r="2.200" fill="#0E2340"/><path d="M34 98q3 3 6 0" stroke="#0E2340" stroke-width="1.500" fill="none" stroke-linecap="round"/></svg>`,
    pajaros: () => `<svg width="120" height="60" viewBox="0 0 120 60">${[[96, 26], [74, 14], [70, 40], [48, 6], [42, 50], [22, 20]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path class="ala" style="animation-delay:${-i * .13}s" d="M-9-3Q-4-6 0 1Q4-6 9-3" fill="none" stroke="#DCE9F5" stroke-width="2.200" stroke-linecap="round"/></g>`).join('')}</svg>`,
    satelite: () => `<svg width="54" height="26" viewBox="0 0 54 26"><rect x="1" y="7" width="17" height="12" fill="#3F78B8" stroke="#9CCBEF"/><rect x="36" y="7" width="17" height="12" fill="#3F78B8" stroke="#9CCBEF"/><path d="M18 13h18" stroke="#DCE9F5" stroke-width="2"/><rect x="21" y="6" width="12" height="14" rx="2" fill="#fff"/><circle cx="27" cy="13" r="2.500" fill="#F0500F"/></svg>`,
    estrella: () => '<svg width="130" height="6" viewBox="0 0 130 6"><defs><linearGradient id="cola"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect y="2" width="128" height="2" rx="1" fill="url(#cola)"/><circle cx="127" cy="3" r="3" fill="#fff"/></svg>',
  };
  let reloj, aLaVista = true;
  const enElCielo = new Set();
  function pasar() {
    const cual = enOrden(Object.keys(DIBUJOS)), el = document.createElement('div'), W = capa.clientWidth;
    // En el celular la ciudad termina donde empieza el editor: el cielo es solo esa parte
    const H = W > 1100 ? capa.clientHeight : portada.querySelector('.editor').getBoundingClientRect().top - portada.getBoundingClientRect().top;
    const techo = W > 1100 ? 0 : H - 400, alto = W > 1100 ? H * .62 : 230;
    el.innerHTML = DIBUJOS[cual]();
    capa.append(el);
    const ancho = el.offsetWidth, y = techo + entre(.04, .55) * alto, t = gsap.timeline({ onComplete: () => { el.remove(); enElCielo.delete(t); } });
    enElCielo.add(t);
    if (cual === 'avion') t.fromTo(el, { x: -ancho, y: y + 30, rotation: -2 }, { x: W + 20, y: y - 20, duration: W / 85, ease: 'none' });
    else if (cual === 'pajaros') t.fromTo(el, { x: -ancho, y }, { x: W + 20, duration: W / 75, ease: 'none' }, 0).to(el, { y: y - 34, duration: W / 300, repeat: 3, yoyo: true, ease: 'sine.inOut' }, 0);
    else if (cual === 'satelite') t.fromTo(el, { x: W + 20, y: y * .6 + techo * .4, rotation: -14 }, { x: -ancho - 20, y: y * .6 + techo * .4 + 90, rotation: 16, duration: W / 110, ease: 'none' });
    else if (cual === 'estrella') { const x = entre(.45, .8) * W; t.fromTo(el, { x, y, rotation: 24, opacity: 0 }, { x: x + 300, y: y + 134, duration: .95, ease: 'power1.in' }).to(el, { opacity: 1, duration: .2 }, 0).to(el, { opacity: 0, duration: .25 }, .7); }
    else { // globo y pulpo: sube despacio y se mece
      const x = entre(.5, .92) * W, sube = W > 1100 ? H : 520;
      t.fromTo(el, { y: H + 10 }, { y: techo - 110, duration: sube / 26, ease: 'none' }, 0).fromTo(el, { x, rotation: -4 }, { x: x - 70, rotation: 4, duration: 6, repeat: Math.ceil(sube / 26 / 6) - 1, yoyo: true, ease: 'sine.inOut' }, 0);
    }
  }
  function turno(espera) {
    clearTimeout(reloj);
    const activo = aLaVista && !document.hidden;
    enElCielo.forEach(t => t.paused(!activo));
    capa.classList.toggle('quieto', !activo);
    if (activo) reloj = setTimeout(() => { if (enElCielo.size < 3) pasar(); turno(entre(11000, 18000)); }, espera);
  }
  new IntersectionObserver(([e]) => { aLaVista = e.isIntersecting; turno(3500); }).observe(portada);
  document.addEventListener('visibilitychange', () => turno(2500));
};

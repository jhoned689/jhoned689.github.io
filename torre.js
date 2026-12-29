// Torre de celosía. La usan la portada, el contacto y el PDF.
// cx: centro; cima: altura de la baliza; suelo: base; ancho: separación de las patas en el suelo.
function dibujarTorre(cx, cima, suelo, ancho) {
  const total = suelo - cima, inicio = cima + total * .15, alto = suelo - inicio;
  const lado = y => { const t = (y - inicio) / alto; return ancho * (.075 + .425 * t ** 1.55); }; // patas curvas
  const f = n => n.toFixed(1);
  const cortes = [inicio];
  // Cada panel es más alto que el anterior, en proporción a su ancho
  for (let y = inicio; y < suelo - 1;) {
    y += Math.max(lado(y) * 1.55, total * .035);
    if (suelo - y < lado(suelo) * .9) y = suelo;
    cortes.push(y);
  }
  let s = '';
  for (let i = 0; i < cortes.length - 1; i++) {
    const y1 = cortes[i], y2 = cortes[i + 1], a = lado(y1), b = lado(y2), ym = y1 + (y2 - y1) * a / (a + b);
    const color = Math.floor(i / 2) % 2 ? '#FFFFFF' : '#F0500F';
    s += `<g class="panel" stroke="${color}"><path class="riostra" d="M${f(cx - a)} ${f(y1)}L${f(cx + b)} ${f(y2)}M${f(cx + a)} ${f(y1)}L${f(cx - b)} ${f(y2)}M${f(cx - a)} ${f(y1)}H${f(cx + a)}M${f(cx - lado(ym))} ${f(ym)}H${f(cx + lado(ym))}"/>` +
      `<path class="pata" d="M${f(cx - a)} ${f(y1)}L${f(cx - b)} ${f(y2)}M${f(cx + a)} ${f(y1)}L${f(cx + b)} ${f(y2)}"/></g>`;
  }
  const u = total / 560; // tamaño de los equipos
  const rect = (x, y, w, h, r, color) => `<rect x="${f(cx + x * u)}" y="${f(y)}" width="${f(w * u)}" height="${f(h * u)}" rx="${f(r * u)}" fill="${color}"/>`;
  const plataforma = y => rect(-27, y, 54, 4, 1, 'currentColor') + `<path class="riostra" stroke="currentColor" d="M${f(cx - 27 * u)} ${f(y - 9 * u)}H${f(cx + 27 * u)}M${f(cx - 27 * u)} ${f(y)}V${f(y - 9 * u)}M${f(cx + 27 * u)} ${f(y)}V${f(y - 9 * u)}"/>`;
  const p1 = inicio + 4 * u, p2 = inicio + 92 * u;
  const antenas = rect(-31, p1 - 38 * u, 9, 44, 3, '#DCE9F5') + rect(22, p1 - 38 * u, 9, 44, 3, '#DCE9F5') + rect(-5, p1 - 42 * u, 10, 44, 3, '#FFFFFF');
  const plato = (x, y, r) => `<circle cx="${f(cx + x * u)}" cy="${f(y)}" r="${f(r * u)}" fill="#DCE9F5"/><circle cx="${f(cx + x * u)}" cy="${f(y)}" r="${f(r * u * .35)}" fill="#F0500F"/>`;
  return `<g class="ondas">${`<circle cx="${cx}" cy="${f(cima)}" r="${f(26 * u)}"/>`.repeat(3)}</g>` + s +
    `<path class="pata" stroke="currentColor" d="M${cx} ${f(cima)}V${f(inicio)}"/>` + antenas + plataforma(p1) + plataforma(p2) +
    plato(-17, p2 - 14 * u, 11) + plato(19, p2 - 12 * u, 8) +
    `<circle class="baliza" cx="${cx}" cy="${f(cima)}" r="${f(6 * u)}" fill="#F0500F"/>`;
}
document.querySelectorAll('.torre').forEach(svg => svg.innerHTML = dibujarTorre(100, 60, 616, 170));

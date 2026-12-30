// La consola de la portada. Primero muestra el programa completo; cuando termina se encoge y queda como una terminal viva:
// escribe la orden de cada evento de la ciudad y, entre uno y otro, algo de programadores. Si tocan la torre, falla y se repara sola.
window.crearConsola = ({ hueco, editor, alCambiar }) => {
  const lista = editor.querySelector('.bitacora > div'), sello = editor.querySelector('.sello'), RENGLONES = 6;
  // Orden que se escribe al empezar cada evento y lo que responde. Máximo 34 letras para que quepa
  const EVENTOS = {
    avion: ['avion.anunciar(novedades)', 'despegó con letrero'], pato: ['pato.explicar(codigo)', 'el pato ya entendió'], clonar: ['git clone carro', '4 carros, 1 dueño'],
    dino: ['sistema_1998.despertar()', 'aviso: no lo miren feo'], correo: ['correo.repartir()', '3 sobres en camino'], fantasma: ['print(variable)', 'undefined... ¿quién anda ahí?'],
    cohete: ['deploy --produccion', '3, 2, 1...'], bucle: ['while True: girar()', 'mejor abróchense'], pulpo: ['git checkout -b ocho_brazos', 'ocho ramas abiertas'],
    bomberos: ['tail -f errores.log', 'huele a quemado'], pantalla: ['compilar --todo', 'falta un minuto (mentira)'], globo: ['globo.inflar()', 'subiendo a la nube'],
    gato: ['gato.quitar(teclado)', 'permiso denegado: es un gato'], redirigir: ['redirect("/otra-calle")', '302, sígame por aquí'], edificio: ['soporte.atender()', 'ticket recibido'],
    firewall: ['firewall.activar()', '8 visitantes sin invitación'], ovni: ['ping marte', 'respondieron. Raro'], arbol: ['git log --graph', 'está creciendo'],
    bug: ['buscar bug', 'se escapó por la alcantarilla'], ordenar: ['datos.sort()', 'ordenando de a dos'], volar: ['carro.modo = "avion"', 'sin peajes'],
    serpiente: ['python ciudad.py', 'versión 3, de tres metros'], cafe: ['cafe.servir()', 'sin esto no compila'], helicoptero: ['migrar servidor nube', 'pesa más que en 2009'],
    pajaros: ['git merge bandada', 'volando sin conflictos'], phishing: ['abrir premio.exe', 'buen intento'], comprimir: ['zip carro.zip carro', '90 % más pequeño'],
    estrellas: ['deseo = "cero bugs"', 'deseo guardado'], nube: ['respaldo.subir()', 'nunca está de más'], explotar: ['carro.actualizar()', 'error 500, pero con estilo'],
    lluvia: ['pd.read_csv("nubes.csv")', 'lloviendo unos y ceros'], dron: ['dron.inspeccionar(torre)', 'saluden a la cámara'], reprogramar: ['git revert ruta', 'dando la vuelta'],
    apagon: ['desconectar cable_raro', 'uy, ese no era'], turbo: ['carro.optimizar()', 'O(n) a O(1)'], gravedad: ['gravedad = 0', '¿quién aprobó este cambio?'],
    refactor: ['refactorizar(ciudad)', 'tranquilos, hay respaldo'], tren: ['etl.correr()', 'el tren sale a tiempo'], captcha: ['robot.demostrar(humanidad)', 'esto va a salir mal'],
    fiesta: ['if hoy == "viernes": bailar()', 'nadie sube cambios hoy'],
  };
  const BROMAS = [
    ['whoami', 'quien arregla la impresora'], ['sudo hazme un café', 'permiso concedido'], ['git blame', 'fuiste tú, el viernes pasado'], ['print(0.1 + 0.2)', '0.30000000000000004'],
    ['rm excusas/*', '42 excusas borradas'], ['ping motivacion', 'responde en 8 ms'], ['man dormir', 'no hay manual para eso'], ['SELECT * FROM fin_de_semana', '0 filas'],
    ['npm install paciencia', '1.204 paquetes después...'], ['grep -r "TODO" .', '317 pendientes, cero culpa'], ['uptime', '3 cafés sin reiniciar'], ['cat plan_b.txt', 'véase plan_a.txt'],
    ['kill lunes', 'operación no permitida'], ['git commit -m "arreglo final"', 'van 7 arreglos finales'], ['salir de vim', 'todavía no se puede'], ['echo $VACACIONES', 'variable no definida'],
    ['ls ideas/', 'demasiadas para listar'], ['typeof NaN', '"number", aunque no lo crean'], ['deshacer(ayer)', 'solo funciona con Ctrl + Z'], ['sort --por-urgencia tareas', 'todas son urgentes'],
    ['date --entrega', 'era para ayer'], ['buscar punto_y_coma', 'línea 42, como siempre'],
  ];
  const ERRORES = {
    enviar: [['SignalError: torre sin respuesta', 'la antena se desmayó'], ['TimeoutError: la torre no contesta', 'le pegaron muy duro']],
    actualizar: [['KeyError: "impacto"', 'el tablero perdió una columna'], ['ZeroDivisionError: promedio', 'alguien dividió por cero']],
    conectar: [['ConnectionError: ciudad caída', 'pisaron un cable'], ['IndexError: calle fuera de rango', 'esa calle no existía']],
  };
  const BUGS = ['faltaba un ;', 'sobraba un espacio', 'un = que era ==', 'variable x2_final_ok', 'cable mal conectado', 'coma en vez de punto', 'comentario que mentía', 'null con sombrero', 'la hora de otro país'];
  const cola = [];
  let escribiendo = false, broma, marcador, rota = false; // rota: la consola está ocupada con una falla o con el juego

  const renglon = (texto, clase) => {
    const p = document.createElement('p');
    p.className = clase; p.textContent = texto; lista.append(p);
    const angosta = innerWidth <= 1100, caben = angosta ? (rota ? 9 : 4) : RENGLONES + 1, llena = lista.children.length > caben; // en el celular se lee desde arriba, junto a la ciudad
    while (lista.children.length > caben) lista.firstChild.remove();
    if (!angosta || llena) gsap.fromTo(lista, { y: 20 }, { y: 0, duration: .24, ease: 'power2.out', overwrite: true }); // los renglones suben, no saltan
    return p;
  };
  const teclear = (texto, listo) => {
    const p = renglon('', 'orden-escrita');
    gsap.to({ n: 0 }, { n: texto.length, duration: Math.min(.9, texto.length * .035), ease: 'none', onUpdate() { p.textContent = texto.slice(0, Math.round(this.targets()[0].n)); }, onComplete: listo });
  };
  function seguir() {
    if (escribiendo || rota || !cola.length) return;
    escribiendo = true;
    const [orden, salida] = cola.shift();
    teclear(orden, () => gsap.delayedCall(.25, () => { if (!rota) renglon(salida, 'salida'); escribiendo = false; seguir(); }));
  }
  const escribir = (orden, salida) => { cola.push([orden, salida]); seguir(); };
  const bromear = () => { if (!rota && !cola.length) escribir(...enOrden(BROMAS)); };
  const estado = (texto, tono) => { sello.textContent = texto; sello.dataset.estado = tono; };

  // Encoger o abrir: el contenido se va, la caja cambia de tamaño y entra el otro. Nunca saltan las letras
  let esMini = false, cambio;
  const boton = editor.querySelector('.ver-codigo');
  function cambiar(mini, alTerminar) {
    if (esMini === mini) return alTerminar?.();
    esMini = mini;
    boton.textContent = mini ? '</>' : '–'; boton.setAttribute('aria-label', mini ? 'Ver el código' : 'Encoger la consola');
    const partes = editor.querySelectorAll('.cuerpo,.consola');
    cambio?.kill();
    cambio = gsap.timeline().to(partes, { opacity: 0, duration: .18, ease: 'power1.out' }).add(() => {
      const antes = { width: editor.offsetWidth, height: editor.offsetHeight };
      gsap.set(editor, { clearProps: 'width,height' });
      if (mini) hueco.style.minHeight = editor.offsetHeight + 'px'; // su sitio no cambia: la ciudad no se mueve cuando la consola se encoge
      editor.classList.toggle('mini', mini);
      const fin = { width: editor.offsetWidth, height: editor.offsetHeight };
      if (mini && !lista.children.length) escribir('python lanzar.py', 'programa terminado, 0 errores');
      cambio = gsap.timeline({ onComplete() { gsap.set([editor, ...partes], { clearProps: 'width,height,opacity' }); alCambiar(); alTerminar?.(); } })
        .fromTo(editor, antes, { ...fin, duration: .7, ease: 'power3.inOut', onUpdate: alCambiar }, 0)
        .fromTo(partes, { opacity: 0 }, { opacity: 1, duration: .35, stagger: .06, ease: 'power1.out' }, .42);
    });
  }

  return {
    escribir,
    // Mientras se juega, la bitácora es el marcador
    empezarJuego() { rota = true; cola.length = 0; escribiendo = false; broma?.kill(); lista.textContent = ''; estado('Listos', 'arreglo'); renglon('atrapar_bugs --segundos 30', 'orden-escrita'); renglon('rojo +1, dorado +3', 'salida'); renglon('azul -2: es una función', 'salida'); },
    marcar(puntos, segundos) { estado(`${segundos} s`, segundos > 5 ? 'arreglo' : 'error'); marcador ??= renglon('', 'marcador'); marcador.textContent = `${puntos} ${puntos === 1 ? 'punto' : 'puntos'}`; },
    terminarJuego(puntos, record) {
      const nota = puntos < 5 ? 'los bugs te mandan saludos' : puntos < 15 ? 'buen ojo para revisar código' : puntos < 28 ? 'listo para producción' : 'los bugs te tienen miedo';
      marcador = null; rota = false; estado('Compilado', ''); renglon(puntos > record ? `récord nuevo: ${puntos}` : `tu récord es ${record}`, 'bien'); renglon(nota, 'salida');
      broma = gsap.delayedCall(6, bromear);
    },
    compactar: () => cambiar(true),
    abrir: listo => cambiar(false, listo),
    get mini() { return esMini; },
    get rota() { return rota; },
    evento(que) {
      if (EVENTOS[que]) { cola.length = 0; escribir(...EVENTOS[que]); }
      broma?.kill(); broma = gsap.delayedCall(4.3, bromear); // en el hueco que queda antes del siguiente evento
    },
    // Se pone en rojo, vibra, busca los bugs, los corrige uno por uno y reinicia. ARREGLOS y REINICIO los comparte la ciudad
    fallar(zona, { ARREGLOS, REINICIO }, alTerminar) {
      rota = true; cola.length = 0; escribiendo = false; broma?.kill(); lista.textContent = '';
      const [error, detalle] = enOrden(ERRORES[zona]), t = gsap.timeline({ onComplete() { rota = false; editor.classList.remove('fallo'); alTerminar(); broma = gsap.delayedCall(3, bromear); } });
      editor.classList.add('fallo'); estado('Error', 'error');
      t.to(editor, { keyframes: { x: [0, -11, 10, -9, 8, -6, 5, -3, 2, 0], rotation: [0, -.7, .6, -.5, .5, -.3, .2, 0] }, duration: .7, ease: 'none' }, 0)
        .add(() => renglon(error, 'error'), .05).add(() => renglon(detalle, 'error'), .5)
        .to(editor, { keyframes: { x: [0, -4, 4, -3, 0] }, duration: .25, ease: 'none' }, 1)
        .add(() => { estado('Reparando', 'arreglo'); teclear('depurar(ciudad)', () => {}); }, 1.5);
      ARREGLOS.forEach((cuando, k) => { let p; const bug = enOrden(BUGS); t.add(() => { p = renglon(`bug ${k + 1}/3: ${bug}`, 'salida'); }, cuando - .75).add(() => { p.textContent = `✓ ${p.textContent}`; p.className = 'bien'; }, cuando); });
      const n = { v: 0 }; let barra;
      t.add(() => { barra = renglon('', 'orden-escrita'); }, REINICIO - 1.2)
        .to(n, { v: 14, duration: 1.1, ease: 'steps(14)', onUpdate: () => { const v = Math.round(n.v); if (barra) barra.textContent = `reiniciando ${'█'.repeat(v)}${'░'.repeat(14 - v)}`; } }, REINICIO - 1.15)
        .add(() => { renglon('0 errores. Aquí no pasó nada', 'bien'); estado('Compilado', ''); editor.classList.add('sano'); }, REINICIO)
        .add(() => editor.classList.remove('sano'), REINICIO + 1).to({}, { duration: .2 }, REINICIO + 1.4);
    },
  };
};

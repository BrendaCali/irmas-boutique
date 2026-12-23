// ---------- Tienda: cuartos (secciones) -> colgadores -> ropa ----------
// Rutas: #tienda/mujer  (colgadores del cuarto)   #tienda/mujer/1  (ropa del colgador 1)
// Cuartos y colgadores vienen de Supabase; la dueña los crea desde la página (modo tienda).
// Si Supabase no responde, se usa catalogo.js como respaldo.
(() => {
  const S = (window.TIENDA || {}).supabase || {};
  const db = S.url && S.clave && window.supabase ? window.supabase.createClient(S.url, S.clave) : null;
  const BALDE = "ropa";
  const LOGO = "assets/logo.webp";
  let admin = false;
  let cuartos = respaldo();

  const caja = document.getElementById("tienda");
  const cuerpo = document.getElementById("tienda-cuerpo");
  const titulo = document.getElementById("tienda-titulo");
  const volver = document.getElementById("tienda-volver");
  const nav = caja.querySelector(".tienda-cuartos");
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const corto = (c) => c.titulo.replace(/^Cuarto de /, "");
  const portada = (g) => g.foto || g.ropa[0]?.foto || LOGO;
  // Miniatura liviana para las listas (la foto grande solo al tocar)
  const mini = (f) => (/^assets\/catalogo\/.+\.webp$/.test(f || "") ? f.replace(/\/([^/]+)$/, "/mini/$1") : f);
  const giro = (p) => (p.giro ? ` style="rotate: ${p.giro}deg${p.giro % 180 ? "; scale: 0.75" : ""}"` : "");
  const buscar = (clave) => cuartos.find((c) => c.clave === clave);

  function respaldo() {
    const orden = ["hombre", "mujer", "ninos"];
    return Object.entries(window.CATALOGO || {}).sort((a, b) => orden.indexOf(a[0]) - orden.indexOf(b[0])).map(([clave, c], i) => ({
      clave, titulo: c.titulo, orden: i,
      colgadores: c.colgadores.map((g, j) => ({ ...g, orden: j + 1, ropa: [...g.ropa] })),
    }));
  }

  // ---- Precarga: baja las miniaturas antes de que hagan falta, de a 4 y con prioridad baja ----
  const pedidas = new Map(); // foto -> imagen; se guarda para que siga en memoria y aparezca al instante
  let cola = [], bajando = 0;
  const red = navigator.connection || {};
  const ahorro = red.saveData || /2g/.test(red.effectiveType || ""); // no gastar datos si la conexión es muy lenta
  function precargar(fotos, primero) {
    if (ahorro) return;
    const nuevas = fotos.map(mini).filter((f) => f && !pedidas.has(f));
    cola = primero ? [...nuevas, ...cola] : [...cola, ...nuevas];
    avanzar();
  }
  function avanzar() {
    while (bajando < 4 && cola.length) {
      const f = cola.shift();
      if (pedidas.has(f)) continue;
      bajando++;
      const img = new Image();
      pedidas.set(f, img);
      img.fetchPriority = "low";
      img.onload = img.onerror = () => { bajando--; avanzar(); };
      img.src = f;
    }
  }
  const primeras = (c, n) => c.colgadores.flatMap((g) => [portada(g), ...g.ropa.slice(0, n).map((p) => p.foto)]);
  // Desde la portada: lo primero que se ve de cada sección, cuando el video de la intro ya bajó
  function precargarSecciones() {
    const video = document.getElementById("intro-video");
    if (document.body.classList.contains("con-intro") && video && video.readyState < 4) return setTimeout(precargarSecciones, 500);
    precargar(cuartos.flatMap((c) => primeras(c, 6)));
  }

  // Si la lista no cambió, no se vuelve a dibujar (así las fotos no parpadean)
  let dibujado = "";
  function dibujar(html) {
    if (html === dibujado) return;
    dibujado = html;
    cuerpo.innerHTML = html;
  }

  // ---- Vistas ----
  function pintarNav(actual) {
    nav.innerHTML = cuartos.map((c) => `<a href="#tienda/${c.clave}" aria-current="${c.clave === actual ? "page" : "false"}">${esc(corto(c))}</a>`).join("")
      + (admin ? `<button type="button" class="nuevo-cuarto">＋ Sección</button>` : "");
    nav.querySelector(".nuevo-cuarto")?.addEventListener("click", nuevoCuarto);
  }

  function verColgadores(cuarto) {
    titulo.textContent = cuarto.titulo;
    volver.href = "#secciones";
    const lista = cuarto.colgadores;
    dibujar(`${lista.length || admin ? `<p class="tienda-ayuda">${admin ? "Toca un colgador para sacar o subir fotos." : "Elige qué quieres ver."}</p>` : ""}
      <ul class="colgadores">${lista.map((g, i) => `
      <li><a href="#tienda/${cuarto.clave}/${i + 1}">
        <img src="${esc(mini(portada(g)))}" alt="${esc(g.nombre)}: ${esc(g.detalle)}" decoding="async"${portada(g) === LOGO ? ' class="sin-foto"' : ""}>
        <span><strong>${esc(g.nombre)}</strong><em>${esc(g.detalle)}</em><small>${g.ropa.length ? g.ropa.length + " fotos" : "Fotos pronto"}</small></span>
      </a>${admin && g.id ? `<button type="button" class="quitar" data-i="${i}" aria-label="Borrar ${esc(g.nombre)}">✕</button>` : ""}</li>`).join("")}
      ${admin ? `<li class="nuevo"><button type="button">＋<span>Nuevo colgador</span></button></li>` : ""}</ul>
      ${!lista.length && !admin ? `<p class="tienda-ayuda">Pronto subiremos ropa en esta sección.</p>` : ""}`);
    precargar(primeras(cuarto, 9), true);
    if (!admin) return;
    cuerpo.querySelector(".nuevo button").onclick = () => nuevoColgador(cuarto);
    cuerpo.querySelectorAll(".colgadores .quitar").forEach((b) => (b.onclick = () => borrarColgador(cuarto, lista[b.dataset.i])));
  }

  function verRopa(cuarto, n) {
    const g = cuarto.colgadores[n - 1];
    if (!g) return verColgadores(cuarto);
    titulo.textContent = `${corto(cuarto)} · ${g.nombre}`;
    volver.href = `#tienda/${cuarto.clave}`;
    const prendas = g.ropa.length || admin ? g.ropa : [{ foto: portada(g), nombre: "Vista del colgador" }];
    dibujar(`<p class="tienda-ayuda">${esc(g.detalle)}${g.ropa.length || admin ? "" : " — pronto subiremos las fotos de cada prenda."}</p>
      ${admin ? `<div class="agregar-fotos">
        <button type="button" class="sacar"><b>📷</b>Sacar fotos</button>
        <label><input type="file" accept="image/*" multiple hidden><b>🖼️</b>Subir fotos</label>
      </div><p class="tienda-ayuda" id="tienda-msj"></p>` : ""}
      <ul class="prendas">${prendas.map((p, i) => `
        <li class="${p.oculta ? "oculta" : ""}"><button type="button" class="ver" data-i="${i}" aria-label="Editar esta foto"><img src="${esc(mini(p.foto))}" alt="${esc(p.nombre || g.detalle)}" ${i < 9 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${giro(p)}></button>
        ${admin && p.oculta ? `<span class="marca">Oculta</span>` : ""}${admin && p.id ? `<span class="lapiz" aria-hidden="true">✎</span>` : ""}
        ${p.nombre || p.precio || p.talla ? `<p><b>${esc(p.nombre)}</b>${p.talla ? ` · Talla ${esc(p.talla)}` : ""}${p.precio ? ` · ${esc(p.precio)}` : ""}</p>` : ""}</li>`).join("")}</ul>`);
    precargar(prendas.map((p) => p.foto), true);
    if (!admin) return;
    cuerpo.querySelector(".sacar").onclick = () => camara(cuarto, g);
    cuerpo.querySelector(".agregar-fotos input").onchange = (e) => subirVarias(cuarto, g, [...e.target.files]);
    cuerpo.querySelectorAll(".prendas .ver").forEach((b) => (b.onclick = () => { const p = g.ropa[b.dataset.i]; if (p?.id) editor(cuarto, g, p); else alert("Esta foto todavía no se puede editar: falta correr el SQL de Supabase."); }));
  }

  // Vista del cliente: todas las prendas de la sección seguidas (con filtro por colgador si hay varios)
  function verTodo(cuarto, filtro) {
    const g1 = filtro && cuarto.colgadores[filtro - 1];
    titulo.textContent = g1 ? `${corto(cuarto)} · ${g1.nombre}` : cuarto.titulo;
    volver.href = g1 ? `#tienda/${cuarto.clave}` : "#secciones";
    const grupos = cuarto.colgadores.filter((g) => g.ropa.length);
    const elegidos = filtro ? grupos.filter((g) => String(cuarto.colgadores.indexOf(g) + 1) === filtro) : grupos;
    const prendas = elegidos.flatMap((g) => g.ropa.map((p) => ({ ...p, grupo: g.nombre })));
    const chips = "";
    dibujar(prendas.length
      ? `${chips}<ul class="prendas vitrina">${prendas.map((p, i) => `
        <li><button type="button" class="ver" data-i="${i}" aria-label="Ver en grande"><img${giro(p)} src="${esc(mini(p.foto))}" alt="${esc(p.nombre || p.grupo)}" ${i < 6 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="420" height="560"></button>
        ${p.nombre || p.precio || p.talla ? `<p><b>${esc(p.nombre)}</b>${p.talla ? ` · Talla ${esc(p.talla)}` : ""}${p.precio ? ` · ${esc(p.precio)}` : ""}</p>` : ""}</li>`).join("")}</ul>`
      : `<p class="tienda-ayuda">Pronto subiremos ropa en esta sección.</p>`);
    precargar(prendas.map((p) => p.foto), true);
    cuerpo.querySelectorAll(".ver").forEach((b) => (b.onclick = () => verGrande(prendas, Number(b.dataset.i))));
  }

  // Foto en grande: tocar para cerrar, flechas o deslizar para pasar
  function verGrande(prendas, i) {
    const capa = document.createElement("div");
    capa.className = "grande";
    capa.innerHTML = `<img alt=""><p></p><button type="button" class="g-cerrar" aria-label="Cerrar">✕</button><button type="button" class="g-ant" aria-label="Anterior">‹</button><button type="button" class="g-sig" aria-label="Siguiente">›</button><span class="g-num"></span>`;
    const img = capa.querySelector("img");
    const pintar = () => {
      const p = prendas[i];
      img.src = mini(p.foto);
      img.style.rotate = (p.giro || 0) + "deg";
      const grande = new Image();
      grande.onload = () => { if (prendas[i] === p) img.src = p.foto; };
      grande.src = p.foto;
      [1, -1].forEach((d) => (new Image().src = prendas[(i + d + prendas.length) % prendas.length].foto));
      capa.querySelector("p").textContent = [p.nombre, p.talla && "Talla " + p.talla, p.precio].filter(Boolean).join(" · ");
      capa.querySelector(".g-num").textContent = `${i + 1} / ${prendas.length}`;
    };
    const mover = (d) => { i = (i + d + prendas.length) % prendas.length; pintar(); };
    const cerrar = () => { capa.remove(); removeEventListener("keydown", teclas); };
    const teclas = (e) => { if (e.key === "Escape") cerrar(); if (e.key === "ArrowLeft") mover(-1); if (e.key === "ArrowRight") mover(1); };
    capa.querySelector(".g-cerrar").onclick = cerrar;
    capa.querySelector(".g-ant").onclick = () => mover(-1);
    capa.querySelector(".g-sig").onclick = () => mover(1);
    capa.onclick = (e) => { if (e.target === capa) cerrar(); };
    let x0 = null;
    capa.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    capa.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) mover(dx < 0 ? 1 : -1); x0 = null; });
    addEventListener("keydown", teclas);
    pintar();
    document.body.append(capa);
  }

  function mostrar() {
    const [ruta, clave, n] = location.hash.slice(1).split("/");
    const cuarto = buscar(clave);
    if (ruta !== "tienda" || !cuarto) {
      if (!caja.hidden) { caja.hidden = true; document.body.classList.remove("con-tienda"); }
      return;
    }
    pintarNav(clave);
    if (!admin) !n && cuarto.colgadores.filter((g) => g.ropa.length).length > 1 ? verColgadores(cuarto) : verTodo(cuarto, n);
    else n ? verRopa(cuarto, Number(n)) : verColgadores(cuarto);
    caja.hidden = false;
    document.body.classList.add("con-tienda");
  }

  // Tarjetas de la portada para los cuartos nuevos (Niños, etc.)
  function pintarPortada() {
    const seccion = document.getElementById("secciones");
    seccion.querySelectorAll(".mitad.extra").forEach((a) => a.remove());
    for (const c of cuartos) {
      if (seccion.querySelector(`a[href="#tienda/${c.clave}"]`)) continue;
      const a = document.createElement("a");
      a.className = "mitad extra";
      a.href = `#tienda/${c.clave}`;
      const foto = c.colgadores.map(portada).find((f) => f !== LOGO) || LOGO;
      a.innerHTML = `<img src="${esc(mini(foto))}" alt="${esc(c.titulo)}" loading="lazy"${foto === LOGO ? ' class="sin-foto"' : ""}><span><strong>${esc(corto(c))}</strong><em>Ver prendas</em></span>`;
      seccion.append(a);
    }
  }

  // ---- Cargar cuartos, colgadores y fotos desde Supabase ----
  async function cargar() {
    if (!db) return;
    const [rc, rg, rp] = await Promise.all([
      db.from("cuartos").select("*").order("orden"),
      db.from("colgadores").select("*").order("orden"),
      db.from("prendas").select("*").order("creado", { ascending: false }),
    ]);
    if (rp.data) rp.data = rp.data.filter((p) => !(window.FOTOS_OCULTAS || []).includes(p.ruta));
    if (rc.error || rg.error) {
      // Tablas todavía no creadas: catálogo fijo + fotos por número de colgador
      console.warn("Usando catálogo fijo:", (rc.error || rg.error).message);
      cuartos = respaldo();
      for (const p of rp.data || []) buscar(p.cuarto)?.colgadores[p.colgador - 1]?.ropa.push(p);
    } else {
      cuartos = rc.data.map((c) => ({ ...c, colgadores: rg.data.filter((g) => g.cuarto === c.clave).map((g, j) => {
        const fijo = window.CATALOGO?.[c.clave]?.colgadores[(g.orden || j + 1) - 1];
        return { ...g, foto: g.foto || fijo?.foto, ropa: [] };
      }) }));
      const porId = new Map(cuartos.flatMap((c) => c.colgadores.map((g) => [g.id, g])));
      const lista = (rp.data || []).filter((p) => admin || !p.oculta);
      lista.sort((a, b) => (a.orden ?? -1) - (b.orden ?? -1) || Date.parse(b.creado) - Date.parse(a.creado));
      for (const p of lista) porId.get(p.colgador_id)?.ropa.push(p);
      // Si el SQL todavía no pasó las fotos fijas, se muestran las del catálogo
      for (const c of cuartos) c.colgadores.forEach((g, j) => { if (!g.ropa.some((p) => p.orden != null)) g.ropa.push(...(window.CATALOGO?.[c.clave]?.colgadores[(g.orden || j + 1) - 1]?.ropa || [])); });
    }
    pintarPortada();
    mostrar();
    precargarSecciones();
  }

  // ---- Crear y borrar secciones y colgadores ----
  function formulario(tituloForm, campos, guardar) {
    const fondo = document.createElement("div");
    fondo.className = "datos-fondo";
    fondo.innerHTML = `<form class="datos"><h2>${esc(tituloForm)}</h2>
      ${campos.map((c) => `<label>${esc(c.texto)} <input name="${c.nombre}" placeholder="${esc(c.ejemplo || "")}" ${c.requerido ? "required" : ""}></label>`).join("")}
      <div class="datos-botones"><button type="button" class="cerrar">Cancelar</button><button>Crear</button></div>
      <p class="datos-msj"></p></form>`;
    const f = fondo.querySelector("form");
    campos.forEach((c) => (f[c.nombre].value = c.valor || ""));
    f.querySelector(".cerrar").onclick = () => fondo.remove();
    f.onsubmit = async (e) => {
      e.preventDefault();
      f.querySelector(".datos-msj").textContent = "Guardando…";
      const error = await guardar(Object.fromEntries(campos.map((c) => [c.nombre, f[c.nombre].value.trim()])));
      if (error) { f.querySelector(".datos-msj").textContent = "No se pudo: " + error.message; return; }
      fondo.remove();
      await cargar();
    };
    document.body.append(fondo);
    f.querySelector("input").focus();
  }

  function nuevoCuarto() {
    formulario("Nueva sección", [{ nombre: "titulo", texto: "Nombre de la sección", ejemplo: "Ej: Niños, Bebés, Accesorios", requerido: true }], async ({ titulo: t }) => {
      const clave = t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "seccion-" + Date.now();
      const { error } = await db.from("cuartos").insert({ clave, titulo: "Cuarto de " + t, orden: cuartos.length + 1 });
      if (!error) location.hash = `#tienda/${clave}`;
      return error;
    });
  }

  function nuevoColgador(cuarto) {
    const n = cuarto.colgadores.length + 1;
    formulario(`Nuevo colgador · ${corto(cuarto)}`, [
      { nombre: "nombre", texto: "Nombre", valor: `Colgador ${n}`, requerido: true },
      { nombre: "detalle", texto: "Qué ropa tiene (opcional)", ejemplo: "Ej: Poleras de niño" },
    ], async ({ nombre, detalle }) => {
      const orden = Math.max(0, ...cuarto.colgadores.map((g) => g.orden || 0)) + 1;
      const { error } = await db.from("colgadores").insert({ cuarto: cuarto.clave, nombre, detalle: detalle || null, orden });
      return error;
    });
  }

  async function borrarColgador(cuarto, g) {
    const aviso = g.ropa.length ? `\nTambién se borrarán sus ${g.ropa.length} fotos.` : "";
    if (!confirm(`¿Borrar ${g.nombre} de ${corto(cuarto)}?${aviso}`)) return;
    if (g.ropa.length) await db.storage.from(BALDE).remove(g.ropa.map((p) => p.ruta));
    const { error } = await db.from("colgadores").delete().eq("id", g.id);
    if (error) alert("No se pudo borrar: " + error.message);
    await cargar();
  }

  // ---- Subir fotos ----
  // Achica la foto en el celular (máx. 1200 px, WebP) antes de subirla
  async function achicar(fuente) {
    const img = fuente instanceof Blob ? await createImageBitmap(fuente) : fuente;
    const ancho = img.videoWidth || img.width, alto = img.videoHeight || img.height;
    const k = Math.min(1, 1200 / Math.max(ancho, alto));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(ancho * k);
    lienzo.height = Math.round(alto * k);
    lienzo.getContext("2d").drawImage(img, 0, 0, lienzo.width, lienzo.height);
    return new Promise((r) => lienzo.toBlob(r, "image/webp", 0.82));
  }

  async function subirUna(cuarto, g, blob) {
    const ruta = `${cuarto.clave}/${g.id || "colgador-" + g.orden}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.webp`;
    const sub = await db.storage.from(BALDE).upload(ruta, blob, { contentType: "image/webp", cacheControl: "31536000" });
    if (sub.error) throw sub.error;
    const foto = db.storage.from(BALDE).getPublicUrl(ruta).data.publicUrl;
    const fila = { cuarto: cuarto.clave, foto, ruta, colgador: g.orden };
    if (g.id) fila.colgador_id = g.id;
    const ins = await db.from("prendas").insert(fila);
    if (ins.error) throw ins.error;
  }

  async function subirVarias(cuarto, g, archivos) {
    const msj = () => document.getElementById("tienda-msj");
    let ok = 0;
    for (const [i, archivo] of archivos.entries()) {
      if (msj()) msj().textContent = `Subiendo foto ${i + 1} de ${archivos.length}…`;
      try { await subirUna(cuarto, g, await achicar(archivo)); ok++; } catch (err) { alert(`No se pudo subir la foto ${i + 1}: ${err.message}`); }
    }
    await cargar();
    if (msj()) msj().textContent = ok ? `¡Listo! ${ok} foto(s) agregada(s).` : "";
  }

  // Cámara continua: saca una foto tras otra sin salir; cada foto se sube sola al colgador
  async function camara(cuarto, g) {
    let flujo;
    try {
      flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 } }, audio: false });
    } catch {
      // Sin cámara en vivo (permiso negado o navegador viejo): cámara normal del celular
      const inp = Object.assign(document.createElement("input"), { type: "file", accept: "image/*", capture: "environment" });
      inp.onchange = () => subirVarias(cuarto, g, [...inp.files]);
      return inp.click();
    }
    const capa = document.createElement("div");
    capa.className = "camara";
    capa.innerHTML = `<video autoplay playsinline muted></video>
      <div class="camara-arriba"><span>${esc(corto(cuarto))} · ${esc(g.nombre)}</span><b class="camara-cuenta">0 fotos</b></div>
      <div class="camara-fotos"></div>
      <div class="camara-abajo"><button type="button" class="camara-listo">Listo</button><button type="button" class="camara-disparo" aria-label="Sacar foto"></button><span></span></div>`;
    document.body.append(capa);
    const video = capa.querySelector("video");
    video.srcObject = flujo;
    let sacadas = 0, pendientes = 0, fallas = 0;
    const cuenta = capa.querySelector(".camara-cuenta");
    const contar = () => (cuenta.textContent = `${sacadas} foto${sacadas === 1 ? "" : "s"}${pendientes ? ` · subiendo ${pendientes}…` : " guardadas"}${fallas ? ` · ${fallas} con error` : ""}`);
    capa.querySelector(".camara-disparo").onclick = async () => {
      if (!video.videoWidth) return;
      capa.classList.remove("flash"); void capa.offsetWidth; capa.classList.add("flash");
      const blob = await achicar(video);
      const mini = Object.assign(document.createElement("img"), { src: URL.createObjectURL(blob), alt: "" });
      capa.querySelector(".camara-fotos").prepend(mini);
      sacadas++; pendientes++; contar();
      try { await subirUna(cuarto, g, blob); } catch { fallas++; mini.classList.add("error"); }
      pendientes--; contar();
    };
    capa.querySelector(".camara-listo").onclick = async () => {
      if (pendientes) { cuenta.textContent = `Terminando de subir ${pendientes}…`; while (pendientes) await new Promise((r) => setTimeout(r, 300)); }
      flujo.getTracks().forEach((t) => t.stop());
      capa.remove();
      await cargar();
    };
  }

  // Editor de una foto (modo tienda): girar, cambiar, ocultar, borrar, nombre/talla/precio
  function editor(cuarto, g, p) {
    let giroNuevo = p.giro || 0;
    const fondo = document.createElement("div");
    fondo.className = "datos-fondo";
    fondo.innerHTML = `<form class="datos editor">
      <div class="editor-foto"><img src="${esc(p.foto)}" alt=""></div>
      <div class="editor-botones">
        <button type="button" data-a="girar">↻ Girar</button>
        <label><input type="file" accept="image/*" hidden>🔄 Cambiar foto</label>
        <button type="button" data-a="ocultar">${p.oculta ? "👁 Mostrar" : "🙈 Ocultar"}</button>
        <button type="button" data-a="borrar" class="peligro">🗑 Borrar</button>
      </div>
      <label>Nombre (opcional) <input name="nombre" placeholder="Ej: Polera roja"></label>
      <div class="editor-fila"><label>Talla <input name="talla" placeholder="Ej: M"></label><label>Precio <input name="precio" placeholder="Ej: Bs 80"></label></div>
      <div class="datos-botones"><button type="button" class="cerrar">Cerrar</button><button>Guardar</button></div>
      <p class="datos-msj"></p></form>`;
    const f = fondo.querySelector("form"), img = f.querySelector(".editor-foto img"), msj = f.querySelector(".datos-msj");
    for (const k of ["nombre", "talla", "precio"]) f[k].value = p[k] || "";
    const pintar = () => (img.style.rotate = giroNuevo + "deg");
    pintar();
    const listo = async (texto) => { msj.textContent = texto; await cargar(); fondo.remove(); };
    const fallo = (e) => (msj.textContent = "No se pudo: " + e.message);
    f.querySelector("[data-a=girar]").onclick = () => { giroNuevo = (giroNuevo + 90) % 360; pintar(); };
    f.querySelector("[data-a=ocultar]").onclick = async () => {
      msj.textContent = "Guardando…";
      const { error } = await db.from("prendas").update({ oculta: !p.oculta }).eq("id", p.id);
      error ? fallo(error) : listo(p.oculta ? "Ahora se ve" : "Oculta para los clientes");
    };
    f.querySelector("[data-a=borrar]").onclick = async () => {
      if (!confirm("¿Borrar esta foto? No se puede deshacer.")) return;
      msj.textContent = "Borrando…";
      if (p.ruta) await db.storage.from(BALDE).remove([p.ruta]);
      const { error } = await db.from("prendas").delete().eq("id", p.id);
      error ? fallo(error) : listo("Borrada");
    };
    f.querySelector("input[type=file]").onchange = async (e) => {
      const archivo = e.target.files[0];
      if (!archivo) return;
      msj.textContent = "Cambiando foto…";
      try {
        const ruta = `${cuarto.clave}/${g.id}/${Date.now()}.webp`;
        const sub = await db.storage.from(BALDE).upload(ruta, await achicar(archivo), { contentType: "image/webp", cacheControl: "31536000" });
        if (sub.error) throw sub.error;
        const foto = db.storage.from(BALDE).getPublicUrl(ruta).data.publicUrl;
        const { error } = await db.from("prendas").update({ foto, ruta, giro: 0 }).eq("id", p.id);
        if (error) throw error;
        if (p.ruta) await db.storage.from(BALDE).remove([p.ruta]);
        listo("Foto cambiada");
      } catch (err) { fallo(err); }
    };
    f.querySelector(".cerrar").onclick = () => fondo.remove();
    f.onsubmit = async (e) => {
      e.preventDefault();
      msj.textContent = "Guardando…";
      const datos = Object.fromEntries(["nombre", "talla", "precio"].map((k) => [k, f[k].value.trim() || null]));
      datos.giro = giroNuevo;
      const { error } = await db.from("prendas").update(datos).eq("id", p.id);
      error ? fallo(error) : listo("Guardado");
    };
    document.body.append(fondo);
  }

  async function quitar(p) {
    if (!p || !confirm("¿Quitar esta foto del colgador?")) return;
    await db.storage.from(BALDE).remove([p.ruta]);
    const { error } = await db.from("prendas").delete().eq("id", p.id);
    if (error) alert("No se pudo quitar: " + error.message);
    await cargar();
  }

  // Formulario corto debajo de la foto: nombre, talla y precio (todo opcional)
  function editar(li, p) {
    if (li.querySelector("form")) return;
    const f = document.createElement("form");
    f.className = "descripcion";
    f.innerHTML = `<input name="nombre" placeholder="Nombre (ej: Vestido rosado)"><div><input name="talla" placeholder="Talla"><input name="precio" placeholder="Precio"></div><button>Guardar</button>`;
    for (const k of ["nombre", "talla", "precio"]) f[k].value = p[k] || "";
    f.onsubmit = async (e) => {
      e.preventDefault();
      f.querySelector("button").textContent = "Guardando…";
      const datos = Object.fromEntries(["nombre", "talla", "precio"].map((k) => [k, f[k].value.trim() || null]));
      const { error } = await db.from("prendas").update(datos).eq("id", p.id);
      if (error) { alert("No se pudo guardar: " + error.message); f.querySelector("button").textContent = "Guardar"; return; }
      await cargar();
    };
    li.append(f);
    f.nombre.focus();
  }

  // ---- Datos de la tienda (WhatsApp, TikTok, lives) guardados en Supabase ----
  const T = window.TIENDA;
  async function cargarAjustes() {
    if (!db) return;
    const { data } = await db.from("ajustes").select("datos").eq("id", 1).maybeSingle();
    const d = data?.datos || {};
    if (d.grupos) Object.assign(T.grupos, d.grupos);
    if (d.whatsapp !== undefined) T.whatsapp = d.whatsapp;
    if (d.cuentas) {
      // Cuentas guardadas por la señora + cuentas nuevas que se agreguen en config.js
      const clave = (c) => (c.red || "TikTok") + "|" + c.nombre;
      const nuevas = T.cuentas.filter((c) => !d.cuentas.some((g) => clave(g) === clave(c)));
      T.cuentas = [...d.cuentas, ...nuevas];
    }
    window.aplicarDatos?.();
  }

  // Fecha guardada -> valor para <input type="datetime-local"> (hora de Bolivia, -04:00)
  const aLocal = (iso) => (iso ? new Date(Date.parse(iso) - 4 * 3600000).toISOString().slice(0, 16) : "");
  const aIso = (v) => (v ? v + ":00-04:00" : "");

  function panelDatos() {
    const fondo = document.createElement("div");
    fondo.className = "datos-fondo";
    const c = T.cuentas || [];
    fondo.innerHTML = `<form class="datos">
      <h2>Datos de la tienda</h2>
      <label>WhatsApp de la tienda <input name="whatsapp" inputmode="tel" placeholder="Ej: 57751892"></label>
      <label>Grupo de WhatsApp · Mujer <input name="mujer" placeholder="https://chat.whatsapp.com/..."></label>
      <label>Grupo de WhatsApp · Hombre <input name="hombre" placeholder="https://chat.whatsapp.com/..."></label>
      ${c.map((x, i) => `<fieldset><legend>${esc(x.red || "TikTok")} · ${esc(x.nombre)}</legend>
        <label>Usuario (sin @) <input name="u${i}" placeholder="irmas.boutique.qu"></label>
        <label>Próximo live <input type="datetime-local" name="l${i}"></label>
        <button type="button" class="borrar-live" data-i="${i}">Sin live programado</button></fieldset>`).join("")}
      <div class="datos-botones"><button type="button" class="cerrar">Cancelar</button><button>Guardar</button></div>
      <p class="datos-msj"></p></form>`;
    const f = fondo.querySelector("form");
    f.whatsapp.value = T.whatsapp || "";
    f.mujer.value = T.grupos.mujer || "";
    f.hombre.value = T.grupos.hombre || "";
    c.forEach((x, i) => { f["u" + i].value = x.usuario || ""; f["l" + i].value = aLocal(x.live); });
    f.querySelectorAll(".borrar-live").forEach((b) => (b.onclick = () => (f["l" + b.dataset.i].value = "")));
    f.querySelector(".cerrar").onclick = () => fondo.remove();
    f.onsubmit = async (e) => {
      e.preventDefault();
      const datos = {
        whatsapp: f.whatsapp.value.trim(),
        grupos: { mujer: f.mujer.value.trim(), hombre: f.hombre.value.trim() },
        cuentas: c.map((x, i) => ({ ...x, usuario: f["u" + i].value.trim().replace(/^@/, ""), live: aIso(f["l" + i].value) })),
      };
      f.querySelector(".datos-msj").textContent = "Guardando…";
      const { error } = await db.from("ajustes").update({ datos }).eq("id", 1);
      if (error) { f.querySelector(".datos-msj").textContent = "No se pudo guardar: " + error.message; return; }
      await cargarAjustes();
      fondo.remove();
    };
    document.body.append(fondo);
  }

  // ---- Modo tienda (sesión iniciada en entrar-tienda.html) ----
  async function verSesion() {
    if (!db) return;
    const { data } = await db.auth.getSession();
    // Solo en la dirección de la señora (entrar-tienda.html -> ?modo=tienda), nunca en la del cliente
    admin = !!data.session && new URLSearchParams(location.search).get("modo") === "tienda";
    document.body.classList.toggle("modo-tienda", admin);
    let salir = document.getElementById("tienda-salir");
    if (admin && !salir) {
      salir = Object.assign(document.createElement("button"), { id: "tienda-salir", type: "button", className: "tienda-salir", textContent: "Salir", title: "Salir de modo tienda" });
      salir.onclick = async () => { await db.auth.signOut(); location.replace("index.html"); };
      document.querySelector(".tienda-barra").append(salir);
      // Botón fijo en toda la página: abrir la tienda o cambiar sus datos
      const barra = document.createElement("div");
      barra.className = "barra-tienda";
      barra.innerHTML = `<a href="#tienda/hombre">📷 Subir ropa</a><button type="button">⚙️ WhatsApp y redes</button>`;
      barra.querySelector("button").onclick = panelDatos;
      document.body.append(barra);
      cargar(); // vuelve a leer para incluir las fotos ocultas
    }
    mostrar();
  }

  addEventListener("hashchange", mostrar);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !caja.hidden && !document.querySelector(".camara, .grande")) location.hash = volver.getAttribute("href"); });
  mostrar();
  verSesion();
  cargar();
  cargarAjustes();
})();

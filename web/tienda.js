// ---------- Tienda: cuartos -> colgadores -> ropa ----------
// Rutas: #tienda/mujer  (lista de colgadores)   #tienda/mujer/1  (ropa del colgador 1)
// Si la tienda inició sesión (entrar-tienda.html), en cada colgador aparece "Agregar fotos" y una ✕ en cada foto.
(() => {
  const C = window.CATALOGO || {};
  const S = (window.TIENDA || {}).supabase || {};
  const db = S.url && S.clave && window.supabase ? window.supabase.createClient(S.url, S.clave) : null;
  const BALDE = "ropa";
  let admin = false;

  const caja = document.getElementById("tienda");
  const cuerpo = document.getElementById("tienda-cuerpo");
  const titulo = document.getElementById("tienda-titulo");
  const volver = document.getElementById("tienda-volver");
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // ---- Vistas ----
  function colgadores(clave, cuarto) {
    titulo.textContent = cuarto.titulo;
    volver.href = "#secciones";
    cuerpo.innerHTML = `<p class="tienda-ayuda">${admin ? "Toca un colgador para agregar o quitar fotos." : "Toca un colgador para ver la ropa que tiene."}</p><ul class="colgadores">${cuarto.colgadores.map((g, i) => `
      <li><a href="#tienda/${clave}/${i + 1}">
        <img src="${esc(g.foto)}" alt="${esc(g.nombre)}: ${esc(g.detalle)}" loading="lazy">
        <span><strong>${esc(g.nombre)}</strong><em>${esc(g.detalle)}</em><small>${g.ropa.length ? g.ropa.length + " fotos" : "Fotos pronto"}</small></span>
      </a></li>`).join("")}</ul>`;
  }

  function ropa(clave, cuarto, n) {
    const g = cuarto.colgadores[n - 1];
    if (!g) return colgadores(clave, cuarto);
    titulo.textContent = `${cuarto.titulo.replace("Cuarto de ", "")} · ${g.nombre}`;
    volver.href = `#tienda/${clave}`;
    const prendas = g.ropa.length || admin ? g.ropa : [{ foto: g.foto, nombre: "Vista del colgador" }];
    cuerpo.innerHTML = `<p class="tienda-ayuda">${esc(g.detalle)}${g.ropa.length || admin ? "" : " — pronto subiremos las fotos de cada prenda."}</p>
      <ul class="prendas">${admin ? `
        <li class="agregar">
          <label><input type="file" accept="image/*" capture="environment" hidden><b>📷</b>Tomar foto</label>
          <label><input type="file" accept="image/*" multiple hidden><b>🖼️</b>Subir de la galería</label>
        </li>` : ""}
        ${prendas.map((p, i) => `
        <li><img src="${esc(p.foto)}" alt="${esc(p.nombre || g.detalle)}" loading="lazy">
        ${admin && p.id ? `<button type="button" class="quitar" data-i="${i}" aria-label="Quitar esta foto">✕</button><button type="button" class="editar" data-i="${i}">✎ ${p.nombre || p.talla || p.precio ? "Editar" : "Poner descripción"}</button>` : ""}
        ${p.nombre || p.precio || p.talla ? `<p><b>${esc(p.nombre)}</b>${p.talla ? ` · Talla ${esc(p.talla)}` : ""}${p.precio ? ` · ${esc(p.precio)}` : ""}</p>` : ""}</li>`).join("")}</ul>
      <p class="tienda-ayuda" id="tienda-msj"></p>`;
    if (!admin) return;
    cuerpo.querySelectorAll(".agregar input").forEach((inp) => (inp.onchange = (e) => subir(clave, n, g, [...e.target.files])));
    cuerpo.querySelectorAll(".quitar").forEach((b) => (b.onclick = () => quitar(g, g.ropa[b.dataset.i])));
    cuerpo.querySelectorAll(".editar").forEach((b) => (b.onclick = () => editar(b.closest("li"), g.ropa[b.dataset.i])));
  }

  function mostrar() {
    const [ruta, clave, n] = location.hash.slice(1).split("/");
    const cuarto = C[clave];
    if (ruta !== "tienda" || !cuarto) {
      if (!caja.hidden) { caja.hidden = true; document.body.classList.remove("con-tienda"); }
      return;
    }
    caja.querySelectorAll("[data-cuarto]").forEach((a) => a.setAttribute("aria-current", a.dataset.cuarto === clave ? "page" : "false"));
    n ? ropa(clave, cuarto, Number(n)) : colgadores(clave, cuarto);
    caja.hidden = false;
    document.body.classList.add("con-tienda");
  }

  // ---- Fotos guardadas en Supabase ----
  async function cargar() {
    if (!db) return;
    const { data, error } = await db.from("prendas").select("*").order("creado", { ascending: false });
    if (error) return console.warn("No se pudo leer el catálogo:", error.message);
    for (const cuarto of Object.values(C)) for (const g of cuarto.colgadores) g.ropa = g.ropa.filter((p) => !p.id);
    for (const p of data) C[p.cuarto]?.colgadores[p.colgador - 1]?.ropa.push(p);
    mostrar();
  }

  // Achica la foto en el celular (máx. 1200 px, WebP) antes de subirla
  async function achicar(archivo) {
    const img = await createImageBitmap(archivo);
    const k = Math.min(1, 1200 / Math.max(img.width, img.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(img.width * k);
    lienzo.height = Math.round(img.height * k);
    lienzo.getContext("2d").drawImage(img, 0, 0, lienzo.width, lienzo.height);
    return new Promise((r) => lienzo.toBlob(r, "image/webp", 0.82));
  }

  async function subir(clave, n, g, archivos) {
    const msj = () => document.getElementById("tienda-msj");
    let ok = 0;
    for (const [i, archivo] of archivos.entries()) {
      msj().textContent = `Subiendo foto ${i + 1} de ${archivos.length}…`;
      try {
        const ruta = `${clave}/colgador-${n}/${Date.now()}-${i}.webp`;
        const sub = await db.storage.from(BALDE).upload(ruta, await achicar(archivo), { contentType: "image/webp" });
        if (sub.error) throw sub.error;
        const foto = db.storage.from(BALDE).getPublicUrl(ruta).data.publicUrl;
        const ins = await db.from("prendas").insert({ cuarto: clave, colgador: n, foto, ruta });
        if (ins.error) throw ins.error;
        ok++;
      } catch (err) {
        alert(`No se pudo subir la foto ${i + 1}: ${err.message}`);
      }
    }
    await cargar();
    if (msj()) msj().textContent = ok ? `¡Listo! ${ok} foto(s) agregada(s).` : "";
  }

  async function quitar(g, p) {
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
      salir = Object.assign(document.createElement("button"), { id: "tienda-salir", type: "button", className: "tienda-salir", textContent: "Salir de modo tienda" });
      salir.onclick = async () => { await db.auth.signOut(); location.replace("index.html"); };
      document.querySelector(".tienda-barra").append(salir);
      // Botón fijo en toda la página: abrir la tienda o cambiar sus datos
      const barra = document.createElement("div");
      barra.className = "barra-tienda";
      barra.innerHTML = `<a href="#tienda/mujer">📷 Subir ropa</a><button type="button">⚙️ WhatsApp y redes</button>`;
      barra.querySelector("button").onclick = panelDatos;
      document.body.append(barra);
    }
    mostrar();
  }

  addEventListener("hashchange", mostrar);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !caja.hidden) location.hash = volver.getAttribute("href"); });
  mostrar();
  verSesion();
  cargar();
  cargarAjustes();
})();

const T = window.TIENDA;
const $ = (s) => document.querySelector(s);
const todos = (s) => document.querySelectorAll(s);
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Datos de la tienda (se vuelven a aplicar si la tienda los cambia) ----------
const enlazar = (a, url) => Object.assign(a, { href: url || "", target: "_blank", rel: "noopener", hidden: !url });
function aplicarDatos() {
  todos("[data-grupo]").forEach((a) => enlazar(a, T.grupos[a.dataset.grupo]));
  if (T.ciudad) {
    $("#ciudad").textContent = `${T.ciudad} · Envíos a domicilio`;
    $("#ciudad").hidden = false;
  }
  enlazar($("#pie-clapper"), T.clapper);
  const principal = T.cuentas?.[0]?.usuario ? "https://www.tiktok.com/@" + T.cuentas[0].usuario : T.tiktok;
  enlazar($("#pie-tiktok"), principal);
  if ($("#boton-live")) enlazar($("#boton-live"), principal);
  const wa = String(T.whatsapp || "").replace(/\D/g, "");
  const waUrl = wa && "https://wa.me/" + (wa.length === 8 ? "591" + wa : wa);
  enlazar($("#pie-whatsapp"), waUrl);
  todos("[data-whatsapp]").forEach((a) => {
    enlazar(a, waUrl);
    if (a.classList.contains("boton")) a.textContent = "WhatsApp " + wa.slice(-8).replace(/(\d{4})(\d{4})/, "$1 $2");
  });
  armarCuentas();
}

// Ubicación: mapa de Google (sin clave) con vista de calles o de satélite
const { lat, lng, enlace } = T.mapa;
const verMapa = (vista) => {
  $("#mapa").src = `https://maps.google.com/maps?q=${lat},${lng}&z=18&t=${vista}&hl=es&output=embed`;
  todos("[data-vista]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.vista === vista));
};
todos("[data-vista]").forEach((b) => b.addEventListener("click", () => verMapa(b.dataset.vista)));
verMapa("m");
$("#como-llegar").href = enlace;

// Cuenta regresiva: solo si hay una fecha futura
const fecha = Date.parse(T.proximoLive);
if (fecha > Date.now()) {
  const caja = $("#cuenta");
  const pintar = () => {
    const s = Math.max(0, Math.floor((fecha - Date.now()) / 1000));
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) caja.querySelector(`[data-c="${k}"]`).textContent = v[k];
  };
  pintar();
  setInterval(pintar, 1000);
  caja.hidden = false;
}

// ---------- Cuentas de TikTok y aviso de lives ----------
let cuentas = [];
function armarCuentas() {
  $("#cuentas").innerHTML = "";
  cuentas = (T.cuentas || []).filter((c) => c.usuario).map((c) => {
  const li = document.createElement("li");
  li.innerHTML = `<div><b></b><small></small></div><p class="estado"></p><a class="boton linea" target="_blank" rel="noopener"></a>`;
  li.querySelector("b").textContent = c.nombre;
  const red = c.red || "TikTok";
  li.querySelector("small").textContent = red + " · @" + c.usuario + (c.detalle ? " · " + c.detalle : "");
  $("#cuentas").append(li);
  // TikTok: el live está en /live. Clapper: el live se ve en el mismo perfil.
  const url = red === "Clapper" ? "https://clapperapp.com/" + c.usuario : "https://www.tiktok.com/@" + c.usuario;
  return { ...c, red, li, inicio: Date.parse(c.live), url, urlLive: red === "Clapper" ? url : url + "/live" };
  });
  revisarLives();
}
const faltan = (ms) => {
  const m = Math.ceil(ms / 60000), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24;
  return d ? `${d} d ${h} h` : h ? `${h} h ${m % 60} min` : `${m} min`;
};
function revisarLives() {
  const ahora = Date.now();
  const enVivo = [];
  for (const c of cuentas) {
    const fin = c.inicio + (c.horas || 3) * 3600000;
    const vivo = c.inicio <= ahora && ahora < fin;
    const pronto = c.inicio > ahora;
    const a = c.li.querySelector("a");
    c.li.classList.toggle("vivo", vivo);
    c.li.querySelector(".estado").textContent = vivo ? "● EN VIVO AHORA" : pronto
      ? "Próximo live: " + new Date(c.inicio).toLocaleString("es-BO", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) + " (en " + faltan(c.inicio - ahora) + ")"
      : "Síguenos para enterarte del próximo live";
    a.href = vivo ? c.urlLive : c.url;
    a.textContent = vivo ? "Entrar al live" : "Seguir en " + c.red;
    if (vivo) enVivo.push(c);
  }
  const aviso = $("#aviso-live");
  aviso.hidden = !enVivo.length;
  if (enVivo.length) {
    aviso.href = enVivo[0].urlLive;
    aviso.textContent = "● " + enVivo.map((c) => `${c.nombre} (${c.red})`).join(" y ") + (enVivo.length > 1 ? " están" : " está") + " en vivo — Entrar";
  }
}
aplicarDatos();
window.aplicarDatos = aplicarDatos;
setInterval(revisarLives, 30000);

// La cinta de marcas se duplica para que no tenga corte
const lista = $(".cinta ul");
const copia = lista.cloneNode(true);
copia.setAttribute("aria-hidden", "true");
lista.after(copia);

// ---------- Aparición al bajar ----------
const ojo = new IntersectionObserver(
  (es) => es.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("visto");
      ojo.unobserve(e.target);
    }
  }),
  { threshold: 0.12 },
);
todos("[data-aparece]").forEach((el) => ojo.observe(el));

// ---------- Carrusel ----------
todos("[data-mover]").forEach((b) =>
  b.addEventListener("click", () => {
    const c = $("#carrusel");
    c.scrollBy({ left: Number(b.dataset.mover) * c.firstElementChild.offsetWidth, behavior: calmo ? "auto" : "smooth" });
  }),
);

// ---------- Profundidad en la portada ----------
if (!calmo) {
  addEventListener("scroll", () => {
    if (scrollY < innerHeight) $("#portada-fondo").style.setProperty("--paralaje", `${scrollY * 0.3}px`);
  }, { passive: true });
}

// El botón flotante se cierra al elegir un grupo o al tocar fuera
addEventListener("click", (e) => {
  const menu = $("#flotante");
  if (menu.open && (!menu.contains(e.target) || e.target.closest("a"))) menu.open = false;
});

// ---------- Intro: logo -> letrero de la tienda -> puertas ----------
const intro = $("#intro");
const video = $("#intro-video");
const logo = $("#intro-logo");
const velo = $("#intro-velo");
// Dónde está el letrero en el primer cuadro del video (fracciones del cuadro 9:16)
const LETRERO = { x: 0.4903, y: 0.2148, ancho: 0.46 };
let cerrada = false;

function cerrar() {
  if (cerrada) return;
  cerrada = true;
  intro.classList.add("fuera");
  document.body.classList.remove("con-intro");
  $("#inicio").classList.add("lista");
  setTimeout(() => { video.pause(); intro.remove(); }, 850);
}

function letreroEnPantalla() {
  const r = video.getBoundingClientRect();
  const escala = Math.max(r.width / 720, r.height / 1280);
  const ancho = 720 * escala;
  const alto = 1280 * escala;
  return {
    x: r.left + (r.width - ancho) / 2 + ancho * LETRERO.x,
    y: r.top + (r.height - alto) / 2 + alto * LETRERO.y,
    ancho: ancho * LETRERO.ancho,
  };
}

async function presentar() {
  // 1. El logo se "escribe" de izquierda a derecha
  logo.animate(
    [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }],
    { duration: 1400, easing: "ease-in-out", fill: "forwards" },
  );
  const listo = new Promise((r) => {
    if (video.readyState >= 3) r(true);
    video.addEventListener("canplay", () => r(true), { once: true });
    video.addEventListener("error", () => r(false), { once: true });
  });
  const [puede] = await Promise.all([Promise.race([listo, esperar(5000).then(() => false)]), esperar(1900)]);
  if (cerrada) return;
  if (!puede) return cerrar(); // conexión lenta o video no disponible

  // 2. El logo sube hasta quedar donde está el letrero
  const fin = letreroEnPantalla();
  const dx = fin.x - innerWidth / 2;
  const dy = fin.y - innerHeight / 2;
  logo.animate(
    [{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${fin.ancho / logo.offsetWidth})` }],
    { duration: 1200, easing: "cubic-bezier(0.6, 0, 0.2, 1)", fill: "forwards" },
  );
  velo.style.opacity = 0;
  await esperar(1250);
  if (cerrada) return;

  // 3. Se abren las puertas
  logo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: "forwards" });
  video.addEventListener("ended", cerrar, { once: true });
  try {
    await video.play();
  } catch {
    return cerrar();
  }
  setTimeout(cerrar, 9000); // por si el video se queda trabado
}

$("#saltar").addEventListener("click", cerrar);
if (calmo || location.hash.startsWith("#tienda")) cerrar();
else presentar();

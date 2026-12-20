// Datos de la tienda. Se cambian aquí, sin tocar el resto de la página.
window.TIENDA = {
  // Supabase: donde se guardan las fotos que sube la señora desde entrar-tienda.html
  // (Supabase > Project Settings > API: "Project URL" y la clave "anon public")
  supabase: { url: "https://qquylgydhtokjdvahybt.supabase.co", clave: "sb_publishable_Wd4fIJb88edM5uGTUJV_-A_oCr1d4YT" },
  grupos: { // enlaces de invitación a los grupos de WhatsApp
    mujer: "https://chat.whatsapp.com/Eny8CO8XdTX1kQK2PLzl8U",
    hombre: "https://chat.whatsapp.com/Eludcm7X2Ad404vzCRs1vh",
  },
  tiktok: "https://www.tiktok.com/@irmas.boutique.qu", // cuenta principal (botón del live y pie)
  // Todas las cuentas de TikTok. Para avisar un live, pon la fecha y hora en "live".
  // Formato: "2026-12-21T19:00:00-04:00" (hora de Bolivia). Vacío = sin live programado.
  // Durante "horas" desde esa hora, la página muestra "EN VIVO AHORA".
  cuentas: [
    { nombre: "Irma's Boutique", usuario: "irmas.boutique.qu", detalle: "Ropa de hombre, mujer y niño", live: "", horas: 3 },
    { nombre: "Irma's Accesorios", usuario: "irmas.accesorios", detalle: "Accesorios", live: "", horas: 3 },
    { nombre: "Irma's Boutique", red: "Clapper", usuario: "Adriana8365795", detalle: "Lives en Clapper", live: "", horas: 3 },
  ],
  clapper: "https://clapperapp.com/Adriana8365795",
  whatsapp: "57751892", // número de WhatsApp de la tienda
  ciudad: "Quillacollo, Cochabamba",
  mapa: { lat: -17.39988, lng: -66.265342, enlace: "https://maps.app.goo.gl/ytKUg3pUW1z5DfR39" },
  proximoLive: "",// ejemplo: "2026-12-20T19:00:00-04:00". Vacío = sin cuenta regresiva
};

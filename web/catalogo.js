// Catálogo de la tienda: 2 cuartos (mujer y hombre), cada uno con sus colgadores.
// Para cada colgador:
//   foto:  foto del colgador completo (la que se ve en la lista)
//   ropa:  fotos de las prendas que hay en ese colgador (se ven al abrirlo)
//          cada prenda: { foto: "ruta", nombre: "texto opcional", precio: "opcional", talla: "opcional" }
// Las fotos van en assets/catalogo/<cuarto>/colgador-N/
window.CATALOGO = {
  mujer: {
    titulo: "Cuarto de Mujer",
    colgadores: [
      { nombre: "Colgador 1", detalle: "Tops, blusas y shorts", foto: "assets/catalogo/mujer/colgador-1/colgador.webp", ropa: [] },
      { nombre: "Colgador 2", detalle: "Vestidos", foto: "assets/catalogo/mujer/colgador-2/colgador.webp", ropa: [] },
    ],
  },
  hombre: {
    titulo: "Cuarto de Hombre",
    colgadores: [
      { nombre: "Colgador 1", detalle: "Jeans y pantalones", foto: "assets/catalogo/hombre/colgador-1/colgador.webp", ropa: [] },
      { nombre: "Colgador 2", detalle: "Buzos y poleras", foto: "assets/catalogo/hombre/colgador-2/colgador.webp", ropa: [] },
      { nombre: "Colgador 3", detalle: "Bermudas y poleras", foto: "assets/catalogo/hombre/colgador-3/colgador.webp", ropa: [] },
      { nombre: "Colgador 4", detalle: "Abrigos y chamarras", foto: "assets/catalogo/hombre/colgador-4/colgador.webp", ropa: [] },
      { nombre: "Colgador 5", detalle: "Poleras básicas", foto: "assets/catalogo/hombre/colgador-5/colgador.webp", ropa: [] },
      { nombre: "Colgador 6", detalle: "Buzos y joggers", foto: "assets/catalogo/hombre/colgador-6/colgador.webp", ropa: [] },
    ],
  },
  ninos: {
    titulo: "Cuarto de Niños",
    colgadores: [
      { nombre: "Colgador 1", detalle: "Ropa de niños", foto: "assets/catalogo/ninos/colgador-1/05.webp", ropa: [
        { foto: "assets/catalogo/ninos/colgador-1/01.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/02.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/03.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/04.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/05.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/06.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/07.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/08.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/09.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/10.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/11.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/12.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/13.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/14.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/15.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/16.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/17.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/18.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/19.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/20.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/21.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/22.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/23.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/24.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/25.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/26.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/27.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/28.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/29.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/30.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/31.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/32.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/33.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/34.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/35.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/36.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/37.webp" },
        { foto: "assets/catalogo/ninos/colgador-1/38.webp" },
      ] },
    ],
  },
};

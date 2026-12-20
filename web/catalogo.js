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
};

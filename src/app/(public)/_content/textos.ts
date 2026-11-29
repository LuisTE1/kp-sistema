/**
 * Textos de la página pública. Fuente: docs/design/landing-reference.html
 * (solo su contenido; el diseño visual de ese archivo no se usa).
 * Mayúscula solo en la primera palabra de títulos y botones.
 */

/** Zona de reparto. Única fuente: toda mención de zona usa esta constante. */
export const zonaDeReparto = "Nasca, Palpa, Marcona, Acarí y Chala";

/** Presentaciones a la venta (litros). */
export const presentaciones = ["20 L", "7 L"] as const;

export const sitio = {
  titulo: "K&P | Agua de mesa",
  descripcion: `Agua de mesa K&P en presentaciones de 20 L y 7 L, con reparto en ${zonaDeReparto}. Pide por WhatsApp.`,
} as const;

export const encabezado = {
  marca: "K&P",
  marcaEtiqueta: "K&P, ir al inicio",
  linea: "Agua de mesa",
  navEtiqueta: "Secciones",
  enlaces: [
    { href: "#como-pedir", texto: "Cómo pedir" },
    { href: "#promociones", texto: "Promociones" },
    { href: "#prueba-gratis", texto: "Prueba gratis" },
    { href: "#partner", texto: "Sé partner" },
  ],
  boton: "Pedir por WhatsApp",
} as const;

export const heroe = {
  titulo: "El agua que llega hasta tu hogar",
  texto: `Pureza que se siente. Reparto en ${zonaDeReparto}.`,
  botonPedido: "Pedir mi agua",
  botonPrueba: "Probar gratis",
} as const;

export const comoPedir = {
  titulo: "Pedir es muy simple",
  boton: "Hacer mi pedido",
  pasos: [
    {
      titulo: "Escríbenos o llámanos",
      texto:
        "Por WhatsApp o llamada, dinos cuántos bidones necesitas y tu dirección.",
    },
    {
      titulo: "Coordinamos la entrega",
      texto: "Te confirmamos la hora y quién te lleva tu pedido.",
    },
    {
      titulo: "Recibe tu agua en casa",
      texto: "Paga en efectivo, Yape o Plin. Tu recarga llega hasta tu hogar.",
    },
  ],
} as const;

export const promociones = {
  titulo: "Promociones que enamoran",
  diezMasUno: {
    pagas: "10",
    gratis: "1",
    etiqueta: "gratis",
    texto: "Por cada 10 recargas, una gratis.",
    boton: "Quiero la promoción",
  },
  recarga: {
    titulo: "Recarga de bidón",
    texto: "Agua de mesa K&P entregada en tu hogar.",
    presentaciones: "Presentaciones",
    boton: "Pedir una recarga",
  },
  empresas: {
    titulo: "K&P Empresas",
    texto:
      "Atención especial a restaurantes, oficinas y negocios. Con consumo continuo, te prestamos un dispensador de agua fría y caliente.",
    boton: "Escribir a K&P Empresas",
  },
  recomienda: {
    titulo: "K&P Recomienda",
    texto:
      "Recomienda K&P a tus conocidos y gana beneficios cuando compren su primera recarga.",
    boton: "Quiero recomendar",
  },
} as const;

export const pruebaGratis = {
  titulo: "Prueba nuestra agua gratis",
  /** Con puntos publicados (hay mapa). */
  textoConMapa:
    "Busca un dispensador K&P en el mapa, escanea su código QR y toma tu vaso de agua fría o caliente.",
  /** Sin puntos publicados todavía (no hay mapa). */
  textoSinMapa:
    "Busca un dispensador K&P, escanea su código QR y toma tu vaso de agua fría o caliente.",
  proximamente: {
    titulo: "Próximamente",
    texto: "Muy pronto verás aquí los puntos de prueba.",
  },
  mapaEtiqueta: "Mapa esquemático de los puntos de prueba K&P",
  boton: "Pedir mi prueba gratis",
  nota: "Una prueba gratis por persona. Usaremos tus datos solo para contactarte sobre tu prueba o tu pedido.",
} as const;

export const partner = {
  titulo: "¿Tienes un negocio? Sé partner de K&P",
  texto:
    "Si compras agua de forma continua, te prestamos un dispensador con agua fría y caliente para tus clientes y trabajadores. Escríbenos y vemos las condiciones.",
  boton: "Quiero ser partner",
} as const;

export const pie = {
  lema: "Salud y bienestar en cada gota",
  valores: ["Calidad", "Confianza", "Bienestar"],
  descripcion: "Distribuidora de agua de mesa",
  zona: `Reparto en ${zonaDeReparto}`,
  cierre: "K&P, siempre contigo",
  boton: "Pedir por WhatsApp",
  /**
   * Pendiente de confirmar por la dueña: la referencia trae dos números,
   * pero no se publica ninguno hasta confirmarlos. Formato: solo dígitos,
   * 9 cifras (p. ej. "9xxxxxxxx"). Vacío = no se muestra la línea.
   */
  telefonos: [] as string[],
} as const;

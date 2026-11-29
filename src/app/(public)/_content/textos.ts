/**
 * Textos de la página pública. Fuente: docs/design/landing-reference.html
 * (solo su contenido; el diseño visual de ese archivo no se usa).
 * Mayúscula solo en la primera palabra de títulos y botones.
 *
 * Los datos del negocio (zonas, precios, horario, pagos…) no se escriben
 * aquí: se leen de negocio.ts con publicar(), así que un dato sin confirmar
 * nunca llega a un texto.
 */
import { formatearSoles } from "./precios";
import { listaO, listaY, litros, negocio, publicar } from "./negocio";

// ---------- Datos publicados (null si no están confirmados) ----------

const zonas = publicar(negocio.zonas);
const litrosPublicados = publicar(negocio.presentaciones) ?? [];
const pagos = publicar(negocio.pagos);
const anios = publicar(negocio.aniosMinimos);
const horario = publicar(negocio.horario);
const atendemos = publicar(negocio.atendemos);
const dispensador = publicar(negocio.dispensador);
const telefono = publicar(negocio.telefonoLlamadas);

/** "Nasca, Palpa, Marcona, Acarí y Chala", o null. */
export const zonaDeReparto = zonas ? listaY(zonas) : null;

/** Presentaciones con su precio publicado (o null si está pendiente). */
export const presentaciones = litrosPublicados.map((l) => {
  const centimos = publicar(negocio.precios[l]);
  return {
    litros: litros(l),
    precio: centimos === null ? null : formatearSoles(centimos),
  };
});

/** "Paga en efectivo, Yape o Plin.", o null. */
const formasDePago = pagos ? `Paga en ${listaO(pagos)}.` : null;

// ---------- Secciones ----------

export const sitio = {
  titulo: "K&P | Agua de mesa",
  descripcion: [
    "Agua de mesa K&P",
    presentaciones.length > 0 &&
      ` en presentaciones de ${listaY(presentaciones.map((p) => p.litros))}`,
    zonaDeReparto && `, con reparto en ${zonaDeReparto}`,
    ". Pide por WhatsApp.",
  ]
    .filter(Boolean)
    .join(""),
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
  texto: zonaDeReparto
    ? `Pureza que se siente. Reparto en ${zonaDeReparto}.`
    : "Pureza que se siente.",
  botonPedido: "Pedir mi agua",
  botonPrueba: "Probar gratis",
} as const;

/** Franja de confianza bajo el héroe: solo los datos confirmados. */
export const confianza = {
  etiqueta: "Por qué pedir a K&P",
  datos: [
    anios !== null && `Más de ${anios} años repartiendo agua`,
    publicar(negocio.entregaGratis) && "Entrega gratis",
    horario,
  ].filter((d): d is string => typeof d === "string"),
};

export const comoPedir = {
  titulo: "Pedir es muy simple",
  boton: "Hacer mi pedido",
  pasos: [
    {
      titulo: "Escríbenos por WhatsApp",
      texto: "Dinos cuántos bidones necesitas y tu dirección.",
    },
    {
      titulo: "Coordinamos la entrega",
      texto: "Te confirmamos la hora y quién te lleva tu pedido.",
    },
    {
      titulo: "Recibe tu agua en casa",
      texto: [formasDePago, "Tu recarga llega hasta tu hogar."].filter(Boolean).join(" "),
    },
  ],
};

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
    tablaEtiqueta: "Presentaciones y precios",
    columnaLitros: "Presentación",
    columnaPrecio: "Precio",
    precioPendiente: "Pregunta el precio",
    pagos: formasDePago,
    boton: "Pedir una recarga",
  },
  empresas: {
    titulo: "K&P Empresas",
    texto: [
      atendemos && `Atendemos ${listaY(atendemos)}.`,
      dispensador
        ? `Con consumo continuo, te prestamos un dispensador de agua fría y caliente, ${dispensador}.`
        : null,
    ]
      .filter(Boolean)
      .join(" "),
    boton: "Escribir a K&P Empresas",
  },
  recomienda: {
    titulo: "K&P Recomienda",
    texto: "Recomienda K&P a tus conocidos.",
    nota: "Solo mayores de edad.",
    boton: "Pregúntanos cómo",
  },
};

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
  texto: dispensador
    ? `Si compras agua de forma continua, te prestamos un dispensador con agua fría y caliente para tus clientes y trabajadores, ${dispensador}. Escríbenos y vemos las condiciones.`
    : "Si compras agua de forma continua, escríbenos y vemos las condiciones.",
  boton: "Quiero ser partner",
};

export const pie = {
  lema: "Salud y bienestar en cada gota",
  valores: ["Calidad", "Confianza", "Bienestar"],
  descripcion: "Distribuidora de agua de mesa",
  zona: zonaDeReparto ? `Reparto en ${zonaDeReparto}` : null,
  horario,
  cierre: "K&P, siempre contigo",
  boton: "Pedir por WhatsApp",
  /** Teléfono de llamadas: solo si está confirmado en negocio.ts. */
  telefono,
  telefonoEtiqueta: "Llamadas",
};

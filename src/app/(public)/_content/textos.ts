/**
 * Textos de la página pública. Fuente: docs/design/landing-reference.html
 * (solo su contenido; el diseño visual de ese archivo no se usa).
 * Mayúscula solo en la primera palabra de títulos y botones.
 *
 * Los datos del negocio (zonas, precios, horario, pagos…) no se escriben
 * aquí: se leen de negocio.ts con publicar(), así que un dato sin confirmar
 * nunca llega a un texto.
 */
import type { DatosPedido } from "../_components/pedido/FormularioPedido";
import type { DatosHoja } from "./envio";
import { leerHorario } from "./estadoHorario";
import { mensajes } from "./mensajes";
import { listaO, listaY, negocio, productosPublicados, publicar } from "./negocio";
import { textosPedido } from "./textosPedido";
import { mostrarPruebaGratis } from "./visibles";

// ---------- Datos publicados (null si no están confirmados) ----------

const zonas = publicar(negocio.zonas);
const pagos = publicar(negocio.pagos);
const horario = publicar(negocio.horario);
const anios = publicar(negocio.aniosMinimos);
const dispensador = publicar(negocio.dispensador);
const telefono = publicar(negocio.telefonoLlamadas);

/** "Nasca, Palpa, Marcona, Acarí y Chala", o null. */
export const zonaDeReparto = zonas ? listaY(zonas) : null;

const productos = productosPublicados();
/** "bidón de 20 L": los nombres, para escribirlos dentro de una frase. */
const nombresDeProductos = productos.map((p) => p.nombre.charAt(0).toLowerCase() + p.nombre.slice(1));

/** "Efectivo, Yape o Plin", o undefined. */
const formasDePago = pagos ? listaO(pagos).replace(/^./, (c) => c.toUpperCase()) : undefined;

// ---------- Secciones ----------

export const sitio = {
  titulo: "K&P | Agua de mesa",
  descripcion: [
    "Agua de mesa K&P",
    nombresDeProductos.length > 0 && ` en ${listaY(nombresDeProductos)}`,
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
    // "Pedir" lleva al formulario.
    { href: "#pedir", texto: "Pedir" },
    { href: "#promos", texto: "Promociones" },
    ...(mostrarPruebaGratis ? [{ href: "#prueba-gratis", texto: "Prueba gratis" }] : []),
    { href: "#alianzas", texto: "Alianzas" },
  ],
  /** Botón del menú de teléfono: se leen juntos. */
  botonCorto: "Pedir",
  botonResto: "por WhatsApp",
  abrirMenu: "Abrir menú",
  cerrarMenu: "Cerrar menú",
} as const;

export const heroe = {
  titulo: "El agua que llega hasta tu hogar",
  texto: zonaDeReparto
    ? `Pureza que se siente. Reparto en ${zonaDeReparto}.`
    : "Pureza que se siente.",
  botonPedido: "Pedir mi agua",
  destinoPedido: "#pedir",
  botonPrueba: "Probar gratis",
  /* null si no están confirmados. "antiguedad" ya no sale en la portada: queda
   * para otra sección. */
  antiguedad: anios !== null ? `Más de ${anios} años repartiendo agua` : null,
  entrega: publicar(negocio.entregaGratis) ? "Entrega gratis" : null,
  horario: horario ? leerHorario(horario) : null,
} as const;

export const comoPedir: {
  titulo: string;
  pasos: { titulo: string; texto?: string; nota?: string }[];
} = {
  titulo: "Pedir es muy simple",
  // Los mismos momentos que el formulario.
  pasos: [
    { titulo: "Completa tus datos y elige tu producto" },
    {
      titulo: "Comparte tu ubicación",
      texto: "Usa tu ubicación y envíala también por WhatsApp",
      nota: textosPedido.importante,
    },
    { titulo: "Elige cómo pagas", texto: formasDePago },
    { titulo: "Envía tu pedido y recibe tu agua en casa" },
  ],
};

/** Lo que el formulario de pedido necesita en el navegador, y nada más. */
export const datosPedido: DatosPedido = {
  productos: productos.map(({ id, nombre, precio }) => ({ id, nombre, precio })),
  reparto: zonaDeReparto,
  pagos: (pagos ?? []).map((id) => ({
    id,
    numero: id === "efectivo" ? null : publicar(negocio.numerosDePago[id]),
  })),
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

export const alianzas = {
  // Las mayúsculas del eyebrow las pone el CSS.
  eyebrow: "Alianzas comerciales",
  titulo: "Negocios que se unen a K&P",
  subtitulo:
    "Compra o consume en nuestros aliados y recibe beneficios junto a tu recarga de agua.",
  comoLlegar: "Cómo llegar",
  saludo: mensajes.saludoAliado,
  nuevaPestana: "(se abre en otra pestaña)",
};

const camposDeNegocio: DatosHoja["campos"] = [
  { id: "nombre", etiqueta: "Nombre", autoComplete: "name" },
  { id: "negocio", etiqueta: "Negocio", autoComplete: "organization" },
];

/** Las dos invitaciones a negocios; sus hojas terminan en WhatsApp. */
export const serAliado = {
  titulo: "¿Quieres ser aliado?",
  texto: "Súmate a K&P y aparece en nuestra página con un beneficio para nuestros clientes.",
  boton: "Quiero ser aliado",
  hoja: { titulo: "Ser aliado", campos: camposDeNegocio, plantilla: mensajes.serAliado },
} satisfies { hoja: DatosHoja } & Record<string, unknown>;

export const pedirDispensador = {
  titulo: "¿Quieres un dispensador?",
  texto: dispensador
    ? `Si compras agua de forma continua, te prestamos un dispensador con agua fría y caliente para tus clientes y trabajadores, ${dispensador}.`
    : "Si compras agua de forma continua, escríbenos y vemos las condiciones.",
  boton: "Quiero un dispensador",
  hoja: { titulo: "Dispensador", campos: camposDeNegocio, plantilla: mensajes.dispensador },
} satisfies { hoja: DatosHoja } & Record<string, unknown>;

export const pie = {
  lema: "Salud y bienestar en cada gota",
  valores: ["Calidad", "Confianza", "Bienestar"],
  descripcion: "Distribuidora de agua de mesa",
  zona: zonaDeReparto ? `Reparto en ${zonaDeReparto}` : null,
  horario,
  desarrollado: "Desarrollado por",
  nuevaPestana: "(se abre en otra pestaña)",
  /** Teléfono de llamadas: solo si está confirmado en negocio.ts. */
  telefono,
  telefonoEtiqueta: "Llamadas",
};

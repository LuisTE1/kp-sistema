/**
 * Promociones. Solo para el servidor: se leen únicamente con `getPromociones()`.
 * Hoy es este archivo; mañana será la base de datos de sistema_kp. Ningún
 * componente de navegador debe importar valores de aquí (lo no confirmado
 * terminaría dentro del JavaScript público).
 *
 * Se muestra una promo si está activa, confirmada y no vencida, en el orden de
 * `orden`. En desarrollo también se ven las que faltan confirmar (el build las
 * lista: ver pendientes.ts). Una alianza necesita además que su aliado esté
 * confirmado.
 */
import { type Aliado, getAliados } from "./aliados";
import type { Campo, DatosHoja } from "./envio";
import type { Imagen } from "./fotos";
import { formatearSoles } from "./precios";
import { estaVencida, terminaEn, type Vigencia } from "./vigencia";

type PromoBase = {
  id: string;
  titulo: string;
  descripcion: string;
  destacado?: { grande: string; pequeno: string };
  extra?: string;
  /** Opcional. El archivo va en public/promos/. */
  imagen?: Imagen;
  /** Condiciones de la promo; solo se muestran las confirmadas. */
  condiciones?: readonly { texto: string; confirmado: boolean }[];
  vigencia: Vigencia;
  activa: boolean;
  orden: number;
  confirmado: boolean;
  /** Texto del botón de la tarjeta. */
  cta: string;
  campos: readonly Campo[];
  /** Lo que llega escrito en el WhatsApp de K&P. */
  mensaje: string;
};

export type Promo = PromoBase &
  (
    | { tipo: "simple" }
    | {
        tipo: "alianza";
        aliadoId: string;
        /** Si la promo no los dice, valen los del aliado. */
        servicios?: readonly { nombre: string; confirmado: boolean }[];
      }
  );

export const CAMPOS_POR_DEFECTO: readonly Campo[] = [
  { id: "nombre", etiqueta: "Nombre", autoComplete: "given-name" },
  { id: "apellido", etiqueta: "Apellido", autoComplete: "family-name" },
];

const MENSAJE_SIMPLE = "Hola K&P, soy {nombre} {apellido}. Quiero la promoción: {titulo}.";

const PROMOS: readonly Promo[] = [
  {
    id: "10-mas-1",
    tipo: "simple",
    titulo: "Una recarga gratis por cada 10",
    descripcion: "Por cada 10 recargas, una gratis.",
    destacado: { grande: "10+1", pequeno: "recarga gratis" },
    vigencia: { tipo: "permanente" },
    activa: true,
    orden: 1,
    // Ya estaba publicada en la página; autorizada como confirmada.
    confirmado: true,
    cta: "Quiero la promoción",
    campos: CAMPOS_POR_DEFECTO,
    mensaje: MENSAJE_SIMPLE,
  },
  {
    id: "kp-glen",
    tipo: "alianza",
    aliadoId: "glen",
    destacado: { grande: "10%", pequeno: "de descuento" },
    titulo: "En un servicio de Glen Estudio de Belleza",
    descripcion: "Con tu compra en K&P.",
    extra: "Sorteo especial: recargas de agua K&P, una manicura y una pedicura.",
    // Sin inicio no hay temporizador: escribe "AAAA-MM-DD" cuando empiece.
    vigencia: { tipo: "fecha", inicio: null, duracionDias: 20 },
    activa: true,
    orden: 2,
    confirmado: false,
    cta: "Quiero mi descuento",
    campos: CAMPOS_POR_DEFECTO,
    mensaje:
      "Hola, soy {nombre} {apellido}. Compré en K&P y quiero mi 10% de descuento en Glen. Te adjunto mi comprobante.",
  },
  {
    id: "glen-kp",
    tipo: "alianza",
    aliadoId: "glen",
    destacado: { grande: formatearSoles(200), pequeno: "de descuento" },
    titulo: "En tu próxima recarga de agua K&P",
    descripcion: "Con tu servicio en Glen.",
    vigencia: { tipo: "fecha", inicio: null, duracionDias: 20 },
    activa: true,
    orden: 3,
    confirmado: false,
    cta: "Quiero mi descuento",
    campos: CAMPOS_POR_DEFECTO,
    mensaje: `Hola, soy {nombre} {apellido}. Estuve en Glen y quiero mis ${formatearSoles(200)} de descuento en mi recarga K&P. Te adjunto mi comprobante.`,
  },
];

/** Las promos que faltan confirmar, se vean o no. */
export const promosSinConfirmar = () => PROMOS.filter((promo) => !promo.confirmado);

export type PromoVisible = {
  promo: Promo;
  /** Instante en que vence, o null si no tiene fecha de fin. */
  termina: number | null;
  /** Solo en alianzas. */
  aliado: Aliado | null;
};

/** Las reglas de publicación, sobre cualquier lista de promos y aliados. */
export function publicables(
  promos: readonly Promo[],
  aliados: readonly Aliado[],
  { ahora, desarrollo }: { ahora: number; desarrollo: boolean },
): PromoVisible[] {
  return promos
    .flatMap((promo): PromoVisible[] => {
      const termina = terminaEn(promo.vigencia);
      if (!promo.activa || estaVencida(termina, ahora)) return [];

      let aliado: Aliado | null = null;
      if (promo.tipo === "alianza") {
        aliado = aliados.find((a) => a.id === promo.aliadoId) ?? null;
        if (!aliado) return [];
      }
      const confirmada = promo.confirmado && aliado?.confirmado !== false;
      return confirmada || desarrollo ? [{ promo, termina, aliado }] : [];
    })
    .sort((a, b) => a.promo.orden - b.promo.orden);
}

export async function getPromociones({
  ahora = Date.now(),
  desarrollo = process.env.NODE_ENV === "development",
}: { ahora?: number; desarrollo?: boolean } = {}): Promise<PromoVisible[]> {
  return publicables(PROMOS, await getAliados({ desarrollo }), { ahora, desarrollo });
}

/** Lo que la hoja necesita en el navegador, y nada más. */
export function datosHoja({ promo }: PromoVisible): DatosHoja {
  return {
    titulo: promo.titulo,
    campos: promo.campos,
    plantilla: promo.mensaje,
    comprobante: promo.tipo === "alianza",
  };
}

/** Lo que muestra "Ver promoción", también solo con datos confirmados. */
export type DatosDetalle = {
  tipo: Promo["tipo"];
  titulo: string;
  descripcion: string;
  destacado?: { grande: string; pequeno: string };
  extra?: string;
  imagen?: Imagen;
  condiciones: readonly string[];
  termina: number | null;
  /** Null si no es por stock. */
  stock: { restante?: number } | null;
  /** Solo en alianzas. `consulta`: el mensaje para preguntar cuáles son. */
  servicios: { lista: readonly string[]; consulta: string } | null;
};

export function datosDetalle({ promo, termina, aliado }: PromoVisible): DatosDetalle {
  const { tipo, titulo, descripcion, destacado, extra, imagen, vigencia } = promo;
  let servicios: DatosDetalle["servicios"] = null;
  if (promo.tipo === "alianza" && aliado) {
    const propios = (promo.servicios ?? []).filter((s) => s.confirmado).map((s) => s.nombre);
    servicios = {
      lista: propios.length ? propios : aliado.servicios,
      consulta: `Hola, quiero saber qué servicios de ${aliado.nombre} aplican el descuento.`,
    };
  }
  return {
    tipo,
    titulo,
    descripcion,
    destacado,
    extra,
    imagen,
    condiciones: (promo.condiciones ?? []).filter((c) => c.confirmado).map((c) => c.texto),
    termina,
    stock: vigencia.tipo === "stock" ? { restante: vigencia.restante } : null,
    servicios,
  };
}

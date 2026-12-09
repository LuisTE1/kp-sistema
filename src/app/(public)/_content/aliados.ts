/**
 * Negocios aliados de K&P. Solo para el servidor: hoy es este archivo y mañana
 * la base de datos; se leen únicamente con `getAliados()`.
 */
import { enlacePermitido, type TipoDeEnlace } from "./enlaces";
import type { Foto, Imagen } from "./fotos";
import { type Dato, publicar } from "./negocio";

/** Lo que se publica de un aliado: solo los datos que tiene confirmados. */
export type Aliado = {
  id: string;
  nombre: string;
  /** Cómo se le llama en los mensajes y botones: "Glen". */
  nombreCorto: string;
  rubro: string;
  /** Foto del negocio, archivo en public/aliados/. */
  imagen?: Imagen;
  logo?: Foto;
  beneficio: string;
  /** Servicios con descuento (solo los confirmados). */
  servicios: readonly string[];
  /** "" si no hay dirección publicable. */
  direccion: string;
  lat?: number;
  lng?: number;
  mapsUrl?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  /** Solo dígitos, con código de país. */
  whatsapp?: string;
  /** El aliado entero: sin esto solo aparece en desarrollo. */
  confirmado: boolean;
};

/** La ficha tal como se escribe. Un dato vacío o sin confirmar no se muestra. */
export type FichaAliado = Pick<
  Aliado,
  "id" | "nombre" | "nombreCorto" | "rubro" | "beneficio" | "confirmado"
> & {
  imagen: Dato<Imagen | null>;
  logo: Dato<Foto | null>;
  servicios: readonly { nombre: string; confirmado: boolean }[];
  direccion: Dato<string>;
  coordenadas: Dato<{ lat: number; lng: number } | null>;
  mapsUrl: Dato<string>;
  instagramUrl: Dato<string>;
  facebookUrl: Dato<string>;
  whatsapp: Dato<string>;
};

const FICHAS: readonly FichaAliado[] = [
  {
    id: "glen",
    nombre: "Glen Estudio de Belleza",
    nombreCorto: "Glen",
    rubro: "Estudio de belleza",
    beneficio: "10% de descuento en un servicio seleccionado",
    confirmado: true,
    // Confirmado por Luis para la presentación. Pendientes de este aliado:
    // escribe el valor y pon su confirmado en true.
    imagen: { valor: null, confirmado: false },
    // Cada servicio: { nombre: "…", confirmado: true }.
    servicios: [],
    logo: { valor: null, confirmado: false },
    direccion: { valor: "", confirmado: false },
    coordenadas: { valor: null, confirmado: false },
    mapsUrl: { valor: "", confirmado: false },
    instagramUrl: { valor: "", confirmado: false },
    facebookUrl: { valor: "", confirmado: false },
    whatsapp: { valor: "", confirmado: false },
  },
];

/** Los aliados que faltan confirmar, con los datos que tienen vacíos. */
export const aliadosSinConfirmar = () =>
  FICHAS.filter((ficha) => !ficha.confirmado).map((ficha) => ({
    nombre: ficha.nombre,
    vacios: Object.entries(ficha)
      // Una lista vacía (servicios) o un dato sin valor.
      .filter(([, d]) => typeof d === "object" && ("valor" in d ? !d.valor : d.length === 0))
      .map(([campo]) => campo),
  }));

const ENLACES = [
  ["instagramUrl", "instagram"],
  ["facebookUrl", "facebook"],
  ["mapsUrl", "mapa"],
] as const satisfies readonly (readonly [keyof FichaAliado, TipoDeEnlace])[];

function publicada(ficha: FichaAliado): Aliado {
  const { id, nombre, nombreCorto, rubro, beneficio, confirmado } = ficha;
  const coordenadas = publicar(ficha.coordenadas);
  return {
    id,
    nombre,
    nombreCorto,
    rubro,
    beneficio,
    confirmado,
    imagen: publicar(ficha.imagen) ?? undefined,
    servicios: ficha.servicios.filter((s) => s.confirmado).map((s) => s.nombre),
    logo: publicar(ficha.logo) ?? undefined,
    direccion: publicar(ficha.direccion) ?? "",
    lat: coordenadas?.lat,
    lng: coordenadas?.lng,
    mapsUrl: publicar(ficha.mapsUrl) || undefined,
    instagramUrl: publicar(ficha.instagramUrl) || undefined,
    facebookUrl: publicar(ficha.facebookUrl) || undefined,
    whatsapp: publicar(ficha.whatsapp) || undefined,
  };
}

/**
 * Las reglas de publicación sobre cualquier lista: solo aliados confirmados (en
 * desarrollo, todos) y, de cada uno, solo sus datos confirmados. Un enlace mal
 * escrito detiene el build, esté o no confirmado.
 */
export function aliadosPublicables(
  fichas: readonly FichaAliado[],
  { desarrollo }: { desarrollo: boolean },
): readonly Aliado[] {
  for (const ficha of fichas) {
    for (const [campo, tipo] of ENLACES) {
      const url = ficha[campo].valor;
      if (url && !enlacePermitido(url, tipo)) {
        throw new Error(`Aliado "${ficha.id}": ${campo} no es un enlace permitido (${url}).`);
      }
    }
  }
  return fichas.filter((ficha) => ficha.confirmado || desarrollo).map(publicada);
}

export async function getAliados({
  desarrollo = process.env.NODE_ENV === "development",
}: { desarrollo?: boolean } = {}): Promise<readonly Aliado[]> {
  return aliadosPublicables(FICHAS, { desarrollo });
}

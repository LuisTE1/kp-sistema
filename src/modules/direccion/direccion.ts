/**
 * De un punto en el mapa a una dirección escrita, con Nominatim (OpenStreetMap).
 * Solo para el servidor. No guarda ni registra nada.
 */

/** Rectángulo que contiene al Perú: fuera de él no se consulta. */
const PERU = { lat: [-18.4, -0.03], lng: [-81.4, -68.6] } as const;
const SERVICIO = "https://nominatim.openstreetmap.org/reverse";
/** Nominatim exige saber qué aplicación pregunta. */
const AGENTE = "KP-AguaDeMesa-Web/1.0 (formulario de pedido)";
const ESPERA_MS = 4000;

type Partes = Partial<
  Record<
    | "road"
    | "pedestrian"
    | "footway"
    | "house_number"
    | "neighbourhood"
    | "suburb"
    | "quarter"
    | "residential"
    | "city"
    | "town"
    | "village"
    | "hamlet"
    | "municipality"
    | "city_district",
    string
  >
>;

export type ResultadoDireccion =
  | {
      ok: true;
      /** Calle y número, barrio y localidad; "" si no hay ni calle ni barrio. */
      direccion: string;
      /** Null si no se reconoció ninguna localidad. */
      enZona: boolean | null;
    }
  | { ok: false; motivo: "coordenadas" | "servicio" };

const entre = (n: unknown, [min, max]: readonly [number, number]): n is number =>
  typeof n === "number" && Number.isFinite(n) && n >= min && n <= max;

/** Sin tildes ni mayúsculas; el mapa escribe "Nazca" y aquí es "Nasca". */
const normalizar = (s: string) =>
  ` ${s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/nazca/g, "nasca")} `;

function leerDireccion(partes: Partes, zonas: readonly string[]) {
  const calle = partes.road ?? partes.pedestrian ?? partes.footway;
  // En Nasca el mapa suele anotar el barrio como "hamlet" dentro de la ciudad.
  const barrioEnCiudad = (partes.city ?? partes.town ?? partes.village) && partes.hamlet;
  const barrio =
    partes.neighbourhood ?? partes.suburb ?? partes.quarter ?? partes.residential ?? barrioEnCiudad;
  const localidades = [
    partes.city,
    partes.town,
    partes.village,
    partes.hamlet,
    partes.municipality,
    partes.city_district,
  ];
  const localidad = localidades.find(Boolean);

  const conNumero = calle && [calle, partes.house_number].filter(Boolean).join(" ");
  const direccion =
    calle || barrio ? [...new Set([conNumero, barrio, localidad])].filter(Boolean).join(", ") : "";

  const nombres = [...localidades, partes.suburb].filter((n): n is string => Boolean(n));
  const enZona = nombres.length
    ? zonas.some((zona) => nombres.some((n) => normalizar(n).includes(normalizar(zona))))
    : null;

  return { direccion, enZona };
}

/** `entrada` es lo que llega de fuera: se valida antes de usarlo. */
export async function buscarDireccion(
  entrada: unknown,
  { zonas, pedir = fetch }: { zonas: readonly string[]; pedir?: typeof fetch },
): Promise<ResultadoDireccion> {
  const { lat, lng } = (entrada ?? {}) as { lat?: unknown; lng?: unknown };
  if (!entre(lat, PERU.lat) || !entre(lng, PERU.lng)) return { ok: false, motivo: "coordenadas" };

  const consulta = new URLSearchParams({
    format: "jsonv2",
    "accept-language": "es",
    zoom: "18",
    lat: String(lat),
    lon: String(lng),
  });
  try {
    const respuesta = await pedir(`${SERVICIO}?${consulta}`, {
      headers: { "User-Agent": AGENTE },
      signal: AbortSignal.timeout(ESPERA_MS),
      cache: "no-store",
    });
    if (!respuesta.ok) return { ok: false, motivo: "servicio" };
    const { address } = (await respuesta.json()) as { address?: Partes };
    return address ? { ok: true, ...leerDireccion(address, zonas) } : { ok: false, motivo: "servicio" };
  } catch {
    return { ok: false, motivo: "servicio" };
  }
}

/**
 * Enlaces externos permitidos. Solo los aliados enlazan fuera (K&P no publica
 * redes), siempre con https y a estos sitios.
 */

export type TipoDeEnlace = "instagram" | "facebook" | "mapa";

const PERMITIDOS: Record<TipoDeEnlace, { host: string; ruta?: string }[]> = {
  instagram: [{ host: "instagram.com" }, { host: "www.instagram.com" }],
  facebook: [{ host: "facebook.com" }, { host: "www.facebook.com" }],
  mapa: [
    { host: "google.com", ruta: "/maps" },
    { host: "www.google.com", ruta: "/maps" },
    { host: "maps.app.goo.gl" },
  ],
};

export function enlacePermitido(url: string, tipo: TipoDeEnlace): boolean {
  if (!URL.canParse(url)) return false;
  const { protocol, host, pathname, username, password } = new URL(url);
  if (protocol !== "https:" || username || password) return false;
  return PERMITIDOS[tipo].some(
    (sitio) =>
      host === sitio.host &&
      (!sitio.ruta || pathname === sitio.ruta || pathname.startsWith(`${sitio.ruta}/`)),
  );
}

/**
 * La ubicación del aliado en Google Maps: su enlace de mapa; si no, sus
 * coordenadas; si no, una búsqueda de su dirección. Null si no hay nada.
 */
export function comoLlegar({
  lat,
  lng,
  direccion,
  mapsUrl,
}: {
  lat?: number;
  lng?: number;
  direccion: string;
  mapsUrl?: string;
}): string | null {
  if (mapsUrl) return mapsUrl;
  const consulta =
    lat !== undefined && lng !== undefined
      ? `${lat},${lng}`
      : encodeURIComponent(direccion.trim());
  return consulta ? `https://www.google.com/maps/search/?api=1&query=${consulta}` : null;
}

/** El punto exacto que comparte quien pide, para pegarlo en su mensaje. */
export const ubicacionEnMapa = ({ lat, lng }: { lat: number; lng: number }) =>
  `https://www.google.com/maps?q=${lat},${lng}`;

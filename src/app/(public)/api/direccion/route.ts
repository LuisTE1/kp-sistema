/**
 * POST { lat, lng } → { direccion, enZona }. Va por POST para que la ubicación
 * no quede escrita en la URL de la petición (y con ella en los registros del
 * servidor). No guarda ni registra nada.
 */
import { buscarDireccion } from "@/modules/direccion";
import { negocio, publicar } from "../../_content/negocio";

const SIN_CACHE = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const entrada: unknown = await request.json().catch(() => null);
  const resultado = await buscarDireccion(entrada, { zonas: publicar(negocio.zonas) ?? [] });
  if (!resultado.ok) {
    const status = resultado.motivo === "coordenadas" ? 400 : 502;
    return Response.json({ error: resultado.motivo }, { status, headers: SIN_CACHE });
  }
  const { direccion, enZona } = resultado;
  return Response.json({ direccion, enZona }, { headers: SIN_CACHE });
}

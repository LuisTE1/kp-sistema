import { afterEach, describe, expect, it, vi } from "vitest";
import { buscarDireccion } from ".";

const ZONAS = ["Nasca", "Palpa", "Marcona", "Acarí", "Chala"];
const PUNTO = { lat: -14.8294, lng: -74.9439 };
const responde = (cuerpo: unknown, status = 200) =>
  vi.fn<typeof fetch>(async () => Response.json(cuerpo, { status }));
const buscar = (address: Record<string, string>) =>
  buscarDireccion(PUNTO, { zonas: ZONAS, pedir: responde({ address }) });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("buscarDireccion", () => {
  it("pregunta a Nominatim con los parámetros, quién es y un límite de tiempo", async () => {
    const pedir = responde({ address: { road: "Calle Lima" } });
    await buscarDireccion(PUNTO, { zonas: ZONAS, pedir });
    const [url, opciones] = pedir.mock.calls[0];
    const { origin, pathname, searchParams } = new URL(String(url));
    expect(origin + pathname).toBe("https://nominatim.openstreetmap.org/reverse");
    expect(Object.fromEntries(searchParams)).toEqual({
      format: "jsonv2",
      "accept-language": "es",
      zoom: "18",
      lat: "-14.8294",
      lon: "-74.9439",
    });
    expect(new Headers(opciones?.headers).get("User-Agent")).toMatch(/^KP-AguaDeMesa-Web\//);
    expect(opciones?.signal).toBeInstanceOf(AbortSignal);
    expect(opciones?.cache).toBe("no-store");
  });

  it("arma calle y número, barrio y localidad", async () => {
    expect(
      await buscar({ road: "Calle Lima", house_number: "120", neighbourhood: "San Carlos", town: "Nazca" }),
    ).toEqual({ ok: true, direccion: "Calle Lima 120, San Carlos, Nazca", enZona: true });
  });

  it("un caserío dentro de la ciudad cuenta como barrio", async () => {
    expect(await buscar({ hamlet: "Santa Isabel", town: "Nasca", city: "Nasca" })).toEqual({
      ok: true,
      direccion: "Santa Isabel, Nasca",
      enZona: true,
    });
  });

  it("sin calle ni barrio no inventa una dirección", async () => {
    expect(await buscar({ town: "Palpa" })).toEqual({ ok: true, direccion: "", enZona: true });
  });

  it.each<[Record<string, string>, boolean | null]>([
    [{ town: "Nazca" }, true],
    [{ city: "San Juan de Marcona" }, true],
    [{ village: "Acari" }, true],
    [{ town: "Chala" }, true],
    [{ city: "Ica" }, false],
    [{ town: "Chalaco" }, false],
    [{ road: "Avenida Nasca", city: "Lima" }, false],
    [{ road: "Calle sin localidad" }, null],
  ])("zona de %j → %s", async (address, enZona) => {
    expect(await buscar(address)).toMatchObject({ enZona });
  });

  it.each([
    null,
    {},
    { lat: "-14.8", lng: "-74.9" },
    { lat: Number.NaN, lng: -74.9 },
    { lat: 40.4, lng: -3.7 },
    { lat: -14.8, lng: -60 },
    { lat: -34.6, lng: -74.9 },
  ])("no consulta con %j", async (entrada) => {
    const pedir = responde({});
    expect(await buscarDireccion(entrada, { zonas: ZONAS, pedir })).toEqual({
      ok: false,
      motivo: "coordenadas",
    });
    expect(pedir).not.toHaveBeenCalled();
  });

  it("un fallo del servicio, una respuesta rara o el tiempo agotado dan 'servicio'", async () => {
    const fallos = [
      responde({}, 503),
      responde({ error: "Unable to geocode" }),
      vi.fn<typeof fetch>(async () => {
        throw new DOMException("tarde", "TimeoutError");
      }),
      vi.fn<typeof fetch>(async () => new Response("<html>")),
    ];
    for (const pedir of fallos) {
      expect(await buscarDireccion(PUNTO, { zonas: ZONAS, pedir })).toEqual({ ok: false, motivo: "servicio" });
    }
  });

  it("no escribe nada en la consola", async () => {
    const espias = (["log", "info", "warn", "error"] as const).map((m) => vi.spyOn(console, m));
    await buscar({ road: "Calle Lima" });
    await buscarDireccion(PUNTO, { zonas: ZONAS, pedir: responde({}, 500) });
    for (const espia of espias) expect(espia).not.toHaveBeenCalled();
  });
});

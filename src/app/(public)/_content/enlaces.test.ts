import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { aliadosPublicables, type FichaAliado } from "./aliados";
import { comoLlegar, enlacePermitido } from "./enlaces";

describe("enlacePermitido", () => {
  it.each([
    ["https://www.instagram.com/glen", "instagram"],
    ["https://instagram.com/glen", "instagram"],
    ["https://www.facebook.com/glen", "facebook"],
    ["https://www.google.com/maps/place/x", "mapa"],
    ["https://maps.app.goo.gl/abc123", "mapa"],
  ] as const)("acepta %s", (url, tipo) => expect(enlacePermitido(url, tipo)).toBe(true));

  it.each([
    ["http://instagram.com/glen", "instagram"],
    ["https://instagram.com.otro.pe/glen", "instagram"],
    ["https://miinstagram.com/glen", "instagram"],
    ["https://usuario@instagram.com/glen", "instagram"],
    ["https://facebook.com/glen", "instagram"],
    ["javascript:alert(1)", "facebook"],
    ["instagram.com/glen", "instagram"],
    ["https://www.google.com/search?q=maps", "mapa"],
    ["https://www.google.com/mapsx", "mapa"],
  ] as const)("rechaza %s", (url, tipo) => expect(enlacePermitido(url, tipo)).toBe(false));

  it("un enlace no permitido en un aliado detiene el build, aunque no esté confirmado", () => {
    const vacio = { valor: "", confirmado: false };
    const ficha: FichaAliado = {
      id: "x",
      nombre: "X",
      nombreCorto: "X",
      rubro: "x",
      beneficio: "x",
      confirmado: true,
      imagen: { valor: null, confirmado: false },
      servicios: [],
      logo: { valor: null, confirmado: false },
      direccion: vacio,
      coordenadas: { valor: null, confirmado: false },
      mapsUrl: vacio,
      instagramUrl: { valor: "https://otro.sitio/x", confirmado: false },
      facebookUrl: vacio,
      whatsapp: vacio,
    };
    expect(() => aliadosPublicables([ficha], { desarrollo: false })).toThrow(/instagramUrl/);
  });
});

describe("comoLlegar", () => {
  const base = "https://www.google.com/maps/search/?api=1&query=";

  it("primero su enlace de mapa", () => {
    const mapsUrl = "https://maps.app.goo.gl/a";
    expect(comoLlegar({ mapsUrl, lat: -14.8, lng: -74.9, direccion: "Jr. Lima 100" })).toBe(mapsUrl);
  });

  it("si no, las coordenadas", () => {
    const url = comoLlegar({ lat: -14.8294, lng: -74.9439, direccion: "Jr. Lima 100" });
    expect(url).toBe(`${base}-14.8294,-74.9439`);
    expect(enlacePermitido(url!, "mapa")).toBe(true);
  });

  it("si no, una búsqueda de la dirección, codificada", () => {
    expect(comoLlegar({ direccion: "Jr. Bolognesi 123 & Grau, Nasca" })).toBe(
      `${base}Jr.%20Bolognesi%20123%20%26%20Grau%2C%20Nasca`,
    );
  });

  it("sin nada con qué ubicarlo, nada", () => {
    expect(comoLlegar({ direccion: " " })).toBeNull();
    expect(comoLlegar({ lat: -14, direccion: "" })).toBeNull();
  });
});

describe("revisión del código fuente", () => {
  const raiz = fileURLToPath(new URL("../../../", import.meta.url));
  const fuentes = readdirSync(raiz, { recursive: true, encoding: "utf8" })
    .filter((f) => /\.(tsx?|css)$/.test(f) && !/\.test\.tsx?$/.test(f))
    .map((f) => ({
      nombre: relative(raiz, join(raiz, f)).replaceAll("\\", "/"),
      texto: readFileSync(join(raiz, f), "utf8"),
    }));
  const conTexto = (patron: RegExp) => fuentes.filter((f) => patron.test(f.texto)).map((f) => f.nombre);

  it("los sitios externos de aliados solo se nombran en aliados.ts y enlaces.ts", () => {
    const fuera = conTexto(/instagram\.com|facebook\.com|maps\.app\.goo\.gl|google\.com\/maps/i).filter(
      (f) => !/_content\/(aliados|enlaces)\.ts$/.test(f),
    );
    expect(fuera).toEqual([]);
  });

  it("ningún número de WhatsApp está escrito en el código, salvo el del desarrollador", () => {
    // El otro es el ejemplo del texto de ayuda del módulo whatsapp. El número
    // de pedidos de K&P solo llega por NEXT_PUBLIC_WHATSAPP.
    expect(conTexto(/wa\.me\/\d|\b51\d{9}\b/).sort()).toEqual([
      "app/(public)/_content/creditos.ts",
      "modules/whatsapp/whatsapp.ts",
    ]);
  });

  it("los celulares escritos solo están en negocio.ts (Yape y Plin)", () => {
    // creditos.ts guarda el suyo con código de país: lo cubre la prueba anterior.
    expect(conTexto(/\b9\d{2}[\s\u00a0.-]?\d{3}[\s\u00a0.-]?\d{3}\b/)).toEqual([
      "app/(public)/_content/negocio.ts",
    ]);
  });

  it("no queda nada de K&P Empresas", () => {
    expect(conTexto(/K&P Empresas|K&amp;P Empresas|empresas|atendemos/i)).toEqual([]);
  });
});

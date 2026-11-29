import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { SiteFooter } from "../_components/SiteFooter";
import { SiteHeader } from "../_components/SiteHeader";
import Home, { metadata } from "../page";
import { type Dato, negocio, publicar } from "./negocio";

// La página entera (encabezado, secciones y pie) más sus metadatos.
let pagina = "";
beforeAll(() => {
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
  const html = renderToStaticMarkup(
    <>
      <SiteHeader />
      <Home />
      <SiteFooter />
    </>,
  );
  pagina = `${html}\n${metadata.title}\n${metadata.description}`.replace(/ /g, " ");
});
afterAll(() => {
  vi.unstubAllEnvs();
});

/** Todos los datos de negocio.ts, con su ruta (p. ej. "precios.7"). */
function todosLosDatos(obj: object, ruta = ""): [string, Dato<unknown>][] {
  return Object.entries(obj).flatMap(([clave, valor]) => {
    const aqui = ruta ? `${ruta}.${clave}` : clave;
    if (valor && typeof valor === "object" && "confirmado" in valor) {
      return [[aqui, valor as Dato<unknown>]];
    }
    return valor && typeof valor === "object" ? todosLosDatos(valor, aqui) : [];
  });
}

/** Textos que delatarían un valor si apareciera en la página. */
function huellas(valor: unknown): string[] {
  if (valor === null || typeof valor === "boolean") return [];
  if (Array.isArray(valor)) return valor.flatMap(huellas);
  return [String(valor).replace(/ /g, " ")];
}

describe("negocio.ts: solo se publica lo confirmado", () => {
  const sinConfirmar = todosLosDatos(negocio).filter(([, d]) => !d.confirmado);

  it("publicar() devuelve null para lo no confirmado", () => {
    for (const [, d] of sinConfirmar) expect(publicar(d)).toBeNull();
  });

  it.each(sinConfirmar)("'%s' (sin confirmar) no aparece en la página", (_ruta, d) => {
    for (const huella of huellas(d.valor)) expect(pagina).not.toContain(huella);
  });

  it("solo aparecen los precios confirmados", () => {
    const confirmados = Object.values(negocio.precios).filter((p) => p.confirmado).length;
    expect(pagina.match(/S\/ \d/g) ?? []).toHaveLength(confirmados);
  });

  it("sin teléfono confirmado no hay enlace para llamar", () => {
    if (!negocio.telefonoLlamadas.confirmado) expect(pagina).not.toContain("tel:");
  });

  it("lo confirmado sí aparece", () => {
    for (const texto of [
      "Nasca, Palpa, Marcona, Acarí y Chala",
      "20 L",
      "7 L",
      "S/ 10",
      "Entrega gratis",
      "Todos los días, de 7 am a 9 pm",
      "Más de 4 años repartiendo agua",
      "efectivo, Yape o Plin",
      "familias, restaurantes, oficinas, tiendas, grifos y colegios",
      "según disponibilidad",
    ]) {
      expect(pagina).toContain(texto);
    }
  });
});

describe("lo que nunca se publica", () => {
  it("ni comisiones, ni costos, ni pedidos por día, ni cantidad de dispensadores", () => {
    expect(pagina).not.toMatch(/comisi|costo|por día|pedidos al día|\d+\s+dispensadores/i);
  });

  it("ni íconos ni enlaces a redes sociales", () => {
    expect(pagina).not.toMatch(/facebook|instagram|tiktok|twitter|youtube|x\.com|wa\.link/i);
  });
});

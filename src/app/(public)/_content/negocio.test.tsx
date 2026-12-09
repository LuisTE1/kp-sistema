import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { SiteFooter } from "../_components/SiteFooter";
import { SiteHeader } from "../_components/SiteHeader";
import Home, { metadata } from "../page";
import { mostrarPruebaGratis } from "./visibles";
import { type Dato, negocio, publicar } from "./negocio";

// La página entera (encabezado, secciones y pie) más sus metadatos.
let pagina = "";
beforeAll(async () => {
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
  const inicio = await Home();
  const html = renderToStaticMarkup(
    <>
      <SiteHeader />
      {inicio}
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
      // En un producto, lo que no debe verse sin confirmar es su nombre.
      const dato = "nombre" in valor ? { ...valor, valor: valor.nombre } : valor;
      return [[aqui, dato as Dato<unknown>]];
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

  it("sin teléfono confirmado no hay enlace para llamar", () => {
    if (!negocio.telefonoLlamadas.confirmado) expect(pagina).not.toContain("tel:");
  });

  it("lo confirmado sí aparece", () => {
    for (const texto of [
      "Nasca, Palpa, Marcona, Acarí y Chala",
      "20 L",
      "Entrega gratis",
      "Todos los días, de 7 am a 9 pm",
      "Efectivo, Yape o Plin",
      "según disponibilidad",
    ]) {
      expect(pagina).toContain(texto);
    }
  });
});

describe("prueba gratis oculta", () => {
  it.skipIf(mostrarPruebaGratis)("no queda sección, enlace ni botón", () => {
    expect(pagina).not.toMatch(/prueba-gratis|Prueba nuestra agua gratis|Prueba gratis|Probar gratis|probar%20el%20agua/);
  });
});

describe("lo que nunca se publica", () => {
  it("ni la presentación de 7 L, ni la alianza sin confirmar", () => {
    expect(pagina).not.toMatch(/\b7 L\b/);
    expect(pagina).not.toMatch(/Glen|Borrador/);
  });

  it("ni comisiones, ni costos, ni pedidos por día, ni cantidad de dispensadores", () => {
    expect(pagina).not.toMatch(/comisi|costo|por día|pedidos al día|\d+\s+dispensadores/i);
  });

  it("ni íconos ni enlaces a redes sociales de K&P", () => {
    // Las redes de aliados (sección "alianzas") se revisan en Alianzas.test.tsx.
    const sinAlianzas = pagina.replace(/<section id="alianzas"[\s\S]*?<\/section>/, "");
    expect(sinAlianzas).not.toBe(pagina);
    expect(sinAlianzas).not.toMatch(/facebook|instagram|tiktok|twitter|youtube|x\.com|wa\.link/i);
  });
});

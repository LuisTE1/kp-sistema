import { existsSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAliados } from "../../_content/aliados";
import {
  CAMPOS_POR_DEFECTO,
  datosDetalle,
  getPromociones,
  type Promo,
  publicables,
} from "../../_content/promociones";
import { Promociones } from "../Promociones";
import { DetallePromo } from "./DetallePromo";

const AHORA = Date.parse("2026-12-15T12:00:00-05:00");

const base = {
  id: "prueba",
  titulo: "Promo de prueba",
  descripcion: "Descripción de prueba.",
  vigencia: { tipo: "permanente" },
  activa: true,
  orden: 1,
  confirmado: true,
  cta: "Quiero esta",
  campos: CAMPOS_POR_DEFECTO,
  mensaje: "Hola, quiero {titulo}.",
} as const;

const simple = (cambios: Partial<Extract<Promo, { tipo: "simple" }>> = {}): Promo => ({
  ...base,
  tipo: "simple",
  ...cambios,
});

const detalleDe = async (promo: Promo, serviciosDelAliado: string[] = []) => {
  const [glen] = await getAliados({ desarrollo: true });
  const aliados = [{ ...glen, confirmado: true, servicios: serviciosDelAliado }];
  const [visible] = publicables([promo], aliados, { ahora: AHORA, desarrollo: false });
  return datosDetalle(visible);
};

const pintar = async (promo: Promo, serviciosDelAliado: string[] = [], agotada = false) =>
  renderToStaticMarkup(
    <DetallePromo
      detalle={await detalleDe(promo, serviciosDelAliado)}
      cta={promo.cta}
      agotada={agotada}
      onPrincipal={() => {}}
      onCerrar={() => {}}
    />,
  );

const alianza = (cambios: Partial<Extract<Promo, { tipo: "alianza" }>> = {}): Promo => ({
  ...base,
  tipo: "alianza",
  aliadoId: "glen",
  ...cambios,
});

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe("tarjeta", () => {
  const tarjeta = (promo: Promo) =>
    renderToStaticMarkup(
      <Promociones promos={publicables([promo], [], { ahora: AHORA, desarrollo: false })} />,
    );

  it("tiene su botón principal y 'Ver promoción'", () => {
    const html = tarjeta(simple());
    expect(html).toMatch(/<button[^>]*aria-haspopup="dialog"[^>]*>Quiero esta<\/button>/);
    expect(html).toMatch(/<button[^>]*aria-haspopup="dialog"[^>]*>Ver promoción<\/button>/);
  });

  it("sin imagen queda un panel sin texto", () => {
    expect(tarjeta(simple())).toMatch(
      /<div class="marco marco--vacio" aria-hidden="true"><svg[\s\S]*?<\/svg><\/div>/,
    );
  });

  it("con imagen la muestra con su texto alternativo", () => {
    const html = tarjeta(simple({ imagen: { src: "/promos/x.jpg", alt: "Bidones apilados" } }));
    expect(html).toContain('alt="Bidones apilados"');
    expect(html).not.toContain("marco--vacio");
  });

  it("agotada: se puede ver, pero no pedir", () => {
    const html = tarjeta(simple({ vigencia: { tipo: "stock", restante: 0 } }));
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Agotada<\/button>/);
    expect(html).toMatch(/<button(?![^>]*disabled)[^>]*>Ver promoción<\/button>/);
  });

  it("toda imagen declarada en una promo o un aliado existe en public/", async () => {
    const rutas = [
      ...(await getPromociones({ desarrollo: true })).map((v) => v.promo.imagen?.src),
      ...(await getAliados({ desarrollo: true })).flatMap((a) => [a.imagen?.src, a.logo?.src]),
    ].filter((src): src is string => Boolean(src));
    for (const src of rutas) expect(existsSync(join(process.cwd(), "public", src)), src).toBe(true);
  });
});

describe("Ver promoción", () => {
  it("es un diálogo con nombre, la descripción y el mismo botón al final", async () => {
    const html = await pintar(simple());
    expect(html).toMatch(/^<dialog [^>]*aria-labelledby="[^"]+titulo"/);
    expect(html).toContain("Descripción de prueba.");
    expect(html).toContain('aria-label="Cerrar"');
    expect(html).toMatch(/<button[^>]*>Quiero esta<\/button><\/dialog>$/);
    // Sin datos no hay secciones vacías ni panel de imagen.
    expect(html).not.toMatch(/Condiciones|Servicios con descuento|marco/);
  });

  it("muestra el stock y solo las condiciones confirmadas", async () => {
    const html = await pintar(
      simple({
        vigencia: { tipo: "stock", restante: 3 },
        condiciones: [
          { texto: "Condición cierta", confirmado: true },
          { texto: "Condición dudosa", confirmado: false },
        ],
      }),
    );
    expect(html).toContain("Quedan 3");
    expect(html).toContain("Condición cierta");
    expect(html).not.toContain("Condición dudosa");
  });

  it("alianza sin servicios confirmados: invita a consultar al WhatsApp de K&P", async () => {
    const html = await pintar(alianza({ servicios: [{ nombre: "Servicio dudoso", confirmado: false }] }));
    expect(html).toContain("Servicios con descuento");
    expect(html).toContain("Consulta por WhatsApp qué servicios aplican el descuento");
    expect(html).not.toContain("Servicio dudoso");
    const [, href] = html.match(/<a [^>]*href="([^"]+)"/)!;
    const url = new URL(href);
    expect(url.origin + url.pathname).toBe("https://wa.me/51987654321");
    expect(url.searchParams.get("text")).toBe(
      "Hola, quiero saber qué servicios de Glen Estudio de Belleza aplican el descuento.",
    );
    expect(html).toMatch(/target="_blank" rel="noopener noreferrer"/);
  });

  it("lista los servicios de la promo y, si no tiene, los del aliado", async () => {
    const propios = await pintar(
      alianza({ servicios: [{ nombre: "Servicio de la promo", confirmado: true }] }),
      ["Servicio del aliado"],
    );
    expect(propios).toContain("<li>Servicio de la promo</li>");
    expect(propios).not.toMatch(/Servicio del aliado|Consulta por WhatsApp/);
    const delAliado = await pintar(alianza(), ["Servicio del aliado"]);
    expect(delAliado).toContain("<li>Servicio del aliado</li>");
    expect(delAliado).not.toContain("<a ");
  });

  it("agotada: el botón final queda deshabilitado", async () => {
    const html = await pintar(simple({ vigencia: { tipo: "stock", restante: 0 } }), [], true);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Agotada<\/button><\/dialog>$/);
  });

  it("la de K&P a Glen dice lo acordado", async () => {
    const [, glen] = await getPromociones({ ahora: AHORA, desarrollo: true });
    expect(glen.promo.destacado).toEqual({ grande: "10%", pequeno: "de descuento" });
    expect(glen.promo.titulo).toBe("En un servicio de Glen Estudio de Belleza");
    expect(glen.promo.descripcion).toBe("Con tu compra en K&P.");
    expect(glen.promo.extra).toMatch(/^Sorteo especial/);
  });
});

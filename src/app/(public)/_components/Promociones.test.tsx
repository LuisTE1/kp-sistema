import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type Aliado, getAliados } from "../_content/aliados";
import {
  CAMPOS_POR_DEFECTO,
  datosHoja,
  getPromociones,
  type Promo,
  publicables,
} from "../_content/promociones";
import { Promociones } from "./Promociones";
import { PromoSheet } from "./promos/PromoSheet";

const AHORA = Date.parse("2026-12-15T12:00:00-05:00");

const promo = (cambios: Partial<Extract<Promo, { tipo: "simple" }>> = {}): Promo => ({
  id: "prueba",
  tipo: "simple",
  titulo: "Promo de prueba",
  descripcion: "Descripción de prueba.",
  vigencia: { tipo: "permanente" },
  activa: true,
  orden: 1,
  confirmado: true,
  cta: "Quiero esta",
  campos: CAMPOS_POR_DEFECTO,
  mensaje: "Hola, quiero {titulo}.",
  ...cambios,
});

const pintar = (promos: Promo[], desarrollo = false, aliados: Aliado[] = []) =>
  renderToStaticMarkup(
    <Promociones promos={publicables(promos, aliados, { ahora: AHORA, desarrollo })} />,
  );

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe("qué se publica", () => {
  it.each([
    ["no confirmada", { confirmado: false }],
    ["inactiva", { activa: false }],
    ["vencida", { vigencia: { tipo: "fecha", inicio: "2026-11-01", duracionDias: 20 } as const }],
  ])("una promo %s no se renderiza", (_nombre, cambios) => {
    expect(pintar([promo(cambios)])).toBe("");
  });

  it("en desarrollo se ve lo no confirmado, sin distintivo; inactiva o vencida, no", () => {
    const html = pintar([promo({ confirmado: false })], true);
    expect(html).toContain("Promo de prueba");
    expect(html).not.toMatch(/borrador/i);
    expect(pintar([promo({ activa: false })], true)).toBe("");
  });

  it("respeta el orden", () => {
    const html = pintar([
      promo({ id: "b", titulo: "Segunda", orden: 2 }),
      promo({ id: "a", titulo: "Primera", orden: 1 }),
    ]);
    expect(html.indexOf("Primera")).toBeLessThan(html.indexOf("Segunda"));
  });

  it("hoy en producción salen las tres, sin borradores", async () => {
    const visibles = await getPromociones({ ahora: AHORA, desarrollo: false });
    expect(visibles.map((v) => v.promo.id)).toEqual(["10-mas-1", "kp-glen", "glen-kp"]);
    const html = renderToStaticMarkup(<Promociones promos={visibles} />);
    expect(html).toContain("10+1");
    expect(html).toContain("Glen");
    expect(html).not.toMatch(/Borrador|Nueva promo|\b7 L\b/);
  });

  it("una alianza confirmada espera a que su aliado también lo esté", async () => {
    const [, glen] = await getPromociones({ ahora: AHORA, desarrollo: true });
    const [ficha] = await getAliados({ desarrollo: true });
    const confirmada = { ...glen.promo, confirmado: true };
    expect(pintar([confirmada], false, [{ ...ficha, confirmado: false }])).toBe("");
    expect(pintar([confirmada], false, [{ ...ficha, confirmado: true }])).toContain(
      "Alianza comercial",
    );
  });

  it("en desarrollo son tres tarjetas separadas, en carrusel", async () => {
    const visibles = await getPromociones({ ahora: AHORA, desarrollo: true });
    expect(visibles.map((v) => v.promo.id)).toEqual(["10-mas-1", "kp-glen", "glen-kp"]);
    const html = renderToStaticMarkup(<Promociones promos={visibles} />);
    expect(html.match(/<article/g)).toHaveLength(3);
    expect(html).toContain('aria-roledescription="carousel"');
    expect(html).toContain("En un servicio de Glen Estudio de Belleza");
    expect(html).toContain("En tu próxima recarga de agua K&amp;P");
    expect(html.match(/Quiero mi descuento/g)).toHaveLength(2);
    // El sorteo va solo en la primera de Glen.
    expect(html.match(/Sorteo especial/g)).toHaveLength(1);
    expect(html).not.toMatch(/borrador/i);
    expect(html).not.toContain("cuenta__caja");
  });
});

describe("carrusel", () => {
  it("con una sola promo no hay carrusel, flechas ni puntos", () => {
    const html = pintar([promo()]);
    expect(html).toContain('id="promos"');
    expect(html).not.toMatch(/carousel|flecha|class="punto|1 de 1|Desliza/);
  });

  it("con dos van en fila, también sin carrusel", () => {
    const html = pintar([promo({ id: "a" }), promo({ id: "b", orden: 2 })]);
    expect(html).toContain("promos__fila");
    expect(html.match(/class="lamina /g)).toHaveLength(2);
    expect(html).not.toMatch(/carousel|flecha|class="punto|Desliza/);
  });

  const tres = [promo({ id: "a" }), promo({ id: "b", orden: 2 }), promo({ id: "c", orden: 3 })];

  it("con tres o más es un carrusel con posiciones y pista enfocable", () => {
    const html = pintar(tres);
    expect(html).toContain('aria-roledescription="carousel"');
    expect(html).toContain('role="group" aria-label="1 de 3"');
    expect(html).toContain('role="group" aria-label="3 de 3"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain("Promo anterior");
    expect(html).toContain("Desliza para ver todas.");
  });

  it("cada punto es un botón que dice a qué promo lleva, con una activa", () => {
    const html = pintar(tres);
    expect(html.match(/<button[^>]*class="punto"/g)).toHaveLength(3);
    expect(html).toContain('aria-label="Ir a la promo 1 de 3"');
    expect(html).toContain('aria-label="Ir a la promo 3 de 3"');
    expect(html.match(/aria-current="true"/g)).toHaveLength(1);
  });
});

describe("vigencia en la tarjeta", () => {
  it("por fecha: esqueleto hasta montar, sin aria-live", () => {
    const html = pintar([
      promo({ vigencia: { tipo: "fecha", inicio: "2026-12-10", duracionDias: 20 } }),
    ]);
    expect(html).toContain("Termina en");
    expect(html).toContain("–");
    expect(html).not.toContain("aria-live");
  });

  it("stock sin cifra: 'Hasta agotar stock'", () => {
    expect(pintar([promo({ vigencia: { tipo: "stock" } })])).toContain("Hasta agotar stock");
  });

  it("stock con cifra: 'Quedan N'", () => {
    const html = pintar([promo({ vigencia: { tipo: "stock", restante: 7 } })]);
    expect(html).toContain("Quedan 7");
    expect(html).not.toContain("Hasta agotar stock");
  });

  it("agotada: tarjeta atenuada y botón deshabilitado", () => {
    const html = pintar([promo({ vigencia: { tipo: "stock", restante: 0 } })]);
    expect(html).toContain("promo--agotada");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Agotada<\/button>/);
    expect(html).not.toContain("Quiero esta");
  });

  it("permanente: sin chip ni temporizador", () => {
    expect(pintar([promo()])).not.toMatch(/class="(chip|cuenta)/);
  });
});

describe("hoja", () => {
  it("campos con etiqueta real y sin guardar nada", async () => {
    const [diez] = await getPromociones({ desarrollo: false });
    const html = renderToStaticMarkup(<PromoSheet hoja={datosHoja(diez)} onCerrar={() => {}} />);
    expect(html).toMatch(/<label for="[^"]+nombre"/);
    expect(html).toMatch(/<label for="[^"]+apellido"/);
    expect(html).toContain("No guardamos tus datos.");
    expect(html).not.toContain("<fieldset");
    expect(html).not.toContain("action=");
  });

  it("las de Glen piden nombre y apellido y recuerdan el comprobante", async () => {
    const [, glen, otra] = await getPromociones({ desarrollo: true });
    for (const visible of [glen, otra]) {
      const html = renderToStaticMarkup(<PromoSheet hoja={datosHoja(visible)} onCerrar={() => {}} />);
      expect(html).toMatch(/<label for="[^"]+nombre"/);
      expect(html).toMatch(/<label for="[^"]+apellido"/);
      expect(html).not.toContain("<fieldset");
      expect(html).toContain("adjunta la foto de tu comprobante");
    }
  });
});

import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { whatsappLinkTo } from "@/modules/whatsapp";
import { type Aliado, aliadosPublicables, type FichaAliado, getAliados } from "../../_content/aliados";
import { enlaceDeEnvio } from "../../_content/envio";
import { comoLlegar } from "../../_content/enlaces";
import { alianzas as textos, pedirDispensador, serAliado } from "../../_content/textos";
import Home from "../../page";
import { PromoSheet } from "../promos/PromoSheet";
import { SiteFooter } from "../SiteFooter";
import { SiteHeader } from "../SiteHeader";
import { Alianzas } from "./Alianzas";

/** Escribe cada dato como confirmado si tiene valor. */
const si = <T,>(valor: T) => ({ valor, confirmado: Boolean(valor) });

const aliado = ({
  direccion = "Jr. Lima 100, Nasca",
  lat,
  lng,
  imagen,
  logo,
  servicios = [],
  mapsUrl = "",
  instagramUrl = "",
  facebookUrl = "",
  whatsapp = "",
  ...cambios
}: Partial<Aliado> = {}): FichaAliado => ({
  id: "salon",
  nombre: "Salón Prueba",
  nombreCorto: "Prueba",
  rubro: "Belleza",
  beneficio: "Beneficio de prueba",
  confirmado: true,
  ...cambios,
  imagen: si(imagen ?? null),
  servicios: servicios.map((nombre) => ({ nombre, confirmado: true })),
  logo: si(logo ?? null),
  direccion: si(direccion),
  coordenadas: si(lat !== undefined && lng !== undefined ? { lat, lng } : null),
  mapsUrl: si(mapsUrl),
  instagramUrl: si(instagramUrl),
  facebookUrl: si(facebookUrl),
  whatsapp: si(whatsapp),
});

const pintar = (aliados: FichaAliado[], desarrollo = false) =>
  renderToStaticMarkup(<Alianzas aliados={aliadosPublicables(aliados, { desarrollo })} />);

const enlaces = (html: string) => html.match(/<a [^>]*>/g) ?? [];

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe("qué aliados se muestran", () => {
  it("un aliado sin confirmar no se renderiza: quedan solo las invitaciones", () => {
    const html = pintar([aliado({ confirmado: false })]);
    expect(html).not.toContain("Salón Prueba");
    expect(html).not.toContain("Negocios que se unen");
    expect(html).toContain("¿Quieres ser aliado?");
    expect(html).toContain("¿Quieres un dispensador?");
    // "Alianzas" del menú tiene a dónde ir.
    expect(html.match(/<section id="alianzas"/g)).toHaveLength(1);
  });

  it("con aliados, las tarjetas y las invitaciones son dos bloques", () => {
    const html = pintar([aliado()]);
    expect(html).toMatch(/<section id="alianzas" class="bloque alianzas alianzas--uno"/);
    expect(pintar([aliado(), aliado({ id: "otro" })])).toMatch(
      /<section id="alianzas" class="bloque alianzas"/,
    );
    expect(html).toMatch(/<section id="sumate" class="bloque alianzas sumate"/);
  });

  it("hoy en producción sale Glen, confirmado por Luis para la presentación", async () => {
    expect((await getAliados({ desarrollo: false })).map((a) => a.id)).toEqual(["glen"]);
  });

  it("en desarrollo se ve lo no confirmado, sin distintivo", () => {
    const html = pintar([aliado({ confirmado: false })], true);
    expect(html).toContain("Salón Prueba");
    expect(html).not.toMatch(/borrador/i);
  });

  it("no hay tarjetas de relleno 'Tu negocio aquí'", () => {
    const html = pintar([aliado()]);
    expect(html).not.toContain("Tu negocio aquí");
    expect(html.match(/<article/g)).toHaveLength(1);
  });
});

describe("tarjeta de aliado", () => {
  it("sin logo muestra la inicial; con logo, la imagen", () => {
    expect(pintar([aliado()])).toMatch(/class="aliado__inicial" aria-hidden="true">S</);
    const html = pintar([
      aliado({ logo: { src: "/aliados/x.png", alt: "Logo de Salón Prueba", width: 128, height: 128 } }),
    ]);
    expect(html).toContain('alt="Logo de Salón Prueba"');
    expect(html).not.toContain("aliado__inicial");
  });

  it("sin redes no hay botones de redes", () => {
    const html = pintar([aliado()]);
    expect(html).not.toMatch(/Instagram|Facebook|WhatsApp de|aliado__redes/);
    expect(enlaces(html)).toHaveLength(1);
  });

  it("con redes y mapa, todo enlace externo abre aparte y de forma segura", () => {
    const html = pintar([
      aliado({
        lat: -14.8,
        lng: -74.9,
        instagramUrl: "https://www.instagram.com/prueba",
        facebookUrl: "https://www.facebook.com/prueba",
        whatsapp: "51900000000",
      }),
    ]);
    const todos = enlaces(html);
    expect(todos).toHaveLength(4);
    for (const a of todos) {
      expect(a).toContain('target="_blank"');
      expect(a).toContain('rel="noopener noreferrer"');
      expect(a).toContain("(se abre en otra pestaña)");
    }
    expect(html).toContain("query=-14.8,-74.9");
    expect(html).toContain('aria-label="Cómo llegar a Salón Prueba (se abre en otra pestaña)"');
  });

  it("el WhatsApp es el del aliado, con el saludo y su nombre accesible", () => {
    const html = pintar([aliado({ whatsapp: "51900000000" })]);
    const [, href] = html.match(/href="(https:\/\/wa\.me\/[^"]+)"/)!;
    const url = new URL(href);
    expect(url.pathname).toBe("/51900000000");
    expect(url.searchParams.get("text")).toBe("Hola, vi su negocio en la página de K&P");
    expect(html).toContain('aria-label="WhatsApp de Salón Prueba (se abre en otra pestaña)"');
  });

  it("un número mal escrito no se enlaza", () => {
    const html = pintar([aliado({ whatsapp: "+51 900 000 000" })]);
    expect(html).not.toMatch(/wa\.me|WhatsApp de/);
  });

  it("sin foto queda un panel sin texto; con foto, la imagen con su alt", () => {
    expect(pintar([aliado()])).toMatch(/<div class="marco marco--vacio" aria-hidden="true"><svg/);
    const html = pintar([aliado({ imagen: { src: "/aliados/local.jpg", alt: "Fachada del salón" } })]);
    expect(html).toContain('alt="Fachada del salón"');
    expect(html).not.toContain("marco--vacio");
  });

  it("sin dirección ni coordenadas no hay 'Cómo llegar'", () => {
    expect(pintar([aliado({ direccion: "" })])).not.toContain("Cómo llegar");
  });
});

describe("datos sin confirmar", () => {
  it("de un aliado confirmado no sale lo que no está confirmado", () => {
    const html = pintar([
      {
        ...aliado(),
        direccion: { valor: "Calle oculta 5", confirmado: false },
        instagramUrl: { valor: "https://www.instagram.com/oculto", confirmado: false },
        facebookUrl: { valor: "https://www.facebook.com/oculto", confirmado: false },
      },
    ]);
    expect(html).toContain("Salón Prueba");
    expect(html).not.toMatch(/Calle oculta|oculto|Instagram|Facebook|Cómo llegar/);
  });

  it("las redes llevan su ícono", () => {
    const html = pintar([aliado({ instagramUrl: "https://www.instagram.com/prueba" })]);
    expect(html).toMatch(/<a [^>]*instagram\.com\/prueba"[^>]*><svg/);
  });
});

describe("invitaciones a negocios", () => {
  const datos = { nombre: "Rosa", negocio: "Bodega Ñ & Hijos" };

  it.each([
    [serAliado.hoja, "Hola, soy Rosa de Bodega Ñ & Hijos. Quiero ser aliado de K&P y aparecer en la página."],
    [pedirDispensador.hoja, "Hola, soy Rosa de Bodega Ñ & Hijos. Me interesa un dispensador de K&P."],
  ])("el mensaje sale al número de K&P tomado solo del entorno", (hoja, texto) => {
    const url = new URL(enlaceDeEnvio(hoja, datos));
    expect(url.pathname).toBe("/51987654321");
    expect(url.searchParams.get("text")).toBe(texto);
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "");
    expect(() => enlaceDeEnvio(hoja, {})).toThrow(/NEXT_PUBLIC_WHATSAPP/);
  });

  it.each([serAliado.hoja, pedirDispensador.hoja])("la hoja pide nombre y negocio", (hoja) => {
    const html = renderToStaticMarkup(<PromoSheet hoja={hoja} onCerrar={() => {}} />);
    expect(html).toMatch(/<label for="[^"]+nombre"[^>]*>Nombre</);
    expect(html).toMatch(/<label for="[^"]+negocio"[^>]*>Negocio</);
    expect(html).toContain("No guardamos tus datos.");
    expect(html).not.toContain("comprobante");
  });

  it("solo la del dispensador lleva imagen, con su texto alternativo", () => {
    const [aliadoCta, dispensadorCta] = pintar([]).split('class="invita invita--dispensador"');
    expect(aliadoCta).not.toContain("<img");
    expect(dispensadorCta).toContain('alt="Dispensador de agua"');
    expect(dispensadorCta).toContain("dispensador.png");
    expect(dispensadorCta).toContain("según disponibilidad");
  });
});

describe("enlaces externos en la página completa", () => {
  it("K&P no enlaza redes; los aliados solo con lo que dice aliados.ts", async () => {
    const inicio = await Home();
    const pagina = renderToStaticMarkup(
      <>
        <SiteHeader />
        {inicio}
        <SiteFooter />
      </>,
    );
    const seccion = pagina.match(/<section id="alianzas"[\s\S]*?<\/section>/)![0];
    const resto = pagina.replace(seccion, "");
    expect(resto).not.toMatch(/facebook|instagram|tiktok|twitter|youtube|x\.com|wa\.link|google\.com\/maps/i);
    expect(resto).not.toMatch(/\b7(\s| )L\b/);

    const permitidos = (await getAliados({ desarrollo: false })).flatMap((a) => [
      a.instagramUrl,
      a.facebookUrl,
      comoLlegar(a),
      a.whatsapp && whatsappLinkTo(a.whatsapp, textos.saludo),
    ]);
    for (const [, href] of seccion.matchAll(/href="([^"]+)"/g)) {
      expect(permitidos).toContain(href.replaceAll("&amp;", "&"));
    }
  });
});

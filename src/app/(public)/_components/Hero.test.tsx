import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { creditos } from "../_content/creditos";
import { fotos } from "../_content/fotos";
import { negocio } from "../_content/negocio";
import { heroe } from "../_content/textos";
import { Hero } from "./Hero";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

beforeAll(() => {
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
});
afterAll(() => {
  vi.unstubAllEnvs();
});

describe("portada", () => {
  it("el titular, las zonas confirmadas y un botón que lleva a Pedir", () => {
    const html = renderToStaticMarkup(<Hero />);
    expect(html).toContain("El agua que llega hasta tu hogar");
    for (const zona of negocio.zonas.valor) expect(html).toContain(zona);
    expect(html).toMatch(/<a href="#pedir"[^>]*>Pedir mi agua<\/a>/);
    expect(html).not.toContain("wa.me");
  });

  it("los datos confirmados van repartidos, sin franja aparte", () => {
    const html = renderToStaticMarkup(<Hero />);
    // La antigüedad ya no sale aquí, pero el texto queda para otra sección.
    expect(html).not.toContain("años repartiendo agua");
    expect(heroe.antiguedad).toBe(`Más de ${negocio.aniosMinimos.valor} años repartiendo agua`);
    expect(html).toContain("Entrega gratis");
    expect(html).toContain("horario-vivo");
    expect(html).not.toContain('class="datos"');
  });

  it("las medidas del camión son las del archivo, para que no se deforme", () => {
    const foto = fotos.repartidora!;
    // Cabecera PNG: ancho y alto en los bytes 16 a 23.
    const png = readFileSync(`public${foto.src}`);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([foto.width, foto.height]);
  });

  it("toda foto activada existe en public/", () => {
    for (const foto of Object.values(fotos)) {
      if (foto) expect(existsSync(`public${foto.src}`), foto.src).toBe(true);
    }
  });
});

describe("pie", () => {
  it("sin botón de pedido ni frase de cierre; créditos con el correo a la vista", () => {
    const html = renderToStaticMarkup(<SiteFooter />);
    expect(html).not.toMatch(/Pedir por WhatsApp|siempre contigo/);
    expect(html).not.toContain("51987654321");
    expect(html).toContain(`https://wa.me/${creditos.whatsapp}?text=${encodeURIComponent(creditos.mensaje)}`);
    const correo = `mailto:${creditos.email}?subject=${encodeURIComponent(creditos.asunto)}`;
    expect(html).toContain(`<a href="${correo}">${creditos.email}</a>`);
  });
});

describe("cabecera", () => {
  it("enlaza las secciones; WhatsApp va solo dentro del menú de teléfono", () => {
    const html = renderToStaticMarkup(<SiteHeader />);
    for (const href of ["#pedir", "#promos", "#alianzas"]) {
      expect(html).toContain(`href="${href}"`);
    }
    const sinMenu = html.replace(/<dialog[\s\S]*<\/dialog>/, "");
    expect(sinMenu).not.toContain("wa.me");
    expect(sinMenu).not.toContain("Pedir por WhatsApp");
    expect(html).toContain("https://wa.me/51987654321");
    expect(html).toContain('aria-expanded="false"');
  });

  it("el menú de teléfono trae las secciones y Pedir por WhatsApp", () => {
    const menu = renderToStaticMarkup(<SiteHeader />).match(/<dialog[\s\S]*<\/dialog>/)![0];
    for (const texto of ["Pedir", "Promociones", "Alianzas", "Pedir por WhatsApp"]) {
      expect(menu).toContain(`>${texto}<`);
    }
    expect(menu).toContain("https://wa.me/51987654321");
  });

  it("sin promos vigentes no enlaza a la sección de promos", () => {
    expect(renderToStaticMarkup(<SiteHeader hayPromos={false} />)).not.toContain("#promos");
  });
});

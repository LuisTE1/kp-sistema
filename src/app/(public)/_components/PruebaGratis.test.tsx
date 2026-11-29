import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PUNTO_DE_EJEMPLO, puntosDePrueba } from "../_content/puntos";
import { PruebaGratis } from "./PruebaGratis";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe("PruebaGratis", () => {
  it("lo publicado no incluye el marcador de ejemplo", () => {
    expect(puntosDePrueba).not.toContainEqual(PUNTO_DE_EJEMPLO);
    expect(renderToStaticMarkup(<PruebaGratis />)).not.toContain("EJEMPLO");
  });

  it("sin puntos muestra 'Próximamente' y no dibuja el mapa", () => {
    const html = renderToStaticMarkup(<PruebaGratis puntos={[]} />);
    expect(html).toContain("Próximamente");
    expect(html).not.toContain("mapa__plano");
    expect(html).not.toContain("en el mapa");
  });

  it("con puntos dibuja el mapa y la lista con sus datos", () => {
    const html = renderToStaticMarkup(<PruebaGratis puntos={[PUNTO_DE_EJEMPLO]} />);
    expect(html).toContain('role="img"');
    expect(html).toContain("Mapa esquemático de los puntos de prueba");
    expect(html).toContain(PUNTO_DE_EJEMPLO.nombre);
    expect(html).toContain("--x:50%");
    expect(html).not.toContain("Próximamente");
  });

  it("el registro es por WhatsApp con el mensaje de prueba gratis", () => {
    const html = renderToStaticMarkup(<PruebaGratis puntos={[]} />);
    expect(html).toContain("https://wa.me/51987654321?text=Hola%20K%26P%2C%20quiero%20probar%20el%20agua%20gratis.");
    expect(html).not.toContain("<form");
    expect(html).not.toContain("<input");
  });
});

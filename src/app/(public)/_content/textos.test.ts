import { describe, expect, it } from "vitest";
import { mensajes } from "./mensajes";
import * as textos from "./textos";

const todoElTexto = JSON.stringify({ ...textos, mensajes });

describe("textos de la página pública", () => {
  it("la zona de reparto es Nasca, Palpa, Marcona, Acarí y Chala", () => {
    expect(textos.zonaDeReparto).toBe("Nasca, Palpa, Marcona, Acarí y Chala");
    expect(textos.heroe.texto).toContain(textos.zonaDeReparto);
    expect(textos.pie.zona).toContain(textos.zonaDeReparto);
    expect(textos.sitio.descripcion).toContain(textos.zonaDeReparto);
  });

  it("no queda ninguna mención a 'provincia de Nasca'", () => {
    expect(todoElTexto).not.toMatch(/provincia/i);
  });

  it("muestra las presentaciones de 20 L y 7 L", () => {
    expect(textos.presentaciones.map((p) => p.replace(/ /g, " "))).toEqual(["20 L", "7 L"]);
  });

  it("K&P Recomienda no muestra montos de comisión", () => {
    const recomienda = JSON.stringify([textos.promociones.recomienda, mensajes.recomienda]);
    expect(recomienda).not.toMatch(/S\/|\d|%|soles|comisi/i);
  });

  it("los teléfonos del pie siguen sin publicarse", () => {
    expect(textos.pie.telefonos).toEqual([]);
  });

  it("la frase del héroe tiene 12 palabras o menos", () => {
    expect(textos.heroe.texto.split(/\s+/).length).toBeLessThanOrEqual(12);
  });
});

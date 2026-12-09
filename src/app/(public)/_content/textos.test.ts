import { describe, expect, it } from "vitest";
import { mensajes } from "./mensajes";
import * as textos from "./textos";

const todoElTexto = JSON.stringify({ ...textos, mensajes });
const sinNbsp = (s: string) => s.replace(/ /g, " ");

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

  it("solo menciona la presentación de 20 L, nunca la de 7 L", () => {
    expect(sinNbsp(textos.sitio.descripcion)).toContain("20 L");
    expect(sinNbsp(todoElTexto)).not.toMatch(/\b7 L\b/);
  });

  it("formas de pago: efectivo, Yape o Plin", () => {
    expect(textos.comoPedir.pasos[2].texto).toBe("Efectivo, Yape o Plin");
  });

  it("los cuatro pasos del formulario, sin mencionar llamadas", () => {
    expect(textos.comoPedir.pasos.map((p) => p.titulo)).toEqual([
      "Completa tus datos y elige tu producto",
      "Comparte tu ubicación",
      "Elige cómo pagas",
      "Envía tu pedido y recibe tu agua en casa",
    ]);
    expect(textos.comoPedir.pasos[1].texto).toBe("Usa tu ubicación y envíala también por WhatsApp");
    expect(textos.comoPedir.pasos[1].nota).toBe(
      "Importante: al abrir WhatsApp, envía también tu ubicación actual (📎 → Ubicación) para que lleguemos más rápido.",
    );
    expect(JSON.stringify(textos.comoPedir)).not.toMatch(/llam/i);
  });

  it("la frase del héroe tiene 12 palabras o menos", () => {
    expect(textos.heroe.texto.split(/\s+/).length).toBeLessThanOrEqual(12);
  });
});

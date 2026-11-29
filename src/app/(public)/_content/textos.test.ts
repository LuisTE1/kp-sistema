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

  it("muestra las presentaciones de 20 L y 7 L; solo la de 20 L con precio", () => {
    expect(textos.presentaciones.map((p) => sinNbsp(p.litros))).toEqual(["20 L", "7 L"]);
    expect(sinNbsp(textos.presentaciones[0].precio ?? "")).toBe("S/ 10");
    expect(textos.presentaciones[1].precio).toBeNull();
  });

  it("la franja de confianza tiene los tres datos, sin puntos medios", () => {
    expect(textos.confianza.datos.map(sinNbsp)).toEqual([
      "Más de 4 años repartiendo agua",
      "Entrega gratis",
      "Todos los días, de 7 am a 9 pm",
    ]);
    expect(textos.confianza.datos.join("")).not.toContain("·");
  });

  it("formas de pago: efectivo, Yape o Plin", () => {
    expect(textos.promociones.recarga.pagos).toBe("Paga en efectivo, Yape o Plin.");
  });

  it("Empresas dice a quién atendemos y el dispensador según disponibilidad", () => {
    expect(textos.promociones.empresas.texto).toContain(
      "Atendemos familias, restaurantes, oficinas, tiendas, grifos y colegios.",
    );
    expect(textos.promociones.empresas.texto).toContain("según disponibilidad");
  });

  it("el primer paso es 'Escríbenos por WhatsApp', sin mencionar llamadas", () => {
    expect(textos.comoPedir.pasos[0].titulo).toBe("Escríbenos por WhatsApp");
    expect(JSON.stringify(textos.comoPedir)).not.toMatch(/llam/i);
  });

  it("K&P Recomienda: sin recompensas ni montos, 'Pregúntanos cómo' y solo mayores de edad", () => {
    const { recomienda } = textos.promociones;
    const todo = JSON.stringify([recomienda, mensajes.recomienda]);
    expect(todo).not.toMatch(/S\/|\d|%|soles|comisi|benefici|recompens|premi|gana/i);
    expect(recomienda.boton).toBe("Pregúntanos cómo");
    expect(recomienda.nota).toBe("Solo mayores de edad.");
  });

  it("la frase del héroe tiene 12 palabras o menos", () => {
    expect(textos.heroe.texto.split(/\s+/).length).toBeLessThanOrEqual(12);
  });
});

import { describe, expect, it } from "vitest";
import { negocio } from "./negocio";
import { formatearSoles } from "./precios";

// Intl usa un espacio sin salto entre "S/" y la cifra.
const sinNbsp = (s: string) => s.replace(/ /g, " ");

describe("formatearSoles", () => {
  it("muestra soles enteros sin decimales", () => {
    expect(sinNbsp(formatearSoles(1000))).toBe("S/ 10");
  });

  it("muestra dos decimales cuando hay céntimos", () => {
    expect(sinNbsp(formatearSoles(1250))).toBe("S/ 12.50");
  });

  it("rechaza montos que no son céntimos enteros", () => {
    expect(() => formatearSoles(10.5)).toThrow(/céntimos enteros/);
  });

  it("el bidón de 20 L cuesta S/ 10 (1000 céntimos) y está confirmado", () => {
    expect(negocio.productos).toEqual([
      { id: "bidon-20", nombre: "Bidón de 20\u00a0L", precio: 1000, confirmado: true },
    ]);
  });
});

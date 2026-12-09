import { describe, expect, it } from "vitest";
import { ARRIBA, cabeceraSegunScroll, UMBRAL } from "./estado";

describe("cabecera según el desplazamiento", () => {
  it("arriba del todo está visible y transparente, suba o baje", () => {
    expect(cabeceraSegunScroll(0, UMBRAL)).toEqual(ARRIBA);
    expect(cabeceraSegunScroll(900, 0)).toEqual(ARRIBA);
  });

  it("al bajar pasados los 80 px se esconde", () => {
    expect(cabeceraSegunScroll(UMBRAL, UMBRAL + 1)).toEqual({ oculta: true, conFondo: true });
  });

  it("al subir reaparece con fondo", () => {
    expect(cabeceraSegunScroll(900, 800)).toEqual({ oculta: false, conFondo: true });
  });

  it("al cargar a media página se ve, con fondo", () => {
    expect(cabeceraSegunScroll(500, 500)).toEqual({ oculta: false, conFondo: true });
  });
});

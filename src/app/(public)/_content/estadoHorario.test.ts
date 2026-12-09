import { describe, expect, it } from "vitest";
import { estadoDelHorario, leerHorario } from "./estadoHorario";
import { negocio } from "./negocio";

const horario = leerHorario(negocio.horario.valor)!;
/** Hora de Lima (UTC−5) de un día cualquiera. */
const lima = (hora: string) => Date.parse(`2026-12-08T${hora}:00-05:00`);
const texto = (hora: string) => estadoDelHorario(horario, lima(hora)).texto.replace(/ /g, " ");

describe("horario en vivo", () => {
  it("entiende el horario de negocio.ts", () => {
    expect(horario).toMatchObject({ abre: 7, cierra: 21 });
  });

  it("no adivina un horario escrito de otra forma", () => {
    expect(leerHorario("Lunes a sábado, de 8 am a 6 pm")).toBeNull();
  });

  it("abierto desde las 7 hasta antes de las 9 pm, hora de Lima", () => {
    for (const hora of ["07:00", "13:30", "20:59"]) {
      expect(texto(hora)).toBe("Abierto ahora · hasta las 9 pm");
    }
  });

  it("cerrado: de noche abre mañana y de madrugada abre hoy", () => {
    expect(texto("21:00")).toBe("Cerrado · abrimos mañana a las 7 am");
    expect(texto("23:59")).toBe("Cerrado · abrimos mañana a las 7 am");
    expect(texto("05:00")).toBe("Cerrado · abrimos hoy a las 7 am");
  });
});

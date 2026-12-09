import { describe, expect, it } from "vitest";
import { getAliados } from "./aliados";
import { avisoDePendientes } from "./pendientes";
import { getPromociones } from "./promociones";

describe("aviso del build", () => {
  it("nombra cada promo y aliado que se ve en desarrollo pero no en producción", async () => {
    const aviso = avisoDePendientes();
    const publicadas = (await getPromociones({ desarrollo: false })).map((v) => v.promo.id);
    for (const { promo } of await getPromociones({ desarrollo: true })) {
      expect(aviso.includes(`"${promo.id}"`)).toBe(!publicadas.includes(promo.id));
    }
    const confirmados = (await getAliados({ desarrollo: false })).map((a) => a.nombre);
    for (const { nombre } of await getAliados({ desarrollo: true })) {
      expect(aviso.includes(nombre)).toBe(!confirmados.includes(nombre));
    }
  });
});

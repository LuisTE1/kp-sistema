import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { iniciarReloj, terminaEn, tiempoRestante, vigentes } from "./vigencia";

const enLima = (instante: number) =>
  new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    dateStyle: "short",
    timeStyle: "short",
    hourCycle: "h23",
  }).format(instante);

const veinteDias = { tipo: "fecha", inicio: "2026-12-10", duracionDias: 20 } as const;

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("terminaEn", () => {
  it.each(["America/Lima", "UTC", "Asia/Tokyo"])(
    "termina a las 00:00 de Lima, aunque el equipo esté en %s",
    (zona) => {
      vi.stubEnv("TZ", zona);
      const fin = terminaEn(veinteDias)!;
      expect(new Date(fin).toISOString()).toBe("2026-12-30T05:00:00.000Z");
      expect(enLima(fin)).toMatch(/30\/12\/(20)?26.*00:00/);
    },
  );

  it("sin inicio, o si no es por fecha, no hay fin", () => {
    expect(terminaEn({ ...veinteDias, inicio: null })).toBeNull();
    expect(terminaEn({ tipo: "stock", restante: 3 })).toBeNull();
    expect(terminaEn({ tipo: "permanente" })).toBeNull();
  });

  it("rechaza una fecha mal escrita", () => {
    expect(() => terminaEn({ ...veinteDias, inicio: "10/12/2026" })).toThrow(/AAAA-MM-DD/);
  });
});

describe("tiempoRestante", () => {
  const fin = terminaEn(veinteDias)!;

  it("cuenta días, horas y minutos desde la hora de Lima", () => {
    vi.setSystemTime(new Date("2026-12-27T20:30:00-05:00"));
    expect(tiempoRestante(fin, Date.now())).toEqual({ dias: 2, horas: 3, minutos: 30 });
  });

  it("al empezar muestra la duración completa", () => {
    vi.setSystemTime(new Date("2026-12-10T00:00:00-05:00"));
    expect(tiempoRestante(fin, Date.now())).toEqual({ dias: 20, horas: 0, minutos: 0 });
  });

  it("el último minuto no se ve como cero, y nunca es negativo", () => {
    expect(tiempoRestante(fin, fin - 1_000)).toEqual({ dias: 0, horas: 0, minutos: 1 });
    expect(tiempoRestante(fin, fin + 90_000)).toEqual({ dias: 0, horas: 0, minutos: 0 });
  });
});

describe("iniciarReloj", () => {
  it("avisa al empezar y cada 30 s, no cada segundo", () => {
    vi.setSystemTime(0);
    const avisos: number[] = [];
    const detener = iniciarReloj([600_000], (ahora) => avisos.push(ahora));
    vi.advanceTimersByTime(90_000);
    expect(avisos).toEqual([0, 30_000, 60_000, 90_000]);
    detener();
    vi.advanceTimersByTime(90_000);
    expect(avisos).toHaveLength(4);
  });

  it("la promo desaparece justo al vencer, sin recargar", () => {
    vi.setSystemTime(0);
    const promos = [
      { id: "con-fecha", termina: 45_000 },
      { id: "permanente", termina: null },
    ];
    let enPantalla = vigentes(promos, null);
    iniciarReloj([45_000], (ahora) => (enPantalla = vigentes(promos, ahora)));
    vi.advanceTimersByTime(44_999);
    expect(enPantalla.map((p) => p.id)).toEqual(["con-fecha", "permanente"]);
    vi.advanceTimersByTime(1);
    expect(enPantalla.map((p) => p.id)).toEqual(["permanente"]);
    expect(vi.getTimerCount()).toBe(0);
  });
});

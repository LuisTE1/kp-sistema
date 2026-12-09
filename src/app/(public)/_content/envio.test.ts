import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  armarMensaje,
  type DatosHoja,
  enlaceDeEnvio,
  limpiarNombre,
  validarCampo,
} from "./envio";
import { datosHoja, getPromociones } from "./promociones";

const NUMERO_KP = "51987654321";
const persona = { nombre: "María José", apellido: "O'Brien-Ñahui" };

let simple: DatosHoja;
let kpGlen: DatosHoja;
let glenKp: DatosHoja;

beforeEach(async () => {
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP", NUMERO_KP);
  [simple, kpGlen, glenKp] = (await getPromociones({ desarrollo: true })).map(datosHoja);
});
afterEach(() => {
  vi.unstubAllEnvs();
});

const leer = (url: string) => {
  const u = new URL(url);
  return { numero: u.pathname.slice(1), texto: u.searchParams.get("text") };
};
const sinNbsp = (s: string) => s.replace(/\u00a0/g, " ");

describe("mensajes de las promos", () => {
  it("10+1", () => {
    expect(armarMensaje(simple, persona)).toBe(
      "Hola K&P, soy María José O'Brien-Ñahui. Quiero la promoción: Una recarga gratis por cada 10.",
    );
  });

  it("quien compró en K&P pide su 10% en Glen", () => {
    expect(armarMensaje(kpGlen, persona)).toBe(
      "Hola, soy María José O'Brien-Ñahui. Compré en K&P y quiero mi 10% de descuento en Glen. Te adjunto mi comprobante.",
    );
  });

  it("quien estuvo en Glen pide sus S/ 2 en la recarga", () => {
    expect(sinNbsp(armarMensaje(glenKp, persona))).toBe(
      "Hola, soy María José O'Brien-Ñahui. Estuve en Glen y quiero mis S/ 2 de descuento en mi recarga K&P. Te adjunto mi comprobante.",
    );
  });

  it("tildes, '&' y comillas llegan enteros, como texto y sin HTML", () => {
    const hoja: DatosHoja = { ...simple, titulo: 'Agua "pura" & fría <10+1> ¡ya!' };
    const { texto } = leer(enlaceDeEnvio(hoja, persona));
    expect(texto).toContain('Agua "pura" & fría <10+1> ¡ya!');
    expect(texto).not.toMatch(/&amp;|&quot;|&lt;|&#/);
  });

  it("un texto largo se envía completo", () => {
    const titulo = "Promoción muy larga ".repeat(60).trim();
    expect(leer(enlaceDeEnvio({ ...simple, titulo }, persona)).texto).toContain(titulo);
  });

  it("lo escrito no se interpreta como otra marca de la plantilla", () => {
    const texto = armarMensaje(simple, { nombre: "{titulo}", apellido: "$&" });
    expect(texto).toContain("soy {titulo} $&.");
  });

  it("la vista previa marca con … lo que falta", () => {
    expect(armarMensaje(simple, {})).toContain("soy … ….");
  });
});

describe("a quién se envía", () => {
  it("todo llega a K&P, con el número tomado solo de NEXT_PUBLIC_WHATSAPP", () => {
    for (const hoja of [simple, kpGlen, glenKp]) {
      expect(leer(enlaceDeEnvio(hoja, persona)).numero).toBe(NUMERO_KP);
    }
    expect(JSON.stringify([simple, kpGlen, glenKp])).not.toMatch(/\d{9,}/);
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "");
    expect(() => enlaceDeEnvio(simple, persona)).toThrow(/NEXT_PUBLIC_WHATSAPP/);
  });

  it("solo las de Glen piden comprobante", () => {
    expect([simple, kpGlen, glenKp].map((h) => h.comprobante)).toEqual([false, true, true]);
  });
});

const validarNombre = (valor: string) => validarCampo("nombre", valor);

describe("validación de nombres", () => {
  it.each(["Ana", "José", "Núñez", "O'Brien", "D’Ángelo", "Ana María", "Pérez-Gómez", "Li", "  Rosa  "])(
    "acepta %j",
    (valor) => expect(validarNombre(valor)).toBeNull(),
  );

  it.each([
    ["", "vacio"],
    ["   ", "vacio"],
    ["A", "largo"],
    ["a".repeat(41), "largo"],
    ["Ana3", "caracteres"],
    ["<b>Ana</b>", "caracteres"],
    ["Ana & Luis", "caracteres"],
    ["--", "caracteres"],
    ["Ana 😀", "caracteres"],
  ])("rechaza %j (%s)", (valor, error) => expect(validarNombre(valor)).toBe(error));

  it.each(["Bodega San José", "Salón 24", "Ana & Luis S.A.C.", "D'Gala, Spa"])(
    "como nombre de negocio acepta %j",
    (valor) => expect(validarCampo("negocio", valor)).toBeNull(),
  );

  it.each([
    ["", "vacio"],
    ["A", "largo"],
    ["a".repeat(61), "largo"],
    ["<script>", "caracteres"],
    ["&&", "caracteres"],
  ])("como nombre de negocio rechaza %j (%s)", (valor, error) =>
    expect(validarCampo("negocio", valor)).toBe(error),
  );

  it("quita espacios sobrantes y une las tildes sueltas", () => {
    expect(limpiarNombre("  Ana    María \n")).toBe("Ana María");
    expect(limpiarNombre("José")).toBe("José");
    expect(validarNombre("a".repeat(40))).toBeNull();
  });
});

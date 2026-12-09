import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  acotarUnidades,
  enlaceDePedido,
  EXACTO,
  leerSoles,
  mensajeDePedido,
  type Pedido,
  pedidoVacio,
  type Producto,
  totalEnCentimos,
  validarPedido,
} from "./pedido";

/** Dos productos de mentira para probar la suma; hoy se publica uno. */
const PRODUCTOS: Producto[] = [
  { id: "a", nombre: "Bidón de 20 L", precio: 1000 },
  { id: "b", nombre: "Producto de prueba", precio: 350 },
];
const REGLAS = { productos: PRODUCTOS, pagos: ["efectivo", "Yape", "Plin"] };
const pedido = (cambios: Partial<Pedido> = {}): Pedido => ({
  nombres: "Rosa María",
  apellidos: "Ñahui Quispe",
  cantidades: { a: 2 },
  direccion: "Jr. Lima 100, frente al parque",
  pago: "efectivo",
  conCuanto: EXACTO,
  ubicacion: null,
  ...cambios,
});
const mensaje = (cambios: Partial<Pedido> = {}) =>
  mensajeDePedido(pedido(cambios), PRODUCTOS).replace(/ /g, " ");

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP", "51987654321");
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe("mensaje del pedido", () => {
  it("completo, en efectivo con el monto justo, sin ubicación ni zona", () => {
    expect(mensaje()).toBe(
      [
        "Hola, soy Rosa María Ñahui Quispe.",
        "Mi pedido:",
        "2 × Bidón de 20 L",
        "Total: S/ 20.",
        "Pago exacto.",
        "Dirección: Jr. Lima 100, frente al parque.",
      ].join("\n"),
    );
  });

  it("varios productos: una línea cada uno y el total sumado", () => {
    const texto = mensaje({ cantidades: { a: 2, b: 3 } });
    expect(texto).toContain("Mi pedido:\n2 × Bidón de 20 L\n3 × Producto de prueba\nTotal: S/ 30.50.");
  });

  it("no lista los productos en cero ni los que no existen", () => {
    const texto = mensaje({ cantidades: { a: 0, b: 1, oculto: 9 } });
    expect(texto).toContain("Mi pedido:\n1 × Producto de prueba\nTotal: S/ 3.50.");
    expect(texto).not.toMatch(/Bidón|9 ×/);
  });

  it.each([
    ["50", "Pago en efectivo con S/ 50, necesito vuelto de S/ 30."],
    ["20,50", "Pago en efectivo con S/ 20.50, necesito vuelto de S/ 0.50."],
    ["20", "Pago exacto."],
  ])("en efectivo con %s", (conCuanto, frase) => {
    expect(mensaje({ conCuanto })).toContain(frase);
    expect(mensaje({ conCuanto })).not.toContain("comprobante");
  });

  it.each(["Yape", "Plin"])("con %s avisa del comprobante y no habla de vuelto", (pago) => {
    const texto = mensaje({ pago, conCuanto: "100" });
    expect(texto).toContain(`Pago con ${pago}.\nTe envío el comprobante por aquí.`);
    expect(texto).not.toContain("vuelto");
  });

  it("con ubicación: dirección y enlace al mapa en la última línea", () => {
    const texto = mensaje({ ubicacion: { lat: -14.8294, lng: -74.9439 } });
    expect(texto.split("\n").at(-1)).toBe(
      "Dirección: Jr. Lima 100, frente al parque. Ubicación: https://www.google.com/maps?q=-14.8294,-74.9439",
    );
  });

  it("sin ubicación: solo la dirección escrita, sin enlaces", () => {
    const texto = mensaje();
    expect(texto.endsWith("Dirección: Jr. Lima 100, frente al parque.")).toBe(true);
    expect(texto).not.toMatch(/http|Ubicación|Zona/);
  });

  it("limpia espacios y no repite el punto final", () => {
    const texto = mensaje({ nombres: "  Rosa   María ", direccion: " Mz.  B lote 4. " });
    expect(texto).toContain("soy Rosa María Ñahui Quispe.");
    expect(texto.endsWith("Dirección: Mz. B lote 4.")).toBe(true);
  });

  it("sale al número del entorno, codificado y con sus saltos de línea", () => {
    const datos = pedido({ direccion: "Esq. Grau & Bolognesi #2" });
    const enlace = enlaceDePedido(datos, PRODUCTOS);
    const url = new URL(enlace);
    expect(url.origin + url.pathname).toBe("https://wa.me/51987654321");
    expect(url.searchParams.get("text")).toBe(mensajeDePedido(datos, PRODUCTOS));
    for (const codigo of ["%26", "%23", "%0A"]) expect(enlace).toContain(codigo);
  });
});

describe("cantidades y total", () => {
  it("empieza con una unidad del primer producto", () => {
    expect(pedidoVacio(PRODUCTOS).cantidades).toEqual({ a: 1 });
    expect(pedidoVacio([]).cantidades).toEqual({});
  });

  it("el total suma precio por cantidad, en céntimos", () => {
    expect(totalEnCentimos(pedido({ cantidades: { a: 50, b: 50 } }), PRODUCTOS)).toBe(67500);
    expect(totalEnCentimos(pedido({ cantidades: {} }), PRODUCTOS)).toBe(0);
  });

  it.each([
    [0, 0],
    [-4, 0],
    [51, 50],
    [2.9, 2],
    [Number.NaN, 0],
  ])("%s unidades se acotan a %s", (entrada, salida) => {
    expect(acotarUnidades(entrada)).toBe(salida);
  });
});

describe("validación", () => {
  it("un pedido completo no tiene errores", () => {
    expect(validarPedido(pedido(), REGLAS)).toEqual({});
  });

  it("vacío: falta todo", () => {
    const vacio = pedido({ nombres: "", apellidos: " ", cantidades: {}, direccion: "  ", pago: "" });
    expect(validarPedido(vacio, REGLAS)).toEqual({
      nombres: "vacio",
      apellidos: "vacio",
      productos: "vacio",
      direccion: "vacio",
      pago: "vacio",
    });
  });

  it("hace falta al menos una unidad", () => {
    expect(validarPedido(pedido({ cantidades: { a: 0, b: 0 } }), REGLAS).productos).toBe("vacio");
    expect(validarPedido(pedido({ cantidades: { b: 1 } }), REGLAS).productos).toBeUndefined();
  });

  it.each(["nombres", "apellidos"] as const)("%s: de 2 a 40 letras", (campo) => {
    const error = (valor: string) => validarPedido(pedido({ [campo]: valor }), REGLAS)[campo];
    expect(error("A")).toBe("largo");
    expect(error("a".repeat(41))).toBe("largo");
    expect(error("Rosa 2")).toBe("caracteres");
    expect(error("Al")).toBeUndefined();
    expect(error("a".repeat(40))).toBeUndefined();
  });

  it("dirección de 5 a 160 caracteres", () => {
    const error = (direccion: string) => validarPedido(pedido({ direccion }), REGLAS).direccion;
    expect(error("Jr 1")).toBe("largo");
    expect(error("x".repeat(161))).toBe("largo");
    expect(error("Jr. 1")).toBeUndefined();
    expect(error("x".repeat(160))).toBeUndefined();
  });

  it("solo acepta pagos publicados", () => {
    expect(validarPedido(pedido({ pago: "tarjeta" }), REGLAS)).toEqual({ pago: "vacio" });
  });

  it("en efectivo hay que decir con cuánto, y alcanzar el total", () => {
    const error = (conCuanto: string) => validarPedido(pedido({ conCuanto }), REGLAS).conCuanto;
    expect(error("")).toBe("vacio");
    expect(error("veinte")).toBe("formato");
    expect(error("19.99")).toBe("menor");
    expect(error("20")).toBeUndefined();
    expect(error(EXACTO)).toBeUndefined();
  });

  it("con Yape o Plin no se pregunta con cuánto", () => {
    expect(validarPedido(pedido({ pago: "Plin", conCuanto: "" }), REGLAS)).toEqual({});
  });

  it("lee soles a céntimos enteros", () => {
    expect(leerSoles("50")).toBe(5000);
    expect(leerSoles(" 12.5 ")).toBe(1250);
    expect(leerSoles("0,05")).toBe(5);
    expect(leerSoles("19.99")).toBe(1999);
    for (const malo of ["", "1.234", "1e3", "S/ 5", "5."]) expect(leerSoles(malo)).toBeNull();
  });
});

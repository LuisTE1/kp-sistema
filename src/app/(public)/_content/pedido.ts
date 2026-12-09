/**
 * El pedido de la página: validarlo, calcular su total y armar el mensaje de
 * WhatsApp. Funciones puras, sin datos del negocio (entran por parámetro): se
 * usan en el navegador y no guardan ni registran nada. Los montos van en
 * céntimos enteros.
 */
import { whatsappLink } from "@/modules/whatsapp";
import { ubicacionEnMapa } from "./enlaces";
import { type ErrorDeCampo, limpiarNombre, validarCampo } from "./envio";
import { formatearSoles } from "./precios";

/** Por producto. */
export const MAX_UNIDADES = 50;
export const MIN_DIRECCION = 5;
export const MAX_DIRECCION = 160;
/** En `conCuanto`: paga con el monto justo, sea cual sea el total. */
export const EXACTO = "exacto";
/** Billetes de los atajos, en céntimos. */
export const ATAJOS = [2000, 5000, 10000] as const;

export type Producto = { id: string; nombre: string; precio: number };
export type Ubicacion = { lat: number; lng: number };

export type Pedido = {
  nombres: string;
  apellidos: string;
  /** Unidades de cada producto, por su id. */
  cantidades: Readonly<Record<string, number>>;
  direccion: string;
  /** "efectivo", "Yape" o "Plin"; "" si todavía no elige. */
  pago: string;
  /** Solo en efectivo: EXACTO o los soles tal como se escriben. */
  conCuanto: string;
  /** La que la persona decidió compartir, o null. */
  ubicacion: Ubicacion | null;
};

/** Al empezar, una unidad del primer producto. */
export const pedidoVacio = (productos: readonly Producto[]): Pedido => ({
  nombres: "",
  apellidos: "",
  cantidades: productos[0] ? { [productos[0].id]: 1 } : {},
  direccion: "",
  pago: "",
  conCuanto: "",
  ubicacion: null,
});

export type ErroresDePedido = {
  nombres?: ErrorDeCampo;
  apellidos?: ErrorDeCampo;
  productos?: "vacio";
  direccion?: "vacio" | "largo";
  pago?: "vacio";
  conCuanto?: "vacio" | "formato" | "menor";
};

/** Entre cero y el máximo, y siempre entero. */
export const acotarUnidades = (n: number) => Math.min(MAX_UNIDADES, Math.max(0, Math.trunc(n) || 0));

/** Cada producto con sus unidades y su subtotal. */
export const lineasDe = (pedido: Pedido, productos: readonly Producto[]) =>
  productos.map((producto) => {
    const cantidad = acotarUnidades(pedido.cantidades[producto.id] ?? 0);
    return { producto, cantidad, subtotal: producto.precio * cantidad };
  });

export const totalEnCentimos = (pedido: Pedido, productos: readonly Producto[]) =>
  lineasDe(pedido, productos).reduce((suma, linea) => suma + linea.subtotal, 0);

/** "50", "50.5" o "50,50" → céntimos, sin pasar por decimales. Null si no es un monto. */
export function leerSoles(texto: string): number | null {
  const partes = /^(\d{1,5})(?:[.,](\d{1,2}))?$/.exec(texto.trim());
  return partes ? Number(partes[1]) * 100 + Number((partes[2] ?? "").padEnd(2, "0")) : null;
}

/** Cuánto entrega quien paga en efectivo, en céntimos. */
const entregado = (conCuanto: string, total: number) =>
  conCuanto === EXACTO ? total : leerSoles(conCuanto);

function errorDeEfectivo(conCuanto: string, total: number): ErroresDePedido["conCuanto"] {
  if (!conCuanto.trim()) return "vacio";
  const monto = entregado(conCuanto, total);
  if (monto === null) return "formato";
  return monto < total ? "menor" : undefined;
}

/** Un objeto vacío significa que el pedido está listo para enviarse. */
export function validarPedido(
  pedido: Pedido,
  { productos, pagos }: { productos: readonly Producto[]; pagos: readonly string[] },
): ErroresDePedido {
  const errores: ErroresDePedido = {};
  const nombres = validarCampo("nombre", pedido.nombres);
  if (nombres) errores.nombres = nombres;
  const apellidos = validarCampo("apellido", pedido.apellidos);
  if (apellidos) errores.apellidos = apellidos;

  if (!lineasDe(pedido, productos).some((linea) => linea.cantidad > 0)) errores.productos = "vacio";

  const largo = [...limpiarNombre(pedido.direccion)].length;
  if (largo === 0) errores.direccion = "vacio";
  else if (largo < MIN_DIRECCION || largo > MAX_DIRECCION) errores.direccion = "largo";

  if (!pagos.includes(pedido.pago)) errores.pago = "vacio";

  const total = totalEnCentimos(pedido, productos);
  if (pedido.pago === "efectivo" && total > 0) {
    const error = errorDeEfectivo(pedido.conCuanto, total);
    if (error) errores.conCuanto = error;
  }
  return errores;
}

/** La frase sobre el pago. */
function frasePago({ pago, conCuanto }: Pedido, total: number): string {
  if (pago !== "efectivo") return `Pago con ${pago}.`;
  const monto = entregado(conCuanto, total);
  if (monto === null || monto < total) return "Pago en efectivo.";
  return monto === total
    ? "Pago exacto."
    : `Pago en efectivo con ${formatearSoles(monto)}, necesito vuelto de ${formatearSoles(monto - total)}.`;
}

/** Una idea por línea, para que se lea de un vistazo en WhatsApp. */
export function mensajeDePedido(pedido: Pedido, productos: readonly Producto[]): string {
  const direccion = limpiarNombre(pedido.direccion).replace(/\.+$/, "");
  const total = totalEnCentimos(pedido, productos);
  return [
    `Hola, soy ${limpiarNombre(pedido.nombres)} ${limpiarNombre(pedido.apellidos)}.`,
    "Mi pedido:",
    ...lineasDe(pedido, productos)
      .filter((linea) => linea.cantidad > 0)
      .map((linea) => `${linea.cantidad} × ${linea.producto.nombre}`),
    `Total: ${formatearSoles(total)}.`,
    frasePago(pedido, total),
    pedido.pago !== "efectivo" && "Te envío el comprobante por aquí.",
    // Al final y sin punto tras el enlace, para que llegue entero.
    pedido.ubicacion
      ? `Dirección: ${direccion}. Ubicación: ${ubicacionEnMapa(pedido.ubicacion)}`
      : `Dirección: ${direccion}.`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Al WhatsApp de K&P (NEXT_PUBLIC_WHATSAPP). */
export const enlaceDePedido = (pedido: Pedido, productos: readonly Producto[]) =>
  whatsappLink(mensajeDePedido(pedido, productos));

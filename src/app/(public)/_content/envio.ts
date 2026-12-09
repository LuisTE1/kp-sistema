/**
 * Lo que hace la hoja de una promo con lo que escribe la persona: limpiar,
 * validar, armar el mensaje y elegir a quién se envía. Se usa en el navegador
 * y no guarda ni registra nada.
 */
import { whatsappLink } from "@/modules/whatsapp";

export type Campo = {
  id: "nombre" | "apellido" | "negocio";
  etiqueta: string;
  autoComplete: "given-name" | "family-name" | "name" | "organization";
};

/** Lo único de una promo (o de una invitación) que viaja al navegador. */
export type DatosHoja = {
  titulo: string;
  campos: readonly Campo[];
  /** El mensaje, con una marca {…} por cada campo. */
  plantilla: string;
  /** Recuerda adjuntar la foto del comprobante. */
  comprobante?: boolean;
};

export const LARGO_MINIMO = 2;
/** El nombre de un negocio puede ser más largo y llevar cifras o "&". */
export const LARGO_MAXIMO: Record<Campo["id"], number> = {
  nombre: 40,
  apellido: 40,
  negocio: 60,
};

// Letras de cualquier idioma (con sus tildes), espacios, apóstrofe (recto o el
// curvo que escriben los teléfonos) y guion.
const DE_PERSONA = new RegExp("^[\\p{L}\\p{M} '’-]+$", "u");
const ALGUNA_LETRA = new RegExp("\\p{L}", "u");
const DE_NEGOCIO = new RegExp("^[\\p{L}\\p{M}\\p{N} '’&.,-]+$", "u");
const ALGUNA_LETRA_O_CIFRA = new RegExp("[\\p{L}\\p{N}]", "u");

/** Sin espacios sobrantes y con las tildes en una sola forma. */
export const limpiarNombre = (valor: string) =>
  valor.normalize("NFC").trim().replace(/\s+/g, " ");

export type ErrorDeCampo = "vacio" | "largo" | "caracteres";

export function validarCampo(id: Campo["id"], valor: string): ErrorDeCampo | null {
  const limpio = limpiarNombre(valor);
  if (!limpio) return "vacio";
  const [permitidos, minimo] =
    id === "negocio" ? [DE_NEGOCIO, ALGUNA_LETRA_O_CIFRA] : [DE_PERSONA, ALGUNA_LETRA];
  if (!permitidos.test(limpio) || !minimo.test(limpio)) return "caracteres";
  const largo = [...limpio].length;
  return largo < LARGO_MINIMO || largo > LARGO_MAXIMO[id] ? "largo" : null;
}

/** Cambia cada {clave} de la plantilla, en una sola pasada. Texto plano. */
export function rellenar(plantilla: string, datos: Record<string, string>): string {
  return plantilla.replace(/\{(\w+)\}/g, (marca, clave: string) =>
    Object.hasOwn(datos, clave) ? datos[clave] : marca,
  );
}

/** El mensaje tal como saldrá. Un campo vacío se muestra como "…". */
export function armarMensaje(hoja: DatosHoja, valores: Partial<Record<Campo["id"], string>>): string {
  const datos: Record<string, string> = { titulo: hoja.titulo };
  for (const campo of hoja.campos) {
    datos[campo.id] = limpiarNombre(valores[campo.id] ?? "") || "…";
  }
  return rellenar(hoja.plantilla, datos);
}

/** Siempre al WhatsApp de K&P (NEXT_PUBLIC_WHATSAPP). */
export const enlaceDeEnvio = (hoja: DatosHoja, valores: Partial<Record<Campo["id"], string>>) =>
  whatsappLink(armarMensaje(hoja, valores));

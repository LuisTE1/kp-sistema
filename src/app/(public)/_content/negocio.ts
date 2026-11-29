/**
 * Datos del negocio K&P: única fuente para la página pública.
 *
 * Cada dato lleva `confirmado`. Solo se publica lo confirmado: los
 * componentes y textos leen los datos únicamente con `publicar()`, que
 * devuelve `null` si el dato no está confirmado. Hay una prueba que falla
 * si algo no confirmado aparece en la página.
 *
 * Nunca se publican aquí: nombre de la dueña, comisiones, costos, pedidos
 * por día ni cuántos dispensadores hay.
 */

export type Dato<T> = {
  readonly valor: T;
  readonly confirmado: boolean;
};

const dato = <T>(valor: T, confirmado: boolean): Dato<T> => ({ valor, confirmado });

export const negocio = {
  zonas: dato(["Nasca", "Palpa", "Marcona", "Acarí", "Chala"] as const, true),
  /** Litros de cada presentación. */
  presentaciones: dato([20, 7] as const, true),
  /** Precio por recarga, en céntimos, según los litros. */
  precios: {
    20: dato<number | null>(1000, true),
    7: dato<number | null>(null, false), // pendiente
  },
  entregaGratis: dato(true, true),
  horario: dato("Todos los días, de 7 am a 9 pm", true),
  pagos: dato(["efectivo", "Yape", "Plin"] as const, true),
  /** "Más de N años". */
  aniosMinimos: dato(4, true),
  clientes: dato("Más de 100 familias y negocios", false), // sin confirmar
  atendemos: dato(
    ["familias", "restaurantes", "oficinas", "tiendas", "grifos", "colegios"] as const,
    true,
  ),
  dispensador: dato("según disponibilidad", true),
  /** Teléfono para llamadas: solo dígitos, 9 cifras. */
  telefonoLlamadas: dato<string | null>(null, false), // pendiente
} as const;

/** Única puerta de salida de un dato: su valor si está confirmado; si no, null. */
export function publicar<T>(d: Dato<T>): T | null {
  return d.confirmado ? d.valor : null;
}

const y = new Intl.ListFormat("es", { type: "conjunction" });
const o = new Intl.ListFormat("es", { type: "disjunction" });

/** ["a", "b", "c"] → "a, b y c". */
export const listaY = (items: readonly string[]) => y.format(items);
/** ["a", "b", "c"] → "a, b o c". */
export const listaO = (items: readonly string[]) => o.format(items);

/** 20 → "20 L" (con espacio que no se parte). */
export const litros = (n: number) => `${n} L`;

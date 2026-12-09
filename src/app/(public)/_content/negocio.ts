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

export type ProductoDeNegocio = {
  readonly id: string;
  readonly nombre: string;
  /** En céntimos. */
  readonly precio: number;
  readonly confirmado: boolean;
};

/** Lo que se puede pedir en el formulario. Solo se muestran los confirmados. */
const productos: readonly ProductoDeNegocio[] = [
  // (7 L se retiró de la página.)
  { id: "bidon-20", nombre: "Bidón de 20\u00a0L", precio: 1000, confirmado: true },
];

export const negocio = {
  zonas: dato(["Nasca", "Palpa", "Marcona", "Acarí", "Chala"] as const, true),
  productos,
  entregaGratis: dato(true, true),
  horario: dato("Todos los días, de 7 am a 9 pm", true),
  pagos: dato(["efectivo", "Yape", "Plin"] as const, true),
  /** A qué número se paga con cada aplicación: solo dígitos, 9 cifras.
   * Confirmados por Luis (vienen de los flyers del cliente). */
  numerosDePago: {
    Yape: dato<string | null>("922661211", true),
    Plin: dato<string | null>("933475979", true),
  },
  /** "Más de N años". */
  aniosMinimos: dato(4, true),
  clientes: dato("Más de 100 familias y negocios", false), // sin confirmar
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

export const productosPublicados = (lista: readonly ProductoDeNegocio[] = negocio.productos) =>
  lista.filter((producto) => producto.confirmado);

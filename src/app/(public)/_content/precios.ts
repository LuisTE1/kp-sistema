/**
 * Precios en céntimos (enteros). Se formatean solo al mostrarlos.
 * Fuente: docs/design/landing-reference.html.
 */
export const precios = {
  recargaBidon: 1000, // S/ 10
} as const;

const conCentimos = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
});
const sinCentimos = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** 1000 → "S/ 10"; 1250 → "S/ 12.50". Lanza si no es un entero. */
export function formatearSoles(centimos: number): string {
  if (!Number.isInteger(centimos)) {
    throw new Error(`El monto debe estar en céntimos enteros (recibí ${centimos}).`);
  }
  const soles = centimos / 100;
  return (centimos % 100 === 0 ? sinCentimos : conCentimos).format(soles);
}

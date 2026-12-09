/**
 * Vigencia de una promo: cuándo termina, cuánto falta y cuándo mirar el reloj
 * otra vez. Funciones puras, sin datos del negocio: se usan en el servidor y
 * en el navegador.
 */

export type Vigencia =
  /** `inicio` es "AAAA-MM-DD"; mientras sea `null` no hay temporizador. */
  | { tipo: "fecha"; inicio: string | null; duracionDias: number }
  /** Escribe `restante` solo si la cifra está confirmada; 0 = agotada. */
  | { tipo: "stock"; restante?: number }
  | { tipo: "permanente" };

const MINUTO = 60_000;
const DIA = 24 * 60 * MINUTO;
/** Perú no tiene horario de verano: Lima es siempre UTC−5. */
const DESFASE_LIMA = "-05:00";
/** Cada cuánto se actualiza el temporizador. */
export const INTERVALO_RELOJ = 30_000;

/** Instante en que termina: `inicio` a las 00:00 de Lima + `duracionDias`. */
export function terminaEn(vigencia: Vigencia): number | null {
  if (vigencia.tipo !== "fecha" || vigencia.inicio === null) return null;
  const inicio = /^\d{4}-\d{2}-\d{2}$/.test(vigencia.inicio)
    ? Date.parse(`${vigencia.inicio}T00:00:00${DESFASE_LIMA}`)
    : Number.NaN;
  if (Number.isNaN(inicio)) {
    throw new Error(`Fecha de inicio inválida: "${vigencia.inicio}" (usa AAAA-MM-DD).`);
  }
  return inicio + vigencia.duracionDias * DIA;
}

export function estaVencida(termina: number | null, ahora: number): boolean {
  return termina !== null && ahora >= termina;
}

/** Deja solo lo que no ha vencido. Sin reloj todavía (`null`), deja todo. */
export function vigentes<T extends { termina: number | null }>(
  items: readonly T[],
  ahora: number | null,
): T[] {
  return items.filter((item) => ahora === null || !estaVencida(item.termina, ahora));
}

/** Días, horas y minutos que faltan; el minuto empezado cuenta como entero. */
export function tiempoRestante(termina: number, ahora: number) {
  const total = Math.max(0, Math.ceil((termina - ahora) / MINUTO));
  return {
    dias: Math.floor(total / (24 * 60)),
    horas: Math.floor(total / 60) % 24,
    minutos: total % 60,
  };
}

/**
 * Avisa la hora al empezar, cada 30 s y justo cuando vence alguno de
 * `finales`. Devuelve la función que lo detiene.
 */
export function iniciarReloj(
  finales: readonly number[],
  alAvanzar: (ahora: number) => void,
): () => void {
  let id = setTimeout(function tic() {
    const ahora = Date.now();
    alAvanzar(ahora);
    const faltan = finales.filter((f) => f > ahora).map((f) => f - ahora);
    // Cuando ya venció todo, no hay nada más que mirar.
    if (faltan.length > 0) id = setTimeout(tic, Math.min(INTERVALO_RELOJ, ...faltan));
  }, 0);
  return () => clearTimeout(id);
}

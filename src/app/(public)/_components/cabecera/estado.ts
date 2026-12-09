/** Cómo se ve la cabecera según el desplazamiento. */

/** Píxeles desde arriba a partir de los cuales puede esconderse. */
export const UMBRAL = 80;
/** Movimientos más pequeños no cambian nada, para que no parpadee. */
export const HOLGURA = 4;

export type EstadoCabecera = { oculta: boolean; conFondo: boolean };

export const ARRIBA: EstadoCabecera = { oculta: false, conFondo: false };

/**
 * Arriba del todo: visible y transparente. Más abajo siempre lleva fondo; al
 * bajar se esconde y al subir reaparece.
 */
export function cabeceraSegunScroll(antes: number, ahora: number): EstadoCabecera {
  if (ahora <= UMBRAL) return ARRIBA;
  return { oculta: ahora > antes, conFondo: true };
}

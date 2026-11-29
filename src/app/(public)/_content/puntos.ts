/** Un punto donde se puede probar el agua gratis (dispensador con QR). */
export type PuntoDePrueba = {
  id: string;
  nombre: string;
  direccion: string;
  horario: string;
  /** Posición en el mapa esquemático, en % del ancho (0 a 100). */
  x: number;
  /** Posición en el mapa esquemático, en % del alto (0 a 100). */
  y: number;
};

/**
 * MARCADOR DE EJEMPLO. Solo para pruebas y desarrollo: nunca va en
 * `puntosDePrueba`. No es un lugar real.
 */
export const PUNTO_DE_EJEMPLO: PuntoDePrueba = {
  id: "ejemplo",
  nombre: "EJEMPLO, no es un punto real",
  direccion: "EJEMPLO, sin dirección",
  horario: "EJEMPLO, sin horario",
  x: 50,
  y: 45,
};

/**
 * Puntos publicados. Vacío hasta tener los datos reales del grifo
 * (nombre, dirección y horario). Mientras esté vacío, la sección muestra
 * "Próximamente" y no dibuja el mapa.
 */
export const puntosDePrueba: readonly PuntoDePrueba[] = [];

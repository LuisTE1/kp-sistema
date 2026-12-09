/**
 * "Abierto ahora" o "Cerrado", según la hora de Lima. Lo usa el navegador, así
 * que no importa datos: el horario llega por parámetro.
 */
export type Horario = {
  /** Horas de 0 a 23. */
  abre: number;
  cierra: number;
  /** Como se leen: "7 am", "9 pm". */
  abreTexto: string;
  cierraTexto: string;
};

/**
 * "Todos los días, de 7 am a 9 pm" → horas. Con otra forma devuelve null y no
 * se muestra ningún estado: no se adivina.
 */
export function leerHorario(texto: string): Horario | null {
  const partes = texto.match(/^Todos los días, de (\d{1,2})\s(am|pm) a (\d{1,2})\s(am|pm)$/);
  if (!partes) return null;
  const [, desde, desdeTurno, hasta, hastaTurno] = partes;
  const en24 = (hora: string, turno: string) => (Number(hora) % 12) + (turno === "pm" ? 12 : 0);
  return {
    abre: en24(desde, desdeTurno),
    cierra: en24(hasta, hastaTurno),
    abreTexto: `${desde} ${desdeTurno}`,
    cierraTexto: `${hasta} ${hastaTurno}`,
  };
}

const enLima = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Lima",
  hour: "2-digit",
  hourCycle: "h23",
});

const las = (hora: string) => (hora.startsWith("1 ") ? `la ${hora}` : `las ${hora}`);

export function estadoDelHorario(horario: Horario, ahora: number) {
  const hora = Number(enLima.formatToParts(ahora).find((p) => p.type === "hour")?.value);
  if (hora >= horario.abre && hora < horario.cierra) {
    return { abierto: true, texto: `Abierto ahora · hasta ${las(horario.cierraTexto)}` };
  }
  // De madrugada todavía se abre el mismo día.
  const dia = hora < horario.abre ? "hoy" : "mañana";
  return { abierto: false, texto: `Cerrado · abrimos ${dia} a ${las(horario.abreTexto)}` };
}

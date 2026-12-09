"use client";

import { useSyncExternalStore } from "react";
import { estadoDelHorario, type Horario } from "../_content/estadoHorario";

const cadaMedioMinuto = (avisar: () => void) => {
  const reloj = setInterval(avisar, 30_000);
  return () => clearInterval(reloj);
};
const minutoActual = () => Math.floor(Date.now() / 60_000) * 60_000;

/**
 * Línea de estado. Se calcula solo en el navegador: la página se genera por
 * adelantado y su hora no sirve. Antes de eso la línea queda vacía.
 */
export function EstadoHorario({ horario }: { horario: Horario }) {
  const ahora = useSyncExternalStore(cadaMedioMinuto, minutoActual, () => null);
  const estado = ahora === null ? null : estadoDelHorario(horario, ahora);

  return (
    <p className={`horario-vivo${estado?.abierto ? " horario-vivo--abierto" : ""}`}>
      {estado && (
        <>
          <span className="horario-vivo__punto" aria-hidden="true" />
          {estado.texto}
        </>
      )}
    </p>
  );
}

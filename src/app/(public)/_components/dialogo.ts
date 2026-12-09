import type { KeyboardEvent } from "react";

/**
 * El Tab da la vuelta dentro de un diálogo modal, sin salir a la barra del
 * navegador. Esc y el resto de la página inerte ya los da `showModal()`.
 */
export function darLaVuelta(evento: KeyboardEvent<HTMLDialogElement>) {
  if (evento.key !== "Tab") return;
  const focos = evento.currentTarget.querySelectorAll<HTMLElement>(
    "a[href], button:not(:disabled), input:not(:disabled)",
  );
  const primero = focos[0];
  const ultimo = focos[focos.length - 1];
  const [desde, hacia] = evento.shiftKey ? [primero, ultimo] : [ultimo, primero];
  if (document.activeElement !== desde) return;
  evento.preventDefault();
  hacia.focus();
}

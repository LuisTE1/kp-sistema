import { useEffect, useState } from "react";
import { iniciarReloj } from "../../_content/vigencia";

/**
 * La hora del navegador, al ritmo del temporizador. Es null en el servidor y
 * hasta montar, para que el primer render sea igual en ambos lados.
 */
export function useAhora(finales: readonly number[]): number | null {
  const [ahora, setAhora] = useState<number | null>(null);
  const clave = finales.join(",");
  useEffect(() => {
    if (!clave) return;
    return iniciarReloj(clave.split(",").map(Number), setAhora);
  }, [clave]);
  return ahora;
}

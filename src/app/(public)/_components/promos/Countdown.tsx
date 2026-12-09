"use client";

import { textosPromos as t } from "../../_content/textosPromos";
import { tiempoRestante } from "../../_content/vigencia";
import { useAhora } from "./useAhora";

/**
 * Cuánto falta para que termine la promo. Hasta montar muestra un esqueleto
 * del mismo tamaño. Quitar la promo vencida es cosa del carrusel.
 */
export function Countdown({ termina }: { termina: number }) {
  const ahora = useAhora([termina]);
  const falta = ahora === null ? null : tiempoRestante(termina, ahora);
  const cifras = falta ? [falta.dias, falta.horas, falta.minutos] : [null, null, null];

  return (
    <div
      className="cuenta"
      role={falta ? "timer" : undefined}
      aria-label={falta ? t.terminaEnCompleto(falta.dias, falta.horas, falta.minutos) : undefined}
    >
      <p className="cuenta__etiqueta" aria-hidden="true">
        {t.terminaEn}
      </p>
      <div className="cuenta__cajas" aria-hidden="true">
        {t.unidades.map((unidad, i) => (
          <span key={unidad} className="cuenta__caja">
            <span className="cuenta__numero num">{cifras[i] ?? "–"}</span>
            <span className="cuenta__unidad">{unidad}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

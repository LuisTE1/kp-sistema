"use client";

import { useRef, useState } from "react";
import type { DatosHoja } from "../../_content/envio";
import type { DatosDetalle } from "../../_content/promociones";
import { textosPromos as t } from "../../_content/textosPromos";
import { DetallePromo } from "./DetallePromo";
import { PromoSheet } from "./PromoSheet";

/**
 * Los dos botones de una promo y lo que abren: la hoja de WhatsApp o el
 * detalle (desde el que se pasa a la hoja). Al cerrar, el foco vuelve al botón
 * que lo abrió.
 */
export function AccionesPromo({
  cta,
  agotada,
  hoja,
  detalle,
}: {
  cta: string;
  agotada: boolean;
  hoja: DatosHoja;
  detalle: DatosDetalle;
}) {
  const [abierto, setAbierto] = useState<"" | "hoja" | "detalle">("");
  const principal = useRef<HTMLButtonElement>(null);
  const ver = useRef<HTMLButtonElement>(null);
  const origen = useRef(principal);

  function cerrar() {
    setAbierto("");
    origen.current.current?.focus();
  }

  return (
    <div className="promo__acciones">
      <button
        ref={principal}
        type="button"
        className="btn promo__boton"
        aria-haspopup="dialog"
        disabled={agotada}
        onClick={() => {
          origen.current = principal;
          setAbierto("hoja");
        }}
      >
        {agotada ? t.agotada : cta}
      </button>
      <button
        ref={ver}
        type="button"
        className="btn promo__boton promo__boton--ver"
        aria-haspopup="dialog"
        onClick={() => {
          origen.current = ver;
          setAbierto("detalle");
        }}
      >
        {t.ver}
      </button>
      {abierto === "detalle" && (
        <DetallePromo
          detalle={detalle}
          cta={cta}
          agotada={agotada}
          onPrincipal={() => setAbierto("hoja")}
          onCerrar={cerrar}
        />
      )}
      {abierto === "hoja" && <PromoSheet hoja={hoja} onCerrar={cerrar} />}
    </div>
  );
}

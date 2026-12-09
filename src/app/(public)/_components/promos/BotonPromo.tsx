"use client";

import { type ReactNode, useRef, useState } from "react";
import type { DatosHoja } from "../../_content/envio";
import { PromoSheet } from "./PromoSheet";

/** Botón que abre la hoja y recupera el foco al cerrarla. */
export function BotonPromo({
  hoja,
  className = "btn promo__boton",
  children,
}: {
  hoja: DatosHoja;
  className?: string;
  children: ReactNode;
}) {
  const [abierta, setAbierta] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={boton}
        type="button"
        className={className}
        aria-haspopup="dialog"
        onClick={() => setAbierta(true)}
      >
        {children}
      </button>
      {abierta && (
        <PromoSheet
          hoja={hoja}
          onCerrar={() => {
            setAbierta(false);
            boton.current?.focus();
          }}
        />
      )}
    </>
  );
}

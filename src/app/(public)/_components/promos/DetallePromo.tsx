"use client";

import { useEffect, useId, useRef } from "react";
import { whatsappLink } from "@/modules/whatsapp";
import type { DatosDetalle } from "../../_content/promociones";
import { textosPromos as t } from "../../_content/textosPromos";
import { darLaVuelta } from "../dialogo";
import { Countdown } from "./Countdown";
import { Caja, Cerrar, Estrella } from "./iconos";
import { Marco } from "./Marco";

/**
 * "Ver promoción": todo lo que se sabe de ella, en un <dialog> modal (Esc lo
 * cierra). Termina con el mismo botón principal de la tarjeta.
 */
export function DetallePromo({
  detalle,
  cta,
  agotada,
  onPrincipal,
  onCerrar,
}: {
  detalle: DatosDetalle;
  cta: string;
  agotada: boolean;
  onPrincipal: () => void;
  onCerrar: () => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { destacado, imagen, condiciones, termina, stock, servicios } = detalle;

  useEffect(() => {
    const d = dialogo.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={dialogo}
      className="hoja detalle"
      aria-labelledby={`${id}-titulo`}
      onClose={onCerrar}
      onKeyDown={darLaVuelta}
    >
      <div className="hoja__cabeza">
        <p className="eyebrow">{detalle.tipo === "alianza" ? t.alianza : t.promocion}</p>
        <button
          type="button"
          className="hoja__cerrar"
          aria-label={t.hoja.cerrar}
          onClick={() => dialogo.current?.close()}
        >
          <Cerrar />
        </button>
      </div>

      {imagen && <Marco imagen={imagen} sizes="(min-width: 48rem) 392px, 100vw" />}

      <h2 id={`${id}-titulo`} className="detalle__titulo">
        {destacado && (
          <span className="detalle__cifra">
            {destacado.grande} {destacado.pequeno}
          </span>
        )}{" "}
        <span>{detalle.titulo}</span>
      </h2>
      <p>{detalle.descripcion}</p>
      {detalle.extra && (
        <p className="promo__extra">
          <span className="promo__estrella">
            <Estrella />
          </span>
          {detalle.extra}
        </p>
      )}
      {termina !== null && <Countdown termina={termina} />}
      {stock && !agotada && (
        <p className="chip">
          <Caja />
          {stock.restante === undefined ? t.hastaAgotar : t.quedan(stock.restante)}
        </p>
      )}

      {condiciones.length > 0 && (
        <div className="detalle__seccion">
          <h3 className="detalle__subtitulo">{t.condiciones}</h3>
          <ul className="detalle__lista">
            {condiciones.map((condicion) => (
              <li key={condicion}>{condicion}</li>
            ))}
          </ul>
        </div>
      )}

      {servicios && (
        <div className="detalle__seccion">
          <h3 className="detalle__subtitulo">{t.servicios}</h3>
          {servicios.lista.length > 0 ? (
            <ul className="detalle__lista">
              {servicios.lista.map((servicio) => (
                <li key={servicio}>{servicio}</li>
              ))}
            </ul>
          ) : (
            <>
              <p>{t.sinServicios}</p>
              <a
                className="boton-linea detalle__consulta"
                href={whatsappLink(servicios.consulta)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.consultar}
              </a>
            </>
          )}
        </div>
      )}

      <button type="button" className="btn promo__boton" disabled={agotada} onClick={onPrincipal}>
        {agotada ? t.agotada : cta}
      </button>
    </dialog>
  );
}

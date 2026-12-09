"use client";

import { type KeyboardEvent, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { textosPromos as t } from "../../_content/textosPromos";
import { vigentes } from "../../_content/vigencia";
import { Flecha } from "./iconos";
import { useAhora } from "./useAhora";

export type Lamina = {
  id: string;
  tipo: "simple" | "alianza";
  termina: number | null;
  contenido: ReactNode;
};

/** Desde cuántas promos hay carrusel. */
const MINIMO_CARRUSEL = 3;

/**
 * La sección de promos. Con tres o más es un carrusel (scroll-snap, sin
 * autoplay); con una o dos van en fila. Una promo que vence se quita sola, y
 * sin ninguna la sección desaparece.
 */
export function CarruselPromos({ laminas }: { laminas: readonly Lamina[] }) {
  const ahora = useAhora(laminas.flatMap((l) => (l.termina === null ? [] : [l.termina])));
  const visibles = vigentes(laminas, ahora);
  const total = visibles.length;
  const varias = total >= MINIMO_CARRUSEL;

  const pista = useRef<HTMLDivElement>(null);
  const [posicion, setPosicion] = useState(0);
  /** Falso cuando todas caben y no hay nada que deslizar. */
  const [desliza, setDesliza] = useState(true);
  const indice = Math.min(posicion, Math.max(0, total - 1));
  /**
   * Tarjeta pedida con un punto, flecha o tecla. Manda sobre la medida, porque
   * al final del recorrido varias no llegan a alinearse a la izquierda. Se
   * olvida cuando la persona mueve la pista por su cuenta.
   */
  const pedida = useRef<number | null>(null);
  const soltar = () => {
    pedida.current = null;
  };

  const medir = useCallback(() => {
    const el = pista.current;
    if (!el) return;
    const hijos = Array.from(el.children) as HTMLElement[];
    if (hijos.length === 0) return;
    const maximo = el.scrollWidth - el.clientWidth;
    setDesliza(maximo > 1);
    if (pedida.current !== null) return;
    const distancia = (h: HTMLElement) =>
      Math.abs(h.offsetLeft - hijos[0].offsetLeft - el.scrollLeft);
    let cerca = 0;
    hijos.forEach((h, i) => {
      if (distancia(h) < distancia(hijos[cerca])) cerca = i;
    });
    // Al final del recorrido la última no alcanza a alinearse a la izquierda.
    setPosicion(maximo > 1 && el.scrollLeft >= maximo - 1 ? hijos.length - 1 : cerca);
  }, []);

  useEffect(() => {
    const el = pista.current;
    if (!el || !varias) return;
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, [medir, varias, total]);

  function irA(destino: number) {
    const el = pista.current;
    const i = Math.max(0, Math.min(total - 1, destino));
    const hijo = el?.children[i];
    const primero = el?.children[0];
    if (!el || !(hijo instanceof HTMLElement) || !(primero instanceof HTMLElement)) return;
    pedida.current = i;
    setPosicion(i);
    el.scrollTo({ left: hijo.offsetLeft - primero.offsetLeft });
  }

  function teclas(evento: KeyboardEvent<HTMLDivElement>) {
    // Solo cuando el foco está en la pista, no en un botón o campo de dentro.
    if (evento.target !== evento.currentTarget) return;
    if (evento.key !== "ArrowLeft" && evento.key !== "ArrowRight") return;
    evento.preventDefault();
    irA(indice + (evento.key === "ArrowRight" ? 1 : -1));
  }

  if (total === 0) return null;

  const controles = `promos__flechas${desliza ? "" : " promos__flechas--quietas"}`;

  return (
    <section id="promos" className="section section--sol bloque promos" aria-labelledby="promos-titulo">
      <div className="container bloque__marco">
        <div className="promos__cabeza">
          <div>
            <p className="eyebrow">{t.eyebrow}</p>
            <h2 id="promos-titulo" className="promos__titulo">
              {t.titulo}
            </h2>
            <p className="promos__intro">
              {t.intro}
              {varias && desliza && ` ${t.introDesliza}`}
            </p>
          </div>
          {varias && (
            <div className={controles}>
              <button
                type="button"
                className="flecha"
                aria-label={t.anterior}
                disabled={indice === 0}
                onClick={() => irA(indice - 1)}
              >
                <Flecha hacia="izquierda" />
              </button>
              <button
                type="button"
                className="flecha"
                aria-label={t.siguiente}
                disabled={indice === total - 1}
                onClick={() => irA(indice + 1)}
              >
                <Flecha hacia="derecha" />
              </button>
            </div>
          )}
        </div>

        {varias ? (
          <div role="region" aria-roledescription="carousel" aria-labelledby="promos-titulo">
            <div
              ref={pista}
              className="pista"
              tabIndex={0}
              onScroll={medir}
              onKeyDown={teclas}
              onPointerDown={soltar}
              onWheel={soltar}
              onFocus={soltar}
            >
              {visibles.map((lamina, i) => (
                <div
                  key={lamina.id}
                  className={`lamina lamina--${lamina.tipo}`}
                  role="group"
                  aria-label={t.posicion(i + 1, total)}
                >
                  {lamina.contenido}
                </div>
              ))}
            </div>
            <div className="promos__indicador" hidden={!desliza}>
              <div className="puntos">
                {visibles.map((lamina, i) => (
                  <button
                    key={lamina.id}
                    type="button"
                    className="punto"
                    aria-label={t.irA(i + 1, total)}
                    aria-current={i === indice ? "true" : undefined}
                    onClick={() => irA(i)}
                  >
                    <span className="punto__marca" />
                  </button>
                ))}
              </div>
              <p className="promos__cuenta num">{t.posicion(indice + 1, total)}</p>
            </div>
          </div>
        ) : (
          <div className="promos__fila">
            {visibles.map((lamina) => (
              <div key={lamina.id} className={`lamina lamina--${lamina.tipo}`}>
                {lamina.contenido}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

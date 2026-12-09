"use client";

import { type MouseEvent, type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { darLaVuelta } from "../dialogo";
import { ARRIBA, cabeceraSegunScroll, HOLGURA, UMBRAL } from "./estado";

type CabeceraProps = {
  marca: ReactNode;
  /** La acción que va dentro del menú de teléfono. */
  accionMenu: ReactNode;
  enlaces: readonly { href: string; texto: string }[];
  textos: { nav: string; abrir: string; cerrar: string };
};

/** `false` en el servidor y `true` ya en el navegador. */
const sinCambios = () => () => {};
const useEnNavegador = () =>
  useSyncExternalStore(sinCambios, () => true, () => false);

/**
 * La barra de arriba. Sin JavaScript se queda al inicio de la página; con él es
 * fija, se esconde al bajar y reaparece al subir. Los textos llegan por
 * parámetro: nada de _content entra en el JavaScript del navegador.
 */
export function Cabecera({ marca, accionMenu, enlaces, textos }: CabeceraProps) {
  const enNavegador = useEnNavegador();
  const [estado, setEstado] = useState(ARRIBA);
  const [abierto, setAbierto] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let cuadro = 0;
    let antes = window.scrollY;
    // Mientras se viaja a un ancla la barra no se esconde: cubre la franja de
    // la sección anterior que deja el scroll-margin de cada bloque.
    let anclado = location.hash.length > 1;
    const medir = () => {
      cuadro = 0;
      const ahora = window.scrollY;
      if (anclado) {
        antes = ahora;
        setEstado({ oculta: false, conFondo: ahora > UMBRAL });
        return;
      }
      if (ahora > UMBRAL && ahora !== antes && Math.abs(ahora - antes) < HOLGURA) return;
      const siguiente = cabeceraSegunScroll(antes, ahora);
      antes = ahora;
      setEstado(siguiente);
    };
    const alDesplazar = () => {
      if (!cuadro) cuadro = requestAnimationFrame(medir);
    };
    const alPulsar = (evento: Event) => {
      if (evento.target instanceof Element && evento.target.closest('a[href^="#"]')) anclado = true;
    };
    const soltar = () => {
      anclado = false;
    };
    // Después de la última medida del viaje, que va en el siguiente cuadro.
    const alTerminar = () => requestAnimationFrame(soltar);
    const gestos = ["wheel", "touchstart", "keydown"] as const;
    window.addEventListener("scroll", alDesplazar, { passive: true });
    window.addEventListener("scrollend", alTerminar);
    for (const gesto of gestos) window.addEventListener(gesto, soltar, { passive: true });
    // En captura: antes de que el formulario cancele el clic para llevarlo él.
    document.addEventListener("click", alPulsar, true);
    alDesplazar();
    return () => {
      window.removeEventListener("scroll", alDesplazar);
      window.removeEventListener("scrollend", alTerminar);
      for (const gesto of gestos) window.removeEventListener(gesto, soltar);
      document.removeEventListener("click", alPulsar, true);
      cancelAnimationFrame(cuadro);
    };
  }, []);

  // Al pasar a escritorio el menú sobra.
  useEffect(() => {
    const escritorio = window.matchMedia("(min-width: 43.75rem) and (min-aspect-ratio: 11/10)");
    const alCambiar = () => {
      if (escritorio.matches) menu.current?.close();
    };
    escritorio.addEventListener("change", alCambiar);
    return () => escritorio.removeEventListener("change", alCambiar);
  }, []);

  function abrir() {
    // Diálogo modal nativo: atrapa el foco, cierra con Esc y lo devuelve al botón.
    menu.current?.showModal();
    setAbierto(true);
  }
  const cerrar = () => menu.current?.close();

  const clases = [
    "cabecera",
    enNavegador && "cabecera--viva",
    estado.conFondo && "cabecera--fondo",
    estado.oculta && !abierto && "cabecera--oculta",
  ]
    .filter(Boolean)
    .join(" ");

  const lista = (alElegir?: (evento: MouseEvent<HTMLAnchorElement>) => void) => (
    <ul>
      {enlaces.map((enlace) => (
        <li key={enlace.href}>
          <a href={enlace.href} className="cabecera__enlace" onClick={alElegir}>
            {enlace.texto}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <header className={clases}>
      <div className="ancho-portada cabecera__barra">
        {marca}
        <nav className="cabecera__nav" aria-label={textos.nav}>
          {lista()}
        </nav>
        <div className="cabecera__acciones">
          <button
            type="button"
            className="cabecera__menu"
            aria-label={textos.abrir}
            aria-expanded={abierto}
            aria-controls="menu-movil"
            onClick={abrir}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
        </div>
      </div>

      <dialog
        ref={menu}
        id="menu-movil"
        className="menu"
        aria-label={textos.nav}
        onClose={() => setAbierto(false)}
        onKeyDown={darLaVuelta}
        onClick={(evento) => {
          if (evento.target === evento.currentTarget) cerrar();
        }}
      >
        <div className="menu__panel">
          <button type="button" className="cabecera__menu menu__cerrar" aria-label={textos.cerrar} onClick={cerrar}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <nav aria-label={textos.nav}>
            {lista((evento) => evento.currentTarget.closest("dialog")?.close())}
          </nav>
          <div className="menu__accion" onClick={(evento) => evento.currentTarget.closest("dialog")?.close()}>
            {accionMenu}
          </div>
        </div>
      </dialog>
    </header>
  );
}

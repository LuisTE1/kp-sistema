import Image from "next/image";
import type { Aliado } from "../../_content/aliados";
import { fotos } from "../../_content/fotos";
import { alianzas as t, pedirDispensador, serAliado } from "../../_content/textos";
import { BotonPromo } from "../promos/BotonPromo";
import { TarjetaAliado } from "./TarjetaAliado";

/** El borde ondulado: el mar sube sobre la sección de arriba, sin ocupar sitio. */
const Ola = () => (
  <svg className="alianzas__ola" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 40H1440V20C1200 -4 960 42 720 20S240 -4 0 20Z" />
  </svg>
);

/**
 * Alianzas comerciales en dos bloques: las tarjetas de los aliados (ya
 * filtrados por getAliados()) y las invitaciones a negocios. Sin aliados queda
 * solo el segundo, y "Alianzas" del menú lleva a él.
 */
export function Alianzas({ aliados }: { aliados: readonly Aliado[] }) {
  const hayAliados = aliados.length > 0;

  return (
    <>
      {hayAliados && (
        <section
          id="alianzas"
          className={`bloque alianzas${aliados.length === 1 ? " alianzas--uno" : ""}`}
          aria-labelledby="alianzas-titulo"
        >
          <Ola />
          <div className="container bloque__marco">
            <div className="alianzas__cabeza reveal">
              <p className="alianzas__eyebrow">{t.eyebrow}</p>
              <h2 id="alianzas-titulo" className="alianzas__titulo">
                {t.titulo}
              </h2>
              <p className="alianzas__subtitulo">{t.subtitulo}</p>
            </div>

            <ul className="aliados">
              {aliados.map((aliado) => (
                <li key={aliado.id}>
                  <TarjetaAliado aliado={aliado} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section
        id={hayAliados ? "sumate" : "alianzas"}
        className="bloque alianzas sumate"
        aria-labelledby="ser-aliado-titulo dispensador-titulo"
      >
        {!hayAliados && <Ola />}
        <div className="container bloque__marco">
          <div className="sumate__tarjetas">
            <div className="invita">
              <div className="invita__contenido">
                <h2 id="ser-aliado-titulo" className="invita__titulo">
                  {serAliado.titulo}
                </h2>
                <p className="invita__texto">{serAliado.texto}</p>
                <BotonPromo hoja={serAliado.hoja} className="invita__boton">
                  {serAliado.boton}
                </BotonPromo>
              </div>
            </div>

            <div className="invita invita--dispensador">
              {fotos.dispensador && (
                <Image
                  className="invita__foto"
                  src={fotos.dispensador.src}
                  alt={fotos.dispensador.alt}
                  width={fotos.dispensador.width}
                  height={fotos.dispensador.height}
                  sizes="(min-width: 60rem) 151px, 104px"
                />
              )}
              <div className="invita__contenido">
                <h2 id="dispensador-titulo" className="invita__titulo">
                  {pedirDispensador.titulo}
                </h2>
                <p className="invita__texto">{pedirDispensador.texto}</p>
                <BotonPromo hoja={pedirDispensador.hoja} className="invita__boton">
                  {pedirDispensador.boton}
                </BotonPromo>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

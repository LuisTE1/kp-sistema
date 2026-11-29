import { WhatsAppButton } from "@/modules/whatsapp";
import { mensajes } from "../_content/mensajes";
import { type PuntoDePrueba, puntosDePrueba } from "../_content/puntos";
import { pruebaGratis } from "../_content/textos";
import { MapaEsquematico } from "./MapaEsquematico";
import { Ojo } from "./Ojo";

type PruebaGratisProps = {
  /** Por defecto, los puntos publicados. Las pruebas pasan otros. */
  puntos?: readonly PuntoDePrueba[];
};

/**
 * Prueba gratis, sobre agua profunda. Con puntos publicados muestra el mapa
 * esquemático; sin ellos, "Próximamente". El registro es por WhatsApp: la
 * persona completa su nombre y barrio en el mensaje; la página no guarda nada.
 */
export function PruebaGratis({ puntos = puntosDePrueba }: PruebaGratisProps) {
  const hayPuntos = puntos.length > 0;
  return (
    <section id="prueba-gratis" className="section section--profundo" aria-labelledby="prueba-gratis-titulo">
      <div className="container prueba">
        <div className="prueba__head reveal">
          <h2 id="prueba-gratis-titulo" className="section__title">
            {pruebaGratis.titulo}
          </h2>
          <p className="prueba__texto">
            {hayPuntos ? pruebaGratis.textoConMapa : pruebaGratis.textoSinMapa}
          </p>
          <WhatsAppButton message={mensajes.pruebaGratis} className="btn btn--on-deep">
            {pruebaGratis.boton}
          </WhatsAppButton>
          <p className="prueba__nota">{pruebaGratis.nota}</p>
        </div>

        {hayPuntos ? (
          <MapaEsquematico puntos={puntos} etiqueta={pruebaGratis.mapaEtiqueta} />
        ) : (
          <div className="proximamente reveal">
            <Ojo tono="profundo" className="proximamente__ojo" />
            <div className="proximamente__texto">
              <p className="proximamente__titulo">{pruebaGratis.proximamente.titulo}</p>
              <p>{pruebaGratis.proximamente.texto}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

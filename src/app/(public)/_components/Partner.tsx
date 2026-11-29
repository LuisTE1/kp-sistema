import { WhatsAppButton } from "@/modules/whatsapp";
import { fotos } from "../_content/fotos";
import { mensajes } from "../_content/mensajes";
import { partner } from "../_content/textos";
import { Foto } from "./Foto";
import { Ojo } from "./Ojo";

/** Sé partner: una declaración grande sobre el cielo y su botón. */
export function Partner() {
  return (
    <section id="partner" className="section section--cielo" aria-labelledby="partner-titulo">
      <div className="container partner">
        <div className="partner__text reveal">
          <h2 id="partner-titulo" className="section__title partner__title">
            {partner.titulo}
          </h2>
          <p className="partner__texto">{partner.texto}</p>
          <WhatsAppButton message={mensajes.partner} className="btn btn--primary">
            {partner.boton}
          </WhatsAppButton>
        </div>
        <div className="partner__figura reveal">
          <Foto espacio="dispensador" foto={fotos.dispensador} className="partner__foto" />
          {!fotos.dispensador && <Ojo tono="sol" className="partner__ojo" />}
        </div>
      </div>
    </section>
  );
}

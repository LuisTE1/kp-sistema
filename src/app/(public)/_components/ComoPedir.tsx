import { WhatsAppButton } from "@/modules/whatsapp";
import { fotos } from "../_content/fotos";
import { mensajes } from "../_content/mensajes";
import { comoPedir } from "../_content/textos";
import { Foto } from "./Foto";

/**
 * Cómo pedir: tres estaciones sobre un canal. Al bajar, el agua recorre el
 * canal y llena cada estación (CSS con línea de tiempo de scroll).
 */
export function ComoPedir() {
  return (
    <section id="como-pedir" className="section section--nube" aria-labelledby="como-pedir-titulo">
      <div className="container como">
        <div className="como__head reveal">
          <h2 id="como-pedir-titulo" className="section__title">
            {comoPedir.titulo}
          </h2>
          <WhatsAppButton message={mensajes.pedido} className="btn btn--primary">
            {comoPedir.boton}
          </WhatsAppButton>
          <Foto espacio="entrega" foto={fotos.entrega} className="como__foto" />
        </div>

        <ol className="canal">
          {comoPedir.pasos.map((paso, n) => (
            <li key={paso.titulo} className="canal__paso reveal">
              <span className="canal__marca" aria-hidden="true">
                <span className="canal__numero">{n + 1}</span>
              </span>
              <h3 className="canal__titulo">{paso.titulo}</h3>
              <p className="canal__texto">{paso.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

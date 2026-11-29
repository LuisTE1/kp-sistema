import { WhatsAppButton } from "@/modules/whatsapp";
import { fotos } from "../_content/fotos";
import { mensajes } from "../_content/mensajes";
import { formatearSoles, precios } from "../_content/precios";
import { presentaciones, promociones } from "../_content/textos";
import { Foto } from "./Foto";

/**
 * Promociones: el 10 + 1 en grande (la recarga gratis es la gota, dentro
 * de un anillo), el precio de la recarga y dos bloques de agua profunda.
 */
export function Promociones() {
  const { diezMasUno, recarga, empresas, recomienda } = promociones;
  return (
    <section id="promociones" className="section section--sol section--promos" aria-labelledby="promociones-titulo">
      <div className="container promos">
        <h2 id="promociones-titulo" className="section__title promos__title reveal">
          {promociones.titulo}
        </h2>

        <div className="promo-lead reveal">
          <p className="promo-lead__cifra" aria-label={`${diezMasUno.pagas} más ${diezMasUno.gratis} ${diezMasUno.etiqueta}`}>
            <span aria-hidden="true">{diezMasUno.pagas}</span>
            <span className="promo-lead__mas" aria-hidden="true">+</span>
            <span className="promo-lead__gota" aria-hidden="true">{diezMasUno.gratis}</span>
          </p>
          <p className="promo-lead__etiqueta">{diezMasUno.etiqueta}</p>
          <p className="promo-lead__texto">{diezMasUno.texto}</p>
          <WhatsAppButton message={mensajes.promocion10mas1} className="btn btn--primary">
            {diezMasUno.boton}
          </WhatsAppButton>
        </div>

        <div className="recarga reveal">
          <h3 className="recarga__titulo">{recarga.titulo}</h3>
          <p className="recarga__precio num">{formatearSoles(precios.recargaBidon)}</p>
          <p className="recarga__texto">{recarga.texto}</p>
          <div className="presentaciones">
            <p className="presentaciones__titulo">{recarga.presentaciones}</p>
            <ul className="presentaciones__lista">
              {presentaciones.map((p) => (
                <li key={p} className="presentaciones__item num">
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <WhatsAppButton message={mensajes.recarga} className="btn btn--quiet">
            {recarga.boton}
          </WhatsAppButton>
          <Foto espacio="bidon" foto={fotos.bidon} className="recarga__foto" />
        </div>

        <div className="promos__pozos">
          <article className="pozo reveal">
            <h3 className="pozo__titulo" translate="no">{empresas.titulo}</h3>
            <p className="pozo__texto">{empresas.texto}</p>
            <WhatsAppButton message={mensajes.empresas} className="btn btn--on-deep">
              {empresas.boton}
            </WhatsAppButton>
          </article>
          <article className="pozo reveal">
            <h3 className="pozo__titulo" translate="no">{recomienda.titulo}</h3>
            <p className="pozo__texto">{recomienda.texto}</p>
            <WhatsAppButton message={mensajes.recomienda} className="btn btn--on-deep">
              {recomienda.boton}
            </WhatsAppButton>
          </article>
        </div>
      </div>
    </section>
  );
}

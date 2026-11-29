import { WhatsAppButton } from "@/modules/whatsapp";
import { fotos } from "../_content/fotos";
import { mensajes } from "../_content/mensajes";
import { presentaciones, promociones } from "../_content/textos";
import { Foto } from "./Foto";

/**
 * Promociones: el 10 + 1 en grande (la recarga gratis es la gota, dentro
 * de un anillo), la tabla de presentaciones con su precio publicado, las
 * formas de pago y dos bloques de agua profunda.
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
          <p className="recarga__texto">{recarga.texto}</p>
          {presentaciones.length > 0 && (
            <table className="precios">
              <caption className="visually-hidden">{recarga.tablaEtiqueta}</caption>
              <thead className="visually-hidden">
                <tr>
                  <th scope="col">{recarga.columnaLitros}</th>
                  <th scope="col">{recarga.columnaPrecio}</th>
                </tr>
              </thead>
              <tbody>
                {presentaciones.map((p) => (
                  <tr key={p.litros} className="precios__fila">
                    <th scope="row" className="precios__litros num">
                      {p.litros}
                    </th>
                    {p.precio ? (
                      <td className="precios__precio num">{p.precio}</td>
                    ) : (
                      <td className="precios__pendiente">{recarga.precioPendiente}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {recarga.pagos && <p className="recarga__pagos">{recarga.pagos}</p>}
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
            <p className="pozo__nota">{recomienda.nota}</p>
            <WhatsAppButton message={mensajes.recomienda} className="btn btn--on-deep">
              {recomienda.boton}
            </WhatsAppButton>
          </article>
        </div>
      </div>
    </section>
  );
}

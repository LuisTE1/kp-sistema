import { datosDetalle, datosHoja, type PromoVisible } from "../../_content/promociones";
import { textosPromos as t } from "../../_content/textosPromos";
import { AccionesPromo } from "./AccionesPromo";
import { Countdown } from "./Countdown";
import { Caja, Estrella } from "./iconos";
import { Marco } from "./Marco";

/**
 * Una promo: imagen, etiqueta, cifra grande, qué es y, abajo, hasta cuándo y
 * qué hacer. El pie queda al fondo: las de una misma fila miden lo mismo.
 */
export function TarjetaPromo({ visible }: { visible: PromoVisible }) {
  const { promo, termina } = visible;
  const { vigencia } = promo;
  const agotada = vigencia.tipo === "stock" && vigencia.restante === 0;
  const conStock = vigencia.tipo === "stock" && !agotada;
  const tituloId = `promo-${promo.id}`;

  return (
    <article
      className={`promo promo--${promo.tipo}${agotada ? " promo--agotada" : ""}`}
      aria-labelledby={tituloId}
    >
      <Marco imagen={promo.imagen} sizes="(min-width: 48rem) 372px, 300px" />
      <p className={`promo__pill${promo.tipo === "alianza" ? " promo__pill--alianza" : ""}`}>
        {promo.tipo === "alianza" ? t.alianza : t.promocion}
      </p>

      {promo.destacado && (
        <p className="destacado">
          <span className="destacado__grande">{promo.destacado.grande}</span>
          <span className="destacado__pequeno">{promo.destacado.pequeno}</span>
        </p>
      )}

      <h3 id={tituloId} className="promo__titulo">
        {promo.titulo}
      </h3>

      <p className="promo__descripcion">{promo.descripcion}</p>
      {promo.extra && (
        <p className="promo__extra">
          <span className="promo__estrella">
            <Estrella />
          </span>
          {promo.extra}
        </p>
      )}

      <div className="promo__pie">
        {(termina !== null || conStock) && (
          <div className="estado">
            {termina !== null && <Countdown termina={termina} />}
            {conStock && (
              <p className="chip">
                <Caja />
                {vigencia.restante === undefined ? t.hastaAgotar : t.quedan(vigencia.restante)}
              </p>
            )}
          </div>
        )}
        <AccionesPromo
          cta={promo.cta}
          agotada={agotada}
          hoja={datosHoja(visible)}
          detalle={datosDetalle(visible)}
        />
      </div>
    </article>
  );
}

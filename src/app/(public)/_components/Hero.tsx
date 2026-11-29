import type { CSSProperties } from "react";
import { WhatsAppButton } from "@/modules/whatsapp";
import { mensajes } from "../_content/mensajes";
import { heroe } from "../_content/textos";
import { Ojo } from "./Ojo";

/** Variables CSS por elemento: --i (orden de entrada). */
const i = (n: number) => ({ "--i": n }) as CSSProperties;

/** Héroe: titular sobre el sol y el ojo de agua, que se abre al cargar. */
export function Hero() {
  return (
    <section id="inicio" className="hero" aria-labelledby="hero-titulo">
      <div className="container hero__grid">
        <div className="hero__text">
          <h1 id="hero-titulo" className="hero__title rise" style={i(0)}>
            {heroe.titulo}
          </h1>
          <p className="hero__lede rise" style={i(1)}>
            {heroe.texto}
          </p>
          <div className="hero__actions rise" style={i(2)}>
            <WhatsAppButton message={mensajes.pedido} className="btn btn--primary">
              {heroe.botonPedido}
            </WhatsAppButton>
            <WhatsAppButton message={mensajes.pruebaGratis} className="btn btn--quiet">
              {heroe.botonPrueba}
            </WhatsAppButton>
          </div>
        </div>

        <Ojo tono="sol" animacion="carga" className="hero__ojo" />
      </div>
    </section>
  );
}

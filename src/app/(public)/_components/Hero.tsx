import Image from "next/image";
import type { CSSProperties } from "react";
import { WhatsAppButton } from "@/modules/whatsapp";
import { fotos } from "../_content/fotos";
import { mensajes } from "../_content/mensajes";
import { heroe } from "../_content/textos";
import { mostrarPruebaGratis } from "../_content/visibles";
import { EstadoHorario } from "./EstadoHorario";

/**
 * Portada de una pantalla exacta. Es el mismo diseño en todos los tamaños, que
 * escala; solo cambia la disposición: texto a la izquierda y camión a la
 * derecha, o texto arriba y camión abajo (ver portada.css).
 */
export function Hero() {
  const { heroFondo, repartidora } = fotos;

  return (
    <section
      id="inicio"
      className="portada"
      aria-labelledby="hero-titulo"
      style={repartidora ? ({ "--proporcion": repartidora.width / repartidora.height } as CSSProperties) : undefined}
    >
      <div className="portada__lectura">
        <div className="ancho-portada portada__marco">
          <div className="portada__texto">
            <h1 id="hero-titulo" className="portada__titulo">
              {heroe.titulo}
            </h1>
            <p className="portada__lema">{heroe.texto}</p>
            <div className="portada__acciones">
              <a href={heroe.destinoPedido} className="boton-noche boton-noche--grande">
                {heroe.botonPedido}
              </a>
              {mostrarPruebaGratis && (
                <WhatsAppButton message={mensajes.pruebaGratis} className="boton-noche boton-noche--grande">
                  {heroe.botonPrueba}
                </WhatsAppButton>
              )}
              {heroe.entrega && (
                <p className="sello">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 12.5l5 5L20 6.5" />
                  </svg>
                  {heroe.entrega}
                </p>
              )}
              {heroe.horario && <EstadoHorario horario={heroe.horario} />}
            </div>
          </div>
        </div>
      </div>

      {/* Capas (ver z-index en portada.css): paisaje, camión, degradado y texto. */}
      <div className="portada__velo" aria-hidden="true" />
      <div className="portada__escena">
        {heroFondo && (
          <div className="portada__paisaje">
            <Image
              src={heroFondo.src}
              alt={heroFondo.alt}
              fill
              preload
              quality={75}
              sizes="(max-width: 59.99rem) 200vw, 100vw"
              className="portada__fondo"
            />
          </div>
        )}
        {repartidora && (
          <div className="portada__vehiculo">
            {/* La caja lleva la sombra de contacto y la imagen, siempre juntas. */}
            <div className="vehiculo">
              <Image
                src={repartidora.src}
                alt={repartidora.alt}
                width={repartidora.width}
                height={repartidora.height}
                sizes="(min-width: 48rem) 55vw, 118vw"
                className="portada__persona"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

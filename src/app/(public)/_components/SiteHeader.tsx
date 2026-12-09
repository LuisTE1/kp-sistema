import Image from "next/image";
import { WhatsAppButton } from "@/modules/whatsapp";
import { fotos } from "../_content/fotos";
import { mensajes } from "../_content/mensajes";
import { encabezado } from "../_content/textos";
import { Cabecera } from "./cabecera/Cabecera";

/** @param hayPromos Sin promos vigentes la sección no existe, ni su enlace. */
export function SiteHeader({ hayPromos = true }: { hayPromos?: boolean }) {
  const enlaces = encabezado.enlaces.filter((e) => hayPromos || e.href !== "#promos");
  const pedir = `${encabezado.botonCorto} ${encabezado.botonResto}`;

  return (
    <Cabecera
      enlaces={enlaces}
      textos={{
        nav: encabezado.navEtiqueta,
        abrir: encabezado.abrirMenu,
        cerrar: encabezado.cerrarMenu,
      }}
      marca={
        <a href="#inicio" className="marca" aria-label={encabezado.marcaEtiqueta}>
          {fotos.logo ? (
            <Image
              src={fotos.logo.src}
              alt={fotos.logo.alt}
              width={fotos.logo.width}
              height={fotos.logo.height}
              className="marca__logo"
            />
          ) : (
            <span className="marca__nombre" translate="no">
              {encabezado.marca}
            </span>
          )}
          <span className="marca__linea">{encabezado.linea}</span>
        </a>
      }
      accionMenu={
        <WhatsAppButton message={mensajes.pedido} className="boton-noche">
          {pedir}
        </WhatsAppButton>
      }
    />
  );
}

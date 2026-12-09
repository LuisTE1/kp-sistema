import Image from "next/image";
import { esNumeroWhatsApp, whatsappLinkTo } from "@/modules/whatsapp";
import type { Aliado } from "../../_content/aliados";
import { comoLlegar } from "../../_content/enlaces";
import { alianzas as t } from "../../_content/textos";
import { Facebook, Instagram, Pin, WhatsApp } from "../promos/iconos";
import { Marco } from "../promos/Marco";

/** Un aliado: su foto y logo, qué beneficio da, dónde está y sus redes. */
export function TarjetaAliado({ aliado }: { aliado: Aliado }) {
  const ruta = comoLlegar(aliado);
  // Un número mal escrito no se enlaza.
  const whatsapp =
    aliado.whatsapp && esNumeroWhatsApp(aliado.whatsapp)
      ? whatsappLinkTo(aliado.whatsapp, t.saludo)
      : undefined;
  const redes = [
    { nombre: "Instagram", url: aliado.instagramUrl, Icono: Instagram },
    { nombre: "Facebook", url: aliado.facebookUrl, Icono: Facebook },
    { nombre: "WhatsApp", url: whatsapp, Icono: WhatsApp },
  ].filter((red) => Boolean(red.url));
  const externo = { target: "_blank", rel: "noopener noreferrer" } as const;

  return (
    <article className="aliado" aria-labelledby={`aliado-${aliado.id}`}>
      <Marco imagen={aliado.imagen} sizes="(min-width: 48rem) 372px, 100vw" />
      {aliado.logo ? (
        <Image
          className="aliado__logo"
          src={aliado.logo.src}
          alt={aliado.logo.alt}
          width={72}
          height={72}
          sizes="72px"
        />
      ) : (
        <span className="aliado__inicial" aria-hidden="true">
          {aliado.nombre.charAt(0)}
        </span>
      )}
      <div className="aliado__cuerpo">
        <h3 id={`aliado-${aliado.id}`} className="aliado__nombre">
          {aliado.nombre}
        </h3>
        <p className="aliado__beneficio">{aliado.beneficio}</p>
        {aliado.direccion && (
          <p className="aliado__direccion">
            <Pin />
            {aliado.direccion}
          </p>
        )}
        {ruta && (
          <a
            {...externo}
            href={ruta}
            className="aliado__boton"
            aria-label={`${t.comoLlegar} a ${aliado.nombre} ${t.nuevaPestana}`}
          >
            {t.comoLlegar}
          </a>
        )}
        {redes.length > 0 && (
          <ul className="aliado__redes">
            {redes.map((red) => (
              <li key={red.nombre}>
                <a
                  {...externo}
                  href={red.url}
                  className="aliado__red"
                  aria-label={`${red.nombre} de ${aliado.nombre} ${t.nuevaPestana}`}
                >
                  <red.Icono />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

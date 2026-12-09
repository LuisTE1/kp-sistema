import { whatsappLinkTo } from "@/modules/whatsapp";
import { creditos } from "../_content/creditos";
import { pie } from "../_content/textos";

/** Un celular en grupos de tres cifras, con espacios que no se parten. */
const formatearTelefono = (t: string) =>
  t.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3");

/** Pie sobre agua profunda: la marca, su lema y el reparto. Sin redes sociales. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__marca">
          <p className="site-footer__wordmark" translate="no">
            K&amp;P
          </p>
          <p className="site-footer__lema">{pie.lema}</p>
        </div>

        <ul className="site-footer__valores">
          {pie.valores.map((valor) => (
            <li key={valor}>{valor}</li>
          ))}
        </ul>

        <div className="site-footer__contacto">
          <p>
            {pie.descripcion}
            {pie.zona && (
              <>
                <br />
                {pie.zona}
              </>
            )}
            {pie.horario && (
              <>
                <br />
                {pie.horario}
              </>
            )}
          </p>
          {pie.telefono && (
            <p>
              {pie.telefonoEtiqueta}:{" "}
              <a href={`tel:+51${pie.telefono}`} className="site-footer__tel">
                {formatearTelefono(pie.telefono)}
              </a>
            </p>
          )}
        </div>

        <div className="site-footer__cierre">
          <p className="site-footer__creditos">
            <span>
              {pie.desarrollado} {creditos.nombre}
            </span>
            <span className="site-footer__punto" aria-hidden="true">
              ·
            </span>
            <a
              href={whatsappLinkTo(creditos.whatsapp, creditos.mensaje)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp de ${creditos.nombre} ${pie.nuevaPestana}`}
            >
              WhatsApp
            </a>
            <span className="site-footer__punto" aria-hidden="true">
              ·
            </span>
            <a href={`mailto:${creditos.email}?subject=${encodeURIComponent(creditos.asunto)}`}>
              {creditos.email}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

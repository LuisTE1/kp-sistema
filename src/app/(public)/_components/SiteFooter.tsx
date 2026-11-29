import { WhatsAppButton } from "@/modules/whatsapp";
import { mensajes } from "../_content/mensajes";
import { pie } from "../_content/textos";

/** "900111222" → "900 111 222" (espacios que no se parten). */
const formatearTelefono = (t: string) =>
  t.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3");

/** Pie sobre agua profunda: la marca y su lema, y cómo pedir. Sin redes sociales. */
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
          <WhatsAppButton message={mensajes.pedido} className="btn btn--on-deep">
            {pie.boton}
          </WhatsAppButton>
        </div>

        <p className="site-footer__cierre">{pie.cierre}</p>
      </div>
    </footer>
  );
}

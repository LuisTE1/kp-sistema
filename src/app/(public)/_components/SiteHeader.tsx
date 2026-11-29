import { WhatsAppButton } from "@/modules/whatsapp";
import { mensajes } from "../_content/mensajes";
import { encabezado } from "../_content/textos";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container site-header__bar">
        <a href="#inicio" className="wordmark" aria-label={encabezado.marcaEtiqueta}>
          <span className="wordmark__name" translate="no">
            {encabezado.marca}
          </span>
          <span className="wordmark__line">{encabezado.linea}</span>
        </a>
        <nav className="site-nav" aria-label={encabezado.navEtiqueta}>
          <ul className="site-nav__list">
            {encabezado.enlaces.map((enlace) => (
              <li key={enlace.href}>
                <a href={enlace.href} className="site-nav__link">
                  {enlace.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <WhatsAppButton message={mensajes.pedido} className="btn btn--header">
          {encabezado.boton}
        </WhatsAppButton>
      </div>
    </header>
  );
}

import { confianza } from "../_content/textos";

/**
 * Franja de confianza bajo el héroe: tres datos confirmados del negocio,
 * separados por líneas (no por puntos). Si no hay datos, no se muestra.
 */
export function FranjaConfianza() {
  if (confianza.datos.length === 0) return null;
  return (
    <section className="confianza" aria-label={confianza.etiqueta}>
      <ul className="container confianza__lista">
        {confianza.datos.map((dato) => (
          <li key={dato} className="confianza__dato">
            {dato}
          </li>
        ))}
      </ul>
    </section>
  );
}

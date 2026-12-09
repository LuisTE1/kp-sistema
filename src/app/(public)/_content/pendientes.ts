/**
 * Lo que sigue sin confirmar y por eso no sale en producción. Lo imprime el
 * build (scripts/avisar-pendientes.mjs): en la página no hay ningún distintivo.
 */
import { aliadosSinConfirmar } from "./aliados";
import { promosSinConfirmar } from "./promociones";

export function avisoDePendientes(): string {
  const promos = promosSinConfirmar().map((p) => `  - promo "${p.id}": ${p.titulo}`);
  const aliados = aliadosSinConfirmar().map(
    (a) => `  - aliado: ${a.nombre}${a.vacios.length ? ` (vacío: ${a.vacios.join(", ")})` : ""}`,
  );
  const lineas = [...promos, ...aliados];
  return lineas.length === 0
    ? "Promos y aliados: todo confirmado."
    : ["⚠ Siguen con confirmado:false y NO salen en producción:", ...lineas].join("\n");
}

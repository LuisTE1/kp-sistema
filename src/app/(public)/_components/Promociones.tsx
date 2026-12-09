import type { PromoVisible } from "../_content/promociones";
import { CarruselPromos } from "./promos/CarruselPromos";
import { TarjetaPromo } from "./promos/TarjetaPromo";

/** Las promos publicables, ya filtradas y ordenadas por getPromociones(). */
export function Promociones({ promos }: { promos: readonly PromoVisible[] }) {
  return (
    <CarruselPromos
      laminas={promos.map((visible) => ({
        id: visible.promo.id,
        tipo: visible.promo.tipo,
        termina: visible.termina,
        contenido: <TarjetaPromo key={visible.promo.id} visible={visible} />,
      }))}
    />
  );
}

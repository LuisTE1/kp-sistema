import Image from "next/image";
import type { Imagen } from "../../_content/fotos";
import { Gota } from "./iconos";

/**
 * El hueco 16:9 de la imagen de una promo o un aliado. Sin imagen queda un
 * panel en tono hielo con una gota, sin texto.
 */
export function Marco({ imagen, sizes }: { imagen?: Imagen; sizes: string }) {
  return imagen ? (
    <div className="marco">
      <Image className="marco__foto" src={imagen.src} alt={imagen.alt} fill sizes={sizes} />
    </div>
  ) : (
    <div className="marco marco--vacio" aria-hidden="true">
      <Gota />
    </div>
  );
}

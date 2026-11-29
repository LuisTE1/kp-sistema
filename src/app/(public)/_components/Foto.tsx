import Image from "next/image";
import type { Foto as FotoDatos } from "../_content/fotos";

type FotoProps = {
  /** Nombre del espacio (bidon, dispensador, entrega). */
  espacio: string;
  foto: FotoDatos | null;
  className?: string;
  sizes?: string;
};

/**
 * Espacio preparado para una foto propia de K&P. Sin foto no muestra nada:
 * nunca un recuadro vacío ni una foto de relleno.
 */
export function Foto({ espacio, foto, className, sizes = "(min-width: 60rem) 40vw, 100vw" }: FotoProps) {
  if (!foto) return null;
  return (
    <figure className={["foto", className].filter(Boolean).join(" ")} data-slot={espacio}>
      <Image
        src={foto.src}
        alt={foto.alt}
        width={foto.width}
        height={foto.height}
        sizes={sizes}
        loading="lazy"
      />
    </figure>
  );
}

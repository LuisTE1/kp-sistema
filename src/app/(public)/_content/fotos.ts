/**
 * Fotos propias de K&P. Sin fotos de relleno: mientras un espacio esté en
 * `null`, no se muestra nada. Para activarlo, guarda la foto en
 * public/fotos/ y completa su entrada.
 *
 * Ejemplo: bidon: { src: "/fotos/bidon.jpg", alt: "Bidón de agua K&P de 20 litros", width: 1200, height: 1500 }
 */
export type Foto = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export const fotos: Record<"bidon" | "dispensador" | "entrega", Foto | null> = {
  /** Va en Promociones, junto a la recarga de bidón. */
  bidon: null,
  /** Va en "Sé partner". */
  dispensador: null,
  /** Va en "Cómo pedir". */
  entrega: null,
};

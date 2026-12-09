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

/** Imagen de una promo o de un aliado: se recorta a 16:9, sin medidas fijas. */
export type Imagen = Pick<Foto, "src" | "alt">;

export const fotos: Record<
  "bidon" | "dispensador" | "entrega" | "heroFondo" | "repartidora" | "logo",
  Foto | null
> = {
  /** Fondo de la portada: public/brand/hero-fondo.jpg */
  heroFondo: { src: "/brand/hero-fondo.jpg", alt: "", width: 1086, height: 640 },
  /** Camión y repartidora de la portada. width y height: los del archivo. */
  repartidora: {
    src: "/brand/repartidora-camion.png",
    alt: "Repartidora de K&P junto a su camión de reparto, cargado de bidones",
    width: 1200,
    height: 896,
  },
  /** Logo de la barra: public/brand/logo-kp.png. Sin él se escribe "K&P". */
  logo: null,
  /** Sin lugar en la página desde que salió el bloque de recarga. */
  bidon: null,
  /** Bloque "ser aliado". PNG con fondo transparente. */
  dispensador: { src: "/brand/dispensador.png", alt: "Dispensador de agua", width: 361, height: 766 },
  /** Va en "Cómo pedir". */
  entrega: null,
};

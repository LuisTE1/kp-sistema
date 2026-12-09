/**
 * Textos fijos del carrusel, las tarjetas y la hoja. Van aparte de textos.ts
 * porque los usa el navegador: este archivo no importa datos del negocio.
 */
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

export const textosPromos = {
  // Las mayúsculas de las etiquetas las pone el CSS.
  eyebrow: "Promociones",
  titulo: "Promos vigentes",
  intro: "Aprovecha mientras duren.",
  introDesliza: "Desliza para ver todas.",
  anterior: "Promo anterior",
  siguiente: "Promo siguiente",
  posicion: (indice: number, total: number) => `${indice} de ${total}`,
  irA: (indice: number, total: number) => `Ir a la promo ${indice} de ${total}`,

  alianza: "Alianza comercial",
  promocion: "Promoción",

  terminaEn: "Termina en",
  unidades: ["días", "horas", "min"],
  terminaEnCompleto: (dias: number, horas: number, minutos: number) =>
    `Termina en ${plural(dias, "día", "días")}, ${plural(horas, "hora", "horas")} y ${plural(minutos, "minuto", "minutos")}`,
  hastaAgotar: "Hasta agotar stock",
  quedan: (n: number) => (n === 1 ? "Queda 1" : `Quedan ${n}`),
  agotada: "Agotada",
  ver: "Ver promoción",
  condiciones: "Condiciones",
  servicios: "Servicios con descuento",
  sinServicios: "Consulta por WhatsApp qué servicios aplican el descuento",
  consultar: "Consultar por WhatsApp",

  hoja: {
    titulo: "Prepara tu mensaje",
    cerrar: "Cerrar",
    comprobante: "Al abrirse WhatsApp, adjunta la foto de tu comprobante.",
    vistaPrevia: "Así saldrá tu mensaje",
    continuar: "Continuar en WhatsApp",
    privacidad: "Se abre WhatsApp con el mensaje listo. No guardamos tus datos.",
    errores: {
      vacio: {
        nombre: "Escribe tu nombre.",
        apellido: "Escribe tu apellido.",
        negocio: "Escribe el nombre del negocio.",
      },
      largo: (maximo: number) => `Usa entre 2 y ${maximo} caracteres.`,
      caracteres: {
        nombre: "Usa solo letras, espacios, apóstrofe o guion.",
        apellido: "Usa solo letras, espacios, apóstrofe o guion.",
        negocio: "Usa letras, números, espacios y & . , ' -",
      },
    },
  },
};

/**
 * Mensajes de WhatsApp de la página pública, uno por intención. Se pasan a
 * <WhatsAppButton message={...}>. La persona puede editarlos en WhatsApp antes
 * de enviarlos; la página no guarda nada. Los de las promos están en
 * promociones.ts.
 */
export const mensajes = {
  pedido: "Hola K&P, quiero hacer un pedido de agua.",
  pruebaGratis:
    "Hola K&P, quiero probar el agua gratis. Mi nombre es ... y mi barrio es ...",
  /** Al WhatsApp de un aliado, desde su tarjeta. */
  saludoAliado: "Hola, vi su negocio en la página de K&P",
  /** Plantillas: la hoja completa {nombre} y {negocio}. */
  serAliado: "Hola, soy {nombre} de {negocio}. Quiero ser aliado de K&P y aparecer en la página.",
  dispensador: "Hola, soy {nombre} de {negocio}. Me interesa un dispensador de K&P.",
} as const;

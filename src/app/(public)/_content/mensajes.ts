/**
 * Mensajes de WhatsApp de la página pública, uno por intención. Se pasan a
 * <WhatsAppButton message={...}>. La persona puede editarlos en WhatsApp
 * antes de enviarlos; la página no guarda nada.
 */
export const mensajes = {
  pedido: "Hola K&P, quiero hacer un pedido de agua.",
  pruebaGratis:
    "Hola K&P, quiero probar el agua gratis. Mi nombre es ... y mi barrio es ...",
  promocion10mas1:
    "Hola K&P, quiero la promoción 10 + 1: por cada 10 recargas, una gratis.",
  recarga: "Hola K&P, quiero pedir una recarga de bidón.",
  empresas:
    "Hola K&P, tengo un negocio y quiero información de K&P Empresas.",
  recomienda:
    "Hola K&P, quiero recomendar K&P a un conocido. ¿Cómo gano beneficios?",
  partner: "Hola K&P, tengo un negocio y quiero ser partner de K&P.",
} as const;

/**
 * Quien desarrolló la página. No son datos de K&P: no van en negocio.ts ni se
 * mezclan con NEXT_PUBLIC_WHATSAPP, que es el número de pedidos.
 */
export const creditos = {
  nombre: "Luis Tataje",
  /** Solo dígitos, con código de país. */
  whatsapp: "51990477074",
  email: "luis.tataje.espinoza@gmail.com",
  /** Lo que llega escrito en WhatsApp y el asunto del correo. */
  mensaje: "Hola Luis, vi la página de K&P y estoy interesado en una web para mi negocio.",
  asunto: "Vi la página de K&P",
} as const;

const NUMBER_PATTERN = /^[1-9]\d{7,14}$/;

const SETUP_HELP =
  "Copia .env.example a .env.local y escribe tu número con código de país, " +
  "solo dígitos (p. ej. NEXT_PUBLIC_WHATSAPP=51987654321).";

/**
 * Valida el número de WhatsApp (solo dígitos, con código de país, formato
 * E.164 sin "+"). Lanza un error claro si falta o es inválido.
 */
export function parseWhatsAppNumber(raw: string | undefined): string {
  const value = raw?.trim();
  if (!value) {
    throw new Error(`Falta NEXT_PUBLIC_WHATSAPP. ${SETUP_HELP}`);
  }
  if (!NUMBER_PATTERN.test(value)) {
    throw new Error(
      `NEXT_PUBLIC_WHATSAPP tiene un formato inválido ("${value}"). ${SETUP_HELP}`,
    );
  }
  return value;
}

/** Enlace de WhatsApp (`wa.me`) al número de K&P con el mensaje ya codificado. */
export function whatsappLink(message: string): string {
  const text = message.trim();
  if (!text) {
    throw new Error("whatsappLink necesita un mensaje que no esté vacío.");
  }
  // Acceso literal: Next solo sustituye NEXT_PUBLIC_* escritas así.
  const number = parseWhatsAppNumber(process.env.NEXT_PUBLIC_WHATSAPP);
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** Para herramientas de build: falla si la configuración no es válida. */
export function assertWhatsAppConfigured(): void {
  parseWhatsAppNumber(process.env.NEXT_PUBLIC_WHATSAPP);
}

/**
 * Textos del formulario de pedido. Van aparte de textos.ts porque los usa el
 * navegador: este archivo no importa datos del negocio.
 */
const y = new Intl.ListFormat("es", { type: "conjunction" });

export const textosPedido = {
  nombres: "Nombres",
  apellidos: "Apellidos",
  productos: "Productos",
  total: "Total",
  cadaUno: (precio: string) => `${precio} cada uno`,
  menos: (producto: string) => `Quitar uno: ${producto}`,
  mas: (producto: string) => `Agregar uno: ${producto}`,
  direccion: "Dirección",
  pago: "Forma de pago",
  copiar: "Copiar número",
  copiado: "Número copiado.",
  noCopiado: "No se pudo copiar. Mantén presionado el número.",
  comprobante: "Haz el pago y envía el comprobante por WhatsApp",
  alRecibir: "Pagas al recibir",
  conCuanto: "¿Con cuánto pagas?",
  enSoles: "en soles",
  atajos: "Montos rápidos",
  exacto: "Exacto",
  ubicacion: {
    usar: "Usar mi ubicación exacta",
    buscando: "Buscando tu ubicación…",
    agregada: "✓ Ubicación agregada",
    quitar: "Quitar",
    negada: "No diste permiso de ubicación. Actívalo en tu navegador o escribe tu dirección.",
    fallo: "No pudimos obtener tu ubicación. Escribe tu dirección.",
    sinDireccion: "No pudimos obtener la dirección; escríbela",
    aproximada: "Tu ubicación es aproximada: confirma o corrige la dirección",
    fueraDeZona: (reparto: string) => `Reparto en ${reparto}; confirmaremos si llegamos a tu zona`,
    nota: "Al pulsarlo, consultamos tu dirección en OpenStreetMap. No la guardamos.",
    fuente: "Dirección según © OpenStreetMap.",
  },
  importante:
    "Importante: al abrir WhatsApp, envía también tu ubicación actual (📎 → Ubicación) para que lleguemos más rápido.",
  enviar: "Enviar pedido por WhatsApp",
  /** Lo que aún falta, en el orden del formulario. */
  falta: (campos: string[]) => `Para enviar, completa: ${y.format(campos)}.`,
  nombresDeCampo: {
    nombres: "nombres",
    apellidos: "apellidos",
    productos: "productos",
    direccion: "dirección",
    pago: "forma de pago",
    conCuanto: "con cuánto pagas",
  },
  privacidad: "Se abre WhatsApp con tu pedido listo. No guardamos tus datos.",
  errores: {
    nombres: {
      vacio: "Escribe tus nombres.",
      largo: "Usa de 2 a 40 letras.",
      caracteres: "Usa solo letras y espacios.",
    },
    apellidos: {
      vacio: "Escribe tus apellidos.",
      largo: "Usa de 2 a 40 letras.",
      caracteres: "Usa solo letras y espacios.",
    },
    productos: "Agrega al menos una unidad.",
    direccion: {
      vacio: "Escribe tu dirección.",
      largo: "Usa de 5 a 160 caracteres.",
    },
    conCuanto: {
      vacio: "",
      formato: "Escribe un monto, por ejemplo 50.",
      menor: "Debe ser igual o mayor al total",
    },
  },
};

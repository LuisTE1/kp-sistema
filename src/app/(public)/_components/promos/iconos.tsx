/** Íconos de la sección de promos. Todos son decorativos. */
const base = {
  viewBox: "0 0 24 24",
  width: 20,
  height: 20,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;

export const Flecha = ({ hacia }: { hacia: "izquierda" | "derecha" }) => (
  <svg {...base}>
    <path d={hacia === "izquierda" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
);

export const Pin = () => (
  <svg {...base} width={18} height={18}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

export const Instagram = () => (
  <svg {...base} width={18} height={18}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <path d="M17 7h.01" />
  </svg>
);

export const Facebook = () => (
  <svg {...base} width={18} height={18}>
    <path d="M17 3h-2.5A4.5 4.5 0 0010 7.5V10H7v4h3v7h4v-7h3l.5-4H14V7.8c0-.6.4-.8 1-.8h2z" />
  </svg>
);

export const Cerrar = () => (
  <svg {...base}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const Caja = () => (
  <svg {...base} width={18} height={18}>
    <path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9" />
  </svg>
);

export const Estrella = () => (
  <svg {...base} fill="currentColor" stroke="none">
    <path d="M12 3l2.600 5.600 6.100.700-4.500 4.200 1.200 6.100L12 16.500l-5.400 3.100 1.200-6.100-4.500-4.200 6.100-.700z" />
  </svg>
);

export const Clip = () => (
  <svg {...base}>
    <path d="M20 11.500l-8 8a5 5 0 01-7-7l8.500-8.500a3.300 3.300 0 014.700 4.700l-8.500 8.500a1.700 1.700 0 01-2.400-2.400l7.800-7.800" />
  </svg>
);

/** Globo de chat genérico (no es el logo de ninguna aplicación). */
export const Chat = () => (
  <svg {...base} width={18} height={18}>
    <path d="M4 5h16v11H10l-6 4z" />
  </svg>
);

export const Gota = () => (
  <svg {...base}>
    <path d="M12 3s6.500 7 6.500 11.500a6.500 6.500 0 01-13 0C5.500 10 12 3 12 3z" />
  </svg>
);

/** Globo con auricular, para el enlace de WhatsApp. */
export const WhatsApp = () => (
  <svg {...base}>
    <path d="M3.500 20.500l1.300-4.200a8.500 8.500 0 113 3z" />
    <path d="M9 8.500c0 3.500 3 6.500 6.500 6.500l1-1.500-2.200-1-1 1c-1.300-.600-2.200-1.500-2.800-2.800l1-1-1-2.200z" />
  </svg>
);

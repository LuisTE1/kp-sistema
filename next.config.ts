import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { assertWhatsAppConfigured } from "./src/modules/whatsapp/build";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default function config(phase: string): NextConfig {
  // El build de producción falla si NEXT_PUBLIC_WHATSAPP falta o es inválida.
  // En desarrollo no se bloquea: el error claro aparece donde se usa el botón.
  if (phase === PHASE_PRODUCTION_BUILD) {
    assertWhatsAppConfigured();
  }
  return nextConfig;
}

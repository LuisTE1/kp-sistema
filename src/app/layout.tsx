import type { Metadata, Viewport } from "next";
import { Anton, Onest, Rethink_Sans } from "next/font/google";
import "./globals.css";

// Títulos y cifras grandes. next/font define --font-display directamente, para
// que no dependa de que la hoja de Tailwind esté recién compilada.
const titulos = Anton({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
  fallback: ["Bebas Neue", "Impact", "sans-serif"],
});

// Marca "K&P" y algunos detalles que no son títulos.
const marca = Rethink_Sans({
  variable: "--font-rethink",
  subsets: ["latin"],
  display: "swap",
});

const body = Onest({
  variable: "--font-onest",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  // Título genérico; cada página define el suyo (la pública, en _content/textos.ts).
  title: "K&P",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Arena: el color base de la página.
  themeColor: "#f6ebd9",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-PE" className={`${titulos.variable} ${marca.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}

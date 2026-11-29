import type { Metadata, Viewport } from "next";
import { Onest, Rethink_Sans } from "next/font/google";
import "./globals.css";

const display = Rethink_Sans({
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
  // El amarillo de marca: coincide con el fondo del encabezado.
  themeColor: "#ffc93c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-PE" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}

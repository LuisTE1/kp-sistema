import type { ReactNode } from "react";
import { whatsappLink } from "./whatsapp";

type WhatsAppButtonProps = {
  /** Mensaje que llegará escrito en WhatsApp. Cada sección usa el suyo. */
  message: string;
  /** Texto visible del botón. */
  children: ReactNode;
  className?: string;
};

/** Enlace a WhatsApp con aspecto de botón. Es un `<a>`: se abre en pestaña nueva. */
export function WhatsAppButton({
  message,
  children,
  className,
}: WhatsAppButtonProps) {
  return (
    <a
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={
        className ??
        "inline-flex min-h-12 touch-manipulation items-center justify-center rounded-full bg-foreground px-6 font-medium text-background hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
      }
    >
      {children}
      <span className="sr-only"> (se abre en una pestaña nueva)</span>
    </a>
  );
}

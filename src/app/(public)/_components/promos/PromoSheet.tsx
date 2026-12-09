"use client";

import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import {
  armarMensaje,
  type Campo,
  type DatosHoja,
  enlaceDeEnvio,
  type ErrorDeCampo,
  LARGO_MAXIMO,
  validarCampo,
} from "../../_content/envio";
import { textosPromos } from "../../_content/textosPromos";
import { darLaVuelta } from "../dialogo";
import { Cerrar, Chat, Clip } from "./iconos";

const t = textosPromos.hoja;

type Valores = Partial<Record<Campo["id"], string>>;
type Errores = Partial<Record<Campo["id"], ErrorDeCampo>>;

function mensajeDeError(id: Campo["id"], error: ErrorDeCampo): string {
  if (error === "largo") return t.errores.largo(LARGO_MAXIMO[id]);
  return t.errores[error][id];
}

/**
 * Hoja que termina en WhatsApp (promos e invitaciones a negocios; cada una trae
 * sus campos): abajo en teléfono, centrada desde 768 px. Es un <dialog>
 * modal: Esc la cierra y el resto de la página queda inerte. Lo escrito vive
 * solo en esta pantalla y se pierde al cerrarla.
 */
export function PromoSheet({ hoja, onCerrar }: { hoja: DatosHoja; onCerrar: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [valores, setValores] = useState<Valores>({});
  const [errores, setErrores] = useState<Errores>({});

  useEffect(() => {
    const d = dialogo.current;
    if (d && !d.open) d.showModal();
  }, []);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const nuevos: Errores = {};
    for (const campo of hoja.campos) {
      const error = validarCampo(campo.id, valores[campo.id] ?? "");
      if (error) nuevos[campo.id] = error;
    }
    setErrores(nuevos);

    const primero = hoja.campos.find((campo) => nuevos[campo.id]);
    if (primero) {
      const entrada = evento.currentTarget.elements.namedItem(primero.id);
      if (entrada instanceof HTMLInputElement) entrada.focus();
      return;
    }
    window.open(enlaceDeEnvio(hoja, valores), "_blank", "noopener,noreferrer");
    dialogo.current?.close();
  }

  return (
    <dialog ref={dialogo} className="hoja" aria-labelledby={`${id}-titulo`} onClose={onCerrar} onKeyDown={darLaVuelta}>
      <span className="hoja__barra" aria-hidden="true" />
      <div className="hoja__cabeza">
        <div>
          <p className="eyebrow">{hoja.titulo}</p>
          <h2 id={`${id}-titulo`} className="hoja__titulo">
            {t.titulo}
          </h2>
        </div>
        <button
          type="button"
          className="hoja__cerrar"
          aria-label={t.cerrar}
          onClick={() => dialogo.current?.close()}
        >
          <Cerrar />
        </button>
      </div>

      <form className="hoja__form" onSubmit={enviar} noValidate>
        {hoja.campos.map((campo) => {
          const error = errores[campo.id];
          return (
            <div key={campo.id} className="campo">
              <label htmlFor={`${id}-${campo.id}`} className="campo__etiqueta">
                {campo.etiqueta}
              </label>
              <input
                id={`${id}-${campo.id}`}
                name={campo.id}
                className="campo__entrada"
                type="text"
                autoComplete={campo.autoComplete}
                autoCapitalize="words"
                spellCheck={false}
                maxLength={LARGO_MAXIMO[campo.id] + 10}
                value={valores[campo.id] ?? ""}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-${campo.id}-error` : undefined}
                onChange={(e) => {
                  setValores({ ...valores, [campo.id]: e.target.value });
                  setErrores({ ...errores, [campo.id]: undefined });
                }}
              />
              {error && (
                <p id={`${id}-${campo.id}-error`} className="campo__error">
                  {mensajeDeError(campo.id, error)}
                </p>
              )}
            </div>
          );
        })}

        {hoja.comprobante && (
          <p className="aviso">
            <span className="aviso__icono">
              <Clip />
            </span>
            {t.comprobante}
          </p>
        )}

        <div className="globo">
          <p className="globo__titulo">
            <Chat />
            {t.vistaPrevia}
          </p>
          <p className="globo__mensaje">{armarMensaje(hoja, valores)}</p>
        </div>

        <button type="submit" className="btn promo__boton hoja__enviar">
          {t.continuar}
        </button>
        <p className="hoja__privacidad">{t.privacidad}</p>
      </form>
    </dialog>
  );
}

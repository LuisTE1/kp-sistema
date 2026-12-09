"use client";

import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import {
  acotarUnidades,
  ATAJOS,
  enlaceDePedido,
  EXACTO,
  lineasDe,
  MAX_DIRECCION,
  MAX_UNIDADES,
  type Pedido,
  pedidoVacio,
  type Producto,
  totalEnCentimos,
  type Ubicacion,
  validarPedido,
} from "../../_content/pedido";
import { formatearSoles } from "../../_content/precios";
import { textosPedido as t } from "../../_content/textosPedido";
import { Pin } from "../promos/iconos";

export type DatosPedido = {
  /** Solo los confirmados; precios en céntimos. */
  productos: readonly Producto[];
  /** Zonas de reparto como frase ("A, B y C"), o null. */
  reparto: string | null;
  /** `numero` es el de Yape o Plin; null en efectivo o sin confirmar. */
  pagos: readonly { id: string; numero: string | null }[];
};

/** Qué decir después de pedir la ubicación. */
type AvisoDeUbicacion = {
  error?: "negada" | "fallo";
  sinDireccion?: boolean;
  aproximada?: boolean;
  fuera?: boolean;
  /** La dirección del campo salió del mapa. */
  rellenada?: boolean;
};

/** A partir de estos metros de margen, se pide revisar la dirección. */
const PRECISION_MAXIMA = 100;

/** Soles como se escriben en el campo: "30" o "30.50". */
const enSoles = (centimos: number) =>
  new Intl.NumberFormat("es-PE", {
    minimumFractionDigits: centimos % 100 === 0 ? 0 : 2,
    useGrouping: false,
  }).format(centimos / 100);

/** Seis decimales: unos 10 cm, de sobra para encontrar una puerta. */
const redondear = (grados: number) => Math.round(grados * 1e6) / 1e6;

const conMayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** El número en grupos de tres cifras, con espacios que no se parten. */
const enGrupos = (numero: string) => numero.replace(/(\d{3})(?=\d)/g, "$1 ");

/** Pregunta a nuestra ruta qué dirección hay en ese punto. Null si no se pudo. */
async function consultarDireccion(punto: Ubicacion) {
  try {
    const respuesta = await fetch("/api/direccion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(punto),
      signal: AbortSignal.timeout(8000),
    });
    return respuesta.ok
      ? ((await respuesta.json()) as { direccion: string; enZona: boolean | null })
      : null;
  } catch {
    return null;
  }
}

/** Con el portapapeles del navegador; si no deja, a la antigua. */
async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const foco = document.activeElement;
    const area = document.createElement("textarea");
    area.value = texto;
    area.readOnly = true;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let copiado = false;
    try {
      copiado = document.execCommand("copy");
    } catch {
      copiado = false;
    }
    area.remove();
    if (foco instanceof HTMLElement) foco.focus();
    return copiado;
  }
}

/**
 * Formulario de pedido que termina en WhatsApp. Lo escrito vive solo en esta
 * pantalla y no se guarda. La ubicación se pide solo al pulsar su botón, y
 * entonces viaja a nuestra ruta para convertirla en una dirección. Los datos
 * del negocio llegan por parámetro.
 *
 * Todo enlace a `#pedir` de la página trae hasta aquí y deja el cursor en los
 * nombres.
 */
export function FormularioPedido({ productos, reparto, pagos }: DatosPedido) {
  const id = useId();
  const formulario = useRef<HTMLFormElement>(null);
  const primerCampo = useRef<HTMLInputElement>(null);
  const [pedido, setPedido] = useState<Pedido>(() => pedidoVacio(productos));
  const [tocado, setTocado] = useState({ nombres: false, apellidos: false, direccion: false });
  const [copia, setCopia] = useState<"" | "bien" | "mal">("");
  const [buscando, setBuscando] = useState(false);
  const [aviso, setAviso] = useState<AvisoDeUbicacion>({});
  /** Cada pulsación (o "Quitar") deja atrás las respuestas anteriores. */
  const turno = useRef(0);
  /** Para no pisar lo que la persona escriba mientras se busca. */
  const ediciones = useRef(0);

  useEffect(() => {
    // En el documento: corre después de que el menú de teléfono se cierre y
    // devuelva el foco a su botón.
    function alPulsar(evento: MouseEvent) {
      if (evento.defaultPrevented || evento.button !== 0) return;
      if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
      if (!(evento.target instanceof Element) || !evento.target.closest('a[href="#pedir"]')) return;
      evento.preventDefault();
      if (location.hash !== "#pedir") history.pushState(null, "", "#pedir");
      primerCampo.current?.focus({ preventScroll: true });
      // Lado a lado se ve el bloque entero; en columna, los pasos van antes y
      // se salta hasta el formulario.
      const ladoALado = window.matchMedia("(min-width: 60rem)").matches;
      const destino = ladoALado ? formulario.current?.closest("section") : formulario.current;
      destino?.scrollIntoView({ block: "start" });
    }
    document.addEventListener("click", alPulsar);
    return () => document.removeEventListener("click", alPulsar);
  }, []);

  const errores = validarPedido(pedido, { productos, pagos: pagos.map((p) => p.id) });
  const faltan = (["nombres", "apellidos", "productos", "direccion", "pago", "conCuanto"] as const).filter(
    (campo) => errores[campo],
  );
  const listo = faltan.length === 0;
  const total = totalEnCentimos(pedido, productos);
  const elegido = pagos.find((p) => p.id === pedido.pago);
  const errorMonto = errores.conCuanto ? t.errores.conCuanto[errores.conCuanto] : "";
  const errorDireccion =
    tocado.direccion && errores.direccion ? t.errores.direccion[errores.direccion] : "";

  const cambiar = (cambios: Partial<Pedido>) => setPedido((antes) => ({ ...antes, ...cambios }));
  const sumar = (producto: string, cuanto: number) =>
    setPedido((antes) => ({
      ...antes,
      cantidades: {
        ...antes.cantidades,
        [producto]: acotarUnidades((antes.cantidades[producto] ?? 0) + cuanto),
      },
    }));

  function ubicar() {
    const mio = ++turno.current;
    const edicionesAlPulsar = ediciones.current;
    if (!navigator.geolocation) {
      setAviso({ error: "fallo" });
      return;
    }
    setBuscando(true);
    setAviso({});
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        if (mio !== turno.current) return;
        const ubicacion = { lat: redondear(coords.latitude), lng: redondear(coords.longitude) };
        cambiar({ ubicacion });
        const hallada = await consultarDireccion(ubicacion);
        if (mio !== turno.current) return;
        const rellenar = Boolean(hallada?.direccion) && ediciones.current === edicionesAlPulsar;
        if (rellenar) cambiar({ direccion: hallada!.direccion.slice(0, MAX_DIRECCION) });
        setAviso({
          sinDireccion: !hallada?.direccion,
          aproximada: coords.accuracy > PRECISION_MAXIMA,
          fuera: hallada?.enZona === false,
          rellenada: rellenar,
        });
        setBuscando(false);
      },
      (error) => {
        if (mio !== turno.current) return;
        setAviso({ error: error.code === error.PERMISSION_DENIED ? "negada" : "fallo" });
        setBuscando(false);
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 },
    );
  }

  function quitarUbicacion() {
    turno.current += 1;
    setBuscando(false);
    setAviso({});
    cambiar({ ubicacion: null });
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!listo) return;
    window.open(enlaceDePedido(pedido, productos), "_blank", "noopener,noreferrer");
  }

  const campoDePersona = (campo: "nombres" | "apellidos", autoComplete: "given-name" | "family-name") => {
    const error = tocado[campo] ? errores[campo] : undefined;
    return (
      <div className="campo">
        <label htmlFor={`${id}-${campo}`} className="campo__etiqueta">
          {t[campo]}
        </label>
        <input
          ref={campo === "nombres" ? primerCampo : undefined}
          id={`${id}-${campo}`}
          name={campo}
          type="text"
          className="campo__entrada"
          autoComplete={autoComplete}
          autoCapitalize="words"
          spellCheck={false}
          required
          maxLength={50}
          value={pedido[campo]}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-${campo}-error`}
          onChange={(e) => cambiar({ [campo]: e.target.value })}
          onBlur={() => setTocado((antes) => ({ ...antes, [campo]: true }))}
        />
        <p id={`${id}-${campo}-error`} className="campo__error" aria-live="polite">
          {error ? t.errores[campo][error] : ""}
        </p>
      </div>
    );
  };

  return (
    <form
      ref={formulario}
      className="pedido"
      aria-labelledby="como-pedir-titulo"
      onSubmit={enviar}
      noValidate
    >
      <div className="pedido__fila">
        {campoDePersona("nombres", "given-name")}
        {campoDePersona("apellidos", "family-name")}
      </div>

      <div className="productos" role="group" aria-labelledby={`${id}-productos`}>
        <div className="productos__cabeza">
          <p id={`${id}-productos`} className="campo__etiqueta">
            {t.productos}
          </p>
          <p className="productos__total" aria-live="polite">
            {t.total}: <strong className="num">{formatearSoles(total)}</strong>
          </p>
        </div>
        <ul className="productos__lista">
          {lineasDe(pedido, productos).map(({ producto, cantidad, subtotal }) => (
            <li key={producto.id} className="producto">
              <p className="producto__nombre">
                <span>{producto.nombre}</span>
                <span className="producto__precio">{t.cadaUno(formatearSoles(producto.precio))}</span>
              </p>
              <div className="contador">
                <button
                  type="button"
                  className="contador__boton"
                  aria-label={t.menos(producto.nombre)}
                  disabled={cantidad <= 0}
                  onClick={() => sumar(producto.id, -1)}
                >
                  −
                </button>
                <output className="contador__numero num" aria-live="polite">
                  {cantidad}
                </output>
                <button
                  type="button"
                  className="contador__boton"
                  aria-label={t.mas(producto.nombre)}
                  disabled={cantidad >= MAX_UNIDADES}
                  onClick={() => sumar(producto.id, 1)}
                >
                  +
                </button>
              </div>
              <p className="producto__subtotal num">{formatearSoles(subtotal)}</p>
            </li>
          ))}
        </ul>
        <p className="campo__error" aria-live="polite">
          {errores.productos ? t.errores.productos : ""}
        </p>
      </div>

      <div className="campo">
        <label htmlFor={`${id}-direccion`} className="campo__etiqueta">
          {t.direccion}
        </label>
        <div className="direccion__fila">
          <input
            id={`${id}-direccion`}
            name="direccion"
            type="text"
            className="campo__entrada"
            autoComplete="street-address"
            required
            maxLength={MAX_DIRECCION}
            value={pedido.direccion}
            aria-invalid={errorDireccion ? true : undefined}
            aria-describedby={`${id}-direccion-error`}
            onChange={(e) => {
              ediciones.current += 1;
              cambiar({ direccion: e.target.value });
            }}
            onBlur={() => setTocado((antes) => ({ ...antes, direccion: true }))}
          />
          <button type="button" className="boton-linea direccion__boton" disabled={buscando} onClick={ubicar}>
            <Pin />
            {buscando ? t.ubicacion.buscando : t.ubicacion.usar}
          </button>
        </div>
        <p id={`${id}-direccion-error`} className="campo__error" aria-live="polite">
          {errorDireccion}
        </p>
        <div className="direccion__avisos" aria-live="polite">
          {pedido.ubicacion && !buscando && (
            <p className="direccion__lista">
              {t.ubicacion.agregada}
              <button type="button" className="direccion__quitar" onClick={quitarUbicacion}>
                {t.ubicacion.quitar}
              </button>
            </p>
          )}
          {aviso.error && <p className="direccion__alerta">{t.ubicacion[aviso.error]}</p>}
          {aviso.sinDireccion && <p className="direccion__alerta">{t.ubicacion.sinDireccion}</p>}
          {aviso.aproximada && <p className="direccion__alerta">{t.ubicacion.aproximada}</p>}
          {aviso.fuera && reparto && (
            <p className="direccion__alerta">{t.ubicacion.fueraDeZona(reparto)}</p>
          )}
        </div>
        <p className="direccion__nota">
          {t.ubicacion.nota} {aviso.rellenada && t.ubicacion.fuente}
        </p>
      </div>

      <fieldset className="pagos">
        <legend className="campo__etiqueta">{t.pago}</legend>
        {pagos.map((pago) => (
          <label key={pago.id} className="pago-opcion">
            <input
              type="radio"
              name="pago"
              value={pago.id}
              checked={pedido.pago === pago.id}
              onChange={() => {
                cambiar({ pago: pago.id });
                setCopia("");
              }}
            />
            <span className="pago-opcion__nombre">{conMayuscula(pago.id)}</span>
            {pago.id === "efectivo" ? (
              <span className="pago-opcion__dato">{t.alRecibir}</span>
            ) : (
              pago.numero && (
                <span className="pago-opcion__dato num" translate="no">
                  {enGrupos(pago.numero)}
                </span>
              )
            )}
          </label>
        ))}
      </fieldset>

      {elegido?.id === "efectivo" && total > 0 && (
        <div className="efectivo">
          <label htmlFor={`${id}-monto`} className="campo__etiqueta">
            {t.conCuanto} <span className="visually-hidden">{t.enSoles}</span>
          </label>
          <div className="efectivo__fila">
            <div className="monto">
              <span aria-hidden="true">S/</span>
              <input
                id={`${id}-monto`}
                name="conCuanto"
                type="text"
                inputMode="decimal"
                className="campo__entrada num"
                autoComplete="off"
                maxLength={8}
                required
                value={pedido.conCuanto === EXACTO ? enSoles(total) : pedido.conCuanto}
                aria-invalid={errorMonto ? true : undefined}
                aria-describedby={`${id}-monto-error`}
                onChange={(e) => cambiar({ conCuanto: e.target.value })}
              />
            </div>
            <div className="atajos" role="group" aria-label={t.atajos}>
              {[EXACTO, ...ATAJOS.map(enSoles)].map((valor) => (
                <button
                  key={valor}
                  type="button"
                  className="boton-linea num"
                  aria-pressed={pedido.conCuanto === valor}
                  onClick={() => cambiar({ conCuanto: valor })}
                >
                  {valor === EXACTO ? t.exacto : formatearSoles(Number(valor) * 100)}
                </button>
              ))}
            </div>
          </div>
          <p id={`${id}-monto-error`} className="campo__error" aria-live="polite">
            {errorMonto}
          </p>
        </div>
      )}

      {elegido && elegido.id !== "efectivo" && (
        <div className="pago">
          {elegido.numero && (
            <button
              type="button"
              className="boton-linea"
              onClick={async () => setCopia((await copiarTexto(elegido.numero!)) ? "bien" : "mal")}
            >
              {t.copiar}
            </button>
          )}
          <p className="pago__texto">{t.comprobante}</p>
          <p className="pago__aviso" aria-live="polite">
            {copia && (copia === "bien" ? t.copiado : t.noCopiado)}
          </p>
        </div>
      )}

      <p id={`${id}-importante`} className="importante">
        <Pin />
        <span>{t.importante}</span>
      </p>
      <button
        type="submit"
        className="btn pedido__enviar"
        disabled={!listo}
        aria-describedby={`${id}-falta ${id}-importante`}
      >
        {t.enviar}
      </button>
      <p id={`${id}-falta`} className="pedido__nota" aria-live="polite">
        {listo ? t.privacidad : t.falta(faltan.map((c) => t.nombresDeCampo[c]))}
      </p>
    </form>
  );
}

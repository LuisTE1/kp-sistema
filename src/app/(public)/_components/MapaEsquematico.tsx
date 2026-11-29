import type { CSSProperties } from "react";
import type { PuntoDePrueba } from "../_content/puntos";

type MapaProps = {
  puntos: readonly PuntoDePrueba[];
  etiqueta: string;
};

/**
 * Mapa esquemático propio, sin librerías ni servicios externos: un marco
 * con una trama de puntos y cada punto de prueba como un pequeño ojo de
 * agua numerado. La lista de abajo lleva la información completa.
 */
export function MapaEsquematico({ puntos, etiqueta }: MapaProps) {
  return (
    <div className="mapa">
      <div className="mapa__plano" role="img" aria-label={etiqueta}>
        {puntos.map((punto, n) => (
          <span
            key={punto.id}
            className="mapa__punto"
            style={{ "--x": `${punto.x}%`, "--y": `${punto.y}%`, "--i": n } as CSSProperties}
          >
            <span className="mapa__anillo" />
            <span className="mapa__numero">{n + 1}</span>
          </span>
        ))}
      </div>
      <ol className="mapa__lista">
        {puntos.map((punto) => (
          <li key={punto.id} className="mapa__item">
            <span className="mapa__nombre">{punto.nombre}</span>
            <span>{punto.direccion}</span>
            <span>{punto.horario}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

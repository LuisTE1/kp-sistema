import type { CSSProperties } from "react";

/** Variables CSS por elemento: --r (índice del anillo). */
const r = (n: number) => ({ "--r": n }) as CSSProperties;

type OjoProps = {
  /** "sol": sobre amarillo. "profundo": sobre azul profundo. */
  tono?: "sol" | "profundo";
  /** "carga": se abre una vez al cargar (héroe). "quieto": sin animación propia (entra con la sección). */
  animacion?: "carga" | "quieto";
  className?: string;
};

/**
 * El "ojo de agua", hilo conductor de la página: terrazas concéntricas
 * (idea de los puquios de Nasca, solo como geometría) con agua al centro,
 * donde cae una gota y se abren sus anillos. Es decorativo.
 */
export function Ojo({ tono = "sol", animacion = "quieto", className }: OjoProps) {
  const clases = ["ojo", `ojo--${tono}`, `ojo--${animacion}`, className]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={clases} aria-hidden="true">
      <span className="ojo__terrace" style={r(3)} />
      <span className="ojo__terrace" style={r(2)} />
      <span className="ojo__terrace" style={r(1)} />
      <span className="ojo__water">
        <span className="ojo__ripple" style={r(0)} />
        <span className="ojo__ripple" style={r(1)} />
        <span className="ojo__drop" />
      </span>
    </div>
  );
}

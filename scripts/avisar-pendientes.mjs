// En cada build: lista las promos y aliados que siguen sin confirmar. Solo
// avisa; nunca detiene el build por eso.
import { registerHooks } from "node:module";

// El código de la app importa sin extensión (la resuelve Next); Node la pide.
registerHooks({
  resolve(especificador, contexto, siguiente) {
    const sinExtension = especificador.startsWith(".") && !/\.[cm]?[jt]sx?$/.test(especificador);
    return siguiente(sinExtension ? `${especificador}.ts` : especificador, contexto);
  },
});

const { avisoDePendientes } = await import("../src/app/(public)/_content/pendientes.ts");
console.warn(`\n${avisoDePendientes()}\n`);

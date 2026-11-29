// Falla el build si NEXT_PUBLIC_WHATSAPP falta o es inválida.
// La regla vive en src/modules/whatsapp (se importa, no se duplica).
// Node ejecuta el .ts quitando los tipos (sin flags desde Node 22.18).
import { assertWhatsAppConfigured } from "../src/modules/whatsapp/build.ts";

// `node` no carga los .env como Next. Se cargan con la misma prioridad de
// Next en producción; loadEnvFile no pisa variables ya definidas, así que
// van de mayor a menor prioridad.
for (const file of [
  ".env.production.local",
  ".env.local",
  ".env.production",
  ".env",
]) {
  try {
    process.loadEnvFile(file);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

try {
  assertWhatsAppConfigured();
} catch (error) {
  console.error(`\n✗ ${error.message}\n`);
  process.exit(1);
}

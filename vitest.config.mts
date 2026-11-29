import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // tsconfig usa jsx "preserve" (lo transforma Next); aquí lo hace Vite.
  oxc: { jsx: { runtime: "automatic" } },
  // El mismo alias "@/*" de tsconfig.json.
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "node",
  },
});

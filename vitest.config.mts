import { defineConfig } from "vitest/config";

export default defineConfig({
  // tsconfig usa jsx "preserve" (lo transforma Next); aquí lo hace Vite.
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "node",
  },
});

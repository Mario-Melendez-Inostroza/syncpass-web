import { defineConfig, mergeConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import viteConfig from "./vite.config.ts";

// Paso 5.1 de la guía del profe: Browser Mode con Playwright (Chromium) y cobertura v8.
// Se mezcla con vite.config.ts para conservar los plugins de React y Tailwind.
export default mergeConfig(
  viteConfig,
  defineConfig({
    // Evita que Vite recargue los tests al optimizar dependencias por primera vez.
    optimizeDeps: {
      include: ["vitest-browser-react", "react/jsx-dev-runtime", "react-dom/client"],
    },
    test: {
      setupFiles: ["./src/test/setup.ts"],
      browser: {
        enabled: true,
        provider: playwright(),
        headless: true,
        instances: [{ browser: "chromium" }],
      },
      // Cobertura de código
      coverage: {
        provider: "v8",
      },
    },
  }),
);

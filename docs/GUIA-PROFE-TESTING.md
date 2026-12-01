# Guía del profe: Testing Vitest React

Fuente: https://app.claudioviajando.com/posts/testing-vitest-react (publicada el 24/11/2026, etiqueta #react).
Transcripción de las instrucciones, para seguirlas paso a paso.

## Guía Paso a Paso: Nuevo Proyecto Vite + React

Esta guía explica cómo crear un nuevo proyecto desde cero con:

- Vite como bundler y servidor de desarrollo
- React 19 con TypeScript
- Wouter como enrutador ligero
- Tailwind CSS para estilos
- Vitest + vitest-browser-react para testing en modo browser
- @vitest/browser-playwright para ejecutar tests en Chromium
- @vitest/coverage-v8 para generar reportes de cobertura

## 1. Crear el proyecto base

```bash
npm create vite@latest mi-proyecto -- --template react-ts
cd mi-proyecto
```

Crea la estructura base de React + Vite + TypeScript y los archivos de configuración iniciales.

## 2. Instalar dependencias principales

```bash
# Producción
npm install react react-dom

# Desarrollo
npm install -D tailwindcss @tailwindcss/vite

# Wouter (enrutador)
npm install wouter

# Testing stack
npm install -D vitest @vitest/browser-playwright @vitest/coverage-v8 vitest-browser-react
```

## 3. Configurar Tailwind CSS v4

En v4 la configuración es distinta a la v3.

- Opción A: sin archivo de configuración (recomendado para empezar).
- Opción B: crear `tailwind.config.js` solo si se necesita personalizar el tema.
- `postcss.config.js` (según la guía): `plugins: { tailwindcss: true, autoprefixer: true }`.

### 3.1 Estilos globales (`src/index.css`)

```css
@import "tailwindcss";
```

(Alternativa tradicional: `@tailwind base; @tailwind components; @tailwind utilities;`.)

### 3.2 Vite (`vite.config.ts`)

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwind()],
});
```

## 4. Configurar Wouter en `App.tsx`

```tsx
import { createRoot } from "react-dom";
import App from "./App";
import { Router, Route, Link } from "wouter";

const app = document.getElementById("app");

createRoot(app!).render(
  <Router>
    <nav>
      <Link to="/">Inicio</Link> | <Link to="/about">Sobre</Link>
    </nav>

    <Route path="/" element={<h1>Página de Inicio</h1>} />
    <Route path="/about" element={<h1>Página About</h1>} />
  </Router>,
);
```

## 5. Configurar Vitest y Browser Mode

### 5.1 `vitest.config.ts`

```ts
import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";

export default defineConfig({
  test: {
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
});
```

### 5.2 Scripts de `package.json`

```json
"scripts": {
  "dev": "vite",
  "build": "tsc -b && vite build",
  "lint": "oxlint",
  "preview": "vite preview",
  "test": "vitest",
  "coverage": "vitest run --coverage"
}
```

### 5.3 Instalar Playwright (Chromium)

```bash
npx playwright install chromium
```

## 6. Estructura de componentes (patrón ATOMIC)

```
src/components/<nombre>/
├── <Nombre>.tsx        # Componente principal
├── <Nombre>.utils.ts   # Utilidades puras (opcional)
└── <Nombre>.test.tsx   # Tests de render con vitest-browser-react
```

Ejemplo `src/components/button/Button.test.tsx`:

```tsx
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { Button } from "./Button";

test("renders button with correct text", () => {
  const screen = render(<Button>Hola</Button>);
  expect(screen.getByText("Hola")).toBeInTheDocument();
});
```

## 7. Tests de componentes (Browser Mode)

```tsx
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { Button } from "./Button";

test("renders the button", async () => {
  const screen = render(<Button className="btn">Click me</Button>);

  // Verificar que el texto esté en el documento
  await expect(screen.getByText("Click me")).toBeInTheDocument();

  // Verificar clases CSS
  expect(screen.getByRole("button")).toHaveClass("btn");
});
```

## 8. Tests de hooks con `renderHook`

```ts
import { renderHook } from "vitest-browser-react";
import { expect, test } from "vitest";
import { useContador } from "./useContador";

test("estado inicial es 0", () => {
  const { result } = renderHook(() => useContador());
  expect(result.current.contador).toBe(0);
});

test("incrementar aumenta el contador", async () => {
  const { result, waitFor } = renderHook(() => useContador());

  // Suponiendo que hay una función incrementar
  await act(() => {
    result.current.incrementar();
  });

  expect(result.current.contador).toBe(1);
});
```

Nota de la guía: hay que importar `act` desde dom-testing-library o vitest si no está incluido.

## 9. Tests de contexto

```tsx
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { NotificationProvider } from "./NotificationProvider";
import { useNotification } from "./useNotification";

test("proporciona el contexto de notificaciones", () => {
  const screen = render(
    <NotificationProvider>
      <TestConsumer />
    </NotificationProvider>,
  );

  await expect
    .element(screen.getByTestId("notification-message"))
    .toBeInTheDocument();
});
```

## 10. Ejecutar tests y cobertura

```bash
npm test                  # tests en modo browser
npm run coverage          # reporte de cobertura
open coverage/index.html  # ver el reporte
```

El reporte muestra: porcentaje global, líneas cubiertas y no cubiertas, estadísticas por archivo y funciones/métodos no ejecutados.

## 11. Resumen de comandos

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con Vite |
| `npm run build` | Build de producción (TS + Vite) |
| `npm run preview` | Previsualizar el build |
| `npm run lint` | Linter con oxlint |
| `npm test` | Ejecutar tests en Chromium (browser mode) |
| `npm run coverage` | Reporte de cobertura |
| `open coverage/index.html` | Ver el reporte en el navegador |

## Pasos rápidos (resumen de la guía)

1. `npm create vite@latest mi-proyecto -- --template react-ts`
2. `cd mi-proyecto`
3. `npm install react react-dom wouter`
4. `npm install -D tailwindcss @tailwindcss/vite vitest @vitest/browser-playwright @vitest/coverage-v8 vitest-browser-react`
5. `npx tailwindcss init -p` (configura tailwind.config.js y postcss.config.js)
6. Agregar las directivas de Tailwind a `src/index.css`
7. En `vite.config.ts`: importar `@tailwindcss/vite` y agregar el plugin
8. `npx playwright install chromium`
9. Crear `vitest.config.ts` con `browser: { enabled: true, provider: playwright() }`
10. `npm run coverage` y abrir `coverage/index.html`

---

## Notas de aplicación a SyncPass (no son del profe)

- Los pasos 1, 3 y 4 (proyecto, Tailwind, Wouter) ya existen en este proyecto: no se rehacen.
- Sección 6 (cada carpeta con su test): `src/components/<Nombre>/`, `src/hooks/<nombre>/`, `src/paginas/<Nombre>/`, `src/api`, `src/auth`, `src/config` y `src/utils` llevan sus `*.test.ts(x)` dentro. `src/test/` solo guarda ayudas compartidas (servidor simulado y datos de ejemplo).
- `render` y `renderHook` de `vitest-browser-react` (v2) son **asíncronos**: hay que escribir `const screen = await render(...)` y `const { result, act } = await renderHook(...)`. Los ejemplos de la guía los llaman sin `await`; en este proyecto todos los tests son `async` por eso.
- `act` no viene de dom-testing-library: lo devuelve `renderHook`.
- Los fragmentos de la guía tienen detalles que no compilan tal cual (`await` dentro de un `test` no `async`, `act` sin importar, `Route element=` que no existe en wouter, `createRoot` de `react-dom`). Se usa la intención de la guía con la API real de cada librería.

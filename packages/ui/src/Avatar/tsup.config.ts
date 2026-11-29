import { defineConfig } from "tsup";

export default defineConfig({
  clean: true,
  entry: ["src/index.ts"],
  format: ["cjs", "esm"],
  // Compatibilidad con RSC / Next: el banner va en todos los paquetes.
  banner: { js: '"use client";' },
  dts: true,
  minify: true,
  // `@ownui/*` fuera del bundle: si se compilan dentro, un consumidor que
  // instale dos paquetes nuestros acaba con dos copias del mismo código
  // (deuda G-11 del lote 3). Van declarados en `dependencies`, así que npm
  // los instala igual.
  //
  // **`@ownui/tw-theme` es la excepción a propósito**: sólo publica ESM
  // (`"type": "module"`, tsup `format: ["esm"]`), así que dejarlo fuera del
  // bundle CJS haría que `require("@ownui/<componente>")` explotara con
  // ERR_REQUIRE_ESM en Node 20. Lo que se empaqueta de él son los mapas de
  // clases de `variants/`: objetos planos de unos pocos cientos de bytes.
  external: ["react", "react-dom", /^@ownui\/(?!tw-theme)/],
});

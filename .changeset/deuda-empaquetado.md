---
"@ownui/ui": minor
"@ownui/avatar": patch
"@ownui/badge": patch
"@ownui/button": patch
"@ownui/card": patch
"@ownui/checkbox": patch
"@ownui/dropdown": patch
"@ownui/input": patch
"@ownui/loader": patch
"@ownui/radio": patch
"@ownui/switch": patch
---

Los paquetes dejan de empaquetar copias de sus vecinos.

Ningún `tsup.config.ts` externalizaba los `@ownui/*`, y `@ownui/ui` además
re-exportaba por ruta relativa, así que cada bundle se llevaba dentro el
código de los demás: instalar `@ownui/ui` + `@ownui/button` dejaba dos copias
de `Loader` y `useDOMRef` en la aplicación.

- `@ownui/ui`: 76.760 B → **473 B**.
- `@ownui/button`: 29.537 B → **1.699 B**.

`@ownui/tw-theme` se sigue empaquetando a propósito: sólo publica ESM y
externalizarlo rompería `require("@ownui/<componente>")` en Node 20. Lo que
entra son los mapas de clases de `variants/`, objetos planos.

`@ownui/button` y `@ownui/dropdown` declaran ya `@react-aria/button` y
`@react-aria/utils`, que importaban sin declarar. Y los 13 paquetes publican
su `LICENSE`, que declaraban en el `package.json` y no existía.

---
"@ownui/tw-theme": minor
---

Los dos temas built-in pasan WCAG AA en reposo **y en interacción** (lote 22).

De los 32 pares relleno/`-content`, 15 suspendían 4.5:1. En el tema claro, por
el patrón `-content: #ffffff` uniforme sobre rellenos claros (`warning`
2.15:1, `success` 2.28:1, `primary` 3.68:1). En el oscuro, por el estado de
interacción, que no se había medido nunca: `button.css` pinta el hover con
`--color-{rol}-focus`, así que ese token es un relleno y hay que auditarlo.

⚠️ **Cambia el color que se ve**, no la API: los nombres de los tokens y las
clases son los mismos. Quien dependa de los hex exactos de la paleta por
defecto verá un cambio visual:

- `primary` `#3b82f6` → `#2563eb`, `accent` `#8b5cf6` → `#7c3aed`,
  `error` `#ef4444` → `#dc2626` (un paso más oscuro: en 500 no admitían texto
  legible).
- `secondary`, `info`, `success` y `warning` **conservan su relleno** y pasan
  a `-content: #1f2937` (texto tinta sobre relleno claro).
- Los ocho `-focus` del tema oscuro ahora aclaran en vez de oscurecer.

La regla que fija el criterio: **el estado de interacción se aleja del color
del texto**, así el contraste sólo puede subir al interactuar.
`pnpm check:contrast` sale en verde con los 32 pares y es puerta de CI.

Además: `formatAndCleanPluginConfig` avisa cuando sanea un valor en vez de
corromperlo en silencio, y filtra **después** de pasar a minúsculas (antes,
`name: "Onion"` no daba `onion`, daba `nion`).

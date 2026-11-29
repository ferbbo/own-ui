---
"@ownui/button": minor
---

`<Button as="a">` pasa por `useLink` en vez de por `useButton` parcheado.

El rol ya salía bien, pero por un apaño: se llamaba a `useButton` con
`elementType: "a"` y después se borraba a mano el `role="button"` que React
Aria añade. Eso dejaba el teclado de un botón, así que **`Space` activaba el
enlace**, cuando lo que un enlace hace con `Space` es desplazar la página.

Ahora el ancla usa el hook de su patrón: rol nativo, `Enter` navega y `Space`
no. Si tu código dependía de activar un `Button as="a"` con la barra
espaciadora, ese comportamiento desaparece a propósito.

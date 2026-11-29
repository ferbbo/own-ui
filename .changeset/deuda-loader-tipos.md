---
"@ownui/loader": minor
---

El polimorfismo del `Loader` ya compila.

`as="span"` funcionaba en runtime y daba error de tipos: `LoaderProps<T>` era
genérico pero el `forwardRef` colapsaba el parámetro a `"div"`. Ahora `as` es
una unión cerrada (`div | span | output`) con los atributos de un elemento
real, el mismo patrón del `Button` y del `Card`.

---
"@ownui/dropdown": minor
---

`Dropdown.Item` envuelve su contenido en `.dropdown-item-text`.

La clase existe en `dropdown.css` desde el lote 6 y el fixture e2e la monta,
pero el componente nunca la emitía: el texto del item no se alineaba ni
truncaba como el CSS esperaba. Lo encontró la regla nueva del gate de
contrato (toda entrada del contrato la tiene que leer algún hook).

Cambia el DOM del item: el contenido pasa a estar dentro de un `<span>`. Si
seleccionabas el texto con `querySelector(".dropdown-item")` y mirabas su
primer hijo, ahora hay un nivel más; buscarlo por `role="menuitem"` sigue
funcionando igual.

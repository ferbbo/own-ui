---
"@ownui/tw-theme": patch
---

El texto de los botones `ghost`, `link` y `soft` vuelve a leerse. Los tres quedaban entre 1.0:1 y
1.3:1 en los dos temas; ahora pasan WCAG AA (4.5:1).

- `.btn-ghost` y `.btn-link` pintan el texto con `--color-base-content`. Antes usaban
  `--btn-color`, que sin rol vale `--color-base-200`, casi igual que el fondo.
- `.btn-soft` deriva el texto del rol y de `--color-base-content`, a partes iguales. Antes heredaba
  el `-content` del rol, pensado para ir sobre el relleno sólido.
- `.btn-soft` pulsado o con `.btn-active` refuerza su relleno tenue en vez de saltar al color sólido
  del rol, sobre el que el texto nuevo no se leería.

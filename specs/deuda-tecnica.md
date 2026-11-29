# Tanda de deuda técnica — lotes 0 a 12

## 1. Meta

| Campo           | Valor                                                                  |
| --------------- | ---------------------------------------------------------------------- |
| Alcance         | Deuda arrastrada de los lotes 0–12 (`AGENTS.md` §9.10 + gaps de specs) |
| Incluye         | **Lote 22** (auditoría de contraste), por decisión del dueño           |
| Rama base       | `develop` en `c863d88` (merge del PR #39, lote 12)                     |
| Rama de trabajo | `claude/deuda-tecnica`                                                 |
| Fecha           | 2026-11-29                                                             |
| Estado          | **COMPLETO** — 10 entregas, 0 bloqueadas                               |

> No es un lote del backlog: es la limpieza de lo que los lotes fueron dejando anotado. El
> inventario se levantó **contra el código**, no contra los `.md`: de las 9 entradas que §9.10
> daba por abiertas, 3 ya estaban resueltas y el documento no se había actualizado.

---

## 2. Qué se arregló

| #   | Deuda                                                                                     | Origen                             | Commit    |
| --- | ----------------------------------------------------------------------------------------- | ---------------------------------- | --------- |
| 1   | Código duplicado y muerto: `generateThemeProperties`, `splitStyles`, `Loader.variants.ts` | §9.10                              | `b438f9f` |
| 2   | Los bundles empaquetaban copias de los paquetes vecinos                                   | L3 G-11                            | `5584c17` |
| 3   | `check:contract` no comprobaba nada en 5 de 10 componentes                                | L10 G-01, L11 G-01, L12 G-03       | `f9611d1` |
| 4   | El andamio generaba el patrón de tipos que §5.4 abandona                                  | L12 G-02                           | `7bc4a6c` |
| 5   | `Loader`: `as="span"` funcionaba y no compilaba                                           | L5 G-05, L12 G-04                  | `d82209b` |
| 6   | `formatAndCleanPluginConfig` corrompía en silencio                                        | §9.10                              | `a59d677` |
| 7   | `Button as="a"` con el teclado de un botón                                                | L2 G-02, §9.10                     | `52bebc2` |
| 8   | No había `LICENSE` pese a declarar MIT en 13 paquetes                                     | L9 G-05                            | `9c6a00b` |
| 9   | Lint sin ser puerta, contraste y docs fuera de CI, actions deprecadas                     | L3 G-15/G-19/G-20                  | `b46dcd8` |
| 10  | **Contraste: 15 de 32 pares suspendían AA** (lote 22)                                     | §9.10, L6 G-02, L10 O-01, L12 O-01 | `b898d27` |
| 11  | Prettier 2.8.8 con un plugin que pide >= 3; 100 avisos de lint                            | L8 G-03, L9 G-02                   | `613514e` |

---

## 3. Decisiones

### D-01 — `@ownui/tw-theme` se sigue empaquetando dentro de los componentes

| Campo          | Valor                                                                                                                                                                                                                                                                                                                                                             |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contexto       | Al externalizar los `@ownui/*` para no duplicar código, la opción obvia era externalizarlos **todos**.                                                                                                                                                                                                                                                            |
| Opciones       | (a) Externalizar también `@ownui/tw-theme`. (b) Externalizar todo menos él.                                                                                                                                                                                                                                                                                       |
| Decisión       | **(b)**.                                                                                                                                                                                                                                                                                                                                                          |
| Razón          | `@ownui/tw-theme` es `"type": "module"` y tsup lo construye sólo en ESM. Si se externaliza, el bundle **CJS** de cualquier componente haría `require("@ownui/tw-theme/variants")` y Node 20 respondería `ERR_REQUIRE_ESM`: romperíamos a todo consumidor de CommonJS para ahorrar unos cientos de bytes, que es lo que ocupan los mapas de clases de `variants/`. |
| Reversibilidad | Alta: el día que `tw-theme` publique CJS, se quita la excepción del `external`.                                                                                                                                                                                                                                                                                   |

### D-02 — El hover se aleja del color del texto

| Campo          | Valor                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contexto       | Había que recalcular 32 pares relleno/`-content` para que pasaran AA en reposo **y** en interacción. Sin una regla, serían 32 decisiones sueltas que el próximo cambio deshace.                                                                                                                                                                                                                                                          |
| Opciones       | (a) Oscurecer siempre el `-focus`, como hacía la paleta vieja, y ajustar los `-content` que no den. (b) Que el `-focus` se mueva **en dirección contraria al `-content`**.                                                                                                                                                                                                                                                               |
| Decisión       | **(b)**.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Razón          | Con (a), una familia de relleno claro y texto tinta pierde contraste justo al interactuar, que es cuando el usuario está mirando. Con (b) el contraste sólo puede subir, y la regla se explica en una frase, así que el próximo tema nace bien en vez de nacer medido. En el tema claro conviven las dos direcciones (los rellenos oscuros con texto blanco oscurecen; los claros con texto tinta aclaran) y en el oscuro todas aclaran. |
| Reversibilidad | Alta, pero ahora romperla cuesta CI: `check:contrast` es puerta.                                                                                                                                                                                                                                                                                                                                                                         |

### D-03 — Los rellenos vivos se conservan y el texto cambia, salvo donde no hay texto legible

| Campo          | Valor                                                                                                                                                                                                                                                                                                       |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contexto       | Para llegar a AA había dos caminos por familia: oscurecer el relleno y mantener texto blanco, o conservar el relleno y poner texto tinta.                                                                                                                                                                   |
| Opciones       | (a) Bajar las ocho familias un paso de la escala Tailwind. (b) Conservar el relleno donde el texto tinta resuelva, bajar sólo donde no.                                                                                                                                                                     |
| Decisión       | **(b)**: bajan `primary`, `accent` y `error`; conservan `secondary`, `info`, `success` y `warning`; `neutral` no se toca.                                                                                                                                                                                   |
| Razón          | (a) apagaba la paleta entera —tres verdes y un cian oscuros— para arreglar un problema que en la mitad de las familias se resuelve con el color del texto, que era además la causa raíz anotada en §9.10 (`-content: #ffffff` uniforme). (b) cambia 3 rellenos de 8 y deja la identidad visual reconocible. |
| Reversibilidad | Alta: son 48 valores en dos archivos, con el medidor al lado.                                                                                                                                                                                                                                               |

### D-04 — C5 es error, no aviso

| Campo          | Valor                                                                                                                                                                                                                                                                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Contexto       | La regla nueva del gate —toda entrada del contrato la tiene que leer algún hook— podía ser aviso (como W1, las clases muertas del CSS) o error.                                                                                                                                                                                                                          |
| Opciones       | (a) Aviso. (b) Error.                                                                                                                                                                                                                                                                                                                                                    |
| Decisión       | **(b)**.                                                                                                                                                                                                                                                                                                                                                                 |
| Razón          | Una clase muerta en el CSS es peso de más; una entrada de contrato que nadie lee es **una prop que el componente promete y no aplica**, que es exactamente el bug del lote 5 (`variant="dash"` se perdía) y el que acaba de encontrar en el Dropdown. El coste de que sea error es que el andamio tenía que nacer cumpliéndola, y eso se arregló en el mismo movimiento. |
| Reversibilidad | Alta (una línea), pero degradarla a aviso es volver a no mirar.                                                                                                                                                                                                                                                                                                          |

### D-05 — El impacto de versión de la paleta es `minor`

| Campo          | Valor                                                                                                                                                                                                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Contexto       | Cambiar los hex de los temas por defecto cambia lo que se ve en pantalla sin tocar ninguna API.                                                                                                                                                                                                                    |
| Opciones       | (a) `major`. (b) `minor` con aviso explícito en el changeset.                                                                                                                                                                                                                                                      |
| Decisión       | **(b)**, y queda señalado en el PR para que el dueño pueda subirlo a `major` antes de publicar.                                                                                                                                                                                                                    |
| Razón          | Los nombres de tokens, las clases y las firmas son idénticos: nada deja de compilar ni de resolver. Lo que cambia es el valor de unos tokens de color, que es el tipo de cambio que un sistema de diseño publica en `minor` y documenta. Además es una **corrección de accesibilidad**: lo que había incumplía AA. |
| Reversibilidad | Total: editar el changeset antes del release.                                                                                                                                                                                                                                                                      |

---

## 4. Verificación

Todo sobre la rama, tras el último commit:

| Comando                             | Resultado                                                                                                                                |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`                         | 0 errores, 11 avisos (de 100)                                                                                                            |
| `pnpm check:contract`               | 10 componentes, C1–C5 en verde                                                                                                           |
| `pnpm check:contrast`               | **32/32 pares AA**, peor caso 4.83:1                                                                                                     |
| `pnpm check:docs`                   | sin enlaces rotos                                                                                                                        |
| `pnpm build`                        | 13 paquetes                                                                                                                              |
| `pnpm test`                         | 512 tests / 22 suites                                                                                                                    |
| `pnpm --filter @ownui/tw-theme e2e` | 271 tests / 14 fixtures                                                                                                                  |
| Consumo real                        | `require("@ownui/ui")` y `import` ESM resuelven; la app de ejemplo construye                                                             |
| CI (PR #40)                         | **Build and Test en verde** sobre `c6e6242`, 2m58s, con los pasos nuevos ejecutándose: lint como puerta, `check:contrast` y `check:docs` |

> **El primer CI de la rama falló, y lo rompió este PR.** Al subir las actions,
> `setup-node@v5` trae la caché del gestor de paquetes activada por defecto y busca `pnpm`
> en el PATH al arrancar, así que con `pnpm/action-setup` por detrás el job moría en 10
> segundos con `Unable to locate executable file: pnpm`. Arreglado poniendo pnpm delante y
> desactivando esa caché, que el workflow ya hacía a mano. En local no se podía ver: las
> seis puertas pasaban igual.
>
> Queda un aviso de GitHub que no depende de nosotros: `actions/cache@v4` y
> `pnpm/action-setup@v4` siguen declarando Node 20 y el runner los fuerza a Node 24. Son
> las últimas versiones mayores publicadas de las dos.

---

## 5. Lo que queda abierto

- **Tipos de `useButton` y `useDropdown`**: 10 avisos de `no-explicit-any` y un `children` sin
  usar. Ninguna de las dos bolsas de props de React Aria está tipada; es un lote de tipos.
- **`typecheck` por paquete necesita `pnpm build` previo** (gap G-03 del lote 5): los imports
  entre paquetes resuelven a `dist/*.d.ts`. Candidato a project references de TypeScript.
- **`@ownui/dom-utils` sin `tsconfig` de test propio**: usa el de la raíz.
- **Paleta de marca `ownui`** (lote 21): esta tanda arregla el contraste de los temas por
  defecto; los temas de marca con sus 48 hex ya calculados siguen siendo el lote 21.
- **La 1.0.1 publicada en npm sigue rota** (gap G-18 del lote 3): `exports["./css"]` apunta a
  un directorio. Está arreglado en `develop` desde el lote 1 y se cura publicando.
- **`develop` lleva 120+ commits sin publicar**: 23 changesets esperando un release a `main`.

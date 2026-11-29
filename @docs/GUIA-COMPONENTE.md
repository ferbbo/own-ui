# Guía de desarrollo manual de un componente

> Cómo dejar el entorno listo y qué pasos seguir, **en orden**, cada vez que vayas a construir
> un componente de los lotes L13–L19. No hay código de componente aquí a propósito: eso lo
> decides tú. Aquí está el andamiaje, los comandos y las puertas que tienen que pasar.
>
> Contexto imprescindible antes de escribir nada: [`AGENTS.md`](../AGENTS.md) §4 (tokens), §5
> (arquitectura React) y §8 (reglas). La ficha de cada lote está en
> [`BUILD-BATCHES.md`](./BUILD-BATCHES.md).

---

## 0. Preparar la máquina (una sola vez)

| Requisito | Versión    | Comprobar con   |
| --------- | ---------- | --------------- |
| Node      | 20.16.0    | `node -v`       |
| pnpm      | 10.x       | `pnpm -v`       |
| Git       | cualquiera | `git --version` |

El repo fija Node en `.nvmrc` y pnpm en el campo `packageManager` del `package.json`, así que:

```bash
nvm use                  # toma la versión de .nvmrc
corepack enable          # habilita el pnpm que el repo declara
pnpm install             # instala el workspace entero
```

Deja una **línea base verde** antes de tocar nada. Si algo de esto falla en limpio, el problema
no es tuyo y conviene arreglarlo antes de empezar:

```bash
pnpm lint            # 0 errores (hay ~11 avisos conocidos de tipos)
pnpm check:contract  # las tres capas de cada componente dicen lo mismo
pnpm check:contrast  # los temas pasan WCAG AA
pnpm check:docs      # ningún enlace relativo roto
pnpm build           # 13 paquetes en orden topológico
pnpm test            # 512 tests / 22 suites
```

**Playwright, sólo si vas a correr e2e en local.** CI instala el navegador por su cuenta; en tu
máquina hace falta una vez:

```bash
pnpm --filter @ownui/tw-theme exec playwright install chromium
```

---

## 1. Abrir el trabajo

```bash
git checkout develop && git pull            # develop es la base de todo
git checkout -b claude/lote-13              # o el nombre que prefieras: lote-13, feat/modal…
```

- `main` es **publicación**: no se commitea ahí nunca.
- `develop` es integración: tu PR va contra `develop`.
- Un lote = una rama = un PR. Dentro, **una task = un commit** con mensaje en conventional
  commits (`feat(modal): …`).

Antes de escribir código, abre la ficha del lote en `@docs/BUILD-BATCHES.md` y la plantilla de
FASE 3 que está justo encima de ella: ahí están el alcance y los criterios de aceptación que te
van a pedir en la revisión.

---

## 2. Generar el andamio

El generador hace los doce pasos de la receta de `AGENTS.md` §7 en el orden correcto y deja el
resultado **ya en verde** para `pnpm check:contract`. Úsalo siempre: a mano se olvida un
registro y el componente nace sin estilos o sin tests.

```bash
pnpm create-component Modal --dry-run      # enseña qué haría, sin escribir
pnpm create-component Modal                # patrón A: composición simple
pnpm create-component Modal --compound     # patrón B: Provider + Trigger/Panel/Item
pnpm create-component Modal --prefix mdl   # si la clase CSS no es el nombre en minúsculas
```

Qué crea:

| Archivo                                           | Qué es                                      |
| ------------------------------------------------- | ------------------------------------------- |
| `packages/tw-theme/src/css/modal.css`             | el CSS, con la cascada de tokens ya montada |
| `packages/tw-theme/src/variants/modal.ts`         | **el contrato**: prop de React → clase CSS  |
| `packages/ui/src/Modal/src/Modal.types.ts`        | unión discriminada sobre `as`               |
| `packages/ui/src/Modal/src/useModal.tsx`          | el hook: toda la lógica                     |
| `packages/ui/src/Modal/src/Modal.tsx`             | la cáscara de render                        |
| `packages/ui/src/Modal/src/Modal.stories.tsx`     | stories base                                |
| `packages/ui/src/Modal/__test__/Modal.test.tsx`   | tests RTL que ya pasan                      |
| `package.json`, `tsconfig.json`, `tsup.config.ts` | el paquete publicable                       |

Y qué **registra** por ti (esto es lo que se olvida a mano): el `@import` en
`css/index.css`, el export en `variants/index.ts`, el componente en `packages/ui/src/index.ts`,
la dependencia en `packages/ui/package.json`, el alias en `jest.config.js` y el `paths` en
`tsconfig.jest.json`.

Después de generar:

```bash
pnpm install                        # enlaza el paquete nuevo en el workspace
pnpm --filter @ownui/tw-theme build # el contrato nuevo tiene que existir en dist/ para el typecheck
pnpm check:contract                 # verde de salida
```

Lo que el andamio **no** puede saber y tienes que poner tú: qué hace el componente, su anatomía
CSS, su accesibilidad y su hook de `@react-aria/*`.

---

## 3. El orden de trabajo (no es negociable)

**CSS y contrato antes que React.** Un componente cuyo CSS no está publicado no está hecho: el
consumidor recibe `class="modal modal-primary"` y ninguna regla detrás. Ese fue el bug raíz del
repo (lote 1).

1. **`css/<nombre>.css`** — la anatomía. Cabecera con el dibujo de los nodos, base que define
   **todas** las custom properties, variantes que sólo mueven `--{p}-color`, estados por
   `color-mix` en oklab, tamaños derivados de `--size-field`. Ningún color literal: sólo
   `var(--color-*)`. Reglas completas en `AGENTS.md` §4.8 y en
   `.github/instructions/components-css.instructions.md`.
2. **`variants/<nombre>.ts`** — el contrato. Cada clave es una prop y cada valor una clase que
   exista de verdad en (1). Lo que esté aquí lo tiene que **leer** el hook (regla C5).
3. **`<Name>.types.ts`** — unión discriminada sobre `as`; `never` para lo prohibido (p. ej.
   `href` fuera de `as="a"`). Nada de `Props<T extends ElementType>`.
4. **`use<Name>.tsx`** — los 5 pasos de `AGENTS.md` §5.2: destructuring con defaults, clases
   memoizadas leídas del contrato, atributos según el elemento, hook de `@react-aria/*`,
   `mergeProps`. Si el componente no es interactivo y no pasa por React Aria, **escríbelo en un
   comentario**: así se ve que es una decisión y no un olvido.
5. **`<Name>.tsx`** — `forwardRef` + `React.memo` y nada más. Si tiene tres o más
   subcomponentes con estado compartido, Provider (§5.3); si el estado no se comparte, basta con
   subcomponentes sueltos.
6. **Tests** — RTL de comportamiento observable. Las tablas de variantes se recorren con
   `it.each(Object.entries(contrato.grupo))`, nunca con una lista escrita a mano: así un valor
   nuevo en el contrato trae su test solo.
7. **Stories** — `Default`, `AllVariants`, `AllSizes`, `Disabled` y `AsLink` si es polimórfico.
8. **Fixture e2e** — sólo si el componente introduce CSS nuevo, que es siempre. Ver §5.
9. **Sección en la app de ejemplo** — `apps/example-app/src/sections/`, registrada en `App.tsx`.
10. **Documentación y changeset** — ver §7.

---

## 4. Mientras desarrollas: el bucle corto

```bash
# tests del componente en watch
pnpm test:components:watch

# sólo tu suite
npx jest --selectProjects components --testPathPattern Modal

# sólo tu componente en el gate de contrato
node scripts/check-contract.mjs --component modal

# ver el componente
pnpm storybook                      # :6006
pnpm dev                            # app de ejemplo, consumo real por workspace:*
```

El typecheck de un paquete necesita que sus dependencias estén construidas (los imports entre
paquetes resuelven a `dist/*.d.ts`):

```bash
pnpm build                          # una vez, y luego
pnpm --filter @ownui/modal typecheck
```

---

## 5. El fixture e2e

Es lo único que prueba que el CSS **publicado** pinta y dimensiona de verdad: los tests de RTL
sólo ven nombres de clase. Un fixture es HTML escrito a mano, sin React.

```
packages/tw-theme/e2e/fixtures/<caso>/
├── index.html         # el HTML con las clases del contrato
├── input.css          # @import "tailwindcss"; @plugin "@ownui/tw-theme"; @import "@ownui/tw-theme/css";
└── tailwind.config.js # content: ["./index.html"]
```

Y el spec en `packages/tw-theme/e2e/tests/<caso>.spec.ts`, midiendo **`getComputedStyle`**,
nunca el texto del CSS. No hay que registrar el fixture en ningún sitio: el compilador los
descubre recorriendo el directorio.

```bash
pnpm --filter @ownui/tw-theme e2e         # compila fixtures + corre todo
pnpm --filter @ownui/tw-theme e2e:build   # sólo compilar
pnpm --filter @ownui/tw-theme e2e:test    # sólo correr
```

Dos trampas que ya costaron tiempo y están documentadas en los specs:

- **Las transiciones.** Leer un `box-shadow` o un color justo después de un hover o de cambiar
  `data-theme` devuelve el valor a medio interpolar. Usa `expect.poll` o emula
  `prefers-reduced-motion: reduce`, que el CSS del repo respeta.
- **`color-mix` no se lee como `rgb()`.** Chromium serializa `color-mix(in oklab, …)` como
  `oklab(L a b)`; si necesitas el color en sRGB (para medir contraste, por ejemplo), pásalo por
  un canvas. Hay un helper hecho en `e2e/tests/support/contrast.ts`.

---

## 6. Las puertas, y qué significa cada fallo

`pnpm check:contract` cruza las tres capas. Sus reglas, con lo que suele haber detrás:

| Regla | Mensaje                                          | Qué pasó de verdad                                                    |
| ----- | ------------------------------------------------ | --------------------------------------------------------------------- |
| C1    | `x-foo` se emite en React y no existe en el CSS  | escribiste una clase a mano, o la renombraste sólo en el CSS          |
| C2    | contrato `grupo.clave` no existe en el CSS       | el contrato promete una clase que no escribiste                       |
| C3    | `XVariant = "y"` no tiene entrada en el contrato | añadiste un valor al tipo y no al contrato: esa prop no aplicará nada |
| C4    | `css/index.css` no importa `./x.css`             | el CSS no viaja en el paquete publicado                               |
| C5    | contrato `grupo.clave` no lo lee ningún hook     | la prop está prometida y no se aplica — el bug clásico del repo       |
| W1    | `.x-foo` existe y nadie la emite ni la declara   | clase muerta en el CSS (aviso; con `--strict` es error)               |

El resto:

- **`pnpm check:contrast`** audita los pares relleno/`-content` de todos los temas, en reposo y
  en interacción. Si tocas tokens de color, aquí te enteras. La regla del sistema: el `-focus`
  se aleja del color del texto.
- **`pnpm lint`** tiene que salir con **0 errores**; es puerta en CI.
- **`pnpm test`** y **`pnpm --filter @ownui/tw-theme e2e`** completos antes del PR.
- **`pnpm build`** construye los 13 paquetes en orden topológico.

---

## 7. Cerrar el trabajo

1. **Cobertura**: `pnpm test:coverage` y mira tu paquete. El listón del repo es ≥ 90 % de
   líneas.
2. **Changeset**, uno por cambio con entidad:

   ```bash
   pnpm changeset
   ```

   Elige los paquetes afectados y el impacto (`patch` arreglo, `minor` función nueva, `major`
   ruptura). Escribe **qué cambia para quien lo instala**, no qué archivos tocaste; si hay un
   cambio visible o de comportamiento, dilo en la primera línea.

3. **Documentación**: `AGENTS.md` (§3 el mapa, §5.6 el inventario) y el `README.md` si el
   componente es público. Si cambias una convención, se actualiza `AGENTS.md` en el mismo PR.
4. **Spec del lote** en `specs/lote-N.md` si sigues el formato de los anteriores: decisiones con
   contexto/opciones/razón/reversibilidad, criterios de aceptación con evidencia y gaps.
5. **PR hacia `develop`**, no hacia `main`, con: resumen, tabla de criterios de aceptación con
   su evidencia, decisiones, lo que queda abierto, impacto de versión y cómo verificarlo en
   local.

Checklist de "listo" (es la de `AGENTS.md` §7): todas las variantes y tamaños aplican una clase
real · teclado completo · ARIA derivado del estado · `memo` + `useMemo` + `forwardRef` ·
cobertura ≥ 90 % · stories completas · build con banner `"use client"` · changeset.

---

## 8. Cuando algo no cuadra

| Síntoma                                        | Dónde mirar                                                              |
| ---------------------------------------------- | ------------------------------------------------------------------------ |
| El componente sale sin estilos                 | ¿está el `@import` en `css/index.css`? `pnpm check:contract` (C4)        |
| Una prop no cambia nada                        | C3 y C5: el valor del tipo o la entrada del contrato que nadie lee       |
| `typecheck` falla con "has no exported member" | falta `pnpm --filter @ownui/tw-theme build`                              |
| Las stories no compilan con `as="…"`           | tipos genéricos en vez de unión discriminada (§5.4)                      |
| El e2e mide un color raro                      | `color-mix` serializado como `oklab()`; usa el helper de contraste       |
| El e2e no arranca el navegador                 | `playwright install chromium` en el paquete `@ownui/tw-theme`            |
| Un tema custom "no hace nada"                  | el nombre se sanea: sólo minúsculas, guiones y espacios; mira la consola |

Y la tabla de "dónde mirar primero" de `AGENTS.md` §10 para todo lo demás: qué tokens existen,
cómo se inyecta un tema, qué clases genera el plugin y dónde está el contrato.

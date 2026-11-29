import { ThemeColors } from "../types.ts";

/**
 * Tema claro por defecto.
 *
 * ── Contraste (lote 22) ───────────────────────────────────
 * Los 24 tokens semánticos están elegidos para que **cada par
 * relleno/`-content` pase AA (4.5:1) en reposo y en interacción**. El segundo
 * estado es el que se olvidaba: `button.css` pinta el hover con
 * `--color-{rol}-focus`, así que ese token es un relleno más y hay que
 * medirlo. Antes de este lote suspendían 15 de los 32 pares de los dos temas.
 *
 * La regla que hace que no vuelva a pasar: **el estado de interacción se
 * aleja del color del texto**. Donde el `-content` es blanco, el `-focus`
 * oscurece; donde es tinta (`#1f2937`, el mismo `--color-base-content`), el
 * `-focus` aclara. Así el contraste sólo puede subir al interactuar, nunca
 * bajar.
 *
 * Qué cambió frente a la paleta anterior:
 *
 *   - `primary`, `accent` y `error` bajan un paso (500 → 600): en 500 no
 *     había texto legible encima, ni blanco (3.68 el azul) ni tinta.
 *   - `secondary`, `info`, `success` y `warning` **conservan su relleno** y
 *     pasan a texto tinta, que es lo que pedía un relleno claro. El patrón
 *     `-content: #ffffff` uniforme era la causa raíz (`AGENTS.md` §9.10).
 *   - `neutral` no cambia: ya pasaba.
 *
 * Se verifica con `pnpm check:contrast`, que es puerta de CI desde el lote 22.
 */
export const lightTheme: ThemeColors = {
  // Escala de superficies.
  // Son dependientes del tema, no globales: una superficie fija (el negro que
  // vivia en rootColors.ts) hacia que `.btn` sin variante y `.dropdown` se
  // pintaran oscuros tambien en tema claro. Ver AGENTS.md §4.2.
  "--color-base-100": "#ffffff", // superficie principal
  "--color-base-200": "#f2f2f2", // superficie elevada/alterna
  "--color-base-300": "#e5e6e6", // bordes y separadores
  "--color-base-content": "#1f2937", // texto sobre superficies

  // Primary (azul)
  "--color-primary": "#2563eb",
  "--color-primary-content": "#ffffff",
  "--color-primary-focus": "#1d4ed8",

  // Secondary (verde esmeralda)
  "--color-secondary": "#10b981",
  "--color-secondary-content": "#1f2937",
  "--color-secondary-focus": "#34d399",

  // Accent (violeta)
  "--color-accent": "#7c3aed",
  "--color-accent-content": "#ffffff",
  "--color-accent-focus": "#6d28d9",

  // Neutral (gris)
  "--color-neutral": "#6b7280",
  "--color-neutral-content": "#ffffff",
  "--color-neutral-focus": "#4b5563",

  // Info (cian)
  "--color-info": "#0ea5e9",
  "--color-info-content": "#1f2937",
  "--color-info-focus": "#38bdf8",

  // Success (verde)
  "--color-success": "#22c55e",
  "--color-success-content": "#1f2937",
  "--color-success-focus": "#4ade80",

  // Warning (ámbar)
  "--color-warning": "#f59e0b",
  "--color-warning-content": "#1f2937",
  "--color-warning-focus": "#fcd34d",

  // Error (rojo)
  "--color-error": "#dc2626",
  "--color-error-content": "#ffffff",
  "--color-error-focus": "#b91c1c",
};

export default lightTheme;

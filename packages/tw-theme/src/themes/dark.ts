import { ThemeColors } from "../types.ts";

/**
 * Tema oscuro por defecto.
 *
 * ── Contraste (lote 22) ───────────────────────────────────
 * Mismo criterio que `light.ts`: cada par relleno/`-content` pasa AA (4.5:1)
 * en reposo y en interacción. Aquí el `-content` es siempre tinta
 * (`#1e293b`) sobre rellenos claros, así que **el `-focus` aclara** en las
 * ocho familias: el hover se aleja del color del texto y el contraste sube.
 *
 * Antes de este lote, los `-focus` de `primary` (3.98), `accent` (3.45),
 * `neutral` (3.03) y `error` (3.89) suspendían pese a que sus estados de
 * reposo aprobaban: el estado de interacción no se había medido nunca.
 *
 * Se verifica con `pnpm check:contrast`, que es puerta de CI desde el lote 22.
 */
export const darkTheme: ThemeColors = {
  // Escala de superficies (contrapartida oscura de la de light.ts).
  // El orden 100 -> 300 va de la superficie principal a la mas hundida, igual
  // que en light: no es una inversion de la escala clara. Ver AGENTS.md §4.2.
  "--color-base-100": "#1d232a", // superficie principal
  "--color-base-200": "#191e24", // superficie elevada/alterna
  "--color-base-300": "#15191e", // bordes y separadores
  "--color-base-content": "#e5e7eb", // texto sobre superficies

  // Primary (azul claro)
  "--color-primary": "#60a5fa",
  "--color-primary-content": "#1e293b",
  "--color-primary-focus": "#93c5fd",

  // Secondary (verde esmeralda claro)
  "--color-secondary": "#34d399",
  "--color-secondary-content": "#1e293b",
  "--color-secondary-focus": "#6ee7b7",

  // Accent (violeta claro)
  "--color-accent": "#a78bfa",
  "--color-accent-content": "#1e293b",
  "--color-accent-focus": "#c4b5fd",

  // Neutral (gris claro)
  "--color-neutral": "#9ca3af",
  "--color-neutral-content": "#1e293b",
  "--color-neutral-focus": "#d1d5db",

  // Info (cian claro)
  "--color-info": "#38bdf8",
  "--color-info-content": "#1e293b",
  "--color-info-focus": "#7dd3fc",

  // Success (verde claro)
  "--color-success": "#4ade80",
  "--color-success-content": "#1e293b",
  "--color-success-focus": "#86efac",

  // Warning (ámbar claro)
  "--color-warning": "#fbbf24",
  "--color-warning-content": "#1e293b",
  "--color-warning-focus": "#fcd34d",

  // Error (rojo claro)
  "--color-error": "#f87171",
  "--color-error-content": "#1e293b",
  "--color-error-focus": "#fca5a5",
};

export default darkTheme;

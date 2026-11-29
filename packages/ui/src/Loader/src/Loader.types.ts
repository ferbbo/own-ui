// Loader.types.ts
import { HTMLAttributes } from "react";

// Tamaños disponibles basados en el diseño de Figma
export type LoaderSize = "2xs" | "xs" | "sm" | "md" | "lg";

// Colores disponibles basados en el sistema de colores semánticos.
// `current` no es un rol: hereda el `color` del contexto (`currentColor`), que
// es lo que necesita un spinner dentro de un botón para contrastar con su
// relleno sin duplicar el mapa rol -> color.
export type LoaderColor =
  | "primary"
  | "secondary"
  | "accent"
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "error"
  | "current";

// Props base del Loader
export interface LoaderBaseProps {
  /** Tamaño del loader */
  size?: LoaderSize;
  /** Color del loader */
  color?: LoaderColor;
  /** Clases CSS adicionales */
  className?: string;
  /** Texto para accesibilidad */
  "aria-label"?: string;
  /** ID del elemento */
  id?: string;
}

/**
 * Elementos admitidos.
 *
 * Lista cerrada en vez de `ElementType`: un spinner es una caja con
 * `role="status"` y los únicos elementos con sentido son los neutros. Con el
 * genérico, `as="span"` **funcionaba en runtime y no compilaba**, porque
 * `forwardRef<HTMLDivElement, LoaderProps>` colapsaba el parámetro de tipo a
 * `"div"` (deuda G-05 del lote 5).
 */
export type LoaderElement = "div" | "span" | "output";

/**
 * Props del Loader: unión discriminada sobre `as` (`AGENTS.md` §5.4), el
 * mismo patrón del Button, el Card y el andamio. Con un único miembro no hay
 * discriminación todavía, pero sí la propiedad que importa: `as` queda
 * acotado y los atributos del DOM son los de un elemento real.
 */
export interface LoaderProps
  extends LoaderBaseProps,
    Omit<HTMLAttributes<HTMLElement>, keyof LoaderBaseProps> {
  /** Elemento a renderizar. Por defecto, `div`. */
  as?: LoaderElement;
}

// Alias histórico: el Loader nunca tuvo más forma que la de arriba.
export type LoaderDefaultProps = LoaderProps;

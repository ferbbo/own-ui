import { PluginOptions } from "../types.ts";

/**
 * Normaliza las opciones que llegan del `@plugin` de Tailwind.
 *
 * Las opciones de un `@plugin` son CSS, no JavaScript: llegan como texto y sin
 * validación, así que hay que sanearlas antes de construir selectores con
 * ellas. El saneamiento es agresivo a propósito —sólo minúsculas, guiones,
 * comas y espacios— porque de aquí salen nombres de tema que acaban en un
 * selector `[data-theme="…"]`.
 *
 * **Avisa cuando cambia algo.** Antes se limpiaba en silencio, y un tema
 * declarado como `name: "Onion 2"` se registraba como `onion` sin que nadie
 * se enterara: el `data-theme="Onion 2"` del HTML no casaba con nada y el
 * tema simplemente no se aplicaba, sin un solo mensaje en la compilación
 * (deuda de `AGENTS.md` §9.10). El aviso cuesta una línea y ahorra la tarde
 * entera de depurar un tema que "no hace nada".
 */

/** Opciones cuyo valor se sanea y, por tanto, puede cambiar sin pedir permiso. */
type SanitizedOption = "colorScheme" | "themes" | "name";

const warn = (option: SanitizedOption, raw: string, clean: string): void => {
  // eslint-disable-next-line no-console
  console.warn(
    `[@ownui/tw-theme] La opción \`${option}\` se ha saneado: "${raw}" → "${clean}". ` +
      "El valor acaba en un selector CSS, así que se pasa a minúsculas y se queda " +
      "sólo con letras, guiones, comas y espacios."
  );
};

/**
 * Limpia un valor y avisa si el resultado no es lo que se escribió.
 *
 * El orden importa y antes estaba al revés: se filtraba contra `[^a-z…]` y
 * **después** se pasaba a minúsculas, así que una mayúscula no se normalizaba,
 * se **borraba**. `name: "Onion"` no daba `onion`: daba `nion`. Pasando a
 * minúsculas primero, el nombre sobrevive y sólo se pierde lo que de verdad
 * no cabe en un selector (dígitos, símbolos).
 */
const sanitize = (option: SanitizedOption, value: unknown, pattern: RegExp): string => {
  const raw = value!.toString().trim();
  const clean = raw.toLowerCase().replace(pattern, "").trim();

  if (clean !== raw) warn(option, raw, clean);

  return clean;
};

/**
 * Cleans and formats the plugin configuration options.
 *
 * @param options - The raw plugin options provided by the user.
 * @returns A record of sanitized and formatted configuration options.
 */
const formatAndCleanPluginConfig = (options: PluginOptions): Record<string, string> => {
  const { root, colorScheme, themes, name, ...rest } = options;

  return {
    root: root && !Number.isNaN(root) ? root.toString().trim() : ":root",
    colorScheme:
      colorScheme && !Number.isNaN(colorScheme)
        ? sanitize("colorScheme", colorScheme, /[^a-z\s]+/g)
        : "light dark",
    themes:
      themes === false
        ? "false"
        : themes && !Number.isNaN(themes)
        ? sanitize("themes", themes, /[^a-z,-\s]+/g)
            .split(",")
            .filter((config) => config.length > 0)
            .join(",")
        : "",
    name: name && !Number.isNaN(name) ? sanitize("name", name, /[^a-z,-\s]+/g) : "",
    ...rest,
  };
};

export default formatAndCleanPluginConfig;

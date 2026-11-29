import formatAndCleanPluginConfig from "../formatAndCleanPluginConfig.ts";

/**
 * Las opciones de un `@plugin` son CSS: llegan como texto, sin validación, y
 * de ellas salen selectores. El saneamiento es necesario; lo que no puede ser
 * es que sea mudo, que es como estaba (deuda de `AGENTS.md` §9.10): un tema
 * declarado `name: "Onion 2"` se registraba como `onion`, el
 * `data-theme="Onion 2"` del HTML no casaba con nada y la compilación no
 * decía ni una palabra.
 */
describe("formatAndCleanPluginConfig", () => {
  let warn: jest.SpyInstance;

  beforeEach(() => {
    warn = jest.spyOn(console, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    warn.mockRestore();
  });

  describe("valores por defecto", () => {
    test("sin opciones devuelve el root y el esquema de color por defecto", () => {
      const config = formatAndCleanPluginConfig({});

      expect(config.root).toBe(":root");
      expect(config.colorScheme).toBe("light dark");
      expect(config.themes).toBe("");
      expect(config.name).toBe("");
    });

    test('`themes: false` se preserva como la cadena "false"', () => {
      // Es el interruptor que apaga los temas built-in: no puede caer al
      // mismo saco que un nombre vacío.
      expect(formatAndCleanPluginConfig({ themes: false }).themes).toBe("false");
    });
  });

  describe("valores limpios", () => {
    test("un nombre válido pasa tal cual y no avisa", () => {
      expect(formatAndCleanPluginConfig({ name: "onion" }).name).toBe("onion");
      expect(warn).not.toHaveBeenCalled();
    });

    test("una lista de temas se normaliza sin avisar si ya era válida", () => {
      expect(formatAndCleanPluginConfig({ themes: "light,dark" }).themes).toBe("light,dark");
      expect(warn).not.toHaveBeenCalled();
    });
  });

  describe("valores que se corrompen: ahora avisan", () => {
    test("las mayúsculas se normalizan, no se borran, y se dice", () => {
      // Antes daba "nion": el filtro `[^a-z]` corría antes del toLowerCase.
      const config = formatAndCleanPluginConfig({ name: "Onion" });

      expect(config.name).toBe("onion");
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toMatch(/`name`/);
      expect(warn.mock.calls[0][0]).toMatch(/"Onion" → "onion"/);
    });

    test("los dígitos desaparecen y se dice", () => {
      const config = formatAndCleanPluginConfig({ name: "tema2" });

      expect(config.name).toBe("tema");
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toMatch(/"tema2" → "tema"/);
    });

    test("también avisa en `themes` y en `colorScheme`", () => {
      const config = formatAndCleanPluginConfig({
        themes: "Light,Dark",
        colorScheme: "Light Dark",
      });

      expect(config.themes).toBe("light,dark");
      expect(config.colorScheme).toBe("light dark");
      expect(warn).toHaveBeenCalledTimes(2);

      const messages = warn.mock.calls.map((call) => call[0]).join(" ");
      expect(messages).toMatch(/`themes`/);
      expect(messages).toMatch(/`colorScheme`/);
    });

    test("un solo aviso por opción, no uno por carácter", () => {
      const config = formatAndCleanPluginConfig({ name: "MI TEMA 2026" });

      expect(config.name).toBe("mi tema");
      expect(warn).toHaveBeenCalledTimes(1);
    });
  });
});

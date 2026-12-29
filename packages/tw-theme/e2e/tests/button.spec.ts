import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { AA_THRESHOLD, elementContrast } from "./support/contrast";

/**
 * Contraste del texto del Button en los casos que no van sobre el relleno
 * solido de su rol: `ghost`, `link` y `soft`.
 *
 * `pnpm check:contrast` no los ve, porque solo cruza cada relleno del tema con
 * su `-content`. Aqui el texto sale de `--color-base-content` o de un
 * `color-mix`, asi que hay que resolverlo en el navegador. Antes de este spec
 * los tres estaban entre 1.0:1 y 1.3:1 sin que nada fallara.
 */

const ROLES = [
  "primary",
  "secondary",
  "accent",
  "neutral",
  "info",
  "success",
  "warning",
  "error",
] as const;

/** `--color-base-100` de cada tema: el fondo de lo que no tiene relleno. */
const THEMES = [
  { name: "light", base100: "#ffffff" },
  { name: "dark", base100: "#1d232a" },
] as const;

/**
 * `.btn` transiciona `color` y `background-color`: medir a mitad de la
 * transicion da ratios entre colores intermedios que no significan nada.
 */
const preparePage = async (page: Page, theme: string) => {
  await page.goto("/button/");
  await page.addStyleTag({ content: ".btn { transition: none !important; }" });
  await page.evaluate((name) => document.documentElement.setAttribute("data-theme", name), theme);
};

for (const { name, base100 } of THEMES) {
  test.describe(`Button: contraste AA en tema ${name}`, () => {
    test.beforeEach(async ({ page }) => {
      await preparePage(page, name);
    });

    for (const id of ["ghost", "link", "ghost-active"]) {
      test(`${id} se lee sobre la superficie del tema`, async ({ page }) => {
        expect(await elementContrast(page, `#${id}`, base100)).toBeGreaterThanOrEqual(AA_THRESHOLD);
      });
    }

    for (const role of ROLES) {
      test(`soft ${role} se lee en reposo, pulsado y activo`, async ({ page }) => {
        const selector = `#soft-${role}`;
        expect(await elementContrast(page, selector, base100)).toBeGreaterThanOrEqual(AA_THRESHOLD);

        await page.locator(selector).hover();
        await page.mouse.down();
        expect(await elementContrast(page, selector, base100)).toBeGreaterThanOrEqual(AA_THRESHOLD);
        await page.mouse.up();

        expect(await elementContrast(page, `#soft-active-${role}`, base100)).toBeGreaterThanOrEqual(
          AA_THRESHOLD
        );
      });
    }

    test("disabled sigue ganando a ghost y a soft", async ({ page }) => {
      const paint = (id: string) =>
        page.locator(`#${id}`).evaluate((el) => {
          const { color, backgroundColor } = getComputedStyle(el);
          return { color, backgroundColor };
        });

      const plain = await paint("plain-disabled");
      expect(await paint("ghost-disabled")).toEqual(plain);
      expect(await paint("soft-disabled")).toEqual(plain);
      expect(await paint("soft-active-disabled")).toEqual(plain);
    });
  });
}

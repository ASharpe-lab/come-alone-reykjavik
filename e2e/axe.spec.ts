import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PAGES } from "./pages";

for (const { name, path } of PAGES) {
  test(`${name} has no axe accessibility violations`, async ({ page }) => {
    await page.goto(path);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    // Readable list in the CI log: rule, impact and how many elements fail.
    const summary = results.violations.map(
      (violation) => `${violation.id} (${violation.impact}): ${violation.nodes.length} element(s) — ${violation.help}`,
    );
    expect(summary).toEqual([]);
  });
}

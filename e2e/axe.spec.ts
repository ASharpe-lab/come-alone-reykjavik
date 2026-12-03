import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PAGES } from "./pages";

// Scan the page without animations. The event cards fade in while you scroll, and axe
// would measure the colour contrast of cards that are still half faded out of view.
// The site turns these animations off for people who ask for reduced motion.
test.use({ reducedMotion: "reduce" });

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

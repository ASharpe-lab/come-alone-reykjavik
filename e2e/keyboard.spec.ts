import { expect, test, type Page } from "@playwright/test";
import { PAGES } from "./pages";

const INTERACTIVE =
  'a[href], button:not([disabled]), input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';

type FocusInfo = {
  id: string;
  label: string;
  outlineVisible: boolean;
};

// Some buttons (like the login button) appear a moment after the page loads.
// Wait until the number of links and buttons stops changing before counting them.
async function waitForStablePage(page: Page): Promise<void> {
  await page.waitForLoadState("networkidle");
  let previous = -1;
  for (let check = 0; check < 20; check++) {
    const count = await page.locator(INTERACTIVE).count();
    if (count === previous) return;
    previous = count;
    await page.waitForTimeout(250);
  }
}

// Gives every visible interactive element a number, so two links with the same text are still told apart.
async function numberInteractiveElements(page: Page): Promise<number> {
  await waitForStablePage(page);
  return page.evaluate((selector) => {
    const visible = [...document.querySelectorAll<HTMLElement>(selector)].filter(
      (element) => element.offsetParent !== null || getComputedStyle(element).position === "fixed",
    );
    visible.forEach((element, index) => element.setAttribute("data-keyboard-test", String(index)));
    return visible.length;
  }, INTERACTIVE);
}

// Describes the element that has keyboard focus right now.
async function focusedElement(page: Page): Promise<FocusInfo | null> {
  return page.evaluate(() => {
    const element = document.activeElement;
    if (!element || element === document.body) return null;
    const style = getComputedStyle(element);
    const text = element.getAttribute("aria-label") ?? element.textContent?.trim().replace(/\s+/g, " ") ?? "";
    return {
      id: element.getAttribute("data-keyboard-test") ?? "not-numbered",
      label: `${element.tagName.toLowerCase()} "${text}"`,
      outlineVisible: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0,
    };
  });
}

for (const { name, path } of PAGES) {
  test(`${name}: every link and button is reachable with Tab and shows a visible focus`, async ({ page }) => {
    await page.goto(path);
    const expectedCount = await numberInteractiveElements(page);
    expect(expectedCount).toBeGreaterThan(0);

    const reached: FocusInfo[] = [];
    // Press Tab like a keyboard user and record every element that gets focus, until focus comes back round.
    for (let press = 0; press < expectedCount + 3; press++) {
      await page.keyboard.press("Tab");
      const focused = await focusedElement(page);
      if (!focused) continue;
      if (reached.some((item) => item.id === focused.id)) break;
      reached.push(focused);
    }

    expect(reached, "Every interactive element should get focus with Tab").toHaveLength(expectedCount);

    const withoutVisibleFocus = reached.filter((item) => !item.outlineVisible).map((item) => item.label);
    expect(withoutVisibleFocus, "Elements without a visible focus outline").toEqual([]);
  });

  test(`${name}: links work with the Enter key`, async ({ page }) => {
    await page.goto(path);
    const eventsLink = page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Events" });
    await eventsLink.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#events$/);
  });
}

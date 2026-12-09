import { test, expect } from "@playwright/test";
import { situationSolutions } from "../../src/data/situationSolutions";

const approvedCases = [
  [2, "nutrient-adequacy", "Mit Sicherheit ausgewogen füttern"],
  [4, "diet-change", "Entspannt zur neuen Fütterung"],
  [5, "overweight", "Schritt für Schritt zum Wohlfühlgewicht"],
  [1, "nutrition-overwhelm", "Klarheit im Futterdschungel"],
];

for (const [name, width, height] of [
  ["desktop", 1440, 1000],
  ["tablet", 768, 1024],
  ["mobile", 375, 812],
]) {
  test(`approved solutions follow selection at ${name} size`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height });
    if (width < 1440) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    // Existing initial selection is situation 2; it now has approved content.
    await expect(
      page.getByRole("button", { name: "Situation 2", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("region", { name: approvedCases[0][2] }),
    ).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    for (const [number, id, title] of approvedCases) {
      const dot = page.getByRole("button", {
        name: `Situation ${number}`,
        exact: true,
      });
      await dot.focus();
      await dot.press("Enter");
      await expect(dot).toBeFocused();
      const panel = page.getByRole("region", { name: title });
      await expect(panel).toBeVisible();
      await expect(page.locator(".situation-solution")).toHaveCount(1);
      await expect(panel.locator(".solution-introduction")).toHaveText(
        situationSolutions[id].introduction,
      );
      await expect(panel.locator("li")).toHaveText(
        situationSolutions[id].points,
      );
      await expect(page.locator(".situation-card.selected")).toHaveAttribute(
        "aria-details",
        `solution-${id}`,
      );
      // Measure together: focus may trigger smooth scrolling between measurements.
      const [dots, solution, outcomes] = await page.evaluate(
        (panelId) =>
          [".carousel-dots", `#${panelId}`, "#values"].map((selector) => {
            const rect = document
              .querySelector(selector)
              .getBoundingClientRect();
            return {
              top: rect.top + window.scrollY,
              bottom: rect.bottom + window.scrollY,
            };
          }),
        `solution-${id}`,
      );
      expect(solution.top).toBeGreaterThan(dots.bottom);
      expect(outcomes.top).toBeGreaterThan(solution.bottom);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      for (const icon of await panel.locator(".solution-icon").all()) {
        const box = await icon.boundingBox();
        expect(box.width).toBe(box.height);
      }
      if (id === "nutrient-adequacy" || id === "nutrition-overwhelm") {
        const fit = await panel.evaluate((section) => {
          const bounds = section.getBoundingClientRect();
          return Array.from(
            section.querySelectorAll(
              ".solution-title, .solution-introduction, .solution-points h4",
            ),
            (el) => {
              const rect = el.getBoundingClientRect();
              const range = document.createRange();
              range.selectNodeContents(el);
              const text = range.getBoundingClientRect();
              // Check text bounds, not decorative underline pseudo-element overflow.
              return {
                label: el.textContent,
                fits:
                  text.left >= bounds.left - 1 &&
                  text.right <= bounds.right + 1 &&
                  text.top >= bounds.top - 1 &&
                  text.bottom <= bounds.bottom + 1 &&
                  text.left >= rect.left - 1 &&
                  text.right <= rect.right + 1,
              };
            },
          );
        });
        expect(fit.filter(({ fits }) => !fits)).toEqual([]);
      }
      await page.locator("#situations").screenshot({
        path: testInfo.outputPath(`${id}-${name}.png`),
        animations: "disabled",
        style: ".portfolio-header { visibility: hidden; }",
      });
      await testInfo.attach(`${name} ${id} solution`, {
        path: testInfo.outputPath(`${id}-${name}.png`),
        contentType: "image/png",
      });
    }
    const dot = page.getByRole("button", { name: "Situation 5", exact: true });
    await dot.click();
    await dot.press("ArrowLeft");
    await expect(
      page.getByRole("region", { name: approvedCases[1][2] }),
    ).toBeVisible();
    await expect(dot).toBeFocused();
    await dot.press("ArrowRight");
    await expect(
      page.getByRole("region", { name: approvedCases[2][2] }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Situation 2", exact: true })
      .click();
    await expect(
      page.getByRole("region", { name: approvedCases[0][2] }),
    ).toBeVisible();
    // Wrap backwards from the first approved card to the final, unmapped situation.
    await page
      .getByRole("button", { name: "Situation 1", exact: true })
      .click();
    await dot.press("ArrowLeft");
    await expect(
      page.getByRole("button", { name: "Situation 7", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".situation-solution")).toHaveCount(0);
    await dot.press("ArrowRight");
    await expect(
      page.getByRole("region", { name: approvedCases[3][2] }),
    ).toBeVisible();
    for (const index of [3, 6, 7]) {
      await page
        .getByRole("button", { name: `Situation ${index}`, exact: true })
        .click();
      await expect(page.locator(".situation-solution")).toHaveCount(0);
    }
  });
}

import { test, expect } from "@playwright/test";

for (const [name, width, height] of [
  ["desktop", 1440, 1000],
  ["tablet", 768, 1024],
  ["mobile", 375, 812],
]) {
  test(`the diet-change solution follows selection at ${name} size`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height });
    if (width < 1440) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    const panel = page.getByRole("region", {
      name: "Entspannt zur neuen Fütterung",
    });
    await expect(panel).toHaveCount(0);
    const dot = page.getByRole("button", { name: "Situation 4", exact: true });
    await dot.focus();
    await dot.press("Enter");
    await expect(dot).toBeFocused();
    await expect(panel).toBeVisible();
    await expect(panel.locator("li")).toHaveText([
      "Ein klarer Umstellungsplan",
      "Bedarfsgerecht und ausgewogen",
      "Alltagstauglich und mit Freude",
    ]);
    await expect(page.locator(".situation-card.selected")).toHaveAttribute(
      "aria-details",
      "solution-diet-change",
    );
    const dots = await page.locator(".carousel-dots").boundingBox();
    const solution = await panel.boundingBox();
    const outcomes = await page.locator("#values").boundingBox();
    expect(solution.y).toBeGreaterThan(dots.y + dots.height);
    expect(outcomes.y).toBeGreaterThan(solution.y + solution.height);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    for (const icon of await panel.locator(".solution-icon").all()) {
      const box = await icon.boundingBox();
      expect(box.width).toBe(box.height);
    }
    await page.evaluate(() => document.fonts.ready);
    await page
      .locator("#situations")
      .screenshot({
        path: testInfo.outputPath(`solution-${name}.png`),
        animations: "disabled",
        style: ".portfolio-header { visibility: hidden; }",
      });
    await testInfo.attach(`${name} solution`, {
      path: testInfo.outputPath(`solution-${name}.png`),
      contentType: "image/png",
    });
    await dot.press("ArrowRight");
    await expect(panel).toHaveCount(0);
    await expect(dot).toBeFocused();
    await dot.press("ArrowLeft");
    await expect(panel).toBeVisible();
    for (const index of [1, 2, 3, 5, 6, 7]) {
      await page
        .getByRole("button", { name: `Situation ${index}`, exact: true })
        .click();
      await expect(panel).toHaveCount(0);
    }
  });
}

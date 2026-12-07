import { test, expect } from "@playwright/test";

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
    // Measure together in document coordinates: focus can trigger smooth scrolling.
    const [dots, solution, outcomes] = await page.evaluate(() =>
      [".carousel-dots", "#solution-diet-change", "#values"].map((selector) => {
        const rect = document.querySelector(selector).getBoundingClientRect();
        return {
          top: rect.top + window.scrollY,
          bottom: rect.bottom + window.scrollY,
        };
      }),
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
    await page.evaluate(() => document.fonts.ready);
    await page.locator("#situations").screenshot({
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
    const overweightPanel = page.getByRole("region", {
      name: "Schritt für Schritt zum Wohlfühlgewicht",
    });
    await expect(overweightPanel).toBeVisible();
    await expect(page.locator(".situation-solution")).toHaveCount(1);
    await expect(overweightPanel.locator(".solution-introduction")).toHaveText(
      "Gemeinsam analysieren wir die aktuelle Fütterung, den Energiebedarf und die Körperkondition deines Hundes. Daraus entwickeln wir einen individuellen Fütterungsplan.",
    );
    await expect(overweightPanel.locator("li")).toHaveText([
      "Ein individueller Fütterungsplan",
      "Bedarfsgerechte Energie- und Nährstoffversorgung",
      "Fortschritte anhand der Körperkondition beurteilen",
    ]);
    await expect(page.locator(".situation-card.selected")).toHaveAttribute(
      "aria-details",
      "solution-overweight",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.locator("#situations").screenshot({
      path: testInfo.outputPath(`overweight-${name}.png`),
      animations: "disabled",
      style: ".portfolio-header { visibility: hidden; }",
    });
    await testInfo.attach(`${name} overweight solution`, {
      path: testInfo.outputPath(`overweight-${name}.png`),
      contentType: "image/png",
    });
    await expect(dot).toBeFocused();
    await dot.press("ArrowLeft");
    await expect(panel).toBeVisible();
    await expect(overweightPanel).toHaveCount(0);
    await expect(panel.locator(".solution-introduction")).toHaveText(
      "Wir begleiten dich bei der Umstellung – gut geplant, stressfrei und passend für deinen Hund.",
    );
    await page
      .getByRole("button", { name: "Situation 5", exact: true })
      .click();
    await expect(overweightPanel).toBeVisible();
    for (const index of [1, 2, 3, 6, 7]) {
      await page
        .getByRole("button", { name: `Situation ${index}`, exact: true })
        .click();
      await expect(page.locator(".situation-solution")).toHaveCount(0);
    }
  });
}

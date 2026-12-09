import { afterEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Situations, { SituationsCarousel } from "./Situations";

const items = (count) =>
  Array.from({ length: count }, (_, index) => ({
    icon: () => <svg aria-hidden="true" />,
    title: `Situation ${index + 1}`,
    text: `Description ${index + 1}`,
  }));
afterEach(cleanup);

test("approved solutions switch with selection and unmapped cards hide the panel", () => {
  const { container } = render(<SituationsCarousel />);
  const adequacyPanel = screen.getByRole("region", {
    name: "Mit Sicherheit ausgewogen füttern",
  });
  expect(container.querySelector(".selected h3").textContent).toBe(
    "Du möchtest sicher sein,",
  );
  expect(
    adequacyPanel.querySelector(".solution-introduction").textContent,
  ).toBe(
    "Gemeinsam prüfen wir, ob die aktuelle Fütterung den individuellen Energie- und Nährstoffbedarf deines Hundes deckt. Du erfährst, wo Anpassungen sinnvoll sind und warum.",
  );
  expect(
    Array.from(
      adequacyPanel.querySelectorAll("li"),
      (point) => point.textContent,
    ),
  ).toEqual([
    "Analyse der aktuellen Futterration",
    "Abgleich von Nährstoffbedarf und Versorgung",
    "Verständliche Empfehlungen für den Alltag",
  ]);
  expect(
    screen.queryByRole("region", { name: "Entspannt zur neuen Fütterung" }),
  ).toBeNull();
  fireEvent.click(
    screen.getByRole("button", { name: "Situation 4", exact: true }),
  );
  const panel = screen.getByRole("region", {
    name: "Entspannt zur neuen Fütterung",
  });
  expect(container.querySelector(".carousel-dots").nextElementSibling).toBe(
    panel,
  );
  expect(panel.querySelectorAll("li")).toHaveLength(3);
  expect(
    container.querySelector(".selected").getAttribute("aria-details"),
  ).toBe(panel.id);
  expect(screen.getByRole("status").textContent).toContain(
    "Meine Lösung für dich: Entspannt zur neuen Fütterung",
  );
  fireEvent.click(screen.getByRole("button", { name: "Nächste Situation" }));
  expect(
    screen.queryByRole("region", { name: "Entspannt zur neuen Fütterung" }),
  ).toBeNull();
  const overweightPanel = screen.getByRole("region", {
    name: "Schritt für Schritt zum Wohlfühlgewicht",
  });
  expect(
    overweightPanel.querySelector(".solution-introduction").textContent,
  ).toBe(
    "Gemeinsam analysieren wir die aktuelle Fütterung, den Energiebedarf und die Körperkondition deines Hundes. Daraus entwickeln wir einen individuellen Fütterungsplan.",
  );
  expect(
    Array.from(
      overweightPanel.querySelectorAll("li"),
      (point) => point.textContent,
    ),
  ).toEqual([
    "Ein individueller Fütterungsplan",
    "Bedarfsgerechte Energie- und Nährstoffversorgung",
    "Fortschritte anhand der Körperkondition beurteilen",
  ]);
  expect(
    container.querySelector(".selected").getAttribute("aria-details"),
  ).toBe("solution-overweight");
  expect(container.querySelectorAll(".situation-solution")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Vorherige Situation" }));
  expect(
    screen
      .getByRole("region", { name: "Entspannt zur neuen Fütterung" })
      .querySelector(".solution-introduction").textContent,
  ).toBe(
    "Wir begleiten dich bei der Umstellung – gut geplant, stressfrei und passend für deinen Hund.",
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Situation 6", exact: true }),
  );
  expect(container.querySelector(".situation-solution")).toBeNull();
  // Repeat transitions between all approved records; state remains owned by the carousel.
  for (const [number, id, title] of [
    [2, "nutrient-adequacy", "Mit Sicherheit ausgewogen füttern"],
    [4, "diet-change", "Entspannt zur neuen Fütterung"],
    [5, "overweight", "Schritt für Schritt zum Wohlfühlgewicht"],
    [1, "nutrition-overwhelm", "Klarheit im Futterdschungel"],
    [2, "nutrient-adequacy", "Mit Sicherheit ausgewogen füttern"],
  ]) {
    fireEvent.click(
      screen.getByRole("button", { name: `Situation ${number}`, exact: true }),
    );
    const activePanel = screen.getByRole("region", { name: title });
    expect(container.querySelectorAll(".situation-solution")).toHaveLength(1);
    expect(activePanel.id).toBe(`solution-${id}`);
    if (id === "nutrition-overwhelm") {
      expect(
        activePanel.querySelector(".solution-introduction").textContent,
      ).toBe(
        "Gemeinsam bringen wir Ordnung in die Vielfalt der Ernährungsempfehlungen. Auf wissenschaftlicher Grundlage zeige ich dir, worauf es bei der Ernährung deines Hundes wirklich ankommt.",
      );
      expect(
        Array.from(
          activePanel.querySelectorAll("li"),
          (point) => point.textContent,
        ),
      ).toEqual([
        "Orientierung statt widersprüchlicher Empfehlungen",
        "Wissenschaftlich fundierte Einordnung",
        "Klare Entscheidungen für deinen Fütterungsalltag",
      ]);
    }
    expect(
      container.querySelector(".selected").getAttribute("aria-details"),
    ).toBe(activePanel.id);
  }
  for (const number of [3, 6, 7]) {
    fireEvent.click(
      screen.getByRole("button", { name: `Situation ${number}`, exact: true }),
    );
    expect(container.querySelector(".situation-solution")).toBeNull();
  }
});

test("solutions use stable IDs with reordered short datasets and require approval", () => {
  const data = items(2).map((item, index) => ({
    ...item,
    id: index === 0 ? "diet-change" : "unmapped",
  }));
  const { rerender } = render(<SituationsCarousel items={data} />);
  expect(screen.queryByRole("region")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Nächste Situation" }));
  expect(
    screen.getByRole("region", { name: "Entspannt zur neuen Fütterung" }),
  ).toBeTruthy();
  rerender(<SituationsCarousel items={[data[0]]} />);
  expect(
    screen.getByRole("region", { name: "Entspannt zur neuen Fütterung" }),
  ).toBeTruthy();
  rerender(
    <SituationsCarousel
      items={[data[0]]}
      solutions={{ "diet-change": { approved: false } }}
    />,
  );
  expect(screen.queryByRole("region")).toBeNull();
  rerender(<SituationsCarousel items={[data[0]]} solutions={{}} />);
  expect(screen.queryByRole("region")).toBeNull();
});

test("an empty dataset renders no carousel or controls", () => {
  const { container } = render(<SituationsCarousel items={[]} />);
  expect(container.innerHTML).toBe("");
});
test("each selection renders only its immediate neighbours with the active card centered", () => {
  const { container } = render(<SituationsCarousel items={items(7)} />);
  for (let selected = 0; selected < 7; selected += 1) {
    fireEvent.click(
      screen.getByRole("button", {
        name: `Situation ${selected + 1}`,
        exact: true,
      }),
    );
    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(3);
    expect(cards.map((card) => card.querySelector("h3").textContent)).toEqual(
      [-1, 0, 1].map(
        (offset) => `Situation ${((selected + offset + 7) % 7) + 1}`,
      ),
    );
    expect(cards[1].getAttribute("aria-current")).toBe("true");
    expect(container.querySelectorAll(".situation-card.selected")).toHaveLength(
      1,
    );
  }
});
test("one situation is a static card without redundant controls", () => {
  const { container } = render(<SituationsCarousel items={items(1)} />);
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(screen.queryAllByRole("button")).toHaveLength(0);
  expect(container.querySelector(".selected h3").textContent).toBe(
    "Situation 1",
  );
  expect(screen.getByRole("status").textContent).toContain("Situation 1 von 1");
});
test("two situations render once each and cycle without duplicate keys", () => {
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    const { container } = render(<SituationsCarousel items={items(2)} />);
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(container.querySelector(".selected h3").textContent).toBe(
      "Situation 2",
    );
    fireEvent.click(screen.getByRole("button", { name: "Nächste Situation" }));
    expect(container.querySelector(".selected h3").textContent).toBe(
      "Situation 1",
    );
    fireEvent.keyDown(
      screen.getByRole("button", { name: "Nächste Situation" }),
      { key: "ArrowLeft" },
    );
    expect(container.querySelector(".selected h3").textContent).toBe(
      "Situation 2",
    );
    expect(errors).not.toHaveBeenCalled();
  } finally {
    errors.mockRestore();
  }
});
test("removing the selected card falls back to the first remaining card", () => {
  const { container, rerender } = render(
    <SituationsCarousel items={items(6)} />,
  );
  fireEvent.click(
    screen.getByRole("button", { name: "Situation 6", exact: true }),
  );
  rerender(<SituationsCarousel items={items(2)} />);
  expect(container.querySelector(".selected h3").textContent).toBe(
    "Situation 1",
  );
  fireEvent.click(screen.getByRole("button", { name: "Nächste Situation" }));
  expect(container.querySelector(".selected h3").textContent).toBe(
    "Situation 2",
  );
  rerender(<SituationsCarousel items={[]} />);
  expect(container.innerHTML).toBe("");
  rerender(<SituationsCarousel items={items(1)} />);
  expect(container.querySelector(".selected h3").textContent).toBe(
    "Situation 1",
  );
});

test("an empty situations wrapper omits the heading and container", () => {
  const { container } = render(<Situations items={[]} />);
  expect(container.innerHTML).toBe("");
});

test("selection and solution follow stable IDs through reorder, removal and repopulation", () => {
  const [first, second, third] = items(3).map((item, index) => ({
    ...item,
    id: index === 1 ? "diet-change" : `other-${index}`,
  }));
  const { container, rerender } = render(
    <SituationsCarousel items={[first, second, third]} />,
  );
  const selected = () => container.querySelector(".selected h3").textContent;
  expect(selected()).toBe(second.title);
  rerender(<SituationsCarousel items={[second, third, first]} />);
  expect(selected()).toBe(second.title);
  expect(
    screen.getByRole("region", { name: "Entspannt zur neuen Fütterung" }),
  ).toBeTruthy();
  rerender(<SituationsCarousel items={[third, first]} />);
  expect(selected()).toBe(third.title);
  expect(screen.queryByRole("region")).toBeNull();
  // A previously removed ID returning must not steal the current selection.
  rerender(<SituationsCarousel items={[second, first, third]} />);
  expect(selected()).toBe(third.title);
  rerender(<SituationsCarousel items={[]} />);
  expect(container.innerHTML).toBe("");
  rerender(<SituationsCarousel items={[second, third]} />);
  expect(selected()).toBe(second.title);
  expect(
    screen.getByRole("region", { name: "Entspannt zur neuen Fütterung" }),
  ).toBeTruthy();
  rerender(<SituationsCarousel items={[second]} />);
  expect(selected()).toBe(second.title);
  expect(screen.queryAllByRole("button")).toHaveLength(0);
});

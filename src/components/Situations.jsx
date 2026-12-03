import { useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiShoppingBag,
  FiWind,
  FiShield,
  FiHeart,
  FiRefreshCw,
} from "react-icons/fi";
import { GiDogBowl } from "react-icons/gi";
import { FaDog } from "react-icons/fa";
import { Heading } from "./LandingUI";
import SituationSolution from "./SituationSolution";
import { situationSolutions } from "../data/situationSolutions";
const situations = [
  {
    id: "nutrition-overwhelm",
    icon: FiWind,
    title: "Du fühlst dich überfordert",
    text: "von den vielen Ernährungstipps.",
  },
  {
    id: "nutrient-adequacy",
    icon: FiShield,
    title: "Du möchtest sicher sein,",
    text: "dass dein Hund alles bekommt, was er braucht.",
  },
  {
    id: "support-health",
    icon: FiHeart,
    title: "Du willst die Gesundheit deines Hundes",
    text: "aktiv unterstützen.",
  },
  {
    id: "diet-change",
    icon: FiRefreshCw,
    title: "Du planst eine Futterumstellung",
    text: "(z. B. auf selbstgekocht).",
  },
  {
    id: "overweight",
    icon: FiShoppingBag,
    title: "Dein Hund hat Übergewicht",
    text: "und du suchst einen gesunden Weg zum Wohlfühlgewicht.",
  },
  {
    id: "selective-feeding",
    icon: GiDogBowl,
    title: "Dein Hund frisst schlecht oder ist sehr wählerisch",
    text: "und du suchst passende Lösungen.",
  },
  {
    id: "new-dog",
    icon: FaDog,
    title: "Ein neuer Hund zieht ein",
    text: "– und du möchtest von Anfang an die Ernährung richtig gestalten.",
  },
];
const situationKey = (item) => item.id ?? item.title;
export function SituationsCarousel({
  items = situations,
  solutions = situationSolutions,
}) {
  const [selectedId, setSelectedId] = useState(() => {
    const initial = items[1] ?? items[0];
    return initial ? situationKey(initial) : null;
  });
  const active = Math.max(
    0,
    items.findIndex((item) => situationKey(item) === selectedId),
  );
  const activeId = items[active] ? situationKey(items[active]) : null;
  // Reconcile removed selection during render so it cannot return on a later reorder.
  // No effect or second selection state is needed; an empty dataset clears selection.
  if (selectedId !== activeId) setSelectedId(activeId);
  if (items.length === 0) return null;

  const candidate = solutions[items[active].id];
  const solution = candidate?.approved === true ? candidate : null;
  const solutionId = solution ? `solution-${items[active].id}` : undefined;
  const canMove = items.length > 1;
  const move = (direction) =>
    setSelectedId(
      situationKey(items[(active + direction + items.length) % items.length]),
    );
  const visibleIndices =
    items.length < 3
      ? items.map((_, index) => index)
      : [-1, 0, 1].map(
          (offset) => (active + offset + items.length) % items.length,
        );
  return (
    <div
      className="situation-carousel"
      role="group"
      aria-roledescription="Karussell"
      aria-label="Typische Situationen"
      onKeyDown={(event) => {
        if (!canMove) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="situations">
        {canMove && (
          <button
            type="button"
            className="carousel-arrow previous"
            aria-label="Vorherige Situation"
            onClick={() => move(-1)}
          >
            <FiChevronLeft aria-hidden="true" />
          </button>
        )}
        <div
          className={
            items.length < 3
              ? `situation-grid situation-grid--${items.length}`
              : "situation-grid"
          }
        >
          {visibleIndices.map((index, slot) => {
            const { icon: Symbol, title, text } = items[index];
            return (
              <article
                className={`situation-card ${active === index ? "selected" : ""}`}
                key={situationKey(items[index])}
                data-slot={slot}
                aria-current={active === index ? "true" : undefined}
                aria-details={active === index ? solutionId : undefined}
              >
                <Symbol className="card-icon" aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            );
          })}
        </div>
        {canMove && (
          <button
            type="button"
            className="carousel-arrow next"
            aria-label="Nächste Situation"
            onClick={() => move(1)}
          >
            <FiChevronRight aria-hidden="true" />
          </button>
        )}
      </div>
      {canMove && (
        <div className="carousel-dots" aria-label="Situation auswählen">
          {items.map((item, index) => (
            <button
              type="button"
              key={situationKey(item)}
              aria-label={`Situation ${index + 1}`}
              title={item.title}
              aria-pressed={active === index}
              onClick={() => setSelectedId(situationKey(item))}
            />
          ))}
        </div>
      )}
      {solution && <SituationSolution solution={solution} id={solutionId} />}
      <p
        className="carousel-announcement"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        Situation {active + 1} von {items.length}: {items[active].title}
        {solution && `. Meine Lösung für dich: ${solution.title}`}
      </p>
    </div>
  );
}

export default function Situations({ items = situations }) {
  if (items.length === 0) return null;
  return (
    <div className="container">
      <div className="section-intro-row">
        <Heading>
          <span className="underline">Kennst du das?</span>
        </Heading>
        <p>
          Situationen, in denen viele engagierte Hundehalter:innen Unterstützung
          suchen:
        </p>
      </div>
      <SituationsCarousel items={items} />
    </div>
  );
}

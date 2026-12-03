import { FiCalendar } from "react-icons/fi";
import { GiDogBowl } from "react-icons/gi";
import { FaPaw } from "react-icons/fa";

const pointIcons = [FiCalendar, GiDogBowl, FaPaw];

export default function SituationSolution({ solution, id }) {
  return (
    <section
      className="situation-solution"
      aria-labelledby={`${id}-title`}
      id={id}
    >
      <svg
        className="solution-wave"
        viewBox="0 0 1000 40"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M0 30 Q65 0 130 18 T270 18 T410 18 T550 18 T690 18 T830 18 T1000 30 V40 H0Z" />
      </svg>
      <div className="solution-label-row">
        <span className="solution-spark" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <p className="solution-label">Meine Lösung für dich</p>
        <span className="solution-spark" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </div>
      <h3 id={`${id}-title`} className="solution-title">
        <span className="underline">{solution.title}</span>
      </h3>
      <p className="solution-introduction">{solution.introduction}</p>
      <ul className="solution-points">
        {solution.points.map((point, index) => {
          const Symbol = pointIcons[index];
          return (
            <li key={point}>
              <span className="solution-icon">
                <Symbol aria-hidden="true" />
              </span>
              <h4>{point}</h4>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

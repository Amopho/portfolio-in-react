# PFE-23 change record

Branch: `PFE-23_solutions_modelling`.

Record each reviewed increment here with its behavior, exact approved content,
affected files, verification and commit status. Earlier verification reports are
historical snapshots; use the report linked from the relevant entry.

## Fourth solution — approved for commit, 2026-12-09

Initial state: clean `PFE-23_solutions_modelling` at `2bd7e3e`, matching its local
remote-tracking ref. User approved this increment for commit; this entry accompanies
that commit. Verification artifacts retain the pre-commit review snapshot.
No push is included.

- Added approved `nutrition-overwhelm` mapping: **Klarheit im Futterdschungel**.
- Introduction: Gemeinsam bringen wir Ordnung in die Vielfalt der
  Ernährungsempfehlungen. Auf wissenschaftlicher Grundlage zeige ich dir, worauf
  es bei der Ernährung deines Hundes wirklich ankommt.
- Points: Orientierung statt widersprüchlicher Empfehlungen; Wissenschaftlich
  fundierte Einordnung; Klare Entscheidungen für deinen Fütterungsalltag.
- Only application change: `src/data/situationSolutions.js`. The previous three
  entries are byte-for-byte unchanged; no rendering, icons, CSS, state or
  dependency edits. Existing data-driven architecture required no changes.
- Extended existing unit/browser case tables to cover four solutions and three
  unmapped situations, new text fit, and first/last wrapping.
- Passed 42 unit tests, 16 browser tests, production build and diff checks.
  Reviewed desktop/tablet/mobile captures; no new overflow or clipping observed.
- Read Confluence case study page 186220545, version 1. Its architecture applies;
  its older progress count was superseded by actual source inspection.
- Coverage: four of seven situations have approved solutions.

Evidence: [focused diff](nutrition-overwhelm-solution.diff) and
[verification report](nutrition-overwhelm-verification.json).
Suggested commit: `PFE-23: Add approved nutrition overwhelm solution mapping`.

## Third solution — approved for commit, 2026-12-09

Initial state: clean `PFE-23_solutions_modelling` at `7d01732`, three commits
ahead of its remote-tracking ref. User approved this increment for commit;
this entry accompanies that commit. Verification artifacts retain the pre-commit
review snapshot. No push is included.

- Added approved `nutrient-adequacy` content: **Mit Sicherheit ausgewogen füttern**.
- Introduction: Gemeinsam prüfen wir, ob die aktuelle Fütterung den individuellen
  Energie- und Nährstoffbedarf deines Hundes deckt. Du erfährst, wo Anpassungen
  sinnvoll sind und warum.
- Points: Analyse der aktuellen Futterration; Abgleich von Nährstoffbedarf und
  Versorgung; Verständliche Empfehlungen für den Alltag.
- Only runtime edit: `src/data/situationSolutions.js`. Both prior entries are
  byte-for-byte unchanged. No presentation, CSS, state or dependency changes.
- Extended the existing unit switching test and parameterized the browser test
  across the three approved mappings, with checks for hiding, focus and text fit.
- Initial selection is still situation 2; its solution now appears on page load.
- Verified 42 unit tests, production build and final 16 browser tests. Reviewed
  desktop/tablet/mobile captures; no new content overflow or clipping observed.
- New fit assertion initially counted decorative underline overflow; corrected to
  check text bounds. No application workaround. No architectural blocker.
- Coverage: three approved solutions out of seven; four remain without content.

Evidence: [focused diff](nutrient-adequacy-solution.diff) and
[verification report](nutrient-adequacy-verification.json).
Suggested commit: `PFE-23: Add approved nutrient adequacy solution mapping`.

## Second solution — approved for commit, 2026-12-07

User review: confirmed working and approved for commit. This entry accompanies
the second-solution commit based on `48a0d94`; verification artifacts preserve the
pre-commit review snapshot. The only application-code change is one data entry. Presentation
components, CSS, selection/state logic and dependencies are unchanged.

### Approved content added

In `src/data/situationSolutions.js`, add key `overweight`:

- Approval: `true`.
- Title: **Schritt für Schritt zum Wohlfühlgewicht**.
- Introduction: Gemeinsam analysieren wir die aktuelle Fütterung, den Energiebedarf
  und die Körperkondition deines Hundes. Daraus entwickeln wir einen individuellen
  Fütterungsplan.
- Point 1: Ein individueller Fütterungsplan.
- Point 2: Bedarfsgerechte Energie- und Nährstoffversorgung.
- Point 3: Fortschritte anhand der Körperkondition beurteilen.

The original `diet-change` entry is byte-for-byte unchanged. No situation IDs,
titles, ordering or initial selection were changed.

### Resulting behavior and test changes

- Selecting situation 5 (`overweight`) displays its title, introduction and points.
- Returning to situation 4 (`diet-change`) restores its original solution.
- Exactly one matching approved solution is displayed at a time.
- The five unmapped situations display no solution panel. The existing approval
  rule remains in effect for unapproved entries.
- Existing arrows, dots, keyboard selection, wrapping, three-card window and
  empty/one/two-card behavior remain intact.
- `src/components/SituationsCarousel.test.jsx`: extend the switching test to check
  the new content, details relationship, return to the original solution and hiding.
- `tests/e2e/situation-solution.spec.js`: check both mappings at desktop, tablet and
  mobile widths, focus retention, no page overflow and hiding for unmapped cards;
  capture the overweight panel at each width.
- Browser placement assertions now measure all positions together in document
  coordinates. An initial run exposed a timing failure during smooth scrolling;
  this test-only correction avoids comparing viewport positions from different
  scroll instants. No application workaround was added.

### Verification

- `npm test`: **42 passed**, four test files.
- `npm run build`: **passed**.
- `npm run test:e2e`: final full run **16 passed**. Initial run: 15 passed and one
  placement-measurement failure, corrected as described above.
- Desktop 1440 × 1000, tablet 768 × 1024 and mobile 375 × 812 captures reviewed.
- `git diff --check`: **passed**.
- Confirmed existing `diet-change` block unchanged and runtime diff limited to data.

Artifacts: [focused source/test diff](overweight-solution.diff) and
[verification report with source/capture hashes](overweight-solution-verification.json).
Raw screenshots are generated test artifacts, not a permanent archive.

## First solution and dataset handling — committed as `48a0d94`

Commit: `PFE-23: Add first contextual solution and resilient carousel selection`.

- Introduced `SituationSolution.jsx`, `data/situationSolutions.js` and the scoped
  `_situation-solution.css` stylesheet/import.
- Added the approved `diet-change` mapping:
  - Title: **Entspannt zur neuen Fütterung**.
  - Introduction: Wir begleiten dich bei der Umstellung – gut geplant, stressfrei
    und passend für deinen Hund.
  - Points: Ein klarer Umstellungsplan; Bedarfsgerecht und ausgewogen;
    Alltagstauglich und mit Freude.
- Placed its responsive solution panel directly below the carousel controls and
  before outcomes, with an accessible details relationship and live heading
  announcement. No solution autoplay or animation was introduced.
- Added stable IDs to all seven existing situations. Selection follows identity
  through reorder; removing the selected card falls back to the first remaining
  card. Empty data clears selection; repopulation selects the first card. Initial
  populated data retains the second-card selection where available.
- Added `App`'s optional `situationItems` input and `Menu`'s `showSituations` input
  so empty data omits the whole section and its navigation link.
- Retained cardinality rules: zero renders nothing; one is static without
  controls; two render once each; three or more show previous/selected/next on
  desktop. Mobile displays only the selected card.
- Added unit/browser coverage and README documentation. Verified 42 unit tests,
  16 browser tests, build and responsive captures on 2026-12-03.

Evidence: [intermediate-state report](current-verification.json).
The [earlier panel report](solution-panel-verification.json) records an earlier
local iteration and is not evidence for the later implementation.

## Three-card contract — committed as `b512441`

Commit: `PFE-23: Verify selected three-card carousel window`.

The implementation already rendered the selected card and its immediate
neighbours. Added unit/browser checks for all seven selections, wraparound,
selected centre position and a single desktop row; no runtime change was needed.
Verification at that increment: 37 unit tests, 13 browser tests and build passed.

## Remaining work

- Approved solution copy for `support-health`, `selective-feeding` and `new-dog`.
- Card-click and swipe selection, as required by the wider PFE-23 ticket.
- Final ticket verification and integration into `website-rebuild` remain
  separate actions.

# HireMind AI design system

Read this Master first, then check `pages/<route>.md` for context-specific rules. CSS tokens in `src/styles/globals.css` are the source of truth for values.

## Baseline and direction

UI UX Pro Max classified the brief as Job Board/Recruitment and recommended Flat Design, a three-step funnel, professional blue with a green CTA, Space Grotesk with DM Sans, 150–200 ms hover feedback, and avoidance of outdated forms and hidden filters.

Use the funnel as an input, review, and results flow. The interface takes its shape from a resume review: one prominent score, readable supporting evidence, and a place to work through fixes. Each screen has one primary action. In the career overview, the readiness summary uses the same blue background treatment as the ATS score and PDF input.

## Tokens

| Role | Light | Dark |
| --- | --- | --- |
| Page, `--bg-base` | `#f8fafc` | `#111820` |
| Surface, `--bg-surface` | `#ffffff` | `#18212b` |
| Primary text, `--text-primary` | `#111820` | `#f8fafc` |
| Secondary text, `--text-secondary` | `#394857` | `#cbd4df` |
| Accent and focus, `--accent-primary` | `#07578b` | `#8ccaff` |
| Highlight, `--accent-wash` | `#eaf4fc` | `#1a3450` |
| Error, `--accent-danger` | `#a12936` | `#ffabb1` |

Use the blue accent for actions and emphasis. Use red for errors and destructive actions with a visible label. Neutral surfaces use one cool-gray ramp. Use system sans for headings and body, system monospace for code, and tabular figures where values change. Keep headings at 1.1 line height and body at 1.5–1.6. Limit prose to about 68 characters per line.

Use 4, 8, and 16 px radii and a pill token where geometry requires it. Prefer 8–16 px gaps within groups and 24–56 px between sections. Use borders for structure and shadows for overlays. Use concentric corners where rounded controls sit inside a surface. Center content within a 1320 px maximum and use shrinkable grid tracks.

## Interactions

Use visible labels, semantic controls, a visible keyboard focus outline, and a 44 px touch target. Use native dialogs for focus containment and return focus on close. Make drag-and-drop available through a file picker too. Put validation next to its field and announce errors and loading. Preserve form input on errors. Text should explain scores and state even with color or motion removed.

Use `--ease-out` for pointer feedback. Keep transitions under 300 ms and name each property. Pressed buttons scale to 0.97 without shifting their layout. Use static skeletons and honor reduced motion. Keyboard navigation, filtering, and checklist interactions update without animation.

Avoid generic cards inside cards, decorative gradients, glass, tracking on uppercase labels, emoji icons, hidden filters, fabricated progress stages, and claims that scores predict hiring. Write sentence-case UI copy and label actions with verbs.

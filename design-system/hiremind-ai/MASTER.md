# HireMind AI design system

Read this Master first, then check `pages/<route>.md` for context-specific rules. CSS tokens in `src/styles/globals.css` are the source of truth for values.

## Baseline and direction

Wave 3 (Dec 2026) revised the system in place: the journal identity below replaces the earlier blue direction. UI UX Pro Max classified the brief as Job Board/Recruitment and recommended Flat Design, a three-step funnel, professional blue with a green CTA, Space Grotesk with DM Sans, 150–200 ms hover feedback, and avoidance of outdated forms and hidden filters. The funnel shape stays; the blue, the green CTA and the sans faces do not.

The interface is an editorial career journal: warm paper, one serif face (Newsreader, 400 to 600), ink text, a single rust accent, hairline rules, story cards and a numbered timeline. Use the funnel as an input, review, and results flow. The interface takes its shape from a resume review: one prominent score, readable supporting evidence, and a place to work through fixes. Each screen has one primary action. In the career overview, the readiness summary uses the same rust wash as the ATS score and PDF input.

## Tokens

| Role | Light (paper, default) | Dark (lamplight) |
| --- | --- | --- |
| Page, `--bg-base` | `#F7F2E9` | `#1D1913` |
| Surface, `--bg-surface` | `#FDFBF6` | `#26211A` |
| Primary text, `--text-primary` | `#221D16` | `#F3ECDD` |
| Secondary text, `--text-secondary` | `#5B5344` | `#CFC5B0` |
| Muted text, `--text-muted` | `#685E4E` | `#A89D86` |
| Accent and focus, `--accent-primary` | `#9C3A1B` | `#E0784F` |
| Accent pressed/hover, `--accent-strong` | `#7E2E15` | `#F09A72` |
| Highlight, `--accent-wash` | `#F3E2D8` | `#3A241A` |
| Error, `--accent-danger` | `#B3261E` | `#F0968A` |
| Text on accent, `--on-accent` | `#FDFBF6` | `#221D16` |

Rust is the only accent. It means interactive and primary. Success has no color of its own: a saved state reads as ink text with a check icon and the words that say what happened. Use red for errors and destructive actions with a visible label. Neutral surfaces use one warm ramp in each theme. Use Newsreader for headings, body, labels and numbers, ui-monospace for code only (practice lab editor and code samples), and tabular figures where values change. Keep headings at 1.1 line height and body at 1.7. Limit prose to 65 characters per line.

Use a 4 px radius for cards, inputs and buttons, and a pill token for tags only. Prefer 8–16 px gaps within groups and 24–56 px between sections. Use borders for structure. One shadow exists, on the modal only. Center content within a 1320 px maximum and use shrinkable grid tracks.

## Interactions

Use visible labels, semantic controls, a visible keyboard focus outline, and a 44 px touch target. Use native dialogs for focus containment and return focus on close. Make drag-and-drop available through a file picker too. Put validation next to its field and announce errors and loading. Preserve form input on errors. Text should explain scores and state even with color or motion removed.

Use `--ease-out` for pointer feedback. Keep transitions under 300 ms and name each property. Pressed buttons scale to 0.97 in 100 to 160 ms without shifting their layout. Toasts run 400 ms. Modals run 220 ms. Motion answers an action or a state change: page entrance 240 ms, readiness and score bars fill with a scaleX transform on mount, the speaking pulse runs while someone speaks, the timeline marker scales when its step becomes current. Use static skeletons and honor reduced motion. Keyboard navigation, filtering, and checklist interactions update without animation.

Avoid generic cards inside cards, decorative gradients, glass, tracking on uppercase labels, emoji icons, hidden filters, fabricated progress stages, and claims that scores predict hiring. Write sentence-case UI copy and label actions with verbs.

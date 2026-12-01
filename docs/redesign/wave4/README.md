# HireMind-AI wave 4 redesign: the hiring manager's desk

Date: 1 December 2026. Base: `1941908e` (clean tree at start). Brief:
`~/workspace/projects/design-skills-2026-11-29/briefs-ui-wave4/hiremind-ai.md`.
Playbook: `~/workspace/design-playbook.md`. Skills rules:
`~/workspace/projects/design-skills-2026-11-29/skills-rules.md` sections 1-17.

## Plan

The hiring manager's desk. Soft white paper, charcoal ink, one forest green
accent, Fraunces as the only family (headings, match numerals, body, UI),
generous whitespace, big honest numerals, application cards like index cards.
Inspiration: nytimes.com, thepudding.com, stripe.press. No purple-blue
gradients, no violet or indigo, no AI-slop colors anywhere. No behaviour
change beyond the redesign.

## Palette

Light theme. Paper `#FAF7F2`, surface `#FFFFFF`, tint `#EFEAE0`,
hover `#EEE8DB`, ink `#1D1A17`, secondary `#57503F`, muted `#6E675E`,
hairline `#E4DDD2`, border-active `#8A8172`, forest accent `#1E4D3B`,
accent-strong `#153627`, wash `#E2ECE6`, on-accent `#FAF7F2`,
danger `#9E2B1E`, warning `#7C4A12`, success `#1E4D3B`.

Dark theme. Base `#211D18`, surface `#2B2620`, elevated `#372F26`,
hover `#453B2D`, text `#F4EEE3`, secondary `#CFC4B0`, muted `#B3A78F`,
border-subtle `#463D30`, border-active `#9C9080`, accent `#8FBFA9`,
accent-strong `#A9D2BC`, wash `#26382E`, on-accent `#1D1A17`,
danger `#F0A297`, warning `#D9B36A`, success `#8FBFA9`.

Every pair was contrast checked with a script (WCAG AA, all pass). The
tightest pair is text-muted on bg-hover at 4.57:1 in light; on-accent on
accent-primary is 9.01 light and 8.41 dark. Tokens live in
`src/styles/tokens.json` (hex plus OKLCH) and mirror `src/styles/globals.css`
exactly; the design-tokens test enforces the match.

Radius scale: sm 4, md 8, lg 12, xl 16, pill 9999. Type scale tightened:
display and editorial headings max out at 4rem. Neutral ramp 01-12 rebuilt
on warm ink values.

## Type

Fraunces variable (latin normal and italic, weight 100-900) self-hosted in
`src/assets/fonts/`, replacing Newsreader. One family everywhere: no second
display font, no second body font. Tabular numerals on scores, timers,
counters and numeric columns (`font-variant-numeric: tabular-nums`), so
counting up never shifts digits sideways.

## Motion identity

motion-design, Corporate archetype: clean, professional, dashboard.
Signature easing for 80 percent of motion is the Material Design 3 standard
curve, `cubic-bezier(0.2, 0, 0, 1)`, stored as `--ease-out`. Duration
palette: quick 120ms, standard 240ms, slow 360ms (`--duration-quick`,
`--duration-standard`, `--duration-slow`). One entrance pattern: a short
fade and a 6px rise, opacity plus translateY only, never `transition: all`.

List entrances (`.desk-enter`) follow the framer-motion variants pattern in
CSS: one delay per item from `--i`, 70ms apart, capped at 5 items, so the
whole cascade stays inside motion-design's standard budget of under 400ms
(70 x 5 = 350ms). It runs once on first load; tabs and filters do not replay
it. Route changes remount by path and play `.page-enter`, a 240ms fade and
8px rise (the page-transition-animation pattern for a router app). Match and
readiness numerals count up over 360ms through the existing `useCountUp`
hook, which is reduced-motion aware. Press feedback is scale 0.97 over
140ms. Loading states are flat skeleton blocks, never animated shimmer and
never a spinner alone. Under `prefers-reduced-motion`, list rows fall back
to a tiered 150ms opacity-only fade with no rise, and the global reset
kills the rest.

### theme-factory verdict

Closest preset is Forest Canopy (forest green `#2d4a2b`, sage `#7d8471`,
olive `#a4ac86`, ivory `#faf9f6`; FreeSerif headers, FreeSans body). It
validates the desk direction: ivory paper with a deep forest green. It did
not change the plan. The brief pins the exact hex values (paper `#FAF7F2`,
accent `#1E4D3B`, which beats `#2d4a2b` on contrast at 9.01:1 on-accent)
and pins a single Fraunces family, so the preset's FreeSerif/FreeSans
pairing was not adopted. No palette or font change came out of
theme-factory; it confirmed the brief's values.

### framer-motion skills: recipes applied, runtime not installed

The six framer-motion skills were read and their recipes applied in CSS,
without adding the framer-motion runtime. Reasons, recorded here:

- The brief's animation scope (list entrances, route fades, count-up,
  press feedback) is fully covered by CSS at zero bundle cost.
- The canonical variants pattern uses `staggerChildren`, and the literal
  string `stagger` is banned in `src` by the copy-guard test, so using it
  would fail the suite. The CSS equivalent is a per-item delay from
  `--i`, the same as the `custom={i}` delay variant.
- framer-motion-gestures maps to CSS `:hover` and `:active` (press 0.97);
  there is no drag interaction in the app.
- framer-motion-layout (shared element transitions, `layoutId`) has no
  target in the plan; no element moves between views.
- framer-motion-scroll (scroll-linked animation, parallax) has no target
  in the plan; the brief asks for none.
- AnimatePresence exits are not needed: no mount/unmount animation is in
  the plan, and routes remount with `.page-enter`. Elements are removed
  instantly where motion adds no information, which better-motion allows.
- `useReducedMotion` maps to the existing `useCountUp` reduced-motion
  handling plus the CSS reduced-motion tier.

## Animations per screen

| Screen | Route | Motion |
| --- | --- | --- |
| Hiring | `/`, `/hiring` | `page-enter` on root; `desk-enter` on candidate rows and rank rows (capped at 5); skeleton rows plus status text while the register loads |
| Dashboard | `/dashboard` | `page-enter` on root; readiness and score numerals count up; `desk-enter` on action, activity and history items |
| Resume | `/resume` | `page-enter` on root; `desk-enter` on matching-role rows; skeleton list while role search runs; score cards count up |
| Interview | `/interview` | `page-enter` on setup and summary roots; feedback panels keep their existing entrance |
| Roadmap | `/roadmap` | `page-enter` on root; `desk-enter` on phase cards; skeleton plus progress messages while generating |
| Quiz | `/quiz` | `page-enter` on root, setup, runner and results; `desk-enter` on question cards; skeleton states already present |
| Auth | `/auth` | `page-enter` on root (pre-existing) |
| Privacy | `/privacy` | Plain page, no entrance motion |

## Copy changes

Plain human words; technical and AI content removed from user-facing
screens. Kept on purpose: the Privacy "AI and your browser" Gemini
disclosure, and the GoogleAIKeyConnect settings dialog (settings and API
keys are the allowed technical exception).

- "ATS score" to "Resume score" (Dashboard, ATSScoreCard, history detail,
  activity subtitles, markdown report, ScoreBreakdown headings).
- "ATS signal" to "Match"; "ATS checklist" to "Resume checklist";
  "Local ATS audit" to "Local resume check".
- "AI credits" to "Credits" (TopBar label and aria-labels, "You are out of
  credits" in ResumeAnalyzer).
- "Gemini AI Interview Feedback" to "Interview feedback"; "Elite Reference
  Answer Model" and "Model Ideal Answer" to "Example answer"; "View Model
  Reference Answer" to "View example answer".
- "AI questions unavailable" to a plain version; "Submit answer for AI
  review" to "Submit answer for review"; "C++ (AI review only)" to
  "(review only)"; "(AI Interviewer)" to "(Interviewer)"; "Unmute AI
  Voice" to "Unmute voice"; "The AI follow-up is unavailable" to "The
  follow-up question is unavailable".
- Console output strings made plain: "No code was executed" to "No code
  was run"; "Execution complete: Code ran successfully but yielded no
  stdout logs." to "Code ran but produced no output."
- Quiz verdicts from ALL-CAPS to sentence case ("All tests passed",
  "Excellent (8/10)", "Tests failed (85% passed)", "Needs review
  (5/10)").
- ScoreBreakdown: "the AI's own score is its judgement on top of them" to
  "The overall score is a separate judgement on top of them."
- "Click "Run code" to compile and execute current code." to
  "Click "Run code" to check your current code." (typographic quotes).
- Auth: "Supabase configuration is missing" to "Account sign-in is
  unavailable. Continue as a guest."; "Supabase config is offline" to
  "Social sign-in is unavailable here."
- `index.html` theme-color to `#FAF7F2`.
- Kept with reason: "ATS parsers score resumes by recognised headings."
  in the resume fix note, because it names the real-world mechanism the
  score is measured against, in plain words.

## New skills used per screen

Library re-checked 1 Dec 2026: 124 entries in `~/.agents/skills/`
(116 plus the 8 new ones in skills-rules.md section 17), 78 in `sources/`.
The four brief exclusions still stand (ThinkUI, Stitch MCP, scroll-world,
Uizze paid library); none was lifted.

Used on every screen: theme-factory (palette validation, no change),
motion-design (easing, durations, choreography), accessible-animation
(tiered reduced motion), animation-performance (transform and opacity
only, no `transition: all`), wcag-audit-patterns (contrast), oklch-skill
(tokens), swiss-design (one accent, grid, whitespace as structure),
micro-interaction (press and hover timing), better-motion (press scale,
durations), page-transition-animation (route fades),
framer-motion-variants and framer-motion-core (entrance recipes, see
above), make-interfaces-feel-better (tabular numerals, concentric radii
check), review-animations (review pass at the end),
find-animation-opportunities (list entrances are once-per-load, so allowed;
delay capped at 5 items), choreograph (cascade budget),
animation-vocabulary (the `.desk-enter` name).

Considered and not used, with reasons: gsap-core, gsap-react,
gsap-timeline, gsap-scrolltrigger, gsap-performance (timeline and scroll
work the plan does not ask for; CSS covers the scope);
lottie-animation (no Lottie assets); progressive-blur, masked-reveal
(effects the desk does not use); staggered-word-reveal (its name contains
the banned word `stagger`); cinematic-gsap-lenis-motion-system,
canvas-design, apple-design, break-ui, industrial-brutalist-ui,
minimalist-ui, mobile-native, container-lines, framed-grid-layout,
bencium-innovative-ux-designer, high-end-visual-design,
visual-style-presets (styles or systems the brief does not ask for);
tailwind-v4, tailwindcss (project already runs Tailwind v4);
vercel-composition-patterns, vercel-react-view-transitions (Next.js and
Vercel patterns; this app is Vite plus React Router);
pick-ui-library, prototype, frontend-ui-engineering, interaction-design,
learn-taste, improve-animations, optimize-web-animations,
animation-on-scroll, dxe-ui-motion-polish, 60fps-animation, gestures
(no drag, scroll or new-library work in the plan).

## Detector results

### Uizze slop count (manual, per skills-rules.md section 1)

Counted on every screen against the built code and the rendered pages.
Radius scale first: sm 4, md 8, lg 12, xl 16, pill 9999.

- Distinct accent hues: 1 (forest `#1E4D3B`; danger and warning are
  status colors, not accents).
- Corner radii outside the scale: 0. Fixed during verification: three
  `border-radius: 0` values (pipeline stage strip, worksheet note,
  review meter bar) moved onto the scale.
- Emoji in navigation, buttons and headings: 0. The one `★` in `src` is a
  detection regex in `src/services/ats.ts:202` that counts decorative
  symbols in a pasted resume; it is never rendered.
- Gradients with no brand reason: 0.
- Different labels for the same action: 0 (one label per action;
  "Copy rewrite" and "Copy all rewrites" are different scopes).
- Glass effects: 0 (no `backdrop-filter` anywhere).
- Grey families: 1 (warm ink neutrals).
- Accent colors across screens: 1.
- Fixed during verification: the roadmap parser defaulted a missing phase
  color to indigo `#818CF8`, and the roadmap prompt suggested indigo, teal
  and amber example colors. Phase colors are not rendered anywhere today,
  but the default is now `#1E4D3B` and the prompt asks for `#1E4D3B` for
  every phase, so no indigo can enter the data. Test fixtures in
  `tests/output-quality.test.cjs` still use `#818CF8` and `#00D4AA` as
  arbitrary parser inputs; they are test data, not rendered colors.

### Unslop detector

`node ~/.agents/skills/unslop-anything/scripts/detect.js --list-rules`
shows 33 rules (verified by counting rule lines). `detect src --platform
web`: 0 findings in 74 files.

### Impeccable detect (compared against Unslop first)

Unslop found nothing; Impeccable found 2 findings on the same `src`, both
`overused-font` on Fraunces in `src/styles/editorial.css` lines 4 and 11,
severity `warning`, category `slop`. P0/P1: 0. The two warnings are the
same brief-mandated choice, waived with reason: the brief pins Fraunces as
the single editorial family, used with variable optical sizing and italic
emphasis on a warm paper and ink desk palette, not as a default pick.
Impeccable's own note applies: its regex-only scan is an undercount for
element rules, so it is not a clean bill of health on its own; the
screenshot pass below is the visual check.

### Hallmark sloplint

`sloplint.mjs src`: 0 FAIL, 5 REFLEX, 11 WARN across 44 files. The brief
requires 0 FAIL; that bar is met. Triage:

Fixed: F6 readiness-number gained `tabular-nums` (stops digit jitter
during count-up); REFLEX 24b resume summary padding 10px moved to 12px
(on the 4px scale); F1 straight quotes fixed by the two copy rewrites
above.

Recorded with reasons: REFLEX 22 zero-chroma white is the brief-pinned
`#FFFFFF` surface (white has no chroma by definition); WARN 11 "hover
scale(.97)" is a `:active` press rule misread as hover, and the hover
signal is the background change; WARN 41 dark surfaces set no text color
in the same rule because the color is inherited from the app root and the
contrast was measured (dark text on dark surface passes); WARN F7 same
input recipe is pre-existing form styling; WARN F24 dialog hairline plus
shadow is the deliberate desk edge-plus-elevation; REFLEX 28b video
without poster is a live camera preview, where a poster is meaningless;
WARN 70 Auth one-time-code success text is the pre-existing auth flow.

### better-interface review (domains in order)

Read `better-interface` plus all seven owning skills:
better-accessibility, better-layout, better-writing, better-typography,
better-colors, better-ui, better-motion. Scope: the 8 routes in this
redesign, including loading, empty and error states, at 1440, 768 and
390px. No HIGH escalation triggers found. Findings fixed in the redesign:

- Layout: `html` now carries `scroll-padding-block-start` of the 64px
  sticky topbar, so skip-link focus never lands under it.
- UI: `.workspace-dialog` gained `overscroll-behavior: contain`.
- Layout: interview call room height moved from `100vh` to `100dvh`.
- Writing: console string lost "successfully" and "Execution complete".
- Typography and motion: readiness numeral gained `tabular-nums`.

Unapplied rules, with reasons:

- Accessibility: route changes set `document.title` but do not move focus
  to `main`. Pre-existing; moving focus on navigation is a behaviour
  change outside this visual redesign.
- UI: plain-CSS `:hover` is not wrapped in `@media (hover: hover)`.
  Pre-existing across the codebase; the hovers here are background tints,
  not selection states, so the touch latch cost is low.
- Motion: press scale is 0.97, not better-motion's exact 0.96. The skill
  itself says a consistent project convention is a preference, not a
  finding, and motion-design's button press recipe is 0.97.
- Motion: list cascade is 70ms, 6px, 240ms, not better-motion's staged
  100ms, 12px, 300ms. Deliberate quiet desk; inside motion-design's
  standard cascade budget (under 400ms total).
- Motion: dialog enters in 220ms, below the 350-450ms table. Pre-existing
  value; the table is a starting point and the desk wants short fades.
- Motion: no exit animations. better-motion allows removing elements
  instantly where motion adds no information.
- Typography: paragraph measure is 55ch, below the 60-75ch range.
  Deliberate narrow editorial measure for short UI copy.
- Typography: body line-height is 1.7, above the 1.5-1.6 range.
  Deliberate serif reading leading.
- Colors: success shares the accent hue. Deliberate: one accent, and
  success is always paired with a label or icon, never carried by color
  alone.
- Writing: "Curated Study Materials" keeps "Curated". Pre-existing label
  for hand-picked resources.

Not verified: 320px width, 200 percent zoom, and the dark theme rendered
(no dark screenshots taken; dark pairs were contrast measured from tokens).

## Tests

Before: `npm test` 246 pass, 0 fail; `npx tsc --noEmit` green;
`npm run build` green.

After: `npm test` 246 pass, 0 fail; `npx tsc --noEmit` green;
`npm run build` green (1m 57s first build, 46s rebuild).

One test assertion was updated for a genuine copy change, stated plainly
here and not as a weakening: `tests/assessment-failure.test.cjs:32`
changed its regex from `/No code was executed/` to `/No code was run/`
because the user-facing string changed from "No code was executed" to "No
code was run" in the plain-words copy pass. The assertion still proves
the same thing: a failed code review must state that no code ran and no
test result was recorded.

Build note: the first post-redesign build failed in Tailwind with
"Missing opening {". Cause was a stray extra `}` at
`src/styles/globals.css:166`, left by the token regeneration (the
`[data-theme='dark']` block already closed at line 165). Removed; brace
depth is 0 and the build is green. A first final test run aborted at 159
pass with exit 1 because `/tmp` (512M tmpfs) filled during the run; my
staging dirs were removed and the run was repeated with the log on the
home disk.

## Screenshots

Local only, never pushed: `docs/redesign/wave4/screenshots/before/` and
`docs/redesign/wave4/screenshots/after/`, 20 each. Routes: hiring,
dashboard, resume, interview at 1440, 768 and 390px (12 each set);
roadmap, quiz, auth, privacy at 1440 and 390px (8 each set). Seed data
renders on every route (4 candidates, readiness 76 percent, resume score
78 percent). Compared before and after at every width: no overflow, no
clipping, no uneven heights. The rust accent in the before shots is forest
green in the after shots on every screen. The fixed bottom nav appears
mid-page in the 390px full-page captures; that is a stitching artifact of
a fixed element, not a defect. Topbar search sits tight against the
"Practice" tab at 1440px; identical in the before shots, so not a
regression.

## Files changed

Styles and tokens: `src/styles/globals.css`, `src/styles/tokens.json`,
`src/styles/editorial.css`, `src/styles/animations.css`,
`src/styles/hiring.css`, `src/styles/tailwind-theme.css`,
`src/assets/fonts/` (Fraunces added, Newsreader removed).
Copy and motion wiring: `src/pages/Dashboard.tsx`,
`src/pages/Hiring.tsx`, `src/pages/ResumeAnalyzer.tsx`,
`src/pages/LearningRoadmap.tsx`, `src/pages/QuizPractice.tsx`,
`src/pages/InterviewPractice.tsx`, `src/pages/Auth.tsx`,
`src/components/resume/ATSScoreCard.tsx`,
`src/components/resume/ResumeAnalysis.tsx`,
`src/components/resume/ImprovementChecklist.tsx`,
`src/components/resume/ScoreBreakdown.tsx`,
`src/components/roadmap/RoadmapTimeline.tsx`,
`src/components/interview/FeedbackPanel.tsx`,
`src/components/layout/TopBar.tsx`, `src/store/appStore.ts`,
`src/services/parsers.ts`, `src/services/prompts.ts`, `index.html`.
Tests: `tests/assessment-failure.test.cjs` (one regex, see above).
Docs: this file. Screenshots are local only and are not part of the push.

# Wave 3 redesign plan: HireMind-AI

Status: done. Plan verified against the build and completed with the
actuals at the end.

Base: main at `da28a4fb` ("Redesign the HireMind workspace"). Waves 1 and 2
already gave this repo an editorial direction. Wave 3 goes further: one
identity no other project of Siva's shares, real motion on every screen,
every detail state finished.

## Identity seed

HireMind is an editorial career journal. The reader is a final year student
keeping a working record of their job search: what they applied to, how
their resume reads, how interviews went, what to study next. The interface
reads like a well kept journal, not a dashboard kit. Warm paper, serif
display type, ink text, one rust accent, generous leading, story cards that
behave like journal entries, and a numbered timeline for the study plan.

One line: warm paper, one serif face, ink text, a single rust accent,
hairline rules, story cards and a numbered timeline, with motion only where
it explains a state change.

## Palette

Two themes. Light paper is the default. Dark is lamplight, a warm dark, not
the old cool slate. Every pair below was measured; the floor is 4.5:1 for
text.

Light, paper:

| Token | Value | Role | Contrast |
| --- | --- | --- | --- |
| `--bg-base` | `#F7F2E9` | Page paper | |
| `--bg-surface` | `#FDFBF6` | Card paper | |
| `--bg-elevated` | `#EFE8D8` | Raised paper | |
| `--bg-hover` | `#E9DFCB` | Hover wash | |
| `--text-primary` | `#221D16` | Ink | 15.00 on paper |
| `--text-secondary` | `#5B5344` | Secondary ink | 6.81 on paper |
| `--text-muted` | `#685E4E` | Muted ink | 5.71 on paper, 4.81 on hover wash |
| `--border-subtle` | `#D8CDB8` | Hairline | |
| `--border-active` | `#7D7263` | Strong hairline | 4.22 on paper | |
| `--accent-primary` | `#9C3A1B` | Rust, the one accent | 6.21 on paper |
| `--accent-strong` | `#7E2E15` | Rust pressed | 8.23 on paper |
| `--accent-wash` | `#F3E2D8` | Rust wash | |
| `--on-accent` | `#FDFBF6` | Text on rust | 6.69 on rust |
| `--accent-danger` | `#B3261E` | Errors and destructive | 5.86 on paper |

Dark, lamplight:

| Token | Value | Role | Contrast |
| --- | --- | --- | --- |
| `--bg-base` | `#1D1913` | Page ink | |
| `--bg-surface` | `#26211A` | Card ink | |
| `--bg-elevated` | `#322B20` | Raised ink | |
| `--bg-hover` | `#3D3325` | Hover wash | |
| `--text-primary` | `#F3ECDD` | Paper text | 14.87 on ink |
| `--text-secondary` | `#CFC5B0` | Secondary paper | 10.22 on ink |
| `--text-muted` | `#A89D86` | Muted paper | 6.52 on ink |
| `--border-subtle` | `#453D2E` | Hairline | |
| `--border-active` | `#8A7F6C` | Strong hairline | 4.44 on ink | |
| `--accent-primary` | `#E0784F` | Rust, lightened for dark | 5.80 on ink |
| `--accent-wash` | `#3A241A` | Rust wash | |
| `--on-accent` | `#221D16` | Text on rust | 5.55 on rust |
| `--accent-danger` | `#F0968A` | Errors and destructive | 7.86 on ink |

Rules that follow from the palette:

- One accent hue. Rust is the only accent. It means interactive and primary.
  Nothing else on screen uses a warm red.
- Success has no color of its own. A saved state reads as ink text with a
  check icon and the word that says what happened, for example "Saved".
  Color never carries meaning alone; error pairs its red with an icon and
  words that say how to fix it.
- Danger red `#B3261E` sits close in hue to rust. It earns its place only
  for errors and destructive actions, always with an icon and text, never
  as a fill on a primary action.
- No gradients, no glass, no glows, no dot patterns. Structure comes from
  hairline rules and space.
- One warm grey family in each theme. The old cool slate ramp
  (`#111820` through `#f8fafc`) is removed, not mixed in.
- Dark accent strong `#F09A72` verified at build time: 7.97:1 on lamplight
  paper, so it holds for hover text in the dark theme.
- Two values moved from the draft while measuring every surface, not just
  the page background: light muted `#6E6455` became `#685E4E` so muted text
  holds 4.5:1 on the hover wash too (5.71 on paper, 4.81 on hover), and
  the strong hairlines moved to `#7D7263` light and `#8A7F6C` dark so
  borders hold 3:1 on every surface (light worst 3.56 on hover, dark
  worst 3.14 on hover). The dark accent on hover pair is not a real
  rendering anywhere in the app, so it is not listed in the measured
  table in `tokens.json`.
- `accent-secondary` and `accent-success` now read as ink in both themes:
  a good score or a saved state carries no color of its own, only the
  word and the check icon. `accent-warning` is deep rust (`#7E2E15`
  light, `#F09A72` dark), inside the same hue family as rust and danger,
  and it always travels with a label, never alone.

## Typeface

One family: Newsreader, variable weight 400 to 600, optical sizing on,
already vendored as `newsreader.woff2`. It sets display headings, body
copy, labels and numbers. Rethink Sans is removed. The old
`--font-display` pointing at the body face goes away with it.

One functional exception: `ui-monospace` stays for code only, in the
practice lab editor and code samples. Code is not typographic identity;
it is the material being worked on. Everything else is Newsreader.

Type scale (kept from the current tokens, repointed at Newsreader):

| Name | Size | Line height | Use |
| --- | --- | --- | --- |
| `--text-editorial` | clamp 2.875rem to 5rem | 1.1 | Page display heading |
| `--text-editorial-section` | clamp 1.625rem to 2.25rem | 1.1 | Section heading |
| `--text-5xl` | clamp 3rem to 5rem | 1.1 | Dashboard lead |
| `--text-4xl` | clamp 2.375rem to 4rem | 1.1 | Page heading |
| `--text-3xl` | clamp 1.875rem to 2.625rem | 1.1 | Card heading |
| `--text-2xl` | clamp 1.5rem to 1.875rem | 1.15 | Subheading |
| `--text-xl` | 1.375rem | 1.3 | Small heading |
| `--text-lg` | 1.1875rem | 1.4 | Lead text |
| `--text-base` | 1.0625rem | 1.7 | Body copy |
| `--text-sm` | 0.9375rem | 1.5 | Secondary copy |
| `--text-xs` | 0.8125rem | 1.45 | Meta, dates, folio |

Rules:

- Body copy at 17px with 1.7 leading, measure 55ch. Long form never runs
  wider.
- Headings use `text-wrap: balance`. Descriptions use `text-wrap: pretty`.
  No single word stranded on a last line.
- Numbers that change use tabular figures (`font-variant-numeric:
  tabular-nums`): scores, timers, counts, prices. Digits must not shift
  the layout when they change.
- Headings are sentence case. Labels are sentence case, one step smaller
  than body, untracked. The old tracked uppercase mono meta label goes
  away; the dateline and kicker carry the same information in sentence
  case Newsreader.
- No italic word inside a roman heading. No single accented word in a
  headline. No all caps eyebrow above a heading.
- Inputs are 16px on mobile so iOS does not zoom the page on focus.

Corrections found while measuring, all verified in the running app:

- Measure 65ch renders 617px wide with lines up to 91 characters in
  Newsreader, because its zero glyph is wide next to average lowercase
  letters. The plan said 65ch; the readable line the plan wants is about
  75 characters. Measure is 55ch instead, verified at 468px with a
  longest line of 69 characters on the Privacy page.
- The type floor is 13px (`--text-xs`). Seventy five inline 9px, 10px
  and 11px labels, chips, timers and buttons across Interview, Quiz,
  Resume, Roadmap and the feedback panels were raised to `--text-xs`.
  Code text keeps its own sizes: the IDE gutter and textarea at 11px
  mono, the console and reference answer at 9 to 10px mono.
- The hiring pipeline strip is square cornered, not 4px. A 1px divider
  plus a 4px radius on the last stage reads as a side tab, so the strip
  takes the plan's 0 radius for hairline panels and the first and last
  stage radius rules go away.
- List items use `text-wrap: pretty` as well as paragraphs, so no single
  word strands on a last line in a list.
- The top bar search control and its Ctrl K hint do not wrap at wide
  widths; both are nowrap now.

## Layout language

The journal, applied the same way on every screen:

- Masthead: nameplate left, page index center, controls right. The
  masthead and the page share one content gutter. Sticky top bar keeps the
  hairline rule, no shadow.
- Dateline: each page opens with a small line that says what section this
  is and the date it covers. It encodes information, it does not decorate.
- Hairline rules separate groups. Space groups first, rules second. The
  gap between groups is at least twice the gap inside a group.
- Story cards: a kicker line, a headline, one deck sentence, a byline
  line with date and status. Cards are flat paper on paper with a hairline
  border, 4px radius, no shadow, no card inside a card.
- The study plan is a numbered timeline. Numbers 01, 02, 03 appear only
  because the plan really is a sequence. The current step carries a rust
  rule; finished steps carry a drawn rule.
- Tables (candidate register, score ledger, answer ledger) are hairline
  rows, no zebra striping, tabular numbers, 44px minimum row targets.
- Container caps at 1320px and stays centered. At 1920 the gutters grow;
  the measure and the grids do not.
- One primary button style per view: rust fill, paper text. Ghost buttons
  are a hairline border. Danger buttons are a red border with red text.
  One label per action everywhere: "Save" means save on every screen.
- Radius scale, stated first: 4px for cards, inputs and buttons; 9999px
  for tags and chips only; 0 for hairline panels and rules.
- Spacing: 4px base, scale 4, 8, 12, 16, 24, 32, 48, 64. One spacing step
  per level of subordination.
- Depth: borders carry structure. One shadow exists, on the modal only.
  Nothing else casts a shadow.
- Icons: Lucide only, 1.5px stroke beside regular text, `currentColor`,
  outline by default, fill only for an active state. No emoji as icons,
  no decorative symbols.

## Motion and animation plan

Motion answers an action or a state change. Nothing moves because the
page scrolled. No staggered entrances, no shimmer, no floating decoration.

Easing tokens, kept from the current sheet:

- `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for entering, exiting and
  hover.
- `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` for movement on screen.
- Never `ease-in` for UI. Never `transition: all`; every transition names
  its properties. Never animate width, height, top or left; transform and
  opacity only.

Timing, from Emil's framework:

- Button press feedback: 100 to 160ms, `scale(0.97)` on `:active`.
- Small popovers and tooltips: 125 to 200ms.
- Dropdowns and selects: 150 to 250ms.
- Modals and drawers: 200 to 500ms. Ours is 220ms.
- Toasts: 400ms ease, entering and exiting from the same direction.
- Everything else in the UI stays under 300ms.

Motion per screen, each with its purpose:

- Every route: one page entrance, 240ms ease-out fade and 8px rise, once
  on navigation. It tells the reader the page changed.
- Hiring: story cards answer the pointer with a rust rule that grows and
  a headline underline that draws, 200ms ease-out. Pipeline stage counts
  change with tabular numbers, no layout shift. The register row hover is
  a border color change, not a lift.
- Dashboard: the readiness bar fills with a `scaleX` transform on mount
  via `@starting-style`, 340ms ease-out. The score ledger numbers use
  tabular figures. The history list animates nothing on scroll; new
  entries appear with a 180ms fade.
- Resume: score meters fill the same way as the readiness bar. The
  rewrite compare arrow is static. The upload field answers drag with a
  border color change, 180ms. Loading uses flat skeleton blocks and a
  spinner; no shimmer.
- Interview: the speaking pulse stays, 240ms alternate, because it shows
  who is speaking. The portrait head nods on listening, 240ms. The score
  ring draws on review. The call timer is tabular.
- Roadmap: the timeline is the motion moment on this screen. The active
  step marker scales from 0.9 to 1 with opacity, 200ms ease-out. A
  completed step draws its rust rule with a `scaleX` fill. Expanding a
  phase is 200 to 250ms ease-out, and the chevron rotates to match.
- Quiz: the timer is tabular and never jitters. Running code shows a
  spinner and a status line in a polite live region. The editor keeps its
  content still while tests run.
- Auth and Privacy: the form is still. Errors appear under their field
  with a 180ms fade. No entrance animation on the sign in form.
- Toasts enter and exit from the same direction, 400ms. Error toasts stay
  until dismissed. A toast is never the only feedback; the state it
  reports also shows on the page.
- Focus is instant everywhere: 2px rust outline, 3px offset, no
  transition on focus.

Reduced motion:

- Every animation sits behind `prefers-reduced-motion: no-preference`
  where it can, and the existing global reduced motion block stays:
  durations collapse to 0.01ms, nothing stays hidden, slides and scales
  become opacity crossfades, the voice pulse and autoplay stop. Content
  is visible with scripting off.

## Detail states

Every screen carries all four: loading, empty, error, and the filled
state. A state that cannot be reached by hand is not done.

- Empty: says what the place is and what to do next, with one clear
  action. Dashboard history with nothing saved: "No reviews saved yet.
  Run a resume review to start your record." plus a button that opens
  the resume page. Hiring register with no candidates: the same shape,
  pointing at adding a candidate. Search with no matches names the query
  and offers "Clear filters".
- Error: says what went wrong and how to fix it, next to where it broke.
  "Choose a password with at least 8 characters", not "That password is
  too short". Form errors sit under their field, the field is marked
  `aria-invalid`, the first invalid field takes focus on submit. The
  page error boundary keeps its plain wording and a Reload button. API
  failures name the step that failed and offer a retry; the retry button
  keeps its label while it spins.
- Forms: every input has a visible label. Placeholders show an example
  format, never the label. Autocomplete and a meaningful name on every
  field. Paste is never blocked. Submit stays enabled until the request
  starts, then disables with a spinner and keeps its label.
- Tables: hairline rows, tabular numbers, no color-only status. A status
  always pairs a word with its color. Row actions are 44px targets.
- Buttons: verb first, specific, one name per action across the whole
  app. "Save changes", "Upload resume", "Run tests", "Delete candidate".
  Confirmations repeat the consequence: "Delete this candidate?" offers
  "Delete candidate" and "Cancel".
- Loading: skeleton blocks match the shape of the content that will
  arrive. The resume loading grid already does this; keep it. The spinner
  is a 16px ring, 240ms linear. Loading text ends with an ellipsis.
- Copy: plain human words, second person, active voice. No "seamless",
  "supercharge", "elevate", "unlock", "AI-powered" as a headline, no
  "the future of". Numbers are real numbers from real data or the UI says
  plainly the value is a sample. No invented stats, testimonials or
  pricing.

## Screens

Eight routes plus the 404 page. Each renders at 1440 and 390, before and
after where the layout changed.

1. Hiring pipeline (`/`, `/hiring`): story cards, pipeline stages,
   candidate register table, rank panel.
2. Dashboard (`/dashboard`): lead, readiness sheet, score ledger,
   action list, history.
3. Resume Analyzer (`/resume`): upload, score cards, rewrite compare,
   local audit note.
4. Interview Practice (`/interview`): call room, review, category
   ledger, answer ledger.
5. Learning Roadmap (`/roadmap`): numbered timeline, phase sheets.
6. Quiz Practice (`/quiz`): lab setup, DSA grid, runner, timer.
7. Auth (`/auth`): sign in form, guest option, OTP inputs.
8. Privacy (`/privacy`): three sections, plain prose.
9. Page not found: heading, one sentence, "Go to overview".

## Skills applied

Read first: `~/workspace/design-playbook.md` and
`~/workspace/projects/design-skills-2026-11-29/skills-rules.md`, sections
1 to 16, plus the installed skills in `~/.agents/skills/`.

Applied as written:

- Uizze anti-ui-slop: slop count per screen (one accent hue, radius
  scale stated first, zero emoji in nav and buttons, zero brand-less
  gradients, one label per action, one grey family per theme).
- Anthropic frontend-design: subject first, one typeface with a clear
  scale, line length under 80 characters, motion only for state change,
  copy from the reader's point of view, two passes with the plan reviewed
  before building.
- Hallmark floor: tokens at `:root` only, no literal color or font past
  the token block, no `transition: all`, `overflow-x: clip` on html and
  body, `minmax(0, 1fr)` grid tracks, `:focus-visible` on every
  interactive element, reduced motion fallback, no invented metrics,
  no tracked capitals, no middle dot meta strings, no arrows glued to
  link text, no purple to blue gradient, no card in a card, no emoji
  icon, container capped and centered, sloplint run before handoff.
- boraoztunc better-* rules: concentric radii, optical alignment,
  shadows for elevation only, interruptible transitions with named
  properties, icon crossfades with scale 0.25 to 1 and blur 4px to 0,
  press scale 0.96 to 0.97, tabular numbers, 55ch measure, 16px mobile
  inputs, semantic color tokens only, group with space not lines,
  native elements first, visible focus rings, 44px targets, errors that
  announce, structure as navigation, 200 percent zoom and 320px reflow.
- UI UX Pro Max: accessibility first, 4.5:1 light text contrast,
  pre-delivery checklist before handoff.
- Taste: one system (one button pair, one card style, one radius scale,
  one link look), every visual renders at 1440, 1024, 768 and 390,
  buttons step on hover and press on click, keyboard and head checks,
  44px targets on phones, no captions under images.
- Emil design engineering: the animation decision framework above,
  press scale, origin aware popovers, `@starting-style` enters,
  transform and opacity only, blur under 20px where a crossfade needs
  it, the UI cheatsheet fixes.
- Vercel web design guidelines: semantic HTML, labels and aria-labels,
  inline errors with focus, `prefers-reduced-motion`, tabular numbers,
  balance and pretty wrapping, URL reflects state where it applies,
  `touch-action: manipulation`, safe areas, `Intl` dates and numbers,
  active voice copy, sentence case headings.
- Vercel writing guidelines: active voice, direct address, sentences
  under 20 words, banned words cut (`easy`, `simple`, `quick`, `very`,
  `just`, `really`), no em dashes anywhere, curly quotes, ellipsis
  character for loading, no vague quantifiers.
- stop-slop: active voice with a human subject, specific claims, no
  filler, no binary contrasts, no em dashes.
- Interface Design: product UI review per screen, spacing on the grid,
  depth strategy consistent across screens.
- Diagram Design: the roadmap timeline is drawn as an editorial diagram
  in HTML and CSS, not a default chart render.
- better-interface review before calling any screen done, findings
  ranked by user impact, each citing file and line.

## Rules not applied, with the reason

- scroll-world: paid backends (Monid, Seedance, Higgsfield credits).
  Needs Siva's explicit say-so and budget. No run.
- ThinkUI: needs Siva's own account key. He signs up himself. No run.
- Stitch MCP: not configured. No run.
- Uizze $9 reference library: not bought. Siva's call. No run.
- Taste hover lift of 2px on linked cards: the playbook bans hover lifts
  on every card. Story cards use the rust rule grow and underline draw
  instead.
- Taste one section per screen and hero fills the first screen: this is
  an app in Operate mode, not a marketing page. Screens are tools, not
  sections.
- Taste staggered page load reveals: the playbook bans staggered
  entrances. One 240ms page entrance, no stagger.
- Anthropic calibration default 1 (warm cream, serif, terracotta): the
  brief pins warm paper, serif and rust, so the brief wins. Kept distinct
  by a deeper rust `#9C3A1B` instead of terracotta `#D97757`, paper
  `#F7F2E9` instead of `#F4F1EA`, warm ink `#221D16`, and journal devices
  (dateline, folio numbers, story cards, numbered timeline) no other
  project of his uses.
- Hallmark 80 words per screen and hero above the fold at 1280 by 800:
  marketing page rules. App screens carry real working content, so words
  stay tight but the cap does not apply.
- Hallmark "never an eyebrow": datelines and kickers stay because they
  encode information (section and date), and they are sentence case and
  untracked, which is what the rule actually bans.
- UI UX Pro Max design system generator: the system already exists from
  waves 1 and 2. Wave 3 revises its tokens in place, Master plus
  Overrides, instead of regenerating it.
- boraoztunc maximalist backgrounds (gradient meshes, grain, noise):
  the journal is flat paper. Atmosphere comes from type and rules, not
  texture.

## Logic and tests

Logic stays intact. If a defect turns up, fix it with a regression test
that fails on the base. The full suite (`npm test`, 246 passing at base)
and the build must be green before pushing. Typecheck (`npm run
typecheck`) must be green too.

## Detectors and counts

Run on the built output before handoff:

- Impeccable detect: `npx impeccable detect src/`, clear all P0 and P1
  findings. 62 rules.
- Unslop detect: the detector in
  `~/.agents/skills/unslop-anything/scripts/detect.js`, 33 rules, clear
  its findings.
- Uizze slop count per screen: accent hues, radii outside the scale,
  emoji in nav or buttons, brand-less gradients, duplicate labels for one
  action, glass surfaces, mixed grey families. Target zero on every
  count, one accent hue.
- Hallmark sloplint: `node <skill-dir>/scripts/sloplint.mjs <output>
  --render`, fix every FAIL, fix or waive every REFLEX.
- better-interface review per screen, findings ranked HIGH to LOW with
  file and line.

## Screenshots

Every screen at 1440 and 390, before and after where the layout changed.
Saved under `docs/redesign/wave3/screenshots/` in the working copy.
PNGs stay local only; the snapshot push is UTF-8 text only, so they are
never pushed. Headless Chrome on this VM cannot reach external HTTPS, so
render with `file://` plus `/opt/meta-chromium/chrome` and the WebGL
policy file, or the Playwright render audit at
`/opt/muse/assets/artifacts/scripts/render_audit.mjs`. For app screens,
run the app locally and screenshot the running app.

## Push

Commit directly to main with a natural human-written commit message. No
pull request; that is Siva's standing rule for his own projects. Run the
secret scan (`~/workspace/push-helper/scan_secrets.py`, newline-delimited
paths) before pushing. The push manifest for github push-files needs
NUL-delimited paths ending in NUL. Read `~/workspace/push-helper/` for
the drivers. After pushing, verify the new main head live with the GitHub
connector CLI and confirm the commit is head.

## Actuals

Filled in when the work is done. Nothing here is claimed before it is
verified.

- New main head SHA (verified live): f15edee771418fe35378a433044ff120218b53fb.
- Tests: base 246 passing. After wave 3: 246 passing, 0 failing, full
  suite run 1 Dec 2026 after the final edit. One test was updated in the
  same change: `tests/assessment-failure.test.cjs` now accepts the
  spacing token `var(--space-16)` as well as the literal `64px` in the
  mobile shell clearance assertion, because the value is identical
  (64px) and the design system requires the token. No test was weakened:
  the assertion still requires exactly 64px of bottom clearance plus
  the safe area.
- Build: green, `npm run build` 1 Dec 2026 (final build 3m 45s under
  load, dist 351.66 kB index, 365.12 kB pdf). Typecheck: green,
  `npm run typecheck` exit 0.
- Impeccable detect: `src/` scan 0 findings. URL scan of all 9 routes
  on the running app, 1 Dec 2026: 0 errors, 0 fixable warnings. Every
  route reports one warning, cream-palette, waived because the brief
  pins the warm paper palette (see Rules not applied). Fixed and
  re-verified: side-tab on Hiring (pipeline strip now square), 3
  undersized-ui-text on Quiz (labels raised to `--text-xs`), 2
  line-length on Privacy (measure 65ch to 55ch), 1 straggler on Resume
  (list items use `text-wrap: pretty`).
- Unslop detect (33 rules): 0 findings in 74 files, 1 Dec 2026.
  First run found 11, all fixed.
- Hallmark sloplint: clean, 0 FAIL, 0 REFLEX, 0 WARN across 44 files,
  1 Dec 2026. First run had 11 FAIL (missing Hallmark stamps, raw
  spacing lengths); fixed with stamps on all 5 CSS files and 213
  spacing values converted to `--space-*` tokens.
- Slop counts per screen, every screen the same: 1 accent hue (rust,
  danger red in the same family), 0 radii outside the scale (all 4px,
  0 for hairline panels, 9999px for pills), 0 emoji in nav or buttons,
  0 gradients, 0 duplicate labels for one action (the masthead and
  mobile nav share labels by design, one nav per width), 0 glass
  surfaces, 0 mixed grey families (warm ramp only).
- Screenshots: 36 in `docs/redesign/wave3/screenshots/`, 9 routes
  (hiring, dashboard, resume, interview, roadmap, quiz, auth, privacy,
  missing) at 1440 and 390, before (base `da28a4fb` on port 4184) and
  after (wave 3 on port 4183). No horizontal overflow on any shot.
  Local only, never pushed.
- Logic defects found and fixed: none in app logic. Two layout defects
  found by detectors and fixed: sub-11px UI text (75 values raised to
  `--text-xs`) and the top bar search control wrapping at 1440 (nowrap).
  One test assertion updated as noted above; the behaviour it guards
  is unchanged.
- Rules not applied beyond the list above: Impeccable cream-palette
  warning on all 9 routes, waived with the brief as the reason.

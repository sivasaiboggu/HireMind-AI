# Wave 6 polish: HireMind-AI

Wave 5 is the base; this wave polishes on top of it and does not redesign.
Character kept and deepened: "The hiring manager's desk", paper and
light, botanical editorial.

## Direction

Product: a hiring manager's desk and a job seeker's prep table in one app:
review applications, check a resume against a role, rehearse interviews,
and plan study.

Character: paper, ink, forest. Deliberate, quiet, a little warm.

World: a desk in the morning: a stack of resumes, a ruled ledger, a pencil,
a small plant at the corner, and now one arched window over the desk with
lamplight inside it.

Moments: the resume score sheet, the one bright element in a mint wash
with big serif numerals; the readiness sheet on the overview; the arched
window on the sign-in page, lamplight glowing inside it while the headline
rises word at a time.

Signature: index-card rows with hairline rules, a double rule on the
interview agenda, the readiness sheet, and the small sprig carried inside
the arch window as the desk plant.

Scrolltide layer (Siva, 1 Dec 2026): the botanical template from
scrolltide.co. Cream editorial, serif display type with one forest-italic
accent word, quiet chrome, one small sprig drawn in code on the sign-in
page. No red accent imported, no new font files, no generated image.

## Audit (wave 6, from the wave-5 AFTER screenshots, 8 routes at 1440 and 390)

Verdict: light slop, mostly polish. Wave 5 left a clean paper desk; what
remained was small and exact.

- Surfaces and color: no gradients, glows, blobs or extra hues anywhere.
  The red and green of the Original and Suggested rewrite labels and the
  HIGH, MEDIUM and LOW priority colors in the improvement checklist stay,
  because there they mean something. The dark theme was only checked
  against token values in wave 5 (worst pair 4.57:1, muted on hover, light
  theme) and was never rendered. Rendered this wave and audited as its own
  screen; see the dark renders below.
- Type: weights are 400, 500 and 600 only. The dashboard figures did not
  read like a hiring desk yet: the score ledger numerals were 500 weight
  at 1.5rem in a tight hairline strip, and the hiring stage numerals were
  500 weight. A desk ledger sets its figures bold and gives them room.
  Numbers are tabular where they sit in a column.
- Icons: one lucide set, 1.5 stroke, one global rule. Nothing to fix.
- Spacing: the sign-in page left a large empty band of paper below the
  sprig, about a third of the page. The sprig did not earn its place; it
  read as decoration parked in empty space. The dashboard stat cells were
  tight (12 to 16px padding) for the page's main figures.
- Copy: no exclamation marks, no greeting headline, no hype words, no
  unverified claims. One trailing-period fault: the four auth titles all
  ended with a period ("Sign in.", "Create an account.", "Check your
  email.", "Continue as a guest."), and headlines end without a period.
  The dashboard subhead uses the first name in a plain sentence, kept.
- Components: three underline tab controls existed where the samuelbushii
  pill segmented control belongs: dashboard Saved work (Resumes,
  Interviews, Study plans), interview format (Full interview, Single
  round), quiz practice mode (Coding problems, Interview questions). The
  score ledger and the hiring stage strip were hairline-ruled strips, not
  cards; the card language calls for bold tabular numerals and generous
  white space.
- Layout: first screens are composed, no dead bands except the auth page
  below the sprig. No footer surface exists except the auth footer link
  and the privacy page.
- Motion: one curve everywhere, cubic-bezier(0.22, 1, 0.36, 1). Checked
  against the easing references this wave: it is the standard easeOutQuint,
  the canonical entering curve, and the same curve the PinUI hero uses.
  No better feel found; exactly one curve is kept. The speaking pulse and
  voice pulse are tied to live speech and stay.
- Visuals: the auth page had no moment beyond the small sprig. Grown this
  wave into the one framed arch illustration (PinUI Storybook Hero, in
  code): one tall arch, a glowing room inside it, the headline rising word
  at a time out of a mask, gentle float that settles, windows flickering
  softly and then staying lit, CSS animation only, reduced-motion support.
  The arch is one illustration, not a new page structure; the auth flow is
  untouched.

## What changed, pass by pass

Pass 1, spacing. Score ledger cells go from 12px 8px to 20px 16px (24px
at 900px and up). Hiring stage cells go from 12px 8px to 16px 12px (20px
at 640px and up, 24px inline at 950px and up). The arch takes the empty
band on the sign-in page, 32px below the feature list.

Pass 2, color. The auth footer takes the antique sepia editorial
treatment: a sepia wash background with a double rule above it and sepia
ink text, on the footer chrome only. New tokens --sepia-wash and
--sepia-ink in both themes (light #F1E9D8 / #5C4A2E, dark #2E2820 /
#C9B48A). Nothing else in the palette moves.

Pass 3, icons. Nothing to fix: one lucide set at 1.5 stroke already.

Pass 4, copy. The four auth titles lose their trailing periods: "Sign
in", "Create an account", "Check your email", "Continue as a guest".
No other copy changes. No test asserts these strings.

Pass 5, type. Score ledger numerals are 600 weight at 1.75rem, tabular.
Hiring stage numerals are 600 weight, tabular. Quiz difficulty numerals
are tabular. Weights stay 400, 500 and 600 only.

Pass 6, layout. The arch illustration sits in the sign-in intro column
below the feature list, where the sprig was. The three tab controls become
pill segmented controls. No section order or feature changes anywhere.

Pass 7, details. The pill segmented control: an elevated pill container
with 4px padding, buttons at 36px with pill radius, the selected segment
filled ink with paper text (light: ink #1D1A17 fill, paper #FAF7F2 text;
dark: ink #F4EEE3 fill, base #211D18 text). Nested radius holds: pill
buttons inside the pill container.

Pass 8, visuals. The arch, drawn in code in Auth.tsx: one tall arch
(200 by 288) with a double frame, a lamplit room inside it, two windows
with mullions, a desk with a lamp, a stack of papers, and the wave-5
sprig redrawn as the desk plant. No generated image, no new font files,
no new page structure.

Pass 9, motion. Still exactly one easing curve, cubic-bezier(0.22, 1,
0.36, 1), checked against the easing references (easeOutQuint, the
canonical entering curve; no better feel found). The headline rises word
at a time out of a mask (400ms, 50ms stagger, three words). The arch
settles after one gentle rise (2400ms, ends at rest) and the windows
flicker softly and then stay lit (1800ms, second window delayed 500ms).
Nothing loops. Reduced motion stops the arch, the flicker and the word
rise, and everything renders in its final state.

## Palette

Light theme. Paper #FAF7F2, surface #FFFFFF, elevated #F4EFE5, hover
#EEE8DB, ink #1D1A17, secondary #57503F, muted #6E675E, forest
#1E4D3B, forest strong #153627, forest soft #DCE6DD, mint wash #E2ECE6,
danger #9E2B1E, warning #7C4A12, sepia wash #F1E9D8, sepia ink #5C4A2E.

Dark theme. Base #211D18, surface #2B2620, elevated #35302A, hover
#3E382F, ink #F4EEE3, secondary #CFC4B0, muted #B3A78F, sage #8FBFA9,
sage strong #A9D2BC, sage soft #3A5548, mint wash #2F4A3E, danger
#F0A297, warning #D9B36A, sepia wash #2E2820, sepia ink #C9B48A.

Contrast, measured from the token values (WCAG ratio, 4.5:1 or better
required). Light: ink on paper 16.21, secondary on paper 7.49, muted
on paper 5.22, muted on hover 4.57 (tightest pair in the app), secondary
on white 8.00, muted on white 5.58, paper on forest 9.01, paper on
forest strong 12.37, forest on paper 9.01, forest on mint wash 7.97,
danger on paper 6.97, warning on paper 6.91, sepia ink on sepia wash
7.03, paper on ink (selected pill segment) 16.21. Dark: ink on base
14.51, secondary on base 9.71, muted on base 7.05, muted on surface
6.31, base on ink (selected pill segment) 14.51, sage on base 8.13,
danger on base 8.23, warning on base 8.46, sepia ink on sepia wash
7.20.

## Type

Fraunces is the only family, loaded as embedded woff2 (normal and
italic). Weights: 400 for body, 500 for headings and display, 600 for
emphasis only, which now includes the dashboard and hiring figures.
Letter-spacing: -0.02em generally, -0.03em for display headings and the
readiness numeral. Display line-height 1.02, body 1.6. Numbers use
tabular figures where they sit in a column.

## Motion

One curve: cubic-bezier(0.22, 1, 0.36, 1). Durations: 120ms for quick
hover and press, 300ms standard, 180ms for bar fills, 400ms for toasts
and the headline word rise, 1800ms for the window flicker (once),
2400ms for the arch settle (once). One entrance on load: a short fade
and rise, 50ms per row, six rows maximum. The loader turns at 800ms per
rotation. Reduced motion stops the spinner, the entrances, the arch, the
flicker and the word rise.

## Tests and verification

Full suite: 246 pass, 0 fail before the changes; 246 pass, 0 fail
after. Typecheck clean before and after. Build clean before and after.
No test assertion was changed or weakened.

Screenshots: 16 after (8 routes at 1440 by 900 and 390 by 844, full
page, zero horizontal overflow at either width), plus 4 dark-theme
renders (dashboard, sign-in, resume, hiring at 1440) and 2
reduced-motion renders (sign-in, dashboard at 1440), all in
docs/redesign/wave6/screenshots/ (local-only, never in a push manifest).
Method: the production build served over file:// and rendered with
headless Chrome via CDP, with seeded guest data (one saved resume, one
roadmap for Frontend engineer, four candidates in the hiring register,
one scheduled interview for Priya Nair on Dec 2, 2026 at 4:06 PM). The
seed is the same before and after, so the shots are comparable, with one
honest difference: the seeded resume now scores 70 (ATS) and 67
(overall) where wave 5 recorded 78, because the seed file is regenerated
from the current local-audit code and that is what the current code
scores; the UI is unchanged by it. Known seed artifacts, not UI bugs:
the seeded interview does not count in the dashboard totals, and the
resume breakdown shows Sections 100/100 (7 of 7 sections present) in
this seed, where wave 5 recorded 0 of 25 because its seeded analysis
carried no resume text.

Checked in the after shots: the arch and its lamplit room on the
sign-in page in light and dark, the headline fully risen, the sepia
footer with its double rule, the pill segmented controls on dashboard,
interview and quiz (selected segment filled ink with paper text), the
bold tabular ledger and stage numerals with roomier cells, the dark
theme as its own screen (sage frame and amber windows in the arch, light
pill with dark text on dark), and the reduced-motion renders (headline
and arch in their final state, no motion). The fixed bottom nav appears
mid-page in full-page 390px captures; that is a stitching artifact, not
a defect.

The live speech pulse was not tested in a real call. What was verified
without a call: the six pulse bars render only when the interviewer is
speaking, the voicePulse keyframes are in the built CSS, and a static
render of the built CSS shows the pulse animating (scaleY 1.205 to
1.246 across samples 150ms apart). The live-speech binding itself still
awaits a real call.

Easing check: cubic-bezier(0.22, 1, 0.36, 1) confirmed against the
easing references as the standard easeOutQuint, the canonical entering
curve and the same curve the PinUI hero uses. No refinement was needed;
exactly one curve is kept.

## Files changed

src/pages/Auth.tsx (arch illustration, headline word rise, auth title
periods), src/styles/globals.css (score ledger spacing and weight, pill
segmented control, arch and headline-rise rules with keyframes and
reduced-motion support, sepia tokens and footer treatment),
src/styles/hiring.css (stage cell padding, stage numeral weight and
tabular figures), src/pages/QuizPractice.tsx (tabular difficulty
numerals).

## Scenic image prompt (for a future landing moment, not built)

A quiet morning photograph of a hiring manager's desk, shot from above
at a slight angle: a small stack of printed resumes with a pencil across
the top sheet, a ruled paper ledger open beside it, a small potted plant
at the corner, soft window light, cream paper and warm ink tones with
one deep forest-green folder. Muted, natural color, no people, no text
legible on the pages, no gradients, no glow. The image is a scenic
ground for a serif headline, not a product screenshot.

## Credit

Design method: unslop by Damir Sokolovsky, https://github.com/heydamir/unslop
(CC BY 4.0).

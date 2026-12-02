# Wave 7 redesign: HireMind-AI

Signature Studio, steps 1 to 10, on top of the wave-6 polish. The look
sheet is `look-sheet.md` at the project root. This wave is a redesign,
not a new build: every feature, all content and the section order stay.
Only the feeling, the hero, the look, the movement and the words change.

## Direction

Product: a hiring manager's desk and a job seeker's prep table in one
app: review applications, check a resume against a role, rehearse
interviews, and plan study.

Signature Idea: This product feels like a hiring manager's desk in a
quiet office at the end of the day, so everything looks and moves like
cream paper, forest ink and lamplight through an arched window.

Character: paper, ink, forest. Deliberate, quiet, a little warm, and
now slower and more cinematic than before.

World: a desk at the end of the day: a stack of resumes, a ruled
ledger, a pencil, a small plant at the corner, and one arched window
over the desk with lamplight inside it and dusk outside it.

Moments: the arched window on the sign-in page, now a full dusk scene;
the readiness sheet on the overview, now crowned with a double rule;
the resume score sheet, the one bright element in a mint wash with big
serif numerals.

Signature: index-card rows with hairline rules, a double rule on the
interview agenda and now on the readiness sheet, pill buttons
everywhere, and the small sprig carried inside the arch window as the
desk plant.

## Audit (wave 7, from the wave-6 AFTER screenshots, 8 routes at 1440 and 390, plus the dark and reduced-motion renders)

Verdict: light slop, mostly a redesign brief. Wave 6 left a clean paper
desk; what remained was exact and small.

- Surfaces and color: no gradients, glows, blobs or extra hues
  anywhere. The red and green of the Original and Suggested rewrite
  labels and the HIGH, MEDIUM and LOW priority colors in the
  improvement checklist stay, because there they mean something.
- Type: weights are 400, 500 and 600 only, and the ledger figures were
  meant to be 600 weight at 1.75rem, but a later rule in globals.css
  set the score ledger numerals back to 1.5rem, so the wave-6 README
  described a size the page never showed. Fixed this wave.
- Corners: the ledger records pill buttons at 36px radius, but only
  the segmented tab buttons were pill. Every other button sat at 8px.
  Fixed this wave: all buttons are pill now.
- Icons: one lucide set, 1.5 stroke, one global rule. Nothing to fix.
- Spacing: the sign-in arch was 200 by 288 and sat in a large empty
  band of paper below the feature list. It read as a small picture
  parked in empty space, not as the room the product lives in.
- Copy: no exclamation marks, no greeting headline, no hype words, no
  unverified claims. Three trailing-period faults on short strings:
  the error page title "This page couldn't load.", the missing page
  title "Page not found.", and the new arch caption. Four technical
  spots in plain sight: the local resume check note ("in your
  browser", "Connect a Google AI key"), the interview setup checkbox
  ("simulated interviewer"), the key dialog ("Connect Google AI",
  "HireMind's AI features"), and the interview error ("Google AI
  key").
- Components: the readiness sheet was the one signature piece on the
  overview and carried no mark of it. It now carries the double rule
  the interview agenda already had.
- Layout: first screens are composed, no dead bands except the auth
  page below the arch. No footer surface exists except the auth footer
  link and the privacy page.
- Motion: one curve everywhere, cubic-bezier(0.22, 1, 0.36, 1). The
  drama of this project is slow staging, and the staging was quick:
  the headline rose in 400ms with 50ms gaps, the arch settled in
  2400ms. Slowed this wave; the curve itself is unchanged.
- Visuals: the arch showed a flat mint room with brown window blocks.
  No sky, no dusk, no pencil, no second paper stack. Grown this wave
  into a dusk scene.

## What changed, pass by pass

Pass 1, look sheet. `look-sheet.md` written at the project root from
the brief anchors, with the ledger check in Step 4: this row keeps its
own identity and shares Dramatic and cinematic with AuditMind only,
differing on accent, font, corners and hero placement.

Pass 2, hero. The arch grows from 200 by 288 to 264 by 380 and the
scene inside it deepens: a dusk sky band clipped to the arch with
three small stars, taller windows with finer mullions, a lamp with a
glow that fades in once, a pencil across the paper stack, a second
paper stack, and the sprig as the desk plant. A caption sits under the
arch: "The office at the end of the day". The auth flow is untouched.

Pass 3, corners. All `.button` elements take the 36px pill radius from
the look sheet. Icon controls and the search control keep the 8px
control radius. The pill segmented controls are unchanged.

Pass 4, type. The later `.score-ledger dd` override at 1.5rem is
removed, so the ledger numerals are 600 weight at 1.75rem with tabular
figures, as wave 6 intended.

Pass 5, signature piece. The readiness sheet gains a double forest
rule on top, the same double rule the interview agenda already
carries. Nothing else on the dashboard moves.

Pass 6, copy. The local resume check note now says the check ran on
the user's own copy and to connect a key for rewritten lines and
fuller notes. The interview setup checkbox says "Show and hear the
interviewer". The key dialog is titled "Connect your key" and speaks
of a free key from Google, with the Google AI Studio link kept as the
real destination. The interview error says to check the connection or
the saved key. The two PageHeading titles and the arch caption lose
their trailing periods. No test asserts any of these strings.

Pass 7, motion. The headline word rise slows to 600ms with 90ms gaps,
the arch settle to 2800ms, the window flicker to 2000ms, and the lamp
glow fades in once over 2000ms after a 400ms delay. Exactly one curve
is kept, cubic-bezier(0.22, 1, 0.36, 1). Reduced motion stops the
arch, the flicker, the glow and the word rise, and everything renders
in its final state. The speaking pulse, voice pulse, spinner and score
count-ups are unchanged.

Pass 8, tokens. `src/styles/tokens.json` motion maxMs moves from 400
to 600 to match the new word rise. No color token changes, so the
contrast table in that file is unchanged.

## Palette

Light theme. Paper #FAF7F2, surface #FFFFFF, elevated #F4EFE5, hover
#EEE8DB, ink #1D1A17, secondary #57503F, muted #6E675E, forest
#1E4D3B, forest strong #153627, forest soft #DCE6DD, mint wash
#E2ECE6, danger #9E2B1E, warning #7C4A12, sepia wash #F1E9D8, sepia
ink #5C4A2E.

Dark theme. Base #211D18, surface #2B2620, elevated #35302A, hover
#3E382F, ink #F4EEE3, secondary #CFC4B0, muted #B3A78F, sage
#8FBFA9, sage strong #A9D2BC, sage soft #3A5548, mint wash #2F4A3E,
danger #F0A297, warning #D9B36A, sepia wash #2E2820, sepia ink
#C9B48A.

Contrast, measured from the token values (WCAG ratio, 4.5:1 or better
required). Light: ink on paper 16.21, secondary on paper 7.49, muted
on paper 5.22, muted on hover 4.57 (tightest pair in the app),
secondary on white 8.00, muted on white 5.58, paper on forest 9.01,
paper on forest strong 12.37, forest on paper 9.01, forest on mint
wash 7.97, danger on paper 6.97, warning on paper 6.91, sepia ink on
sepia wash 7.03, paper on ink (selected pill segment) 16.21, forest on
sepia wash (arch stars) 7.98. Dark: ink on base 14.51, secondary on
base 9.71, muted on base 7.05, muted on surface 6.31, base on ink
(selected pill segment) 14.51, sage on base 8.13, danger on base 8.23,
warning on base 8.46, sepia ink on sepia wash 7.20, sage on sepia wash
(arch stars) 7.08, base on sage (primary pill button) 8.13.

## Type

Fraunces is the only family, loaded as embedded woff2 (normal and
italic). Weights: 400 for body, 500 for headings and display, 600 for
emphasis only, which includes the dashboard and hiring figures.
Letter-spacing: -0.02em generally, -0.03em for display headings and
the readiness numeral. Display line-height 1.02, body 1.6. Numbers use
tabular figures where they sit in a column.

## Motion

One curve: cubic-bezier(0.22, 1, 0.36, 1). Durations: 120ms for quick
hover and press, 300ms standard, 180ms for bar fills, 400ms for
toasts, 600ms for the headline word rise with 90ms gaps, 2000ms for
the window flicker (once) and the lamp glow fade-in (once), 2800ms
for the arch settle (once). One entrance on load: a short fade and
rise, 50ms per row, six rows maximum. The loader turns at 800ms per
rotation. Reduced motion stops the spinner, the entrances, the arch,
the flicker, the glow and the word rise.

## Step 9 self-tests

Seven tests, from the finished after shots. Cover: hide the logo and
name, the arch desk scene still reads as a hiring office. Swap: the
page could not belong to another product by changing the words, the
desk scene is hiring specific. Squint: one clear thing per screen,
headline plus arch on sign in, readiness sheet on the overview, stage
strip on hiring. Five-second: a stranger sees "Hire and prepare" and
the guest button at once. Memory: the arched window. Neighbor: forest
plus Fraunces plus pill plus the sign-in arch stands apart from the
other ten projects. Honesty: every number is the seeded real audit,
70 ATS and 67 overall, and no quote or logo is invented.

Scores out of 10: Idea 9, Hero 9, Look 9, Movement 8, Words 9, Ease
of use 9, Phone feel 8. Nothing below 8, so nothing was reworked after
scoring.

## Tests and verification

Full suite: 246 pass, 0 fail before the changes; 246 pass, 0 fail
after. Typecheck clean before and after. Build clean before and after.
No test assertion was changed or weakened.

Screenshots: 22 after (8 routes at 1440 by 900 and 390 by 844, full
page, zero horizontal overflow at either width), plus 4 dark-theme
renders (dashboard, sign-in, resume, hiring at 1440) and 2
reduced-motion renders (sign-in, dashboard at 1440), all in
docs/redesign/wave7/screenshots/ (local-only, never in a push
manifest). Method: the production build served over file:// and
rendered with headless Chrome via CDP
(`scratch/wave7-shots.mjs`, Chrome launched with TZ Asia/Kolkata so
interview times render in IST), with seeded guest data (one saved
resume, one roadmap for Frontend engineer, four candidates in the
hiring register, one scheduled interview for Priya Nair on Dec 2,
2026 at 4:06 PM). The seed is the same before and after, so the shots
are comparable, with two honest differences from the wave-6 seed: the
roadmap and the hiring register are rebuilt from scratch in the
wave-7 shot script (same visible values, same dates), and the
dashboard Recent activity order shows Resume reviewed above Study
plan made this wave, where wave 6 showed the reverse, because both
records carry the same timestamp and the order is not part of the UI.

Checked in the after shots: the enlarged dusk arch and its caption on
the sign-in page in light, dark and reduced motion, the headline fully
risen, the pill buttons on every route, the bold tabular ledger
numerals at 1.75rem, the double rule on the readiness sheet, the
plain-words local check note and interview checkbox, the dark theme as
its own screen (sage frame and amber windows in the arch, light pill
with dark text on dark), and the reduced-motion renders (headline and
arch in their final state, no motion). The fixed bottom nav appears
mid-page in full-page 390px captures; that is a stitching artifact,
not a defect.

The live speech pulse was not tested in a real call. What was verified
without a call: the voicePulse keyframes are in the built CSS. The
static render check wave 6 ran (pulse bars animating across samples)
was not re-run this wave, so the live-speech binding itself still
awaits a real call.

Easing check: the one curve is unchanged from wave 6,
cubic-bezier(0.22, 1, 0.36, 1), the standard easeOutQuint and the
same curve the PinUI hero uses. The drama this wave comes from slower
staging on that curve, not from a new curve.

## Unslop final cleanup pass

Light slop only. The pass found three trailing periods on short
strings (the two PageHeading titles and the arch caption) and fixed
them. Everything else on its checklist already held: 4px scale, one
ramp, one accent, lucide at 1.5 stroke, no emoji, no exclamation
marks, no gradients or glows, tabular numerals, visible focus, one
curve, no looping motion except the live speech pulse and the loader.
Two deliberate divergences, where the look sheet wins over unslop as
Signature Studio requires: buttons are 36px pill (the ledger anchor
for this project) rather than unslop's 8 to 10 control radius, and
headlines keep one italic accent word rather than unslop's no-italic
rule. Both are this project's signature, not leftovers.

## Files changed

look-sheet.md (new), src/pages/Auth.tsx (larger dusk arch scene,
caption), src/styles/globals.css (pill buttons, arch and word-rise
timings, lamp glow, readiness double rule, ledger numeral size),
src/styles/tokens.json (motion maxMs 400 to 600), src/App.tsx
(headline periods), src/pages/ResumeAnalyzer.tsx (plain-words local
check note), src/components/interview/SetupForm.tsx (plain-words
checkbox), src/components/layout/GoogleAIKeyConnect.tsx (plain-words
key dialog), src/pages/InterviewPractice.tsx (plain-words error).
scratch/wave7-shots.mjs is a local-only render script and is not part
of the shipped change set.

## Credit

Design method: unslop by Damir Sokolovsky, https://github.com/heydamir/unslop
(CC BY 4.0). Signature Studio direction per look-sheet.md.

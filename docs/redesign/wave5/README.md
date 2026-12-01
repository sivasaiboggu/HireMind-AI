# Wave 5 redesign: HireMind-AI

## Direction

Product: a hiring manager's desk and a job seeker's prep table in one app:
review applications, check a resume against a role, rehearse interviews,
and plan study.

Character: paper, ink, forest. Deliberate, quiet, a little warm.

World: a desk in the morning: a stack of resumes, a ruled ledger, a pencil,
a small plant at the corner.

Moments: the resume score sheet, the one bright element in a mint wash with
big serif numerals; the readiness sheet on the overview; the auth page
headline with an italic accent word and one small drawn sprig.

Signature: index-card rows with hairline rules, a double rule on the
interview agenda, and the readiness sheet.

Scrolltide layer (Siva, 1 Dec 2026): the botanical template from scrolltide.co.
Cream editorial, serif display type with one forest-italic accent word,
quiet chrome, one small sprig drawn in code on the sign-in page. No red
accent imported, no new font files, no generated image. The scenic ground
for a future landing moment is described in the prompt at the end of this
record, not built on the page.

## Audit (wave 5, before shots)

Verdict: light slop. The wave-4 character was sound; the faults were
small and many, and they were all in the details.

Color: the resume breakdown bars used a score traffic light (green 80 and
up, ink 60 and up, red under 60). The roadmap "Your gap" numbers and bars
were red, though a gap is not an error. The quiz difficulty counts were a
green, ink and red traffic light with Hard in red.

Type: too many weights (480, 500, 520, 550, 600, 650, 700, 800 across
styles and inline styles). Display tracking was tighter than the token
cap (overview h1 -0.055em, hiring lede -0.057em, editorial h1 -0.04em,
readiness numeral -0.06em). The overview h1 line-height was 0.96, below
the 1.02 to 1.08 hero range. Body line-height was 1.7, loose for UI copy.

Icons: lucide sizes varied from 10 to 24. The default stroke was 2, not
the 1.5 the skill wants.

Spacing: nearly all on the 4px scale. Off-scale: register search icon at
top 14px, stage label padding asymmetric (2px 8px 0), brand mark 26px at
390px.

Copy: one exclamation mark in UI text (the mic-muted toast). No greeting
headline, no hype words, no unverified claims.

Components: the panel radius was 4px while it holds 8px-radius controls.
The auth guest card stretched to full column height and left a large
empty bottom. The dashboard "Set your target role" panel was a heavy
beige box with a dark border.

Motion: easing was the Material curve cubic-bezier(0.2, 0, 0, 1), stored
as --ease-out, not the unslop curve. A second unused curve --ease-in-out
was defined. Entrances ran 240ms, below the 300 to 500ms entrance range.
List delay was 70ms, above the 40 to 60ms range. The busy spinner turned
at 240ms per rotation, frantic for a loader.

Fonts: the built CSS referenced fonts/fraunces-latin.woff2 and
fonts/fraunces-italic-latin.woff2, which did not exist in the repo or in
dist, so the deployed app fell back to Georgia. Fixed as part of this
wave (see below).

## What changed, pass by pass

Pass 1, spacing. Register search icon top 14px to 12px. Stage label
padding 2px 8px 0 to symmetric 4px 8px. Brand mark 26px to 24px at 390px
and below.

Pass 2, color. Score bars now use one neutral forest fill at every
score; the bar length already says how high the score is. Roadmap gap
numbers are ink and gap bars are the neutral border color, not red.
Quiz difficulty counts are all ink, not a traffic light. The semantic
colors stay only where they mean something: the red and green of the
Original and Suggested rewrite labels, and the HIGH, MEDIUM and LOW
priority colors in the improvement checklist.

Pass 3, icons. Sizes normalized to 16 (inline) and 18 (row and action)
across Hiring, ResumeAnalyzer, Dashboard, SetupForm, GoalSetup, Layout,
ResumeUploader, FeedbackPanel, QuestionCard, KeywordCloud, ResourceLinks,
QuizPractice and InterviewPractice. A global rule sets lucide
stroke-width to 1.5. The 48px Terminal glyph in the interview call room
is a large display glyph and was left alone. The ProgressRing size prop
is a component size, not an icon.

Pass 4, copy. The mic-muted toast lost its exclamation mark. Nothing
else in the copy needed changing.

Pass 5, type. Weights are now 400, 500 and 600 only. All 600, 650, 700
and 800 weights in styles and inline styles moved to 500 or 600; 600 is
kept only for emphasis (current nav item, strong and b) and for the
small label weights that need it. Letter-spacing is capped at -0.02em,
-0.03em for the big display headings and the readiness numeral. Display
line-heights are 1.02, the readiness numeral is 1, and body line-height
is 1.6. The readiness numeral is larger (text-4xl) and lighter (500).

Pass 6, layout. The auth guest card no longer stretches to full column
height; it hugs its content. The "Set your target role" panel is now
the plain surface color with a hairline border, not a heavy beige box.
Found in the after review: real Fraunces runs wider than the Georgia
fallback, so the centred masthead nav touched the search control at
1440px. Nav link padding at 1050px and up went from 12px to 8px, which
restores a clear gap.

Pass 7, details. Panel radius is 12px, matching the controls it holds.
The primary button hover is now a deeper forest background instead of
an inset ring.

Pass 8, visuals. The auth headline is "Hire and prepare" with prepare
in forest italic; the overview headline is "Career overview" with
overview in forest italic. One small sprig is drawn in code (an inline
SVG stem with three leaves and a bud, about 48 by 96, forest) below the
feature list on the sign-in page. No generated images and none needed:
the moments are the resume score sheet and the readiness sheet.

Pass 9, motion. One easing curve everywhere: cubic-bezier(0.22, 1, 0.36, 1).
The unused --ease-in-out is gone. The standard duration is 300ms. List
entrances delay 50ms per row, capped at six items. The busy spinner
turns at 800ms per rotation. Entrances are a short fade and rise, once,
on load only. The speaking pulse and voice pulse are tied to live speech
and stay. No looping decoration, no transition-all, no hover scale on
cards.

Font fold-in (unpushed wave-4 follow-up, commit 1c49537 in the wave-4
workdir). The two Fraunces woff2 files are now embedded as base64 data
URIs in src/styles/editorial.css, so the app renders real Fraunces
without font files. Verified: 0 URL references to font files in the
source CSS, 2 data-URI fonts in the built CSS, and the decoded bytes
match the woff2 files by sha256. The four orphaned Newsreader files
still sit in src/assets/fonts/ and are listed for remote deletion in
the handoff, not deleted here: newsreader-latin.woff2, newsreader.woff2,
newsreader-OFL.txt, OFL-Newsreader.txt.

## Palette

Light theme. Paper #FAF7F2, surface #FFFFFF, elevated #F4EFE5, hover
#EEE8DB, ink #1D1A17, secondary #57503F, muted #6E675E, forest
#1E4D3B, forest strong #153627, forest soft #DCE6DD, mint wash #E2ECE6,
danger #9E2B1E, warning #7C4A12.

Dark theme. Base #211D18, surface #2B2620, elevated #35302A, hover
#3E382F, ink #F4EEE3, secondary #CFC4B0, muted #B3A78F, sage #8FBFA9,
sage strong #A9D2BC, sage soft #3A5548, mint wash #2F4A3E, danger
#F0A297, warning #D9B36A.

Contrast, measured from the token values (WCAG ratio, 4.5:1 or better
required). Light: ink on paper 16.21, secondary on paper 7.49, muted
on paper 5.22, muted on hover 4.57 (tightest pair in the app), secondary
on white 8.00, muted on white 5.58, paper on forest 9.01, paper on
forest strong 12.37, forest on paper 9.01, forest on mint wash 7.97,
danger on paper 6.97, warning on paper 6.91. Dark: ink on base 14.51,
secondary on base 9.71, muted on base 7.05, muted on surface 6.31,
ink on sage 8.41, ink on sage strong 10.42, sage on base 8.13, danger
on base 8.23, warning on base 8.46.

## Type

Fraunces is the only family, loaded as embedded woff2 (normal and
italic). Weights: 400 for body, 500 for headings and display, 600 for
emphasis only. Letter-spacing: -0.02em generally, -0.03em for display
headings and the readiness numeral. Display line-height 1.02, body
1.6. Numbers use tabular figures where they sit in a column.

## Motion

One curve: cubic-bezier(0.22, 1, 0.36, 1). Durations: 120ms for quick
hover and press, 300ms standard, 180ms for bar fills, 400ms for toasts.
One entrance on load: a short fade and rise, 50ms per row, six rows
maximum. The loader turns at 800ms per rotation. Reduced motion stops
the spinner and the entrances.

## Tests and verification

Full suite: 246 pass, 0 fail before the changes; 246 pass, 0 fail
after. Typecheck clean before and after. Build clean before and after.
No test assertion was changed or weakened; the only copy change with a
test nearby (the mic toast) is not asserted by any test.

Screenshots: 16 before and 16 after, 8 routes at 1440 by 900 and 390
by 844, full page, no horizontal overflow at either width. Method: the
production build served over file:// and rendered with Playwright, with
seeded guest data (one saved resume scored 78, one roadmap for
Frontend engineer, four candidates in the hiring register). The seed
is the same before and after, so the shots are comparable. Known seed
artifacts, not UI bugs: the seeded interview does not count in the
dashboard totals, and the resume breakdown shows Sections 0 of 25
because the seeded analysis carries no resume text.

Checked in the after shots: the italic accent words on auth and
overview, the drawn sprig, the compact guest card, the single forest
score bars, the neutral roadmap gap rows, the larger readiness numeral,
the 12px panel corners, and the fixed topbar gap at 1440px.

Not verified: the dark theme was checked against token values and
contrast ratios only, not rendered in screenshots. Reduced-motion
behavior was not re-rendered in this wave. The live speech pulse was
not tested in a real call.

## Files changed

src/styles/editorial.css (font embedding, editorial h1 weight and
tracking, button background transition), src/styles/globals.css
(spacing, weights, tracking, line-heights, panel radius, primary hover,
role-setup surface, auth-form height, italic accent rule, sprig rule,
motion tokens, spinner speed, nav padding at 1050px and up),
src/styles/hiring.css (lede, stage labels, rank and register weights),
src/styles/animations.css (list delay 70ms to 50ms, slide-in duration),
src/components/ui/ScoreBar.tsx (one neutral fill),
src/components/ui/ProgressRing.tsx, src/components/resume/ScoreBreakdown.tsx,
src/components/resume/SectionFeedback.tsx,
src/components/resume/ImprovementChecklist.tsx,
src/components/resume/KeywordCloud.tsx, src/components/resume/ResumeAnalysis.tsx,
src/pages/LearningRoadmap.tsx (gap colors and weight),
src/pages/QuizPractice.tsx (difficulty counts, badge and score weights),
src/pages/InterviewPractice.tsx (toast copy, icon sizes),
src/pages/Auth.tsx (italic accent word, sprig), src/pages/Dashboard.tsx
(italic accent word), plus icon size normalisation in Hiring,
ResumeAnalyzer, SetupForm, GoalSetup, Layout and ResumeUploader.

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

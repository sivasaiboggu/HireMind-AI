# HireMind-AI look sheet

Wave 11 redesign. This sheet is the only design authority for
this project. Everything on the page obeys it.

## Step 1. The product, in two lines

For a hiring manager at the end of the day, and for a job seeker getting
ready for the next role. Before they open it they feel rushed and unsure
which candidate, or which resume line, to trust. After, they feel calm
and sure of the next step.

It lives where a resume gets marked up by hand: a sheet of paper, a
pink marker, ticks down the margin, one line circled, a note in the
margin that says what to fix next.

## Step 2. Signature Idea

This product feels like a resume marked up by hand, so everything looks
and moves like off-white paper, ink and one pink marker line under the
number that matters.

## Step 3. Look sheet

### Color

Light: paper #F7F7F5, surface #FFFFFF, elevated #EBEBE8, ink #111111,
secondary #555550, muted #5F5F5A, marker pink #D0106F, accent pink
#A30D57, accent strong #7E0A44, pink wash #FADCEC, danger #9E2B1E,
warning #7C4A12, success green #1F6B3A (only where it means pass).

Dark: base #171514, surface #201D1B, elevated #2B2724, ink #F7F7F5,
secondary #CFCAC0, muted #A9A39A, marker pink #F76FAE, pink wash
#3A1E2B, danger #F0A297, warning #D9B36A, success #7CC79A.

One accent only: marker pink in light, lifted pink in dark. Green
appears only where it means a pass, red only where it means a miss.

### Type

Mona Sans for words, IBM Plex Mono for figures and code, both embedded
as woff2 in the CSS, never fetched as a file. Mona Sans weights 400 for
body, 500 for headings and display, 600 for emphasis and figures, 700
for the marked score. One italic accent word per headline, in marker
pink. Numbers that sit in a column use tabular figures. Body measure
about 55ch, line height 1.6.

### Shape

Block. Buttons are 8px radius. Panels are 14px, nested radius holds:
an 8px button inside a 14px panel, a small radius inside a larger one.
Hairline rules divide rows. The readiness sheet and the review scores
carry a double rule. No boxes inside boxes.

### Space

Airy and quick. The 4px scale, generous padding around the page's main
figures, one thing to look at per screen.

### Movement personality

Quick and sure. Exactly one curve everywhere:
cubic-bezier(0.22, 1, 0.36, 1). The marker stroke draws itself once on
load and then stays still. The headline rises word at a time. Quick
feedback stays quick at 120ms. Nothing loops. Reduced motion shows
every final state with no movement.

### Texture

Paper. Off-white paper in light, dark desk in dark. Used in the page
background and the pink wash footer only.

### Signature Moment

The marked sheet on sign in: a resume sheet with ruled lines, three
marker ticks down the margin, one circled line, and a margin note that
reads "strong opening". The marker strokes draw once. Supporting
moment, on the screens that carry a number: the marker stroke under
the number that matters (career readiness on the overview, the resume
score on the review).

## Wave 11 deal (Taste Skill)

Kind: software. Palette card-pastels, dealt first for the trade, the
second palette printed because the first (mint green) repeats the Wave
8 forest accent for this same project. Type Mona Sans + Geist Mono,
dealt first; Geist Mono is covered by the project's existing Plex Mono
for code only. Hero triptych was dealt and set aside: an app sign-in
page stays quiet, so the hero is the marked sheet, not a cycling
collage. Nav mega, footer columns, close type, space rhythm, arrow
buttons, initial mark.

## References (Wave 11)

- getshipframe.com: plain direct copy, one accent, numbered steps,
  before and after shown side by side.
- 60fps.design: motion only where a state changes, quick card moves
  that settle, nothing looping.
- godly.website: award-level landing references for the hero's
  composition, borrowed as layout, never as code or copy.
- supply.madebyoversight.com: component density and section rhythm.
- scrolltide.co: consulted for scroll motion; the About page carries
  no scroll film, the app screens stay quiet and the marked sheet is
  the one moment, per the Scrolltide checks.

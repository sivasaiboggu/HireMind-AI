# HireMind-AI look sheet

Signature Studio, wave 7. This sheet is the only design authority for
this project. Everything on the page obeys it.

## Step 1. The product, in two lines

For a hiring manager at the end of the day, and for a job seeker getting
ready for the next role. Before they open it they feel rushed and unsure
which candidate, or which resume line, to trust. After, they feel calm
and sure of the next step.

It lives in a quiet office: a desk, a stack of resumes, a ruled ledger,
a pencil, a small plant, lamplight through an arched window.

## Step 2. Signature Idea

This product feels like a hiring manager's desk in a quiet office at the
end of the day, so everything looks and moves like cream paper, forest
ink and lamplight through an arched window.

## Step 3. Look sheet

### Color

Light: paper #FAF7F2, surface #FFFFFF, elevated #F4EFE5, ink #1D1A17,
secondary #57503F, muted #6E675E, forest #1E4D3B, forest strong
#153627, forest soft #DCE6DD, mint wash #E2ECE6, sepia #F1E9D8, sepia
ink #5C4A2E, danger #9E2B1E, warning #7C4A12.

Dark: base #211D18, surface #2B2620, elevated #35302A, ink #F4EEE3,
secondary #CFC4B0, muted #B3A78F, sage #8FBFA9, sage strong #A9D2BC,
sage soft #3A5548, mint wash #2F4A3E, danger #F0A297, warning #D9B36A,
sepia wash #2E2820, sepia ink #C9B48A.

One accent only: forest in light, sage in dark. Red and amber appear
only where they mean something, a missed check or a warning.

### Type

Fraunces only, embedded as woff2 in the CSS, never fetched as a file.
Weights 400 for body, 500 for headings and display, 600 for emphasis
and figures. One italic accent word per headline, in forest. Numbers
that sit in a column use tabular figures. Body measure about 55ch,
line height 1.6.

### Shape

Pill. Buttons are 36px pill radius. Panels are 12px, nested radius
holds: a pill button inside a pill container, a small radius inside a
larger one. Hairline rules divide rows. The interview agenda and the
readiness sheet carry a double rule. No boxes inside boxes.

### Space

Airy and slow. The 4px scale, generous padding around the page's main
figures, one thing to look at per screen.

### Movement personality

Dramatic and cinematic. Exactly one curve everywhere:
cubic-bezier(0.22, 1, 0.36, 1). The drama comes from slow staging,
not from speed: the headline rises word at a time, the arch settles
once, the windows flicker and stay lit, the lamp glow fades in once.
Quick feedback stays quick at 120ms. Nothing loops. Reduced motion
shows every final state with no movement.

### Texture

Paper. Cream paper in light, dark desk wood in dark. Used in the page
background and the sepia footer only.

### Signature Moment

The coded arched window on sign in: a lamplit room with a dusk sky
band and two small stars, two windows with mullions, a desk with a
lamp, papers and a pencil, the sprig as the desk plant. The headline
rises word at a time out of a mask. Supporting moment, same page only:
the lamp glow fading in once as the windows light.

## Step 4. Ledger check

Read against ~/workspace/design-ledger.md before building. This row
keeps the project's own identity: forest accent, Fraunces only, pill
corners, Dramatic and cinematic movement, arched window on sign in.
It shares Dramatic and cinematic with AuditMind only, and differs from
AuditMind on accent (forest vs burgundy), font (Fraunces only vs
Newsreader plus Libre Franklin), corners (pill vs 8/12/4) and hero
(sign in arch with a desk scene vs landing arch with a case file).
No other project uses a forest accent, Fraunces only, or pill buttons.
The row stays distinct.

## Step 5. Landing

There is no marketing landing page. The sign in page is the landing:
film opening, hero first. The arch is the scene, the headline says
what life is like with the product, one support line, one main action.
The feature list names the four jobs in plain words, in order.

## Step 6. Product screens

One job per screen, calm. The richness sits in one signature piece
per screen: the readiness sheet on the overview, the score sheet on
resume results, the stage strip and agenda on hiring. Everything else
is quiet paper and hairline rules.

## Step 7. Movement

One curve, staged entrances, at most two big moments per page. Page
load: headline, then support line, then button, then scene. Buttons
and cards give small quick feedback under 0.3 seconds. The speaking
pulse and voice pulse stay tied to live speech.

## Step 8. Words

Plain, warm, specific. No technical words on the page. Buttons start
with a verb. Headlines promise an outcome. Error messages say what
happened and how to fix it. Empty screens point to the next step.

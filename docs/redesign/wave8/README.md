# Wave 8 redesign: HireMind-AI

Video method, 2 Dec 2026 (Siva's go-ahead at 15:03 IST: "Yes, run it
with the video's method"). The six prompts from
`~/workspace/projects/design-skills-2026-11-29/video-method.md`, in the
repo's own React stack, not as single HTML files. The look sheet stays
only as the brief; the three skills decide the look from it.

## Status: DONE, committed locally, not pushed

Siva's go-ahead cleared the earlier execution block, so the work ran in
this checkout: baseline tests, build, screenshots, edits, tests again,
commit on main. No push, no pull request.

## What the six prompts did

1. Baseline. Tests green before any change: 246 pass, 0 fail. Build
   clean. Before screenshots in `docs/redesign/wave8/screenshots/baseline/`
   (1440, 768, 390, light and dark, seeded guest data).
2. Taste Skill. Business classified as software (AI hiring tool). The
   finding: the arched window, the signature moment, sat below the fold
   at 1440 and 390. Fix: on wide screens the arch sits beside the four
   jobs, so it is on the first screen. No purple gradients, no centred
   hero, no row of three icon cards. Dusk deepened per the earlier plan:
   a fourth star, a moon edge, window light spilling onto the desk papers.
3. Algorithmic Art. "Ruled Light": the ruled lines of the hiring ledger
   drift across the paper like lamplight, a seeded flow field in the
   site palette, bending away from the pointer. Chosen seed 47, speed 1,
   90 lines, forest. Plain canvas 2D in
   `src/components/landing/DeskLines.tsx`, no outside library, so the
   built page works offline. A small "Paper lines" panel under the arch
   holds the live controls for seed, speed, line count and colour; the
   choice is saved in the browser. Headline stays easy to read.
4. Meng To Three.js + GSAP. "How the evening goes": one warm lamp-light
   orb (light gold #D9B36A in both themes, forest ring) breathes slowly
   and takes a new shape per job as the reader scrolls, GSAP
   ScrollTrigger driving it, words in sync. Round lamp glow for hiring,
   flat paper stack for resume review, tall page for mock interviews,
   small ember for coding practice. In
   `src/components/landing/LampStory.tsx`, lazy loaded so the Three.js
   chunk only loads with the story section. Colours, type and hero
   unchanged.
5. Stacked, with the four fixes verified in the browser: fewer lines on
   phones (36 max) and the hero canvas pauses off screen and when the
   tab hides; the orb only turns while it changes shape and rests at
   each chapter, with no 3D on the calm form or app screens; reduced
   motion gives one still frame for the lines and the orb, with all words
   in full; every section checked at 1440, 768 and 390, light and dark.
6. Skill Creator. Brand skill at `~/.agents/skills/hiremind-ai-brand/`
   (palette, fonts, spacing, buttons, motion rules, generative settings
   with seed 47, 3D story section, never-do list). Tested by building a
   short About page with it: `/about`, linked from the sign-in footer.

## Steps 1 to 4 (read-only, done)

Step 1. The product, in two lines. For a hiring manager at the end of
the day, and for a job seeker getting ready for the next role. Before
they open it they feel rushed and unsure which candidate, or which
resume line, to trust. After, they feel calm and sure of the next step.
It lives in a quiet office: a desk, a stack of resumes, a ruled ledger,
a pencil, a small plant, lamplight through an arched window.

Step 2. Signature Idea, kept exactly as written, deepened not
replaced: This product feels like a hiring manager's desk in a quiet
office at the end of the day, so everything looks and moves like cream
paper, forest ink and lamplight through an arched window.

Step 3. Look sheet anchors (from `look-sheet.md`): light paper
#FAF7F2, ink #1D1A17, forest #1E4D3B, sepia #F1E9D8; dark base
#211D18, ink #F4EEE3, sage #8FBFA9; Fraunces only, embedded woff2;
pill corners, buttons 36px pill radius; movement Dramatic and
cinematic on one curve, cubic-bezier(0.22, 1, 0.36, 1); Signature
Moment the coded arched window on sign-in, with the headline rising
word at a time out of a mask.

Step 4. Ledger check. The HireMind-AI row is already in
`~/workspace/design-ledger.md` and wave 8 keeps every anchor, so no
new row is needed and no collision arises. It shares Dramatic and
cinematic with AuditMind only, and differs from AuditMind on accent
(forest vs burgundy), font (Fraunces only vs Newsreader plus Libre
Franklin), corners (pill vs 8/12/4) and hero (sign-in arch with a desk
scene vs landing arch with a case file). No other project uses a forest
accent, Fraunces only, or pill buttons.

## What wave 7 left (from the wave-7 record, not re-verified by render)

Wave 7 shipped: the arch grown to 264 by 380 with a dusk scene (sky
band, three stars, taller windows with finer mullions, lamp glow,
pencil, second paper stack, sprig as the desk plant), all buttons pill,
ledger numerals at 600 weight and 1.75rem, a double rule on the
readiness sheet, plain-words copy fixes, and slower staging (headline
word rise 600ms with 90ms gaps, arch settle 2800ms, window flicker
2000ms, lamp glow 2000ms after a 400ms delay).

Wave 7 Step 9 scores: Idea 9, Hero 9, Look 9, Movement 8, Words 9,
Ease of use 9, Phone feel 8. The two lowest scores, Movement and Phone
feel, are the wave-8 targets.

Known open items from the wave-7 record: the live speech pulse was
never tested in a real call (only that its keyframes exist in the built
CSS); the fixed bottom nav appears mid-page in full-page 390px
captures, recorded as a stitching artifact rather than a defect, and
still worth one clean look; dark-theme and reduced-motion renders exist
from wave 7 and need re-checking after any change.

## Wave 8 direction: deepen, do not replace

1. Movement, 8 toward 9. The staging is already slow and the single
   curve stays untouched. Deepen it by giving the arch settle more to
   reveal: a fuller dusk inside the arch (one more star, a moon edge,
   window light spilling onto the desk papers) so the 2800ms settle
   reads as a room lighting up rather than a picture arriving. Nothing
   loops. Reduced motion still shows every final state with no
   movement.
2. Phone feel, 8 toward 9. Check the sign-in page at 390: the arch
   scale against the form, the feature list stacking, the bottom nav,
   and 44px tap targets on every control. One clean pass, no new
   layout.
3. Signature pieces, one deepening detail each, no new pieces: the
   readiness sheet on the overview (double rule already there), the
   resume score sheet (mint wash, big serif numerals), the stage strip
   and agenda on hiring. Each keeps its job and its place.
4. Copy sweep. Re-scan every visible string for technical or AI words,
   trailing periods and hype words. Read `tests/copy-guard.test.cjs`
   first and change nothing it guards without checking the test.
5. No photo. The Look Sheet calls for a coded scene, so the
   design-taste-frontend photo library is not used this wave. No stock
   photo, no binary asset, nothing that would need a real git push
   from Siva's machine.

## Toolbox used

- design-taste-frontend: classification and art direction only (the
  skill's own checker and gate were not run: they expect a static page
  and this is a React app with a hash router; the browser checks were
  done with headless Chrome screenshots at 1440, 768 and 390 instead).
- algorithmic-art: the philosophy and seeded-generator pattern, built
  as plain canvas 2D in the repo stack (no p5 CDN, so the built page
  works offline and the file:// renders hold).
- threejs, gsap, gsap-scrolltrigger-storytelling,
  build-threejs-scroll-worlds: the lamp story section.
- skill-creator: step 6 only, the brand skill and its About-page test.

## Passes (as run)

Pass 0, baseline. `npm ci`, `npm test` (246 pass, 0 fail), `npm run
build` clean. Recorded before any change.

Pass 1, Taste. Arch beside the four jobs on wide screens; dusk deepened
in `src/pages/Auth.tsx` (fourth star, moon edge, light spill).

Pass 2, generative hero. `src/components/landing/DeskLines.tsx` plus
the "Paper lines" controls, seed 47 chosen from the renders.

Pass 3, 3D story. `src/components/landing/LampStory.tsx` (three 0.182,
gsap 3.13, `@types/three` dev), lazy loaded as its own chunk.

Pass 4, the four fixes. Fewer lines and pause off screen on phones,
no spin on calm sections, reduced motion stills, all widths checked.

Pass 5, brand skill and About page. Skill at
`~/.agents/skills/hiremind-ai-brand/`, page at `src/pages/About.tsx`,
route `/about`.

Pass 6, verify. Tests green, typecheck clean, build clean. Screenshots
at 1440, 768 and 390 in `docs/redesign/wave8/screenshots/after/`
(local only, PNG, never committed), plus dark-theme renders. Method:
production build served from file://, headless Chrome over CDP, TZ
Asia/Kolkata, seeded guest data (one saved resume at 70 ATS / 67
overall, one roadmap, four candidates, one scheduled interview), same
seed before and after. The shot script is
`scratch/wave8-shots.mjs` (local only, gitignored).

Two environment notes from verification. The Hatch-patched Chrome has
no WebGL at all on this VM, so the orb renders were taken with the
stock Playwright Chromium (`WAVE8_CHROME=pw`), which gives WebGL2
through SwiftShader. With no WebGL the story canvas hides itself and
the words stay readable; that fallback was verified in the Hatch
Chrome. Second, the story shots first came back unscrolled because the
lazy story chunk had not rendered 1.5s after reload; the script now
waits for the chapters to exist before scrolling.

## What must not change

- Resume scoring. The seeded resume scores 70 ATS and 67 overall.
  No scoring logic, threshold or displayed score moves.
- Every feature, all content, section order, backend logic and stack.
- Tokens. No color changes are planned, so the contrast table in
  `tokens.json` stands as wave 7 recorded it.
- The Signature Idea, the Look Sheet anchors, the one curve, the pill
  corners, Fraunces only.

## Tests and verification

- Baseline: 246 pass, 0 fail. After: 246 pass, 0 fail.
- Typecheck: clean. Build: clean (one advisory chunk-size warning for
  the lazy LampStory chunk, same pattern as the existing pdf chunk).
- Screenshots: `docs/redesign/wave8/screenshots/baseline/` (10 shots)
  and `docs/redesign/wave8/screenshots/after/` (17 shots) at 1440, 768
  and 390, light and dark, plus four scrolled story shots and the About
  page at 1440 and 390.
- Seeded resume scores unchanged: 70 ATS / 67 overall, verified in the
  renders and in `scratch/seed-resume.json`.
- The taste-skill checker and gate were not run (they expect a static
  page); browser checks were headless Chrome screenshots instead.

## Handover

HireMind-AI still feels like a hiring manager's desk at the end of the
day: cream paper, forest ink, lamplight through an arched window. What
makes it different from your other projects is the forest and Fraunces
pairing with pill buttons and that dusk window. What is new this wave:
the arch now sits on the first screen beside the four jobs, the hero
carries slow generative paper lines (seed 47, changeable under the
arch), and scrolling down the sign-in page takes you through a
lamp-light orb that changes shape for each of the four jobs. The About
page tells the same story in plain words, and the brand skill keeps it
that way for every new page.

## Rework, 2 Dec 17:05 IST (Siva: four skills only, change the UI completely)

The first wave-8 pass deepened the existing design. Siva redirected
the round: use only the four skills kept recently (Taste Skill,
Algorithmic Art, Meng To Three.js and GSAP, Scrolltide AI Studio) and
change the UI completely, best and perfect. The rework, committed on
top of 10ebd8d6:

1. Taste. The sign-in hero is rebuilt, not restyled. The small arch
   figure beside a list is gone. A full-width dusk wall now spans the
   hero: three arched windows with warm lit glass, a moon edge, a desk
   with a lamp, papers and the sprig. Below it, the headline and the
   sign-in sheet sit on the paper, and the four jobs are a numbered
   ledger, 01 to 04, with hairline dividers. The wall is shared with
   the About page as `src/components/landing/DuskArch.tsx`.
2. Algorithmic Art. Ruled Light stays, seed 47 kept: the lines still
   read well behind the new hero, thin and quiet under the headline.
   The controls moved under the ledger.
3. Three.js, GSAP and Scrolltide. The lamp story is one scroll moment
   in three beats, after SELENE: the camera dollies closer as you
   scroll, the dusk wall behind the orb parts (sky lifts, desk drops),
   and a route draws itself down the chapters with a lamp dot riding
   its tip and each chapter's node lighting as it passes. The orb still
   takes its four shapes, and the words still come in with the scroll.
   One ScrollTrigger scrubs the section and writes straight to the DOM,
   never through React state. Phones get no choreography: orb on top,
   route drawn in full, chapters stacked. Verified by probe: at chapter
   1 the part value is 0.02 with the route 2 percent drawn, at chapter
   4 it is 1 with the route full and all four nodes lit.
4. Stacked. The four fixes hold: 36 lines max on phones, the hero
   canvas pauses off screen, the orb only turns between chapters, and
   reduced motion gives still frames with every word in full.
5. App screens rebuilt around the desk, same content and order.
   Overview: headline and action in one row, the readiness number
   standing beside its note in a wide band, the ledger figures closing
   under a double rule, circled marks on the action rows. Resume: the
   three scores on one mint sheet under a double rule, the resume score
   standing large. Hiring: the five stages on one drawn line, each a
   node on it; the register a ledger with no frame and forest circled
   initials; the agenda a diary page in sepia; ranking a shortlist
   sheet in mint.
6. Brand skill updated in place at `~/.agents/skills/hiremind-ai-brand/`
   to the new complete design, and tested by rebuilding the About page
   with it: same dusk wall, same numbered ledger.

Fixes found in the renders and corrected before committing: the hero
canvas had fallen into the page flow and pushed the dusk wall 568px
down (a later CSS rule overrode its absolute position); the story
backdrop first cropped to one brown window (slice) and now sits as a
strip above the orb; the windows were heavy dark brown and are now warm
lamp gold; the hiring stage dots sat on their labels and the route line
sat above them.

Verification: baseline 246 pass, rework 246 pass, 0 fail, typecheck
clean, build clean (same advisory chunk warning for the lazy LampStory
chunk). Seeded resume scores unchanged: 70 ATS, 61 content, 70 format,
67 overall, seen in the renders. Screenshots in
`docs/redesign/wave8/screenshots/rework-before/` (19) and
`rework-after/` (19) at 1440, 768 and 390, light and dark, plus four
scrolled story shots, mobile story, About at 1440 and 390, and reduced
motion. No sideways scroll at any width. The shot scripts are
`scratch/rework-shots.mjs` and `scratch/rework-confirm.mjs` (local
only, Chrome profiles under `scratch/chrome-profiles/`, never /tmp).

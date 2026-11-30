# HireMind editorial redesign

Base revision: `00c6e1b51baf2e3f6832d87a171155a130feffa1`.

## References

- Notion workspace in Mobbin. Give the document a wide reading surface and keep navigation separate. [Reference](https://mobbin.com/explore/screens/cbf7d1f7-7603-405e-ba9e-dc7573bc71e4)
- Linear project dashboard in Mobbin. Align table fields and preserve a distinct selected filter. [Reference](https://mobbin.com/explore/screens/f3f67643-02a7-49c9-a337-66eaf46c896b)
- Notion note details in Mobbin. Keep the document heading larger than adjacent controls. [Reference](https://mobbin.com/explore/web/screens/note-detail)
- Notion create dialog in Mobbin. Put action-specific labels next to the inputs. [Reference](https://mobbin.com/explore/screens/39251426-e6d2-4036-bc20-212ca7a35765)
- Grammarly note details in Mobbin. Keep the authoring surface prominent beside review information. [Reference](https://mobbin.com/explore/web/screens/note-detail)
- Page Flows. Study recorded flows to keep setup, active work and feedback distinct. [Reference](https://pageflows.com/)

## Plan and review

Use the six named palette values and type roles in the [design system](../../.interface-design/system.md).

```text
Resume         [Title                     ]
               [Resume form     ][Guide  ]
Matching roles [Heading and search        ]
               [Role / employer     Score]
Mock interview [Setup form      ][Guide  ]
               [Active question and answer]
Study plan     [Goal form       ][Guide  ]
               [Milestones      ][Notes  ]
Hiring         [Title            ][Add   ]
               [Stage filters            ]
               [Candidate list  ][Agenda ]
DSA practice   [Prompt          ][Editor ]
               [Run controls / feedback  ]
```

The first pass gave every screen the same two-column composition. The revised plan gives records and ranked results the full reading width, and keeps the narrow supporting column where it helps complete the task. Large display type carries the expressive treatment.

## Before and after

Chromium 156 captured the production builds in a guest browser at 1440 × 900, 768 × 900, and 390 × 844. The matching-roles capture shows the real provider-unavailable state and its retry control. The coding capture uses the bundled question bank. The question bank can select different questions on separate runs.

| Screen | 1440 px | 768 px | 390 px |
| --- | --- | --- | --- |
| Resume review | [Before](screens/before-resume-1440.webp) / [After](screens/after-resume-1440.webp) | [Before](screens/before-resume-768.webp) / [After](screens/after-resume-768.webp) | [Before](screens/before-resume-390.webp) / [After](screens/after-resume-390.webp) |
| Matching roles | [Before](screens/before-resume-roles-1440.webp) / [After](screens/after-resume-roles-1440.webp) | [Before](screens/before-resume-roles-768.webp) / [After](screens/after-resume-roles-768.webp) | [Before](screens/before-resume-roles-390.webp) / [After](screens/after-resume-roles-390.webp) |
| Mock interview | [Before](screens/before-interview-1440.webp) / [After](screens/after-interview-1440.webp) | [Before](screens/before-interview-768.webp) / [After](screens/after-interview-768.webp) | [Before](screens/before-interview-390.webp) / [After](screens/after-interview-390.webp) |
| Study plan | [Before](screens/before-study-plan-setup-1440.webp) / [After](screens/after-study-plan-setup-1440.webp) | [Before](screens/before-study-plan-setup-768.webp) / [After](screens/after-study-plan-setup-768.webp) | [Before](screens/before-study-plan-setup-390.webp) / [After](screens/after-study-plan-setup-390.webp) |
| Hiring pipeline | [Before](screens/before-hiring-1440.webp) / [After](screens/after-hiring-1440.webp) | [Before](screens/before-hiring-768.webp) / [After](screens/after-hiring-768.webp) | [Before](screens/before-hiring-390.webp) / [After](screens/after-hiring-390.webp) |
| DSA practice | [Before](screens/before-coding-practice-1440.webp) / [After](screens/after-coding-practice-1440.webp) | [Before](screens/before-coding-practice-768.webp) / [After](screens/after-coding-practice-768.webp) | [Before](screens/before-coding-practice-390.webp) / [After](screens/after-coding-practice-390.webp) |

## Screen review

| Screen | Critique and audit |
| --- | --- |
| Resume review | The PDF and text inputs share a single authoring area. The optional job description stays folded until needed. The browser ran the local audit and verified the ATS recommendation. |
| Matching roles | The result rows place the genuine match value beside the role title. The browser exercised the provider error and tried the search again on the same resume and after a fresh audit. A live match result requires working embeddings. |
| Mock interview | Setup groups format, role, skills, and session options in reading order. The desktop review tightened the vertical rhythm to reveal the submit action. The call room uses a plain backdrop and text for status. Live questions and evaluation require a provider. |
| Study plan | The goal form leads into the existing milestone sequence. The browser submitted a goal and showed the provider-unavailable state. A live generated plan requires a provider. |
| Hiring pipeline | The register now follows the stage filters. Ranking follows the register so it no longer pushes candidates and the interview agenda below the first screen. The screenshots show the actual empty register. |
| DSA practice | The question and editor use separate working surfaces. The editor stacks under the prompt on phones. The browser started a timed round with bundled questions. |

Applied the review findings in order of impact. First, kept work and actions in viewport order and verified zero horizontal page overflow in the captured states. Second, standardized radius use, removed decorative interview status dots, and removed hiring row entrance animations. Third, replaced the detector-flagged body font with Rethink Sans, removed the side accents the detector flagged, and refined type and spacing.

### Uizze count

The count covers the six captured surfaces. Blue is the primary accent in both themes, slate is the neutral family, and red signals an error or destructive action. The radius scale is 0, 4, 8, 16px, and pill. Lucide is the icon family.

| Screen | Primary accent hues | Off-scale radii observed | Emoji in headings or controls | Decorative gradients | Conflicting action labels observed | Glass surfaces |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Resume review | 1 | 0 | 0 | 0 | 0 | 0 |
| Matching roles | 1 | 0 | 0 | 0 | 0 | 0 |
| Mock interview | 1 | 0 | 0 | 0 | 0 | 0 |
| Study plan | 1 | 0 | 0 | 0 | 0 | 0 |
| Hiring pipeline | 1 | 0 | 0 | 0 | 0 | 0 |
| DSA practice | 1 | 0 | 0 | 0 | 0 | 0 |

### Rules and coverage

- **Playbook and frontend design.** Selected references before editing. Used real work surfaces, localized numbers, direct action copy, and Newsreader for a distinct display voice. The system file records the shared palette, type, spacing, depth, and screen overrides.
- **Hallmark and Vercel.** Kept colors and families in semantic tokens, used balanced and wrapping headings, maintained horizontal clipping at the document level, used visible focus and reduced-motion styles, and kept native form controls. React needs JavaScript to run the workspace. The existing no-script notice stays visible.
- **Better-interface and Emil Kowalski.** Preserved form semantics, native dialog focus handling, and the existing retry paths. Reduced incidental motion. The press transition applies to transform for 140ms. Used the existing 0.97 press scale to satisfy the motion rule. Reviewed each captured screen manually since the standalone better-interface command was unavailable.
- **UI UX Pro Max and Interface Design.** Persisted the system and per-screen overrides. The contrast tests cover semantic palette pairs. Manually reviewed the layouts at desktop, tablet, and phone widths and ran the production detector. The standalone Interface Design commands were unavailable.
- **Impeccable.** Ran the upstream 4.12.0 detector on `dist`. The final scan returned an empty finding list. Used the craft and critique guidance to review screen hierarchy, grouping, states, and density. The URL-scan launcher could not start Chromium because of the host's SUID sandbox configuration. A scan of the running Chromium tab through CDP returned no findings.
- **UI Skills and Hallmark runner.** Used the pasted rules. The external registry skill and `sloplint.mjs` were unavailable in this workspace.
- **Taste and stop-slop.** Kept the workspace focused on task content. Used no illustrative photos, invented claims, decorative page numbering, or scroll-triggered entrances in the redesigned surfaces.
- **ThinkUI, Stitch, and BenjaminUIX.** ThinkUI and Stitch require configured accounts. This redesign contains no diagrams and uses no scroll-world, cloning, or slide workflows.
- **Unslop was not available.** Used Impeccable and the Uizze count.

## Verification commands

```sh
npm test
npm run typecheck
npm run build
git diff --check
DO_NOT_TRACK=1 npm_config_cache=/workspace/work/npm-cache npx --yes impeccable@4.12.0 detect --json dist
DO_NOT_TRACK=1 npm_config_cache=/workspace/work/npm-cache npx --yes impeccable@4.12.0 detect --cdp 9227 --target 'HireMind' --json
```

All 246 tests passed. Typecheck, the production build, and the whitespace check also passed. The build emitted two existing Rollup annotation warnings from Zod.

The Chromium captures used the local preview server and CDP. The drivers adapt the checked-in `scripts/logic-browser.mjs` to the base revision and the final build, and add the requested setup and hiring captures.

```sh
npm run preview -- --port 4183
npm run preview -- --port 4185
chromium --headless --no-sandbox --disable-dev-shm-usage --remote-debugging-port=9227 --user-data-dir="$(mktemp -d /tmp/hiremind-design-chrome.XXXXXX)" about:blank
HIREMIND_SCREENSHOTS=/workspace/work/hiremind-baseline node /workspace/work/hiremind-baseline/browser.mjs
HIREMIND_SCREENSHOTS=/workspace/work/hiremind-baseline node /workspace/work/hiremind-baseline/entry-screens.mjs
HIREMIND_SCREENSHOTS=docs/editorial-redesign/screens node /workspace/work/entry-editorial.mjs
HIREMIND_SCREENSHOTS=/workspace/work/hiremind-after-flows node /workspace/work/flow-editorial.mjs
```

## Existing defects

The [logic review](../logic-review/README.md) documents that role ranking has no close-match threshold, coding can announce automatic submission before a run succeeds, and a history save failure can hide a generated result. The bundled coding prompt again showed raw Markdown in Chromium. Provider-dependent success states and storage failures had no browser fixture in this run.

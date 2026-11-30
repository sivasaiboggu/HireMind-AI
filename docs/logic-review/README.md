# Logic review verification

Chromium 156.0.8078.79 rendered the production builds at 1440 × 900, 768 × 900, and 390 × 844. The baseline is `0308a537` on `main`. Both builds used the same browser test input, the actual deterministic audit, and bundled coding questions. The browser profile had no provider or Supabase credentials.

| State | 1440 px | 768 px | 390 px |
| --- | --- | --- | --- |
| Resume role search | [Before](before-resume-roles-1440.webp) / [After](after-resume-roles-1440.webp) | [Before](before-resume-roles-768.webp) / [After](after-resume-roles-768.webp) | [Before](before-resume-roles-390.webp) / [After](after-resume-roles-390.webp) |
| ATS next fix | [Before](before-ats-next-fix-1440.webp) / [After](after-ats-next-fix-1440.webp) | [Before](before-ats-next-fix-768.webp) / [After](after-ats-next-fix-768.webp) | [Before](before-ats-next-fix-390.webp) / [After](after-ats-next-fix-390.webp) |
| Career readiness | [Before](before-readiness-1440.webp) / [After](after-readiness-1440.webp) | [Before](before-readiness-768.webp) / [After](after-readiness-768.webp) | [Before](before-readiness-390.webp) / [After](after-readiness-390.webp) |
| Study plan | [Before](before-study-plan-1440.webp) / [After](after-study-plan-1440.webp) | [Before](before-study-plan-768.webp) / [After](after-study-plan-768.webp) | [Before](before-study-plan-390.webp) / [After](after-study-plan-390.webp) |
| Coding timer | [Before](before-coding-practice-1440.webp) / [After](after-coding-practice-1440.webp) | [Before](before-coding-practice-768.webp) / [After](after-coding-practice-768.webp) | [Before](before-coding-practice-390.webp) / [After](after-coding-practice-390.webp) |

The browser checked that the ATS recommendation changed from adding the missing GraphQL keyword to quantifying achievements. It exercised role search again after a failed attempt and after a fresh review. Both attempts showed the embeddings error. It checked for horizontal overflow on each screen. The readiness screenshots show a resume-only signal. The study plan screenshots show the provider-unavailable state. Automated regressions cover the zero-interview signal, roadmap refinement, charge failure, and timer reactivation.

## Design checks

- `0308a537` uses system fonts and blue accents. The Newsreader, IBM Plex Mono, and rust styling was removed by `f835cd7`, which is included in the requested base. This logic branch preserves the checked-in fonts, tokens, and layouts.
- The role-search failure uses the existing labeled retry button, visible error text, danger token, and alert announcement. The credit save warning uses the existing toast.
- The review keeps the local audit label and the sample-posting labels. The revised copy uses sentence case and gives specific feedback about the failure and available action.
- The readiness card keeps its heading, empty state, and visible percentage. The score stays in the range the progress indicator supports.
- Chromium ran with reduced motion enabled. The suite checked the existing light and dark text contrast, token references, and copy.
- The external `skills-rules.md` was unavailable. Its 15-group checklist, including the BenjaminUIX and Dionis additions, could not be verified item by item. ThinkUI requires an account key. The pasted Impeccable, UI Skills, and Interface Design rules were unavailable with the file.

## Commands

```sh
npm test
npm run typecheck
npm run build
```

All 246 tests passed. Typecheck and build exited successfully. Vite reported two Rollup annotation warnings from Zod.

From a detached checkout at `0308a537`, run `npm run build` and `npm run preview -- --port 4183`. From the feature checkout, run `npm run build` and `npm run preview -- --port 4185`. Start Chromium and run the driver from the feature checkout in separate terminals.

```sh
chromium --headless --no-sandbox --disable-dev-shm-usage --remote-debugging-port=9227 --user-data-dir="$(mktemp -d /tmp/hiremind-logic-chrome.XXXXXX)" about:blank
node scripts/logic-browser.mjs
```

The driver uses Node's WebSocket and clears local storage for both preview origins. Set `HIREMIND_SCREENSHOTS` to change the output directory.

## Live response checks

The ATS prompt requests a top-level numeric `atsScore`. Repository history contains an `atsScoreCard` parser alias but no captured provider response establishing a nested shape. This run had no live credentials, so the conditional parser change remains unverified and the parser stays as-is. The suite exercises the embedding client and Supabase handler with controlled inputs.

## Existing defects outside the changes

- The role search ranks the available postings even when all similarities are low. It has no close-match threshold and can display negative cosine similarity as a match percentage.
- Coding practice announces an automatic submission before it knows whether tests ran. An unavailable runner can leave the question open after that announcement. Bundled prompts also show raw Markdown such as `**Example:**`.
- If a separate history save fails, resume and study plan pages can still omit the newly generated result. The charge-failure fix retains the successful generation and reports the credit write separately.

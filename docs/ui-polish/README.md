# Resume and career workspace verification

The baseline is `5c855a0f` on `main`. The screenshots show identical fictional resume text and a sample frontend job description. The dashboard is in its empty state. The results use the local ATS audit without provider credentials.

| Viewport | Dashboard | Resume upload | Resume results |
| --- | --- | --- | --- |
| 1440 × 900 | [Before](before-dashboard-1440.webp) / [After](after-dashboard-1440.webp) | [Before](before-upload-1440.webp) / [After](after-upload-1440.webp) | [Before](before-results-1440.webp) / [After](after-results-1440.webp) |
| 768 × 900 | [Before](before-dashboard-768.webp) / [After](after-dashboard-768.webp) | [Before](before-upload-768.webp) / [After](after-upload-768.webp) | [Before](before-results-768.webp) / [After](after-results-768.webp) |
| 390 × 844 | [Before](before-dashboard-390.webp) / [After](after-dashboard-390.webp) | [Before](before-upload-390.webp) / [After](after-upload-390.webp) | [Before](before-results-390.webp) / [After](after-results-390.webp) |

## Design rules applied

| Guidance | Implementation |
| --- | --- |
| UI UX Pro Max | Ran the Job Board/Recruitment design-system search and saved the Master and route overrides. Used its flat treatment, blue direction, progressive disclosure, visible filters, labeled forms, loading feedback, responsive layout, and Lucide icons. |
| Hallmark Floor | Used root typography and palette declarations, clipped horizontal overflow on the document, shrinkable grid tracks, visible keyboard focus, reduced motion, a no-script message, and a centered content cap. Checked the primary action at 1280 × 800. Review scores and status labels use existing data. The revised screens use sentence case and avoid decorative metadata, nested panels, gradients, emoji, and ornamental lead-ins. |
| Uizze | Used one blue accent, gray surfaces, and red for errors. Used the radius scale on revised surfaces, removed nested result panels, kept one primary resume action per screen, and exercised empty, loading, error, and retry states. |
| Anthropic frontend design | Repeated one blue summary treatment across the CV input, the primary ATS score, and career readiness. Progresses from input to evidence to edits. Used system sans and flat surfaces in place of the previous warm serif styling. |
| Emil Kowalski | Used the shared ease-out curve and property-specific transitions, shortened interaction motion, applied 0.97 scale for button presses, removed score count-up and route-entry motion on the revised flow, and kept native dialogs centered. Tooltip feedback displays immediately. |
| Vercel interface | Used native buttons, form fields, disclosure, meters, and dialogs. Balanced headings, kept score digits tabular, formatted dates and match percentages with Intl, used an ellipsis in loading labels, and put the saved-work category in the URL. Mobile navigation uses five targets and a More dialog. |
| Vercel writing and stop-slop | Edited labels, headings, empty states, retry instructions, report copy, and README for sentence case, active phrasing, and direct instructions. Removed em dashes from the edited interface and README. |
| better-* | Used semantic type and theme tokens, readable line lengths, grouped spacing, borders for structure, and shadows for overlays. Kept regular navigation icons at 1.5 px and used currentColor. Native dialogs contain and restore focus. Resume validation is announced beside the affected input and tells the user how to proceed. Mobile input text starts at 16 px. |

## Deliberate departures and verification limits

- UI UX Pro Max suggested a green CTA, two downloaded fonts, and multiple funnel CTAs. One blue accent follows the brief, system fonts avoid a font request, and the existing workflow needs one primary action at a time.
- The dashboard and resume flow contain no image grid or anchored popover. Image-grid sizing and trigger-origin scaling have no component to apply to. The existing wordmark has explicit SVG dimensions. Blur would add an effect with no transition to mask.
- The browser run uses web touch targets and a 125% text-size sample. Haptics and Android target units apply to native apps.
- The 80-word target guides the first viewport. Scores, user text, and feedback can legitimately make a results screen longer.
- The browser checks cover the revised flows and smoke-test the other workspace routes. Screen-reader certification and a full legacy-state audit remain outside the browser check. Generated and stored text and backend error strings still come from their existing sources.
- The browser uses a controlled Gemini response and serves the installed PDF.js worker locally for the parsing check. Live Gemini, the external PDF worker URL, and signed-in Supabase were outside that check.

## Existing defect

The matching-roles search stores an empty jobs index when all posting embeddings fail. If a key is connected after that failure, the current review can retry against the same empty index until the page reloads. The UI exposes retry and explains failures. The embedding cache behavior is unchanged.

## Commands

Install with `npm ci --cache /workspace/work/npm-cache`. The local cache path gave npm a writable cache.

```sh
npm test
npm run typecheck
npm run build
```

The build emitted two Rollup warnings about annotations in Zod. It exited successfully.

For the browser comparison, run the baseline at port 4173 with `npm run dev -- --host 127.0.0.1 --port 4173`. From the branch checkout, serve the production build at port 4175 and run the Chromium driver. Use a fresh Chromium profile. The driver clears local storage on the two local test origins.

```sh
ln -sf ../node_modules/pdfjs-dist/build/pdf.worker.mjs dist/pdf.worker.mjs
python3 -m http.server 4175 --bind 127.0.0.1 --directory dist
chromium --headless --no-sandbox --disable-dev-shm-usage --remote-debugging-port=9222 --remote-allow-origins='*' --user-data-dir=/workspace/work/chrome about:blank
node scripts/ui-polish-browser.mjs
```

Run the server and Chromium in separate terminals. Set `HIREMIND_SCREENSHOTS` to save screenshots under another directory. The driver uses Chromium DevTools Protocol and Node's built-in WebSocket.

UI UX Pro Max revision `968fb31` generated the Master and both override files. Run its `src/ui-ux-pro-max/scripts/search.py` from the repository checkout, then apply the project rules in the committed Master.

```sh
python3 /workspace/work/ui-ux-pro-max/src/ui-ux-pro-max/scripts/search.py "AI resume analysis SaaS job seekers developers" --design-system --persist -p "HireMind AI" --output-dir "$PWD" --page dashboard
python3 /workspace/work/ui-ux-pro-max/src/ui-ux-pro-max/scripts/search.py "AI resume analysis SaaS job seekers developers" --design-system --persist -p "HireMind AI" --output-dir "$PWD" --page resume
```

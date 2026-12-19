# HireMind AI

HireMind is a workspace for reviewing candidates and preparing for your own job search. The hiring side keeps a candidate register with stages, notes, and interview scheduling. The career side checks a resume against a job description, runs mock interviews and practice quizzes, and builds learning roadmaps.

It is a React 19 + TypeScript app built with Vite. AI features run on Google Gemini (3.8 Flash) with your own API key. Without a key, the resume checker still works: it falls back to a local audit that runs on your machine.

## What it does

- **Hiring register:** add candidates, move them through stages, keep notes and decisions, and schedule interviews. The register stays in this browser, with separate records for guests and each account.
- **Resume analyzer:** upload a PDF or paste your resume text. Add a job description to check its keywords. Review the ATS score, the score breakdown, matched and missing keywords, and a checklist of changes. AI review can suggest bullet rewrites.
- **Candidate ranking:** paste a job description and the register is ordered by the same ATS audit, with matched and missing keywords per candidate. The panel says plainly that short application notes score lower than a full resume, so use the order to pick who to review first.
- **Matching roles:** after an analysis, the app can rank a small set of sample job postings against your resume by meaning, using Gemini embeddings. The app labels these postings as samples.
- **Mock interviews:** pick a role and question set, answer in writing, and get scored feedback with strengths and a model answer. A finished session downloads as a Markdown summary (overall score, category averages, every answer with its own scores and notes), built from the saved session only.
- **Practice quizzes and coding:** written quizzes and coding practice with timed sessions. JavaScript and Python run in the browser; C++ and Java get AI code review only, not a compiler.
- **Learning roadmaps:** a phased study plan for a target role, with topics, checklists, and resource links. A saved plan downloads as a Markdown file: the weekly time its length implies, the skills to work on, each phase with its topics and their resources, and a tick box per topic.
- **Dashboard:** a readiness overview pulled from your saved analyses, interviews, and roadmap progress.

## Run it

```bash
git clone https://github.com/sivasaiboggu/HireMind-AI.git
cd HireMind-AI
npm install
npm run dev
```

The app opens on port 3000.

For AI features, copy `.env.example` to `.env` and add your free Gemini key:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

Get one from [Google AI Studio](https://aistudio.google.com/apikey). The key is only used by your local dev server. Never put a provider key in a public hosted build: the build stops if one is configured, because a key baked into JavaScript is visible to every visitor.

Signing in is optional. With Supabase configured (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`), history and profiles sync to your account. As a guest, everything stays in the browser's local storage.

Use these commands to build and check the app.

```bash
npm run build    # production bundle
npm test         # node:test suites in tests/
npm run typecheck
```

### Check the resume worksheet in a browser

Open `/#/resume` with no API key. The worksheet shows the word minimum before submission. It marks the draft ready when both the role and resume are present, then opens the actual review report. PDF text extraction uses the worker packaged with the app.

For the optional browser regression, start a local production preview after building. With Python Playwright and Chromium installed, run:

```bash
python scripts/check-resume-proof.py http://127.0.0.1:4173
```

Use `--browser /path/to/chrome` for an existing Chromium binary or `--shots <folder>` to save screenshots. It uses a synthetic resume on localhost; it does not run a paid review.

## How the ATS score works

The score has four parts: keywords 40, sections 25, format 15, content 20. The results page shows each part and names the single fix that would help most.

Keyword matching is whole-token, so "javascript" does not count as "java" and "reaction" does not count as "react". A resume over 5 MB, or one with no readable text, is rejected with a clear message instead of failing quietly.

When the AI call fails (no key, quota, network), the analyzer falls back to the local audit and says so on screen. The local audit never invents rewrites. Ticking an item on the improvement checklist never changes a score; only re-running the audit does.

AI calls time out at 60 seconds and retry up to 3 times for temporary failures such as rate limits. A bad key or unknown model fails straight away instead of retrying.

## Limits

- **No key, no AI.** Interview feedback, rewrites, roadmaps, and role matching need a Gemini key. The resume audit is the only part with a local fallback.
- **Scores are a guide, not a verdict.** The ATS audit checks a resume against a job description with fixed rules. It does not predict whether a real recruiter or hiring system will shortlist you.
- **Guest data lives in one browser.** Clear browser data and guest history is gone. Sign in with Supabase configured if you want history kept.
- **AI routing depends on configuration.** The optional Supabase edge function (`supabase/functions/gemini-proxy`) routes AI calls server-side only when `VITE_GEMINI_PROXY_URL` is set and a user is signed in.
- **Some tools load extra code on demand.** PDF review loads PDF.js, and Python practice loads Pyodide.
- **Live Supabase behaviour is not fully covered by tests.** The suite uses mocked Supabase and storage. Row-level rules, token refresh, and multi-tab conflicts need a live test setup.

## Tests

Run `npm test` to check the ATS audit, candidate ranking, jobs-index search, output quality loop, retry and error handling, storage and auth boundaries, practice selection, and copy rules.

The [design system](design-system/hiremind-ai/MASTER.md) documents shared tokens and page rules. See [hiring workspace notes](docs/hiring-workspace.md) for the hiring flow.

## Author

**Boggu Sivasai**, [sivasaiboggu](https://github.com/sivasaiboggu)

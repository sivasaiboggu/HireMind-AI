const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const output = mkdtempSync(path.join(tmpdir(), 'hiremind-roadmap-report-tests-'));
process.on('exit', () => rmSync(output, { recursive: true, force: true }));
execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'),
  'src/services/roadmap-report.ts', 'src/services/study-pace.ts',
  '--module', 'commonjs', '--target', 'es2022',
  '--skipLibCheck', '--outDir', output]);

// The module imports the shared types, so tsc may root the output at src/
// and emit services/roadmap-report.js; accept either layout.
function loadCompiled() {
  for (const candidate of [path.join(output, 'roadmap-report.js'), path.join(output, 'services', 'roadmap-report.js')]) {
    try {
      return require(candidate);
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error;
    }
  }
  throw new Error(`compiled roadmap-report.js not found under ${output}`);
}
const { buildRoadmapReport, roadmapReportFileName } = loadCompiled();

// All fixtures are synthetic.
const topic = (id, overrides = {}) => ({
  id,
  name: `Topic ${id}`,
  level: 'Beginner',
  description: `About topic ${id}.`,
  whyItMatters: `Reason ${id}.`,
  resources: [{ type: 'article', title: `Read ${id}`, url: `https://example.test/${id}` }],
  ...overrides,
});
const plan = (overrides = {}) => ({
  id: 'plan-1',
  timestamp: new Date(2026, 11, 15, 10, 0).getTime(),
  role: 'Frontend Engineer',
  totalWeeks: 24,
  experienceLevel: 'Beginner',
  currentSkills: ['HTML', 'CSS'],
  completedPhases: [],
  skillGaps: [{ name: 'TypeScript', demandPercentage: 80, gapPercentage: 60 }],
  phases: [
    { id: 'p1', title: 'Foundations', weeks: 'Weeks 1-6', color: '#000', topics: [topic('a'), topic('b', { level: 'Intermediate' })] },
    { id: 'p2', title: 'Projects', weeks: 'Weeks 7-12', color: '#000', topics: [topic('c')] },
  ],
  ...overrides,
});

test('the file name carries the role and the plan date', () => {
  assert.equal(roadmapReportFileName(plan()), 'hiremind-study-plan-frontend-engineer-2026-12-15.md');
  assert.equal(roadmapReportFileName(plan({ role: '  ML / AI  ' })), 'hiremind-study-plan-ml-ai-2026-12-15.md');
});

test('the header states the plan size and the weekly time from its own length', () => {
  const md = buildRoadmapReport(plan());
  assert.match(md, /^# Study plan: Frontend Engineer$/m);
  // 24 weeks is the middle band in study-pace, so 10 hours a week.
  assert.match(md, /2026-12-15 - 24 weeks - 3 topics - about 10 hours a week/);
  assert.match(md, /Level: Beginner/);
  assert.match(md, /Already known: HTML, CSS/);
});

test('skill gaps, phases and every topic resource are listed', () => {
  const md = buildRoadmapReport(plan());
  assert.match(md, /- TypeScript: 80% demand, your gap 60%/);
  assert.match(md, /### 1\. Foundations \(Weeks 1-6\)/);
  assert.match(md, /- \[ \] Topic a - Beginner/);
  assert.match(md, /  About topic a\./);
  assert.match(md, /  Why it matters: Reason a\./);
  assert.match(md, /  - \[Read a\]\(https:\/\/example\.test\/a\) \(article\)/);
  assert.match(md, /- \[ \] Topic b - Intermediate/);
});

test('a completed phase is marked done and an incomplete one is not', () => {
  const md = buildRoadmapReport(plan({ completedPhases: ['p1'] }));
  assert.match(md, /### 1\. Foundations \(Weeks 1-6\) - done/);
  assert.match(md, /### 2\. Projects \(Weeks 7-12\)\n/);
});

test('fields the plan does not have are left out, never filled with placeholders', () => {
  const bare = plan({
    experienceLevel: '',
    currentSkills: [],
    skillGaps: [],
    phases: [{ id: 'p1', title: 'Only phase', weeks: '', color: '#000', topics: [topic('a', { description: '', whyItMatters: '', resources: [] })] }],
  });
  const md = buildRoadmapReport(bare);
  assert.doesNotMatch(md, /Level:/);
  assert.doesNotMatch(md, /Already known:/);
  assert.doesNotMatch(md, /## Skills to work on/);
  assert.doesNotMatch(md, /Why it matters:/);
  assert.match(md, /### 1\. Only phase\n/);
  assert.match(md, /- \[ \] Topic a - Beginner/);
});

test('an empty plan says so instead of printing an empty phase list', () => {
  const md = buildRoadmapReport(plan({ phases: [], skillGaps: [] }));
  assert.match(md, /This plan has no phases\./);
  assert.match(md, /0 topics/);
});

test('a phase with no topics says so', () => {
  const md = buildRoadmapReport(plan({ phases: [{ id: 'p1', title: 'Empty', weeks: 'Week 1', color: '#000', topics: [] }] }));
  assert.match(md, /No topics listed for this phase\./);
});

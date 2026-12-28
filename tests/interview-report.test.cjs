const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const output = mkdtempSync(path.join(tmpdir(), 'hiremind-interview-report-tests-'));
process.on('exit', () => rmSync(output, { recursive: true, force: true }));
execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'),
  'src/services/interview-report.ts',
  '--module', 'commonjs', '--target', 'es2022',
  '--skipLibCheck', '--outDir', output]);
// The module imports the shared types, so tsc may root the output at src/
// and emit services/interview-report.js; accept either layout.
function loadCompiled() {
  for (const candidate of [path.join(output, 'interview-report.js'), path.join(output, 'services', 'interview-report.js')]) {
    try {
      return require(candidate);
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error;
    }
  }
  throw new Error(`compiled interview-report.js not found under ${output}`);
}
const { buildInterviewReport, interviewReportFileName } = loadCompiled();

// All fixtures are synthetic.
const feedback = (overrides = {}) => ({
  overallScore: 7,
  accuracy: 7,
  clarity: 8,
  depth: 6,
  examples: 5,
  strengths: ['Clear structure'],
  improvements: ['Add a concrete example'],
  modelAnswer: 'A stronger answer would...',
  ...overrides,
});
const answer = (id, overrides = {}) => ({
  question: { id, text: `Question ${id}?`, category: 'technical' },
  userAnswer: `Answer ${id}`,
  feedback: feedback(),
  timestamp: 1_765_000_000_000,
  ...overrides,
});
const session = (overrides = {}) => ({
  id: 'session-1',
  timestamp: new Date(2026, 11, 11, 12, 0).getTime(),
  config: {
    jobRole: 'Frontend Engineer',
    techStack: ['React', 'TypeScript'],
    difficulty: 'Intermediate',
    interviewType: 'technical',
    questionCount: 2,
  },
  answers: [
    answer('a'),
    answer('b', {
      question: { id: 'b', text: 'Question b?', category: 'behavioral' },
      feedback: feedback({ overallScore: 8 }),
    }),
  ],
  overallScore: 7.5,
  ...overrides,
});

test('the file name carries the role and the session date', () => {
  assert.equal(interviewReportFileName(session()), 'hiremind-interview-report-frontend-engineer-2026-12-11.md');
  const odd = session({ config: { ...session().config, jobRole: '  ML / AI Intern!! ' } });
  assert.equal(interviewReportFileName(odd), 'hiremind-interview-report-ml-ai-intern-2026-12-11.md');
});

test('the report carries the score, the per-category averages and the shared improvement list', () => {
  const md = buildInterviewReport(session());
  assert.match(md, /^# Mock interview: Frontend Engineer$/m);
  assert.match(md, /Overall: 7\.5 \/ 10 across 2 answers/);
  // One average per category, each from that category's own answers.
  assert.match(md, /- behavioral: 8\.0 \/ 10 \(1 answer\)/);
  assert.match(md, /- technical: 7\.0 \/ 10 \(1 answer\)/);
  assert.match(md, /## What to work on\n\n- Add a concrete example\n/);
  // The shared improvement note appears once in the summary and once under
  // each answer that raised it, never twice in the summary list.
  assert.equal(md.match(/- Add a concrete example/g).length, 3);
});

test('each answer keeps its own text, scores and notes', () => {
  const md = buildInterviewReport(session());
  assert.match(md, /### 1\. Question a\? \(7\.0 \/ 10\)/);
  assert.match(md, /Your answer:\n\nAnswer a/);
  assert.match(md, /Scores: accuracy 7\.0, clarity 8\.0, depth 6\.0, examples 5\.0/);
  assert.match(md, /What worked:\n\n- Clear structure/);
  assert.match(md, /Example answer:\n\nA stronger answer would\.\.\./);
});

test('an empty answer is stated plainly instead of leaving a blank line', () => {
  const md = buildInterviewReport(session({ answers: [answer('a', { userAnswer: '   ' })] }));
  assert.match(md, /Your answer:\n\nNo answer was recorded\./);
});

test('a session with no feedback details omits those headings rather than inventing content', () => {
  const bare = session({
    answers: [answer('a', {
      feedback: feedback({ strengths: [], improvements: [], modelAnswer: '', examples: 0 }),
    })],
  });
  const md = buildInterviewReport(bare);
  assert.doesNotMatch(md, /What worked:/);
  assert.doesNotMatch(md, /What to work on:/);
  assert.doesNotMatch(md, /Example answer:/);
  assert.match(md, /Scores: accuracy 7\.0, clarity 8\.0, depth 6\.0, examples 0\.0/);
});

test('a session with no saved answers says so and still names the role', () => {
  const md = buildInterviewReport(session({ answers: [], overallScore: 0 }));
  assert.match(md, /Overall: 0\.0 \/ 10 across 0 answers/);
  assert.match(md, /This session has no saved answers\./);
  assert.doesNotMatch(md, /## Scores by category/);
});

test('the report never claims to be a hiring decision or a promise', () => {
  const md = buildInterviewReport(session());
  assert.doesNotMatch(md, /guarantee|hired|will pass|hiring decision/i);
});

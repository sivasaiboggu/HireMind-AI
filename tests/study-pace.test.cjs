const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const output = mkdtempSync(path.join(tmpdir(), 'hiremind-study-pace-tests-'));
process.on('exit', () => rmSync(output, { recursive: true, force: true }));
execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'),
  'src/services/study-pace.ts',
  '--module', 'commonjs', '--target', 'es2022',
  '--skipLibCheck', '--outDir', output]);
const { weeklyStudyHours } = require(path.join(output, 'study-pace.js'));

test('a compressed ~3 month plan asks for the most weekly time', () => {
  assert.equal(weeklyStudyHours(12), 15);
  assert.equal(weeklyStudyHours(13), 15);
});

test('a ~6 month plan asks for a moderate weekly time', () => {
  assert.equal(weeklyStudyHours(24), 10);
  assert.equal(weeklyStudyHours(26), 10);
});

test('a ~1 year plan asks for the least weekly time', () => {
  assert.equal(weeklyStudyHours(48), 6);
  assert.equal(weeklyStudyHours(52), 6);
});

test('a missing or broken week count gets the default, not a crash', () => {
  // totalWeeks is sanitized before saving, but an old or hand-edited record
  // must never render "NaN hours per week".
  assert.equal(weeklyStudyHours(0), 10);
  assert.equal(weeklyStudyHours(NaN), 10);
  assert.equal(weeklyStudyHours(-4), 10);
});

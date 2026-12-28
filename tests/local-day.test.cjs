const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const output = mkdtempSync(path.join(tmpdir(), 'hiremind-local-day-tests-'));
process.on('exit', () => rmSync(output, { recursive: true, force: true }));
execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'),
  'src/services/dates.ts', '--module', 'commonjs', '--target', 'es2022',
  '--skipLibCheck', '--outDir', output]);
const { localDay } = require(path.join(output, 'dates.js'));

test('a date is the one on the clock where the person is, not the UTC one', () => {
  // Built from local parts, so the expected date holds in every timezone the
  // suite runs in: the old UTC slice only agreed with it east of Greenwich.
  assert.equal(localDay(new Date(2026, 11, 28, 0, 30).getTime()), '2026-12-28');
  assert.equal(localDay(new Date(2026, 11, 28, 23, 30).getTime()), '2026-12-28');
  assert.equal(localDay(new Date(2027, 0, 1, 0, 0).getTime()), '2027-01-01');
});

test('the month and day are always two digits', () => {
  assert.equal(localDay(new Date(2026, 0, 5, 12, 0).getTime()), '2026-01-05');
});

test('a timestamp that is not a real time fails loudly instead of printing a made-up date', () => {
  for (const bad of [Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => localDay(bad), /Invalid timestamp/);
  }
});

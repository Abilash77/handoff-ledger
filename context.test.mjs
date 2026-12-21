import test from 'node:test';
import assert from 'node:assert/strict';
import { improved } from './context.mjs';
import { extract } from './extract.mjs';

const day = '2028-02-28';
test('preserves the original demo fields and rejects invalid input', () => {
  const text = [
    'Maya: I will send the pricing sheet by tomorrow.',
    'Ravi: I will publish the launch page by Friday after the pricing sheet.',
    'Team: Someone needs to check the mobile layout.',
    'Leah: Maybe I can review the copy next week.',
  ].join('\r\n');
  assert.deepEqual(
    improved(text, day),
    extract(text, day).map((row) => ({ ...row, conflict: false }))
  );
  assert.throws(() => improved('', '2027-02-29'), TypeError);
  assert.throws(() => improved(null), TypeError);
});

test('splits shared subjects without losing source evidence or date boundaries', () => {
  const quote = '  Ed: I’ll send the plan in two days and update the log tomorrow.  ';
  const rows = improved('\n' + quote, day);
  assert.deepEqual(
    rows.map((r) => [r.owner, r.due, r.line, r.quote]),
    [
      ['Ed', '2028-03-01', 2, quote],
      ['Ed', '2028-02-29', 2, quote],
    ]
  );
});

test('ownership and date changes keep both sides visible for review', () => {
  const rows = improved(
    'Ed: I will send the plan tomorrow.\nSam: I will take that instead.\nMove it to Friday.',
    day
  );
  assert.deepEqual(
    rows.map((r) => [r.owner, r.due, r.conflict]),
    [
      ['Ed', '2028-02-29', true],
      ['Sam', '2028-02-29', true],
      ['Sam', '2028-03-03', true],
    ]
  );
  assert.ok(rows.every((r) => r.confidence === 'Low' && !('acceptedAt' in r)));
});

test('a cancellation flags only its target and creates no new work', () => {
  const rows = improved('Ed: I will send the plan.\nLu: I will file the report.\nCancel the plan.', day);
  assert.deepEqual(
    rows.map((r) => r.conflict),
    [true, false]
  );
  assert.match(rows[0].reason, /cancellation \(line 3\)/);
});

test('informal and reported work retain attribution', () => {
  const rows = improved(
    "Joe: Jo said she would book the hall by Fri.\nBen: I'm gonna check the times tmrw.",
    day
  );
  assert.deepEqual(
    rows.map((r) => [r.owner, r.due]),
    [
      ['Jo', '2028-03-03'],
      ['Ben', '2028-02-29'],
    ]
  );
  assert.equal(rows[0].confidence, 'Low');
});

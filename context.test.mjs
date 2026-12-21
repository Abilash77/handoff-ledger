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

test('explicit revisions keep only current terms and require review', () => {
  const rows = improved(
    'Ed: I will send the plan tomorrow.\nSam: I will take that instead.\nMove it to Friday.',
    day
  );
  assert.deepEqual(
    rows.map((r) => [r.owner, r.due, r.conflict]),
    [['Sam', '2028-03-03', false]]
  );
  assert.ok(rows.every((r) => r.confidence === 'Low' && !('acceptedAt' in r)));
});

test('a named cancellation removes only its target', () => {
  const rows = improved('Ed: I will send the plan.\nLu: I will file the report.\nCancel the plan.', day);
  assert.deepEqual(
    rows.map((r) => r.conflict),
    [false]
  );
  assert.equal(rows[0].owner, 'Lu');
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

test('conflicting source claims clear only disputed fields and survive a repeat', () => {
  const text = [
    'Ari: The sales board lists Vega for the route report by Tuesday.',
    'Bo: The rollout board lists Imani for the route report by Thursday.',
    'Ari: Vega owns the route report by Tuesday.',
  ].join('\n');
  const result = improved(text, day);
  assert.equal(result.length, 1);
  assert.deepEqual(
    [result[0].owner, result[0].due, result[0].conflict, result[0].confidence],
    ['', '', true, 'Low']
  );
  assert.match(result[0].reason, /source lines/);
  assert.ok(text.split('\n').includes(result[0].quote));
});

test('an explicit correction replaces old terms, including the referenced date', () => {
  const revised = improved(
    'Mara: I will send the rate card Tuesday.\nMara: Correction, the rate card is due Friday.',
    day
  );
  assert.deepEqual(
    revised.map((row) => [row.owner, row.due, row.conflict]),
    [['Mara', '2028-03-03', false]]
  );
  const unknown = improved(
    "Mara: I will send the rate card Tuesday.\nMara: The deadline is withdrawn and there's no new date.",
    day
  );
  assert.equal(unknown[0].due, '');
});

test('two actions on one artifact remain separate, and vague ownership is not invented', () => {
  const text = 'Mara: I will draft the team rota.\nAri: I will review the team rota.\nBo: I can take that.';
  const result = improved(text, day);
  assert.deepEqual(
    result.map((row) => [row.owner, row.conflict]),
    [
      ['Mara', false],
      ['Ari', false],
    ]
  );
});

test('cancellation and completion status produce no replacement task', () => {
  const text =
    'Mara: I can send the retention report Friday.\nMara: Scratch the retention report. It already went out.';
  assert.deepEqual(improved(text, day), []);
});

test('a conditional trigger is not mistaken for the task deadline', () => {
  const [row] = improved("Nora: If the dock opens tomorrow, I'll prepare the labels.", day);
  assert.equal(row.due, '');
  assert.equal(row.dependency, 'dock opens tomorrow');
});

test('a reported counter-assignment and an echoed first-person claim are compared', () => {
  const text =
    'Dev: The ops note has Cam down to prepare the packet by Friday.\nSam: The desk note has me down to prepare the packet by Friday.\nCam: So will I.';
  const rows = improved(text, day);
  assert.deepEqual(
    rows.map((row) => [row.owner, row.due, row.conflict]),
    [['', '2028-03-03', true]]
  );
});

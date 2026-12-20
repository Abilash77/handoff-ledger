import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, wouldCycle } from './graph.mjs';

const today = '2026-12-20';
function item(id, deps = [], changes = {}) {
  return {
    id, deps, title: 'Send ' + id, deliverable: id, owner: 'Lee', due: today,
    acceptedAt: '2026-12-10T12:00:00Z', updatedAt: '2026-12-19T12:00:00Z',
    status: 'Done', evidence: 'Report 17', reviewer: 'Pat', decision: 'approved',
    verdictNote: 'All checks passed', unresolved: '', ...changes
  };
}

test('labeled review decisions and downstream availability', t => {
  const source = changes => item('source', [], changes);
  const linked = item('source', ['a']);
  const cases = [
    ['approved', true, source()],
    ['approved after deadline', true, source({ due: '2026-12-11' })],
    ['open despite stale verdict', false, source({ status: 'Open' })],
    ['still working', false, source({ status: 'In progress' })],
    ['blank owner', false, source({ owner: ' ' })],
    ['acceptance reset', false, source({ acceptedAt: '' })],
    ['damaged acceptance', false, source({ acceptedAt: 'unknown' })],
    ['absent proof', false, source({ evidence: '' })],
    ['invisible proof', false, source({ evidence: ' \u200b ' })],
    ['claimed only', false, source({ decision: 'pending' })],
    ['rejected', false, source({ decision: 'rejected' })],
    ['missing reviewer', false, source({ reviewer: '' })],
    ['self review', false, source({ reviewer: ' ＬＥＥ ' })],
    ['no review reason', false, source({ verdictNote: '\t' })],
    ['external dependency', false, source({ unresolved: 'Waiting on supplier' })],
    ['missing prerequisite', false, linked],
    ['approved chain', true, linked, item('a', ['b']), item('b')],
    ['revised upstream proof awaiting review', false, linked, item('a', ['b']),
      item('b', [], { evidence: 'Report 18', decision: 'pending', reviewer: '', verdictNote: '' })],
    ['unrelated rejection', true, linked, item('a'), item('b', [], { decision: 'rejected' })],
    ['approved branches', true, item('source', ['a', 'b']), item('a'), item('b')],
    ['one rejection', false, item('source', ['a', 'b']), item('a'), item('b', [], { decision: 'rejected' })],
    ['cycle', false, linked, item('a', ['source'])]
  ];
  const probe = item('probe', ['source'], { status: 'Open', decision: 'pending' });
  for (const [name, expected, ...inputs] of cases) {
    const results = analyze([probe, ...inputs], today);
    assert.equal(results.get('source').verified, expected, name);
    assert.equal(results.get('probe').blocked, !expected, name);
  }
  const positive = cases.filter(row => row[1]).length;
  t.diagnostic(`${cases.length} correct, ${positive} available, ${cases.length - positive} blocked, 0 false unblocks`);
});

test('diamond deduplicates shared impact and lists every affected prerequisite', () => {
  const items = [
    item('ship', ['docs', 'qa', 'docs']), item('docs', ['build']), item('qa', ['build']),
    item('build', [], { decision: 'pending' }), item('other')
  ];
  const snapshot = structuredClone(items);
  const results = analyze(items, today);
  assert.deepEqual(results, analyze([...items].reverse(), today));
  assert.deepEqual(items, snapshot);
  assert.deepEqual(results.get('ship').blockers, ['build', 'docs', 'qa']);
  assert.deepEqual(results.get('build').impact, ['docs', 'qa', 'ship']);
  assert.equal(results.get('build').blocked, false);
  assert.equal(results.get('other').verified, true);
  items[3].decision = 'approved';
  assert.equal(analyze(items, today).get('ship').verified, true);
});

test('cycle checks distinguish members, descendants and repairs', () => {
  const items = [item('a', ['b']), item('b', ['a']), item('c', ['a']), item('d', ['d'])];
  assert.equal(wouldCycle(items, 'a', ['c']), true);
  assert.equal(wouldCycle(items, 'a', []), false);
  assert.equal(wouldCycle(items, 'new', ['new']), true);
  assert.equal(wouldCycle(items, 'c', ['b']), false);
  const results = analyze(items, today);
  for (const id of ['a', 'b', 'd']) {
    assert.equal(results.get(id).cycle, true);
    assert.equal(results.get(id).blocked, true);
    assert.ok(!results.get(id).impact.includes(id));
  }
  assert.equal(results.get('c').cycle, false);
  assert.deepEqual(results.get('c').blockers, ['a', 'b']);
});

test('missing IDs propagate through opaque keys and ambiguous IDs fail', () => {
  const items = [item('__proto__', ['constructor']), item('constructor', ['absent'])];
  const results = analyze(items, today);
  assert.deepEqual(results.get('__proto__').blockers, ['absent', 'constructor']);
  assert.ok(results.get('__proto__').risks.includes('Missing dependency'));
  assert.throws(() => analyze([items[0], ...items], today), /Duplicate/);
  assert.equal(analyze([], today).size, 0);
});

test('calendar thresholds, upstream deadlines and concurrent warnings', () => {
  const due = item('release', ['build'], { status: 'In progress', updatedAt: '2026-12-13T23:59:59Z' });
  const late = item('build', [], { due: '2026-12-21', decision: 'rejected' });
  const risks = analyze([due, late], today).get('release').risks;
  assert.deepEqual(risks, ['Blocked by prerequisites', 'Prerequisite due later', 'Stale for 7+ days']);
  assert.deepEqual(analyze([due, item('build')], today, 8).get('release').risks, []);
  const old = item('old', [], { due: '2026-12-19', acceptedAt: '', evidence: '  ', decision: 'pending' });
  assert.deepEqual(analyze([old], today).get('old').risks,
    ['Awaiting acceptance', 'Missing proof', 'Awaiting review', 'Overdue']);
});

test('similar work flags conflicting terms without combining identities', () => {
  const items = [item('a'), item('b', [], { title: ' SEND  A ', owner: 'Ali', due: '2026-12-23' }),
    item('c', [], { deliverable: 'Ａ' }), item('d', [], { deliverable: '' }), item('e', [], { deliverable: '' })];
  const results = analyze(items, today);
  assert.deepEqual(results.get('a').risks,
    ['Possible duplicate', 'Conflicting owner', 'Conflicting deadline', 'Conflicting deliverable']);
  assert.deepEqual(results.get('c').risks, ['Possible duplicate']);
  assert.deepEqual(results.get('d').risks, []);
  assert.equal(results.get('a').verified, true);
});

test('every three-item graph agrees with iterative prerequisite release', () => {
  const ids = ['a', 'b', 'c'];
  for (let edges = 0; edges < 512; edges++) {
    for (let pending = 0; pending < 8; pending++) {
      const items = ids.map((id, i) => item(id, ids.filter((_, j) => edges & (1 << (3*i+j))),
        { decision: pending & (1 << i) ? 'pending' : 'approved' }));
      const ready = new Set();
      for (let round = 0; round < ids.length; round++) {
        for (const task of items) {
          if (task.decision === 'approved' && task.deps.every(dep => ready.has(dep))) ready.add(task.id);
        }
      }
      const results = analyze(items, today);
      for (const task of items) {
        const state = results.get(task.id);
        assert.equal(state.verified, ready.has(task.id));
        assert.equal(state.blocked, task.deps.some(dep => !ready.has(dep)));
      }
    }
  }
});

test('250-item chain and dense dependency timing', t => {
  const ids = Array.from({ length: 250 }, (_, i) => String(i));
  for (const shape of ['chain', 'dense']) {
    const inputs = ids.map((id, i) => item(id, ids.slice(shape === 'dense' ? 0 : Math.max(0, i-1), i),
      { decision: i ? 'approved' : 'pending' }));
    const timings = [];
    for (let i = -5; i < 30; i++) {
      const start = performance.now();
      const results = analyze(inputs, today);
      const elapsed = performance.now() - start;
      assert.equal(results.get('0').impact.length, 249);
      assert.equal(results.get('249').blockers.length, 249);
      if (i >= 0) timings.push(elapsed);
    }
    timings.sort((a, b) => a-b);
    t.diagnostic(`${shape} p50 ${timings[14].toFixed(2)} ms, p95 ${timings[28].toFixed(2)} ms`);
  }
});

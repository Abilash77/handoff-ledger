/**
 * @typedef {{ id: string, title: string, owner: string, due: string, acceptedAt: string,
 * evidence: string, deliverable: string, updatedAt: string, status: 'Open'|'In progress'|'Done',
 * deps: string[], unresolved: string, decision: 'pending'|'approved'|'rejected',
 * reviewer: string, verdictNote: string, missingProof?:boolean }} Commitment
 * @typedef {{ blocked: boolean, blockers: string[], impact: string[], risks: string[],
 * verified: boolean, cycle: boolean }} Analysis
 */

/**
 * Include dangling references. A vertex reaches itself exactly when it is in a cycle.
 * @param {Map<string, Commitment>} index
 * @param {string[]} deps
 */
function ancestors(index, deps) {
  const reached = new Set(deps);
  // Set iteration visits newly inserted elements once, even for cyclic inputs.
  for (const id of reached) {
    for (const parent of index.get(id)?.deps ?? []) reached.add(parent);
  }
  return reached;
}

/**
 * Test the proposed replacement edges, including edits to a new item.
 * @param {Commitment[]} items
 * @param {string} id
 * @param {string[]} deps
 */
export function wouldCycle(items, id, deps) {
  const index = new Map(items.map((item) => [item.id, item]));
  return ancestors(index, deps).has(id);
}

/** @param {string} value */
function graphKey(value) {
  return (value ?? '')
    .normalize('NFKC')
    .replace(/\p{Default_Ignorable_Code_Point}/gu, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/** @param {Commitment} item */
function reviewRisks(item) {
  const risks = [];
  if (item.missingProof) risks.push('Missing evidence');
  const owner = graphKey(item.owner);
  if (!owner) risks.push('Unassigned');
  if (!Number.isFinite(Date.parse(item.acceptedAt))) risks.push('Awaiting acceptance');
  if (item.status === 'Done') {
    if (!graphKey(item.evidence)) risks.push('Missing proof');
    if (item.decision === 'rejected') risks.push('Proof rejected');
    else if (item.decision !== 'approved') risks.push('Awaiting review');
    else {
      const reviewer = graphKey(item.reviewer);
      if (!reviewer) risks.push('Missing reviewer');
      else if (reviewer === owner) risks.push('Needs a different reviewer');
      if (!graphKey(item.verdictNote)) risks.push('Missing review reason');
    }
  }
  if (graphKey(item.unresolved)) risks.push('Unresolved dependency');
  return risks;
}

/**
 * Compare normalized terms, keeping potential matches separate from the review gate.
 * @param {Commitment[]} items
 * @param {Map<string, Analysis>} results
 */
function flagSimilarWork(items, results) {
  const terms = items.map((item) => ({
    id: item.id,
    title: graphKey(item.title),
    output: graphKey(item.deliverable),
    owner: graphKey(item.owner),
    due: item.due,
  }));
  for (const a of terms) {
    const peers = terms.filter(
      (b) => a.id !== b.id && ((a.title && a.title === b.title) || (a.output && a.output === b.output))
    );
    if (!peers.length) continue;
    const risks = results.get(a.id)?.risks;
    risks?.push('Possible duplicate');
    for (const field of /** @type {const} */ (['owner', 'due', 'output'])) {
      if (a[field] && peers.some((b) => b[field] && a[field] !== b[field])) {
        const label = { owner: 'owner', due: 'deadline', output: 'deliverable' }[field];
        risks?.push('Conflicting ' + label);
      }
    }
  }
}

/**
 * Analyze a validated workspace snapshot, without retaining or mutating it.
 * @param {Commitment[]} items
 * @param {string} today Calendar day in YYYY-MM-DD format
 * @param {number} [staleDays]
 * @returns {Map<string, Analysis>}
 */
export function analyze(items, today, staleDays = 7) {
  const index = new Map(items.map((item) => [item.id, item]));
  if (index.size !== items.length) throw new Error('Duplicate commitment ID');
  /** @type {Map<string, Analysis>} */
  const results = new Map();
  /** @type {Map<string, string[]>} */
  const upstream = new Map();
  /** @type {Set<string>} */
  const eligible = new Set();
  for (const item of items) {
    const parents = ancestors(index, item.deps);
    const cycle = parents.delete(item.id);
    upstream.set(item.id, [...parents].sort());
    const risks = reviewRisks(item);
    if (cycle) risks.push('Dependency cycle');
    if (!risks.length && item.status === 'Done') eligible.add(item.id);
    results.set(item.id, { blocked: false, blockers: [], impact: [], risks, verified: false, cycle });
  }

  // The full ancestor set already contains every prerequisite of each ancestor.
  // Checking local eligibility across it avoids any dependence on input order.
  for (const [id, result] of results) {
    const parents = upstream.get(id) ?? [];
    result.verified = eligible.has(id) && parents.every((parent) => eligible.has(parent));
    for (const parent of parents) results.get(parent)?.impact.push(id);
  }

  const staleBefore = Date.parse(today) + (1 - staleDays) * 86400000;
  for (const [id, result] of results) {
    const item = index.get(id);
    if (!item) continue;
    result.impact.sort();
    if (result.verified) continue;
    const { risks } = result;
    const parents = upstream.get(id) ?? [];
    result.blockers = parents.filter((parent) => !results.get(parent)?.verified);
    result.blocked = result.cycle || !!graphKey(item.unresolved) || result.blockers.length > 0;
    if (result.blockers.length) risks.push('Blocked by prerequisites');
    if (result.blockers.some((parent) => !index.has(parent))) risks.push('Missing dependency');
    if (!item.due) risks.push('No due date');
    else {
      if (item.due < today) risks.push('Overdue');
      if (result.blockers.some((parent) => (index.get(parent)?.due ?? '') > item.due)) {
        risks.push('Prerequisite due later');
      }
    }
    if (Date.parse(item.updatedAt) < staleBefore) {
      risks.push('Stale for ' + staleDays + '+ days');
    }
  }
  flagSimilarWork(items, results);
  return results;
}

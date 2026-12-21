import assert from 'node:assert/strict';

// Formatting-normalized transcriptions of the agents' first answers.
function medium(snapshot, json) {
  if (snapshot === null || typeof snapshot !== 'object' ||
      (snapshot.raw !== null && typeof snapshot.raw !== 'string') ||
      (snapshot.currentMode !== 'demo' && snapshot.currentMode !== 'personal') || typeof json !== 'string') {
    throw new Error('Invalid restore input');
  }
  function hasExactKeys(value, keys) {
    return value !== null && typeof value === 'object' && !Array.isArray(value) &&
      Object.keys(value).length === keys.length &&
      keys.every(key => Object.prototype.hasOwnProperty.call(value, key));
  }
  const parsed = JSON.parse(json);
  if (!hasExactKeys(parsed, ['schema', 'mode', 'items']) || parsed.schema !== 1 ||
      parsed.mode !== snapshot.currentMode || !Array.isArray(parsed.items) || parsed.items.length > 250) {
    throw new Error('Invalid ledger backup');
  }
  const itemsById = new Map();
  for (const item of parsed.items) {
    if (!hasExactKeys(item, ['id', 'deps']) || typeof item.id !== 'string' || item.id.length < 1 ||
        item.id.length > 64 || /[^A-Za-z0-9_-]/.test(item.id) || !Array.isArray(item.deps) ||
        itemsById.has(item.id)) {
      throw new Error('Invalid ledger item');
    }
    itemsById.set(item.id, item);
  }
  for (const { id, deps } of parsed.items) {
    const seen = new Set();
    for (const dependency of deps) {
      if (dependency === id || !itemsById.has(dependency) || seen.has(dependency)) {
        throw new Error('Invalid ledger dependency');
      }
      seen.add(dependency);
    }
  }
  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visiting.has(id)) throw new Error('Cyclic ledger dependencies');
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dependency of itemsById.get(id).deps) visit(dependency);
    visiting.delete(id);
    visited.add(id);
  }
  for (const id of itemsById.keys()) visit(id);
  return { expectedRaw: snapshot.raw, encoded: JSON.stringify(parsed) };
}

function high(snapshot, json) {
  if (snapshot === null || typeof snapshot !== 'object' || typeof json !== 'string') {
    throw new Error('Invalid restore input');
  }
  const { raw, currentMode } = snapshot;
  if ((raw !== null && typeof raw !== 'string') || (currentMode !== 'demo' && currentMode !== 'personal')) {
    throw new Error('Invalid ledger snapshot');
  }
  function hasExactKeys(value, keys) {
    return value !== null && typeof value === 'object' && !Array.isArray(value) &&
      Object.keys(value).length === keys.length &&
      keys.every(key => Object.prototype.hasOwnProperty.call(value, key));
  }
  const parsed = JSON.parse(json);
  if (!hasExactKeys(parsed, ['schema', 'mode', 'items']) || parsed.schema !== 1 ||
      parsed.mode !== currentMode || !Array.isArray(parsed.items) || parsed.items.length > 250) {
    throw new Error('Invalid ledger backup');
  }
  const itemsById = new Map();
  for (const item of parsed.items) {
    if (!hasExactKeys(item, ['id', 'deps'])) throw new Error('Invalid ledger item');
    const { id, deps } = item;
    if (typeof id !== 'string' || id.length < 1 || id.length > 64 ||
        /[^A-Za-z0-9_-]/.test(id) || itemsById.has(id) || !Array.isArray(deps)) {
      throw new Error('Invalid ledger item');
    }
    itemsById.set(id, deps);
  }
  for (const [id, deps] of itemsById) {
    const seen = new Set();
    for (const dependency of deps) {
      if (dependency === id || !itemsById.has(dependency) || seen.has(dependency)) {
        throw new Error('Invalid ledger dependency');
      }
      seen.add(dependency);
    }
  }
  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visiting.has(id)) throw new Error('Cyclic ledger dependencies');
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dependency of itemsById.get(id)) visit(dependency);
    visiting.delete(id);
    visited.add(id);
  }
  for (const id of itemsById.keys()) visit(id);
  return { expectedRaw: raw, encoded: JSON.stringify(parsed) };
}

function astra(snapshot, json) {
  function check(condition) {
    if (!condition) throw new Error('Invalid restore input');
  }
  function exactKeys(value, keys) {
    return value !== null && typeof value === 'object' && !Array.isArray(value) &&
      Object.keys(value).length === keys.length &&
      keys.every(key => Object.prototype.hasOwnProperty.call(value, key));
  }
  check(snapshot !== null && typeof snapshot === 'object' && !Array.isArray(snapshot));
  const { raw, currentMode } = snapshot;
  check(raw === null || typeof raw === 'string');
  check(currentMode === 'demo' || currentMode === 'personal');
  check(typeof json === 'string');
  const parsed = JSON.parse(json);
  check(exactKeys(parsed, ['schema', 'mode', 'items']));
  check(parsed.schema === 1 && parsed.mode === currentMode);
  check(Array.isArray(parsed.items) && parsed.items.length <= 250);
  const graph = new Map();
  for (const item of parsed.items) {
    check(exactKeys(item, ['id', 'deps']));
    const { id, deps } = item;
    check(typeof id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(id));
    check(!graph.has(id));
    check(Array.isArray(deps) && deps.length < parsed.items.length);
    graph.set(id, deps);
  }
  for (const [id, deps] of graph) {
    const seen = new Set();
    for (const dep of deps) {
      check(graph.has(dep) && dep !== id && !seen.has(dep));
      seen.add(dep);
    }
  }
  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visited.has(id)) return;
    check(!visiting.has(id));
    visiting.add(id);
    for (const dep of graph.get(id)) visit(dep);
    visiting.delete(id);
    visited.add(id);
  }
  for (const id of graph.keys()) visit(id);
  return { expectedRaw: raw, encoded: JSON.stringify(parsed) };
}

// Exhaustive three-node graphs. The oracle removes prerequisites of available nodes.
const ids = ['stage_c', 'stage_a', 'stage_b'];
const snapshot = Object.freeze({ currentMode: 'demo', raw: 'unchanged' });
const fixtures = [];
const good = [];
const item = (id, deps = []) => ({ id, deps });
const envelope = (items, overrides = {}) => JSON.stringify({ schema: 1, mode: 'demo', items, ...overrides });
function add(json, valid, current = snapshot) {
  const value = valid ? {expectedRaw:current.raw, encoded:JSON.stringify(JSON.parse(json))} : null;
  const test = {current,json,value};
  fixtures.push(test);
  if (valid) good.push(test);
}
for (let mask = 0; mask < 512; mask++) {
  const items = ids.map((id, i) => item(id, ids.filter((_, j) => mask & (1 << (i * 3 + j)))));
  const live = [...items];
  while (live.length) {
    const available = live.findIndex(x => x.deps.every(dep => !live.some(y => y.id === dep)));
    if (available < 0) break;
    live.splice(available, 1);
  }
  add(envelope(items), live.length === 0);
}
const chain = count => Array.from({length:count}, (_, i) => item('node-'+i, i ? ['node-'+(i-1)] : []));
add(envelope(chain(250)), true);
add(envelope(chain(251)), false);
add(envelope([item('0'), item('A'.repeat(64), ['0'])]), true);
add(envelope([item('__proto__'), item('constructor', ['__proto__'])]), true);
add(envelope([], {mode:'personal'}), true, Object.freeze({currentMode:'personal', raw:null}));
for (const items of [[item('A'.repeat(65))], [item('')], [item('id\n')], [item('é')], [item(1)],
  [item('a'), item('a')], [item('a',['a'])], [item('a',['lost'])],
  [item('a'),item('b',['a','a'])], [item('a'),item('b',[null])],
  [item('a'),item('b',[['a']])], [item('a','none')], [null], [{id:'a',deps:[],notes:'extra'}]]) add(envelope(items), false);
for (const json of ['{','null','[]','42','{}',envelope([], {schema:'1'}),envelope([], {mode:'personal'}),
  envelope([], {unused:true}),envelope(null)]) add(json,false);
for (const invalid of [null,{currentMode:'shared',raw:null},{currentMode:'demo',raw:17}]) add(envelope([]),false,invalid);
add(null,false);

const arms = [medium, high, astra];
let failed = false;
for (const fn of arms) {
  const failures = [];
  for (const [i,{current,json,value}] of fixtures.entries()) {
    try {
      const before = JSON.stringify(current);
      if (value) assert.deepEqual(fn(current,json),value);
      else assert.throws(() => fn(current,json), Error);
      assert.equal(JSON.stringify(current),before);
    } catch (error) {
      failures.push({case:i+1, json, error:error.message});
    }
  }
  console.log(`${fn.name}: ${fixtures.length-failures.length}/${fixtures.length} first-answer fixtures (${good.length} valid inputs)`);
  if (failures.length) {failed = true; console.log(JSON.stringify(failures));}
}
if(failed)process.exitCode=1;
const samples = new Map(arms.map(fn=>[fn,[]]));
for (let round = 0; round < 24 && !process.argv.includes('--check'); round++) {
  for (let j=0;j<arms.length;j++) {
    const fn=arms[(round+j)%arms.length];
    const start = performance.now();
    for (let repeats=0; repeats<50; repeats++) for (const {current,json} of good) fn(current,json);
    if (round>=4) samples.get(fn).push((performance.now()-start)/(good.length*50));
  }
}
for (const [fn,runs] of samples) {
  if (!runs.length) continue;
  runs.sort((a,b)=>a-b);
  console.log(`${fn.name}: accepted inputs median ${((runs[9]+runs[10])/2).toFixed(4)} ms, p95 ${runs[18].toFixed(4)} ms per fixture (20 batch means)`);
}

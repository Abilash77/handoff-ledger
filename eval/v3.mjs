import {createHash} from 'node:crypto';
import {execFileSync, spawnSync} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const final = process.argv.includes('--final');
const judge = process.argv.includes('--judge');
const confirmation = process.argv.includes('--confirmation');
const firstBlind = process.argv.includes('--context-blind');
const prospective = process.argv.includes('--prospective');
const blind = firstBlind || confirmation || prospective;
const includePrevious = blind || process.argv.includes('--with-v31');
if ([final,judge,firstBlind,confirmation,prospective].filter(Boolean).length > 1) throw new Error('Select one holdout.');
if ((final || judge || blind) && process.argv.includes('--check')) throw new Error('Development thresholds apply only to the development set.');
const {rows, today} = await import(prospective ? './context-prospective.mjs' : confirmation ? './context-confirmation.mjs' : firstBlind ? './context-blind.mjs' : judge ? './judge-holdout.mjs' : final ? './final-holdout.mjs' : './v3-challenge.mjs');

const modes = ['rulesOnly', 'existingHybrid', 'improvedLocal'];
if(includePrevious)modes.splice(2,0,'v31');
const datasetSha256 = createHash('sha256').update(JSON.stringify(rows)).digest('hex');
if (prospective && datasetSha256 !== 'c6e8207f382a3f6b74f12b2054f061d1bd3f58ca25b7d6d3bd4fe1dd65347fd2') {
  throw new Error('Frozen prospective holdout changed.');
}
if (firstBlind && datasetSha256 !== '1446ccd73c6382b39732616715aa801c47df3eed358e6a0aab4c14006a09ed1f') {
  throw new Error('Frozen context holdout changed.');
}
if (confirmation && datasetSha256 !== '5395c5a3528b1cf2e775133083de42c4f2002b8f6d62f5478d6b0db21487bcd4') {
  throw new Error('Frozen confirmation holdout changed.');
}
if (final && datasetSha256 !== '9ff1e721128dcf03c3cadef097db62d940c6b9f5b5de10bf34016983eb1c9a79') {
  throw new Error('Frozen final holdout changed.');
}
if (judge && datasetSha256 !== 'c023436e119b4f0be07afabfc463af02ce15ebedfb981e9bf2bf5a963956cf13') {
  throw new Error('Frozen judge holdout changed.');
}
if (!final && !judge && !blind && datasetSha256 !== 'dd0e76cb6fde1299e12be06e52e0c66ab0bee9668a0686ef239ff2b1f2f59721') {
  throw new Error('Frozen v3 challenge data differs from the preregistered snapshot.');
}
const round = value => Number(value.toFixed(4));
const ratio = (count, denominator) => denominator ? round(count / denominator) : null;
const ignoreDeterminers = (blind && !process.argv.includes('--literal')) || process.argv.includes('--ignore-determiners');
if (ignoreDeterminers && !blind && (!judge || process.argv.includes('--save'))) {
  throw new Error('The judge sensitivity pass is read-only.');
}
const topicText = text => {
  const words = String(text ?? '').toLowerCase().match(/[a-z0-9]+/g) ?? [];
  return (ignoreDeterminers ? words.filter(word => !['a', 'an', 'the', 'our', 'their'].includes(word)) : words).join(' ');
};
const includesTopic = (candidate, topic) => (
  ` ${topicText(candidate.title)} `.includes(` ${topicText(topic)} `)
);

// Match each returned candidate once, using topic alone. A merged candidate
// cannot get credit for multiple promises. No owner or deadline affects pairing.
function match(expected, actual) {
  const observed = actual.map(() => -1);
  function assign(gold, visited) {
    for (const [index, candidate] of actual.entries()) {
      if (visited.has(index) || !includesTopic(candidate, expected[gold].topic)) continue;
      visited.add(index);
      if (observed[index] === -1 || assign(observed[index], visited)) {
        observed[index] = gold;
        return true;
      }
    }
    return false;
  }
  expected.forEach((_, index) => assign(index, new Set()));
  return observed;
}

async function evaluate(mode) {
  const {extract} = await import('../extract.mjs');
  // Load the released baseline from its existing Git tag. Its extract.mjs is
  // unchanged in this revision, so both use identical single-line rules.
  const previous = mode === 'v31'
    ? await import('data:text/javascript;base64,' + Buffer.from(execFileSync('git', ['show','v3.1.0:context.mjs'], {
        cwd:fileURLToPath(new URL('../',import.meta.url)), encoding:'utf8'
      }).replace("'./extract.mjs'", JSON.stringify(new URL('../extract.mjs',import.meta.url).href))).toString('base64'))
    : null;
  const extractArm = mode === 'improvedLocal'
    ? (await import('../context.mjs')).improved
    : previous?.improved || ((text, date) => extract(text, date, mode === 'existingHybrid'));
  const totals = {tp: 0, fp: 0, fn: 0, negativeThreads: 0, falsePositiveThreads: 0};
  const conflicts = {tp: 0, fp: 0, fn: 0, tn: 0};
  const alignedConflicts = {tp:0,fp:0,fn:0};
  const exact = {owner: 0, due: 0};
  const cases = [];

  for (const {id, category, text, expected} of rows) {
    const raw = extractArm(text, today);
    const actual = raw.map(candidate => ({
      title: candidate.title,
      owner: candidate.owner ?? '',
      due: candidate.due ?? '',
      conflict: candidate.conflict === true
    }));
    const pairs = match(expected, actual);
    const tp = pairs.filter(gold => gold !== -1).length;
    totals.tp += tp;
    totals.fp += actual.length - tp;
    totals.fn += expected.length - tp;
    totals.negativeThreads += Number(!expected.length);
    totals.falsePositiveThreads += Number(!expected.length && !!actual.length);
    const expectedConflict = expected.some(candidate => candidate.conflict);
    const actualConflict = actual.some(candidate => candidate.conflict);
    conflicts[expectedConflict ? (actualConflict ? 'tp' : 'fn') : (actualConflict ? 'fp' : 'tn')]++;
    const correctlyFlagged = pairs.filter((gold,index) =>
      gold !== -1 && actual[index].conflict && expected[gold].conflict).length;
    alignedConflicts.tp += correctlyFlagged;
    alignedConflicts.fp += actual.filter(candidate => candidate.conflict).length - correctlyFlagged;
    alignedConflicts.fn += expected.filter(candidate => candidate.conflict).length - correctlyFlagged;

    const fields = {owner: 0, due: 0};
    pairs.forEach((gold, index) => {
      if (gold === -1) return;
      for (const field of Object.keys(fields)) {
        if (expected[gold][field] === actual[index][field]) fields[field]++;
      }
    });
    for (const field of Object.keys(fields)) exact[field] += fields[field];
    const allCorrect = tp === actual.length && tp === expected.length &&
      fields.owner === tp && fields.due === tp && expectedConflict === actualConflict;
    cases.push({id, category, allCorrect, detected: tp, ...(allCorrect ? {} : {expected, actual})});
  }

  const {tp, fp, fn, negativeThreads, falsePositiveThreads} = totals;
  const samples = [];
  for (const {text} of rows) extractArm(text, today);
  const cpuStart = process.cpuUsage();
  const runs = 8;
  for (let run = 0; run < runs; run++) {
    for (const {text} of rows) {
      const start = performance.now();
      extractArm(text, today);
      samples.push(performance.now() - start);
    }
  }
  const cpu = process.cpuUsage(cpuStart);
  const sorted = samples.sort((a, b) => a - b);
  const percentile = fraction => round(sorted[Math.ceil(fraction * sorted.length) - 1]);
  return {
    totals,
    precision: ratio(tp, tp + fp),
    recall: ratio(tp, tp + fn),
    f1: ratio(2 * tp, 2 * tp + fp + fn),
    ownerAccuracy: ratio(exact.owner, tp + fn),
    deadlineAccuracy: ratio(exact.due, tp + fn),
    ownerAccuracyOnMatches: ratio(exact.owner, tp),
    deadlineAccuracyOnMatches: ratio(exact.due, tp),
    conflictAccuracy: ratio(conflicts.tp + conflicts.tn, rows.length),
    conflictPrecision: ratio(conflicts.tp, conflicts.tp + conflicts.fp),
    conflictRecall: ratio(conflicts.tp, conflicts.tp + conflicts.fn),
    conflicts,
    alignedConflicts,
    falsePositiveRate: ratio(falsePositiveThreads, negativeThreads),
    performance: {
      observations: sorted.length,
      medianMsPerThread: percentile(0.5),
      p95MsPerThread: percentile(0.95),
      timedLoopCpuMs: (cpu.user + cpu.system) / 1000,
      processPeakRssKiB: process.resourceUsage().maxRSS
    },
    localApiCostUsd: 0,
    cases
  };
}

const arm = process.argv[2];
if (modes.includes(arm)) {
  console.log(JSON.stringify(await evaluate(arm)));
} else {
  const results = Object.fromEntries(modes.map(name => {
    const result = spawnSync(process.execPath, [fileURLToPath(import.meta.url), name,
      ...(prospective ? ['--prospective'] : confirmation ? ['--confirmation'] : firstBlind ? ['--context-blind'] : judge ? ['--judge'] : final ? ['--final'] : []),
      ...(blind && !ignoreDeterminers ? ['--literal'] : []),
      ...(!blind && ignoreDeterminers ? ['--ignore-determiners'] : []),
      ...(includePrevious ? ['--with-v31'] : [])], {encoding: 'utf8'});
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`${name} failed\n${result.stderr}`);
    return [name, JSON.parse(result.stdout)];
  }));
  const byCategory = {};
  for (const name of modes) {
    for (const {category, allCorrect} of results[name].cases) {
      byCategory[category] ??= Object.fromEntries(modes.map(mode => [mode, 0]));
      byCategory[category][name] += Number(allCorrect);
    }
  }
  const report = {
    synthetic: true,
    cases: rows.length,
    scenarioFamilies: Object.keys(byCategory).length,
    today,
    datasetSha256,
    matching: ignoreDeterminers ? 'contiguous topic tokens excluding common determiners' : 'contiguous literal topic tokens',
    runtime: {node: process.version, platform: process.platform, arch: process.arch},
    byCategory,
    results
  };
  const summary = Object.fromEntries(modes.map(name => {
    const {cases, ...scores} = results[name];
    return [name, scores];
  }));
  console.log(JSON.stringify(summary, null, 2));
  if (process.argv.includes('--save')) {
    const output = blind ? ((prospective ? 'context-prospective' : confirmation ? 'context-confirmation' : 'context-blind') +
      (ignoreDeterminers ? '.json' : '-literal.json')) :
      judge ? 'judge-holdout.json' : final ? 'final-holdout.json' : 'v3bench.json';
    await writeFile(new URL('../evidence/' + output, import.meta.url), JSON.stringify(report, null, 2) + '\n');
  }
  if (process.argv.includes('--check')) {
    const baseline = results.improvedLocal;
    const minimum = {f1: 0.6909, ownerAccuracy: 0.7143, deadlineAccuracy: 0.7143, conflictRecall: 1};
    const regressions = Object.entries(minimum)
      .filter(([field, floor]) => baseline[field] == null || baseline[field] < floor)
      .map(([field, floor]) => `${field} fell to ${baseline[field]} (minimum ${floor})`);
    if (baseline.falsePositiveRate > 0.4444) regressions.push('Negative-thread false positive rate exceeded 44.44%.');
    if (regressions.length) {
      console.error(regressions.join('\n'));
      process.exitCode = 1;
    }
  }
}

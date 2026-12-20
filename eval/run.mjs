import {writeFile} from 'node:fs/promises';
import {extract} from '../extract.mjs';
import {cases, today} from './cases.mjs';

const rows = Object.entries(cases).flatMap(([group, items]) =>
  items.map((item, index) => ({...item, id: group + '-' + (index + 1)})));
const transcript = rows.map(row => row.text).join('\n');
const round = x => Number(x.toFixed(4));
const ratio = (n, d) => d ? round(n / d) : null;

function evaluate(useModel) {
  const totals = {tp:0, tn:0, fp:0, fn:0};
  const fields = ['owner','due','dependency'];
  const correct = {owner:0, due:0, dependency:0};
  const failures = [];
  let exceptions = 0;
  for (const {id, text, expected} of rows) {
    let item;
    try {
      [item] = extract(text, today, useModel);
    } catch (error) {
      exceptions++;
      failures.push({id, text, expected, error:error.message});
    }
    const bucket = expected ? (item ? 'tp' : 'fn') : (item ? 'fp' : 'tn');
    totals[bucket]++;
    const actual = item ? Object.fromEntries(fields.map(k => [k,item[k]])) : null;
    const mismatch = [];
    if (bucket === 'tp') {
      for (const field of fields) {
        if (actual[field] === expected[field]) correct[field]++;
        else mismatch.push(field);
      }
    }
    if (['fn','fp'].includes(bucket) || mismatch.length) failures.push({id,text,bucket,expected,actual,mismatch});
  }
  const {tp, tn, fp, fn} = totals;
  return {
    totals, precision:ratio(tp,tp+fp), recall:ratio(tp,tp+fn),
    f1:ratio(2*tp,2*tp+fp+fn), falsePositiveRate:ratio(fp,fp+tn),
    exceptions, exceptionRate:ratio(exceptions, rows.length),
    exactMatchOnDetected: Object.fromEntries(fields.map(k => [k,ratio(correct[k],tp)])),
    exactMatchOnAllPositive: Object.fromEntries(fields.map(k => [k,ratio(correct[k],tp+fn)])),
    failures
  };
}

function benchmark(useModel) {
  for (let i = 0; i < 20; i++) extract(transcript,today,useModel);
  const cpu = process.cpuUsage();
  const elapsed = [];
  for (let i = 0; i < 200; i++) {
    const start = performance.now();
    extract(transcript,today,useModel);
    elapsed.push(performance.now() - start);
  }
  const {user, system} = process.cpuUsage(cpu);
  elapsed.sort((a,b) => a-b);
  return {runs:elapsed.length, medianMs:round((elapsed[99]+elapsed[100])/2),
    p95Ms:round(elapsed[189]), totalCpuMs:(user+system)/1000};
}

const baseline = evaluate(false), hybrid = evaluate(true);
const report = {
  synthetic:true, today, examples:rows.length, transcriptBytes:Buffer.byteLength(transcript),
  node:process.version, platform:process.platform, arch:process.arch,
  rulesOnly: {...baseline, performance:benchmark(false)},
  hybrid: {...hybrid, performance:benchmark(true)},
  processPeakRssKiB:process.resourceUsage().maxRSS
};
const output = JSON.stringify(report,null,2)+'\n';
console.log(output);
if (process.argv.includes('--save')) {
  await writeFile(new URL('../evidence/benchmarks/results.json', import.meta.url),output);
}
if (hybrid.exceptions || hybrid.f1 < 0.9 || hybrid.f1 < baseline.f1 ||
    hybrid.exactMatchOnAllPositive.owner < 0.85 || hybrid.exactMatchOnAllPositive.due < 0.85) {
  console.error('Extraction regression. See failed cases above.');
  process.exitCode = 1;
}

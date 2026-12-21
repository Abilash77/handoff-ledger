import assert from 'node:assert/strict';

const day = '2030-02-04';
const cases = [
  ['Tara: I will send the catalog tomorrow.\nTara: Correction: I will send the catalog Thursday instead.', [['Tara','2030-02-07',false]]],
  ['Juan: I will post the map tomorrow.\nEve: I will post the map tomorrow.', [['','2030-02-05',true]]],
  ['Kai: I will review the draft.\nSid: I will book the hall.\nCancel the draft.', [['Sid','',false]]],
  ['Kai: I will review the draft.\nSid: I will book the hall.\nCancel it.', [['Kai','',false],['Sid','',false]]],
  ['Bo: I will update the dashboard.\nBo: I will update the dashboard.', [['Bo','',false]]],
  ['Tia: I will send the invoice by Tuesday.\nTia: I will send the invoice by Thursday.', [['Tia','',true]]],
];
const {improved} = await import(process.argv[2] || '../context.mjs');
let passed = 0;
for (const [text, expected] of cases) {
  const actual = improved(text,day).map(row => [row.owner,row.due,row.conflict]);
  try {assert.deepEqual(actual,expected);passed++;}
  catch {console.log({text,expected,actual});}
}
console.log(passed+'/'+cases.length+' exact scenario passes');
if (passed !== cases.length) process.exitCode = 1;

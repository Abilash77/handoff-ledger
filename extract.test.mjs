import test from 'node:test';
import assert from 'node:assert/strict';
import {extract} from './extract.mjs';

const demo = [
  'Maya: I will send the pricing sheet by tomorrow.',
  'Ravi: I will publish the launch page by Friday after the pricing sheet.',
  'Team: Someone needs to check the mobile layout.',
  'Leah: Maybe I can review the copy next week.'
];
test('demo keeps the quote and leaves tentative or missing terms for review', () => {
  const result = extract(demo.join('\r\n'), '2026-12-25');
  assert.deepEqual(result.map(x => [x.title,x.owner,x.due,x.deliverable,x.dependency,x.confidence]), [
    ['Send the pricing sheet','Maya','2026-12-26','pricing sheet','','High'],
    ['Publish the launch page','Ravi','2026-12-25','launch page','pricing sheet','High'],
    ['Check the mobile layout','','','mobile layout','','Low'],
    ['Review the copy','Leah','','copy','','Low']
  ]);
  for (const [i,item] of result.entries()) {
    assert.equal(item.line,i+1);
    assert.equal(item.quote,demo[i]);
    assert.ok(item.reason);
    assert.equal('acceptedAt' in item,false);
  }
});
test('speaker labels never override a named subject or an ambiguous assignment', () => {
  const items = extract('Ana: Kim will send an update.\nAna: We will send an update.\nAna: Kim or Jo will send an update.');
  assert.deepEqual(items.map(x=>x.owner),['Kim','','']);
});
test('preserves physical lines, revisions and repetitions', () => {
  const original = '  Eda: I’ll post a memo tomorrow.  ';
  const transcript = ['Thanks!','',original,original,'Eda: Actually, I will post a memo today instead.'].join('\r');
  const items = extract(transcript,'2028-02-28');
  assert.deepEqual(items.map(item => [item.line,item.due]),[[3,'2028-02-29'],[4,'2028-02-29'],[5,'2028-02-28']]);
  assert.equal(items[0].quote,original);
  assert.equal(items[0].title,items[2].title);
});
test('date calculation uses the meeting calendar and rejects underspecified deadlines', () => {
  const due = phrase => extract('Asha: I will file the plan '+phrase,'2027-12-31')[0].due;
  assert.equal(due('tomorrow'),'2028-01-01');
  assert.equal(due('next Friday'),'2028-01-07');
  for (const text of ['by 2027-02-29','soon','Friday or Sunday','next week','after Friday']) assert.equal(due(text),'');
  assert.throws(()=>extract('', '2027-02-30'),TypeError);
  assert.throws(()=>extract(null),TypeError);
});
test('prefix and suffix dependencies are distinct from deadlines', () => {
  const [item] = extract('After staging, Ian will deploy by Monday once QA signs off.', '2027-12-31');
  assert.equal(item.dependency,'staging and QA signs off');
  assert.equal(item.due,'2028-01-03');
  assert.equal(item.owner,'Ian');
});
test('offline classifier identifies a short request and filters social chatter', () => {
  const text = 'Send the agenda tomorrow.\nAl: Can you hear me now?';
  assert.deepEqual(extract(text,'2026-12-25').map(item=>item.line),[1]);
  assert.deepEqual(extract(text,'2026-12-25',false).map(item=>item.line),[2]);
});
test('declines, status updates and questions about responsibility are not promises', () => {
  assert.deepEqual(extract('Jill: I will not respond.\nWho will do it?\nI won’t review the report.\nI already sent it.'),[]);
});
test('treats markup as source text and bounds titles without dropping source', () => {
  const text = 'Dev: I will share <b>HTML</b> '+','.repeat(46000)+'x';
  const [item] = extract(text);
  assert.equal(item.title.length,120);
  assert.equal(item.quote,text);
  assert.ok(item.title.includes('<b>HTML</b>'));
});

test('new vocabulary can occupy the same imperative frame without becoming a confirmed assignment', () => {
  const rows = extract('Calibrate an altimeter.\nMeasured the bearings.\nDisregard the proposal.\nThanks!');
  assert.deepEqual(rows.map(x => [x.title,x.owner,x.confidence]), [['Calibrate an altimeter','','Low']]);
  assert.deepEqual(extract('Calibrate an altimeter.', '2026-01-01', false), []);
});
test('distinguishes addressed requests, delegation and self-assignments', () => {
  const rows = extract([
    'Jae: André, would you unlock the gate tomorrow?',
    'We need somebody to water the seedlings.',
    'Robin: Thanks for the update. I’ll have the projector ready today.',
    'If the rain stops, Uma can lead the walk.'
  ].join('\n'), '2027-01-31');
  assert.deepEqual(rows.map(x => [x.owner,x.due,x.dependency]), [
    ['André','2027-02-01',''], ['','',''], ['Robin','2027-01-31',''], ['Uma','','rain stops']
  ]);
});
test('month names use the next occurrence unless the year is explicit', () => {
  const due = value => extract('Van: I will sign by '+value, '2027-11-12')[0].due;
  assert.equal(due('Feb. 29th'),'2028-02-29');
  assert.equal(due('February 29, 2027'),'');
  assert.equal(due('March 1 2027'),'2027-03-01');
  assert.equal(due('Nov 12'),'2027-11-12');
});
test('partial deadline revisions and reported ownership stay tentative', () => {
  const [item, reported] = extract("Ari's updated due date for ordering parts is now July 2, changed from June 30.\nJo has volunteered to handle printing.", '2027-03-01');
  assert.deepEqual([item.owner,item.title,item.due,item.confidence], ['Ari','Ordering parts','2027-07-02','Low']);
  assert.deepEqual([reported.owner,reported.title,reported.confidence], ['Jo','Handle printing','Low']);
});

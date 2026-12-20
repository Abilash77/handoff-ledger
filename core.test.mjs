import test from 'node:test';
import assert from 'node:assert/strict';
import {day, shiftDay, risk, summarize, validate, seed, isLedger, changes, acceptanceTime, followUp} from './core.mjs';
const today = '2026-12-20';
const base = {title:'Review',lane:'A → B',owner:'Sam',due:today,status:'Open',evidence:'',notes:'',acceptedAt:'2026-12-20T10:00:00Z'};
test('date shifts handle month and year boundaries',()=>{
  assert.equal(shiftDay(1,new Date(2026,11,31,12)),'2027-01-01');
  assert.equal(day(new Date(2026,11,20,12)),today);
});
test('risk has consistent precedence and due today is on track',()=>{
  assert.equal(risk(base,today),'On track');
  assert.equal(risk({...base,due:'2026-12-19',owner:''},today),'Overdue');
  assert.equal(risk({...base,owner:''},today),'Unassigned');
  assert.equal(risk({...base,due:''},today),'No due date');
  assert.equal(risk({...base,status:'Done',due:'2026-12-19'},today),'Complete');
});
test('completion requires evidence',()=>{
  assert.ok(validate({...base,status:'Done'}).length);
  assert.deepEqual(validate({...base,status:'Done',evidence:'Ticket 42'}),[]);
  assert.ok(validate({...base,status:'Done',evidence:'Ticket 42',acceptedAt:''}).length);
});
test('handoffs await acceptance until an owner acknowledges',()=>{
  assert.equal(risk({...base,acceptedAt:''},today),'Awaiting acceptance');
  assert.ok(validate({...base,owner:''}).length);
});
test('invalid dates, titles and statuses are rejected',()=>{
  for (const change of [{due:'2026-02-30'},{due:'bad'},{title:' '},{status:'Unknown'}]) {
    assert.ok(validate({...base,...change}).length);
  }
});
test('demo is valid and summary accounts for every item',()=>{
  const data = seed(new Date(2026,11,20,12));
  assert.ok(isLedger(data));
  const counts = summarize(data.items,today);
  assert.equal(counts.Overdue,2);
  assert.equal(counts.Unassigned,1);
  assert.equal(counts.Complete,1);
  assert.equal(Object.entries(counts).filter(([k])=>k!=='Total').reduce((n,[,v])=>n+v,0),counts.Total);
});
test('invalid persisted data and duplicate IDs are rejected',()=>{
  const data = seed();
  assert.equal(isLedger({...data,items:[null]}),false);
  assert.equal(isLedger(null),false);
  assert.equal(isLedger({...data,items:[data.items[0],data.items[0]]}),false);
  assert.equal(isLedger({...data,items:[{...data.items[0],status:'bad'}]}),false);
});
test('each material change requires new acceptance and timestamps it separately',()=>{
  const now = '2026-12-22T11:00:00Z';
  for (const patch of [{title:'More work'},{owner:'Kai'},{lane:'A → C'},{due:'2026-12-25'}]) {
    const revised = {...base,...patch};
    assert.equal(changes(base,revised).length,1);
    assert.equal(acceptanceTime(base,revised,false,now),'');
    assert.equal(acceptanceTime(base,revised,true,now),now);
  }
});
test('notes and progress preserve an existing confirmation',()=>{
  assert.equal(acceptanceTime(base,{...base,notes:'new',status:'In progress'},true,'later'),base.acceptedAt);
});
test('follow-up uses current terms and excludes internal notes and proof',()=>{
  const revised = {...base,acceptedAt:'',notes:'private',evidence:'internal'};
  const message = followUp(revised);
  assert.match(message,/Sam, can you confirm ownership.*2026-12-20/);
  assert.doesNotMatch(message,/private|internal/);
  assert.match(followUp({...base,owner:'',acceptedAt:''}),/Who can take/);
  assert.match(followUp({...base,due:''}),/suggest a delivery date/);
});

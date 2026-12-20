import test from 'node:test';
import assert from 'node:assert/strict';
import {seed} from './core.mjs';
import {migrate,revise,judge,reference,assertWorkspace,blank,validateItem} from './ledger.mjs';
const db=migrate(seed());
const completed=db.items.find(x=>x.status==='Done');
test('legacy claims are pending and damaged snapshots fail closed',()=>{
  assert.equal(completed.decision,'pending');
  for(const change of [{deps:['missing']},{id:''},{source:{}},{title:null},{decision:'approved'}]) {
    assert.throws(()=>assertWorkspace({...db,items:[{...completed,...change}]}));
  }
});
test('evidence review requires a different reviewer, reason and cleared prerequisites',()=>{
  assert.throws(()=>judge(completed,'approved',completed.owner.toLowerCase(),'Read',false));
  assert.throws(()=>judge(completed,'approved','Priya',' ',false));
  assert.throws(()=>judge(completed,'approved','Priya','Read',true));
  assert.throws(()=>judge(db.items[0],'approved','Priya','Read',false));
  assert.equal(judge(completed,'rejected','Priya','Missing rows',true).decision,'rejected');
});
test('revisions invalidate decisions while private notes preserve approval',()=>{
  const signed=judge(completed,'approved','Priya','Checked',false);
  const edit=patch=>revise(signed,{...signed,...patch},true,new Date().toISOString());
  for(const patch of [{evidence:'new proof'},{deliverable:'extra work'},{deps:['other']},{due:'2031-01-01'},{owner:'Sam'},{unresolved:'legal'}]) {
    assert.equal(edit(patch).decision,'pending');
  }
  assert.equal(edit({notes:'private'}).decision,'approved');
  assert.equal(edit({deliverable:'extra work'}).evidence,'');
});
test('reject unsupported evidence destinations and malformed records',()=>{
  assert.throws(()=>reference('\u200b','Note'));
  assert.throws(()=>validateItem({...completed,evidence:'Note · \u200b'}));
  assert.throws(()=>judge(completed,'approved','Ｄｅｖ','Reviewed',false));
  assert.throws(()=>judge(completed,'approved','Priya','\u2060',false));
  for(const url of ['javascript:alert(1)','http://example.com','https://user:pwd@example.com']) assert.throws(()=>reference(url,'URL'));
  assert.throws(()=>reference('https://github.com.example.org/org/repo/pull/2','Pull request'));
  assert.ok(reference('https://github.com/org/repo/pull/2','Pull request'));
  assert.ok(reference('https://github.com/org/repo/commit/abcdef12','Commit'));
  assert.throws(()=>validateItem({...blank('x'),title:'Test',due:'2026-02-30'}));
});

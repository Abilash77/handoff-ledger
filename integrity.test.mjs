import test from 'node:test';
import assert from 'node:assert/strict';
import {simulate,restoreSnapshot,digestOf} from './integrity.mjs';
import {migrate} from './ledger.mjs';
import {seed} from './core.mjs';
const db=migrate(seed()),parent=db.items.at(-1);
Object.assign(parent,{decision:'approved',reviewer:'Review',verdictNote:'Confirmed'});
db.items[0].deps=[parent.id];db.items[1].deps=[db.items[0].id];
test('five shocks affect all descendants and preserve original',()=>{
 const old=JSON.stringify(db);
 for(const type of ['owner','reject','proof','failure','slip']){
 const result=simulate(db.items,parent.id,type,'2026-12-21');
 assert.equal(result.rows.length,3);assert.equal(result.rows[1].now,'Blocked');
 assert.equal(result.rows[0].was,'Verified');assert.equal(JSON.stringify(db),old);
 }
});
test('restore detects damage and requires fresh approval',async()=>{
 const input={schema:3,workspace:db,digest:await digestOf(db)};
 assert.equal((await restoreSnapshot(input)).items.at(-1).decision,'pending');
 await assert.rejects(restoreSnapshot({...input,digest:'changed'}));
 const cycle=structuredClone(db);cycle.items.at(-1).deps=[db.items[1].id];
 await assert.rejects(restoreSnapshot(cycle));
});

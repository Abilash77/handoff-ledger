import {analyze} from './graph.mjs';
import {assertWorkspace} from './ledger.mjs';
export function simulate(items,id,scenario,today,days=7){
 const copy=structuredClone(items), x=copy.find(i=>i.id===id);
 if(!x)throw Error('Select a commitment.');
 const before=analyze(items,today);
 const date=new Date(x.due||today);
 if(!Number.isInteger(days)||days<1||days>365)throw Error('Use 1 to 365 days.');
 date.setUTCDate(date.getUTCDate()+days);
 const actions={
 slip:'Reconfirm the new date and renegotiate affected milestones.',
 reject:'Resolve the disputed terms with the owner before restarting.',
 proof:'Request new proof and a fresh review.',
 owner:'Assign a substitute and obtain acceptance.',
 failure:'Repair the prerequisite or agree a substitute dependency.'};
 if(!Object.hasOwn(actions,scenario))throw Error('Unknown scenario');
 if(scenario==='slip')x.due=date.toISOString().slice(0,10);
 if(scenario==='owner')x.owner='';
 if(scenario==='failure')x.unresolved='Simulated dependency failure';
 if(scenario!=='proof')x.acceptedAt='';
 x.decision='pending';x.status='Open';x.evidence='';
 const after=analyze(copy,today);
 return {action:actions[scenario],rows:[id,...before.get(id).impact].map(key=>{
 const item=copy.find(i=>i.id===key),a=before.get(key),b=after.get(key);
 return {title:item.title,was:a.verified?'Verified':a.blocked?'Blocked':'Open',now:b.verified?'Verified':b.blocked?'Blocked':'Open',due:item.due,risks:b.risks,late:scenario==='slip'&&key!==id&&item.due&&item.due<x.due};
 })};
}
export async function digestOf(value){
 const bytes=new TextEncoder().encode(JSON.stringify(value));
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
}
export async function restoreSnapshot(input){
 const legacy=input?.version===2;
 if(!legacy && (input?.schema!==3 || input.digest!==await digestOf(input.workspace))) throw Error('Backup integrity check failed.');
 const data=assertWorkspace(structuredClone(legacy?input:input.workspace));
 if(data.items.some(x=>x.source && !['name','reason','confidence'].every(k=>typeof x.source[k]==='string')))throw Error('Invalid source metadata.');
 if([...analyze(data.items,'2026-01-01').values()].some(r=>r.cycle))throw Error('Circular dependencies in backup.');
 for(const x of data.items){
 if(x.decision==='approved'){x.decision='pending';x.reviewer='';x.verdictNote='';}
 }
 data.audit.push({at:new Date().toISOString(),id:'',title:'Imported workspace',action:'Restored',detail:'Recheck all prior approvals.'});
 return data;
}

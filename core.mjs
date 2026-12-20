export const STATES = ['Open', 'In progress', 'Done'];
export const day = (date = new Date()) => {
  const d = new Date(date);
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
};
export function shiftDay(offset, now = new Date()) {
  const d = new Date(now); d.setDate(d.getDate()+offset); return day(d);
}
export function validate(input) {
  const errors = [];
  if (!String(input.title || '').trim()) errors.push('A commitment title is required.');
  if (String(input.title || '').length > 120) errors.push('Title must be 120 characters or fewer.');
  if (!STATES.includes(input.status)) errors.push('Choose a valid status.');
  if (input.due && (!/^\d{4}-\d{2}-\d{2}$/.test(input.due) || Number.isNaN(Date.parse(input.due)) || new Date(input.due+'T12:00:00Z').toISOString().slice(0,10) !== input.due)) errors.push('Choose a valid due date.');
  if (input.status === 'Done' && !String(input.evidence || '').trim()) errors.push('Add evidence before marking a commitment done.');
  if (input.acceptedAt && !String(input.owner || '').trim()) errors.push('Assign an owner before recording acceptance.');
  if (input.status === 'Done' && !input.acceptedAt) errors.push('Record owner acceptance before marking a commitment done.');
  return errors;
}
export function risk(item, today = day()) {
  if (item.status === 'Done') return 'Complete';
  if (item.due && item.due < today) return 'Overdue';
  if (!String(item.owner || '').trim()) return 'Unassigned';
  if (!item.due) return 'No due date';
  if (!item.acceptedAt) return 'Awaiting acceptance';
  return 'On track';
}
export function summarize(items, today = day()) {
  const counts = {Total: items.length, Overdue: 0, Unassigned: 0, 'No due date': 0, 'Awaiting acceptance': 0, 'On track': 0, Complete: 0};
  for (const item of items) counts[risk(item,today)]++;
  return counts;
}
export function seed(now = new Date()) {
  const rows = [
    ['Confirm onboarding access','Platform → Support','Maya',-2,'In progress',''],
    ['Share revised pricing sheet','Sales → Finance','Arjun',-1,'Open',''],
    ['Review launch checklist','Product → Marketing','Leah',2,'In progress',''],
    ['Validate import mapping','Data → Engineering','',3,'Open',''],
    ['Approve support macros','Product → Support','Nina',5,'Open',''],
    ['Publish API handover notes','Engineering → Support','Dev',-3,'Done','Handover notes reviewed in team workspace']
  ];
  return {version:1, items:rows.map((r,i)=>({id:'demo-'+i,title:r[0],lane:r[1],owner:r[2],due:shiftDay(r[3],now),status:r[4],evidence:r[5],notes:'',acceptedAt:[0,2,5].includes(i)?new Date(now).toISOString():''})), audit:[]};
}
export function isLedger(data) {
  return !!data && data.version === 1 && Array.isArray(data.items) && Array.isArray(data.audit)
    && data.items.every(x=>x && typeof x.id === 'string' && x.id.trim() && ['title','lane','owner','due','status','evidence','notes','acceptedAt'].every(k=>typeof x[k] === 'string') && (!x.acceptedAt || Number.isFinite(Date.parse(x.acceptedAt))) && validate(x).length === 0)
    && new Set(data.items.map(x=>x.id)).size === data.items.length
    && data.audit.every(x=>x && typeof x.at === 'string' && typeof x.action === 'string' && typeof x.title === 'string');
}

export const terms = ['title','lane','owner','due'];
export function changes(before, after) {
  if (!before) return [];
  const names = {title:'Work',lane:'Handoff',owner:'Owner',due:'Due date'};
  return terms.filter(k=>before[k] !== after[k]).map(k=>
    names[k]+' changed from '+(before[k] || 'unset')+' to '+(after[k] || 'unset'));
}
export function acceptanceTime(before, after, confirmed, now) {
  if (!confirmed) return '';
  return before?.acceptedAt && !changes(before,after).length ? before.acceptedAt : now;
}
export function followUp(item) {
  const subject = item.title + (item.lane ? ' (' + item.lane + ')' : '');
  const when = item.due ? ' by '+item.due : '';
  if (item.status === 'Done') return subject+' is complete. Recorded owner: '+item.owner+'.';
  if (!item.owner) return 'Who can take ownership of “'+subject+'”'+when+'? Please confirm a name and delivery date.';
  const question = item.acceptedAt ? 'could you share progress and any blockers for' : 'can you confirm ownership of';
  return 'Hi '+item.owner+', '+question+' “'+subject+'”'+when+'?'+(!item.due?' Please suggest a delivery date.':'');
}

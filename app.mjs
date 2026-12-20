import {seed, risk, summarize, validate, isLedger, day, terms, changes, acceptanceTime, followUp} from './core.mjs';
const $ = id => document.getElementById(id);
const key = 'handoff-ledger-workspace-v1';
let storageOK = true, protectedStorage = false;
let data;
try {
  const raw = localStorage.getItem(key);
  data = raw === null ? seed() : JSON.parse(raw);
  if (!isLedger(data)) throw new Error('Unrecognized workspace');
} catch { data = seed(); protectedStorage = true; }
let view = 'overview', editing = null;
const colors = {'Overdue':'#c46339','Unassigned':'#d8a548','No due date':'#e4c987','Awaiting acceptance':'#a4789e','On track':'#4e8265','Complete':'#a8b8ae'};
const labels = Object.keys(colors);
function persist() {
  try {
    if (protectedStorage) throw new Error('Preserve unreadable storage');
    localStorage.setItem(key, JSON.stringify(data)); storageOK = true;
  }
  catch { storageOK = false; }
  $('storage-warning').hidden = storageOK;
  $('storage-warning').textContent = protectedStorage
    ? 'Saved data could not be read. This temporary demo leaves existing data untouched. Export any new work before closing.'
    : 'Changes could not be saved in this browser. Export before closing.';
  document.querySelector('.side-bottom small').textContent = storageOK ? 'Stored in this browser' : 'Storage unavailable · export to save';
}
function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function changeView(next) {
  view = next;
  document.querySelectorAll('.nav').forEach(b=>{
    b.classList.toggle('active',b.dataset.view===view);
    if (b.dataset.view===view) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
  });
  const titles = {overview:'Handoff overview',commitments:'Commitments',activity:'Activity log'};
  const names = {overview:'Overview',commitments:'Commitments',activity:'Activity log'};
  $('heading').textContent = titles[view];
  $('crumb').textContent = names[view];
  $('subtitle').textContent = {overview:'See who accepted the work, what changed and who needs a follow-up.',commitments:'Review and update every promise in your workspace.',activity:'Latest changes first. Confirmations are recorded manually.'}[view];
  $('metrics').hidden = view !== 'overview';
  $('health').hidden = view !== 'overview';
  $('ledger').hidden = view === 'activity';
  $('activity').hidden = view !== 'activity';
  render();
}
function filterTo(label) {
  $('search').value = '';
  $('filter').value = label;
  changeView('commitments');
}
function render() {
  $('follow').disabled = !data.items.some(x=>x.status!=='Done');
  const counts = summarize(data.items);
  $('metrics').replaceChildren();
  for (const [label,value,hint,filter] of [
    ['Total commitments',counts.Total,'Across all handoffs','All'],
    ['Overdue',counts.Overdue,'Past the due date','Overdue'],
    ['Unassigned',counts.Unassigned,'Needs an owner','Unassigned'],
    ['Completed',counts.Complete,'Evidence recorded','Complete']
  ]) {
    const b = el('button',undefined,'metric'+(label==='Overdue'?' alert':''));
    b.append(el('div',label,'label'),el('div',String(value),'value'),el('div',hint,'hint'));
    b.addEventListener('click',()=>filterTo(filter)); $('metrics').append(b);
  }
  $('bar').replaceChildren(); $('legend').replaceChildren();
  $('bar').setAttribute('aria-label',labels.map(k=>k+' '+counts[k]).join(', '));
  for (const label of labels) {
    if (counts[label]) {
      const seg = el('div',undefined,'segment');
      seg.style.flex = String(counts[label]); seg.style.background = colors[label]; $('bar').append(seg);
    }
    const entry = el('span');
    const sw = el('i',undefined,'swatch'); sw.style.background = colors[label];
    entry.append(sw,document.createTextNode(label+' '+counts[label])); $('legend').append(entry);
  }
  const query = $('search').value.trim().toLowerCase(), filter = $('filter').value;
  const matching = data.items.filter(x=>(filter==='All'||risk(x)===filter) &&
    [x.title,x.owner,x.lane,x.notes].join(' ').toLowerCase().includes(query));
  $('count').textContent = matching.length+' of '+data.items.length;
  $('rows').replaceChildren(); $('empty').hidden = matching.length !== 0;
  for (const x of matching) {
    const tr = el('tr'), title = el('td');
    title.append(el('strong',x.title),el('small',(x.lane || 'No handoff specified')+' · '+x.status));
    const health = el('td'), r = risk(x);
    health.append(el('span',r,'badge '+r.toLowerCase().replaceAll(' ','-')));
    if (x.owner && !x.acceptedAt && r!=='Awaiting acceptance') health.append(el('small','Acceptance pending'));
    const action = el('td'), b = el('button','Edit','edit');
    b.setAttribute('aria-label','Edit '+x.title); b.addEventListener('click',()=>openEditor(x.id)); action.append(b);
    tr.append(title,el('td',x.owner || '—'),el('td',x.due || '—'),health,action);
    $('rows').append(tr);
  }
  $('events').replaceChildren();
  if (!data.audit.length) $('events').append(el('p','No changes yet. Create or edit a commitment to record activity.','empty'));
  for (const event of [...data.audit].reverse()) {
    const row = el('div',undefined,'event');
    row.append(el('strong',event.action+' · '+event.title),el('small',new Date(event.at).toLocaleString()));
    if (event.detail) row.append(el('p',event.detail));
    $('events').append(row);
  }
}
function openEditor(id = null) {
  editing = id;
  const f = $('form'); f.reset();
  const item = data.items.find(x=>x.id===id);
  if (item) for (const field of ['title','lane','owner','due','status','evidence','notes']) f.elements[field].value = item[field];
  f.elements.accepted.checked = !!item?.acceptedAt;
  $('revision').hidden = true;
  $('dialog-title').textContent = item ? 'Edit commitment' : 'New commitment';
  $('error').textContent = '';
  $('editor').showModal();
  f.elements.title.focus();
}
$('form').addEventListener('submit',e=>{
  e.preventDefault();
  const values = Object.fromEntries([...new FormData(e.currentTarget)].map(([k,v])=>[k,String(v).trim()]));
  const prior = data.items.find(x=>x.id===editing);
  const at = new Date().toISOString();
  const detail = changes(prior,values);
  values.acceptedAt = acceptanceTime(prior,values,e.currentTarget.elements.accepted.checked,at);
  delete values.accepted;
  const errors = validate(values);
  if (errors.length) { $('error').textContent = errors.join(' '); return; }
  if (editing) {
    const index = data.items.findIndex(x=>x.id===editing);
    if (index < 0) { $('error').textContent = 'Commitment no longer exists.'; return; }
    data.items[index] = {...values,id:editing};
  } else {
    data.items.unshift({...values,id:globalThis.crypto.randomUUID()});
  }
  if (prior?.acceptedAt && (!values.acceptedAt || detail.length)) detail.push('Previous acceptance cleared');
  if (values.acceptedAt && values.acceptedAt!==prior?.acceptedAt) detail.push('Acceptance recorded for '+values.owner);
  if (prior?.status!==values.status) detail.push('Status set to '+values.status);
  data.audit.push({at,id:editing || data.items[0].id,action:editing?'Updated':'Created',title:values.title,detail:detail.join(' · ')});
  persist(); $('editor').close(); render();
});
document.querySelectorAll('.nav').forEach(b=>b.addEventListener('click',()=>changeView(b.dataset.view)));
$('new').addEventListener('click',()=>openEditor());
for (const field of terms) $('form').elements[field].addEventListener('input',()=>{
  const f = $('form').elements;
  const prior = data.items.find(x=>x.id===editing);
  const hadConfirmation = f.accepted.checked || prior?.acceptedAt;
  f.accepted.checked = false;
  if (!hadConfirmation) return;
  if (f.status.value === 'Done') f.status.value = 'Open';
  f.evidence.value = '';
  $('revision').hidden = false;
  $('revision').textContent = 'Terms changed. Confirm the new agreement before recording acceptance again. Old evidence has been cleared from this draft.';
});
function preview() {
  $('draft').value = followUp(data.items.find(x=>x.id===$('target').value));
  $('copy-state').textContent = '';
}
$('follow').addEventListener('click',()=>{
  const open = data.items.filter(x=>x.status!=='Done').sort((a,b)=>Number(!!a.acceptedAt)-Number(!!b.acceptedAt));
  $('target').replaceChildren(...open.map(x=>new Option(x.title+' · '+risk(x),x.id)));
  preview();
  $('drafts').showModal();
});
$('target').addEventListener('change',preview);
$('dismiss').addEventListener('click',()=>$('drafts').close());
$('copy').addEventListener('click',async()=>{
  try {
    await navigator.clipboard.writeText($('draft').value);
    $('copy-state').textContent = 'Copied';
  } catch {
    $('draft').select();
    $('copy-state').textContent = 'Use your device’s Copy command';
  }
});
for (const id of ['close','cancel']) $(id).addEventListener('click',()=>$('editor').close());
$('search').addEventListener('input',render);
$('filter').addEventListener('change',render);
$('export').addEventListener('click',()=>{
  const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a = el('a'); a.href = url; a.download = 'handoff-ledger-'+day()+'.json'; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
persist(); changeView('overview');

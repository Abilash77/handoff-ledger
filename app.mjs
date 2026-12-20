import {seed, risk, summarize, validate, isLedger, day} from './core.mjs';
const $ = id => document.getElementById(id);
const key = 'handoff-ledger-workspace-v1';
let storageOK = true;
let data;
try {
  const saved = JSON.parse(localStorage.getItem(key) || 'null');
  data = isLedger(saved) ? saved : seed();
} catch { data = seed(); storageOK = false; }
let view = 'overview', editing = null;
const colors = {'Overdue':'#c46339','Unassigned':'#d8a548','No due date':'#e4c987','Awaiting acceptance':'#a4789e','On track':'#4e8265','Complete':'#a8b8ae'};
const labels = Object.keys(colors);
function persist() {
  try { localStorage.setItem(key, JSON.stringify(data)); storageOK = true; }
  catch { storageOK = false; }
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
  $('subtitle').textContent = {overview:'A clear view of what was promised, who owns it, and what needs attention.',commitments:'Review and update every promise in your workspace.',activity:'A chronological record of changes made in this browser.'}[view];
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
    title.append(el('strong',x.title),el('small',x.lane || 'No handoff specified'));
    const health = el('td'), r = risk(x);
    health.append(el('span',r,'badge '+r.toLowerCase().replaceAll(' ','-')));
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
    $('events').append(row);
  }
}
function openEditor(id = null) {
  editing = id;
  const f = $('form'); f.reset();
  const item = data.items.find(x=>x.id===id);
  if (item) for (const field of ['title','lane','owner','due','status','evidence','notes']) f.elements[field].value = item[field];
  f.elements.accepted.checked = !!item?.acceptedAt;
  $('dialog-title').textContent = item ? 'Edit commitment' : 'New commitment';
  $('error').textContent = '';
  $('editor').showModal();
  f.elements.title.focus();
}
$('form').addEventListener('submit',e=>{
  e.preventDefault();
  const values = Object.fromEntries([...new FormData(e.currentTarget)].map(([k,v])=>[k,String(v).trim()]));
  const prior = data.items.find(x=>x.id===editing);
  values.acceptedAt = e.currentTarget.elements.accepted.checked ? ((prior?.owner === values.owner && prior.acceptedAt) || new Date().toISOString()) : '';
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
  data.audit.push({at:new Date().toISOString(),action:editing?'Updated':'Created',title:values.title});
  persist(); $('editor').close(); render();
});
document.querySelectorAll('.nav').forEach(b=>b.addEventListener('click',()=>changeView(b.dataset.view)));
$('new').addEventListener('click',()=>openEditor());
$('form').elements.owner.addEventListener('input',()=>{$('form').elements.accepted.checked = false;});
for (const id of ['close','cancel']) $(id).addEventListener('click',()=>$('editor').close());
$('search').addEventListener('input',render);
$('filter').addEventListener('change',render);
$('export').addEventListener('click',()=>{
  const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a = el('a'); a.href = url; a.download = 'handoff-ledger-'+day()+'.json'; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
persist(); changeView('overview');

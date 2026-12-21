import { day, seed, followUp, isLedger, changes } from './core.mjs';
import { analyze, wouldCycle } from './graph.mjs';
import {
  empty,
  blank,
  assertWorkspace,
  record,
  migrate,
  revise,
  judge,
  reference,
  fileProof,
  termsKey,
  validateItem,
} from './ledger.mjs';
import { extract } from './extract.mjs';
import { improved } from './context.mjs';
import { simulate, digestOf, restoreSnapshot } from './integrity.mjs';

const $ = (id) => document.getElementById(id);
const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const noun = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
function el(tag, cls, ...children) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  node.append(...children.filter((v) => v !== null && v !== undefined));
  return node;
}
const box = (cls, ...children) => el('div', cls, ...children);
const muted = (text) => el('p', 'muted', text);
const eyebrow = (text) => el('div', 'eyebrow', text);
const badge = (label, cls = '') => el('span', 'badge ' + cls, label);
const title = (text) => el('h2', '', text);
function button(label, fn, cls = 'secondary', id = '') {
  const b = el('button', cls, label);
  b.type = 'button';
  if (id) b.id = id;
  b.onclick = async () => {
    try {
      await fn();
    } catch (error) {
      notify(error.message, true);
    }
  };
  return b;
}
function input(value = '', type = 'text', id = '') {
  const x = document.createElement(type === 'area' ? 'textarea' : 'input');
  if (type !== 'area') x.type = type;
  if (type === 'checkbox') x.checked = !!value;
  else x.value = value;
  if (id) x.id = id;
  x.maxLength = 2000;
  return x;
}
function select(entries, current, id = '') {
  const node = el('select');
  if (id) node.id = id;
  for (const [value, label] of entries) node.add(new Option(label, value));
  if (current !== undefined) node.value = current;
  return node;
}
const field = (label, control) => el('label', 'field', label, control);
const check = (label, control) => el('label', 'check', control, label);
const byId = (id) => db.items.find((x) => x.id === id);
const opt = (items) => items.map((x) => [x.id, x.title + ' · ' + (x.owner || 'Unassigned')]);
function notify(message, error = false) {
  const n = $('modal').open ? $('dialog-error') : $('notice');
  n.textContent = message;
  n.className = error ? 'error' : 'success';
  if (error) n.scrollIntoView({ block: 'nearest' });
}
function download(data, name) {
  const link = el('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  link.download = name + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1500);
}
function showDialog(heading, ...nodes) {
  const m = $('modal');
  const error = box('error');
  error.id = 'dialog-error';
  error.setAttribute('role', 'alert');
  const h = title(heading);
  h.id = 'dialog-title';
  m.replaceChildren(
    box(
      'between',
      h,
      button('Close', () => m.close(), 'quiet')
    ),
    ...nodes,
    error
  );
  m.showModal();
}

const legacy = 'handoff-ledger-workspace-v1';
const keys = { demo: 'handoff-demo-v2', personal: 'handoff-personal-v2' };
let mode = 'demo',
  db,
  raw,
  protectedData = false,
  temporaryEdits = false;
let page = 'overview',
  report,
  focusId = '',
  drafts = [],
  batch = null,
  filter = '',
  scanTime = '';
const pages = {
  overview: 'Overview',
  inbox: 'Inbox',
  commitments: 'Commitments',
  graph: 'Dependency graph',
  evidence: 'Evidence',
  risks: 'Risk intelligence',
  timeline: 'Timeline',
  automation: 'Automation',
  simulator: 'What-if simulator',
  backup: 'Backups',
  transparency: 'Evaluation',
};
const marks = ['◫', '↓', '≡', '⑂', '✓', '!', '◷', '↻', '∆', '↥', '◎'];
function demo() {
  const result = migrate(seed());
  result.audit = [];
  const [access, pricing, launch, imports, macros, notes] = result.items;
  pricing.title = pricing.deliverable = 'Share revised budget';
  launch.deps = [pricing.id];
  macros.deps = [launch.id];
  access.updatedAt = new Date(Date.now() - 9 * 86400000).toISOString();
  notes.reviewer = 'Mira';
  notes.decision = 'approved';
  notes.verdictNote = 'Checked the support guide against the handover checklist.';
  for (const x of result.items)
    record(result, x, 'Demo record', x.owner + ' · ' + x.status + (x === notes ? ' · Verified by Mira' : ''));
  return result;
}
function load() {
  protectedData = false;
  temporaryEdits = false;
  try {
    raw = localStorage.getItem(keys[mode]);
    if (raw !== null) db = assertWorkspace(JSON.parse(raw));
    else if (mode === 'demo') db = demo();
    else {
      const prior = localStorage.getItem(legacy);
      if (prior === null) db = empty();
      else {
        const old = JSON.parse(prior);
        if (!isLedger(old)) throw Error('Unsupported v1 data');
        db = migrate(old);
      }
    }
  } catch {
    protectedData = true;
    db = mode === 'demo' ? demo() : empty();
  }
  storageWarning();
}
function storageWarning() {
  $('warning').hidden = !protectedData;
  $('warning').textContent =
    'Storage unavailable, changed elsewhere or unreadable. This session is temporary. Export before refreshing. Saved data remains untouched.';
}
function save(next) {
  for (const x of next.items) {
    const prior = byId(x.id);
    if (prior && JSON.stringify(x) === JSON.stringify(prior)) continue;
    x.revision = (prior?.revision || 0) + 1;
    record(
      next,
      x,
      'Version ' + x.revision,
      [x.owner || 'Unassigned', x.due || 'Undated', x.deliverable, x.status, x.decision, x.evidence].join(
        ' · '
      )
    );
  }
  assertWorkspace(next);
  if (!protectedData) {
    try {
      if (localStorage.getItem(keys[mode]) !== raw) throw Error('Concurrent change');
      const encoded = JSON.stringify(next);
      localStorage.setItem(keys[mode], encoded);
      raw = encoded;
    } catch (err) {
      if (err.message === 'Concurrent change')
        throw Error(
          'Another tab changed this workspace. Save your draft separately and reload before retrying. Nothing was overwritten.'
        );
      throw Error('Save failed. Browser storage may be full. Your changes are still in the form.');
    }
  } else temporaryEdits = true;
  db = next;
}
function refresh() {
  report = analyze(db.items, day(), db.settings.staleDays);
  scanTime = new Date().toLocaleTimeString();
}
function go(next, id = '', query = '') {
  page = next;
  focusId = id;
  filter = query;
  render();
  window.scrollTo(0, 0);
  $('heading').focus({ preventScroll: true });
}
function render() {
  refresh();
  $('notice').replaceChildren();
  $('nav').replaceChildren(
    ...Object.entries(pages).map(([id, label], i) => {
      const b = button(label, () => go(id), 'nav');
      b.dataset.page = id;
      const icon = el('span', 'icon', marks[i]);
      icon.setAttribute('aria-hidden', 'true');
      b.prepend(icon);
      if (id === page) b.setAttribute('aria-current', 'page');
      return b;
    })
  );
  const switcher = select(
    [
      ['demo', 'Demo workspace'],
      ['personal', 'My workspace'],
    ],
    mode,
    'workspace'
  );
  switcher.setAttribute('aria-label', 'Select workspace');
  switcher.onchange = () => {
    if (
      (temporaryEdits || drafts.length) &&
      !confirm('Switch workspaces and discard any temporary changes and pending suggestions?')
    ) {
      switcher.value = mode;
      return;
    }
    mode = switcher.value;
    drafts = [];
    batch = null;
    try {
      localStorage.setItem('handoff-mode', mode);
    } catch {}
    load();
    go('overview');
  };
  $('mode').replaceChildren(switcher, badge(mode === 'demo' ? 'Synthetic data' : 'Local only', 'mint'));
  const actions = [
    button('Export', exportBackup),
    button('+ New commitment', () => edit(), 'primary', 'new'),
  ];
  if (mode === 'demo')
    actions.unshift(
      button(
        'Reset demo',
        () => {
          if (
            confirm(
              'Replace this demo and its pending suggestions with the original examples? Your personal workspace will stay intact.'
            )
          ) {
            drafts = [];
            batch = null;
            save(demo());
            go('overview');
          }
        },
        'quiet'
      )
    );
  $('actions').replaceChildren(...actions);
  const heading = el('h1', '', page === 'overview' ? 'Handoff overview' : pages[page]);
  heading.tabIndex = -1;
  heading.id = 'heading';
  document.title = heading.textContent + ' · Handoff Ledger';
  $('view').replaceChildren(heading);
  ({
    overview,
    inbox,
    commitments: () => list(false),
    graph,
    evidence,
    risks: () => list(true),
    timeline,
    automation,
    simulator,
    backup,
    transparency,
  })[page]();
}
const add = (...nodes) => $('view').append(...nodes);
const analysis = (x) => report.get(x.id);
function state(x) {
  const r = analysis(x);
  if (r.verified) return badge('Verified', 'mint');
  if (x.decision === 'rejected') return badge('Rejected', 'red');
  if (r.blocked) return badge('Blocked', 'red');
  if (x.status === 'Done') return badge('Claimed', 'amber');
  if (!x.owner) return badge('Unassigned', 'amber');
  if (x.due && x.due < day()) return badge('Overdue', 'red');
  return x.acceptedAt ? badge('Accepted', 'mint') : badge('Awaiting acceptance', 'amber');
}
function line(x, risks = false) {
  const r = analysis(x);
  const text = box(
    'grow',
    button(x.title, () => edit(x), 'link'),
    muted(
      (x.owner || 'No owner') +
        '  ·  ' +
        (x.due || 'No deadline') +
        '  ·  ' +
        x.status.replace('Done', 'Claimed')
    )
  );
  if (risks) text.append(box('flags', ...r.risks.map((s) => badge(s, 'amber'))));
  return box(
    'row',
    text,
    state(x),
    button('Details', () => details(x), 'quiet')
  );
}
function stats() {
  const arr = db.items;
  const tests = [
    ['Commitments', arr.length, 'commitments', ''],
    ['Blocked', arr.filter((x) => analysis(x).blocked).length, 'risks', 'Blocked'],
    [
      'Awaiting review',
      arr.filter((x) => x.status === 'Done' && x.decision === 'pending').length,
      'risks',
      'Awaiting review',
    ],
    ['Verified', arr.filter((x) => analysis(x).verified).length, 'commitments', 'Verified'],
  ];
  return box(
    'metrics',
    ...tests.map(([label, count, p, q]) => {
      const b = button(label, () => go(p, '', q), 'metric');
      b.append(el('strong', '', String(count)));
      return b;
    })
  );
}
function overview() {
  add(muted('Follow a promise from the conversation to reviewed evidence.'));
  const sheet = db.items.find((x) => x.source?.name === 'Launch sync · synthetic' && x.source.line === 2);
  const launch = db.items.find((x) => x.source?.name === 'Launch sync · synthetic' && x.source.line === 3);
  if (mode === 'demo') {
    const steps =
      !sheet || !launch
        ? [
            'Can Ravi publish yet?',
            'Find the promise in a team chat. See what blocks launch, then review the proof.',
            'Try the demo →',
            () => {
              go('inbox');
              $('example').click();
            },
          ]
        : analysis(launch).blocked
          ? [
              'Ravi is waiting on a prerequisite.',
              'Inspect the graph. Follow the pricing sheet upstream and check its evidence.',
              'Trace the blocker →',
              () => go('graph', launch.id),
            ]
          : [
              'Check the next handoff.',
              'Review downstream readiness and find the mobile layout task that still needs an owner.',
              'Review follow-ups →',
              () => go('automation'),
            ];
    add(
      box(
        'hero',
        box('grow', eyebrow('60-second demo  /  Launch handoff'), title(steps[0]), el('p', '', steps[1])),
        button(steps[2], steps[3], 'accent', 'tour')
      )
    );
  } else add(button('Import conversation →', () => go('inbox'), 'primary'));
  add(stats());
  const urgent = db.items
    .filter((x) => analysis(x).risks.length)
    .sort((a, b) => analysis(b).impact.length - analysis(a).impact.length);
  const left = box(
    'panel',
    box(
      'between',
      title('Needs attention'),
      button('All risks →', () => go('risks'), 'quiet')
    ),
    ...urgent.slice(0, 5).map((x) => line(x))
  );
  if (!urgent.length) left.append(muted('No open alerts. Add a commitment or import a conversation.'));
  const right = box('panel', eyebrow('Downstream impact'), title('What’s waiting?'));
  const gates = db.items
    .filter((x) => !analysis(x).verified && analysis(x).impact.length)
    .sort((a, b) => analysis(b).impact.length - analysis(a).impact.length);
  for (const x of gates.slice(0, 3)) {
    const b = button(x.title, () => go('graph', x.id), 'impact');
    b.append(muted(noun(analysis(x).impact.length, 'dependent') + ' waiting'));
    right.append(b);
  }
  if (!gates.length) right.append(muted('No open internal dependencies.'));
  right.append(button('View dependency graph', () => go('graph')));
  add(box('columns', left, right));
}
function list(risks) {
  const q = input('', 'search', 'search');
  q.placeholder = 'Search owner, title or source';
  const values = [
    'All',
    'Blocked',
    'Overdue',
    'Unassigned',
    'No due date',
    'Awaiting acceptance',
    'Awaiting review',
    'Missing evidence',
    'Verified',
    'Possible duplicate',
    'Stale',
    'Conflicting',
    'Rejected',
  ];
  const choose = select(
    values.map((v) => [v, v]),
    filter || 'All',
    'filter'
  );
  const table = box('panel');
  function draw() {
    const matches = db.items.filter((x) => {
      const r = analysis(x);
      const flags = [state(x).textContent, ...r.risks, r.blocked ? 'Blocked' : ''];
      return (
        (!risks || r.risks.length) &&
        (choose.value === 'All' || flags.some((s) => s.includes(choose.value))) &&
        [x.title, x.owner, x.lane, x.notes, x.source?.quote, x.deliverable]
          .join(' ')
          .toLowerCase()
          .includes(q.value.toLowerCase())
      );
    });
    table.replaceChildren(
      eyebrow(matches.length + ' of ' + db.items.length),
      ...matches.map((x) => line(x, true))
    );
    if (!matches.length) table.append(muted('No matching commitments.'));
  }
  q.oninput = choose.onchange = draw;
  draw();
  add(box('pair', field('Search', q), field('Filter', choose)), table);
}
function details(x) {
  const r = analysis(x);
  showDialog(
    x.title,
    state(x),
    muted(x.owner + ' · ' + (x.due || 'No due date')),
    el('p', '', x.deliverable || x.title),
    x.source ? sourceCard(x.source) : muted('Manual record'),
    muted(r.risks.join(' · ') || 'No active risk'),
    el('p', '', x.evidence || 'No completion evidence'),
    muted(x.reviewer ? x.reviewer + ' · ' + x.verdictNote : 'No review recorded'),
    box(
      'actions',
      button('Edit terms', () => {
        $('modal').close();
        edit(x);
      }),
      ...['graph', 'evidence', 'timeline'].map((p) =>
        button(
          pages[p],
          () => {
            $('modal').close();
            go(p, x.id);
          },
          'quiet'
        )
      )
    )
  );
}
function sourceCard(s) {
  return box(
    'source',
    eyebrow(s.name + ' · line ' + s.line + ' · ' + s.confidence),
    el('blockquote', '', s.quote),
    muted(s.reason)
  );
}

const sample = [
  'Maya: Quick check before the release.',
  'Maya: I will send the pricing sheet by tomorrow.',
  'Ravi: I will publish the launch page by Friday after the pricing sheet.',
  'Team: Someone needs to check the mobile layout.',
  'Leah: Maybe I can review the copy next week.',
  'Maya: Thanks everyone!',
].join('\n');
function inbox() {
  add(muted('Import one message per line. Check the suggestions before adding anything to the ledger.'));
  const text = input(batch?.text || '', 'area', 'transcript');
  text.maxLength = 49152;
  text.rows = 7;
  text.placeholder = 'Maya: I will send the pricing sheet by tomorrow.';
  const date = input(batch?.date || day(), 'date', 'meeting');
  const file = input('', 'file', 'upload');
  file.accept = '.txt,.md,.log';
  let name = batch?.name || 'Pasted text';
  const container = box('stack');
  container.id = 'candidates';
  function invalidate() {
    drafts = [];
    batch = null;
    container.replaceChildren();
  }
  text.oninput = () => {
    name = 'Pasted text';
    invalidate();
  };
  date.oninput = invalidate;
  file.onchange = async () => {
    const f = file.files[0];
    if (!f) return;
    try {
      if (!/\.(txt|md|log)$/i.test(f.name) || !f.size || f.size > 49152)
        throw Error('Choose a UTF-8 TXT, MD or LOG file up to 48 KiB.');
      const content = new TextDecoder('utf-8', { fatal: true }).decode(await f.arrayBuffer());
      if (content.includes('\0')) throw Error('Binary files are unsupported.');
      invalidate();
      text.value = content;
      name = f.name;
    } catch (err) {
      notify(err.message, true);
    }
  };
  function run() {
    invalidate();
    if (!date.value || !text.value.trim()) throw Error('Enter your conversation and its meeting date.');
    if (new Blob([text.value]).size > 49152 || text.value.split(/\r\n?|\n/).length > 500)
      throw Error('Use up to 500 lines and 48 KiB per batch.');
    const started = performance.now();
    const found = improved(text.value, date.value);
    if (found.length > 100)
      throw Error('More than 100 suggestions. Split the conversation into smaller batches.');
    batch = { text: text.value, date: date.value, name, elapsed: (performance.now() - started).toFixed(1) };
    drafts = found.map((c) => ({
      ...blank(uid()),
      title: c.title,
      deliverable: c.deliverable,
      owner: c.owner,
      due: c.due,
      unresolved: c.dependency,
      source: {
        name,
        line: c.line,
        quote: c.quote,
        confidence: c.confidence,
        reason: (c.conflict ? 'Contradiction · ' : '') + c.reason,
      },
      include: !c.conflict && (c.confidence !== 'Low' || !c.owner),
    }));
    for (const x of drafts) {
      if (!x.unresolved) continue;
      const matches = [...drafts, ...db.items].filter(
        (y) => x !== y && y.deliverable.toLowerCase() === x.unresolved.toLowerCase()
      );
      x.dependencyText = x.unresolved;
      if (matches.length === 1) {
        x.deps = [matches[0].id];
        x.unresolved = '';
        x.inferred = true;
      }
    }
    draw();
  }
  function approve() {
    const included = drafts.filter((x) => x.include);
    if (!included.length) throw Error('Select at least one suggestion.');
    if (included.length + db.items.length > 250) throw Error('The workspace supports 250 commitments.');
    const next = structuredClone(db);
    for (const x of included) {
      if (!x.inferred) continue;
      const choices = [...included, ...db.items].filter(
        (y) => y !== x && y.deliverable.toLowerCase() === x.dependencyText.toLowerCase()
      );
      if (choices.length !== 1 || choices[0].id !== x.deps[0]) {
        x.inferred = false;
        x.deps = [];
        x.unresolved = x.dependencyText;
        draw();
        throw Error('A suggested prerequisite changed. Review the restored external blocker.');
      }
    }
    const items = included.map(({ include, inferred, dependencyText, ...x }) => ({ ...x, updatedAt: now() }));
    next.items.unshift(...items);
    for (const x of items) {
      validateItem(x);
      if (x.deps.some((id) => !next.items.some((y) => y.id === id)))
        throw Error('Include the linked prerequisite or choose another one.');
      if (wouldCycle(next.items, x.id, x.deps))
        throw Error('Circular dependency. Review your prerequisite choices.');
      const s = x.source;
      record(next, x, 'Source · line ' + s.line, s.name + ' · ' + s.quote);
      record(next, x, 'Extracted', x.original + ' · ' + s.confidence + ' · ' + s.reason);
      record(
        next,
        x,
        'Added after review',
        [
          x.owner || 'No owner',
          x.due || 'No deadline',
          x.deliverable,
          x.unresolved,
          ...x.deps.map((id) => next.items.find((y) => y.id === id).title),
        ]
          .filter(Boolean)
          .join(' · ')
      );
    }
    save(next);
    drafts = [];
    batch = null;
    go('overview');
    notify(noun(items.length, 'commitment') + ' added. Open Dependency graph to inspect what is blocked.');
  }
  function draw() {
    if (!batch) return;
    container.replaceChildren(
      box(
        'between',
        title(noun(drafts.length, 'suggestion')),
        badge('Local extraction · ' + batch.elapsed + ' ms', 'mint')
      )
    );
    if (!drafts.length) {
      container.append(
        muted('No candidates detected. Try one promise per line or add a commitment manually.')
      );
      return;
    }
    const flags = analyze([...drafts, ...db.items], day());
    for (const x of drafts) {
      x.original ??= [x.title, x.owner || 'No owner', x.due || 'No deadline', x.deliverable, x.unresolved]
        .filter(Boolean)
        .join(' · ');
      const take = input(x.include, 'checkbox');
      take.onchange = () => (x.include = take.checked);
      const form = box('pair');
      let blocker;
      for (const [k, label] of [
        ['title', 'Promise'],
        ['owner', 'Owner'],
        ['due', 'Due date'],
        ['deliverable', 'Deliverable'],
        ['unresolved', 'External blocker'],
      ]) {
        const ctl = input(x[k], k === 'due' ? 'date' : 'text');
        if (k === 'title') ctl.maxLength = 120;
        if (!x[k]) ctl.placeholder = k === 'owner' ? 'Owner needed' : 'Optional';
        if (k === 'unresolved') blocker = ctl;
        ctl.oninput = () => {
          x[k] = ctl.value.trim();
          if (k === 'title' || k === 'owner') {
            for (const option of container.querySelectorAll('option'))
              if (option.value === x.id) option.textContent = x.title + ' · ' + (x.owner || 'Unassigned');
          }
        };
        form.append(field(label, ctl));
      }
      const dep = select(
        [['', 'No linked prerequisite'], ...opt([...drafts, ...db.items].filter((y) => y.id !== x.id))],
        x.deps[0] || ''
      );
      dep.onchange = () => {
        x.inferred = false;
        x.deps = dep.value ? [dep.value] : [];
        if (!dep.value && x.dependencyText && !x.unresolved) blocker.value = x.unresolved = x.dependencyText;
        else if (dep.value && x.dependencyText === x.unresolved) blocker.value = x.unresolved = '';
      };
      form.append(field('Waits for', dep));
      const risk = flags.get(x.id).risks.filter((v) => v !== 'Awaiting acceptance');
      container.append(
        box(
          'panel candidate',
          box(
            'between',
            check('Include', take),
            badge(x.source.confidence + ' confidence', x.source.confidence === 'High' ? 'mint' : 'amber')
          ),
          sourceCard(x.source),
          box('flags', ...risk.map((s) => badge(s, 'amber'))),
          form
        )
      );
    }
    container.append(
      box(
        'between tray',
        muted('Suggestions are temporary. Adding them does not confirm ownership.'),
        button('Approve selected', approve, 'primary', 'approve')
      )
    );
  }
  const loadExample = button(
    'Load example',
    () => {
      invalidate();
      text.value = sample;
      name = 'Launch sync · synthetic';
      date.value = day();
    },
    'secondary',
    'example'
  );
  add(
    box(
      'panel',
      box('between', title('Conversation'), loadExample),
      field('Transcript or team chat', text),
      box('pair', field('Meeting date', date), field('UTF-8 · TXT, MD or LOG · 48 KiB', file)),
      box(
        'between',
        muted('Processed here. Only approved excerpts are saved.'),
        button('Extract commitments', run, 'primary', 'extract')
      )
    ),
    container
  );
  draw();
}
function edit(prior) {
  const x = prior || blank(uid());
  const form = box('pair');
  const controls = {};
  for (const [k, label] of [
    ['title', 'Promise'],
    ['lane', 'Team handoff'],
    ['owner', 'Owner'],
    ['due', 'Due date'],
    ['deliverable', 'Deliverable'],
    ['unresolved', 'External blocker'],
    ['notes', 'Private notes'],
  ]) {
    const ctl = input(x[k], k === 'due' ? 'date' : 'text', k);
    controls[k] = ctl;
    if (k === 'title') ctl.maxLength = 120;
    form.append(field(label, ctl));
  }
  const status = select(
    [['Open', 'Open'], ['In progress', 'In progress'], ...(x.status === 'Done' ? [['Done', 'Claimed']] : [])],
    x.status,
    'status'
  );
  form.append(field('Progress', status));
  const accepted = input(x.acceptedAt, 'checkbox', 'accepted');
  const deps = db.items
    .filter((y) => y.id !== x.id)
    .map((y) => [y, input(x.deps.includes(y.id), 'checkbox')]);
  const choices = el(
    'details',
    '',
    el('summary', '', 'Prerequisites (' + x.deps.length + ')'),
    ...deps.map(([y, ctl]) => check(y.title, ctl))
  );
  const reset = muted('Record completion in Evidence.');
  const invalidate = () => {
    accepted.checked = false;
    if (status.value === 'Done') status.value = 'Open';
    reset.textContent = 'Terms changed. Previous acceptance, evidence and review will clear on save.';
  };
  for (const [k, ctl] of Object.entries(controls)) if (k !== 'notes') ctl.oninput = invalidate;
  for (const [, ctl] of deps) ctl.onchange = invalidate;
  function submit() {
    const next = structuredClone(db);
    const values = {
      ...x,
      status: status.value,
      deps: deps.filter(([, ctl]) => ctl.checked).map(([y]) => y.id),
    };
    for (const [k, ctl] of Object.entries(controls)) values[k] = ctl.value.trim();
    if (accepted.checked && !values.owner) throw Error('Name the owner before recording acceptance.');
    if (wouldCycle(next.items, x.id, values.deps)) throw Error('This creates a circular dependency.');
    const changed = prior && termsKey(x) !== termsKey(values);
    if (changed || status.value !== 'Done') values.evidence = '';
    const saved = revise(prior, values, accepted.checked, now());
    if (prior) next.items[next.items.findIndex((y) => y.id === x.id)] = saved;
    else next.items.unshift(saved);
    const diff = changes(prior, saved);
    if (changed) diff.push('Current terms revised. Previous approval cleared.');
    if (x.unresolved !== saved.unresolved)
      diff.push(
        'External blocker changed from ' + (x.unresolved || 'none') + ' to ' + (saved.unresolved || 'none')
      );
    const names = (ids) => ids.map((id) => byId(id).title).join(', ') || 'none';
    if (names(x.deps) !== names(saved.deps))
      diff.push('Prerequisites changed from ' + names(x.deps) + ' to ' + names(saved.deps));
    if (prior && prior.deliverable !== saved.deliverable)
      diff.push('Deliverable changed to ' + saved.deliverable);
    if (saved.acceptedAt !== x.acceptedAt)
      diff.push(saved.acceptedAt ? 'Accepted by ' + saved.owner : 'Previous acceptance cleared');
    if (!prior || saved.status !== x.status) diff.push('Status ' + saved.status);
    record(next, saved, prior ? 'Updated' : 'Created', diff.join(' · ') || 'Details saved');
    save(next);
    $('modal').close();
    go('commitments');
  }
  showDialog(
    prior ? 'Edit commitment' : 'New commitment',
    form,
    choices,
    check('Owner accepted the current terms', accepted),
    reset,
    button('Save commitment', submit, 'primary', 'save')
  );
}
function graph() {
  add(
    muted(
      'Select any node to trace its prerequisites and downstream impact. Only reviewed evidence clears a dependency.'
    )
  );
  if (!db.items.length) return add(muted('Add a commitment to see its relationships.'));
  const graph = box('graph');
  graph.id = 'graph';
  const ordered = [...db.items].sort((a, b) => analysis(b).impact.length - analysis(a).impact.length);
  const target = byId(focusId) || db.items.find((x) => x.deps.length) || ordered[0];
  function node(x) {
    const b = button(x.title, () => go('graph', x.id), 'node' + (x === target ? ' selected' : ''));
    b.append(muted(x.owner || 'No owner'), state(x));
    return b;
  }
  const column = (label, items) =>
    box('stack', eyebrow(label), ...(items.length ? items.map(node) : [muted('None')]));
  const before = column('Prerequisites', target.deps.map(byId));
  if (target.unresolved) before.append(badge(target.unresolved, 'red'));
  graph.append(
    before,
    el('span', 'arrow', '→'),
    column('Selected', [target]),
    el('span', 'arrow', '→'),
    column(
      'Direct dependents',
      db.items.filter((y) => y.deps.includes(target.id))
    )
  );
  const info = analysis(target);
  const choose = select(opt(ordered), target.id, 'focus-item');
  choose.onchange = () => go('graph', choose.value);
  add(
    box(
      'panel',
      field('Explore a commitment', choose),
      graph,
      box('flags', ...info.risks.map((v) => badge(v, 'amber'))),
      muted(
        'Waiting on · ' +
          (info.blockers.map((id) => byId(id)?.title).join(' → ') || target.unresolved || 'Nothing')
      ),
      muted(
        'Downstream impact · ' + (info.impact.map((id) => byId(id)?.title).join(', ') || 'No downstream work')
      ),
      box(
        'actions',
        button('Edit dependencies', () => edit(target)),
        button('Review evidence', () => go('evidence', target.id), 'primary')
      )
    )
  );
  add(
    box(
      'panel',
      title('All commitments'),
      ...ordered.map((x) =>
        box(
          'row',
          button(x.title, () => go('graph', x.id), 'link grow'),
          badge(noun(analysis(x).impact.length, 'dependent')),
          state(x)
        )
      )
    )
  );
}

function evidence() {
  add(
    muted(
      'A claim stays pending until a different named reviewer accepts the proof. Names and decisions are recorded locally.'
    )
  );
  if (!db.items.length) return add(muted('Add a commitment first.'));
  const x = byId(focusId) || db.items[0];
  const choose = select(opt(db.items), x.id, 'proof-item');
  choose.onchange = () => go('evidence', choose.value);
  const r = analysis(x);
  const panel = box(
    'panel',
    box('between', title('Current agreement'), state(x)),
    field('Commitment', choose),
    muted((x.owner || 'No owner') + ' · ' + (x.due || 'No deadline') + ' · ' + (x.deliverable || x.title))
  );
  panel.append(
    muted('Handoff · ' + (x.lane || 'Unspecified')),
    muted(
      'Prerequisites · ' +
        ([...x.deps.map((id) => byId(id).title), x.unresolved].filter(Boolean).join(', ') || 'None')
    )
  );
  if (x.source) panel.append(sourceCard(x.source));
  if (r.blocked)
    panel.append(
      el('p', 'error', 'Blocked. Resolve upstream evidence or external dependencies before verification.')
    );
  if (!x.owner) panel.append(button('Assign owner', () => edit(x)));
  if (x.evidence) panel.append(eyebrow('Submitted proof'), el('p', 'source', x.evidence));
  if (x.reviewer) panel.append(muted(x.decision + ' · ' + x.reviewer + ' · ' + x.verdictNote));
  add(panel);
  const confirmed = input(x.acceptedAt, 'checkbox', 'confirmed');
  const kind = select(
    ['Note', 'URL', 'Commit', 'Pull request', 'Document', 'File'].map((s) => [s, s]),
    'Note',
    'kind'
  );
  const proof = input('', 'area', 'proof');
  proof.placeholder = 'Describe what you checked or paste an HTTPS link.';
  const upload = input('', 'file', 'proof-file');
  upload.accept = '.txt,.md,.csv,.png,.jpg,.jpeg,.pdf';
  const fileLabel = field('File fingerprint only · up to 5 MiB', upload);
  const proofLabel = field('Completion note or link', proof);
  fileLabel.hidden = true;
  kind.onchange = () => {
    fileLabel.hidden = kind.value !== 'File';
    proofLabel.hidden = !fileLabel.hidden;
  };
  async function claim() {
    if (!x.owner || !confirmed.checked) throw Error('Confirm that a named owner accepted the work.');
    if (kind.value === 'File' && !upload.files.length) throw Error('Choose an evidence file.');
    const evidence =
      kind.value === 'File' ? await fileProof(upload.files[0]) : reference(proof.value, kind.value);
    if (!db.items.includes(x) || !choose.isConnected)
      throw Error('Workspace changed. Reopen the commitment.');
    const next = structuredClone(db);
    const saved = {
      ...x,
      evidence,
      missingProof: false,
      status: 'Done',
      acceptedAt: x.acceptedAt || now(),
      decision: 'pending',
      reviewer: '',
      verdictNote: '',
      updatedAt: now(),
    };
    validateItem(saved);
    next.items[next.items.findIndex((y) => y.id === x.id)] = saved;
    if (!x.acceptedAt) record(next, saved, 'Owner acceptance', saved.owner);
    record(next, saved, 'Claimed', evidence);
    save(next);
    go('evidence', x.id);
    notify('Claim recorded. Review required.');
  }
  const left = box(
    'panel',
    title('1 · Submit evidence'),
    check('Owner accepted these terms', confirmed),
    field('Evidence type', kind),
    proofLabel,
    fileLabel,
    muted('Links are recorded without fetching. File contents stay on your device.'),
    button('Record claim', claim, 'primary', 'claim')
  );
  if (mode === 'demo' && x.source?.name === 'Launch sync · synthetic' && x.source.line === 2) {
    left.append(
      button(
        'Use sample pricing note',
        () => {
          kind.value = 'Note';
          kind.onchange();
          proof.value =
            'Synthetic launch sheet, revision 3. Basic ₹500 and Plus ₹900. Both match the agreed launch prices.';
        },
        'secondary'
      )
    );
  }
  if (x.status !== 'Done')
    left.append(
      button(
        'Report completion without proof',
        () => {
          const next = structuredClone(db);
          const item = next.items.find((y) => y.id === x.id);
          item.missingProof = true;
          item.updatedAt = now();
          record(
            next,
            item,
            'Proof requested',
            'Completion was reported without evidence. Work remains incomplete.'
          );
          save(next);
          go('risks');
          notify('Missing evidence flagged. The work is still incomplete.');
        },
        'quiet',
        'report-missing'
      )
    );
  const right = box('panel', title('2 · Review evidence'));
  if (x.status !== 'Done') right.append(muted('Record a claim before adding a decision.'));
  else {
    const reviewer = input('', 'text', 'reviewer'),
      reason = input('', 'area', 'reason');
    function decide(outcome) {
      const next = structuredClone(db);
      const updated = judge(x, outcome, reviewer.value, reason.value, r.blocked);
      next.items[next.items.findIndex((y) => y.id === x.id)] = updated;
      if (outcome === 'approved' && !analyze(next.items, day()).get(x.id).verified)
        throw Error('The current evidence does not satisfy the review requirements.');
      record(
        next,
        updated,
        outcome === 'approved' ? 'Verified' : 'Rejected',
        updated.reviewer + ' · ' + updated.verdictNote
      );
      save(next);
      go('evidence', x.id);
      notify(
        outcome === 'approved'
          ? 'Verified by ' + updated.reviewer + '. Dependency status updated.'
          : 'Evidence rejected. The commitment stays open for review.'
      );
    }
    right.append(
      field('Reviewer name', reviewer),
      field('What did the reviewer check?', reason),
      box(
        'actions',
        button('Verify evidence', () => decide('approved'), 'primary', 'verify'),
        button('Reject', () => decide('rejected'), 'secondary', 'reject')
      )
    );
    if (r.verified) right.append(button('Inspect downstream impact →', () => go('graph', x.id)));
  }
  add(box('pair', left, right));
}
function simulator() {
  add(muted('Private preview only. No changes are written to your workspace.'));
  if (!db.items.length) return add(muted('Add a commitment first.'));
  const pick = select(
    opt(db.items),
    db.items.slice().sort((a, b) => analysis(b).impact.length - analysis(a).impact.length)[0].id,
    'sim-item'
  );
  const what = select(
    [
      ['slip', 'Deadline slips'],
      ['reject', 'Commitment rejected'],
      ['proof', 'Evidence invalidated'],
      ['owner', 'Owner unavailable'],
      ['failure', 'Dependency fails'],
    ],
    'slip',
    'scenario'
  );
  const days = input('7', 'number');
  days.min = 1;
  days.max = 365;
  const out = box('panel');
  out.id = 'preview';
  function run() {
    days.disabled = what.value !== 'slip';
    out.replaceChildren();
    const result = simulate(db.items, pick.value, what.value, day(), days.disabled ? 7 : Number(days.value));
    out.append(eyebrow('Scenario · ' + (result.rows.length - 1) + ' downstream'), title(result.action));
    for (const x of result.rows)
      out.append(
        box(
          'row',
          box('grow', el('strong', '', x.title), muted((x.due || 'No date') + ' · ' + x.risks.join(' · '))),
          badge(x.was + ' → ' + x.now, x.now === 'Blocked' ? 'red' : 'mint'),
          x.late ? badge('Reschedule', 'red') : null
        )
      );
  }
  add(
    box(
      'panel',
      field('Commitment', pick),
      box('pair', field('What changes?', what), field('Days delayed', days)),
      button('Simulate', run, 'primary', 'simulate')
    ),
    out
  );
  pick.onchange = what.onchange = () => {
    days.disabled = what.value !== 'slip';
    out.replaceChildren(muted('Run the revised scenario.'));
  };
  days.oninput = () => out.replaceChildren();
  run();
}
async function exportBackup() {
  const workspace = structuredClone(db),
    name = 'handoff-' + mode + '-' + day();
  download({ schema: 3, workspace, digest: await digestOf(workspace) }, name);
}
function backup() {
  const file = input('', 'file', 'restore-file');
  file.accept = '.json';
  add(
    box(
      'panel',
      title('Restore a workspace'),
      muted(
        'Export your current workspace first. Restore replaces this workspace, resets approvals and discards pending suggestions. Use trusted backups only. A checksum cannot authenticate the author.'
      ),
      field('Backup JSON · up to 8 MiB', file),
      button(
        'Review backup',
        async () => {
          const f = file.files[0],
            original = db;
          if (!f || f.size > 8388608) throw Error('Select a JSON backup up to 8 MiB.');
          const data = JSON.parse(await f.text()),
            next = await restoreSnapshot(data);
          if (!file.isConnected || db !== original) return;
          showDialog(
            'Replace ' + mode + ' workspace?',
            muted(
              next.items.length +
                ' records · ' +
                (data.schema === 3 ? 'Checksum matched' : 'Legacy export without checksum')
            ),
            button(
              'Replace workspace',
              () => {
                if (localStorage.getItem(keys[mode]) !== raw)
                  throw Error('Workspace changed. Reload before restoring.');
                const encoded = JSON.stringify(next);
                localStorage.setItem(keys[mode], encoded);
                raw = encoded;
                protectedData = temporaryEdits = false;
                storageWarning();
                db = next;
                drafts = [];
                batch = null;
                $('modal').close();
                go('overview');
                notify('Restored. All imported approvals require a new review.');
              },
              'primary',
              'restore'
            )
          );
        },
        'primary',
        'inspect'
      )
    )
  );
  const attached = db.items.filter((x) => x.evidence.startsWith('File · '));
  if (attached.length) {
    const pick = select(opt(attached)),
      proof = input('', 'file');
    add(
      box(
        'panel',
        title('Check file integrity'),
        field('Record', pick),
        field('Original file', proof),
        button('Compare fingerprint', async () => {
          if (!proof.files.length) throw Error('Select the original file.');
          const actual = await fileProof(proof.files[0]);
          const match = actual.slice(-64) === byId(pick.value).evidence.slice(-64);
          notify(match ? 'File bytes match.' : 'Different file. Review the claim again.', !match);
        })
      )
    );
  }
}
function transparency() {
  add(
    box(
      'panel',
      title('How decisions are made'),
      muted(
        'An offline classifier and language rules propose work. You decide what to add. A separate named reviewer and clear prerequisites are required for verification. Names are self-reported.'
      ),
      title('Synthetic evaluation'),
      muted(
        'V2 scored 96.15% F1 on 40 synthetic lines, tied with rules alone. On 224 harder synthetic conversations, v3.1 context extraction scored 75% F1 on this development set versus 68% rules and 66.67% hybrid. Review every proposal. These are software tests, not user outcomes.'
      ),
      muted(
        'See the evidence pack for all benchmark runs and remaining errors. Monitoring operates only while open.'
      )
    )
  );
}
function timeline() {
  add(muted('Latest activity first. Expand a commitment’s history by filtering below.'));
  const choose = select([['', 'All commitments'], ...opt(db.items)], focusId);
  choose.onchange = () => go('timeline', choose.value);
  const events = db.audit.filter((a) => !focusId || focusId === a.id).reverse();
  const list = box('panel', field('Show history for', choose));
  for (const a of events) {
    list.append(
      box(
        'event',
        eyebrow(new Date(a.at).toLocaleString()),
        el('h3', '', a.action + ' · ' + a.title),
        muted(a.detail)
      )
    );
  }
  if (!events.length) list.append(muted('No events yet.'));
  add(list);
}
function automation() {
  const s = db.settings;
  const monitor = input(s.monitor, 'checkbox');
  const days = input(String(s.staleDays), 'number');
  days.min = '1';
  days.max = '90';
  function configure() {
    if (!days.value || !days.checkValidity()) throw Error('Choose a whole number of days from 1 to 90.');
    save({ ...db, settings: { monitor: monitor.checked, staleDays: Number(days.value) } });
    render();
    notify('Monitoring settings saved.');
  }
  const summary = box('panel');
  summary.id = 'summary';
  add(
    muted(
      'Review the daily summary, then copy any draft you want to send. No messages leave this device automatically.'
    ),
    box(
      'panel',
      title('Local monitoring'),
      check('Refresh deadline alerts every minute while open', monitor),
      field('Flag inactivity after this many days', days),
      box(
        'actions',
        button('Save settings', configure, 'primary'),
        button('Run now', () => {
          refresh();
          digest();
        })
      )
    ),
    summary
  );
  function digest() {
    const open = db.items.filter((x) => !analysis(x).verified);
    const count = (term) => open.filter((x) => analysis(x).risks.includes(term)).length;
    summary.replaceChildren(
      title('Daily summary · ' + day()),
      muted(
        'Updated ' +
          scanTime +
          ' · ' +
          open.length +
          ' unresolved · ' +
          count('Overdue') +
          ' overdue · ' +
          open.filter((x) => analysis(x).blocked).length +
          ' blocked · ' +
          count('Awaiting review') +
          ' awaiting proof review'
      )
    );
    for (const x of open) {
      const r = analysis(x);
      const msg = x.missingProof
        ? 'Please share a completion reference for “' + x.title + '”.'
        : r.blocked
          ? 'Please confirm when ' +
            (x.unresolved || r.blockers.map((id) => byId(id)?.title).join(', ')) +
            ' will be ready for “' +
            x.title +
            '”.'
          : x.status === 'Done'
            ? x.decision === 'rejected'
              ? 'Please revise the evidence for “' + x.title + '”.'
              : 'Could a reviewer check the evidence for “' + x.title + '”?'
            : followUp(x);
      const draft = el('p', 'draft', msg);
      summary.append(
        box(
          'row',
          box('grow', el('strong', '', x.title), draft, muted(r.risks.join(' · '))),
          button('Copy draft', async () => {
            try {
              await navigator.clipboard.writeText(msg);
              notify('Draft copied.');
            } catch {
              const range = document.createRange();
              range.selectNodeContents(draft);
              const sel = getSelection();
              sel.removeAllRanges();
              sel.addRange(range);
              notify('Use your device’s Copy command.');
            }
          })
        )
      );
    }
  }
  digest();
  updateSummary = digest;
}
let updateSummary = () => {};
try {
  const selected = localStorage.getItem('handoff-mode');
  if (selected === 'personal' || (selected === null && localStorage.getItem(legacy) !== null))
    mode = 'personal';
} catch {}
window.addEventListener('beforeunload', (e) => {
  if (temporaryEdits) {
    e.preventDefault();
    e.returnValue = true;
  }
});
load();
render();
setInterval(() => {
  if (!db.settings.monitor || $('modal').open) return;
  refresh();
  if (page === 'automation') updateSummary();
  if (page === 'overview' && document.activeElement === document.body) render();
}, 60000);

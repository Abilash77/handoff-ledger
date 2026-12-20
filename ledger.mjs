// @ts-check
/** @typedef {{quote:string,line:number,name:string,confidence:string,reason:string}} Source */
/** @typedef {{id:string,title:string,owner:string,due:string,lane:string,notes:string,deliverable:string,deps:string[],unresolved:string,acceptedAt:string,evidence:string,status:'Open'|'In progress'|'Done',decision:'pending'|'approved'|'rejected',reviewer:string,verdictNote:string,updatedAt:string,source:Source|null,missingProof?:boolean}} Item */
/** @typedef {{at:string,id:string,title:string,action:string,detail:string}} HistoryEntry */
/** @typedef {{version:2,items:Item[],audit:HistoryEntry[],settings:{monitor:boolean,staleDays:number}}} Workspace */

/** @returns {Workspace} */
export function empty() {
  return { version: 2, items: [], audit: [], settings: { monitor: true, staleDays: 7 } };
}
/** @param {string} id @returns {Item} */
export function blank(id) {
  return {
    id,
    title: '',
    owner: '',
    due: '',
    lane: '',
    notes: '',
    deliverable: '',
    deps: [],
    unresolved: '',
    acceptedAt: '',
    evidence: '',
    status: 'Open',
    decision: 'pending',
    reviewer: '',
    verdictNote: '',
    updatedAt: new Date().toISOString(),
    source: null,
  };
}
/** @param {Item} x */
export function termsKey(x) {
  return JSON.stringify([x.title, x.owner, x.due, x.lane, x.deliverable, x.unresolved, [...x.deps].sort()]);
}
/** @param {string} value */
export function visible(value) {
  return value
    .normalize('NFKC')
    .replace(/[\p{Default_Ignorable_Code_Point}\p{Cc}]/gu, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}
/** @param {Item} x */
export function validateItem(x) {
  if (!visible(x.title)) throw Error('Enter visible work to track.');
  if (!x.title.trim() || x.title.length > 120 || !x.id) throw Error('Enter a title of 1 to 120 characters.');
  if (
    !['Open', 'In progress', 'Done'].includes(x.status) ||
    !['approved', 'rejected', 'pending'].includes(x.decision)
  )
    throw Error('Invalid state.');
  if (
    x.due &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(x.due) ||
      !Number.isFinite(Date.parse(x.due)) ||
      new Date(x.due).toISOString().slice(0, 10) !== x.due)
  )
    throw Error('Check the deadline.');
  if (x.acceptedAt && (!visible(x.owner) || !Number.isFinite(Date.parse(x.acceptedAt))))
    throw Error('Acceptance requires a named owner and date.');
  if (x.status === 'Done' && (!x.acceptedAt || !visible(x.evidence.replace(/^Note · /, ''))))
    throw Error('Confirm owner acceptance and add evidence before claiming completion.');
  if (x.decision !== 'pending') {
    if (x.status !== 'Done' || !visible(x.reviewer) || !visible(x.verdictNote))
      throw Error('A claim, reviewer and decision reason are required.');
    if (visible(x.owner) === visible(x.reviewer)) throw Error('The reviewer must differ from the owner.');
  }
  if (new Set(x.deps).size !== x.deps.length || x.deps.includes(x.id)) throw Error('Invalid prerequisite.');
}
/** @param {Workspace} db @param {Item} x @param {string} action @param {string} detail */
export function record(db, x, action, detail) {
  db.audit.push({ at: new Date().toISOString(), id: x.id, title: x.title, action, detail });
}
/** @param {Item|undefined} prior @param {Item} next @param {boolean} confirmed @param {string} now */
export function revise(prior, next, confirmed, now) {
  const changed = prior && termsKey(prior) !== termsKey(next);
  const preserve =
    prior && !changed && confirmed && prior.evidence === next.evidence && prior.status === next.status;
  const item = {
    ...next,
    updatedAt: now,
    acceptedAt: confirmed && next.owner.trim() ? (!changed && prior?.acceptedAt) || now : '',
    missingProof: changed ? false : next.missingProof,
    decision: preserve ? prior.decision : /** @type {const} */ ('pending'),
    reviewer: preserve ? prior.reviewer : '',
    verdictNote: preserve ? prior.verdictNote : '',
  };
  if (changed && prior?.acceptedAt && prior.evidence === next.evidence) {
    item.evidence = '';
    if (item.status === 'Done') item.status = 'Open';
  }
  validateItem(item);
  return item;
}
/** @param {Item} item @param {'approved'|'rejected'} decision @param {string} reviewer @param {string} reason @param {boolean} blocked */
export function judge(item, decision, reviewer, reason, blocked) {
  if (blocked && decision === 'approved') throw Error('Resolve the prerequisites before approval.');
  const result = {
    ...item,
    decision,
    reviewer: reviewer.trim(),
    verdictNote: reason.trim(),
    updatedAt: new Date().toISOString(),
  };
  validateItem(result);
  return result;
}
/** @param {string} text @param {string} kind */
export function reference(text, kind) {
  const value = text.trim();
  if (!visible(value)) throw Error('Enter a visible reference.');
  if (kind === 'Note') return 'Note · ' + value;
  if (!['URL', 'Document', 'Commit', 'Pull request'].includes(kind)) throw Error('Choose an evidence type.');
  let u;
  try {
    u = new URL(value);
  } catch {
    throw Error('Enter a full HTTPS link.');
  }
  if (u.protocol !== 'https:' || u.username || u.password)
    throw Error('Use an HTTPS link without credentials.');
  if (['Commit', 'Pull request'].includes(kind)) {
    const route =
      kind === 'Commit' ? /^\/[^/]+\/[^/]+\/commit\/[a-f0-9]{7,64}\/?$/i : /^\/[^/]+\/[^/]+\/pull\/\d+\/?$/;
    if (u.hostname !== 'github.com' || !route.test(u.pathname))
      throw Error('Enter the matching GitHub link.');
  }
  return kind + ' · ' + u.href;
}
/** @param {File} file */
export async function fileProof(file) {
  if (!file.size || file.size > 5 * 1024 * 1024 || !/\.(txt|md|pdf|png|jpeg|jpg|csv)$/i.test(file.name))
    throw Error('Choose a nonempty TXT, MD, CSV, PDF, JPG or PNG up to 5 MiB.');
  const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return (
    'File · ' +
    file.name +
    ' · ' +
    file.size +
    ' bytes · SHA-256 ' +
    Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('')
  );
}
/** @param {Workspace} db */
export function assertWorkspace(db) {
  if (
    db.version !== 2 ||
    !Array.isArray(db.items) ||
    db.items.length > 250 ||
    !Array.isArray(db.audit) ||
    !Number.isInteger(db.settings.staleDays) ||
    db.settings.staleDays < 1 ||
    db.settings.staleDays > 90 ||
    typeof db.settings.monitor !== 'boolean'
  )
    throw Error('Invalid workspace.');
  const ids = new Set(db.items.map((x) => x.id));
  if (ids.size !== db.items.length) throw Error('Duplicate ID.');
  for (const x of db.items) {
    for (const [k, v] of Object.entries(blank('id')))
      if (typeof v === 'string' && typeof x[/** @type {keyof Item} */ (k)] !== 'string')
        throw Error('Missing field.');
    if (
      !Array.isArray(x.deps) ||
      x.deps.some((id) => !ids.has(id)) ||
      !Number.isFinite(Date.parse(x.updatedAt))
    )
      throw Error('Broken record.');
    if (
      x.source !== null &&
      (!x.source || !Number.isInteger(x.source.line) || typeof x.source.quote !== 'string')
    )
      throw Error('Invalid source.');
    validateItem(x);
  }
  if (
    db.audit.some((a) => !a || ![a.at, a.action, a.title, a.id, a.detail].every((x) => typeof x === 'string'))
  )
    throw Error('Invalid history.');
  return db;
}
/** Pass only a schema-checked v1 workspace.
 * @param {{items:Item[],audit:HistoryEntry[]}} old */
export function migrate(old) {
  const db = empty();
  db.items = old.items.map((x) => ({
    ...blank(x.id),
    title: x.title,
    owner: x.owner,
    due: x.due,
    lane: x.lane,
    notes: x.notes,
    acceptedAt: x.acceptedAt,
    status: x.status,
    evidence: x.evidence,
    deliverable: x.title,
  }));
  db.audit = old.audit.map((a) => ({ ...a, id: a.id || '', detail: a.detail || '' }));
  for (const item of db.items)
    record(db, item, 'Migrated', 'Imported from v1. Prior completions require evidence review.');
  return assertWorkspace(db);
}

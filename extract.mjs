// Local English triage. These synthetic labels denote work worth reviewing,
// including proposals. They never imply that anyone has accepted the work.
const proposals = [
  'I will send revised terms', 'I will share a memo', 'I will review it',
  'I will draft a note', 'I will check logs', 'I will publish updates',
  'We will prepare invoices', 'Ana will update the slides', 'Sam will fix this',
  'I can check totals', 'I can take this', 'Maybe I can write a test',
  'I could handle setup', 'We should review this', 'I plan to ship code',
  'Someone needs to sign off', 'We need to book tickets', 'Must call back',
  'Let me send a quote', 'Let me fix it', 'Please send updates',
  'Please check spelling', 'Could you post a link', 'Can you review specs',
  'Draft release notes', 'Share a summary', 'Review this request',
  'Update the schedule', 'Prepare a report', 'Publish release notes',
  'Fix onboarding', 'Check the invoice', 'Send a reminder', 'Write the docs',
  'Follow up on renewal', 'Set up a call'
];
const chatter = [
  'I will be there', 'I will be away', 'I will miss you', 'I will see you',
  'It will be ready', 'It will work', 'That will be great', 'It will rain',
  'I think it will help', 'I can see it', 'I can hear you', 'I can imagine',
  'I could be wrong', 'We should be fine', 'Maybe later', 'Someone left',
  'Do we need this', 'We have tickets', 'We must be close', 'Let me know',
  'Let me think', 'Yes please', 'Thanks for the notes', 'Can you hear me',
  'Can you see this', 'Did you review it', 'I sent updates', 'Already fixed',
  'The schedule changed', 'The report looks good', 'Release is live',
  'Onboarding went well', 'The invoice is paid', 'Reminder sent',
  'How are you', 'Great call'
];

/** @param {string} text */
function features(text) {
  const words = text.toLowerCase().match(/[a-z]+/g) || [];
  // Binary counts prevent repeated words from swamping a short utterance.
  const result = new Set(words);
  words.forEach((word, i) => result.add((words[i - 1] || '^') + ' ' + word));
  return result;
}

// Positive-feature Naive Bayes with add-one smoothing and equal class priors.
// Learn once at module load. No fitting on the conversation or evaluation set.
function train() {
  const counts = new Map();
  for (const [label, examples] of [chatter, proposals].entries()) {
    for (const example of examples) {
      for (const key of features(example)) {
        if (!counts.has(key)) counts.set(key, [1, 1]);
        counts.get(key)[label]++;
      }
    }
  }
  const weights = new Map();
  for (const [key, [neg, pos]] of counts) {
    weights.set(key, Math.log((pos / (proposals.length + 2)) / (neg / (chatter.length + 2))));
  }
  return weights;
}
const model = train();
/** @param {string} text */
function scoreLine(text) {
  let score = 0;
  for (const key of features(text)) score += model.get(key) || 0;
  return score;
}

const weekdays = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const dateToken = /(?<!\bafter )\b(?:(?:by|on|due)\s+)?(today|tomorrow|tonight|(?:next |this )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|\d{4}-\d{2}-\d{2}|next week|soon)\b/gi;
/** @param {string} value */
function validDay(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString().slice(0, 10) === value;
}
function localDay() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
/** @param {string} token @param {string} today */
function resolveDay(token, today) {
  if (/^\d/.test(token)) return validDay(token) ? token : '';
  const date = new Date(today);
  const weekday = weekdays.indexOf(token.replace(/^(next|this) /, ''));
  let days;
  if (weekday >= 0) {
    days = (weekday + 7 - date.getUTCDay()) % 7;
    if (!days && token.startsWith('next ')) days = 7;
  } else if (token === 'today' || token === 'tonight') days = 0;
  else if (token === 'tomorrow') days = 1;
  else return '';
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

const unknown = /^(?:i|we|you|they|he|she|it|someone|somebody|anyone|everyone|team|all|tbd|unknown|unassigned|action(?: item)?|todo|task)$/i;
const named = /^@?([\p{L}][\p{L}\p{M}'-]*(?: [\p{L}][\p{L}\p{M}'-]*){0,2}) (will|must|needs? to|plans? to|can|could|should|might|may|shall) (.+)$/iu;
const rejected = /\b(?:won't|can't|cannot|couldn't|wouldn't|don't|didn't|not|never|cancelled|canceled|already)\b/i;
/** @param {string} quote @param {number} line @param {string} today @param {boolean} useModel */
function parseLine(quote, line, today, useModel) {
  const source = quote.trim().replace(/\s+/g, ' ').replace(/^[*-] /, '').replace(/[’‘]/g, "'");
  const header = source.match(/^(?:\[\d\d?:\d\d(?::\d\d)?\] )?@?([\p{L}\p{M} .'-]{1,60}): ?/u);
  const speaker = header?.[1].trim() || '';
  const sentence = source.slice(header?.[0].length || 0)
    .replace(/'ll\b/gi, ' will').replace(/[.!?]+$/, '');
  if (!sentence || rejected.test(sentence)) return;
  const prefix = sentence.match(/^(?:after|once|when) ([^,]+), /i);
  const body = sentence.slice(prefix?.[0].length || 0)
    .replace(/^(?:actually|update|correction|instead)[,:] /i, '').replace(/ instead$/i, '');

  const hedge = /^(?:maybe|perhaps|probably|possibly|i think)[:,]? /i;
  const words = body.replace(hedge, '');
  const promise = words.match(named);
  const request = words.match(/^(?:(?:can|could|would) (?:you|someone) |please |let me |let's |(?:todo|action item): )(.+)$/i);
  const task = /^(?:todo|action(?: item)?|task)$/i.test(speaker);
  const score = useModel ? scoreLine(body) : 0;
  const first = body.split(' ', 1)[0].toLowerCase();
  let action, owner = '', tentative = false;
  if (promise) {
    const [, subject, modal, object] = promise;
    if (/^(?:it|there|that|this|the|who|what|when|why|how)\b/i.test(subject) || /^be\b/i.test(object)) return;
    if (useModel && scoreLine(object) <= -0.65 && score < 1) return;
    owner = /^i$/i.test(subject) ? speaker : subject;
    tentative = !/^(?:will|shall|must|needs? to)$/i.test(modal) || hedge.test(body)
      || /^(?:try|probably|maybe|possibly|hopefully)\b/i.test(object) || quote.trim().endsWith('?');
    if (tentative && score < -0.5) return;
    action = object;
  } else if (request || task) {
    if (!task && score < -0.5) return;
    if (/^let me /i.test(words)) owner = speaker;
    action = request?.[1] || words;
    tentative = true;
  } else if (score >= 1 && model.get('^ ' + first) > 0 && !quote.trim().endsWith('?')) {
    action = words;
    tentative = true;
  } else return;

  if (unknown.test(owner) || /\b(?:or|and)\b/i.test(owner)) owner = '';
  const dates = [...action.matchAll(dateToken)];
  const due = dates.length === 1 ? resolveDay(dates[0][1].toLowerCase(), today) : '';
  const work = action.replace(dateToken, '').trim().replace(/\s+/g, ' ');
  const dependencyMatch = work.match(/ (?:after|once|when|pending|depends on|blocked by|waiting for) (.+)$/i);
  const dependency = [prefix?.[1] || '', dependencyMatch?.[1] || ''].filter(Boolean)
    .map(value => value.replace(/^(a|an|the) /i, '')).join(' and ');
  const phrase = work.slice(0, dependencyMatch?.index).trimEnd().replace(/,$/, '').trimEnd();
  if (!phrase) return;
  const title = (phrase[0].toUpperCase() + phrase.slice(1)).slice(0, 120);
  const deliverable = phrase.replace(/^\S+(?: (?:the|an|a))? */i, '');
  const confidence = tentative || !owner ? 'Low' : due ? 'High' : 'Medium';
  const reasons = [];
  if (tentative) reasons.push(promise ? 'Tentative wording' : request || task ? 'Request or offer' : 'Possible task from local classifier');
  if (!owner) reasons.push('Confirm owner');
  if (!due) reasons.push(dates.length ? 'Clarify date' : 'No deadline');
  return {title, owner, due, deliverable, dependency, quote, line, confidence,
    reason: reasons.join(' · ') || 'Named owner and deadline'};
}

/**
 * One review candidate per source line. Pass the meeting's local calendar day
 * for reproducible relative dates. The evaluator disables scoring for ablation.
 * @param {string} text
 * @param {string} [today]
 * @param {boolean} [useModel]
 * @returns {Array<{title:string, owner:string, due:string, deliverable:string,
 * dependency:string, quote:string, line:number, confidence:string, reason:string}>}
 */
export function extract(text, today = localDay(), useModel = true) {
  if (typeof text !== 'string' || !validDay(today)) throw new TypeError('Expected text and a valid YYYY-MM-DD meeting date.');
  const result = [];
  for (const [index, quote] of text.split(/\r\n?|\n/).entries()) {
    const item = parseLine(quote, index + 1, today, useModel);
    if (item) result.push(item);
  }
  return result;
}

// Local English triage. These synthetic labels denote work worth reviewing,
// including proposals. They never imply that anyone has accepted the work.
const proposals = [
  'I will send revised terms',
  'I will share a memo',
  'I will review it',
  'I will draft a note',
  'I will check logs',
  'I will publish updates',
  'We will prepare invoices',
  'Ana will update the slides',
  'Sam will fix this',
  'I can check totals',
  'I can take this',
  'Maybe I can write a test',
  'I could handle setup',
  'We should review this',
  'I plan to ship code',
  'Someone needs to sign off',
  'We need to book tickets',
  'Must call back',
  'Let me send a quote',
  'Let me fix it',
  'Please send updates',
  'Please check spelling',
  'Could you post a link',
  'Can you review specs',
  'Draft release notes',
  'Share a summary',
  'Review this request',
  'Update the schedule',
  'Prepare a report',
  'Publish release notes',
  'Fix onboarding',
  'Check the invoice',
  'Send a reminder',
  'Write the docs',
  'Follow up on renewal',
  'Set up a call',
  'Sanitize the test database',
  'Reconcile the monthly expenses',
  'Photograph the damaged parts',
  'Organize a planning session',
  'Schedule an inspection',
  'Collect the ballots',
  'We will have units available',
];
const chatter = [
  'I will be there',
  'I will be away',
  'I will miss you',
  'I will see you',
  'It will be ready',
  'It will work',
  'That will be great',
  'It will rain',
  'I think it will help',
  'I can see it',
  'I can hear you',
  'I can imagine',
  'I could be wrong',
  'We should be fine',
  'Maybe later',
  'Someone left',
  'Do we need this',
  'We have tickets',
  'We must be close',
  'Let me know',
  'Let me think',
  'Yes please',
  'Thanks for the notes',
  'Can you hear me',
  'Can you see this',
  'Did you review it',
  'I sent updates',
  'Already fixed',
  'The schedule changed',
  'The report looks good',
  'Release is live',
  'Onboarding went well',
  'The invoice is paid',
  'Reminder sent',
  'How are you',
  'Great call',
  'I might have forgotten something',
  'Saw the message',
  'Love the colors',
  'Thanks for a great evening',
  'What a day',
  'The folder is empty',
  'Forget the whole thing',
];

/** @param {string} text */
function features(text) {
  const words = text.toLowerCase().match(/[a-z]+/g) || [];
  const result = new Set(['^ ' + words[0]]);
  // Share information across unfamiliar action verbs and topical vocabulary.
  if (/^(?:the|a|an)$/.test(words[1])) result.add('^ verb article');
  const head = text
    .toLowerCase()
    .match(/\b(?:will|shall|can|could|should|may|might|must|let me) (?:you )?([a-z]+)/);
  if (head) result.add('predicate ' + head[1]);
  return result;
}

// Positive-feature Naive Bayes with add-one smoothing and equal class priors.
// Learn once at module load. Only the synthetic training rows provide counts.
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
    weights.set(key, Math.log(pos / (proposals.length + 2) / (neg / (chatter.length + 2))));
  }
  return weights;
}
const model = train();
/** @param {string} words */
function likelyImperative(words) {
  if (/\b(?:am|is|are|was|were|has|had|needs|says|thanks)\b/i.test(words)) return false;
  // A cancellation, quoted example or multi-sentence note should not become
  // a new assignment merely because it begins with a verb and an article.
  if (/^(?:cancel|ignore|disregard|skip|drop|stop|revoke)\b|[.!?] |^["'“]/i.test(words)) return false;
  const first = words.split(' ', 1)[0].toLowerCase();
  const opening = model.get('^ ' + first) || 0;
  if (
    opening < 0 ||
    /^(?:i|we|it|he|she|they|you|a|an|the|that|this|what|when|how|if|maybe|someone)$/i.test(first)
  )
    return false;
  if (!opening && /(?:ed|ing)$/.test(first)) return false;
  const shape = features(words).has('^ verb article') ? model.get('^ verb article') || 0 : 0;
  return opening + shape >= 0.6;
}

const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const dateToken =
  /(?<!\bafter )\b(?:(?:by|on|due)\s+)?(today|tomorrow|tonight|(?:next |this )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|\d{4}-\d{2}-\d{2}|(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.? \d{1,2}(?:st|nd|rd|th)?(?:,? \d{4})?|next week|soon)\b(?: (?:morning|evening|afternoon))?/gi;
/** @param {string} value */
function validDay(value) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}
function localDay() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
/** @param {string} token @param {string} today */
function resolveDay(token, today) {
  if (/^\d/.test(token)) return validDay(token) ? token : '';
  const month = months.indexOf(token.slice(0, 3));
  if (month !== -1) {
    const [day, year] = token.match(/\d+/g) || [];
    if (!day) return '';
    const suffix = '-' + String(month + 1).padStart(2, '0') + '-' + day.padStart(2, '0');
    const inferred = Number(today.slice(0, 4)) + Number(suffix < today.slice(4));
    const date = (year || String(inferred)) + suffix;
    return validDay(date) ? date : '';
  }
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

const unknown =
  /^(?:i|we|you|they|he|she|it|someone|somebody|anyone|everyone|team|all|tbd|unknown|unassigned|action(?: item)?|todo|task)$/i;
const named =
  /^@?([\p{L}][\p{L}\p{M}'-]*(?: [\p{L}][\p{L}\p{M}'-]*){0,2}?) (will|must|needs? to|plans? to|can|could|should|might|may|shall|(?:has |have )?(?:agreed|promised|committed|volunteered) to|(?:has |have )?(?:taken|accepted) responsibility for|is responsible for|to) (.+)$/iu;
const address =
  /^@?([\p{L}][\p{L}\p{M}'-]*(?: [\p{L}][\p{L}\p{M}'-]*)?), (?=please |(?:can|could|would) you )/iu;
const revision =
  /^(?:([\p{L}'-]+)'s )?(?:(?:new|revised|updated) )?(?:deadline|due date) for (.+?) (?:is now|is|has moved to) (.+)$/iu;
const rejected =
  /\b(?:won't|can't|cannot|couldn't|wouldn't|don't|didn't|not|never|cancelled|canceled|already)\b/i;
/** @param {string} quote @param {number} line @param {string} today @param {boolean} useModel */
function parseLine(quote, line, today, useModel) {
  const source = quote
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^[*-] /, '')
    .replace(/[’‘]/g, "'");
  const header = source.match(/^(?:\[\d\d?:\d\d(?::\d\d)?\] )?@?([\p{L}\p{M} .'-]{1,60}): ?/u);
  const speaker = header?.[1].trim() || '';
  const utterance = source.slice(header?.[0].length || 0).replace(/'ll\b/gi, ' will');
  // Prefer a self-assignment over preceding context, retaining the whole source.
  const sentence = (
    utterance
      .split(/[.!?] (?=I (?:will|shall|can|plan to) )/i)
      .find((part) => /^I (?:will|shall|can|plan to) /i.test(part)) || utterance
  ).replace(/[.!?]+$/, '');
  if (!sentence || rejected.test(sentence)) return;
  const prefix = sentence.match(/^(?:after|once|when|if) ([^,]+), /i);
  const body = sentence
    .slice(prefix?.[0].length || 0)
    .replace(/^(?:actually|update|correction|instead)[,:] /i, '')
    .replace(/ instead$/i, '');

  const hedge = /^(?:maybe|perhaps|probably|possibly|i think)[:,]? /i;
  const recipient = body.match(address);
  const words = body.slice(recipient?.[0].length || 0).replace(hedge, '');
  const change = words.match(revision);
  const promise = /^(?:i|we) need (?:someone|somebody|anyone) to /i.test(words) ? null : words.match(named);
  const request = words.match(
    /^(?:(?:can|could|would) (?:you|someone|we) |please |let me |let's |(?:we |i )?need (?:(?:someone|somebody|anyone) to )?|put me down for |(?:todo|action item): )(.+)$/i
  );
  const assignment = words.match(/^(?:Can|Could|Would|can|could|would) @?(\p{Lu}[\p{L}'-]*) (.+)$/u);
  const task = /^(?:todo|action(?: item)?|task)$/i.test(speaker);
  let action,
    owner = '',
    tentative = false;
  if (change) {
    owner = change[1] || '';
    action = change[2] + ' by ' + change[3].replace(/,? (?:moved|changed|revised) from .+$/i, '');
    tentative = true;
  } else if (promise) {
    const [, subject, modal, object] = promise;
    if (/^(?:it|there|that|this|the|who|what|when|why|how)\b/i.test(subject)) return;
    if (modal === 'to' && !/^\p{Lu}[\p{L}'-]*$/u.test(subject)) return;
    if (
      /^be (?!able to )/i.test(object) ||
      (/^(?:might|may|could|should)$/i.test(modal) && /^have /i.test(object))
    )
      return;
    owner = /^i$/i.test(subject) ? speaker : subject;
    tentative =
      !/^(?:will|shall|must|needs? to)$/i.test(modal) ||
      hedge.test(body) ||
      /^(?:try|probably|maybe|possibly|hopefully)\b/i.test(object) ||
      quote.trim().endsWith('?');
    action = object.replace(/^be able to /i, '');
  } else if (request || assignment || task) {
    owner = recipient?.[1] || assignment?.[1] || '';
    if (/^(?:let me |put me down for )/i.test(words)) owner = speaker;
    action = request?.[1] || assignment?.[2] || words;
    tentative = true;
  } else if (useModel && likelyImperative(words) && !quote.trim().endsWith('?')) {
    action = words;
    tentative = true;
  } else return;

  // Avoid vetoing a known frame just because its domain nouns are unfamiliar.
  const verb = action.split(' ', 1)[0].toLowerCase();
  if (useModel && !task && !change && (model.get('predicate ' + verb) || 0) < 0) return;
  if (unknown.test(owner) || /\b(?:or|and)\b/i.test(owner)) owner = '';
  const dates = [...action.matchAll(dateToken)];
  const due = dates.length === 1 ? resolveDay(dates[0][1].toLowerCase(), today) : '';
  const work = action
    .replace(dateToken, '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/,? (?:when you (?:get|have) (?:a chance|time)|if (?:that|it)'?s helpful)$/i, '');
  const dependencyMatch = work.match(/ (?:after|once|when|pending|depends on|blocked by|waiting for) (.+)$/i);
  const dependency = [prefix?.[1] || '', dependencyMatch?.[1] || '']
    .filter(Boolean)
    .map((value) => value.replace(/^(a|an|the) /i, ''))
    .join(' and ');
  const phrase = work.slice(0, dependencyMatch?.index).trimEnd().replace(/,$/, '').trimEnd();
  if (!phrase) return;
  const title = (phrase[0].toUpperCase() + phrase.slice(1)).slice(0, 120);
  const deliverable = phrase.replace(/^\S+(?: (?:the|an|a))? */i, '');
  const confidence = tentative || !owner ? 'Low' : due ? 'High' : 'Medium';
  const reasons = [];
  if (tentative)
    reasons.push(
      change
        ? 'Proposed date change'
        : promise
          ? 'Tentative wording'
          : request || assignment || task
            ? 'Request or offer'
            : 'Possible task from local classifier'
    );
  if (!owner) reasons.push('Confirm owner');
  if (!due) reasons.push(dates.length ? 'Clarify date' : 'No deadline');
  return {
    title,
    owner,
    due,
    deliverable,
    dependency,
    quote,
    line,
    confidence,
    reason: reasons.join(' · ') || 'Named owner and deadline',
  };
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
  if (typeof text !== 'string' || !validDay(today))
    throw new TypeError('Expected text and a valid YYYY-MM-DD meeting date.');
  const result = [];
  for (const [index, quote] of text.split(/\r\n?|\n/).entries()) {
    const item = parseLine(quote, index + 1, today, useModel);
    if (item) result.push(item);
  }
  return result;
}

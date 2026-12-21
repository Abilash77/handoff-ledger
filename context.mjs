import { extract } from './extract.mjs';

/** @typedef {ReturnType<typeof extract>[number] & { conflict: boolean, superseded?: boolean }} Candidate */

const numberWords = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const shortDays = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const longDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** @param {string} words @param {string} today */
function expandDates(words, today) {
  return words
    .replace(
      /\b(?:by )?(?:eod|cob|end of (?:the )?day|close of business)(?: (?:on )?(?=(?:tomorrow|mon|tue|wed|thu|fri|sat|sun)))?/gi,
      (match) => (match.endsWith(' ') ? 'by ' : 'today')
    )
    .replace(/\b(?:tmrw|tmr|tmw|tomoz)\b/gi, 'tomorrow')
    .replace(/\b(mon|tue|wed|thu|fri|sat|sun)\b/gi, (day) => longDays[shortDays.indexOf(day.toLowerCase())])
    .replace(/\b(?:the )?day after tomorrow\b/gi, 'in two days')
    .replace(
      /\b(?:in|within) (\d{1,3}|a|one|two|three|four|five|six|seven|eight|nine|ten) (days?|weeks?)\b/gi,
      (_, count, unit) => {
        const n = /^\d+$/.test(count)
          ? Number(count)
          : count.toLowerCase() === 'a'
            ? 1
            : numberWords.indexOf(count.toLowerCase());
        const date = new Date(today);
        date.setUTCDate(date.getUTCDate() + n * (/week/i.test(unit) ? 7 : 1));
        return date.toISOString().slice(0, 10);
      }
    );
}

// Split explicit starts, and allow a shared subject only before likely actions.
const boundary =
  /\s*;\s*|(?<=[.!?])\s+(?!(?:\d))|(?:,?\s+(?:and|then|plus|but|&)\s+(?:then )?|,\s+)(?=(?:@?[\p{L}'-]+ (?:will|can|shall|must|needs to) |(?:send|share|review|post|draft|update|check|file|publish|call|book|write|fix|prepare|schedule|email|ship|upload|submit|finish|follow up)\b))/iu;

/** @param {string} words */
function normalizeFrame(words) {
  return words
    .replace(
      /^(?:(?:ok(?:ay)?|sure|yep|yeah|cool|hey|actually|correction|instead|no problem|sounds good|also|then)[,!:.]? )+/i,
      ''
    )
    .replace(/^(?:ill|i[' ]?m (?:gonna|going to)|gonna|i gotchu) /i, 'I will ')
    .replace(/^i (?:got|have got|['’]?ve got) /i, 'I can handle ')
    .replace(/^i've got /i, 'I can handle ')
    .replace(/^i[' ]?m on /i, 'I can handle ')
    .replace(/^(?:pls|plz) /i, 'please ')
    .replace(/^(?:i|we) (?:asked|need|want) @?([\p{L}'-]+) to /iu, '$1 can ')
    .replace(
      /^([\p{L}'-]+) (?:said|says|confirmed|mentioned) (?:that )?(?:they|he|she|i) (?:will|would|can) /iu,
      '$1 can '
    )
    .replace(
      /^([\p{L}'-]+) (?:was asked|is going|offered|is supposed|is expected|has agreed) to /iu,
      '$1 can '
    )
    .replace(/^([\p{L}'-]+) (?:owns|is handling|is taking care of|is on) /iu, '$1 can handle ')
    .replace(
      /^(.+?) (?:is )?(?:assigned to|will be handled by|is on) @?([\p{L}'-]+)(?= by |$)/iu,
      '$2 can handle $1'
    )
    .replace(/^(?:it (?:would|would really) help if )?([\p{L}'-]+) could /iu, '$1 could ')
    .replace(
      /^(.+?) (?:needs to be|should be|must be) (sent|reviewed|updated|finished|posted|checked|completed|shared|filed|prepared|published)\b/i,
      (_, object, verb) =>
        'Please ' +
        (/** @type {Record<string,string>} */ ({
          sent: 'send',
          updated: 'update',
          completed: 'complete',
          shared: 'share',
          filed: 'file',
          prepared: 'prepare',
        })[verb.toLowerCase()] || verb.slice(0, -2)) +
        ' ' +
        object
    );
}

/** @param {Candidate} row @param {number} line @param {string} issue */
function flag(row, line, issue) {
  if (!row.conflict || issue === 'Possible cancellation')
    row.reason = issue + ' (line ' + line + ') · ' + row.reason;
  row.conflict = true;
  row.confidence = 'Low';
}

/** @param {string} value */
function key(value) {
  return value
    .toLowerCase()
    .replace(/\b(?:the|an|a)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Preserve original line evidence, including superseded proposals.
 * @param {string} text @param {string} [today]
 * @returns {Candidate[]}
 */
export function improved(text, today) {
  if (today === undefined) {
    const now = new Date();
    today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  extract(typeof text === 'string' ? '' : text, today);
  /** @type {Candidate[]} */
  const rows = [];
  /** @type {Map<string, Candidate>} */
  const latest = new Map();
  for (const [index, quote] of text.split(/\r\n?|\n/).entries()) {
    const line = index + 1;
    const source = quote
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/^[*-] /, '')
      .replace(/[’‘]/g, "'");
    const header = source.match(/^(?:\[\d\d?:\d\d(?::\d\d)?\] )?@?([\p{L}\p{M} .'-]{1,60}): ?/u);
    const speaker = header?.[1] || '';
    const body = source.slice(header?.[0].length || 0).replace(/'ll\b/gi, ' will');
    let subject = '';
    for (const part of body.split(boundary)) {
      const raw = part.replace(/[.!?]+$/, '').trim();
      if (!raw) continue;
      const previous = rows.at(-1);
      if (
        /^(?:actually,? )?(?:cancel(?:led|ed)?|scratch|drop|skip|disregard|forget|ignore|no need|never mind|nevermind|call off|don't bother)\b|\b(?:cancelled|canceled|called off|no longer needed|won't|can't|cannot|will not)\b/i.test(
          raw
        )
      ) {
        const active = rows.filter(row => !row.superseded);
        const matches = active.filter(row => row.deliverable && key(raw).includes(key(row.deliverable)));
        const match = matches.length === 1 ? matches[0] :
          !matches.length && active.length === 1 && /\b(?:that|this|it|never ?mind)\b/i.test(raw) ? active[0] : undefined;
        if (match && !/\b(?:might|maybe|could|should|consider)\b/i.test(raw)) {
          match.superseded = true;
          latest.delete(key(match.title));
        }
        subject = '';
        continue;
      }
      let words = normalizeFrame(expandDates(raw, today));
      const explicit = words.match(/^(@?[\p{L}'-]+ (?:will|can|shall|must|needs to) )/iu);
      if (explicit) subject = explicit[1];
      else if (
        subject &&
        /^(?:send|share|review|post|draft|update|check|file|publish|call|book|write|fix|prepare|schedule|email|ship|upload|submit|finish|follow up)\b/i.test(
          words
        )
      )
        words = subject + words;
      else subject = '';
      let linked = false;
      if (previous && !previous.superseded && rows.filter(row => !row.superseded).length === 1) {
        const takeover = words.match(
          /^([\p{L}'-]+) (?:will|can|should) (?:take(?: over)?|handle|do|own|cover|pick up) (?:it|this one|that one|this|that)\b(?: over)?(?: instead)?(.*)$/iu
        );
        const revision = words.match(
          /^(?:move|push|shift|change|make) (?:it|this|that|the deadline|the due date) (?:to |back to )?(.+)$|^(?:new )?(?:deadline|due date) (?:is |is now |moved to )?(.+)$/i
        );
        if (takeover || revision) {
          linked = true;
          words =
            (takeover?.[1] || previous.owner || 'Someone') +
            ' can ' +
            previous.title +
            ' ' +
            (takeover?.[2] || revision?.[1] || revision?.[2] || '');
        }
      }
      const [item] = extract(
        (speaker ? speaker + ': ' : '') + words + (part.endsWith('?') ? '?' : ''),
        today,
        false
      );
      if (!item) continue;
      const row = { ...item, quote, line, conflict: false };
      if (linked && previous) {
        if (!row.due && row.reason.includes('No deadline')) row.due = previous.due;
        row.dependency = previous.dependency;
        row.reason = 'Inferred from line ' + previous.line + ' · Confirm details';
        row.confidence = 'Low';
      }
      const id = key(row.title);
      const prior = latest.get(id);
      if (prior && /^(?:actually|correction|instead|move|push|shift|change|make|(?:new )?(?:deadline|due date))\b|\binstead\b/i.test(raw)
        && (linked || prior.owner === row.owner)) {
        prior.superseded = true;
      } else if (
        prior &&
        ((prior.owner && row.owner && key(prior.owner) !== key(row.owner)) ||
          (prior.due && row.due && prior.due !== row.due))
      ) {
        flag(prior, line, 'Conflicting proposal');
        flag(row, prior.line, 'Conflicting proposal');
        if (key(prior.owner) !== key(row.owner)) row.owner = '';
        if (prior.due !== row.due) row.due = '';
        prior.superseded = true;
      } else if (prior && prior.owner === row.owner && prior.due === row.due && prior.dependency === row.dependency) {
        continue;
      }
      latest.set(id, row);
      rows.push(row);
    }
  }
  return rows.filter(row => !row.superseded);
}

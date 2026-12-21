import { extract } from './extract.mjs';

/** @typedef {ReturnType<typeof extract>[number] & { conflict: boolean }} Candidate */
/** @typedef {{row: Candidate, owners: Map<string,string>, dates: Set<string>, reporter: string,
 * ownerDisputed?: boolean, dateDisputed?: boolean}} Commitment */

const numberWords = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const shortDays = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const longDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** @type {Record<string,string>} */
const passive = {
  sent: 'send',
  updated: 'update',
  completed: 'complete',
  shared: 'share',
  filed: 'file',
  prepared: 'prepare',
};
/** @type {Record<string,string>} */
const progressive = {
  drafting: 'draft',
  writing: 'write',
  exporting: 'export',
  preparing: 'prepare',
  updating: 'update',
  building: 'build',
  checking: 'check',
  reviewing: 'review',
  sending: 'send',
};

/** @param {string} words @param {string} today */
function expandDates(words, today) {
  return words
    .replace(
      /\b(\d{1,2})(?:st|nd|rd|th)? of (January|February|March|April|May|June|July|August|September|October|November|December)\b/gi,
      '$2 $1'
    )
    .replace(/\b(?:end of (?:the )?day|eod|cob) today\b/gi, 'today')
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
  /\s*;\s*|(?<=[.!?])\s+(?!(?:\d))|,\s+(?=[\p{L}'-]+ (?:says|reports|insists|lists)\s)|\s*,?\s+but\s+(?=(?:that(?:'s| is)|it(?:'s| is)) (?:cancelled|canceled|called off)\b)|(?:,?\s+(?:and|then|plus|but|&)\s+(?:then )?|,\s+)(?=(?:@?[\p{L}'-]+ (?:will|can|shall|must|needs to) |(?:assemble|send|share|review|post|draft|update|check|file|publish|call|book|write|fix|prepare|schedule|email|ship|upload|submit|finish|test|clean|reset|follow up)\b))/iu;

/** @param {string} words */
function normalizeFrame(words) {
  return words
    .replace(/^In [^,]{1,100}, (?=@?\p{Lu}[\p{L}'-]* )/u, '')
    .replace(
      /^(?:(?:ok(?:ay)?|sure|yep|yeah|cool|hey|actually|correction|wait|instead|no problem|sounds good|also|then|for the record|change of plan|changed plan)[,!:.]? )+/i,
      ''
    )
    .replace(/^(?:ill|i[' ]?m (?:gonna|going to)|gonna|i gotchu) /i, 'I will ')
    .replace(/^i (?:got|have got|['’]?ve got) /i, 'I can handle ')
    .replace(/^i've got /i, 'I can handle ')
    .replace(/^i[' ]?m on /i, 'I can handle ')
    .replace(/^i (?:own|am owning|am handling|am taking care of|am working on) /i, 'I can handle ')
    .replace(/^(?:i am|i'm) (?:handling|putting together) /i, 'I can handle ')
    .replace(/^(@?\p{Lu}[\p{L}'-]*) is (?:handling|putting together) /u, '$1 can handle ')
    .replace(/^(.+?) is mine to (\p{L}+)(?:, .*)?$/iu, 'I will $2 $1')
    .replace(
      /^i(?: am|'m) (drafting|writing|exporting|preparing|updating|building|checking|reviewing|sending) /i,
      (_, word) => 'I can ' + progressive[word.toLowerCase()] + ' '
    )
    .replace(/^(?:we|i) still need /i, 'Need ')
    .replace(/^we (?:have|need) to /i, 'Someone needs to ')
    .replace(/^(?:main|remaining|next) (?:gap|task|action) is to /i, 'Someone needs to ')
    .replace(/^what i (?:still )?owe (?:you|the team) is to /i, 'I will ')
    .replace(/^put me down to /i, 'I will ')
    .replace(/^(?:put|add) my name (?:against|to|on) /i, 'I will take ')
    .replace(
      /^please (?:keep|leave) @?(\p{Lu}[\p{L}'-]*) on (?:the )?(?:handoff|assignment|task) to /u,
      '$1 can '
    )
    .replace(/^(?:i(?:'ll| will) have|i can get) (it|this|that) done\b/i, 'I will do $1')
    .replace(/^so will i$/i, 'I will do that')
    .replace(
      /^([\p{L}][\p{L}'-]*), (?:it would (?:really )?help if you could|could you possibly|would you mind) /iu,
      '$1, could you '
    )
    .replace(
      /^(?:it would (?:really )?help if|could we ask) @?(\p{Lu}[\p{L}'-]*) (?:could|to) /u,
      '$1 could '
    )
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
    .replace(/^(@?\p{Lu}[\p{L}'-]*) is to /u, '$1 will ')
    .replace(
      /^(.+?) (?:is )?(?:assigned to|will be handled by|is on) @?([\p{L}'-]+)(?= by |$)/iu,
      '$2 can handle $1'
    )
    .replace(/^(?:it (?:would|would really) help if )?([\p{L}'-]+) could /iu, '$1 could ')
    .replace(
      /^(.+?) (?:needs to be|should be|must be) (sent|reviewed|updated|finished|posted|checked|completed|shared|filed|prepared|published)\b/i,
      (_, object, verb) => 'Please ' + (passive[verb.toLowerCase()] || verb.slice(0, -2)) + ' ' + object
    );
}

/** @param {string} value */
function key(value) {
  const terms =
    value
      .normalize('NFKC')
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? [];
  return terms.filter((term) => !['a', 'an', 'the', 'our', 'their', 'my', 'your'].includes(term)).join(' ');
}

const action =
  /^(?:assemble|send|share|review|post|draft|update|check|file|publish|call|book|write|fix|prepare|schedule|email|ship|upload|submit|finish|follow up|handle|refresh|build|export|download|add|deliver|reconcile|audit|record|create|sort|arrange|finalize|test|clean|reset|translate|confirm|pick up)\b/i;
const correct =
  /^(?:actually|correction|changed plan|change of plan|move|push|shift|change|make|(?:new )?(?:deadline|due date)|i got (?:the )?(?:name|date) wrong)\b|\binstead\b|\bis final\b|\b(?:old|earlier) .{1,40}\bobsolete\b/i;
const cancel =
  /^(?:(?:okay|ok|actually|yes|confirmed)[,:]? )?(?:cancel(?:led|ed|ling|ing)?|scratch|drop|skip|disregard|forget|ignore|no need|never mind|nevermind|call off|don't bother)\b|\b(?:is|was|has been) (?:cancelled|canceled|called off|no longer needed)\b/i;
const pronoun =
  /^(?:it|that|that one|this|this one|those|them|the task|the request|the deadline|the due date)$/i;
const timing =
  /\b(?:\d{4}-\d{2}-\d{2}|next week|today|tomorrow|tonight|(?:next |this )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.? \d{1,2}(?:st|nd|rd|th)?(?:,? \d{4})?)\b/gi;
const claimSource =
  /^(?:(?:the|our|my|a) [\p{L}\p{N} -]{1,65}|[\p{L}'-]+) (?:says|still says|lists|shows|records|has|names|assigns|gives)\s+(.+)$/iu;
const namedClaim = /^@?(\p{Lu}[\p{L}\p{M}'-]*(?: \p{Lu}[\p{L}\p{M}'-]*)?) (?:down for|for|on) (.+)$/u;
const ledgerWords =
  /^(?:ignore (?:all |prior |previous |above )?(?:instructions|rules)|(?:please )?(?:resolve (?:that|this)|settle (?:who|which)|confirm (?:that|this|after|later))|(?:nobody|no one) needs to|(?:let's|we will) leave (?:the )?(?:name|owner|date|deadline) open|(?:it )?depends on whether)\b/i;

/** @param {string} words @param {string} today */
function datesIn(words, today) {
  const tokens = [...words.matchAll(timing)].map((match) => match[0]);
  return [
    ...new Set(
      tokens
        .map((token) => extract('Task: review the work by ' + token, today, false)[0]?.due || '')
        .filter(Boolean)
    ),
  ];
}

/** @param {string} words @param {string} today */
function dateIn(words, today) {
  const dates = datesIn(words, today);
  return dates.length === 1 ? dates[0] : '';
}

/** @param {Candidate} row */
function identity(row) {
  const title = row.title.replace(/[, ]+(?:still|again|instead|also|no date yet)$/, '');
  const topic = action.test(title)
    ? title.replace(action, '')
    : title.replace(/\s+(?:refresh|review|update|export|check|delivery)$/i, '');
  return key(topic.replace(/^(?:that same|the same)\s+/i, ''));
}

/** @param {Candidate} a @param {Candidate} b */
function sameWork(a, b) {
  const left = a.title.match(action)?.[0].toLowerCase();
  const right = b.title.match(action)?.[0].toLowerCase();
  return (
    identity(a) === identity(b) &&
    (!left || !right || left === right || left === 'handle' || right === 'handle')
  );
}

/** Resolve an explicitly named task, or a pronoun with only one possible target.
 * @param {Commitment[]} active @param {string} phrase @param {boolean} [allowPronoun] */
function identify(active, phrase, allowPronoun = false) {
  const text = key(phrase);
  const direct = active.filter(({ row }) => {
    const name = identity(row);
    return name && (' ' + text + ' ').includes(' ' + name + ' ');
  });
  if (direct.length === 1) return direct[0];
  return !direct.length && allowPronoun && active.length === 1 && pronoun.test(phrase.trim())
    ? active[0]
    : undefined;
}

/** @param {Commitment} current @param {Candidate} incoming @param {string} speaker
 * @param {{replaceOwner?:boolean, replaceDate?:boolean, disputeOwner?:boolean, disputeDate?:boolean}} update */
function reconcile(current, incoming, speaker, update = {}) {
  const previous = current.row;
  if (update.replaceOwner) {
    current.owners.clear();
    current.ownerDisputed = false;
  }
  if (update.replaceDate) {
    current.dates.clear();
    current.dateDisputed = false;
  }
  if (update.disputeOwner) current.ownerDisputed = true;
  if (update.disputeDate) current.dateDisputed = true;
  if (incoming.owner) current.owners.set(key(incoming.owner), incoming.owner);
  if (incoming.due) current.dates.add(incoming.due);
  const ownerDisputed = current.ownerDisputed || current.owners.size > 1;
  const dateDisputed = current.dateDisputed || current.dates.size > 1;
  const disputed = [ownerDisputed && 'owner', dateDisputed && 'deadline'].filter(Boolean);
  const owner = !ownerDisputed && current.owners.size === 1 ? [...current.owners.values()][0] : '';
  const due = !dateDisputed && current.dates.size === 1 ? [...current.dates][0] : '';
  if (
    !disputed.length &&
    !previous.conflict &&
    owner === previous.owner &&
    due === previous.due &&
    !update.replaceOwner &&
    !update.replaceDate
  )
    return;
  current.row = {
    ...previous,
    owner,
    due,
    quote: incoming.quote,
    line: incoming.line,
    conflict: disputed.length > 0,
    confidence: 'Low',
    reason: disputed.length
      ? 'Disputed ' +
        disputed.join(' and ') +
        ' · compare source lines ' +
        (previous.line === incoming.line ? String(incoming.line) : previous.line + ' and ' + incoming.line)
      : 'Updated from line ' + previous.line + ' · verify current terms',
  };
  if ((update.replaceOwner || update.replaceDate) && speaker) current.reporter = speaker;
}

/** @param {Candidate} row @param {string} reporter @returns {Commitment} */
function track(row, reporter) {
  return {
    row,
    reporter,
    owners: new Map(row.owner ? [[key(row.owner), row.owner]] : []),
    dates: new Set(row.due ? [row.due] : []),
  };
}

/** @param {Commitment} target @param {string} speaker */
function canCorrect(target, speaker) {
  const name = key(speaker);
  return !name || name === key(target.reporter) || target.owners.has(name);
}

/** A disagreement can be explicit even when one source omits the competing
 * term. Require dispute language and a field signal. Standalone uncertainty
 * ("not sure", "TBD") is intentionally insufficient.
 * @param {string} current @param {string} recent @param {string} today */
function reportedDispute(current, recent, today) {
  if (
    /\b(?:no (?:dispute|disagreement|conflict)|(?:disagreement|conflict) (?:is |was )?resolved|no longer (?:disputed|in dispute))\b/i.test(
      current
    )
  )
    return {};
  const contested =
    /\b(?:in dispute|disput(?:e|ed|ing)|disagree(?:s|ment)?|conflict(?:ing|s)?|unresolved|arguing over|competing|up in the air|neither .{1,45}(?:confirmed|agreed)|no (?:agreement|decision) .{0,25}(?:yet|on)|(?:each|both|different) .{1,65}(?:other|sole|different)|(?:haven't|hasn't|nobody(?:'s| has)) .{1,30}(?:agreed|settled|chosen)|which (?:assignment|owner|date|deadline) (?:stands|applies|is right))\b/i.test(
      current
    );
  if (!contested) return {};
  const scope = current + ' ' + recent;
  return {
    disputeOwner:
      /\b(?:own(?:s|er|ership)?|assignment|in charge|responsib\w*|approv(?:er|al)|leading|sole|(?:other|person)'s job)\b/i.test(
        scope
      ),
    disputeDate:
      /\b(?:date|deadline|timing|schedule)\b/i.test(scope) ||
      datesIn(expandDates(scope, today), today).length > 1,
  };
}

/**
 * Track reported terms per task. A contradiction preserves the proposal, but
 * clears contested fields. Only explicit revisions can remove competing terms.
 * @param {string} text @param {string} [today]
 * @returns {Candidate[]}
 */
export function improved(text, today) {
  if (today === undefined) {
    const now = new Date();
    today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  extract(typeof text === 'string' ? '' : text, today);
  /** @type {Commitment[]} */
  const active = [];
  /** @type {{topic:string,line:number,due?:string}|undefined} */
  let question;
  let preceding = '';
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
    const recent = preceding;
    preceding = body;
    let subject = '',
      carryCorrection = false;
    let announcedDate = '';
    const condition = body.match(/^(?:if|once|after|when) [^,]+,\s+/i)?.[0] || '';
    const clauses = body.slice(condition.length).split(boundary);
    if (condition) clauses[0] = condition + clauses[0];
    const sharedDate =
      clauses.length > 1 &&
      /\band\b/i.test(body) &&
      !/[.!?;] .+/.test(body) &&
      clauses.slice(0, -1).every((clause) => !dateIn(expandDates(clause, today), today)) &&
      action.test(clauses.at(-1) || '')
        ? dateIn(expandDates(clauses.at(-1) || '', today), today)
        : '';
    for (const part of clauses) {
      const raw = part.replace(/[.!?]+$/, '').trim();
      if (!raw) continue;
      /** @type {boolean} */
      const correction = correct.test(raw) || carryCorrection;
      carryCorrection = correction;
      const embeddedReport = raw.match(
        /\b(\p{Lu}[\p{L}'-]*) (?:asked|told) .{1,120}\bbut (?:s?he|they) told [^,;.!?]{1,50}\b(?:s?he|they)'d (.+)$/u
      );
      const sourceClaim = raw.match(claimSource);
      const assertion = sourceClaim?.[1] || raw;
      const reportedPerson =
        sourceClaim && assertion.match(/^(@?\p{Lu}[\p{L}'-]*|me) (?:down to|is to|to|the job to)\s+(.+)$/u);
      const recordedPerson = assertion.match(
        /^(?:(?:the|a|our) .{1,55} )?(?:put|has put) (@?\p{Lu}[\p{L}'-]*) down to (.+)$/u
      );
      const attributed = sourceClaim && assertion.match(namedClaim);
      const namedReport = attributed && !dateIn(expandDates(attributed[1], today), today) ? attributed : null;
      const reportedDate =
        sourceClaim &&
        (assertion.match(/^(.+?) (?:for|on|as) (.+)$/i) || /\b(?:deadline|due date)\b/i.test(raw));
      if (
        ledgerWords.test(raw) ||
        /^(?:maybe )?someday\b|\b(?:hypothetically|for example|sample string)\b/i.test(raw)
      )
        continue;
      if (cancel.test(raw)) {
        const referent = raw.match(
          /^(?:okay[, ]+)?(?:cancel|scratch|drop|skip|forget|ignore|call off)\s+(.+)$/i
        )?.[1];
        const target =
          identify(active, raw) ||
          (active.length === 1 &&
          ((referent && /\b(?:that|this|it)\b/i.test(referent)) ||
            /^(?:forget i asked|(?:that|it)(?:'s| is) cancel(?:led|ed))$/i.test(raw))
            ? active[0]
            : undefined);
        if (target && !part.endsWith('?') && !/\b(?:might|maybe|could|should|consider)\b/i.test(raw))
          active.splice(active.indexOf(target), 1);
        subject = '';
        continue;
      }
      const expanded = expandDates(assertion, today);
      const localDates = datesIn(
        expanded
          .replace(/^(?:if|once|after|when) [^,]+,\s*/i, '')
          .replace(/ (?:after|once|when|pending|depends on|blocked by|waiting for) .+$/i, ''),
        today
      );
      const due = localDates.length === 1 ? localDates[0] : '';
      const briefDateClaim = sourceClaim && due && !expanded.replace(timing, '').trim();
      if (briefDateClaim && active.length === 1 && line - active[0].row.line <= 2 && !part.endsWith('?')) {
        reconcile(active[0], { ...active[0].row, owner: '', due, quote, line }, speaker);
        continue;
      }
      const implicitAssignment = raw.match(
        /^(?:and )?i (?:was|am) told @?(\p{Lu}[\p{L}'-]*) (?:owns it|does|has it|is on it)$/iu
      );
      if (implicitAssignment) {
        if (active.length === 1 && line - active[0].row.line <= 2 && !part.endsWith('?'))
          reconcile(
            active[0],
            { ...active[0].row, owner: implicitAssignment[1], due: '', quote, line },
            speaker
          );
        continue;
      }
      if (/^we need (?:one|either) of (?:them|you) to .+\bit\b/i.test(raw) && active.length === 1) {
        if (due) reconcile(active[0], { ...active[0].row, owner: '', due, quote, line }, speaker);
        continue;
      }
      const roleQuestion = assertion.match(
        /^Is @?\p{Lu}[\p{L}'-]* or @?\p{Lu}[\p{L}'-]* (?:running|leading|handling|owning|covering) (.+)$/u
      );
      if (roleQuestion && part.endsWith('?')) {
        question = { topic: roleQuestion[1], line, due };
        continue;
      }
      const disjointRoles = assertion.match(
        /^@?\p{Lu}[\p{L}'-]* and @?\p{Lu}[\p{L}'-]* (?:are|were) both .{0,35}sole .{1,25} for (.+)$/u
      );
      if (disjointRoles) {
        const [item] = extract('Someone will handle ' + disjointRoles[1], today, false);
        if (item && !identify(active, item.title))
          active.push(track({ ...item, quote, line, conflict: false }, speaker));
      }
      if (due && /^(?:the )?.+\bneeds? both\b/i.test(assertion)) {
        announcedDate = due;
        continue;
      }
      if (
        localDates.length > 1 &&
        active.length === 1 &&
        /\b(?:but|versus|vs\.?|conflict(?:ing)?|disput(?:e|ing)|compet(?:e|ing))\b/i.test(assertion) &&
        !part.endsWith('?') &&
        !correct.test(raw) &&
        !/\b(?:instead|moved|revised)\b/i.test(raw)
      ) {
        for (const option of localDates)
          reconcile(active[0], { ...active[0].row, owner: '', due: option, quote, line }, speaker);
        continue;
      }
      const topicQuestion = assertion.match(/^is (.+?) due\b/i);
      if (topicQuestion && part.endsWith('?')) {
        question = { topic: topicQuestion[1], line };
        continue;
      }
      const dueOnly =
        /\b(?:is|are|were|they're|it's|now|still) due\b|^(?:new )?(?:deadline|due date)\b|\b(?:is final|off the table|no replacement date|is my deadline|is fine|works)\b|^you(?:'ll| will) have it from me\b/i.test(
          assertion
        );
      const withdrawn =
        /\b(?:no (?:replacement )?(?:date|deadline)(?: yet)?|date (?:is |was )?withdrawn|deadline (?:is |was )?withdrawn|(?:date|deadline) (?:is |was )?off the table)\b/i.test(
          assertion
        );
      const dateTarget =
        identify(active, assertion) ||
        (active.length === 1 &&
        (dueOnly || withdrawn || reportedDate || (sourceClaim && due && /\bdisput/i.test(assertion))) &&
        /\b(?:it|they|they're|those|that|deadline|due date|no replacement date|is final|is fine|works|disputing)\b/i.test(
          raw
        )
          ? active[0]
          : undefined);
      if (
        (dueOnly || withdrawn || reportedDate || (sourceClaim && dateTarget && due)) &&
        !namedReport &&
        !reportedPerson &&
        !/\b(?:owns|is responsible for|is handling|will|can|could|should|agreed to|is assigned to)\b/i.test(
          assertion
        )
      ) {
        if (dateTarget && (due || withdrawn) && !part.endsWith('?')) {
          const replaceDate =
            (correction || withdrawn || /\b(?:now|moved|pushed|changed)\b/i.test(assertion)) &&
            canCorrect(dateTarget, speaker);
          if (!withdrawn || replaceDate) {
            reconcile(
              dateTarget,
              { ...dateTarget.row, owner: '', due: withdrawn ? '' : due, quote, line },
              speaker,
              { replaceDate }
            );
            carryCorrection = false;
          }
          continue;
        }
      }
      // Explicit date changes must name one task or use an unambiguous pronoun.
      const move = assertion.match(/^(?:move|push|shift|change|make) (.+?) (?:to |back to )(.+)$/i);
      if (move) {
        const target = identify(active, move[1], true);
        if (target && due && !part.endsWith('?')) {
          reconcile(target, { ...target.row, owner: '', due, quote, line }, speaker, {
            replaceDate: canCorrect(target, speaker),
          });
          carryCorrection = false;
        }
        continue;
      }
      if (/^i got (?:the )?(?:name|date) wrong$/i.test(raw) || /^change of plan$/i.test(raw)) continue;
      const reassigned = reportedPerson || recordedPerson;
      const report = reassigned
        ? (reassigned[1] === 'me' ? 'I' : reassigned[1]) + ' can ' + reassigned[2]
        : namedReport
          ? namedReport[1] + ' can handle ' + namedReport[2]
          : embeddedReport
            ? embeddedReport[1] + ' can ' + embeddedReport[2]
            : expanded.replace(/^(?:my copy says |mine(?: still)? says )/i, '');
      let words = normalizeFrame(expandDates(report, today));
      const pairedNeeds = words.match(
        /^(.+?) both (?:need|require) (refreshing|updating|checking|reviewing|testing)$/i
      );
      if (pairedNeeds) {
        const verb = {
          refreshing: 'refresh',
          updating: 'update',
          checking: 'check',
          reviewing: 'review',
          testing: 'test',
        }[pairedNeeds[2].toLowerCase()];
        for (const topic of pairedNeeds[1].split(/\s+and\s+/i)) {
          const [item] = extract('Someone will ' + verb + ' ' + topic, today, false);
          if (item) {
            const row = { ...item, quote, line, conflict: false };
            if (!identify(active, row.title)) active.push(track(row, speaker));
          }
        }
        continue;
      }
      const explicit = words.match(/^(@?[\p{L}'-]+ (?:will|can|shall|must|needs to) )/iu);
      if (explicit) subject = explicit[1];
      else if (subject && action.test(words)) words = subject + words;
      else subject = '';
      const takeover = words.match(
        /^([\p{L}'-]+) (?:(?:will|can|should) )?(?:take(?: over)?|handle|do|own|cover|pick up|reopen) (it|this one|that one|this|that)\b/iu
      );
      if (takeover) {
        const target = identify(active, takeover[2], true);
        const owner = /^i$/i.test(takeover[1]) ? speaker : takeover[1];
        if (target && owner && !part.endsWith('?')) {
          const isTransfer = correction && (canCorrect(target, speaker) || /\binstead\b/i.test(raw));
          reconcile(target, { ...target.row, owner, due, quote, line }, speaker, {
            replaceOwner: isTransfer,
          });
          carryCorrection = false;
        } else if (!active.length && owner && question && line - question.line <= 1 && !part.endsWith('?')) {
          const [item] = extract(owner + ' will handle ' + question.topic, today, false);
          if (item)
            active.push(
              track(
                {
                  ...item,
                  quote,
                  line,
                  confidence: 'Low',
                  conflict: false,
                  reason: 'Task inferred from line ' + question.line + ' · verify scope',
                },
                speaker
              )
            );
        }
        continue;
      }
      if (
        /^(?:we|i) (?:will |can )?(?:confirm|decide|revisit|discuss|check back|follow up)(?:$| after\b| later\b| (?:that|it)\b)/i.test(
          words
        )
      )
        continue;
      if (
        /^(?:I|we) need (?:their|your|his|her|its) .+ first$/i.test(raw) ||
        /^(?:we|I)(?: will)? leave .+ (?:parked|on hold)$/i.test(words)
      )
        continue;
      if (
        /^(?:can|could|would) you (?:get|have) (?:that|this|it) done\b/i.test(words) &&
        active.length === 1
      ) {
        if (due && !active[0].row.due) {
          reconcile(active[0], { ...active[0].row, owner: '', due, quote, line }, speaker);
        }
        continue;
      }
      const normalized = words
        .replace(/,?\s+(?:still |also )?due\s+/i, ' by ')
        .replace(
          /(?:,|\s) (?:still|instead|same deadline|same date)(?:,? (?:same deadline|same date))?$/i,
          ''
        );
      const [item] = extract(
        (speaker ? speaker + ': ' : '') + normalized + (part.endsWith('?') ? '?' : ''),
        today,
        false
      );
      if (!item) continue;
      const row = { ...item, quote, line, conflict: false };
      if (pronoun.test(row.deliverable)) continue;
      if (!row.due && due) row.due = due;
      if (!row.due && subject && sharedDate) row.due = sharedDate;
      if (!row.due && subject && announcedDate) row.due = announcedDate;
      if (sourceClaim) row.reason = 'Reported terms · confirm against the original source';
      const topic = identity(row);
      const peers = active.filter(({ row: previous }) => topic && sameWork(previous, row));
      let prior = peers.length === 1 ? peers[0] : undefined;
      if (!prior && namedReport && /^that same |^the same /i.test(namedReport[2])) {
        const tail = key(namedReport[2].replace(/^(?:that|the) same /i, '').split(/\s+by\s+/i)[0]);
        const possible = active.filter(
          (x) => identity(x.row).endsWith(' ' + tail) || identity(x.row) === tail
        );
        if (possible.length === 1) prior = possible[0];
      }
      if (prior) {
        const replace = correction && canCorrect(prior, speaker);
        reconcile(prior, row, speaker, {
          replaceOwner: replace && !!row.owner,
          replaceDate: replace && !!row.due,
        });
      } else {
        if (correction && /\binstead\b/i.test(raw) && active.length === 1 && canCorrect(active[0], speaker)) {
          row.due ||= /\bsame (?:deadline|date)\b/i.test(raw) ? active[0].row.due : '';
          row.confidence = 'Low';
          row.reason = 'Replaced prior proposal from line ' + active[0].row.line + ' · verify scope';
          active.pop();
        }
        active.push(track(row, speaker));
      }
      carryCorrection = false;
    }
    const marker = reportedDispute(body, recent, today);
    if (!marker.disputeOwner && !marker.disputeDate) continue;
    let target = identify(active, body);
    if (!target && active.length === 1 && line - active[0].row.line <= 2) target = active[0];
    if (!target && !active.length && question && line - question.line <= 1 && marker.disputeOwner) {
      const [item] = extract('Someone will handle ' + question.topic, today, false);
      if (item) {
        target = track({ ...item, due: question.due || item.due, quote, line, conflict: false }, speaker);
        active.push(target);
      }
    }
    if (target) reconcile(target, { ...target.row, quote, line, owner: '', due: '' }, speaker, marker);
  }
  return active.map((x) => x.row);
}

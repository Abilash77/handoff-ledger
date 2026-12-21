export const today = '2026-12-21';

export const rows = [
  {
    id: 'judge-01', category: 'commitment',
    text: 'Mina: I’ll send the updated pricing grid by Wednesday.',
    expected: [{ topic: 'updated pricing grid', owner: 'Mina', due: '2026-12-23', conflict: false }],
  },
  {
    id: 'judge-02', category: 'accepted request',
    text: 'Zoe: Nikhil, can you check the payout totals by Tuesday?\nNikhil: Yep, I’ve got it.',
    expected: [{ topic: 'check payout totals', owner: 'Nikhil', due: '2026-12-22', conflict: false }],
  },
  {
    id: 'judge-03', category: 'unassigned request',
    text: 'Tess: Could someone pull the weekly signup counts by Thursday?',
    expected: [{ topic: 'weekly signup counts', owner: '', due: '2026-12-24', conflict: false }],
  },
  {
    id: 'judge-04', category: 'cancellation',
    text: 'Ari: I’m exporting the trial cohort on Wednesday.\nAri: Scratch the trial cohort export. Finance already has a copy.',
    expected: [],
  },
  {
    id: 'judge-05', category: 'partial cancellation',
    text: 'Jules: I’ll assemble the onboarding packet and draft a welcome video script by Thursday.\nJules: Drop the welcome video script. The packet is still on for Thursday.',
    expected: [{ topic: 'onboarding packet', owner: 'Jules', due: '2026-12-24', conflict: false }],
  },
  {
    id: 'judge-06', category: 'completed status',
    text: 'Lena: The holiday staffing schedule went out this morning. Everyone has it now.',
    expected: [],
  },
  {
    id: 'judge-07', category: 'informational status',
    text: 'Nora: Status for the morning standup. The vendor portal is back up and traffic looks normal.',
    expected: [],
  },
  {
    id: 'judge-08', category: 'indirect request',
    text: 'Dev: Omar, it would help if you could add the freight charges to the margin report by Wednesday.',
    expected: [{ topic: 'add freight charges to margin report', owner: 'Omar', due: '2026-12-23', conflict: false }],
  },
  {
    id: 'judge-09', category: 'indirect need',
    text: 'Inez: We still need a two-paragraph incident summary by Tuesday.',
    expected: [{ topic: 'incident summary', owner: '', due: '2026-12-22', conflict: false }],
  },
  {
    id: 'judge-10', category: 'tentative commitment',
    text: 'Seth: I can probably put together a first draft of the reseller FAQ by January 5.',
    expected: [{ topic: 'reseller FAQ', owner: 'Seth', due: '2027-01-05', conflict: false }],
  },
  {
    id: 'judge-11', category: 'speculation',
    text: 'Milo: Maybe someday we’ll sell through distributors. Do you think they’d like our packaging?',
    expected: [],
  },
  {
    id: 'judge-12', category: 'deadline correction',
    text: 'Pia: I’ll update the warehouse map by Tuesday.\nPia: Correction, the warehouse map is due Wednesday.',
    expected: [{ topic: 'update warehouse map', owner: 'Pia', due: '2026-12-23', conflict: false }],
  },
  {
    id: 'judge-13', category: 'ownership correction',
    text: 'Mo: Jana will publish the returns guide by Thursday.\nMo: I got the name wrong. Luis owns the returns guide, still due Thursday.',
    expected: [{ topic: 'publish returns guide', owner: 'Luis', due: '2026-12-24', conflict: false }],
  },
  {
    id: 'judge-14', category: 'deliverable correction',
    text: 'Kim: I’ll write the store launch email by Thursday.\nKim: Change of plan. I’ll write the store launch SMS instead, same deadline.',
    expected: [{ topic: 'store launch SMS', owner: 'Kim', due: '2026-12-24', conflict: false }],
  },
  {
    id: 'judge-15', category: 'ambiguous anaphora',
    text: 'Bea: The badge inventory and the visitor list both need refreshing.\nRui: I can take that by Thursday.\nBea: Which one?\nRui: I’ll confirm after lunch.',
    expected: [
      { topic: 'refresh badge inventory', owner: '', due: '', conflict: false },
      { topic: 'refresh visitor list', owner: '', due: '', conflict: false },
    ],
  },
  {
    id: 'judge-16', category: 'resolved anaphora',
    text: 'Lex: Someone needs to check the sample invoices by Wednesday.\nUma: I’ll do that.',
    expected: [{ topic: 'check sample invoices', owner: 'Uma', due: '2026-12-23', conflict: false }],
  },
  {
    id: 'judge-17', category: 'owner conflict',
    text: 'Caro: Dante owns the account migration checklist due January 8.\nHugo: The project board says Reese owns the account migration checklist, also January 8.\nCaro: I can’t tell which assignment is right.',
    expected: [{ topic: 'account migration checklist', owner: '', due: '2027-01-08', conflict: true }],
  },
  {
    id: 'judge-18', category: 'deadline conflict',
    text: 'Ed: I own the security training slides. The training calendar says they’re due Tuesday.\nNia: The launch calendar lists Thursday for those slides. Both calendars say final.',
    expected: [{ topic: 'security training slides', owner: 'Ed', due: '', conflict: true }],
  },
  {
    id: 'judge-19', category: 'owner and deadline conflict',
    text: 'Cal: The signed run sheet lists Marta for the signage proof by Tuesday.\nSol: The signed production sheet lists Rene for that same proof by Wednesday.\nCal: We haven’t resolved either discrepancy.',
    expected: [{ topic: 'signage proof', owner: '', due: '', conflict: true }],
  },
  {
    id: 'judge-20', category: 'resolved conflict',
    text: 'Vik: Is the customer interview guide due Tuesday or Wednesday?\nJo: I own it. Wednesday is final. The Tuesday entry is obsolete.',
    expected: [{ topic: 'customer interview guide', owner: 'Jo', due: '2026-12-23', conflict: false }],
  },
  {
    id: 'judge-21', category: 'relative deadline',
    text: 'Ana: I’ll upload the partner logos tomorrow morning.',
    expected: [{ topic: 'upload partner logos', owner: 'Ana', due: '2026-12-22', conflict: false }],
  },
  {
    id: 'judge-22', category: 'separate active work',
    text: 'Micah: I’ll reconcile the December receipts by January 4.\nAya: I’ll send the January budget template by January 6.',
    expected: [
      { topic: 'reconcile December receipts', owner: 'Micah', due: '2027-01-04', conflict: false },
      { topic: 'January budget template', owner: 'Aya', due: '2027-01-06', conflict: false },
    ],
  },
  {
    id: 'judge-23', category: 'completed prerequisite',
    text: 'Pat: The field survey is complete. I’ll turn the responses into a findings memo by Thursday.',
    expected: [{ topic: 'findings memo', owner: 'Pat', due: '2026-12-24', conflict: false }],
  },
  {
    id: 'judge-24', category: 'declined request',
    text: 'Shay: Morgan, can you make a list of booth volunteers by Wednesday?\nMorgan: I can’t.\nShay: Okay, cancel that request. We’re skipping the booth.',
    expected: [],
  },
  {
    id: 'judge-25', category: 'deadline withdrawn',
    text: 'Gia: I’ll audit our seat licenses by Wednesday.\nGia: Keep the audit with me. Wednesday is off the table and there’s no replacement date yet.',
    expected: [{ topic: 'audit seat licenses', owner: 'Gia', due: '', conflict: false }],
  },
  {
    id: 'judge-26', category: 'deduplication',
    text: 'Ben: I’ll refresh the call routing chart by Thursday.\nBen: For the record, put me down for the call routing chart refresh on Thursday.',
    expected: [{ topic: 'refresh call routing chart', owner: 'Ben', due: '2026-12-24', conflict: false }],
  },
  {
    id: 'judge-27', category: 'conditional plan',
    text: 'Raj: If the printer opens tomorrow, I’ll pick up the sample labels by noon tomorrow. I’m penciling it in now.',
    expected: [{ topic: 'pick up sample labels', owner: 'Raj', due: '2026-12-22', conflict: false }],
  },
  {
    id: 'judge-28', category: 'reopened deliverable',
    text: 'Eve: I closed the SKU mapping sheet yesterday.\nAbel: The outlet codes changed after that. Can you update the SKU mapping sheet again by January 7?\nEve: Yes, I’ll reopen it.',
    expected: [{ topic: 'update SKU mapping sheet', owner: 'Eve', due: '2027-01-07', conflict: false }],
  },
];

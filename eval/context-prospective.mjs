export const today = '2026-12-21';

export const rows = [
  {
    id: 'prospective-01', category: 'commitment',
    text: 'Mina: I’ll send the revised seating chart tomorrow.\nHugo: Great, that timing works.',
    expected: [{ topic: 'revised seating chart', owner: 'Mina', due: '2026-12-22', conflict: false }],
  },
  {
    id: 'prospective-02', category: 'request',
    text: 'Nora: Felix, could you price out the replacement projector by Dec 29?\nFelix: Yep, I can do that.',
    expected: [{ topic: 'replacement projector', owner: 'Felix', due: '2026-12-29', conflict: false }],
  },
  {
    id: 'prospective-03', category: 'commitment',
    text: 'Grant: Does anyone have time for the lost-key log?\nInez: I can take the lost-key log.',
    expected: [{ topic: 'lost-key log', owner: 'Inez', due: '', conflict: false }],
  },
  {
    id: 'prospective-04', category: 'closed',
    text: 'Tess: Did you update the catering headcount?\nOwen: Done. I sent the new count to the caterer this morning.\nTess: Got their confirmation, thanks.',
    expected: [],
  },
  {
    id: 'prospective-05', category: 'conflict',
    text: 'Ravi: The room inspection checklist is due Dec 22.\nMae: That’s not what I have. My note says the room inspection checklist is due Dec 24.\nRavi: Since the dates disagree, let’s leave the deadline open until we hear back.',
    expected: [{ topic: 'room inspection checklist', owner: '', due: '', conflict: true }],
  },
  {
    id: 'prospective-06', category: 'request',
    text: 'Kim: Ali, please post the elevator outage notice before the end of today.\nAli: On it.',
    expected: [{ topic: 'elevator outage notice', owner: 'Ali', due: '2026-12-21', conflict: false }],
  },
  {
    id: 'prospective-07', category: 'no-action',
    text: 'Len: When did the winter timetable go into effect?\nJo: On December 14. It’s posted at the front desk.\nLen: Right, I was looking at an old copy.',
    expected: [],
  },
  {
    id: 'prospective-08', category: 'revision',
    text: 'Leah: I’ll send the bike locker map by Dec 28.\nLeah: Correction, let’s make that Dec 30. I’m still sending it.\nDon: Dec 30 works.',
    expected: [{ topic: 'bike locker map', owner: 'Leah', due: '2026-12-30', conflict: false }],
  },
  {
    id: 'prospective-09', category: 'conflict',
    text: 'Bea: The shift notes list Marta as the owner of the donation receipt template.\nIan: The assignments sheet puts Dev in charge of the donation receipt template. Both sources say Dec 23.\nBea: Let’s ask the lead which owner is right.',
    expected: [{ topic: 'donation receipt template', owner: '', due: '2026-12-23', conflict: true }],
  },
  {
    id: 'prospective-10', category: 'multiple',
    text: 'Ayla: I’ll order the folding tables tomorrow.\nTheo: And I’ll update the volunteer sign-up sheet by Dec 28.',
    expected: [
      { topic: 'folding tables', owner: 'Ayla', due: '2026-12-22', conflict: false },
      { topic: 'volunteer sign-up sheet', owner: 'Theo', due: '2026-12-28', conflict: false },
    ],
  },
  {
    id: 'prospective-11', category: 'cancelled',
    text: 'Erin: I’ll update the after-hours greeting tomorrow.\nSal: The office is staying open normal hours, so drop that update.\nErin: Okay, dropping it.',
    expected: [],
  },
  {
    id: 'prospective-12', category: 'reported',
    text: 'Gus: Quick recap from the floor lead. Uma owns the badge inventory and it’s due Jan 4, 2027.\nJune: I’ve got the same owner and date in my notes.',
    expected: [{ topic: 'badge inventory', owner: 'Uma', due: '2027-01-04', conflict: false }],
  },
  {
    id: 'prospective-13', category: 'commitment',
    text: 'Jamie: Running to another call. Can someone deal with the box count?\nMax: Leave the box count with me. I’ll have it Wednesday.',
    expected: [{ topic: 'box count', owner: 'Max', due: '2026-12-23', conflict: false }],
  },
  {
    id: 'prospective-14', category: 'conflict',
    text: 'Wes: I own the spare-parts spreadsheet. I was told it’s needed by Dec 28.\nPia: The warehouse lead told me you own it but it’s due Dec 30.\nWes: Both dates are still on the table.',
    expected: [{ topic: 'spare-parts spreadsheet', owner: 'Wes', due: '', conflict: true }],
  },
  {
    id: 'prospective-15', category: 'request',
    text: 'Luz: Ben, can you proofread the donor thank-you card?\nBen: Sure, leave it with me.',
    expected: [{ topic: 'donor thank-you card', owner: 'Ben', due: '', conflict: false }],
  },
  {
    id: 'prospective-16', category: 'closed',
    text: 'Drew: I said I’d replace the lobby directory this week. It’s done now.\nMaya: I checked it on my way in. Looks right.',
    expected: [],
  },
  {
    id: 'prospective-17', category: 'revision',
    text: 'Nia: I was going to prepare the equipment return slips by Dec 30. Finn, could you take over?\nFinn: Yes, I’ll prepare the equipment return slips by Dec 30.\nNia: Thanks, all yours.',
    expected: [{ topic: 'equipment return slips', owner: 'Finn', due: '2026-12-30', conflict: false }],
  },
  {
    id: 'prospective-18', category: 'unassigned',
    text: 'Sam: We still need the door code instructions updated by Dec 28.\nRae: Right. Nobody has signed up to update them yet.',
    expected: [{ topic: 'door code instructions', owner: '', due: '2026-12-28', conflict: false }],
  },
  {
    id: 'prospective-19', category: 'conflict',
    text: 'Cora: Ezra is responsible for the locker key register.\nPavel: I disagree. The facilities supervisor assigned the locker key register to Diana.\nCora: The owner is still in dispute.',
    expected: [{ topic: 'locker key register', owner: '', due: '', conflict: true }],
  },
  {
    id: 'prospective-20', category: 'multiple',
    text: 'Luis: The training room diagram is complete. I’ll update the speaker contact list by Dec 29.\nMira: I’ll confirm the lunch order tomorrow.',
    expected: [
      { topic: 'speaker contact list', owner: 'Luis', due: '2026-12-29', conflict: false },
      { topic: 'lunch order', owner: 'Mira', due: '2026-12-22', conflict: false },
    ],
  },
  {
    id: 'prospective-21', category: 'no-action',
    text: 'Jude: Just FYI, the courier came at 9 today.\nSasha: I saw them. The parcels were all collected.',
    expected: [],
  },
  {
    id: 'prospective-22', category: 'request',
    text: 'Vic: Jana, please file the fire drill notes by Dec 23.\nJana: Will do.',
    expected: [{ topic: 'fire drill notes', owner: 'Jana', due: '2026-12-23', conflict: false }],
  },
  {
    id: 'prospective-23', category: 'revision',
    text: 'Zoe: I’ll prepare the garden open-day handout for Dec 28.\nAlma: We only need it on Dec 30 now. Can you use that date?\nZoe: Yes, the handout will be ready Dec 30.',
    expected: [{ topic: 'garden open-day handout', owner: 'Zoe', due: '2026-12-30', conflict: false }],
  },
  {
    id: 'prospective-24', category: 'conflict',
    text: 'Robin: The coordinator’s email assigns the printer supply order to Eli and says it’s due Dec 28.\nAda: The order tracker assigns it to Hana, due Dec 29.\nRobin: We haven’t resolved which owner or date is correct.',
    expected: [{ topic: 'printer supply order', owner: '', due: '', conflict: true }],
  },
  {
    id: 'prospective-25', category: 'commitment',
    text: 'Kaya: Before I go, the pickup roster is mine. I’ll finish it this Wednesday.\nOmar: Got it.',
    expected: [{ topic: 'pickup roster', owner: 'Kaya', due: '2026-12-23', conflict: false }],
  },
  {
    id: 'prospective-26', category: 'multiple',
    text: 'Arun: I’ll draft the service desk script by Dec 24 and update the returns FAQ by Dec 30.\nAdele: Thanks, both dates work.',
    expected: [
      { topic: 'service desk script', owner: 'Arun', due: '2026-12-24', conflict: false },
      { topic: 'returns FAQ', owner: 'Arun', due: '2026-12-30', conflict: false },
    ],
  },
  {
    id: 'prospective-27', category: 'cancelled',
    text: 'Irene: Mo, please reserve a radio kit for the field trip.\nMo: The trip was called off, so we don’t need the radio kit.\nIrene: Got it, no reservation needed.',
    expected: [],
  },
  {
    id: 'prospective-28', category: 'reported',
    text: 'Dina: Update from the office manager: Colin is handling the lobby poster. She didn’t give us a deadline.',
    expected: [{ topic: 'lobby poster', owner: 'Colin', due: '', conflict: false }],
  },
  {
    id: 'prospective-29', category: 'conflict',
    text: 'Bill: My calendar has the sponsor invoice due on Dec 23.\nHolly: The finance memo says Dec 29 for that same invoice.\nBill: Finance hasn’t confirmed which date is binding.',
    expected: [{ topic: 'sponsor invoice', owner: '', due: '', conflict: true }],
  },
  {
    id: 'prospective-30', category: 'no-action',
    text: 'Esther: The courtyard is noisy this morning.\nNoel: Yes, the maintenance crew is here. They normally finish before noon.',
    expected: [],
  },
  {
    id: 'prospective-31', category: 'request',
    text: 'Basil: Hey Rowan, mind sending the evening access list tomorrow?\nRowan: Yep, I’ll get it out after lunch.',
    expected: [{ topic: 'evening access list', owner: 'Rowan', due: '2026-12-22', conflict: false }],
  },
  {
    id: 'prospective-32', category: 'revision',
    text: 'Nell: The storeroom labels were assigned to Hugo for Dec 28.\nHugo: We agreed Suri would take them over and finish by Dec 29.\nSuri: Confirming I’ll print the storeroom labels by Dec 29.',
    expected: [{ topic: 'storeroom labels', owner: 'Suri', due: '2026-12-29', conflict: false }],
  },
  {
    id: 'prospective-33', category: 'conflict',
    text: 'Mel: I’m responsible for the January orientation packet, due Dec 30.\nKurt: My manager said it’s my assignment, also due Dec 30.\nMel: We need them to settle who owns it.',
    expected: [{ topic: 'January orientation packet', owner: '', due: '2026-12-30', conflict: true }],
  },
  {
    id: 'prospective-34', category: 'unassigned',
    text: 'Tariq: The charger labels still need printing.\nVera: They do. No one has said who’s printing them or when.',
    expected: [{ topic: 'charger labels', owner: '', due: '', conflict: false }],
  },
  {
    id: 'prospective-35', category: 'multiple',
    text: 'Oona: The glass recycling sign is no longer needed. I’ll replace the loading bay signs by Dec 28.\nAl: I’ll check the gate buzzer by Dec 24.',
    expected: [
      { topic: 'loading bay signs', owner: 'Oona', due: '2026-12-28', conflict: false },
      { topic: 'gate buzzer', owner: 'Al', due: '2026-12-24', conflict: false },
    ],
  },
  {
    id: 'prospective-36', category: 'commitment',
    text: 'Dax: Is anyone pulling together the January vendor list?\nRosa: That’s on my plate. I’ll send it Jan 5, 2027.',
    expected: [{ topic: 'January vendor list', owner: 'Rosa', due: '2027-01-05', conflict: false }],
  },
];

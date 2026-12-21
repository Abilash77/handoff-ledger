// Independently labeled from the conversations using the fixed reference date.
export const today = '2026-12-21';

export const rows = [
  {
    id: 'CB-01', category: 'commitment',
    text: `Inez: Can you export the November refunds?\nMarco: Yes. I'll export the November refunds by Wednesday.`,
    expected: [{ topic: 'export the November refunds', owner: 'Marco', due: '2026-12-23', conflict: false }]
  },
  {
    id: 'CB-02', category: 'attribution',
    text: `Amina: In the warehouse huddle, Tariq agreed to replace the bent shelf brackets by December 29. I'm only passing that along so it gets into the handoff.`,
    expected: [{ topic: 'replace the bent shelf brackets', owner: 'Tariq', due: '2026-12-29', conflict: false }]
  },
  {
    id: 'CB-03', category: 'dependency',
    text: `Zoe: The totals from billing should be in later today.\nMei: Once they're in, I'll reconcile the credit memo totals. Thursday is my deadline either way.`,
    expected: [{ topic: 'reconcile the credit memo totals', owner: 'Mei', due: '2026-12-24', conflict: false }]
  },
  {
    id: 'CB-04', category: 'correction',
    text: `Marisol: The recap says I'm doing the badge photos. I only took the head count.\nOwen: Right, I mixed that up. I'll collect the badge photos by December 28.`,
    expected: [{ topic: 'collect the badge photos', owner: 'Owen', due: '2026-12-28', conflict: false }]
  },
  {
    id: 'CB-05', category: 'correction',
    text: `Frankie: I'll print the route cards tomorrow. Wait, the printer booking is Thursday. Put me down to print the route cards by Thursday instead.`,
    expected: [{ topic: 'print the route cards', owner: 'Frankie', due: '2026-12-24', conflict: false }]
  },
  {
    id: 'CB-06', category: 'resolved reference',
    text: `Devi: Two open jobs: clean the demo tablets and reset the workshop Wi-Fi password. Which one are you picking up?\nRavi: The tablets. I'll have that done by Wednesday.\nDevi: Great, we'll leave the Wi-Fi idea parked.`,
    expected: [{ topic: 'clean the demo tablets', owner: 'Ravi', due: '2026-12-23', conflict: false }]
  },
  {
    id: 'CB-07', category: 'hesitation resolved',
    text: `Nadia: I probably can't take another intake job. How many forms?\nLena: Just the two from the east site.\nNadia: All right, I'll enter the east site forms by tomorrow afternoon.`,
    expected: [{ topic: 'enter the east site forms', owner: 'Nadia', due: '2026-12-22', conflict: false }]
  },
  {
    id: 'CB-08', category: 'unknown date',
    text: `Milo: I'll request the meter readings from facilities. No date yet. I need their duty roster first.`,
    expected: [{ topic: 'request the meter readings', owner: 'Milo', due: '', conflict: false }]
  },
  {
    id: 'CB-09', category: 'unknown owner',
    text: `Simone: We have to remove the expired visitor codes by Thursday. I'm adding it to the handoff as unassigned. Nobody has picked it up yet.`,
    expected: [{ topic: 'remove the expired visitor codes', owner: '', due: '2026-12-24', conflict: false }]
  },
  {
    id: 'CB-10', category: 'multiple deliverables',
    text: `Ethan: I'll sort the returned keys by tomorrow.\nFatima: I'll count the spare lanyards by Thursday.\nEthan: The old clipboards can wait.`,
    expected: [
      { topic: 'sort the returned keys', owner: 'Ethan', due: '2026-12-22', conflict: false },
      { topic: 'count the spare lanyards', owner: 'Fatima', due: '2026-12-24', conflict: false }
    ]
  },
  {
    id: 'CB-11', category: 'scoped commitment',
    text: `Grace: I won't be able to staff the desk. I can still update the coverage calendar by Wednesday, and I'll do that.`,
    expected: [{ topic: 'update the coverage calendar', owner: 'Grace', due: '2026-12-23', conflict: false }]
  },
  {
    id: 'CB-12', category: 'resolved reference',
    text: `Paulo: The sponsor has a new address. We need to reissue the donation receipt.\nMarta: I can take that. You'll have it from me by Friday.`,
    expected: [{ topic: 'reissue the donation receipt', owner: 'Marta', due: '2026-12-25', conflict: false }]
  },
  {
    id: 'CB-13', category: 'attribution',
    text: `Ed: Mina asked me to cover her inbox while she's at the site, but she told the team she'd approve the catering estimate herself by December 29.`,
    expected: [
      { topic: 'approve the catering estimate', owner: 'Mina', due: '2026-12-29', conflict: false }
    ]
  },
  {
    id: 'CB-14', category: 'dependency',
    text: `Cam: I'll label the lab sample bins after the dividers arrive. The courier hasn't given a delivery date.`,
    expected: [{ topic: 'label the lab sample bins', owner: 'Cam', due: '', conflict: false }]
  },
  {
    id: 'CB-15', category: 'commitment',
    text: `Handoff note from Ellis: The returns team put Joelle down to inspect the damaged crates by end of day today. Joelle confirmed in the shift meeting.`,
    expected: [{ topic: 'inspect the damaged crates', owner: 'Joelle', due: '2026-12-21', conflict: false }]
  },
  {
    id: 'CB-16', category: 'multiple deliverables',
    text: `Kiran: The manager needs both before opening Wednesday. I'll update the menu prices and test the receipt printer.\nLiv: I'll leave the register unlocked for you.`,
    expected: [
      { topic: 'update the menu prices', owner: 'Kiran', due: '2026-12-23', conflict: false },
      { topic: 'test the receipt printer', owner: 'Kiran', due: '2026-12-23', conflict: false },
      { topic: 'leave the register unlocked', owner: 'Liv', due: '', conflict: false }
    ]
  },
  {
    id: 'CB-17', category: 'date confirmed later',
    text: `Elsie: I'll photograph the west entrance sign.\nJim: Can you get that done by tomorrow?\nElsie: Yes, tomorrow works.`,
    expected: [{ topic: 'photograph the west entrance sign', owner: 'Elsie', due: '2026-12-22', conflict: false }]
  },
  {
    id: 'CB-18', category: 'correction',
    text: `Wes: I promised to book the loading dock, but that's cancelled. What I still owe you is to reserve the freight elevator by Friday.`,
    expected: [{ topic: 'reserve the freight elevator', owner: 'Wes', due: '2026-12-25', conflict: false }]
  },
  {
    id: 'CB-19', category: 'commitment',
    text: `Harper: The access form is already filed. I still owe you the last step. I'll archive the signed consent forms by January 4, 2027.`,
    expected: [{ topic: 'archive the signed consent forms', owner: 'Harper', due: '2027-01-04', conflict: false }]
  },
  {
    id: 'CB-20', category: 'resolved reference',
    text: `Ira: Main gap is to translate the bus stop notice into Somali.\nKeisha: Put my name against that. The 28th of December is fine.\nIra: Thanks, I've entered that date.`,
    expected: [{ topic: 'translate the bus stop notice into Somali', owner: 'Keisha', due: '2026-12-28', conflict: false }]
  },
  {
    id: 'CB-21', category: 'owner conflict',
    text: `Alex: The duty rota says Blake will sweep the storage bay by Thursday.\nJae: My rota has Jules down to sweep the storage bay by Thursday.\nAlex: Let's leave the name open until the supervisor confirms.`,
    expected: [{ topic: 'sweep the storage bay', owner: '', due: '2026-12-24', conflict: true }]
  },
  {
    id: 'CB-22', category: 'date conflict',
    text: `Yasmin: I'm on the weekly numbers. My copy says I should post the footfall chart by Wednesday.\nReuben: Mine still says you should post the footfall chart by Tuesday. Nobody here knows which date was agreed.`,
    expected: [{ topic: 'post the footfall chart', owner: 'Yasmin', due: '', conflict: true }]
  },
  {
    id: 'CB-23', category: 'owner and date conflict',
    text: `Tess: The morning brief has Sid to review the witness statements by December 23.\nHugo: In the afternoon brief, Nora is to review the witness statements by December 28.\nTess: Both versions are marked approved. We're waiting for the coordinator to confirm.`,
    expected: [{ topic: 'review the witness statements', owner: '', due: '', conflict: true }]
  },
  {
    id: 'CB-24', category: 'owner conflict',
    text: `Jun: I'll submit the compost pickup request by tomorrow.\nDan: So will I. We should have just one owner for that request.\nJun: Agreed. Same deadline, but there's no decision yet on which of us will submit it.`,
    expected: [{ topic: 'submit the compost pickup request', owner: '', due: '2026-12-22', conflict: true }]
  },
  {
    id: 'CB-25', category: 'date conflict',
    text: `Neha: I'm going to renew the staging permit. The owner is settled. The municipality told me December 28, but our signed site plan gives me December 30 to renew it. These are competing deadlines and the planner hasn't chosen one.`,
    expected: [{ topic: 'renew the staging permit', owner: 'Neha', due: '', conflict: true }]
  },
  {
    id: 'CB-26', category: 'owner conflict',
    text: `Cory: Eli said he would revise the audio guide script, no date yet.\nVal: Jess sent a note saying she owns that revision and Eli is only a reviewer. They haven't agreed who actually owns it.`,
    expected: [{ topic: 'revise the audio guide script', owner: '', due: '', conflict: true }]
  },
  {
    id: 'CB-27', category: 'date conflict',
    text: `Luca: Please keep Andie on the handoff to restore the missing thumbnails. Ops has the deadline as this Thursday.\nEmil: Andie is right. Design says next Monday and is disputing Thursday. Date still open.`,
    expected: [{ topic: 'restore the missing thumbnails', owner: 'Andie', due: '', conflict: true }]
  },
  {
    id: 'CB-28', category: 'conflict and separate commitment',
    text: `Anika: I'll tape the loose floor mats by Wednesday. The same list says Layla will order the podium cable by Thursday.\nFinn: The vendor sheet gives me the job to order the podium cable, also Thursday. No one has picked between Layla and me.`,
    expected: [
      { topic: 'tape the loose floor mats', owner: 'Anika', due: '2026-12-23', conflict: false },
      { topic: 'order the podium cable', owner: '', due: '2026-12-24', conflict: true }
    ]
  },
  {
    id: 'CB-29', category: 'status only',
    text: `Celia: The blue bins were delivered this morning. The signed slip is on the counter.\nNiko: I saw it. Thanks for the update.`,
    expected: []
  },
  {
    id: 'CB-30', category: 'unaccepted proposal',
    text: `Ren: Could someone sketch another layout for the welcome table by Wednesday?\nPia: Maybe. It depends on whether we actually get the second room. Nobody needs to start yet.`,
    expected: []
  },
  {
    id: 'CB-31', category: 'cancelled',
    text: `Ivo: I was going to make new locker labels by Thursday. Building management is reusing the old ones, so take that off the list.`,
    expected: []
  },
  {
    id: 'CB-32', category: 'hypothetical',
    text: `Elle: If we ever move to the annex, somebody would have to reroute the intercom.\nRuth: That's only a fallback. The move isn't on the schedule.`,
    expected: []
  },
  {
    id: 'CB-33', category: 'ambiguous reference',
    text: `Nell: Was “I'll handle it tomorrow” from Drew about getting quotes, about the call with Jo, or just a reply in the wrong thread?\nNoor: I don't know. Drew deleted it and asked us to disregard it.`,
    expected: []
  },
  {
    id: 'CB-34', category: 'negated',
    text: `Imani: I didn't agree to clear the equipment cage by Friday. The message with my name was a suggestion.\nMatt: Understood. We're leaving the equipment where it is.`,
    expected: []
  },
  {
    id: 'CB-35', category: 'update only',
    text: `Bo: The portable heaters are still waiting on an inspection. Tuesday on the sticker is the date they came in. Nothing new came out of the check-in.`,
    expected: []
  },
  {
    id: 'CB-36', category: 'retracted request',
    text: `Serena: Could you duplicate the sign-in sheet before tomorrow's class?\nGus: Which sheet?\nSerena: Found the copies under the tray. Forget I asked.`,
    expected: []
  }
];

// Synthetic operations and product conversations. All relative dates use this Monday.
export const today = '2026-12-21'

function task(topic, owner = '', due = '', conflict = false) {
  return { topic, owner, due, conflict }
}

function thread(id, category, text, ...expected) {
  return { id, category, text, expected }
}

export const rows = [
  thread('cc01', 'request', 'Mira: Eli, could you get the refund report over to finance by Wednesday?',
    task('refund report', 'Eli', '2026-12-23')),
  thread('cc02', 'completed', `Jin: Do we still need the sandbox keys rotated?
Dee: I rotated them this morning. Both test jobs are green.`),
  thread('cc03', 'ownership', `Nina: Who has the holiday banner?
Omar: That one’s mine. I’ll have it up tomorrow.`,
    task('holiday banner', 'Omar', '2026-12-22')),
  thread('cc04', 'owner-dispute', `Gus: The rollout sheet has Fran down for the kiosk checklist by Thursday.
Lin: Huh, the floor leads say it’s Max. We still don’t know which assignment stands.`,
    task('kiosk checklist', '', '2026-12-24', true)),
  thread('cc05', 'tentative', 'Ravi: I should be able to finish the cohort chart by lunch today.',
    task('cohort chart', 'Ravi', '2026-12-21')),
  thread('cc06', 'date-change', `Bea: I’ll circulate the vendor shortlist on Tuesday.
Bea: Scratch Tuesday, it’ll be Thursday instead. Two quotes are late.`,
    task('vendor shortlist', 'Bea', '2026-12-24')),
  thread('cc07', 'hypothetical', 'Cal: If we ever opened a store in Dublin we’d probably ask Sia to run the launch event. Just daydreaming.'),
  thread('cc08', 'date-dispute', `Amir: I’m handling the pricing memo. Sales wants it Tuesday.
Amir: Legal insists on Thursday instead. No agreement on the deadline yet.`,
    task('pricing memo', 'Amir', '', true)),
  thread('cc09', 'open-request', 'Hazel: Can someone take a look at the broken signup link before the demo?',
    task('signup link')),
  thread('cc10', 'parallel', `Lou: I’ll update the packing guide by tomorrow.
Mia: Cool, I’ll send the weekend roster on Friday.`,
    task('packing guide', 'Lou', '2026-12-22'), task('weekend roster', 'Mia', '2026-12-25')),
  thread('cc11', 'revoked', `Ana: Jay, please book the photo studio for Wednesday.
Ana: Never mind, campaign’s off. Don’t book anything.`),
  thread('cc12', 'owner-change', `Mel: Kit will prep the training deck by Friday.
Mel: Correction, Bo is taking over from Kit. Friday still works.`,
    task('training deck', 'Bo', '2026-12-25')),
  thread('cc13', 'owner-dispute', `Vic: Sam and Luz are both listed as the sole approver for the warehouse transfer.
Ivy: We need one of them to sign it today. Ownership is still in dispute.`,
    task('warehouse transfer', '', '2026-12-21', true)),
  thread('cc14', 'status', 'Eva: The returns queue is at 31 tickets, down from 47 on Friday.'),
  thread('cc15', 'commitment', 'Toby: Count on me to run the failover drill on December 28.',
    task('failover drill', 'Toby', '2026-12-28')),
  thread('cc16', 'date-dispute', `Ren: Jo is putting together the audit packet. Is it due Dec 23 or Dec 24?
Jo: Still getting both dates from procurement, so that’s up in the air.`,
    task('audit packet', 'Jo', '', true)),
  thread('cc17', 'ownership', `Liam: We need a fresh set of checkout screenshots by Wednesday.
Nell: On it.`,
    task('checkout screenshots', 'Nell', '2026-12-23')),
  thread('cc18', 'completed', `Al: I’ll patch the tax calculator before lunch.
Al: Done, the fix is in production.`),
  thread('cc19', 'request', 'Kim: Please archive the pilot recordings by 2026-12-30.',
    task('pilot recordings', '', '2026-12-30')),
  thread('cc20', 'owner-dispute', `Ed: Is Tia or Wes running the partner briefing on Tuesday?
May: Each thinks the other is leading it. Still unresolved.`,
    task('partner briefing', '', '2026-12-22', true)),
  thread('cc21', 'tentative', 'Ash: I’ll try to squeeze in the accessibility review tomorrow.',
    task('accessibility review', 'Ash', '2026-12-22')),
  thread('cc22', 'revoked', `Pia: I can draft the outage notice now.
Zac: Stand down, it was a monitoring glitch. No notice needed.`),
  thread('cc23', 'date-change', `Val: Noor is due to deliver the stock forecast on Wednesday.
Noor: We moved that up a day to Tuesday at the planning meeting.`,
    task('stock forecast', 'Noor', '2026-12-22')),
  thread('cc24', 'date-dispute', 'Drew: The support rota is mine to publish, but Ops and HR are still arguing over whether it’s due today or tomorrow.',
    task('support rota', 'Drew', '', true)),
  thread('cc25', 'parallel', 'Fern: I’ll send the coupon codes today and Theo will post the release notes tomorrow.',
    task('coupon codes', 'Fern', '2026-12-21'), task('release notes', 'Theo', '2026-12-22')),
  thread('cc26', 'hypothetical', `Sid: Would a loyalty badge help with retention?
Uma: Maybe. We could mock one up someday if the idea gets traction.`),
  thread('cc27', 'owner-change', `Kai: Please put Rob on the inventory count for Dec 29.
Kai: Just heard Rob’s away. Jules will do it instead, same day.`,
    task('inventory count', 'Jules', '2026-12-29')),
  thread('cc28', 'owner-dispute', 'Gia: We need the incident timeline written up. Dev and Pam each say it’s the other person’s job, and nobody’s settled it.',
    task('incident timeline', '', '', true)),
  thread('cc29', 'commitment', 'Tara: I’ve got the mobile smoke test covered.',
    task('mobile smoke test', 'Tara')),
  thread('cc30', 'completed', 'Leo: Thanks for sending the bank reconciliation yesterday, Ruth. Everything matched.'),
  thread('cc31', 'date-dispute', `Ali: Pat will send the renewal letters. The handover says Friday.
Pat: My brief says Wednesday and neither deadline’s been confirmed. Still waiting on a ruling.`,
    task('renewal letters', 'Pat', '', true)),
  thread('cc32', 'ownership', `June: The courier labels need printing before noon today. Any takers?
Sol: Leave those with me.`,
    task('courier labels', 'Sol', '2026-12-21')),
  thread('cc33', 'mixed-status', `Eve: The password reset copy is already live.
Dan: Great. I’ll check the welcome email on Thursday.`,
    task('welcome email', 'Dan', '2026-12-24')),
  thread('cc34', 'status', `Ben: Is the new export format still CSV?
Ira: Yep, same columns too.`),
  thread('cc35', 'owner-dispute', `Ray: We have to deliver the margin analysis by December 30. I was told Mo owns it.
Jen: And I was told Sal does. That’s still an open question.`,
    task('margin analysis', '', '2026-12-30', true)),
  thread('cc36', 'request', 'Zoe: When you get a minute, Ken, can you check the Spanish captions?',
    task('Spanish captions', 'Ken')),
  thread('cc37', 'revoked', `Gil: Mina will arrange the extra pickup for Friday.
Gil: Update from dispatch, the regular van has room after all. Cancel that request.`),
  thread('cc38', 'date-dispute', `Ann: I’ll finish the consent form. Product says it’s due tomorrow, compliance says today.
Tom: Both teams are sticking to their dates for now.`,
    task('consent form', 'Ann', '', true)),
  thread('cc39', 'mixed-status', `Jan: I’ll export the survey responses and clean up the mailing list by Thursday.
Jan: Mailing list is sorted already. Still owe you the export.`,
    task('survey responses', 'Jan', '2026-12-24')),
  thread('cc40', 'assignment', 'Neil: As agreed in standup, Rosa is responsible for shipping the loaner laptops by Dec 31.',
    task('loaner laptops', 'Rosa', '2026-12-31')),
]

# Product discovery

## Decision

Retain Handoff Ledger. Start with the person coordinating a launch, incident follow-up or client delivery across teams. Give them one place to trace a commitment to the conversation, record acceptance of its current terms, and see what is waiting for reviewed completion evidence. The existing standalone workspace and a browser replay of the stale-acceptance defect give this concept a head start. [Design decisions](../decision-record.md) · [Recorded browser replay](../replay.txt)

The existing workflow records confirmations received elsewhere and requires a completion reference. The proposed expansion adds reviewable extraction, dependency impact and an explicit decision on submitted evidence. A reviewer’s decision establishes what was accepted in the ledger. The meaning of that decision depends on the reviewer’s assessment and the accessibility of the source artifact.

## Problem and use cases

A coordinator can copy a promise into a tracker and still lose the distinction between who was named, who agreed, and what they delivered. A change to the deadline or deliverable can make a prior yes misleading. A closure claim can cause downstream work to begin before anyone has looked at the artifact. Today the coordinator reconstructs these distinctions from conversation history, the task tracker and the deliverable itself.

| Scenario | Question the coordinator needs to answer | Observable consequence |
| --- | --- | --- |
| Product release crosses QA and communications | Who accepted the revised deadline, and which release task still depends on their review? | A go/no-go call uses an obsolete deadline or begins while QA is pending. |
| Incident retrospective ends with several follow-ups | Which proposed follow-ups became assignments, and where is proof each mitigation shipped? | A repeat incident exposes a mitigation everyone assumed had shipped. |
| Client delivery changes scope after a call | What did the supplier agree to deliver, how has it changed, and who accepted the revised scope? | The downstream team prepares for a different deliverable and must redo work. |

These are hypotheses about target workflows. Published engineering practice supports the importance of clear postmortem action owners, tracking and follow-through. The recovered browser replay reproduces stale acceptance in an earlier implementation and behavior after the fix. This establishes the software failure mode in the scenario, while incident frequency, prevalence and willingness to adopt remain unknown. [Google SRE postmortem practices](https://sre.google/workbook/postmortem-culture/) · [Recorded browser replay](../replay.txt)

## Competitors and open-source alternatives

Reviewed publicly available, first-party help pages and project repositories on 20 December 2026. The comparison focuses on documented workflows. Product trials, plan-by-plan checks, custom implementations and interviews remain open. Gaps in the reviewed documentation are hypotheses to test.

| Product | Documented overlap | Implication for Handoff Ledger |
| --- | --- | --- |
| Otter | Generates and assigns action items and links generated items to the relevant transcript context. | Transcript-backed extraction and suggested ownership already exist. Evaluate what happens when the owner or deadline changes. [Conversation page documentation](https://help.otter.ai/hc/en-us/articles/5093228433687-Conversation-Page-Overview) |
| Fireflies | Captures transcripts and generates assigned action items, with integrations that push action items to project tools. | A credible baseline is an AI notes tool feeding a task tracker. Compare the work needed to maintain current acceptance and decide what can unblock. [Real-time notes](https://fireflies.ai/product/real-time) · [Notetaker and integrations](https://fireflies.ai/notetaker) |
| Asana | Supports multiple task dependencies, blocking status and notices when predecessors change or complete. | Dependency graphs and reminders are established capabilities. Test whether requiring reviewer-accepted evidence before unblocking improves decisions. [Task dependencies](https://help.asana.com/s/article/task-dependencies) |
| Jira Service Management | Approval steps can gate workflow transitions, with designated approvers who can accept or decline requests. | Formal gates can be met through configuration. Compare the setup and daily effort to connect a conversation excerpt, new terms, acceptance and evidence. [Approval steps](https://support.atlassian.com/jira-service-management-cloud/docs/what-are-approvals/) |
| GitHub | Protected branches can dismiss stale pull request approvals after new commits and use required reviews and checks. | Invalidating prior approvals is an established pattern. Apply it to a commitment whose deliverable, handoff participants or date can change. [Protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) |
| Meetily (open source, MIT) | Uses on-device transcription and offers workflows that forward meeting notes into tools, including issue trackers. | Local capture and downstream export are existing options. Accepting their transcript output would let the ledger focus on the handoff. [Repository](https://github.com/Zackriya-Solutions/meetily) · [Workflows](https://meetily.ai/workflows) |
| OpenProject (open source, GPL) | Links meeting outcomes to work packages, tracks predecessor relationships, attaches files and records changes. | Strong substitute for teams that already staff a shared project system. Audit and attachments add limited differentiation on their own. Test how easily a coordinator can enforce acceptance of amended terms and distinguish an attached reference from reviewed completion. [Project license](https://github.com/opf/openproject/blob/dev/LICENSE) · [Meeting outcomes](https://www.openproject.org/docs/release-notes/17-1-0/) · [Work package relations](https://www.openproject.org/docs/user-guide/work-packages/work-package-relations-hierarchies/) · [Attachments](https://www.openproject.org/docs/user-guide/work-packages/create-work-package/) · [Activity](https://www.openproject.org/docs/user-guide/activity/) |

The product hypothesis is that a repeatable chain from excerpt to proposed commitment, current terms, acceptance, reviewed evidence and dependency status costs less to run than assembling the same workflow from meeting notes and a tracker. Test the chain in the deadline revision and blocked handoff scenarios before expanding the intake surface. Evidence for a bundled workflow gap does not establish first-to-market novelty.

## Concept selection

The mission brief supplies the five published judging weights. These scores are internal feasibility forecasts for a one-month solo build in the available workspace. They estimate how much credible evidence each concept could realistically produce. They are neither current submission scores nor judging outcomes. Scores consider lifecycle coverage and depth (30), Codex capability use and fit (25), model and reasoning-effort discipline (20), working result and engineering craft (15), and problem worth solving and originality (10). Higher scores reflect stronger opportunities and fewer delivery dependencies.

| Concept | Lifecycle /30 | Codex fit /25 | Model discipline /20 | Working craft /15 | Problem /10 | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Handoff Ledger | 27 | 22 | 16 | 14 | 8 | **87** |
| Postmortem Evidence Timeline | 25 | 22 | 16 | 11 | 6 | 80 |
| Accessibility Remediation Replay | 24 | 21 | 14 | 12 | 7 | 78 |
| Data Contract Drift Notebook | 24 | 20 | 13 | 13 | 7 | 77 |
| Release Readiness Diff | 23 | 19 | 13 | 13 | 6 | 74 |
| Issue Reproduction Intake | 22 | 20 | 14 | 11 | 6 | 73 |

- **Handoff Ledger** can trace a discovered defect through design, browser regression, release and automation. Codex fits extraction evaluation, rule review, UI and regression testing. Fixed local fixtures enforce comparable model evaluations, while deterministic checks keep recurring compute small. Existing code and a standalone build lower delivery risk. Novelty depends on whether users value the combined acceptance and evidence flow.
- **Postmortem Evidence Timeline** would combine timestamped chat and deployment events into a sourced incident timeline and follow-up list. Replay and scheduled follow-up cover the lifecycle, and source attribution creates meaningful extraction evaluations. A representative dataset is hard to obtain and teams already use established postmortem templates and tooling. [Google SRE postmortem practices](https://sre.google/workbook/postmortem-culture/)
- **Accessibility Remediation Replay** would capture keyboard flows, track regressions and assemble before/after evidence. Browser tooling and fixture replay fit Codex. Automated checks and specialist review provide different effort levels. Manual judgment limits what a small fixture set can establish. The opportunity is reproducible interaction evidence within broader audit practice. [W3C guidance on evaluation tools](https://www.w3.org/WAI/test-evaluate/tools/selecting/)
- **Data Contract Drift Notebook** would triage sample schema changes, map likely downstream breakage and produce evidence for review. Fixtures enable reproducible change tests and a runnable local demo. Deterministic comparison covers most of the use case, leaving reasoning primarily for explanation and ambiguous impacts. Existing contract enforcement narrows the opening. [dbt model contracts](https://docs.getdbt.com/docs/mesh/govern/model-contracts)
- **Release Readiness Diff** would compare the approved deployment scope with the release candidate and flag changes in checklist evidence. Versioned fixtures and CI create a reliable demo and demonstrate rule testing. The likely implementation is mostly deterministic and the workflow overlaps deployment approvals and protected branches. [GitLab deployment approvals](https://docs.gitlab.com/user/get_started/get_started_deploy_release/) · [GitHub protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- **Issue Reproduction Intake** would structure bug reports, surface missing evidence and replay supported UI steps in controlled fixtures. Model effort could be measured on ambiguous reports and browser verification would provide lifecycle artifacts. Authentic steps and portable replay environments are hard to collect, and structured issue fields already cover part of intake. [GitHub issue fields](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/adding-and-managing-issue-fields)

The margin over Postmortem Evidence Timeline is seven points and comes mostly from working craft and differentiation. If the existing browser implementation ceased to be usable or target users consistently considered their existing tracker sufficient for reconfirmation and evidence review, reopen the decision. The strongest alternative applies the same source attribution and review techniques to a narrower, established workflow.

## Assumptions to test

| Assumption | Test | Evidence against |
| --- | --- | --- |
| Stale acceptance creates consequential rework for coordinators. | Ask for the last two changed handoffs and reconstruct decisions from redacted artifacts. | Most changes are acknowledged in the existing workflow and missed acknowledgments have negligible impact. |
| People will record confirmation received outside the ledger. | Observe an owner revision in a short baseline comparison with a shared tracker. | Coordinators skip confirmation or the additional step increases review effort without improving correctness. |
| Reviewers know what establishes acceptable completion. | Give two reviewers the same ambiguous evidence and ask for independent decisions and reasons. | Reviewers disagree frequently or cannot access the supporting source. |
| Source-linked suggestions save work. | Compare corrected assisted output with manual review of the same transcript fixtures, balancing workflow order. | Correction time erases time saved or reviewers consistently miss model errors. |
| A local workspace suits a single coordinator’s pilot. | Observe whether a coordinator can manage one simulated release with confirmation obtained through their current team channel. | Essential work requires shared editing, authoritative identity or externally retained history. |

## Interview guide

Recruit five coordinators and at least two people who receive handoffs in software delivery, agency work or operations. Conduct short interviews before showing the prototype, then offer a scripted comparison exercise. Ask permission for redacted artifacts. Write down the trigger, cost, workaround and role for each incident. Aggregate counts and retain the original uncertainty. No interviews or human comparison tests have been conducted for this document.

1. Walk me through the most recent handoff whose owner, deadline or expected deliverable changed. Where did the change first appear?
2. How did the recipient confirm the new terms? How would you check that today?
3. When did a downstream teammate last start too early or wait too long? What information would have changed their decision?
4. Show me a recent completed handoff. What evidence did you need and who could evaluate it?
5. Which parts of this workflow do your meeting assistant, tracker and messaging tool already handle?
6. Work through the scenario once with your usual approach and once with the prototype. Which steps took longer? Where did you feel uncertain?
7. What information would you avoid pasting, storing locally or including in a follow-up?

Proceed with adoption claims only after multiple independently reported incidents and direct observation. For an initial decision gate, look for at least three of five coordinators who can describe a consequential example from the past month and two willing to trial the tool on a redacted workflow. Treat this convenience sample as directional.

## Success measures

All values below are goals. Record sample size, environment and failed cases alongside any measured result.

| Measure | Initial goal | Measurement |
| --- | --- | --- |
| Review time | At least 30% lower median time to publish a corrected set of commitments | Timed, order-balanced comparison against manual review with the same transcripts and expected outputs. |
| Extraction reliability | Precision ≥ 0.90 and recall ≥ 0.80 on the held-out set | Freeze and label examples. Report precision, recall, F1, false positives, and owner/deadline accuracy with counted denominators. Compare deterministic and model-assisted modes on identical examples. |
| Stale acceptance | Zero cases retaining an active acceptance after material terms change | Exercise title, sender, recipient, owner and deadline revisions in fixtures and browser flows. Include reload and edited historical records. |
| Completion and dependency decisions | Zero false unblocks in labeled cases where prerequisite evidence is absent, only claimed, rejected or out of date | Exercise chain, branch and cycle cases. Count blocked and unblocked decisions against fixture labels. |
| Performance and reliability | p95 below one second for local extraction on a 10,000-character fixture, and zero state-loss events in documented recovery checks | Fix representative hardware and fixture sizes. Report p50, p95, elapsed runs, mode, failures and recovery outcome. Report provider-backed processing separately when available. |
| Comprehension | Four of the first five pilot coordinators can explain within 60 seconds why a changed handoff needs confirmation and what evidence will unblock the next task | Time a guided baseline scenario and score their explanation against a prepared checklist. |

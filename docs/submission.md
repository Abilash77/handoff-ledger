# Handoff Ledger submission

| Requested item | Public link |
| --- | --- |
| Project | [GitHub repository](https://github.com/Abilash77/handoff-ledger) |
| Engineering history | [Commits](https://github.com/Abilash77/handoff-ledger/commits/main/) and [AGENTS.md](https://github.com/Abilash77/handoff-ledger/blob/main/AGENTS.md) |
| Codex Evidence Pack | [Eight stages and model settings](https://github.com/Abilash77/handoff-ledger/blob/v1.1.0/docs/evidence.md) |
| Runnable release | [Handoff Ledger v1.1.0](https://github.com/Abilash77/handoff-ledger/releases/tag/v1.1.0) |
| Automated checks | [GitHub Actions](https://github.com/Abilash77/handoff-ledger/actions/workflows/verify.yml) |

## Short description

Someone accepts a Friday handoff. Then the deadline changes to Wednesday. Handoff Ledger catches the gap between the old agreement and the new request. It clears stale acceptance, records the revision, drafts a private follow-up and requires evidence to close the work. The demo runs locally in one browser file.

## Demo

Use **Review launch checklist**. Change its deadline, save, then show the new request under **Draft follow-ups**. Point out both dates in **Activity log**. Finish by showing how completion requires renewed acceptance and proof.

## What the evidence shows

The [regression replay](replay.txt) runs the same Chrome scenario against two commits. It reproduces the old problem and checks the correction. The examples are synthetic and no claims about real-world adoption or time saved are made.

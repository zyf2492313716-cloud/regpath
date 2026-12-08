# Pre-submission checklist

Status as of 2026-12-08. Update each line when it changes; the final submission is a five-step form on Devpost that must be complete before 18 December 2026, 17:00 Paris time.

## Hard rules

- [x] Agent runs only on free models or free tiers. Default configuration makes zero model calls; the optional model is OpenRouter's free tier only.
- [x] At least one human checkpoint, visible and enforced. Seven claims, each accepted, edited or rejected before export unlocks.
- [x] Every model and tool declared in the AI Disclosure Statement.

## Artifact

- [x] Working agent, static, no server, no account.
- [x] Public repository with setup instructions: https://github.com/zyf2492313716-cloud/regpath
- [x] Architecture diagram. `assets/architecture.svg`.
- [x] Public demo link that judges can open without paying: https://zyf2492313716-cloud.github.io/regpath/
- [x] No keys, tokens or credentials anywhere in the repository, the exports or the video plan.

## Documents

- [x] AI Disclosure Statement. `docs/AI_DISCLOSURE_STATEMENT.md`.
- [x] Time-Saved Report. `docs/TIME_SAVED_REPORT.md`. Pilot table deliberately left open until two external sessions run.
- [x] Human Judgment section. `docs/HUMAN_JUDGMENT.md`.
- [x] Responsible AI section, covering data, privacy, limits, bias and failure cases. `docs/RESPONSIBLE_AI.md`.
- [ ] Pilot data in the Time-Saved Report: two external testers, three cases.

## Video and page

- [x] Demo video recorded: 2 minutes 2 seconds, 1280x800, narrated. File `../RegPath_演示视频.mp4`.
- [ ] Video uploaded to YouTube or Vimeo, link pasted into Devpost.
- [ ] Devpost project page in English, all sections filled, links inserted. Copy is ready in `docs/PROJECT_PAGE.md`.
- [ ] Team members accepted the Devpost invites, so the project has two to four members.

## Submission

- [x] Project renamed to RegPath on Devpost, tagline and story filled, demo and repository links attached.
- [ ] Overview, details and additional info steps completed on Devpost.
- [ ] Submitted before 18 December 2026, 17:00 Paris time. Internal target: 18 December, 16:00 Paris time.

## Known gaps

- The pilot numbers are the biggest weakness. Two sessions of about fifteen minutes each would close it.
- The rule engine is calibrated for software-led, non-implantable and IVD products. Implants and blood screening are pushed to the highest tier by hard guards, but the dossier detail for those is coarse.
- The interface is English while the regulatory source material is Chinese. Terms are glossed where it matters, but nuance can be lost.

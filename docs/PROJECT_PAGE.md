# Devpost project page copy

Live at https://devpost.com/software/regpath. Cover image: assets/cover.png. The description below is what is published on the page.

## Tagline

Nine questions in, a reviewable NMPA classification brief out. Every claim signed by you.

## About the project

![RegPath cover](https://raw.githubusercontent.com/zyf2492313716-cloud/regpath/main/assets/cover.png)

## The first month

A medtech founder in China spends the first month circling one question: is this a Class I filing or a Class III registration? The answer sits in a regulation, a classification catalogue, review guidance, and the heads of consultants who bill by the hour. Founders either pay for a full engagement before they know the idea is viable, or read for a week and end up with notes nobody can audit.

RegPath covers that first pass and stops there. It gives a founder something to bring to a consultant, not a stand-in for one.

## What it does

Nine questions: intended use, physical form, patient contact, whether the device needs power to work, who operates it, public claims, sterility, IVD use, and a plain description of the product. The questions and follow-ups can be answered in Chinese from the header toggle; the exported brief stays in English so a consultant and the filing can use it.

When two answers point at different classes, the tool stops and asks up to three follow-up questions, each labelled with the conflict that triggered it: a passive implant with no stated duration, a treatment claim with no patient contact, a sterile product with no stated contact. The answers are written into the audit trail and can move the band.

Two reads run in parallel. A rule read weighs the answers and applies hard triggers for implants, blood screening, infectious or genetic IVD markers, and active treatment devices that act inside the body. A catalogue read takes the nearest NMPA precedents and checks whether the top three agree. A reconciliation step keeps the higher class only when the description carries a high-risk term; otherwise the rule read stands and the gap is printed. The tool returns seven claims: whether the product is a device at all, the likely class band, the pathway and the competent authority, the dossier checklist for that band, an indicative timeline, the risks that usually sink a filing in that band, and the questions the founder has to settle first.

The review page prints the trace of the run before it prints the claims: intake, the rule read and its band, the catalogue read with the three nearest codes and their classes, the reconciliation, every conflict and follow-up, the seven claims, and the self-check. The brief says why the band moved when it did. Beside it, a short list names the pivots that would move the answer, such as implanted contact, an internal power source, a disease claim or lay operation. The trace is written from the state the run passed through, not reconstructed after the fact.

The rule engine is not the last word. Every run also searches both NMPA catalogues bundled into the page: 1,170 device codes across all 22 subdirectories, plus 1,852 IVD reagent categories from the 2024 catalogue, 3,022 entries in one offline index. The three closest precedents are printed with their codes and classes, next to the band the engine chose. When none of them sits in that band, the page says so and asks the founder to defend the difference or reject the claim. On 9 December 2026, 22 real product names from NMPA approval notices were run as the first catalogue lookup check; the certificate class appeared in the top three results for all 22, and in the top one for 18. A second harness ran all nine answers and the description for the same 22 products, then 17 more, then 25 more from the 17 December notice. The first 39 score 39 of 39; the 25-case set scored 21 of 25 on its frozen pass, then 25 of 25 after five category gaps were fixed.

On 10 December two fresh lists were used: 12 Class II products from the Shanghai notice and 12 Class III products from the NMPA notice, all with the class read from the certificate number. The first 24-case set scored 19 of 24; two narrow rules fixed the five misses, and it then scored 24 of 24. A second 24-case set, drawn from the remaining rows and not used for any fix, scored 24 of 24 on its first pass with the rules frozen. That is 112 real products with full nine-answer runs. It is a clean post-fix check, not a random sample; the nine answers are author-encoded and no independent RA reviewer has audited them. The encodings and misses are in docs/CATALOG.md.

![The catalogue check](https://raw.githubusercontent.com/zyf2492313716-cloud/regpath/main/assets/screen-catalog.png)

Each claim carries its reasoning and a confidence level, then the tool stops. The founder accepts, edits or rejects all seven. Export stays disabled until nothing is left unresolved, and a rejected claim is printed as rejected in the brief, so it cannot quietly disappear.

![The human checkpoint](https://raw.githubusercontent.com/zyf2492313716-cloud/regpath/main/assets/screen-checkpoint.png)

## How it runs

Plain JavaScript, no server, no database. The knowledge base is one local JSON file holding band definitions, dossier structures, timing ranges and recurring risks. In the browser, the first run builds the 3,022-row index in about a quarter of a second. Warm runs render the seven claims in under 0.1 seconds. Zero model calls, zero cost, and it works offline.

A model is optional and never load-bearing. If a founder wants a short narrative, they can point the tool at an OpenRouter free-tier model with their own key. That section is labelled, capped at 120 words, and cannot touch the classification. Every call lands in the audit trail. The default configuration makes none, and the brief states it.

![A reviewed brief](https://raw.githubusercontent.com/zyf2492313716-cloud/regpath/main/assets/screen-brief.png)

## Where it broke

Two things failed before they worked.

The first was tone. An early build answered the way a consultant talks: confident, tidy, and wrong at the edges. We cut the assertions and moved what the answers could not support into open questions. The engine now says "a reviewer should check this first" where that is the honest answer.

The second was the checkpoint. A single "I agree" box is cheap and meaningless, so we built claim-level states, edits, rejection semantics, and an audit trail that survives into the exported file. Then we found the export could still be fired from the console, and moved the check inside the export function itself.

## What works today

- A reviewed brief, produced with no model calls and no runtime cost.
- Export that refuses to run until all seven claims are resolved, enforced in code rather than in the interface.
- A rejected claim that stays visible in the brief.
- An audit trail a judge can read: answers, decisions, model calls, cost.
- A catalogue check against 3,022 NMPA entries in under 0.1 s, with disagreement surfaced instead of hidden.
- A calibration log that records its own corrections. The ECG patch started as Class III and moved to Class II after we rewrote the power question, and the change is in the notes.

## With another month

- Calibrate per product family instead of by translation, with disagreement recorded rather than smoothed.
- Turn the dossier checklist into a gap analysis once a founder uploads test reports and quality-system status.
- Add a reviewer mode so a consultant can challenge the brief before it becomes a filing plan.
- Keep the free path free. The day it needs a paid model to be useful, it stops being useful to the founders it was built for.


## Links

- Public demo: https://zyf2492313716-cloud.github.io/regpath/
- Repository: https://github.com/zyf2492313716-cloud/regpath
- Demo video: https://youtu.be/KYpX7wZPc3Y
- Architecture diagram: https://github.com/zyf2492313716-cloud/regpath/blob/main/assets/architecture.svg

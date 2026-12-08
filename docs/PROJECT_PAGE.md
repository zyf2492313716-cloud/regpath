# Devpost project page copy

Paste these into the Devpost submission form. The demo and repository links are live; only the video link is still open.

## Project name

RegPath

## Elevator pitch

A human-reviewed first pass on China device regulation, for founders who cannot afford to guess.

## Built with

HTML, CSS, JavaScript, a local JSON knowledge base, OpenRouter free tier (optional), GitHub Pages

## About the project

### Inspiration

Every medtech founder in China hits the same wall in the first month: the product exists, the team is proud of it, and nobody can say with confidence whether it is a Class I filing or a Class III registration. The answer is spread across a regulation, a classification catalogue, review guidance and the tacit knowledge of consultants who charge by the hour. Founders either pay for a full consulting engagement before they know whether the idea is viable, or they read for a week and produce notes nobody can audit.

We wanted to compress the first pass without pretending to replace the authority. The output should be something a founder can take to a consultant, not something that pretends to be one.

### What it does

RegPath asks nine questions about the product: purpose, form, patient contact, energy delivery, operator, public claims, sterility, IVD use, and a plain-language description. A deterministic rule engine weighs those determinants, applies hard guards for implants and blood-screening IVDs, and produces seven claims:

1. Whether the product is likely regulated as a device at all.
2. The most likely class band.
3. The pathway and the competent authority.
4. The dossier checklist for that band.
5. An indicative end-to-end timeline.
6. The risks that usually sink a filing in that band.
7. The questions the founder must settle before filing.

Each claim carries a confidence level and the reasoning behind it. Then the tool stops. Every claim has to be accepted, edited or rejected by the founder before the brief can be exported. The export stays disabled until all seven are resolved. Rejected claims are printed in the brief as rejected, so they cannot quietly disappear.

### How we built it

The rule engine is plain JavaScript with weighted determinants and two hard guards, so it runs in the browser, costs nothing and works offline. The knowledge base is a local JSON file with the band definitions, dossier structures, timing ranges and recurring risks. No server, no database, no paid model.

A free model is optional. If the user wants a short generated narrative, they can point the tool at an OpenRouter free-tier model with their own key. That narrative is a labelled section, capped at 120 words, and it never carries the classification. Every model call is written into the audit trail, and the default configuration makes zero calls, which the interface states on the brief.

### Challenges we ran into

The hard part was not the interface, it was resisting the temptation to sound certain. A classification tool that answers confidently is more dangerous than one that refuses. We ended up rewriting the claims three times to separate what the rule engine can support from what only a reviewer can decide, and to move the uncertain parts into open questions instead of assertions.

The second challenge was the human checkpoint. A single "I agree" checkbox would have been easy and useless. Claim-level decisions meant designing states, edits, rejection semantics and an audit trail that survives into the artifact.

### Accomplishments we are proud of

- A working artifact that produces a reviewed brief with zero model calls and zero runtime cost.
- A checkpoint that is enforced in the interface: the export function refuses to run before every claim is resolved.
- A rejected claim stays visible in the brief instead of disappearing.
- An audit trail a judge can read: answers, decisions, model calls, cost.

### What we learned

Founders do not need a faster answer as much as they need a checkable one. Speed that produces an unverifiable classification just moves the cost to the consultant meeting. The design that survived was the slower one: fewer claims, more reasoning, and a mandatory decision on each.

### What's next

- Widen the calibration beyond software-led, non-implantable and IVD products, with validation per family rather than a translation.
- Turn the dossier checklist into a gap analysis once a founder uploads their test reports and quality system status.
- Add a reviewer mode for a regulatory consultant, so the founder's brief can be challenged before it becomes a filing plan.
- Keep the default path free. The moment it needs a paid model to be useful, it stops being useful to the founders it was built for.

## Links to add

- Public demo: https://zyf2492313716-cloud.github.io/regpath/
- Repository: https://github.com/zyf2492313716-cloud/regpath
- Demo video: <YouTube or Vimeo URL, still to record>
- Architecture diagram: https://github.com/zyf2492313716-cloud/regpath/blob/main/assets/architecture.svg

## Submission notes

- The project was built during the challenge period, starting from a blank repository.
- Runtime uses no paid model or credit at any point.
- The human checkpoint is visible in the demo and enforced in the code.
- Every tool and model used is declared in the AI Disclosure Statement.

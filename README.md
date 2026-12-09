# RegPath

A human-reviewed first pass on how a medtech product is likely regulated in China.

Built for the **AI Agents for Founders Challenge, HETIC 2026**.

Live demo: https://zyf2492313716-cloud.github.io/regpath/

## The problem

A founder with a new device idea has to answer four questions before spending money: is this a medical device at all, which class does it land in, who accepts the filing, and what has to be in the dossier. The answers live across a regulation, a classification catalogue, review guidelines and the unwritten experience of consultants. Assembling a first pass normally takes days of reading, and the output is usually a set of notes that nobody can audit later.

## What RegPath does

1. Asks nine determinants: purpose, form, patient contact, energy delivery, operator, public claims, sterility, IVD use, and a plain-language description.
2. Runs a deterministic rule engine that weighs those determinants and applies hard guards for implants and blood-screening IVDs.
3. Produces seven claims, each with a confidence level and the reasoning behind it: regulatory status, classification tier, pathway and authority, dossier checklist, indicative timeline, recurring risks, and open questions.
4. Stops at a human checkpoint. Every claim must be accepted, edited or rejected. The export button stays disabled until all seven are resolved.
5. Exports a markdown brief plus a JSON audit trail containing the answers, every decision, the model calls and the runtime cost.
6. Prints a seven-step run trace on the review page (intake, rule pass, catalogue search, conflict check, revision, brief, self-check) and a three-item pivot list naming what would move the band.

## Grounded in the catalogues

The rule engine is checked against the official NMPA catalogues, bundled into the page and searched offline:

- Medical device classification catalogue: 1,170 codes across all 22 subdirectories.
- IVD reagent catalogue, 2024 No. 58 announcement: 1,852 categories, codes `6840-xx-xxx`.

That is 3,022 entries in one BM25 index: about 85 ms to build, about 1 ms per query, no network call. Each run prints the three closest precedents with code, name and class, and says so when none of them sits in the band the engine chose. Method, limits and regression cases are in `docs/CATALOG.md`.

```bash
node test/catalog.mjs
node test/blind.mjs
```

## Why it is free at runtime

The default build makes **zero model calls**. The rule engine is a few kilobytes of JavaScript and the knowledge base is a local JSON file, so the tool works offline, costs nothing, and cannot burn a paid credit. A free model is optional: point it at an OpenRouter free-tier model if you want a short generated narrative, and every call is written into the audit trail. There is no paid tier, no subscription and no server.

## The human checkpoint

The checkpoint is not a disclaimer at the bottom of a page. It is a gate in the interface:

- Each claim is a separate card with its basis spelled out.
- Accept, edit and reject are explicit actions with a visible status.
- The export function refuses to run while any claim is unresolved.
- A rejected claim is still printed in the brief, marked as rejected, so it cannot quietly disappear.
- The audit trail records what was changed and when.

## Run it

No build step, no dependencies.

```bash
# from this folder
python3 -m http.server 8080
# then open http://localhost:8080
```

Or open `index.html` directly in a browser. Everything runs client-side.

## Repository layout

```
index.html            interface, four steps: landing, intake, review, brief
styles.css            visual system
data.js               knowledge base: bands, dossiers, timelines, pitfalls, questions
catalog.js            device catalogue index, 1,170 entries
ivd.js                IVD reagent catalogue index, 1,852 entries
retrieval.js          BM25 search over both catalogues
app.js                rule engine, claim builder, checkpoint, export
test/catalog.mjs      regression cases for catalogue matching
test/blind.mjs        held-out check against 22 real NMPA approvals
tools/                scrape and rebuild scripts for the catalogue files
assets/architecture.svg
docs/                 AI disclosure, time-saved report, human judgment, responsible AI,
                      reviewer panel record, Devpost project copy, demo script
```

## What it does not do

- It does not give a legal classification ruling. The output is a structured first pass; the current NMPA catalogue and a regulatory consultant remain the authority.
- It does not cover every product family. It is calibrated for software-led, non-implantable and IVD products, and it flags the cases it cannot resolve instead of guessing.
- It does not store anything. No product description leaves the browser.

## Development disclosure

The interface, rule engine, knowledge base and documents were drafted with an AI coding assistant, then reviewed and edited by the team. That assistance is declared in `docs/AI_DISCLOSURE_STATEMENT.md`, including the tools used and the fact that none of them run at inference time.

## License

MIT for the code. The regulatory summaries are informational and carry no warranty.

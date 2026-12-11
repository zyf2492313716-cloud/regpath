# AI Disclosure Statement

Project: RegPath
Challenge: AI Agents for Founders Challenge, HETIC 2026
Team: Yufeng Zhou, Yangzhou Fan, Leiluo Su, Xue Liu
Date: 2026-12-08
Contact: open an issue at https://github.com/zyf2492313716-cloud/regpath/issues

## 1. What runs at inference time

By default, nothing that could be called a model runs. RegPath ships a deterministic rule engine written in plain JavaScript plus a local JSON knowledge base. The nine intake answers are scored with fixed weights, two hard guards override the score for implants and blood-screening IVDs, and seven claims are assembled from static text. This path makes zero network requests, costs zero, and works with the browser offline.

An optional free model can be enabled in the settings dialog. When enabled, a single request goes to OpenRouter's free tier with the model the user selects, by default `meta-llama/llama-3.3-70b-instruct:free`. The model is asked for a maximum 120-word plain-language orientation for the founder. It does not produce the classification, the dossier list, the timeline or the risk list. Those stay deterministic.

No paid model, paid credit, premium subscription, trial credit or sponsored quota is used at runtime, in the demo, or during judging. If a judge opens the public link and never touches the settings dialog, the tool performs no inference at all.

## 2. What was used during development

Development assistance: Doubao Work, an AI agent environment, was used to draft the interface, the rule engine, the knowledge base and these documents. The team reviewed the output, corrected regulatory wording, and owns every claim that ships.

Reference material: the challenge starter kit from Devpost, the public summary of the Medical Devices Supervision and Administration Regulation (State Council Order No. 739), the NMPA classification rules and catalogue structure, and the registration and record filing measures. No paid database, no proprietary regulatory subscription and no scraped paid content was used.

Development tools: a text editor, a browser, Python's standard library for a local static server, and Chrome DevTools for testing. No paid IDE licence, no paid API key.

## 3. Human oversight

Every generated claim passes a mandatory checkpoint before export. The claimant is the founder using the tool, not the model. Accept, edit and reject are recorded per claim with a timestamp. The export function is disabled until all seven claims are resolved. A rejected claim is printed in the brief as rejected, so it cannot silently vanish. The audit trail is downloadable as JSON.

## 4. Data handling

No analytics, no cookies, no third-party scripts, no server. The product description stays in the browser tab. If the optional free model is enabled, the product name and the description are sent to OpenRouter by the user's own choice, with the user's own key; the interface says so before the switch is turned on. Keys are kept in memory for the session and are never written to the repository, the brief or the audit trail.

## 5. Cost declaration

Runtime cost: 0. Model calls in the default configuration: 0. Paid credits consumed: 0. The brief prints the actual model-call count and cost line so a judge can verify the claim rather than trust it.

## 6. Limits we are declaring up front

The output is a structured first pass, not a legal classification ruling. It is calibrated for software-led, non-implantable and IVD products, and it raises boundary flags instead of guessing when a case falls outside that calibration. The current NMPA catalogue and a qualified regulatory consultant remain the authority.

## 7. Statement

Every model and tool that touches this project is listed above. Nothing paid or undeclared is used at inference time. If the optional free model is enabled during judging, its name and the call count appear in the exported audit trail.

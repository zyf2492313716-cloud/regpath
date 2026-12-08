# Responsible AI

Project: RegPath
Challenge: AI Agents for Founders Challenge, HETIC 2026
Prepared: 2026-12-08

## 1. Data

RegPath collects no account, no email and no telemetry. The product description and the nine answers live in the browser tab and are discarded when the tab closes. There is no server to store them, no analytics script and no third-party tag.

If the optional free model is enabled, the product name and description are sent to OpenRouter, by the user's own action, with the user's own key. The interface states this before the switch is used. With the default configuration the tool makes zero network requests, which can be verified in the browser network panel during judging.

## 2. Privacy

- No personal data is requested. The brief is about a product, not a patient.
- No patient data should be entered. The intake asks what the product does, not who it is used on.
- Keys stay in memory for the session. They are never written into the brief, the audit trail or the repository.
- The repository contains no credentials. The demo video and the exported workflow contain none either.

## 3. Limits we state rather than hide

- It is a first pass, not a classification ruling. The current NMPA catalogue and the accepting authority override it.
- It is calibrated for software-led, non-implantable and IVD products. Implants and blood-screening IVDs are pushed to the highest tier by hard guards, but the dossier details for those cases are deliberately coarse.
- Timelines are experience ranges, not statutory commitments, and they are labelled low confidence for that reason.
- It does not know the founder's actual test reports, clinical data or quality system status, so the dossier is a checklist rather than a gap analysis.
- It covers the Chinese regulatory pathway only.

## 4. Bias

- **Jurisdiction bias.** The tool encodes one jurisdiction. A founder outside China may read the structure as universal. Mitigation: the brief names the authority and the regulation on every pathway claim.
- **Language bias.** The interface is English while the source material is Chinese. Regulatory terms are glossed in parentheses where the Chinese term matters, but nuance can be lost in translation. Mitigation: the source list is printed in the brief so a reader can go to the original.
- **Size bias.** The calibration assumes a founder with limited regulatory staff. A company with an in-house RA team will find the brief shallow, which is acceptable for the intended user but worth stating.
- **Recency bias.** Classification practice shifts with catalogue updates. The knowledge base is a static snapshot; the brief tells the reader to confirm against the current catalogue.

## 5. Failure cases

- **Wrong band.** The most consequential failure. Mitigation: confidence labels, written basis, boundary flags and a mandatory per-claim decision. The tool never presents a class as settled.
- **Over-confident timeline.** Mitigation: labelled low confidence and described as a range, not a date.
- **Checkbox compliance.** A user clicking accept seven times without reading. Mitigation: claim-level decisions, visible basis, and rejected claims staying in the artifact. This cannot be fully prevented, and we say so.
- **Model hallucination in the optional narrative.** Mitigation: the narrative is a separate section, capped at 120 words, and never carries the classification. It is labelled as model-generated.
- **Prompt injection through product description.** The description is only echoed and summarised, never executed as instruction. The deterministic engine ignores free text for scoring.

## 6. Misuse and abuse

The tool is not designed for, and should not be used for, filing decisions without professional review. Using it to argue with an authority, or to market a product as "pre-cleared", would be misuse. The brief's disclaimer and open-questions section are written to make that misuse harder, but the real control is the human checkpoint.

## 7. Accessibility and frugality

- No account, no paywall, no credit card.
- Runs on a static host, works on a phone-sized screen, and needs no model to function.
- The whole artifact is a few dozen kilobytes, so it works on a slow connection.
- A founder without a regulatory budget is exactly who this is for, which is why the default path costs nothing.

## 8. What we would monitor if this went further

- Rate of edits and rejections per claim type, as a signal of where the rule engine is wrong.
- Cases where the reviewer's band differs from the tool's band, which is the most valuable correction data.
- Time spent at the checkpoint, as a proxy for whether people are reading.
- Any jurisdiction expansion, which would require its own validation rather than a translation of this one.

## 9. Statement

The tool is honest about being a first pass. It is free at runtime, it stores nothing, it shows its reasoning, and it refuses to produce a finished document until a person has decided on every claim.

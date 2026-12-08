# Time-Saved Report

Project: RegPath
Challenge: AI Agents for Founders Challenge, HETIC 2026
Prepared: 2026-12-08

## 1. The task being measured

One concrete founder task: produce a first-pass answer to four questions for a new medtech product.

- Is this product regulated as a medical device in China?
- Which class band does it most likely fall into?
- Which authority accepts the filing or registration, and through which pathway?
- What has to be in the dossier, how long does it take, and where does it usually go wrong?

The deliverable is a written brief that a founder can take to a regulatory consultant, not a filing.

## 2. Baseline process, done by hand

The baseline is the same task performed without the tool, in the way a founder normally does it:

1. Read the intended-use wording and decide whether the product is in scope.
2. Search the classification catalogue for a comparable product.
3. Read the relevant articles of the supervision regulation and the registration measures.
4. Identify the competent authority and the pathway.
5. Assemble the dossier list for that band from review guidance.
6. Estimate a timeline from public review timelines and consultant commentary.
7. Write the brief and note the open questions.

Baseline is measured with a stopwatch, start at step 1 and stop when the written brief is finished. Searching, reading and note-taking all count.

## 3. Agent process

1. Answer nine determinants in the interface.
2. Read seven claims at the human checkpoint and accept, edit or reject each.
3. Export the brief and the audit trail.

Model calls in the measured configuration: zero. The rule engine is deterministic.

## 4. What is already measured

Measured on 2026-12-08 during the build, in a browser session on a 2021 MacBook Air:

- Rule engine computation per brief: under 50 milliseconds.
- Interface step from submission to the review screen: 1.1 seconds, a deliberate pacing delay, not computation.
- Claims produced per brief: 7.
- Model calls in the default configuration: 0.
- Runtime cost: 0.
- Network requests during a full session with the free model switched off: 0.

## 5. Pilot results

The pilot protocol is two external testers per case, none from the team, each doing the baseline by hand once and the agent run once, on different products to avoid learning effects. The table is filled after those sessions.

| Case | Product | Baseline, minutes | Agent, minutes | Time saved | Notes |
|---|---|---|---|---|---|
| P1 | Wearable single-lead ECG patch, AF flagging, clinician confirms | pending | pending | pending | Software plus hardware, Class II hypothesis |
| P2 | Sterile wound dressing, single use | pending | pending | pending | Low-complexity control case |
| P3 | Reagent kit for blood screening | pending | pending | pending | Hard guard case, expected Class III |

We are deliberately not publishing a headline number before the sessions run. An invented saving would be worse than an unfinished table, and the judges can rerun the protocol themselves.

## 6. What the pilot is expected to show, and why

The manual process is dominated by reading and cross-referencing, not by typing. The agent does not remove the reading; it removes the search, the cross-referencing and the blank-page problem. The realistic gain is therefore the difference between assembling a brief from scratch and verifying a brief that already exists, which is a smaller multiple than a marketing page would claim.

Two effects are worth watching in the sessions:

- Anchoring. A reviewer who sees a plausible classification may accept it without checking, which is the main risk of any drafting tool. The checkpoint design tries to counter this by forcing a decision per claim and by printing rejected claims in the final brief.
- Recovery cost. If a claim is wrong, the reviewer has to correct it, and a badly wrong claim can cost more time than it saved. The edit path exists for exactly this case, and the audit trail records it.

## 7. Cost side of the ledger

- Model cost per brief: 0.
- Hosting: static files on a free tier, 0.
- Time to first brief: one intake form, no account, no onboarding call.
- Time to verify a brief: the checkpoint is the verification, and it is counted in the agent column above.

## 8. Reproducing the measurement

1. Open the public link, or run `python3 -m http.server` locally.
2. Run the baseline on a product with a stopwatch and a blank document.
3. Run the same product through the tool, stopwatch from the first answer to the exported brief.
4. Record both numbers in the table above.

The protocol is short on purpose. A time claim that cannot be reproduced by a judge in twenty minutes is not worth making.

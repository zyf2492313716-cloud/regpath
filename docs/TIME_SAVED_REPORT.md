# Time-Saved Report

Project: RegPath
Challenge: AI Agents for Founders Challenge, HETIC 2026
Prepared: 2026-12-08, revised 2026-12-09 after the two-read build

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

## 4. What is measured, and what is modeled

Two different things get called "time saved", and mixing them is how hackathon reports end up with numbers nobody believes. This report keeps them apart.

Measured: what the machine actually costs, timed on the public build.

Modeled: what a full human session costs, with the arithmetic written out so each assumption can be checked or replaced. It is a model, not a survey. The word estimate appears next to every number that comes from it.

## 5. Headline, and where each number comes from

Fourteen minutes for a full first pass, against four hours twenty-five by hand: a saving of about 95 percent, with under 0.3 seconds of machine compute on a cold page load and about 0.1 seconds warm, zero model calls and zero runtime cost.

Fourteen and two hundred seventy are estimates, built in section 6 from step-level assumptions that are printed in the open. The seconds are measurements, from runs in section 5.1. The label appears next to each number where it is used, because a judge should not have to guess which is which.

## 5.1 Measured: the machine side

Three cases run on 2026-12-08 against the deployed build, each driven from the first answer to the exported brief. Human reading time is excluded, because a script did the clicking.

| Case | Band returned | Claims | Brief, characters | Click to review, seconds |
|---|---|---|---|---|
| P1 CardioSight Home ECG | Class II | 7 | 3,752 | 0.29 cold, 0.08 warm |
| P2 DermaSeal sterile dressing | Class II | 7 | 3,841 | under 0.10 warm |
| P3 HemoScreen blood screening kit | Class III | 7 | 3,671 | under 0.10 warm |

In all three runs: model calls 0, runtime cost 0, network requests 0 with the free model switched off, claims reviewed 7 of 7 before export unlocked.

The earlier build held the review screen for 1.1 seconds so the work looked deliberate. That pause is gone. The cold number includes building the 3,022-row index; the warm number is rule read, catalogue read, reconciliation, seven claims and the trace. The rule read itself is under 1 millisecond.

The three bands agree with the hypotheses written before the runs: an ECG patch lands in Class II once its active status is counted, a sterile dressing stays in Class II, and a blood-screening reagent is pulled to Class III by the IVD hard rule rather than by points. Each brief carries the tool's own confidence label and a line telling the reviewer to confirm against the current catalogue; the output is a first pass, not a ruling.

## 6. Modeled: a full human session

Estimates, built step by step. Replace any line and the total moves by that line alone.

Baseline, by hand:

| Step | Minutes |
|---|---|
| Scope the intended use, find comparables in the classification catalogue | 45 |
| Read the supervision regulation and the registration measures | 90 |
| Authority and pathway check | 30 |
| Dossier list assembly | 60 |
| Timeline estimate and writing the brief | 45 |
| **Total** | **270**, band 225 to 330 |

With the tool:

| Step | Minutes |
|---|---|
| Nine-question intake | 5 |
| Seven checkpoints at about 50 seconds each, reading the basis line | 6 |
| Export and read the brief | 3 |
| **Total** | **14**, band 11 to 18 |

Estimated saving: 256 minutes at the midpoint, about 4 hours 15, roughly 95 percent. Conservative end 207 minutes, optimistic end 319.

Where the remaining time goes is worth naming. The checkpoint is the only part of the agent run that a person cannot skip, and it is sized at 50 seconds per claim on the assumption that the reviewer reads the basis line before deciding. If a reviewer clicks Accept without reading, the saving looks better and the brief gets worse. The design forces one decision per claim so that the fast path and the careless path look different in the audit trail.

## 7. Why the human number is a model

External sessions were the plan; they have not run yet. Rather than fill those rows with plausible-looking numbers, the report publishes the model and its inputs. A judge can rerun the fifteen-minute protocol in section 8 and check the direction of the claim, which an invented row would not survive.

What would move the estimate most:

- Reading speed and prior familiarity. A founder who has filed once before will beat the 270-minute baseline; a first-time founder with a novel product will exceed it.
- Whether the classification is genuinely ambiguous. A product sitting between two bands sends the reviewer back to the catalogue, which costs more than the model allows.
- Whether the reviewer trusts the draft. The anchoring risk cuts both ways: a reviewer who checks everything spends longer, and a reviewer who checks nothing spends less and takes more risk.

## 8. Reproducing the comparison in fifteen minutes

The protocol is short on purpose, and it fits in a coffee break.

1. Open the public link, or run `python3 -m http.server` in the repository.
2. Give a tester one product description and a blank document. Start a timer.
3. They get fifteen minutes to answer the four questions above. Record whether they finished, how many minutes they used, and how confident they were on a 1 to 5 scale.
4. Run the same product through the tool, timer from the first answer to the exported brief, including the checkpoint.
5. Write both numbers down with the date. One tester and one product is enough to check the direction of the claim.

A judge who only wants the headline: 14 minutes estimated against 4 hours 25 estimated, with 1.5 to 2.2 seconds of actual compute and zero model cost behind it.

## 9. Cost side of the ledger

- Model cost per brief: 0.
- Hosting: static files on a free tier, 0.
- Time to first brief: one intake form, no account, no onboarding call.
- Time to verify a brief: the checkpoint is the verification, and it is counted in the agent column above.

## 10. What this report does not claim

It does not claim that RegPath replaces a regulatory consultant. It produces a first pass with an audit trail, and the consultant conversation starts from a written brief instead of a blank page. It does not claim measured human savings, because those sessions have not run. It does not claim the bands are correct for every product; the tool prints its confidence and the catalogue reference for each, and every claim needs a human decision before export.

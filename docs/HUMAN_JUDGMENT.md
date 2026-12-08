# Human Judgment Design

Project: RegPath
Challenge: AI Agents for Founders Challenge, HETIC 2026
Prepared: 2026-12-08

## 1. Where the human sits

The human sits between the analysis and the artifact, and the artifact cannot exist without them. RegPath produces seven claims. Each claim is a separate card with its confidence level and the reasoning that produced it. The user must accept, edit or reject every claim before the export button unlocks. There is no "approve all" shortcut and no default state that counts as consent.

This is a deliberate inversion of the usual flow. Most drafting tools produce a document first and put a disclaimer at the bottom. RegPath produces a set of assertions that are not usable until a person has taken a position on each one.

## 2. What the checkpoint gates

- The markdown brief cannot be generated.
- The audit trail cannot be generated.
- Nothing can be copied out of the review screen as a finished artifact.

The gate is enforced in the interface, not in the copy: the export handler checks the number of resolved claims before it runs, and it is disabled visually until the count matches the total.

## 3. The three decisions, and what each means

**Accept.** The reviewer has read the claim and its basis and agrees to carry it into the brief with their name on the decision.

**Edit.** The reviewer rewrites the claim, usually because the intended-use wording is different from what the tool assumed. The edited text replaces the generated text in the brief, and the decision is recorded as edited rather than accepted, so a reader can tell the difference.

**Reject.** The reviewer says the claim is wrong or not applicable. The claim is still printed in the brief, prefixed as rejected, and moved into the open items. It is not deleted, because a disappeared claim cannot be argued with later.

Rejection is the important one. A tool that only lets you approve trains people to approve. A tool that makes rejection cheap, visible and permanent in the record keeps the judgment where it belongs.

## 4. Why claim level, not document level

A single "I have read this" checkbox at the bottom measures compliance, not judgment. The failure that matters here is a plausible but wrong classification being carried into a filing conversation. Claim-level decisions force the reviewer to look at the classification, the pathway, the dossier, the timeline and the risks separately, because they fail for different reasons. A wrong timeline is a planning problem; a wrong class is a capital-allocation problem.

## 5. What the tool does when it is unsure

- Confidence is printed on every claim, and it is not decorative: the timeline claim is marked low because it is an experience range, not a statutory commitment.
- Boundary flags are raised for cases the calibration does not cover, such as algorithm-driven clinical output, lay operation, sterile supply and unsettled claims.
- Open questions are a claim in their own right, so the reviewer has to decide whether the question list is complete before the brief ships.
- The final disclaimer names the authority that overrides the tool.

## 6. Failure modes and how the design handles them

**Anchoring.** A reviewer may accept a plausible claim without checking. Mitigation: each claim carries its basis, not just its conclusion; the confidence badge invites skepticism; the edit path is one click away.

**Wording drift.** The founder changes the intended use after generating the brief. Mitigation: the intake sentence is echoed at the top of the brief, and the open questions include the intended-use sentence to finalise.

**Model drift.** If a free model is enabled, its narrative could contradict the deterministic claims. Mitigation: the model is asked for orientation only, its output is a separate labelled section, and the classification never depends on it.

**Silent omission.** A rejected claim could vanish. Mitigation: rejected claims are printed as rejected, and the audit trail keeps the decision.

## 7. What the human does not get to skip

The checkpoint is the only path to the artifact, but it is not a substitute for the authority. The brief says plainly that classification depends on the current NMPA catalogue and on intended-use wording the founder has not finalised. The open-questions claim exists to hand the founder a specific list for a regulatory consultant rather than a false sense of completion.

## 8. Evidence

Tested on 2026-12-08: a full session with seven claims leaves the export disabled at 0 of 7 and enables it only at 7 of 7. Editing a claim changes the exported text and the audit entry. Rejecting a claim keeps it in the brief with a rejected prefix.

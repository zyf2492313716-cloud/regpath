# Merry Shipmas 分发文案（英文，可直接复制）

更新：2026-12-09。三处都指向 https://zyf2492313716-cloud.github.io/regpath/

---

## 1. Show HN

**Title**

Show HN: RegPath – a China NMPA pathway brief from nine questions

**Body**

I keep meeting founders who can describe a device in one sentence and cannot say which Chinese class it lands in, who accepts the filing, or what the dossier has to contain. That gap costs them weeks, and usually a rewrite of the intended-use sentence.

RegPath asks nine questions about intended use, form, body contact, energy source, users, claims, sterility, IVD use and where the manufacturer is based. Imported products route to NMPA through a local agent rather than the provincial authority. It returns a likely class, the competent authority, a dossier checklist, an indicative timeline and the questions to settle before filing.

Two choices worth arguing about:

- No model call by default. A deterministic rule engine, so the same answers always give the same brief, it runs offline, and it costs nothing. An optional key can add a generated narrative; every call is logged.
- A human checkpoint. Seven claims, each accepted, edited or rejected, with export locked until the last one is resolved. Rejected claims stay in the brief as open items instead of disappearing.

Every run also searches the two NMPA catalogues offline (1,170 device codes and 1,852 IVD categories) and prints the three closest precedents next to the class it chose. When none of them sits in that class, the brief says so.

What is weak, and I would rather be told than congratulated: the rule weights are my judgement rather than a published method; the clinical evaluation exemption path is coarse; catalogue names are left in Chinese; and this is a first pass, not regulatory or legal advice.

If you have taken a device through NMPA, I would like to know where it is wrong.

https://zyf2492313716-cloud.github.io/regpath/

---

## 2. r/medicaldevices

**Title**

I built a free NMPA first-pass tool as a grad student. Looking for RA people to break it

**Body**

Not a vendor, not selling anything. I am a master's student in Shanghai, and I kept watching early founders ask the same four questions: is this a device, which class, who accepts the filing, what goes in the dossier. The answers are public but scattered across a regulation, two catalogues and a set of review guidelines.

So I built a browser tool that turns nine intended-use answers into a structured brief: likely class, authority, dossier checklist, timeline, risks and the open questions. It searches the device and IVD catalogues offline and prints the closest precedents with their codes.

It does not call an LLM by default. That was deliberate: a hallucinated device class is worse than no answer, so the reasoning comes from explicit rules, and every claim has to be accepted, edited or rejected by the person using it before the brief can export.

Where I expect it to be wrong, and where I would value a correction from someone who has filed:

1. Implant and blood-screening IVD guards. They are hard-coded and blunt.
2. The clinical evaluation exemption logic. It points at the catalogue but does not really reason about equivalence.
3. Software and cybersecurity research materials for Class II and III.
4. Whether the class bands map cleanly onto how provincial centres actually review.

No signup, nothing uploaded, no email capture.

https://zyf2492313716-cloud.github.io/regpath/

If the mods read this as self-promotion, tell me and I will take it down; I am after criticism, not traffic.

---

## 3. LinkedIn

**Body**

Most founders I meet can describe their device in one sentence and cannot answer the next three: which NMPA class it lands in, who accepts the filing, and what the dossier has to contain.

I built RegPath to answer those three before the next version gets built. Nine questions about intended use, and it returns a likely class, the authority, a dossier checklist, an indicative timeline, and the questions to settle before filing. It also searches both NMPA catalogues offline and shows the closest precedents, including the cases where they disagree with the class it chose.

One correction worth mentioning: an ECG patch I ran through it first came out as Class III. Rewriting the power question moved it to Class II. That change is recorded in the tool's own calibration log, because a first pass that hides its revisions is not worth trusting.

No login, no model call by default, nothing uploaded. It is a first pass, not regulatory advice.

I would rather have ten regulatory affairs people tell me where this is wrong than a hundred likes. If you have taken a device through NMPA, it is here: https://zyf2492313716-cloud.github.io/regpath/

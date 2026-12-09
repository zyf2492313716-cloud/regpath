# Catalogue check: method, coverage, limits

RegPath ships the NMPA medical device classification catalogue inside the page and searches it offline. This note records where the data came from, how the match works, and what it cannot do.

## Source and shape

Scraped on 9 December 2026 from the public catalogue browser at app.nidc.org.cn. The browser paginates ten rows at a time; 270 pages returned 1,703 rows across all 22 subdirectories, from 01 active surgical devices to 22 clinical laboratory instruments.

Rows carry the subdirectory, level-one and level-two headings, product description, intended use, examples of product names, and the management class. Codes are rebuilt as `sub-l1-l2`, for example `07-03-01` for 心电测量、分析设备. Deduplicating on code plus name leaves 1,170 entries in `catalog.js`, about 455 KB, with descriptions truncated at 240 characters, intended use at 200 and examples at 150.

A second file, `ivd.js`, holds the IVD reagent catalogue published as NMPA announcement 2024 No. 58, effective 1 January 2025. Its attachment is a 191-page Word document with 1,852 rows in 25 first-level categories; codes are shown as `6840-cat-item`, for example `6840-01-127` for 人类免疫缺陷病毒（HIV）抗原检测试剂. Rows whose text ran together on one line are split at the next code boundary, so the parsed count matches the 1,852 stated in the announcement. Together the two files are about 1 MB and 3,022 entries.

## Matching

Tokenisation is character bigrams inside whitespace and punctuation boundaries, plus ASCII words. Stop words such as 器械 and 设备 are dropped; generic terms such as 诊断, 治疗, 监护, 无菌, 家用 and 贴片 are kept out of the scoring pass when more specific terms exist, because otherwise short generic entries win every query.

Scoring is BM25 with k1 1.2 and b 0.75. Product names count four times, examples twice, intended use twice, description once. A small alias table maps 敷贴 to 敷料 and 创面 to 伤口. A synonym pass rewrites clinical phrasing into catalogue wording before tokenising, for example 心电图 to 心电, 血糖 to 葡萄糖, 人工智能 to 算法 软件, 输血 to 血液 血型. Matches on the printed product name get a bonus over matches scattered through the description, so a reagent named 葡萄糖检测试剂 outranks a row that merely mentions glucose. The engine returns the top three entries and prints a warning when none of them sits in the band the rule engine chose; when one does match, the note names it and flags the entries that run higher.

Cost: about 0.25 s to build the index once for all 3,022 entries on a cold page load, about 1 ms per query after that, and under 1 ms for the rule read, in the browser, with no network call.

## Two reads, one decision

The first build used a weighted sum and a catalogue lookup as two separate outputs. It could print a band and a set of precedents that disagreed, then leave the founder to resolve the gap. The second build makes the disagreement part of the classification.

The rule read weighs the nine answers and applies hard triggers for implants, blood screening, infectious or genetic IVD markers, and active treatment devices that act inside the body. The catalogue read takes the nearest precedent and asks whether the top three agree. A reconciliation step takes the higher class only when the description carries a high-risk term (implant, catheter, balloon, stent, occluder, contact lens, injection needle, dialysis, laser, ozone, ablation, navigation, imaging, assisted diagnosis). Otherwise the rule read stands and the difference is printed. A follow-up pair can still move the result, and every step is written into the trace on the review page.

This is conservative by design: a first pass should not under-class a product. It also means the tool can be wrong upward. The high-pressure contrast injector case is one: the catalogue puts two nearby entries in Class III, the registration is Class II, and the reconciliation keeps Class II because the description carries no high-risk term.

## Regression cases

| Product | Engine band | Catalogue match |
| --- | --- | --- |
| Single-lead ECG patch, 14-day wear | II | 07-03-01 心电测量、分析设备 |
| Sterile wound dressing | II | 14-10-01 创面敷贴 |
| Blood-screening reagent (HIV, hepatitis B, syphilis) | III | 6840-01-127 人类免疫缺陷病毒（HIV）抗原检测试剂 |
| Dental implant | III | 17-08-01 牙种植体 |
| Intraocular lens | III | 16-07-01 人工晶状体 |
| AI-assisted diagnostic software | III | 21-01-01 放射治疗计划系统软件 |
| Blood glucose reagent | II | 6840-09-001 葡萄糖检测试剂 |

`node test/catalog.mjs` runs all eight and exits non-zero on a miss.

## Limits

- Device and reagent catalogues are separate documents with separate code systems. Both are indexed, but the tool shows which code family a precedent comes from; a 6840 code is a reagent, a 22-01 code is the instrument that runs it.
- The IVD file is the 2024 catalogue parsed from a Word attachment, not a database. Merged lines are recovered by code boundaries, but a row broken without a code boundary would still be missed. The eight-case suite covers one product in each of the main families, not every code.
- Codes and classes reflect the catalogue as published. Later adjustment notices are not applied; the tool points at the precedent, it does not rule on the current entry.
- Matching is lexical. A product described in words the catalogue does not use will retrieve weak precedents, and the page will show the weak match rather than invent one.
- Chinese only. English descriptions are mapped through a short vocabulary, not translated.
- The catalogue check supports the human decision. It does not replace it.

## Refreshing

`tools/scrape_catalogue.py` re-runs the crawl and rewrites `/tmp/catalog.jsonl`; `tools/build_catalog.py` rebuilds `catalog.js` from that file. Both are kept in the repo so the data can be refreshed without hand editing.

## End-to-end check, not just lookup

The name-only blind check above tests retrieval. It does not test whether nine answers plus a description reach the right class. A second harness, `test/e2e.mjs`, encodes all nine answers for 22 real products from the November and December 2025 approval notices, runs the same rule read and catalogue read as the page, and compares the output with the certificate class.

On 9 December 2026 the 22-case set scored 22 of 22. That set was used while the two-read policy was written, so it is a development set, not a clean hold-out. A second set of 17 products from the 17 December notice was then encoded the same way. The first pass scored 16 of 17; the one miss was a surgical navigation system whose description contained no term the rule read recognised. Adding navigation and assisted-diagnosis terms to the high-risk list fixed it, which means that set is now a regression check too, not an unbiased estimate. Current result: 17 of 17.

The limits are plain. The nine answers were encoded by the author from the product name and the public intended-use sentence, not by an independent regulatory reviewer. The classes come from the registration certificate number. Both sets are small. The useful claim is narrower than a validation study: with the same inputs the page reaches the certificate class on these 39 products, and the misses that remain are listed rather than averaged away.

## A third set, run once with the rules frozen

The 17-case set was followed by a 25-case set drawn from the 17 December notice and picked before the rules were touched: products not used in either earlier set, all nine answers encoded the same way. The expected class is not an author judgment: it is read from the registration certificate number, where the digit after the four-digit year is the class. The authored part is the nine answers and the one-line description. With the policy frozen, 21 of 25 matched the certificate class. The four misses were a precision-filter infusion set, a von Willebrand factor assay, a free protein S assay and a high-flow warmed-fluid tubing set. Each was a category the rule read did not name, not a retrieval failure.

Three narrow additions followed: precision-filter and warmed-fluid tubing as invasive Class III categories, and von Willebrand factor, protein S, protein C and antithrombin as Class III IVD markers. The same 25 cases then scored 25 of 25. That makes the set a regression check as well, not a clean hold-out. The clean set came from the 10 December lists and is recorded below; the honest headline for this set stays 21 of 25 on first pass, not 25 of 25.

## A clean post-fix set, 24 of 24

On 10 December 2025 two official lists were published: NMPA approved 66 device and IVD certificates, and Shanghai approved 35 Class II devices. The class is again read from the certificate number, not assigned. A 24-case set was drawn before the first run, 12 Class II from Shanghai and 12 Class III from NMPA. With the rules as they stood, 19 of 24 matched. The five misses were a single-use external fixation frame, a distal access catheter, a prostate vaporisation resectoscope, a single-use high-frequency cutting knife and a peripheral micro-guidewire. The fix was two narrow rules: one for the four intravascular or active-cut categories and one for an external frame without an implant.

A second 24-case set was then drawn from the remaining rows of the same two lists and was not used for any fix. With the rules frozen it scored 24 of 24 on the first pass. That is the clean post-fix check this project can honestly offer. It is not a random sample, the nine answers are still author-encoded, and no independent regulatory reviewer has audited them. The test is `test/fresh2.mjs`; the first set is `test/fresh.mjs`.

## Blind check on real registrations

The regression set above is small and was written while tuning, so it proves little on its own. A second set was built from NMPA approval notices published in November and December 2025, taking 22 real product names and their registration numbers. The digit after the year in a registration number gives the class: 2 for Class II, 3 for Class III. These names were held out and the index was not tuned on them.

`node test/blind.mjs` runs the 22 names through the same search and compares the class of the top results with the certificate class. Result on 9 December 2026: the certificate class appears in the top three for 22 of 22 names, and in the top one for 18 of 22. The four top-one misses still carry the right class in the top three and come from loosely worded names such as 血糖试纸 and 总前列腺特异性抗原测定试剂盒, where a neighbouring reagent with a similar active substance outranks the exact row.

This is a name-only check. It does not measure class prediction from a founder's description and nine answers, only whether the catalogue lookup puts the right class in front of the reviewer. The next step, still open, is the same check with full descriptions and a second reviewer.

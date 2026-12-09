# Catalogue check: method, coverage, limits

RegPath ships the NMPA medical device classification catalogue inside the page and searches it offline. This note records where the data came from, how the match works, and what it cannot do.

## Source and shape

Scraped on 9 December 2026 from the public catalogue browser at app.nidc.org.cn. The browser paginates ten rows at a time; 270 pages returned 1,703 rows across all 22 subdirectories, from 01 active surgical devices to 22 clinical laboratory instruments.

Rows carry the subdirectory, level-one and level-two headings, product description, intended use, examples of product names, and the management class. Codes are rebuilt as `sub-l1-l2`, for example `07-03-01` for 心电测量、分析设备. Deduplicating on code plus name leaves 1,170 entries in `catalog.js`, about 455 KB, with descriptions truncated at 240 characters, intended use at 200 and examples at 150.

A second file, `ivd.js`, holds the IVD reagent catalogue published as NMPA announcement 2024 No. 58, effective 1 January 2025. Its attachment is a 191-page Word document with 1,847 parsable rows in 25 first-level categories; codes are shown as `6840-cat-item`, for example `6840-01-127` for 人类免疫缺陷病毒（HIV）抗原检测试剂. Five rows whose text wrapped across lines were left out rather than guessed. Together the two files are about 990 KB and 3,017 entries.

## Matching

Tokenisation is character bigrams inside whitespace and punctuation boundaries, plus ASCII words. Stop words such as 器械 and 设备 are dropped; generic terms such as 诊断, 治疗, 监护, 无菌, 家用 and 贴片 are kept out of the scoring pass when more specific terms exist, because otherwise short generic entries win every query.

Scoring is BM25 with k1 1.2 and b 0.75. Product names count four times, examples twice, intended use twice, description once. A small alias table maps 敷贴 to 敷料 and 创面 to 伤口. The engine returns the top three entries and prints a warning when none of them sits in the band the rule engine chose; when one does match, the note names it and flags the entries that run higher.

Cost: under 0.1 s to build the index once for all 3,017 entries, about 1 ms per query, in the browser, with no network call.

## Regression cases

| Product | Engine band | Catalogue match |
| --- | --- | --- |
| Single-lead ECG patch, 14-day wear | II | 07-03-01 心电测量、分析设备 |
| Sterile wound dressing | II | 14-10-01 创面敷贴 |
| Blood-screening reagent (HIV, hepatitis B, syphilis) | III | 6840-01-127 人类免疫缺陷病毒（HIV）抗原检测试剂 |

`node test/catalog.mjs` runs these three and exits non-zero on a miss.

## Limits

- Device and reagent catalogues are separate documents with separate code systems. Both are indexed, but the tool shows which code family a precedent comes from; a 6840 code is a reagent, a 22-01 code is the instrument that runs it.
- The IVD file is the 2024 catalogue. Reagent rows parsed from a Word attachment, not a database, so the five dropped rows are a known and stated gap.
- Codes and classes reflect the catalogue as published. Later adjustment notices are not applied; the tool points at the precedent, it does not rule on the current entry.
- Matching is lexical. A product described in words the catalogue does not use will retrieve weak precedents, and the page will show the weak match rather than invent one.
- Chinese only. English descriptions are mapped through a short vocabulary, not translated.
- The catalogue check supports the human decision. It does not replace it.

## Refreshing

`tools/scrape_catalogue.py` re-runs the crawl and rewrites `/tmp/catalog.jsonl`; `tools/build_catalog.py` rebuilds `catalog.js` from that file. Both are kept in the repo so the data can be refreshed without hand editing.

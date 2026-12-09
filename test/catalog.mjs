import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
global.window = global;
eval(fs.readFileSync(path.join(root, "catalog.js"), "utf8"));
eval(fs.readFileSync(path.join(root, "ivd.js"), "utf8"));
eval(fs.readFileSync(path.join(root, "retrieval.js"), "utf8"));

const cases = [
  ["心电 贴片 监护 体表 有源 家用 疾病 诊断", "07-03-01"],
  ["敷料 无菌 伤口 手术 治疗 临床 疾病", "14-10-01"],
  ["血液 筛查 体外诊断 血型 分析仪器 试剂", "22-01-01"],
  ["人类免疫缺陷病毒 HIV 艾滋 血液 筛查 试剂 病原体 体外 诊断", "6840-01-127"],
  ["口腔 种植体 植入 手术", "17-08-01"],
  ["眼科 人工晶体 植入", "16-07-01"],
  ["人工智能 辅助诊断 软件 算法", "21-01-01"],
  ["血糖 葡萄糖 检测 试剂", "6840-09-001"],
];

let failed = 0;
for (const [query, expect] of cases) {
  const hits = RegPathCatalog.search(query, 3).map((x) => x.c);
  const ok = hits.includes(expect);
  if (!ok) failed++;
  console.log((ok ? "PASS" : "FAIL") + "  " + expect + "  top3=" + hits.join(", "));
}
console.log(failed ? failed + " case(s) failed" : "all cases passed");
process.exit(failed ? 1 : 0);

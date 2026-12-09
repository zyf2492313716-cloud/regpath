import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
global.window = global;
eval(fs.readFileSync(path.join(root, "data.js"), "utf8"));
eval(fs.readFileSync(path.join(root, "catalog.js"), "utf8"));
eval(fs.readFileSync(path.join(root, "ivd.js"), "utf8"));
eval(fs.readFileSync(path.join(root, "retrieval.js"), "utf8"));
eval(fs.readFileSync(path.join(root, "engine.js"), "utf8"));
const D = window.REGPATH_DATA;

// Nine answers per product, encoded from the public intended use and the
// approval notice. The registration class is read from the certificate number.
const cases = [
  ["血液透析器", 3, "A hollow-fiber dialyzer used in hemodialysis to remove waste and fluid from blood in kidney failure.", { purpose: "treat", form: "hardware", contact: "invasive", energy: "active", users: "clinician", sterile: "sterile", ivd_use: "na", applicant: "domestic", claims: "disease" }],
  ["磁共振成像系统", 3, "A magnetic resonance imaging system used to produce diagnostic images of the body.", { purpose: "diagnose", form: "hardware", contact: "none", energy: "active", users: "clinician", sterile: "non_sterile", ivd_use: "na", applicant: "domestic", claims: "disease" }],
  ["一次性使用冠状动脉球囊扩张导管", 3, "A balloon catheter used to dilate coronary arteries during percutaneous coronary intervention.", { purpose: "treat", form: "hardware", contact: "invasive", energy: "passive", users: "clinician", sterile: "sterile", ivd_use: "na", applicant: "domestic", claims: "disease" }],
  ["钛涂层椎间融合器", 3, "A titanium-coated interbody fusion cage implanted between vertebrae for spinal fusion.", { purpose: "treat", form: "hardware", contact: "implant", energy: "passive", users: "clinician", sterile: "sterile", ivd_use: "na", applicant: "domestic", claims: "disease" }],
  ["可吸收止血流体明胶", 3, "An absorbable fluid gelatin used to stop bleeding during surgery.", { purpose: "treat", form: "hardware", contact: "invasive", energy: "passive", users: "clinician", sterile: "sterile", ivd_use: "na", applicant: "domestic", claims: "disease" }],
  ["金属锁定接骨板系统", 3, "A metal locking bone plate system implanted to fix fractures.", { purpose: "treat", form: "hardware", contact: "implant", energy: "passive", users: "clinician", sterile: "sterile", ivd_use: "na", applicant: "domestic", claims: "disease" }],
  ["二氧化碳激光治疗仪", 3, "A carbon dioxide laser treatment device used for skin resurfacing and lesion ablation.", { purpose: "treat", form: "hardware", contact: "none", energy: "active", users: "clinician", sterile: "non_sterile", ivd_use: "na", applicant: "domestic", claims: "disease" }],
  ["一次性使用无菌牙科注射针", 3, "A sterile single-use dental injection needle used to deliver local anaesthesia.", { purpose: "treat", form: "hardware", contact: "invasive", energy: "passive", users: "clinician", sterile: "sterile", ivd_use: "na", applicant: "domestic", claims: "disease" }],
  ["牙科低压电动马达", 2, "A low-voltage electric dental motor used to drive burs and endodontic instruments.", { purpose: "treat", form: "hardware", contact: "invasive", energy: "active", users: "clinician", sterile: "non_sterile", ivd_use: "na", applicant: "domestic", claims: "disease" }],
  ["医学图像处理软件", 2, "Software that processes and displays medical images for clinicians.", { purpose: "diagnose", form: "software", contact: "none", energy: "active", users: "clinician", sterile: "non_sterile", ivd_use: "na", applicant: "overseas", claims: "disease" }],
  ["甲状腺结节超声影像辅助检测软件", 3, "Ultrasound image analysis software that assists detection of thyroid nodules.", { purpose: "diagnose", form: "software", contact: "none", energy: "active", users: "clinician", sterile: "non_sterile", ivd_use: "na", applicant: "domestic", claims: "disease" }],
  ["血浆病毒灭活设备", 3, "A plasma virus inactivation device used to treat blood components before transfusion.", { purpose: "treat", form: "hardware", contact: "invasive", energy: "active", users: "clinician", sterile: "sterile", ivd_use: "na", applicant: "domestic", claims: "disease" }],
  ["软性亲水接触镜", 3, "A soft hydrophilic contact lens used for vision correction.", { purpose: "treat", form: "hardware", contact: "surface_long", energy: "passive", users: "lay", sterile: "sterile", ivd_use: "na", applicant: "domestic", claims: "wellness" }],
  ["医用臭氧治疗仪", 3, "A medical ozone therapy device used to deliver ozone to treatment sites.", { purpose: "treat", form: "hardware", contact: "invasive", energy: "active", users: "clinician", sterile: "non_sterile", ivd_use: "na", applicant: "overseas", claims: "disease" }],
  ["一次性使用内窥镜取石篮", 2, "A single-use endoscopic stone retrieval basket used to remove urinary stones.", { purpose: "treat", form: "hardware", contact: "invasive", energy: "passive", users: "clinician", sterile: "sterile", ivd_use: "na", applicant: "overseas", claims: "disease" }],
  ["血糖试纸（葡萄糖脱氢酶法）", 2, "Blood glucose test strips used by patients to measure glucose.", { purpose: "diagnose", form: "ivd_reagent", contact: "none", energy: "passive", users: "lay", sterile: "non_sterile", ivd_use: "other", applicant: "domestic", claims: "disease" }],
  ["乙型流行性感冒病毒抗原检测试剂盒（胶体金法）", 3, "An influenza B virus antigen test kit used for diagnosis.", { purpose: "diagnose", form: "ivd_reagent", contact: "none", energy: "passive", users: "lay", sterile: "non_sterile", ivd_use: "other", applicant: "domestic", claims: "disease" }],
  ["梅毒螺旋体抗体检测试剂盒（胶体金法）", 3, "A syphilis antibody test kit used for diagnosis.", { purpose: "diagnose", form: "ivd_reagent", contact: "none", energy: "passive", users: "clinician", sterile: "non_sterile", ivd_use: "other", applicant: "domestic", claims: "disease" }],
  ["人类白细胞抗原B27基因检测试剂盒（PCR-荧光染料法）", 3, "An HLA-B27 gene test kit used for diagnosis.", { purpose: "diagnose", form: "ivd_reagent", contact: "none", energy: "passive", users: "clinician", sterile: "non_sterile", ivd_use: "other", applicant: "domestic", claims: "disease" }],
  ["总前列腺特异性抗原测定试剂盒（磁微粒化学发光法）", 3, "A total PSA assay kit used to measure prostate-specific antigen.", { purpose: "diagnose", form: "ivd_reagent", contact: "none", energy: "passive", users: "clinician", sterile: "non_sterile", ivd_use: "other", applicant: "domestic", claims: "disease" }],
  ["血型鉴定及不规则抗体筛查质控品", 3, "A blood typing and irregular antibody screening quality control product.", { purpose: "diagnose", form: "ivd_reagent", contact: "none", energy: "passive", users: "clinician", sterile: "non_sterile", ivd_use: "blood", applicant: "domestic", claims: "disease" }],
  ["D-二聚体测定试剂盒（免疫比浊法）", 2, "A D-dimer assay kit used to assess thrombosis.", { purpose: "diagnose", form: "ivd_reagent", contact: "none", energy: "passive", users: "clinician", sterile: "non_sterile", ivd_use: "other", applicant: "overseas", claims: "disease" }],
];

const roman = (c) => (c === 3 ? "III" : c === 2 ? "II" : "I");
let hits = 0;
const rows = [];
for (const [name, cls, desc, answers] of cases) {
  const qmap = { diagnose: "诊断", treat: "治疗", monitor: "监护", prevent: "预防", wellness: "保健", research: "研究", hardware: "器械", software: "软件", combined: "软件 器械", ivd_reagent: "体外诊断 试剂", ivd_instrument: "体外诊断 仪器", none: "", surface_short: "体表", surface_long: "体表 长期", invasive: "有创", implant: "植入", active: "有源", passive: "无源", clinician: "临床", lay: "家用", both: "家用 临床", sterile: "无菌", non_sterile: "", blood: "血液 筛查 血型", other: "体外诊断", na: "", disease: "疾病 诊断 治疗", wellness_claim: "保健" };
  const query = [name, desc, qmap[answers.purpose], qmap[answers.form], qmap[answers.contact], qmap[answers.energy], qmap[answers.users], qmap[answers.sterile], qmap[answers.ivd_use], qmap[answers.claims]].filter(Boolean).join(" ");
  const catalog = RegPathCatalog.search(query, 5);
  const t0 = performance.now();
  const out = RegPathEngine.classify(answers, {}, D, catalog, name, desc);
  const ms = performance.now() - t0;
  const ok = out.band === roman(cls);
  if (ok) hits++;
  rows.push({ name, expected: roman(cls), got: out.band, source: out.source, code: out.precedentCode, ms: +ms.toFixed(3) });
  console.log((ok ? "PASS" : "FAIL"), roman(cls), name, "->", out.band, out.source, out.precedentCode || "-", ms.toFixed(2) + "ms");
}
const n = cases.length;
const total = rows.reduce((s, r) => s + r.ms, 0);
console.log("\nend-to-end classification:", hits, "/", n, (100 * hits / n).toFixed(1) + "%");
console.log("median lookup:", rows.map((r) => r.ms).sort((a, b) => a - b)[Math.floor(n / 2)].toFixed(2), "ms; total:", total.toFixed(2), "ms");
process.exit(hits === n ? 0 : 1);

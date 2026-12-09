import fs from 'fs'; import path from 'path';
import { fileURLToPath } from 'url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));global.window=global;
for(const f of ['data.js','catalog.js','ivd.js','retrieval.js','engine.js'])eval(fs.readFileSync(path.join(root,f),'utf8'));
const D=window.REGPATH_DATA;
const base={applicant:'domestic',claims:'disease',ivd_use:'na',users:'clinician',sterile:'non_sterile'};
const cases=[
['手腕足踝金属锁定接骨板系统',3,'A wrist and ankle locking bone plate implanted to fix a fracture.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['血液透析浓缩液',3,'A concentrate used to prepare dialysate for hemodialysis.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'non_sterile'}],
['一次性使用精密过滤输液器',3,'A single-use precision filter infusion set used to deliver fluids.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['腺病毒核酸检测试剂盒',3,'An adenovirus nucleic acid test kit used for diagnosis.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['人MTHFR基因多态性检测试剂盒',3,'An MTHFR gene polymorphism test kit used for diagnosis.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['人CYP2C19基因分型检测试剂盒',3,'A CYP2C19 genotype test kit used for diagnosis.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['EB病毒核酸检测试剂盒',3,'An Epstein-Barr virus nucleic acid test kit used for diagnosis.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['五项呼吸道病原体核酸检测试剂盒',3,'A five-target respiratory pathogen nucleic acid test kit.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['新型冠状病毒及流感病毒核酸检测试剂盒',3,'A SARS-CoV-2 and influenza virus nucleic acid test kit.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['解脲脲原体核酸检测试剂盒',3,'A Ureaplasma nucleic acid test kit used for diagnosis.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['人乳头瘤病毒E6E7 mRNA基因分型检测试剂盒',3,'An HPV E6/E7 mRNA genotyping test kit.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['高压造影注射系统',2,'A high-pressure contrast injection system used during imaging.',{purpose:'treat',form:'hardware',contact:'none',energy:'active',sterile:'non_sterile'}],
['脑压板',2,'A brain retractor plate used during neurosurgery.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['头钉',2,'A skull pin used to fix a head frame during surgery.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['放射治疗患者定位系统',3,'A patient positioning system used during radiotherapy.',{purpose:'treat',form:'hardware',contact:'none',energy:'active',sterile:'non_sterile'}],
['血管性血友病因子活性检测试剂盒',3,'A von Willebrand factor activity assay kit.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['肝素诱导血小板减少症抗体质控品',2,'A quality control product for heparin-induced thrombocytopenia antibody testing.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['肝素诱导血小板减少症抗体检测试剂盒',2,'A heparin-induced thrombocytopenia antibody test kit.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['游离蛋白S检测试剂盒',3,'A free protein S assay kit used for diagnosis.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['D-二聚体质控品',2,'A D-dimer quality control product.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['纤维蛋白纤维蛋白原降解产物校准品',2,'A fibrin and fibrinogen degradation product calibrator.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['血气分析仪用系统质控品',2,'A quality control product for a blood gas analyser.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['一次性使用高流量温液管路及附件',3,'A single-use high-flow warmed fluid tubing set.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'active',sterile:'sterile'}],
['髋关节系统组件',3,'A hip joint system component implanted during arthroplasty.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['尿道悬吊带系统',3,'A urethral sling system implanted for stress incontinence.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
];
const qmap={diagnose:'诊断',treat:'治疗',monitor:'监护',prevent:'预防',wellness:'保健',research:'研究',hardware:'器械',software:'软件',combined:'软件 器械',ivd_reagent:'体外诊断 试剂',ivd_instrument:'体外诊断 仪器',none:'',surface_short:'体表',surface_long:'体表 长期',invasive:'有创',implant:'植入',active:'有源',passive:'无源',clinician:'临床',lay:'家用',both:'家用 临床',sterile:'无菌',non_sterile:'',blood:'血液 筛查 血型',other:'体外诊断',na:'',disease:'疾病 诊断 治疗'};
let hit=0;for(const [name,cls,desc,part] of cases){const a={...base,...part};const query=[name,desc,qmap[a.purpose],qmap[a.form],qmap[a.contact],qmap[a.energy],qmap[a.users],qmap[a.sterile],qmap[a.ivd_use],qmap[a.claims]].filter(Boolean).join(' ');const cat=RegPathCatalog.search(query,5);const out=RegPathEngine.classify(a,{},D,cat,name,desc);const ok=out.band===(cls===3?'III':'II');if(ok)hit++;console.log((ok?'PASS':'FAIL'),cls===3?'III':'II',name,'->',out.band,out.source,out.precedentCode||'-')}
console.log('holdout',hit,'/',cases.length);process.exit(hit===cases.length?0:1);

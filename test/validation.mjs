import fs from 'fs'; import path from 'path';
import { fileURLToPath } from 'url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))); global.window=global;
eval(fs.readFileSync(path.join(root,'data.js'),'utf8'));eval(fs.readFileSync(path.join(root,'catalog.js'),'utf8'));eval(fs.readFileSync(path.join(root,'ivd.js'),'utf8'));eval(fs.readFileSync(path.join(root,'retrieval.js'),'utf8'));eval(fs.readFileSync(path.join(root,'engine.js'),'utf8'));
const D=window.REGPATH_DATA;
const base={applicant:'domestic',claims:'disease',ivd_use:'na',users:'clinician',sterile:'non_sterile'};
const cases=[
['畸形矫正锁定接骨板系统',3,'A locking bone plate system implanted to correct deformity.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['生物可降解卵圆孔未闭封堵器',3,'A bioabsorbable occluder implanted to close a patent foramen ovale.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['生物可降解房间隔缺损封堵器',3,'A bioabsorbable occluder implanted to close an atrial septal defect.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['输送型球囊扩张导管',3,'A delivery balloon catheter used to dilate a vessel.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['金属骨针',3,'A metal bone pin implanted to fix a fracture.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['钛锆合金牙种植体系统',3,'A titanium-zirconium dental implant system placed in the jaw.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['可吸收复合骨修复材料',3,'An absorbable composite bone repair material implanted in a bone defect.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['骨科关节置换手术导航定位系统',3,'A surgical navigation system that positions instruments during joint replacement.',{purpose:'treat',form:'combined',contact:'invasive',energy:'active',sterile:'sterile'}],
['主动脉夹层CT血管造影图像辅助分诊软件',3,'CT angiography software that assists triage of aortic dissection.',{purpose:'diagnose',form:'software',contact:'none',energy:'active',sterile:'non_sterile'}],
['高压注射系统',2,'A high-pressure contrast injection system used during imaging.',{purpose:'treat',form:'hardware',contact:'none',energy:'active'}],
['人工耳蜗声音处理器',2,'A cochlear implant sound processor worn behind the ear.',{purpose:'treat',form:'hardware',contact:'surface_long',energy:'active',users:'lay',sterile:'non_sterile'}],
['神经肌肉刺激器',2,'A neuromuscular electrical stimulator used for rehabilitation.',{purpose:'treat',form:'hardware',contact:'surface_short',energy:'active',users:'both'}],
['液电式冲击波治疗仪',2,'An electrohydraulic shockwave therapy device used on soft tissue.',{purpose:'treat',form:'hardware',contact:'surface_short',energy:'active'}],
['一次性使用取石球囊',2,'A single-use balloon used to retrieve stones from the biliary tract.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['胆道扩张导管',2,'A biliary dilation catheter used to widen a stricture.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['血气分析仪用系统质控品',2,'A quality control product for a blood gas analyser.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['总胆红素校准品',2,'A bilirubin calibrator for clinical chemistry analysers.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
];
const qmap={diagnose:'诊断',treat:'治疗',monitor:'监护',prevent:'预防',wellness:'保健',research:'研究',hardware:'器械',software:'软件',combined:'软件 器械',ivd_reagent:'体外诊断 试剂',ivd_instrument:'体外诊断 仪器',none:'',surface_short:'体表',surface_long:'体表 长期',invasive:'有创',implant:'植入',active:'有源',passive:'无源',clinician:'临床',lay:'家用',both:'家用 临床',sterile:'无菌',non_sterile:'',blood:'血液 筛查 血型',other:'体外诊断',na:'',disease:'疾病 诊断 治疗'};
const roman={3:'III',2:'II',1:'I'};let hit=0;
for(const [name,cls,desc,part] of cases){const a={...base,...part};const query=[name,desc,qmap[a.purpose],qmap[a.form],qmap[a.contact],qmap[a.energy],qmap[a.users],qmap[a.sterile],qmap[a.ivd_use],qmap[a.claims]].filter(Boolean).join(' ');const cat=RegPathCatalog.search(query,5);const out=RegPathEngine.classify(a,{},D,cat,name,desc);const ok=out.band===roman[cls];if(ok)hit++;console.log((ok?'PASS':'FAIL'),roman[cls],name,'->',out.band,out.readSource||out.source,out.precedentCode||'-')}
console.log('validation',hit,'/',cases.length);
process.exit(hit===cases.length?0:1);

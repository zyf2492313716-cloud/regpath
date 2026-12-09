// Source: NMPA 2025-12-10 https://www.nmpa.gov.cn/directory/web/nmpa/zwfw/sdxx/sdxxylqx/qxpjfb/20251210164159169.html and Shanghai 2025-12-10 http://yjj.sh.gov.cn/zx-ylqx/20251210/4f18e1a81f3a4a318575e01227ccebf6.html
import fs from 'fs'; import path from 'path';
import { fileURLToPath } from 'url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));global.window=global;
for(const f of ['data.js','catalog.js','ivd.js','retrieval.js','engine.js'])eval(fs.readFileSync(path.join(root,f),'utf8'));
const D=window.REGPATH_DATA;
const base={applicant:'domestic',claims:'disease',ivd_use:'na',users:'clinician',sterile:'non_sterile'};
const cases=[
['无线内窥镜摄像系统',2,'A wireless endoscopic camera system used to view inside a cavity.',{purpose:'diagnose',form:'hardware',contact:'invasive',energy:'active',sterile:'sterile'}],
['外置受话器耳背式助听器',2,'A behind-the-ear hearing aid with an external receiver.',{purpose:'treat',form:'hardware',contact:'surface_short',energy:'active',sterile:'non_sterile'}],
['转铁蛋白测定试剂盒（透散射胶乳免疫比浊法）',2,'A transferrin assay kit used for diagnosis.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['λ轻链测定试剂盒（透散射胶乳免疫比浊法）',2,'A lambda light chain assay kit used for diagnosis.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['β-人绒毛膜促性腺激素（β-HCG）检测试剂盒（化学发光法）',2,'A beta-hCG assay kit used for diagnosis.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['甲状腺球蛋白测定试剂盒（化学发光免疫分析法）',2,'A thyroglobulin assay kit used for diagnosis.',{purpose:'diagnose',form:'ivd_reagent',contact:'none',energy:'passive',ivd_use:'other'}],
['医学影像处理软件',2,'A medical image processing software package.',{purpose:'diagnose',form:'software',contact:'none',energy:'passive',sterile:'non_sterile'}],
['动态心电血压记录盒',2,'An ambulatory ECG and blood pressure recorder worn on the body.',{purpose:'diagnose',form:'hardware',contact:'surface_long',energy:'active',sterile:'non_sterile'}],
['耳鸣治疗仪',2,'A tinnitus treatment device applied to the ear.',{purpose:'treat',form:'hardware',contact:'surface_short',energy:'active',sterile:'non_sterile'}],
['手动轮椅车',2,'A manual wheelchair used for mobility.',{purpose:'treat',form:'hardware',contact:'surface_long',energy:'passive',sterile:'non_sterile'}],
['牙胶片',2,'A dental film sheet used in the mouth.',{purpose:'treat',form:'hardware',contact:'surface_short',energy:'passive',sterile:'non_sterile'}],
['眼科手术显微镜',2,'An ophthalmic surgical microscope used during eye surgery.',{purpose:'treat',form:'hardware',contact:'none',energy:'active',sterile:'non_sterile'}],
['脊柱后路内固定系统',3,'A posterior spinal fixation system implanted to fuse vertebrae.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['颅内取栓支架',3,'An intracranial thrombectomy stent used to remove a clot.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['心脏瓣膜成形环',3,'A heart valve annuloplasty ring implanted during surgery.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['全膝关节假体',3,'A total knee prosthesis implanted during arthroplasty.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['种植体系统',3,'A dental implant system placed in the jaw bone.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['植入式心脏起搏器',3,'An implantable cardiac pacemaker placed under the chest wall.',{purpose:'treat',form:'hardware',contact:'implant',energy:'active',sterile:'sterile'}],
['心包生物瓣膜',3,'A bioprosthetic heart valve implanted in the heart.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['高压固有导丝冠脉刻痕球囊扩张导管',3,'A high-pressure coronary scoring balloon catheter used to dilate a lesion.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['尿道支架系统',3,'A urethral stent system implanted to keep the urethra open.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['一次性使用无菌眼科激光探针',3,'A single-use sterile ophthalmic laser probe used inside the eye.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'active',sterile:'sterile'}],
['软性亲水接触镜',3,'A soft hydrophilic contact lens worn on the eye.',{purpose:'treat',form:'hardware',contact:'surface_short',energy:'passive',sterile:'sterile'}],
['血液透析浓缩液',3,'A concentrate used to prepare dialysate for haemodialysis.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'non_sterile'}],
];
const qmap={diagnose:'诊断',treat:'治疗',monitor:'监护',prevent:'预防',wellness:'保健',research:'研究',hardware:'器械',software:'软件',combined:'软件 器械',ivd_reagent:'体外诊断 试剂',ivd_instrument:'体外诊断 仪器',none:'',surface_short:'体表',surface_long:'体表 长期',invasive:'有创',implant:'植入',active:'有源',passive:'无源',clinician:'临床',lay:'家用',both:'家用 临床',sterile:'无菌',non_sterile:'',blood:'血液 筛查 血型',other:'体外诊断',na:'',disease:'疾病 诊断 治疗'};
let hit=0;for(const [name,cls,desc,part] of cases){const a={...base,...part};const query=[name,desc,qmap[a.purpose],qmap[a.form],qmap[a.contact],qmap[a.energy],qmap[a.users],qmap[a.sterile],qmap[a.ivd_use],qmap[a.claims]].filter(Boolean).join(' ');const cat=RegPathCatalog.search(query,5);const out=RegPathEngine.classify(a,{},D,cat,name,desc);const ok=out.band===(cls===3?'III':'II');if(ok)hit++;console.log((ok?'PASS':'FAIL'),cls===3?'III':'II',name,'->',out.band,out.source,out.precedentCode||'-')}
console.log('fresh2',hit,'/',cases.length);process.exit(hit===cases.length?0:1);

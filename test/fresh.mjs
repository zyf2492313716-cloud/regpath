// Source: NMPA 2025-12-10 https://www.nmpa.gov.cn/directory/web/nmpa/zwfw/sdxx/sdxxylqx/qxpjfb/20251210164159169.html and Shanghai 2025-12-10 http://yjj.sh.gov.cn/zx-ylqx/20251210/4f18e1a81f3a4a318575e01227ccebf6.html
import fs from 'fs'; import path from 'path';
import { fileURLToPath } from 'url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));global.window=global;
for(const f of ['data.js','catalog.js','ivd.js','retrieval.js','engine.js'])eval(fs.readFileSync(path.join(root,f),'utf8'));
const D=window.REGPATH_DATA;
const base={applicant:'domestic',claims:'disease',ivd_use:'na',users:'clinician',sterile:'non_sterile'};
const cases=[
['输卵管导管及附件',2,'A fallopian tube catheter and accessories used to open or assess the fallopian tube.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['卧式圆形压力蒸汽灭菌器',2,'A horizontal round pressure steam sterilizer used to sterilize instruments.',{purpose:'treat',form:'hardware',contact:'none',energy:'active',sterile:'non_sterile'}],
['一次性使用穿刺针',2,'A single-use puncture needle used to enter tissue.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['一次性使用活检针',2,'A single-use biopsy needle used to take a tissue sample.',{purpose:'diagnose',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['一次性无菌骨科外固定支架',2,'A single-use sterile external fixation frame for bone repair.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['介入引导导丝',2,'An interventional guidewire used to guide a catheter.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['硅凝胶疤痕贴',2,'A silicone gel scar patch applied to the skin surface.',{purpose:'treat',form:'hardware',contact:'surface_short',energy:'passive',sterile:'non_sterile'}],
['高频手术电极',2,'A high-frequency surgical electrode used to cut or coagulate tissue.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'active',sterile:'sterile'}],
['一次性无菌穴位针刀',2,'A single-use sterile acupuncture needle-knife used at an acupoint.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['定制式正畸矫治器',2,'A custom orthodontic appliance worn in the mouth.',{purpose:'treat',form:'hardware',contact:'surface_short',energy:'passive',sterile:'non_sterile'}],
['脑电图仪',2,'An EEG machine that records brain electrical activity.',{purpose:'diagnose',form:'hardware',contact:'surface_short',energy:'active',sterile:'non_sterile'}],
['眼科手术显微镜',2,'An ophthalmic surgical microscope used during eye surgery.',{purpose:'treat',form:'hardware',contact:'none',energy:'active',sterile:'non_sterile'}],
['部分可吸收疝修补补片',3,'A partly absorbable hernia repair patch implanted in the abdominal wall.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['人工髋关节假体',3,'A hip joint prosthesis implanted during arthroplasty.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['远端通路导管',3,'A distal access catheter advanced into a blood vessel.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['注射用氨基酸交联透明质酸钠凝胶',3,'An injectable amino-acid cross-linked hyaluronic acid gel implanted for filling.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['前列腺汽化电切内窥镜',3,'A prostate vaporization resectoscope used through the urethra.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'active',sterile:'sterile'}],
['一次性使用高频切开刀',3,'A single-use high-frequency cutting knife passed through an endoscope.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'active',sterile:'sterile'}],
['外周血管微导丝',3,'A micro-guidewire used in peripheral blood vessels.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
['金属锁定接骨板系统',3,'A metal locking bone plate system implanted to fix a fracture.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['射频热疗系统',3,'A radiofrequency hyperthermia system used to heat tissue.',{purpose:'treat',form:'hardware',contact:'none',energy:'active',sterile:'non_sterile'}],
['药物洗脱支架系统',3,'A drug-eluting stent system implanted in a coronary artery.',{purpose:'treat',form:'hardware',contact:'implant',energy:'passive',sterile:'sterile'}],
['心脏射频消融导管',3,'A cardiac radiofrequency ablation catheter used inside the heart.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'active',sterile:'sterile'}],
['高通量聚醚砜中空纤维膜血液透析器',3,'A high-flux polysulfone hollow-fibre haemodialyser used to filter blood.',{purpose:'treat',form:'hardware',contact:'invasive',energy:'passive',sterile:'sterile'}],
];
const qmap={diagnose:'诊断',treat:'治疗',monitor:'监护',prevent:'预防',wellness:'保健',research:'研究',hardware:'器械',software:'软件',combined:'软件 器械',ivd_reagent:'体外诊断 试剂',ivd_instrument:'体外诊断 仪器',none:'',surface_short:'体表',surface_long:'体表 长期',invasive:'有创',implant:'植入',active:'有源',passive:'无源',clinician:'临床',lay:'家用',both:'家用 临床',sterile:'无菌',non_sterile:'',blood:'血液 筛查 血型',other:'体外诊断',na:'',disease:'疾病 诊断 治疗'};
let hit=0;for(const [name,cls,desc,part] of cases){const a={...base,...part};const query=[name,desc,qmap[a.purpose],qmap[a.form],qmap[a.contact],qmap[a.energy],qmap[a.users],qmap[a.sterile],qmap[a.ivd_use],qmap[a.claims]].filter(Boolean).join(' ');const cat=RegPathCatalog.search(query,5);const out=RegPathEngine.classify(a,{},D,cat,name,desc);const ok=out.band===(cls===3?'III':'II');if(ok)hit++;console.log((ok?'PASS':'FAIL'),cls===3?'III':'II',name,'->',out.band,out.source,out.precedentCode||'-')}
console.log('fresh',hit,'/',cases.length);process.exit(hit===cases.length?0:1);

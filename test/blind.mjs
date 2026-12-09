import fs from 'fs'; import path from 'path';
global.window = global;
const root = import.meta.dirname;
eval(fs.readFileSync(path.join(root,'..','catalog.js'),'utf8'));
eval(fs.readFileSync(path.join(root,'..','ivd.js'),'utf8'));
eval(fs.readFileSync(path.join(root,'..','retrieval.js'),'utf8'));

// Real product names from NMPA approval notices (送达信息), class read from the
// registration number: the digit after the four-digit year is 2 or 3.
// Nothing here is used to tune the index; these are held-out names.
const cases = [
  ['血液透析器','国械注准20223100720',3],
  ['磁共振成像系统','国械注准20203060800',3],
  ['一次性使用冠状动脉球囊扩张导管','国械注准20173033337',3],
  ['钛涂层椎间融合器','国械注准20253131353',3],
  ['可吸收止血流体明胶','国械注准20253142059',3],
  ['金属锁定接骨板系统','国械注准20253130457',3],
  ['二氧化碳激光治疗仪','国械注准20253091822',3],
  ['一次性使用无菌牙科注射针','国械注准20173140506',3],
  ['牙科低压电动马达','国械注进20202170282',2],
  ['医学图像处理软件','国械注进20212210220',2],
  ['甲状腺结节超声影像辅助检测软件','国械注准20253211516',3],
  ['血浆病毒灭活设备','国械注准20253100665',3],
  ['软性亲水接触镜','国械注准20153161050',3],
  ['医用臭氧治疗仪','国械注进20173090104',3],
  ['一次性使用内窥镜取石篮','国械注进20222020159',2],
  ['血糖试纸（葡萄糖脱氢酶法）','国械注许20152400101',2],
  ['乙型流行性感冒病毒抗原检测试剂盒（胶体金法）','国械注准20143401924',3],
  ['梅毒螺旋体抗体检测试剂盒（胶体金法）','国械注准20163402236',3],
  ['人类白细胞抗原B27基因检测试剂盒（PCR-荧光染料法）','国械注准20233401272',3],
  ['总前列腺特异性抗原测定试剂盒（磁微粒化学发光法）','国械注准20253402383',3],
  ['血型鉴定及不规则抗体筛查质控品','国械注准20253402373',3],
  ['D-二聚体测定试剂盒（免疫比浊法）','国械注进20162405253',2],
];
const roman = c => c===3 ? 'Ⅲ' : c===2 ? 'Ⅱ' : 'Ⅰ';
let hit3=0, hit1=0; const misses=[];
for(const [name,reg,cls] of cases){
  const hits = RegPathCatalog.search(name,3);
  const top = hits.map(h=>h.t);
  const ok3 = top.some(t=>t===roman(cls));
  const ok1 = top[0]===roman(cls);
  if(ok3) hit3++; if(ok1) hit1++;
  console.log((ok3?'HIT ':'MISS'), roman(cls), name, '->', hits.map(h=>h.c+' '+h.t).join(' | '));
  if(!ok3) misses.push({name,cls,reg,hits:hits.map(h=>h.c)});
}
const n=cases.length;
console.log('\nblind set',n,'cases');
console.log('class in top1:',hit1,'/',n,(100*hit1/n).toFixed(1)+'%');
console.log('class in top3:',hit3,'/',n,(100*hit3/n).toFixed(1)+'%');
if(misses.length) console.log('misses',JSON.stringify(misses));
process.exit(hit3===n?0:1);

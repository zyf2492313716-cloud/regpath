import re, json, time, urllib.request, html, sys
out=open('/tmp/catalog.jsonl','w',encoding='utf-8')
seen=set()
def get(i):
    url=f'https://app.nidc.org.cn/biaogzx/dataGk.do?formAction=listFlmlk&index={i}'
    for _ in range(3):
        try:
            return urllib.request.urlopen(url,timeout=30).read().decode('gbk','ignore')
        except Exception:
            time.sleep(2)
    return ''
def clean(s):
    s=re.sub(r'<[^>]+>','',s); s=html.unescape(s).replace('\xa0',' ')
    return re.sub(r'\s+',' ',s).strip()
count=0
for i in range(1, 271):
    h=get(i)
    rows=re.findall(r'<tr[^>]*>(.*?)</tr>', h, re.S)
    for r in rows:
        cells=[clean(c) for c in re.findall(r'<td[^>]*>(.*?)</td>', r, re.S)]
        if len(cells)>=8 and cells[0].isdigit() and cells[1]:
            rec={'sub':cells[1],'l1':cells[2],'l2':cells[3],'desc':cells[4][:400],'use':cells[5][:300],'ex':cells[6][:200],'cls':cells[7]}
            key=(rec['sub'],rec['l1'],rec['l2'],rec['desc'][:80])
            if key in seen: continue
            seen.add(key)
            out.write(json.dumps(rec,ensure_ascii=False)+'\n'); count+=1
    if i%20==0: print(i,count,flush=True)
    time.sleep(0.4)
out.close()
print('total',count)

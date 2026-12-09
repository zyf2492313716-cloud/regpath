(function () {
  const CAT = (window.REGPATH_CATALOG || []).concat(window.REGPATH_IVD || []);
  const k1 = 1.2, b = 0.75;
  let idx = null;

  const STOP = ["器械", "设备", "产品", "材料", "用于", "以及", "其他", "包括", "各种", "医用", "一般"];
  const GENERIC = ["诊断", "治疗", "监护", "预防", "保健", "体表", "有源", "无源", "家用", "临床",
    "无菌", "疾病", "软件", "长时", "时间", "成人", "儿童", "患者", "接触", "贴片", "穿戴", "一次"];

  function tok(s) {
    s = String(s || "").toLowerCase();
    const out = [];
    s.split(/[\s,，、。;；:：()（）\/]+/).forEach((seg) => {
      (seg.match(/[a-z0-9]+/g) || []).forEach((w) => { if (w.length > 1) out.push(w); });
      const cjk = seg.replace(/[^\u4e00-\u9fa5]/g, "");
      if (cjk.length === 1) out.push(cjk);
      for (let i = 0; i < cjk.length - 1; i++) out.push(cjk.slice(i, i + 2));
    });
    return out.filter((t) => STOP.indexOf(t) < 0);
  }

  function build() {
    const docs = CAT.map((r) => {
      const alias = [r.n.indexOf("敷贴") >= 0 ? "敷料 敷料 敷料 敷料" : "", r.n.indexOf("创面") >= 0 ? "伤口 创面" : ""].join(" ");
      const text = [r.n, r.n, r.n, r.n, r.e, r.e, r.d, r.u, r.u, alias].join(" ");
      const toks = tok(text);
      const tf = Object.create(null);
      toks.forEach((t) => { tf[t] = (tf[t] || 0) + 1; });
      return { r, tf, len: toks.length };
    });
    const df = Object.create(null);
    docs.forEach((d) => { for (const t in d.tf) df[t] = (df[t] || 0) + 1; });
    let total = 0;
    docs.forEach((d) => { total += d.len; });
    idx = { docs, df, avg: total / Math.max(1, docs.length), N: docs.length };
  }

  function search(query, k) {
    if (!idx) build();
    const q = tok(query);
    if (!q.length) return [];
    const uniq = Array.from(new Set(q));
    const core = uniq.filter((t) => GENERIC.indexOf(t) < 0);
    const used = core.length ? core : uniq;
    const scored = idx.docs.map((d) => {
      let s = 0;
      used.forEach((t) => {
        const f = d.tf[t] || 0;
        if (!f) return;
        const n = idx.df[t] || 0;
        const idf = Math.log(1 + (idx.N - n + 0.5) / (n + 0.5));
        s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / idx.avg));
      });
      if (s && core.length) {
        let hit = 0;
        core.forEach((t) => { if (d.tf[t]) hit++; });
        s *= 1 + 1.6 * (hit / core.length);
        if (core.length >= 4 && hit < 2) s *= 0.35;
      }
      return { s, r: d.r };
    }).filter((x) => x.s > 0).sort((a, b2) => b2.s - a.s);
    const out = [];
    const seen = new Set();
    for (const x of scored) {
      const key = x.r.c + "|" + x.r.n;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(Object.assign({ score: Math.round(x.s * 100) / 100 }, x.r));
      if (out.length >= (k || 3)) break;
    }
    return out;
  }

  window.RegPathCatalog = { search, size: CAT.length };
})();

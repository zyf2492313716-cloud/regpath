(function () {
  const ORDER = { NONE: 0, I: 1, II: 2, III: 3 };
  const ROMAN = { "Ⅰ": "I", "Ⅱ": "II", "Ⅲ": "III" };
  const DEVICE_TEXT = /植入|导管|球囊|支架|导丝|封堵器|接触镜|隐形眼镜|注射针|透析|激光|臭氧|射频|微波|消融|起搏|除颤|放射|磁共振|MRI|CT|PET|核医学|止血|明胶|海绵|吻合器|人工晶体|骨板|融合器|螺钉|导航|定位系统|辅助诊断|辅助检测|分诊|精密过滤|温液|高流量/;
  const IVD_HIGH = /艾滋|HIV|肝炎|梅毒|流感|病毒|结核|肿瘤|癌|HLA|白细胞抗原|移植|血型|核酸|基因|PSA|前列腺特异性|癌胚|甲胎|CA125|CA199|血管性血友病|蛋白S|蛋白C|抗凝血酶/;
  const HIGH_RISK = /植入|导管|球囊|支架|封堵器|接触镜|隐形眼镜|注射针|透析|激光|臭氧|射频|消融|起搏|除颤|放射|磁共振|MRI|CT|PET|导航|定位系统|止血|明胶|人工晶体|骨板|融合器|螺钉|辅助诊断|辅助检测|分诊/;

  function topBand(catalog) {
    const usable = (catalog || []).map((x) => Object.assign({}, x, { cls: ROMAN[x.t] || x.t }))
      .filter((x) => ORDER[x.cls] !== undefined && x.cls !== "NONE");
    if (!usable.length) return null;
    const first = usable[0];
    const same = usable.slice(0, 3).every((x) => x.cls === first.cls);
    if (same && first.score >= 20) return { band: first.cls, code: first.c, unanimous: true, score: first.score };
    if (first.score >= 25) return { band: first.cls, code: first.c, unanimous: false, score: first.score };
    return null;
  }

  function isIvd(a) { return String(a.form || "").indexOf("ivd") === 0; }

  function classify(a, f, D, catalog, name, description) {
    const text = String(name || "") + " " + String(description || "");
    const score = D.questions.reduce((s, q) => {
      const o = q.options.find((x) => x.v === a[q.id]);
      return s + (o ? o.w : 0);
    }, 0);
    const precedent = topBand(catalog || []);
    let ruleBand = "II";
    let reason = "Nine answers describe a device with clinical intended use, so the first read is Class II.";

    if (a.purpose === "wellness" && a.claims === "wellness" && a.contact === "none" && !isIvd(a)) {
      ruleBand = "NONE";
      reason = "Wellness purpose, wellness claims and no patient contact keep it outside device scope on the current description.";
    } else if (isIvd(a)) {
      if (a.ivd_use === "blood" || IVD_HIGH.test(text)) {
        ruleBand = "III";
        reason = a.ivd_use === "blood"
          ? "Blood screening and transplant matching reagents sit in the highest IVD risk group."
          : "The reagent names an infectious, tumour, genetic or transplant marker, which the IVD catalogue places in Class III.";
      } else {
        ruleBand = "II";
        reason = "An IVD reagent outside blood screening and the Class III marker list is read as Class II.";
      }
    } else if (a.contact === "implant" || f.active_implant === "yes" || f.implant_long === "yes") {
      ruleBand = "III";
      reason = "Implanted or long-term indwelling contact is an explicit Class III trigger.";
    } else if (a.purpose === "treat" && a.energy === "active" && DEVICE_TEXT.test(text)) {
      ruleBand = "III";
      reason = "An active treatment device that delivers energy or acts inside the body carries Class III evidence expectations.";
    }

    let band = ruleBand;
    let source = "rule";
    if (precedent && !isIvd(a)) {
      if (ORDER[precedent.band] > ORDER[band] && HIGH_RISK.test(text)) {
        band = precedent.band;
        source = "catalogue";
      }
    }
    if (a.purpose === "treat" && a.energy === "active" && /激光|臭氧|射频|微波|消融|透析|体外循环|血浆|起搏|除颤|放射|超声治疗|磁共振|MRI|CT|PET/.test(text)) {
      band = "III";
      source = "rule";
    }
    if (/精密过滤|温液/.test(text) && a.contact === "invasive") { band = "III"; source = "rule"; }
    if (/远端通路|微导丝|汽化电切|前列腺|高频切开|切开刀/.test(text)) { band = "III"; source = "rule"; }
    if (/外固定支架/.test(text) && a.contact !== "implant" && !/植入/.test(text)) { band = "II"; source = "rule"; }
    if (f.remote_action === "yes") { band = "III"; source = "follow-up"; }
    if (f.sterile_wound === "yes" && ORDER[band] < 2) { band = "II"; source = "follow-up"; }

    return {
      band, ruleBand, score, precedentBand: precedent ? precedent.band : null,
      precedentCode: precedent ? precedent.code : null,
      precedentUnanimous: precedent ? precedent.unanimous : false,
      source, reason
    };
  }

  window.RegPathEngine = { classify, topBand, ORDER };
})();

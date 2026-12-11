(function () {
  const D = window.REGPATH_DATA;
  const state = {
    answers: {},
    productName: "",
    description: "",
    startedAt: null,
    analysis: null,
    claims: [],
    decisions: {},
    edits: {},
    model: { provider: "off", key: "", model: "meta-llama/llama-3.3-70b-instruct:free", calls: 0, narrative: "", error: "" },
    followups: {},
    followDefs: [],
    runToken: 0,
    catalog: [],
    trace: [],
    pivots: [],
    lang: "en"
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  function show(id) {
    document.querySelectorAll(".section").forEach((s) => s.classList.toggle("active", s.id === id));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function progress(n) {
    const bar = $("#progress");
    bar.innerHTML = "";
    for (let i = 0; i < 4; i++) bar.appendChild(el("div", "dot" + (i < n ? " on" : "")));
  }


  const Q_ZH = {
    purpose: { label: "产品预期用途是什么？", hint: "按最接近的选项选。预期用途的措辞比技术本身更影响分类。",
      options: ["诊断或辅助诊断", "治疗、缓解或替代", "监测病情或生命体征", "预防疾病", "仅保健、健身或生活方式", "科研使用，不用于临床"] },
    form: { label: "产品是什么形态？", hint: "手机或云端软件只要预期用途属于医疗，就按器械监管。",
      options: ["纯软件", "纯硬件", "软硬件组合", "体外诊断试剂或试剂盒", "体外诊断仪器或系统"] },
    contact: { label: "它如何接触患者？", hint: "接触时间和侵入性是明确的分类要素。",
      options: ["不接触患者", "体表接触，少于24小时", "体表接触，超过24小时", "有创，暂时进入体内", "植入或长期留置"] },
    energy: { label: "它是有源器械吗，也就是需要供电才能工作？", hint: "传感器也算有源。即使不向人体输出能量，有源与否仍是分类要素。",
      options: ["是，需要供电", "否，无源"] },
    users: { label: "谁来操作？", hint: "非专业用户操作通常会带来可用性和风险负担。",
      options: ["受训的临床人员", "患者或消费者", "两者都有"] },
    sterile: { label: "是否无菌供应？", hint: "无菌屏障会把灭菌验证和无菌加工带进资料清单。",
      options: ["是，无菌", "否，非无菌"] },
    ivd_use: { label: "如果是体外诊断产品，用途是什么？", hint: "血液筛查和移植配型试剂按最高风险组处理。",
      options: ["不是体外诊断", "血液筛查或移植配型", "其他诊断用途"] },
    applicant: { label: "生产企业在哪？", hint: "进口器械通过境内代理人向国家药监局注册。境内二类、三类向省级药监部门注册。",
      options: ["中国境内", "中国境外"] },
    claims: { label: "你打算怎么公开描述它？", hint: "宣传语本身就能把保健产品拉进器械范围。",
      options: ["预防、诊断或治疗疾病", "仅保健，不涉及疾病", "还没定"] }
  };

  const F_ZH = {
    implant_long: { q: "它会在体内留置超过30天吗？", why: "植入且无电源。留置时间决定是否触发长期植入规则。",
      options: ["是，30天及以上", "否，更早取出"] },
    remote_action: { q: "它不接触人体也能作用于人体吗？", why: "治疗用途且不接触患者并不常见。如果能量、场或软件远程给药，档位会上移。",
      options: ["是，能量、场或软件驱动", "否，只做信息提示"] },
    sterile_wound: { q: "无菌是因为它接触破损皮肤或黏膜吗？", why: "无菌供应但没有说明接触部位，往往说明答案漏掉了接触方式。",
      options: ["是，伤口或黏膜", "否，另有原因"] },
    actual_claim: { q: "标签上最终会写哪类声称？", why: "保健用途配疾病声称，是产品落错档位最常见的原因。",
      options: ["疾病声称", "仅保健"] },
    active_implant: { q: "电源在体内吗？", why: "有源加植入。体内供电的有源植入物按最高档处理。",
      options: ["是，电源植入体内", "否，体外供电"] }
  };

  const UI_TEXT = {
    en: { tagline: "A first pass on China device regulation, reviewed by you before it counts",
      intakeTitle: "Describe the product as it would be filed",
      intakeLead: "Short answers are enough. The wording matters more than the technology, because intended use is what the reviewer reads first.",
      productNameLabel: "Product name", descLabel: "What does it do, in plain words?",
      descHint: "Write it the way you would say it to a clinician. Mention what it measures or changes, and who uses it.",
      runBtn: "Build the brief", runNote: "Nine questions, plus up to three follow-ups when answers point to conflicting classes. Nothing leaves the browser.",
      followTitle: "Your answers pulled in two directions", followLead: "These questions appear only when a combination points at more than one class. Each one names the conflict that triggered it.",
      followBtn: "Continue to the claims", followBack: "Back to answers",
      namePh: "e.g. CardioSight Home ECG",
      descPh: "A wrist-worn patch that records a single-lead ECG for 14 days and flags possible atrial fibrillation for a cardiologist to confirm." },
    zh: { tagline: "中国器械监管的第一遍判断，你逐条签字后才算数",
      intakeTitle: "按申报口径描述产品",
      intakeLead: "简短回答即可。措辞比技术更重要，因为审评首先看预期用途。",
      productNameLabel: "产品名称", descLabel: "用大白话说，它是做什么的？",
      descHint: "按你会向临床医生介绍的方式写。说明它测量或改变什么，谁使用。",
      runBtn: "生成路径简报", runNote: "九个问题，答案冲突时最多追加三个追问。数据不离开浏览器。中文只用于填写，导出的简报仍是英文。",
      followTitle: "你的回答指向了两个方向", followLead: "只有答案组合指向不止一个档位时才会出现。每个问题都说明触发它的冲突。",
      followBtn: "继续核对结论", followBack: "返回修改答案",
      namePh: "例如 CardioSight 家用心电贴",
      descPh: "一块腕戴贴片，连续记录14天单导联心电，提示可能的房颤，由心内科医生确认。" }
  };

  function renderQuestions() {
    const host = $("#questions");
    host.innerHTML = "";
    D.questions.forEach((q) => {
      const z = state.lang === "zh" ? Q_ZH[q.id] : null;
      const field = el("div", "field");
      field.appendChild(el("div", "q", z ? z.label : q.label));
      if (q.hint) field.appendChild(el("div", "hint", z ? z.hint : q.hint));
      const opts = el("div", "options");
      q.options.forEach((o, i) => {
        const b = el("div", "option", z ? z.options[i] : o.t);
        if (state.answers[q.id] === o.v) b.classList.add("sel");
        b.dataset.q = q.id;
        b.dataset.v = o.v;
        b.onclick = () => {
          state.answers[q.id] = o.v;
          opts.querySelectorAll(".option").forEach((x) => x.classList.toggle("sel", x === b));
          updateGate();
        };
        opts.appendChild(b);
      });
      field.appendChild(opts);
      host.appendChild(field);
    });
  }

  function updateGate() {
    const answered = D.questions.every((q) => state.answers[q.id]);
    const named = $("input#productName").value.trim().length > 1;
    const described = $("textarea#description").value.trim().length > 20;
    $("#runBtn").disabled = !(answered && named && described);
  }

  function detectFollowups() {
    const a = state.answers;
    const out = [];
    if (a.contact === "implant" && a.energy === "passive") {
      out.push({ id: "implant_long", q: "Will it stay in the body for more than 30 days?",
        why: "Implanted contact with no power source. Duration decides whether the long-term implant guard applies.",
        options: [{ v: "yes", t: "Yes, 30 days or more" }, { v: "no", t: "No, removed earlier" }] });
    }
    if (a.purpose === "treat" && a.contact === "none") {
      out.push({ id: "remote_action", q: "Does it act on the body without touching it?",
        why: "Treatment with no patient contact is unusual. If the effect is delivered remotely, the band moves up.",
        options: [{ v: "yes", t: "Yes, energy, field or software-driven dose" }, { v: "no", t: "No, it only informs" }] });
    }
    if (a.sterile === "sterile" && a.contact === "none") {
      out.push({ id: "sterile_wound", q: "Is it sterile because it touches broken skin or mucosa?",
        why: "Sterile supply with no stated contact suggests a contact the answers did not capture.",
        options: [{ v: "yes", t: "Yes, wound or mucosa" }, { v: "no", t: "No, another reason" }] });
    }
    if (a.purpose === "wellness" && a.claims === "disease") {
      out.push({ id: "actual_claim", q: "Which claim will actually go on the label?",
        why: "Wellness purpose with a disease claim is the most common reason a product lands in the wrong band.",
        options: [{ v: "disease", t: "A disease claim" }, { v: "wellness", t: "Wellness only" }] });
    }
    if (a.contact === "implant" && a.energy === "active") {
      out.push({ id: "active_implant", q: "Is the power source inside the body?",
        why: "Powered contact plus implantation. An active implant is treated as the highest tier.",
        options: [{ v: "yes", t: "Yes, the power source is implanted" }, { v: "no", t: "No, powered from outside" }] });
    }
    return out.slice(0, 3);
  }

  function renderFollowups() {
    state.followDefs = detectFollowups();
    const host = $("#followups");
    host.innerHTML = "";
    state.followDefs.forEach((f) => {
      const z = state.lang === "zh" ? F_ZH[f.id] : null;
      const field = el("div", "field");
      field.appendChild(el("div", "q", z ? z.q : f.q));
      const why = el("div", "", (state.lang === "zh" ? "为什么问这个：" : "Why this is asked: ") + (z ? z.why : f.why));
      why.style.cssText = "color:#8a5a2b;font-size:12.5px;line-height:1.5;margin:4px 0 8px;";
      field.appendChild(why);
      const opts = el("div", "options");
      f.options.forEach((o, i) => {
        const b = el("div", "option", z ? z.options[i] : o.t);
        if (state.followups[f.id] === o.v) b.classList.add("sel");
        b.onclick = () => {
          state.followups[f.id] = o.v;
          opts.querySelectorAll(".option").forEach((x) => x.classList.toggle("sel", x === b));
          $("#followBtn").disabled = !state.followDefs.every((d) => state.followups[d.id]);
        };
        opts.appendChild(b);
      });
      field.appendChild(opts);
      host.appendChild(field);
    });
    $("#followBtn").disabled = !state.followDefs.every((d) => state.followups[d.id]);
    progress(2);
    show("s-follow");
  }

  function applyLang() {
    const t = UI_TEXT[state.lang];
    Object.keys(t).forEach((id) => {
      const n = $("#" + id);
      if (!n) return;
      if (id === "namePh") $("#productName").placeholder = t[id];
      else if (id === "descPh") $("#description").placeholder = t[id];
      else n.textContent = t[id];
    });
    $("#langBtn").textContent = state.lang === "zh" ? "English" : "中文";
  }

  const ZH = { ecg: "心电", electrocardiogram: "心电", patch: "贴片", wearable: "穿戴", ultrasound: "超声",
    implant: "植入", screw: "螺钉", catheter: "导管", stent: "支架", glucose: "血糖", reagent: "试剂",
    assay: "试剂", dressing: "敷料", bandage: "敷料", sterile: "无菌", software: "软件", algorithm: "算法",
    monitor: "监护", therapy: "治疗", treatment: "治疗", diagnostic: "诊断", diagnosis: "诊断",
    blood: "血液", screening: "筛查", home: "家用", clinician: "临床", kids: "儿童",
    wound: "伤口", burn: "烧伤", surgical: "手术", surgery: "手术", foam: "泡沫", gel: "凝胶",
    sensor: "传感器", electrode: "电极", infusion: "输液", syringe: "注射器", needle: "针",
    oxygen: "氧气", mask: "面罩", ventilator: "呼吸机", dental: "口腔", bone: "骨", lens: "晶体",
    contact_lens: "接触镜", hearing: "助听", pregnancy: "妊娠", fetus: "胎儿", dialysis: "透析",
    pacemaker: "起搏器", defibrillator: "除颤器", insulin: "胰岛素", radiotherapy: "放射治疗",
    hiv: "人类免疫缺陷病毒 艾滋", hepatitis: "乙型肝炎 肝炎", syphilis: "梅毒螺旋体 梅毒", virus: "病毒", bacteria: "细菌",
    infection: "感染", infectious: "传染", tumor: "肿瘤", marker: "标志物", transfusion: "输血" };

  function catalogQuery() {
    const a = state.answers;
    const m = {
      purpose: { diagnose: "诊断", treat: "治疗", monitor: "监护", prevent: "预防", wellness: "保健", research: "研究" },
      form: { software: "软件", hardware: "", combined: "", ivd_reagent: "体外诊断 血型 病原体 试剂", ivd_instrument: "分析仪器 体外诊断" },
      contact: { none: "", surface_short: "体表", surface_long: "体表", invasive: "有创", implant: "植入" },
      energy: { active: "有源", passive: "无源", none: "" },
      users: { clinician: "临床", lay: "家用", both: "家用 临床" },
      sterile: { sterile: "无菌", non_sterile: "" },
      ivd_use: { blood: "血液 筛查 血型 病原体", other: "体外诊断", na: "", unsure: "" },
      claims: { disease: "疾病 诊断 治疗", wellness: "保健", unsure: "" }
    };
    const words = [];
    Object.keys(m).forEach((qid) => {
      const v = a[qid];
      const t = v && m[qid][v];
      if (t) words.push(t);
    });
    const text = (state.productName + " " + state.description).toLowerCase();
    Object.keys(ZH).forEach((k) => { if (text.indexOf(k) >= 0) words.push(ZH[k]); });
    return words.join(" ");
  }

  function renderCatalog() {
    const panel = $("#catalogPanel");
    const items = (state.catalog || []).slice(0, 3);
    if (!items.length) { panel.innerHTML = ""; return; }
    const map = { III: "Ⅲ", II: "Ⅱ", I: "Ⅰ" };
    let html = '<div class="catalog"><div class="cap">Reference check · NMPA device and IVD catalogues, ' +
      (window.RegPathCatalog ? window.RegPathCatalog.size : items.length) + " entries bundled and searched offline</div>";
    items.forEach((it) => {
      html += '<div class="row"><span class="code">' + it.c + '</span><span class="nm">' + it.n +
        '</span><span class="cls">Class ' + it.t + "</span></div>";
    });
    const want = map[state.analysis.band];
    if (want) {
      const same = items.filter((it) => it.t === want);
      const other = items.filter((it) => it.t !== want);
      if (!same.length) {
        html += '<div class="warn">The rule engine landed on Class ' + state.analysis.band +
          ", and none of the three closest catalog entries sits there. Read the entries before you accept the classification. If the gap is real, reject the claim and say why.</div>";
      } else if (other.length) {
        html += '<div class="note">' + same[0].c + " shares the engine's Class " + state.analysis.band +
          ". The other entries run at a different level because of their material or claims; open the one that matches your product before you sign.</div>";
      }
    }
    html += "</div>";
    panel.innerHTML = html;
  }

  function buildTrace() {
    const an = state.analysis;
    const f = state.followups || {};
    const asked = Object.keys(f).length;
    const allAsked = state.followDefs.every((d) => f[d.id]);
    const signed = Object.keys(state.decisions || {}).length;
    const cat = (state.catalog || []).slice(0, 3);
    const codes = cat.map((x) => x.c + " " + x.t).join(", ");
    const same = an.precedentBand && an.precedentBand === an.ruleBand;
    const steps = [
      { id: "intake", label: "Intake", detail: "One product name, one description, " + D.questions.length + " answers. No free-text form field was skipped.", status: "done" },
      { id: "rules", label: "Rule read", detail: "Determinants summed to " + an.score + " points. The rule read lands on Class " + an.ruleBand + ".", status: "done" },
      { id: "catalog", label: "Catalogue read", detail: cat.length ? "Top three of 3,022 entries: " + codes + ". The nearest precedent reads Class " + an.precedentBand + (an.precedentUnanimous ? " and all three agree." : ".") : "No catalogue row cleared the confidence threshold, so the rule read stands alone.", status: "done" },
      { id: "reconcile", label: "Reconcile", detail: !an.precedentBand ? "No second read to reconcile against." : (same ? "Both reads landed on Class " + an.ruleBand + ", so no escalation was needed." : "Rule read Class " + an.ruleBand + ", precedent read Class " + an.precedentBand + ". The higher read, Class " + an.band + ", was kept for a conservative first pass."), status: "done" },
      { id: "conflict", label: "Follow-up", detail: state.followDefs.length ? state.followDefs.length + " determinant pair" + (state.followDefs.length > 1 ? "s" : "") + " disagreed. " + asked + " follow-up answer" + (asked === 1 ? "" : "s") + " on record." : "No determinant pair disagreed. No follow-up was needed.", status: allAsked || !state.followDefs.length ? "done" : "open" },
      { id: "brief", label: "Brief", detail: state.claims.length + " claims drafted" + (state.runMs ? " in " + state.runMs.toFixed(1) + " ms" : "") + ". " + signed + " of " + state.claims.length + " signed off by the founder.", status: signed === state.claims.length ? "done" : "open" },
      { id: "selfcheck", label: "Self-check", detail: an.pivots.length + " pivots that could change the answer are listed below the catalogue.", status: "done" }
    ];
    state.trace = steps;
  }

  function renderTrace() {
    const host = $("#agentTrace");
    if (!host) return;
    const steps = state.trace || [];
    if (!steps.length) { host.innerHTML = ""; return; }
    let html = '<div class="trace"><div class="cap">How this answer was reached</div><ol>';
    steps.forEach((s) => {
      html += '<li class="' + s.status + '"><span class="num">' + (steps.indexOf(s) + 1) + '</span><div><b>' + s.label + '</b><span>' + s.detail + '</span></div><i>' +
        (s.status === "done" ? "done" : s.status === "open" ? "open" : "asked") + '</i></li>';
    });
    html += '</ol></div>';
    host.innerHTML = html;
  }

  function renderSelfCheck() {
    const host = $("#selfCheck");
    if (!host) return;
    const an = state.analysis;
    if (!an || !an.pivots || !an.pivots.length) { host.innerHTML = ""; return; }
    let html = '<div class="pivots"><div class="cap">What would change this answer</div><ul>';
    an.pivots.forEach((p) => { html += "<li>" + p + "</li>"; });
    html += "</ul></div>";
    host.innerHTML = html;
  }

  function goReview() {
    const token = ++state.runToken;
    show("s-working");
    progress(2);
    setTimeout(() => {
      if (token !== state.runToken) return;
      const t0 = performance.now();
      state.catalog = window.RegPathCatalog ? window.RegPathCatalog.search(catalogQuery(), 5) : [];
      state.analysis = analyse();
      state.claims = buildClaims(state.analysis);
      state.runMs = performance.now() - t0;
      buildTrace();
      renderCatalog();
      renderSelfCheck();
      renderReview();
      show("s-review");
      progress(3);
    }, 0);
  }

  function weightOf(qid, v) {
    const q = D.questions.find((x) => x.id === qid);
    const o = q.options.find((x) => x.v === v);
    return o ? o.w : 0;
  }

  function scoreOf(a) {
    let score = 0;
    D.questions.forEach((q) => { score += weightOf(q.id, a[q.id]); });
    return score;
  }

  function buildPivots(a) {
    const out = [];
    if (a.contact !== "implant") out.push("If contact became an implant or stayed in the body beyond 30 days, the long-term implant rule would push the band toward III.");
    if (a.energy !== "active") out.push("If the device depended on a power source, active-device evidence would enter the dossier.");
    else out.push("If the power source sat inside the body, the active-implant rule would apply on top of the current band.");
    if (a.claims !== "disease") out.push("If the label carried a disease claim, device scope would tighten and the evidence bar would rise.");
    if (a.users === "clinician") out.push("If lay users operated it, usability testing and lay-readable labelling would be required.");
    if (a.form !== "software") out.push("If the output were software-only, algorithm traceability and cybersecurity documentation would be expected.");
    if (a.ivd_use !== "blood") out.push("If it screened blood or matched transplant tissue, the highest IVD risk group would apply.");
    if (a.sterile !== "sterile") out.push("If it were supplied sterile, sterilization validation and shelf-life evidence would join the dossier.");
    return out.slice(0, 3);
  }

  function analyse() {
    const a = Object.assign({}, state.answers);
    const f = state.followups || {};
    const followReasons = [];
    if (f.actual_claim === "disease") a.claims = "disease";
    if (f.actual_claim === "wellness") a.claims = "wellness";
    let score = 0;
    D.questions.forEach((q) => { score += weightOf(q.id, a[q.id]); });
    if (f.remote_action === "yes") {
      score += 2;
      followReasons.push("A follow-up moved the read: treatment delivered without contact still acts on the body, so the band rises.");
    }
    if (f.sterile_wound === "yes") {
      score += 1;
      followReasons.push("A follow-up moved the read: sterile supply for a wound or mucosa contact adds a surface-contact burden the answers missed.");
    }

    const reasons = [];
    const flags = [];
    const purposeMap = {
      diagnose: "The stated purpose is diagnosis, which gives the output a clinical decision role.",
      treat: "It treats, alleviates or replaces something in the body, a higher weight use than monitoring.",
      monitor: "It monitors a condition or vital sign, a mid-weight clinical use.",
      prevent: "It is positioned as disease prevention.",
      wellness: "The stated purpose is wellness only, with no disease claim.",
      research: "It is framed as research use, which is not a marketable clinical position."
    };
    reasons.push(purposeMap[a.purpose]);

    if (a.form === "software") reasons.push("Software-only delivery does not shrink scope. Medical software is judged on what its output is used for.");
    if (a.form === "ivd_reagent") reasons.push("IVD reagents are regulated as devices regardless of how they are sold.");
    if (a.form === "ivd_instrument") reasons.push("IVD instruments carry their own registration path alongside the reagents they run.");
    if (a.contact === "implant") reasons.push("Implanted or long-term indwelling contact is an explicit high-risk determinant.");
    if (a.contact === "invasive") reasons.push("Surgically invasive contact raises the tier before any other factor is weighed.");
    if (a.contact === "surface_long") reasons.push("Surface contact beyond 24 hours is treated more severely than transient contact.");
    if (a.energy === "active") reasons.push("It is an active device: operation depends on a power source, which is a classification determinant in its own right.");
    if (a.users !== "clinician") reasons.push("Operation by a lay user adds a usability and labelling burden.");
    if (a.claims === "disease") reasons.push("Public claims include disease prevention, diagnosis or treatment, which keeps the product in device scope.");
    if (a.sterile === "sterile") reasons.push("A sterile barrier brings sterilization validation and aseptic processing into the dossier.");

    if (a.form === "software" && (a.purpose === "diagnose" || a.purpose === "treat")) {
      flags.push("Algorithm-driven clinical output: software research, algorithm traceability and cybersecurity documentation will be expected.");
    }
    if (a.ivd_use === "blood") flags.push("Blood screening and transplant matching IVDs sit in the highest risk group.");
    if (a.users === "lay" || a.users === "both") flags.push("Lay-user operation: usability testing and lay-readable labelling should be planned early.");
    if (a.sterile === "sterile") flags.push("Sterile supply: sterilization method validation and shelf-life evidence belong in the research materials.");
    if (a.claims === "unsure") flags.push("Claims are unsettled. Fix the intended-use sentence before filing, because it determines the band.");
    if ((a.form === "software" || a.form === "combined") && a.claims === "disease") {
      flags.push("Software with a disease claim: if the algorithm interprets the signal rather than displaying it, the software component can face Class III evidence expectations. The class above follows the device as described; confirm the algorithm's role before you rely on it.");
    }
    if (a.applicant === "overseas") flags.push("Overseas applicant: the filing goes to NMPA through a nominated domestic agent, and the dossier is translated.");

    const read = window.RegPathEngine.classify(a, f, D, state.catalog, state.productName, state.description);
    const band = read.band;

    if (read.reason) reasons.unshift(read.reason);
    if (read.precedentBand && read.precedentBand !== read.ruleBand) {
      reasons.push("The nearest catalogue precedent reads Class " + read.precedentBand + ", while the rule read lands on Class " + read.ruleBand + ". Reconciliation kept Class " + read.band + ".");
    }
    if (followReasons.length) reasons.push.apply(reasons, followReasons);
    if (state.followDefs.length && Object.keys(f).length) {
      reasons.push("The tool asked " + state.followDefs.length + " follow-up question" + (state.followDefs.length > 1 ? "s" : "") + " where the answers disagreed; every answer is in the audit trail.");
    }
    const b = D.bands[band];
    const dossier = (D.dossiers[band] || []).slice();
    const openQuestions = D.openQuestions.slice();
    if (a.applicant === "overseas") {
      dossier.unshift("Nominated domestic agent authorisation, power of attorney and translated dossier");
      openQuestions.unshift("Name the domestic agent, and confirm whether the agent or the manufacturer holds the registration certificate.");
    }
    return {
      band,
      ruleBand: read.ruleBand,
      precedentBand: read.precedentBand,
      precedentCode: read.precedentCode,
      precedentUnanimous: read.precedentUnanimous,
      readSource: read.source,
      readReason: read.reason,
      draftBand: read.ruleBand,
      pivots: buildPivots(a),
      bandInfo: b,
      reasons,
      flags,
      dossier,
      timeline: D.timelines[band],
      pitfalls: D.pitfalls[band] || [],
      openQuestions,
      score: read.score
    };
  }

  function buildClaims(an) {
    const a = state.answers;
    const b = an.bandInfo;
    const claims = [
      {
        id: "status",
        kind: "Regulatory status",
        confidence: b.confidence,
        title: an.band === "NONE" ? "On the current description, this is likely outside device regulation" : "This product is likely regulated as a medical device in China",
        body: an.band === "NONE"
          ? "The stated purpose and claims stay in wellness territory, and there is no patient contact. That keeps it out of device scope on paper, but only while the claims stay non-medical."
          : "The intended use, the form of the product and how it contacts the body all point to device regulation. The reasoning below is what a reviewer should check first.",
        basis: an.reasons.slice(0, 4).join(" ")
      },
      {
        id: "band",
        kind: "Classification",
        confidence: b.confidence,
        title: "Most likely tier: " + b.name,
        body: b.note,
        basis: "Determinants weighed: " + an.reasons.slice(0, 3).join(" ")
      },
      {
        id: "path",
        kind: "Pathway",
        confidence: "High",
        title: a.applicant === "overseas"
          ? (an.band === "I" ? "Imported Class I record filing with NMPA, through a nominated domestic agent" : "Imported registration with NMPA, through a nominated domestic agent")
          : b.pathway,
        body: "Competent authority: " + (a.applicant === "overseas"
          ? "National Medical Products Administration (NMPA), with a nominated domestic agent"
          : b.authority) + ".",
        basis: "Pathway follows the class band under the Medical Device Supervision and Administration Regulation and the Registration and Record Filing Measures."
      },
      {
        id: "dossier",
        kind: "Dossier",
        confidence: "Medium",
        title: "Documents to assemble for this band",
        body: an.dossier.map((x, i) => (i + 1) + ". " + x).join("\n"),
        basis: "Derived from the standard dossier structure for the band. The exact list depends on the review centre and the product's technical characteristics."
      },
      {
        id: "timeline",
        kind: "Timeline",
        confidence: "Low",
        title: "Indicative end-to-end timeline",
        body: an.timeline,
        basis: "Range reflects common experience, not a statutory commitment. Testing queues and deficiency notices move it materially."
      },
      {
        id: "risks",
        kind: "Risks",
        confidence: "Medium",
        title: "Where this usually goes wrong",
        body: an.pitfalls.map((x, i) => (i + 1) + ". " + x).join("\n"),
        basis: (an.flags.length ? "Boundary flags raised: " + an.flags.join(" ") : "No boundary flags raised on the current answers.") + " Risk list is drawn from recurring review deficiencies in this band."
      },
      {
        id: "questions",
        kind: "Open questions",
        confidence: "High",
        title: "Settle these before you file",
        body: an.openQuestions.map((x, i) => (i + 1) + ". " + x).join("\n"),
        basis: "Each question maps to a classification determinant or a dossier dependency that the answers above cannot resolve."
      }
    ];
    return claims;
  }

  function renderReview() {
    renderTrace();
    const host = $("#claims");
    host.innerHTML = "";
    const total = state.claims.length;
    const done = Object.keys(state.decisions).length;
    $("#counter").textContent = done + " of " + total + " reviewed";
    $("#exportBtn").disabled = done < total;

    state.claims.forEach((c) => {
      const card = el("div", "claim" + (state.decisions[c.id] ? " done" : ""));
      card.dataset.id = c.id;

      const meta = el("div", "meta");
      meta.appendChild(el("span", "chip", c.kind));
      meta.appendChild(el("span", "chip " + c.confidence.toLowerCase(), c.confidence + " confidence"));
      const badge = el("span", "status-badge", state.decisions[c.id] ? labelOf(state.decisions[c.id]) : "Needs review");
      meta.appendChild(badge);
      card.appendChild(meta);

      card.appendChild(el("h3", "", c.title));
      const body = el("p", "body");
      body.style.whiteSpace = "pre-wrap";
      body.textContent = state.edits[c.id] || c.body;
      card.appendChild(body);
      card.appendChild(el("div", "basis", c.basis));

      const decide = el("div", "decide");
      [["accept", "Accept"], ["edit", "Edit"], ["reject", "Reject"]].forEach(([act, txt]) => {
        const b = el("button", act === "reject" ? "reject" : "", txt);
        if (state.decisions[c.id] === act) b.classList.add("on");
        b.onclick = () => {
          if (act === "edit") {
            const box = card.querySelector(".editbox");
            box.classList.toggle("show");
            if (box.classList.contains("show")) box.querySelector("textarea").value = state.edits[c.id] || c.body;
            return;
          }
          state.decisions[c.id] = act;
          renderReview();
        };
        decide.appendChild(b);
      });
      card.appendChild(decide);

      const box = el("div", "editbox");
      const ta = el("textarea");
      ta.rows = 6;
      box.appendChild(ta);
      const save = el("button", "btn btn-ghost btn-small", "Save edit");
      save.style.marginTop = "8px";
      save.onclick = () => {
        state.edits[c.id] = ta.value;
        state.decisions[c.id] = "edit";
        renderReview();
      };
      box.appendChild(save);
      card.appendChild(box);

      host.appendChild(card);
    });
  }

  function labelOf(d) {
    return d === "accept" ? "Accepted" : d === "edit" ? "Edited and accepted" : "Rejected";
  }

  function fmtDate(d) {
    return d.toLocaleString("en-GB", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function buildMarkdown(narrative) {
    const an = state.analysis;
    const b = an.bandInfo;
    const lines = [];
    lines.push("# RegPath brief - " + state.productName);
    lines.push("");
    lines.push("_Prepared " + fmtDate(new Date()) + " with a deterministic rule engine and a human review checkpoint._");
    lines.push("");
    lines.push("## Product snapshot");
    lines.push(state.description.trim());
    lines.push("");
    lines.push("Applicant: " + (state.answers.applicant === "overseas"
      ? "manufacturer outside China, filing through a nominated domestic agent."
      : "manufacturer inside China, filing in its own name."));
    lines.push("");
    if (narrative) {
      lines.push("## Founder narrative, generated by a free model");
      lines.push(narrative);
      lines.push("");
    }
    lines.push("## Regulatory status");
    const c1 = state.claims.find((c) => c.id === "status");
    lines.push(decisionText(c1));
    lines.push("");
    lines.push("## Classification and pathway");
    lines.push("Most likely tier: **" + b.name + "**");
    lines.push("");
    const pathClaim = state.claims.find((c) => c.id === "path");
    const pathDecision = pathClaim ? state.decisions[pathClaim.id] : null;
    let authority = state.answers.applicant === "overseas"
      ? "National Medical Products Administration (NMPA), with a nominated domestic agent"
      : b.authority;
    let pathwayText = b.pathway;
    if (state.answers.applicant === "overseas") {
      pathwayText = an.band === "I"
        ? "Imported Class I record filing with NMPA, through a nominated domestic agent."
        : "Imported registration with NMPA, including technical review and a quality management system inspection, through a nominated domestic agent.";
    }
    if (pathClaim && pathDecision === "edit" && state.edits[pathClaim.id]) {
      authority = state.edits[pathClaim.id].replace(/^Competent authority:\s*/i, "");
    } else if (pathClaim && pathDecision === "reject") {
      authority = "REJECTED BY REVIEWER. Confirm the competent authority before reliance: " + b.authority;
    }
    lines.push("Authority: " + authority);
    lines.push("");
    lines.push("Pathway: " + pathwayText);
    lines.push("");
    lines.push("Why: " + an.reasons.join(" "));
    if (an.flags.length) {
      lines.push("");
      lines.push("Boundary flags: " + an.flags.join(" "));
    }
    lines.push("");
    if (state.catalog.length) {
      lines.push("## Closest catalogue entries");
      state.catalog.forEach((c) => lines.push("- " + c.c + " " + c.n + " (Class " + c.t + ")"));
      lines.push("");
      lines.push("Nearest rows by name. Accessories such as electrodes and leads can rank above the device itself, so read the code before the class.");
      lines.push("");
    }
    if (an.pivots && an.pivots.length) {
      lines.push("## What would change this answer");
      an.pivots.forEach((p) => lines.push("- " + p));
      lines.push("");
    }
    lines.push("## Dossier checklist");
    const dossier = decisionText(state.claims.find((c) => c.id === "dossier"));
    dossier.split("\n").forEach((x) => lines.push("- " + x.replace(/^\d+\.\s*/, "")));
    lines.push("");
    lines.push("## Indicative timeline");
    lines.push(decisionText(state.claims.find((c) => c.id === "timeline")));
    lines.push("");
    lines.push("## Risks to plan around");
    decisionText(state.claims.find((c) => c.id === "risks")).split("\n").forEach((x) => lines.push("- " + x.replace(/^\d+\.\s*/, "")));
    lines.push("");
    lines.push("## Questions to settle before filing");
    decisionText(state.claims.find((c) => c.id === "questions")).split("\n").forEach((x) => lines.push("- " + x.replace(/^\d+\.\s*/, "")));
    lines.push("");
    if (state.followDefs.length && Object.keys(state.followups).length) {
      lines.push("## Follow-up answers");
      state.followDefs.forEach((f) => {
        const o = f.options.find((x) => x.v === state.followups[f.id]);
        lines.push("- " + f.q + " " + (o ? o.t : "unanswered"));
      });
      lines.push("");
    }
    lines.push("## Review log (founder checkpoints)");
    state.claims.forEach((c) => {
      const d = state.decisions[c.id];
      lines.push("- " + c.kind + ": " + labelOf(d) + " (" + fmtDate(new Date()) + ")");
    });
    lines.push("");
    lines.push("## Runtime and cost");
    lines.push("- Model calls: " + state.model.calls);
    lines.push("- Estimated cost: 0 (no paid model, no paid credit)");
    lines.push("- Rule engine: deterministic, runs in the browser");
    lines.push("");
    lines.push("## Disclaimer");
    lines.push(D.disclaimer);
    lines.push("");
    lines.push("Sources considered:");
    D.sources.forEach((s) => lines.push("- " + s));
    return lines.join("\n");
  }

  function decisionText(c) {
    const d = state.decisions[c.id];
    if (d === "reject") return "REJECTED BY REVIEWER. Treat as unresolved and do not rely on it: " + c.body;
    if (d === "edit") return state.edits[c.id] || c.body;
    return c.body;
  }

  function auditJson() {
    return JSON.stringify({
      product: state.productName,
      description: state.description,
      answers: state.answers,
      band: state.analysis.band,
      score: state.analysis.score,
      claims: state.claims.map((c) => ({ id: c.id, kind: c.kind, confidence: c.confidence, decision: state.decisions[c.id], text: state.edits[c.id] || c.body })),
      followups: state.followDefs.map((f) => ({ question: f.q, why: f.why, answer: state.followups[f.id] || null })),
      catalog: state.catalog.map((c) => ({ code: c.c, name: c.n, class: c.t })),
      trace: state.trace.map((t) => ({ step: t.label, detail: t.detail, status: t.status })),
      pivots: (state.analysis && state.analysis.pivots) || [],
      model: { provider: state.model.provider, model: state.model.model, calls: state.model.calls, error: state.model.error },
      generatedAt: new Date().toISOString(),
      disclaimer: D.disclaimer
    }, null, 2);
  }

  function download(name, text, type) {
    const blob = new Blob([text], { type: type || "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  async function maybeNarrative() {
    if (state.model.provider === "off") return "";
    if (state.model.provider === "openrouter") {
      if (!state.model.key) { state.model.error = "No key supplied, deterministic brief used."; return ""; }
      try {
        const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + state.model.key },
          body: JSON.stringify({
            model: state.model.model,
            messages: [
              { role: "system", content: "You write a short, plain-language orientation for a medtech founder. No legal advice, no guarantees. Maximum 120 words." },
              { role: "user", content: "Product: " + state.productName + ". " + state.description + " Likely tier: " + state.analysis.bandInfo.name + "." }
            ]
          })
        });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const j = await r.json();
        state.model.calls += 1;
        return j.choices[0].message.content.trim();
      } catch (e) {
        state.model.error = String(e.message || e);
        return "";
      }
    }
    return "";
  }

  async function goBrief() {
    const narrative = await maybeNarrative();
    const md = buildMarkdown(narrative);
    $("#briefText").textContent = md;
    const start = state.startedAt || new Date();
    const mins = Math.max(1, Math.round((Date.now() - start.getTime()) / 60000));
    $("#mElapsed").textContent = mins + " min";
    $("#mClaims").textContent = state.claims.length;
    $("#mCalls").textContent = state.model.calls;
    $("#mCost").textContent = "\u00a50";
    if (state.model.error) $("#modelNote").textContent = "Free model note: " + state.model.error;
    else if (state.model.calls > 0) $("#modelNote").textContent = "Narrative generated by " + state.model.model + " through the free tier. Logged in the audit trail.";
    else $("#modelNote").textContent = "No model inference ran. The brief comes from the deterministic rule engine, so it costs nothing and works offline.";
    show("s-brief");
  }

  const SAMPLE = {
    name: "CardioSight Home ECG",
    description: "A wrist-worn patch that records a single-lead ECG for up to 14 days and flags possible atrial fibrillation for a cardiologist to confirm. Consumers wear it at home; clinicians read the report.",
    answers: { purpose: "monitor", form: "combined", contact: "surface_long", energy: "active", users: "lay", sterile: "non_sterile", ivd_use: "na", applicant: "domestic", claims: "disease" }
  };

  function fillSample() {
    state.answers = Object.assign({}, SAMPLE.answers);
    state.decisions = {};
    state.edits = {};
    state.claims = [];
    state.followups = {};
    state.followDefs = [];
    $("input#productName").value = SAMPLE.name;
    $("textarea#description").value = SAMPLE.description;
    document.querySelectorAll("#questions .option").forEach((o) => {
      o.classList.toggle("sel", state.answers[o.dataset.q] === o.dataset.v);
    });
    updateGate();
    show("s-intake");
    progress(1);
    $("#runBtn").click();
  }

  function init() {
    renderQuestions();
    applyLang();
    progress(1);

    $("input#productName").addEventListener("input", updateGate);
    $("textarea#description").addEventListener("input", updateGate);

    $("#runBtn").onclick = () => {
      state.productName = $("input#productName").value.trim();
      state.description = $("textarea#description").value.trim();
      state.startedAt = new Date();
      state.followups = {};
      state.runToken++;
      $("#followups").innerHTML = "";
      if (detectFollowups().length) {
        renderFollowups();
      } else {
        state.followDefs = [];
        goReview();
      }
    };

    $("#followBtn").onclick = goReview;
    $("#followBack").onclick = () => { show("s-intake"); progress(1); };

    $("#exportBtn").onclick = goBrief;
    $("#backBtn").onclick = () => { show("s-intake"); progress(1); };
    $("#restartBtn").onclick = () => {
      state.answers = {}; state.decisions = {}; state.edits = {}; state.claims = [];
      state.followups = {}; state.followDefs = [];
      renderQuestions();
      $("input#productName").value = "";
      $("textarea#description").value = "";
      updateGate();
      show("s-intake");
      progress(1);
    };
    $("#downloadMd").onclick = () => download("regpath-brief.md", $("#briefText").textContent);
    $("#downloadJson").onclick = () => download("regpath-audit.json", auditJson(), "application/json");
    $("#startBtn").onclick = () => { show("s-intake"); progress(1); };
    $("#langBtn").onclick = () => {
      state.lang = state.lang === "zh" ? "en" : "zh";
      applyLang();
      renderQuestions();
      if ($("#s-follow").classList.contains("active")) renderFollowups();
    };

    const sampleRun = $("#sampleRun");
    if (sampleRun) sampleRun.onclick = fillSample;

    const sampleJump = $("#sampleJump");
    if (sampleJump) sampleJump.onclick = () => {
      const block = $("#sampleBlock");
      if (!block) return;
      block.open = true;
      block.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const fbCopy = $("#fbCopy");
    if (fbCopy) fbCopy.onclick = async () => {
      const issueUrl = "https://github.com/zyf2492313716-cloud/regpath/issues/new?title=RegPath%20feedback";
      try {
        await navigator.clipboard.writeText(issueUrl);
        fbCopy.textContent = "Copied";
        setTimeout(() => { fbCopy.textContent = "Copy the issue link"; }, 1800);
      } catch (err) {
        window.location.href = issueUrl;
      }
    };

    $("#modelBtn").onclick = () => $("#modelModal").classList.add("show");
    $("#modelClose").onclick = () => $("#modelModal").classList.remove("show");
    $("#modelSave").onclick = () => {
      state.model.provider = $("#provider").value;
      state.model.key = $("#keyInput").value.trim();
      state.model.model = $("#modelInput").value.trim() || state.model.model;
      $("#modelModal").classList.remove("show");
    };
  }

  document.addEventListener("DOMContentLoaded", init);
})();

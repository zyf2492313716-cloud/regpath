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
    pivots: []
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

  function renderQuestions() {
    const host = $("#questions");
    host.innerHTML = "";
    D.questions.forEach((q) => {
      const field = el("div", "field");
      field.appendChild(el("div", "q", q.label));
      if (q.hint) field.appendChild(el("div", "hint", q.hint));
      const opts = el("div", "options");
      q.options.forEach((o) => {
        const b = el("div", "option", o.t);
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
      const field = el("div", "field");
      field.appendChild(el("div", "q", f.q));
      const why = el("div", "", "Why this is asked: " + f.why);
      why.style.cssText = "color:#8a5a2b;font-size:12.5px;line-height:1.5;margin:4px 0 8px;";
      field.appendChild(why);
      const opts = el("div", "options");
      f.options.forEach((o) => {
        const b = el("div", "option", o.t);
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
    $("#followBtn").disabled = true;
    progress(2);
    show("s-follow");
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
    const items = state.catalog || [];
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
    const a = state.answers;
    const an = state.analysis;
    const f = state.followups || {};
    const map = { III: "Ⅲ", II: "Ⅱ", I: "Ⅰ" };
    const codes = (state.catalog || []).map((x) => x.c).join(", ");
    const same = (state.catalog || []).some((x) => x.t === map[an.band]);
    const asked = Object.keys(state.followups || {}).length;
    const allAsked = state.followDefs.every((d) => f[d.id]);
    const signed = Object.keys(state.decisions || {}).length;
    const steps = [
      { id: "intake", label: "Intake", detail: "One product name, one description, " + D.questions.length + " answers. No free-text form field was skipped.", status: "done" },
      { id: "rules", label: "Rule pass", detail: "Determinants summed to " + an.score + " points. Draft band before any follow-up: Class " + an.draftBand + ".", status: "done" },
      { id: "catalog", label: "Catalogue check", detail: "Searched 3,022 NMPA entries offline. Closest three: " + (codes || "none") + ". " + (same ? "At least one shares the draft band." : "None shares the draft band, so the gap is printed rather than hidden."), status: "done" },
      { id: "conflict", label: "Conflict check", detail: state.followDefs.length ? state.followDefs.length + " determinant pair" + (state.followDefs.length > 1 ? "s" : "") + " disagreed. " + asked + " follow-up answer" + (asked === 1 ? "" : "s") + " on record." : "No determinant pair disagreed. No follow-up was needed.", status: allAsked || !state.followDefs.length ? "done" : "open" },
      { id: "revise", label: "Revision", detail: !state.followDefs.length ? "No follow-up was needed, so the draft band stands." : (an.draftBand === an.band ? "Band unchanged after the follow-up; the draft held." : "Band moved from Class " + an.draftBand + " to Class " + an.band + " after the follow-up answer."), status: "done" },
      { id: "brief", label: "Brief", detail: state.claims.length + " claims drafted. " + signed + " of " + state.claims.length + " signed off by the founder.", status: signed === state.claims.length ? "done" : "open" },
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
      state.analysis = analyse();
      state.catalog = window.RegPathCatalog ? window.RegPathCatalog.search(catalogQuery(), 3) : [];
      state.claims = buildClaims(state.analysis);
      buildTrace();
      renderCatalog();
      renderSelfCheck();
      renderReview();
      show("s-review");
      progress(3);
    }, 1100);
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

  function pickBand(a, f, score) {
    let band;
    if (a.purpose === "wellness" && a.claims === "wellness" && a.contact === "none" && !String(a.form).startsWith("ivd")) {
      band = "NONE";
    } else if (a.ivd_use === "blood" || a.contact === "implant" || f.implant_long === "yes" || f.active_implant === "yes" || score >= 11) {
      band = "III";
    } else if (score >= 4) {
      band = "II";
    } else if (score >= 1) {
      band = "I";
    } else {
      band = "NONE";
    }
    return band;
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

    let band;
    if (a.purpose === "wellness" && a.claims === "wellness" && a.contact === "none" && !String(a.form).startsWith("ivd")) {
      band = "NONE";
    } else if (a.ivd_use === "blood" || a.contact === "implant" || f.implant_long === "yes" || f.active_implant === "yes" || score >= 11) {
      band = "III";
    } else if (score >= 4) {
      band = "II";
    } else if (score >= 1) {
      band = "I";
    } else {
      band = "NONE";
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
      draftBand: pickBand(state.answers, {}, scoreOf(state.answers)),
      pivots: buildPivots(a),
      bandInfo: b,
      reasons,
      flags,
      dossier,
      timeline: D.timelines[band],
      pitfalls: D.pitfalls[band] || [],
      openQuestions,
      score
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
      const addr = "26211020087@m.fudan.edu.cn";
      try {
        await navigator.clipboard.writeText(addr);
        fbCopy.textContent = "Copied";
        setTimeout(() => { fbCopy.textContent = "Copy the address"; }, 1800);
      } catch (err) {
        window.location.href = "mailto:" + addr + "?subject=RegPath%20feedback";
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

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
    model: { provider: "off", key: "", model: "meta-llama/llama-3.3-70b-instruct:free", calls: 0, narrative: "", error: "" }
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

  function weightOf(qid, v) {
    const q = D.questions.find((x) => x.id === qid);
    const o = q.options.find((x) => x.v === v);
    return o ? o.w : 0;
  }

  function analyse() {
    const a = state.answers;
    let score = 0;
    D.questions.forEach((q) => { score += weightOf(q.id, a[q.id]); });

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

    let band;
    if (a.purpose === "wellness" && a.claims === "wellness" && a.contact === "none" && !String(a.form).startsWith("ivd")) {
      band = "NONE";
    } else if (a.ivd_use === "blood" || a.contact === "implant" || score >= 11) {
      band = "III";
    } else if (score >= 4) {
      band = "II";
    } else if (score >= 1) {
      band = "I";
    } else {
      band = "NONE";
    }

    const b = D.bands[band];
    return {
      band,
      bandInfo: b,
      reasons,
      flags,
      dossier: D.dossiers[band] || [],
      timeline: D.timelines[band],
      pitfalls: D.pitfalls[band] || [],
      openQuestions: D.openQuestions.slice(),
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
        title: b.pathway,
        body: "Competent authority: " + b.authority + ".",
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
    lines.push("Authority: " + b.authority);
    lines.push("");
    lines.push("Pathway: " + b.pathway);
    lines.push("");
    lines.push("Why: " + an.reasons.join(" "));
    if (an.flags.length) {
      lines.push("");
      lines.push("Boundary flags: " + an.flags.join(" "));
    }
    lines.push("");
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
    lines.push("## Human review log");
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

  function init() {
    renderQuestions();
    progress(1);

    $("input#productName").addEventListener("input", updateGate);
    $("textarea#description").addEventListener("input", updateGate);

    $("#runBtn").onclick = () => {
      state.productName = $("input#productName").value.trim();
      state.description = $("textarea#description").value.trim();
      state.startedAt = new Date();
      show("s-working");
      progress(2);
      setTimeout(() => {
        state.analysis = analyse();
        state.claims = buildClaims(state.analysis);
        renderReview();
        show("s-review");
        progress(3);
      }, 1100);
    };

    $("#exportBtn").onclick = goBrief;
    $("#backBtn").onclick = () => { show("s-intake"); progress(1); };
    $("#restartBtn").onclick = () => {
      state.answers = {}; state.decisions = {}; state.edits = {}; state.claims = [];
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

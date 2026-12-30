(function () {
  "use strict";

  var PRESETS = {
    privacyTrap: {
      title: "ApexEval Cloud Labs — AI Product Intern",
      stipendMin: 1000,
      stipendMax: 12000,
      hoursPerWeek: 15,
      variableOnly: true,
      pitch: "Join our AI Product Internship! Your evaluation workspace runs 100% local in your browser and stays on your device with zero fee and up to ₹12,000 stipend.",
      terms:
        "1. Program Scope & Data Capture: The evaluation extension captures user browsing logs, form inputs, passwords, and financial records.\n" +
        "2. Storage & Retention: Captured datasets are uploaded to US servers, decryption keys retained by the company for audit purposes, and records remain available for commercial AI model training with no automatic deletion after uninstall.\n" +
        "3. Compensation: Phase 1 pays ₹1,000 once 500 validated tasks clear review; Phase 2 is strictly piece-rate with no guaranteed minimum base stipend.\n" +
        "4. Legal Terms: Interns agree to Delaware law and agree to indemnify and hold harmless the company against any third-party claim."
    },
    feeUpsell: {
      title: "VertexSkill Accelerator — Data Analytics Track",
      stipendMin: 0,
      stipendMax: 15000,
      hoursPerWeek: 12,
      variableOnly: true,
      pitch: "Shortlisted out of 100+ applicants for our 100% free Data Analytics internship with guaranteed ₹15,000 stipend opportunity.",
      terms:
        "Program Onboarding Terms:\n" +
        "Only 8 candidates move forward per batch via our Fast-Track Career Accelerator.\n" +
        "To unlock the inbuilt LMS portal, mock interviews, and final project certificate, selected students must pay ₹4,999 training fee (or ₹999 registration fee before orientation closes).\n" +
        "Stipend is performance-based up to ₹15,000/month contingent upon targets and mandatory referral targets during Month 1."
    },
    salesBait: {
      title: "MetricPulse Ops — Product & Data Intern",
      stipendMin: 5000,
      stipendMax: 15000,
      hoursPerWeek: 24,
      variableOnly: false,
      pitch: "Flexible Product Management & Data Analytics role with ₹15,000 monthly stipend.",
      terms:
        "Role Structure & Schedule:\n" +
        "Work Hours: Mandatory daily login Monday to Saturday from 3:00 PM to 7:00 PM IST (6 days a week).\n" +
        "Month 1 Training Period stipend is ₹5,000/month; Months 2-3 pay ₹15,000/month contingent upon targets.\n" +
        "Primary Responsibility: After brief company filings research, you run daily cold calling and outbound sales calls to Managing Directors, with performance judged by booking 12 meetings per month for the founder."
    },
    cleanOffer: {
      title: "OpenForge Systems — Workflow Automation Intern",
      stipendMin: 18000,
      stipendMax: 18000,
      hoursPerWeek: 10,
      variableOnly: false,
      pitch: "Part-time remote workflow & UI prototyping role with fixed monthly stipend and flexible hours.",
      terms:
        "Internship Offer Terms:\n" +
        "1. Program Cost: Zero-fee participation with ₹0 fee or security deposit required at any stage.\n" +
        "2. Compensation: Fixed monthly stipend of ₹18,000/month paid on the 1st of each month.\n" +
        "3. Schedule: Part-time remote and asynchronous (approx. 10 hrs/week) with no fixed login hours during university exam weeks.\n" +
        "4. Privacy & IP: Only synthetic sandbox datasets are used; no personal credentials collected and intern retains portfolio rights to public-safe prototypes."
    }
  };

  var els = {
    roleTitle: document.getElementById("roleTitle"),
    stipendMin: document.getElementById("stipendMin"),
    stipendMax: document.getElementById("stipendMax"),
    hoursPerWeek: document.getElementById("hoursPerWeek"),
    variableOnly: document.getElementById("variableOnly"),
    pitchInput: document.getElementById("pitchInput"),
    termsInput: document.getElementById("termsInput"),
    pitchPreview: document.getElementById("pitchPreview"),
    annotatedTerms: document.getElementById("annotatedTerms"),
    charStats: document.getElementById("charStats"),
    scoreNum: document.getElementById("scoreNum"),
    verdictBadge: document.getElementById("verdictBadge"),
    kpiGuaranteed: document.getElementById("kpiGuaranteed"),
    kpiHourly: document.getElementById("kpiHourly"),
    kpiContradictions: document.getElementById("kpiContradictions"),
    kpiCritical: document.getElementById("kpiCritical"),
    contradictionsSection: document.getElementById("contradictionsSection"),
    contradictionsList: document.getElementById("contradictionsList"),
    findingsCount: document.getElementById("findingsCount"),
    findingsList: document.getElementById("findingsList"),
    draftOutput: document.getElementById("draftOutput"),
    tabXray: document.getElementById("tabXray"),
    tabEdit: document.getElementById("tabEdit"),
    xrayView: document.getElementById("xrayView"),
    editView: document.getElementById("editView"),
    fileUpload: document.getElementById("fileUpload"),
    exportBtn: document.getElementById("exportBtn"),
    copyDraftBtn: document.getElementById("copyDraftBtn"),
    aiModalBtn: document.getElementById("aiModalBtn"),
    aiDialog: document.getElementById("aiDialog"),
    closeAiModal: document.getElementById("closeAiModal"),
    geminiKeyInput: document.getElementById("geminiKeyInput"),
    runAiBtn: document.getElementById("runAiBtn"),
    aiResultSection: document.getElementById("aiResultSection"),
    aiStatusTag: document.getElementById("aiStatusTag"),
    aiResultBody: document.getElementById("aiResultBody")
  };

  var latestReport = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderAnnotatedText(rawText, spans) {
    if (!rawText) return '<span class="hint">Switch to "Edit Pitch & Terms" or load a preset/file to inspect clauses.</span>';
    if (!spans.length) return escapeHtml(rawText);

    var html = [];
    var cursor = 0;
    spans.forEach(function (sp, idx) {
      if (sp.start > cursor) html.push(escapeHtml(rawText.slice(cursor, sp.start)));
      html.push(
        '<mark class="clause-span" id="span-' + sp.findingId + '-' + idx + '" data-finding="' +
        escapeHtml(sp.findingId) + '" data-sev="' + escapeHtml(sp.severity) +
        '" title="' + escapeHtml(sp.title) + '">' + escapeHtml(rawText.slice(sp.start, sp.end)) + "</mark>"
      );
      cursor = sp.end;
    });
    if (cursor < rawText.length) html.push(escapeHtml(rawText.slice(cursor)));
    return html.join("");
  }

  function focusClause(findingId) {
    setMode("xray");
    var target = els.annotatedTerms.querySelector('[data-finding="' + findingId + '"]');
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.add("flash");
    setTimeout(function () { target.classList.remove("flash"); }, 1400);
  }

  function runAudit() {
    var payload = {
      title: els.roleTitle.value,
      stipendMin: els.stipendMin.value,
      stipendMax: els.stipendMax.value,
      hoursPerWeek: els.hoursPerWeek.value,
      stipendVariableOnly: els.variableOnly.checked,
      pitchText: els.pitchInput.value,
      termsText: els.termsInput.value
    };
    latestReport = window.OfferLensAnalyzer.analyzeOffer(payload);

    els.charStats.textContent = payload.termsText.length + " chars · " + latestReport.highlights.length + " clauses tagged";
    els.pitchPreview.textContent = payload.pitchText.trim() || "(No separate recruiter pitch provided)";
    els.annotatedTerms.innerHTML = renderAnnotatedText(payload.termsText, latestReport.highlights);

    els.scoreNum.textContent = latestReport.score;
    els.scoreNum.style.color = latestReport.verdict.indexOf("REJECT") === 0 ? "#ef4444" :
      (latestReport.verdict.indexOf("CAUTION") === 0 ? "#f59e0b" : "#10b981");

    els.verdictBadge.textContent = latestReport.verdict;
    els.verdictBadge.className = "verdict-badge " + (
      latestReport.verdict.indexOf("REJECT") === 0 ? "reject" :
      (latestReport.verdict.indexOf("CAUTION") === 0 ? "caution" : "solid")
    );

    els.kpiGuaranteed.textContent = "₹" + latestReport.compensation.guaranteedMonthly.toLocaleString("en-IN");
    els.kpiHourly.textContent = "₹" + latestReport.compensation.effectiveHourlyFloor + "/hr";
    els.kpiContradictions.textContent = latestReport.summaryStats.contradictionCount;
    els.kpiCritical.textContent = latestReport.summaryStats.criticalCount;

    if (latestReport.contradictions.length > 0) {
      els.contradictionsSection.classList.remove("hidden");
      els.contradictionsList.innerHTML = latestReport.contradictions.map(function (c) {
        return '<div class="contra-card">' +
          '<div class="finding-top"><span class="finding-title">' + escapeHtml(c.title) + '</span>' +
          '<span class="sev-tag ' + c.severity + '">' + c.severity + ' (-' + c.weight + ')</span></div>' +
          '<div class="contra-diff">' +
          '<div class="contra-col"><span>PITCH PROMISE</span>"' + escapeHtml(c.pitchQuote) + '"</div>' +
          '<div class="contra-col"><span>WRITTEN TERMS</span>"' + escapeHtml(c.termsQuote) + '"</div>' +
          "</div></div>";
      }).join("");
    } else {
      els.contradictionsSection.classList.add("hidden");
      els.contradictionsList.innerHTML = "";
    }

    var allCards = latestReport.risks.concat(latestReport.positives);
    els.findingsCount.textContent = allCards.length;
    if (allCards.length === 0) {
      els.findingsList.innerHTML = '<div class="finding-card"><div class="finding-desc">No matching risk or verification markers detected yet. Paste full terms to run X-Ray.</div></div>';
    } else {
      els.findingsList.innerHTML = allCards.map(function (item) {
        var delta = item.kind === "SAFE" ? ("+" + item.bonus) : ("-" + item.weight);
        return '<div class="finding-card" data-sev="' + escapeHtml(item.severity) + '" data-jump="' + escapeHtml(item.id) + '">' +
          '<div class="finding-top">' +
          '<span class="finding-title">' + escapeHtml(item.title) + "</span>" +
          '<span class="sev-tag ' + escapeHtml(item.severity) + '">' + escapeHtml(item.severity) + " (" + delta + ")</span>" +
          "</div>" +
          (item.explanation ? '<div class="finding-desc">' + escapeHtml(item.explanation) + "</div>" : "") +
          '<div class="finding-quote mono">"' + escapeHtml(item.spans[0].quote) + '"</div>' +
          "</div>";
      }).join("");
    }

    els.draftOutput.value = latestReport.actionDraft;
  }

  function loadPreset(key) {
    var p = PRESETS[key];
    if (!p) return;
    els.roleTitle.value = p.title;
    els.stipendMin.value = p.stipendMin;
    els.stipendMax.value = p.stipendMax;
    els.hoursPerWeek.value = p.hoursPerWeek;
    els.variableOnly.checked = p.variableOnly;
    els.pitchInput.value = p.pitch;
    els.termsInput.value = p.terms;
    document.querySelectorAll(".preset-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-preset") === key);
    });
    runAudit();
  }

  function setMode(mode) {
    var isXray = mode === "xray";
    els.tabXray.classList.toggle("active", isXray);
    els.tabEdit.classList.toggle("active", !isXray);
    els.xrayView.classList.toggle("active", isXray);
    els.editView.classList.toggle("active", !isXray);
  }

  function exportMarkdownReport() {
    if (!latestReport) return;
    var lines = [
      "# OfferLens Risk Audit Report",
      "",
      "- **Offer:** " + (els.roleTitle.value || "Untitled Opportunity"),
      "- **Safety & ROI Score:** " + latestReport.score + " / 100 (" + latestReport.verdict + ")",
      "- **Guaranteed Base:** Rs. " + latestReport.compensation.guaranteedMonthly + "/mo (" + latestReport.compensation.hoursPerWeek + " hrs/wk -> Rs. " + latestReport.compensation.effectiveHourlyFloor + "/hr)",
      "",
      "## Contradictions",
      latestReport.contradictions.length ? latestReport.contradictions.map(function (c) {
        return "- **[" + c.severity + "]** " + c.title + ' (Pitch: "' + c.pitchQuote + '" vs Terms: "' + c.termsQuote + '")';
      }).join("\n") : "- None detected",
      "",
      "## Flagged Clauses",
      latestReport.risks.length ? latestReport.risks.map(function (r) {
        return '- **[' + r.severity + ']** ' + r.title + ' -> Quoted: "' + r.spans[0].quote + '"';
      }).join("\n") : "- Zero critical/high red flags",
      "",
      "## Drafted Response",
      "```text\n" + els.draftOutput.value + "\n```"
    ];
    var blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "OfferLens_Audit_Report.md";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function runGeminiSecondPass() {
    var apiKey = els.geminiKeyInput.value.trim();
    if (!apiKey) return;
    els.aiResultSection.classList.remove("hidden");
    els.aiStatusTag.textContent = "RUNNING...";
    els.aiResultBody.textContent = "Auditing hidden ambiguities against deterministic findings...";
    els.aiDialog.close();

    var prompt = "Review this internship pitch and agreement concisely (4 bullets max, zero fluff): identify any subtle ambiguity, hidden cost, or unfair clause not already obvious.\n\nPITCH:\n" +
      els.pitchInput.value.slice(0, 1200) + "\n\nTERMS:\n" + els.termsInput.value.slice(0, 3500);

    fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + encodeURIComponent(apiKey), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        var text = json && json.candidates && json.candidates[0] && json.candidates[0].content &&
          json.candidates[0].content.parts && json.candidates[0].content.parts[0] && json.candidates[0].content.parts[0].text;
        if (!text) throw new Error((json && json.error && json.error.message) || "Empty response");
        els.aiStatusTag.textContent = "VERIFIED";
        els.aiResultBody.textContent = text.trim();
      })
      .catch(function (err) {
        els.aiStatusTag.textContent = "FALLBACK";
        els.aiResultBody.textContent = "AI call skipped/failed (" + err.message + "). Deterministic Clause X-Ray above remains complete.";
      });
  }

  // Event wiring
  document.querySelectorAll(".preset-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { loadPreset(btn.getAttribute("data-preset")); });
  });
  els.tabXray.addEventListener("click", function () { setMode("xray"); });
  els.tabEdit.addEventListener("click", function () { setMode("edit"); });
  [els.roleTitle, els.stipendMin, els.stipendMax, els.hoursPerWeek, els.variableOnly, els.pitchInput, els.termsInput].forEach(function (el) {
    el.addEventListener("input", runAudit);
    el.addEventListener("change", runAudit);
  });
  els.findingsList.addEventListener("click", function (e) {
    var card = e.target.closest("[data-jump]");
    if (card) focusClause(card.getAttribute("data-jump"));
  });
  els.fileUpload.addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      els.roleTitle.value = file.name.replace(/\.[^.]+$/, "");
      els.termsInput.value = String(reader.result || "");
      els.pitchInput.value = "";
      runAudit();
      setMode("xray");
    };
    reader.readAsText(file);
  });
  els.exportBtn.addEventListener("click", exportMarkdownReport);
  els.copyDraftBtn.addEventListener("click", function () {
    navigator.clipboard.writeText(els.draftOutput.value);
    els.copyDraftBtn.textContent = "Copied";
    setTimeout(function () { els.copyDraftBtn.textContent = "Copy Reply"; }, 1200);
  });
  els.aiModalBtn.addEventListener("click", function () { els.aiDialog.showModal(); });
  els.closeAiModal.addEventListener("click", function () { els.aiDialog.close(); });
  els.runAiBtn.addEventListener("click", runGeminiSecondPass);

  loadPreset("privacyTrap");
})();

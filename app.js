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

  var SIMPLE_AXIS_LABELS = {
    feeIntegrity: { ok: "No fees or deposits", bad: "Charges a fee or deposit" },
    privacySovereignty: { ok: "Respects your privacy", bad: "Over-reaches on data or keys" },
    payReality: { ok: "Clear guaranteed pay", bad: "Uncertain or low pay floor" },
    roleAuthenticity: { ok: "Matches the job title", bad: "Turns into cold-calling" },
    legalSchedule: { ok: "Fair terms & hours", bad: "Heavy legal or time lock-in" }
  };

  var SEV_HUMAN = {
    CRITICAL: "Major catch",
    HIGH: "High risk",
    MEDIUM: "Worth checking",
    SAFE: "Good sign"
  };

  var els = {
    roleTitle: document.getElementById("roleTitle"),
    stipendMin: document.getElementById("stipendMin"),
    stipendMax: document.getElementById("stipendMax"),
    hoursPerWeek: document.getElementById("hoursPerWeek"),
    variableOnly: document.getElementById("variableOnly"),
    grHourly: document.getElementById("grHourly"),
    grHours: document.getElementById("grHours"),
    grDaytime: document.getElementById("grDaytime"),
    prefsToggleBtn: document.getElementById("prefsToggleBtn"),
    prefsDrawer: document.getElementById("prefsDrawer"),
    profileSemesterBtn: document.getElementById("profileSemesterBtn"),
    profileBreakBtn: document.getElementById("profileBreakBtn"),
    pasteOwnBtn: document.getElementById("pasteOwnBtn"),
    displayRole: document.getElementById("displayRole"),
    displayScheduleSummary: document.getElementById("displayScheduleSummary"),
    pitchInput: document.getElementById("pitchInput"),
    termsInput: document.getElementById("termsInput"),
    pitchPreview: document.getElementById("pitchPreview"),
    annotatedTerms: document.getElementById("annotatedTerms"),
    charStats: document.getElementById("charStats"),
    scoreNum: document.getElementById("scoreNum"),
    verdictBadge: document.getElementById("verdictBadge"),
    verdictHeadline: document.getElementById("verdictHeadline"),
    kpiGuaranteed: document.getElementById("kpiGuaranteed"),
    kpiHourly: document.getElementById("kpiHourly"),
    kpiIllusion: document.getElementById("kpiIllusion"),
    simpleChecks: document.getElementById("simpleChecks"),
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
  var activeDraftMode = "primary";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderAnnotatedText(rawText, spans) {
    if (!rawText) return '<span class="hint-text">Switch to "Edit text &amp; pay" or upload a file to review an offer.</span>';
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

  function renderDraftBox() {
    if (!latestReport) return;
    els.draftOutput.value = latestReport.drafts[activeDraftMode] || latestReport.actionDraft;
  }

  function plainHeadline(report) {
    if (report.verdict.indexOf("REJECT") === 0) {
      if (report.contradictions.length > 0) return report.contradictions[0].title + ".";
      if (report.risks.length > 0) return report.risks[0].title + ".";
      return "Significant catches found in fees, privacy, or guaranteed pay.";
    }
    if (report.verdict.indexOf("CAUTION") === 0) {
      return "Worth asking for written confirmation before accepting.";
    }
    return "Clear terms, fee-free participation, and fits your limits.";
  }

  function runAudit() {
    var payload = {
      title: els.roleTitle.value,
      stipendMin: els.stipendMin.value,
      stipendMax: els.stipendMax.value,
      hoursPerWeek: els.hoursPerWeek.value,
      stipendVariableOnly: els.variableOnly.checked,
      pitchText: els.pitchInput.value,
      termsText: els.termsInput.value,
      guardrails: {
        targetHourly: els.grHourly.value,
        maxHoursPerWeek: els.grHours.value,
        blockDaytime: els.grDaytime.checked
      }
    };
    latestReport = window.OfferLensAnalyzer.analyzeOffer(payload);

    els.displayRole.textContent = payload.title.trim() || "Untitled offer";
    var payText = payload.stipendVariableOnly
      ? ("Up to ₹" + Number(payload.stipendMax || 0).toLocaleString("en-IN") + "/mo (variable)")
      : ("₹" + Number(payload.stipendMin || 0).toLocaleString("en-IN") + " fixed/mo");
    els.displayScheduleSummary.textContent = payText + " · " + (payload.hoursPerWeek || 0) + " hrs/week";

    var warnCount = latestReport.risks.length + latestReport.contradictions.length;
    els.charStats.textContent = warnCount === 0 ? "No warnings" : (warnCount + (warnCount === 1 ? " warning found" : " warnings found"));
    els.pitchPreview.textContent = payload.pitchText.trim() || "No separate recruiter message added.";
    els.annotatedTerms.innerHTML = renderAnnotatedText(payload.termsText, latestReport.highlights);

    var isReject = latestReport.verdict.indexOf("REJECT") === 0;
    var isCaution = latestReport.verdict.indexOf("CAUTION") === 0;
    els.scoreNum.textContent = latestReport.score;
    els.scoreNum.style.color = isReject ? "var(--risk)" : (isCaution ? "var(--warn)" : "var(--safe)");

    els.verdictBadge.textContent = isReject ? "Walk away" : (isCaution ? "Ask first" : "Looks safe");
    els.verdictBadge.className = "status-pill " + (isReject ? "reject" : (isCaution ? "caution" : "solid"));
    els.verdictHeadline.textContent = plainHeadline(latestReport);

    els.kpiGuaranteed.textContent = "₹" + latestReport.compensation.guaranteedMonthly.toLocaleString("en-IN") + " / mo";
    els.kpiHourly.textContent = "₹" + latestReport.compensation.effectiveHourlyFloor + " / hr";
    els.kpiIllusion.textContent = latestReport.compensation.illusionGapPct === 0
      ? "Matches promise"
      : (latestReport.compensation.illusionGapPct + "% uncertain");

    // Merge 5 core checks + college schedule conflict clearly into clean ✓ / ✗ checklist
    var scheduleOk = !latestReport.guardrails.some(function (g) { return !g.passed && (g.id === "GR_COLLEGE_WINDOW" || g.id === "GR_WEEKLY_CAP"); });
    var checkItems = latestReport.axes.map(function (ax) {
      var passed = ax.key === "legalSchedule" ? (ax.score >= 80 && scheduleOk) : (ax.score >= 80);
      var copy = SIMPLE_AXIS_LABELS[ax.key] || { ok: ax.label, bad: ax.label };
      return { passed: passed, text: passed ? copy.ok : copy.bad };
    });

    els.simpleChecks.innerHTML = checkItems.map(function (item) {
      return '<div class="check-row">' +
        '<span class="check-mark ' + (item.passed ? "ok" : "bad") + '">' + (item.passed ? "✓" : "✕") + "</span>" +
        "<span>" + escapeHtml(item.text) + "</span>" +
        "</div>";
    }).join("");

    if (latestReport.contradictions.length > 0) {
      els.contradictionsSection.classList.remove("hidden");
      els.contradictionsList.innerHTML = latestReport.contradictions.map(function (c) {
        return '<div class="contra-card">' +
          '<div class="finding-top"><span class="finding-title">' + escapeHtml(c.title) + '</span>' +
          '<span class="sev-label ' + c.severity + '">' + escapeHtml(SEV_HUMAN[c.severity] || c.severity) + "</span></div>" +
          '<div class="contra-diff">' +
          '<div class="contra-col"><span>Promised</span>"' + escapeHtml(c.pitchQuote) + '"</div>' +
          '<div class="contra-col"><span>Written terms</span>"' + escapeHtml(c.termsQuote) + '"</div>' +
          "</div></div>";
      }).join("");
    } else {
      els.contradictionsSection.classList.add("hidden");
      els.contradictionsList.innerHTML = "";
    }

    var allCards = latestReport.risks.concat(latestReport.positives);
    els.findingsCount.textContent = allCards.length;
    if (allCards.length === 0) {
      els.findingsList.innerHTML = '<div class="finding-card"><div class="finding-desc">No matching catches yet. Paste agreement terms to review line by line.</div></div>';
    } else {
      els.findingsList.innerHTML = allCards.map(function (item) {
        return '<div class="finding-card" data-sev="' + escapeHtml(item.severity) + '" data-jump="' + escapeHtml(item.id) + '">' +
          '<div class="finding-top">' +
          '<span class="finding-title">' + escapeHtml(item.title) + "</span>" +
          '<span class="sev-label ' + escapeHtml(item.severity) + '">' + escapeHtml(SEV_HUMAN[item.severity] || item.severity) + "</span>" +
          "</div>" +
          (item.explanation ? '<div class="finding-desc">' + escapeHtml(item.explanation) + "</div>" : "") +
          '<div class="finding-quote">"' + escapeHtml(item.spans[0].quote) + '"</div>' +
          "</div>";
      }).join("");
    }

    renderDraftBox();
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
    document.querySelectorAll(".preset-btn, .pill-btn[data-preset]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-preset") === key);
    });
    els.pasteOwnBtn.classList.remove("active");
    setMode("xray");
    runAudit();
  }

  function applyGuardrailProfile(mode) {
    var isSem = mode === "semester";
    els.profileSemesterBtn.classList.toggle("active", isSem);
    els.profileBreakBtn.classList.toggle("active", !isSem);
    els.grHourly.value = isSem ? 120 : 100;
    els.grHours.value = isSem ? 15 : 25;
    els.grDaytime.checked = isSem;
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
      "# OfferLens Summary Report",
      "",
      "- **Offer:** " + (els.roleTitle.value || "Untitled Opportunity"),
      "- **Score:** " + latestReport.score + " / 100 (" + latestReport.verdict + ")",
      "- **Guaranteed Pay:** Rs. " + latestReport.compensation.guaranteedMonthly + "/mo (" + latestReport.compensation.hoursPerWeek + " hrs/wk -> Rs. " + latestReport.compensation.effectiveHourlyFloor + "/hr)",
      "",
      "## Key Findings",
      latestReport.risks.length
        ? latestReport.risks.map(function (r) { return '- **' + r.title + '** ("' + r.spans[0].quote + '")'; }).join("\n")
        : "- No hidden traps or unfair fees detected.",
      "",
      "## Suggested Reply",
      els.draftOutput.value
    ];
    var blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "OfferLens_Summary.md";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function runGeminiSecondPass() {
    var apiKey = els.geminiKeyInput.value.trim();
    if (!apiKey) return;
    els.aiResultSection.classList.remove("hidden");
    els.aiStatusTag.textContent = "Checking...";
    els.aiResultBody.textContent = "Reading clauses for subtle catches...";
    els.aiDialog.close();

    var prompt = "In 4 plain bullets with zero jargon, highlight any subtle catch, hidden cost, or unfair clause in this internship pitch and agreement.\n\nPITCH:\n" +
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
        els.aiStatusTag.textContent = "Done";
        els.aiResultBody.textContent = text.trim();
      })
      .catch(function (err) {
        els.aiStatusTag.textContent = "Offline";
        els.aiResultBody.textContent = "Could not reach AI (" + err.message + "). The local clause check above still covers all catches.";
      });
  }

  document.querySelectorAll(".pill-btn[data-preset]").forEach(function (btn) {
    btn.addEventListener("click", function () { loadPreset(btn.getAttribute("data-preset")); });
  });
  els.pasteOwnBtn.addEventListener("click", function () {
    document.querySelectorAll(".pill-btn[data-preset]").forEach(function (b) { b.classList.remove("active"); });
    els.pasteOwnBtn.classList.add("active");
    setMode("edit");
  });
  els.prefsToggleBtn.addEventListener("click", function () {
    var open = els.prefsDrawer.classList.toggle("hidden");
    els.prefsToggleBtn.setAttribute("aria-expanded", String(!open));
  });
  document.querySelectorAll(".draft-tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeDraftMode = btn.getAttribute("data-draft");
      document.querySelectorAll(".draft-tab").forEach(function (b) { b.classList.toggle("active", b === btn); });
      renderDraftBox();
    });
  });
  els.profileSemesterBtn.addEventListener("click", function () { applyGuardrailProfile("semester"); });
  els.profileBreakBtn.addEventListener("click", function () { applyGuardrailProfile("break"); });
  els.tabXray.addEventListener("click", function () { setMode("xray"); });
  els.tabEdit.addEventListener("click", function () { setMode("edit"); });
  [els.roleTitle, els.stipendMin, els.stipendMax, els.hoursPerWeek, els.variableOnly, els.grHourly, els.grHours, els.grDaytime, els.pitchInput, els.termsInput].forEach(function (el) {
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
    setTimeout(function () { els.copyDraftBtn.textContent = "Copy message"; }, 1200);
  });
  els.aiModalBtn.addEventListener("click", function () { els.aiDialog.showModal(); });
  els.closeAiModal.addEventListener("click", function () { els.aiDialog.close(); });
  els.runAiBtn.addEventListener("click", runGeminiSecondPass);

  loadPreset("privacyTrap");
})();

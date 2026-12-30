(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.OfferLensAnalyzer = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var RISK_RULES = [
    {
      id: "FEE_TRAINING_UPSELL",
      category: "Fee & Upsell Trap",
      severity: "CRITICAL",
      weight: 32,
      title: "Mandatory training, LMS, or registration fee detected",
      explanation: "Legitimate internships do not charge candidates for onboarding, certificates, LMS access, or evaluation.",
      pattern: /\b(?:registration\s+fee|training\s+fee|security\s+deposit|lms\s+fee|certificate\s+fee|accelerator\s+fee|toolkit\s+fee|pay\s+(?:₹|rs\.?|inr|\$)\s*\d[\d,]*(?:\s+(?:registration|training|lms|certificate|accelerator|security)\s+(?:fee|deposit))?|(?:₹|rs\.?|inr|\$)\s*\d[\d,]*(?:\s*\/-\s*|\s+)(?:fee|deposit|plan|pro\s+membership))/gi
    },
    {
      id: "PRIVACY_CREDENTIAL_HARVEST",
      category: "Privacy & Key Scope",
      severity: "CRITICAL",
      weight: 28,
      title: "Sensitive personal, password, or financial scope claimed",
      explanation: "Captures high-risk personal context (credentials, banking/financial data, or private communications) beyond task scope.",
      pattern: /\b(?:passwords?|financial\s+records?|banking\s+data|payment\s+credentials?|private\s+messages?|decryption\s+keys?|encryption\s+keys?\s+(?:retained|stored|held))\b/gi
    },
    {
      id: "PRIVACY_CLOUD_COMMERCIAL_AI",
      category: "Privacy & Key Scope",
      severity: "HIGH",
      weight: 22,
      title: "Remote cloud ingestion & commercial AI training rights",
      explanation: "Grants perpetual/irrevocable license to transmit inputs to external servers and train commercial models.",
      pattern: /\b(?:upload(?:ed)?\s+to\s+(?:us|external|cloud)\s+servers?|commercial\s+(?:ai\s+)?model\s+training|irrevocable,?\s+perpetual\s+license|no\s+automatic\s+deletion|retain(?:ed)?\s+after\s+uninstall)\b/gi
    },
    {
      id: "LEGAL_FOREIGN_INDEMNITY",
      category: "Legal & Liability",
      severity: "HIGH",
      weight: 18,
      title: "Broad personal indemnification or foreign venue",
      explanation: "Shifts uncapped legal defense liability onto an unpaid/low-stipend student under foreign jurisdiction.",
      pattern: /\b(?:delaware\s+(?:law|courts?|jurisdiction)|unlimited\s+indemnif|indemnify\s+and\s+hold\s+harmless|waive\s+all\s+claims|binding\s+arbitration\s+in\s+(?:usa|us|delaware|singapore))\b/gi
    },
    {
      id: "COMP_PERFORMANCE_ONLY",
      category: "Pay Bait-and-Switch",
      severity: "HIGH",
      weight: 20,
      title: "Non-guaranteed or variable piece-rate compensation",
      explanation: "Zero guaranteed monthly floor; payout depends purely on subjective thresholds, rankings, or per-unit approvals.",
      pattern: /\b(?:up\s+to\s+(?:₹|rs\.?|inr|\$)\s*\d[\d,]*(?:\s*\/\s*(?:mo|month))?|performance[-\s]based\s+(?:only|stipend)|piece[-\s]rate|commission[-\s]only|no\s+guaranteed\s+(?:minimum|base|stipend)|contingent\s+upon\s+(?:targets?|meetings?|approvals?))\b/gi
    },
    {
      id: "LABOR_COLD_CALL_BAIT",
      category: "Scope Bait-and-Switch",
      severity: "HIGH",
      weight: 20,
      title: "Outbound cold-calling or sales quota under tech title",
      explanation: "Assigns outbound sales calls, MD outreach quotas, or student referrals despite Product/Data/AI role labeling.",
      pattern: /\b(?:cold[-\s]?call(?:ing|s)?|outbound\s+sales\s+calls?|book(?:ing)?\s+\d+\s+meetings?|campus\s+ambassador|referral\s+targets?|lead\s+generation\s+quota)\b/gi
    },
    {
      id: "LABOR_UNPAID_TRIAL",
      category: "Unpaid Labor Risk",
      severity: "MEDIUM",
      weight: 14,
      title: "Heavy unpaid screening build or lock-in penalty",
      explanation: "Requires multi-day unpaid production deliverables before selection or imposes exit penalties.",
      pattern: /\b(?:unpaid\s+(?:trial|probation|screening\s+week)|(?:72|48)\s*[-\s]?hour\s+unpaid|bond\s+of\s+(?:₹|rs\.?)|early\s+exit\s+penalty|non[-\s]compete\s+for\s+\d+\s+years?)\b/gi
    },
    {
      id: "SCHEDULE_HEAVY_LOCKIN",
      category: "Schedule Clash",
      severity: "MEDIUM",
      weight: 14,
      title: "Rigid 6-day or daytime college-hour lock-in",
      explanation: "Enforces mandatory daytime or Mon-Sat fixed shifts that clash with weekday college classes.",
      pattern: /\b(?:monday\s+(?:to|through|-)\s+saturday|6\s+days\s+a\s+week|strict\s+9\s*(?:am)?\s*(?:to|-)\s*(?:5|6)\s*(?:pm)?|mandatory\s+daily\s+(?:shift|login)\s+\d+\s*(?:am|pm))\b/gi
    }
  ];

  var SAFE_SIGNALS = [
    {
      id: "SAFE_ZERO_FEE",
      title: "Explicit zero-fee guarantee",
      bonus: 6,
      pattern: /\b(?:zero[-\s]fee|no\s+registration\s+fee|free\s+to\s+join|₹\s*0\s+(?:fee|cost)|no\s+hidden\s+charges)\b/gi
    },
    {
      id: "SAFE_FIXED_PAY",
      title: "Written fixed base stipend",
      bonus: 6,
      pattern: /\b(?:fixed\s+(?:monthly\s+)?stipend|guaranteed\s+base\s+pay|paid\s+biweekly|paid\s+on\s+the\s+\d+(?:st|nd|rd|th))\b/gi
    },
    {
      id: "SAFE_FLEX_ASYNC",
      title: "Async / student-friendly flexible hours",
      bonus: 5,
      pattern: /\b(?:asynchronous|flexible\s+hours|part[-\s]time\s+remote|work\s+at\s+your\s+own\s+pace|no\s+fixed\s+login\s+hours)\b/gi
    },
    {
      id: "SAFE_DATA_AUTONOMY",
      title: "Clear data deletion & IP transparency",
      bonus: 5,
      pattern: /\b(?:data\s+deleted\s+upon\s+uninstall|retains?\s+portfolio\s+rights|non[-\s]exclusive\s+demo|no\s+personal\s+credentials\s+collected)\b/gi
    }
  ];

  var CONTRADICTION_RULES = [
    {
      id: "CONTRA_LOCAL_VS_CLOUD",
      severity: "CRITICAL",
      weight: 16,
      title: "Pitch promises local-only privacy, but Terms require cloud retention",
      pitchPattern: /\b(?:100%\s+local|stays?\s+on\s+(?:your\s+)?device|never\s+leaves?\s+your\s+(?:machine|browser)|zero\s+cloud)\b/i,
      termsPattern: /\b(?:upload(?:ed)?\s+to\s+(?:us|external|cloud)\s+servers?|commercial\s+(?:ai\s+)?model\s+training|decryption\s+keys?|no\s+automatic\s+deletion)\b/i
    },
    {
      id: "CONTRA_FREE_VS_FEE",
      severity: "CRITICAL",
      weight: 18,
      title: "Pitch claims zero fee, but Terms include a mandatory payment or upsell",
      pitchPattern: /\b(?:zero\s+fee|100%\s+free|no\s+charges?|free\s+internship)\b/i,
      termsPattern: /\b(?:registration\s+fee|training\s+fee|lms\s+fee|certificate\s+fee|accelerator\s+fee|security\s+deposit|pay\s+(?:₹|rs\.?|inr|\$)\s*\d+)\b/i
    },
    {
      id: "CONTRA_FIXED_VS_VARIABLE",
      severity: "HIGH",
      weight: 12,
      title: "Pitch markets fixed stipend headline, while Terms switch to variable/performance pay",
      pitchPattern: /\b(?:guaranteed\s+(?:₹|rs\.?|stipend)|fixed\s+(?:₹|rs\.?|monthly|stipend))\b/i,
      termsPattern: /\b(?:up\s+to\s+(?:₹|rs\.?|inr|\$)\s*\d+|performance[-\s]based|piece[-\s]rate|no\s+guaranteed\s+(?:minimum|base|stipend))\b/i
    },
    {
      id: "CONTRA_FLEX_VS_LOCKIN",
      severity: "MEDIUM",
      weight: 10,
      title: "Pitch promises flexible hours, but Terms impose Mon-Sat or rigid daytime shifts",
      pitchPattern: /\b(?:flexible\s+hours?|async(?:hronous)?|anytime|weekend[-\s]friendly)\b/i,
      termsPattern: /\b(?:monday\s+(?:to|through|-)\s+saturday|6\s+days\s+a\s+week|strict\s+9\s*(?:am)?\s*(?:to|-)\s*(?:5|6)\s*(?:pm)?)\b/i
    },
    {
      id: "CONTRA_ROLE_VS_COLD_CALL",
      severity: "HIGH",
      weight: 12,
      title: "Role pitch highlights AI/Analytics, while actual duties demand outbound sales calls",
      pitchPattern: /\b(?:ai\s+product|data\s+analytics?|product\s+management|ui\/ux)\b/i,
      termsPattern: /\b(?:cold[-\s]?call(?:ing|s)?|outbound\s+sales\s+calls?|book(?:ing)?\s+\d+\s+meetings?|referral\s+targets?)\b/i
    }
  ];

  var SEVERITY_RANK = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1, SAFE: 0 };

  function cleanStr(val) {
    return val === null || val === undefined ? "" : String(val);
  }

  function isNegatedPrefix(rawText, matchStart) {
    var lookback = rawText.slice(Math.max(0, matchStart - 55), matchStart);
    var clauseTail = lookback.split(/[.;\n]/).pop().toLowerCase();
    return /\b(?:no|zero|without|never|not|free\s+of|waived)\b|(?:₹|rs\.?|inr|\$)\s*0\b/.test(clauseTail);
  }

  function scanMatches(text, rules, kind) {
    var findings = [];
    var raw = cleanStr(text);
    if (!raw.trim()) return findings;

    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];
      var re = new RegExp(rule.pattern.source, rule.pattern.flags);
      var m;
      var spans = [];
      while ((m = re.exec(raw)) !== null) {
        if (m[0].length === 0) { re.lastIndex++; continue; }
        if (kind === "RISK" && isNegatedPrefix(raw, m.index)) continue;
        spans.push({ start: m.index, end: m.index + m[0].length, quote: m[0] });
        if (spans.length >= 6) break;
      }
      if (spans.length > 0) {
        findings.push({
          id: rule.id,
          kind: kind,
          category: rule.category || "Verified Safe Signal",
          severity: rule.severity || "SAFE",
          weight: rule.weight || 0,
          bonus: rule.bonus || 0,
          title: rule.title,
          explanation: rule.explanation || "",
          spans: spans
        });
      }
    }
    return findings;
  }

  function mergeNonOverlappingSpans(findings) {
    var all = [];
    findings.forEach(function (f) {
      f.spans.forEach(function (sp) {
        all.push({
          findingId: f.id,
          severity: f.severity,
          title: f.title,
          start: sp.start,
          end: sp.end,
          quote: sp.quote
        });
      });
    });

    all.sort(function (a, b) {
      if (a.start !== b.start) return a.start - b.start;
      return (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0) || (b.end - a.end);
    });

    var kept = [];
    var cursor = -1;
    for (var i = 0; i < all.length; i++) {
      if (all[i].start >= cursor) {
        kept.push(all[i]);
        cursor = all[i].end;
      }
    }
    return kept;
  }

  function detectContradictions(pitchText, termsText) {
    var pitch = cleanStr(pitchText);
    var terms = cleanStr(termsText);
    if (!pitch.trim() || !terms.trim()) return [];
    var out = [];
    for (var i = 0; i < CONTRADICTION_RULES.length; i++) {
      var rule = CONTRADICTION_RULES[i];
      var pm = pitch.match(rule.pitchPattern);
      var tm = terms.match(rule.termsPattern);
      if (pm && tm) {
        out.push({
          id: rule.id,
          severity: rule.severity,
          weight: rule.weight,
          title: rule.title,
          pitchQuote: pm[0],
          termsQuote: tm[0]
        });
      }
    }
    return out;
  }

  function computeCompensationMetrics(input) {
    var stipendMin = Math.max(0, Number(input.stipendMin) || 0);
    var stipendMax = Math.max(stipendMin, Number(input.stipendMax) || stipendMin);
    var hoursPerWeek = Math.max(1, Number(input.hoursPerWeek) || 10);
    var variableOnly = Boolean(input.stipendVariableOnly);
    var guaranteedMonthly = variableOnly ? 0 : stipendMin;
    var monthlyHours = hoursPerWeek * 4.33;
    var effectiveHourlyFloor = Math.round((guaranteedMonthly / monthlyHours) * 10) / 10;
    var headlineHourly = Math.round((stipendMax / monthlyHours) * 10) / 10;

    return {
      guaranteedMonthly: guaranteedMonthly,
      headlineMaxMonthly: stipendMax,
      hoursPerWeek: hoursPerWeek,
      effectiveHourlyFloor: effectiveHourlyFloor,
      headlineHourly: headlineHourly,
      roiWarning: (!variableOnly && guaranteedMonthly > 0 && effectiveHourlyFloor < 100) || (variableOnly && hoursPerWeek >= 15)
    };
  }

  function buildResponseDraft(verdict, risks, contradictions, roleTitle) {
    var role = cleanStr(roleTitle).trim() || "this opportunity";
    if (verdict === "REJECT — HIGH RISK") {
      var topReasons = risks.slice(0, 2).map(function (r) {
        return r.title.toLowerCase().replace(/\s+(?:detected|claimed)$/i, "");
      });
      if (contradictions.length > 0) topReasons.unshift(contradictions[0].title.toLowerCase());
      return "Thank you for sharing the details for " + role + ". After reviewing the terms carefully, I will not be proceeding because of " +
        (topReasons.length ? topReasons.slice(0, 2).join(" and ") : "unresolved fee/scope risks") +
        ". Wishing your team the best ahead.";
    }
    if (verdict === "CAUTION — CLARIFY IN WRITING") {
      var points = [];
      risks.slice(0, 3).forEach(function (r, idx) {
        points.push((idx + 1) + ". Clarification on \"" + r.spans[0].quote + "\": " + r.title + ".");
      });
      if (points.length === 0 && contradictions.length > 0) {
        points.push("1. Alignment between your outreach note (\"" + contradictions[0].pitchQuote + "\") and written terms (\"" + contradictions[0].termsQuote + "\").");
      }
      return "Thank you for reaching out regarding " + role + ". Before confirming my availability, could you share written confirmation on the points below?\n\n" +
        points.join("\n") + "\n\nHappy to move forward once these terms are clear in writing.";
    }
    return "Thank you for sharing the agreement for " + role + ". The fee-free structure, timeline, and written stipend terms look clear and well-scoped. Please let me know the next onboarding step.";
  }

  function analyzeOffer(input) {
    var opts = input || {};
    var pitchText = cleanStr(opts.pitchText);
    var termsText = cleanStr(opts.termsText);
    var risks = scanMatches(termsText, RISK_RULES, "RISK");
    var positives = scanMatches(termsText, SAFE_SIGNALS, "SAFE");
    var contradictions = detectContradictions(pitchText, termsText);
    var comp = computeCompensationMetrics(opts);

    risks.sort(function (a, b) {
      return (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0) || (b.weight - a.weight);
    });

    var penalty = risks.reduce(function (sum, r) { return sum + Math.round(r.weight * 0.72); }, 0) +
      contradictions.reduce(function (sum, c) { return sum + Math.round(c.weight * 0.75); }, 0);
    if (comp.roiWarning) penalty += 7;
    var bonus = positives.reduce(function (sum, p) { return sum + p.bonus; }, 0);

    var score = Math.max(4, Math.min(100, 100 - penalty + Math.min(14, bonus)));
    if (risks.length === 0 && contradictions.length === 0 && !comp.roiWarning && !termsText.trim()) {
      score = 100;
    }
    var hasCritical = risks.some(function (r) { return r.severity === "CRITICAL"; }) ||
      contradictions.some(function (c) { return c.severity === "CRITICAL"; });

    var verdict = (hasCritical || score < 50)
      ? "REJECT — HIGH RISK"
      : (score < 80 ? "CAUTION — CLARIFY IN WRITING" : "SOLID — WORTH PROCEEDING");

    var highlights = mergeNonOverlappingSpans(risks.concat(positives));
    var actionDraft = buildResponseDraft(verdict, risks, contradictions, opts.title);

    return {
      score: score,
      verdict: verdict,
      risks: risks,
      positives: positives,
      contradictions: contradictions,
      highlights: highlights,
      compensation: comp,
      actionDraft: actionDraft,
      summaryStats: {
        criticalCount: risks.filter(function (r) { return r.severity === "CRITICAL"; }).length,
        highCount: risks.filter(function (r) { return r.severity === "HIGH"; }).length,
        contradictionCount: contradictions.length,
        safeSignalCount: positives.length
      }
    };
  }

  return {
    RISK_RULES: RISK_RULES,
    SAFE_SIGNALS: SAFE_SIGNALS,
    CONTRADICTION_RULES: CONTRADICTION_RULES,
    analyzeOffer: analyzeOffer,
    detectContradictions: detectContradictions,
    computeCompensationMetrics: computeCompensationMetrics
  };
});

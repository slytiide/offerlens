(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.OfferLensAnalyzer = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var AXES = [
    { key: "feeIntegrity", label: "Fee Integrity" },
    { key: "privacySovereignty", label: "Privacy & Key Custody" },
    { key: "payReality", label: "Pay Floor Reality" },
    { key: "roleAuthenticity", label: "Role Authenticity" },
    { key: "legalSchedule", label: "Legal & Schedule Fit" }
  ];

  var RISK_RULES = [
    {
      id: "FEE_TRAINING_UPSELL",
      axis: "feeIntegrity",
      category: "Fee & Upsell Trap",
      severity: "CRITICAL",
      weight: 34,
      title: "Mandatory training, LMS, or registration fee detected",
      draftReason: "it charges a mandatory registration, training, or LMS fee",
      explanation: "Legitimate internships do not charge candidates for onboarding, certificates, LMS access, or evaluation.",
      redline: "Strike all registration, LMS, certificate, or accelerator charges; internship onboarding must stay Rs. 0.",
      pattern: /\b(?:registration\s+fee|training\s+fee|(?:refundable\s+)?security\s+deposit|caution\s+deposit|seat\s+booking(?:\s+fee)?|enrollment\s+fee|verification\s+fee|processing\s+fee|lms\s+fee|certificate\s+fee|accelerator\s+fee|toolkit\s+fee|starter\s+kit|course\s+to\s+unlock|pay\s+(?:within|before)\s+\d+\s*(?:hours?|pm|am)\s+to\s+lock|(?:must|required\s+to|candidates?\s+pay|students?\s+pay)\s+(?:₹|rs\.?|inr|\$)\s*\d[\d,]*|pay\s+(?:₹|rs\.?|inr|\$)\s*\d[\d,]*(?:\s*\/-\s*|\s+)(?:registration|training|lms|certificate|accelerator|security|onboarding|seat)?\s*(?:fee|deposit|charge|plan)|(?:₹|rs\.?|inr|\$)\s*\d[\d,]*(?:\s*\/-\s*|\s+)(?:fee|deposit|plan|pro\s+membership))\b/gi
    },
    {
      id: "PRIVACY_CREDENTIAL_HARVEST",
      axis: "privacySovereignty",
      category: "Privacy & Key Scope",
      severity: "CRITICAL",
      weight: 30,
      title: "Sensitive personal, ID, or password scope claimed",
      draftReason: "it asks for sensitive personal credentials, government IDs, or private records",
      explanation: "Captures high-risk personal context (passwords, Aadhaar/PAN, OTPs, banking/financial data, original certificates, or webcam/keystroke logs).",
      redline: "Restrict workspace scope to synthetic sandbox data only; exclude passwords, Aadhaar/PAN, OTPs, banking records, keystrokes, and original documents.",
      pattern: /\b(?:passwords?|financial\s+records?|banking\s+data|bank\s+(?:login|passbook)|payment\s+credentials?|private\s+messages?|decryption\s+keys?|encryption\s+keys?\s+(?:retained|stored|held)|keystroke\s+logging|continuous\s+webcam\s+monitoring|screen\s+recording|aadhaa?r\s*(?:card|number|copy)?|pan\s+card|share\s+otp|signed\s+blank\s+cheque|original\s+(?:marksheet|degree|certificate)s?)\b/gi
    },
    {
      id: "PRIVACY_CLOUD_COMMERCIAL_AI",
      axis: "privacySovereignty",
      category: "Privacy & Key Scope",
      severity: "HIGH",
      weight: 22,
      title: "Remote cloud ingestion & commercial AI training rights",
      draftReason: "it uploads workspace data to external servers for commercial AI training without auto-delete",
      explanation: "Grants perpetual/irrevocable license to transmit inputs to external servers and train commercial models.",
      redline: "Prohibit commercial model training on candidate inputs and mandate automatic data deletion within 24h of uninstall/exit.",
      pattern: /\b(?:upload(?:ed)?\s+to\s+(?:us|external|cloud)\s+servers?|commercial\s+(?:ai\s+)?model\s+training|irrevocable,?\s+perpetual\s+license|no\s+automatic\s+deletion|retain(?:ed)?\s+after\s+uninstall)\b/gi
    },
    {
      id: "LEGAL_IP_OVERREACH",
      axis: "legalSchedule",
      category: "Legal & IP Overreach",
      severity: "HIGH",
      weight: 18,
      title: "Broad IP claim over personal projects or unpaid work",
      draftReason: "it claims IP rights over personal side projects created outside work hours",
      explanation: "Claims ownership over personal side projects or pre-existing work created outside internship hours.",
      redline: "Limit company IP strictly to paid deliverable tasks; carve out all personal/academic/open-source projects.",
      pattern: /\b(?:all\s+personal\s+(?:side\s+)?projects?|worldwide\s+royalty[-\s]free\s+license\s+to\s+everything|forfeit\s+(?:all\s+)?copyright|assigns?\s+all\s+inventions\s+(?:even\s+)?outside\s+work\s+hours)\b/gi
    },
    {
      id: "LEGAL_FOREIGN_INDEMNITY",
      axis: "legalSchedule",
      category: "Legal & Liability",
      severity: "HIGH",
      weight: 20,
      title: "Broad personal indemnification or foreign venue",
      draftReason: "it shifts broad third-party indemnification and foreign legal venue onto an intern",
      explanation: "Shifts uncapped legal defense liability onto an unpaid/low-stipend student under foreign jurisdiction.",
      redline: "Cap intern liability cleanly and remove third-party indemnification + foreign arbitration clauses.",
      pattern: /\b(?:delaware\s+(?:law|courts?|jurisdiction)|unlimited\s+indemnif|indemnify\s+and\s+hold\s+harmless|waive\s+all\s+claims|binding\s+arbitration\s+in\s+(?:usa|us|delaware|singapore))\b/gi
    },
    {
      id: "COMP_PERFORMANCE_ONLY",
      axis: "payReality",
      category: "Pay Bait-and-Switch",
      severity: "HIGH",
      weight: 22,
      title: "Non-guaranteed, variable piece-rate, or unpaid terms",
      draftReason: "there is no guaranteed base stipend and pay is variable or target-locked",
      explanation: "Zero guaranteed monthly floor; payout depends purely on subjective thresholds, targets, or is unpaid.",
      redline: "Replace piece-rate / up-to wording with a written guaranteed monthly base floor and fixed pay date.",
      pattern: /\b(?:up\s+to\s+(?:₹|rs\.?|inr|\$)\s*\d[\d,.]*k?(?:\s*\/\s*(?:mo|month))?|performance[-\s]based\s+(?:only|stipend)|piece[-\s]rate|commission[-\s]only|no\s+guaranteed\s+(?:minimum|base|stipend)|contingent\s+upon\s+(?:targets?|meetings?|approvals?)|stipend\s+(?:after|upon)\s+(?:completion|conversion)|unpaid\s+(?:internship|role|position|for\s+the\s+first\s+\d+\s+months?|training\s+period)|\bunpaid\b)\b/gi
    },
    {
      id: "LABOR_COLD_CALL_BAIT",
      axis: "roleAuthenticity",
      category: "Scope Bait-and-Switch",
      severity: "HIGH",
      weight: 24,
      title: "Outbound cold-calling or sales quota under tech title",
      draftReason: "the actual work is outbound cold-calling and meeting quotas rather than the stated role",
      explanation: "Assigns outbound sales calls, WhatsApp/referral promos, or meeting quotas despite Product/Data/AI role labeling.",
      redline: "Keep deliverables inside stated Product/AI/UI work; strip cold-calling, meeting-booking quotas, and referral targets.",
      pattern: /\b(?:cold[-\s]?call(?:ing|s)?|outbound\s+sales\s+calls?|book(?:ing)?\s+\d+\s+meetings?|campus\s+ambassador|referral\s+targets?|lead\s+generation\s+quota|bring\s+\d+\s+(?:referrals|students|signups)|promote\s+on\s+whatsapp|sell\s+courses?\s+to)\b/gi
    },
    {
      id: "LABOR_UNPAID_TRIAL",
      axis: "legalSchedule",
      category: "Unpaid Labor Risk",
      severity: "MEDIUM",
      weight: 16,
      title: "Heavy unpaid screening build or lock-in penalty",
      draftReason: "it requires a multi-day unpaid trial or early-exit bond",
      explanation: "Requires multi-day unpaid production deliverables before selection or imposes exit penalties.",
      redline: "Cap screening assignments at 60-90 mins synthetic scope and delete early-exit bonds or multi-year non-competes.",
      pattern: /\b(?:unpaid\s+(?:trial|probation|screening\s+week)|(?:72|48)\s*[-\s]?hour\s+unpaid|service\s+bond|bond\s+of\s+(?:₹|rs\.?)|early\s+exit\s+penalty|\d+[-\s]?(?:year|yr|month)\s+bond|non[-\s]?compete\s+for\s+\d+\s+years?)\b/gi
    },
    {
      id: "SCHEDULE_HEAVY_LOCKIN",
      axis: "legalSchedule",
      category: "Schedule Clash",
      severity: "MEDIUM",
      weight: 16,
      title: "Rigid 6-day or daytime college-hour lock-in",
      draftReason: "a mandatory 6-day or daytime shift clashes with weekday classes",
      explanation: "Enforces mandatory daytime, 6-day, or night shifts that clash with weekday college classes.",
      redline: "Convert fixed Mon-Sat / daytime login windows into async deliverables or post-3:00 PM / weekend schedule.",
      pattern: /\b(?:monday\s+(?:to|through|-|–)\s+saturday|mon\s*(?:to|-|–)\s*sat|6\s+days\s+a\s+week|(?:strict\s+)?9(?::\d{2})?\s*am\s*(?:to|-|–)\s*[56](?::\d{2})?\s*pm|mandatory\s+(?:daily\s+)?(?:shift|login|hours?)\s*(?:from\s+)?(?:8|9|10|11|12|1|2)(?::\d{2})?\s*(?:am|pm)|night\s+shift|us\s+shift)\b/gi
    }
  ];

  var SAFE_SIGNALS = [
    {
      id: "SAFE_ZERO_FEE",
      axis: "feeIntegrity",
      title: "Explicit zero-fee guarantee",
      bonus: 6,
      pattern: /\b(?:zero[-\s]fee|no\s+(?:registration|training|lms|hidden)?\s*fee|free\s+to\s+join|₹\s*0\s+(?:fee|cost)|no\s+hidden\s+charges)\b/gi
    },
    {
      id: "SAFE_FIXED_PAY",
      axis: "payReality",
      title: "Written fixed base stipend",
      bonus: 6,
      pattern: /\b(?:fixed\s+(?:monthly\s+)?stipend|guaranteed\s+base\s+pay|paid\s+biweekly|paid\s+on\s+the\s+\d+(?:st|nd|rd|th)|stipend\s+paid\s+monthly)\b/gi
    },
    {
      id: "SAFE_FLEX_ASYNC",
      axis: "legalSchedule",
      title: "Async / student-friendly flexible hours",
      bonus: 5,
      pattern: /\b(?:asynchronous|flexible\s+hours|part[-\s]time\s+remote|work\s+at\s+your\s+own\s+pace|no\s+fixed\s+login\s+hours|after\s+3(?::00)?\s*pm|5\s+days\s+a\s+week|mon(?:day)?\s*(?:to|-|–)\s*fri(?:day)?)\b/gi
    },
    {
      id: "SAFE_DATA_AUTONOMY",
      axis: "privacySovereignty",
      title: "Clear data deletion & IP transparency",
      bonus: 5,
      pattern: /\b(?:data\s+deleted\s+upon\s+uninstall|retains?\s+portfolio\s+rights|non[-\s]exclusive\s+demo|no\s+personal\s+credentials\s+collected)\b/gi
    }
  ];

  var CONTRADICTION_RULES = [
    {
      id: "CONTRA_LOCAL_VS_CLOUD",
      axis: "privacySovereignty",
      severity: "CRITICAL",
      weight: 18,
      title: "Pitch promises local-only privacy, but Terms require cloud retention",
      draftReason: "the pitch says local-only while the terms upload data to external servers",
      pitchPattern: /\b(?:100%\s+local|stays?\s+on\s+(?:your\s+)?device|never\s+leaves?\s+your\s+(?:machine|browser)|zero\s+cloud)\b/i,
      termsPattern: /\b(?:upload(?:ed)?\s+to\s+(?:us|external|cloud)\s+servers?|commercial\s+(?:ai\s+)?model\s+training|decryption\s+keys?|no\s+automatic\s+deletion)\b/i
    },
    {
      id: "CONTRA_FREE_VS_FEE",
      axis: "feeIntegrity",
      severity: "CRITICAL",
      weight: 20,
      title: "Pitch claims zero fee, but Terms include a mandatory payment or upsell",
      draftReason: "the pitch says zero fee while the terms ask for an upfront fee",
      pitchPattern: /\b(?:zero\s+fee|100%\s+free|no\s+charges?|free\s+internship)\b/i,
      termsPattern: /\b(?:registration\s+fee|training\s+fee|lms\s+fee|certificate\s+fee|accelerator\s+fee|seat\s+booking(?:\s+fee)?|caution\s+deposit|security\s+deposit|enrollment\s+fee|processing\s+fee|course\s+to\s+unlock|pay\s+(?:₹|rs\.?|inr|\$)\s*\d+)\b/i
    },
    {
      id: "CONTRA_FIXED_VS_VARIABLE",
      axis: "payReality",
      severity: "HIGH",
      weight: 14,
      title: "Pitch markets fixed/paid stipend, while Terms switch to variable or unpaid",
      draftReason: "the stipend switches from guaranteed pay to variable or unpaid conditions",
      pitchPattern: /\b(?:guaranteed\s+(?:₹|rs\.?|\$|stipend)|fixed\s+(?:₹|rs\.?|\$|monthly|stipend)|paid\s+internship)\b/i,
      termsPattern: /\b(?:up\s+to\s+(?:₹|rs\.?|inr|\$)\s*\d[\d,.]*k?|performance[-\s]based|piece[-\s]rate|commission[-\s]only|no\s+guaranteed\s+(?:minimum|base|stipend)|unpaid(?:\s+internship|\s+role|\s+training)?)\b/i
    },
    {
      id: "CONTRA_FLEX_VS_LOCKIN",
      axis: "legalSchedule",
      severity: "MEDIUM",
      weight: 12,
      title: "Pitch promises flexible hours, but Terms impose Mon-Sat or rigid daytime shifts",
      draftReason: "the written shift schedule locks in rigid hours despite claiming flexibility",
      pitchPattern: /\b(?:flexible\s+hours?|async(?:hronous)?|anytime|weekend[-\s]friendly|after\s+3(?::00)?\s*pm)\b/i,
      termsPattern: /\b(?:monday\s+(?:to|through|-|–)\s+saturday|mon\s*(?:to|-|–)\s*sat|6\s+days\s+a\s+week|(?:strict\s+)?9(?::\d{2})?\s*am\s*(?:to|-|–)\s*[56](?::\d{2})?\s*pm|mandatory\s+(?:daily\s+)?(?:shift|login|hours?)\s*(?:from\s+)?(?:8|9|10|11|12|1|2)(?::\d{2})?\s*(?:am|pm))\b/i
    },
    {
      id: "CONTRA_ROLE_VS_COLD_CALL",
      axis: "roleAuthenticity",
      severity: "HIGH",
      weight: 16,
      title: "Role pitch highlights AI/Analytics, while actual duties demand outbound sales calls",
      draftReason: "the stated tech role turns into outbound sales calls in the fine print",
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
    var clauseTail = lookback.split(/[.;:,\n]/).pop().toLowerCase();
    return /\b(?:no|zero(?!-fee\b)|without|never|not|free\s+(?:of|from)|waived)\b|(?:₹|rs\.?|inr|\$)\s*0\b/.test(clauseTail);
  }

  function matchUnnegated(rawText, pattern) {
    var raw = cleanStr(rawText);
    if (!raw.trim()) return null;
    var flags = pattern.flags.indexOf("g") !== -1 ? pattern.flags : (pattern.flags + "g");
    var re = new RegExp(pattern.source, flags);
    var m;
    while ((m = re.exec(raw)) !== null) {
      if (m[0].length === 0) { re.lastIndex++; continue; }
      if (!isNegatedPrefix(raw, m.index)) return m;
    }
    return null;
  }

  function parseNumberToken(str, hasK) {
    var digits = String(str || "").replace(/,/g, "");
    var n = Number(digits);
    if (!isFinite(n)) return 0;
    return hasK ? Math.round(n * 1000) : n;
  }

  /**
   * Automatically detects the role or opportunity title from offer text so replies read personally.
   */
  function extractRoleTitleFromText(pitchText, termsText) {
    var combined = (cleanStr(pitchText) + "\n" + cleanStr(termsText)).trim();
    if (!combined) return "this internship";
    var explicitRole = combined.match(/(?:role|position|title|subject)\s*:\s*([^\n.;|—–]{3,55})/i);
    if (explicitRole) {
      var roleClean = explicitRole[1].replace(/\s+[-—–|]\s*(?:pitch|message).*$/i, "").trim();
      if (roleClean.length >= 3) return roleClean;
    }
    var firstLine = combined.split(/\r?\n/)[0].trim();
    if (/^[A-Z][A-Za-z0-9 &\/+\-]{3,45}\b(?:Intern|Internship|Fellowship|Apprenticeship)\b$/.test(firstLine)) {
      return firstLine;
    }
    var phrase = combined.match(/\b([A-Z][A-Za-z0-9\/&+\- ]{2,36}\s+(?:internship|intern|fellowship|apprenticeship))\b/);
    if (phrase) {
      var clean = phrase[1].replace(/^(?:free|paid|flexible|remote|part-time|full-time|100%\s+free)\s+/i, "").trim();
      if (clean.length >= 6) return clean;
    }
    var lowerPhrase = combined.match(/\b([a-z][a-z0-9\/&+\- ]{3,32}\s+internship)\b/i);
    if (lowerPhrase) {
      var cl = lowerPhrase[1].replace(/^(?:free|paid|unpaid|flexible|remote|this|an|the)\s+/i, "").trim();
      if (cl.length >= 6) return cl;
    }
    return "this offer";
  }

  /**
   * Automatically extracts stipend floor/ceiling, variable-only status, and weekly hours
   * directly from raw uploaded or pasted offer text so users don't have to fill numbers manually.
   */
  function extractMetadataFromText(pitchText, termsText) {
    var combined = (cleanStr(pitchText) + "\n" + cleanStr(termsText)).trim();
    if (!combined) {
      return { stipendMin: 0, stipendMax: 0, hoursPerWeek: 10, stipendVariableOnly: false, payMentioned: false, isUnpaid: false, currency: "₹", extracted: false, roleTitle: "this offer" };
    }

    var hoursPerWeek = 12;
    var hrsMatch = combined.match(/(\d{1,2})\s*(?:hrs?|hours?)\s*(?:\/|\s+(?:per|a)\s+)\s*(?:wk|week)/i);
    if (hrsMatch) {
      hoursPerWeek = Math.max(1, Math.min(80, Number(hrsMatch[1]) || 12));
    } else if (/\b(?:monday\s+(?:to|through|-|–)\s+saturday|mon\s*(?:to|-|–)\s*sat|6\s+days\s+a\s+week)\b/i.test(combined) && /\b3(?::00)?\s*pm\s*(?:to|-|–)\s*7(?::00)?\s*pm\b/i.test(combined)) {
      hoursPerWeek = 24;
    } else if (/\b(?:full[-\s]?time)\b/i.test(combined) && !/\bpart[-\s]?time\b/i.test(combined)) {
      hoursPerWeek = 40;
    } else if (/\bpart[-\s]?time\b/i.test(combined)) {
      hoursPerWeek = 15;
    }

    var payMatches = [];
    var seenCurrency = null;
    var payRe = /(?:up\s+to\s+)?(?:(₹|rs\.?|inr|\$)\s*|(?=(?:stipend|pay|compensation|salary)\s*(?:of|:|is)?\s*\d)|(?=\d[\d,.]*k\b))(?:(?:stipend|pay|compensation|salary)\s*(?:of|:|is)?\s*)?(\d[\d,]*(?:\.\d+)?)(k)?(?:\s*(?:-|to|–)\s*(?:₹|rs\.?|inr|\$)?\s*(\d[\d,]*(?:\.\d+)?)(k)?)?(?:\s*\/?\s*(?:hr|hour|mo|month|wk|week)|(?:\s+(?:per|a)\s+(?:hour|month|week))|\s+stipend)?/gi;
    var m;
    while ((m = payRe.exec(combined)) !== null) {
      var full = m[0].toLowerCase();
      if (!m[1] && !/stipend|pay|compensation|salary|\/mo|per\s+month|per\s+hour|\/hr|k\b/.test(full)) continue;
      var curSym = m[1] ? (m[1].indexOf("$") !== -1 ? "$" : "₹") : "₹";
      var ctxBefore = combined.slice(Math.max(0, m.index - 28), m.index).toLowerCase();
      var ctxAfter = combined.slice(m.index, m.index + m[0].length + 40).toLowerCase();
      if (/\b(?:fee|deposit|charge|bond|penalty)\b/.test(full) || (/\b(?:pay|fee|charge|deposit|worth)\s*$/.test(ctxBefore) && /\b(?:fee|deposit|lms|training|registration|bond|kit)\b/.test(ctxAfter))) {
        continue;
      }
      var v1 = parseNumberToken(m[2], Boolean(m[3]));
      var v2 = m[4] ? parseNumberToken(m[4], Boolean(m[5] || (!m[3] && /k\b/i.test(m[0]) && v1 < 500))) : v1;
      if (curSym === "$" && v1 >= 5 && /\/\s*(?:hr|hour)|\bper\s+hour\b/.test(full)) {
        v1 = Math.round(v1 * hoursPerWeek * 4.33);
        v2 = Math.round(v2 * hoursPerWeek * 4.33);
      } else if (curSym === "₹" && v1 >= 50 && v1 < 500 && /\/\s*(?:hr|hour)|\bper\s+hour\b/.test(full)) {
        v1 = Math.round(v1 * hoursPerWeek * 4.33);
        v2 = Math.round(v2 * hoursPerWeek * 4.33);
      }
      var minThreshold = curSym === "$" ? 40 : 500;
      if (v1 >= minThreshold || v2 >= minThreshold) {
        seenCurrency = seenCurrency || curSym;
        payMatches.push({ min: Math.min(v1, v2), max: Math.max(v1, v2), isUpTo: full.indexOf("up to") === 0, currency: curSym });
      }
    }

    var explicitUnpaid = Boolean(matchUnnegated(combined, /\b(?:unpaid(?:\s+internship|\s+role|\s+training)?|no\s+stipend|stipend\s*:\s*(?:₹|rs\.?|inr|\$)?\s*0\b|₹\s*0\s*stipend)\b/i));
    var variableOnly = explicitUnpaid || /\b(?:performance[-\s]based|piece[-\s]rate|commission[-\s]only|no\s+guaranteed\s+(?:minimum|base|stipend))\b/i.test(combined);
    var stipendMin = 0;
    var stipendMax = 0;

    if (payMatches.length > 0 && !explicitUnpaid) {
      var nonZeroMins = payMatches.map(function (p) { return p.isUpTo ? 0 : p.min; }).filter(function (v) { return v > 0; });
      stipendMin = variableOnly ? 0 : (nonZeroMins.length > 0 ? Math.min.apply(null, nonZeroMins) : 0);
      stipendMax = Math.max.apply(null, payMatches.map(function (p) { return p.max; }));
      if (payMatches.every(function (p) { return p.isUpTo; })) {
        variableOnly = true;
        stipendMin = 0;
      }
    }

    return {
      stipendMin: stipendMin,
      stipendMax: stipendMax,
      hoursPerWeek: hoursPerWeek,
      stipendVariableOnly: variableOnly,
      payMentioned: payMatches.length > 0 || explicitUnpaid,
      isUnpaid: explicitUnpaid && stipendMax === 0,
      currency: seenCurrency || "₹",
      extracted: payMatches.length > 0 || Boolean(hrsMatch) || explicitUnpaid,
      roleTitle: extractRoleTitleFromText(pitchText, termsText)
    };
  }

  function parseClauses(rawText) {
    var raw = cleanStr(rawText).trim();
    if (!raw) return [];
    return raw.split(/\n+/).map(function (line, idx) {
      return { index: idx + 1, text: line.trim() };
    }).filter(function (c) { return Boolean(c.text); });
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
          axis: rule.axis || "legalSchedule",
          kind: kind,
          category: rule.category || "Verified Safe Signal",
          severity: rule.severity || "SAFE",
          weight: rule.weight || 0,
          bonus: rule.bonus || 0,
          title: rule.title,
          draftReason: rule.draftReason || "",
          explanation: rule.explanation || "",
          redline: rule.redline || "",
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
          category: f.category,
          title: f.title,
          explanation: f.explanation || f.title,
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
    if (!terms.trim()) return [];
    var scanPitch = pitch.trim() ? pitch : terms;
    var out = [];
    for (var i = 0; i < CONTRADICTION_RULES.length; i++) {
      var rule = CONTRADICTION_RULES[i];
      var pm = matchUnnegated(scanPitch, rule.pitchPattern);
      var tm = matchUnnegated(terms, rule.termsPattern);
      if (pm && tm) {
        if (!pitch.trim() && rule.id === "CONTRA_FIXED_VS_VARIABLE" && /\+\s*up\s+to\b/i.test(terms)) {
          continue;
        }
        out.push({
          id: rule.id,
          axis: rule.axis || "legalSchedule",
          severity: rule.severity,
          weight: rule.weight,
          title: rule.title,
          draftReason: rule.draftReason || "",
          pitchQuote: pm[0],
          termsQuote: tm[0]
        });
      }
    }
    return out;
  }

  function computeCompensationMetrics(input, guardrails) {
    var stipendMin = Math.max(0, Number(input.stipendMin) || 0);
    var stipendMax = Math.max(stipendMin, Number(input.stipendMax) || stipendMin);
    var hoursPerWeek = Math.max(1, Number(input.hoursPerWeek) || 10);
    var variableOnly = Boolean(input.stipendVariableOnly);
    var currency = input.currency === "$" ? "$" : "₹";
    var inrRate = currency === "$" ? 85 : 1;
    var minHourlyTarget = Math.max(0, (guardrails && guardrails.targetHourly !== undefined) ? Number(guardrails.targetHourly) : 100);
    var guaranteedMonthly = variableOnly ? 0 : stipendMin;
    var monthlyHours = hoursPerWeek * 4.33;
    var effectiveHourlyFloor = Math.round((guaranteedMonthly / monthlyHours) * 10) / 10;
    var effectiveHourlyInr = Math.round(((guaranteedMonthly * inrRate) / monthlyHours) * 10) / 10;
    var headlineHourly = Math.round((stipendMax / monthlyHours) * 10) / 10;
    var illusionGapPct = stipendMax > 0 ? Math.round(((stipendMax - guaranteedMonthly) / stipendMax) * 100) : 0;

    return {
      currency: currency,
      guaranteedMonthly: guaranteedMonthly,
      headlineMaxMonthly: stipendMax,
      hoursPerWeek: hoursPerWeek,
      effectiveHourlyFloor: effectiveHourlyFloor,
      effectiveHourlyInr: effectiveHourlyInr,
      headlineHourly: headlineHourly,
      illusionGapPct: illusionGapPct,
      roiWarning: (!variableOnly && guaranteedMonthly > 0 && effectiveHourlyInr < minHourlyTarget) || (variableOnly && hoursPerWeek >= 12)
    };
  }

  function computeGuardrailChecks(termsText, comp, inputGuardrails, risks) {
    var g = inputGuardrails || {};
    var targetHourly = g.targetHourly !== undefined ? Math.max(0, Number(g.targetHourly)) : 120;
    var maxHours = g.maxHoursPerWeek !== undefined ? Math.max(1, Number(g.maxHoursPerWeek)) : 15;
    var blockDaytime = g.blockDaytime !== undefined ? Boolean(g.blockDaytime) : true;
    var raw = cleanStr(termsText);

    if (!raw.trim()) return [];

    var checks = [];
    var hasPaidOffer = comp.headlineMaxMonthly > 0 || comp.guaranteedMonthly > 0;
    var floorInr = comp.effectiveHourlyInr !== undefined ? comp.effectiveHourlyInr : comp.effectiveHourlyFloor;
    if (hasPaidOffer && floorInr < targetHourly) {
      checks.push({
        id: "GR_HOURLY_FLOOR",
        passed: false,
        title: "Hourly floor Rs. " + floorInr + "/hr is below your Rs. " + targetHourly + "/hr guardrail"
      });
    } else if (hasPaidOffer) {
      checks.push({
        id: "GR_HOURLY_FLOOR",
        passed: true,
        title: "Guaranteed Rs. " + floorInr + "/hr clears your Rs. " + targetHourly + "/hr floor"
      });
    }

    if (comp.hoursPerWeek > maxHours) {
      checks.push({
        id: "GR_WEEKLY_CAP",
        passed: false,
        title: comp.hoursPerWeek + " hrs/wk exceeds your " + maxHours + " hrs/wk semester budget"
      });
    } else {
      checks.push({
        id: "GR_WEEKLY_CAP",
        passed: true,
        title: comp.hoursPerWeek + " hrs/wk fits inside your " + maxHours + " hrs/wk cap"
      });
    }

    var daytimeClash = blockDaytime && Boolean(matchUnnegated(raw, /\b(?:(?:strict\s+)?9(?::\d{2})?\s*am\s*(?:to|-|–)\s*[56](?::\d{2})?\s*pm|(?:10|11)(?::\d{2})?\s*am|(?:12|1|2)(?::\d{2})?\s*pm|monday\s+(?:to|through|-|–)\s+saturday|mon\s*(?:to|-|–)\s*sat|6\s+days\s+a\s+week)\b/i));
    if (daytimeClash) {
      checks.push({
        id: "GR_COLLEGE_WINDOW",
        passed: false,
        title: "Schedule clash: shift window collides with college / Mon-Sat availability"
      });
    } else {
      checks.push({
        id: "GR_COLLEGE_WINDOW",
        passed: true,
        title: "Compatible with async / post-college hours"
      });
    }

    var feeRisk = risks.some(function (r) { return r.axis === "feeIntegrity"; });
    checks.push({
      id: "GR_ZERO_FEE",
      passed: !feeRisk,
      title: feeRisk ? "Zero-Fee Lock breached: onboarding/LMS payment clause detected" : "Passes strict Zero-Fee participation gate"
    });

    return checks;
  }

  function computeFiveAxisProfile(risks, contradictions, comp, positives) {
    var scores = {
      feeIntegrity: 100,
      privacySovereignty: 100,
      payReality: 100,
      roleAuthenticity: 100,
      legalSchedule: 100
    };

    risks.forEach(function (r) {
      var axis = r.axis || "legalSchedule";
      scores[axis] = Math.max(0, scores[axis] - Math.round(r.weight * 1.45));
    });
    contradictions.forEach(function (c) {
      var axis = c.axis || "legalSchedule";
      scores[axis] = Math.max(0, scores[axis] - Math.round(c.weight * 1.5));
    });

    if (comp.illusionGapPct >= 50) scores.payReality = Math.max(0, scores.payReality - Math.round(comp.illusionGapPct * 0.45));
    if (comp.roiWarning) scores.payReality = Math.max(0, scores.payReality - 18);

    positives.forEach(function (p) {
      if (p.axis && scores[p.axis] < 100) {
        scores[p.axis] = Math.min(100, scores[p.axis] + p.bonus);
      }
    });

    return AXES.map(function (a) {
      var val = Math.max(0, Math.min(100, scores[a.key]));
      return {
        key: a.key,
        label: a.label,
        score: val,
        tier: val < 50 ? "CRITICAL" : (val < 80 ? "WARN" : "PASS")
      };
    });
  }

  function buildRedlines(risks, contradictions) {
    var lines = [];
    risks.forEach(function (r) {
      lines.push({
        id: r.id,
        severity: r.severity,
        quote: r.spans[0].quote,
        replacement: r.redline || r.explanation
      });
    });
    if (contradictions.length > 0) {
      lines.unshift({
        id: contradictions[0].id,
        severity: contradictions[0].severity,
        quote: 'Pitch "' + contradictions[0].pitchQuote + '" vs Terms "' + contradictions[0].termsQuote + '"',
        replacement: "Align written contract wording directly with the outreach promise before acceptance."
      });
    }
    return lines;
  }

  function buildResponseDrafts(verdict, risks, contradictions, roleTitle, redlines, guardrails, senderName) {
    var rawRole = cleanStr(roleTitle).trim();
    var role = (!rawRole || rawRole === "this offer") ? "this internship" : rawRole;
    var signoff = cleanStr(senderName).trim() ? "\n\nBest,\n" + cleanStr(senderName).trim() : "";
    var scheduleIssue = (guardrails || []).find(function (g) {
      return !g.passed && (g.id === "GR_COLLEGE_WINDOW" || g.id === "GR_WEEKLY_CAP");
    });
    var decline;
    var clarify;
    var counterRedline;

    if (verdict === "REJECT — HIGH RISK") {
      var reasonParts = [];
      if (contradictions.length > 0 && contradictions[0].draftReason) {
        reasonParts.push(contradictions[0].draftReason);
      }
      risks.slice(0, 2).forEach(function (r) {
        var phrase = r.draftReason || r.title.toLowerCase().replace(/\s+(?:detected|claimed)$/i, "");
        if (reasonParts.indexOf(phrase) === -1) reasonParts.push(phrase);
      });
      var whyText = reasonParts.length
        ? reasonParts.slice(0, 2).join(", and ")
        : "there are unresolved fee, privacy, or pay terms I'm not comfortable with";
      decline = "Hi, thanks for sharing the details for " + role + ". After reading through the terms, I won't be moving forward — " +
        whyText + ". Appreciate your time." + signoff;
    } else if (scheduleIssue && risks.length === 0) {
      decline = "Hi, thanks for sending over " + role + ". Because I have weekday college hours until 3 PM, I can't commit to that fixed schedule right now, so I'll have to pass. Thanks for considering me." + signoff;
    } else {
      decline = "Hi, thanks for considering me for " + role + ". With my current college schedule, I'll have to pass on this one. Wishing you and the team all the best." + signoff;
    }

    var points = [];
    if (contradictions.length > 0) {
      points.push('1. The outreach mentions "' + contradictions[0].pitchQuote + '", while the terms say "' + contradictions[0].termsQuote + '". Could we align that in writing?');
    }
    risks.slice(0, 2).forEach(function (r) {
      points.push((points.length + 1) + '. Clarification on "' + r.spans[0].quote + '": ' + r.title.toLowerCase() + ".");
    });
    if (scheduleIssue && points.length < 3) {
      points.push((points.length + 1) + ". I have college classes until 3 PM on weekdays — could the hours be flexible or async after 3 PM?");
    }

    if (points.length > 0) {
      clarify = "Hi, thanks for reaching out regarding " + role + ". Before confirming, could you clarify a quick point in writing?\n\n" +
        points.join("\n") + "\n\nHappy to review once this is confirmed." + signoff;
    } else {
      clarify = "Hi, thanks for sending the details for " + role + ". The zero-fee terms, guaranteed stipend, and flexible hours fit well with my schedule. Let me know the next step to get started." + signoff;
    }

    if (redlines.length > 0) {
      counterRedline = "Proposed Contract Amendments for " + role + ":\n\n" +
        redlines.slice(0, 4).map(function (rl, i) {
          return (i + 1) + ". STRIKE [" + rl.quote + "]\n   AMEND -> " + rl.replacement;
        }).join("\n");
    } else {
      counterRedline = "No contract redlines required — existing written terms already protect zero-fee participation, base stipend clarity, and student schedule autonomy.";
    }

    var primary = verdict === "REJECT — HIGH RISK" ? decline : clarify;
    return {
      primary: primary,
      decline: decline,
      clarify: clarify,
      redline: counterRedline
    };
  }

  function analyzeOffer(input) {
    var opts = input || {};
    var pitchText = cleanStr(opts.pitchText);
    var termsText = cleanStr(opts.termsText);
    var clauses = parseClauses(termsText);
    var risks = scanMatches(termsText, RISK_RULES, "RISK");
    var positives = scanMatches(termsText, SAFE_SIGNALS, "SAFE");
    var contradictions = detectContradictions(pitchText, termsText);
    var comp = computeCompensationMetrics(opts, opts.guardrails);
    var guardrails = computeGuardrailChecks(termsText, comp, opts.guardrails, risks);

    risks.sort(function (a, b) {
      return (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0) || (b.weight - a.weight);
    });

    var axes = computeFiveAxisProfile(risks, contradictions, comp, positives);
    var redlines = buildRedlines(risks, contradictions);

    var penalty = risks.reduce(function (sum, r) { return sum + Math.round(r.weight * 0.72); }, 0) +
      contradictions.reduce(function (sum, c) { return sum + Math.round(c.weight * 0.75); }, 0);
    if (comp.roiWarning) penalty += 7;
    if (guardrails.some(function (g) { return !g.passed && g.id === "GR_COLLEGE_WINDOW"; })) penalty += 6;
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
    var drafts = buildResponseDrafts(verdict, risks, contradictions, opts.title, redlines, guardrails, opts.senderName);

    return {
      score: score,
      verdict: verdict,
      clausesScanned: clauses.length,
      axes: axes,
      risks: risks,
      positives: positives,
      contradictions: contradictions,
      highlights: highlights,
      compensation: comp,
      guardrails: guardrails,
      redlines: redlines,
      actionDraft: drafts.primary,
      drafts: drafts,
      summaryStats: {
        criticalCount: risks.filter(function (r) { return r.severity === "CRITICAL"; }).length,
        highCount: risks.filter(function (r) { return r.severity === "HIGH"; }).length,
        contradictionCount: contradictions.length,
        safeSignalCount: positives.length,
        guardrailsFailed: guardrails.filter(function (g) { return !g.passed; }).length
      }
    };
  }

  return {
    AXES: AXES,
    RISK_RULES: RISK_RULES,
    SAFE_SIGNALS: SAFE_SIGNALS,
    CONTRADICTION_RULES: CONTRADICTION_RULES,
    extractMetadataFromText: extractMetadataFromText,
    extractRoleTitleFromText: extractRoleTitleFromText,
    analyzeOffer: analyzeOffer,
    detectContradictions: detectContradictions,
    computeCompensationMetrics: computeCompensationMetrics,
    computeFiveAxisProfile: computeFiveAxisProfile,
    computeGuardrailChecks: computeGuardrailChecks
  };
});

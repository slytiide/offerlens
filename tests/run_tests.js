const assert = require("assert");
const analyzer = require("../engine/analyzer.js");

function testFeeTrapRejected() {
  const res = analyzer.analyzeOffer({
    title: "Accelerator Trap",
    stipendMin: 0,
    stipendMax: 15000,
    hoursPerWeek: 12,
    stipendVariableOnly: true,
    pitchText: "100% free Data Analytics internship with guaranteed ₹15,000 stipend.",
    termsText: "Candidates pay ₹4,999 training fee for LMS access. Stipend is performance-based up to ₹15,000/month with referral targets."
  });
  assert.strictEqual(res.verdict, "REJECT — HIGH RISK");
  assert(res.summaryStats.criticalCount >= 1);
  assert(res.contradictions.some((c) => c.id === "CONTRA_FREE_VS_FEE"));
  assert(res.contradictions.some((c) => c.id === "CONTRA_FIXED_VS_VARIABLE"));
  assert.strictEqual(res.compensation.guaranteedMonthly, 0);
  assert.strictEqual(res.compensation.illusionGapPct, 100);
}

function testPrivacyContradictionRejected() {
  const res = analyzer.analyzeOffer({
    title: "Cloud Privacy Bait",
    stipendMin: 1000,
    stipendMax: 12000,
    hoursPerWeek: 15,
    stipendVariableOnly: true,
    pitchText: "Evaluation extension runs 100% local and stays on your device.",
    termsText: "Captures passwords and financial records, uploaded to US servers with decryption keys retained and commercial AI model training under Delaware law."
  });
  assert.strictEqual(res.verdict, "REJECT — HIGH RISK");
  assert(res.contradictions.some((c) => c.id === "CONTRA_LOCAL_VS_CLOUD"));
  assert(res.risks.some((r) => r.id === "PRIVACY_CREDENTIAL_HARVEST"));
  assert(res.risks.some((r) => r.id === "LEGAL_FOREIGN_INDEMNITY"));
  const privacyAxis = res.axes.find((a) => a.key === "privacySovereignty");
  assert(privacyAxis && privacyAxis.score < 20);
}

function testColdCallSalesBaitAndSchedule() {
  const res = analyzer.analyzeOffer({
    title: "Analytics Bait",
    stipendMin: 5000,
    stipendMax: 15000,
    hoursPerWeek: 24,
    stipendVariableOnly: false,
    pitchText: "Flexible Product Management & Data Analytics role.",
    termsText: "Mandatory daily login Monday to Saturday 3 PM to 7 PM IST. Months 2-3 pay ₹15,000/month while running cold calling and booking 12 meetings per month."
  });
  assert(res.verdict !== "SOLID — WORTH PROCEEDING");
  assert(res.risks.some((r) => r.id === "LABOR_COLD_CALL_BAIT"));
  assert(res.risks.some((r) => r.id === "SCHEDULE_HEAVY_LOCKIN"));
  assert(res.compensation.effectiveHourlyFloor < 60);
  assert.strictEqual(res.compensation.roiWarning, true);
  assert(res.guardrails.some((g) => g.id === "GR_WEEKLY_CAP" && !g.passed));
  assert(res.guardrails.some((g) => g.id === "GR_COLLEGE_WINDOW" && !g.passed));
  const feeAxis = res.axes.find((a) => a.key === "feeIntegrity");
  assert.strictEqual(feeAxis.score, 100);
}

function testCleanZeroFeeOfferPasses() {
  const res = analyzer.analyzeOffer({
    title: "OpenForge Workflow Intern",
    stipendMin: 18000,
    stipendMax: 18000,
    hoursPerWeek: 10,
    stipendVariableOnly: false,
    pitchText: "Part-time remote workflow prototyping with fixed monthly stipend and flexible hours.",
    termsText: "Zero-fee participation with ₹0 fee or security deposit required at any stage. Fixed monthly stipend of ₹18,000/month paid on the 1st. Asynchronous with no personal credentials collected and intern retains portfolio rights."
  });
  assert.strictEqual(res.verdict, "SOLID — WORTH PROCEEDING");
  assert(res.score >= 95);
  assert.strictEqual(res.risks.length, 0);
  assert.strictEqual(res.contradictions.length, 0);
  assert.strictEqual(res.compensation.illusionGapPct, 0);
  assert.strictEqual(res.summaryStats.guardrailsFailed, 0);
  assert(res.axes.every((a) => a.score === 100));
}

function testCustomGuardrailsDetectRoiBreach() {
  const res = analyzer.analyzeOffer({
    title: "Low Stipend Part-Time",
    stipendMin: 6000,
    stipendMax: 6000,
    hoursPerWeek: 15,
    stipendVariableOnly: false,
    termsText: "Fixed monthly stipend of ₹6,000/month paid on the 1st. Asynchronous schedule.",
    guardrails: { targetHourly: 150, maxHoursPerWeek: 15, blockDaytime: true }
  });
  assert(res.guardrails.some((g) => g.id === "GR_HOURLY_FLOOR" && !g.passed));
  assert.strictEqual(res.compensation.roiWarning, true);
}

function testRedlineAmendmentsGenerated() {
  const res = analyzer.analyzeOffer({
    title: "Cloud Eval",
    pitchText: "100% local",
    termsText: "Data is uploaded to external servers with no automatic deletion after uninstall."
  });
  assert(res.redlines.length >= 2);
  assert(res.drafts.redline.includes("AMEND ->"));
}

function testHighlightSpansNonOverlappingAndExact() {
  const terms = "Requires ₹999 registration fee plus passwords, uploaded to external servers with no automatic deletion after uninstall.";
  const res = analyzer.analyzeOffer({ pitchText: "", termsText: terms });
  let prevEnd = 0;
  res.highlights.forEach((h) => {
    assert(h.start >= prevEnd);
    assert.strictEqual(terms.slice(h.start, h.end), h.quote);
    prevEnd = h.end;
  });
  assert(res.highlights.length >= 2);
}

function testEmptyInputsSafe() {
  const res = analyzer.analyzeOffer({});
  assert.strictEqual(res.score, 100);
  assert.strictEqual(res.axes.length, 5);
  assert.strictEqual(res.risks.length, 0);
  assert.strictEqual(res.highlights.length, 0);
}

function testSmartMetadataExtractionVariableAndFixed() {
  const varMeta = analyzer.extractMetadataFromText(
    "Shortlisted for AI internship",
    "Stipend up to ₹15,000/month performance-based for 20 hrs/week. Registration fee ₹999 before batch starts."
  );
  assert.strictEqual(varMeta.extracted, true);
  assert.strictEqual(varMeta.stipendVariableOnly, true);
  assert.strictEqual(varMeta.stipendMin, 0);
  assert.strictEqual(varMeta.stipendMax, 15000);
  assert.strictEqual(varMeta.hoursPerWeek, 20);

  const fixedMeta = analyzer.extractMetadataFromText(
    "",
    "Part-time remote workflow intern. Fixed stipend ₹18,000/month, 10 hours/week."
  );
  assert.strictEqual(fixedMeta.stipendVariableOnly, false);
  assert.strictEqual(fixedMeta.stipendMin, 18000);
  assert.strictEqual(fixedMeta.stipendMax, 18000);
  assert.strictEqual(fixedMeta.hoursPerWeek, 10);
}

function testIpOverreachAndKeystrokeMonitoring() {
  const res = analyzer.analyzeOffer({
    title: "Overreaching NDA",
    termsText: "Requires continuous webcam monitoring and keystroke logging. Intern assigns ownership of all personal side projects."
  });
  assert.strictEqual(res.verdict, "REJECT — HIGH RISK");
  assert(res.risks.some((r) => r.id === "PRIVACY_CREDENTIAL_HARVEST"));
  assert(res.risks.some((r) => r.id === "LEGAL_IP_OVERREACH"));
}

function testPaidVsUnpaidContradiction() {
  const res = analyzer.analyzeOffer({
    title: "Paid-to-Unpaid Flip",
    pitchText: "Paid internship for B.E. CSE students",
    termsText: "First 3 months will run as an unpaid internship."
  });
  assert(res.contradictions.some((c) => c.id === "CONTRA_FIXED_VS_VARIABLE"));
  assert(res.risks.some((r) => r.id === "COMP_PERFORMANCE_ONLY"));
}

function testFeePressureDeadlineDetected() {
  const res = analyzer.analyzeOffer({
    title: "Urgent Funnel",
    pitchText: "Free internship offer",
    termsText: "Must buy our course to unlock interview and pay within 2 hours to lock your slot."
  });
  assert.strictEqual(res.verdict, "REJECT — HIGH RISK");
  assert(res.risks.some((r) => r.id === "FEE_TRAINING_UPSELL"));
}

function testRoleExtractionAndPersonalizedDraft() {
  const meta = analyzer.extractMetadataFromText(
    "Role: AI Product Internship — Pitch: Runs 100% local on your device.",
    "Mon-Sat 3 PM to 7 PM schedule, 15 hours a week, captures passwords and uploaded to US servers."
  );
  assert.strictEqual(meta.roleTitle, "AI Product Internship");
  assert.strictEqual(meta.hoursPerWeek, 15);
  assert.strictEqual(meta.payMentioned, false);

  const res = analyzer.analyzeOffer({
    title: meta.roleTitle,
    senderName: "Narain",
    pitchText: "Runs 100% local on your device.",
    termsText: "Mon-Sat schedule, captures passwords and uploaded to US servers.",
    stipendMin: meta.stipendMin,
    stipendMax: meta.stipendMax,
    hoursPerWeek: meta.hoursPerWeek,
    guardrails: { targetHourly: 120, maxHoursPerWeek: 15, blockDaytime: true }
  });
  assert(res.actionDraft.includes("AI Product Internship"));
  assert(res.actionDraft.includes("Narain"));
  assert(!res.actionDraft.includes("because of pitch promises"));
  assert(res.highlights.every((h) => Boolean(h.explanation)));
}

function testNegatedContradictionsAndNumericWeekRangesNotFalseFlagged() {
  const res = analyzer.analyzeOffer({
    title: "Remote Design Intern",
    stipendMin: 12000,
    stipendMax: 12000,
    hoursPerWeek: 12,
    stipendVariableOnly: false,
    pitchText: "Zero-fee internship with flexible hours.",
    termsText: "Duration is 9 to 6 weeks, asynchronous work after 3 PM. Zero fee with no registration fee or security deposit required and fixed monthly stipend paid on the 1st.",
    guardrails: { targetHourly: 120, maxHoursPerWeek: 15, blockDaytime: true }
  });
  assert.strictEqual(res.contradictions.length, 0);
  assert.strictEqual(res.risks.length, 0);
  assert.strictEqual(res.verdict, "SOLID — WORTH PROCEEDING");
}

function testIndianShorthandStipendsAndUsdSupport() {
  const inrK = analyzer.extractMetadataFromText("", "Remote Python Intern — Stipend 10k - 15k/month, 12 hrs/week.");
  assert.strictEqual(inrK.currency, "₹");
  assert.strictEqual(inrK.stipendMin, 10000);
  assert.strictEqual(inrK.stipendMax, 15000);
  assert.strictEqual(inrK.hoursPerWeek, 12);

  const usd = analyzer.extractMetadataFromText("", "Open Source Assistant — Fixed stipend $300/month, 10 hrs/week.");
  assert.strictEqual(usd.currency, "$");
  assert.strictEqual(usd.stipendMin, 300);
  const comp = analyzer.computeCompensationMetrics(usd, { targetHourly: 120 });
  assert(comp.effectiveHourlyInr >= 500);
  assert.strictEqual(comp.roiWarning, false);
}

function testSingleBlockPdfContradictionAndIndianIdTrap() {
  const singleBlock = "AI Automation Internship 100% free remote program; however candidates pay ₹2,500 caution deposit and submit Aadhaar card and PAN card before onboarding.";
  const res = analyzer.analyzeOffer({
    title: "AI Automation Internship",
    pitchText: "",
    termsText: singleBlock
  });
  assert.strictEqual(res.verdict, "REJECT — HIGH RISK");
  assert(res.contradictions.some((c) => c.id === "CONTRA_FREE_VS_FEE"));
  assert(res.risks.some((r) => r.id === "FEE_TRAINING_UPSELL"));
  assert(res.risks.some((r) => r.id === "PRIVACY_CREDENTIAL_HARVEST"));
}

function testUnpaidCreditDetectionAndZeroHourlyGuardrail() {
  const meta = analyzer.extractMetadataFromText("AI Automation Virtual Internship", "160-hour zero-fee unpaid program for college credits, async 10 hrs/week.");
  assert.strictEqual(meta.isUnpaid, true);
  assert.strictEqual(meta.payMentioned, true);
  const comp = analyzer.computeCompensationMetrics({ stipendMin: 6000, stipendMax: 6000, hoursPerWeek: 15 }, { targetHourly: 0 });
  assert.strictEqual(comp.roiWarning, false);
}

[
  testFeeTrapRejected,
  testPrivacyContradictionRejected,
  testColdCallSalesBaitAndSchedule,
  testCleanZeroFeeOfferPasses,
  testCustomGuardrailsDetectRoiBreach,
  testRedlineAmendmentsGenerated,
  testHighlightSpansNonOverlappingAndExact,
  testEmptyInputsSafe,
  testSmartMetadataExtractionVariableAndFixed,
  testIpOverreachAndKeystrokeMonitoring,
  testPaidVsUnpaidContradiction,
  testFeePressureDeadlineDetected,
  testRoleExtractionAndPersonalizedDraft,
  testNegatedContradictionsAndNumericWeekRangesNotFalseFlagged,
  testIndianShorthandStipendsAndUsdSupport,
  testSingleBlockPdfContradictionAndIndianIdTrap,
  testUnpaidCreditDetectionAndZeroHourlyGuardrail
].forEach((fn) => fn());

console.log("ALL 17 OFFERLENS REGRESSION SUITES PASSED");

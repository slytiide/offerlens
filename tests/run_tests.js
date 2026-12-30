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
}

function testColdCallSalesBaitAndSchedule() {
  const res = analyzer.analyzeOffer({
    title: "Analytics Bait",
    stipendMin: 5000,
    stipendMax: 15000,
    hoursPerWeek: 24,
    stipendVariableOnly: false,
    pitchText: "Flexible Product Management & Data Analytics role.",
    termsText: "Mandatory daily login Monday to Saturday 3 PM to 7 PM IST running cold calling and booking 12 meetings per month."
  });
  assert(res.verdict !== "SOLID — WORTH PROCEEDING");
  assert(res.risks.some((r) => r.id === "LABOR_COLD_CALL_BAIT"));
  assert(res.risks.some((r) => r.id === "SCHEDULE_HEAVY_LOCKIN"));
  assert(res.compensation.effectiveHourlyFloor < 60);
  assert.strictEqual(res.compensation.roiWarning, true);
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
  assert(res.positives.length >= 3);
}

function testHighlightSpansNonOverlappingAndExact() {
  const terms = "Requires ₹999 registration fee plus passwords, uploaded to external servers with no automatic deletion after uninstall.";
  const res = analyzer.analyzeOffer({ pitchText: "", termsText: terms });
  let prevEnd = 0;
  res.highlights.forEach((h) => {
    assert(h.start >= prevEnd, "Highlights must never overlap");
    assert.strictEqual(terms.slice(h.start, h.end), h.quote, "Span offsets must match substring");
    prevEnd = h.end;
  });
  assert(res.highlights.length >= 2);
}

function testEmptyInputsSafe() {
  const res = analyzer.analyzeOffer({});
  assert.strictEqual(res.score, 100);
  assert.strictEqual(res.risks.length, 0);
  assert.strictEqual(res.highlights.length, 0);
}

[
  testFeeTrapRejected,
  testPrivacyContradictionRejected,
  testColdCallSalesBaitAndSchedule,
  testCleanZeroFeeOfferPasses,
  testHighlightSpansNonOverlappingAndExact,
  testEmptyInputsSafe
].forEach((fn) => fn());

console.log("ALL 6 OFFERLENS REGRESSION SUITES PASSED");

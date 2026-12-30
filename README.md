# OfferLens — Spot Hidden Catches Before You Accept

![OfferLens Cover](assets/offerlens_cover.png)

**Built Solo for `hack-mas` (`Dec 30 – 31, 2026`, Devfolio)**  
**Author:** NARAIN KARTHI G (`@narainkarthi_g` · GitHub: `@slytiide`)

Students reviewing internships and first remote offers run into catches hidden in the fine print: `"100% local"` tools whose terms capture passwords or Aadhaar/PAN details and upload to external servers, `"free"` programs charging caution/LMS fees, and Product or Analytics titles that flip into Mon–Sat outbound cold-calling quotas.

**OfferLens** lets you paste any recruiter message, DM, or drop a PDF/text agreement and see the catches in plain English — completely inside your browser with zero backend or data uploads.

## What OfferLens Gives You
- **Instant Verdict & Clear Score (`0–100`):** Tells you plainly whether to **Walk away**, **Ask first**, or **Looks safe** (`e.g., 17/100 Walk away vs 100/100 Looks safe`).
- **Highlighted Phrases With Plain Explanations:** Click or hover any highlighted phrase (`passwords`, `caution deposit`, `piece-rate`, `Mon–Sat`, `indemnify`) to see why it was flagged.
- **3 Everyday Takeaways:** Summarizes hidden fees & privacy, real guaranteed monthly/hourly pay (`10k–15k`, `$300/mo`, or unpaid credit-only), and role/timetable fit.
- **Personalized Guardrails (`My rules` + `College · After 3 PM` / `Open Break`):** Checks offers against your reply name, `₹0` onboarding fee, minimum `₹/hr` floor (`₹120/hr`), and weekly hour budget (`≤15 hrs/wk` after 3 PM).
- **1-Click Reply Drafts (`Polite no` | `Ask first`):** Tailors a natural response using the detected role title and exact red flags, ready to copy or export as Markdown.

## Project Structure
```text
hack_mas/
├── index.html                   # Single unified calm 2-card UI + PDF/.txt reader
├── engine/analyzer.js           # Client-side clause, contradiction & guardrail engine
├── cli/offerlens.py             # Python CLI sharing the same JS analyzer
├── tests/run_tests.js           # Automated regression suite (17 test suites)
└── assets/                      # Logo, cover banner, and live screenshots
```

## Quick Start & Tests
```bash
node tests/run_tests.js
python cli/offerlens.py path/to/offer_terms.txt --auto
python -m http.server 8080
```

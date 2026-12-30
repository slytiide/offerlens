# OfferLens — Calm & Personal Devfolio Copy (`hack-mas`)

- **Project Name:** `OfferLens`
- **Tagline (Short Description):** `Spot hidden internship traps before you say yes`

- **The Problem It Solves (Markdown):**
```markdown
As a 2nd-year B.E. CSE student checking remote internships and early offers around college hours, I kept running into catches buried inside the fine print:

- **"100% local" tools** whose terms actually claim passwords, financial records, external server uploads, and no auto-delete.
- **"Free" offers** that ask for registration, LMS, or refundable caution deposits before onboarding—or collect Aadhaar/PAN copies upfront.
- **Product or Data Analytics titles** that switch into 24 hr/week Mon–Sat cold-calling quotas with `"up to"` pay and zero guaranteed monthly base.

**OfferLens** lets you paste any message or drop a `.pdf`/`.txt` agreement and read the real terms in seconds—calmly, in plain English, 100% inside your browser:

- **One clear verdict (`Walk away` / `Ask first` / `Looks safe`)** with real guaranteed monthly pay and hourly rate (`including ₹10k–15k shorthands, $ USD offers, and unpaid credit-only checks`).
- **3 everyday points** covering fees & privacy, guaranteed pay floor, and college timetable fit (`College · After 3 PM` vs `Open Break`).
- **Personalized guardrails & ready replies (`My rules`):** Set your reply signature, minimum `₹/hr`, and weekly hours, inspect any highlighted catch in 1 click, and switch between `Polite no` and `Ask first` reply drafts.
```

- **Challenges I Ran Into (Markdown):**
```markdown
- **Making a contract checker calm and immediately readable:** Stripped out noisy engineering charts in favor of a side-by-side white-card layout (`highlighted agreement on the left, 3 plain takeaways and a ready reply on the right`) that stays readable even inside split-screen browser panes.
- **Stopping false alarms on honest clauses and tricky formatting:** Clauses like *"no registration fee or security deposit"*, *"zero-fee, unpaid"*, or *"9 to 6 weeks"* initially triggered false warnings, while single-page PDFs without explicit `Terms:` labels missed contradictions. Built boundary-aware negation (`matchUnnegated`) and single-block contradiction scanning validated across 17 automated test suites.
- **Running PDF parsing and analysis completely client-side:** Kept all clause matching, pay-floor math, preference saving, Markdown export, and PDF/.txt reading inside the browser using a shared module (`engine/analyzer.js`) tested by both Node (`17/17`) and the Python CLI.
```

- **Technologies Used:** `HTML5`, `CSS3`, `JavaScript`, `Node.js`, `Python`, `PDF.js`
- **Links:** `https://github.com/slytiide/offerlens` & `https://slytiide.github.io/offerlens/`

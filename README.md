# OfferLens — Spot Hidden Catches Before You Accept

![OfferLens Cover](assets/offerlens_cover.png)

**Built Solo for `hack-mas` (`Dec 30 – 31, 2026`, Devfolio)**  
**Author:** NARAIN KARTHI G (`@narainkarthi_g` · GitHub: `@slytiide`)

Students applying for internships and first remote roles regularly run into traps hidden inside fine print: `"local-only"` tools whose agreements claim passwords and cloud retention, `"100% free"` orientation calls that lock selection behind paid training bundles, and Product or Analytics listings that turn into 24-hour/week cold-calling quotas.

**OfferLens** makes those catches impossible to miss in 3 seconds — with a calm, plain-English interface that runs completely in your browser with nothing uploaded.

## What OfferLens Shows You
- **Highlighted Offer vs. Promise:** Reads the recruiter promise beside the written agreement and gently highlights exact risky phrases in red/amber (`click any warning to jump straight to that line`).
- **Clear Verdict & Real Pay Floor:** Translates vague `"up to"` pay headlines into your real guaranteed monthly base, lowest hourly rate, and pay uncertainty.
- **Simple 5-Point Check:** Plain `✓` / `✕` summary covering hidden fees, privacy, guaranteed pay, role honesty, and college timetable fit.
- **My Limits (`College · After 3 PM` vs `Open Break`):** Checks minimum `₹/hr`, max weekly hours, and daytime/6-day shift clashes against your real schedule.
- **Ready-to-Send Replies:** Gives you a polite decline, clear clarification questions, or suggested edits (`with optional memory-only AI check`).

## Project Files
```text
hack_mas/
├── index.html                   # Calm 2-card interface
├── styles.css                   # Soft ice canvas & white plinth styling
├── app.js                       # UI controller, highlights & summary export
├── engine/analyzer.js           # Client-side clause & contradiction analyzer
├── cli/offerlens.py             # Python CLI using the same analyzer
├── tests/run_tests.js           # Automated regression suite (8 test suites)
└── assets/                      # Logo, cover, and screenshots
```

## Quick Start & Tests
```bash
node tests/run_tests.js
python cli/offerlens.py path/to/offer_terms.txt --min-pay 5000 --max-pay 15000 --hours 20
python -m http.server 8080
```

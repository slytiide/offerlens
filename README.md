# OfferLens — 5-Axis Internship & Remote Contract Risk X-Ray

![OfferLens Cover](assets/offerlens_cover.png)

**Built Solo for `hack-mas` (`Dec 30 – 31, 2026`, Devfolio)**  
**Author:** NARAIN KARTHI G (`@narainkarthi_g` · GitHub: `@slytiide`)

I built **OfferLens** after seeing real traps while screening student internships and early remote roles firsthand: orientation calls promising a `"100% free AI program"` before gating selection behind a paid `"Career Accelerator"`, browser extensions marketed as `"local-only"` whose written agreements claim password/financial fields and US cloud retention without uninstall purge, and `"Product / Data Analytics"` posts turning out to be 24h/wk cold-calling quotas.

**OfferLens** turns scattered pitches and fine print into an instant, offline-first forensic breakdown — running cleanly in the browser or terminal with zero server uploads.

## What Makes the Engine Different
1. **Negation-Aware Clause Scanner & Span Merger (`engine/analyzer.js`):** Evaluates terms across 8 risk classes and 4 positive transparency markers while filtering negated phrases (like `"₹0 fee or security deposit required"`) and merging overlapping spans cleanly before DOM rendering.
2. **5-Axis Forensic Risk Telemetry:** Breaks safety into `Fee Integrity`, `Privacy & Key Custody`, `Pay Floor Reality`, `Role Authenticity`, and `Legal & Schedule Fit` instead of an opaque number.
3. **Pitch-vs-Fine-Print Contradiction Diff & Pay Illusion %:** Places recruiter outreach claims beside conflicting legal clauses and measures how much of the headline stipend (`"Up to ₹15,000"`) has `₹0` guaranteed base.
4. **Personalized Student Guardrails:** Checks offers against real semester boundaries (`Min ₹/hr` floor, `Max hrs/wk` cap, and `College Daytime / Mon–Sat` shift collisions), switching cleanly between **`College · Post-3 PM`** and **`Open Break`** modes.
5. **Surgical Counter-Redlines & Replies:** Generates exact `STRIKE -> AMEND` contract redlines alongside decline or written clarification replies — plus an optional, memory-only BYO-Key Gemini Flash second pass.

## Project Structure
```text
hack_mas/
├── index.html                   # 2-column Obsidian Forensic Workspace
├── styles.css                   # High-contrast semantic CSS + 5-axis meters
├── app.js                       # Interactive highlight jumps, guardrails & Markdown export
├── engine/analyzer.js           # Shared UMD 5-axis analyzer, negation guard & redline engine
├── cli/offerlens.py             # Python 3 CLI wrapper invoking analyzer.js
├── tests/run_tests.js           # Automated Node regression suite (8 test suites)
├── assets/
│   ├── offerlens_logo.png       # Custom 256x256 dark optical aperture mark
│   └── offerlens_cover.png      # High-res 1600x900 5-axis forensic banner
└── DEVFOLIO_SUBMISSION_COPY.md  # Personalized Devfolio submission text
```

## Quick Start & Tests
```bash
# Run automated 8-suite regression checks
node tests/run_tests.js

# Run terminal forensic X-Ray on any offer file
python cli/offerlens.py path/to/offer_terms.txt --min-pay 5000 --max-pay 15000 --hours 20

# Start local static server
python -m http.server 8080
```

# OfferLens — Clause-by-Clause Internship & Remote Contract X-Ray

![OfferLens Cover](assets/offerlens_cover.png)

**Built Solo for `hack-mas` (`Dec 30 – 31, 2026`, Devfolio)**  
**Author:** NARAIN KARTHI G (`@narainkarthi_g`)

Students applying to remote internships and early-stage contracts regularly hit three silent traps buried inside glossy WhatsApp pitches and legal fine print: disguised LMS/certificate fee funnels, contradictory "local-only" privacy claims paired with cloud retention & decryption rights, and outbound sales quotas marketed under AI/Product titles.

**OfferLens** turns scattered offer pitches and raw agreement text into an instant, evidence-backed forensic risk breakdown — running 100% locally in the browser (plus a zero-dependency Python CLI wrapper) with zero server uploads.

## Core Capabilities
1. **Evidence-Anchored Clause X-Ray (`engine/analyzer.js`):** Scans text across 8 risk classes (`Fee & Upsell`, `Privacy & Key Scope`, `Legal Liability`, `Pay Bait-and-Switch`, `Cold-Call Bait`, `Unpaid Trial Lock-In`, `Schedule Clash`) and 4 verified safe signals, highlighting non-overlapping exact character spans `[start, end]`. Clicking any finding card scrolls directly to and pulses the offending sentence.
2. **Pitch-vs-Fine-Print Contradiction Detector:** Compares recruiter promises against written contract language (`local vs cloud retention`, `zero-fee vs paid LMS`, `fixed stipend vs up-to variable`, `flexible vs Mon–Sat lock-in`, `AI/Product vs cold-calling`).
3. **Worst-Case Stipend & Schedule Math:** Computes guaranteed monthly floor (`₹0` on performance-only traps) and real effective hourly pay (`₹/hr`).
4. **Surgical Action Drafts & Markdown Audit Export:** Generates either a crisp, plainspoken decline or a 3-point written clarification request quoting exact flagged terms.
5. **Optional BYO-Key AI Second Pass:** Keeps the entire core X-Ray deterministic and API-key-free (`never breaks for offline demos`), with an optional memory-only Gemini Flash deep check.

## Project Structure
```text
hack_mas/
├── index.html                   # Single-page Obsidian X-Ray workspace
├── styles.css                   # High-contrast semantic CSS architecture
├── app.js                       # UI controller, highlight navigation, file upload & Markdown export
├── engine/analyzer.js           # Shared UMD deterministic analyzer + contradiction engine
├── cli/offerlens.py             # Python 3 CLI wrapper sharing engine/analyzer.js
├── tests/run_tests.js           # Automated Node regression suite (6 test groups)
├── assets/offerlens_cover.png   # High-res 1600x900 dark cover graphic
└── DEVFOLIO_SUBMISSION_COPY.md  # Ready-to-paste Devfolio submission copy
```

## Quick Start & Tests
```bash
# 1. Run automated regression suite
node tests/run_tests.js

# 2. Run CLI audit on any agreement .txt/.md file
python cli/offerlens.py path/to/offer_terms.txt --min-pay 5000 --max-pay 15000 --hours 20

# 3. Launch web workspace locally
python -m http.server 8080
# Open http://localhost:8080
```

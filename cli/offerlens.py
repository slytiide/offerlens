#!/usr/bin/env python3
"""OfferLens CLI wrapper invoking the shared forensic analyzer engine."""

import argparse
import json
import os
import subprocess
import sys


def analyze_file(terms_path: str, pitch_path: str | None, min_pay: float, max_pay: float, hours: float, variable_only: bool) -> dict:
    with open(terms_path, "r", encoding="utf-8") as f:
        terms_text = f.read()
    pitch_text = ""
    if pitch_path:
        with open(pitch_path, "r", encoding="utf-8") as f:
            pitch_text = f.read()

    engine_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "engine", "analyzer.js"))
    payload = {
        "title": os.path.basename(terms_path),
        "pitchText": pitch_text,
        "termsText": terms_text,
        "stipendMin": min_pay,
        "stipendMax": max_pay,
        "hoursPerWeek": hours,
        "stipendVariableOnly": variable_only,
    }
    script = (
        "const fs = require('fs');"
        f"const a = require({json.dumps(engine_path)});"
        "const inp = JSON.parse(fs.readFileSync(0, 'utf8'));"
        "console.log(JSON.stringify(a.analyzeOffer(inp), null, 2));"
    )
    proc = subprocess.run(
        ["node", "-e", script],
        input=json.dumps(payload),
        text=True,
        capture_output=True,
        check=True,
    )
    return json.loads(proc.stdout)


def main() -> int:
    parser = argparse.ArgumentParser(description="OfferLens Clause-by-Clause Internship & Contract X-Ray")
    parser.add_argument("terms", help="Path to agreement / JD / Terms text or Markdown file")
    parser.add_argument("--pitch", help="Optional path to recruiter outreach pitch text")
    parser.add_argument("--min-pay", type=float, default=0, help="Guaranteed monthly base in INR")
    parser.add_argument("--max-pay", type=float, default=0, help="Headline max stipend in INR")
    parser.add_argument("--hours", type=float, default=12, help="Expected hours per week")
    parser.add_argument("--variable-only", action="store_true", help="Flag performance/piece-rate only pay")
    parser.add_argument("--json", action="store_true", help="Emit full JSON audit payload")
    args = parser.parse_args()

    result = analyze_file(args.terms, args.pitch, args.min_pay, args.max_pay, args.hours, args.variable_only)
    if args.json:
        print(json.dumps(result, indent=2))
        return 0

    print(f"OfferLens Score : {result['score']}/100 ({result['verdict']})")
    print(f"Guaranteed Base : INR {result['compensation']['guaranteedMonthly']}/mo | Floor: INR {result['compensation']['effectiveHourlyFloor']}/hr | Pay Illusion: {result['compensation']['illusionGapPct']}%")
    print("\n5-Axis Telemetry:")
    for ax in result["axes"]:
        print(f"  - {ax['label']:22s}: {ax['score']:3d}/100 [{ax['tier']}]")
    if result["contradictions"]:
        print("\nContradictions:")
        for c in result["contradictions"]:
            print(f"  - [{c['severity']}] {c['title']}")
    if result["risks"]:
        print("\nFlagged Clauses:")
        for r in result["risks"]:
            print(f"  - [{r['severity']}] {r['title']} -> \"{r['spans'][0]['quote']}\"")
    print("\nDraft Response:\n" + result["actionDraft"])
    return 0


if __name__ == "__main__":
    sys.exit(main())

"""Command-line interface for checking collected JSON records."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from ai_platform.verification.engine import verify_records


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Run technical checks on collected source records.")
    parser.add_argument("--input", default="data/collected_records.json", help="Input records JSON file.")
    parser.add_argument("--report", default="data/verification_report.json", help="Output report JSON file.")
    return parser


def main() -> int:
    args = build_parser().parse_args()
    input_path = Path(args.input)
    if not input_path.exists():
        print(f"Input file not found: {input_path}")
        return 2

    try:
        records = json.loads(input_path.read_text(encoding="utf-8"))
        if not isinstance(records, list):
            raise ValueError("The input JSON must contain a list of records.")
    except (json.JSONDecodeError, OSError, ValueError) as exc:
        print(f"Could not read records: {exc}")
        return 2

    report = verify_records(records)
    report_path = Path(args.report)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report.to_dict(), ensure_ascii=False, indent=2) + "\\n", encoding="utf-8")

    print(f"Records checked: {report.records_checked}")
    print(f"Records with errors: {report.records_with_errors}")
    print(f"Records with warnings: {report.records_with_warnings}")
    print(f"Report saved: {report_path}")
    print("Reminder: technical checks are not factual verification; human review is required.")
    return 1 if report.records_with_errors else 0


if __name__ == "__main__":
    raise SystemExit(main())

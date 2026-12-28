"""Command-line entry point for collecting one approved public webpage."""

from __future__ import annotations

import argparse
from pathlib import Path

from ai_platform.collectors.web import CollectionError, PublicWebCollector
from ai_platform.storage.json_store import JsonRecordStore


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Collect readable text from one public HTTPS webpage."
    )
    parser.add_argument("url", help="HTTPS webpage URL")
    parser.add_argument(
        "--allow-host", action="append", required=True,
        help="Approved hostname, e.g. www.gov.za (may be repeated)",
    )
    parser.add_argument(
        "--output", default="data/collected_records.json",
        help="JSON output path (default: data/collected_records.json)",
    )
    parser.add_argument(
        "--delay", type=float, default=2.0,
        help="Minimum delay between requests to the same host (default: 2 seconds)",
    )
    return parser


def main() -> int:
    args = build_parser().parse_args()
    collector = PublicWebCollector(
        allowed_hosts=args.allow_host,
        delay_seconds=args.delay,
    )
    try:
        record = collector.collect(args.url)
        JsonRecordStore(Path(args.output)).add(record)
    except (CollectionError, ValueError) as exc:
        print(f"Collection stopped: {exc}")
        return 1

    print(f"Collected: {record.title}")
    print(f"Source: {record.source_url}")
    print(f"Review status: {record.review_status}")
    print(f"Saved to: {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

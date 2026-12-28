# African Intelligence Platform

A reusable, source-aware foundation for African Intelligence products.

## Phase 1 scope

- Capture structured records with source URL and retrieval timestamp.
- Track review state: `needs_review`, `verified`, or `rejected`.
- Collect readable text from explicitly approved public HTTPS webpages.
- Check each site's `robots.txt`, identify the collector, rate-limit requests, and retain provenance.
- Store records locally as JSON.
- Run deterministic technical checks and produce a human-review report.
- Keep the platform separate from the Government Explorer website.
- Start with Python's standard library; optional integrations come later.

## Project layout

- `src/ai_platform/models.py`: source and record models.
- `src/ai_platform/collectors/web.py`: conservative public webpage collector.
- `src/ai_platform/collectors/cli.py`: command-line collector.
- `src/ai_platform/storage/json_store.py`: local JSON persistence.
- `src/ai_platform/verification/engine.py`: integrity, provenance, timestamp and duplicate checks.
- `src/ai_platform/verification/cli.py`: verification report command.
- `tests/`: automated checks.

## Local setup

Requires Python 3.11 or newer.

```bash
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
python -m unittest discover -s tests -v
```

## Run the first collector

From the `platform` folder, use a public page on a host you have explicitly approved:

```bash
python -m ai_platform.collectors.cli https://www.gov.za/ --allow-host www.gov.za
```

The default output is `data/collected_records.json`. You can set another output path with `--output`.

The collector only fetches HTML. It does not run JavaScript, click buttons, submit forms, or access pages behind authentication. Redirects are refused; review the destination and explicitly approve it before trying that URL directly.

## Run the source verification engine

After collecting one or more records, run this from the `platform` folder:

```bash
python -m ai_platform.verification.cli
```

It reads `data/collected_records.json` and writes `data/verification_report.json`. Use `--input` and `--report` to choose different paths.

The engine checks required fields, HTTPS source URLs, timezone-aware retrieval timestamps, duplicate source URLs, duplicate content, and review-status consistency. It does not change records or approve facts. A clean technical report is **not** proof that information is true or that a source is authoritative. A human reviewer must compare claims with trustworthy evidence before changing a record's review status.

## Data integrity and safety rules

1. Every collected record retains its source URL and UTC retrieval timestamp.
2. New records always start as `needs_review`; automation must not silently mark them verified.
3. Only public, permitted sources may be collected. Respect website terms, robots instructions, rate limits, and access controls.
4. Collection requires an explicit hostname allowlist.
5. If `robots.txt` cannot be checked, collection stops.
6. Do not store passwords, session cookies, or private personal information in the platform.
7. This is a basic research collector, not a complete security boundary. Use it only with trusted URLs and approved sources.

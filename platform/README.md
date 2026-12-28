# African Intelligence Platform

A reusable, source-aware foundation for African Intelligence products.

## Phase 1 scope

- Capture structured records with source URL and retrieval timestamp.
- Track review state: `needs_review`, `verified`, or `rejected`.
- Collect readable text from explicitly approved public HTTPS webpages.
- Check each site's `robots.txt`, identify the collector, rate-limit requests, and retain provenance.
- Store records locally as JSON.
- Keep the platform separate from the Government Explorer website.
- Start with Python's standard library; optional integrations come later.

## Project layout

- `src/ai_platform/models.py`: source and record models.
- `src/ai_platform/collectors/web.py`: conservative public webpage collector.
- `src/ai_platform/collectors/cli.py`: command-line collector.
- `src/ai_platform/storage/json_store.py`: local JSON persistence.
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

From the `platform` folder, replace the URL with a public page on the approved host:

```bash
python -m ai_platform.collectors.cli https://www.gov.za/ --allow-host www.gov.za
```

The default output is `data/collected_records.json`. You can set another output path with `--output`.

The collector only fetches HTML. It does not run JavaScript, click buttons, submit forms, or access pages behind authentication. Redirects are refused; review the destination and explicitly approve it before trying that URL directly.

## Data integrity and safety rules

1. Every collected record retains its source URL and UTC retrieval timestamp.
2. New records always start as `needs_review`; automation must not silently mark them verified.
3. Only public, permitted sources may be collected. Respect website terms, robots instructions, rate limits, and access controls.
4. Collection requires an explicit hostname allowlist.
5. If `robots.txt` cannot be checked, collection stops.
6. Do not store passwords, session cookies, or private personal information in the platform.
7. This is a basic research collector, not a complete security boundary. Use it only with trusted URLs and approved sources.

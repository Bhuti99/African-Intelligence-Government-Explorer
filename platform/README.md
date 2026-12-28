# African Intelligence Platform

A reusable, source-aware foundation for African Intelligence products.

## Phase 1 scope

- Capture structured records with source URL and retrieval timestamp.
- Track review state: `needs_review`, `verified`, or `rejected`.
- Store records locally as JSON.
- Keep the platform separate from the Government Explorer website.
- Start with Python's standard library; optional integrations come later.

## Project layout

- `src/ai_platform/models.py`: source and record models.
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

## Data integrity rules

1. Every collected record must retain its source URL.
2. Collection time is recorded in UTC.
3. New records start as `needs_review`; automation must not silently mark them verified.
4. Only public, permitted sources may be collected. Respect website terms, robots instructions, rate limits, and access controls.
5. Do not store passwords, session cookies, or private personal information in the platform.

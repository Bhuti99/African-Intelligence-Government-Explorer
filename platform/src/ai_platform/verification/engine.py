"""Deterministic integrity checks; these checks do not prove factual truth."""

from __future__ import annotations

from dataclasses import asdict, dataclass
from datetime import datetime
import hashlib
import re
from typing import Any
from urllib.parse import urlsplit, urlunsplit


@dataclass(frozen=True)
class VerificationFinding:
    record_id: str
    code: str
    severity: str
    message: str


@dataclass(frozen=True)
class VerificationReport:
    records_checked: int
    records_with_errors: int
    records_with_warnings: int
    findings: tuple[VerificationFinding, ...]
    outcome: str = "technical_checks_only_human_review_required"

    def to_dict(self) -> dict[str, Any]:
        return {
            "records_checked": self.records_checked,
            "records_with_errors": self.records_with_errors,
            "records_with_warnings": self.records_with_warnings,
            "outcome": self.outcome,
            "findings": [asdict(item) for item in self.findings],
            "notice": (
                "Passing these checks does not prove that a record is accurate "
                "or that its source is authoritative. Human review is required."
            ),
        }


def _canonical_url(value: str) -> str:
    parts = urlsplit(value.strip())
    host = (parts.hostname or "").lower()
    port = parts.port
    netloc = host if port in (None, 443) else f"{host}:{port}"
    return urlunsplit(("https", netloc, parts.path or "/", parts.query, ""))


def _content_fingerprint(value: str) -> str:
    normalized = re.sub(r"\\s+", " ", value).strip().casefold()
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()


def verify_records(records: list[dict[str, Any]]) -> VerificationReport:
    """Check structure, provenance, timestamps and duplicates without changing records."""
    findings: list[VerificationFinding] = []
    seen_urls: dict[str, str] = {}
    seen_content: dict[str, str] = {}
    errors_by_record: set[str] = set()
    warnings_by_record: set[str] = set()

    def add(record_id: str, code: str, severity: str, message: str) -> None:
        findings.append(VerificationFinding(record_id, code, severity, message))
        (errors_by_record if severity == "error" else warnings_by_record).add(record_id)

    for index, record in enumerate(records):
        if not isinstance(record, dict):
            add(f"row-{index + 1}", "invalid_record", "error", "Record must be a JSON object.")
            continue

        record_id = str(record.get("record_id") or f"row-{index + 1}")
        for field in ("record_id", "title", "content", "source_url", "retrieved_at"):
            value = record.get(field)
            if not isinstance(value, str) or not value.strip():
                add(record_id, f"missing_{field}", "error", f"Required field '{field}' is missing or empty.")

        title = record.get("title")
        content = record.get("content")
        source_url = record.get("source_url")
        retrieved_at = record.get("retrieved_at")
        status = record.get("review_status", "needs_review")

        if isinstance(title, str) and title.strip() and isinstance(content, str) and content.strip():
            if len(content.strip()) < 40:
                add(record_id, "very_short_content", "warning", "Content is unusually short; check whether the page was captured completely.")

        canonical = None
        if isinstance(source_url, str) and source_url.strip():
            try:
                parts = urlsplit(source_url.strip())
                if parts.scheme != "https" or not parts.hostname or parts.username or parts.password:
                    raise ValueError
                if parts.port not in (None, 443):
                    raise ValueError
                canonical = _canonical_url(source_url)
            except ValueError:
                add(record_id, "invalid_source_url", "error", "Source must be a valid HTTPS URL without credentials or a non-standard port.")

        if canonical:
            if canonical in seen_urls:
                add(record_id, "duplicate_source_url", "warning", f"Same source URL was already recorded as '{seen_urls[canonical]}'.")
            else:
                seen_urls[canonical] = record_id

        if isinstance(content, str) and content.strip():
            fingerprint = _content_fingerprint(content)
            if fingerprint in seen_content:
                add(record_id, "duplicate_content", "warning", f"Content matches record '{seen_content[fingerprint]}' after whitespace and case normalization.")
            else:
                seen_content[fingerprint] = record_id

        if isinstance(retrieved_at, str) and retrieved_at.strip():
            try:
                timestamp = datetime.fromisoformat(retrieved_at.replace("Z", "+00:00"))
                if timestamp.tzinfo is None or timestamp.utcoffset() is None:
                    raise ValueError
            except ValueError:
                add(record_id, "invalid_retrieval_timestamp", "error", "retrieved_at must be a valid timezone-aware ISO-8601 timestamp.")

        if status not in ("needs_review", "verified", "rejected"):
            add(record_id, "invalid_review_status", "error", "review_status must be needs_review, verified, or rejected.")
        elif status == "verified":
            add(record_id, "already_marked_verified", "warning", "Record is marked verified; confirm human approval and retain review evidence.")

    return VerificationReport(
        records_checked=len(records),
        records_with_errors=len(errors_by_record),
        records_with_warnings=len(warnings_by_record),
        findings=tuple(findings),
    )

"""Core data models with source provenance and explicit review status."""

from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from typing import Literal
from urllib.parse import urlparse

ReviewStatus = Literal["needs_review", "verified", "rejected"]


def utc_now_iso() -> str:
    """Return the current UTC time as an ISO-8601 string."""
    return datetime.now(timezone.utc).isoformat()


@dataclass(frozen=True)
class SourceRecord:
    """A piece of information whose origin can be traced."""

    record_id: str
    title: str
    content: str
    source_url: str
    retrieved_at: str
    review_status: ReviewStatus = "needs_review"

    def __post_init__(self) -> None:
        if not self.record_id.strip():
            raise ValueError("record_id cannot be empty")
        if not self.title.strip():
            raise ValueError("title cannot be empty")
        if not self.content.strip():
            raise ValueError("content cannot be empty")
        parsed = urlparse(self.source_url)
        if parsed.scheme != "https" or not parsed.netloc:
            raise ValueError("source_url must be a valid HTTPS URL")
        if self.review_status not in ("needs_review", "verified", "rejected"):
            raise ValueError("unsupported review_status")

    @classmethod
    def create(
        cls,
        record_id: str,
        title: str,
        content: str,
        source_url: str,
    ) -> "SourceRecord":
        """Create a new record that always begins in review."""
        return cls(
            record_id=record_id,
            title=title,
            content=content,
            source_url=source_url,
            retrieved_at=utc_now_iso(),
            review_status="needs_review",
        )

    def to_dict(self) -> dict:
        """Return a JSON-serializable representation."""
        return asdict(self)

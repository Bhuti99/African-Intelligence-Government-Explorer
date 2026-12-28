"""Simple JSON storage for the first local prototype."""

import json
from pathlib import Path
from typing import Iterable

from ai_platform.models import SourceRecord


class JsonRecordStore:
    """Persist source records in a local JSON file."""

    def __init__(self, path: str | Path) -> None:
        self.path = Path(path)

    def save(self, records: Iterable[SourceRecord]) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        payload = [record.to_dict() for record in records]
        self.path.write_text(
            json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

    def load(self) -> list[dict]:
        if not self.path.exists():
            return []
        return json.loads(self.path.read_text(encoding="utf-8"))

    def add(self, record: SourceRecord) -> None:
        """Append or replace a record by ID, preserving other stored records."""
        existing = self.load()
        updated = [item for item in existing if item.get("record_id") != record.record_id]
        updated.append(record.to_dict())
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(
            json.dumps(updated, ensure_ascii=False, indent=2) + "\\n",
            encoding="utf-8",
        )

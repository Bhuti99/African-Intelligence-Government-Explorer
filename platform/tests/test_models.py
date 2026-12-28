import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from ai_platform.models import SourceRecord


class SourceRecordTests(unittest.TestCase):
    def test_new_record_starts_needing_review(self):
        record = SourceRecord.create(
            "test-001",
            "Public service",
            "A service description",
            "https://www.gov.za/",
        )
        self.assertEqual(record.review_status, "needs_review")
        self.assertTrue(record.retrieved_at.endswith("+00:00"))

    def test_rejects_non_https_source(self):
        with self.assertRaises(ValueError):
            SourceRecord.create(
                "test-002",
                "Example",
                "Description",
                "http://example.com/",
            )


if __name__ == "__main__":
    unittest.main()

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from ai_platform.verification.engine import verify_records


def sample(record_id="one", url="https://www.gov.za/page", content="A sufficiently long public information record for the verification engine."):
    return {
        "record_id": record_id,
        "title": "Public information",
        "content": content,
        "source_url": url,
        "retrieved_at": "2026-12-28T08:00:00+00:00",
        "review_status": "needs_review",
    }


class VerificationEngineTests(unittest.TestCase):
    def test_clean_record_has_no_findings_and_is_not_auto_verified(self):
        record = sample()
        report = verify_records([record])
        self.assertEqual(report.findings, ())
        self.assertEqual(record["review_status"], "needs_review")
        self.assertEqual(report.outcome, "technical_checks_only_human_review_required")

    def test_detects_duplicate_source_and_content(self):
        first = sample("one")
        second = sample("two", "https://www.gov.za/page#section")
        report = verify_records([first, second])
        codes = {finding.code for finding in report.findings}
        self.assertIn("duplicate_source_url", codes)
        self.assertIn("duplicate_content", codes)

    def test_flags_invalid_timestamp_and_http_source(self):
        record = sample(url="http://example.com")
        record["retrieved_at"] = "yesterday"
        report = verify_records([record])
        codes = {finding.code for finding in report.findings}
        self.assertIn("invalid_source_url", codes)
        self.assertIn("invalid_retrieval_timestamp", codes)
        self.assertEqual(report.records_with_errors, 1)

    def test_flags_missing_content(self):
        record = sample()
        record["content"] = " "
        report = verify_records([record])
        self.assertIn("missing_content", {finding.code for finding in report.findings})


if __name__ == "__main__":
    unittest.main()

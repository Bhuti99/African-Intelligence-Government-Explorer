import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from ai_platform.collectors.web import CollectionError, PublicWebCollector, _PageTextParser


class PageTextParserTests(unittest.TestCase):
    def test_extracts_title_and_visible_text(self):
        parser = _PageTextParser()
        parser.feed(
            "<html><head><title>Public Services</title>"
            "<script>ignore this</script></head>"
            "<body><h1>Welcome</h1><p>Find a clinic.</p></body></html>"
        )
        self.assertEqual(parser.title, "Public Services")
        self.assertIn("Welcome", parser.text)
        self.assertIn("Find a clinic.", parser.text)
        self.assertNotIn("ignore this", parser.text)


class UrlPolicyTests(unittest.TestCase):
    def setUp(self):
        self.collector = PublicWebCollector(["www.gov.za"], delay_seconds=0)

    def test_accepts_allowlisted_https_host(self):
        parsed = self.collector._validate_url("https://www.gov.za/services")
        self.assertEqual(parsed.hostname, "www.gov.za")

    def test_rejects_unapproved_host(self):
        with self.assertRaises(CollectionError):
            self.collector._validate_url("https://example.com/")

    def test_rejects_http(self):
        with self.assertRaises(CollectionError):
            self.collector._validate_url("http://www.gov.za/")

    def test_rejects_localhost(self):
        with self.assertRaises(CollectionError):
            self.collector._validate_url("https://127.0.0.1/")

    def test_rejects_embedded_credentials(self):
        with self.assertRaises(CollectionError):
            self.collector._validate_url("https://user:pass@www.gov.za/")


if __name__ == "__main__":
    unittest.main()

"""A conservative HTML collector for public HTTPS webpages.

The collector:
- requires an explicit host allowlist;
- checks robots.txt before fetching a page;
- uses a clear user agent and a per-host delay;
- refuses redirects, non-HTML responses, and oversized pages;
- stores extracted page text with source provenance for human review.

It is intentionally not a browser and does not execute JavaScript.
"""

from __future__ import annotations

import hashlib
import ipaddress
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser
from html.parser import HTMLParser
from typing import Iterable

from ai_platform.models import SourceRecord


class CollectionError(RuntimeError):
    """Raised when a page cannot safely be collected."""


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    """Refuse redirects so the collector never follows an unreviewed target."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class _PageTextParser(HTMLParser):
    """Extract a page title and readable text while ignoring active/noisy tags."""

    IGNORED = {"script", "style", "noscript", "svg", "canvas", "iframe"}
    BLOCKS = {
        "address", "article", "br", "div", "footer", "h1", "h2", "h3",
        "h4", "header", "li", "main", "p", "section", "tr",
    }

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title_parts: list[str] = []
        self.text_parts: list[str] = []
        self._in_title = False
        self._ignored_depth = 0

    def handle_starttag(self, tag: str, attrs) -> None:
        tag = tag.lower()
        if tag in self.IGNORED:
            self._ignored_depth += 1
        if tag == "title":
            self._in_title = True
        if not self._ignored_depth and tag in self.BLOCKS:
            self.text_parts.append("\n")

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag == "title":
            self._in_title = False
        if tag in self.IGNORED and self._ignored_depth:
            self._ignored_depth -= 1
        if not self._ignored_depth and tag in self.BLOCKS:
            self.text_parts.append("\n")

    def handle_data(self, data: str) -> None:
        if self._in_title:
            self.title_parts.append(data)
        if not self._ignored_depth:
            cleaned = re.sub(r"\s+", " ", data).strip()
            if cleaned:
                self.text_parts.append(cleaned)

    @property
    def title(self) -> str:
        return re.sub(r"\s+", " ", " ".join(self.title_parts)).strip()

    @property
    def text(self) -> str:
        lines = [re.sub(r"\s+", " ", part).strip() for part in self.text_parts]
        return "\n".join(line for line in lines if line)


class PublicWebCollector:
    """Fetch one public webpage from an explicitly approved host."""

    def __init__(
        self,
        allowed_hosts: Iterable[str],
        *,
        user_agent: str = "AfricanIntelligenceResearchBot/0.1 (contact: add-your-contact)",
        delay_seconds: float = 2.0,
        timeout_seconds: float = 15.0,
        max_bytes: int = 2_000_000,
    ) -> None:
        hosts = {host.strip().lower().rstrip(".") for host in allowed_hosts if host.strip()}
        if not hosts:
            raise ValueError("At least one allowed host is required")
        if delay_seconds < 0:
            raise ValueError("delay_seconds cannot be negative")
        if timeout_seconds <= 0 or max_bytes <= 0:
            raise ValueError("timeout_seconds and max_bytes must be positive")
        self.allowed_hosts = hosts
        self.user_agent = user_agent
        self.delay_seconds = delay_seconds
        self.timeout_seconds = timeout_seconds
        self.max_bytes = max_bytes
        self._last_request_by_host: dict[str, float] = {}
        self._opener = urllib.request.build_opener(_NoRedirect())

    def _validate_url(self, url: str) -> urllib.parse.SplitResult:
        parsed = urllib.parse.urlsplit(url)
        if parsed.scheme.lower() != "https":
            raise CollectionError("Only HTTPS URLs are allowed")
        if not parsed.hostname or parsed.username or parsed.password:
            raise CollectionError("URL must have a hostname and no embedded credentials")
        if parsed.port not in (None, 443):
            raise CollectionError("Only the standard HTTPS port (443) is allowed")

        host = parsed.hostname.lower().rstrip(".")
        try:
            ip = ipaddress.ip_address(host)
        except ValueError:
            ip = None
        if ip is not None and (not ip.is_global):
            raise CollectionError("Private, loopback, and non-public IP addresses are blocked")

        if not any(host == allowed or host.endswith("." + allowed) for allowed in self.allowed_hosts):
            raise CollectionError(f"Host '{host}' is not in the allowlist")
        if parsed.fragment:
            parsed = parsed._replace(fragment="")
        return parsed

    def _request(self, url: str, *, accept: str):
        request = urllib.request.Request(
            url,
            headers={
                "User-Agent": self.user_agent,
                "Accept": accept,
            },
            method="GET",
        )
        try:
            return self._opener.open(request, timeout=self.timeout_seconds)
        except urllib.error.HTTPError as exc:
            if exc.code in (301, 302, 303, 307, 308):
                raise CollectionError("Redirect refused; review the destination and add it explicitly") from exc
            raise CollectionError(f"HTTP request failed with status {exc.code}") from exc
        except urllib.error.URLError as exc:
            raise CollectionError(f"Could not reach source: {exc.reason}") from exc

    def _check_robots(self, parsed: urllib.parse.SplitResult) -> None:
        robots_url = urllib.parse.urlunsplit((parsed.scheme, parsed.netloc, "/robots.txt", "", ""))
        try:
            with self._request(robots_url, accept="text/plain") as response:
                raw = response.read(512_000)
                if len(raw) >= 512_000:
                    raise CollectionError("robots.txt is unexpectedly large")
                robots_text = raw.decode("utf-8", errors="replace")
        except CollectionError:
            raise
        except Exception as exc:
            # Fail closed: if crawler rules cannot be checked, do not fetch the page.
            raise CollectionError("Could not check robots.txt; collection stopped") from exc

        parser = urllib.robotparser.RobotFileParser()
        parser.set_url(robots_url)
        parser.parse(robots_text.splitlines())
        if not parser.can_fetch(self.user_agent, urllib.parse.urlunsplit(parsed)):
            raise CollectionError("robots.txt does not permit this page to be collected")

    def _respect_delay(self, host: str) -> None:
        now = time.monotonic()
        previous = self._last_request_by_host.get(host)
        if previous is not None:
            remaining = self.delay_seconds - (now - previous)
            if remaining > 0:
                time.sleep(remaining)
        self._last_request_by_host[host] = time.monotonic()

    def collect(self, url: str) -> SourceRecord:
        """Collect one allowed HTML page and return a record needing review."""
        parsed = self._validate_url(url)
        normalized_url = urllib.parse.urlunsplit(
            (parsed.scheme, parsed.netloc, parsed.path or "/", parsed.query, "")
        )
        host = parsed.hostname.lower()

        self._respect_delay(host)
        self._check_robots(parsed)

        self._respect_delay(host)
        with self._request(normalized_url, accept="text/html,application/xhtml+xml") as response:
            content_type = response.headers.get_content_type().lower()
            if content_type not in ("text/html", "application/xhtml+xml"):
                raise CollectionError(f"Expected HTML, received '{content_type}'")
            raw = response.read(self.max_bytes + 1)
            if len(raw) > self.max_bytes:
                raise CollectionError(f"Page exceeds the {self.max_bytes}-byte size limit")
            charset = response.headers.get_content_charset() or "utf-8"

        html = raw.decode(charset, errors="replace")
        parser = _PageTextParser()
        parser.feed(html)
        parser.close()
        title = parser.title or normalized_url
        content = parser.text
        if not content:
            raise CollectionError("No readable page text was found")

        record_id = hashlib.sha256(normalized_url.encode("utf-8")).hexdigest()[:16]
        return SourceRecord.create(
            record_id=record_id,
            title=title[:300],
            content=content[:100_000],
            source_url=normalized_url,
        )

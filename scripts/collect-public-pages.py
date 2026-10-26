"""Read the reference sitemap and extract short content briefs, without media."""
import concurrent.futures
import html
import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

HOST = "https://www.franfinance.fr"
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    return urllib.request.urlopen(req, timeout=35).read().decode("utf-8", "replace")


class Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = 0
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript", "svg"):
            self.skip += 1
        if tag in ("p", "h1", "h2", "h3", "li"):
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript", "svg"):
            self.skip = max(0, self.skip - 1)

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)


def plain(raw):
    parser = Text()
    parser.feed(raw)
    return re.sub(r"[ \t]+", " ", html.unescape(" ".join(parser.parts))).strip()


paths = {}
for sitemap in ("page", "post", "faq", "questions", "glossary", "category"):
    root = ET.fromstring(fetch(f"{HOST}/{sitemap}-sitemap.xml"))
    for el in root.findall("s:url/s:loc", NS):
        paths.setdefault(el.text.replace(HOST, ""), sitemap)


def extract(item):
    path, kind = item
    try:
        raw = fetch(HOST + path)
        h1 = re.search(r"<h1\b[^>]*>(.*?)</h1>", raw, re.S | re.I)
        title = re.search(r"<title\b[^>]*>(.*?)</title>", raw, re.S | re.I)
        title = plain(h1.group(1) if h1 else title.group(1) if title else path)
        title = re.sub(r"\s*[-|–]\s*Franfinance.*$", "", title, flags=re.I).strip()
        start = h1.end() if h1 else 0
        content = raw[start:]
        stop = re.search(r"<footer\b|id=[\"']footer|class=[\"']footer", content, re.I)
        if stop:
            content = content[:stop.start()]
        headings = [plain(t) for t in re.findall(r"<h[23]\b[^>]*>(.*?)</h[23]>", content, re.S | re.I)]
        text = plain(content)
        return {"path": path, "kind": kind, "title": title, "headings": headings[:12], "brief": text[:4200]}
    except Exception as error:
        return {"path": path, "kind": kind, "title": path.strip("/").split("/")[-1].replace("-", " ").capitalize(), "headings": [], "brief": "", "error": type(error).__name__}


with concurrent.futures.ThreadPoolExecutor(max_workers=6) as executor:
    records = list(executor.map(extract, paths.items()))
with open("/tmp/globalpartnersky-source-briefs.json", "w") as out:
    json.dump(records, out, ensure_ascii=False)
print(json.dumps({"pages": len(records), "fetchErrors": sum("error" in r for r in records), "file": "/tmp/globalpartnersky-source-briefs.json"}))

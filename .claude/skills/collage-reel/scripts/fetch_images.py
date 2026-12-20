#!/usr/bin/env python3
"""
Find and download public-domain / CC0 archival pictures from Wikimedia Commons.

    python3 fetch_images.py "Titanic 1912" -n 4 -o assets/scene1
    python3 fetch_images.py "Paris 1920 street" -n 3 -o assets/s2 --allow-by

Writes the pictures plus credits.json (title, author, licence, source page) in
the output folder. By default only Public Domain and CC0 files are kept, so no
credit is legally required; --allow-by also keeps CC BY / CC BY-SA files, which
MUST then be credited in the post caption.
"""
import argparse
import html
import json
import os
import re
import sys
import urllib.parse
import urllib.request

API = "https://commons.wikimedia.org/w/api.php"
UA = "collage-reel-skill/1.0 (video collage tool; contact via repository)"

FREE = re.compile(r"^(public domain|pd|cc0|no restrictions)", re.I)
BY = re.compile(r"^cc[ -]by", re.I)


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read()


def strip_tags(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def search(query, limit, width):
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrnamespace": "6",
        "gsrlimit": str(min(50, limit * 6)),
        "prop": "imageinfo",
        "iiprop": "url|extmetadata|size|mime",
        "iiurlwidth": str(width),
    }
    data = json.loads(get(API + "?" + urllib.parse.urlencode(params)))
    pages = sorted((data.get("query") or {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    return pages


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("query")
    ap.add_argument("-n", type=int, default=4, help="how many pictures to keep")
    ap.add_argument("-o", "--out", default="assets")
    ap.add_argument("--width", type=int, default=1600)
    ap.add_argument("--min-side", type=int, default=700)
    ap.add_argument("--allow-by", action="store_true", help="also keep CC BY / BY-SA (credit required)")
    a = ap.parse_args()

    os.makedirs(a.out, exist_ok=True)
    cred_path = os.path.join(a.out, "credits.json")
    credits = json.load(open(cred_path)) if os.path.exists(cred_path) else []
    kept = 0
    for p in search(a.query, a.n, a.width):
        if kept >= a.n:
            break
        ii = (p.get("imageinfo") or [{}])[0]
        if ii.get("mime") not in ("image/jpeg", "image/png", "image/tiff", "image/webp"):
            continue
        if min(ii.get("width", 0), ii.get("height", 0)) < a.min_side:
            continue
        md = ii.get("extmetadata", {})
        lic = strip_tags(md.get("LicenseShortName", {}).get("value", ""))
        free = bool(FREE.match(lic))
        if not free and not (a.allow_by and BY.match(lic)):
            continue
        url = ii.get("thumburl") or ii.get("url")
        ext = ".png" if ii.get("mime") == "image/png" else ".jpg"
        slug = re.sub(r"[^a-z0-9]+", "_", a.query.lower()).strip("_")[:30]
        name = f"{slug}_{kept + 1}{ext}"
        path = os.path.join(a.out, name)
        try:
            with open(path, "wb") as f:
                f.write(get(url))
        except Exception as e:  # noqa
            print(f"skip {p.get('title')}: {e}", file=sys.stderr)
            continue
        kept += 1
        credits.append({
            "file": name,
            "title": p.get("title"),
            "author": strip_tags(md.get("Artist", {}).get("value", "")),
            "license": lic,
            "credit_required": not free,
            "source": ii.get("descriptionurl"),
            "date": strip_tags(md.get("DateTimeOriginal", {}).get("value", "")),
            "description": strip_tags(md.get("ImageDescription", {}).get("value", ""))[:200],
        })
        print(f"{path}\t{lic}\t{p.get('title')}")
    json.dump(credits, open(cred_path, "w"), indent=1, ensure_ascii=False)
    if kept == 0:
        print("no free picture found: try English keywords, a broader query, or --allow-by", file=sys.stderr)
        sys.exit(2)


if __name__ == "__main__":
    main()

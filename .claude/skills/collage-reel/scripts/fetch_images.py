#!/usr/bin/env python3
"""
Find and download public-domain / unrestricted archival pictures from the\nLibrary of Congress (no key needed) and Wikimedia Commons.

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
import time
import urllib.error
import urllib.parse
import urllib.request

API = "https://commons.wikimedia.org/w/api.php"
# Wikimedia asks for a descriptive User-Agent with a contact; set COLLAGE_REEL_UA
# (e.g. "my-reels/1.0 (you@example.com)") to avoid 429 rate limits.
UA = os.environ.get("COLLAGE_REEL_UA", "collage-reel-skill/1.0 (python-urllib; archival collage video tool)")

FREE = re.compile(r"^(public domain|pd|cc0|no restrictions)", re.I)
BY = re.compile(r"^cc[ -]by", re.I)


class RateLimited(Exception):
    pass


def get(url, tries=4):
    for i in range(tries):
        headers = {"User-Agent": UA}
        # Personal API token (free, https://api.wikimedia.org): much higher rate
        # limits than anonymous requests, which cloud IPs exhaust instantly.
        tok = os.environ.get("WIKIMEDIA_TOKEN")
        if tok:
            headers["Authorization"] = f"Bearer {tok}"
        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and i < tries - 1:
                wait = int(e.headers.get("Retry-After") or 0) or 5 * 2 ** i
                print(f"rate limited, retry in {wait}s", file=sys.stderr)
                time.sleep(min(wait, 60))
                continue
            if e.code == 429:
                raise RateLimited() from e
            raise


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
    url = API + "?" + urllib.parse.urlencode(params)
    for i in range(4):
        data = json.loads(get(url))
        err = (data.get("error") or {}).get("code", "")
        if not err:
            break
        if "busy" in err or "ratelimit" in err or "maxlag" in err:
            print(f"Commons search busy ({err}), retry in {10 * 2 ** i}s", file=sys.stderr)
            time.sleep(10 * 2 ** i)
            continue
        raise SystemExit(f"Commons API error: {err}")
    else:
        raise RateLimited()
    pages = sorted((data.get("query") or {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    return pages


def commons_candidates(a):
    """Yield (url, ext, credit dict) for free Wikimedia Commons files."""
    for p in search(a.query, a.n, a.width):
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
        yield (ii.get("thumburl") or ii.get("url"), ".png" if ii.get("mime") == "image/png" else ".jpg", {
            "title": p.get("title"),
            "author": strip_tags(md.get("Artist", {}).get("value", "")),
            "license": lic,
            "credit_required": not free,
            "source": ii.get("descriptionurl"),
            "date": strip_tags(md.get("DateTimeOriginal", {}).get("value", "")),
            "description": strip_tags(md.get("ImageDescription", {}).get("value", ""))[:200],
        })


LOC = "https://www.loc.gov/photos/"
LOC_FREE = re.compile(r"no known restrictions|public domain|no known copyright", re.I)


def loc_best_image(urls, min_side):
    best, area = None, 0
    for u in urls or []:
        m = re.search(r"#h=(\d+)&w=(\d+)", u)
        base = u.split("#")[0]
        if not base.lower().endswith((".jpg", ".jpeg", ".png")) or not m:
            continue
        h, w = int(m.group(1)), int(m.group(2))
        if h * w > area:
            best, area, side = base, h * w, min(h, w)
    if best and area and side >= min_side:
        return best
    return None


def loc_candidates(a):
    """Yield (url, ext, credit dict) for Library of Congress photos with no known restrictions."""
    params = {"q": a.query, "fo": "json", "c": str(min(100, a.n * 8)), "fa": "online-format:image"}
    data = json.loads(get(LOC + "?" + urllib.parse.urlencode(params)))
    for r in data.get("results", []):
        if r.get("access_restricted") or not r.get("unrestricted", True):
            continue
        img = loc_best_image(r.get("image_url"), a.min_side)
        if not img:
            continue
        item_url = r.get("url") or r.get("id")
        if not item_url:
            continue
        time.sleep(0.3)
        try:
            item = json.loads(get(item_url.rstrip("/") + "/?fo=json")).get("item", {})
        except Exception:
            continue
        adv = item.get("rights_advisory") or item.get("rights_information") or ""
        if isinstance(adv, list):
            adv = " ".join(map(str, adv))
        if not LOC_FREE.search(strip_tags(adv)):
            continue
        creator = item.get("creators") or item.get("contributor_names") or r.get("contributor") or ""
        if isinstance(creator, list):
            creator = ", ".join(c.get("title", str(c)) if isinstance(c, dict) else str(c) for c in creator[:2])
        yield (img, ".png" if img.lower().endswith(".png") else ".jpg", {
            "title": r.get("title"),
            "author": strip_tags(str(creator)),
            "license": strip_tags(adv),
            "credit_required": False,
            "source": item_url,
            "date": r.get("date", ""),
            "description": strip_tags(" ".join(r.get("description") or []))[:200],
        })


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("query")
    ap.add_argument("-n", type=int, default=4, help="how many pictures to keep")
    ap.add_argument("-o", "--out", default="assets")
    ap.add_argument("--source", choices=["auto", "loc", "commons"], default="auto",
                    help="auto = Library of Congress first, then Wikimedia Commons")
    ap.add_argument("--width", type=int, default=2400)
    ap.add_argument("--min-side", type=int, default=700)
    ap.add_argument("--allow-by", action="store_true", help="Commons: also keep CC BY / BY-SA (credit required)")
    a = ap.parse_args()

    os.makedirs(a.out, exist_ok=True)
    cred_path = os.path.join(a.out, "credits.json")
    credits = json.load(open(cred_path)) if os.path.exists(cred_path) else []
    slug = re.sub(r"[^a-z0-9]+", "_", a.query.lower()).strip("_")[:30]
    start = sum(1 for c in credits if c.get("file", "").startswith(slug + "_"))
    kept = 0
    sources = {"auto": ["loc", "commons"], "loc": ["loc"], "commons": ["commons"]}[a.source]
    gens = {"loc": loc_candidates, "commons": commons_candidates}
    rate_limited = False
    for src in sources:
        if kept >= a.n:
            break
        try:
            for url, ext, meta in gens[src](a):
                if kept >= a.n:
                    break
                name = f"{slug}_{start + kept + 1}{ext}"
                path = os.path.join(a.out, name)
                time.sleep(0.5)
                try:
                    data = get(url)
                    with open(path, "wb") as f:
                        f.write(data)
                except Exception as e:  # noqa
                    print(f"skip {meta.get('title')}: {e}", file=sys.stderr)
                    continue
                kept += 1
                credits.append(dict(file=name, provider=src, **meta))
                json.dump(credits, open(cred_path, "w"), indent=1, ensure_ascii=False)
                print(f"{path}\t{src}\t{meta['license'][:40]}\t{(meta.get('title') or '')[:70]}")
        except RateLimited:
            rate_limited = True
            print(f"{src}: rate limited (429), skipping this source", file=sys.stderr)
        except Exception as e:  # network blocked, bad JSON...
            print(f"{src}: unavailable ({e}), skipping this source", file=sys.stderr)
    json.dump(credits, open(cred_path, "w"), indent=1, ensure_ascii=False)
    if kept == 0:
        print("no free picture found: try English keywords, a broader query, or image generation", file=sys.stderr)
        sys.exit(3 if rate_limited else 2)


if __name__ == "__main__":
    main()

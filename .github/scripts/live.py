#!/usr/bin/env python3
"""Check the CDMI YouTube channel and write assets/live.json for the site.

live:   the stream that is on air now, or null.
latest: the newest finished stream, shown as "Latest message".

Everything comes from one page, the channel's Live tab. YouTube blocks
watch pages and the RSS feed from GitHub's servers but serves this tab.
If YouTube cannot be reached the file is left as it is, so a network
hiccup never takes the live player down."""
import json
import re
import sys
import urllib.request
from datetime import datetime, timedelta, timezone

CHANNEL = "UCi8S2jBU5jWRxl4gEAa2TiA"  # youtube.com/@MichaelKimuli
URL = f"https://www.youtube.com/channel/{CHANNEL}/streams"
OUT = "assets/live.json"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
    "Cookie": "CONSENT=YES+1; SOCS=CAI",
}
UNITS = {"s": 1, "m": 60, "h": 3600, "d": 86400, "w": 604800, "mo": 2592000, "y": 31536000}


def walk(o, key):
    if isinstance(o, dict):
        if key in o:
            yield o[key]
        for v in o.values():
            yield from walk(v, key)
    elif isinstance(o, list):
        for v in o:
            yield from walk(v, key)


def clean(title):
    """'🔴 Lunch Hour Service With Apostle X @cdmi church kololo' -> ('Lunch Hour Service', 'Apostle X')"""
    t = re.sub(r"\s+[@#|].*$", "", title)
    t = re.sub(r"^[^\w]+", "", t)
    t = re.sub(r"\s+:", ":", t).strip()
    if t.isupper():
        t = t.title()
    m = re.match(r"(.+?)\s+with\s+(.+)$", t, re.I)
    return (m.group(1).strip(), m.group(2).strip()) if m else (t, "")


def ago(text):
    """'Streamed 1d ago' / 'Streamed 5 hours ago' -> ISO time, roughly."""
    m = re.search(r"(\d+)\s*(mo|[smhdwy])", text or "")
    secs = int(m.group(1)) * UNITS[m.group(2)] if m else 0
    return (datetime.now(timezone.utc) - timedelta(seconds=secs)).strftime("%Y-%m-%dT%H:%M:%SZ")


def streams():
    req = urllib.request.Request(URL, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as r:
        page = r.read().decode("utf-8", "replace")
    m = re.search(r"ytInitialData\s*=\s*", page)
    data, _ = json.JSONDecoder().raw_decode(page, m.end())
    for lv in walk(data, "lockupViewModel"):
        if lv.get("contentType") != "LOCKUP_CONTENT_TYPE_VIDEO":
            continue
        md = lv["metadata"]["lockupMetadataViewModel"]
        badges = list(walk(lv.get("contentImage", {}), "thumbnailBadgeViewModel"))
        parts = [p["text"]["content"] for row in walk(md, "metadataParts") for p in row if "text" in p]
        yield {
            "id": lv["contentId"],
            "title": md["title"]["content"],
            "live": any(b.get("badgeStyle") == "THUMBNAIL_OVERLAY_BADGE_STYLE_LIVE" for b in badges),
            "length": next((b["text"] for b in badges if re.fullmatch(r"(\d+:)?\d+:\d\d", b.get("text", ""))), ""),
            "when": parts[-1] if parts else "",
        }


def thumb(vid, live):
    """Largest thumbnail YouTube has for this video."""
    s = "_live" if live else ""
    url = f"https://i.ytimg.com/vi/{vid}/maxresdefault{s}.jpg"
    try:
        with urllib.request.urlopen(urllib.request.Request(url, method="HEAD"), timeout=10) as r:
            if r.status == 200:
                return url
    except Exception:
        pass
    return f"https://i.ytimg.com/vi/{vid}/hqdefault{s}.jpg"


def item(v, live, prev):
    if prev and prev.get("id") == v["id"]:
        return prev
    title, by = clean(v["title"])
    out = {"id": v["id"], "title": title, "by": by,
           "thumb": thumb(v["id"], live)}
    if not live:
        out["date"] = ago(v["when"])
    return out


def main():
    try:
        with open(OUT) as f:
            old = json.load(f)
    except Exception:
        old = {}

    try:
        vids = list(streams())[:15]
        if not vids:
            raise ValueError("no videos found on the Live tab")
    except Exception as err:
        print(f"YouTube check failed, keeping {OUT} as it is: {err}", file=sys.stderr)
        return

    on = next((v for v in vids if v["live"]), None)
    # newest finished stream at least 3 minutes long (skips scheduled and live ones)
    done = next((v for v in vids if not v["live"] and v["length"].count(":") and
                 (v["length"].count(":") == 2 or int(v["length"].split(":")[0]) >= 3)), None)
    new = {
        "live": item(on, True, old.get("live")) if on else None,
        "latest": item(done, False, old.get("latest")) if done else old.get("latest"),
    }
    print("live:", on and on["title"], "| latest:", done and done["title"])
    if new != old:
        with open(OUT, "w") as f:
            json.dump(new, f, ensure_ascii=False, indent=2)
            f.write("\n")


if __name__ == "__main__":
    main()

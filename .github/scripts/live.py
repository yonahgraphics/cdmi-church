#!/usr/bin/env python3
"""Check the CDMI YouTube channel and write assets/live.json for the site.

live:   the stream that is on air now, or null.
latest: the newest finished video, shown as "Latest message".

If YouTube cannot be reached the file is left as it is, so a network
hiccup never takes the live player down."""
import json
import re
import sys
import urllib.request
from html import unescape

CHANNEL = "UCi8S2jBU5jWRxl4gEAa2TiA"  # youtube.com/@MichaelKimuli
OUT = "assets/live.json"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
    "Cookie": "CONSENT=YES+1; SOCS=CAI",
}


def get(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read().decode("utf-8", "replace")


def exists(url):
    try:
        req = urllib.request.Request(url, headers=HEADERS, method="HEAD")
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.status == 200
    except Exception:
        return False


def details(url):
    """videoDetails from a YouTube page, or None when the page has no video."""
    page = get(url)
    m = re.search(r"ytInitialPlayerResponse\s*=\s*", page)
    if not m:
        if "--debug" in sys.argv:
            t = re.search(r"<title>(.*?)</title>", page, re.S)
            c = re.search(r'rel="canonical" href="([^"]*)"', page)
            print("no player on", url, "| title:", t and t.group(1)[:80], "| canonical:", c and c.group(1), "| bytes:", len(page))
        return None
    data, _ = json.JSONDecoder().raw_decode(page, m.end())
    d = data.get("videoDetails") or {}
    if "--debug" in sys.argv:
        ps = data.get("playabilityStatus") or {}
        print(url, "->", d.get("videoId"), "isLive:", d.get("isLive"), "upcoming:", d.get("isUpcoming"), "status:", ps.get("status"), ps.get("reason"))
    return d if d.get("channelId") == CHANNEL else None


def clean(title):
    """'🔴 Lunch Hour Service With Apostle X @cdmi church kololo' -> ('Lunch Hour Service', 'Apostle X')"""
    t = re.sub(r"\s+[@#|].*$", "", title)
    t = re.sub(r"^[^\w]+", "", t)
    t = re.sub(r"\s+:", ":", t).strip()
    if t.isupper():
        t = t.title()
    m = re.match(r"(.+?)\s+with\s+(.+)$", t, re.I)
    return (m.group(1).strip(), m.group(2).strip()) if m else (t, "")


def thumb(vid, live=False):
    suffix = "_live" if live else ""
    url = f"https://i.ytimg.com/vi/{vid}/maxresdefault{suffix}.jpg"
    return url if exists(url) else f"https://i.ytimg.com/vi/{vid}/hqdefault{suffix}.jpg"


def item(vid, raw_title, live=False, date=""):
    title, by = clean(raw_title)
    out = {"id": vid, "title": title, "by": by, "thumb": thumb(vid, live)}
    if date:
        out["date"] = date
    return out


def main():
    try:
        with open(OUT) as f:
            old = json.load(f)
    except Exception:
        old = {"live": None, "latest": None}

    try:
        # Live now?
        d = details(f"https://www.youtube.com/channel/{CHANNEL}/live")
        live = None
        if d and d.get("isLive") and not d.get("isUpcoming"):
            prev = old.get("live") or {}
            live = prev if prev.get("id") == d["videoId"] else item(d["videoId"], d.get("title", ""), live=True)

        # Newest finished video from the channel feed
        feed = get(f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL}")
        prev = old.get("latest") or {}
        latest = prev or None
        for e in re.findall(r"<entry>(.*?)</entry>", feed, re.S)[:8]:
            vid = re.search(r"<yt:videoId>(.*?)</yt:videoId>", e).group(1)
            if live and vid == live["id"]:
                continue
            if vid == prev.get("id"):
                break  # nothing newer than what we already show
            v = details(f"https://www.youtube.com/watch?v={vid}")
            # skip streams that are on air or scheduled, and anything under 3 minutes
            if not v or v.get("isLive") or v.get("isUpcoming") or int(v.get("lengthSeconds") or 0) < 180:
                continue
            title = unescape(re.search(r"<title>(.*?)</title>", e).group(1))
            date = re.search(r"<published>(.*?)</published>", e).group(1)
            latest = item(vid, title, date=date)
            break
    except Exception as err:
        print(f"YouTube check failed, keeping {OUT} as it is: {err}", file=sys.stderr)
        return

    new = {"live": live, "latest": latest}
    if new != old:
        with open(OUT, "w") as f:
            json.dump(new, f, ensure_ascii=False, indent=2)
            f.write("\n")
        print("live:", live and live["title"], "| latest:", latest and latest["title"])


if __name__ == "__main__":
    main()

# CDMI Church Website

Website for Christian Discipleship Ministries International (CDMI). Live at https://cdmichurch.org (GitHub Pages).

A static site with no build step and no animation libraries. Motion is kept to short CSS fades, one muted video loop and a scroll-filling text effect, so it stays fast on phones.

## Pages
- `index.html`: home (video hero, vision, Prayer Conference, "New to CDMI?", CDMI Family rotator, latest message)
- `new.html`: I'm New (what to expect, gatherings)
- `about.html`: story, mission, Discipleship School, 20 years
- `ministries.html`: all ministries (detail drawer) and events
- `sermons.html`: recent messages
- `family.html`: CDMI Family (branches, care rings, youth camp, online). `locations.html` only redirects here.

## Editing
- **Header, menus and footer:** `assets/layout.js` (shared by every page).
- **Branches:** `CDMI_LOCATIONS` in `assets/data.js`. A new entry shows up in the menu, the home rotator, the footer and the CDMI Family page.
- **WhatsApp:** `CDMI_WHATSAPP` in `assets/data.js` (digits only, with country code). It drives the WhatsApp icon under Follow us and the "WhatsApp" link under Contact. Leave it empty to hide both.
- **Phone numbers:** `CDMI_PHONES` in `assets/data.js` (footer). They are also written out in `index.html` and `family.html`.
- **Ministries and events:** `assets/data.js`.
- **Conference dates:** `CDMI_EVENT` at the top of `assets/data.js`, in Uganda time. The countdown counts to `start`. After `end`, the site tidies itself up: the top banner, the menu and footer links, the home page section and anything else marked `data-event` disappear, and text marked `data-event-after` (for example "We celebrated..." on the About page) appears. For next year, change the dates there, plus the date text in `index.html` and `assets/layout.js`, and the flyer `assets/img/prayer-conf-2026.jpg`.
- **After editing CSS or JS:** bump the `?v=` number on `styles.css`, `main.js`, `assets/data.js` and `assets/layout.js` in every page, so browsers fetch the new files instead of an old cached copy.
- **Sermons:** the featured video in `index.html` and `sermons.html` updates itself. A GitHub Action (`.github/workflows/live.yml`) checks the YouTube channel every 2 minutes and writes `assets/live.json`. When a stream is on, the player and every "Watch live" button switch to "Live now". Otherwise the player shows the newest video. The video written in the HTML is only a fallback. The Action commits "Update live status" when something changes, so run `git pull` before editing.
- **Hero video:** `assets/video/hero-3.mp4` (desktop, 1280x720) and `hero-3-sm.mp4` (phones, 540x960). A 38-second loop of 19 scenes: Ap. Kimuli, Pr. Tamale and Pr. Solomon preaching, Prayer Conference choirs, youth camp moments and three photos. Film grain is a CSS overlay (`assets/img/grain.png`), not baked into the video. Keep each file under about 4 MB, and give a replacement a new file name so browsers do not show the cached one.
- **Dark mode:** colours are CSS variables at the top of `styles.css`, with a dark set under `[data-theme="dark"]`. The theme button is added by `assets/layout.js`.

## Preview locally
```
python3 -m http.server 8000
```

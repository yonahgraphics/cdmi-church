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
- **Phone numbers:** `CDMI_PHONES` in `assets/data.js` (footer). They are also written out in `index.html` and `family.html`.
- **Ministries and events:** `assets/data.js`.
- **Conference dates:** `CONFERENCE` and `CONFERENCE_END` near the top of `main.js`, plus the date text in `index.html` and `assets/layout.js`. The flyer is `assets/img/prayer-conf-2026.jpg`.
- **After editing CSS or JS:** bump the `?v=` number on `styles.css`, `main.js`, `assets/data.js` and `assets/layout.js` in every page, so browsers fetch the new files instead of an old cached copy.
- **Sermons:** the featured video in `index.html` and `sermons.html`.
- **Hero video:** `assets/video/hero.mp4` (desktop, 1280x720) and `hero-sm.mp4` (phones, portrait crop), cut from CDMI's own YouTube services. Keep each under about 2 MB.

## Preview locally
```
python3 -m http.server 8000
```

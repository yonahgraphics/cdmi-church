/* CDMI Church: shared behaviour for every page. No animation libraries.
   Edit the conference dates here, in index.html and in assets/layout.js. */
(() => {
  "use strict";

  // Prayer Conference 2026: Mon 7 Dec 08:00 EAT (05:00 UTC) to the end of Fri 11 Dec
  const CONFERENCE = Date.UTC(2026, 11, 7, 5, 0, 0);
  const CONFERENCE_END = Date.UTC(2026, 11, 11, 21, 0, 0);

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DEPTS = window.CDMI_DEPARTMENTS || [];
  const EVENTS = window.CDMI_EVENTS || [];
  const LOCS = window.CDMI_LOCATIONS || [];
  const PHONES = window.CDMI_PHONES || [];

  /* ---------- One shared, frame-throttled scroll handler ---------- */
  const onScroll = [];
  let ticking = false;
  const runScroll = () => { ticking = false; onScroll.forEach((f) => f()); };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(runScroll); } }, { passive: true });
  addEventListener("resize", () => requestAnimationFrame(runScroll), { passive: true });

  /* ---------- Header: transparent over the hero, solid after ---------- */
  const header = $("#header");
  const hero = $(".hero");
  const cover = hero && hero.nextElementSibling;   // the section that slides over the pinned hero
  if (hero) header.classList.add("header--overlay");
  onScroll.push(() => {
    if (cover) header.classList.toggle("is-solid", cover.getBoundingClientRect().top <= header.offsetHeight + 1);
    else header.classList.toggle("is-scrolled", scrollY > 4);
  });

  /* ---------- Dropdown menus ---------- */
  const dds = $$(".dd");
  const closeDds = (except) => dds.forEach((d) => { if (d !== except) { d.classList.remove("is-open"); $(".dd__btn", d).setAttribute("aria-expanded", "false"); } });
  dds.forEach((dd) => {
    const btn = $(".dd__btn", dd);
    btn.addEventListener("click", () => {
      const open = !dd.classList.contains("is-open");
      closeDds(dd);
      dd.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
    if (matchMedia("(hover: hover)").matches) {
      dd.addEventListener("mouseenter", () => { closeDds(dd); dd.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); });
      dd.addEventListener("mouseleave", () => closeDds());
    }
    dd.addEventListener("focusout", (e) => { if (!dd.contains(e.relatedTarget)) closeDds(); });
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".dd")) closeDds(); });

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger"), mmenu = $("#mmenu");
  const setMenu = (open) => {
    if (open) mmenu.style.top = `${Math.max(0, header.getBoundingClientRect().bottom)}px`;
    mmenu.hidden = !open;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    header.classList.toggle("is-menu", open);
    document.body.classList.toggle("is-locked", open);
  };
  burger.addEventListener("click", () => setMenu(mmenu.hidden));
  mmenu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  matchMedia("(min-width: 1025px)").addEventListener("change", (e) => e.matches && setMenu(false));

  /* ---------- Countdown ---------- */
  const cd = $("[data-countdown]");
  const days = $("[data-days]");
  function tick() {
    const now = Date.now(), diff = CONFERENCE - now;
    if (diff <= 0) {
      const live = now < CONFERENCE_END;
      if (cd) { cd.classList.add("is-done"); cd.dataset.state = live ? "live" : "over"; }
      if (days) days.textContent = live ? "· Happening now" : "";
      return live;
    }
    const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
    if (cd) {
      $('[data-u="d"]', cd).textContent = pad(d);
      $('[data-u="h"]', cd).textContent = pad(h);
      $('[data-u="m"]', cd).textContent = pad(m);
      $('[data-u="s"]', cd).textContent = pad(s);
    }
    if (days) {
      // Count calendar days in Kampala, so the evening before reads "Tomorrow", not "Today"
      const ymd = (t) => Date.parse(new Date(t).toLocaleDateString("en-CA", { timeZone: "Africa/Kampala" }));
      const n = Math.round((ymd(CONFERENCE) - ymd(now)) / 864e5);
      days.textContent = n > 1 ? `· ${n} days to go` : n === 1 ? "· Tomorrow" : "· Today";
    }
    return true;
  }
  if (tick()) {
    const timer = setInterval(() => { if (!document.hidden && !tick()) clearInterval(timer); }, 1000);
  }

  /* ---------- Hero video: pause when off screen, skip when motion is reduced ---------- */
  // The hero stays pinned behind the page, so stop the video (and hide the hero)
  // once the next section has fully covered it.
  const video = $(".hero__video");
  if (video) {
    if (REDUCED) { video.removeAttribute("autoplay"); video.pause(); }
    let covered = false;
    onScroll.push(() => {
      const now = !!cover && cover.getBoundingClientRect().top <= 0;
      if (now === covered) return;
      covered = now;
      hero.style.visibility = now ? "hidden" : "";
      if (REDUCED) return;
      now ? video.pause() : video.play().catch(() => {});
    });
  }

  /* ---------- Scroll text: words go from grey to black as you scroll ---------- */
  $$("[data-scrolltext]").forEach((section) => {
    const el = $("[data-words]", section);
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = words.map((w) => `<span aria-hidden="true">${esc(w)} </span>`).join("");
    const spans = $$("span", el);
    if (REDUCED) { spans.forEach((s) => s.classList.add("on")); return; }
    let lit = -1;
    onScroll.push(() => {
      const r = el.getBoundingClientRect(), vh = innerHeight;
      // 0 when the text's top reaches 85% of the screen, 1 when its bottom reaches 45%
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.4)));
      const n = Math.round(p * spans.length);
      if (n === lit) return;
      spans.forEach((s, i) => s.classList.toggle("on", i < n));
      lit = n;
    });
  });

  /* ---------- CDMI Family carousel (home): auto-scrolls left to right with a 3D curve ---------- */
  const cfEl = $("[data-coverflow]");
  if (cfEl && LOCS.length) {
    const items = [
      ...LOCS.map((l) => ({ name: l.name, sub: l.link ? "Watch live" : `Branch · ${l.area}`, img: l.img, href: `family.html#${l.id}` })),
      { name: "Care Rings", sub: "In every branch", img: "assets/img/carering-kololo.jpg", href: "family.html#care-rings" },
      { name: "Youth Camp", sub: "Every January", img: "assets/img/camp-worship.jpg", href: "family.html#youth-camp" }
    ];
    const track = $(".coverflow__track", cfEl);
    const set = items.map((it) => `<a class="cf" href="${esc(it.href)}" draggable="false"><img src="${esc(it.img)}" alt="" loading="lazy" /><span class="cf__text"><b>${esc(it.name)}</b><span>${esc(it.sub)}</span></span></a>`).join("");
    track.innerHTML = set + set + set;          // three copies so the loop never shows a gap
    const cards = $$(".cf", track);
    let cardW = 0, step = 0, total = 0, vw = 0, offset = 0, last = 0, raf = 0, visible = false, paused = false, drag = null;
    const SPEED = 40;                            // pixels per second
    const measure = () => {
      cardW = cards[0].offsetWidth; step = cardW + Math.max(16, cardW * 0.08);
      total = step * cards.length; vw = cfEl.clientWidth;
      offset = offset || (vw / 2 - cardW / 2);  // start with a card in the centre
      layout();
    };
    const layout = () => {
      for (let i = 0; i < cards.length; i++) {
        const x = (((i * step + offset) % total) + total) % total - step;
        const d = Math.max(-1.6, Math.min(1.6, (x + cardW / 2 - vw / 2) / (vw / 2)));
        cards[i].style.transform = `translate3d(${x.toFixed(1)}px,0,${(-Math.abs(d) * 140).toFixed(1)}px) rotateY(${(-d * 22).toFixed(2)}deg)`;
      }
    };
    const frame = (t) => {
      raf = 0;
      if (!visible) return;
      const dt = last ? Math.min(64, t - last) : 0;
      last = t;
      if (!paused && !drag) offset += (SPEED * dt) / 1000;
      layout();
      raf = requestAnimationFrame(frame);
    };
    const run = () => { if (!raf && visible && !REDUCED) { last = 0; raf = requestAnimationFrame(frame); } };
    measure();
    addEventListener("resize", measure, { passive: true });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(cfEl);
    cfEl.addEventListener("mouseenter", () => { paused = true; });
    cfEl.addEventListener("mouseleave", () => { paused = false; });
    // Drag or swipe sideways to scrub through the family
    cfEl.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, start: offset, moved: false }; });
    addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 6) { drag.moved = true; cfEl.classList.add("is-dragging"); }
      offset = drag.start + dx;
      if (REDUCED || !raf) layout();
    }, { passive: true });
    addEventListener("pointerup", () => { if (drag) { cfEl.classList.remove("is-dragging"); setTimeout(() => { drag = null; }, 0); } });
    cfEl.addEventListener("click", (e) => { if (drag && drag.moved) e.preventDefault(); }, true);
  }

  /* ---------- Theme: Auto / Light / Dark ---------- */
  const themeBtn = $("#themeBtn"), themeMenu = $("#themeMenu");
  if (themeBtn) {
    const current = () => { try { return localStorage.getItem("theme") || "auto"; } catch (_) { return "auto"; } };
    const mark = () => $$("button", themeMenu).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.theme === current())));
    themeBtn.addEventListener("click", (e) => { e.stopPropagation(); themeMenu.hidden = !themeMenu.hidden; themeBtn.setAttribute("aria-expanded", String(!themeMenu.hidden)); mark(); });
    themeMenu.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-theme]");
      if (!b) return;
      const t = b.dataset.theme;
      try { t === "auto" ? localStorage.removeItem("theme") : localStorage.setItem("theme", t); } catch (_) {}
      t === "auto" ? document.documentElement.removeAttribute("data-theme") : document.documentElement.setAttribute("data-theme", t);
      mark(); themeMenu.hidden = true; themeBtn.setAttribute("aria-expanded", "false");
    });
    document.addEventListener("click", (e) => { if (!e.target.closest(".theme")) { themeMenu.hidden = true; themeBtn.setAttribute("aria-expanded", "false"); } });
  }

  /* ---------- Locations page ---------- */
  const locList = $("#locList");
  if (locList) {
    locList.innerHTML = LOCS.map((l) => `
      <article class="loc reveal" id="${esc(l.id)}">
        <div class="loc__media"><img src="${esc(l.img)}" alt="CDMI ${esc(l.name)}" loading="lazy" /></div>
        <div class="loc__body">
          <span class="pill">${esc(l.label)}</span>
          <h2 class="h1">${esc(l.name)}</h2>
          <p class="loc__addr">${esc(l.address)}</p>
          ${l.times && l.times.length
            ? `<dl class="loc__times">${l.times.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`
            : `<p class="muted">Service times coming soon. Call ${esc(PHONES[0] || "us")} for details.</p>`}
          ${l.phone ? `<p class="loc__phone">Branch phone <a href="tel:${esc(l.phone.replace(/\s/g, ""))}">${esc(l.phone)}</a></p>` : ""}
          <div class="btn-row">${l.link
            ? `<a class="btn btn--dark" href="${esc(l.link)}" target="_blank" rel="noopener">Watch live</a>`
            : `<a class="btn btn--dark" href="${esc(l.directions)}" target="_blank" rel="noopener">Get directions</a>`}</div>
        </div>
      </article>`).join("");
  }

  /* ---------- Ministries and events ---------- */
  const minGrid = $("#minGrid");
  if (minGrid) {
    minGrid.innerHTML = DEPTS.map((d) => `
      <button class="min reveal" data-dept="${esc(d.id)}">
        <span class="min__img"><img src="${esc(d.img)}" alt="" loading="lazy" /></span>
        <span class="min__body"><b>${esc(d.name)}</b><span>${esc(d.tagline)}</span></span>
      </button>`).join("");
  }
  const eventList = $("#eventList");
  if (eventList) {
    eventList.innerHTML = EVENTS.map((ev) => `
      <li class="reveal">
        <button class="event" data-dept="${esc(ev.dept)}">
          <img src="${esc(ev.img)}" alt="" loading="lazy" />
          <span class="event__name">${esc(ev.name)}</span>
          <span class="event__by">${esc(ev.by)}</span>
          <span class="event__go" aria-hidden="true">→</span>
        </button>
      </li>`).join("");
  }

  /* ---------- Ministry drawer ---------- */
  const drawer = $("#drawer");
  if (drawer) {
    let idx = -1, returnFocus = null;
    const fill = (i) => {
      const d = DEPTS[i];
      idx = i;
      $("#drawerImg").src = d.img;
      $("#drawerNum").textContent = `Ministry ${i + 1} of ${DEPTS.length}`;
      $("#drawerTitle").textContent = d.name;
      $("#drawerTag").textContent = d.tagline;
      $("#drawerText").innerHTML = d.text.map((t) => `<p>${esc(t)}</p>`).join("");
      $("#drawerProgs").innerHTML = d.programmes.length
        ? `<div class="progs"><h4>Programmes</h4>${d.programmes.map(([n, t]) => `<div class="prog"><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join("")}</div>`
        : "";
      $(".drawer__panel").scrollTop = 0;
    };
    const open = (id) => {
      const i = DEPTS.findIndex((d) => d.id === id);
      if (i < 0) return;
      returnFocus = document.activeElement;
      fill(i);
      drawer.hidden = false;
      document.body.classList.add("is-locked");
      requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.add("is-open")));
      $(".drawer__close").focus({ preventScroll: true });
    };
    const close = () => {
      if (drawer.hidden) return;
      drawer.classList.remove("is-open");
      document.body.classList.remove("is-locked");
      setTimeout(() => { drawer.hidden = true; }, 300);
      returnFocus && returnFocus.focus({ preventScroll: true });
    };
    const step = (dir) => fill((idx + dir + DEPTS.length) % DEPTS.length);
    document.addEventListener("click", (e) => {
      const opener = e.target.closest("[data-dept]");
      if (opener) return open(opener.dataset.dept);
      if (e.target.closest("[data-close]")) close();
    });
    $("#drawerPrev").addEventListener("click", () => step(-1));
    $("#drawerNext").addEventListener("click", () => step(1));
    document.addEventListener("keydown", (e) => {
      if (drawer.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "Tab") {
        const f = $$("button, a[href]", drawer);
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeDds();
    if (!mmenu.hidden) setMenu(false);
  });

  /* ---------- Featured sermon: load YouTube only on click ---------- */
  const featured = $("#featured");
  if (featured) {
    featured.addEventListener("click", () => {
      featured.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${featured.dataset.id}?autoplay=1&rel=0" title="Sermon video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    }, { once: true });
  }

  /* ---------- Live now and latest message ----------
     assets/live.json is rewritten every 2 minutes by .github/workflows/live.yml.
     When a stream is on, "Watch live" buttons turn into "Live now" and the
     featured player shows the stream. Otherwise it shows the newest video. */
  fetch(`assets/live.json?t=${Math.floor(Date.now() / 60000)}`, { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d) return;
      if (d.live) {
        $$("[data-watch]").forEach((a) => {
          a.href = `https://www.youtube.com/watch?v=${d.live.id}`;
          a.classList.add("is-live");
          a.innerHTML = '<span class="live-dot" aria-hidden="true"></span>Live now';
        });
      }
      const v = d.live || d.latest;
      if (!featured || !v || !featured.querySelector("img")) return;
      if (!d.live && v.id === featured.dataset.id) return;
      const info = featured.nextElementSibling;
      const when = d.live ? "On air now"
        : v.date ? new Date(v.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Kampala" }) : "";
      featured.dataset.id = v.id;
      featured.setAttribute("aria-label", `Play ${v.title}`);
      featured.querySelector("img").src = v.thumb;
      info.querySelector(".kicker").innerHTML = d.live ? '<span class="live-dot" aria-hidden="true"></span>Live now' : "Latest message";
      info.querySelector(".h1").textContent = v.title;
      info.querySelector(".muted").textContent = [v.by, when].filter(Boolean).join(" · ");
    })
    .catch(() => {});

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !REDUCED) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  runScroll();

  /* Jump to #hash after content rendered from data (locations, events) */
  if (location.hash) {
    const t = document.getElementById(location.hash.slice(1));
    if (t) requestAnimationFrame(() => t.scrollIntoView());
  }
})();

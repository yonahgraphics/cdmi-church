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
  if (hero) header.classList.add("header--overlay");
  onScroll.push(() => {
    if (hero) header.classList.toggle("is-solid", hero.getBoundingClientRect().bottom <= header.offsetHeight + 1);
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
    const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60;
    if (cd) {
      $('[data-u="d"]', cd).textContent = pad(d);
      $('[data-u="h"]', cd).textContent = pad(h);
      $('[data-u="m"]', cd).textContent = pad(m);
    }
    if (days) days.textContent = d > 0 ? `· ${d} day${d === 1 ? "" : "s"} to go` : "· Today";
    return true;
  }
  if (tick()) {
    const timer = setInterval(() => { if (!document.hidden && !tick()) clearInterval(timer); }, 15000);
  }

  /* ---------- Hero video: pause when off screen, skip when motion is reduced ---------- */
  const video = $(".hero__video");
  if (video) {
    if (REDUCED) { video.removeAttribute("autoplay"); video.pause(); }
    else {
      new IntersectionObserver(([e]) => { e.isIntersecting ? video.play().catch(() => {}) : video.pause(); }).observe(video);
    }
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

  /* ---------- Locations rotator (home) ---------- */
  const rot = $("[data-rotator]");
  if (rot && LOCS.length) {
    const names = $(".rotator__names", rot), media = $(".rotator__media", rot), dots = $(".rotator__dots", rot);
    const info = $("[data-rot-info]", rot), link = $("[data-rot-link]", rot);
    names.innerHTML = LOCS.map((l) => `<span>${esc(l.name)}</span>`).join("");
    media.innerHTML = LOCS.map((l) => `<img src="${esc(l.img)}" alt="" loading="lazy" />`).join("");
    dots.innerHTML = LOCS.map((l, i) => `<button role="tab" aria-selected="false" data-i="${i}">${esc(l.name)}</button>`).join("");
    let i = -1, timer = null;
    const show = (n) => {
      i = (n + LOCS.length) % LOCS.length;
      const l = LOCS[i];
      $$("span", names).forEach((s, k) => s.classList.toggle("is-on", k === i));
      $$("img", media).forEach((m, k) => m.classList.toggle("is-on", k === i));
      $$("button", dots).forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
      const t = (l.times || []).map(([a, b]) => `${a}: ${b}`).join(" · ");
      info.textContent = l.id === "online" ? l.address : `${l.address}${t ? ". " + t : ""}`;
      link.href = l.link || `family.html#${l.id}`;
      if (l.link) { link.target = "_blank"; link.rel = "noopener"; link.textContent = "Watch live"; }
      else { link.removeAttribute("target"); link.textContent = `Visit ${l.name}`; }
    };
    const start = () => { if (!REDUCED && !timer) timer = setInterval(() => show(i + 1), 3200); };
    const stop = () => { clearInterval(timer); timer = null; };
    dots.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { stop(); show(+b.dataset.i); } });
    rot.addEventListener("mouseenter", stop);
    rot.addEventListener("mouseleave", start);
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(rot);
    show(0);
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

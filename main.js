/* CDMI Church: small vanilla script. No animation libraries.
   Edit the conference date here and in index.html. */
(() => {
  "use strict";

  // Annual Prayer Conference: Sunday 20 Dec 2026, 09:00 EAT (06:00 UTC)
  const CONFERENCE = Date.UTC(2026, 11, 20, 6, 0, 0);

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");

  document.documentElement.classList.add("js");
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Header border once the page scrolls (no scroll listener) ---------- */
  const header = $("#header");
  const sentinel = document.createElement("div");
  sentinel.style.cssText = "position:absolute;top:0;height:1px;width:1px";
  document.body.prepend(sentinel);
  new IntersectionObserver(([e]) => header.classList.toggle("is-scrolled", !e.isIntersecting)).observe(sentinel);

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger"), menu = $("#menu");
  const setMenu = (open) => {
    menu.hidden = !open;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("is-locked", open);
  };
  burger.addEventListener("click", () => setMenu(menu.hidden));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  matchMedia("(min-width: 961px)").addEventListener("change", (e) => e.matches && setMenu(false));

  /* ---------- Countdown (updates once a second, only while visible) ---------- */
  const cd = $("[data-countdown]");
  const days = $("[data-days]");
  function tick() {
    const diff = CONFERENCE - Date.now();
    if (diff <= 0) {
      cd.classList.add("is-done");
      days.textContent = "";
      return false;
    }
    const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60;
    $('[data-u="d"]', cd).textContent = pad(d);
    $('[data-u="h"]', cd).textContent = pad(h);
    $('[data-u="m"]', cd).textContent = pad(m);
    days.textContent = d > 0 ? `· ${d} day${d === 1 ? "" : "s"} to go` : "· Today";
    return true;
  }
  if (tick()) {
    const timer = setInterval(() => { if (!document.hidden && !tick()) clearInterval(timer); }, 15000);
  }

  /* ---------- Ministries and events from assets/data.js ---------- */
  const DEPTS = window.CDMI_DEPARTMENTS || [];
  const EVENTS = window.CDMI_EVENTS || [];

  $("#minGrid").innerHTML = DEPTS.map((d) => `
    <button class="min reveal" data-dept="${esc(d.id)}">
      <span class="min__img"><img src="${esc(d.img)}" alt="" loading="lazy" /></span>
      <span class="min__body"><b>${esc(d.name)}</b><span>${esc(d.tagline)}</span></span>
    </button>`).join("");

  $("#eventList").innerHTML = EVENTS.map((ev) => `
    <li class="reveal">
      <button class="event" data-dept="${esc(ev.dept)}">
        <img src="${esc(ev.img)}" alt="" loading="lazy" />
        <span class="event__name">${esc(ev.name)}</span>
        <span class="event__by">${esc(ev.by)}</span>
        <span class="event__go" aria-hidden="true">→</span>
      </button>
    </li>`).join("");

  /* ---------- Ministry drawer ---------- */
  const drawer = $("#drawer");
  let idx = -1, returnFocus = null;

  function fill(i) {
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
  }
  function openDrawer(id) {
    const i = DEPTS.findIndex((d) => d.id === id);
    if (i < 0) return;
    returnFocus = document.activeElement;
    fill(i);
    drawer.hidden = false;
    document.body.classList.add("is-locked");
    requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.add("is-open")));
    $(".drawer__close").focus({ preventScroll: true });
  }
  function closeDrawer() {
    if (drawer.hidden) return;
    drawer.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    setTimeout(() => { drawer.hidden = true; }, 300);
    returnFocus && returnFocus.focus({ preventScroll: true });
  }
  const step = (dir) => fill((idx + dir + DEPTS.length) % DEPTS.length);

  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-dept]");
    if (opener) return openDrawer(opener.dataset.dept);
    if (e.target.closest("[data-close]")) closeDrawer();
  });
  $("#drawerPrev").addEventListener("click", () => step(-1));
  $("#drawerNext").addEventListener("click", () => step(1));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeDrawer(); if (!menu.hidden) setMenu(false); }
    if (drawer.hidden) return;
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "Tab") { // keep focus inside the drawer
      const f = $$("button, a[href]", drawer);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Featured sermon: load YouTube only on click ---------- */
  const featured = $("#featured");
  featured.addEventListener("click", () => {
    featured.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${featured.dataset.id}?autoplay=1&rel=0" title="Remember the Lord" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  }, { once: true });

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }
})();

/* Shared header, menus and footer for every page.
   Each page includes:
     <script src="assets/layout.js" data-part="header"></script>   (top of <body>)
     <script src="assets/layout.js" data-part="footer"></script>   (end of <body>)
   The markup is written in place, so there is no flash of a missing header. */
(() => {
  const part = document.currentScript.dataset.part;
  const LOC = window.CDMI_LOCATIONS || [];
  const BRANCHES = LOC.filter((l) => !l.link);
  const PHONES = window.CDMI_PHONES || [];
  const EMAIL = window.CDMI_EMAIL || "";
  const WA = window.CDMI_WHATSAPP || "";
  const WA_LINK = WA ? `https://wa.me/${WA}?text=${encodeURIComponent("Hello CDMI, ")}` : "";
  const tel = (p) => `tel:${p.replace(/\s/g, "")}`;
  const YT = "https://www.youtube.com/@MichaelKimuli";
  const LIVE = `${YT}/streams`;
  const IG = "https://www.instagram.com/cdmi_church/";
  const FB = "https://www.facebook.com/search/top?q=CDMI%20Church%20Uganda";
  const OVER = document.documentElement.classList.contains("event-over");
  const page = (location.pathname.split("/").pop() || "index.html").replace(".html", "") || "index";

  const MENU = [
    { label: "I'm New", href: "new.html", id: "new" },
    { label: "About", id: "about", items: [
      ["Our Story", "about.html#story", "Who we are and how we started"],
      ["What We Believe", "about.html#beliefs", "Our vision, mission and motto"],
      ["Discipleship School", "about.html#discipleship", "Four classes to grow deeper"],
      ["20 Years", "about.html#anniversary", "Celebrating 2006 to 2026"]
    ]},
    { label: "Ministries", id: "ministries", items: [
      ["All Ministries", "ministries.html", "Twelve teams to belong to"],
      ["Events", "ministries.html#events", "Conferences, camps and nights of worship"],
      ["Gatherings", "new.html#gatherings", "Sunday service, prayer and fellowship"],
      ...(OVER ? [] : [["Prayer Conference", "index.html#conference", "7 to 11 December 2026"]])
    ]},
    { label: "CDMI Family", id: "family", items: [
      ...BRANCHES.map((l) => [l.name, `family.html#${l.id}`, `${l.label} · ${l.area}`]),
      ["Care Rings", "family.html#care-rings", "Small groups in every branch"],
      ["Youth Camp", "family.html#youth-camp", "Five days every January"],
      ["Online", "family.html#online", "Watch live on YouTube"]
    ]},
    { label: "Sermons", href: "sermons.html", id: "sermons" }
  ];

  const icon = {
    yt: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-4.8.5-4.8s0-3.2-.5-4.8zM9.7 15V9l5.8 3-5.8 3z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 4.8a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zm5.2-9.6a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/></svg>',
    fb: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9a11.82 11.82 0 0 0-3.48-8.41z"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function header() {
    const nav = MENU.map((m) => {
      const cur = m.id === page ? ' aria-current="page"' : "";
      if (!m.items) return `<li><a class="nav__link" href="${m.href}"${cur}>${m.label}</a></li>`;
      return `<li class="dd">
        <button class="nav__link dd__btn" aria-expanded="false"${m.id === page ? ' data-current' : ""}>${m.label} ${icon.chev}</button>
        <div class="dd__panel"><ul>${m.items.map(([t, h, d]) => `<li><a href="${h}"><b>${t}</b><span>${d}</span></a></li>`).join("")}</ul></div>
      </li>`;
    }).join("");

    const mobile = MENU.map((m) => m.items
      ? `<div class="mmenu__group"><p>${m.label}</p>${m.items.map(([t, h]) => `<a href="${h}">${t}</a>`).join("")}</div>`
      : `<a class="mmenu__top" href="${m.href}">${m.label}</a>`).join("");

    return `
<a class="skip" href="#main">Skip to content</a>
${OVER ? "" : `<div class="topbar">
  <a href="index.html#conference" class="topbar__link">
    <span class="topbar__dot" aria-hidden="true"></span>
    <b>Prayer Conference 2026</b>
    <span class="topbar__meta">7 to 11 December · Free entry <span data-days></span></span>
    <span aria-hidden="true">→</span>
  </a>
</div>`}
<header class="header" id="header">
  <div class="header__inner">
    <a href="index.html" class="brand" aria-label="CDMI Church home">
      <img src="assets/img/seal.webp" alt="" width="40" height="40" />
      <span>CDMI</span>
    </a>
    <nav aria-label="Main"><ul class="nav">${nav}</ul></nav>
    <div class="header__actions">
      <a href="${LIVE}" target="_blank" rel="noopener" class="btn btn--ghost btn--sm header__live" data-watch>Watch live</a>
      <a href="family.html" class="btn btn--dark btn--sm header__visit">Plan a visit</a>
      <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="mmenu"><i></i><i></i></button>
    </div>
  </div>
</header>
<div class="mmenu" id="mmenu" hidden>
  <nav aria-label="Mobile">${mobile}</nav>
  <div class="btn-row">
    <a href="family.html" class="btn btn--dark">Plan a visit</a>
    <a href="${LIVE}" target="_blank" rel="noopener" class="btn btn--ghost" data-watch>Watch live</a>
  </div>
</div>`;
  }

  function footer() {
    const names = BRANCHES.map((l) => l.name);
    const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names.join("");
    return `
<footer class="footer">
  <img class="footer__bg" src="assets/img/worship.jpg" alt="" loading="lazy" />
  <div class="footer__shade"></div>
  <div class="wrap footer__inner">
    <div class="footer__about">
      <img class="footer__logo" src="assets/img/seal.webp" alt="" width="72" height="72" loading="lazy" />
      <h2>About</h2>
      <p>CDMI is one church family in ${list}, and online. We pray, study the Word and make disciples.</p>
      <h3>Follow us</h3>
      <div class="footer__social">
        <a class="s-fb" href="${FB}" target="_blank" rel="noopener" aria-label="Facebook">${icon.fb}</a>
        <a class="s-ig" href="${IG}" target="_blank" rel="noopener" aria-label="Instagram">${icon.ig}</a>
        <a class="s-yt" href="${YT}" target="_blank" rel="noopener" aria-label="YouTube">${icon.yt}</a>
        ${WA_LINK ? `<a class="s-wa" href="${WA_LINK}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon.wa}</a>` : ""}
      </div>
    </div>
    <div class="footer__cols">
      <div>
        <h4>CDMI Family</h4>
        ${BRANCHES.map((l) => `<a href="family.html#${l.id}">${l.name}</a>`).join("")}
        <a href="family.html#care-rings">Care Rings</a>
        <a href="family.html#online">Watch online</a>
      </div>
      <div>
        <h4>Quick links</h4>
        <a href="new.html">I'm New</a>
        <a href="sermons.html">Sermons</a>
        ${OVER ? "" : '<a href="index.html#conference">Prayer Conference</a>'}
        <a href="about.html">Our Story</a>
      </div>
      <div>
        <h4>Get involved</h4>
        <a href="ministries.html">Ministries</a>
        <a href="ministries.html#events">Events</a>
        <a href="about.html#discipleship">Discipleship School</a>
        <a href="family.html#youth-camp">Youth Camp</a>
      </div>
      <div>
        <h4>Contact</h4>
        ${EMAIL ? `<a href="mailto:${EMAIL}">${EMAIL}</a>` : ""}
        ${PHONES.map((p) => `<a href="${tel(p)}">${p}</a>`).join("")}
        ${WA_LINK ? `<a class="footer__wa" href="${WA_LINK}" target="_blank" rel="noopener">${icon.wa}WhatsApp</a>` : ""}
      </div>
    </div>
    <div class="footer__bottom">
      <span>© ${new Date().getFullYear()} Christian Discipleship Ministries International</span>
      <span>“Go into all the world.” Matthew 28:18–20</span>
    </div>
  </div>
</footer>
<div class="theme">
  <div class="theme__menu" id="themeMenu" role="menu" hidden>
    <button role="menuitemradio" data-theme="auto">Auto</button>
    <button role="menuitemradio" data-theme="light">Light</button>
    <button role="menuitemradio" data-theme="dark">Dark</button>
  </div>
  <button class="theme__btn" id="themeBtn" aria-label="Colour theme" aria-haspopup="true" aria-expanded="false" aria-controls="themeMenu">${icon.sun}</button>
</div>`;
  }

  document.currentScript.insertAdjacentHTML("beforebegin", part === "footer" ? footer() : header());
})();

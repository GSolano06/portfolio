/* ==========================================================================
   Renders the home page and project pages from data.js.
   Routes (hash based, so it works on any static host and from a local file):
     #/                  home
     #/projects #/about #/contact   home, scrolled to that section
     #/p/<slug>          a project page
   `h` (DOM helper) and DEMOS come from demos.js.
   ========================================================================== */

const app = document.getElementById("app");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- small helpers ---------- */
const linkList = () => {
  const L = SITE.links, out = [];
  if (L.email) out.push({ label: "Email", href: "mailto:" + L.email, text: L.email });
  if (L.github) out.push({ label: "GitHub", href: L.github, text: L.github.replace(/^https?:\/\//, "") });
  if (L.linkedin) out.push({ label: "LinkedIn", href: L.linkedin, text: L.linkedin.replace(/^https?:\/\/(www\.)?/, "") });
  if (L.resume) out.push({ label: "Resume", href: L.resume, text: "Download PDF" });
  return out;
};

const projectHref = (p) => "#/p/" + p.slug;

function validateProjects() {
  const seen = new Set();
  PROJECTS.forEach((p) => {
    if (!/^[a-z0-9-]+$/.test(p.slug)) console.error("Bad slug (use lowercase letters, numbers, hyphens):", p.slug);
    if (seen.has(p.slug)) console.error("Duplicate slug:", p.slug);
    seen.add(p.slug);
    (p.body || []).forEach((b) => {
      if (b.type === "demo" && !DEMOS[b.id]) console.error("Unknown demo id:", b.id, "in", p.slug);
    });
  });
}

/* ---------- block renderers for project pages ---------- */
function img(src, alt) {
  return h("img", { src, alt: alt || "", loading: "lazy", decoding: "async" });
}

function figure(b) {
  return h("figure", { class: "fig fig-" + (b.size || "default") },
    h("a", { href: b.src, target: "_blank", rel: "noopener", "aria-label": "Open full size image: " + (b.caption || b.alt || "") }, img(b.src, b.alt)),
    b.caption ? h("figcaption", null, b.caption) : null);
}

const BLOCKS = {
  heading: (b) => h("h2", null, b.text),
  text: (b) => [].concat(b.text).map((t) => h("p", { class: "prose" }, t)),
  figure,
  figures: (b) => h("div", { class: "fig-row" }, b.items.map((it) => figure(it))),
  equations: (b) => h("dl", { class: "eqs" }, b.items.map((it) =>
    h("div", null, h("dt", null, it.label), h("dd", null, it.expr)))),
  table: (b) => h("div", { class: "table-wrap" },
    h("table", null,
      b.caption ? h("caption", null, b.caption) : null,
      h("thead", null, h("tr", null, b.head.map((c) => h("th", { scope: "col" }, c)))),
      h("tbody", null, b.rows.map((r) => h("tr", null, r.map((c) => h("td", null, c))))))),
  demo: (b) => {
    const holder = h("div", { class: "demo" });
    DEMOS[b.id](holder);
    return holder;
  }
};

function renderBlocks(blocks) {
  const frag = document.createDocumentFragment();
  blocks.forEach((b) => {
    const make = BLOCKS[b.type];
    if (!make) { console.error("Unknown block type:", b.type); return; }
    frag.append(...[].concat(make(b)));
  });
  return frag;
}

/* ---------- pages ---------- */
function projectRow(p) {
  return h("article", { class: "row" },
    h("a", { class: "row-img", href: projectHref(p), tabindex: "-1", "aria-hidden": "true" },
      h("img", { src: p.image.src, alt: "", loading: "lazy", style: "object-position:" + (p.image.position || "50% 50%") })),
    h("div", { class: "row-text" },
      h("p", { class: "meta" }, p.meta),
      h("h3", null, h("a", { href: projectHref(p) }, p.title)),
      h("p", null, p.summary),
      h("p", { class: "tags" }, p.tags.join(", "))));
}

function renderHome() {
  const links = linkList();
  const hero = h("section", { class: "hero" },
    h("div", { class: "hero-text" },
      h("h1", null, SITE.name),
      h("p", { class: "lede" }, SITE.tagline),
      h("p", { class: "hero-links" },
        h("a", { class: "button", href: "#/projects" }, "See the projects"),
        links.map((l) => h("a", { href: l.href, ...(l.label === "Resume" ? { target: "_blank", rel: "noopener" } : {}) }, l.label)))),
    h("div", { class: "hero-demo" }, (() => { const d = h("div"); DEMOS.multiplier(d); return d; })()));

  const projects = h("section", { class: "section", id: "projects", "aria-labelledby": "projects-h" },
    h("h2", { id: "projects-h" }, "Projects"),
    PROJECTS.length
      ? h("div", { class: "rows" }, PROJECTS.map(projectRow))
      : h("p", null, "Projects will appear here. Add one in js/data.js."));

  const about = h("section", { class: "section", id: "about", "aria-labelledby": "about-h" },
    h("h2", { id: "about-h" }, "About"),
    h("div", { class: "about" }, SITE.about.map((t) => h("p", { class: "prose" }, t))));

  const contact = links.length
    ? h("section", { class: "section", id: "contact", "aria-labelledby": "contact-h" },
        h("h2", { id: "contact-h" }, "Contact"),
        h("ul", { class: "contact" }, links.map((l) =>
          h("li", null, h("span", null, l.label), h("a", { href: l.href, ...(l.label === "Resume" ? { target: "_blank", rel: "noopener" } : {}) }, l.text)))))
    : null;

  app.replaceChildren(hero, projects, about, contact);
  document.title = SITE.name + ", electrical engineering portfolio";
}

function renderProject(p, index) {
  const prev = PROJECTS[index + 1], next = PROJECTS[index - 1];   // list is newest first
  const page = h("article", { class: "project" },
    h("header", { class: "project-head" },
      h("a", { class: "back", href: "#/projects" }, "All projects"),
      h("p", { class: "meta" }, p.meta),
      h("h1", { tabindex: "-1", id: "page-title" }, p.title),
      h("p", { class: "lede" }, p.summary),
      p.facts && p.facts.length
        ? h("dl", { class: "facts" }, p.facts.map((f) => h("div", null, h("dt", null, f.label), h("dd", null, f.value))))
        : null),
    h("div", { class: "project-body" }, renderBlocks(p.body || [])),
    h("nav", { class: "pager", "aria-label": "More projects" },
      next ? h("a", { href: projectHref(next), rel: "prev" }, h("span", null, "Newer"), next.title) : h("span"),
      prev ? h("a", { href: projectHref(prev), rel: "next" }, h("span", null, "Older"), prev.title) : h("span")));
  app.replaceChildren(page);
  document.title = p.title + ", " + SITE.name;
}

function renderNotFound() {
  app.replaceChildren(h("section", { class: "section" },
    h("h1", { tabindex: "-1", id: "page-title" }, "Page not found"),
    h("p", { class: "prose" }, "That project does not exist. ", h("a", { href: "#/projects" }, "Go to the project list"), ".")));
  document.title = "Not found, " + SITE.name;
}

/* ---------- router ---------- */
let currentView = null;

function route() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/p\/([a-z0-9-]+)\/?$/);
  if (m) {
    const i = PROJECTS.findIndex((p) => p.slug === m[1]);
    if (i < 0) { renderNotFound(); currentView = "404"; }
    else { renderProject(PROJECTS[i], i); currentView = "project"; }
    window.scrollTo(0, 0);
    const title = document.getElementById("page-title");
    if (title) title.focus({ preventScroll: true });
    return;
  }

  const section = (hash.match(/^#\/(projects|about|contact)$/) || [])[1];
  if (currentView !== "home") { renderHome(); currentView = "home"; }
  if (section && document.getElementById(section)) {
    const target = document.getElementById(section);
    target.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
  } else {
    window.scrollTo(0, 0);
  }
}

function init() {
  validateProjects();
  document.getElementById("footer-text").textContent = SITE.footer || "";
  if (!linkList().length) {
    const c = document.querySelector('nav a[href="#/contact"]');
    if (c) c.remove();
  }
  window.addEventListener("hashchange", route);
  route();
}

init();

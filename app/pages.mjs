// SEO pages: one real, crawlable HTML page per question (chapter), one per topic, and an index of all questions.
//   /q/                          all questions
//   /q/<topic>/                  one topic (deck) and its questions
//   /q/<topic>/<question>/       the full answer: every card of that chapter, rendered at build time
// The app reads the same slugs from data.json, so its own URLs match: /q/<topic>/ is the topic screen and
// /q/<topic>/<question>/?card=2 opens the card reader. These pages reuse the app's shell (index.html) and run
// app.js in "page mode" (body[data-page]): code highlighting, copy buttons, diagrams, theme and offline still work.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import { Marked } from "./vendor/marked.esm.js"; // marked 12.0.2, the same version the app loads from the CDN

const BRAND = "Interview Prep 2026";
const AUTHOR = { "@type": "Person", "@id": "https://ankitbansal.dev/#person", name: "Ankit Bansal", url: "https://ankitbansal.dev/" };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const slugify = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
// Search snippets are about 155 characters: cut at a word, never mid-word.
function clip(text, max = 155) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), 60)).replace(/[\s,;:.–-]+$/, "") + "…";
}
const ldScript = (graph) => `<script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 1).replace(/</g, "\\u003c")}\n  </script>`;

// First and last commit date per source file: Map(file -> [published, modified]).
// Docker and shallow CI clones have no full git history, so a build on a developer's machine saves the dates
// in app/dates.json (commit it) and those builds read it. A file with changes not committed yet gets today's date.
const DATES = path.join(path.dirname(fileURLToPath(import.meta.url)), "dates.json");
function gitDates(root) {
  const saved = () => { try { return new Map(Object.entries(JSON.parse(fs.readFileSync(DATES, "utf8")))); } catch { return new Map(); } };
  const git = (args) => execSync(`git ${args}`, { cwd: root, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 << 20 }).toString();
  try {
    if (git("rev-parse --is-shallow-repository").trim() !== "false") return saved();
    const dates = new Map();
    let date = null;
    for (const line of git("log --format=%x00%cs --name-only -- README.md docs").split("\n")) { // newest commit first
      const f = line.trim();
      if (line.startsWith("\0")) date = line.slice(1).trim();
      else if (f && date) dates.set(f, [date, dates.has(f) ? dates.get(f)[1] : date]);
    }
    const today = new Date().toISOString().slice(0, 10);
    for (const line of git("status --porcelain -uall -- README.md docs").split("\n")) {
      const f = line.slice(3).trim();
      if (f) dates.set(f, [dates.has(f) ? dates.get(f)[0] : today, today]);
    }
    const out = [...dates].filter(([f]) => f.endsWith(".md") && fs.existsSync(path.join(root, f))).sort(([x], [y]) => (x < y ? -1 : 1));
    if (!out.length) return saved();
    const text = `{\n${out.map(([f, d]) => `  ${JSON.stringify(f)}: ${JSON.stringify(d)}`).join(",\n")}\n}\n`;
    if (!fs.existsSync(DATES) || fs.readFileSync(DATES, "utf8") !== text) fs.writeFileSync(DATES, text);
    return new Map(out);
  } catch { return saved(); }
}

// Old app links in card text (#/plan, #/revise/top …) -> the app's real paths.
export function appPath(hash) {
  const p = hash.replace(/^#\/?/, "").split("/");
  if (p[0] === "day" && p[2]) return `/plan/${p[1]}/${p[2]}/`;
  if (p[0] === "plan") return "/plan/";
  if (p[0] === "revise") return p[1] === "top" ? "/revise/top/" : "/revise/";
  if (p[0] === "bm") return "/bookmarks/";
  return "/";
}

// URL slugs: decks[i].slug and chapters[j].s. build.mjs calls this before writing data.json, so the app uses the same URLs.
export function addSlugs(decks) {
  for (const d of decks) {
    d.slug = slugify(d.title);
    const seen = new Set();
    d.chapters.forEach((ch, k) => {
      let s = slugify(ch.t) || `part-${k + 1}`, n = 2;
      while (seen.has(s)) s = `${slugify(ch.t) || `part-${k + 1}`}-${n++}`;
      seen.add(s);
      ch.s = s;
    });
  }
}

export function buildPages({ ROOT, DIST, SITE, html, decks, cards, allCards, cfg, plain }) {
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      // Same output as app.js, so the app's highlighter and diagram code work on these pages unchanged.
      code(code, lang) {
        if (code && typeof code === "object") { lang = code.lang; code = code.text; }
        lang = (lang || "").trim().split(/\s+/)[0];
        if (lang === "mermaid") return `<pre class="mermaid" data-src="${esc(code)}">${esc(code)}</pre>`;
        return `<pre><code class="${lang ? "language-" + esc(lang) : ""}">${esc(code)}</code></pre>`;
      },
    },
  });
  const dates = gitDates(ROOT);
  const relOf = new Map(allCards.map((c) => [c.id, c.rel]));

  // ---------- URLs ----------
  const deckSlug = new Map(decks.map((d) => [d.id, d.slug]));
  const pages = decks.flatMap((d) => d.chapters.map((ch) => ({ deck: d, ch, path: `q/${d.slug}/${ch.s}/` }))); // one per chapter
  const pageOfCard = new Map(); // card id -> { page, anchor }
  for (const p of pages) {
    const used = new Set();
    p.anchors = p.ch.ids.map((id, k) => {
      if (k === 0) return "";
      let a = slugify(cards[id].t) || `card-${k + 1}`, n = 2;
      while (used.has(a)) a = `${slugify(cards[id].t)}-${n++}`;
      used.add(a);
      return a;
    });
    p.ch.ids.forEach((id, k) => pageOfCard.set(id, { page: p, anchor: p.anchors[k] }));
  }
  const byDeck = new Map(decks.map((d) => [d.id, pages.filter((p) => p.deck.id === d.id)]));

  // Card markdown links point at app routes (#/c/…). On a page, point them at the matching page instead.
  function fixLinks(h) {
    return h
      .replace(/href="#\/c\/([^"]+)"/g, (all, raw) => {
        let id; try { id = decodeURIComponent(raw); } catch { id = raw; }
        const t = pageOfCard.get(id);
        return `href="${t ? `/${t.page.path}${t.anchor ? "#" + t.anchor : ""}` : "/"}"`;
      })
      .replace(/href="#\/d\/([^"/]+)"/g, (all, id) => `href="${deckSlug.has(id) ? `/q/${deckSlug.get(id)}/` : "/"}"`)
      .replace(/href="(#\/[^"]*)"/g, (all, h) => `href="${appPath(h)}"`);
  }

  // ---------- page shell from the app's index.html (its links are already absolute paths) ----------
  function render({ url, title, description, type, ld, body, kind }) {
    const abs = SITE + url;
    const set = (h, re, val) => { if (!re.test(h)) throw new Error(`pages.mjs: index.html no longer has ${re}`); return h.replace(re, () => val); };
    let h = set(html, /<body>/, `<body data-page="${kind}">`);
    h = set(h, /<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
    h = set(h, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(description)}">`);
    h = set(h, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${abs}">`);
    h = set(h, /<meta property="og:type" content="[^"]*">/, `<meta property="og:type" content="${type}">`);
    h = set(h, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`);
    h = set(h, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(description)}">`);
    h = set(h, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${abs}">`);
    h = set(h, /<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${esc(title)}">`);
    h = set(h, /<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${esc(description)}">`);
    h = set(h, /<script type="application\/ld\+json">[\s\S]*?<\/script>/, ldScript(ld));
    h = set(h, /<main id="main">[\s\S]*?<\/main>/, `<main id="main">\n${body}\n    </main>`);
    const file = path.join(DIST, url, "index.html");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, h);
  }
  const crumbs = (items) => `<nav class="crumbs" aria-label="Breadcrumb">${items.map(([name, url], k) =>
    k === items.length - 1 ? `<span aria-current="page">${esc(name)}</span>` : `<a href="/${url}">${esc(name)}</a>`).join('<span aria-hidden="true">›</span>')}</nav>`;
  const breadcrumbLd = (items) => ({
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, url], k) => ({ "@type": "ListItem", position: k + 1, name, item: SITE + url })),
  });
  const website = { "@type": "WebSite", "@id": `${SITE}#website`, url: SITE, name: BRAND };
  const latest = (rels) => [...rels].map((r) => dates.get(r)?.[1]).filter(Boolean).sort().pop();
  const earliest = (rels) => [...rels].map((r) => dates.get(r)?.[0]).filter(Boolean).sort()[0];

  // A question's summary: its "In one line" answer if it has one, otherwise its opening text.
  // Table rulers and checkboxes are left out, and `Map<K, V>` in code keeps its type names.
  const prose = (md) => plain(md.replace(/^\s*\|?\s*:?-{3,}.*$/gm, " ").replace(/^(\s*[-*] )\[[ x]\] /gm, "$1")
    .replace(/`([^`\n]+)`/g, (all, c) => c.replace(/</g, "\u0001").replace(/>/g, "\u0002")))
    .replace(/\u0001/g, "<").replace(/\u0002/g, ">").replace(/(^|\s)- /g, "$1");
  function summary(ids) {
    for (const id of ids) {
      const m = /\*\*In one line:\*\*\s*([\s\S]*?)(?:\n\s*\n|$)/.exec(cards[id].md);
      if (m) return prose(m[1]);
    }
    for (const id of ids) { const t = prose(cards[id].md); if (t.length > 40) return t; }
    return "";
  }
  // Google shows about 60 characters of a title. Use the fullest form that fits; every title stays unique.
  const usedTitles = new Set();
  function pageTitle(ch, deck) {
    const q = /^(common )?interview questions$/i.test(ch.t);
    const forms = q || ch.t === deck.title
      ? [`${deck.title} interview questions | ${BRAND}`, `${deck.title} interview questions with answers`]
      : [`${ch.t} · ${deck.title} | ${BRAND}`, `${ch.t} | ${BRAND}`, `${ch.t} · ${deck.title}`, ch.t];
    const free = forms.filter((t) => !usedTitles.has(t));
    const t = free.find((x) => x.length <= 65) || free.sort((a, b) => a.length - b.length)[0] || `${ch.t} · ${deck.title} | ${BRAND}`;
    usedTitles.add(t);
    return t;
  }

  // ---------- question pages ----------
  const sitemap = [];
  for (const p of pages) {
    const { deck, ch } = p, list = byDeck.get(deck.id), k = list.indexOf(p);
    const prev = list[k - 1], next = list[k + 1];
    const desc = clip(summary(ch.ids) || `${ch.t}: ${deck.title} interview question, answered in simple English.`);
    const title = pageTitle(ch, deck);
    const modified = latest(ch.ids.map((id) => relOf.get(id)));
    const sources = [...new Set(ch.ids.map((id) => relOf.get(id)))];
    const trail = [["Home", ""], ["All questions", "q/"], [deck.title, `q/${deckSlug.get(deck.id)}/`], [ch.t, p.path]];
    const sections = ch.ids.map((id, i) => {
      const c = cards[id];
      const showTitle = c.t !== ch.t && !(i === 0 && c.t === "Overview");
      return `<section${p.anchors[i] ? ` id="${p.anchors[i]}"` : ""}>${showTitle ? `<h2>${esc(c.t)}</h2>` : ""}<div class="md">${fixLinks(marked.parse(c.md))}</div></section>`;
    }).join("\n");
    const body = `      <article class="qpage">
        ${crumbs(trail)}
        <header class="q-head">
          <p class="eyebrow">${esc(deck.title)}</p>
          <h1>${esc(ch.t)}</h1>
          <p class="q-meta">${ch.ids.length} ${ch.ids.length > 1 ? "cards" : "card"}${modified ? ` · Updated <time datetime="${modified}">${modified}</time>` : ""}</p>
        </header>
        <a class="tile primary" href="/${p.path}?card=1"><span class="k">Study mode</span><span class="v">Swipe through it as cards</span><span class="s">Mark cards read, bookmark them, revise with flashcards</span></a>
        <div class="card-in q-body">
${sections}
        </div>
        <nav class="pager" aria-label="More questions">${prev ? `<a rel="prev" href="/${prev.path}"><small>Previous</small>${esc(prev.ch.t)}</a>` : "<span></span>"}${next ? `<a rel="next" href="/${next.path}"><small>Next</small>${esc(next.ch.t)}</a>` : `<a href="/q/"><small>Done with ${esc(deck.title)}</small>All questions</a>`}</nav>
        <p class="note">Free and open source. Found a mistake? ${sources.map((r) => `<a href="${esc(cfg.repoUrl)}/${esc(r)}">Edit ${esc(path.basename(r))} on GitHub</a>`).join(", ")}.</p>
      </article>`;
    render({
      url: p.path, title, description: desc, type: "article", body, kind: "question",
      ld: [
        {
          "@type": "TechArticle", "@id": `${SITE}${p.path}#article`,
          headline: ch.t.length > 110 ? clip(ch.t, 110) : ch.t,
          description: desc, url: SITE + p.path, mainEntityOfPage: SITE + p.path,
          articleSection: deck.title, inLanguage: "en", isAccessibleForFree: true,
          image: `${SITE}og-image.png`,
          author: AUTHOR, publisher: AUTHOR,
          ...(modified ? { datePublished: earliest(ch.ids.map((id) => relOf.get(id))), dateModified: modified } : {}),
          isPartOf: website,
          license: "https://opensource.org/licenses/MIT",
        },
        breadcrumbLd(trail),
      ],
    });
    sitemap.push({ url: p.path, lastmod: modified });
  }

  // ---------- topic pages ----------
  for (const d of decks) {
    const list = byDeck.get(d.id), url = `q/${deckSlug.get(d.id)}/`;
    const trail = [["Home", ""], ["All questions", "q/"], [d.title, url]];
    const desc = clip(`${d.title} interview questions with simple answers: ${d.blurb}. ${list.length} questions, ${d.count} cards.`);
    const body = `      <article class="qpage">
        ${crumbs(trail)}
        <header class="q-head">
          <h1>${esc(d.title)} interview questions</h1>
          <p class="q-meta">${esc(d.blurb)}</p>
        </header>
        <a class="tile primary" href="/${list[0].path}?card=1"><span class="k">Study mode</span><span class="v">Swipe all ${d.count} cards</span><span class="s">Track progress, bookmark, revise with flashcards</span></a>
        <div class="decks">
${list.map((p) => `          <a class="deck" href="/${p.path}"><b>${esc(p.ch.t)}</b><span class="count">${p.ch.ids.length}</span><span class="meta">${esc(clip(summary(p.ch.ids), 120))}</span></a>`).join("\n")}
        </div>
      </article>`;
    render({
      url, title: [`${d.title} interview questions and answers | ${BRAND}`, `${d.title} interview questions and answers`].find((t, k) => k || t.length <= 65), description: desc, type: "website", body, kind: "topic",
      ld: [
        {
          "@type": "CollectionPage", "@id": `${SITE}${url}#page`, name: `${d.title} interview questions`, description: desc,
          url: SITE + url, inLanguage: "en", isPartOf: website,
          mainEntity: { "@type": "ItemList", itemListElement: list.map((p, k) => ({ "@type": "ListItem", position: k + 1, url: SITE + p.path, name: p.ch.t })) },
        },
        breadcrumbLd(trail),
      ],
    });
    sitemap.push({ url, lastmod: latest(list.flatMap((p) => p.ch.ids.map((id) => relOf.get(id)))) });
  }

  // ---------- all questions ----------
  {
    const url = "q/", groups = [...new Set(decks.map((d) => d.group || "Topics"))];
    const desc = clip(`All ${pages.length} interview questions with simple answers: system design, microservices, Java, Spring Boot, Kafka, databases, React and AI/LLMs.`);
    const body = `      <article class="qpage">
        ${crumbs([["Home", ""], ["All questions", url]])}
        <header class="q-head">
          <h1>All interview questions</h1>
          <p class="q-meta">${pages.length} questions in ${decks.length} topics. Each one is a full answer in simple English.</p>
        </header>
${groups.map((g) => `        <section class="group"><h2 class="group-title">${esc(g)}</h2>
${decks.filter((d) => (d.group || "Topics") === g).map((d) => `          <div class="qindex"><h3><a href="/q/${deckSlug.get(d.id)}/">${esc(d.title)}</a></h3><ul>${byDeck.get(d.id).map((p) => `<li><a href="/${p.path}">${esc(p.ch.t)}</a></li>`).join("")}</ul></div>`).join("\n")}
        </section>`).join("\n")}
      </article>`;
    render({
      url, title: `All interview questions and answers | ${BRAND}`, description: desc, type: "website", body, kind: "index",
      ld: [
        { "@type": "CollectionPage", "@id": `${SITE}${url}#page`, name: "All interview questions", description: desc, url: SITE + url, inLanguage: "en", isPartOf: website },
        breadcrumbLd([["Home", ""], ["All questions", url]]),
      ],
    });
    sitemap.unshift({ url, lastmod: latest(dates.keys()) });
  }

  return { count: pages.length, sitemap };
}

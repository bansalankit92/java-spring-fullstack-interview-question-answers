# Interview Prep 2026 (app)

Live: **https://interviewprep.ankitbansal.dev/**

A small web app to study this guide on your phone: **search, pick a topic, swipe one card at a time.**
It also has the study plans (2 weeks, 1 month, 2 months) and a crash-revision mode with flashcards.

- No framework and no npm packages. Plain HTML, CSS and JavaScript.
- Libraries load from a CDN: [marked](https://marked.js.org) (markdown), [highlight.js](https://highlightjs.org) (code) and [Mermaid](https://mermaid.js.org) (diagrams).
- Works offline. After the first visit, `sw.js` (a service worker) keeps the app, every card, the diagrams library and the fonts on the device, so the installed app opens with no internet. Each deploy makes a new `sw.js`, and the phone swaps in the new copy on its next visit with internet.
- Progress (read cards, bookmarks, plan days, revision) is saved in the browser's `localStorage`. Use **Export / Import progress** on the home screen to move it to another device.

## How it works

1. `build.mjs` reads `../README.md` and `../docs/**/*.md` (the list is in `decks.json`).
2. It splits each file into cards at its headings, rewrites links so they open other cards, and pulls out:
   - revision flashcards from **"In one line"** + **"Say this in the interview"**,
   - the study plans and the top 20 list from the README tables.
3. It writes everything to `dist/` (`dist/content/data.json` + the app files).
4. `pages.mjs` also writes one real HTML page per question (see SEO below).

The markdown in `docs/` stays the only source. Write or fix an answer, push, and the app shows it after the next deploy.

## Run locally

```bash
cd app
npm run dev        # builds, then serves dist/ on http://localhost:5173
```

Node 18 or newer. Nothing to install.

## Deploy on Vercel

1. Import the GitHub repo in Vercel.
2. Set **Root Directory** to `app`.
3. Keep **"Include files outside the root directory in the Build Step"** turned on (it is on by default). The build needs `../docs` and `../README.md`.
4. Framework preset: **Other**. Build and output settings come from `vercel.json` (`node build.mjs` → `dist`).
5. Deploy. Every push to `master` redeploys with the latest answers.

## Deploy on Dokploy (Docker)

The `Dockerfile` at the repo root builds the cards with Node, then serves `dist/` with nginx (`app/nginx.conf`). It lives at the root on purpose: the build reads `docs/` and `README.md`, and Dokploy (recent versions) uses the Dockerfile's own folder as the build context when Docker Context Path is empty.

1. Create an application from the GitHub repo.
2. Build type: **Dockerfile**.
3. Build Path (Provider section): `/`. Docker File: `Dockerfile`. Docker Context Path: `.` or empty.
4. Add your domain with Container Port **80** (nginx also listens on **3000**, Dokploy's default, so either works).
   If you see "Bad Gateway", the domain's Container Port does not match: set it to 80.
5. Turn on auto deploy, so every push rebuilds with the latest answers.

Test it locally the same way:

```bash
docker build -t prep-cards .                      # run from the repo root
docker run -p 8080:80 prep-cards                  # http://localhost:8080
```

The root `.dockerignore` keeps `.git`, `reels/`, `.env` and build output out of the build context.

## Security note

Card markdown is turned into HTML without a sanitizer. That is fine because the only content is this repo's own markdown.
If you ever load markdown from other people (for example pull requests you have not reviewed), add a sanitizer such as DOMPurify first.

## Change what is shown

Edit `decks.json`:

| Field | Meaning |
|---|---|
| `path` | Markdown file, relative to the repo root |
| `level` | Split at headings up to this level (`2` = each `##` is a card, `3` = each `###` too) |
| `chapterFromFile` | Use the file title as the chapter (used for case studies) |
| `only` / `skip` | Include or leave out `##` sections by their title |
| `splitBold` | In these chapters, each line like `**12. Title**` starts a new card (used for stream problems) |
| `linkAliases` | Send a link to an app screen instead of a card |

## Files

| File | What it does |
|---|---|
| `index.html` | Page shell, tab bar, reader |
| `styles.css` | Look and layout (light and dark) |
| `app.js` | Routing, search, swipe reader, plan, revision, progress |
| `build.mjs` | Markdown → cards → `dist/content/data.json` |
| `decks.json` | Which files become which topics |
| `sw.js` | Offline support (service worker). `build.mjs` fills in the version and the file list |
| `dates.json` | First and last change date of every source file, written by a local build and read by Docker builds |
| `pages.mjs` | One HTML page per question, per topic, and `/q/` (all questions), for search engines |
| `vendor/marked.esm.js` | marked 12.0.2 (MIT), used by the build to turn markdown into HTML. Same version the app loads from the CDN |
| `serve.mjs` | Tiny local server for `dist/` |
| `vercel.json` | Build settings for Vercel |
| `nginx.conf` (plus `/Dockerfile` and `/.dockerignore` at the repo root) | Docker image for Dokploy or any Docker host |
| `og-image.svg` → `og-image.png` | Link-preview image (1200×630). Edit the SVG, then re-export the PNG |

## URLs

Every screen has a real path, no `#`. The app moves between them without reloading (History API).

| Path | Screen |
|---|---|
| `/` | Home |
| `/q/<topic>/` | Topic, with reading progress |
| `/q/<topic>/<question>/?card=2` | Card reader, on card 2 of that question |
| `/plan/`, `/plan/<plan>/<day>/` | Study plan, one day's cards |
| `/revise/`, `/revise/top/` | Crash revision, top 20 |
| `/bookmarks/` | Bookmarked cards |

Old links (`/#/c/…`, `/#/d/…`, `/#/plan` …) still work: the app turns them into the new path. The server sends `index.html` for `/plan/`, `/revise/` and `/bookmarks/` (nginx `try_files`, Vercel `rewrites`). Slugs for topics and questions come from `pages.mjs` (`addSlugs`) and are in `data.json`, so the app and the SEO pages use the same URLs.

## SEO

Google ignores everything after `#`, and an app screen has no content until JavaScript runs. So the build also writes a real page for every question:

| URL | What it is |
|---|---|
| `/q/` | All questions, grouped by topic |
| `/q/<topic>/` | One topic and its questions |
| `/q/<topic>/<question>/` | The full answer (every card of that chapter), already in the HTML |

- Each page has its own title, meta description (the "In one line" answer), canonical URL, Open Graph tags and JSON-LD: `TechArticle` + `BreadcrumbList` (topic pages and `/q/`: `CollectionPage`). We do not use `FAQPage` (Google shows FAQ results only for government and health sites) or `QAPage` (meant for forums where users post answers).
- The pages reuse the app's `index.html` shell and run `app.js` in page mode (`<body data-page="question|topic|index">`). A question page and `/q/` keep their HTML as their screen; the app adds highlighting, diagrams, code buttons and theme, and opens the card reader on top (`?card=1`). A topic page is replaced by the app's topic screen, which shows reading progress.
- `sitemap.xml` lists every page. `lastmod`, `datePublished` and `dateModified` come from the git history of the source file. Docker and shallow CI clones have no history, so a local build saves the dates in `dates.json` and those builds read it: run `npm run build` before you commit changes to `docs/`, and commit `dates.json` too.
- The home page (`index.html`) still has the site-wide JSON-LD (WebSite, WebApplication, LearningResource, SoftwareSourceCode, Person), the crawlable topic list, and `robots.txt` and `llms.txt`.
- Offline: a question page is saved once it is visited. Any page never opened gets the app itself at that address, which opens the matching screen (a question opens in the card reader).

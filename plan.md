# Forgeboard: plan 5, the road to 1.0

Status: proposed (2026-12-05). Follows v0.19.0. The release after this plan is **1.0.0**. Release details are in CHANGELOG.md.

## Where we are

Plans 1–4 shipped v0.1.0 through v0.19.0:

| Area | Today |
| --- | --- |
| Cloud icons | 1,236 official icons: AWS 344, Google Cloud 249, Azure 643 |
| Other icons | 1,327 tech logos (26 still placeholders), 41 Kubernetes, 115 generic |
| Shapes | 8 sections of core shapes, plus Classic (hidden) |
| Templates | 33 cloud starters, 10 diagram starters, 7 planning boards, 4 platform boards |
| Styles | 12 shape styles, 9 cloud palettes, 6 connectors |
| Tools | Auto-layout, quick connect, generators, find and replace, frames, review and hygiene, presentation, image and frame export, imports from IaC, Mermaid, PlantUML, and draw.io |

Plan 4 changed or left out a few items, and each is noted where it applies below:

- Quick connect adds a connected copy rather than offering a library pick.
- The cross-tab favorites strip was left out.
- There is no radial mind map.
- Phones keep the full editor.

## What users run into today

An audit of the library on 2026-12-05 found these problems:

1. **Common concepts are missing.** 109 of 196 everyday diagram words return no generic icon. Examples: team, email, payment, warning, dashboard, ticket, robot, webhook, queue, invoice, hospital.
2. **AWS diagrams lack their most-used pieces.** Only service icons are bundled. Resource icons (S3 bucket, Lambda function, DynamoDB table, EC2 instance types) and general icons (users, client, on-premises, internet) are absent. Google Cloud and Azure have similar gaps.
3. **Important logos are placeholders or badly named.** Vue.js, Pinecone, Weaviate, Chroma, Cohere, the OpenAI API, xAI, and Midjourney are placeholders. Names such as "Adobefirefly", "Amznwebserv", and "Affinitydesigner" come straight from file names.
4. **Ordering is alphabetical, not by importance.** Tech logos open with .NET, 11ty, 1Password, A-Frame, and Aarch64. Postgres, Kafka, and Kubernetes are pages down. Templates and shapes follow file order.
5. **Search looks and behaves oddly.**
   - When focused, a second box is drawn inside the field.
   - The clear button has its own box.
   - The placeholder is cut off ("Search logos, Kubernetes, generic ico").
   - The tab row overflows, so "Styles" is clipped.
   - A search from a tab with no matches leaves you on an empty page.
6. **Templates are hard to browse in the panel.** One tall card per row shows three templates per screen.
7. **Diagrams are static.** There's no way to show data flowing, or to build a diagram step by step for a talk or a README.

## Goals for 1.0

1. **Find anything in two keystrokes.** The right icon, shape, template, or style is in the top results, and the most important items lead every list.
2. **Coverage people expect.** Every common cloud resource, technology, and concept has a real icon, not a placeholder.
3. **More to start from.** More shapes, templates, and styles, organized by what people are trying to make.
4. **Diagrams that move.** Animated flows and step-by-step builds, in the editor, in presentations, and in exports.
5. **Finished.** Fast on large boards, safe with data, accessible, documented, and consistent everywhere.

### How we'll know (no telemetry, so measured in tests)

- **Search quality:** a corpus of 600 real queries (for example "postgres", "s3 bucket", "user", "kafka", "llm", "payment") is checked in unit tests. At least 95% must put the expected item in the top 3, and every query must return something.
- **Coverage:** the gap check behind problem 1 runs in CI. All 196 concept words resolve, with no placeholders among the top 300 brands.
- **Time to a first diagram:** scripted usability runs for five tasks (serverless API, RAG app, K8s deployment, flowchart, sequence) finish in under 60 seconds of interaction each.
- **Performance:** a board with 2,000 elements and 300 icons pans at 60 fps on a 2020 laptop and opens in under 2 seconds. The first-load budget holds.

### Constraints (unchanged)

- Static export and browser-only. No accounts, servers, telemetry, or runtime network calls.
- **Assets "from the internet" are fetched at import time, never at runtime.** They are bundled with their source URL, license, and trademark note, and are used only where their terms allow it.
- No engine branding, and no copies of the engine's controls. `--fb-*` tokens only. Content goes in through `lib/canvas.ts`.
- Cloud icons and logos are imported unmodified. Only generic outline icons can be recolored.
- Every surface passes axe and the contrast tests in all six themes, both densities, and reduced motion.

## Part L: Library, search, and ordering

1. **Search box fix.**
   - One field with one border. The focus ring sits on the container (`:focus-within`), so no second box is drawn inside.
   - The clear button sits inside the field without a frame.
   - The "/" hint is hidden while typing.
   - The placeholder is short and the same everywhere: "Search icons, shapes, templates…".
   - Heights line up with the tab row.
2. **Tabs that fit.**
   - Order: Cloud, Icons, Shapes, Templates, Styles.
   - Counts move into the tab only while searching.
   - The row never clips. It scrolls with edge fades and the active tab kept in view, and it collapses to icons at narrow widths.
3. **Unified search.**
   - Typing shows one results view across every tab, grouped by best match first: Top results, Cloud, Icons, Shapes, Templates, Styles, Commands.
   - Each group shows its best few and a "Show all N".
   - Matched text is highlighted.
   - Recent searches appear when the field is empty.
   - A "no results" state suggests near spellings ("did you mean").
   - Searching never leaves you on an empty tab.
4. **Importance ranking.** Every catalog item gets a rank. Items are sorted by rank, never by A–Z, unless the user picks "Name" in a sort menu. Sources of rank:
   - **Curated tiers in the repo:**
     - "Essentials", about 150 items across all kinds, such as User, Database, Server, Postgres, Kafka, Lambda, S3, and Kubernetes.
     - "Popular", the top 300 brands and the top 60 services per cloud.
     - "Everything else".
   - **Search scoring:** exact name, alias, or prefix beats a keyword match, and tier breaks ties.
   - **Local usage:** items you insert often rise, using the existing recents with a count. This stays on the device.
5. **Pinned strip, at the top of every tab.** Favorites and recents for that tab, one row, horizontally scrollable. Favorites can be any item: icon, shape, template, or style. This is plan 4's deferred cross-tab favorites.
6. **Sections in order of use.**
   - **Cloud:** each provider opens with "Essentials" (about 24 services), then categories by usage: compute, storage, databases, networking, and so on.
   - **Icons:** opens with "Essentials" (concepts and top logos mixed), then packs. Tech domains are reordered: AI & ML, Databases, Data & streaming, DevOps, Observability, Security, SaaS, CI/CD, Languages.
   - **Shapes:** Flowchart, System design, then the rest.
   - **Templates:** "Start here" (six picks), then use cases.
7. **Compact template tiles.** The panel shows two columns of thumbnail and name, with the description on hover. "Open gallery" stays at the top.
8. **Clean names.** A naming pass over every pack: proper casing and spacing ("Adobe Firefly", "Affinity Designer"). The names are kept in the import config, so re-imports keep them. Duplicates and near-duplicates (".NET" and ".NET Core") are merged under aliases.
9. **Hover preview.** A larger preview with the full name, pack, license, and "Add to favorites".

## Part I: Icon coverage

Every new source is recorded in `scripts/icon-packs.config.mjs` or `import-cloud-icons.mjs` with its URL, version or date, license, and terms. `check:icons` verifies counts, files, licenses, and that no top-300 brand is a placeholder.

1. **Complete cloud sets.**
   - **AWS:** add resource icons (about 400: S3 bucket and objects, Lambda function, DynamoDB table, EC2 instance families, and so on), general icons (users, client, mobile client, internet, on-premises, generic database, and so on), and group icons. All come from the official AWS Architecture Icons package.
   - **Google Cloud:** add the product icons that are new since the last import, and the "core products" set.
   - **Azure:** add the newest set, including Azure AI Foundry, Fabric, and Container Apps.
   - Search links service and resource icons, so "s3" shows the service first and then its resources.
2. **Generic concepts, from about 115 to about 1,200.**
   - Import the full Lucide set (ISC), not a subset.
   - Fill concept gaps from Tabler Icons (MIT) where Lucide has nothing. Examples: org chart, satellite, stethoscope, gavel.
   - Write a synonym dictionary of about 800 entries ("email", "mail", "envelope"; "payment", "credit card"; "ticket", "issue"; "llm", "ai", "sparkles", "brain").
   - Mark about 150 as Essentials.
   - The pack stays recolorable.
3. **No placeholders for important brands.**
   - Fetch each official logo from the brand's own press or brand kit at import time, unmodified, wherever its guidelines allow use in architecture diagrams. Targets include Vue.js, Pinecone, Weaviate, Chroma, Cohere, xAI, Midjourney, Runway, AI21 Labs, Black Forest Labs, Baseten, Arize, IBM watsonx, and NVIDIA NIM.
   - Fill the 18 brand gaps found in the audit: Microsoft Teams, Tableau, dbt, Fivetran, ServiceNow, Workday, Plaid, Visa, Mastercard, Apple Pay, Google Pay, Mailchimp, MinIO, Apigee, Google Drive, Google Analytics, SAP HANA, and RunPod.
   - A brand whose terms don't allow this keeps a labeled placeholder and is listed as excluded, with the reason.
4. **More brands by demand.**
   - Grow the catalog toward 2,000 from public brand-kit pages and permissive packs (Simple Icons, devicon, and others already used).
   - Order the work by the search corpus: any query with no logo becomes a candidate.
5. **More clouds and platforms**, each after a terms review. Each joins Cloud as a provider tab (with Essentials) or the Icons tab:
   - Oracle Cloud (OCI publishes diagram icon kits).
   - IBM Cloud.
   - Alibaba Cloud.
   - DigitalOcean.
   - Cloudflare (its architecture icons).
   - Snowflake and Databricks diagram kits.
6. **Network and on-premises devices.** Cisco's published network topology icons, if their terms allow bundling, cover routers, switches, firewalls, access points, phones, and servers. Otherwise the drawn network shapes are extended (see S1).
7. **Your own icons.** Drop SVG or PNG files, or a folder of them, onto Settings → Library → My icons. They are stored on the device, searchable, can be favorited, and appear in their own section. This covers anything we can't bundle.
8. **A coverage test in CI.** The gap script becomes `tests/unit/iconCoverage.test.ts`, using the 196 concept words, the top-300 brand list, and the 600-query search corpus.

## Part S: Shapes and styles

1. **More shape sections:**
   - **BPMN:** events, tasks, gateways, pools and lanes, and data objects.
   - **Data flow and threat modeling:** process, data store, external entity, and trust boundary.
   - **Network:** VPN, load balancer pair, DMZ, VLAN, and rack.
   - **AI and data:** model, prompt, vector store, embedding, agent, tool, eval, and guardrail, as labeled parts that pair with the AI icons.
   - **Charts and planning:** Gantt bar, milestone, timeline tick, progress bar, and a simple bar or pie placeholder.
   - **Mobile and web wireframes:** list, form, toggle, slider, avatar, and toast.
   - **Arrows and brackets:** curly brace, block arrow, chevron process, and cycle.
2. **Connector presets by meaning:** sync request, async event, data flow, replication, dependency, and "optional". Each has a legend label, so the legend writes itself.
3. **Board style kits.** One click restyles a whole board: shapes, connectors, text, background, and frame titles.
   - **Kits:** Clean, Blueprint, Whiteboard (hand-drawn), Midnight, Pastel workshop, Executive (muted, serif titles), and High contrast.
   - **Applies to:** the selection or the board, with a preview before applying.
4. **Text styles.** Title, heading, body, caption, and code, applied from the Styles tab.
5. **Your own styles.** "Save style from selection" keeps a shape or connector style, and a whole kit can be saved from the board. Styles can be exported and imported as a small file, for teams that want a house style.
6. **Ordering.** Styles open with what the selection can use: shape styles for a shape, connector styles for an arrow. Then kits, palettes, and text.

## Part T: Templates

Every template uses core shapes and real icons (no placeholders), opens cleanly in the smoke test, passes the hygiene checks, and has frames where it has stages.

1. **About 50 new templates, toward 100 in all,** ordered by demand:
   - **AI and LLM apps:** RAG chatbot, agent with tools, multi-agent workflow, LLM gateway and evals, fine-tuning pipeline, AI on each cloud (Bedrock, Vertex AI, Azure AI Foundry).
   - **Cloud architectures:** three-tier web app, event-driven microservices, data lakehouse, streaming analytics, static site and CDN, multi-region active-active, hybrid VPN, landing zone. Each for all three clouds where it makes sense.
   - **Software design:** microservices map, API design (REST and events), auth flow (OAuth and OIDC), CI/CD pipeline, release train, branching strategy, domain model and bounded contexts.
   - **Process and business:** customer journey, service blueprint, BPMN order process, RACI, OKR tree, product roadmap, and a Gantt-style plan.
   - **Security:** threat model with trust boundaries, zero-trust network, incident response runbook.
   - **Teaching and interviews:** system design classics (URL shortener, chat, news feed, rate limiter, video streaming).
2. **Gallery organized by intent.**
   - The gallery opens with "Start here" and "Popular", then use cases: Architecture, AI & data, Software design, Process, Planning, Security, Interviews.
   - Cloud and diagram-type filters remain.
   - Search covers names, descriptions, and the icons each template contains.
3. **Template quality.** A fixed thumbnail style, a one-line "what it's for", and a "fill in" hint in each template. For example, "Replace the sample services with yours."

## Part M: Animated diagrams

Animation is opt-in per connector or per board, honors reduced motion, and costs nothing when it's off.

1. **Flow on connectors.** Choose a flow for a selected arrow from the selection toolbar:
   - **Patterns:** marching dashes, moving dots, a pulse, or particles.
   - **Settings:** speed (slow, normal, fast), direction (forward, reverse, both), and color (the arrow's own, or the accent).
   - Settings are stored in the arrow's `customData.flow`, so they travel with the file.
   - Arrows that represent async events can default to dots, and requests to dashes, using the connector presets (S2).
   - Animation is drawn by an overlay synced to pan and zoom (like the backdrop pattern), so the engine's canvas is untouched.
2. **Step-by-step builds.**
   - Reveal the diagram in order: by numbered steps (the A5 badges), by frame order, or by a custom order set in a Build panel.
   - Each step can fade in, draw its arrows along their path, and highlight what it touches.
   - Steps are controlled with arrow keys in presentation mode.
3. **Animated presentation.** Presentation mode plays flows and builds. Transitions between frames can slide, fade, or zoom to the next frame.
4. **Animated export.**
   - **Animated SVG:** CSS animation inside the file, which works in READMEs and browsers.
   - **GIF:** a small bundled encoder, loaded on first use.
   - **WebM video:** canvas capture with MediaRecorder, all on the device.
   - Options: duration, loop, frame rate, scale, and background. Animated export appears in the image export dialog.
5. **Playground controls.** A "Play" toggle in View previews animations while editing. Presenting turns them on.
6. **Limits.** Flow is capped at a set number of animated arrows on screen, so large boards stay smooth. With reduced motion, arrows show a static pattern instead.

## Part Q: 1.0 readiness

1. **Performance.**
   - Profile 2,000-element boards.
   - Thumbnails are generated in idle time and cached.
   - Icon files are de-duplicated across a board, so the same SVG is stored once.
   - Large catalogs are searched with a prebuilt index.
2. **Data safety.**
   - A file format version in every save, with tested migrations from every 0.x format.
   - A backup reminder when boards haven't been exported in 30 days (dismissable).
   - Recovery from a crashed tab, from the last autosave.
   - A storage-full warning before it happens.
3. **Errors.**
   - Error boundaries around the canvas, panels, and dialogs, with "Reload this panel" rather than a white screen.
   - Every error message says what happened and what to do.
4. **Help.**
   - An in-app Help panel: getting started, keyboard shortcuts, importing, exporting, animation, and licensing.
   - "What's new" after an update, from the CHANGELOG.
   - Searchable from ⌘K.
5. **Consistency pass.**
   - A copy audit (sentence case, verbs on buttons, no jargon).
   - An empty-state and loading-state audit.
   - A keyboard-only walkthrough of every surface.
   - A visual pass in all themes.
6. **Platform.**
   - A supported-browser list (latest two versions of Chrome, Edge, Firefox, and Safari, plus iPadOS Safari), tested in CI where Playwright allows it.
   - A Content-Security-Policy meta tag, and Lighthouse at 95+ for performance, accessibility, and best practices.
7. **1.0 release.**
   - A two-week release candidate (1.0.0-rc) with only fixes.
   - A README rewritten as a product page.
   - A short guide site (static, in `public/`).
   - A CHANGELOG summary of 0.x.

## Status (2026-12-05)

Paused for review after v0.24.0.

| Batch | Parts | Status |
| --- | --- | --- |
| v0.20.0 | Library, search, and ordering (L1–L8) | ✅ Done |
| v0.21.0 | Icon coverage, part 1 (I1, I2, I8, L9) | ✅ Done |
| v0.22.0 | Icon coverage, part 2 (I3–I7) | ✅ Done, with deviations for I5 and I6 |
| v0.23.0 | Shapes and styles (S1–S6) | ✅ Done |
| v0.24.0 | Templates (T1–T3) | ✅ Done |
| v0.25.0 | Animated diagrams (M1–M6) | ⏳ Pending. Groundwork exists: template connectors already carry `customData.meaning` (for example async), which flow animation can read. |
| v0.26.0 | 1.0 readiness (Q1–Q6) | ⏳ Pending |
| 1.0.0-rc.1, then 1.0.0 | Release (Q7) | ⏳ Pending |

Open follow-ups from the finished batches:

- My icons are not included in the workspace backup (I7). Q2, data safety, should add them.
- Arize and IBM watsonx are still labeled placeholders.
- Simple Icons records removal requests for some brands (OpenAI, Microsoft, Slack, Salesforce, and others). Their logos are still bundled from MIT-licensed packages. `EXCLUDED_BRANDS` can drop any of them.
- ELK, used for auto-layout, is licensed EPL-2.0.

## Delivery batches

Each batch is a minor release with a CHANGELOG entry and a tag, released only when every check passes. The library batches come first, because every later addition depends on them for ordering and search.

1. **Done in v0.20.0. Library foundations:** L1–L8. The search corpus has 305 queries, and 97.7% put the expected item in the top 3. The rest wait on the icon batches: Elasticsearch for "es", Terraform for "tf", Globe for "internet", and the missing dbt and Minikube logos. The generic icons gained friendly names and a synonym list ahead of I2. Vue, Sass, and Tauri stay placeholders because Simple Icons records a non-commercial or no-derivatives license for them; I3 revisits them through each project's own brand terms.
2. **Done in v0.21.0. Icon coverage, part 1:** I1 adds 449 AWS resource and general icons from the same official package (`scripts/import-aws-resources.mjs`); Azure and Google Cloud already ship their complete public sets. I2 brings the generic pack to 1,403 Lucide icons in 19 categories, more than the 1,200 planned, because every icon picked falls in a diagram-friendly category. Each carries Lucide's tags, and the curated concepts keep synonyms that count as aliases. I8 checks 160 must-have concepts for a real icon. L9 is a hover card. The search corpus now passes in full, with short brand aliases ("tf", "es", "gpt").
3. **Done in v0.22.0. Icon coverage, part 2:**
   - **I3 and I4:** 1,825 tech logos, up from 1,325. Three new sources feed them, each pinned in `VERSIONS`:
     - svgl (MIT): official logos from brand kits, each with its brand-guidelines link;
     - lobe-icons (MIT): AI labs and models;
     - a demand list from gilbarbara/logos (CC0).
     Simple Icons slugs were added for payments and business tools. Seven placeholders remain, down from 26:
     - Vue.js, Sass, Tauri and Let's Encrypt, whose own logo licenses are non-commercial;
     - Arize and IBM watsonx, which have no permissive source, and IBM's terms require permission;
     - NVIDIA NIM became an alias of the NVIDIA logo, and the concept placeholders (LLM, vector database, and so on) gave way to generic icons.
   - **I5, deviation:** Oracle publishes PowerPoint, draw.io, and Visio kits but grants no redistribution right. DigitalOcean, IBM Cloud, and Alibaba Cloud publish no diagram kit. So these clouds appear as brand logos in Tech logos, with OCI, IBM Cloud, Aliyun, and OVHcloud aliases, not as Cloud tabs. Snowflake, Databricks, and Cloudflare were already brand logos.
   - **I6, deviation:** Cisco's topology icons allow use in diagrams but not redistribution in a tool. Network devices come from the generic set (router, server, Wi-Fi, firewall, satellite) and the drawn shapes in S1.
   - **I7:** "My icons" in the Icons tab takes SVG, PNG, JPEG, WebP, and GIF files up to 512 KB. They are stored in IndexedDB (`forgeboard-my-icons`), keep their proportions on insert, and are searchable and favoritable. They are not yet in the workspace backup.
   - **Corpus:** 610 queries, all passing. The generic set grew to 1,433, with everyday symbols taken from Lucide categories that are otherwise skipped (trophy, clipboard, undo, regex, headset).
4. **Done in v0.23.0. Shapes and styles:**
   - **S1:** 137 core shapes in 13 sections. Five sections are new: AI, Arrows, BPMN, Threat model, and Planning. Network and Wireframe gained shapes. Sections are ordered by importance.
   - **S2:** connector presets carry a meaning (`customData.meaning`) and a legend line. The existing legend now names meanings ("Asynchronous message or event") instead of describing line styles.
   - **S3:** seven board kits. Each previews live on hover without touching history, and applies as one undoable step to the selection or the board. Deviation: Executive uses the sans font, because the engine bundles no serif.
   - **S4:** five text styles.
   - **S5:** "Save style from selection" and "Save board as kit", stored in localStorage `forgeboard-custom-styles`, with export and import as `forgeboard-styles.json`.
   - **S6:** the Styles tab orders its sections by the selection: connector, shape, text, or nothing.
5. **Done in v0.24.0. Templates:**
   - **T1:** 46 new templates, 128 in all, across AI (8), cloud architecture (16, with three-tier, event-driven, streaming, and static site drawn for each cloud), software design (7), process and planning (7), security (3), and interviews (5). They are written with `lib/starters/dsl.ts`, a grid of icon and card nodes, links, zones, and stages that become frames. Sequence, timeline, mind map, and table templates reuse the text generators.
   - **T2:** the gallery opens with Start here and Popular, then Architecture, AI & data, Software design, Process, Planning, Security, Interviews, and Layouts. Search also matches the names of the icons a template uses.
   - **T3:** every new template ends with a "Fill in:" hint, and template icons resolve by name from the bundled catalogs, so none is a placeholder.
   - Deviations: no landing-zone template was added for AWS, which already has the organization foundation, nor for GCP and Azure, which have their landing zones. Hybrid VPN is drawn for Azure only.
6. **⏳ Pending. v0.25.0, animated diagrams:** M1 flow on connectors, M2 step-by-step builds, M3 animated presentation, M4 animated export (SVG, GIF, WebM), M5 play toggle, and M6 limits.
7. **⏳ Pending. v0.26.0, 1.0 readiness:** Q1 performance, Q2 data safety, Q3 errors, Q4 help, Q5 consistency pass, and Q6 platform.
8. **⏳ Pending. 1.0.0-rc.1, then 1.0.0:** Q7. Fixes only during the release candidate.

## Risks and decisions to make

- **Brand terms.** Some brands won't allow their logo in a diagramming tool. **Default:** respect the terms, keep a labeled placeholder, and point to "Your own icons".
- **Bundle size.** About 1,200 more generic icons and about 700 more logos: all are lazy-loaded per pack and chunk, and the first-load budget test guards it.
- **Animation performance.** Flow is drawn by a separate overlay with an on-screen cap. If the overlay can't hold 60 fps on the reference board, builds ship and flow is limited to presentation.
- **GIF encoder license.** Choose an MIT or ISC encoder (for example gifenc), loaded on first use. Record it in THIRD_PARTY_NOTICES.
- **Scope for 1.0.** If time runs short, I5 (more clouds) and part of T1 move to 1.1. L, I1–I3, S3, M1, M2, M4, and Q are the 1.0 must-haves.

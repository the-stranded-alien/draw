# Forgeboard: plan 4, more to draw with and a better studio

Status: in progress (2026-12-05). Follows v0.9.0. Earlier plans and their results are in CHANGELOG.md.

## Goals

1. **More to draw with.** More tools, shapes, icons, and templates, so most diagrams can be built from parts instead of drawn from scratch.
2. **A studio that looks and feels finished.** A visual design pass across every surface, smoother interactions, and fewer steps for common tasks.

Constraints are unchanged:

- Static export, browser-only. No accounts, servers, telemetry, or network calls beyond bundled assets.
- No engine branding, and no duplicates of the engine's controls.
- `--fb-*` tokens only. Content goes in through `lib/canvas.ts`.
- Bundled icons are imported as published, never edited, and used under their terms.

Every new surface must pass the axe and contrast tests and stay within the first-load budget. Large packs load on demand, so the budget holds as content grows.

## Starting point (v0.9.0)

- **Icons:** 1,236 official cloud icons (344 AWS, 249 Google Cloud, 643 Azure). Nothing for Kubernetes, on-premises networking, SaaS tools, or generic concepts (user, laptop, document, lock).
- **Shapes:** one bundled library in seven sections: basic, system design, AWS cards, Azure and Google Cloud, platform and Kubernetes, data structures, and interview. Most items are composite drawings, not consistent, styleable parts.
- **Templates:** 20 cloud starters (12 AWS, 4 Google Cloud, 4 Azure), 21 boundaries, network layouts, and two interview boards. No flowchart, sequence, ERD, C4, mind map, or planning templates.
- **Tools:**
  - Insert, swap provider, restyle, review, legend, present, and multi-frame export.
  - Imports from Terraform, CloudFormation, Bicep/ARM, Mermaid, PlantUML, and draw.io.
  - No layout or diagram-generation tools beyond import.
- **UI:**
  - The shell works, but tiles, panels, and dialogs share one flat look.
  - The engine's toolbar and properties panel are themed but feel separate.
  - Small screens get the desktop layout squeezed.

## Part A: Tools

Each tool is added only where the engine has nothing equivalent. Every one is reachable from ⌘K.

1. **Auto-layout.**
   - Tidy the selection, or the whole board, as a layered graph (left-to-right or top-down), a tree, or a grid.
   - Keeps groups and boundaries together. Reroutes elbow arrows.
   - One undoable step.
   - Uses a bundled layout library (ELK or dagre), loaded on first use.
2. **Text to diagram.** A palette mode with a short text syntax, which inserts editable shapes and arrows with a live preview. For example: `User -> ALB -> [ECS: api] -> RDS`. Cloud names resolve to official icons through the existing label matching.
3. **Diagram generators.** Each opens a small dialog, previews the result, then inserts editable elements:
   - **Sequence diagram:** participants and messages, with lifelines, activation bars, and notes.
   - **Entity-relationship:** tables with typed columns, PK and FK markers, and crow's-foot connectors. Accepts pasted SQL DDL.
   - **Table and matrix:** a grid with header styling. Accepts pasted CSV or TSV.
   - **Mind map:** an indented outline becomes a balanced radial or right-hand tree.
   - **Timeline and roadmap:** dated items on lanes.
4. **Quick connect.** Hover a shape to show four "+" handles. Clicking one adds a connected copy, or a chosen library item, in that direction, spaced and arrowed in the current style.
5. **Numbered steps.** Drop numbered badges that renumber when one is removed or reordered. "Number the flow" walks the arrows from a chosen start.
6. **Sticky notes and callouts.** Note colors, tag chips, and callout shapes with a pointer that stays attached to its target.
7. **Board search and replace.** Find text across the board, jump between matches, and replace labels everywhere: for example, rename "orders-svc" in every label and legend.
8. **Diagram lint, beyond the architecture review.** Overlapping shapes, unlabeled arrows, dangling arrows, off-grid items, and inconsistent icon sizes. Each finding has a one-click fix.
9. **Export upgrades.**
   - Transparent PNG at 1×, 2×, or 4×.
   - SVG with embedded fonts.
   - Copy the selection as SVG.
   - Export a single frame from the frame's context menu.

## Part B: Shapes

1. **A rebuilt core shape set.** One consistent family, drawn on a common grid and styleable by the current canvas style and the Styles presets. It replaces the composite drawings where it overlaps:
   - **Flowchart:** process, decision, terminator, data, document, manual input, predefined process, delay, and connector.
   - **System design:** client, browser, mobile, server, load balancer, API gateway, queue, topic, cache, database, object store, CDN, DNS, firewall, worker, cron, and external system.
   - **UML:** class (with compartments), interface, actor, use case, component, package, node, state, initial and final state, fork, and note.
   - **C4:** person, software system, container, component, external variants, and the boundary box.
   - **Network:** router, switch, firewall, VPN gateway, on-premises datacenter, office, internet, and cloud.
   - **Data:** table, column store, stream, pipeline stage, warehouse, lake, and model.
   - **Wireframe:** window, browser frame, phone frame, button, input, dropdown, card, nav bar, tabs, modal, and placeholder image.
   - **Annotations:** sticky notes, callouts, numbered badges, brackets, highlighter boxes, and checkmark and cross stamps.
2. **Shape metadata.** Every shape gets a name, keywords, a section, a default size, and connection points. That makes search, quick connect, and auto-layout behave predictably.
3. **Label-aware parts.** Text sits inside the shape and re-wraps on resize. Class and ERD shapes grow rows as text is added.
4. **Retire duplicates.** Move the old composite items to a "Classic" section, kept for existing boards, and hide it by default.

## Part C: Icons

Each pack must permit use in diagrams. Terms are recorded in Settings → About, and each pack gets a `check:icons` entry. Packs beyond the three clouds load on first use.

1. **Kubernetes:** the official community icon set (pods, deployments, services, ingress, and so on), Apache-2.0.
2. **Generic concept icons:** user, team, laptop, phone, document, folder, lock, key, mail, chart, gear, globe, and alert. Drawn from a permissively licensed outline set, recolorable with the accent or stroke color.
3. **Technology and SaaS logos:** databases, languages, CI/CD, observability, messaging, and identity. Logos stay unmodified, are labeled as trademarks of their owners, and are kept out of templates by default.
   - **AI labs, their products, and their APIs (requested 2026-12-05):**
     - Labs: Anthropic, OpenAI, Google DeepMind, Meta AI, Mistral AI, Cohere, xAI, AI21 Labs, DeepSeek, Alibaba Qwen, Moonshot AI, Zhipu AI, 01.AI, Stability AI, Black Forest Labs, Midjourney, Runway, ElevenLabs, Perplexity, Reka, NVIDIA, Microsoft AI, Amazon AGI, Apple Intelligence, IBM watsonx, and Hugging Face.
     - Products and model families: Claude, Claude Code, ChatGPT, GPT, Sora, Codex, Gemini, Gemma, NotebookLM, Llama, Le Chat, Command, Grok, Copilot, Phi, Nova, Granite, Stable Diffusion, FLUX, and DeepSeek-R1/V3.
     - APIs and inference platforms: the Claude API, the OpenAI API, Gemini API and Google AI Studio, Vertex AI, Amazon Bedrock, Azure AI Foundry and Azure OpenAI, Hugging Face Inference, Groq, Together AI, Fireworks AI, Replicate, OpenRouter, Cerebras, SambaNova, Modal, Baseten, NVIDIA NIM, and Cloudflare Workers AI.
     - AI developer tools: Cursor, Windsurf, GitHub Copilot, LangSmith, Langfuse, Arize, and Weights & Biases.
     - Each logo is used only where its owner's brand guidelines allow it in architecture diagrams. Labs that publish a press kit are imported from it unmodified. The rest are listed as excluded, with the reason, and get a neutral labeled placeholder. Product logos sit under their lab, and API platforms are tagged "AI API" so search for "llm api" or "inference" finds them.
4. **Network and on-premises equipment** from an openly licensed topology set, if one with suitable terms is found. Otherwise the drawn network shapes from Part B cover this.
5. **Possible further clouds:** Oracle Cloud, IBM Cloud, and Alibaba Cloud, each only if its published terms allow redistribution in a diagramming tool. Licensing review happens before any import work.
6. **Icon quality of life:**
   - A recolor option for monochrome generic icons only; official cloud icons are never recolored.
   - Larger hover previews with the full name and pack.
   - "Similar icons" in the Replace dialog.
   - Pinned packs in the library.
7. **Software and AI technology catalog (requested 2026-12-05).** A broad, searchable logo catalog covering the tools used across the software industry, both open source and commercial. It extends C3 from a curated set to wide coverage:
   - **Databases, all types:** relational (Postgres, MySQL, MariaDB, SQL Server, Oracle DB, SQLite, CockroachDB, YugabyteDB), document (MongoDB, Couchbase, CouchDB), key-value and cache (Redis, Valkey, Memcached, DynamoDB, etcd), wide-column (Cassandra, ScyllaDB, HBase, Bigtable), graph (Neo4j, ArangoDB, JanusGraph, Neptune), time-series (InfluxDB, TimescaleDB, Prometheus TSDB, QuestDB), search (Elasticsearch, OpenSearch, Solr, Meilisearch, Typesense, Algolia), vector (Pinecone, Weaviate, Milvus, Qdrant, Chroma, pgvector), OLAP and warehouse (ClickHouse, Druid, Pinot, Snowflake, BigQuery, Redshift, Databricks, DuckDB).
   - **The Apache Software Foundation projects:** Kafka, Spark, Flink, Airflow, Hadoop, Hive, Cassandra, Pulsar, NiFi, Beam, Iceberg, Hudi, Arrow, Parquet, Superset, Druid, Pinot, Camel, ActiveMQ, ZooKeeper, Tomcat, HTTP Server, Lucene, Solr, Ignite, Doris, Kylin, Ozone, Ranger, Atlas, and the rest of the active project list that publishes a logo.
   - **Observability:** Prometheus, Grafana, Loki, Tempo, Mimir, Jaeger, Zipkin, OpenTelemetry, Fluentd, Fluent Bit, Vector, Elastic/Kibana, Datadog, New Relic, Dynatrace, Splunk, Honeycomb, Sentry, PagerDuty, Opsgenie, Lightstep, Chronosphere.
   - **AI and ML:** model providers (Anthropic, OpenAI, Google Gemini, Mistral, Meta Llama, Cohere), frameworks (PyTorch, TensorFlow, JAX, scikit-learn, Hugging Face, LangChain, LlamaIndex, vLLM, Ollama, Ray), MLOps (MLflow, Kubeflow, Weights & Biases, SageMaker, Vertex AI, Azure ML), and LLM tooling (vector stores above, guardrails, evaluation, and gateways).
   - **Messaging and streaming:** Kafka, RabbitMQ, NATS, Pulsar, Redpanda, ActiveMQ, ZeroMQ, Confluent, Amazon MQ.
   - **Platform and DevOps:** Docker, Kubernetes, Helm, Argo CD, Flux, Terraform, OpenTofu, Pulumi, Ansible, Chef, Puppet, Vault, Consul, Nomad, Istio, Linkerd, Envoy, NGINX, HAProxy, Traefik, Kong, Cilium, and the CNCF graduated and incubating projects.
   - **CI/CD and source control:** GitHub, GitLab, Bitbucket, Jenkins, CircleCI, GitHub Actions, Buildkite, Tekton, Spinnaker, SonarQube, Artifactory, Nexus.
   - **Languages, runtimes, and frameworks:** Python, Go, Rust, Java, Kotlin, TypeScript, Node.js, Deno, Bun, .NET, Ruby, PHP, Elixir, Scala, Swift; React, Next.js, Vue, Angular, Svelte, Django, FastAPI, Flask, Spring, Rails, Laravel, Express, NestJS.
   - **Identity, security, and networking:** Okta, Auth0, Keycloak, Entra ID, Cloudflare, Akamai, Fastly, Snyk, Wiz, CrowdStrike, Palo Alto Networks, Zscaler.
   - **SaaS and business systems:** Stripe, Twilio, SendGrid, Slack, Teams, Jira, Confluence, Notion, Salesforce, SAP, Shopify, Segment, Snowplow, dbt, Fivetran, Airbyte, Looker, Tableau, Power BI, Metabase.
   - **Further hosting platforms:** Vercel, Netlify, Heroku, Fly.io, Render, DigitalOcean, Linode, Hetzner, OCI, IBM Cloud, Alibaba Cloud (where C5's terms allow).

   How it is built:
   - Sources, in order: the CNCF artwork repository, devicon (MIT), tech-stack-icons (MIT), developer-icons (MIT; the last two suggested 2026-12-05), and Simple Icons (CC0), merged to one logo per brand. Apache's logo page needs written approval for uses other than referring to a project, so Apache logos come from these packages. Every logo records its source, license, and a trademark notice. Logos whose brand terms forbid this use are left out and listed as excluded.
   - Logos are imported unmodified, like the cloud icons. The importer, `npm run import:tech-icons`, writes a generated catalog with domain categories, aliases ("postgres", "pg", "psql"), and keywords. `check:icons` verifies counts, files, and licenses.
   - A **Tech** library tab (or a fourth provider in Cloud) with domain chips: Databases, Data & streaming, Observability, AI & ML, DevOps, CI/CD, Languages & frameworks, Security & identity, SaaS. Search covers aliases.
   - Loaded on first use, in chunks per domain, so the first-load budget doesn't change. Label matching (icons for labels) and imports from Mermaid, PlantUML, and Terraform can use tech logos only when a setting allows it, since templates stay logo-free by default.
   - Settings → About lists every source and license, and states that the logos are trademarks of their owners and that their use implies no endorsement.

## Part D: Templates

Each template is editable, uses the core shapes and official icons, sits in frames where it has stages, and is checked to open cleanly in a smoke test.

1. **Diagram starters:** flowchart, swimlane process, sequence, ERD, class diagram, state machine, C4 (context, container, and component, as three frames), mind map, org chart, and network topology.
2. **Planning and workshop boards:** architecture decision record, incident timeline and postmortem, threat model (STRIDE), sprint and kanban board, user story map, retro, and SWOT.
3. **More cloud starters,** to balance the clouds at about 10 each:
   - Google Cloud: data platform, ML pipeline, hybrid connectivity, multi-region serving, and IAM landing zone.
   - Azure: landing zone, AI search assistant, API platform, data lakehouse, and disaster recovery.
   - AWS: multi-tenant SaaS, zero-trust access, and cost-optimized batch.
4. **Kubernetes and platform:** cluster anatomy, GitOps delivery, service mesh, and observability stack.
5. **Template gallery:** a full-screen browser with large previews, filters (cloud, diagram type, purpose), a preview of the frame structure, and "Use template" in a new board or the current one. It replaces the narrow Templates tab list, and the tab links to it.

## Part E: Looks, UI, and UX

The biggest part of this plan. Every change is tested in all six themes, both densities, and reduced motion.

1. **Visual design pass.** One refined system across every surface:
   - **Type scale:** five steps, tighter headings, and tabular numbers where counts appear.
   - **Elevation:** three levels with consistent shadows and borders per theme; panels float over the canvas with soft depth.
   - **Spacing:** a 4 px rhythm, aligned control heights, and consistent paddings in menus, dialogs, and tiles.
   - **Iconography:** one stroke weight and size grid for UI icons.
   - **Color:** quieter surfaces with accent used sparingly for primary actions, selection, and focus. Semantic tokens for success, warning, and danger in every theme.
   - **Motion:** short, purposeful transitions (panel slide, menu scale, dialog fade) on shared easing tokens. None under reduced motion.
2. **Canvas presentation.**
   - Canvas backgrounds: dot grid, line grid, blueprint, and paper texture, all tuned per theme.
   - A selection halo and hover outline in the accent color.
   - Engine toolbar and properties panel restyled through CSS variables to match Forgeboard's panels: radius, shadow, spacing, and active states.
   - A floating zoom HUD with zoom-to-fit, plus an optional minimap.
3. **Library redesign.**
   - Larger, cleaner tiles with a hover lift, the full name on hover, and a drag ghost that previews the inserted size.
   - A collapsible left rail of section icons, so long sections are one click away.
   - Search with highlighted matches, grouped results (icons, shapes, templates, commands), recent searches, and a "no results" suggestion.
   - A pinned "Favorites" strip at the top across all tabs.
4. **Header and navigation.**
   - A cleaner header with grouped actions, a board title you can edit in place, and a breadcrumb for frames when presenting or zoomed into one.
   - A frame navigator: a slim list of frames with thumbnails to jump between, reorder, and rename. It also sets presentation order.
5. **Contextual toolbars.** One floating toolbar for the selection that adapts by kind. It holds only Forgeboard actions, beside the engine's own controls:
   - **Icon:** replace, label, size, and swap.
   - **Shape:** quick connect, convert to another shape, and add a note.
   - **Multiple:** auto-layout, wrap in a boundary, and save to the library.
   - **Frame:** present from here, export, and rename.
6. **Onboarding and empty states.**
   - A first-run tour of three short steps (library, palette, export), which can be skipped and replayed from Settings.
   - Richer empty states with a template carousel and "start from text".
   - Inline tips that appear once, such as "Hold Shift to wrap with a boundary".
7. **Feedback and status.**
   - Redesigned toasts with an icon, an action button (Undo, View, Open), and stacking.
   - Progress for long work: imports, exports, and auto-layout.
   - Save status with the time of the last save and a hover detail.
8. **Dialogs and menus.**
   - Consistent dialog layout: a header with an icon, a scrollable body, and a sticky footer.
   - Keyboard hints in menus.
   - Destructive actions use a clear confirmation with the item name.
9. **Small screens and touch.**
   - A tablet layout with a bottom sheet for the library, larger hit targets, and a compact header.
   - Pinch and pan untouched.
   - Phones get view, present, and light edits, without the full panel set.
10. **Personalization.**
    - Saved workspace layouts: library open or closed, panel width, and minimap.
    - Optional "focus mode", which hides all Forgeboard chrome except a floating command button.

## Part F: Quality and supporting work

1. **On-demand packs.** A pack registry that loads catalogs and shape sets on first use. Packs are cached by the service worker. It keeps the first-load budget, which is tightened as the main bundle shrinks.
2. **Visual regression tests.** Playwright screenshots of key surfaces in two themes, compared in CI with a small threshold.
3. **Template and shape checks.**
   - Every template opens, has no overlapping elements beyond tolerance, and uses only known icons.
   - Every shape has metadata and connection points.
4. **Refactors that make the above easier.**
   - Split `LibraryPanel.tsx` (~540 lines) into tab components.
   - Move shared tile and section pieces to `ui.tsx`.
   - Keep `Studio.tsx` as composition only.

## Delivery batches

Each batch is a minor release with a CHANGELOG entry and a tag, released only when every check passes.

1. **Done in v0.10.0. Design foundations:** E1 visual design pass, E2 canvas presentation, E7 feedback and status, E8 dialogs and menus, F2 visual regression tests. Look and feel first, so later batches build on it.
2. **Done in v0.11.0. Core shapes:** B1–B4 core shape set, metadata, label-aware parts, and the Classic section. F3 shape checks, and F4 split of the library panel.
3. **Done in v0.12.0. Library and templates UX:** E3 library redesign, D5 template gallery, and D1 diagram starters. Section jumps are a chip row rather than a left rail. The cross-tab favorites strip moves to batch 4, where the pack registry makes non-icon favorites possible.
4. **Done in v0.13.0. Icon packs:** F1 pack registry, C1 Kubernetes, C2 generic icons, and C3 technology logos, including AI labs, their products, and their APIs (labeled placeholders where no logo can be bundled). From C6, packs are remembered and tiles show their pack and license. Recoloring generic icons, "similar icons" in Replace, and the cross-tab favorites strip move to batch 10. C4 is covered by the drawn network shapes. For C5, Alibaba Cloud's logo is in the tech pack, and the other clouds wait for C7's brand-kit sourcing.
5. **Done in v0.14.0. Software and AI technology catalog:** C7, with 1,327 logos merged from CNCF artwork, devicon, tech-stack-icons, developer-icons, and Simple Icons. Letting label matching and imports use tech logos (behind a setting) moves to batch 7, alongside text to diagram.
6. **Done in v0.15.0. Layout and connect:** A1 auto-layout (ELK, loaded on first use), A4 quick connect, E5 contextual toolbars, and A5 numbered steps. Quick connect handles appear on the selected shape rather than on hover, and add a connected copy. Picking a library item from a handle moves to batch 10. The shape toolbar covers rectangles, ellipses, and diamonds.
7. **Done in v0.16.0. Generators:** A2 text to diagram and A3 diagram generators (sequence, ERD, table, mind map, timeline) in one Generate dialog with a live preview. Names resolve to cloud icons, generic concept icons, and (with Settings → Library → Match tech logos, on by default) tech logos. Infrastructure imports use tech logos too. The mind map has balanced and right-hand layouts; a radial layout was left out.
8. **Done in v0.17.0. More templates:** D2 planning boards (7), D3 cloud starters (now 15 AWS, 9 Google Cloud, 9 Azure), and D4 Kubernetes and platform (4, with Kubernetes icons and tech logos embedded on insert). The gallery gains Planning and Platform groups.
9. **Done in v0.18.0. Navigation, onboarding, and notes:** E4 frame navigator (thumbnails, jump, reorder that sets presentation and PDF order, rename); the board title already renamed in place. E6 first-run tour (replay in Settings → Behavior), an empty state with "Start from text" and a template carousel, and one-time tips. A6 sticky notes in five colors, tag chips, and callouts whose pointer stays bound to the target. A7 find and replace (⌘F) across labels and frame names, with match case and whole word. A frame breadcrumb while zoomed in was left out; the presentation already shows the frame title.
10. **Done in v0.19.0. Reach and polish:** E9: on phones and touch tablets the library is a bottom sheet that starts closed, and the empty state fits narrow screens. Phones keep the full editor rather than a view-only subset. E10: the library's width (drag or arrow keys on its edge) and open state are remembered, and focus mode (⌘.) hides the chrome. A8: diagram hygiene in the review panel flags overlaps, loose arrows, unlabeled arrows, off-grid shapes, and odd icon sizes, with one-click fixes. A9: an image export dialog covers whole board, selection, or one frame; PNG at 1×, 2×, or 4×; SVG with embedded fonts; transparent and dark backgrounds; plus "Copy as SVG". Carried over: generic icons can be recolored from the selection toolbar, and Replace shows similar icons (the same service on other clouds, then its category). Left out: the cross-tab favorites strip (favorites stay in the Cloud tab) and picking a library item from a quick-connect handle (the handle adds a connected copy).

## Decisions (2026-12-05)

- **Auto-layout:** ELK, loaded on first use.
- **Technology logos:** a curated set with trademark notes, kept out of templates by default (batch 4), then the broad software and AI catalog (C7, batch 5), with the same trademark notes and source/license records.
- **Classic shapes:** hidden by default behind a setting; existing boards are unaffected.
- **Phones:** view, present, and text edits.

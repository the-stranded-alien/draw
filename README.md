# Forgeboard

Forgeboard is a browser-only studio for cloud and system architecture diagrams. It's a static site: no backend, accounts, or server-side storage. Boards and preferences stay on the device unless you export a file.

## What's inside

- **Command palette** (⌘K): run any action, switch boards, change theme or accent, and insert any icon or template.
- **Library panel** (/ to search, ⌘\ to toggle). Drag any item onto the canvas, or click to place it at the center of the view.
  - **Cloud:** 1,236 official icons: 344 from AWS, 249 from Google Cloud, and 643 from Azure. Switch provider and filter by category, and search all three at once by name or abbreviation (S3, AKS, GKE…). Each provider has its own boundaries (for example, VPC, resource group, or project), and a boundary wraps the current selection. Favorites and recently used icons work across providers.
  - **Shapes:** 79 core shapes across flowchart, system design, UML, C4, network, data, wireframe, and annotations, searchable by purpose (“redis”, “cron”), plus your own saved selections. The earlier drawings are under Settings → Library → Classic shapes.
  - **Templates:** 128 templates grouped by use: architecture (for AWS, Google Cloud, and Azure), AI and data, software design, process, planning, security, and system design interviews, plus layouts. Each new template ends with a hint on what to fill in. Starters are placed beside existing work.
  - **Styles:** one-click shape styles, provider color palettes, and connector presets (request, async, dependency, data stream…). They restyle the selection, or set the defaults for new shapes.
- **Appearance:** seven themes (System, Light, Paper, Arctic, Dark, Midnight, Carbon), seven accent colors or any custom color (adjusted per theme to keep AA contrast), sharp or rounded corners, compact or comfortable density, and reduced motion. Share a theme as a JSON file (Settings → Appearance → Theme file).
- **Settings** (⌘,): canvas defaults (font, arrow type, stroke width, background, grid, snap), library defaults (provider, icon size, labels), and behavior options. Each section has a reset button.
- **Canvas styles:** Precise (clean lines, sans-serif text, elbow arrows) or Sketch (hand-drawn). Applies to new shapes and inserted items.
- **Boards:** the board gallery (board menu → All boards) shows thumbnails with search, sort, tags, and "New from template". Boards autosave to IndexedDB with a localStorage fallback.
- **Version history:** automatic versions every few minutes plus named versions you save; preview and restore any of them (restoring keeps the current board as a version).
- **Saved library:** save any selection, then rename, file into folders, reorder, and export or import it as a `.forgeboard-library` file (Shapes → Manage).
- **Auto-layout** (⌘K → "Auto-layout", or Tidy on a selection): left to right, top to bottom, tree, or grid, keeping groups and boundaries together. One undoable step.
- **Quick connect and the selection toolbar:** select a shape for + handles that add a connected shape, plus convert, note, and number-the-flow actions. Several items get Tidy, Wrap, and Save; a frame gets Present from here, Export, and Rename.
- **Generate a diagram** (⌘K → "Text to diagram"): type `User -> [ALB] -> [ECS: api] -> [RDS: db]` and get a connected diagram with official icons, or generate a sequence diagram, an ER diagram from SQL, a table from CSV, a mind map from an outline, or a timeline, with a live preview.
- **Thousands of icons:** every AWS service, resource, and general icon; Azure and Google Cloud; about 1,800 tech logos; about 1,400 generic concepts; Kubernetes; and your own SVG or PNG files. Hover any icon for a large preview.
- **Board kits and your own styles:** restyle a whole board in one click, with a live preview; save and share a house style.
- **One search for everything:** results from every cloud, icon pack, shape, template, and style, with the most-used items first.
- **Favorites and recents** pinned at the top of each library tab.
- **Image export:** whole board, selection, or one frame; PNG at 1×/2×/4× or SVG with embedded fonts; transparent or dark.
- **Diagram hygiene:** the review panel flags overlaps, loose arrows, and odd icon sizes, with one-click fixes.
- **Focus mode** (⌘.) and a resizable library that remembers its width.
- **Find and replace** (⌘F): rename text across every label and frame name at once.
- **Frames panel** (More → Frames): thumbnails to jump between frames, rename them, and set the presentation order.
- **Sticky notes, tags, and callouts** (⌘K): callouts stay attached to the shape they point at.
- **Numbered steps** (⌘K → "Add numbered step"): badges renumber when one is removed.
- **Icon toolbar:** select a cloud icon to replace it, show or hide its label, resize it (S/M/L), or switch to its equivalent on another cloud.
- **Restyle a board** (View → Apply … style to this board): brings existing shapes, text, and arrows in line with the current Precise or Sketch style, in one undoable step.
- **Present** (More → Present, or ⌘K): steps through frames full screen in reading order. Arrow keys, Space, Home/End navigate, L toggles the laser pointer, and Esc exits.
- **Frames as PDF or ZIP** (Export menu): one page per frame, with an optional legend panel and title block (board name, page, author, date). Light or dark pages.
- **Insert legend** (More menu): lists the cloud icons and connector styles used on the board.
- **Swap provider** (⌘K → "Swap icons to…"): turns AWS icons into their Azure or Google Cloud equivalents (and back) for the selection or the whole board, in one undoable step. Icons with no equivalent stay put and are listed.
- **Icon packs** (library → Icons): 1,327 tech logos (AI labs, their products and APIs, Apache and CNCF projects, databases, observability, DevOps, languages, security, and SaaS), plus 41 Kubernetes icons and 115 generic concept icons. Logos are trademarks of their owners; see Settings → About.
- **Templates:** a gallery of diagram starters (flowchart, sequence, ERD, class, state, C4 with frames, mind map, org chart, network), planning boards (ADR, incident postmortem, STRIDE threat model, sprint board, story map, retro, SWOT), Kubernetes and platform diagrams (cluster anatomy, GitOps, service mesh, observability), cloud architectures, layouts, and whiteboards. Use one on the current board or start a new board from it.
- **Canvas extras:** dot-grid and blueprint backdrops (View → Backdrop), a minimap, and zoom to fit in the canvas corner.
- **Works offline:** install it as an app from the browser. After the first visit the app opens without a connection; icons are cached as you use them.
- **Accessible:** checked with axe on every theme in CI. Library tiles work from the keyboard (↓ from search, arrow keys between tiles), and inserts and style changes are announced to screen readers.
- **More menu:** architecture review with general, AWS, Google Cloud, and Azure checks grouped by provider, and drafting with the browser's on-device AI model where available.

## Import and export

- Import (board menu or ⌘O): Forgeboard files, diagrams.net `.drawio`/XML, Mermaid `.mmd`, PlantUML `.puml`, Terraform `.tf` (AWS, Azure, and Google Cloud providers), CloudFormation JSON/YAML, Azure ARM JSON and Bicep `.bicep`, Google Cloud Deployment Manager YAML, and Kubernetes YAML. Common resources on all three clouds get matching service icons. Imports report what was recognized and what was simplified.
- Export: PNG (download or clipboard), SVG, a read-only HTML page, a `.forgeboard` file (⌘S), diagrams.net, Mermaid, and PlantUML.
- Settings → Data & backup: download or restore a backup of every board and preference. Importing a backup adds copies; it never overwrites.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export to out/
npm run lint
npm test         # unit tests
npm run test:e2e # smoke, accessibility, offline, and load-budget tests against out/
npm run check:icons        # every bundled cloud SVG has exactly one catalog entry
npm run import:cloud-icons -- --azure <dir> --gcp-core <dir> --gcp-category <dir> --gcp-legacy <dir>   # refresh Azure/GCP packs
```

## Licensing

Third-party licenses and the AWS, Google Cloud, and Azure icon usage terms are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The file is also served as `/third-party-notices.txt` and linked from Settings → About.

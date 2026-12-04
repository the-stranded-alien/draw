# Forgeboard: next enhancements

Status: done. Batches 1–7 shipped as v0.3.0–v0.9.0 (2026-12-05). Versions and changes are in CHANGELOG.md.

## Where things stand

Delivered so far:

- **Shell rebuild (plan 1):** Forgeboard-owned header, docked library, board menu, Precise and Sketch canvas styles, and no engine branding.
- **Multi-cloud and polish (plan 2):**
  - 1,236 official icons: 344 AWS, 643 Azure, 249 Google Cloud.
  - Per-provider boundaries, and 20 starters across three clouds.
  - 7 themes and 7 accents, corners, density, and motion settings.
  - A seven-section Settings dialog, a Styles tab, and the ⌘K command palette.

Known gaps from plan 2:

- Changing the canvas style doesn't restyle existing shapes.
- Imported files only get AWS icons.
- No automated tests; verification so far is lint, types, `check:icons`, the build, and manual browser checks.
- The static export is 32 MB, and every icon catalog loads up front.
- `Studio.tsx` (~430 lines) and `commands.tsx` hold a lot of logic and two `exhaustive-deps` suppressions.

Product constraints don't change: static export, browser-only, no accounts, servers, or telemetry.

## Priorities

### P0: Make it safe to keep changing

1. **Tests**
   - Vitest unit tests for the pure modules:
     - `cloudIcons` search ranking and categories
     - `stylePresets` application, using a fake API
     - `preferences` settings migration and validation
     - backup merge in `localWorkspace`
     - `review` rules
     - import parsers in `diagramFormats`
   - Playwright smoke tests against `next build` output:
     - load the app
     - insert an icon from each provider
     - apply a style preset
     - run a palette command
     - switch theme
     - export SVG
     - reload, and check the board persisted
2. **CI gate.** The deploy workflow runs lint, `tsc`, `check:icons`, unit tests, smoke tests, and the build, and doesn't publish if any fail.
3. **Refactor the shell**
   - Split `Studio.tsx` into hooks: `useInsert`, `useShortcuts`, `useLibraryState`, `useCanvasView`.
   - Move `commands.tsx` to stable callbacks, so the lint suppressions go away.
   - Move `awsIconCatalog.json` and `awsServiceIcons.ts` into `lib/cloudIcons/` so all three providers share one layout.

### P1: Finish multi-cloud

4. **Multi-cloud imports**
   - Terraform: map `azurerm_*` and `google_*` resources to icons, alongside `aws_*`.
   - Import Bicep/ARM JSON and Google Deployment Manager YAML.
   - Label matching for Azure and Google Cloud, so plain "Cosmos DB" or "BigQuery" boxes get icons in imports and AI drafts.
5. **Swap provider.** Select icons and choose "Swap to Azure" or "Swap to Google Cloud". An equivalence table maps between providers (EC2 ↔ Virtual Machine ↔ Compute Engine, S3 ↔ Storage Account ↔ Cloud Storage, and so on). Icons with no match are left in place and reported.
6. **Multi-cloud architecture review.** Add Azure and Google Cloud rules (for example: public IP without NSG, single-zone database, no Key Vault/Secret Manager) next to the AWS rules. Group findings by provider.

### P2: Editing and workflow

7. **Restyle board.** "Apply canvas style to this board" in the View menu and the palette. It rewrites roughness, fonts, and arrow type, re-measures bound text, and can be undone in one step.
8. **Icon context actions.** A right-click or toolbar chip on a selected cloud icon offers:
   - Replace icon
   - Toggle label
   - Resize S/M/L
   - Find equivalent in another cloud
9. **Library management**
   - Name and rename saved items inline.
   - Organize saved items into folders.
   - Export and import a library file (`.forgeboard-library`).
   - Drag reorder.
10. **Version history.** Replace the single "Restore previous version" action with a timeline dialog that shows thumbnails of each snapshot, with preview and restore. Add named checkpoints ("Save version…").
11. **Board gallery.** Add a home view with board thumbnails, search, sort (recent, name), tags, and a "New from template" entry point.

### P3: Presentation and output

12. **Presentation mode.** Step through frames full screen with keyboard navigation and a laser pointer.
13. **Multi-frame export.** Export all frames as a PDF, or as numbered PNGs in a ZIP. Optional legend and title block (board name, date, author field).
14. **Diagram legend generator.** Insert a legend listing the icons and connector styles used on the board.

### P4: Personalization and reach

15. **Custom accent and theme editor.** Pick any accent color; Forgeboard computes the light and dark variants and enforces 4.5:1 contrast. Optionally import and export themes as JSON.
16. **Accessibility audit.** Run axe in the smoke tests, give library tiles and dialogs full keyboard paths, and announce inserts and style changes to screen readers. Audit text contrast for every accent on Paper and Arctic (a known gap from plan 2).
17. **Installable offline app.** Add a web app manifest and a service worker that caches the app shell. Icons are cached on first use, so the icon packs don't bloat the initial download.
18. **Load performance.**
    - Code-split the provider catalogs: load Azure and Google Cloud JSON when first selected or searched.
    - Virtualize long icon grids.
    - Measure first load before and after, and set a budget.

## Delivery batches

1. **Tests, CI gate, and shell refactor** (P0, items 1–3). Done in v0.3.0.
2. **Multi-cloud imports and label matching** (item 4). Done in v0.4.0.
3. **Swap provider and multi-cloud review** (items 5–6). Done in v0.5.0.
4. **Restyle board and icon context actions** (items 7–8). Done in v0.6.0.
5. **Library management, version history, and board gallery** (items 9–11). Done in v0.7.0.
6. **Presentation, multi-frame export, and legend** (items 12–14). Done in v0.8.0.
7. **Theme editor, accessibility audit, offline app, and load performance** (items 15–18). Done in v0.9.0.
   - Catalog code-splitting was measured and deferred. Google Cloud and Azure catalogs are 18 KB gzipped, under 2% of first-load script. Splitting them would make a dozen synchronous lookups async. Chunked icon grids cut the real cost instead: 116 → 24 icon requests on first load, and 650 → 39 tiles mounted when switching to Azure.
   - Budgets enforced in CI: under 3.3 MB of uncompressed script and at most 40 icon images on first load.

Each batch ships with tests for what it adds, a passing CI gate, updated docs, and browser checks at desktop and phone widths in a light and a dark theme.

## Open questions

- **Swap provider:** decided: replace outright, as one undoable step.
- **Board gallery:** decided: one click away (board menu, ⌘K), not the start screen.
- **Offline app:** is it worth the service-worker complexity, given GitHub Pages hosting? The alternative is a downloadable single-file HTML build.

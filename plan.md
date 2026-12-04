# Forgeboard: plan 4, more to draw with and a better studio

Status: proposed (2026-12-05). Follows v0.9.0. Earlier plans and their results are in CHANGELOG.md.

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
4. **Network and on-premises equipment** from an openly licensed topology set, if one with suitable terms is found. Otherwise the drawn network shapes from Part B cover this.
5. **Possible further clouds:** Oracle Cloud, IBM Cloud, and Alibaba Cloud, each only if its published terms allow redistribution in a diagramming tool. Licensing review happens before any import work.
6. **Icon quality of life:**
   - A recolor option for monochrome generic icons only; official cloud icons are never recolored.
   - Larger hover previews with the full name and pack.
   - "Similar icons" in the Replace dialog.
   - Pinned packs in the library.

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

1. **v0.10.0, design foundations:** E1 visual design pass, E2 canvas presentation, E7 feedback and status, E8 dialogs and menus, F2 visual regression tests. Look and feel first, so later batches build on it.
2. **v0.11.0, core shapes:** B1–B4 core shape set, metadata, label-aware parts, and the Classic section. F3 shape checks, and F4 split of the library panel.
3. **v0.12.0, library and templates UX:** E3 library redesign, D5 template gallery, and D1 diagram starters.
4. **v0.13.0, icon packs:** F1 pack registry, C1 Kubernetes, C2 generic icons, C3 technology logos, and C6 icon quality of life. C4 and C5 follow if their terms allow.
5. **v0.14.0, layout and connect:** A1 auto-layout, A4 quick connect, E5 contextual toolbars, and A5 numbered steps.
6. **v0.15.0, generators:** A2 text to diagram and A3 diagram generators (sequence, ERD, table, mind map, timeline).
7. **v0.16.0, more templates:** D2 planning boards, D3 cloud starters, and D4 Kubernetes and platform.
8. **v0.17.0, navigation and onboarding:** E4 header and frame navigator, E6 onboarding and empty states, A6 sticky notes and callouts, A7 search and replace.
9. **v0.18.0, reach and polish:** E9 small screens and touch, E10 personalization, A8 diagram lint, and A9 export upgrades.

## Open questions

- **Auto-layout engine:** ELK gives better layered layouts with orthogonal edges but is about 1 MB, loaded on demand. dagre is about 60 KB but plainer. Recommendation: ELK, loaded on first use.
- **Technology logos:** include them, or leave them to users' own libraries? Recommendation: include a curated set with trademark notes, off by default in templates.
- **Classic shapes:** keep them visible for one release, or hide them right away behind a setting? Recommendation: hidden by default, with existing boards unaffected.
- **Phone support:** view and present only, or light editing too? Recommendation: view, present, and text edits.

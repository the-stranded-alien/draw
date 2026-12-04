# Forgeboard: UI overhaul delivery and remaining priorities

## Product constraints

Forgeboard stays a static, browser-only application. Diagrams, libraries, preferences, settings, and optional AI stay on the user's device. Do not introduce accounts, hosted storage, telemetry, server APIs, or tools that require a backend.

## Delivery progress

- **Batch 1 complete:** Added the Forgeboard visual shell and unified the tools and reusable component library under one Workspace control. The standalone Excalidraw Library button is hidden, and the bundled components remain searchable and insertable from the new Library tab. Production static export builds successfully.
- **Batch 2 complete:** Kept the complete offline AWS pack first, and added an on-demand service detail card with category, common search terms, bundled artwork path, pack release, and a direct insert action. Existing category filtering, aliases, favorites, recents, and source links remain available.
- **Batch 3 complete:** Added a contextual inspector to the canvas action strip. It tracks selection changes and applies fill, stroke, line width, and opacity to one or more selected elements.
- **Batch 4 complete:** Added a compact View menu with grid toggle, four canvas backgrounds, zoom presets, and fit-to-diagram. These controls update the local editor state.
- **Batch 5 complete:** Refreshed AWS starter cards with diagram previews and added Settings/About with package version, theme control, local save and storage details, workspace backup actions, AWS pack source/release, and keyboard shortcuts.
- **Batch 6 complete:** Added a searchable command list for workspace tools and actions, with keyboard execution and narrow-screen layout support.
- **Batch 7 complete:** Added an orthogonal connector action for two selected shapes, with an optional editable relationship label and clear validation feedback.
- **Batch 8 complete:** Merged previously saved Excalidraw library items into the unified searchable component library and kept updates synchronized locally.
- **Batch 9 complete:** Added a first-run guide with direct entry points to AWS services and architecture starters, plus a blank-canvas option. Dismissal is stored only in local browser storage.
- **Batch 10 complete:** Added smart object snapping to the View menu alongside grid, backgrounds, zoom, and fit controls.
- **Batch 11 complete:** Added a grouped Draw menu for select, rectangle, ellipse, diamond, arrow, text, frame, and pan tools.
- **Batch 12 complete:** Bound orthogonal connectors to the selected shapes so they stay attached when moved; relationship labels now belong to the connector.
- **Batch 13 complete:** Added a named frame action around selected shapes, with sizing based on selection bounds.
- **Batch 14 complete:** Added Escape dismissal and contained Tab/Shift+Tab navigation to the first-run guide.
- **Batch 15 complete:** Added a coordinated dark palette for the toolbar, panels, menus, cards, inspector, settings, and onboarding.
- **Batch 16 complete:** Added reusable Multi-AZ VPC boundary and presentation/application/data swimlane layouts.
- **Batch 17 complete:** Added start/end arrowhead controls for selected connectors in the contextual inspector.
- **Batch 18 complete:** Added browser offscreen-rendering hints to the AWS, starter, and component card grids; AWS icon images remain lazy-loaded.
- **Next:** Profile responsiveness on very large diagrams and finish final accessibility polish.

The first 10 implementation batches established the AWS icon pack and starters, local boards and backups, format import/export, local review, and basic layout tools. The next phase should make the whole workspace feel polished and configurable while keeping AWS architecture diagrams a first-class use case. Take interaction cues from Excalidraw and diagrams.net, but give Forgeboard its own visual identity and workflows.

## 1. **Delivered in batches 1 and 15.** Redesign the visual system and app shell

Replace the current plain-looking app chrome with a cohesive visual system: stronger hierarchy, purposeful color, refined typography, consistent spacing, clear grouping, useful iconography, and polished hover, focus, selected, loading, empty, and error states. Rework the toolbar, panels, cards, menus, and dialogs as one system. Make the workspace feel like a professional engineering studio while keeping the canvas easy to read. Provide distinct light and dark palettes and a restrained default canvas treatment.

**Outcome:** The application has a memorable, finished visual identity instead of feeling like an unstyled editor wrapper.

## 2. Combine Tools and Library into one workspace panel

Replace the separate Tools and Excalidraw Library entry points with one clearly named workspace control and one searchable panel. Organize the panel into useful sections such as AWS icons, other components, starters, boards, review, arrange, and local AI. Add panel navigation, a single search or command field, and consistent ways to insert items. Remove the standalone Excalidraw Library button from the editor UI; bring its reusable items into the combined component library so they remain available in one place.

**Outcome:** Users find every reusable asset and engineering tool in one predictable place without duplicate library controls.

## 3. **Delivered in batch 2.** Make the AWS library the centerpiece

Keep the official AWS service pack first in the unified panel and make its 344 bundled service, category, and boundary icons easy to browse. Add polished category navigation, clear icon cards, previews, service aliases, favorite/recent filters, and a useful detail state with source and release information. Make icon insertion obvious and fast, and keep the AWS pack current as AWS publishes releases. Preserve the original AWS artwork and use terms.

**Outcome:** AWS diagrams remain the strongest and most visible part of Forgeboard while the broader component library grows around them.

## 4. **Delivered in batches 3 and 11.** Build a more useful drawing toolbar

Redesign the canvas toolbar around common engineering work: select, hand/pan, shapes, text, connectors, frames, and diagram-specific tools. Add grouped tool menus with clear labels and keyboard shortcuts. Keep the main toolbar compact, make secondary options easy to discover, and expose the active tool and its options visibly. Include common flowchart, system design, cloud, network, and container shapes without crowding the canvas.

**Outcome:** Users can build and edit engineering diagrams directly from a clear, efficient tool strip.

## 5. **Delivered in batches 3 and 17.** Add a contextual properties inspector

When one or more elements are selected, offer a focused inspector for fill and stroke color, line width and style, opacity, text, font size, alignment, arrowheads, dimensions, position, grouping, locking, and ordering. Show only relevant controls for the selected element type. Include useful presets for AWS boundaries and engineering diagrams, and keep all settings editable on the canvas.

**Outcome:** Common styling and layout changes are easy to make without hunting through menus.

## 6. **Started in batch 7.** Improve connectors and structured diagram editing

Add reliable connection points, orthogonal connector routing, clearer arrow labels, and easy endpoint changes. Improve frames, swimlanes, AWS region/account/VPC boundaries, subnet groupings, and diagram legends. Make it easier to arrange related nodes and connectors together. Draw interaction inspiration from diagrams.net's diagramming controls while keeping Forgeboard's canvas responsive and uncluttered.

**Outcome:** Complex architecture diagrams communicate flow, grouping, and ownership more clearly.

## 7. **Delivered in batches 4 and 10.** Give users more canvas and view options

Offer background and theme choices, optional grid and snap-to-grid, alignment guides, zoom presets, fit-to-content, zoom-to-selection, and clear controls for panning and resetting the view. Keep these options in a compact view menu and ensure exports follow the selected background and theme when appropriate.

**Outcome:** Users can tune the drawing surface for precise work, presentations, and different visual preferences.

## 8. **Delivered in batch 5.** Make starters and reusable patterns easier to apply

Refresh the starter gallery with visual previews, categories, search, and concise descriptions. Let users open a starter as a new board or place it beside existing work. Add insertable AWS patterns for common secure, resilient architectures, with labels and official icons. Make generic and cloud-specific reusable components easy to distinguish.

**Outcome:** Users can move from a blank page to a useful architecture quickly without risking current work.

## 9. **Delivered in batch 5.** Add a Settings and About area with version details

Add a local Settings/About view for theme and canvas preferences, keyboard shortcuts, autosave and local storage status, backup/restore, and library credits. Show the application name and version sourced from `package.json`, plus a build or release identifier when available at static build time. Include AWS icon source and release details, third-party notices, browser-local data information, and a clear control for managing local data. Keep this information available offline.

**Outcome:** Users can understand which version they are using, where assets came from, and how the browser stores their work.

## 10. **Partly delivered in batches 6, 9, and 14.** Finish responsive, accessible, and discoverable workflows

Add a command palette or command search for tools and actions, document shortcuts in context, improve keyboard navigation and focus states, and make panels work well on smaller screens. Add a concise first-run guide, empty states that explain what to do next, and polished confirmation and recovery messages. Check performance with the complete AWS pack and large diagrams, then verify the production static export and core workflows.

**Outcome:** The redesigned workspace is discoverable, accessible, responsive, and dependable for everyday engineering work.

## Suggested delivery batches

1. **Delivered in batches 1, 8, and 15.** Build the new visual system and app shell, add the coordinated dark palette, then combine Tools and Library into one panel and remove the standalone Excalidraw Library control while preserving saved library items.
2. **Delivered in batch 2.** Polish the AWS-first library inside the unified panel, preserving all bundled AWS icons, search, favorites, recents, and source details.
3. **Delivered in batches 3, 11, and 17.** Add contextual style and arrowhead controls, plus grouped drawing tools; continue with advanced tool options as needed.
4. **Partly delivered in batches 7, 10, 12, 13, and 16.** Add labeled, bound orthogonal connectors, smart object snapping, named frames, Multi-AZ VPC boundaries, and swimlanes; continue with endpoint adjustment and diagram structure. Canvas view options were delivered in batch 4.
5. **Delivered in batch 5.** Refresh the starter gallery and add Settings/About with application version and local-data details.
6. **Partly delivered in batches 6, 9, and 14.** Add the searchable command list, responsive layout, first-run guide, and modal focus handling; continue with large-diagram profiling and final accessibility polish.

## Remaining work

The core overhaul is implemented and pushed in focused batches. Profile rendering with very large diagrams and complete final accessibility polish before considering this roadmap complete.

Verify and push each focused batch. Keep every feature compatible with a static, client-side deployment.

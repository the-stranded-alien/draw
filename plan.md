# Forgeboard: next 10 client-side enhancements

Forgeboard is a static, browser-only engineering diagram application. Keep diagrams, imports, exports, preferences, and optional AI processing on the user's device. Do not add accounts, application servers, hosted storage, telemetry services, or features that require a backend.

The current baseline includes a bundled AWS icon library, AWS starter templates, local boards, browser-local architecture review and layout helpers, and initial import/export for diagrams.net, Excalidraw, Mermaid, PlantUML, and infrastructure files. The next work should deepen those capabilities while keeping AWS the most complete and polished library.

## 1. Keep AWS service coverage current and complete

Audit the bundled AWS architecture symbols against the latest official AWS icon release. Identify missing, renamed, duplicated, or retired service symbols; add new AWS services and boundaries promptly; and keep a repeatable inventory of service names, categories, source release, and local asset paths. Preserve the official artwork and usage terms.

**Outcome:** The app's most important icon collection stays current and broad as AWS evolves.

## 2. Polish AWS icon discovery and insertion

Improve AWS-specific search with aliases and common abbreviations, make category navigation work well with the full catalog, and add useful detail such as service name and category. Support keyboard navigation, visible selected/favorite states, and fast insertion of icons at the viewport center. Keep favorites and recently used items in local browser storage.

**Outcome:** Engineers can find and place the right AWS symbol quickly, even in a very large library.

## 3. Expand AWS architecture starters

Add editable, clearly labeled AWS patterns for multi-account foundations, multi-region recovery, private workloads, event-driven systems, data platforms, AI/ML workloads, and secure internet-facing applications. Use AWS symbols, regions, availability zones, VPCs, subnets, and trust boundaries where appropriate. Include brief assumptions and let each starter open as a separate local board.

**Outcome:** The AWS library supports real design reviews and common reference architectures, not only icon placement.

## 4. Add AWS-specific diagram conventions and reusable patterns

Provide convenient AWS boundary shapes, region and availability-zone containers, account labels, subnet groupings, and connectors with clear flow labels. Add reusable AWS pattern snippets that can be inserted into an existing scene and edited without replacing the current diagram.

**Outcome:** AWS diagrams communicate ownership, placement, and traffic flow consistently.

## 5. Improve format round-tripping and explain conversion limits

Strengthen diagrams.net, Excalidraw, Mermaid, and PlantUML import/export so common text, connectors, groups, labels, and layout survive round trips more reliably. Add clear import previews or summaries for unsupported elements, and preserve original source text locally when useful. Keep all conversion in the browser.

**Outcome:** Engineers can exchange editable diagrams with fewer surprises and understand what may change.

## 6. Make local projects and backups more dependable

Improve autosave feedback, restore points, board organization, and recovery after browser storage limits or interrupted edits. Add explicit local backup and restore for boards and preferences, with clear controls to export or delete stored data. Keep imported files and embedded assets in IndexedDB where appropriate.

**Outcome:** Users can safely manage larger bodies of work on one device without accounts or remote storage.

## 7. Strengthen local infrastructure-file views

Expand browser-side previews for Terraform, CloudFormation, and Kubernetes manifests. Show which constructs were recognized, map common resources to the bundled AWS symbols, and report unsupported or ambiguous constructs before creating a diagram. Never upload source files.

**Outcome:** Infrastructure files become useful diagram starting points while their interpretation remains transparent and local.

## 8. Make architecture review more useful and explainable

Extend deterministic checks for redundancy, public exposure, trust boundaries, missing labels, and likely single points of failure. Let users jump from each finding to related shapes, dismiss findings, and distinguish rule-based checks from optional AI suggestions. Keep checks local and describe them as review hints rather than guarantees.

**Outcome:** Teams can catch common diagram gaps during design discussions without a hosted analyzer.

## 9. Improve large-diagram editing and accessibility

Refine alignment, spacing, grouping, frames, swimlanes, legends, selection, zoom-to-selection, keyboard shortcuts, and command discovery. Make the icon panel and dialogs keyboard accessible, and keep editing responsive with large scenes and many bundled icons.

**Outcome:** Complex engineering diagrams stay readable and efficient to edit across input methods.

## 10. Expand other engineering libraries after AWS

Once AWS completeness and workflows are strong, add license-reviewed Azure and Google Cloud packs, followed by Kubernetes, networking, security, databases, observability, and CI/CD. Bundle assets locally, record each source and license, and use neutral editable symbols when official reusable artwork is unavailable. Keep optional browser-local AI generation and explanation as an enhancement that degrades gracefully when unsupported.

**Outcome:** Forgeboard grows into a broad engineering toolkit while AWS remains the first-class cloud library and no feature requires a server.

## Delivery order

Start with **1–4**: maintain AWS icon completeness, make the AWS catalog easy to use, and deepen AWS diagram patterns. Then improve interoperability and local project safety in **5–7**. Follow with review and editing quality in **8–9**. Begin broader non-AWS libraries in **10** after the AWS workflows are polished. Keep optional local AI within the browser-only constraint throughout.

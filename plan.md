# Forgeboard: next 10 client-side enhancements

Forgeboard is a static, browser-only engineering diagram application. Keep diagrams, imports, exports, preferences, and optional AI processing on the user's device. Do not add accounts, application servers, hosted storage, telemetry services, or features that require a backend.

The current baseline includes a bundled AWS icon library, AWS starter templates, local boards, browser-local architecture review and layout helpers, and initial import/export for diagrams.net, Excalidraw, Mermaid, PlantUML, and infrastructure files. The next work should deepen those capabilities while keeping AWS the most complete and polished library.

**Progress:** Batch 1 completed the AWS pack inventory/source metadata and improved icon discovery with common abbreviations, category labels, and local favorite/recent filters. The icon catalog integrity check reports 344 catalog entries matching 344 bundled SVG files. Continue through the remaining items in order, verifying the static production build and pushing each focused batch.

## 1. Keep AWS service coverage current and complete — batch 1 complete

The bundled icon pack was checked against AWS's official release page. AWS currently lists the July 31, 2026 package as its latest release and says it does not publish a Q4 package. The app now records the official package URL and release metadata in `src/lib/awsIconPack.ts`. `npm run check:aws-icons` verifies that catalog IDs and paths are unique, every entry has a matching local SVG, and every bundled SVG is in the catalog. Recheck the official AWS page for each future release and update the assets, catalog, metadata, and notice together.

**Outcome:** Current inventory and repeatable local checks are in place; keep them current as AWS publishes releases.

## 2. Polish AWS icon discovery and insertion — batch 1 complete

AWS search recognizes common abbreviations such as S3, EC2, EKS, SQS, IAM, and Bedrock. The picker offers all, favorites, and recent views, category labels, result counts, and keyboard-operable native controls. Insertion places the icon at the canvas viewport center. Favorites and recent items stay in browser storage. Further improvements can follow user feedback on search aliases and large-catalog navigation.

**Outcome:** Engineers can quickly search and place AWS symbols with locally persisted shortcuts.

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

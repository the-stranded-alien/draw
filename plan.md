# Forgeboard: next 10 client-side enhancements

Forgeboard is a static, browser-only engineering diagram application. Keep diagrams, imports, exports, preferences, and optional AI processing on the user's device. Do not add accounts, application servers, hosted storage, telemetry services, or features that require a backend.

The current baseline includes a bundled AWS icon library, AWS starter templates, local boards, browser-local architecture review and layout helpers, and initial import/export for diagrams.net, Excalidraw, Mermaid, PlantUML, and infrastructure files. The next work should deepen those capabilities while keeping AWS the most complete and polished library.

**Progress:** Batch 1 completed the AWS pack inventory/source metadata and improved icon discovery with common abbreviations, category labels, and local favorite/recent filters. Batch 2 added three AWS starter patterns and reusable labeled boundaries that can wrap selected elements. Batch 3 adds portable workspace backup/restore for boards, recovery snapshots, and local AWS icon preferences. The icon catalog integrity check reports 344 catalog entries matching 344 bundled SVG files. Continue through the remaining items in order, verifying the static production build and pushing each focused batch.

## 1. Keep AWS service coverage current and complete — batch 1 complete

The bundled icon pack was checked against AWS's official release page. AWS currently lists the July 31, 2026 package as its latest release and says it does not publish a Q4 package. The app now records the official package URL and release metadata in `src/lib/awsIconPack.ts`. `npm run check:aws-icons` verifies that catalog IDs and paths are unique, every entry has a matching local SVG, and every bundled SVG is in the catalog. Recheck the official AWS page for each future release and update the assets, catalog, metadata, and notice together.

**Outcome:** Current inventory and repeatable local checks are in place; keep them current as AWS publishes releases.

## 2. Polish AWS icon discovery and insertion — batch 1 complete

AWS search recognizes common abbreviations such as S3, EC2, EKS, SQS, IAM, and Bedrock. The picker offers all, favorites, and recent views, category labels, result counts, and keyboard-operable native controls. Insertion places the icon at the canvas viewport center. Favorites and recent items stay in browser storage. Further improvements can follow user feedback on search aliases and large-catalog navigation.

**Outcome:** Engineers can quickly search and place AWS symbols with locally persisted shortcuts.

## 3. Expand AWS architecture starters — batch 2 delivered

The starter library now includes secure serverless APIs, a Bedrock knowledge assistant pattern, and hybrid networking through a transit gateway alongside the existing app, event, data, multi-account, private VPC, EKS, CI/CD, and recovery examples. Starters can be searched and filtered by category. Continue refining AWS patterns for accuracy and add coverage based on common workload designs.

**Outcome:** The library now has 12 editable AWS patterns for common architecture reviews; continue expanding and validating them.

## 4. Add AWS-specific diagram conventions and reusable patterns — batch 2 delivered

Reusable account, region, VPC, availability-zone, public/private subnet, and security boundary shapes can be inserted into a scene. When shapes are selected, a boundary wraps them and is placed behind the selection. Continue with labeled connectors, route flow conventions, legends, and reusable architecture snippets.

**Outcome:** Core AWS boundaries are reusable and can wrap selected content; connector conventions and more snippets remain future work.

## 5. Improve format round-tripping and explain conversion limits

Strengthen diagrams.net, Excalidraw, Mermaid, and PlantUML import/export so common text, connectors, groups, labels, and layout survive round trips more reliably. Add clear import previews or summaries for unsupported elements, and preserve original source text locally when useful. Keep all conversion in the browser.

**Outcome:** Engineers can exchange editable diagrams with fewer surprises and understand what may change.

## 6. Make local projects and backups more dependable — batch 3 delivered

Boards and recovery snapshots can now be exported into a portable workspace JSON file with the active board and local AWS icon favorites/recent preferences. Import validates the backup, restores its preferences, and adds board copies under new local IDs without replacing existing boards. The app persists the current theme locally. Keep improving storage error feedback and add a clear local-data removal control.

**Outcome:** Users can back up, move, and restore local boards without accounts or remote storage.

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

Complete in batches: **1–2** establish AWS icon inventory and discoverability; the first delivery of **3–4** adds AWS patterns and reusable boundaries; **6** now includes portable backups. Next improve format interoperability in **5** and infrastructure-file views in **7**, then continue review and editing quality in **8–9**. Begin broader non-AWS libraries in **10** after the AWS workflows are polished. Keep optional local AI within the browser-only constraint throughout.

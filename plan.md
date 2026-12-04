# Forgeboard: next 10 client-side enhancements

Forgeboard is a static, browser-only engineering diagram application. Keep diagrams, imports, exports, preferences, and optional AI processing on the user's device. Do not add accounts, application servers, hosted storage, telemetry services, or features that require a backend.

The current baseline includes a bundled AWS icon library, AWS starter templates, local boards, browser-local architecture review and layout helpers, and initial import/export for diagrams.net, Excalidraw, Mermaid, PlantUML, and infrastructure files. The next work should deepen those capabilities while keeping AWS the most complete and polished library.

**Progress:** Batch 1 completed the AWS pack inventory/source metadata and improved icon discovery with common abbreviations, category labels, and local favorite/recent filters. Batch 2 added three AWS starter patterns and reusable labeled boundaries that can wrap selected elements. Batch 3 added portable workspace backup/restore for boards, recovery snapshots, and local AWS icon preferences. Batch 4 retains embedded images in diagrams.net import, explains common conversion limits, and reports recognized infrastructure resources and simplifications. Batch 5 adds targeted, clickable architecture review findings. Batch 6 adds full horizontal/vertical alignment and distribution, a ⌘K/Ctrl+K tools shortcut, and a focus-managed keyboard-operable dialog. Batch 7 adds official AWS service artwork to matching starter components. Batch 8 adds session-only dismissal and reset controls for review findings. Batch 9 places starter diagrams beside existing canvas content instead of overlapping it. Batch 10 maps common Terraform and CloudFormation AWS resources to bundled official icons. The icon catalog integrity check reports 344 catalog entries matching 344 bundled SVG files. Continue through the remaining items in order, verifying the static production build and pushing each focused batch.

## 1. Keep AWS service coverage current and complete — batch 1 complete

The bundled icon pack was checked against AWS's official release page. AWS currently lists the July 31, 2026 package as its latest release and says it does not publish a Q4 package. The app now records the official package URL and release metadata in `src/lib/awsIconPack.ts`. `npm run check:aws-icons` verifies that catalog IDs and paths are unique, every entry has a matching local SVG, and every bundled SVG is in the catalog. Recheck the official AWS page for each future release and update the assets, catalog, metadata, and notice together.

**Outcome:** Current inventory and repeatable local checks are in place; keep them current as AWS publishes releases.

## 2. Polish AWS icon discovery and insertion — batch 1 complete

AWS search recognizes common abbreviations such as S3, EC2, EKS, SQS, IAM, and Bedrock. The picker offers all, favorites, and recent views, category labels, result counts, and keyboard-operable native controls. Insertion places the icon at the canvas viewport center. Favorites and recent items stay in browser storage. Further improvements can follow user feedback on search aliases and large-catalog navigation.

**Outcome:** Engineers can quickly search and place AWS symbols with locally persisted shortcuts.

## 3. Expand AWS architecture starters — batches 2 and 7 delivered

The starter library now includes secure serverless APIs, a Bedrock knowledge assistant pattern, and hybrid networking through a transit gateway alongside the existing app, event, data, multi-account, private VPC, EKS, CI/CD, and recovery examples. Matching service components show the bundled official AWS SVG artwork. Starters can be searched and filtered by category, and new patterns are placed beside existing canvas content instead of overlapping it. Continue refining AWS patterns for accuracy and add coverage based on common workload designs.

**Outcome:** The library now has 12 editable AWS patterns with matching official service icons for common architecture reviews; continue expanding and validating them.

## 4. Add AWS-specific diagram conventions and reusable patterns — batch 2 delivered

Reusable account, region, VPC, availability-zone, public/private subnet, and security boundary shapes can be inserted into a scene. When shapes are selected, a boundary wraps them and is placed behind the selection. Continue with labeled connectors, route flow conventions, legends, and reusable architecture snippets.

**Outcome:** Core AWS boundaries are reusable and can wrap selected content; connector conventions and more snippets remain future work.

## 5. Improve format round-tripping and explain conversion limits — batch 4 delivered

diagrams.net import now restores embedded image assets and the importer reports when group hierarchy or styling may be simplified. Mermaid and PlantUML imports also explain that unsupported syntax or layout directives can be simplified. Continue improving connector geometry, groups, labels, and layout preservation, and consider keeping the original source file alongside a board.

**Outcome:** Common embedded images survive diagrams.net round trips and import limitations are visible; broader fidelity work remains.

## 6. Make local projects and backups more dependable — batch 3 delivered

Boards and recovery snapshots can now be exported into a portable workspace JSON file with the active board and local AWS icon favorites/recent preferences. Import validates the backup, restores its preferences, and adds board copies under new local IDs without replacing existing boards. The app persists the current theme locally. Keep improving storage error feedback and add a clear local-data removal control.

**Outcome:** Users can back up, move, and restore local boards without accounts or remote storage.

## 7. Strengthen local infrastructure-file views — batch 4 delivered

Terraform, CloudFormation, and Kubernetes imports now report the recognized resource count and describe key omissions such as unevaluated Terraform expressions, CloudFormation intrinsic functions, or Kubernetes workload specs and policies. Common AWS resources across compute, storage, databases, networking, serverless, security, messaging, and observability receive readable labels and matching official service icons. Continue expanding AWS resource mappings and add a reviewable preview before insertion. Files remain local.

**Outcome:** Infrastructure imports explain their recognized scope and limits; richer AWS symbol mapping and previews remain.

## 8. Make architecture review more useful and explainable — batches 5 and 8 delivered

The local review now checks AWS availability-zone labels, public edges without visible controls, stateful services without a backup or failover path, APIs without visible authentication, boundaries, and connector labels. Findings select and zoom to related shapes, and users can dismiss or restore the checklist for the current session. Checks use diagram labels only and remain separate from optional AI suggestions. Continue refining rule accuracy.

**Outcome:** Teams can inspect and manage focused review hints without a hosted analyzer; rules remain heuristic.

## 9. Improve large-diagram editing and accessibility — batch 6 delivered

The Arrange panel now aligns left/center/right and top/middle/bottom, and distributes selections horizontally or vertically. ⌘K/Ctrl+K opens and closes Engineering Tools. The dialog traps focus, supports Escape, and restores focus when it closes; visible focus styling and native keyboard-operable controls support keyboard use. Continue with zoom-to-selection, command search, legends, and large-scene performance.

**Outcome:** Core arrangement and keyboard access are in place; large-scene and command discovery work remain.

## 10. Expand other engineering libraries after AWS

Once AWS completeness and workflows are strong, add license-reviewed Azure and Google Cloud packs, followed by Kubernetes, networking, security, databases, observability, and CI/CD. Bundle assets locally, record each source and license, and use neutral editable symbols when official reusable artwork is unavailable. Keep optional browser-local AI generation and explanation as an enhancement that degrades gracefully when unsupported.

**Outcome:** Forgeboard grows into a broad engineering toolkit while AWS remains the first-class cloud library and no feature requires a server.

## Delivery order

Complete in batches: **1–2** establish AWS icon inventory and discoverability; the first delivery of **3–4** adds AWS patterns and reusable boundaries; **5–7** now provide initial conversion feedback, backups, and image round trips; **8–9** have first-pass review and editing/accessibility tools. Next improve diagram fidelity, infrastructure previews, review precision, and large-scene workflows. Begin broader non-AWS libraries in **10** after the AWS workflows are polished. Keep optional local AI within the browser-only constraint throughout.

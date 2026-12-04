# Forgeboard

Forgeboard is a browser-only engineering diagram studio built on the Excalidraw editor. It is configured as a static export and needs no application backend, user accounts, or server-side storage. Boards and preferences stay on the device unless you export a file.

## Included libraries

- 305 official AWS service symbols plus AWS service category and boundary icons, searchable by service name, category, and common abbreviations such as S3, EKS, and SQS; available offline
- 12 editable AWS architecture starters for highly available apps, secure APIs, Bedrock knowledge assistants, hybrid transit networks, event pipelines, data lakes, multi-account foundations, EKS, CI/CD, and disaster recovery
- Reusable AWS account, region, VPC, availability zone, subnet, and security boundary shapes, including wrap-selected-shapes behavior
- Azure and Google Cloud service cards
- Kubernetes, infrastructure, networking, security, observability, and CI/CD components
- System design, data structure, interview, and reusable starter architecture diagrams

Open **Tools** to search AWS symbols, switch between all/favorite/recent icons, insert starter architectures with matching AWS service icons, manage local boards, run basic architecture checks, or try the browser's on-device AI when supported. Starters are placed beside existing diagrams so current work stays visible. Review findings can select related shapes and be dismissed for the current session. The Excalidraw library panel also contains editable service cards and reusable engineering shapes. AWS symbols are official marks; other cloud cards use editable neutral shapes. The source release and download are recorded in `src/lib/awsIconPack.ts`.

Open Engineering Tools with **⌘K** on macOS or **Ctrl+K** elsewhere. The dialog keeps keyboard focus inside while open and returns focus to the previous control when closed. Selection arrangement includes horizontal and vertical alignment and distribution.

## Working with diagrams

- Boards autosave to IndexedDB in this browser, with a localStorage fallback and periodic recovery snapshots. Export a workspace JSON backup to move boards and recovery points; importing adds boards as new local copies and merges AWS favorites/recent items.
- Import editable `.excalidraw` scenes, diagrams.net `.drawio`/XML files, Mermaid `.mmd` files, PlantUML `.puml` files, Terraform `.tf`, CloudFormation JSON/YAML, and Kubernetes YAML. Embedded diagrams.net images are retained. Common AWS infrastructure resources use matching bundled service icons; imports report recognized resource counts and note simplified or omitted constructs. Unsupported properties are not represented.
- Export editable `.excalidraw`, diagrams.net XML, Mermaid flowcharts, PlantUML component diagrams, PNG/SVG, or a self-contained read-only HTML handoff.
- Use the editor's menu for library management, canvas color, and other built-in tools.

Local boards are browser-specific. Download an editable scene file to back up or move a board to another browser. There is no live sync or remote storage.

## Run locally

```bash
npm install
npm run dev
```

Run `npm run check:aws-icons` to verify that every bundled AWS SVG has one catalog entry and that all catalog paths resolve.

Open [http://localhost:3000](http://localhost:3000).

## Licensing

Excalidraw is included under its MIT license; AWS icons have separate usage terms. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and the AWS guidance linked there. Review any third-party assets you add to the library under their own licenses.

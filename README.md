# Forgeboard

Forgeboard is a self-hosted engineering diagram studio built on the Excalidraw editor. It stores the current board in the browser and includes editable engineering component libraries for cloud and platform architecture.

## Included libraries

- AWS service cards across compute, storage, databases, networking, messaging, security, and operations
- Azure and Google Cloud service cards
- Kubernetes, infrastructure, networking, security, observability, and CI/CD components
- System design, data structure, interview, and reusable starter architecture diagrams

Open the library panel in the editor to browse and place components. Starter diagrams are library entries; add one to the canvas and then edit its shapes like any other drawing. The service cards use editable neutral shapes and text rather than vendor logos.

## Working with diagrams

- The current board autosaves in this browser's local storage.
- Use the toolbar to export PNG, SVG, or an editable `.excalidraw` scene file.
- Import an `.excalidraw` or compatible JSON scene from the toolbar.
- Use the editor's menu for library management, canvas color, and other built-in tools.

Local storage is browser-specific. Download an editable scene file to back up or move a board to another browser or host.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Licensing

Excalidraw is included under its MIT license; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Cloud service names are used descriptively, and the bundled editable cards are not official vendor icon artwork. Review any third-party assets you add to the library under their own licenses.

# Changelog

Forgeboard follows [semantic versioning](https://semver.org). Each release is tagged `vX.Y.Z` and deployed from `main`.

## 0.4.0 — 2026-12-05

Batch 2: multi-cloud imports.

- Terraform import understands `azurerm_*` and `google_*` resources (about 120 types), with readable names, provider icons, and reference connectors.
- New importers: Azure ARM templates (including nested child resources and `dependsOn`), Bicep files (symbolic references, `parent`, and modules noted), and Google Cloud Deployment Manager configs (`$(ref.…)` and `dependsOn`).
- Label matching covers all three clouds: templates and imports pick Azure or Google Cloud icons when the text names those services, and fall back to AWS otherwise.
- Import summaries name the detected format and say what was left out.

## 0.3.0 — 2026-12-05

Batch 1 of the enhancement plan: make it safe to keep changing.

- Unit tests (Vitest) for icon search, style presets, settings migration, backup parsing and merging, architecture review, and Terraform, CloudFormation, Kubernetes, and PlantUML import.
- Browser smoke tests (Playwright) against the static export: load, insert from every cloud, style presets, command palette, theme switching, persistence across reloads, and SVG export.
- The deploy workflow now runs lint, type check, icon check, unit tests, build, and smoke tests, and only publishes when all pass. Pull requests run the same checks without deploying.
- Fixed: searching "s3" (or any exact alias) now ranks that service first.
- Fixed: while searching, the library tabs no longer overflow the panel and hide the Styles tab.
- Refactor: `Studio` split into focused hooks; AWS catalog files moved under `lib/cloudIcons/`; backup import split into pure, testable functions.

## 0.2.0 — 2026-12-05

- Azure and Google Cloud icon packs (1,236 icons in total), per-provider boundaries, and starters.
- Seven themes, seven accents, corners, density, and motion settings; a larger Settings dialog.
- Style presets and the ⌘K command palette.

## 0.1.0

- Forgeboard shell: header, docked library, boards, Precise and Sketch canvas styles.

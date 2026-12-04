# Third-party notices

## Excalidraw

This application embeds `@excalidraw/excalidraw` (MIT License). The package and its source are Copyright (c) 2020 Excalidraw contributors.

```text
MIT License

Copyright (c) 2020 Excalidraw

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## AWS Architecture Icons

The AWS service, category, and boundary SVGs in `public/aws-icons/` are copied unmodified from the official [AWS Architecture Icons package](https://d1.awsstatic.com/onedam/marketing-channels/website/public/shared/architecture-icon-release/Icon-package_07312026.5846e92413caa21490223536cc97f1269e44fa92.zip), release dated July 31, 2026. AWS states that customers and partners may use its toolkits and assets to create architecture diagrams and related materials. Use the AWS marks only in that context and follow the current [AWS Architecture Icons guidance](https://aws.amazon.com/architecture/icons/). This permission is separate from the MIT license above; it does not make these assets MIT licensed or permit other uses. The bundled catalog is in `src/lib/awsIconCatalog.json`; release details are in `src/lib/awsIconPack.ts`.

## Google Cloud icons

The SVGs in `public/cloud-icons/gcp/` are copied unmodified from the Google Cloud product, category, and legacy icon packages published at [cloud.google.com/icons](https://cloud.google.com/icons), which Google provides for diagrams and technical documentation. The packages don't include a separate license file. Google Cloud product names and icons are trademarks of Google LLC and aren't covered by the MIT license above. The catalog is generated into `src/lib/cloudIcons/gcp.json` by `scripts/import-cloud-icons.mjs`.

## Azure Public Service Icons

The SVGs in `public/cloud-icons/azure/` are copied unmodified from Microsoft's [Azure Public Service Icons V25](https://learn.microsoft.com/azure/architecture/icons/) package. Microsoft permits the use of these icons in architectural diagrams, training materials, or documentation, and allows copying, distributing, and displaying them only for that permitted use. Don't crop, flip, rotate, or distort the icons, and don't use them to represent your own product or service. These terms are separate from the MIT license above. Microsoft's terms of use are included in the downloaded package. The catalog is generated into `src/lib/cloudIcons/azure.json` by `scripts/import-cloud-icons.mjs`.

## Mermaid and YAML import dependencies

The browser-side format converters include these MIT-licensed packages and their contributors:

- `@excalidraw/mermaid-to-excalidraw` — Copyright (c) 2023 Excalidraw
- `@excalidraw/markdown-to-text` — Copyright (c) 2020 Daniel Esteves
- `mermaid` — Copyright (c) 2014–2022 Knut Sveidqvist
- `@mermaid-js/parser` — Copyright (c) 2023 Yokozuna59
- `js-yaml` — Copyright (C) 2011–2015 Vitaly Puzrin

These packages are distributed under the MIT License reproduced above. Their upstream license files are included with the corresponding npm packages.

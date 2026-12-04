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

## Kubernetes icons

The SVGs in `public/icon-packs/kubernetes/` are copied unmodified from the Kubernetes community icon set ([github.com/kubernetes/community/tree/master/icons](https://github.com/kubernetes/community/tree/master/icons)). They are licensed under a choice of Apache-2.0 or CC-BY-4.0; Forgeboard uses them under CC-BY-4.0, with attribution to the Kubernetes authors. The Kubernetes logo is a registered trademark of The Linux Foundation, and its use as a trademark is subject to the Linux Foundation's trademark usage guidelines.

## Lucide icons (generic icons)

The SVGs in `public/icon-packs/generic/` come from Lucide ([lucide.dev](https://lucide.dev)), with the stroke color set so they render as images.

ISC License. Copyright (c) 2026 Lucide Icons and Contributors. Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies. THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

Some Lucide icons derive from Feather, MIT License, Copyright (c) 2013-present Cole Bemis.

## Technology logos

The logos in `public/icon-packs/tech/` come from Simple Icons ([simpleicons.org](https://simpleicons.org)), whose icon data is released under CC0-1.0. Paths are unmodified and filled with each brand's published color. **All logos are trademarks of their respective owners.** Their use in Forgeboard identifies the product and implies no affiliation or endorsement. Where an owner publishes brand guidelines, follow them when sharing diagrams.

Brands that Simple Icons doesn't publish, and logos whose license forbids commercial use or derivatives, appear as neutral labeled placeholders (`placeholder-*.svg`) that contain no logo artwork.

<!-- tech-logos:start -->
Logos with their own license, as recorded by Simple Icons (name: license, source):

- .NET: CC0-1.0, https://github.com/dotnet/brand/blob/c7d0f51b8ec59531332d05fb27a5b758a7a3d689/logo/dotnet-logo.svg
- Android: CC-BY-3.0, https://partnermarketinghub.withgoogle.com/brands/android/visual-identity/visual-identity/logo-lock-ups
- Angular: CC-BY-4.0, https://angular.dev/press-kit
- Apache: Apache-2.0, https://www.apache.org/foundation/press/kit
- Apache Airflow: Apache-2.0, https://apache.org/logos
- Apache Arrow: Apache-2.0, https://arrow.apache.org/visual_identity
- Apache Cassandra: Apache-2.0, https://www.apache.org/logos
- Apache CouchDB: Apache-2.0, https://apache.org/logos
- Apache Doris: Apache-2.0, https://apache.org/logos
- Apache Druid: Apache-2.0, https://apache.org/logos
- Apache ECharts: Apache-2.0, https://apache.org/logos
- Apache Flink: Apache-2.0, https://apache.org/logos
- Apache Hadoop: Apache-2.0, https://apache.org/logos
- Apache HBase: Apache-2.0, https://apache.org/logos
- Apache Hive: Apache-2.0, https://apache.org/logos
- Apache Kafka: Apache-2.0, https://apache.org/logos
- Apache Kylin: Apache-2.0, https://apache.org/logos
- Apache Lucene: Apache-2.0, https://apache.org/logos
- Apache Maven: Apache-2.0, https://apache.org/logos
- Apache NiFi: Apache-2.0, https://apache.org/logos
- Apache Parquet: Apache-2.0, https://apache.org/logos
- Apache Pulsar: Apache-2.0, https://apache.org/logos
- Apache RocketMQ: Apache-2.0, https://apache.org/logos
- Apache Solr: Apache-2.0, https://apache.org/logos
- Apache Spark: Apache-2.0, https://apache.org/logos
- Apache Storm: Apache-2.0, https://apache.org/logos
- Apache Superset: Apache-2.0, https://apache.org/logos
- Apache Tomcat: Apache-2.0, https://apache.org/logos
- Debian: CC-BY-SA-3.0, https://www.debian.org/logos
- Deno: MIT, https://github.com/denoland/docs/blob/5dee713844c7447f80acd4093caa9d350d80bf36/static/img/logo.svg
- Fluentd: Apache-2.0, https://docs.fluentd.org/quickstart/logo
- Flux: https://www.linuxfoundation.org/legal/trademark-usage, https://github.com/cncf/artwork/blob/c2e619cdf85e8bac090ceca7c0834c5cfedf9426/projects/flux/icon/black/flux-icon-black.svg
- Git: CC-BY-3.0, https://git-scm.com/community/logos
- GitHub Copilot: MIT, https://primer.style/foundations/icons/copilot-24
- Harbor: https://www.linuxfoundation.org/legal/trademark-usage, https://github.com/cncf/artwork/blob/ff2b2b5216e22f001ddd444ca580c484dd10302e/projects/harbor/icon/black/harbor-icon-black.svg
- JavaScript: MIT, https://github.com/voodootikigod/logo.js/blob/1544bdeed6d618a6cfe4f0650d04ab8d9cfa76d9/js.svg
- Jenkins: CC-BY-SA-3.0, https://get.jenkins.io/art/
- Keycloak: https://www.linuxfoundation.org/legal/trademark-usage, https://github.com/keycloak/keycloak-misc/blob/dee033f2d6d6b5c3a6ce8eb84e285f7e5626dbf6/logo/icon-black.svg
- OpenJDK: BSD-3-Clause, https://hg.openjdk.java.net/duke/duke/file/ca00f100dafc/vector/Agent.svg
- OpenTelemetry: CC-BY-4.0, https://cncf-branding.netlify.app/projects/opentelemetry/
- PHP: CC-BY-SA-4.0, https://php.net/download-logos.php
- R: CC-BY-SA-4.0, https://www.r-project.org/logo/
- Ruby: CC-BY-SA-2.5, https://www.ruby-lang.org/en/about/logo/
- Rust: CC-BY-SA-4.0, https://www.rust-lang.org
- Sanity: MIT, https://github.com/sanity-io/logos/blob/e298a1ac2757c83910fe08b496a115bc9aef06bd/src/sanityMonogram.tsx
- Webpack: https://js.foundation/about/governance/trademark-policy, https://webpack.js.org/branding
- Yarn: CC-BY-4.0, https://github.com/yarnpkg/assets/blob/76d30ca2aebed5b73ea8131d972218fb860bd32d/yarn-kitten-circle.svg
- Zig: CC-BY-SA-4.0, https://github.com/ziglang/logo/blob/6446ba8e37a0651da720d8869e1ce9264fa0c0b9/zig-mark.svg
<!-- tech-logos:end -->

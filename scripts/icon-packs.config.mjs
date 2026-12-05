// What scripts/import-icon-packs.mjs imports. Slugs are Simple Icons slugs; names are
// Lucide icon names; Kubernetes names are the community icon file names.

export const VERSIONS = {
  simpleIcons: "16.39.0", lucideStatic: "1.87.0", devicon: "2.18.0", techStackIcons: "3.7.10",
  developerIconsCommit: "94559559231f54780bc6f1fbd0306ef595cdeff1", cncfArtworkCommit: "64e9b173afa1ce482702ffa85d3f6cf60b49835a", kubernetesCommit: "master",
};

/** Readable names for logos whose sources only give a run-together file name (plan 5, L8). */
export const CLEAN_NAMES = {
  aarch64: "AArch64", adobefirefly: "Adobe Firefly", adobeicon: "Adobe", adobeillustrator: "Adobe Illustrator", aerakimesh: "Aeraki Mesh",
  affinitydesigner: "Affinity Designer", affinityphoto: "Affinity Photo", affinitypublisher: "Affinity Publisher", aftereffects: "After Effects",
  ai360: "360 AI", aiassistant: "AI Assistant", aihubmix: "AIHubMix", aionlabs: "Aion Labs", amznwebserv: "AWS", angularmaterial: "Angular Material",
  animaapp: "Anima", antgroup: "Ant Group", azuredatafactory: "Azure Data Factory", bevyengine: "Bevy Engine", browserstack: "BrowserStack",
  chaosblade: "ChaosBlade", chaosmesh: "Chaos Mesh", chubaofs: "ChubaoFS", clojurescript: "ClojureScript", cloudcustodian: "Cloud Custodian",
  cloudevents: "CloudEvents", cloudnativepg: "CloudNativePG", cloudrun: "Cloud Run", codegeex: "CodeGeeX", cogvideo: "CogVideo",
  container2wasm: "container2wasm", css3: "CSS3", dataspell: "DataSpell", deepinfra: "DeepInfra", detaspace: "Deta Space", devspace: "DevSpace",
  djangorest: "Django REST", docsearch: "DocSearch", ec: "Amazon EC2", elementui: "Element UI", embeddedc: "Embedded C", fabric: "Fabric.js",
  feathers: "Feathers", filamentphp: "Filament", flutterflow: "FlutterFlow", frankenphp: "FrankenPHP", gnuradio: "GNU Radio",
  googleappscript: "Google Apps Script", holmesgpt: "HolmesGPT", hwameistor: "HwameiStor", ie10: "Internet Explorer", iflytekcloud: "iFlytek Cloud",
  internlm: "InternLM", invision: "InVision", jiraalign: "Jira Align", karatelabs: "Karate Labs", kgateway: "kgateway", knockout: "Knockout",
  kraken: "Kraken.js", kubearmor: "KubeArmor", kubeedge: "KubeEdge", kubeelasti: "KubeElasti", kubefleet: "KubeFleet", kubeslice: "KubeSlice",
  kubevela: "KubeVela", kubevirt: "KubeVirt", kusionstack: "KusionStack", laraveljetstream: "Laravel Jetstream", linkedin: "LinkedIn",
  logrocket: "LogRocket", materializecss: "Materialize CSS", materialui: "Material UI", matrixhub: "MatrixHub", modelpacklogoicon: "ModelPack",
  networkx: "NetworkX", nhibernate: "NHibernate", nodewebkit: "NW.js", novelwriter: "novelWriter", nplcloud: "NPL Cloud", objectivec: "Objective-C",
  onedrive: "OneDrive", openchat: "OpenChat", openchoreo: "OpenChoreo", openclaw: "OpenClaw", opencosticon: "OpenCost", openfunction: "OpenFunction",
  opengitops: "OpenGitOps", openkruise: "OpenKruise", openyurt: "OpenYurt", operatorframework: "Operator Framework", pandacss: "Panda CSS",
  photonengine: "Photon Engine", pixverse: "PixVerse", premierepro: "Premiere Pro", pytorch3d: "PyTorch3D", reactnative: "React Native",
  reactnavigation: "React Navigation", schemahero: "SchemaHero", search1api: "Search1API", sensenova: "SenseNova", slimfaas: "SlimFaaS",
  slimtoolkit: "SlimToolkit", socketio: "Socket.IO", sonarqube: "SonarQube", spinkube: "SpinKube", sqldeveloper: "SQL Developer",
  statecloud: "StateCloud", systemverilog: "SystemVerilog", threedsmax: "3ds Max", tigerbeetle: "TigerBeetle", tinyhttp: "tinyhttp",
  tortoisegit: "TortoiseGit", towergit: "Tower", unifiedmodelinglanguage: "UML", veevalidate: "VeeValidate", virtualkubelet: "Virtual Kubelet",
  visualbasic: "Visual Basic", visualstudio: "Visual Studio", vuestorefront: "Vue Storefront", wasmcloudicongreen: "wasmCloud",
  windows11: "Windows 11", windows8: "Windows 8", xregistry: "xRegistry", youtrack: "YouTrack", yugabytedb: "YugabyteDB",
};

/** Display names where no source has a proper title (keys as in brandKey: lowercase letters and digits). */
export const NAME_OVERRIDES = {
  openai: "OpenAI", loki: "Grafana Loki", grafanaloki: "Grafana Loki", deepseek: "DeepSeek", deepmind: "Google DeepMind", aistudio: "Google AI Studio", vertexai: "Vertex AI", azureai: "Azure AI",
  huggingface: "Hugging Face", llamaindex: "LlamaIndex", langchain: "LangChain", langgraph: "LangGraph", langfuse: "Langfuse", openrouter: "OpenRouter",
  togetherai: "Together AI", together: "Together AI", fireworks: "Fireworks AI", fireworksai: "Fireworks AI", stability: "Stability AI", fluxai: "FLUX",
  geminicli: "Gemini CLI", githubcopilot: "GitHub Copilot", siliconcloud: "SiliconCloud", titaniumsdk: "Titanium SDK", argocd: "Argo CD",
  apacheignite: "Apache Ignite", azuresqldatabase: "Azure SQL Database", microsoftsqlserver: "Microsoft SQL Server", dynamodb: "Amazon DynamoDB",
  cosmosdb: "Azure Cosmos DB", elasticsearch: "Elasticsearch", opensearch: "OpenSearch", entityframeworkcore: "Entity Framework Core", dgraph: "Dgraph",
  amazonwebservices: "AWS", azuredevops: "Azure DevOps", azurefunctions: "Azure Functions", googlecloud: "Google Cloud", githubactions: "GitHub Actions",
  githubcodespaces: "GitHub Codespaces", gitlab: "GitLab", bitbucket: "Bitbucket", circleci: "CircleCI", travisci: "Travis CI", teamcity: "TeamCity",
  rabbitmq: "RabbitMQ", nginx: "NGINX", graphql: "GraphQL", grpc: "gRPC", openapi: "OpenAPI", vscode: "VS Code", intellij: "IntelliJ IDEA",
  powershell: "PowerShell", javascript: "JavaScript", typescript: "TypeScript", csharp: "C#", cplusplus: "C++", dotnetcore: ".NET Core", dotnet: ".NET",
  fastapi: "FastAPI", nestjs: "NestJS", nextjs: "Next.js", next: "Next.js", node: "Node.js", nuxt: "Nuxt", mongodb: "MongoDB", mysql: "MySQL",
  postgresql: "PostgreSQL", sqlite: "SQLite", redis: "Redis", neo4j: "Neo4j", influxdb: "InfluxDB", clickhouse: "ClickHouse", cockroachdb: "CockroachDB",
  chatgpt: "ChatGPT", qwen: "Qwen", sambanova: "SambaNova", zhipu: "Zhipu AI", soraai: "Sora", dalle: "DALL·E", copilotms: "Microsoft Copilot", workersai: "Workers AI",
  msbuild: "MSBuild", jslint: "JSLint", vertx: "Vert.x", datatables: "DataTables", coderabbit: "CodeRabbit", aws: "AWS", gcp: "Google Cloud",
};

/** Keys that name the same brand (from → to). */
export const KEY_ALIASES = {
  googlegemini: "gemini", claudeai: "claude", ai21labsai: "ai21labs", grafanaloki: "loki", argocd: "argo", gcp: "googlecloud", googlecolab: "colab",
  js: "javascript", amazonwebservices: "aws", cassandradb: "apachecassandra", cassandra: "apachecassandra", faunadb: "fauna", couchdb: "apachecouchdb", hbase: "apachehbase", microsoftazure: "azure", azureai: "azure", nodejs: "node", postgres: "postgresql", mongo: "mongodb", k8s: "kubernetes",
};

/** Brands to leave out entirely, by name (for example at an owner's request). */
// The source packages' own marks, and aliases of brands already listed.
export const EXCLUDED_BRANDS = ["techstackicons", "developericons", "devicon", "copilotgithub", "simpleicons"];

/** Domains for brands that only the merged packages carry (keys are matched loosely: "apache-kafka" = "apachekafka"). */
export const EXTRA_DOMAINS = {
  ai: ["openai", "chatgpt", "grok", "xai", "stability", "groq", "together", "fireworks", "cerebras", "langfuse", "llamaindex", "deepmind", "gemini", "gemini-cli",
    "vertexai", "bedrock", "azureai", "fluxai", "copilot", "codex", "perplexity", "mistral", "anthropic", "claude", "huggingface", "cohere", "replicate", "openrouter",
    "pinecone", "weaviate", "qdrant", "milvus", "chroma", "ollama", "vllm", "deepseek", "qwen", "kimi", "midjourney", "runway", "elevenlabs", "suno", "sora", "dalle"],
  databases: ["oracle", "dynamodb", "microsoftsqlserver", "sqlserver", "cosmosdb", "memcached", "couchdb", "rethinkdb", "realm", "firebird", "sqldeveloper", "azuresqldatabase", "redshift"],
  data: ["apache-kafka", "apache-camel", "apachekafka", "kafka", "spark", "flink", "airflow", "hadoop", "tableau", "powerbi", "dbt", "fivetran", "snowflake", "databricks", "looker"],
  observability: ["datadog", "newrelic", "splunk", "grafana", "prometheus", "sentry", "zabbix", "nagios", "dynatrace", "appdynamics", "elastic", "kibana", "logstash"],
  devops: ["aws", "azure", "googlecloud", "gcp", "heroku", "oracle-cloud", "ibmcloud", "digitalocean", "openstack", "ansible", "terraform", "vagrant", "jenkins"],
  saas: ["slack", "salesforce", "twilio", "microsoftteams", "teams", "zoom", "trello", "jira", "notion", "figma", "sketch", "miro", "stripe", "shopify"],
};

/** Technology logos by domain. Missing slugs are reported and skipped. */
export const TECH_DOMAINS = {
  ai: {
    label: "AI & ML",
    slugs: [
      "anthropic", "claude", "googlegemini", "meta", "mistralai", "huggingface", "ollama", "deepseek", "perplexity",
      "nvidia", "langchain", "langgraph", "pytorch", "tensorflow", "keras", "scikitlearn", "onnx", "mlflow",
      "weightsandbiases", "ray", "replicate", "openrouter", "modal",
      "githubcopilot", "cursor", "windsurf", "googlecolab", "jupyter", "anaconda", "pandas", "numpy", "polars", "streamlit", "gradio",
      "qwen", "moonshotai", "elevenlabs",       "googlecloud", "databricks",       "milvus", "qdrant", "vllm", "cloudflareworkers", "lmstudio",
    ],
  },
  databases: {
    label: "Databases",
    slugs: [
      "postgresql", "mysql", "mariadb", "sqlite", "cockroachlabs", "mongodb", "couchbase",
      "apachecouchdb", "redis", "etcd", "apachecassandra", "scylladb", "apachehbase", "neo4j",
      "arangodb", "influxdb", "timescale", "elasticsearch", "opensearch", "apachesolr", "meilisearch", "algolia",
      "clickhouse", "apachedruid", "snowflake", "googlebigquery", "duckdb", "supabase", "firebase",
      "planetscale", "neon", "fauna", "surrealdb", "singlestore", "tidb", "prisma", "drizzle", "dgraph",     ],
  },
  data: {
    label: "Data & streaming",
    slugs: [
      "apachekafka", "apachespark", "apacheflink", "apacheairflow", "apachehadoop", "apachehive", "apachepulsar", "apachenifi",       "apachearrow", "apacheparquet", "apachesuperset",       "apachestorm", "apachekylin", "apachedoris", "apacherocketmq", "rabbitmq", "natsdotio",       "airbyte", "prefect", "trino", "presto", "looker",       "metabase", "grafana", "mixpanel", "posthog", "apacheecharts",
    ],
  },
  observability: {
    label: "Observability",
    slugs: [
      "prometheus", "grafana", "opentelemetry", "jaeger", "fluentd", "fluentbit", "elastic", "kibana", "logstash", "datadog",
      "newrelic", "dynatrace", "splunk", "sentry", "pagerduty", "opsgenie", "victoriametrics", "thanos",       "checkmk", "uptimekuma", "statuspage", "betterstack", "graylog",
    ],
  },
  devops: {
    label: "DevOps & platform",
    slugs: [
      "docker", "kubernetes", "helm", "argo", "flux", "terraform", "opentofu", "pulumi", "ansible", "chef", "puppet", "vault", "consul",
      "nomad", "packer", "istio", "linkerd", "envoyproxy", "nginx", "haproxy", "traefikproxy", "kong", "cilium", "podman", "containerd",
      "rancher", "redhatopenshift", "k3s", "backstage", "knative", "falco", "harbor",
      "cncf", "linuxfoundation", "linux", "ubuntu", "debian", "redhat", "alpinelinux", "vagrant", "proxmox", "vmware",
      "vercel", "netlify", "flydotio", "render", "digitalocean", "hetzner", "cloudflare", "akamai", "fastly",
      "alibabacloud",     ],
  },
  cicd: {
    label: "CI/CD & code",
    slugs: [
      "github", "gitlab", "bitbucket", "git", "jenkins", "circleci", "githubactions", "buildkite", "tekton", "spinnaker", "sonarqubeserver",
      "jfrog", "sonatype", "travisci", "teamcity", "argo", "renovate", "dependabot", "snyk", "codecov",
      "npm", "pnpm", "yarn", "gradle", "apachemaven", "bazel", "nx", "turborepo", "vite", "webpack", "esbuild", "jira", "confluence",
      "linear", "notion", "discord", "postman", "swagger", "openapiinitiative", "graphql", "apollographql", "trpc",
    ],
  },
  languages: {
    label: "Languages & frameworks",
    slugs: [
      "python", "go", "rust", "openjdk", "kotlin", "typescript", "javascript", "nodedotjs", "deno", "bun", "dotnet", "ruby", "php",
      "elixir", "scala", "swift", "cplusplus", "c", "dart", "haskell", "clojure", "erlang", "lua", "r", "julia", "zig",
      "react", "nextdotjs", "vuedotjs", "nuxt", "angular", "svelte", "astro", "remix", "solid", "tailwindcss", "django", "fastapi",
      "flask", "spring", "springboot", "rubyonrails", "laravel", "express", "nestjs", "fastify", "hono", "flutter", "electron",
      "tauri", "android", "ios", "apache", "apachetomcat", "apachelucene", "quarkus", "htmx", "phoenixframework",
    ],
  },
  security: {
    label: "Security & identity",
    slugs: [
      "okta", "auth0", "keycloak", "clerk", "1password", "bitwarden", "letsencrypt", "openid", "cloudflare",
      "paloaltonetworks", "snyk", "trivy", "owasp", "hashicorp", "tailscale", "wireguard",
      "openvpn", "fortinet", "cisco", "junipernetworks", "f5", "pomerium",     ],
  },
  saas: {
    label: "SaaS & business",
    slugs: [
      "stripe", "mailgun", "resend", "zoom", "jira", "sap", "shopify",
      "hubspot", "zendesk", "intercom", "atlassian", "notion", "airtable", "figma", "miro", "dropbox",
      "box", "paypal", "square", "adyen", "auth0", "contentful", "sanity", "strapi", "wordpress", "zapier", "make", "n8n",
      "algolia", "mapbox", "googlemaps", "openstreetmap", "cloudinary", "pusher", "temporal",
    ],
  },
};

/**
 * Wanted for the broad catalog (plan C7, batch 5) but not published by Simple Icons, usually at the
 * owner's request. They need each owner's own brand kit, or the Apache and CNCF artwork repositories.
 */
export const WANTED_ELSEWHERE = [
  "microsoftsqlserver", "oracle", "yugabytedb", "valkey", "memcached", "amazondynamodb", "questdb", "typesense", "apachepinot", "amazonredshift", "amazonrds", "amazonaurora", "apachebeam", "apacheiceberg", "apachehudi", "apachecamel", "apacheactivemq", "apachezookeeper", "apacheignite", "apacheozone", "redpanda", "confluent", "zeromq", "dbt", "fivetran", "dagster", "deltalake", "tableau", "powerbi", "segment", "snowplow", "amplitude", "vector", "honeycomb", "zabbix", "nagios", "signoz", "chronosphere", "lightstep", "zipkin", "pyroscope", "openshift", "minikube", "crossplane", "keda", "heroku", "linode", "ibmcloud", "azuredevops", "semgrep", "slack", "grpc", "reactnative", "microsoftentra", "crowdstrike", "zscaler", "wiz", "sigstore", "sophos", "teleport", "kyverno", "openpolicyagent", "twilio", "sendgrid", "microsoftteams", "salesforce", "googleworkspace", "microsoft365", "plaid", "launchdarkly", "imgix", "ably",
];

/** AI labs and products not published by Simple Icons get a neutral, labeled placeholder (no logo artwork). */
export const PLACEHOLDERS = [
  { id: "openai", name: "OpenAI", domain: "ai", keywords: "gpt chatgpt sora codex openai api" },
  { id: "chatgpt", name: "ChatGPT", domain: "ai", keywords: "openai chat gpt" },
  { id: "openai-api", name: "OpenAI API", domain: "ai", keywords: "openai api gpt llm inference ai api" },
  { id: "xai", name: "xAI", domain: "ai", keywords: "grok xai" },
  { id: "grok", name: "Grok", domain: "ai", keywords: "xai grok llm" },
  { id: "cohere", name: "Cohere", domain: "ai", keywords: "command embed rerank llm ai api" },
  { id: "ai21", name: "AI21 Labs", domain: "ai", keywords: "jamba llm" },
  { id: "stability", name: "Stability AI", domain: "ai", keywords: "stable diffusion image generation" },
  { id: "claude-api", name: "Claude API", domain: "ai", keywords: "anthropic api claude llm inference ai api" },
  { id: "gemini-api", name: "Gemini API", domain: "ai", keywords: "google ai studio gemini llm ai api" },
  { id: "google-deepmind", name: "Google DeepMind", domain: "ai", keywords: "deepmind gemini gemma google ai lab" },
  { id: "watsonx", name: "IBM watsonx", domain: "ai", keywords: "ibm watsonx granite llm" },
  { id: "groq", name: "Groq", domain: "ai", keywords: "groq lpu inference ai api" },
  { id: "together", name: "Together AI", domain: "ai", keywords: "together inference ai api open models" },
  { id: "fireworks", name: "Fireworks AI", domain: "ai", keywords: "fireworks inference ai api" },
  { id: "cerebras", name: "Cerebras", domain: "ai", keywords: "cerebras inference wafer ai api" },
  { id: "sambanova", name: "SambaNova", domain: "ai", keywords: "sambanova inference ai api" },
  { id: "baseten", name: "Baseten", domain: "ai", keywords: "baseten model serving inference" },
  { id: "nvidia-nim", name: "NVIDIA NIM", domain: "ai", keywords: "nvidia nim microservices inference" },
  { id: "zhipu", name: "Zhipu AI", domain: "ai", keywords: "glm zhipu chatglm llm" },
  { id: "midjourney", name: "Midjourney", domain: "ai", keywords: "image generation" },
  { id: "runway", name: "Runway", domain: "ai", keywords: "video generation gen" },
  { id: "black-forest-labs", name: "Black Forest Labs", domain: "ai", keywords: "flux image generation" },
  { id: "llamaindex", name: "LlamaIndex", domain: "ai", keywords: "rag framework agents" },
  { id: "pinecone", name: "Pinecone", domain: "ai", keywords: "vector database rag" },
  { id: "weaviate", name: "Weaviate", domain: "ai", keywords: "vector database rag" },
  { id: "chroma", name: "Chroma", domain: "ai", keywords: "vector database embeddings rag" },
  { id: "langfuse", name: "Langfuse", domain: "ai", keywords: "llm observability tracing evaluation" },
  { id: "arize", name: "Arize", domain: "ai", keywords: "ml observability llm evaluation phoenix" },
  { id: "kubeflow", name: "Kubeflow", domain: "ai", keywords: "ml pipelines kubernetes mlops" },
  { id: "jax", name: "JAX", domain: "ai", keywords: "google jax ml framework" },
  { id: "llm", name: "LLM", domain: "ai", keywords: "large language model llm ai model" },
  { id: "vector-db", name: "Vector database", domain: "ai", keywords: "vector store embeddings rag retrieval" },
  { id: "embeddings", name: "Embeddings", domain: "ai", keywords: "embedding model vectors rag" },
  { id: "ai-agent", name: "AI agent", domain: "ai", keywords: "agent tool use llm automation" },
  { id: "mcp", name: "MCP server", domain: "ai", keywords: "model context protocol tools agent" },
  { id: "guardrails", name: "Guardrails", domain: "ai", keywords: "safety moderation filter llm" },
];

/**
 * The rest of Lucide, by Lucide category → Forgeboard category. An icon goes to the first of its
 * categories in this order. Typography, layout, letters, emoji, food, games, and sports are left out.
 */
export const GENERIC_EXTENDED = {
  map: {
    account: "People", people: "People", devices: "Devices", connectivity: "Network", security: "Security", charts: "Data", development: "Development",
    ai: "AI & science", science: "AI & science", files: "Content", mail: "Communication", communication: "Communication", social: "Communication",
    notifications: "Status", finance: "Commerce", shopping: "Commerce", time: "Time", buildings: "Places", navigation: "Places",
    logistics: "Logistics", transportation: "Logistics", multimedia: "Media", tools: "Tools", medical: "Health & education", education: "Health & education", weather: "Weather",
  },
  skip: [/^(a|text|letter|heading|pilcrow|baseline|bold|italic|underline|strikethrough|subscript|superscript|align|list-|indent|outdent|wrap|whole-word|case-|remove-formatting|type|panel|layout|columns|rows|table-|grid-|square-(split|bottom|top|left|right)|between|fold|unfold|spell|regex)(-|$)/,
    /^(cigarette|vegan|beer|wine|martini|candy|cake|dumbbell|church|castle|doghouse|birdhouse|toilet|bath|ferris-wheel|tent-tree|torus|drama)/],
};

/** Generic concept icons (Lucide). */
export const GENERIC = {
  People: ["user", "users", "user-round", "contact", "bot", "building", "building-2", "store", "factory", "landmark"],
  Devices: ["laptop", "monitor", "smartphone", "tablet", "server", "hard-drive", "cpu", "memory-stick", "printer", "router", "wifi", "camera", "watch", "tv", "gamepad-2"],
  Content: ["file", "file-text", "file-code", "file-json", "folder", "folder-open", "image", "video", "music", "book", "book-open", "newspaper", "archive", "package", "box"],
  Communication: ["mail", "message-square", "message-circle", "phone", "send", "bell", "megaphone", "rss", "share-2", "at-sign"],
  Security: ["lock", "unlock", "key", "key-round", "shield", "shield-check", "fingerprint", "scan-face", "eye", "eye-off"],
  Data: ["database", "chart-bar", "chart-line", "chart-pie", "table", "sheet", "calculator", "sigma", "filter", "list"],
  System: ["settings", "cog", "wrench", "terminal", "code", "bug", "git-branch", "git-merge", "workflow", "zap", "cloud", "cloud-upload", "cloud-download", "globe", "network", "link", "layers", "puzzle", "plug", "power"],
  Status: ["circle-alert", "triangle-alert", "circle-check", "circle-x", "info", "clock", "timer", "calendar", "hourglass", "activity", "gauge", "flag", "star", "heart", "thumbs-up"],
  Commerce: ["shopping-cart", "credit-card", "wallet", "receipt", "banknote", "tag", "truck", "map-pin", "map", "navigation"],
};

/** Abbreviations and nicknames per tech logo id (after merging), matched almost as strongly as the name. */
export const TECH_ALIASES = {
  elasticsearch: "es elastic", terraform: "tf", javascript: "js ecmascript", typescript: "ts", openai: "gpt chatgpt", chatgpt: "gpt", kubernetes: "k8s kube",
  postgresql: "postgres pg psql", mongodb: "mongo", apachekafka: "kafka", node: "nodejs node", go: "golang", python: "py", rabbitmq: "rabbit amqp",
  googlecloud: "gcp", githubactions: "gha", microsoftsqlserver: "mssql sql server", dotnet: "net csharp", reactnative: "rn", amazondynamodb: "ddb",
  argo: "argocd", opentelemetry: "otel", prometheus: "prom", visualstudiocode: "vscode code", huggingface: "hf", langchain: "lc",
};

/** Friendlier display names for generic icons whose Lucide names describe the drawing, not the idea. */
export const GENERIC_NAMES = {
  "file-text": "Document", "message-square": "Chat", "message-circle": "Message", "chart-bar": "Bar chart", "chart-line": "Line chart", "chart-pie": "Pie chart",
  "triangle-alert": "Warning", "circle-alert": "Alert", "circle-check": "Success", "circle-x": "Error", "shield-check": "Security", "smartphone": "Mobile phone",
  "map-pin": "Location", "user-round": "Person", "building-2": "Office", "landmark": "Bank", "banknote": "Money", "receipt": "Invoice", "sheet": "Spreadsheet",
  "gauge": "Dashboard", "scan-face": "Face ID", "key-round": "Access key", "hard-drive": "Disk", "memory-stick": "Memory", "cpu": "CPU", "tv": "TV", "rss": "Feed",
  "share-2": "Share", "at-sign": "Email address", "gamepad-2": "Game controller", "zap": "Event", "bot": "Bot", "cog": "Gear", "sigma": "Sum", "file-json": "JSON file",
  "file-code": "Code file", "folder-open": "Open folder", "database-search": "Vector search", "brain-circuit": "AI model", "book-search": "Knowledge base",
  "database-zap": "Fast database", "sparkles": "AI", "binary": "Embeddings", "book-open": "Docs", "thumbs-up": "Like", "eye-off": "Hidden", "send": "Send", "megaphone": "Announcement",
};

/** Words people search for, per generic icon (added to its keywords alongside Lucide's own tags). */
export const GENERIC_SYNONYMS = {
  user: "customer person account profile member client end user admin actor", users: "team group people customers members audience org",
  smartphone: "mobile phone app ios android device", laptop: "computer pc developer workstation client", monitor: "desktop screen display browser web client",
  globe: "internet web world public www network region", "file-text": "document doc report page text pdf", folder: "directory files", mail: "email e-mail envelope inbox message smtp",
  "message-square": "chat conversation message comment slack support", bell: "notification alert alarm reminder", bot: "robot ai assistant agent llm chatbot automation",
  "triangle-alert": "warning caution risk danger", "circle-alert": "alert error issue problem", "circle-x": "error failure fail cancel", "circle-check": "success ok done approved check",
  "credit-card": "payment pay card billing checkout", banknote: "money cash payment price cost", receipt: "invoice bill billing order", wallet: "wallet payment money",
  "shopping-cart": "cart checkout ecommerce shop basket", store: "shop retail storefront ecommerce", truck: "delivery shipping logistics transport fleet",
  package: "box parcel shipment artifact release", sheet: "spreadsheet excel csv table", gauge: "dashboard metrics kpi performance speed", "chart-bar": "chart analytics report metrics graph",
  "chart-line": "chart trend analytics metrics graph", "chart-pie": "chart share analytics", workflow: "flow pipeline process orchestration", zap: "event trigger lambda serverless function fast",
  "shield-check": "security protection secure compliance", lock: "secure private encryption locked", key: "secret credential password api key token", fingerprint: "identity biometric authentication",
  server: "host machine backend vm instance compute", database: "db storage sql data store", "hard-drive": "disk storage volume", cloud: "cloud hosting saas", network: "network topology vpc subnet",
  router: "router gateway network switch", wifi: "wireless network connectivity", link: "url connection webhook", plug: "integration connector plugin webhook api",
  terminal: "cli console shell command line", code: "source code developer programming api", bug: "bug defect issue error", "git-branch": "branch git version control",
  calendar: "schedule date event booking cron", clock: "time schedule cron latency", timer: "timeout timer countdown", "map-pin": "location place address geo",
  building: "company organization enterprise office headquarters", "building-2": "office company branch", landmark: "bank government institution finance", factory: "manufacturing plant industry",
  settings: "config configuration preferences", cog: "gear settings config", phone: "call telephone support contact", send: "send submit publish", megaphone: "marketing announcement broadcast",
  image: "picture photo media", video: "video media stream camera", book: "documentation docs manual guide", archive: "backup archive storage cold", activity: "monitoring health heartbeat pulse",
  filter: "filter funnel", "database-search": "vector vectordb rag retrieval semantic similarity", "brain-circuit": "llm model ml neural network inference ai",
  "book-search": "rag retrieval knowledge docs search", binary: "embedding embeddings vectors encoding", sparkles: "ai genai generative magic", "database-zap": "cache fast in-memory", table: "table grid rows", tag: "label tag price", flag: "flag milestone goal", list: "list todo tasks checklist",
};

/** Kubernetes community icons: short file name → display name. */
export const KUBERNETES = {
  resources: {
    pod: "Pod", deploy: "Deployment", rs: "ReplicaSet", sts: "StatefulSet", ds: "DaemonSet", job: "Job", cronjob: "CronJob",
    svc: "Service", ing: "Ingress", ep: "Endpoints", netpol: "NetworkPolicy", cm: "ConfigMap", secret: "Secret", pv: "PersistentVolume",
    pvc: "PersistentVolumeClaim", sc: "StorageClass", vol: "Volume", ns: "Namespace", hpa: "HorizontalPodAutoscaler",
    vpa: "VerticalPodAutoscaler", quota: "ResourceQuota", limits: "LimitRange", sa: "ServiceAccount", role: "Role", "c-role": "ClusterRole",
    rb: "RoleBinding", crb: "ClusterRoleBinding", crd: "CustomResourceDefinition", psp: "PodSecurityPolicy", user: "User", group: "Group",
  },
  // Control plane icons are only published with their label.
  control_plane_components: { api: "API server", "c-c-m": "Cloud controller manager", "c-m": "Controller manager", "k-proxy": "kube-proxy", kubelet: "kubelet", sched: "Scheduler" },
  infrastructure_components: { "control-plane": "Control plane", node: "Node", etcd: "etcd", ca: "Certificate authority" },
};

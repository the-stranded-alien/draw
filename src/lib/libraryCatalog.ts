// Organizes the bundled shape library into named sections for the Library panel.

import { LIBRARY_ITEMS } from "@/lib/libraryItems";

export type ShapeItem = { id: string; name: string; section: string; elements: readonly unknown[]; custom?: boolean };

const NAMES: Record<string, string> = {
  "shape-server": "Server rack", "sysdesign-lb": "Load balancer", "sysdesign-app-server": "App server",
  "sysdesign-db-primary": "Database (primary)", "sysdesign-db-replica": "Database (replica)", "sysdesign-cdn": "CDN",
  "sysdesign-api-gateway": "API gateway", "sysdesign-k8s-pod": "Kubernetes pod", "sysdesign-docker": "Container",
  "sysdesign-search": "Search index", "cloud-nosql": "NoSQL database", "cloud-graph-db": "Graph database",
  "cloud-timeseries": "Time-series DB", "ds-hashmap": "Hash map", "ds-dag": "DAG", "ds-dp-table": "DP table",
  "ds-min-heap": "Min-heap", "interview-big-o": "Big-O table", "interview-sd-checklist": "System design checklist",
  "interview-algo-approach": "Algorithm approach", "tpl-system-design": "System design board", "tpl-coding": "Coding interview board",
  "aws-s3": "S3", "aws-rds": "RDS", "aws-dynamodb": "DynamoDB", "aws-elasticache": "ElastiCache", "aws-alb": "ALB", "aws-nlb": "NLB",
  "aws-api-gw": "API Gateway", "aws-cloudfront": "CloudFront", "aws-vpc": "VPC", "aws-sqs": "SQS", "aws-sns": "SNS",
};

const PREFIX_SECTIONS: [RegExp, string][] = [
  [/^shape-/, "Basic shapes"],
  [/^(sysdesign|cloud)-/, "System design"],
  [/^(aws-|AWS • )/, "AWS service cards"],
  [/^(Azure|GCP) • /, "Azure & Google Cloud"],
  [/^(Kubernetes|Platform|Network|Security) • /, "Platform & Kubernetes"],
  [/^ds-/, "Data structures"],
  [/^interview-/, "Interview"],
  [/^(tpl-|STARTER • )/, "Whiteboard templates"],
];

const humanize = (id: string) => {
  const rest = id.replace(/^[a-z]+-/, "").replace(/-/g, " ");
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};

function describe(id: string): { name: string; section: string } {
  const section = PREFIX_SECTIONS.find(([pattern]) => pattern.test(id))?.[1] ?? "Other";
  const name = NAMES[id] ?? (id.includes(" • ") ? id.split(" • ")[1] : humanize(id));
  return { name, section };
}

export const BUILT_IN_SHAPES: ShapeItem[] = LIBRARY_ITEMS.map((item) => ({ id: item.id, elements: item.elements, ...describe(item.id) }));

export const BUILT_IN_SHAPE_IDS = new Set(BUILT_IN_SHAPES.map((item) => item.id));

export const SHAPE_SECTIONS = [...new Set(BUILT_IN_SHAPES.map((item) => item.section))].filter((section) => section !== "Whiteboard templates");

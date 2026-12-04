import type { ImportShape } from "@/lib/diagramFormats";

export type StarterTemplate = {
  id: string;
  name: string;
  description: string;
  shapes: ImportShape[];
};

const box = (text: string, x: number, y: number, fill = "#fff3bf", type: ImportShape["type"] = "rectangle"): ImportShape => ({
  type, x, y, width: 170, height: 62, text, fill, stroke: "#495057",
});
const boundary = (text: string, x: number, y: number, width: number, height: number): ImportShape[] => [
  { type: "rectangle", x, y, width, height, text, fill: "#ffffff", stroke: "#9775fa" },
];
const flow = (x1: number, y1: number, x2: number, y2: number, text = ""): ImportShape => ({
  type: "arrow", x: x1, y: y1, width: x2 - x1, height: y2 - y1,
  points: [[0, 0], [x2 - x1, y2 - y1]], text, stroke: "#495057", endArrowhead: "arrow",
});

export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: "aws-ha-web",
    name: "AWS • Highly available web app",
    description: "CloudFront and WAF in front of a multi-AZ VPC application tier.",
    shapes: [
      box("Route 53", 90, 120, "#e9d8fd", "ellipse"), box("CloudFront + WAF", 320, 120, "#e9d8fd"),
      ...boundary("AWS Region • us-east-1", 570, 50, 540, 370),
      ...boundary("VPC • 10.0.0.0/16", 600, 95, 480, 300),
      ...boundary("Availability Zone A", 620, 145, 210, 205),
      ...boundary("Availability Zone B", 850, 145, 210, 205),
      box("ALB", 640, 185, "#e9d8fd", "diamond"), box("ALB", 870, 185, "#e9d8fd", "diamond"),
      box("ECS / Fargate", 640, 260, "#d0ebff"), box("ECS / Fargate", 870, 260, "#d0ebff"),
      box("RDS Multi-AZ", 740, 465, "#d0ebff"), box("S3 assets", 970, 465, "#d0ebff"),
      flow(260, 151, 320, 151), flow(490, 151, 640, 215), flow(810, 215, 870, 215),
      flow(725, 322, 790, 465), flow(955, 322, 850, 465),
    ],
  },
  {
    id: "aws-serverless-api",
    name: "AWS • Serverless API",
    description: "API Gateway, Lambda, DynamoDB, queue workers, and monitoring.",
    shapes: [
      box("Web / Mobile Client", 40, 190, "#dbeafe", "ellipse"), box("API Gateway", 270, 190, "#e9d8fd"),
      box("Lambda • API", 520, 190, "#d0ebff"), box("DynamoDB", 790, 95, "#d0ebff"),
      box("SQS", 790, 255, "#fff3bf"), box("Lambda • Worker", 1040, 255, "#d0ebff"),
      box("CloudWatch", 790, 415, "#d3f9d8"), box("EventBridge", 520, 415, "#fff3bf"),
      flow(210, 221, 270, 221), flow(440, 221, 520, 221), flow(690, 205, 790, 126),
      flow(690, 235, 790, 286), flow(960, 286, 1040, 286), flow(610, 252, 610, 415),
      flow(1125, 317, 940, 415), flow(690, 446, 790, 446),
    ],
  },
  {
    id: "aws-event-pipeline",
    name: "AWS • Event processing",
    description: "Durable event routing with retries, a dead-letter queue, and replay.",
    shapes: [
      box("Application", 40, 210, "#dbeafe", "ellipse"), box("EventBridge", 275, 210, "#fff3bf"),
      box("SQS Queue", 520, 100, "#fff3bf"), box("Lambda Worker", 770, 100, "#d0ebff"),
      box("Dead-letter Queue", 520, 330, "#ffe3e3"), box("S3 Archive", 1030, 100, "#d0ebff"),
      box("CloudWatch", 770, 330, "#d3f9d8"), box("Replay Job", 1030, 330, "#d0ebff"),
      flow(210, 241, 275, 241), flow(445, 210, 520, 130), flow(690, 131, 770, 131),
      flow(690, 150, 585, 330), flow(940, 131, 1030, 131), flow(855, 162, 855, 330),
      flow(690, 361, 770, 361), flow(940, 361, 1030, 361), flow(1115, 330, 1115, 162),
    ],
  },
  {
    id: "aws-data-lake",
    name: "AWS • Data lake and analytics",
    description: "Ingest, catalog, query, and visualize data in separate lake zones.",
    shapes: [
      box("Data Sources", 40, 210, "#dbeafe", "ellipse"), box("Kinesis / Firehose", 265, 210, "#fff3bf"),
      ...boundary("Amazon S3 • Data Lake", 520, 65, 460, 360),
      box("Raw Zone", 560, 140, "#d0ebff"), box("Curated Zone", 770, 140, "#d0ebff"),
      box("Glue Catalog", 560, 290, "#d0ebff"), box("Athena", 1030, 140, "#d0ebff"),
      box("QuickSight", 1030, 290, "#dbeafe"), box("Lake Formation", 770, 290, "#ffe3e3"),
      flow(210, 241, 265, 241), flow(435, 241, 560, 171), flow(730, 171, 770, 171),
      flow(855, 202, 640, 290), flow(940, 171, 1030, 171), flow(1115, 202, 1115, 290),
      flow(855, 321, 770, 321),
    ],
  },
  {
    id: "aws-org-foundation",
    name: "AWS • Multi-account foundation",
    description: "Organization, governed workload accounts, and centralized security.",
    shapes: [
      box("AWS Organizations", 450, 40, "#ffe3e3"), box("Control Tower", 450, 145, "#ffe3e3"),
      ...boundary("AWS Organization", 100, 260, 1000, 400),
      box("Production Account", 160, 330, "#e9d8fd"), box("Development Account", 420, 330, "#e9d8fd"),
      box("Shared Services Account", 680, 330, "#e9d8fd"), box("Security Account", 900, 330, "#ffe3e3"),
      box("CloudTrail + Config", 900, 470, "#d3f9d8"), box("GuardDuty", 900, 560, "#ffe3e3"),
      flow(535, 102, 535, 145), flow(535, 207, 535, 330), flow(985, 392, 985, 470),
      flow(985, 532, 985, 560), flow(260, 392, 900, 500), flow(520, 392, 900, 500),
    ],
  },
  {
    id: "aws-private-vpc",
    name: "AWS • Private VPC network",
    description: "Internet ingress, private application subnets, NAT, and isolated data tier.",
    shapes: [
      box("Internet", 40, 230, "#dbeafe", "ellipse"), box("Route 53 + CloudFront", 240, 230, "#e9d8fd"),
      ...boundary("AWS Region", 480, 50, 700, 510), ...boundary("VPC • 10.20.0.0/16", 520, 100, 620, 410),
      ...boundary("Public Subnet", 550, 155, 250, 150), ...boundary("Private App Subnet", 830, 155, 280, 150),
      ...boundary("Private Data Subnet", 690, 345, 280, 130),
      box("Internet Gateway", 580, 190, "#e9d8fd"), box("ALB", 850, 190, "#e9d8fd", "diamond"),
      box("NAT Gateway", 580, 365, "#e9d8fd"), box("App Service", 890, 225, "#d0ebff"),
      box("RDS", 740, 390, "#d0ebff"), flow(200, 261, 240, 261), flow(410, 261, 580, 221),
      flow(750, 221, 850, 221), flow(935, 252, 935, 345), flow(800, 410, 890, 265),
    ],
  },
  {
    id: "aws-eks-platform",
    name: "AWS • EKS platform",
    description: "Container registry, managed cluster, ingress, workloads, and observability.",
    shapes: [
      box("Developers", 40, 220, "#dbeafe", "ellipse"), box("ECR", 250, 100, "#e9d8fd"),
      box("Application Load Balancer", 250, 320, "#e9d8fd", "diamond"),
      ...boundary("AWS Region • VPC", 500, 60, 620, 450),
      ...boundary("EKS Cluster", 540, 110, 540, 300),
      box("Ingress", 580, 160, "#dbeafe"), box("Frontend Pods", 810, 160, "#d0ebff"),
      box("API Pods", 810, 265, "#d0ebff"), box("RDS", 870, 450, "#d0ebff"),
      box("CloudWatch", 560, 450, "#d3f9d8"), flow(210, 251, 250, 351), flow(420, 351, 580, 191),
      flow(750, 191, 810, 191), flow(750, 191, 810, 296), flow(980, 296, 955, 450),
      flow(330, 100, 620, 160), flow(750, 326, 650, 450),
    ],
  },
  {
    id: "aws-cicd",
    name: "AWS • CI/CD deployment",
    description: "Source, build, test, image publishing, deployment, and feedback.",
    shapes: [
      box("Source Repository", 40, 210, "#e5e7eb"), box("CodePipeline", 270, 210, "#fff3bf"),
      box("CodeBuild", 520, 210, "#d3f9d8"), box("ECR", 770, 105, "#e9d8fd"),
      box("Test Suite", 770, 315, "#d3f9d8"), box("ECS / EKS Deploy", 1020, 210, "#d0ebff"),
      box("CloudWatch Alarms", 1020, 390, "#d3f9d8"),
      flow(210, 241, 270, 241), flow(440, 241, 520, 241), flow(690, 225, 770, 136),
      flow(690, 255, 770, 346), flow(940, 136, 1020, 241), flow(940, 346, 1020, 241),
      flow(1105, 272, 1105, 390),
    ],
  },
  {
    id: "aws-dr",
    name: "AWS • Cross-region disaster recovery",
    description: "Primary and standby regions with replicated data and DNS failover.",
    shapes: [
      box("Route 53 Failover", 475, 35, "#e9d8fd", "diamond"),
      ...boundary("Primary Region • us-east-1", 70, 145, 460, 340),
      ...boundary("Standby Region • us-west-2", 650, 145, 460, 340),
      box("ALB + App Tier", 110, 225, "#d0ebff"), box("RDS Primary", 110, 365, "#d0ebff"),
      box("S3 Primary", 340, 365, "#d0ebff"), box("ALB + Warm Standby", 700, 225, "#d0ebff"),
      box("RDS Replica", 700, 365, "#d0ebff"), box("S3 Replica", 930, 365, "#d0ebff"),
      flow(560, 97, 340, 225), flow(560, 97, 930, 225), flow(195, 287, 195, 365),
      flow(820, 287, 820, 365), flow(280, 396, 700, 396), flow(510, 396, 930, 396),
    ],
  },
];

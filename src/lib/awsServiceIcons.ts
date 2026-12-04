import awsIconCatalog from "@/lib/awsIconCatalog.json";

const SERVICE_ICON_RULES: [RegExp, string][] = [
  [/\bec2\b|amazon ec2|aws_instance/i, "Amazon EC2"],
  [/\bebs\b|elastic block store/i, "Amazon Elastic Block Store"],
  [/\bvpc\b|virtual private cloud/i, "Amazon Virtual Private Cloud"],
  [/public subnet/i, "Public subnet"],
  [/private subnet/i, "Private subnet"],
  [/\bregion\b/i, "Region"],
  [/aws account/i, "AWS Account"],
  [/corporate data center|on-premises|on premises/i, "Corporate data center"],
  [/auto scaling/i, "Amazon EC2 Auto Scaling"],
  [/route\s*53/i, "Amazon Route 53"],
  [/cloudfront/i, "Amazon CloudFront"],
  [/\bwaf\b/i, "AWS WAF"],
  [/api gateway/i, "Amazon API Gateway"],
  [/\blambda\b/i, "AWS Lambda"],
  [/dynamodb/i, "Amazon DynamoDB"],
  [/\bsqs\b/i, "Amazon Simple Queue Service"],
  [/\bsns\b/i, "Amazon Simple Notification Service"],
  [/eventbridge/i, "Amazon EventBridge"],
  [/cloudwatch/i, "Amazon CloudWatch"],
  [/\beks\b/i, "Amazon Elastic Kubernetes Service"],
  [/\becr\b/i, "Amazon Elastic Container Registry"],
  [/\becs\b|fargate/i, "Amazon Elastic Container Service"],
  [/\balb\b|load balancer/i, "Elastic Load Balancing"],
  [/\brds\b|aurora/i, "Amazon RDS"],
  [/s3/i, "Amazon Simple Storage Service"],
  [/bedrock/i, "Amazon Bedrock"],
  [/opensearch/i, "Amazon OpenSearch Service"],
  [/data firehose|firehose/i, "Amazon Data Firehose"],
  [/kinesis/i, "Amazon Kinesis"],
  [/glue/i, "AWS Glue"],
  [/athena/i, "Amazon Athena"],
  [/lake formation/i, "AWS Lake Formation"],
  [/organizations/i, "AWS Organizations"],
  [/control tower/i, "AWS Control Tower"],
  [/cloudtrail/i, "AWS CloudTrail"],
  [/\bconfig\b/i, "AWS Config"],
  [/guardduty/i, "Amazon GuardDuty"],
  [/direct connect/i, "AWS Direct Connect"],
  [/transit gateway/i, "AWS Transit Gateway"],
  [/network firewall/i, "AWS Network Firewall"],
  [/secrets manager|secretsmanager/i, "AWS Secrets Manager"],
  [/\bkms\b|key management/i, "AWS Key Management Service"],
  [/\biam\b|identity and access/i, "AWS Identity and Access Management"],
];

export function getAwsServiceIconsForLabel(label: string) {
  return SERVICE_ICON_RULES.filter(([pattern]) => pattern.test(label))
    .map(([, name]) => awsIconCatalog.find((icon) => icon.name === name))
    .filter((icon): icon is (typeof awsIconCatalog)[number] => Boolean(icon))
    .slice(0, 2);
}

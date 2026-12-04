// Label-based architecture checks that run entirely in the browser. They read
// diagram text only; they can't verify configuration of a deployed system.

import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";

export type ReviewFinding = { id: string; message: string; relatedIds: string[] };

export function reviewArchitecture(allElements: readonly ExcalidrawElement[]): ReviewFinding[] {
  const elements = allElements.filter((element) => !element.isDeleted);
  const labels = elements.filter((element) => element.type === "text");
  const textOf = (element: ExcalidrawElement) => (element.type === "text" ? element.text : "");
  const fullText = labels.map(textOf).join(" ").toLowerCase();
  const related = (pattern: RegExp) => [...new Set(labels.filter((element) => pattern.test(textOf(element))).flatMap((element) =>
    element.type === "text" && element.containerId ? [element.id, element.containerId] : [element.id]))];
  const findings: ReviewFinding[] = [];
  const add = (id: string, message: string, pattern?: RegExp) => findings.push({ id, message, relatedIds: pattern ? related(pattern) : [] });

  const aws = /\baws\b|amazon|\bvpc\b|\bsubnet\b|\beks\b|\bec2\b|\blambda\b/.test(fullText);
  const publicEdge = /public|internet|0\.0\.0\.0|internet gateway/.test(fullText);
  const hasControl = /waf|firewall|security group|network acl|shield/.test(fullText);
  const storagePattern = /database|\brds\b|dynamodb|aurora|postgres|mysql|\bs3\b|storage|\befs\b/;
  const hasRecovery = /multi.?az|replica|replication|backup|standby|failover|global table|recovery/.test(fullText);
  const hasApi = /api gateway|\brest api\b|http api|\balb\b|application load balancer/.test(fullText);
  const hasAuth = /cognito|identity|\boidc\b|oauth|authentication|authorization|authn|authz/.test(fullText);
  const hasBoundaries = /trust boundary|security boundary|\baccount\b|\bregion\b|\bvpc\b|subnet/.test(fullText);
  const arrows = elements.filter((element) => element.type === "arrow");
  const labeledArrows = arrows.filter((arrow) => labels.some((label) => label.type === "text" && label.containerId === arrow.id));

  if (elements.length < 3) add("scope", "Add a title, scope, and system boundary before reviewing.");
  if (aws && !/(availability zone|\baz\b|multi.?az)/.test(fullText)) add("az", "Label availability zones and call out components that run in only one zone.", /vpc|subnet|availability zone|application|database|rds|eks|ecs/i);
  if (publicEdge && !hasControl) add("edge", "A public edge is shown, but no WAF, firewall, security group, or network ACL.", /public|internet|0\.0\.0\.0|internet gateway/i);
  if (storagePattern.test(fullText) && !hasRecovery) add("recovery", "A stateful service has no visible backup, replica, standby, or failover path.", storagePattern);
  if (hasApi && !hasAuth) add("auth", "An API or load balancer is shown without an authentication or authorization control.", /api gateway|rest api|http api|alb|load balancer/i);
  if (!hasBoundaries) add("boundaries", "Mark the account, region, network, or trust boundaries that affect ownership and security.");
  if (!arrows.length) add("flows", "Add connectors to show the main request and data paths.");
  else if (labeledArrows.length < arrows.length) add("labels", `${arrows.length - labeledArrows.length} of ${arrows.length} connectors have no label. Note protocols and trust-boundary crossings.`);
  return findings;
}

export function focusFinding(api: ExcalidrawImperativeAPI, finding: ReviewFinding) {
  const related = api.getSceneElements().filter((element) => finding.relatedIds.includes(element.id));
  if (!related.length) return false;
  api.updateScene({ appState: { selectedElementIds: Object.fromEntries(related.map((element) => [element.id, true])) } });
  api.scrollToContent(related, { fitToContent: true, animate: true });
  return true;
}

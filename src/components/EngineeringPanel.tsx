"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { convertToExcalidrawElements, MIME_TYPES, newElementWith, viewportCoordsToSceneCoords } from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI, LibraryItems } from "@excalidraw/excalidraw/types";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { ExcalidrawElementSkeleton } from "@excalidraw/excalidraw/data/transform";
import { nanoid } from "nanoid";
import { AlignStartHorizontal, ArrowDown, ArrowRight, BookOpen, Cloud, Download, FolderPlus, Info, Search, Settings, Shapes, ShieldCheck, Sparkles, Star, Upload, X } from "lucide-react";
import packageJson from "../../package.json";
import awsIconCatalog from "@/lib/awsIconCatalog.json";
import { LIBRARY_ITEMS } from "@/lib/libraryItems";
import { AWS_ICON_ALIASES, AWS_ICON_PACK } from "@/lib/awsIconPack";
import { getAwsServiceIconsForLabel } from "@/lib/awsServiceIcons";
import type { LocalBoard } from "@/lib/localWorkspace";
import { STARTER_TEMPLATES } from "@/lib/starterTemplates";
import type { ImportShape } from "@/lib/diagramFormats";
import { generateMermaidLocally, localAIAvailability } from "@/lib/localAI";
import { parseMermaidToExcalidraw } from "@excalidraw/mermaid-to-excalidraw";

type AwsIcon = (typeof awsIconCatalog)[number];
type Tab = "aws" | "components" | "starters" | "boards" | "review" | "arrange" | "ai" | "settings";
type AwsIconView = "all" | "favorites" | "recent";
type AwsBoundaryPreset = { name: string; width: number; height: number; color: string };

type Props = {
  api: ExcalidrawImperativeAPI;
  boards: LocalBoard[];
  activeBoardId: string;
  saveStatus: string;
  theme: "light" | "dark";
  libraryItems: LibraryItems;
  initialTab?: Tab;
  onClose: () => void;
  onToggleTheme: () => void;
  onCreateBoard: () => void;
  onSwitchBoard: (id: string) => void;
  onRenameBoard: (id: string, name: string) => void;
  onDuplicateBoard: (id: string) => void;
  onDeleteBoard: (id: string) => void;
  onRestoreSnapshot: (id: string) => void;
  onExportWorkspace: () => void;
  onImportWorkspace: () => void;
};

const TABS: { id: Tab; label: string; icon: typeof Cloud }[] = [
  { id: "aws", label: "AWS icons", icon: Cloud },
  { id: "components", label: "Library", icon: Shapes },
  { id: "starters", label: "Starters", icon: BookOpen },
  { id: "boards", label: "Boards", icon: FolderPlus },
  { id: "review", label: "Review", icon: ShieldCheck },
  { id: "arrange", label: "Arrange", icon: AlignStartHorizontal },
  { id: "ai", label: "Local AI", icon: Sparkles },
  { id: "settings", label: "Settings", icon: Settings },
];

const WORKSPACE_COMMANDS: { id: string; label: string; hint: string; tab?: Tab }[] = [
  { id: "aws", label: "AWS icons", hint: "Browse bundled AWS services", tab: "aws" },
  { id: "components", label: "Component library", hint: "Search and insert reusable shapes", tab: "components" },
  { id: "starters", label: "AWS starters", hint: "Browse architecture patterns", tab: "starters" },
  { id: "boards", label: "Boards", hint: "Manage local diagrams", tab: "boards" },
  { id: "review", label: "Architecture review", hint: "Show local diagram checks", tab: "review" },
  { id: "arrange", label: "Arrange selection", hint: "Align or distribute shapes", tab: "arrange" },
  { id: "ai", label: "Local AI draft", hint: "Create an on-device Mermaid draft", tab: "ai" },
  { id: "settings", label: "Settings and About", hint: "Version, theme, shortcuts, and credits", tab: "settings" },
  { id: "new-board", label: "Create new board", hint: "Start a separate local diagram" },
  { id: "export-backup", label: "Export workspace backup", hint: "Download boards and local preferences" },
  { id: "import-backup", label: "Import workspace backup", hint: "Restore boards from a backup file" },
];

const AWS_BOUNDARY_PRESETS: AwsBoundaryPreset[] = [
  { name: "AWS account", width: 760, height: 500, color: "#868e96" },
  { name: "AWS Region", width: 760, height: 500, color: "#9775fa" },
  { name: "VPC", width: 650, height: 400, color: "#9775fa" },
  { name: "Availability Zone", width: 360, height: 280, color: "#748ffc" },
  { name: "Public subnet", width: 300, height: 210, color: "#4dabf7" },
  { name: "Private subnet", width: 300, height: 210, color: "#339af0" },
  { name: "Security boundary", width: 650, height: 400, color: "#fa5252" },
];

const awsSvgCache = new Map<string, Promise<string>>();

function makeSvgFile(id: string, dataURL: string) {
  return { id: id as never, mimeType: MIME_TYPES.svg, dataURL: dataURL as never, created: Date.now() };
}

function getSceneCenter(api: ExcalidrawImperativeAPI) {
  const appState = api.getAppState();
  return viewportCoordsToSceneCoords({
    clientX: appState.offsetLeft + appState.width / 2,
    clientY: appState.offsetTop + appState.height / 2,
  }, appState);
}

async function applyShapes(api: ExcalidrawImperativeAPI, shapes: ImportShape[]) {
  const center = getSceneCenter(api);
  const minX = Math.min(...shapes.map((shape) => Math.min(shape.x, shape.x + (shape.width ?? 0))));
  const maxX = Math.max(...shapes.map((shape) => Math.max(shape.x, shape.x + (shape.width ?? 0))));
  const minY = Math.min(...shapes.map((shape) => Math.min(shape.y, shape.y + (shape.height ?? 0))));
  const maxY = Math.max(...shapes.map((shape) => Math.max(shape.y, shape.y + (shape.height ?? 0))));
  const existing = api.getSceneElements().filter((element) => !element.isDeleted);
  const target = existing.length ? {
    x: Math.max(center.x, Math.max(...existing.map((element) => element.x + element.width)) + 180 + (maxX - minX) / 2),
    y: (Math.min(...existing.map((element) => element.y)) + Math.max(...existing.map((element) => element.y + element.height))) / 2,
  } : center;
  const dx = target.x - (minX + maxX) / 2;
  const dy = target.y - (minY + maxY) / 2;
  const serviceIcons = await Promise.all(shapes.map(async (shape) => {
    if (!shape.text || /region|availability zone|subnet|data lake|vpc|organization|boundary|^aws cloud/i.test(shape.text)) return [];
    const matched = getAwsServiceIconsForLabel(shape.text);
    return Promise.all(matched.map(async (icon) => {
      let pending = awsSvgCache.get(icon.src);
      if (!pending) {
        pending = fetch(icon.src).then(async (response) => {
          if (!response.ok) throw new Error(`Could not load the ${icon.name} icon.`);
          const bytes = new TextEncoder().encode(await response.text());
          let binary = "";
          bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
          return `data:image/svg+xml;base64,${btoa(binary)}`;
        });
        awsSvgCache.set(icon.src, pending);
      }
      return { icon, dataURL: await pending };
    }));
  }));
  const templateFilesBySource = new Map<string, { fileId: string; dataURL: string }>();
  serviceIcons.flat().forEach(({ icon, dataURL }) => {
    if (!templateFilesBySource.has(icon.src)) templateFilesBySource.set(icon.src, { fileId: nanoid(), dataURL });
  });
  const files = [...templateFilesBySource.values()].map(({ fileId, dataURL }) => makeSvgFile(fileId, dataURL));
  const skeleton = shapes.map((shape, index) => {
    const icons = serviceIcons[index];
    if (shape.type === "arrow" || shape.type === "line") {
      return {
        type: shape.type, x: shape.x + dx, y: shape.y + dy,
        points: shape.points ?? [[0, 0], [shape.width ?? 100, shape.height ?? 0]],
        strokeColor: shape.stroke ?? "#495057", endArrowhead: shape.type === "arrow" ? "arrow" : null,
        ...(shape.text ? { label: { text: shape.text, fontSize: 14 } } : {}),
      };
    }
    if (shape.type === "text") {
      return { type: "text", x: shape.x + dx, y: shape.y + dy, text: shape.text ?? "", fontSize: 16 };
    }
    return {
      type: shape.type, x: shape.x + dx, y: shape.y + dy - (icons.length ? 7 : 0),
      width: shape.width ?? 150, height: (shape.height ?? 70) + (icons.length ? 14 : 0),
      backgroundColor: shape.fill ?? "#ffffff", strokeColor: shape.stroke ?? "#495057",
      fillStyle: "solid", roughness: 0,
      ...(shape.text ? { label: { text: shape.text, fontSize: icons.length ? 12 : 14, verticalAlign: icons.length ? "bottom" : "middle" } } : {}),
    };
  }) as ExcalidrawElementSkeleton[];
  const imageSkeleton = shapes.flatMap((shape, index) => {
    const icons = serviceIcons[index];
    if (!icons.length) return [];
    const size = icons.length > 1 ? 26 : 32;
    const gap = 3;
    const totalWidth = icons.length * size + (icons.length - 1) * gap;
    return icons.map(({ icon }, iconIndex) => {
      const fileId = templateFilesBySource.get(icon.src)!.fileId;
      return {
        type: "image", x: shape.x + dx + ((shape.width ?? 150) - totalWidth) / 2 + iconIndex * (size + gap),
        y: shape.y + dy - 3, width: size, height: size, fileId,
      };
    });
  }) as ExcalidrawElementSkeleton[];
  skeleton.push(...imageSkeleton);
  if (files.length) api.addFiles(files);
  const elements = convertToExcalidrawElements(skeleton, { regenerateIds: true });
  api.updateScene({ elements: [...api.getSceneElements(), ...elements], captureUpdate: "IMMEDIATELY" });
  api.scrollToContent(elements, { fitToContent: true });
  if (existing.length) api.setToast({ message: "Starter added beside the existing diagram", duration: 2200 });
}

function insertAwsBoundary(api: ExcalidrawImperativeAPI, preset: AwsBoundaryPreset) {
  const scene = api.getSceneElements();
  const selectedIds = api.getAppState().selectedElementIds;
  const selected = scene.filter((element) => selectedIds[element.id]);
  const source = selected.length ? selected : [];
  const minX = source.length ? Math.min(...source.map((element) => element.x)) - 32 : getSceneCenter(api).x - preset.width / 2;
  const minY = source.length ? Math.min(...source.map((element) => element.y)) - 52 : getSceneCenter(api).y - preset.height / 2;
  const contentWidth = source.length ? Math.max(...source.map((element) => element.x + element.width)) - Math.min(...source.map((element) => element.x)) + 64 : preset.width;
  const contentHeight = source.length ? Math.max(...source.map((element) => element.y + element.height)) - Math.min(...source.map((element) => element.y)) + 80 : preset.height;
  const width = Math.max(preset.width, contentWidth);
  const height = Math.max(preset.height, contentHeight);
  const [boundary] = convertToExcalidrawElements([{
    type: "rectangle", x: minX, y: minY, width, height,
    backgroundColor: "transparent", strokeColor: preset.color, strokeWidth: 2,
    fillStyle: "solid", roughness: 0,
    label: { text: preset.name, fontSize: 18, textAlign: "left", verticalAlign: "top" },
  }] as ExcalidrawElementSkeleton[], { regenerateIds: true });
  api.updateScene({ elements: [boundary, ...scene], captureUpdate: "IMMEDIATELY" });
}

function insertMultiAzVpcLayout(api: ExcalidrawImperativeAPI) {
  const center = getSceneCenter(api);
  const x = center.x - 500;
  const y = center.y - 320;
  const boundary = (name: string, x: number, y: number, width: number, height: number, color: string): ExcalidrawElementSkeleton => ({
    type: "rectangle", x, y, width, height, backgroundColor: "transparent", strokeColor: color,
    strokeWidth: 2, fillStyle: "solid", roughness: 0,
    label: { text: name, fontSize: 16, textAlign: "left", verticalAlign: "top" },
  });
  const skeleton = [
    boundary("AWS Region", x, y, 1000, 640, "#8b63cc"),
    boundary("VPC · 10.0.0.0/16", x + 28, y + 48, 944, 560, "#a17ad9"),
    boundary("Availability Zone A", x + 52, y + 104, 438, 476, "#6a94c7"),
    boundary("Availability Zone B", x + 510, y + 104, 438, 476, "#6a94c7"),
    boundary("Public subnet", x + 70, y + 160, 402, 170, "#58a7c8"),
    boundary("Private subnet", x + 70, y + 365, 402, 190, "#4c91b6"),
    boundary("Public subnet", x + 528, y + 160, 402, 170, "#58a7c8"),
    boundary("Private subnet", x + 528, y + 365, 402, 190, "#4c91b6"),
  ];
  const elements = convertToExcalidrawElements(skeleton, { regenerateIds: true });
  api.updateScene({ elements: [...api.getSceneElements(), ...elements], captureUpdate: "IMMEDIATELY" });
  api.scrollToContent(elements, { fitToContent: true });
}

function insertThreeTierSwimlanes(api: ExcalidrawImperativeAPI) {
  const center = getSceneCenter(api);
  const x = center.x - 500;
  const y = center.y - 330;
  const lanes = [
    { name: "Presentation", color: "#3b9ca6" },
    { name: "Application services", color: "#4385bd" },
    { name: "Data", color: "#8268b6" },
  ];
  const skeleton = lanes.map((lane, index): ExcalidrawElementSkeleton => ({
    type: "rectangle", x, y: y + index * 220, width: 1000, height: 200,
    backgroundColor: "transparent", strokeColor: lane.color, strokeWidth: 2,
    fillStyle: "solid", roughness: 0,
    label: { text: lane.name, fontSize: 16, textAlign: "left", verticalAlign: "top" },
  }));
  const elements = convertToExcalidrawElements(skeleton, { regenerateIds: true });
  api.updateScene({ elements: [...api.getSceneElements(), ...elements], captureUpdate: "IMMEDIATELY" });
  api.scrollToContent(elements, { fitToContent: true });
}

type ArchitectureFinding = { message: string; relatedIds: string[] };

function buildArchitectureReview(elements: readonly ExcalidrawElement[]): ArchitectureFinding[] {
  const labels = elements.filter((element) => element.type === "text");
  const textOf = (element: ExcalidrawElement) => element.type === "text" ? element.text : "";
  const fullText = labels.map(textOf).join(" ").toLowerCase();
  const related = (pattern: RegExp) => [...new Set(labels.filter((element) => pattern.test(textOf(element))).flatMap((element) =>
    element.type === "text" && element.containerId ? [element.id, element.containerId] : [element.id]))];
  const findings: ArchitectureFinding[] = [];
  const add = (message: string, pattern?: RegExp) => findings.push({
    message,
    relatedIds: pattern ? related(pattern) : elements.filter((element) => !element.isDeleted).slice(0, 6).map((element) => element.id),
  });
  const aws = /\baws\b|amazon|\bvpc\b|\bsubnet\b|\beks\b|\bec2\b|\blambda\b/.test(fullText);
  const publicEdge = /public|internet|0\.0\.0\.0|internet gateway/.test(fullText);
  const hasControl = /waf|firewall|security group|network acl|shield/.test(fullText);
  const storagePattern = /database|\brds\b|dynamodb|aurora|postgres|mysql|\bs3\b|storage|\befs\b/;
  const stateful = storagePattern.test(fullText);
  const hasRecovery = /multi.?az|replica|replication|backup|standby|failover|global table|recovery/.test(fullText);
  const hasApi = /api gateway|\brest api\b|http api|\balb\b|application load balancer/.test(fullText);
  const hasAuth = /cognito|identity|\boidc\b|oauth|authentication|authorization|authn|authz/.test(fullText);
  const boundaries = /trust boundary|security boundary|\baccount\b|\bregion\b|\bvpc\b|subnet/.test(fullText);
  const arrows = elements.filter((element) => element.type === "arrow" && !element.isDeleted);
  const arrowLabels = labels.filter((element) => element.type === "text" && element.containerId && arrows.some((arrow) => arrow.id === element.containerId));

  if (elements.filter((element) => !element.isDeleted).length < 3) add("Add a title, scope, and system boundary before reviewing the design.");
  if (aws && !/(availability zone|\baz\b|multi.?az)/.test(fullText)) add("AWS design: label availability zones and call out components that run in only one zone.", /vpc|subnet|availability zone|application|database|rds|eks|ecs/i);
  if (publicEdge && !hasControl) add("A public edge is labeled, but no WAF, firewall, security group, or network ACL is apparent.", /public|internet|0\.0\.0\.0|internet gateway/i);
  if (stateful && !hasRecovery) add("A stateful service is present without a visible backup, replica, standby, or failover path.", storagePattern);
  if (hasApi && !hasAuth) add("An API or application load balancer is shown without a visible authentication or authorization control.", /api gateway|rest api|http api|alb|load balancer/i);
  if (!boundaries) add("Mark the AWS account, region, network, or trust boundaries that affect ownership and security.");
  if (!arrows.length) add("Add connectors to show the main request and data paths.");
  else if (arrowLabels.length < arrows.length) add(`${arrows.length - arrowLabels.length} of ${arrows.length} connectors have no visible label; note important protocols and trust-boundary crossings.`, /api|database|queue|stream|gateway|service|client|application/i);

  if (!findings.length) add("These label-based checks found no obvious gap. Review the diagram against your workload requirements.");
  return findings;
}

function focusFinding(api: ExcalidrawImperativeAPI, finding: ArchitectureFinding) {
  const related = api.getSceneElements().filter((element) => finding.relatedIds.includes(element.id));
  if (!related.length) return;
  api.updateScene({ appState: { selectedElementIds: Object.fromEntries(related.map((element) => [element.id, true])) } });
  api.scrollToContent(related, { fitToContent: true });
}

function arrangeSelection(api: ExcalidrawImperativeAPI, mode: "left" | "center" | "right" | "top" | "middle" | "bottom" | "distribute" | "distribute-vertical") {
  const selectedIds = api.getAppState().selectedElementIds;
  const scene = api.getSceneElements();
  const selected = scene.filter((element) => selectedIds[element.id]);
  if (selected.length < 2) {
    api.setToast({ message: "Select at least two elements to arrange them", duration: 2000 });
    return;
  }
  const updates = new Map<string, ExcalidrawElement>();
  if (mode === "left") {
    const left = Math.min(...selected.map((element) => element.x));
    selected.forEach((element) => updates.set(element.id, newElementWith(element, { x: left }, true)));
  } else if (mode === "center") {
    const center = (Math.min(...selected.map((element) => element.x)) + Math.max(...selected.map((element) => element.x + element.width))) / 2;
    selected.forEach((element) => updates.set(element.id, newElementWith(element, { x: center - element.width / 2 }, true)));
  } else if (mode === "right") {
    const right = Math.max(...selected.map((element) => element.x + element.width));
    selected.forEach((element) => updates.set(element.id, newElementWith(element, { x: right - element.width }, true)));
  } else if (mode === "top") {
    const top = Math.min(...selected.map((element) => element.y));
    selected.forEach((element) => updates.set(element.id, newElementWith(element, { y: top }, true)));
  } else if (mode === "middle") {
    const middle = (Math.min(...selected.map((element) => element.y)) + Math.max(...selected.map((element) => element.y + element.height))) / 2;
    selected.forEach((element) => updates.set(element.id, newElementWith(element, { y: middle - element.height / 2 }, true)));
  } else if (mode === "bottom") {
    const bottom = Math.max(...selected.map((element) => element.y + element.height));
    selected.forEach((element) => updates.set(element.id, newElementWith(element, { y: bottom - element.height }, true)));
  } else if (mode === "distribute-vertical") {
    const ordered = [...selected].sort((top, bottom) => top.y - bottom.y);
    const start = ordered[0].y;
    const end = ordered[ordered.length - 1].y + ordered[ordered.length - 1].height;
    const totalHeight = ordered.reduce((sum, element) => sum + element.height, 0);
    const gap = Math.max(0, (end - start - totalHeight) / (ordered.length - 1));
    let y = start;
    ordered.forEach((element) => {
      updates.set(element.id, newElementWith(element, { y }, true));
      y += element.height + gap;
    });
  } else {
    const ordered = [...selected].sort((left, right) => left.x - right.x);
    const start = ordered[0].x;
    const end = ordered[ordered.length - 1].x + ordered[ordered.length - 1].width;
    const totalWidth = ordered.reduce((sum, element) => sum + element.width, 0);
    const gap = Math.max(0, (end - start - totalWidth) / (ordered.length - 1));
    let x = start;
    ordered.forEach((element) => {
      updates.set(element.id, newElementWith(element, { x }, true));
      x += element.width + gap;
    });
  }
  api.updateScene({ elements: scene.map((element) => updates.get(element.id) ?? element), captureUpdate: "IMMEDIATELY" });
}

function connectSelectedShapes(api: ExcalidrawImperativeAPI, label: string) {
  const selectedIds = api.getAppState().selectedElementIds;
  const selected = api.getSceneElements().filter((element) => selectedIds[element.id] && ["rectangle", "ellipse", "diamond"].includes(element.type));
  if (selected.length < 2) {
    api.setToast({ message: "Select two shapes to connect them", duration: 2200 });
    return;
  }
  const [left, right] = [...selected].sort((a, b) => (a.x + a.width / 2) - (b.x + b.width / 2));
  const startX = left.x + left.width;
  const endX = right.x;
  if (endX <= startX + 12) {
    api.setToast({ message: "Move the selected shapes apart to add a connector", duration: 2400 });
    return;
  }
  const startY = left.y + left.height / 2;
  const endY = right.y + right.height / 2;
  const topY = Math.min(startY, endY);
  const bendX = (startX + endX) / 2;
  const points: [number, number][] = [
    [0, startY - topY],
    [bendX - startX, startY - topY],
    [bendX - startX, endY - topY],
    [endX - startX, endY - topY],
  ];
  const skeleton: ExcalidrawElementSkeleton[] = [{
    type: "arrow", x: startX, y: topY, width: endX - startX, height: Math.max(1, Math.abs(endY - startY)),
    points, endArrowhead: "arrow", startArrowhead: null, strokeWidth: 2, roughness: 0,
    start: { id: left.id, type: left.type as "rectangle" | "ellipse" | "diamond" },
    end: { id: right.id, type: right.type as "rectangle" | "ellipse" | "diamond" },
    ...(label.trim() ? { label: { text: label.trim(), fontSize: 14, textAlign: "center" as const } } : {}),
  }];
  const elements = convertToExcalidrawElements(skeleton, { regenerateIds: true });
  api.updateScene({ elements: [...api.getSceneElements(), ...elements], captureUpdate: "IMMEDIATELY" });
  api.scrollToContent(elements, { fitToContent: true });
}

function frameSelectedShapes(api: ExcalidrawImperativeAPI, name: string) {
  const selectedIds = api.getAppState().selectedElementIds;
  const scene = api.getSceneElements();
  const selected = scene.filter((element) => selectedIds[element.id]);
  if (!selected.length) {
    api.setToast({ message: "Select shapes to place them in a named frame", duration: 2200 });
    return;
  }
  const minX = Math.min(...selected.map((element) => element.x));
  const minY = Math.min(...selected.map((element) => element.y));
  const maxX = Math.max(...selected.map((element) => element.x + element.width));
  const maxY = Math.max(...selected.map((element) => element.y + element.height));
  const [frame] = convertToExcalidrawElements([{
    type: "frame", x: minX - 28, y: minY - 56, width: maxX - minX + 56, height: maxY - minY + 84,
    children: selected.map((element) => element.id), name: name.trim() || "System boundary",
  }] as ExcalidrawElementSkeleton[], { regenerateIds: true });
  api.updateScene({ elements: [...scene, frame], captureUpdate: "IMMEDIATELY" });
  api.scrollToContent([frame, ...selected], { fitToContent: true });
}

export default function EngineeringPanel({
  api, boards, activeBoardId, saveStatus, theme, libraryItems, initialTab, onClose, onToggleTheme, onCreateBoard,
  onSwitchBoard, onRenameBoard, onDuplicateBoard, onDeleteBoard,
  onRestoreSnapshot, onExportWorkspace, onImportWorkspace,
}: Props) {
  const panelRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  const [tab, setTab] = useState<Tab>(initialTab ?? "aws");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [iconView, setIconView] = useState<AwsIconView>("all");
  const [selectedAwsIconId, setSelectedAwsIconId] = useState<string | null>(null);
  const [starterQuery, setStarterQuery] = useState("");
  const [starterCategory, setStarterCategory] = useState("All patterns");
  const [componentQuery, setComponentQuery] = useState("");
  const [commandQuery, setCommandQuery] = useState("");
  const [dismissedFindings, setDismissedFindings] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { const saved = JSON.parse(localStorage.getItem("forgeboard-favorite-aws-icons") ?? "[]"); return Array.isArray(saved) ? saved : []; }
    catch { return []; }
  });
  const [recent, setRecent] = useState<string[]>(() => {
    try { const saved = JSON.parse(localStorage.getItem("forgeboard-recent-aws-icons") ?? "[]"); return Array.isArray(saved) ? saved : []; }
    catch { return []; }
  });
  const [aiState, setAiState] = useState("Checking for an on-device model…");
  const [aiPrompt, setAiPrompt] = useState("");
  const [connectorLabel, setConnectorLabel] = useState("");
  const [frameName, setFrameName] = useState("System boundary");
  const [mermaidDraft, setMermaidDraft] = useState("");
  const [aiBusy, setAiBusy] = useState(false);

  useEffect(() => {
    void localAIAvailability().then(setAiState).catch(() => setAiState("On-device AI is unavailable."));
  }, []);

  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    const focusable = () => [...(panel?.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [href], [tabindex]:not([tabindex='-1'])") ?? [])]
      .filter((element) => !element.hasAttribute("hidden"));
    const initial = window.setTimeout(() => (panel?.querySelector<HTMLElement>('input[aria-label="Search workspace tools and actions"]') ?? focusable()[0] ?? panel)?.focus(), 0);
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) {
        event.preventDefault();
        panel?.focus();
        return;
      }
      if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault();
        items[items.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === items[items.length - 1]) {
        event.preventDefault();
        items[0].focus();
      }
    };
    panel?.addEventListener("keydown", trapFocus);
    return () => {
      window.clearTimeout(initial);
      panel?.removeEventListener("keydown", trapFocus);
      previousFocus?.focus();
    };
  }, []);

  const categories = useMemo(() => ["All categories", ...new Set(awsIconCatalog.map((icon) => icon.category))], []);
  const visibleIcons = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...awsIconCatalog]
      .filter((icon) => category === "All categories" || icon.category === category)
      .filter((icon) => iconView === "all" || (iconView === "favorites" ? favorites.includes(icon.id) : recent.includes(icon.id)))
      .filter((icon) => {
        if (!needle) return true;
        const text = `${icon.name} ${icon.category} ${icon.id} ${(AWS_ICON_ALIASES[icon.name] ?? []).join(" ")}`.toLowerCase();
        return text.includes(needle);
      })
      .sort((left, right) => {
        const leftFav = favorites.includes(left.id) ? 1 : 0;
        const rightFav = favorites.includes(right.id) ? 1 : 0;
        if (leftFav !== rightFav) return rightFav - leftFav;
        const leftRecent = recent.indexOf(left.id);
        const rightRecent = recent.indexOf(right.id);
        if (leftRecent >= 0 || rightRecent >= 0) return (leftRecent < 0 ? 999 : leftRecent) - (rightRecent < 0 ? 999 : rightRecent);
        return left.name.localeCompare(right.name);
      });
  }, [category, favorites, iconView, query, recent]);
  const selectedAwsIcon = awsIconCatalog.find((icon) => icon.id === selectedAwsIconId);
  const starterCategories = useMemo(() => ["All patterns", ...new Set(STARTER_TEMPLATES.map((item) => item.category ?? "Architecture"))], []);
  const visibleStarters = useMemo(() => STARTER_TEMPLATES.filter((item) => {
    const itemCategory = item.category ?? "Architecture";
    const needle = starterQuery.trim().toLowerCase();
    return (starterCategory === "All patterns" || starterCategory === itemCategory)
      && (!needle || `${item.name} ${item.description} ${itemCategory}`.toLowerCase().includes(needle));
  }), [starterCategory, starterQuery]);
  const builtInLibraryIds = useMemo(() => new Set(LIBRARY_ITEMS.map((item) => item.id)), []);
  const customLibraryItems = useMemo(() => libraryItems.filter((item) => !builtInLibraryIds.has(item.id)), [builtInLibraryIds, libraryItems]);
  const visibleLibraryItems = useMemo(() => LIBRARY_ITEMS.filter((item) => item.id.replace(/[-_]/g, " ").toLowerCase().includes(componentQuery.trim().toLowerCase())), [componentQuery]);
  const visibleCustomLibraryItems = useMemo(() => customLibraryItems.filter((item) => `${item.name ?? ""} ${item.id}`.toLowerCase().includes(componentQuery.trim().toLowerCase())), [componentQuery, customLibraryItems]);
  const commandMatches = useMemo(() => {
    const needle = commandQuery.trim().toLowerCase();
    return needle ? WORKSPACE_COMMANDS.filter((command) => `${command.label} ${command.hint}`.toLowerCase().includes(needle)) : [];
  }, [commandQuery]);

  const runWorkspaceCommand = (id: string) => {
    const command = WORKSPACE_COMMANDS.find((item) => item.id === id);
    if (command?.tab) setTab(command.tab);
    else if (id === "new-board") onCreateBoard();
    else if (id === "export-backup") onExportWorkspace();
    else if (id === "import-backup") onImportWorkspace();
    setCommandQuery("");
  };

  const insertAwsIcon = async (icon: AwsIcon) => {
    try {
      const response = await fetch(icon.src);
      if (!response.ok) throw new Error("Icon asset could not be loaded.");
      const svg = await response.text();
      const bytes = new TextEncoder().encode(svg);
      let binary = "";
      bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
      const dataURL = `data:image/svg+xml;base64,${btoa(binary)}`;
      const fileId = nanoid();
      const center = getSceneCenter(api);
      api.addFiles([makeSvgFile(fileId, dataURL)]);
      const skeleton = [
        { type: "image", x: center.x - 42, y: center.y - 54, width: 84, height: 84, fileId },
        { type: "text", x: center.x - 95, y: center.y + 38, text: icon.name, fontSize: 15 },
      ] as ExcalidrawElementSkeleton[];
      const elements = convertToExcalidrawElements(skeleton, { regenerateIds: true });
      api.updateScene({ elements: [...api.getSceneElements(), ...elements], captureUpdate: "IMMEDIATELY" });
      api.scrollToContent(elements, { fitToContent: true });
      const nextRecent = [icon.id, ...recent.filter((id) => id !== icon.id)].slice(0, 24);
      setRecent(nextRecent);
      localStorage.setItem("forgeboard-recent-aws-icons", JSON.stringify(nextRecent));
    } catch (error) {
      api.setToast({ message: error instanceof Error ? error.message : "Could not add the icon", duration: 2500 });
    }
  };

  const toggleFavorite = (iconId: string) => {
    const next = favorites.includes(iconId) ? favorites.filter((id) => id !== iconId) : [...favorites, iconId];
    setFavorites(next);
    localStorage.setItem("forgeboard-favorite-aws-icons", JSON.stringify(next));
  };

  const insertTemplate = async (templateId: string) => {
    const template = STARTER_TEMPLATES.find((item) => item.id === templateId);
    if (!template) return;
    try { await applyShapes(api, template.shapes); }
    catch (error) { api.setToast({ message: error instanceof Error ? error.message : "Could not insert this AWS starter", duration: 2500 }); }
  };

  const insertLibraryItem = (item: (typeof LIBRARY_ITEMS)[number] | LibraryItems[number]) => {
    if (!item.elements.length) return;
    const normalized = convertToExcalidrawElements(item.elements as unknown as ExcalidrawElementSkeleton[], { regenerateIds: true });
    const minX = Math.min(...normalized.map((element) => element.x));
    const maxX = Math.max(...normalized.map((element) => element.x + element.width));
    const minY = Math.min(...normalized.map((element) => element.y));
    const maxY = Math.max(...normalized.map((element) => element.y + element.height));
    const center = getSceneCenter(api);
    const dx = center.x - (minX + maxX) / 2;
    const dy = center.y - (minY + maxY) / 2;
    const elements = normalized.map((element) => newElementWith(element, { x: element.x + dx, y: element.y + dy }));
    api.updateScene({ elements: [...api.getSceneElements(), ...elements], captureUpdate: "IMMEDIATELY" });
    api.scrollToContent(elements, { fitToContent: true });
  };

  const createAIDraft = async () => {
    if (!aiPrompt.trim()) return;
    setAiBusy(true);
    setMermaidDraft("");
    try {
      const draft = await generateMermaidLocally(aiPrompt);
      await parseMermaidToExcalidraw(draft);
      setMermaidDraft(draft);
      setAiState("Draft ready. Review it, then insert it on the canvas.");
    } catch (error) {
      setAiState(error instanceof Error ? error.message : "Could not create a local draft.");
    } finally {
      setAiBusy(false);
    }
  };

  const insertAIDraft = async () => {
    try {
      const parsed = await parseMermaidToExcalidraw(mermaidDraft);
      if (parsed.files) api.addFiles(Object.values(parsed.files));
      const center = getSceneCenter(api);
      const skeleton = parsed.elements.map((element) => ({
        ...element,
        x: "x" in element && typeof element.x === "number" ? element.x + center.x - 300 : 0,
        y: "y" in element && typeof element.y === "number" ? element.y + center.y - 180 : 0,
      })) as ExcalidrawElementSkeleton[];
      const elements = convertToExcalidrawElements(skeleton, { regenerateIds: true });
      api.updateScene({ elements: [...api.getSceneElements(), ...elements], captureUpdate: "IMMEDIATELY" });
      api.scrollToContent(elements, { fitToContent: true });
      setMermaidDraft("");
    } catch (error) {
      setAiState(error instanceof Error ? error.message : "Could not insert this Mermaid draft.");
    }
  };

  const elements = api.getSceneElements();
  const reviews = buildArchitectureReview(elements);
  const visibleReviews = reviews.filter((finding) => !dismissedFindings.includes(finding.message));

  return (
    <div className="engineering-panel-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
        <section ref={panelRef} className="engineering-panel" role="dialog" aria-modal="true" aria-label="Engineering workspace" tabIndex={-1}>
        <header className="engineering-panel-header">
          <div className="engineering-panel-title"><div><div className="engineering-panel-eyebrow">WORKSPACE · ⌘K / CTRL+K</div><h2>Tools &amp; Library</h2></div><label className="workspace-command"><Search size={15} /><input value={commandQuery} onChange={(event) => setCommandQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && commandMatches[0]) runWorkspaceCommand(commandMatches[0].id); }} placeholder="Search tools and actions…" aria-label="Search workspace tools and actions" /></label></div>
          <button className="panel-close" onClick={onClose} aria-label="Close tools"><X size={18} /></button>
        </header>
        {commandQuery.trim() && <div className="workspace-command-results" role="listbox" aria-label="Workspace commands">{commandMatches.map((command) => <button key={command.id} role="option" aria-selected="false" onClick={() => runWorkspaceCommand(command.id)}><span><strong>{command.label}</strong><small>{command.hint}</small></span><ArrowRight size={14} /></button>)}{!commandMatches.length && <p>No tools or actions match that search.</p>}</div>}
        <nav className="engineering-tabs" aria-label="Engineering tools">
          {TABS.map(({ id, label, icon: Icon }) => <button key={id} className={tab === id ? "engineering-tab active" : "engineering-tab"} onClick={() => setTab(id)}><Icon size={15} />{label}</button>)}
        </nav>

        {tab === "aws" && <div className="engineering-panel-content">
          <div className="panel-section-heading"><div><h3>Official AWS architecture icons</h3><p>{awsIconCatalog.length} service, category, and boundary symbols bundled for offline use.</p></div></div>
          <div className="icon-filters">
            <label className="icon-search"><Search size={16} /><input aria-label="Search AWS icons by service, category, or abbreviation" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search services (S3, Lambda…)" autoFocus /></label>
            <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter AWS icon category">{categories.map((item) => <option key={item}>{item}</option>)}</select>
          </div>
          <div className="aws-icon-quickfilters" role="group" aria-label="AWS icon collection">
            {(["all", "favorites", "recent"] as const).map((view) => <button key={view} type="button" className={iconView === view ? "active" : ""} aria-pressed={iconView === view} onClick={() => setIconView(view)}>
              {view === "all" ? `All (${awsIconCatalog.length})` : view === "favorites" ? `Favorites (${favorites.length})` : `Recent (${recent.length})`}
            </button>)}
            <span className="aws-icon-result-count" aria-live="polite">Showing {visibleIcons.length}</span>
          </div>
          <div className="aws-icon-grid" aria-live="polite">
            {visibleIcons.map((icon) => <div className="aws-icon-card" key={icon.id}>
              <button className="aws-icon-insert" onClick={() => void insertAwsIcon(icon)} title={`Add ${icon.name} to canvas`} aria-label={`Add ${icon.name}, ${icon.category}, to canvas`}>
                <Image src={icon.src} alt="" width={54} height={54} loading="lazy" unoptimized />
                <span>{icon.name}</span><small>{icon.category}</small>
              </button>
              <button type="button" className={favorites.includes(icon.id) ? "aws-icon-favorite active" : "aws-icon-favorite"} onClick={() => toggleFavorite(icon.id)} aria-pressed={favorites.includes(icon.id)} aria-label={favorites.includes(icon.id) ? `Remove ${icon.name} from favorites` : `Favorite ${icon.name}`}><Star size={13} fill={favorites.includes(icon.id) ? "currentColor" : "none"} /></button>
              <button type="button" className="aws-icon-info" onClick={() => setSelectedAwsIconId(selectedAwsIconId === icon.id ? null : icon.id)} aria-expanded={selectedAwsIconId === icon.id} aria-label={`Details for ${icon.name}`}><Info size={13} /></button>
            </div>)}
            {!visibleIcons.length && <div className="panel-empty">{iconView === "favorites" && !favorites.length ? "Favorite AWS icons to keep them here." : iconView === "recent" && !recent.length ? "Icons you add will appear here." : "No AWS icons match these filters."}</div>}
          </div>
          {selectedAwsIcon && <section className="aws-icon-detail" aria-label={`${selectedAwsIcon.name} details`}>
            <div className="aws-icon-detail-heading"><Image src={selectedAwsIcon.src} alt="" width={48} height={48} unoptimized /><div><strong>{selectedAwsIcon.name}</strong><span>{selectedAwsIcon.category} · AWS Architecture Icons</span></div><button type="button" className="panel-close" onClick={() => setSelectedAwsIconId(null)} aria-label="Close service details"><X size={16} /></button></div>
            <dl><div><dt>Common search terms</dt><dd>{AWS_ICON_ALIASES[selectedAwsIcon.name]?.join(", ") || "Search by official service name or category."}</dd></div><div><dt>Bundled artwork</dt><dd>{selectedAwsIcon.src.replace(/^\//, "")}</dd></div><div><dt>Pack release</dt><dd>{AWS_ICON_PACK.releaseDate}</dd></div></dl>
            <button className="primary-action" onClick={() => void insertAwsIcon(selectedAwsIcon)}><ArrowRight size={14} />Add to canvas</button>
          </section>}
          <p className="panel-license-note">{AWS_ICON_PACK.name} • release {AWS_ICON_PACK.releaseDate} • <a href={AWS_ICON_PACK.source} target="_blank" rel="noreferrer">AWS usage guidance</a> · <a href={AWS_ICON_PACK.packageSource} target="_blank" rel="noreferrer">source package</a></p>
        </div>}

        {tab === "starters" && <div className="engineering-panel-content">
          <div className="panel-section-heading"><div><h3>AWS architecture starters</h3><p>Search editable reference patterns and insert one into the current canvas.</p></div></div>
          <div className="starter-filters"><label><Search size={15} /><input value={starterQuery} onChange={(event) => setStarterQuery(event.target.value)} aria-label="Search AWS architecture patterns" placeholder="Search architecture patterns" /></label><select aria-label="Filter AWS starter category" value={starterCategory} onChange={(event) => setStarterCategory(event.target.value)}>{starterCategories.map((item) => <option key={item}>{item}</option>)}</select></div>
          <div className="boundary-presets"><div><strong>AWS boundaries</strong><span>Wrap selected shapes, or add an empty boundary at the viewport center.</span></div><div className="boundary-preset-buttons">{AWS_BOUNDARY_PRESETS.map((preset) => <button key={preset.name} onClick={() => insertAwsBoundary(api, preset)}><span style={{ borderColor: preset.color }} />{preset.name}</button>)}</div></div>
          <button className="primary-action boundary-layout-action" onClick={() => insertMultiAzVpcLayout(api)}><Cloud size={14} />Add Multi-AZ VPC boundary layout</button>
          <div className="starter-result-count">{visibleStarters.length} of {STARTER_TEMPLATES.length} patterns</div>
          <div className="starter-list">{visibleStarters.map((template) => <article className="starter-card" key={template.id}>
            <div className="starter-card-preview" aria-hidden="true">{template.shapes.slice(0, 6).map((shape, index) => <span key={`${template.id}-${index}`} className={`starter-preview-shape starter-preview-${shape.type}`} style={{ gridColumn: `${index % 3 + 1}`, gridRow: `${Math.floor(index / 3) + 1}` }}>{shape.type === "text" ? "T" : ""}</span>)}</div>
            <div className="starter-card-copy"><h4>{template.name}</h4><p>{template.description}</p><span>{template.category ?? "Architecture"} · {template.shapes.length} editable components</span></div>
            <button className="starter-add" onClick={() => void insertTemplate(template.id)} aria-label={`Add ${template.name}`}><ArrowRight size={17} /></button>
          </article>)}</div>
          {!visibleStarters.length && <div className="panel-empty">No AWS patterns match those filters.</div>}
          <div className="starter-note">Examples are illustrative starting points. Validate service configuration, security, resilience, and costs for your workload.</div>
        </div>}

        {tab === "components" && <div className="engineering-panel-content">
          <div className="panel-section-heading"><div><h3>Engineering component library</h3><p>Insert reusable system, cloud, network, data, and engineering shapes.</p></div></div>
          <label className="component-search"><Search size={15} /><input value={componentQuery} onChange={(event) => setComponentQuery(event.target.value)} placeholder="Search components" aria-label="Search reusable components" /></label>
          <div className="component-library-grid">{visibleLibraryItems.map((item) => <button key={item.id} onClick={() => insertLibraryItem(item)}><span className="component-preview"><Shapes size={19} /></span><strong>{item.id.replace(/[-_]/g, " ")}</strong><small>{item.elements.length} elements · built in</small></button>)}{visibleCustomLibraryItems.map((item) => <button key={item.id} onClick={() => insertLibraryItem(item)}><span className="component-preview custom-component-preview"><Star size={17} /></span><strong>{item.name || `Custom ${item.id.slice(0, 6)}`}</strong><small>{item.elements.length} elements · saved here</small></button>)}{!visibleLibraryItems.length && !visibleCustomLibraryItems.length && <div className="panel-empty">No components match that search.</div>}</div>
        </div>}

        {tab === "boards" && <div className="engineering-panel-content">
          <div className="panel-section-heading"><div><h3>Boards on this device</h3><p>Stored locally in this browser. Export a workspace backup to move boards and local preferences.</p></div><button className="primary-action" onClick={onCreateBoard}><FolderPlus size={15} />New board</button></div>
          <div className="workspace-backup-actions"><button className="primary-action" onClick={onExportWorkspace}><Download size={14} />Export workspace backup</button><button onClick={onImportWorkspace}><Upload size={14} />Import backup</button></div>
          <p className="review-note workspace-backup-note">Import adds copies of backed-up boards and merges local AWS favorites and recent icons. It does not replace existing boards.</p>
          <div className="board-list">{boards.map((board) => <article key={board.id} className={board.id === activeBoardId ? "board-row selected" : "board-row"}>
            <button className="board-select" onClick={() => onSwitchBoard(board.id)}><span className="board-mark"><AlignStartHorizontal size={16} /></span><span><strong>{board.name}</strong><small>{board.id === activeBoardId ? saveStatus : `Edited ${new Date(board.updatedAt).toLocaleString()}`}</small></span></button>
            <div className="board-actions"><button onClick={() => { const name = window.prompt("Rename board", board.name); if (name?.trim()) onRenameBoard(board.id, name.trim()); }}>Rename</button><button onClick={() => onDuplicateBoard(board.id)}>Duplicate</button>{board.snapshots?.length ? <button onClick={() => onRestoreSnapshot(board.id)}>Restore snapshot</button> : null}{boards.length > 1 && <button className="danger-action" onClick={() => { if (window.confirm(`Delete “${board.name}” from this browser?`)) onDeleteBoard(board.id); }}>Delete</button>}</div>
          </article>)}</div>
        </div>}

        {tab === "review" && <div className="engineering-panel-content">
          <div className="panel-section-heading"><div><h3>Local architecture review</h3><p>Label-based checks run in this browser. Select a finding to jump to its related shapes.</p></div>{dismissedFindings.length > 0 && <button className="review-reset" onClick={() => setDismissedFindings([])}>Show all ({reviews.length})</button>}</div>
          {visibleReviews.length ? <ul className="review-list">{visibleReviews.map((finding, index) => <li key={`${finding.message}-${index}`}><button className="review-finding" onClick={() => focusFinding(api, finding)}><span className="review-number">{String(index + 1).padStart(2, "0")}</span><span>{finding.message}</span><ArrowRight size={14} /></button><button className="review-dismiss" onClick={() => setDismissedFindings((current) => [...current, finding.message])} aria-label={`Dismiss finding: ${finding.message}`}>Dismiss</button></li>)}</ul> : <div className="panel-empty">All current findings are dismissed for this session.</div>}
          <div className="review-note">The checks do not parse live cloud configuration and cannot verify that a diagram matches a deployed system.</div>
        </div>}

        {tab === "arrange" && <div className="engineering-panel-content">
          <div className="panel-section-heading"><div><h3>Arrange selection</h3><p>Align or evenly space selected canvas elements. Select two or more shapes first.</p></div></div>
          <section className="connector-builder"><div><strong>Connect two shapes</strong><span>Creates an orthogonal arrow between the two selected shapes.</span></div><label><span className="visually-hidden">Connector label</span><input value={connectorLabel} onChange={(event) => setConnectorLabel(event.target.value)} placeholder="Relationship label (optional)" /></label><button className="primary-action" onClick={() => connectSelectedShapes(api, connectorLabel)}><ArrowRight size={14} />Connect selection</button></section>
          <section className="connector-builder frame-builder"><div><strong>Frame selected shapes</strong><span>Create a named, resizable boundary around a selection.</span></div><label><span className="visually-hidden">Frame name</span><input value={frameName} onChange={(event) => setFrameName(event.target.value)} placeholder="Frame name" /></label><button className="primary-action" onClick={() => frameSelectedShapes(api, frameName)}><Shapes size={14} />Create frame</button></section>
          <button className="primary-action boundary-layout-action" onClick={() => insertThreeTierSwimlanes(api)}><AlignStartHorizontal size={14} />Add presentation / application / data swimlanes</button>
          <div className="arrange-tools">
            <button onClick={() => arrangeSelection(api, "left")}><AlignStartHorizontal size={16} /><span><strong>Align left</strong><small>Match the left edges</small></span></button>
            <button onClick={() => arrangeSelection(api, "center")}><AlignStartHorizontal size={16} /><span><strong>Align horizontal centers</strong><small>Match horizontal centers</small></span></button>
            <button onClick={() => arrangeSelection(api, "right")}><AlignStartHorizontal size={16} /><span><strong>Align right</strong><small>Match the right edges</small></span></button>
            <button onClick={() => arrangeSelection(api, "top")}><AlignStartHorizontal size={16} /><span><strong>Align top</strong><small>Match the top edges</small></span></button>
            <button onClick={() => arrangeSelection(api, "middle")}><AlignStartHorizontal size={16} /><span><strong>Align vertical centers</strong><small>Match vertical centers</small></span></button>
            <button onClick={() => arrangeSelection(api, "bottom")}><AlignStartHorizontal size={16} /><span><strong>Align bottom</strong><small>Match the bottom edges</small></span></button>
            <button onClick={() => arrangeSelection(api, "distribute")}><ArrowRight size={16} /><span><strong>Distribute horizontally</strong><small>Evenly space the selection</small></span></button>
            <button onClick={() => arrangeSelection(api, "distribute-vertical")}><ArrowDown size={16} /><span><strong>Distribute vertically</strong><small>Evenly space the selection</small></span></button>
          </div>
          <p className="review-note">Frames and additional alignment guides are available from the Excalidraw canvas tools.</p>
        </div>}

        {tab === "ai" && <div className="engineering-panel-content">
          <div className="panel-section-heading"><div><h3>On-device AI draft</h3><p>Uses Chrome&apos;s built-in model when available. Your prompt stays in the browser; no API key or Forgeboard server is used.</p></div></div>
          <div className="local-ai-status"><Sparkles size={16} /><span>{aiState}</span></div>
          <label className="ai-prompt-label" htmlFor="ai-prompt">Describe an architecture to sketch</label>
          <textarea id="ai-prompt" className="ai-prompt-input" value={aiPrompt} onChange={(event) => setAiPrompt(event.target.value)} placeholder="Example: A private AWS web app with CloudFront, an ALB, two app zones, and a multi-AZ database." />
          <button className="primary-action ai-generate" disabled={aiBusy || !aiPrompt.trim()} onClick={() => void createAIDraft()}>{aiBusy ? "Generating on device…" : "Generate draft"}</button>
          {mermaidDraft && <div className="ai-draft-preview"><div className="ai-draft-title">Review Mermaid draft</div><pre>{mermaidDraft}</pre><button className="primary-action" onClick={() => void insertAIDraft()}>Insert editable draft</button></div>}
          <p className="review-note">On-device AI support depends on the browser and hardware. You can also import a Mermaid file without AI.</p>
        </div>}

        {tab === "settings" && <div className="engineering-panel-content settings-content">
          <div className="panel-section-heading"><div><h3>Settings &amp; About</h3><p>Application details and preferences stored in this browser.</p></div></div>
          <section className="settings-card"><div className="settings-app-mark"><Shapes size={20} /></div><div className="settings-app-copy"><strong>Forgeboard</strong><span>Engineering diagram workspace · Version {packageJson.version}</span></div><span className="settings-version-badge">v{packageJson.version}</span></section>
          <section className="settings-card settings-row"><div><strong>Appearance</strong><span>Choose the editor theme for this device.</span></div><button className="secondary-action" onClick={onToggleTheme}>Use {theme === "light" ? "dark" : "light"} theme</button></section>
          <section className="settings-card settings-stack"><div><strong>Local workspace</strong><span>{saveStatus}</span></div><p>Diagrams, boards, theme preferences, and AWS favorites are saved in this browser. Forgeboard does not require a hosted account or server.</p><div className="workspace-backup-actions"><button className="primary-action" onClick={onExportWorkspace}><Download size={14} />Export backup</button><button onClick={onImportWorkspace}><Upload size={14} />Import backup</button></div></section>
          <section className="settings-card settings-stack"><div><strong>AWS Architecture Icons</strong><span>Release {AWS_ICON_PACK.releaseDate} · {awsIconCatalog.length} bundled symbols</span></div><p>Official AWS icon artwork and usage guidance.</p><div className="settings-links"><a href={AWS_ICON_PACK.source} target="_blank" rel="noreferrer">AWS icon guidance</a><a href={AWS_ICON_PACK.packageSource} target="_blank" rel="noreferrer">Source package</a></div></section>
          <section className="settings-card settings-stack"><div><strong>Keyboard shortcuts</strong><span>Common editor actions</span></div><dl className="shortcut-list"><div><dt>Open Workspace</dt><dd>⌘K / Ctrl+K</dd></div><div><dt>Undo / Redo</dt><dd>⌘Z / Ctrl+Z · Shift+⌘Z / Shift+Ctrl+Z</dd></div><div><dt>Delete selection</dt><dd>Backspace / Delete</dd></div><div><dt>Fit diagram</dt><dd>Shift+1</dd></div></dl></section>
        </div>}
      </section>
    </div>
  );
}

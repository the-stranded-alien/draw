"use client";

// Shown over an empty board. It doesn't block the canvas: drawing anywhere,
// or adding anything, makes it disappear.

import { Command, FileInput, LayoutTemplate, Shapes } from "lucide-react";
import { ALL_CLOUD_ICONS, PROVIDERS } from "@/lib/cloudIcons";
import styles from "./EmptyState.module.css";

const mod = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl+";
const iconCount = Math.floor(ALL_CLOUD_ICONS.length / 100) * 100;

export default function EmptyState({ onBrowseIcons, onTemplates, onImport, onPalette }: {
  onBrowseIcons: () => void; onTemplates: () => void; onImport: () => void; onPalette: () => void;
}) {
  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <div className={styles.providers} aria-hidden="true">
          {PROVIDERS.map((provider) => <i key={provider.id} style={{ background: provider.color }} />)}
        </div>
        <h2>Start your diagram</h2>
        <p>Draw with the toolbar above, or start from something ready-made.</p>
        <div className={styles.actions}>
          <button onClick={onBrowseIcons}><span className={styles.icon}><Shapes size={18} /></span><span><strong>Add cloud icons</strong><small>{iconCount}+ official AWS, Azure, and Google Cloud icons</small></span></button>
          <button onClick={onTemplates}><span className={styles.icon}><LayoutTemplate size={18} /></span><span><strong>Use a template</strong><small>Architecture starters and layouts for every cloud</small></span></button>
          <button onClick={onImport}><span className={styles.icon}><FileInput size={18} /></span><span><strong>Import a file</strong><small>diagrams.net, Mermaid, Terraform, CloudFormation…</small></span></button>
        </div>
        <button className={styles.palette} onClick={onPalette}><Command size={13} />Press <kbd>{mod}K</kbd> to search everything</button>
      </div>
    </div>
  );
}

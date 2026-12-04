import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Forgeboard — Engineering Diagram Studio",
  description: "A static, browser-only workspace for cloud, platform, and system architecture diagrams.",
  applicationName: "Forgeboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

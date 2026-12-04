import { test, expect } from "@playwright/test";
import path from "node:path";
const S = "/private/tmp/claude-501/s/743667995918/scratchpad/b1-";
for (const theme of ["light", "dark"]) test(`shot ${theme}`, async ({ page }) => {
  await page.addInitScript((t) => localStorage.setItem("forgeboard-settings", JSON.stringify({ theme: t, canvasPattern: "dots", showMinimap: true })), theme);
  await page.goto("/");
  await expect(page.locator(".excalidraw")).toBeVisible();
  await page.locator('input[type="file"][accept*=".bicep"]').setInputFiles(path.join(__dirname, "fixtures/frames.forgeboard"));
  await page.waitForTimeout(1200);
  await page.getByTitle(/^Amazon EC2\n/).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: S + theme + "-shell.png" });
  if (theme === "light") {
    await page.getByRole("button", { name: "View" }).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: S + "view-menu.png" });
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "More actions" }).click();
    await page.getByRole("menuitem", { name: "Clear board…" }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: S + "confirm.png" });
  }
});

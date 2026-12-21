import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.skip(process.env.VOGNARY_SUPPLIER_PREVIEW !== "1", "Requires the supplier candidate");

test("changed evidence needs a new choice before exporting the residual", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Review the deduction" }).click();
  const record = page.getByRole("article");
  await expect(record.getByRole("heading")).toHaveText("More evidence needed");
  await record.getByRole("button", { name: "Use this step" }).click();
  const packet = record.getByRole("link", { name: "Download review" });
  await expect(packet).toBeVisible();
  await record.getByRole("button", { name: "Signed receipt" }).click();
  await expect(packet).toHaveCount(0);
  await expect(record.getByRole("heading")).toHaveText("Receipt contradicts debit");
  await record.getByRole("button", { name: "Partial reversal" }).click();
  await expect(record.locator("b")).toHaveText("INR 500");
  await record.getByRole("button", { name: "Second review" }).click();
  const [download] = await Promise.all([page.waitForEvent("download"), packet.click()]);
  const text = await readFile(await download.path(), "utf8");
  expect(text).toContain("Open deduction: INR 500");
  expect(text).toContain("Second review required");
  await page.getByRole("button", { name: "Dispatch", exact: true }).click();
  await expect(record.getByRole("heading")).toHaveText("Packing list matches");
  await expect(packet).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const { violations } = await new AxeBuilder({ page }).include("main").analyze();
  expect(violations.map(item => [item.id, item.nodes.map(node => node.failureSummary)])).toEqual([]);
});

test("pilot inquiry never uses the existing checkout or confirms an unpersisted contact", async ({ page }) => {
  await page.goto("/pay");
  await expect(page).toHaveURL(/\/#pilot$/);
  await page.getByLabel("What slows your team down?").selectOption("Partial or repeated reversals");
  if (process.env.VOGNARY_SUPPLIER_CONTACT === "1") {
    await page.route("**/api/waitlist", route => route.fulfill({ json: { status: "accepted-preview", persisted: false } }));
    await page.getByLabel("Work email").fill("synthetic@example.test");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Request a conversation" }).click();
    await expect(page.locator("#pilot").getByRole("alert")).toContainText("couldn’t confirm");
  }
  await expect(page.getByRole("link", { name: "Open email inquiry" })).toHaveAttribute("href", /^mailto:support@vognary.com\?.*Partial%20or%20repeated/);
});

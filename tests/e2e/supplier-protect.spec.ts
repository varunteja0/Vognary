import { randomBytes } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Revenue Protection workspace, end to end: real supplier routes, real session cookie,
 * PostgreSQL, synthetic sample files. Needs the supplier preview with this workspace
 * allowed and the email-bound development login.
 */

const email = process.env.VOGNARY_E2E_DEV_LOGIN_EMAIL;
const accessCode = process.env.VOGNARY_E2E_DEV_LOGIN_CODE;

test.skip(process.env.VOGNARY_SUPPLIER_PREVIEW !== "1" || !email || !accessCode, "Requires the supplier preview and development login");

async function expectAccessibleAndContained(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every(animation => animation.playState !== "running"));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const { violations } = await new AxeBuilder({ page }).include("main").analyze();
  expect(violations.map(item => [item.id, item.nodes.map(node => node.failureSummary)])).toEqual([]);
}

async function openView(page: Page, name: string, isMobile: boolean) {
  if (isMobile && !["This week", "To chase", "Cases", "Files"].includes(name)) {
    await page.getByRole("button", { name: "More" }).click();
  }
  await page.getByRole("link", { name: new RegExp(`^${name}`) }).filter({ visible: true }).click();
}

test("a supplier finds a short payment, chases it and records the buyer's answer", async ({ page, isMobile }) => {
  test.setTimeout(120_000);
  const identity = randomBytes(12).toString("hex").match(/.{4}/g)!.join(":");
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": `2001:db8:${identity}` });

  await page.goto("/protect");
  await expect(page).toHaveURL(/\/login\?next=%2Fprotect$/);
  await page.getByText("Other ways to sign in").click();
  await page.getByLabel("Configured developer email").fill(email!);
  await page.getByLabel("Development access code").fill(accessCode!);
  await page.getByRole("button", { name: "Sign in as developer" }).click();
  await page.waitForURL(url => url.pathname === "/protect");

  const origin = new URL(page.url()).origin;
  const reset = await page.request.delete("/api/supplier/data", { headers: { origin }, data: { confirm: "delete" } });
  expect(reset.status(), await reset.text()).toBe(200);
  await page.reload();

  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText("Add your first files to start protecting your money.");
  await expectAccessibleAndContained(page);

  await page.getByRole("button", { name: "Try with sample files" }).click();
  await expect(page.getByRole("status")).toContainText("Sample files saved");
  await expect(title).toHaveText("₹1,70,000 is missing.");
  await expectAccessibleAndContained(page);

  await page.getByRole("button", { name: "Chase this" }).click();
  await expect(page).toHaveURL(/#cases\/[0-9a-f-]{36}$/);
  await expect(title).toContainText("₹");
  const stamp = page.locator("[data-stamp]").first();
  await expect(stamp).toHaveText("Open");

  const invoice = (await page.locator("p", { hasText: "Invoice " }).first().textContent())!.match(/Invoice (\S+)/)![1];
  const packetHref = await page.getByRole("link", { name: "Open packet" }).first().getAttribute("href");
  const packet = await page.request.get(packetHref!);
  expect(packet.status()).toBe(200);
  expect(await packet.text()).toContain(invoice);

  await page.getByRole("button", { name: "Mark as sent" }).click();
  await expect(page.getByRole("status")).toContainText("Marked as sent");
  await expect(stamp).toHaveText("Sent to buyer");
  await expect(page.locator("#case-next")).toBeFocused();
  await expect(page.getByRole("button", { name: "Mark as sent" })).toHaveCount(0);

  await page.locator("#case-next").getByText("Buyer agreed").click();
  await expect(page.getByRole("radio", { name: "Buyer agreed" })).toBeChecked();
  await page.getByRole("button", { name: "Save", exact: true }).first().click();
  await expect(page.getByRole("status")).toContainText("Buyer's answer saved");
  await expect(stamp).toHaveText("Buyer agreed");
  await expect(page.getByRole("region", { name: "Case history" }).getByRole("listitem")).toHaveCount(3);
  await expectAccessibleAndContained(page);

  await openView(page, "Patterns", isMobile);
  await expect(title).toHaveText("Where money keeps going missing");
  await expectAccessibleAndContained(page);

  await page.getByRole("button", { name: "भाषा: हिन्दी" }).click();
  await expect(title).toHaveText("पैसा बार-बार कहाँ गायब होता है");
  await expect(page.locator("[lang=hi]")).toHaveCount(1);
  await page.getByRole("button", { name: "Language: English" }).click();
  await expect(title).toHaveText("Where money keeps going missing");
});

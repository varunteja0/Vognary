import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import * as XLSX from "xlsx";

test.skip(process.env.VOGNARY_SUPPLIER_PREVIEW !== "1", "Requires the supplier candidate");

async function expectAccessibleAndContained(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every(animation => animation.playState !== "running"));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const { violations } = await new AxeBuilder({ page }).include("main").analyze();
  expect(violations.map(item => [item.id, item.nodes.map(node => node.failureSummary)])).toEqual([]);
}

test("sample files show cited findings and a safe CSV", async ({ page }) => {
  await page.goto("/leak-check");
  await expectAccessibleAndContained(page);
  await page.getByRole("button", { name: "Try with sample files" }).click();

  const verdict = page.getByRole("heading", { level: 1 });
  await expect(verdict).toHaveText("₹1,70,000 looks missing.");
  await expect(verdict).toBeFocused();
  await expect(page.getByRole("note")).toContainText("Sample files");

  const unpaid = page.getByRole("article").filter({ hasText: "MA-104" }).filter({ hasText: "Not paid after the due date" });
  await unpaid.getByText(/^See proof/).click();
  await expect(unpaid.getByRole("listitem")).toContainText("sample-sales-register.csv · row");
  await expect(unpaid.getByRole("definition").filter({ hasText: "1,40,000.00" })).toBeVisible();

  await page.getByRole("button", { name: /Paid right/ }).click();
  await expect(page.getByRole("button", { name: /Paid right/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("table").first().locator("tbody tr")).toHaveCount(6);
  await page.getByRole("button", { name: "Show all" }).click();

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download findings" }).click()]);
  const csv = await readFile(await download.path(), "utf8");
  expect(csv).toContain("Amount (INR)");
  expect(csv).toContain("135000.00");
  expect(csv.split("\r\n").every(line => !/^[=+\-@]/.test(line))).toBe(true);
  await expectAccessibleAndContained(page);
});

test("an Excel workbook keeps Excel row numbers and reads date cells", async ({ page }) => {
  const book = (rows: unknown[][]) => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), "Sheet1");
    return XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
  };
  const xlsx = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  await page.goto("/leak-check");
  await page.getByLabel("Add what you billed file").setInputFiles({
    name: "register.xlsx",
    mimeType: xlsx,
    buffer: book([["Sales Register"], [], ["Invoice No", "Date", "Amount", "Buyer"], ["XL-1", new Date(Date.UTC(2026, 9, 1)), 30000, "Ledger Test Buyer"]]),
  });
  await page.getByLabel("Add what the buyer paid file").setInputFiles({
    name: "bank.xlsx",
    mimeType: xlsx,
    buffer: book([["Invoice No", "Amount Paid", "Value Date"], ["XL-1", 25000, new Date(Date.UTC(2026, 10, 10))]]),
  });
  await expect(page.getByText("register.xlsx · 1 row")).toBeVisible();
  await page.getByRole("button", { name: "Check my files" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("₹5,000 looks missing.");
  const short = page.getByRole("article");
  await short.getByText(/^See proof/).click();
  await expect(short.getByRole("listitem").first()).toContainText("register.xlsx · row 4");
  await expect(short.getByRole("definition").filter({ hasText: "2026-10-01" })).toBeVisible();
});

test("an undated credit reduces the balance but cannot prove a short payment", async ({ page }) => {
  await page.goto("/leak-check");
  await page.getByLabel("Add what you billed file").setInputFiles({
    name: "sales.csv", mimeType: "text/csv", buffer: Buffer.from("Invoice No,Invoice Date,Amount\nXL-1,01/10/2026,30000\n"),
  });
  await page.getByLabel("Add what the buyer paid file").setInputFiles({
    name: "bank.csv", mimeType: "text/csv", buffer: Buffer.from("Invoice No,Amount Paid\nXL-1,25000\n"),
  });
  await page.getByRole("button", { name: "Check my files" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Can’t tell yet.");
  await expect(page.getByText(/₹5,000 is unverified/)).toBeVisible();
  await page.getByRole("button", { name: /Can’t tell yet/ }).click();
  await expect(page.getByText("Payment dates missing")).toBeVisible();
});

test("own files are matched in the browser without sending them anywhere", async ({ page }) => {
  await page.goto("/leak-check");
  const sent: string[] = [];
  page.on("request", request => sent.push(`${request.url()} ${request.postData() ?? ""}`));

  await page.getByLabel("Add what you billed file").setInputFiles({
    name: "sales.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("Doc Code,Invoice Date,Amount,Customer\nZM-1,01/10/2026,\"50,000\",Zeta Marker Retail\nZM-2,05/10/2026,\"20,000\",Zeta Marker Retail\n"),
  });
  await page.getByLabel("Add what the buyer paid file").setInputFiles({
    name: "bank.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("Invoice No,Value Date,Amount Paid,UTR\nZM-1,10/11/2026,45000,UTRX1\nZM-2,10/11/2026,20000,UTRX2\n"),
  });
  await expect(page.getByText("sales.csv · 2 rows")).toBeVisible();
  await page.getByRole("button", { name: "Check my files" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tell us which column is which.");
  await expect(page.getByRole("button", { name: "Check my files" })).toBeDisabled();
  await page.getByRole("group", { name: "What you billed" }).getByLabel(/Invoice number/).selectOption({ label: "Doc Code" });
  await expectAccessibleAndContained(page);
  await page.getByRole("button", { name: "Check my files" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("₹5,000 looks missing.");
  const short = page.getByRole("article");
  await expect(short).toHaveCount(1);
  await expect(short).toContainText("ZM-1");
  await expect(short).not.toContainText("left to dispute");

  await page.getByLabel("Disputes allowed within").fill("45");
  await expect(short).toContainText(/left to dispute|Dispute window closed|Last day to dispute/);

  expect(sent.filter(line => /Zeta Marker|ZM-1|UTRX1/.test(line))).toEqual([]);
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Find the money your buyers didn’t pay.");
  await expect(page.getByText("sales.csv")).toHaveCount(0);
});

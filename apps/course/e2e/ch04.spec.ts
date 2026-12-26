import { expect, test } from "@playwright/test";

test("ch04 predict waits, then the compare step shows both diagrams", async ({ page }) => {
  await page.goto("/en/chapters/04-idempotency/2");
  await expect(page.getByRole("heading", { name: "The response never arrives" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Replay" })).toHaveCount(0);

  await page.getByRole("button", { name: "3" }).click();
  await expect(page.getByText("Debits:")).toBeVisible();

  await page.goto("/en/chapters/04-idempotency/4");
  await expect(page.getByText("No guard")).toBeVisible();
  await expect(page.getByText("With guard")).toBeVisible();
  await expect(page.getByText("First difference at frame")).toBeVisible();
});

test("ch00 hides the ledger and shows the course directory", async ({ page }) => {
  await page.goto("/vi/chapters/00-why-payments/1");
  await expect(page.getByRole("navigation", { name: "Khóa học" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ô số dư là gì?" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Bạn sẽ học" })).toBeVisible();
  const diagram = page.getByLabel("System diagram");
  await expect(diagram.getByText("Kho số dư")).toBeVisible();
  await expect(diagram.getByText("Sổ cái")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Tiền được bảo toàn/ })).toBeVisible();
  await expect(page.locator(".psi-hud").getByText("moneyConserved")).toHaveCount(0);
  await expect(page.locator(".psi-hud").getByText("system-float")).toHaveCount(0);

  await page.goto("/vi/chapters/02-ledger/1");
  await expect(page.getByRole("navigation", { name: "Khóa học" }).getByText("Chương 1 · Sổ cái")).toBeVisible();
  await expect(page.getByLabel("System diagram").getByText("Sổ cái")).toHaveCount(0);
  await expect(page.getByText("Tiền trước và sau yêu cầu")).toBeVisible();
  await page.goto("/vi/chapters/02-ledger/2");
  await expect(page.getByLabel("System diagram").getByText("Sổ cái")).toBeVisible();
  await expect(page.getByText("Đã thay đổi")).toBeVisible();
  await page.goto("/vi/chapters/01-money/1");
  await expect(page.getByRole("button", { name: /Phát lại|Tạm dừng/ })).toBeVisible();
  await expect(page.getByText("Tiền trước và sau yêu cầu")).toBeVisible();
});

test("ch06 order and ch12 pickGuards give feedback", async ({ page }) => {
  await page.goto("/en/chapters/06-outbox/4");
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByText("Not yet.")).toBeVisible();

  await page.goto("/en/chapters/12-chaos/3");
  await page.getByRole("button", { name: "Ask the bank for status" }).click();
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByText("Not yet.")).toBeVisible();
  await page.getByRole("button", { name: "Ask the bank for status" }).click();
  await page.getByRole("button", { name: "Payment name" }).click();
  await page.getByRole("button", { name: "Ignore duplicate bank news" }).click();
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByText("Correct.")).toBeVisible();
});

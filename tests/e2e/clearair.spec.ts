/**
 * End-to-end Playwright specification for ClearAir AI India.
 * Run with backend on http://127.0.0.1:8000 and frontend on http://localhost:5173.
 */
import { test, expect } from "@playwright/test";

test.describe("ClearAir AI India E2E", () => {
  test("navigates landing -> dashboard, switches city & Indian language, and opens AI assistant", async ({
    page,
  }) => {
    await page.goto("http://localhost:5173/");
    await expect(page.getByText(/Breathe Smarter\. Live Cleaner\./i)).toBeVisible();

    await page.getByRole("button", { name: /Open Dashboard/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(/CPCB Sub-Index Breakdown/i)).toBeVisible();

    // Switch city to Hyderabad
    await page.getByLabel("Select Indian City").selectOption("hyderabad");
    await expect(page.getByRole("heading", { name: /Hyderabad, Telangana/i })).toBeVisible();

    // Switch UI language to Hindi
    await page.getByLabel("Select Indian Language").selectOption("hi");
    await expect(page.getByText("डैशबोर्ड")).toBeVisible();

    // Navigate to AI Assistant
    await page.getByRole("link", { name: /AI/i }).first().click();
    await expect(page).toHaveURL(/\/assistant/);
    await expect(page.getByText(/Example Indian Questions/i)).toBeVisible();
  });
});

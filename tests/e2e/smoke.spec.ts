import { expect, test } from "@playwright/test";

// Runs against a build with no Gemini key: plans use the simple planner
// and the chat shows the friendly missing-key message.

test("home page links to the builder", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Germany Travel Builder");
  await page.getByRole("link", { name: /Plan a Germany trip/ }).click();
  await expect(page).toHaveURL(/\/germany$/);
});

test("building with no picks fills in favourites, never empty days", async ({ page }) => {
  await page.goto("/germany");
  await page.getByRole("button", { name: /Build my plan/ }).click();
  await expect(page.getByText(/We picked favourites for Munich, Nuremberg, Düsseldorf/)).toBeVisible();
  const plan = page.locator("#my-plan");
  await expect(plan.getByRole("heading", { name: "My Germany trip plan" })).toBeVisible();
  await expect(plan.getByText(/Free day: nothing planned yet/)).toHaveCount(0);
  await expect(plan.getByText(/Showing a simple plan instead/)).toBeVisible();
  // Survives a reload.
  await page.reload();
  await expect(page.locator("#my-plan").getByRole("heading", { name: "My Germany trip plan" })).toBeVisible();
});

test("chat panel answers with a friendly error when there's no key", async ({ page }) => {
  await page.goto("/germany");
  await page.getByRole("button", { name: /Build my plan/ }).click();
  const chat = page.locator("#trip-chat");
  await expect(chat).toBeVisible(); // side panel on desktop
  await chat.getByRole("button", { name: /book in advance/ }).click();
  await expect(chat.getByText(/GOOGLE_GENERATIVE_AI_API_KEY is not set/)).toBeVisible();
  await expect(chat.getByRole("button", { name: "Try again" })).toBeVisible();
});

test("print shows only the plan", async ({ page }) => {
  await page.goto("/germany");
  await page.getByRole("button", { name: /Build my plan/ }).click();
  await expect(page.locator("#my-plan")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("#my-plan")).toBeVisible();
  await expect(page.locator("#trip-chat")).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Trip builder steps" })).toBeHidden();
  await expect(page.getByRole("heading", { name: "Germany Travel Builder" })).toBeHidden();
  await expect(page.getByRole("button", { name: /Print or save as PDF/ })).toBeHidden();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the Ask button opens the chat sheet and Escape closes it", async ({ page }) => {
    await page.goto("/germany");
    await page.getByRole("button", { name: /Build my plan/ }).click();
    await expect(page.locator("#my-plan")).toBeVisible();
    const chat = page.locator("#trip-chat");
    await expect(chat).toBeHidden();
    await page.getByRole("button", { name: "Ask about your itinerary" }).click();
    await expect(chat).toBeVisible();
    await expect(chat.getByLabel("Your question")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(chat).toBeHidden();
  });

  test("no sideways scrolling", async ({ page }) => {
    await page.goto("/germany");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
});

test("PDF has a cover card, day cards with routes, and chat notes", async ({ page }) => {
  await page.goto("/germany");
  await page.locator("input[type=date]").fill("2026-12-14");
  await page.getByRole("button", { name: /Build my plan/ }).click();
  await expect(page.locator("#my-plan")).toBeVisible();
  await page.evaluate(() => {
    const key = "germany-trip-builder-v3";
    const saved = JSON.parse(localStorage.getItem(key)!);
    saved.chatNotes = ["Book opera tickets early.", "Bring rain jackets for Day 5."];
    localStorage.setItem(key, JSON.stringify(saved));
  });
  await page.reload();
  const plan = page.locator("#my-plan");
  await expect(plan.getByText("Notes from our chat")).toBeVisible();
  await plan.getByRole("button", { name: /Remove note: Bring rain jackets/ }).click();
  await expect(plan.getByText("Bring rain jackets for Day 5.")).toHaveCount(0);

  // The print button loads one map per day before opening the dialog.
  await page.evaluate(() => (window.print = () => ((window as unknown as { printed: boolean }).printed = true)));
  await page.getByRole("button", { name: /Print or save as PDF/ }).click();
  await page.waitForFunction(() => (window as unknown as { printed?: boolean }).printed === true, null, { timeout: 15_000 });
  await expect(page.locator("iframe[data-print-map]")).toHaveCount(10);

  await page.emulateMedia({ media: "print" });
  await expect(plan.getByText("Our Germany trip")).toBeVisible();
  await expect(plan.getByText(/Mon, Dec 14 – Wed, Dec 23/).first()).toBeVisible();
  await expect(plan.getByText("Route:").first()).toBeVisible();
  await expect(plan.getByText("Book opera tickets early.")).toBeVisible();
});

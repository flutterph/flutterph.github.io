import { expect, test } from "@playwright/test";
import { existsSync } from "node:fs";
test("directory filters, profile credits and individual pages", async ({ page }) => {
  test.skip(!existsSync("out/made/apps/sample-transit.html"), "Requires the sample build");
  await page.goto("/made");
  const main = page.locator("main");
  await main.getByRole("button", { name: "People", exact: true }).click();
  await expect(main.locator(".made-row").filter({ hasText: "Sample Writer" })).toBeVisible();
  await main.locator(".made-row").filter({ hasText: "Sample Builder" }).click();
  await expect(page).toHaveURL(/\/made\/people\/sample-builder$/);
  await main.getByRole("link", { name: /Sample Transit/ }).click();
  await expect(page).toHaveURL(/\/made\/apps\/sample-transit$/);
  await expect(main.getByRole("link", { name: /Apple App Store/ })).toHaveAttribute(
    "href",
    /^https:\/\/apps.apple.com\//,
  );
  await main.getByRole("link", { name: "Sample Builder" }).click();
  await main.getByRole("link", { name: /sample_timetable/ }).click();
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("sample_timetable");
  await main.getByRole("link", { name: /Directory/ }).click();
  await main.getByRole("searchbox").fill("Sample Writer");
  await main.locator(".made-row").filter({ hasText: "Technical writer" }).click();
  await main.getByRole("link", { name: /Offline routes in Flutter/ }).click();
  await expect(page).toHaveURL(/\/made\/learn\/offline-guide$/);
});

test("a builder can prepare a public PR file without a site account", async ({ page }) => {
  await page.goto("/made");
  const main = page.locator("main");
  const submit = main.getByRole("link", { name: /Submit on GitHub/ });
  await expect(submit).toHaveAttribute(
    "href",
    "https://github.com/flutterph/flutterph.github.io#directory",
  );
  await expect(submit).toHaveAttribute("target", "_blank");
  await main.getByRole("link", { name: /Preview & generate JSON/ }).click();
  await expect(page).toHaveURL(/\/made\/submit$/);
  await main.getByRole("button", { name: "Package", exact: true }).click();
  await main.getByLabel("Listing name").fill("example_bus_test");
  await main.getByLabel("Public creator credit").fill("Example team");
  await main.getByLabel("Short description").fill("A sample Dart package.");
  await main.getByRole("button", { name: "Continue to links" }).click();
  await main.getByLabel("pub.dev package link").fill("https://example.com/");
  await main.getByRole("button", { name: "Preview listing" }).click();
  await expect(main.getByRole("alert")).toContainText("pub.dev");
  const source = "https://pub.dev/packages/example_bus_test";
  await main.getByLabel("pub.dev package link").fill(source);
  await main.getByRole("button", { name: "Preview listing" }).click();
  const file = main.getByLabel("Listing JSON");
  await expect(file).toBeVisible();
  expect(JSON.parse(await file.inputValue())).toEqual({
    title: "example_bus_test",
    credit: "Example team",
    description: "A sample Dart package.",
    source,
  });
  const href = await main.getByRole("link", { name: /Create file on GitHub/ }).getAttribute("href");
  const url = new URL(href!);
  expect(url.origin + url.pathname).toBe(
    "https://github.com/flutterph/flutterph.github.io/new/main",
  );
  expect([...url.searchParams]).toEqual([
    ["filename", "content/directory/packages/example_bus_test.json"],
  ]);
  await main.getByRole("button", { name: "Back", exact: true }).click();
  await expect(main.getByLabel("pub.dev package link")).toHaveValue(source);
});

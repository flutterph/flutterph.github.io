// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { directoryChange, validateReview } from "./pr";
const template = readFileSync(".github/PULL_REQUEST_TEMPLATE/directory.md", "utf8");
const complete = template
  .replace("Contributor and role:", "Contributor and role: Sample Builder, author")
  .replace("Public proof:", "Public proof: https://example.org/app")
  .replace("What changed and why:", "What changed and why: Add the new release.")
  .replaceAll("[ ]", "[x]");
const title = "[content] [app] Add Sample Transit";
const prefix = "[content] [app] Add ";
describe("directory pull requests", () => {
  it("keeps the listing checklist in the default template", () => {
    expect(readFileSync(".github/PULL_REQUEST_TEMPLATE.md", "utf8")).toContain(template.trim());
    expect(() => validateReview(prefix, title, complete)).not.toThrow();
  });
  it("allows an unchecked or omitted promotional opt-in", () => {
    const noPromotion = complete.replace("[x] **(Optional)**", "[ ] **(Optional)**");
    expect(noPromotion).not.toBe(complete);
    expect(() => validateReview(prefix, title, noPromotion)).not.toThrow();
    expect(() =>
      validateReview(prefix, title, noPromotion.replace(/^- .*Optional.*$/m, "")),
    ).not.toThrow();
  });
  it("requires each of the three confirmations even when promotion is checked", () => {
    const boxes = [...complete.matchAll(/^- \[x\] /gm)];
    expect(boxes).toHaveLength(4);
    for (const { index } of boxes.slice(0, 3)) {
      const missing = complete.slice(0, index) + complete.slice(index).replace("[x]", "[ ]");
      expect(() => validateReview(prefix, title, missing)).toThrow("template");
    }
  });
  it.each([
    ["A", "apps", "app", "Add"],
    ["M", "packages", "package", "Update"],
    ["D", "people", "creator", "Remove"],
    ["A", "learn", "resource", "Add"],
  ])("maps %s %s to a title", (status, folder, kind, action) => {
    expect(
      directoryChange(status + "\0content/directory/" + folder + "/sample.json\0")?.prefix,
    ).toBe("[content] [" + kind + "] " + action + " ");
  });
  it("skips unrelated PRs and rejects mixed changes", () => {
    const code = "M\0README.md\0";
    expect(directoryChange(code)).toBeUndefined();
    expect(() => directoryChange(code + "A\0content/directory/apps/map.json\0")).toThrow(
      "one directory file",
    );
  });
  it("rejects a mismatched action or category", () => {
    for (const invalid of [title.replace("Add", "Update"), title.replace("app", "package"), prefix])
      expect(() => validateReview(prefix, invalid, complete)).toThrow("PR title");
  });
  it("requires public proof and consent outside HTML comments", () => {
    for (const body of [
      template,
      "<!--" + complete.split("## Directory listing")[1] + "-->",
      complete.replace("https://example.org/app", ""),
      complete.replace("[x]", "[ ]"),
    ])
      expect(() => validateReview(prefix, title, body)).toThrow("template");
  });
});

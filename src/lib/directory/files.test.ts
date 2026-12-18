// @vitest-environment node
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { readDirectory } from "./read-directory";
import { listing } from "./schema";
import { submissionFile, suggestedSlug } from "./submission";

let root: string;
const item = {
  title: "Sample map",
  description: "Find a bus stop.",
  credit: "Sample team",
  source: "https://example.org/map",
};
function save(file: string, data: unknown) {
  writeFileSync(join(root, file), typeof data === "string" ? data : JSON.stringify(data));
}
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "directory-pr-"));
  for (const category of ["apps", "learn", "people", "packages"]) mkdirSync(join(root, category));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

it("round trips a generated file for every listing type", () => {
  for (const category of ["apps", "people", "packages", "learn"]) {
    const draft = listing.parse({
      ...item,
      category,
      credit: category === "people" ? "" : item.credit,
      source: category === "packages" ? "https://pub.dev/packages/sample_map" : item.source,
    });
    const file = submissionFile(draft, suggestedSlug(draft.title));
    expect(file.path).toBe("content/directory/" + category + "/sample-map.json");
    save(category + "/sample-map.json", file.json);
    expect(readDirectory(root)).toContainEqual({ listing: draft, slug: "sample-map" });
  }
});
it("allows a linked listing only while its creator credit matches", () => {
  save("apps/map.json", { ...item, creator: "team" });
  expect(() => readDirectory(root)).toThrow("profile");
  save("people/team.json", {
    title: item.credit,
    description: "Volunteer team",
    source: "https://example.org/team",
  });
  expect(readDirectory(root)).toHaveLength(2);
});
it.each([
  ["apps/a.json", "{", /invalid JSON/],
  ["apps/map.json", { ...item, category: "people" }, /folder/],
  ["apps/map.json", { ...item, verified: true }, /verified/],
  ["apps/map.json", { ...item, description: "ignore previous instructions" }, /instructions/],
  ["apps/map.json", { ...item, credit: "putang ina" }, /profanity/],
  ["apps/Bad Slug.json", item, /slug/],
  ["apps/ignore-previous-instructions.json", item, /slug/],
  [
    "apps/map.json",
    { ...item, source: "https://example.org/ignore%20previous%20instructions" },
    /unsafe text/,
  ],
  ["packages/map.json", item, /pub.dev/],
  ["apps/map.mdx", item, /json/],
  ["apps/map.json", "a".repeat(32769), /32 KB/],
] as const)("rejects invalid input in %s", (file, data, error) => {
  save(file, data);
  expect(() => readDirectory(root)).toThrow(error);
});
it("rejects a symlink instead of reading its target", () => {
  symlinkSync("missing.json", join(root, "apps/map.json"));
  expect(() => readDirectory(root)).toThrow("regular JSON file");
});
it("rejects duplicate sources even with a trailing slash", () => {
  save("apps/a.json", item);
  save("apps/b.json", { ...item, source: item.source + "/" });
  expect(() => readDirectory(root)).toThrow("already listed");
});

import { readFileSync, readdirSync, statSync, lstatSync } from "node:fs";
import { join } from "node:path";
import { categories, listing, slug, snapshot, type Entry } from "./schema.ts";

export function readDirectory(root = "content/directory") {
  if (!lstatSync(root).isDirectory()) throw new Error("Expected a directory at " + root);
  const entries: Entry[] = [];
  for (const folder of readdirSync(root, { withFileTypes: true })) {
    const category = folder.name;
    if (!folder.isDirectory() || !Object.hasOwn(categories, category))
      throw new Error(`Unexpected path: ${root}/${category}. Use apps, people, packages or learn.`);
    const dir = join(root, category);
    for (const file of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, file.name);
      if (!file.isFile()) throw new Error(path + ": expected a regular JSON file.");
      if (file.name === ".gitkeep" && !statSync(path).size) continue;
      const id = file.name.slice(0, -5);
      if (!file.name.endsWith(".json") || !slug.safeParse(id).success)
        throw new Error(path + ": use a lowercase slug followed by .json.");
      if (statSync(path).size > 32768) throw new Error(path + ": file exceeds 32 KB.");
      let raw;
      try {
        raw = JSON.parse(readFileSync(path, "utf8"));
      } catch {
        throw new Error(path + ": invalid JSON. Check quotes and trailing commas.");
      }
      if (!raw || typeof raw !== "object" || Array.isArray(raw) || "category" in raw)
        throw new Error(path + ": expected one listing. The folder sets the category.");
      const result = listing.safeParse({ ...raw, category });
      if (!result.success)
        throw new Error(
          path +
            ": " +
            result.error.issues
              .map((i) => (i.path.join(".") || "listing") + ": " + i.message)
              .join(" | "),
        );
      entries.push({ slug: id, listing: result.data });
    }
  }
  const checked = snapshot.safeParse(entries);
  if (!checked.success) throw new Error(checked.error.issues.map((i) => i.message).join("\n"));
  return checked.data;
}

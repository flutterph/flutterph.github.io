import "server-only";
import { readFileSync } from "node:fs";
import { showSamples } from "../visibility";
import { snapshot, type Entry } from "./schema";
import { readDirectory } from "./read-directory";

function examples(): Entry[] {
  const root = "src/lib/directory/samples";
  const data = JSON.parse(readFileSync(root + "/entries.json", "utf8"));
  return snapshot.parse(data).map((entry) => ({ ...entry, sample: true }));
}

function loadDirectory(): Entry[] {
  const entries = readDirectory();
  if (!showSamples()) return entries;
  const samples = examples().filter(
    ({ slug, listing }) =>
      !entries.some((e) => e.listing.category === listing.category && e.slug === slug),
  );
  return [...entries, ...samples];
}

let buildEntries: Entry[] | undefined;

export function directory(): Entry[] {
  if (process.env.NODE_ENV !== "production") return loadDirectory();
  buildEntries ??= loadDirectory();
  // Pages sort their own copy without changing the order for other pages.
  return [...buildEntries];
}

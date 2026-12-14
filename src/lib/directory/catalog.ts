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

export function directory(): Entry[] {
  const entries = readDirectory();
  if (!showSamples()) return entries;
  const samples = examples().filter(
    ({ slug, listing }) =>
      !entries.some((e) => e.listing.category === listing.category && e.slug === slug),
  );
  return [...entries, ...samples];
}

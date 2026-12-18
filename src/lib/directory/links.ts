import type { Entry } from "./schema";
export function entryPath(entry: Entry) {
  return "/made/" + entry.listing.category + "/" + entry.slug;
}

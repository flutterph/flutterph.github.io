import { type Listing, slug } from "./schema";

export function suggestedSlug(title: string) {
  return title
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^[^a-z0-9]+|-+$/g, "");
}

export function submissionFile(item: Listing, id: string) {
  const { category, ...fields } = item;
  const data = Object.fromEntries(Object.entries(fields).filter(([, v]) => v.length > 0));
  return {
    path: `content/directory/${category}/${slug.parse(id)}.json`,
    json: JSON.stringify(data, null, 2) + "\n",
  };
}

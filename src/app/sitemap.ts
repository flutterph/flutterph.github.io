import type { MetadataRoute } from "next";
import { getEvents } from "@/lib/content";
import { eventPath } from "@/lib/event-path";
import { directory } from "@/lib/directory/catalog";
import { entryPath } from "@/lib/directory/links";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = directory()
    .filter((entry) => !entry.sample)
    .map(entryPath);
  return ["/", "/made", ...paths, ...getEvents().map(({ slug }) => eventPath(slug))].map(
    (path) => ({
      url: new URL(path, site.url).href,
    }),
  );
}

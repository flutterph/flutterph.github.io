import Link from "next/link";
import { site } from "@/lib/site";
import { notFound } from "next/navigation";
import { directory } from "@/lib/directory/catalog";
import { entryPath } from "@/lib/directory/links";
import { categories } from "@/lib/directory/schema";
import { Catalog } from "../Catalog";
import { Listing } from "../Listing";
type Props = { params: Promise<{ parts: string[] }> };

export async function generateStaticParams() {
  const entries = directory();
  return [
    ...Object.keys(categories).map((section) => ({ parts: [section] })),
    ...entries.map((entry) => ({ parts: [entry.listing.category, entry.slug] })),
  ];
}
async function read(params: Props["params"]) {
  const { parts } = await params;
  const section = parts[0] as keyof typeof categories;
  if (!Object.hasOwn(categories, section)) notFound();
  const entries = directory();
  const entry = entries.find((item) => entryPath(item) === "/made/" + parts.join("/"));
  if (parts.length > 1 && !entry) notFound();
  return { entries, entry, section };
}
export async function generateMetadata({ params }: Props) {
  const { entry, section } = await read(params);
  return {
    title: entry?.listing.title ?? categories[section],
    description: entry?.listing.description,
    robots: entry?.sample ? { index: false } : undefined,
    alternates: { canonical: entry ? entryPath(entry) : "/made/" + section },
  };
}
export default async function Page({ params }: Props) {
  const { entries, entry, section } = await read(params);
  return (
    <>
      <nav className="mb-6 flex flex-wrap gap-3 text-sm text-link" aria-label="Breadcrumb">
        <Link className="underline" href="/made">
          ← Directory
        </Link>
        {entry && (
          <a className="underline" href={"/made/" + section}>
            {categories[section]}
          </a>
        )}
      </nav>
      {entry ? (
        <>
          <Listing entry={entry} entries={entries} />
          {!entry.sample && (
            <a
              className="mt-6 inline-block text-sm text-link underline"
              href={
                site.repo + "/edit/main/content/directory/" + section + "/" + entry.slug + ".json"
              }
              target="_blank"
              rel="noreferrer"
            >
              Edit this listing on GitHub ↗
            </a>
          )}
        </>
      ) : (
        <>
          <h1 className="text-4xl">{categories[section]}</h1>
          <Catalog entries={entries} initial={section} />
        </>
      )}
    </>
  );
}

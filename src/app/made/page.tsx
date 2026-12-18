import Link from "next/link";
import { site } from "@/lib/site";
import { directory } from "@/lib/directory/catalog";
import { entryPath } from "@/lib/directory/links";
import { PillLink } from "@/components/ui/PillLink";
import { Catalog } from "./Catalog";
import { Icon } from "./Listing";
import events from "@/components/home/events.module.css";
export const metadata = {
  title: "Filipino Flutter Directory",
  description: "Discover apps, packages and resources from Filipino Flutter developers.",
  alternates: { canonical: "/made" },
};

export default function Directory() {
  const entries = directory();
  entries.sort(
    (a, b) => Number(b.listing.category === "people") - Number(a.listing.category === "people"),
  );
  const feature = entries.find((entry) => entry.listing.category === "apps");
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-4xl tracking-display">Filipino Flutter Directory</h1>
          <p className="mt-3 max-w-[48ch] text-lg text-muted">
            Meet Filipino developers and explore their Flutter apps, Dart packages, and tutorials.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <PillLink href={site.repo + "#directory"} target="_blank">
            Submit on GitHub ↗
          </PillLink>
          <Link className="text-sm text-link underline" href="/made/submit">
            Preview &amp; generate JSON
          </Link>
          <a
            className="text-sm text-link underline"
            href={site.repo + "/pulls"}
            target="_blank"
            rel="noreferrer"
          >
            View pull requests ↗
          </a>
        </div>
      </div>
      {entries.some((entry) => entry.sample) && (
        <p className="mt-4 text-sm text-muted">Local preview includes sample listings.</p>
      )}
      {feature && (
        <a
          href={entryPath(feature)}
          className={
            events.featured +
            " reveal group mt-7 flex flex-wrap items-center gap-5 rounded-xl p-6 text-white sm:p-9"
          }
        >
          <Icon entry={feature} large />
          <div className="min-w-0 flex-1 basis-44">
            <span className={events.featuredLabel + " text-sm font-semibold"}>Featured app</span>
            <h2 className="my-1 text-2xl group-hover:underline">{feature.listing.title}</h2>
            <p className="text-on-ink-muted">{feature.listing.description}</p>
            <p className="mt-2 text-sm">By {feature.listing.credit}</p>
          </div>
          <span className="rounded-pill bg-white px-5 py-2 font-medium text-black">View app →</span>
        </a>
      )}
      <Catalog entries={entries} />
    </>
  );
}

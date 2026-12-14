import { ArrowRight, ArrowUpRight } from "@/components/icons/Arrow";
import { PillLink } from "@/components/ui/PillLink";
import { entryPath } from "@/lib/directory/links";
import { videoId, type Entry } from "@/lib/directory/schema";
import { Video } from "./Video";

export const labels = { apps: "App", people: "Creator", packages: "Package", learn: "Resource" };
const colors = {
  apps: "bg-tint-blue",
  people: "bg-tint-yellow",
  packages: "bg-tint-orange",
  learn: "bg-tint-red",
};
const actions = {
  apps: "Visit website",
  people: "View profile",
  packages: "Open on pub.dev",
  learn: "Open resource",
};
export function Icon({ entry, large = false }: { entry: Entry; large?: boolean }) {
  const item = entry.listing;
  const size = large ? "size-20 rounded-[1.35rem] text-2xl" : "size-12 rounded-2xl text-base";
  return (
    <span
      aria-hidden="true"
      className={
        size +
        " grid shrink-0 place-items-center font-semibold text-on-tint " +
        colors[item.category]
      }
    >
      {item.category === "packages"
        ? "{ }"
        : item.category === "learn"
          ? "≡"
          : item.title.slice(0, 2).toUpperCase()}
    </span>
  );
}
export function Row({ entry }: { entry: Entry }) {
  const item = entry.listing;
  return (
    <a className="made-row group" href={entryPath(entry)}>
      <Icon entry={entry} />
      <span className="min-w-0 flex-1">
        <strong className="block text-lg leading-tight group-hover:underline">{item.title}</strong>
        <span className="text-sm text-muted">{item.credit || item.description}</span>
      </span>
      <span className="hidden text-sm text-muted sm:inline">{labels[item.category]}</span>
      <ArrowRight className="size-5 shrink-0 text-link transition-transform group-hover:translate-x-1" />
    </a>
  );
}

export function Listing({
  entry,
  entries,
  preview = false,
}: {
  entry: Entry;
  entries: Entry[];
  preview?: boolean;
}) {
  const item = entry.listing;
  const creator = entries.find(
    (other) => other.listing.category === "people" && other.slug === item.creator,
  );
  const related =
    item.category === "people" && entry.slug
      ? entries.filter((other) => other.listing.creator === entry.slug)
      : [];
  const video = videoId(item.video);
  const Heading = preview ? "h2" : "h1";
  const Subheading = preview ? "h3" : "h2";
  return (
    <>
      <div className={"made-hero " + colors[item.category]}>
        <div className="relative grid min-w-0 content-center justify-items-start gap-4">
          <Icon entry={entry} large />
          <p className="text-sm font-medium">
            {labels[item.category]}
            {!preview && !entry.sample && item.category === "people" && " · Flutter work checked"}
            {entry.sample && " · Sample listing"}
          </p>
          <Heading className="max-w-full text-3xl tracking-display">{item.title}</Heading>
          {item.credit && (
            <div>
              By{" "}
              {creator ? (
                <a href={entryPath(creator)} className="font-medium underline">
                  {item.credit}
                </a>
              ) : (
                item.credit
              )}
            </div>
          )}
          <p className="max-w-[46ch] text-lg text-on-tint-muted">{item.description}</p>
          {item.source && (
            <PillLink href={item.source} target="_blank">
              {actions[item.category]} <ArrowUpRight />
            </PillLink>
          )}
          {item.stores.length > 0 && (
            <div>
              <Subheading className="mb-2 text-sm">Get the app</Subheading>
              <div className="flex flex-wrap gap-2">
                {item.stores.map((store) => (
                  <PillLink
                    key={store.url}
                    href={store.url}
                    target="_blank"
                    variant="light"
                    className="max-w-full text-sm whitespace-normal"
                  >
                    {store.store === "Other" ? store.name : store.store}
                    <ArrowUpRight />
                  </PillLink>
                ))}
              </div>
            </div>
          )}
        </div>
        {video && <Video id={video} />}
      </div>
      {related.length > 0 && (
        <section className="mt-9">
          <h2 className="mb-4 text-2xl">Work by {item.title}</h2>
          {related.map((other) => (
            <Row key={entryPath(other)} entry={other} />
          ))}
        </section>
      )}
    </>
  );
}

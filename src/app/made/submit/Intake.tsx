"use client";
import { suggestedSlug } from "@/lib/directory/submission";
import { useState, useRef, type FormEvent } from "react";
import { Handoff } from "./Handoff";
import {
  stores,
  listing,
  snapshot,
  slug,
  type Entry,
  type Listing as Data,
  type Store,
} from "@/lib/directory/schema";
import { Listing, labels } from "../Listing";

const blank: Data = {
  title: "",
  category: "apps",
  credit: "",
  creator: "",
  description: "",
  source: "",
  video: "",
  stores: [],
};
const stages = ["Details", "Links", "Preview"];
export function Intake({ entries }: { entries: Entry[] }) {
  const [item, setItem] = useState<Data>(blank);
  const [customSlug, setCustomSlug] = useState<string>();
  const id = customSlug ?? suggestedSlug(item.title);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const creators = entries.filter((e) => e.listing.category === "people");
  function update(change: Partial<Data>) {
    setItem({ ...item, ...change });
    setError("");
  }
  function changeStore(index: number, changes: Partial<Data["stores"][number]>) {
    update({ stores: item.stores.map((row, i) => (i === index ? { ...row, ...changes } : row)) });
  }
  function move(step: number) {
    setError("");
    setStage(step);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    });
  }
  function next(e: FormEvent) {
    e.preventDefault();
    if (stage === 2) return;
    if (stage === 0) {
      if (
        !item.title.trim() ||
        !item.description.trim() ||
        (item.category !== "people" && !item.credit.trim())
      ) {
        setError("Complete the name, credit and description.");
        return;
      }
      if (!slug.safeParse(id).success) {
        setError(
          "Use a clean page name with lowercase letters, numbers, hyphens or underscores. Start with a letter or number.",
        );
        return;
      }
      if (entries.some((e) => e.slug === id && e.listing.category === item.category)) {
        setError(
          "This page already exists. Edit the existing file on GitHub or change the page name.",
        );
        return;
      }
      move(1);
      return;
    }
    const result = listing.safeParse(item);
    if (!result.success) {
      setError(
        result.error.issues
          .map((i) => (i.path.join(".") ? i.path.join(".") + ": " : "") + i.message)
          .join(" "),
      );
      return;
    }
    const checked = snapshot.safeParse([...entries, { slug: id, listing: result.data }]);
    if (!checked.success) {
      setError(checked.error.issues.map((i) => i.message).join(" "));
      return;
    }
    setItem(result.data);
    move(2);
  }
  return (
    <form onSubmit={next} className="made-form">
      <aside>
        <ol className="made-steps">
          {stages.map((label, i) => (
            <li key={label} aria-current={stage === i ? "step" : undefined}>
              {label}
            </li>
          ))}
        </ol>
        <p className="my-4 text-sm text-muted">
          A GitHub account is all you need. Your draft stays on this page until you leave.
        </p>
        <a href="#rules" className="text-sm text-link underline">
          Read the rules
        </a>
      </aside>
      <section className="min-w-0">
        <h2 ref={heading} tabIndex={-1} className="mb-5 scroll-mt-24 text-2xl">
          {["What are you sharing?", "Public links", "Preview your listing"][stage]}
        </h2>
        {stage === 0 && (
          <div className="grid gap-4">
            <fieldset className="flex flex-wrap gap-2">
              <legend className="sr-only">Listing type</legend>
              {Object.entries(labels).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className="made-filter"
                  aria-pressed={item.category === value}
                  onClick={() => {
                    if (item.category !== value)
                      update({
                        ...blank,
                        category: value as Data["category"],
                        title: item.title,
                        description: item.description,
                      });
                  }}
                >
                  {label}
                </button>
              ))}
            </fieldset>
            <label>
              {item.category === "people" ? "Display name" : "Listing name"}
              <input
                maxLength={80}
                required
                value={item.title}
                onChange={(e) => update({ title: e.target.value })}
              />
            </label>
            <label>
              Page name
              <input
                required
                maxLength={90}
                value={id}
                onChange={(e) => {
                  setCustomSlug(e.target.value);
                  setError("");
                }}
              />
              <span className="text-sm font-normal text-muted">
                /made/{item.category}/{id}
              </span>
            </label>
            {item.category !== "people" && (
              <>
                {creators.length > 0 && (
                  <label>
                    Directory profile
                    <select
                      value={item.creator}
                      onChange={(e) => {
                        const creator = creators.find((person) => person.slug === e.target.value);
                        update({ creator: e.target.value, credit: creator?.listing.title ?? "" });
                      }}
                    >
                      <option value="">Enter credit manually</option>
                      {creators.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.listing.title}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label>
                  Public creator credit
                  <input
                    maxLength={100}
                    required
                    value={item.credit}
                    readOnly={!!item.creator}
                    onChange={(e) => update({ credit: e.target.value })}
                  />
                </label>
              </>
            )}
            <label>
              Short description
              <textarea
                rows={3}
                maxLength={240}
                required
                value={item.description}
                onChange={(e) => update({ description: e.target.value })}
              />
            </label>
          </div>
        )}
        {stage === 1 && (
          <div className="grid min-w-0 gap-5">
            <label>
              {
                {
                  apps: "App website or web demo",
                  people: "Portfolio or profile link",
                  packages: "pub.dev package link",
                  learn: "Original resource link",
                }[item.category]
              }
              <input
                type="url"
                placeholder="https://"
                required={item.category !== "apps" || !item.stores.length}
                value={item.source}
                onChange={(e) => update({ source: e.target.value })}
              />
            </label>
            {item.category === "apps" && (
              <>
                <div className="grid gap-3">
                  <h3 className="text-lg">App stores</h3>
                  <p className="text-sm text-muted">
                    Include a website or at least one store link.
                  </p>
                  {item.stores.map((row, index) => (
                    <fieldset className="made-store" key={index}>
                      <legend className="sr-only">Store link {index + 1}</legend>
                      <label>
                        Store
                        <select
                          value={row.store}
                          onChange={(e) =>
                            changeStore(index, { store: e.target.value as Store, name: "" })
                          }
                        >
                          {stores.map((name) => (
                            <option key={name}>{name}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Listing URL
                        <input
                          required
                          type="url"
                          placeholder="https://"
                          value={row.url}
                          onChange={(e) => changeStore(index, { url: e.target.value })}
                        />
                      </label>
                      {row.store === "Other" && (
                        <label>
                          Store name
                          <input
                            maxLength={40}
                            required
                            value={row.name}
                            onChange={(e) => changeStore(index, { name: e.target.value })}
                          />
                        </label>
                      )}
                      <button
                        type="button"
                        className="justify-self-start text-sm text-link underline"
                        onClick={() =>
                          update({ stores: item.stores.filter((_, i) => i !== index) })
                        }
                      >
                        Remove
                      </button>
                    </fieldset>
                  ))}
                  <button
                    disabled={item.stores.length >= 8}
                    type="button"
                    className="made-filter justify-self-start"
                    onClick={() =>
                      update({
                        stores: [
                          ...item.stores,
                          {
                            store:
                              stores.find(
                                (store) => !item.stores.some((row) => row.store === store),
                              ) ?? "Other",
                            url: "",
                            name: "",
                          },
                        ],
                      })
                    }
                  >
                    + Add store link
                  </button>
                </div>
                <label>
                  YouTube app preview (optional)
                  <input
                    type="url"
                    placeholder="https://www.youtube.com/shorts/…"
                    value={item.video}
                    onChange={(e) => update({ video: e.target.value })}
                  />
                  <span className="text-sm font-normal text-muted">
                    Use a captioned 9:16 video or Short with embedding enabled.
                  </span>
                </label>
              </>
            )}
          </div>
        )}
        {stage === 2 && (
          <>
            <Listing preview entries={entries} entry={{ listing: item, slug: id }} />
            <Handoff entry={{ listing: item, slug: id }} />
          </>
        )}
        {error && (
          <p className="made-error" role="alert">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-between gap-3">
          {stage > 0 && (
            <button
              type="button"

              className="made-filter"
              onClick={() => move(stage - 1)}
            >
              Back
            </button>
          )}
          {stage < 2 && (
            <button type="submit" className="made-button">
              {stage === 0 ? "Continue to links" : "Preview listing"}
            </button>
          )}
        </div>
      </section>
    </form>
  );
}

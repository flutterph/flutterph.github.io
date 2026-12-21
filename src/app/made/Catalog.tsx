"use client";
import { useMemo, useState } from "react";
import { categories, type Entry } from "@/lib/directory/schema";
import { entryPath } from "@/lib/directory/links";
import { Row } from "./Listing";

export function Catalog({ entries, initial = "" }: { entries: Entry[]; initial?: string }) {
  const [category, setCategory] = useState(initial);
  const [query, setQuery] = useState("");
  const rows = useMemo(
    () =>
      entries.map((entry) => {
        const { category, title, credit, description, stores } = entry.listing;
        const text = [title, credit, description, ...stores.map((s) => s.name || s.store)]
          .join(" ")
          .toLowerCase();
        return { category, text, row: <Row key={entryPath(entry)} entry={entry} /> };
      }),
    [entries],
  );
  const term = query.trim().toLowerCase();
  const filtered = rows.filter(
    (item) => (!category || item.category === category) && item.text.includes(term),
  );
  return (
    <section aria-label="Listings" className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
        <div className="flex flex-wrap gap-1.5">
          {Object.entries({ "": "All", ...categories }).map(([key, label]) => (
            <button
              key={key}
              className="made-filter"
              aria-pressed={category === key}
              onClick={() => setCategory(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          aria-label="Search the directory"
          className="made-search w-full sm:w-64"
          type="search"
          placeholder="Search the directory"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <p className="sr-only" role="status">
        {filtered.length} listings
      </p>
      {filtered.map((item) => item.row)}
      {!filtered.length && (
        <p className="py-10 text-center text-muted">
          {entries.length
            ? "No matches. Try another category or keyword."
            : "The first approved listings will appear here."}
        </p>
      )}
    </section>
  );
}

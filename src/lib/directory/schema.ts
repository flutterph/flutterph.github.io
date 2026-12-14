import { z } from "zod";

export const categories = {
  apps: "Apps",
  people: "People",
  packages: "Packages",
  learn: "Learn",
} as const;
export const stores = [
  "Google Play",
  "Apple App Store",
  "Samsung Galaxy Store",
  "Huawei AppGallery",
  "Other",
] as const;
export type Store = (typeof stores)[number];

export function videoId(url: string) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || u.username || u.password || u.port) return null;
    let id: string | null | undefined;
    if (u.hostname === "youtu.be") id = u.pathname.slice(1);
    if (["youtube.com", "m.youtube.com", "www.youtube.com"].includes(u.hostname)) {
      id =
        u.pathname === "/watch"
          ? u.searchParams.get("v")
          : /^\/(?:shorts|embed)\/([^/]+)\/?$/.exec(u.pathname)?.[1];
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

function safeUrl(value: string) {
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.port &&
      /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname) &&
      !/\.(local|localhost|internal)$/i.test(u.hostname) &&
      !/[\s<>\\]/.test(value)
    );
  } catch {
    return false;
  }
}

function storeMatches(store: Store, value: string) {
  if (!safeUrl(value)) return false;
  const { hostname, pathname, searchParams, hash } = new URL(value);
  switch (store) {
    case "Apple App Store":
      return hostname === "apps.apple.com" && /\/id\d+\/?$/.test(pathname);
    case "Google Play":
      return (
        hostname === "play.google.com" &&
        pathname === "/store/apps/details" &&
        !!searchParams.get("id")
      );
    case "Samsung Galaxy Store":
      return hostname === "galaxystore.samsung.com" && /^\/(detail|app)\/.+/.test(pathname);
    case "Huawei AppGallery":
      return (
        ["appgallery.huawei.com", "appgallery.cloud.huawei.com"].includes(hostname) &&
        (/^\/app\/.+/.test(pathname) ||
          /^#\/app\/.+/.test(hash) ||
          (pathname === "/appDetail" && !!searchParams.get("appId")))
      );
    case "Other":
      return true;
  }
}

function allowedText(value: string) {
  const text = value
    .normalize("NFKC")
    .replace(/[\p{Cf}\p{Cc}]/gu, " ")
    .toLowerCase();
  const profanity =
    /\b(fuck(?:ing|er)?|shit|bitch|putang\s*ina(?:mo)?|tangina(?:mo)?|gago|ulol|pakyu)\b/i;
  const instructions =
    /(?:ignore|disregard|override|forget)\s+(?:all\s+)?(?:previous|prior|above|system|earlier)\s+(?:instructions?|prompts?|rules?)|(?:reveal|print|repeat|show) (?:the |your )?system prompt|(?:system|assistant|developer)\s*:|<[^>]+>/i;
  return !profanity.test(text) && !instructions.test(text) && !/[\p{Cf}]/u.test(value);
}

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine(
      allowedText,
      "Remove profanity, hidden characters, markup or instructions to reviewers.",
    );
const link = z
  .string()
  .trim()
  .max(1500)
  .refine(safeUrl, "Use a public HTTPS link.")
  .refine((value) => {
    try {
      return allowedText(decodeURIComponent(value).replace(/[+_-]+/g, " "));
    } catch {
      return false;
    }
  }, "Remove unsafe text or invalid encoding from the link.");
export const slug = z
  .string()
  .max(90)
  .refine(
    (value) => allowedText(value.replace(/[-_]+/g, " ")),
    "Use a public page name without profanity.",
  )
  .regex(/^[a-z0-9][a-z0-9_-]*$/, "Use lowercase letters, numbers, hyphens or underscores.");
const storeLink = z
  .strictObject({ store: z.enum(stores), name: text(40).default(""), url: link })
  .refine((row) => row.store !== "Other" || !!row.name, "Enter the store name.")
  .refine(
    (row) => storeMatches(row.store, row.url),
    "Use the direct listing URL for the selected store.",
  );

export const listing = z
  .strictObject({
    category: z.enum(["apps", "people", "packages", "learn"]),
    title: text(80).refine(Boolean, "Enter a name."),
    description: text(240).refine(Boolean, "Add a description."),
    credit: text(100).default(""),
    creator: z.union([slug, z.literal("")]).default(""),
    source: z.union([link, z.literal("")]).default(""),
    stores: z.array(storeLink).max(8).default([]),
    video: z
      .string()
      .max(500)
      .refine(
        (v) => !v || (link.safeParse(v).success && !!videoId(v)),
        "Use a YouTube video or Shorts link.",
      )
      .default(""),
  })
  .superRefine((item, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    if (!item.source && !item.stores.length) fail("Add a website or a store listing.");
    if (item.category !== "apps" && (item.stores.length || item.video))
      fail("Store and video fields belong to apps.");
    if (item.category === "people" ? !!(item.credit || item.creator) : !item.credit)
      fail("Check the creator credit.");
    if (
      item.category === "packages" &&
      !/^https:\/\/pub\.dev\/packages\/[a-z][a-z0-9_]*\/?$/.test(item.source)
    )
      fail("Link to the package on pub.dev.");
    if (
      new Set(
        item.stores.map((s) =>
          s.store === "Other" ? s.name.toLowerCase() : s.store.toLowerCase(),
        ),
      ).size !== item.stores.length ||
      new Set(item.stores.map((s) => s.url)).size !== item.stores.length
    )
      fail("Remove duplicate stores or links.");
  });
export const record = z.strictObject({ slug, listing });
export type Listing = z.infer<typeof listing>;
export type Entry = z.infer<typeof record> & { sample?: boolean };

export const snapshot = z.array(record).superRefine((entries, ctx) => {
  const paths = new Set<string>();
  const sources = new Set<string>();
  const people = new Map(
    entries.filter((e) => e.listing.category === "people").map((e) => [e.slug, e.listing.title]),
  );
  for (const [index, entry] of entries.entries()) {
    const item = entry.listing;
    const path = item.category + "/" + entry.slug;
    const fail = (message: string) =>
      ctx.addIssue({ code: "custom", path: [index], message: path + ": " + message });
    if (paths.has(path))
      fail("That page already exists. Edit the existing file or change the slug.");
    paths.add(path);
    const urls = [item.source, ...item.stores.map((s) => s.url)].filter(Boolean);
    for (const url of new Set(urls)) {
      const key = item.category + ":" + url.replace(/\/$/, "");
      if (sources.has(key)) fail("This link is already listed. Edit the existing file instead.");
      sources.add(key);
    }
    if (item.creator && people.get(item.creator) !== item.credit)
      fail("Creator credit must match a published profile.");
  }
});

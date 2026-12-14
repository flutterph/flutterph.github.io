import { types } from "@/lib/directory/pr";
import { useState } from "react";
import { site } from "@/lib/site";
import { submissionFile } from "@/lib/directory/submission";
import type { Entry } from "@/lib/directory/schema";

export function Handoff({ entry }: { entry: Entry }) {
  const { path, json } = submissionFile(entry.listing, entry.slug);
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(json);
      setMessage("Copied. Paste the JSON into the new file on GitHub.");
    } catch {
      setMessage("Select the JSON below and copy it, or download the file.");
    }
  }
  return (
    <section className="mt-6 grid gap-4">
      <h3 className="text-xl">Open a pull request</h3>
      <p>Nothing has been submitted yet. The file and PR discussion will be public.</p>
      <div className="made-notice grid min-w-0 gap-3">
        <code className="text-sm">{path}</code>
        <textarea
          aria-label="Listing JSON"
          className="font-mono"
          rows={7}
          readOnly
          value={json}
          onFocus={(e) => e.target.select()}
        />
        <div className="flex flex-wrap items-center gap-4">
          <button className="made-button" type="button" onClick={copy}>
            Copy JSON
          </button>
          <a
            className="text-link underline"
            href={"data:application/json;charset=utf-8," + encodeURIComponent(json)}
            download={entry.slug + ".json"}
          >
            Download file
          </a>
        </div>
        {message && (
          <p role="status" className="text-sm">
            {message}
          </p>
        )}
      </div>
      <ol className="list-decimal space-y-2 pl-5">
        <li>Copy the JSON. Open GitHub and paste it into the new file at the path above.</li>
        <li>
          Commit to a new branch or fork. Open a pull request against <code>main</code> with this
          title:
          <code className="mt-2 block text-sm">
            [content] [{types[entry.listing.category]}] Add {entry.listing.title}
          </code>
        </li>
        <li>
          Use the{" "}
          <a
            className="text-link underline"
            target="_blank"
            rel="noreferrer"
            href={site.repo + "/blob/main/.github/PULL_REQUEST_TEMPLATE/directory.md"}
          >
            directory PR template
          </a>
          . Credit the Filipino contributor and link to public proof of their Flutter or Dart work.
          Confirm permission to share.
        </li>
      </ol>
      <a
        className="made-button justify-self-start"
        target="_blank"
        rel="noreferrer"
        href={site.repo + "/new/main?filename=" + encodeURIComponent(path)}
      >
        Create file on GitHub ↗
      </a>
      <p className="text-sm text-muted">
        Follow the checks and review on your PR. A moderator can request edits, close the PR or
        merge it. The next successful deployment publishes the listing.
      </p>
    </section>
  );
}

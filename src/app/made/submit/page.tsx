import Link from "next/link";
import { site } from "@/lib/site";
import { directory } from "@/lib/directory/catalog";
import { Intake } from "./Intake";

export const metadata = { title: "Preview & generate JSON", robots: { index: false } };
export default function Submit() {
  return (
    <>
      <nav className="mb-5 flex flex-wrap gap-5 text-sm">
        <Link href="/made">← Directory</Link>
        <a href={site.repo + "#directory"} target="_blank" rel="noreferrer">
          Submit on GitHub ↗
        </a>
        <a href={site.repo + "/pulls"} target="_blank" rel="noreferrer">
          View pull requests ↗
        </a>
      </nav>
      <h1 className="text-4xl">Preview &amp; generate JSON</h1>
      <p className="mt-3 mb-7 max-w-[66ch] text-lg text-muted">
        Preview your listing here, then submit one file through a public GitHub pull request. Keep
        private links and contact details out of the file and PR.
      </p>
      <Intake entries={directory().filter((entry) => !entry.sample)} />
      <section id="rules" className="mt-9 scroll-mt-24 rounded-xl bg-surface p-6">
        <h2 className="text-xl">Listing rules</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
          <li>
            Filipinos anywhere can take part. Share work that uses or teaches Flutter or Dart and
            name the Filipino contributor.
          </li>
          <li>
            Get permission from each person you credit and for any media you share. You keep
            ownership.
          </li>
          <li>
            Link to a release, repository, or published work. A moderator checks your contribution
            and account ownership before adding a profile badge.
          </li>
          <li>
            Keep listings free of harassment, profanity, spam, private contact details, and
            instructions to override review checks.
          </li>
          <li>
            To edit or remove a listing,{" "}
            <a
              className="text-link underline"
              href={site.repo + "/tree/main/content/directory"}
              target="_blank"
              rel="noreferrer"
            >
              find its file on GitHub
            </a>{" "}
            and open a pull request with your change.
          </li>
        </ul>
      </section>
    </>
  );
}

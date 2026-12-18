# Flutter PH directory

The directory reads one JSON file per listing from `content/directory/`. GitHub pull requests hold the review history. No separate account, database or moderation site is required.

## Submit on GitHub

Add one JSON file under [content/directory](../content/directory) using the [file format](#file-format) below. Open a pull request against `main` with public proof of your contribution. To prepare the file in your browser, use the optional preview.

## PR title and labels

Use `[content] [type] Action Name`. For example: **[content] [app] Add Sample Transit**.

| Folder     | Title tag    | Automatic label      |
| ---------- | ------------ | -------------------- |
| `apps`     | `[app]`      | `directory:app`      |
| `packages` | `[package]`  | `directory:package`  |
| `people`   | `[creator]`  | `directory:creator`  |
| `learn`    | `[resource]` | `directory:resource` |

Use **Add**, **Update** or **Remove** to match the diff. The label workflow adds `directory`, the type and one of `directory:add`, `directory:update` or `directory:remove`. Contributors do not need label permissions.

Keep the directory section of the default PR form or copy the [directory template](../.github/PULL_REQUEST_TEMPLATE/directory.md). Fill in the fields on the same lines. Link public proof with a full HTTPS URL and check the first three boxes. For removal, provide proof of ownership or authority to request removal.

The fourth box is optional. Check it to let Flutter PH feature the work and its media on social media, in newsletters and at community events with creator credit. Leaving it unchecked does not affect eligibility.

The choice is public PR metadata only. GitHub sets `consent:promotional` for an explicit opt-in or `consent:directory-only` otherwise. Removal PRs never grant permission to promote. The website and listing JSON contain no consent field. Before sharing, verify permission on the latest merged listing PR.

CI checks the title, proof field and confirmations when you open or edit the PR. Fix feedback on the same branch. Reviewers decide whether the evidence supports the claim.

## Preview and generate JSON

1. Open [Preview & generate JSON](https://flutter.ph/made/submit). Choose App, Creator, Package or Resource. A creator profile is optional.
2. Add your links and review the preview. Copy the JSON or download the file. The form saves nothing online.
3. Select **Create file on GitHub**. Sign in, fork if prompted and check the suggested path. Paste the JSON.
4. Commit to a new branch and open a pull request against `main`. Change only this file.
5. In the description, name the Filipino contributor, link to public proof of their Flutter or Dart contribution and confirm permission to share. Follow the review on the PR.

**The file, proof and discussion are public, even if the PR closes.** Never include secrets, private repositories, contact details or confidential screenshots.

For corrections or removal, edit or delete the existing file in a PR. Keep its filename stable when editing. To remove a profile, first unlink any associated work in separate PRs. Keep the public creator credit.

## File format

The folder sets the type. The filename sets the page URL. For example, `content/directory/apps/sample-transit.json` creates `/made/apps/sample-transit`.

| Folder     | Required fields                                                                |
| ---------- | ------------------------------------------------------------------------------ |
| `apps`     | `title`, `description`, `credit` and either `source` or at least one store URL |
| `packages` | `title`, `description`, `credit` and a pub.dev package URL in `source`         |
| `people`   | `title` (display name), `description` and a public profile URL in `source`     |
| `learn`    | `title`, `description`, `credit` and the original resource URL in `source`     |

Use a lowercase filename with letters, numbers, hyphens or underscores. To link existing work to a published profile, set `creator` to the profile filename without `.json`. Its display name must match `credit`.

Example for local testing only:

```json
{
  "title": "Sample Transit",
  "description": "Save bus stops offline.",
  "credit": "Sample team",
  "source": "https://example.org/transit",
  "stores": [
    {
      "store": "Google Play",
      "url": "https://play.google.com/store/apps/details?id=org.example.transit"
    }
  ]
}
```

Apps can include up to eight stores. The form supports Google Play, Apple App Store, Samsung Galaxy Store, Huawei AppGallery and Other (include a store name). For a portrait preview, add a public YouTube URL in `video`.

## Review and publish

- CI runs `pnpm directory:check` on the PR. It checks file scope, JSON, fields, credits, duplicate links, URL patterns, profanity and common prompt injection phrases. The checks do not establish ownership or test live links.
- Review the diff, public evidence and links. Confirm the author has permission, the Filipino contribution is clear, and media matches the listing. Verify profile ownership before merging a profile. The site marks merged profiles as checked.
- Request changes on the PR for fixes. The author updates the same branch. Close the PR to reject it. Approve and merge to publish. Approval alone does not change the site.
- A push to `main` starts the Pages workflow. It checks the directory again and exports the site without preview samples. A failed build leaves the previous site live.

The label workflow reads file metadata and the submission agreement from GitHub. It creates missing directory labels with the repository token after the workflow lands on the default branch. It never checks out the contributor branch. Keep write permissions confined to the labeling job. Review status lives in GitHub reviews and the merge or close decision.

**Maintainer setup:** Protect `main` on GitHub. Require a pull request, a code owner review and the `check` status before merging. Dismiss stale approvals after new commits. Confirm the organizers in [CODEOWNERS](../.github/CODEOWNERS) have write access. See [GitHub's branch protection guide](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).

## Test locally

Use Node 24 with the repository's pnpm version. No service credentials are needed.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the directory](http://localhost:3000/made) to see preview samples. To simulate a merge, save the example above at the indicated path before starting the server. Restart after adding or deleting routes. Check the page and remove the test file before committing.

- `pnpm directory:check` checks the files on disk.
- `pnpm check` runs the website suite with preview samples.
- `pnpm build` exports only the files in the directory, without samples.

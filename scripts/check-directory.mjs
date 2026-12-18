import { readFileSync } from "node:fs";
import { directoryChange, validateReview } from "../src/lib/directory/pr.ts";
import { execFileSync } from "node:child_process";
import { readDirectory } from "../src/lib/directory/read-directory.ts";

try {
  const entries = readDirectory();
  console.log("Validated " + entries.length + " directory listings.");
  const base = process.env.DIRECTORY_PR_BASE;
  if (base) {
    if (!/^[a-f0-9]{40}$/.test(base)) throw new Error("Expected the base commit SHA.");
    const diff = execFileSync(
      "git",
      ["diff", "--no-renames", "--name-status", "-z", base, "HEAD", "--"],
      { encoding: "utf8" },
    );
    const change = directoryChange(diff);
    if (change && process.env.GITHUB_EVENT_NAME === "pull_request") {
      const { pull_request: pr } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
      validateReview(change.prefix, pr.title, pr.body ?? "");
      console.log("Directory PR metadata checked. Review proof and creator credit before merging.");
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

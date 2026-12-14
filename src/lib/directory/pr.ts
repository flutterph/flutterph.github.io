export const types = {
  apps: "app",
  people: "creator",
  packages: "package",
  learn: "resource",
} as const;
const actions = { A: "Add", M: "Update", D: "Remove" } as const;

export function directoryChange(diff: string) {
  // With --no-renames -z, each pair is a status and a path. A rename touches two paths.
  const fields = diff.split("\0");
  const paths = fields.filter((_, i) => i % 2 === 1);
  if (!paths.some((p) => p.startsWith("content/directory/") && p.endsWith(".json"))) return;
  if (paths.length !== 1)
    throw new Error("Send one directory file per pull request. Keep code changes separate.");
  const match =
    /^content\/directory\/(apps|people|packages|learn)\/[a-z0-9][a-z0-9_-]*\.json$/.exec(paths[0]!);
  const action = actions[fields[0] as keyof typeof actions];
  if (!match || !action)
    throw new Error("Expected an added, updated or removed directory listing.");
  const type = types[match[1] as keyof typeof types];
  return { type, action, prefix: `[content] [${type}] ${action} ` };
}

export function validateReview(prefix: string, title: string, body: string) {
  if (!title.startsWith(prefix) || !title.slice(prefix.length).trim())
    throw new Error("Use this PR title: " + prefix + "<listing name>");
  const visible = body.replace(/<!--[\s\S]*?-->/g, "").replaceAll("\r", "");
  const required = [
    [/^- Contributor and role: +\S/m, "Name the contributor and their role."],
    [/^- Public proof: +https:\/\/[^\s/]+\.[^\s/]+/m, "Link to public proof using HTTPS."],
    [/^- What changed and why: +\S/m, "Describe the requested change."],
    [
      /^- \[x\] This submission is built with, supports, or contributes to Flutter or Dart and includes Filipino contributions\. *$/im,
      "Confirm the Flutter or Dart connection and Filipino contribution.",
    ],
    [
      /^- \[x\] I own this work or have permission to submit it, including its associated media\. *$/im,
      "Confirm ownership or permission, including media.",
    ],
    [
      /^- \[x\] I confirm that the information is accurate, publicly accessible, and complies with the submission guidelines\. *$/im,
      "Confirm accuracy, public access and agreement with the guidelines.",
    ],
  ] as const;
  const failures = required
    .filter(([pattern]) => !pattern.test(visible))
    .map(([, message]) => message);
  if (failures.length) throw new Error("Use the directory PR template. " + failures.join(" "));
}

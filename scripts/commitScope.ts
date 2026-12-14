// The subject and scope of a commit against the files it changes
// (03 Version control § 3.1 and § 3.2).
import { isDeepStrictEqual } from "node:util";
import { parse } from "yaml";
import { fileAt, git, gitList } from "./git.ts";

const subjectPattern =
  /^(?:build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(?:\(([^()]*)\))?!?: \S/;

/** The folder of a deployable, extension, package or tooling package. */
const packageFolder = /^(?:apps|extensions|packages|tooling)\/([^/]+)(?=\/)/;

const dependencyFields = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
  "engines",
  "packageManager",
];

type Change = { path: string; status: string; before: string | undefined; after: string | undefined };

/** Whether two versions of a JSON or YAML file differ only in the named fields. */
function onlyFields(change: Change, fields: string[]): boolean {
  if (change.before === undefined || change.after === undefined) return false;
  const rest = (content: string) => {
    const document = parse(content) as Record<string, unknown>;
    for (const field of fields) delete document[field];
    return document;
  };
  return isDeepStrictEqual(rest(change.before), rest(change.after));
}

/** Whether every changed line matches, or follows a `# renovate:` comment. */
function onlyLines(change: Change, parent: string, commit: string, allowed: RegExp): boolean {
  if (change.before === undefined || change.after === undefined) return false;
  const before = change.before.split("\n");
  const after = change.after.split("\n");
  let oldLine = 0;
  let newLine = 0;
  const diff = git("diff", "--unified=0", "--no-renames", parent, commit, "--", change.path);
  let inHunk = false;
  for (const line of diff.split("\n")) {
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)/.exec(line);
    if (hunk) {
      oldLine = Number(hunk[1]) - 1;
      newLine = Number(hunk[2]) - 1;
      inHunk = true;
    } else if (inHunk && (line.startsWith("+") || line.startsWith("-"))) {
      const [lines, index] = line.startsWith("+") ? [after, newLine++] : [before, oldLine++];
      if (!allowed.test(lines[index] ?? "") && !/#\s*renovate:/.test(lines[index - 1] ?? "")) return false;
    }
  }
  return true;
}

/** Whether a change is one of a commit scoped `deps` (§ 3.2 (4)). */
function isDependencyChange(change: Change, parent: string, commit: string): boolean {
  const { path } = change;
  const name = path.slice(path.lastIndexOf("/") + 1);
  if (name === "package.json") return onlyFields(change, dependencyFields);
  if (path === "pnpm-workspace.yaml") return onlyFields(change, ["catalog", "catalogs"]);
  if (["pnpm-lock.yaml", ".nvmrc", "mise.toml"].includes(path) || name === "Chart.lock") return true;
  if (name === "Chart.yaml") return onlyFields(change, ["dependencies"]);
  let allowed = /(?!)/;
  if (/^\.github\/workflows\/[^/]+\.yml$/.test(path)) allowed = /^\s*(?:- )?uses:/;
  else if (/(?:^|\.)Dockerfile$|^Dockerfile\./.test(name)) allowed = /^\s*(?:FROM\s|ARG\s+\w+=\S+[:@])/;
  else if (/^(?:docker-)?compose(?:\.[\w-]+)?\.ya?ml$/.test(name)) allowed = /^\s*(?:- )?image:/;
  else if (/values\.ya?ml$/.test(name)) allowed = /^\s*(?:- )?(?:image|repository|tag|digest):/;
  return onlyLines(change, parent, commit, allowed);
}

/** Whether a change is one of a commit scoped `release` (§ 3.2 (5)). */
function isReleaseChange(change: Change): boolean {
  const name = change.path.slice(change.path.lastIndexOf("/") + 1);
  if (name === "package.json") return onlyFields(change, ["version"]);
  if (name === "Chart.yaml") return onlyFields(change, ["version", "appVersion"]);
  if (name === "CHANGELOG.md") return change.status !== "D";
  return /^\.changeset\/[^/]+\.md$/.test(change.path) && change.status === "D";
}

/** The folder names of the deployables and packages a commit has. */
function folderNames(commit: string): string[] {
  return gitList("ls-tree", "-r", "-z", "--name-only", commit).flatMap(
    (path) => packageFolder.exec(path)?.[1] ?? [],
  );
}

/** Why the subject or scope of a commit is wrong. `parent` is its first parent. */
export function checkScope(commit: string, parent: string): string[] {
  const subject = git("log", "-1", "--format=%s", commit).trimEnd();
  const match = subjectPattern.exec(subject);
  if (!match) return ["the subject is not `<type>[(<scope>)][!]: <summary>` with a type of § 3.1."];
  const scope = match[1];

  const paths = gitList("diff", "--name-status", "--no-renames", "-z", parent, commit);
  const changes: Change[] = [];
  for (let index = 0; index < paths.length; index += 2) {
    const status = paths[index]!;
    const path = paths[index + 1]!;
    changes.push({ path, status, before: fileAt(parent, path), after: fileAt(commit, path) });
  }

  if (scope === undefined) {
    const inside = changes.filter((change) => packageFolder.test(change.path));
    return inside.length === 0 ? [] : [`changes ${inside[0]!.path} and therefore needs a scope.`];
  }
  if (scope === "deps") {
    return changes
      .filter((change) => !isDependencyChange(change, parent, commit))
      .map((change) => `scope deps, but ${change.path} changes more than dependency versions.`);
  }
  if (scope === "release") {
    return changes
      .filter((change) => !isReleaseChange(change))
      .map((change) => `scope release, but ${change.path} changes more than a release does.`);
  }
  if (!new Set([...folderNames(commit), ...folderNames(parent)]).has(scope)) {
    return [`the scope \`${scope}\` is no deployable or package, nor \`deps\` or \`release\`.`];
  }

  const lines = new Map<string, number>();
  for (const entry of gitList("diff", "--numstat", "--no-renames", "-z", parent, commit)) {
    const [added, deleted, path] = entry.split("\t") as [string, string, string];
    const folder = packageFolder.exec(path);
    if (!folder) continue;
    // Binary files count no lines.
    const count = (Number(added) || 0) + (Number(deleted) || 0);
    lines.set(folder[0], (lines.get(folder[0]) ?? 0) + count);
  }
  const scoped = Math.max(
    0,
    ...[...lines].filter(([folder]) => folder.endsWith(`/${scope}`)).map(([, count]) => count),
  );
  return [...lines]
    .filter(([, count]) => count > scoped)
    .map(([folder, count]) => `scope ${scope}, but ${folder} changes ${count} lines and ${scope} ${scoped}.`);
}

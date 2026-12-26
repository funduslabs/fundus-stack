// Changesets a range of commits needs, and the types they may have (03 Version control § 3.4 (4) to (6)).
import { parse } from "yaml";
import { fileAt, git, gitList } from "./git.ts";

type Manifest = {
  name: string;
  private?: boolean;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
};

type Workspace = { catalog?: Record<string, string>; catalogs?: Record<string, Record<string, string>> };

function manifestAt(commit: string, folder: string): Manifest | undefined {
  const content = fileAt(commit, `${folder}/package.json`);
  return content === undefined ? undefined : (JSON.parse(content) as Manifest);
}

function catalogsAt(commit: string): Map<string, string> {
  const { catalog, catalogs } = parse(fileAt(commit, "pnpm-workspace.yaml") ?? "{}") as Workspace;
  const entries = new Map<string, string>();
  for (const [name, versions] of Object.entries({ default: catalog ?? {}, ...catalogs })) {
    for (const [dependency, range] of Object.entries(versions)) entries.set(`${name} ${dependency}`, range);
  }
  return entries;
}

/** The packages a changeset names, each with its type. */
function releasesOf(commit: string, path: string): Record<string, string> {
  const frontmatter = /^---\n([\s\S]*?)^---$/m.exec(fileAt(commit, path)!)?.[1];
  return (parse(frontmatter ?? "") as Record<string, string> | null) ?? {};
}

/** The packages named by the changesets that a commit of the range added. */
function namedByChangesets(base: string, head: string): Set<string> {
  const named = new Set<string>();
  const commits = git("rev-list", `${base}..${head}`).split("\n").filter(Boolean);
  for (const commit of commits) {
    const added = gitList(
      "diff",
      "--name-only",
      "--no-renames",
      "--diff-filter=A",
      "-z",
      `${commit}^`,
      commit,
      "--",
      ".changeset/*.md",
    );
    for (const path of added) for (const name of Object.keys(releasesOf(commit, path))) named.add(name);
  }
  return named;
}

const major = (range: string) => Number(/\d+/.exec(range)?.[0]);

export function checkChangesets(base: string, head: string): string[] {
  const published = gitList("ls-tree", "-r", "-z", "--name-only", head)
    .flatMap((path) => /^((?:packages|tooling)\/[^/]+)\/package\.json$/.exec(path)?.[1] ?? [])
    .map((folder) => ({ folder, manifest: manifestAt(head, folder)! }))
    .filter(({ manifest }) => manifest.private !== true);

  const before = catalogsAt(base);
  const raised = [...catalogsAt(head)]
    .filter(([entry, range]) => before.has(entry) && major(range) > major(before.get(entry)!))
    .map(([entry]) => entry.split(" ") as [string, string]);

  const named = namedByChangesets(base, head);
  const failures: string[] = [];
  for (const { folder, manifest } of published) {
    if (named.has(manifest.name)) continue;
    const previous = manifestAt(base, folder);
    const fields = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"] as const;
    if (
      gitList("diff", "--name-only", "-z", base, head, "--", `${folder}/src`).length > 0 ||
      fields.some((field) => JSON.stringify(previous?.[field]) !== JSON.stringify(manifest[field]))
    ) {
      failures.push(`${manifest.name} changed in src/ or its dependencies and no changeset names it.`);
    }
    for (const [catalog, dependency] of raised) {
      const range = manifest.dependencies?.[dependency] ?? manifest.optionalDependencies?.[dependency];
      if (range === `catalog:${catalog}` || (catalog === "default" && range === "catalog:")) {
        failures.push(`${manifest.name} takes a new major of ${dependency} and no changeset names it.`);
      }
    }
  }
  return failures;
}

/**
 * The changesets that would turn a version below 1.0.0 into 1.0.0, which only the owners decide (§ 3.4 (6)): those the
 * head has, and those a release in the range used up.
 */
export function checkChangesetTypes(commits: readonly string[], head: string): string[] {
  const releases = commits.filter((commit) =>
    /^chore\(release\)!?:/.test(git("log", "-1", "--format=%s", commit)),
  );
  const failures = new Set<string>();
  for (const commit of [...releases.map((release) => `${release}^`), head]) {
    const files = gitList("ls-tree", "-r", "-z", "--name-only", commit);
    const versions = new Map<string, string>();
    for (const path of files) {
      if (!/^(?:apps|extensions|packages|tooling)\/[^/]+\/package\.json$/.test(path)) continue;
      const { name, version } = JSON.parse(fileAt(commit, path)!) as { name: string; version?: string };
      versions.set(name, version ?? "0.0.0");
    }
    for (const path of files.filter((file) => /^\.changeset\/[^/]+\.md$/.test(file))) {
      for (const [name, type] of Object.entries(releasesOf(commit, path))) {
        if (type === "major" && versions.get(name)?.startsWith("0.") === true) {
          failures.add(`${path}: ${name} is below 1.0.0, so a breaking change is \`minor\`, not \`major\`.`);
        }
      }
    }
  }
  return [...failures];
}

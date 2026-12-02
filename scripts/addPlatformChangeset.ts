/**
 * @file Runs before `changeset version` (ADR 0017). The image
 * fundus-platform bundles every workspace package service-platform depends
 * on, but Changesets bumps a dependent only when the new version leaves its
 * range. So when a pending changeset bumps such a package and none bumps
 * service-platform, this adds a patch changeset for it, and the release
 * workflow publishes a new image with the change.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PLATFORM = "@funduslabs/service-platform";
const CHANGESET_DIRECTORY = ".changeset";
const WORKSPACE_DIRECTORIES = ["apps", "packages", "tooling"];

interface Manifest {
  readonly name: string;
  readonly dependencies?: Readonly<Record<string, string>>;
}

/** Every workspace package by name. */
function readWorkspace(): Map<string, Manifest> {
  const packages = new Map<string, Manifest>();
  for (const directory of WORKSPACE_DIRECTORIES) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name, "package.json");
      if (!entry.isDirectory() || !existsSync(path)) continue;
      const manifest = JSON.parse(readFileSync(path, "utf8")) as Manifest;
      packages.set(manifest.name, manifest);
    }
  }
  return packages;
}

/** The workspace packages in the runtime dependencies of `name`, transitively. */
function bundledPackagesOf(name: string, workspace: Map<string, Manifest>): Set<string> {
  const found = new Set<string>();
  const pending = [name];
  while (pending.length > 0) {
    const dependencies = workspace.get(pending.pop() ?? "")?.dependencies ?? {};
    for (const dependency of Object.keys(dependencies)) {
      if (!workspace.has(dependency) || found.has(dependency)) continue;
      found.add(dependency);
      pending.push(dependency);
    }
  }
  return found;
}

/** The package names in the front matter of every pending changeset. */
function readChangedPackages(): Set<string> {
  const changed = new Set<string>();
  for (const file of readdirSync(CHANGESET_DIRECTORY)) {
    if (!file.endsWith(".md") || file === "README.md") continue;
    const frontMatter = /^---\n([\s\S]*?)\n---/u.exec(readFileSync(join(CHANGESET_DIRECTORY, file), "utf8"));
    for (const line of frontMatter?.[1]?.split("\n") ?? []) {
      const name = /^["']?([^"':]+)["']?\s*:/u.exec(line.trim())?.[1];
      if (name !== undefined) changed.add(name);
    }
  }
  return changed;
}

const changed = readChangedPackages();
const bundled = [...bundledPackagesOf(PLATFORM, readWorkspace())].filter((name) => changed.has(name));
if (changed.has(PLATFORM) || bundled.length === 0) {
  console.log(`No changeset needed for ${PLATFORM}.`);
} else {
  const list = bundled.toSorted().map((name) => `\`${name}\``);
  writeFileSync(
    join(CHANGESET_DIRECTORY, "service-platform-bundled-packages.md"),
    `---\n"${PLATFORM}": patch\n---\n\nBundles the new versions of ${list.join(", ")}.\n`,
  );
  console.log(`Added a patch changeset for ${PLATFORM}: ${list.join(", ")}.`);
}

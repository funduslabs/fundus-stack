/**
 * @file Runs before `changeset version` (ADR 0017). The image
 * fundus-platform bundles every workspace package service-platform depends
 * on, but Changesets bumps a dependent only when the new version leaves its
 * range. So when the release plan of the pending changesets bumps such a
 * package but not service-platform, this adds a patch changeset for it, and
 * the release workflow publishes a new image with the change.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PLATFORM = "@funduslabs/service-platform";
const CHANGESET_DIRECTORY = ".changeset";
const WORKSPACE_DIRECTORIES = ["apps", "packages", "tooling"];

interface Release {
  readonly name: string;
  readonly type: "major" | "minor" | "patch" | "none";
}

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

/** The packages the pending changesets bump, from Changesets' own release plan. */
function readBumpedPackages(): Set<string> {
  const directory = mkdtempSync(join(tmpdir(), "changeset-plan-"));
  try {
    const output = join(directory, "plan.json");
    execFileSync("changeset", ["status", "--output", output], { stdio: "ignore" });
    const plan = JSON.parse(readFileSync(output, "utf8")) as { readonly releases: readonly Release[] };
    return new Set(plan.releases.filter((release) => release.type !== "none").map((release) => release.name));
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

const bumped = readBumpedPackages();
const bundled = [...bundledPackagesOf(PLATFORM, readWorkspace())].filter((name) => bumped.has(name));
if (bumped.has(PLATFORM) || bundled.length === 0) {
  console.log(`No changeset needed for ${PLATFORM}.`);
} else {
  const list = bundled.toSorted().map((name) => `\`${name}\``);
  writeFileSync(
    join(CHANGESET_DIRECTORY, "service-platform-bundled-packages.md"),
    `---\n"${PLATFORM}": patch\n---\n\nBundles the new versions of ${list.join(", ")}.\n`,
  );
  console.log(`Added a patch changeset for ${PLATFORM}: ${list.join(", ")}.`);
}

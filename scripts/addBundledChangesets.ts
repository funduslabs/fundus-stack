/**
 * @file Runs before `changeset version`. The image of every deployable
 * bundles every workspace package the deployable depends on, but Changesets
 * bumps a dependent only when the new version leaves its range. So when the
 * release plan of the pending changesets bumps such a package but not the
 * deployable, this adds a patch changeset for it, and the release workflow
 * publishes a new image with the change.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** The deployables and extensions with an image (`apps/<name>/Dockerfile`, `extensions/<name>/Dockerfile`). */
const DEPLOYABLES = [
  "@fundusstack/service-platform",
  "@fundusstack/service-gateway",
  "@fundusstack/app-platform",
  "@fundusstack/ext-service-smtp-mail",
];
const CHANGESET_DIRECTORY = ".changeset";
const WORKSPACE_DIRECTORIES = ["apps", "extensions", "packages", "tooling"];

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
const workspace = readWorkspace();
for (const deployable of DEPLOYABLES) {
  const bundled = [...bundledPackagesOf(deployable, workspace)].filter((name) => bumped.has(name));
  if (bumped.has(deployable) || bundled.length === 0) {
    console.log(`No changeset needed for ${deployable}.`);
    continue;
  }
  const list = bundled.toSorted().map((name) => `\`${name}\``);
  const folder = deployable.slice(deployable.indexOf("/") + 1);
  writeFileSync(
    join(CHANGESET_DIRECTORY, `${folder}-bundled-packages.md`),
    `---\n"${deployable}": patch\n---\n\nBundles the new versions of ${list.join(", ")}.\n`,
  );
  console.log(`Added a patch changeset for ${deployable}: ${list.join(", ")}.`);
}

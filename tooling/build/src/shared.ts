import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

/**
 * The strict singletons of the module contract (ADR G-0016 §5.1), with the
 * import paths that must resolve to the same instance. No other dependency is
 * shared; everything else is bundled into the remote.
 */
export const SHARED_SINGLETONS = {
  react: ["react", "react/jsx-runtime", "react/jsx-dev-runtime"],
  "react-dom": ["react-dom", "react-dom/client"],
  "@tanstack/react-router": ["@tanstack/react-router"],
  "@tanstack/react-query": ["@tanstack/react-query"],
  "@funduslabs/ui": ["@funduslabs/ui"],
  "@funduslabs/module-sdk": ["@funduslabs/module-sdk"],
} as const satisfies Record<string, readonly string[]>;

export type SharedSingletonPackage = keyof typeof SHARED_SINGLETONS;

export const SHARED_SINGLETON_PACKAGES = Object.keys(SHARED_SINGLETONS) as SharedSingletonPackage[];

interface SharedEntry {
  singleton: true;
  strictVersion: true;
  requiredVersion: string;
  import?: false;
  version?: string;
}

/**
 * Finds the version of `packageName` the project at `root` is built against,
 * by walking up `node_modules` like Node's resolver. `undefined` when the
 * project does not have it installed.
 */
export function installedVersion(root: string, packageName: string): string | undefined {
  let directory = root;
  for (;;) {
    const manifest = join(directory, "node_modules", packageName, "package.json");
    if (existsSync(manifest)) {
      const { version } = JSON.parse(readFileSync(manifest, "utf8")) as { version?: unknown };
      if (typeof version !== "string") {
        throw new Error(`${manifest} has no version.`);
      }
      return version;
    }
    const parent = dirname(directory);
    if (parent === directory) return undefined;
    directory = parent;
  }
}

/**
 * Shared configuration of a remote: the host provides every singleton, so the
 * remote never brings a fallback copy (`import: false`). Each `requiredVersion`
 * is `^` the version the remote is built against, so the runtime refuses an
 * older host (ADR G-0016 §5.3). Singletons the remote does not install are
 * left out; the build check fails if a copy still ends up in the remote.
 */
export function remoteShared(root: string): Record<string, SharedEntry> {
  return sharedEntries(root, (version) => ({ import: false, requiredVersion: `^${version}` }));
}

/**
 * Shared configuration of the host: it provides the exact versions it is built
 * with (a platform release pins them, ADR G-0016 §5.2). Every singleton must be
 * installed, except those listed in `optional`, so no remote fails later for
 * a singleton the host forgot to provide.
 */
export function hostShared(
  root: string,
  optional: readonly SharedSingletonPackage[] = [],
): Record<string, SharedEntry> {
  const missing = SHARED_SINGLETON_PACKAGES.filter(
    (packageName) => !optional.includes(packageName) && installedVersion(root, packageName) === undefined,
  );
  if (missing.length > 0) {
    throw new Error(`The host must provide every shared singleton; not installed: ${missing.join(", ")}.`);
  }
  return sharedEntries(root, (version) => ({ version, requiredVersion: version }));
}

function sharedEntries(
  root: string,
  entry: (version: string) => Pick<SharedEntry, "import" | "version" | "requiredVersion">,
): Record<string, SharedEntry> {
  const shared: Record<string, SharedEntry> = {};
  for (const packageName of SHARED_SINGLETON_PACKAGES) {
    const version = installedVersion(root, packageName);
    if (version === undefined) continue;
    for (const request of SHARED_SINGLETONS[packageName]) {
      shared[request] = { singleton: true, strictVersion: true, ...entry(version) };
    }
  }
  return shared;
}

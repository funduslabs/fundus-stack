import { isDeepStrictEqual } from "node:util";

import { SHARED_SINGLETON_PACKAGES } from "./shared.ts";

const singletonPackages = new Set<string>(SHARED_SINGLETON_PACKAGES);

/**
 * Returns the shared singletons whose code was bundled into a remote, given
 * the resource paths of the modules in its build and a lookup of the package
 * a file belongs to. A remote must contain no copy of a singleton
 * (ADR G-0016 §5.1, §8).
 */
export function bundledSingletons(
  resources: Iterable<string>,
  packageNameOf: (file: string) => string | undefined,
): string[] {
  const found = new Set<string>();
  for (const resource of resources) {
    const name = packageNameOf(resource);
    if (name !== undefined && singletonPackages.has(name)) found.add(name);
  }
  return [...found].toSorted();
}

/**
 * Compares the options a Module Federation plugin will run with against the
 * ones the preset fixes, so a plugin cannot change them unnoticed (for example
 * with `registerOptionsTransformer`). Exposes are compared by their import,
 * because the plugin normalizes them in place. Returns the violations.
 */
export function federationOptionViolations(
  actual: Record<string, unknown>,
  expected: Record<string, unknown>,
): string[] {
  const violations: string[] = [];
  for (const [option, value] of Object.entries(expected)) {
    const [left, right] =
      option === "exposes"
        ? [canonicalExposes(actual[option]), canonicalExposes(value)]
        : [actual[option], value];
    if (!isDeepStrictEqual(left, right)) {
      violations.push(`${option} is ${JSON.stringify(actual[option])}, expected ${JSON.stringify(value)}`);
    }
  }
  return violations;
}

function canonicalExposes(exposes: unknown): unknown {
  if (exposes === null || typeof exposes !== "object" || Array.isArray(exposes)) return exposes;
  return Object.fromEntries(
    Object.entries(exposes).map(([key, value]) => [
      key,
      typeof value === "object" && value !== null && "import" in value
        ? [value.import].flat()
        : [value].flat(),
    ]),
  );
}

interface RemoteManifestExpectation {
  name: string;
  publicPath: string;
  exposes: string[];
  shared: Record<string, { requiredVersion: string }>;
}

/**
 * Checks the emitted `mf-manifest.json` against what the preset fixes: the
 * remote name, the public path, the exposes and the shared singletons with
 * their required versions (ADR G-0016 §3.1, §5). Returns the violations.
 */
export function remoteManifestViolations(manifest: unknown, expected: RemoteManifestExpectation): string[] {
  const document = manifest as {
    name?: unknown;
    metaData?: { publicPath?: unknown };
    exposes?: { path?: unknown }[];
    shared?: { name?: unknown; singleton?: unknown; requiredVersion?: unknown }[];
  };
  const violations: string[] = [];
  if (document.name !== expected.name) {
    violations.push(`name is ${String(document.name)}, expected ${expected.name}`);
  }
  if (document.metaData?.publicPath !== expected.publicPath) {
    violations.push(
      `publicPath is ${String(document.metaData?.publicPath)}, expected ${expected.publicPath}`,
    );
  }
  const exposed = new Set((document.exposes ?? []).map((expose) => expose.path));
  for (const path of expected.exposes) {
    if (!exposed.has(path)) violations.push(`${path} is not exposed`);
  }
  for (const entry of document.shared ?? []) {
    const name = String(entry.name);
    const fixed = expected.shared[name];
    if (fixed === undefined) {
      violations.push(`${name} is shared but is not a singleton of the module contract`);
    } else if (entry.singleton !== true || entry.requiredVersion !== fixed.requiredVersion) {
      violations.push(
        `${name} is shared as singleton ${String(entry.singleton)} with ${String(entry.requiredVersion)}, expected ${fixed.requiredVersion}`,
      );
    }
  }
  return violations;
}

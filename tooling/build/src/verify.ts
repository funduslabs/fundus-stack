import { SHARED_SINGLETON_PACKAGES } from "./shared.ts";

const escape = (value: string) => value.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

const SINGLETON_PATH = new RegExp(
  String.raw`/node_modules/(${SHARED_SINGLETON_PACKAGES.map(escape).join("|")})/`,
);

/**
 * Returns the shared singletons whose code was bundled into a remote, given
 * the resource paths of the modules in its build. A remote must contain no
 * copy of a singleton (ADR G-0016 §5.1, §8).
 */
export function bundledSingletons(resources: Iterable<string>): string[] {
  const found = new Set<string>();
  for (const resource of resources) {
    const match = SINGLETON_PATH.exec(resource.replaceAll("\\", "/"));
    if (match?.[1] !== undefined) found.add(match[1]);
  }
  return [...found].toSorted();
}

interface RemoteManifestExpectation {
  name: string;
  publicPath: string;
  exposes: string[];
}

/**
 * Checks the emitted `mf-manifest.json` against what the preset fixes, so a
 * later plugin or config cannot change the remote name, the public path or
 * the `./routes` expose unnoticed (ADR G-0016 §3.1). Returns the violations.
 */
export function remoteManifestViolations(manifest: unknown, expected: RemoteManifestExpectation): string[] {
  const document = manifest as {
    name?: unknown;
    metaData?: { publicPath?: unknown };
    exposes?: { path?: unknown }[];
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
  return violations;
}

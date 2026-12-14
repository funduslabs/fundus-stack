import { SHARED_SINGLETONS } from "../constants/SHARED_SINGLETONS.ts";

/**
 * The shared singletons whose code was bundled into a module. A module must
 * contain no copy of a singleton.
 * @param resources The paths of the modules in the emitted chunks.
 * @param packageNameOf Names the package a file belongs to.
 * @returns The names of the bundled singleton packages, sorted.
 */
export function bundledSingletons(
  resources: Iterable<string>,
  packageNameOf: (file: string) => string | undefined,
): string[] {
  const singletons = new Set<string>(Object.keys(SHARED_SINGLETONS));
  const found = new Set<string>();
  for (const resource of resources) {
    const name = packageNameOf(resource);
    if (name !== undefined && singletons.has(name)) found.add(name);
  }
  return [...found].toSorted();
}

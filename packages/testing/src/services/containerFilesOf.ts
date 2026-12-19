import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type { FileToCopy } from "testcontainers";

/** Mode of a copied file: readable by the service's user, whichever it is. */
const READABLE = 0o644;

/**
 * The files of host paths, each to the same path in a container: a folder
 * with every file in it, log files left out (they grow while the run lasts
 * and no service reads them).
 *
 * @param paths - The files and folders on the host to copy into the container.
 * @returns One file to copy per file found, readable by any user.
 */
export function containerFilesOf(paths: readonly string[]): FileToCopy[] {
  return paths.flatMap((path) => {
    if (!statSync(path).isDirectory()) return [{ source: path, target: path, mode: READABLE }];
    return containerFilesOf(
      readdirSync(path)
        .filter((name) => !name.endsWith(".log"))
        .map((name) => join(path, name)),
    );
  });
}

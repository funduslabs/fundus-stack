import { statSync } from "node:fs";
import type { ITlsFiles } from "../interfaces/ITlsFiles.ts";

/**
 * Size and modification time of the TLS files: a change of any of them
 * changes the stamp. It follows symbolic links, as Kubernetes swaps the
 * files of a mounted Secret by a link.
 *
 * @param files - The TLS files.
 * @returns The stamp.
 */
export function tlsFilesStampOf(files: ITlsFiles): string {
  return [files.certificateFile, files.privateKeyFile, files.authorityFile]
    .map((path) => {
      const stats = statSync(path);
      return `${stats.size}:${stats.mtimeMs}`;
    })
    .join("|");
}

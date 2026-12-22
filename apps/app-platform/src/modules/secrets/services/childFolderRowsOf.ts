import type { IFolderResource } from "../interfaces/IFolderResource.ts";
import type { ISecretRow } from "../interfaces/ISecretRow.ts";

/**
 * The folders directly in a folder, by name. A right may be given only
 * further down, so a folder the user may not list is a row too when it leads
 * to one the user may.
 *
 * @param folders Every folder the user may list.
 * @param path The path of the open folder.
 * @returns The rows.
 */
export function childFolderRowsOf(folders: readonly IFolderResource[], path: string): readonly ISecretRow[] {
  const prefix = path === "/" ? "/" : `${path}/`;
  const names = folders.flatMap(({ attributes }) => {
    const name = attributes.path?.startsWith(prefix)
      ? attributes.path.slice(prefix.length).split("/")[0]
      : undefined;
    return name === undefined || name === "" ? [] : [name];
  });
  return [...new Set(names)]
    .toSorted((a, b) => a.localeCompare(b))
    .map((name) => {
      const target = `${prefix}${name}`;
      const folder = folders.find(({ attributes }) => attributes.path === target);
      return {
        id: `folder:${target}`,
        kind: "folder",
        name,
        path,
        target,
        sourceName: folder?.attributes.sourceName,
        updatedAt: folder?.attributes.updatedAt,
      };
    });
}

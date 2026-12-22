import type { IFolderResource } from "../interfaces/IFolderResource.ts";
import type { ISecretRow } from "../interfaces/ISecretRow.ts";
import { folderNameOf } from "./folderNameOf.ts";
import { folderPathsTo } from "./folderPathsTo.ts";

/**
 * The folders whose path contains a text, as the platform's search matches it.
 *
 * @param folders Every folder the user may list.
 * @param search The text.
 * @returns The rows, by path.
 */
export function matchingFolderRowsOf(
  folders: readonly IFolderResource[],
  search: string,
): readonly ISecretRow[] {
  const text = search.toLowerCase();
  return folders.flatMap(({ id, attributes }) => {
    const { path = "/", sourceName, updatedAt } = attributes;
    if (path === "/" || !path.toLowerCase().includes(text)) return [];
    const parent = folderPathsTo(path).at(-2) ?? "/";
    return [
      {
        id: `folder:${id}`,
        kind: "folder",
        name: folderNameOf(path),
        path: parent,
        target: path,
        sourceName,
        updatedAt,
      },
    ];
  });
}

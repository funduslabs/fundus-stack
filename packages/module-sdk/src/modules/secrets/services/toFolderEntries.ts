import type { ISecretPickerEntry } from "../../secretControls/interfaces/ISecretPickerEntry.ts";
import type { ISecretFolderResource } from "../interfaces/ISecretFolderResource.ts";
import { sourceLabelOf } from "./sourceLabelOf.ts";

/**
 * The folders directly in a folder that lead to secrets the user may use. A
 * right may be given only further down, so a folder the user has no right
 * on is an entry too when one below it is usable.
 *
 * @param folders Every folder on which the user holds `use`.
 * @param path The path of the open folder.
 * @returns The folders as entries of a picker, by name.
 */
export function toFolderEntries(
  folders: readonly ISecretFolderResource[],
  path: string,
): readonly ISecretPickerEntry[] {
  const prefix = path === "/" ? "/" : `${path}/`;
  const names = folders.flatMap((folder) => {
    const inner = folder.attributes.path;
    const name = inner?.startsWith(prefix) ? inner.slice(prefix.length).split("/")[0] : undefined;
    return name === undefined || name === "" ? [] : [name];
  });
  return [...new Set(names)]
    .toSorted((a, b) => a.localeCompare(b))
    .map((name) => ({
      kind: "folder",
      path,
      name,
      ...sourceLabelOf(folders.find((folder) => folder.attributes.path === `${prefix}${name}`)),
    }));
}

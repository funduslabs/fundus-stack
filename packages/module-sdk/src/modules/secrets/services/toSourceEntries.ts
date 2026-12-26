import type { ISecretPickerEntry } from "../../secretControls/interfaces/ISecretPickerEntry.ts";
import type { ISourceEntryResource } from "../interfaces/ISourceEntryResource.ts";

/**
 * One level of a secret source as entries of a picker. What no reference can
 * name is not bindable: it is shown, but neither chosen nor opened.
 *
 * @param entries The secrets and folders at the level.
 * @param path The path of the level in the tree of the organization, e.g. `/payments/db/eu`.
 * @param source The display name of the source.
 * @returns The entries, the folders first, each in the order of the source.
 */
export function toSourceEntries(
  entries: readonly ISourceEntryResource[],
  path: string,
  source: Pick<ISecretPickerEntry, "sourceLabel">,
): readonly ISecretPickerEntry[] {
  const listed = entries.flatMap(({ attributes }) => {
    const { kind, name, isBindable = true } = attributes;
    return kind === undefined || name === undefined ? [] : [{ kind, path, name, isBindable, ...source }];
  });
  return [
    ...listed.filter(({ kind }) => kind === "folder"),
    ...listed.filter(({ kind }) => kind === "secret"),
  ];
}

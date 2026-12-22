import { SECRET_SEARCH_MIN_LENGTH } from "../constants/SECRET_SEARCH_MIN_LENGTH.ts";
import type { IOpenSecretFolder } from "../interfaces/IOpenSecretFolder.ts";
import { useOpenSecretFolder } from "./useOpenSecretFolder.ts";
import { useSecretSearch } from "./useSecretSearch.ts";

/**
 * What the picker lists: the open folder or, while the user searches, the
 * results. The platform searches neither for a single character nor in
 * secret sources, so the secrets of the open folder are searched here then.
 *
 * @param path The path of the open folder.
 * @param search The text in the search field.
 * @returns The entries with their state, and what the user may do in the open folder.
 */
export function usePickerEntries(path: string, search: string): IOpenSecretFolder {
  const text = search.trim();
  const folder = useOpenSecretFolder(path);
  const results = useSecretSearch(text);
  if (text === "") return folder;
  const found = folder.entries.filter(
    ({ kind, name }) => kind === "secret" && name.toUpperCase().includes(text.toUpperCase()),
  );
  if (text.length < SECRET_SEARCH_MIN_LENGTH) return { ...folder, entries: found };
  return { ...folder, ...results, entries: [...(folder.isInSource ? found : []), ...results.entries] };
}

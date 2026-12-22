import { SECRET_SEARCH_MIN_LENGTH } from "../constants/SECRET_SEARCH_MIN_LENGTH.ts";
import type { IOpenSecretFolder } from "../interfaces/IOpenSecretFolder.ts";
import { useOpenSecretFolder } from "./useOpenSecretFolder.ts";
import { useSecretSearch } from "./useSecretSearch.ts";

/**
 * What the picker lists: the open folder or, while the user searches, the
 * results. A text too short for the platform's search finds the secrets of
 * the open folder.
 *
 * @param path The path of the open folder.
 * @param search The text in the search field.
 * @returns The entries with their state, and whether the user may create secrets in the open folder.
 */
export function usePickerEntries(path: string, search: string): IOpenSecretFolder {
  const text = search.trim();
  const folder = useOpenSecretFolder(path);
  const results = useSecretSearch(text);
  if (text === "") return folder;
  if (text.length >= SECRET_SEARCH_MIN_LENGTH) return { ...results, canWrite: folder.canWrite };
  const found = folder.entries.filter(
    ({ kind, name }) => kind === "secret" && name.toUpperCase().includes(text.toUpperCase()),
  );
  return { ...folder, entries: found };
}

import type { ISecretFolder } from "../interfaces/ISecretFolder.ts";
import type { ISecretFolderSortField } from "../interfaces/ISecretFolderSortField.ts";

/**
 * The value of a sort field of a folder, for the cursor of a page.
 *
 * @param folder - The folder.
 * @param field - The sort field.
 * @returns The value; the id for a field that does not exist.
 */
export function secretFolderSortValueOf(folder: ISecretFolder, field: string): string {
  const values: Readonly<Record<string, string>> = {
    path: folder.path,
    createdAt: folder.createdAt.toISOString(),
    id: folder.id,
  } satisfies Record<ISecretFolderSortField, string>;
  return values[field] ?? folder.id;
}

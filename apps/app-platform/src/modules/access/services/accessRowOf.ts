import type { ILinkage } from "../../../interfaces/ILinkage.ts";
import type { IAccessRow } from "../interfaces/IAccessRow.ts";

/**
 * A row of an access table from the linkage of an assignment.
 *
 * @param linkage The assignment as the relationship lists it.
 * @param name The name of the role or permission.
 * @param detail The second line.
 * @returns The row.
 */
export function accessRowOf(linkage: ILinkage, name: string, detail: string): IAccessRow {
  return { id: linkage.id, name, detail, isIncludingSubteams: linkage.meta?.shouldIncludeSubteams === true };
}

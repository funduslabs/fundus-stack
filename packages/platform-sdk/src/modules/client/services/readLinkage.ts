import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { IDirectAssignment } from "../interfaces/IDirectAssignment.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import { readPages } from "./readPages.ts";

/**
 * Reads every page of a to-many linkage (`relationships/roles`,
 * `/permissions`) and returns its identifiers.
 *
 * @param readPage - Reads the page after a cursor, the first without one.
 * @returns The assignments, or the error of the first answer that failed.
 */
export async function readLinkage(
  readPage: (after: string | undefined) => Promise<IResult<IPlatformPage<IDirectAssignment>, IApiError>>,
): Promise<IResult<readonly IDirectAssignment[], IApiError>> {
  const assignments: IDirectAssignment[] = [];
  for await (const assignment of readPages(readPage)) {
    if (!assignment.isOk) return assignment;
    assignments.push(assignment.value);
  }
  return ok(assignments);
}

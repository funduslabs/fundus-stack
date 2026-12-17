import type { ApiError } from "@fundusstack/api-client";
import { type IResult, ok } from "@fundusstack/core";
import type { DirectAssignment } from "../interfaces/DirectAssignment.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { readPages } from "./platformJsonApi.ts";

/**
 * Reads every page of a to-many linkage (`relationships/roles`,
 * `/permissions`) and returns its identifiers.
 *
 * @param readPage - Reads the page after a cursor, the first without one.
 * @returns The assignments, or the error of the first answer that failed.
 */
export async function readLinkage(
  readPage: (after: string | undefined) => Promise<IResult<PlatformPage<DirectAssignment>, ApiError>>,
): Promise<IResult<readonly DirectAssignment[], ApiError>> {
  const assignments: DirectAssignment[] = [];
  for await (const assignment of readPages(readPage)) {
    if (!assignment.isOk) return assignment;
    assignments.push(assignment.value);
  }
  return ok(assignments);
}

import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { IAssignment } from "../interfaces/IAssignment.ts";
import type { IListSubjectAssignmentsArgs } from "../interfaces/IListSubjectAssignmentsArgs.ts";
import { listSubjectAssignmentRows } from "../repositories/listSubjectAssignmentRows.ts";

/**
 * The roles or permissions given directly to a subject; the caller has
 * checked that it may see them.
 */
export async function listSubjectAssignments(
  _context: IRequestContext,
  input: IListSubjectAssignmentsArgs,
): Promise<IAssignment[]> {
  return listSubjectAssignmentRows(input.transaction, { subject: input.subject, kind: input.kind });
}

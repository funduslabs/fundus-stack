import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Assignment } from "../interfaces/Assignment.ts";
import type { SubjectAssignmentsInput } from "../interfaces/SubjectAssignmentsInput.ts";
import { listSubjectAssignmentRows } from "../repositories/listSubjectAssignmentRows.ts";

/**
 * The roles or permissions given directly to a subject; the caller has
 * checked that it may see them.
 */
export async function listSubjectAssignments(
  _context: RequestContext,
  input: SubjectAssignmentsInput,
): Promise<Assignment[]> {
  return listSubjectAssignmentRows(input.transaction, { subject: input.subject, kind: input.kind });
}

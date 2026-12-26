import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import type { IAssignee } from "../interfaces/IAssignee.ts";
import { fieldOf } from "./fieldOf.ts";

/**
 * A resource identifier of a `relationships/assignees` answer as an `Assignee`.
 *
 * @param value - The resource identifier of the answer, not yet checked.
 * @param operation - The operation that was answered, named in the error for a malformed identifier.
 * @returns The assignee, or `internal` when its type or id is missing or unknown.
 */
export function toAssignee(value: unknown, operation: string): IResult<IAssignee, IApiError> {
  const type = fieldOf(value, "type");
  const id = fieldOf(value, "id");
  if (!isAssigneeType(type) || typeof id !== "string" || id === "") {
    return err(malformedAnswer(operation));
  }
  const meta = fieldOf(value, "meta");
  const assignedAt = fieldOf(meta, "assignedAt");
  return ok({
    type,
    id,
    shouldIncludeSubteams: fieldOf(meta, "shouldIncludeSubteams") === true,
    ...(typeof assignedAt === "string" ? { assignedAt } : {}),
  });
}

/** Whether a value is one of the assignee types of `relationships/assignees`. */
function isAssigneeType(value: unknown): value is IAssignee["type"] {
  return value === "users" || value === "teams" || value === "service-accounts";
}

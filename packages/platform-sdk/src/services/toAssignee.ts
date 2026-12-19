import type { IApiError } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import type { IAssignee } from "../interfaces/IAssignee.ts";

/** The assignee types of `relationships/assignees`. */
const ASSIGNEE_TYPES: readonly unknown[] = ["users", "teams", "service-accounts"] as const;

/** A resource identifier of a `relationships/assignees` answer as an `Assignee`. */
export function toAssignee(value: unknown, operation: string): IResult<IAssignee, IApiError> {
  if (
    typeof value !== "object" ||
    value === null ||
    !("type" in value) ||
    !ASSIGNEE_TYPES.includes(value.type) ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    value.id === ""
  ) {
    return err(malformedAnswer(operation));
  }
  const meta = "meta" in value && typeof value.meta === "object" && value.meta !== null ? value.meta : {};
  const assignedAt =
    "assignedAt" in meta && typeof meta.assignedAt === "string" ? meta.assignedAt : undefined;
  return ok({
    type: value.type as IAssignee["type"],
    id: value.id,
    shouldIncludeSubteams: "shouldIncludeSubteams" in meta && meta.shouldIncludeSubteams === true,
    ...(assignedAt === undefined ? {} : { assignedAt }),
  });
}

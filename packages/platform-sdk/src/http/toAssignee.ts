import type { Assignee } from "../interfaces/Assignee.ts";
import { malformedAnswer } from "./malformedAnswer.ts";

/** The assignee types of `relationships/assignees`. */
const ASSIGNEE_TYPES: ReadonlySet<unknown> = new Set(["users", "teams", "service-accounts"]);

/** A resource identifier of a `relationships/assignees` answer as an `Assignee`. */
export function toAssignee(value: unknown, operation: string): Assignee {
  if (
    typeof value !== "object" ||
    value === null ||
    !("type" in value) ||
    !ASSIGNEE_TYPES.has(value.type) ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    value.id === ""
  ) {
    throw malformedAnswer(operation);
  }
  const meta = "meta" in value && typeof value.meta === "object" && value.meta !== null ? value.meta : {};
  const assignedAt =
    "assignedAt" in meta && typeof meta.assignedAt === "string" ? meta.assignedAt : undefined;
  return {
    type: value.type as Assignee["type"],
    id: value.id,
    includeSubteams: "includeSubteams" in meta && meta.includeSubteams === true,
    ...(assignedAt === undefined ? {} : { assignedAt }),
  };
}

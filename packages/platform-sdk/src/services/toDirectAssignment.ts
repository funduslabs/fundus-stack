import type { IApiError } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import type { IDirectAssignment } from "../interfaces/IDirectAssignment.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";

/** A resource identifier of a `relationships/roles` or `/permissions` answer as a `DirectAssignment`. */
export function toDirectAssignment(
  value: unknown,
  reading: { readonly operation: string; readonly type: "roles" | "permissions" },
): IResult<IDirectAssignment, IApiError> {
  if (
    typeof value !== "object" ||
    value === null ||
    !("type" in value) ||
    value.type !== reading.type ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    value.id === ""
  ) {
    return err(malformedAnswer(reading.operation));
  }
  const meta = "meta" in value && typeof value.meta === "object" && value.meta !== null ? value.meta : {};
  const assignedAt =
    "assignedAt" in meta && typeof meta.assignedAt === "string" ? meta.assignedAt : undefined;
  return ok({ id: value.id, ...(assignedAt === undefined ? {} : { assignedAt }) });
}

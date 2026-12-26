import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { IDirectAssignment } from "../interfaces/IDirectAssignment.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { fieldOf } from "./fieldOf.ts";

/**
 * A resource identifier of a `relationships/roles` or `/permissions` answer as a `DirectAssignment`.
 *
 * @param value - The resource identifier of the answer, not yet checked.
 * @param reading - The operation that was answered, named in the error, and the resource type the identifier must have.
 * @returns The assignment with its id and, when sent, its `assignedAt`, or `internal` for a malformed identifier.
 */
export function toDirectAssignment(
  value: unknown,
  reading: { readonly operation: string; readonly type: "roles" | "permissions" },
): IResult<IDirectAssignment, IApiError> {
  const id = fieldOf(value, "id");
  if (fieldOf(value, "type") !== reading.type || typeof id !== "string" || id === "") {
    return err(malformedAnswer(reading.operation));
  }
  const assignedAt = fieldOf(fieldOf(value, "meta"), "assignedAt");
  return ok({ id, ...(typeof assignedAt === "string" ? { assignedAt } : {}) });
}

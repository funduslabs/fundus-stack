import type { ApiError, JsonApiAnswer } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import type { DirectAssignment } from "../interfaces/DirectAssignment.ts";
import { answerOf, malformedAnswer, toPlatformError } from "./platformJsonApi.ts";
import { toDirectAssignment } from "./toDirectAssignment.ts";

/** Sends the read of a to-many linkage (`relationships/roles`, `/permissions`) and returns its identifiers. *
 * @param request - Sends the read.
 * @param reading - The operation and the type of the linked resources.
 * @returns The assignments, or the error of the answer.
 */
export async function readLinkage(
  request: () => Promise<JsonApiAnswer>,
  reading: { readonly operation: string; readonly type: "roles" | "permissions" },
): Promise<IResult<readonly DirectAssignment[], ApiError>> {
  const answer = await answerOf(request());
  if (!answer.isOk) return answer;
  const { data, error, response } = answer.value;
  if (!response.ok) return err(toPlatformError(response, error));
  if (typeof data !== "object" || data === null || !("data" in data) || !Array.isArray(data.data)) {
    return err(malformedAnswer(reading.operation));
  }
  const assignments: DirectAssignment[] = [];
  for (const value of data.data) {
    const assignment = toDirectAssignment(value, reading);
    if (!assignment.isOk) return assignment;
    assignments.push(assignment.value);
  }
  return ok(assignments);
}

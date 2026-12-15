import type { DirectAssignment } from "../interfaces/DirectAssignment.ts";
import type { JsonApiAnswer } from "@fundusstack/api-client";
import { answerOf } from "./platformJsonApi.ts";
import { malformedAnswer } from "./platformJsonApi.ts";
import { toDirectAssignment } from "./toDirectAssignment.ts";
import { toPlatformError } from "./platformJsonApi.ts";

/** Sends the read of a to-many linkage (`relationships/roles`, `/permissions`) and returns its identifiers. */
export async function readLinkage(
  request: () => Promise<JsonApiAnswer>,
  reading: { readonly operation: string; readonly type: "roles" | "permissions" },
): Promise<readonly DirectAssignment[]> {
  const { data, error, response } = await answerOf(request());
  if (!response.ok) throw toPlatformError(response, error);
  if (typeof data !== "object" || data === null || !("data" in data) || !Array.isArray(data.data)) {
    throw malformedAnswer(reading.operation);
  }
  return data.data.map((value: unknown) => toDirectAssignment(value, reading));
}

import { parseSecretUri } from "@fundusstack/platform-sdk/secrets";
import type { ICreateSecretResolutionRequest } from "../interfaces/ICreateSecretResolutionRequest.ts";
import type { ISecretQuestion } from "../interfaces/ISecretQuestion.ts";

/**
 * What an entry of a resolution asks for.
 *
 * @param entry - The validated entry.
 * @returns The question.
 */
export function secretQuestionOf(
  entry: ICreateSecretResolutionRequest["body"]["data"]["attributes"]["entries"][number],
): ISecretQuestion {
  if ("declaredName" in entry) return entry;
  const { reference } = entry;
  // The schema refused every reference that does not parse; the fallback names no secret.
  return { reference, place: parseSecretUri(reference) ?? { folder: "", name: "" } };
}

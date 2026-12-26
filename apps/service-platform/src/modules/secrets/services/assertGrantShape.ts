import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ICreateSecretFolderGrantArgs } from "../interfaces/ICreateSecretFolderGrantArgs.ts";

/**
 * Refuses a right that cannot take effect: `reveal` for a service account,
 * and subteams of something that is no team.
 *
 * @param input - The right and the principal.
 * @returns Nothing, or `422`.
 */
export function assertGrantShape(input: ICreateSecretFolderGrantArgs): IResult<void, IRequestError> {
  const { subjectType } = input.subject;
  if (input.right === "reveal" && subjectType === "service_account") {
    return err({
      code: "people_only_permission",
      detail: "Only people may see values: give reveal to a user or a team.",
      source: { pointer: "/data/attributes/right" },
    });
  }
  if (!input.shouldIncludeSubteams || subjectType === "team") return ok(undefined);
  return err({
    code: "validation_failed",
    detail: "shouldIncludeSubteams is for teams only.",
    source: { pointer: "/data/attributes/shouldIncludeSubteams" },
  });
}

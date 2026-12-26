import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `422` of a team in `relationships.teams` that does not exist.
 *
 * @param index - The position of the team in the linkage.
 * @returns The error.
 */
export function unknownTeamError(index: number): IRequestError {
  return {
    code: "validation_failed",
    detail: "The team does not exist.",
    source: { pointer: `/data/relationships/teams/data/${index}` },
  };
}

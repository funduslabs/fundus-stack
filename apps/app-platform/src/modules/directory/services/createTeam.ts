import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { sendJsonApi } from "../../../services/sendJsonApi.ts";
import type { ICreateTeamArgs } from "../interfaces/ICreateTeamArgs.ts";

/**
 * Creates a team (`POST /teams`), below `parentId` when given.
 *
 * @param fetch The platform API with the session of the page.
 * @param input The name, description, parent and idempotency key.
 * @returns The id of the new team, or an error when the platform names none; a refusal rejects.
 */
export async function createTeam(
  fetch: PlatformFetch,
  input: ICreateTeamArgs,
): Promise<IResult<string, Error>> {
  const answer = await sendJsonApi<{ data: { id: string } }>(fetch, {
    method: "POST",
    path: "/teams",
    idempotencyKey: input.idempotencyKey,
    body: {
      data: {
        type: "teams",
        attributes: { name: input.name, description: input.description },
        ...(input.parentId === undefined
          ? {}
          : { relationships: { parent: { data: { type: "teams", id: input.parentId } } } }),
      },
    },
  });
  const id = answer.document?.data.id;
  return id === undefined ? err(new Error("The platform created the resource but returned no id.")) : ok(id);
}

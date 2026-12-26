import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { sendJsonApi } from "../../../services/sendJsonApi.ts";
import type { ICreateRoleArgs } from "../interfaces/ICreateRoleArgs.ts";
import { permissionLinkageOf } from "./permissionLinkageOf.ts";

/**
 * Creates a custom role with its permissions (`POST /roles`).
 *
 * @param fetch The platform API with the session of the page.
 * @param input The name, description, permissions and idempotency key.
 * @returns The id of the new role, or an error when the platform names none; a refusal rejects.
 */
export async function createRole(
  fetch: PlatformFetch,
  input: ICreateRoleArgs,
): Promise<IResult<string, Error>> {
  const answer = await sendJsonApi<{ data: { id: string } }>(fetch, {
    method: "POST",
    path: "/roles",
    idempotencyKey: input.idempotencyKey,
    body: {
      data: {
        type: "roles",
        attributes: { name: input.name, description: input.description },
        relationships: { permissions: { data: permissionLinkageOf(input.permissionIds) } },
      },
    },
  });
  const id = answer.document?.data.id;
  return id === undefined ? err(new Error("The platform created the resource but returned no id.")) : ok(id);
}

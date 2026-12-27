import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
  parseFieldsets,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetSecretRequest } from "../interfaces/IGetSecretRequest.ts";
import { heldRightsOf } from "./heldRightsOf.ts";
import { readPermittedSecret } from "./readPermittedSecret.ts";
import { toSecretResource } from "./toSecretResource.ts";

/**
 * `getSecret`: one secret without its value, with the caller's rights on it.
 *
 * @param context - The context of the request.
 * @param input - The validated path and query.
 * @returns `200` with the secret.
 */
export async function getSecretHandler(
  context: IRequestContext,
  input: IGetSecretRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const secret = await readPermittedSecret(context, { secretId: input.path.id, permission: "view" });
  if (!secret.isOk) return secret;
  const rights = await heldRightsOf(context, { type: "secrets/secret", id: secret.value.id });
  if (!rights.isOk) return rights;
  return ok(
    createResourceResult({
      status: 200,
      resource: toSecretResource(secret.value),
      fieldsets: parseFieldsets(input.query),
      meta: { rights: rights.value },
    }),
  );
}

import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRevealSecretRequest } from "../interfaces/IRevealSecretRequest.ts";
import { revealSecret } from "./revealSecret.ts";
import { toSecretResource } from "./toSecretResource.ts";

/**
 * `revealSecret`: the value of a secret in `meta.secret`, never cached.
 *
 * @param context - The context of the request.
 * @param input - The validated path.
 * @returns `200` with the secret and its value.
 */
export async function revealSecretHandler(
  context: IRequestContext,
  input: IRevealSecretRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const revealed = await revealSecret(context, { secretId: input.path.id });
  if (!revealed.isOk) return revealed;
  const result = createResourceResult({
    status: 200,
    resource: toSecretResource(revealed.value.secret),
    meta: { secret: revealed.value.value },
  });
  return ok({ ...result, headers: { ...result.headers, "cache-control": "no-store" } });
}

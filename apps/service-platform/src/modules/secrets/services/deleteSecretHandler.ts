import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteSecretRequest } from "../interfaces/IDeleteSecretRequest.ts";
import { deleteSecret } from "./deleteSecret.ts";

/**
 * `deleteSecret`: deletes a secret with its value.
 *
 * @param context - The context of the request.
 * @param input - The validated path and headers.
 * @returns `204`.
 */
export async function deleteSecretHandler(
  context: IRequestContext,
  input: IDeleteSecretRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteSecret(context, {
    secretId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return done.isOk ? ok({ status: 204 }) : done;
}

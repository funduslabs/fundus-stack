import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateSecretRequest } from "../interfaces/IUpdateSecretRequest.ts";
import { toSecretResource } from "./toSecretResource.ts";
import { updateSecret } from "./updateSecret.ts";

/**
 * `updateSecret`: replaces the value or changes the description.
 *
 * @param context - The context of the request.
 * @param input - The validated path, headers and document.
 * @returns `200` with the secret, without its value.
 */
export async function updateSecretHandler(
  context: IRequestContext,
  input: IUpdateSecretRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { data } = input.body;
  const secret = await updateSecret(context, {
    secretId: input.path.id,
    documentId: data.id,
    ifMatch: input.headers["if-match"],
    ...data.attributes,
  });
  if (!secret.isOk) return secret;
  return ok(createResourceResult({ status: 200, resource: toSecretResource(secret.value) }));
}

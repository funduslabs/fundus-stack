import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateSecretRequest } from "../interfaces/ICreateSecretRequest.ts";
import { createSecret } from "./createSecret.ts";
import { toSecretResource } from "./toSecretResource.ts";

/**
 * `createSecret`: a new secret in the folder of the path.
 *
 * @param context - The context of the request.
 * @param input - The validated path and document.
 * @returns `201` with the secret, without its value.
 */
export async function createSecretHandler(
  context: IRequestContext,
  input: ICreateSecretRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const secret = await createSecret(context, {
    folderId: input.path.secretFolderId,
    ...input.body.data.attributes,
  });
  if (!secret.isOk) return secret;
  return ok(createResourceResult({ status: 201, resource: toSecretResource(secret.value) }));
}

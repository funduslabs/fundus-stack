import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteSecretSourceRequest } from "../interfaces/IDeleteSecretSourceRequest.ts";
import { deleteSecretSource } from "./deleteSecretSource.ts";

/**
 * `deleteSecretSource`: removes a source that nothing uses.
 *
 * @param context - The context of the request.
 * @param input - The validated path and headers.
 * @returns `204`.
 */
export async function deleteSecretSourceHandler(
  context: IRequestContext,
  input: IDeleteSecretSourceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteSecretSource(context, {
    sourceId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return done.isOk ? ok({ status: 204 }) : done;
}

import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteSecretBindingRequest } from "../interfaces/IDeleteSecretBindingRequest.ts";
import { deleteSecretBinding } from "./deleteSecretBinding.ts";

/**
 * `deleteSecretBinding`: ends a binding.
 *
 * @param context - The context of the request.
 * @param input - The validated path and headers.
 * @returns `204`.
 */
export async function deleteSecretBindingHandler(
  context: IRequestContext,
  input: IDeleteSecretBindingRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteSecretBinding(context, {
    bindingId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return done.isOk ? ok({ status: 204 }) : done;
}

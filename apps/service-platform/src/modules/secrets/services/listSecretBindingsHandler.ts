import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListSecretBindingsRequest } from "../interfaces/IListSecretBindingsRequest.ts";
import { listSecretBindings } from "./listSecretBindings.ts";
import { pageResultOf } from "./pageResultOf.ts";
import { toSecretBindingResource } from "./toSecretBindingResource.ts";

/**
 * `listSecretBindings`: which service uses which secret.
 *
 * @param context - The context of the request.
 * @param input - The validated query.
 * @returns A page of `secret-bindings`.
 */
export async function listSecretBindingsHandler(
  context: IRequestContext,
  input: IListSecretBindingsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const page = await listSecretBindings(context, input.query);
  if (!page.isOk) return page;
  return ok(pageResultOf(context, { ...input, page: page.value, toResource: toSecretBindingResource }));
}

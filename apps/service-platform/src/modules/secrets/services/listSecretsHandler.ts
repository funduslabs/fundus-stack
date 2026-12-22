import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListSecretsRequest } from "../interfaces/IListSecretsRequest.ts";
import { listSecrets } from "./listSecrets.ts";
import { pageResultOf } from "./pageResultOf.ts";
import { toSecretResource } from "./toSecretResource.ts";

/**
 * `listSecrets`: the secrets the caller may see, without their values.
 *
 * @param context - The context of the request.
 * @param input - The validated query.
 * @returns A page of `secrets`.
 */
export async function listSecretsHandler(
  context: IRequestContext,
  input: IListSecretsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const page = await listSecrets(context, input.query);
  if (!page.isOk) return page;
  return ok(pageResultOf(context, { ...input, page: page.value, toResource: toSecretResource }));
}

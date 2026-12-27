import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toMfaFactorResource } from "./toMfaFactorResource.ts";
import { listUserMfaFactors } from "./listUserMfaFactors.ts";
import { ownUserIdOf } from "./ownUserIdOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListMfaFactorsRequest } from "../interfaces/IListMfaFactorsRequest.ts";

/**
 * `GET /auth/mfa-factors`: a page of the caller's own authenticator apps.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the page cannot be read.
 */
export async function listMfaFactorsHandler(
  context: IRequestContext,
  input: IListMfaFactorsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const userId = ownUserIdOf(context);
  if (!userId.isOk) return userId;
  const page = await listUserMfaFactors(context, { userId: userId.value, query: input.query });
  if (!page.isOk) return page;
  const { rows, nextCursor, previousCursor } = page.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: rows.map((factor) =>
        applySparseFieldsets({ resource: toMfaFactorResource(context, factor), fieldsets }),
      ),
      url: context.url,
      ...(nextCursor === undefined ? {} : { nextCursor }),
      ...(previousCursor === undefined ? {} : { previousCursor }),
    }),
  });
}

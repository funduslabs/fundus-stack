import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { toMfaFactorResource } from "./toMfaFactorResource.ts";
import { readUserMfaFactor } from "./readUserMfaFactor.ts";
import { ownUserIdOf } from "./ownUserIdOf.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetUserMfaFactorRequest } from "../interfaces/GetUserMfaFactorRequest.ts";

/**
 * `GET /auth/mfa-factors/{id}`: one of the caller's authenticator apps, with its `ETag`.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the app cannot be read.
 */
export async function getUserMfaFactorHandler(
  context: RequestContext,
  input: GetUserMfaFactorRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const userId = ownUserIdOf(context);
  if (!userId.isOk) return userId;
  const found = await readUserMfaFactor(context, { userId: userId.value, factorId: input.path.id });
  if (!found.isOk) return found;
  return ok(
    createResourceResult({
      status: 200,
      resource: toMfaFactorResource(context, found.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}

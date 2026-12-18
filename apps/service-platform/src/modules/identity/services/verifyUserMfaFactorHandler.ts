import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toMfaFactorResource } from "./toMfaFactorResource.ts";
import { verifyUserMfaFactor } from "./verifyUserMfaFactor.ts";
import { ownUserIdOf } from "./ownUserIdOf.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { VerifyUserMfaFactorRequest } from "../interfaces/VerifyUserMfaFactorRequest.ts";

/**
 * `POST /auth/mfa-factors/{id}/verify`: activates a pending
 * authenticator app; its recovery codes are in `meta.secret`, once.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the app was not activated.
 */
export async function verifyUserMfaFactorHandler(
  context: RequestContext,
  input: VerifyUserMfaFactorRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const userId = ownUserIdOf(context);
  if (!userId.isOk) return userId;
  const activated = await verifyUserMfaFactor(context, {
    userId: userId.value,
    factorId: input.path.id,
    code: input.body.data.attributes.code,
  });
  if (!activated.isOk) return activated;
  return ok(
    createResourceResult({
      status: 200,
      resource: toMfaFactorResource(context, activated.value.factor),
      meta: { secret: activated.value.recoveryCodes },
    }),
  );
}

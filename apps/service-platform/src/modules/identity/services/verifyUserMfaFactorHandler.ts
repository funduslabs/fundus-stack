import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toMfaFactorResource } from "./toMfaFactorResource.ts";
import { verifyUserMfaFactor } from "./verifyUserMfaFactor.ts";
import { ownUserIdOf } from "./ownUserIdOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IVerifyUserMfaFactorRequest } from "../interfaces/IVerifyUserMfaFactorRequest.ts";

/**
 * `POST /auth/mfa-factors/{id}/verify`: activates a pending
 * authenticator app; its recovery codes are in `meta.credential`, once.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the app was not activated.
 */
export async function verifyUserMfaFactorHandler(
  context: IRequestContext,
  input: IVerifyUserMfaFactorRequest,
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
      meta: { credential: activated.value.recoveryCodes },
    }),
  );
}

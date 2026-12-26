import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toMfaFactorResource } from "./toMfaFactorResource.ts";
import { createUserMfaFactor } from "./createUserMfaFactor.ts";
import { ownUserIdOf } from "./ownUserIdOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateUserMfaFactorRequest } from "../interfaces/ICreateUserMfaFactorRequest.ts";

/**
 * `POST /auth/mfa-factors`: adds a pending authenticator app;
 * its `otpauth://` URI is in `meta.credential`, once.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the app was not added.
 */
export async function createUserMfaFactorHandler(
  context: IRequestContext,
  input: ICreateUserMfaFactorRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const userId = ownUserIdOf(context);
  if (!userId.isOk) return userId;
  const created = await createUserMfaFactor(context, {
    userId: userId.value,
    name: input.body.data.attributes.name,
  });
  if (!created.isOk) return created;
  return ok(
    createResourceResult({
      status: 201,
      resource: toMfaFactorResource(context, created.value.factor),
      meta: { credential: created.value.otpauthUri },
    }),
  );
}

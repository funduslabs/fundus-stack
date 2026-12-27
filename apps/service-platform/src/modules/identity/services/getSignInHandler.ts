import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createResourceDocument,
  parseFieldsets,
  readCookie,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { INTERACTION_COOKIE_NAME } from "./INTERACTION_COOKIE_NAME.ts";
import { toSignInResource } from "./toSignInResource.ts";
import { readSignIn } from "./readSignIn.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetSignInRequest } from "../interfaces/IGetSignInRequest.ts";

/**
 * `GET /auth/sign-ins/{id}`: the state of a sign-in, for the browser that started it.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or `404`.
 */
export async function getSignInHandler(
  context: IRequestContext,
  input: IGetSignInRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const outcome = await readSignIn(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, INTERACTION_COOKIE_NAME),
  });
  if (!outcome.isOk) return outcome;
  const resource = toSignInResource(context, { signIn: outcome.value.signIn, at: new Date() });
  return ok({
    status: 200,
    headers: { "cache-control": "no-store" },
    document: createResourceDocument({
      resource: applySparseFieldsets({ resource, fieldsets: parseFieldsets(input.query) }),
    }),
  });
}

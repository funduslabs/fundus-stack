import {
  applySparseFieldsets,
  createResourceDocument,
  parseFieldsets,
  readCookie,
  type OperationResult,
} from "@fundusstack/server";
import { interactionCookieName } from "../mappers/interactionCookieName.ts";
import { toSignInResource } from "../mappers/toSignInResource.ts";
import { readSignIn } from "../services/readSignIn.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetSignInRequest } from "../interfaces/GetSignInRequest.ts";

/**
 * `GET /auth/sign-ins/{id}`: the state of a sign-in, for the browser that started it.
 */
export async function getSignInHandler(
  context: RequestContext,
  input: GetSignInRequest,
): Promise<OperationResult> {
  const outcome = await readSignIn(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
  });
  const resource = toSignInResource(context, { signIn: outcome.signIn, at: new Date() });
  return {
    status: 200,
    headers: { "cache-control": "no-store" },
    document: createResourceDocument({
      resource: applySparseFieldsets({ resource, fieldsets: parseFieldsets(input.query) }),
    }),
  };
}

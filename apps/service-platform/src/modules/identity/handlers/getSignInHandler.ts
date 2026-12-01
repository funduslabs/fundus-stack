import {
  applySparseFieldsets,
  createResourceDocument,
  parseFieldsets,
  readCookie,
} from "@fundusstack/server";
import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { interactionCookieName } from "../mappers/interactionCookieName.ts";
import { toSignInResource } from "../mappers/toSignInResource.ts";
import { readSignIn } from "../services/readSignIn.ts";

/**
 * `GET /auth/sign-ins/{id}`: the state of a sign-in, for the browser that started it.
 */
export const getSignInHandler: OperationHandler<"getSignIn"> = async (context, input) => {
  const outcome = await readSignIn(context, {
    signInId: input.path.id,
    interactionSecret: readCookie(context.request, interactionCookieName),
  });
  const resource = toSignInResource(context, { signIn: outcome.signIn, at: new Date() });
  return {
    status: 200,
    document: createResourceDocument({
      resource: applySparseFieldsets({ resource, fieldsets: parseFieldsets(input.query) }),
    }),
  };
};

import { toHttpError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { AuthorizationIdInput } from "../interfaces/AuthorizationIdInput.ts";
import type { AuthorizationView } from "../interfaces/AuthorizationView.ts";
import { findApplication } from "../repositories/findApplication.ts";
import { lockSessionAuthorization } from "../repositories/lockSessionAuthorization.ts";
import { sessionOfPrincipal } from "./sessionOfPrincipal.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads a pending authorization the caller's browser session made, with
 * its application, for the consent screen; another session's, an expired
 * or an unknown one is `404`.
 */
export async function readAuthorization(
  context: RequestContext,
  input: AuthorizationIdInput,
): Promise<AuthorizationView> {
  const { credential } = sessionOfPrincipal(context);
  const view = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: async (transaction): Promise<AuthorizationView | undefined> => {
      const authorization = await lockSessionAuthorization(transaction, {
        authorizationId: input.authorizationId,
        sessionId: credential.sessionId,
      });
      if (authorization === undefined) return undefined;
      const application = await findApplication(transaction, { applicationId: authorization.applicationId });
      return application === undefined ? undefined : { authorization, application };
    },
  });
  if (view === undefined) throw toHttpError(notFoundError("The authorization"));
  return view;
}

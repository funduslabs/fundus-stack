import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IReadAuthorizationArgs } from "../interfaces/IReadAuthorizationArgs.ts";
import type { IAuthorizationView } from "../interfaces/IAuthorizationView.ts";
import { findApplication } from "../repositories/findApplication.ts";
import { lockSessionAuthorization } from "../repositories/lockSessionAuthorization.ts";
import { sessionOfPrincipal } from "./sessionOfPrincipal.ts";

/**
 * Reads a pending authorization the caller's browser session made, with
 * its application, for the consent screen.
 *
 * @param context - The request.
 * @param input - The authorization.
 * @returns The authorization and its application; another session's, an expired or an unknown one is `404`.
 */
export async function readAuthorization(
  context: IRequestContext,
  input: IReadAuthorizationArgs,
): Promise<IResult<IAuthorizationView, IRequestError>> {
  const session = sessionOfPrincipal(context);
  if (!session.isOk) return session;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const view = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction): Promise<IAuthorizationView | undefined> => {
      const authorization = await lockSessionAuthorization(transaction, {
        authorizationId: input.authorizationId,
        sessionId: session.value.credential.sessionId,
      });
      if (authorization === undefined) return undefined;
      const application = await findApplication(transaction, { applicationId: authorization.applicationId });
      return application === undefined ? undefined : { authorization, application };
    },
  });
  return view === undefined ? err(notFoundError("The authorization")) : ok(view);
}

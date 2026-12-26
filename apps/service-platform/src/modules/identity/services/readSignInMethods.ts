import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { OPERATOR_PARTITION } from "../../../constants/OPERATOR_PARTITION.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { ISignInMethods } from "../interfaces/ISignInMethods.ts";
import { listActiveIdentityProviderNames } from "../repositories/listActiveIdentityProviderNames.ts";
import { privacyNoticeOf } from "../../../services/privacyNoticeOf.ts";
import { servesOperators } from "./servesOperators.ts";

/**
 * What the host of the request offers for signing in, without a
 * credential: on a tenant host the email code, whether the tenant enforces
 * single sign-on and its active identity providers (id and name only); on
 * the operator address the email code only; on both the privacy notice, if
 * the sign-in links one (`privacyNoticeOf`). Another host is `404`.
 *
 * @param context - The request.
 * @returns The sign-in methods, or the `404`.
 */
export async function readSignInMethods(
  context: IRequestContext,
): Promise<IResult<ISignInMethods, IRequestError>> {
  const tenant = context.tenant;
  if (tenant === undefined) {
    if (!servesOperators(context)) return err(notFoundError("The sign-in"));
    return ok({
      id: OPERATOR_PARTITION,
      isSsoEnforced: false,
      identityProviders: [],
      privacyNoticeUrls: privacyNoticeOf({ isDemo: false })?.urls ?? null,
    });
  }
  const identityProviders = await runTenantTransaction(context, {
    tenantId: tenant.id,
    work: async (transaction) => ok(await listActiveIdentityProviderNames(transaction)),
  });
  if (!identityProviders.isOk) return identityProviders;
  return ok({
    id: tenant.id,
    isSsoEnforced: tenant.settings.security.isSsoEnforced,
    identityProviders: identityProviders.value,
    privacyNoticeUrls: privacyNoticeOf(tenant)?.urls ?? null,
  });
}

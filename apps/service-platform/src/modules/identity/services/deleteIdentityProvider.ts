import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { assertSsoSignInRemains } from "../../../services/assertSsoSignInRemains.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ILockCurrentIdentityProviderArgs } from "../interfaces/ILockCurrentIdentityProviderArgs.ts";
import { deleteIdentityProviderRow } from "../repositories/deleteIdentityProviderRow.ts";
import { lockCurrentIdentityProvider } from "./lockCurrentIdentityProvider.ts";

/**
 * Deletes an identity provider with its client secret and emits
 * `platform.identity_provider.deleted`. Needs
 * `platform.manage_identity_providers` (`403`); a missing provider is `404`,
 * a stale `If-Match` `412`, the last active provider while single sign-on is
 * enforced `409` `identity_provider_required`.
 *
 * @param context - The request.
 * @param input - The provider and `If-Match`.
 * @returns Nothing, or why the deletion was refused.
 */
export async function deleteIdentityProvider(
  context: IRequestContext,
  input: ILockCurrentIdentityProviderArgs,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, {
    permission: "platform.manage_identity_providers",
  });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const current = await lockCurrentIdentityProvider(tenant.value, transaction, input);
      if (!current.isOk) return current;
      if (current.value.status === "active") {
        const remains = await assertSsoSignInRemains(transaction, {
          exceptIdentityProviderId: current.value.id,
        });
        if (!remains.isOk) return remains;
      }
      await deleteIdentityProviderRow(transaction, input);
      await emitEvent(transaction, {
        type: "platform.identity_provider.deleted",
        actor: principalActorOf(context),
        data: { identityProviderId: current.value.id },
      });
      return ok(undefined);
    },
  });
}

import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { assertSsoSignInRemains } from "../../../services/assertSsoSignInRemains.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IChangeIdentityProviderArgs } from "../interfaces/IChangeIdentityProviderArgs.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import { updateIdentityProviderRow } from "../repositories/updateIdentityProviderRow.ts";
import { assertClientAvailable } from "./assertClientAvailable.ts";
import { identityProviderChangesOf } from "./identityProviderChangesOf.ts";
import { lockCurrentIdentityProvider } from "./lockCurrentIdentityProvider.ts";

/**
 * The steps of `updateIdentityProvider` inside its transaction: locks and
 * compares the provider (`404`, `412`), refuses another provider's client
 * (`409`) and disabling the last active provider while single sign-on is
 * enforced (`409`, `assertSsoSignInRemains`), stores the change and emits
 * `platform.identity_provider.updated`.
 *
 * @param context - The request.
 * @param transaction - The transaction of the change.
 * @param input - The provider, the document, `If-Match`, the tenant and the encrypted new secret.
 * @returns The provider as stored, or why the change was refused.
 */
export async function changeIdentityProvider(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IChangeIdentityProviderArgs,
): Promise<IResult<IIdentityProvider, IRequestError>> {
  const current = await lockCurrentIdentityProvider(input.tenant, transaction, input);
  if (!current.isOk) return current;
  const plan = identityProviderChangesOf(current.value, input.document.data.attributes);
  const { clientSecret } = input;
  const changes =
    clientSecret === undefined
      ? plan.changes
      : { ...plan.changes, clientSecret, clientSecretUpdatedAt: new Date() };
  const changed = clientSecret === undefined ? plan.changed : [...plan.changed, "clientSecret"];
  if (changed.length === 0) return current;
  const available = await assertClientAvailable(transaction, current.value, changes);
  if (!available.isOk) return available;
  if (current.value.status === "active" && changes.status === "disabled") {
    const remains = await assertSsoSignInRemains(transaction, {
      exceptIdentityProviderId: current.value.id,
      pointer: "/data/attributes/status",
    });
    if (!remains.isOk) return remains;
  }
  const identityProviderId = current.value.id;
  const updated = await updateIdentityProviderRow(transaction, { identityProviderId, changes });
  if (!updated.isOk) return updated;
  await emitEvent(transaction, {
    type: "platform.identity_provider.updated",
    actor: principalActorOf(context),
    data: { identityProviderId, changed },
  });
  return ok(updated.value);
}

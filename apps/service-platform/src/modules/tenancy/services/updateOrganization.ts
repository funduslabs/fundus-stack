import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { internalError } from "../../../services/internalError.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { IUpdateOrganizationArgs } from "../interfaces/IUpdateOrganizationArgs.ts";
import { toOrganizationResource } from "./toOrganizationResource.ts";
import { lockSsoSignIn } from "../../../repositories/lockSsoSignIn.ts";
import { lockTenant } from "../repositories/lockTenant.ts";
import { updateTenantRow } from "../repositories/updateTenantRow.ts";
import { assertSsoEnforcement } from "./assertSsoEnforcement.ts";
import { organizationChangesOf } from "./organizationChangesOf.ts";

/**
 * Changes the name, locale or settings of the request's organization and
 * emits `platform.organization.updated` when something changed. Needs
 * `platform.manage_organization` (else `404`) and the current `ETag` in
 * `If-Match` (else `412`); `data.id` must be the organization's (`422`).
 * Enforcing single sign-on needs an active identity provider and an active
 * break-glass user (`409`, `assertSsoEnforcement`).
 *
 * @param context - The request context.
 * @param input - The update document and `If-Match`.
 * @returns The organization as stored, or why the change is refused.
 */
export async function updateOrganization(
  context: IRequestContext,
  input: IUpdateOrganizationArgs,
): Promise<IResult<ITenant, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const sameId = checkDocumentId({ documentId: input.document.data.id, resourceId: tenantId });
  if (!sameId.isOk) return sameId;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_organization" });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId,
    isTenantChanged: true,
    work: (transaction) => changeOrganization(context, transaction, input),
  });
}

/** In the transaction of the tenant: locks, compares and changes the organization and emits the event. */
async function changeOrganization(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IUpdateOrganizationArgs,
): Promise<IResult<ITenant, IRequestError>> {
  const current = await lockTenant(transaction);
  if (current === undefined) {
    return err(internalError(`Tenant ${transaction.tenantId} vanished during the update.`));
  }
  const matches = checkIfMatch({
    ifMatch: input.ifMatch,
    currentEtag: computeEtag(toOrganizationResource(current)),
  });
  if (!matches.isOk) return matches;
  // After the tenant's row, which a change of an identity provider shares before it (`lockSsoSignIn`).
  if (input.document.data.attributes.settings?.security?.isSsoEnforced === true) {
    await lockSsoSignIn(transaction);
  }
  const changes = organizationChangesOf(current, input.document.data.attributes);
  const changed = Object.keys(changes);
  if (changed.length === 0) return ok(current);
  const enforceable = await assertSsoEnforcement(transaction, current, changes);
  if (!enforceable.isOk) return enforceable;
  const updated = await updateTenantRow(transaction, { tenantId: current.id, changes });
  if (!updated.isOk) return updated;
  await emitEvent(transaction, {
    type: "platform.organization.updated",
    actor: principalActorOf(context),
    data: { organizationId: current.id, changed },
  });
  return updated;
}

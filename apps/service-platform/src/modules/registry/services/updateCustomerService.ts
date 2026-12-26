import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, checkIfMatch, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertHandedOver } from "../../../services/assertHandedOver.ts";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import type { IUpdateCustomerServiceArgs } from "../interfaces/IUpdateCustomerServiceArgs.ts";
import { customerServiceEtagOf } from "./customerServiceEtagOf.ts";
import { lockCustomerService } from "../repositories/lockCustomerService.ts";
import { lockCustomerServiceAccounts } from "../repositories/lockCustomerServiceAccounts.ts";
import { updateCustomerServiceRow } from "../repositories/updateCustomerServiceRow.ts";
import { assertCustomerServiceAccount } from "./assertCustomerServiceAccount.ts";
import { assertCustomerServiceTarget } from "./assertCustomerServiceTarget.ts";
import { claimCustomerServiceAccount } from "./claimCustomerServiceAccount.ts";
import { customerServiceChangesOf } from "./customerServiceChangesOf.ts";
import { queuePublisherChange } from "./queuePublisherChange.ts";
import { permittedTenantIdOf } from "./permittedTenantIdOf.ts";

/**
 * Changes the name, the URL, the certificate authority, the status or the service
 * account of a customer service (the slug never changes). Emits
 * `platform.customer_service.updated` with what changed; nothing
 * when nothing changed. Needs `platform.manage_services` (else `403`); a
 * missing service is `404`, a URL or certificate authority that cannot be
 * used `422`, a stale `If-Match` `412`. The service account is checked as
 * at registration (`assertCustomerServiceAccount`); the one before loses the
 * right to deliver events. A new URL or certificate authority makes the
 * manifest due at once.
 *
 * @param context - The request context.
 * @param input - The service, the update document and `If-Match`.
 * @returns The service as stored, or why the change was refused.
 */
export async function updateCustomerService(
  context: IRequestContext,
  input: IUpdateCustomerServiceArgs,
): Promise<IResult<ICustomerService, IRequestError>> {
  const { data } = input.document;
  const serviceAccountId = newAccountIdOf(input);
  const document = checkDocumentId({ documentId: data.id, resourceId: input.customerServiceId });
  if (!document.isOk) return document;
  const tenantId = await permittedTenantIdOf(context, { permission: "platform.manage_services" });
  if (!tenantId.isOk) return tenantId;
  const possible = assertHandedOver(context);
  if (!possible.isOk) return possible;
  const target = assertCustomerServiceTarget(data.attributes ?? {});
  if (!target.isOk) return target;
  const account = await assertNewAccount(context, serviceAccountId);
  if (!account.isOk) return account;
  const customerService = await runFeatureTransaction(context, {
    tenantId: tenantId.value,
    feature: "connect_customer_services",
    work: (transaction) => changeCustomerService(context, transaction, input),
  });
  if (!customerService.isOk) return customerService;
  await applyQueuedRelationships(context, { tenantId: tenantId.value });
  return customerService;
}

/** The change in the transaction of the tenant. */
async function changeCustomerService(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IUpdateCustomerServiceArgs,
): Promise<IResult<ICustomerService, IRequestError>> {
  const { data } = input.document;
  const serviceAccountId = newAccountIdOf(input);
  if (serviceAccountId !== undefined) await lockCustomerServiceAccounts(transaction);
  const current = await lockCustomerService(transaction, input);
  if (current === undefined) return err(notFoundError("The customer service"));
  const currentEtag = customerServiceEtagOf(current);
  const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
  if (!fresh.isOk) return fresh;
  const plan = customerServiceChangesOf(current, data);
  if (plan.changed.length === 0) return ok(current);
  const claimed = await claimCustomerServiceAccount(
    transaction,
    plan.changed.includes("serviceAccount") ? serviceAccountId : undefined,
  );
  if (!claimed.isOk) return claimed;
  const isMoved = plan.changed.includes("url") || plan.changed.includes("certificateAuthority");
  // A new address or authority makes the manifest due at once.
  const changes = isMoved ? { ...plan.changes, manifestCheckedAt: null } : plan.changes;
  const updated = await updateCustomerServiceRow(transaction, { customerServiceId: current.id, changes });
  if (!updated.isOk) return updated;
  await queuePublisherChange(transaction, {
    from: current.serviceAccountId,
    to: updated.value.serviceAccountId,
  });
  await emitEvent(transaction, {
    type: "platform.customer_service.updated",
    actor: principalActorOf(context),
    data: { customerServiceId: current.id, slug: current.slug, changed: plan.changed },
  });
  await reserveQueuedRelationships(transaction);
  return updated;
}

/**
 * Checks the service account an update document names, as at registration
 * (`assertCustomerServiceAccount`); a document that names none passes.
 *
 * @param context - The request context.
 * @param serviceAccountId - The service account of the document, if it names one.
 * @returns Nothing, or why the account cannot be used.
 */
async function assertNewAccount(
  context: IRequestContext,
  serviceAccountId: string | undefined,
): Promise<IResult<void, IRequestError>> {
  return serviceAccountId === undefined
    ? ok(undefined)
    : assertCustomerServiceAccount(context, { serviceAccountId });
}

/**
 * The service account an update document names.
 *
 * @param input - The service, the update document and `If-Match`.
 * @returns Its id, or `undefined` when the document names none.
 */
function newAccountIdOf(input: IUpdateCustomerServiceArgs): string | undefined {
  return input.document.data.relationships?.serviceAccount?.data?.id;
}

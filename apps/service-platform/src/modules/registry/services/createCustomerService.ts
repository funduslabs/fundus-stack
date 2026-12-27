import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertHandedOver } from "../../../services/assertHandedOver.ts";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ICreateCustomerServiceInput } from "../interfaces/ICreateCustomerServiceInput.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import { insertCustomerService } from "../repositories/insertCustomerService.ts";
import { assertCustomerServiceAccount } from "./assertCustomerServiceAccount.ts";
import { assertCustomerServiceTarget } from "./assertCustomerServiceTarget.ts";
import { lockCustomerServiceAccounts } from "../repositories/lockCustomerServiceAccounts.ts";
import { claimCustomerServiceAccount } from "./claimCustomerServiceAccount.ts";
import { queuePublisherChange } from "./queuePublisherChange.ts";
import { customerServiceSlugTakenError } from "./customerServiceSlugTakenError.ts";
import { permittedTenantIdOf } from "./permittedTenantIdOf.ts";

/**
 * Registers a customer service of the organization and emits
 * `platform.customer_service.created`. Needs `platform.manage_services`
 * (else `403`); a URL or certificate authority that cannot be used is
 * `422`, a slug another service of the organization has `409`
 * `customer_service_slug_taken`. A service account named for its events
 * gets the right to deliver them (`assertCustomerServiceAccount`); one of
 * another customer service is `409` `conflict`.
 *
 * @param context - The request context.
 * @param input - The attributes of the new service and its service account.
 * @returns The service as stored, or why it was refused.
 */
export async function createCustomerService(
  context: IRequestContext,
  input: ICreateCustomerServiceInput,
): Promise<IResult<ICustomerService, IRequestError>> {
  const tenantId = await permittedTenantIdOf(context, { permission: "platform.manage_services" });
  if (!tenantId.isOk) return tenantId;
  const possible = assertHandedOver(context);
  if (!possible.isOk) return possible;
  const target = assertCustomerServiceTarget(input);
  if (!target.isOk) return target;
  const serviceAccountId = input.serviceAccountId ?? null;
  if (serviceAccountId !== null) {
    const account = await assertCustomerServiceAccount(context, { serviceAccountId });
    if (!account.isOk) return account;
  }
  const customerService = await runFeatureTransaction(context, {
    tenantId: tenantId.value,
    feature: "connect_customer_services",
    work: (transaction) => insertWithAccount(context, transaction, { ...input, serviceAccountId }),
  });
  if (!customerService.isOk) return customerService;
  await applyQueuedRelationships(context, { tenantId: tenantId.value });
  return customerService;
}

/** Stores the service, claims its service account and emits the event, in the transaction. */
async function insertWithAccount(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: Omit<ICreateCustomerServiceInput, "serviceAccountId"> & { readonly serviceAccountId: string | null },
): Promise<IResult<ICustomerService, IRequestError>> {
  const { serviceAccountId } = input;
  if (serviceAccountId !== null) await lockCustomerServiceAccounts(transaction);
  const claimed = await claimCustomerServiceAccount(transaction, serviceAccountId);
  if (!claimed.isOk) return claimed;
  const created = await insertCustomerService(transaction, {
    id: createUuidV7(),
    slug: input.slug,
    name: input.name ?? input.slug,
    url: input.url,
    certificateAuthority: input.certificateAuthority,
    serviceAccountId,
    status: input.status ?? "active",
  });
  if (created === undefined) return err(customerServiceSlugTakenError());
  await queuePublisherChange(transaction, { from: null, to: serviceAccountId });
  await emitEvent(transaction, {
    type: "platform.customer_service.created",
    actor: principalActorOf(context),
    data: { customerServiceId: created.id, slug: created.slug },
  });
  await reserveQueuedRelationships(transaction);
  return ok(created);
}

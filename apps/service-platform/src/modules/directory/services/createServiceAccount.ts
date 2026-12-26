import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ICreateServiceAccountArgs } from "../interfaces/ICreateServiceAccountArgs.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import { toNewServiceAccountRelationships } from "./toNewServiceAccountRelationships.ts";
import { insertServiceAccount } from "../repositories/insertServiceAccount.ts";
import { expiryOf } from "./expiryOf.ts";
import { expiryPassedError } from "./expiryPassedError.ts";
import { isActiveOwner } from "./isActiveOwner.ts";
import { serviceAccountNameTakenError } from "./serviceAccountNameTakenError.ts";

/**
 * Creates a service account, writes its SpiceDB relationships (tenant,
 * self, membership) and emits `platform.service_account.created`. Needs
 * `platform.manage_service_accounts` (`403`); the owner must be an
 * active user and the expiry in the future (`422`), the name unused
 * (`409` `name_taken`). The account holds no permission until it is given
 * roles or permissions.
 *
 * @param context - The context of the request.
 * @param input - The validated document.
 * @returns The new service account, or why it was not created.
 */
export async function createServiceAccount(
  context: IRequestContext,
  input: ICreateServiceAccountArgs,
): Promise<IResult<IServiceAccount, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_service_accounts" });
  if (!permitted.isOk) return permitted;
  const tenantId = tenant.value.id;
  const created = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => storeServiceAccount(context, transaction, input),
  });
  if (created.isOk) await applyQueuedRelationships(context, { tenantId });
  return created;
}

/** Checks the owner and the expiry, inserts the account, queues its relationships and emits its event. */
async function storeServiceAccount(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: ICreateServiceAccountArgs,
): Promise<IResult<IServiceAccount, IRequestError>> {
  const { attributes, relationships } = input.document.data;
  const owner = relationships.owner.data;
  if (!(await isActiveOwner(context, { transaction, owner }))) {
    return err({
      code: "validation_failed",
      detail: "The owner must be an active user of the organization.",
      source: { pointer: "/data/relationships/owner/data" },
    });
  }
  const expiresAt = expiryOf(attributes.expiresAt);
  if (expiresAt === "passed") return err(expiryPassedError());
  const serviceAccount = await insertServiceAccount(transaction, {
    id: createUuidV7(),
    name: attributes.name,
    description: attributes.description ?? "",
    status: attributes.status ?? "active",
    ownerId: owner?.id ?? "",
    expiresAt: expiresAt ?? null,
  });
  if (serviceAccount === undefined) return err(serviceAccountNameTakenError());
  await enqueueRelationshipWrite(transaction, {
    resource: { type: "service_account", id: serviceAccount.id },
    updates: toNewServiceAccountRelationships(serviceAccount),
  });
  await emitEvent(transaction, {
    type: "platform.service_account.created",
    actor: principalActorOf(context),
    data: { serviceAccountId: serviceAccount.id, ownerId: serviceAccount.ownerId },
  });
  await reserveQueuedRelationships(transaction);
  return ok(serviceAccount);
}
